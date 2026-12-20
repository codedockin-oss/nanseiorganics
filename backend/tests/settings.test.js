'use strict';
// Store settings: delivery/COD rules reach the order total, and admin input is checked.   cd backend && npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { priceOrder, buildOrder } = require('../utils/orderGuard');
const { merge, defaults, pricingFrom, publicSettings } = require('../utils/settings');
const { cleanSettings } = require('../routes/settingsRoutes');

const item = (o = {}) => ({ product: 'p1', name: 'Karunguruvai Rice', quantity: 1, price: 180, selectedQuantity: '1kg', ...o });
const findProducts = async () => [{ _id:'p1', price:180, name:item().name }];
const ADDRESS = { fullName: 'Priya S', phone: '9876543210', addressLine1: '12 Temple Street', city: 'Srivilliputhur', state: 'Tamil Nadu', pincode: '626125' };

test('delivery fee below the threshold, free at or above it', () => {
  const rules = { freeShippingAbove: 500, shippingFee: 50 };
  assert.equal(priceOrder([item({ price: 180 })], null, rules).shippingPrice, 50);
  assert.equal(priceOrder([item({ price: 250, quantity: 2 })], null, rules).shippingPrice, 0);
});

test('COD fee is added only for cash on delivery', () => {
  const rules = { freeShippingAbove: 999, shippingFee: 0, codFee: 30 };
  assert.equal(priceOrder([item()], null, rules, 'COD').totalPrice, 180 + 9 + 30);
  assert.equal(priceOrder([item()], null, rules, 'Razorpay').totalPrice, 180 + 9);
});

test('COD switched off by the admin is refused', async () => {
  const ctx = { method: 'COD', findProducts, getRules: async () => ({ codEnabled: false }) };
  await assert.rejects(buildOrder({ items: [item()], shippingAddress: ADDRESS, totalPrice: 189 }, ctx), /Cash on delivery is not available/);
});

test('COD fee is part of the total the server accepts', async () => {
  const ctx = { method: 'COD', findProducts, getRules: async () => ({ codFee: 30 }) };
  const o = await buildOrder({ items: [item()], shippingAddress: ADDRESS, totalPrice: 219 }, ctx);
  assert.equal(o.codFee, 30);
  assert.equal(o.totalPrice, 219);
});

test('saved settings override defaults; blanks keep the default', () => {
  const s = merge(defaults(), { contact: { phone: '+91 90000 00000', email: '' }, shipping: { shippingFee: 40, codEnabled: false } });
  assert.equal(s.contact.phone, '+91 90000 00000');
  assert.equal(s.contact.email, defaults().contact.email);
  assert.equal(pricingFrom(s).shippingFee, 40);
  assert.equal(pricingFrom(s).codEnabled, false);
  assert.deepEqual(publicSettings(merge(defaults(), { announcement: { enabled: false, items: [{ text: 'Hi' }] } })).announcement, []);
});

test('admin input is cleaned and checked', () => {
  const c = cleanSettings({ contact: { email: 'Shop@Example.com', whatsapp: '+91 93627-94206' }, announcement: { items: [{ text: '<b>Free</b> delivery above ₹999' }, { text: '' }] } });
  assert.equal(c.contact.email, 'shop@example.com');
  assert.equal(c.contact.whatsapp, '919362794206');
  assert.deepEqual(c.announcement.items, [{ text: 'Free delivery above ₹999', code: '', link: '' }]);
  assert.throws(() => cleanSettings({ contact: { email: 'not-an-email' } }), /valid email/);
  assert.throws(() => cleanSettings({ legal: { fssai: '123' } }), /14 digits/);
  assert.throws(() => cleanSettings({ shipping: { shippingFee: -5 } }), /between 0/);
  assert.throws(() => cleanSettings({ social: { instagram: 'javascript:alert(1)' } }), /https/);
});

test('the shop takes online payment only: cash on delivery stays off whatever was saved', () => {
  const r = pricingFrom(merge(defaults(), { shipping: { codEnabled: true, codFee: 30 } }));
  assert.equal(r.codEnabled, false);
  assert.equal(r.codFee, 0);
});

test('page content from the admin: text is cleaned, lists are checked, empty means the built-in content', () => {
  const { defaults, merge } = require('../utils/settings');
  const c = cleanSettings({ content: {
    newsTitle: '<b>Farm</b> news', hiddenStories: ['visit-row-planting', '', 'visit-row-planting', { bad: 1 }],
    press: [{ publisher: 'Vikatan', title: 'Hand mill', url: 'https://www.vikatan.com/a', logo: 'https://example.com/logo.png' }, { publisher: '', title: '', url: '' }],
    videos: [{ title: 'TV feature', youtube: 'https://www.youtube.com/watch?v=5k7UVcMQqO4&t=3' }, { title: 'Clip', video: 'https://ik.imagekit.io/x/clip.mp4' }],
    promises: [{ title: 'Grown here', text: 'Achankulam' }],
  } }).content;
  assert.equal(c.newsTitle, 'Farm news');
  assert.deepEqual(c.hiddenStories, ['visit-row-planting']);
  assert.equal(c.press.length, 1);
  assert.equal(c.videos[0].youtube, '5k7UVcMQqO4');
  assert.equal(c.videos[1].video, 'https://ik.imagekit.io/x/clip.mp4');
  assert.equal(c.promises.length, 4); assert.equal(c.promises[1].title, '');
  assert.throws(() => cleanSettings({ content: { press: [{ publisher: 'X', title: 'Y', url: 'javascript:alert(1)' }] } }), /https:\/\/ link/);
  assert.throws(() => cleanSettings({ content: { videos: [{ title: 'No link' }] } }), /YouTube link or an https/);
  assert.throws(() => cleanSettings({ content: { videos: [{ title: 'Wrong site', youtube: 'https://evil.example/watch?v=5k7UVcMQqO4' }] } }), /YouTube link/);
  assert.equal(cleanSettings({}).content, undefined);                      // older admin pages leave it alone
  const d = merge(defaults(), {});
  assert.equal(d.content.press, null); assert.equal(d.content.videos, null); assert.deepEqual(d.content.hiddenStories, []);
  assert.equal(merge(defaults(), { content: { newsTitle: 'Our news', press: [] } }).content.press.length, 0);   // an emptied list stays empty
});
