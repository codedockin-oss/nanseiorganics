'use strict';
/** Shipping-update emails (shipped / out for delivery / delivered / missed delivery / returning), sent from Shiprocket tracking. */
const T = require('./emailTemplates');
const mailer = require('./mailer');

const KIND = { shipped: 'order_shipped', out_for_delivery: 'order_out_for_delivery', delivered: 'order_delivered', attempt: 'order_delivery_attempt', rto: 'order_returning' };
const trackPage = order => T.storeInfo({}).url + '/track-order.html?order=' + encodeURIComponent(order.orderNumber || order._id);

/** the email's HTML for one stage, with the default store details (used by tests and previews) */
function template(order, kind) {
  return T.render(KIND[kind] || KIND.shipped, T.storeInfo({}), { order }).html;
}

/** notifyCustomer(order, 'shipped' | 'out_for_delivery' | 'delivered' | 'attempt' | 'rto', User) — never throws. */
async function notifyCustomer(order, kind, User) {
  try {
    const user = User && order.user ? await User.findById(order.user._id || order.user).select('name email').lean() : null;
    await mailer.on.shipping(order, kind, user);
  } catch (err) {
    console.warn('[Shipping] customer email failed:', err.message);
  }
}

module.exports = { notifyCustomer, template, trackPage };
