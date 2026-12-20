'use strict';
/**
 * Sends the shop's emails (templates in ./emailTemplates.js). Every function here is safe to call
 * without awaiting: it never throws, so an email problem can never fail an order or a sign-in.
 *
 *   mailer.toCustomer('order_shipped', order, { order })
 *   mailer.toAdmin('admin_new_order', { order, user })
 *
 * - an email the admin switched off (Settings › Emails) is skipped
 * - each email has an idempotency key, so a repeated webhook or courier scan never sends it twice
 * - owner alerts go to Settings › Emails › alert address, else ADMIN_EMAIL, else the store's contact email
 */
const sendEmail = require('./sendEmail');
const T = require('./emailTemplates');

let settingsFn = null;
const settings = async () => {
  // before the database is connected (scripts, tests) the defaults are used instead of waiting on a query
  if (!settingsFn && require('mongoose').connection.readyState !== 1) return {};
  try { return await (settingsFn || require('./settings').getStoreSettings)(); } catch (_) { return {}; }
};
const configured = () => (typeof sendEmail.isConfigured === 'function' ? sendEmail.isConfigured() : true);
function _setSettings(fn) { settingsFn = fn; }

async function send(kind, to, data, opts = {}) {
  try {
    if (!to) return { skipped: 'no recipient' };
    if (!configured()) return { skipped: 'not configured' };
    const st = await settings();
    const off = (st.emails && st.emails.off) || [];
    if (off.includes(kind)) return { skipped: 'switched off' };
    const m = T.render(kind, T.storeInfo(st), data);
    return await sendEmail({
      email: to, subject: m.subject, html: m.html, text: m.text,
      replyTo: opts.replyTo, idempotencyKey: opts.key, tags: [{ name: 'type', value: kind }],
    });
  } catch (err) {
    console.warn('[Email]', kind, 'to', to, 'failed:', err.message);
    return { error: err.message };
  }
}

const customerEmail = (order, user) => (user && user.email) || (order && order.user && order.user.email) || (order && order.shippingAddress && order.shippingAddress.email) || '';

async function adminAddress() {
  const st = await settings();
  return (st.emails && st.emails.adminEmail) || process.env.ADMIN_EMAIL || (st.contact && st.contact.email) || '';
}

/** the customer's address: the account's email, else the one typed at checkout, else looked up from the order's user */
async function findCustomer(order, user) {
  const direct = customerEmail(order, user);
  if (direct || !order || !order.user) return direct;
  try {
    if (require('mongoose').connection.readyState !== 1) return '';
    const u = await require('../models/User').findById(order.user).select('email').lean();
    return (u && u.email) || '';
  } catch (_) { return ''; }
}

/** an order email to the person who placed it; key defaults to kind/orderId */
async function toCustomer(kind, order, data, opts = {}) {
  const to = opts.to || await findCustomer(order, data && data.user);
  return send(kind, to, data, { key: opts.key || kind + '/' + String(order && order._id), replyTo: opts.replyTo });
}

async function toAdmin(kind, data, opts = {}) {
  return send(kind, await adminAddress(), data, opts);
}

/* the moments the shop sends email, each one call from the route that handles it */
const on = {
  /** a paid order was saved */
  orderPlaced(order, user) {
    return Promise.all([
      toCustomer('order_confirmed', order, { order, user }),
      toAdmin('admin_new_order', { order, user }, { key: 'admin_new_order/' + String(order._id) }),
    ]);
  },
  /** tracking moved on: 'shipped' | 'out_for_delivery' | 'delivered' | 'attempt' | 'rto' */
  shipping(order, stage, user) {
    const kind = { shipped: 'order_shipped', out_for_delivery: 'order_out_for_delivery', delivered: 'order_delivered', attempt: 'order_delivery_attempt', rto: 'order_returning' }[stage];
    if (!kind) return Promise.resolve({ skipped: 'unknown stage' });
    // a missed delivery can happen more than once, so that one is keyed by day
    const key = kind + '/' + String(order._id) + (stage === 'attempt' ? '/' + new Date().toISOString().slice(0, 10) : '');
    return toCustomer(kind, order, { order, user }, { key });
  },
  /** by: 'customer' | 'store' */
  cancelled(order, by, user) {
    const jobs = [toCustomer('order_cancelled', order, { order, by, user })];
    if (by === 'customer') jobs.push(toAdmin('admin_order_cancelled', { order }, { key: 'admin_order_cancelled/' + String(order._id) }));
    return Promise.all(jobs);
  },
  refunded(order, user, extra = {}) {
    return toCustomer('order_refunded', order, { order, user, ...extra });
  },
  shippingFailed(order, error) {
    // one alert a day per order while it keeps failing
    return toAdmin('admin_shipping_failed', { order, error }, { key: 'admin_shipping_failed/' + String(order._id) + '/' + new Date().toISOString().slice(0, 10) });
  },
  welcome(user) {
    return send('welcome', user.email, { user }, { key: 'welcome/' + String(user._id || user.id || user.email) });
  },
  passwordReset(user, url, minutes) {
    return send('password_reset', user.email, { user, url, minutes });
  },
  passwordChanged(user) {
    return send('password_changed', user.email, { user, at: new Date() });
  },
  enquiry(enquiry) {
    return Promise.all([
      send('enquiry_received', enquiry.email, { enquiry }, { key: 'enquiry_received/' + String(enquiry._id) }),
      toAdmin('admin_new_enquiry', { enquiry }, { key: 'admin_new_enquiry/' + String(enquiry._id), replyTo: enquiry.email }),
    ]);
  },
};

module.exports = { send, toCustomer, toAdmin, adminAddress, on, _setSettings };
