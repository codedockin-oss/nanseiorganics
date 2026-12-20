'use strict';
// Every email the shop sends: renders safely in one layout, follows the admin's switches, never sends twice.   cd backend && npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../utils/emailTemplates');
const mailer = require('../utils/mailer');
const sendEmail = require('../utils/sendEmail');
const { cleanSettings } = require('../routes/settingsRoutes');
const sr = require('../utils/shiprocket');

const STORE = T.storeInfo({ storeName: 'Nansei Organics', contact: { phone: '+91 93627 94206', whatsapp: '919362794206', email: 'nansei@gmail.com', address: 'Achankulam, Tamil Nadu' },
  legal: { businessName: 'Nansei Organics', gstin: '33ABCDE1234F1Z5', fssai: '12345678901234', grievanceName: 'R Kumar', grievanceEmail: 'grievance@example.com' } });

test('every email renders: layout, preview line, plain text, size, no offers or emoji', () => {
  const kinds = Object.keys(T.TEMPLATES);
  assert.ok(kinds.length >= 16);
  for (const k of kinds) {
    const m = T.render(k, STORE, T.sample(k));
    assert.ok(m.subject && m.subject.length <= 90, k + ' subject');
    assert.ok(m.preheader, k + ' preheader');
    assert.match(m.html, /^<!DOCTYPE html>/);
    assert.match(m.html, /<html lang="en"/);
    assert.match(m.html, /role="presentation"/);
    assert.match(m.html, /name="color-scheme" content="light"/);
    assert.ok(m.html.includes(T.esc(m.preheader)), k + ' preheader in html');
    assert.doesNotMatch(m.html, /<script|cash on delivery/i, k);
    assert.doesNotMatch(m.html + m.subject + m.text, /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u, k + ' has an emoji');
    assert.ok(Buffer.byteLength(m.html) < 60 * 1024, k + ' stays far under Gmail\'s 102 KB clip');
    assert.ok(m.text.length > 100 && !/<[a-z]/i.test(m.text), k + ' plain text');
  }
});

test('customer emails carry the legal footer; owner alerts do not show the grievance line', () => {
  const c = T.render('order_confirmed', STORE, T.sample());
  for (const s of ['GSTIN 33ABCDE1234F1Z5', 'FSSAI Lic. No. 12345678901234', 'Grievance officer: R Kumar', 'refund-policy.html', 'privacy-policy.html']) assert.ok(c.html.includes(s) && c.text.includes(s), s);
  const a = T.render('admin_new_order', STORE, T.sample());
  assert.ok(!a.html.includes('Grievance officer'));
  assert.match(a.html, /admin-panel\.html#\/orders\//);
});

test('order confirmation: price breakdown matches the order, links to tracking, names the 7-day window', () => {
  const s = T.sample();
  s.order.discount = 50; s.order.couponCode = 'FARM50'; s.order.totalPrice = 514;
  const m = T.render('order_confirmed', STORE, s);
  assert.match(m.text, /Items: ₹480/); assert.match(m.text, /Discount \(FARM50\): −₹50/); assert.match(m.text, /GST: ₹24/);
  assert.match(m.text, /Delivery: ₹60/); assert.match(m.text, /Total paid: ₹514/);
  assert.match(m.html, /track-order\.html\?order=ORD-SAMPLE-1001/);
  assert.match(m.text, /within 7 days of delivery/);
  s.order.shippingPrice = 0;
  assert.match(T.render('order_confirmed', STORE, s).text, /Delivery: Free/);
});

test('what customers typed is escaped, never run', () => {
  const s = T.sample();
  s.order.items[0].name = '<img src=x onerror=alert(1)>Rice';
  s.order.shippingAddress.fullName = '"><script>alert(1)</script>';
  s.enquiry.message = '<a href="https://evil.example">click</a>';
  for (const k of ['order_confirmed', 'admin_new_order', 'enquiry_received', 'admin_new_enquiry']) {
    const h = T.render(k, STORE, s).html;
    assert.ok(!h.includes('<img src=x') && !h.includes('<script>alert') && !h.includes('<a href="https://evil'), k);
  }
});

test('shipping emails use the courier link from Shiprocket when there is one, else the store tracking page', () => {
  const s = T.sample();
  assert.match(T.render('order_shipped', STORE, s).html, /href="https:\/\/shiprocket\.co\/tracking\/1234567890123"/);
  s.order.trackingUrl = 'http://not-secure.example';
  assert.match(T.render('order_shipped', STORE, s).html, /href="https:\/\/www\.nanseiorg\.in\/track-order\.html\?order=ORD-SAMPLE-1001"/);
  assert.match(T.render('order_out_for_delivery', STORE, s).text, /nothing to pay at the door/);
});

test('cancelled: the refund promise appears only when the order was paid', () => {
  const s = T.sample();
  assert.match(T.render('order_cancelled', STORE, s).text, /we will refund ₹564/);
  s.order.isPaid = false;
  assert.match(T.render('order_cancelled', STORE, s).text, /No payment was taken/);
});

test('an SVG logo is not used (Gmail and Outlook cannot show it); a PNG on https is', () => {
  assert.equal(T.storeInfo({ website: { logo: 'https://x.example/logo.svg' } }).logo, '');
  assert.equal(T.storeInfo({ website: { logo: 'https://x.example/logo.png' } }).logo, 'https://x.example/logo.png');
});

/* ── sending ── */
function capture() {
  const calls = [];
  process.env.RESEND_API_KEY = 're_test';
  sendEmail._setFetch(async (url, opt) => { calls.push({ headers: opt.headers, body: JSON.parse(opt.body) }); return { ok: true, status: 200, json: async () => ({ id: 'em_' + calls.length }) }; });
  return calls;
}

test('order placed: confirmation to the customer, alert to the alert address, each with its own key', async () => {
  const calls = capture();
  mailer._setSettings(async () => ({ emails: { off: [], adminEmail: 'owner@example.com' }, contact: { email: 'shop@example.com' } }));
  const { order, user } = T.sample();
  await mailer.on.orderPlaced(order, user);
  assert.equal(calls.length, 2);
  const toCustomer = calls.find(c => c.body.to[0] === 'priya@example.com'), toOwner = calls.find(c => c.body.to[0] === 'owner@example.com');
  assert.ok(toCustomer && toOwner);
  assert.equal(toCustomer.headers['Idempotency-Key'], 'order_confirmed/' + order._id);
  assert.equal(toOwner.headers['Idempotency-Key'], 'admin_new_order/' + order._id);
  assert.ok(toCustomer.body.text.startsWith('NANSEI ORGANICS'));          // the written text version, not one scraped from HTML
  assert.deepEqual(toCustomer.body.tags, [{ name: 'type', value: 'order_confirmed' }]);
});

test('an email the admin switched off is not sent; alerts fall back to the contact email', async () => {
  const calls = capture();
  mailer._setSettings(async () => ({ emails: { off: ['order_shipped'] }, contact: { email: 'shop@example.com' } }));
  const { order, user, enquiry } = T.sample();
  assert.deepEqual(await mailer.on.shipping(order, 'shipped', user), { skipped: 'switched off' });
  assert.equal(calls.length, 0);
  await mailer.on.enquiry(enquiry);
  const owner = calls.find(c => c.body.to[0] === 'shop@example.com');
  assert.equal(owner.body.reply_to, 'priya@example.com');               // the owner can answer the customer with Reply
  assert.ok(calls.find(c => c.body.to[0] === 'priya@example.com').body.subject.includes(T.enquiryRef(enquiry)));
});

test('a missed delivery is keyed by day; the email service failing never throws', async () => {
  const calls = capture();
  mailer._setSettings(async () => ({}));
  const { order, user } = T.sample();
  await mailer.on.shipping(order, 'attempt', user);
  assert.match(calls[0].headers['Idempotency-Key'], /^order_delivery_attempt\/0+\/\d{4}-\d{2}-\d{2}$/);
  sendEmail._setFetch(async () => ({ ok: false, status: 422, json: async () => ({ message: 'Invalid from' }) }));
  const out = await mailer.on.welcome(user);
  assert.match(out.error, /Invalid from/);
  delete process.env.RESEND_API_KEY;
  mailer._setSettings(null);
});

test('email settings: unknown email names are dropped, the alert address is checked', () => {
  assert.deepEqual(cleanSettings({ emails: { off: ['order_shipped', 'nope', 'order_shipped', 5], adminEmail: ' Owner@Example.com ' } }).emails, { off: ['order_shipped'], adminEmail: 'owner@example.com' });
  assert.throws(() => cleanSettings({ emails: { adminEmail: 'not-an-email' } }), /valid email for store alerts/);
  assert.equal(cleanSettings({}).emails, undefined);
});

test('courier scans: a failed attempt and a return to origin are flagged once each', () => {
  const order = { orderStatus: 'Shipped', shipmentStage: 'shipped', trackingEvents: [] };
  const a = sr.buildTrackingUpdate(order, { awb: 'AWB1', current_status: 'UNDELIVERED', scans: [] });
  assert.equal(a.becameAttempt, true); assert.equal(a.becameRto, false);
  assert.equal(sr.buildTrackingUpdate({ ...order, shipmentStage: 'attempt' }, { awb: 'AWB1', current_status: 'UNDELIVERED', scans: [] }).becameAttempt, false);
  const r = sr.buildTrackingUpdate(order, { awb: 'AWB1', current_status: 'RTO INITIATED', scans: [] });
  assert.equal(r.becameRto, true);
});
