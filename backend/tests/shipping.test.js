'use strict';
// Run with:  cd backend && npm test      (no database, no network — Shiprocket and MongoDB are faked)
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const express = require('express');

process.env.SHIPROCKET_EMAIL = 'api@example.com';
process.env.SHIPROCKET_PASSWORD = 'secret';
process.env.SHIPROCKET_WEBHOOK_TOKEN = 'hook-secret';
process.env.SHIPROCKET_PICKUP_LOCATION = 'Farm';

const sr = require('../utils/shiprocket');
const service = require('../utils/shippingService');
const createShippingRouter = require('../routes/shippingRoutes');

/* ---------------------------------------------------------------- fakes */
const baseOrder = (over = {}) => ({
  _id: 'o1', orderNumber: 'NO-1001', user: 'u1', paymentMethod: 'COD', isPaid: false, orderStatus: 'Pending',
  createdAt: '2026-10-01T06:30:00Z', itemsPrice: 400, shippingPrice: 0, discount: 0, totalPrice: 420,
  shippingAddress: { fullName: 'Asha Raman Iyer', phone: '+91 98765 43210', addressLine1: '12 Farm Road', city: 'Thanjavur', state: 'Tamil Nadu', pincode: '613001' },
  items: [{ product: 'p1', name: 'Karunguruvai Rice', quantity: 2, price: 180, selectedQuantity: '1kg' }, { product: 'p2', name: 'Paneer Rose', quantity: 1, price: 40, selectedQuantity: '10 pcs' }],
  trackingEvents: [],
  ...over,
});

function fakeOrderModel(orders) {
  const store = new Map(orders.map(o => [o._id, o]));
  const matches = (o, q) => q.$or
    ? q.$or.some(c => Object.entries(c).every(([k, v]) => String(o[k]) === String(v)))
    : Object.entries(q).every(([k, v]) => String(o[k]) === String(v));
  return {
    store,
    findById: async id => store.get(id) || null,
    findOneAndUpdate: async (q, update) => {
      const o = store.get(q._id);
      if (!o || o.orderStatus !== q.orderStatus || (q.$or && (o.shippingBookingUntil > new Date() || (o.trackingNumber || null) !== q.trackingNumber))) return null;
      Object.assign(o, update.$set); return o;
    },
    findOne: async q => [...store.values()].find(o => matches(o, q)) || null,
    findByIdAndUpdate: async (id, u) => { const o = store.get(id); Object.assign(o, u); return o; },
  };
}
const FakeUser = { findById: () => ({ select: () => ({ lean: async () => ({ email: 'asha@example.com', name: 'Asha' }) }) }) };

/** A fake Shiprocket that records calls. `script` overrides responses by path. */
function fakeShiprocket(script = {}) {
  const calls = [];
  sr._setFetch(async (url, opts) => {
    const path = url.replace(/^.*\/v1\/external/, '');
    const body = opts.body ? JSON.parse(opts.body) : null;
    calls.push({ method: opts.method, path, body, auth: opts.headers.Authorization });
    const r = script[path] ? await script[path](body, calls) : defaults[path] && defaults[path](body);
    const status = (r && r.__status) || 200;
    return { status, ok: status < 400, json: async () => (r && r.__body) || r || {} };
  });
  return calls;
}
const defaults = {
  '/auth/login': () => ({ token: 'tok-1' }),
  '/orders/create/adhoc': () => ({ order_id: 555, shipment_id: 777, status: 'NEW' }),
  '/courier/assign/awb': () => ({ response: { data: { awb_code: 'AWB123', courier_name: 'Delhivery' } } }),
  '/courier/generate/pickup': () => ({ pickup_status: 1 }),
};

/* ----------------------------------------------------------- pure helpers */
test('the saved booking mode and pickup nickname control new shipments', async () => {
  const calls = fakeShiprocket(), Order = fakeOrderModel([baseOrder()]);
  const getSettings = async () => ({ shipping:{ bookingMode:'manual',pickupLocation:'Harvest shed' } });
  const input = { Order, User: FakeUser, orderId:'o1', getSettings };
  // manual: the order goes to Shiprocket, the courier waits for the admin
  const sent = await service.autoShip(input);
  assert.equal(sent.ok,true); assert.equal(sent.awb,'');
  assert.deepEqual(calls.map(c => c.path),['/auth/login','/orders/create/adhoc']);
  const o = Order.store.get('o1');
  assert.equal(o.shiprocketOrderId,'555'); assert.equal(o.trackingNumber,null); assert.equal(o.orderStatus,'Processing');
  assert.equal(o.trackingEvents.at(-1).activity,'Order confirmed, being packed');
  assert.equal((await service.autoShip(input)).skipped,'already in Shiprocket');
  // the admin's Book courier reuses that Shiprocket order
  assert.equal((await service.autoShip({ ...input,force:true })).awb,'AWB123');
  assert.equal(calls.filter(c => c.path === '/orders/create/adhoc').length,1);
  assert.equal(calls.find(c => c.path === '/orders/create/adhoc').body.pickup_location,'Harvest shed');
});
test('an admin can refresh stale courier scans immediately and a failed refresh reports an error', async () => {
  const Order = fakeOrderModel([baseOrder({trackingNumber:'TEST',lastTrackingSync:new Date(),orderStatus:'Processing'})]);
  const router = createShippingRouter({Order,User:FakeUser,notifyCustomer:async()=>{},protect:(_q,_r,next)=>next(),authorize:()=>((_q,_r,next)=>next())});
  const {s,port} = await serve(router);
  try {
    fakeShiprocket({'/courier/track/awb/TEST':()=>({tracking_data:{shipment_status:18,shipment_track:[{current_status:'IN TRANSIT'}]}})});
    const result = await call(port,'POST','/api/shipping/NO-1001/refresh');
    assert.equal(result.status,200); assert.equal(result.body.data.status,'Shipped');
    fakeShiprocket({'/courier/track/awb/TEST':()=>({__status:503})});
    assert.equal((await call(port,'POST','/api/shipping/NO-1001/refresh')).status,502);
  } finally { s.close(); }
});
test('two simultaneous booking requests create one Shiprocket shipment', async () => {
  const calls = fakeShiprocket(), Order = fakeOrderModel([baseOrder()]);
  const book = () => service.autoShip({ Order, User: FakeUser, orderId: 'o1', force: true });
  const results = await Promise.all([book(),book()]);
  assert.equal(results.filter(r => r.ok).length, 1);
  assert.equal(calls.filter(c => c.path === '/orders/create/adhoc').length, 1);
});

test('labels require a booked AWB, use the stored shipment and reject an unsafe URL', async () => {
  const order = baseOrder({shiprocketShipmentId:'654'});
  const Order = fakeOrderModel([order]);
  const router = createShippingRouter({ Order, User: FakeUser, protect: (_q,_s,n) => n(), authorize: () => (_q,_s,n) => n() });
  const { s, port } = await serve(router);
  const label = () => call(port,'POST','/api/shipping/NO-1001/label');
  let url = 'https://example.org/label.pdf';
  const calls = fakeShiprocket({ '/courier/generate/label': () => ({label_url:url}) });
  try {
    assert.equal((await label()).status,409);
    assert.equal(calls.length,0);
    order.trackingNumber = 'AWB1';
    assert.equal((await label()).body.url,url);
    assert.deepEqual(calls.at(-1).body,{shipment_id:[654]});
    url = 'javascript:bad';
    assert.equal((await label()).status,502);
    order.orderStatus = 'Cancelled';
    assert.equal((await label()).status,409);
  } finally { s.close(); }
});

test('invoices come from Shiprocket for a booked order and reject an unsafe URL', async () => {
  const order = baseOrder({});
  const Order = fakeOrderModel([order]);
  const router = createShippingRouter({ Order, User: FakeUser, protect: (_q,_s,n) => n(), authorize: () => (_q,_s,n) => n() });
  const { s, port } = await serve(router);
  const invoice = () => call(port,'POST','/api/shipping/NO-1001/invoice');
  let url = 'https://example.org/invoice.pdf';
  const calls = fakeShiprocket({ '/orders/print/invoice': () => ({is_invoice_created:true, invoice_url:url}) });
  try {
    assert.equal((await invoice()).status,409);
    assert.equal(calls.length,0);
    order.shiprocketOrderId = '321';
    assert.equal((await invoice()).body.url,url);
    assert.deepEqual(calls.at(-1).body,{ids:['321']});
    url = 'http://plain.example/inv.pdf';
    assert.equal((await invoice()).status,502);
  } finally { s.close(); }
});

test('connection check authenticates without booking, and unpaid orders receive an actionable refusal', async () => {
  const calls = fakeShiprocket(), Order = fakeOrderModel([baseOrder({paymentMethod:'Razorpay'})]);
  const router = createShippingRouter({ Order, User: FakeUser, getSettings: async () => ({}), protect: (_q,_s,n) => n(), authorize: () => (_q,_s,n) => n() });
  const { s, port } = await serve(router);
  try {
    assert.equal((await call(port,'POST','/api/shipping/connection')).status,200);
    const result = await call(port,'POST','/api/shipping/NO-1001/ship');
    assert.equal(result.status,409); assert.match(result.body.message,/waiting for payment/);
    assert.deepEqual(calls.map(c => c.path), ['/auth/login']);
  } finally { s.close(); }
});

test('AWB service interruption preserves the shipment id, failed pickup is shown, and cancellation uses the existing booking', async () => {
  const Order = fakeOrderModel([baseOrder()]);
  fakeShiprocket({ '/courier/assign/awb': () => ({ __status: 503, __body: { message: 'Temporarily unavailable' } }) });
  const book = () => service.autoShip({ Order, User: FakeUser, orderId: 'o1', force: true });
  assert.ok((await book()).error); assert.equal(Order.store.get('o1').shiprocketShipmentId,'777');
  const calls = fakeShiprocket({ '/courier/generate/pickup': () => ({ pickup_status:0 }), '/orders/cancel': () => ({ status:1 }) });
  const result = await book(); assert.ok(result.pickupError); assert.equal(Order.store.get('o1').trackingNumber,'AWB123');
  assert.deepEqual(await service.cancelForOrder(Order.store.get('o1')), { ok:true });
  assert.ok(!calls.some(c => c.path === '/orders/create/adhoc')); assert.deepEqual(calls.at(-1).body.ids,[555]);
});

test('payload: COD, cleaned phone, split name, India-time date, weight with the minimum', () => {
  const p = sr.buildOrderPayload(baseOrder(), { email: 'asha@example.com' });
  assert.equal(p.payment_method, 'COD');
  assert.equal(p.billing_phone, '9876543210');
  assert.equal(p.billing_customer_name, 'Asha');
  assert.equal(p.billing_last_name, 'Raman Iyer');
  assert.equal(p.order_date, '2026-10-01 12:00');
  assert.equal(p.pickup_location, 'Farm');
  assert.equal(p.sub_total, 420);
  assert.equal(p.order_items.length, 2);
  assert.equal(p.weight, 2.5);                            // 2 x 1kg + 10 pcs x 0.05 = 2.5
  assert.equal(sr.buildOrderPayload(baseOrder({ items: [{ name: 'x', quantity: 1, price: 1, selectedQuantity: '250g' }] }), {}).weight, 0.5);   // minimum
  assert.equal(sr.buildOrderPayload(baseOrder({ paymentMethod: 'Razorpay' }), {}).payment_method, 'Prepaid');
});

test('weights: kg, g, l, ml and pieces', () => {
  const w = (q, unit) => sr.lineWeightKg({ selectedQuantity: q, selectedUnit: unit });
  assert.equal(w('2kg'), 2); assert.equal(w('500g'), 0.5); assert.equal(w('1L'), 1); assert.equal(w('250ml'), 0.25); assert.equal(w('10 pcs'), 0.5);
});

test('status mapping', () => {
  const m = (t, id) => sr.mapStatus(t, id).orderStatus;
  assert.equal(m('DELIVERED'), 'Delivered'); assert.equal(m('', 7), 'Delivered');
  assert.equal(m('OUT FOR DELIVERY'), 'Shipped'); assert.equal(m('IN TRANSIT'), 'Shipped'); assert.equal(m('PICKED UP'), 'Shipped');
  assert.equal(m('PICKUP SCHEDULED'), 'Packed'); assert.equal(m('OUT FOR PICKUP'), 'Packed');
  assert.equal(m('UNDELIVERED'), null); assert.equal(m('RTO INITIATED'), null); assert.equal(sr.mapStatus('RTO INITIATED').rto, true);
});

test('tracking update: moves forward, merges scans without duplicates, never goes backwards', () => {
  const order = baseOrder({ orderStatus: 'Processing', trackingNumber: 'AWB123' });
  const payload = { awb: 'AWB123', courier_name: 'Delhivery', current_status: 'IN TRANSIT', etd: '2026-10-05 00:00:00',
    scans: [{ date: '2026-10-02 09:00:00', activity: 'Picked up', location: 'Thanjavur', status: 'PICKED UP' }, { date: '2026-10-02 18:00:00', activity: 'Arrived at hub', location: 'Trichy', status: 'IN TRANSIT' }] };
  const a = sr.buildTrackingUpdate(order, payload);
  assert.equal(a.update.orderStatus, 'Shipped'); assert.equal(a.becameShipped, true); assert.equal(a.update.trackingEvents.length, 2);
  assert.equal(a.update.trackingEvents[0].at.toISOString(), '2026-10-02T03:30:00.000Z');          // 09:00 IST
  Object.assign(order, a.update);
  const b = sr.buildTrackingUpdate(order, payload);                                                  // same scans again
  assert.equal(b.update.trackingEvents.length, 2); assert.equal(b.changed, false); assert.equal(b.becameShipped, false);
  const back = sr.buildTrackingUpdate(order, { awb: 'AWB123', current_status: 'PICKUP SCHEDULED', scans: [] });
  assert.equal(back.update.orderStatus, undefined);                                                  // no regression
  const done = sr.buildTrackingUpdate(order, { awb: 'AWB123', current_status: 'DELIVERED', scans: [{ date: '2026-10-04 11:00:00', activity: 'Delivered', status: 'DELIVERED' }] });
  assert.equal(done.update.orderStatus, 'Delivered'); assert.equal(done.update.isDelivered, true); assert.equal(done.becameDelivered, true);
  assert.equal(sr.buildTrackingUpdate({ ...order, orderStatus: 'Cancelled' }, { current_status: 'DELIVERED' }).update.orderStatus, undefined);   // cancelled stays cancelled
});

/* ------------------------------------------------------------ API client */
test('createShipment: login → create → assign courier → pickup, token reused', async () => {
  const calls = fakeShiprocket();
  const out = await sr.createShipment(baseOrder(), { email: 'a@b.c' });
  assert.deepEqual(calls.map(c => c.path), ['/auth/login', '/orders/create/adhoc', '/courier/assign/awb', '/courier/generate/pickup']);
  assert.equal(calls[1].auth, 'Bearer tok-1');
  assert.equal(calls[2].body.shipment_id, 777);
  assert.equal(out.awb, 'AWB123'); assert.equal(out.courier, 'Delhivery'); assert.match(out.trackingUrl, /AWB123/);
  await sr.createShipment(baseOrder(), {});
  assert.equal(calls.filter(c => c.path === '/auth/login').length, 1);
});

test('createShipment: an expired token is refreshed once, a courier failure keeps the partial result', async () => {
  let first = true;
  let calls = fakeShiprocket({ '/orders/create/adhoc': () => { if (first) { first = false; return { __status: 401, __body: { message: 'Unauthorized' } }; } return defaults['/orders/create/adhoc'](); } });
  const out = await sr.createShipment(baseOrder(), {});
  assert.equal(calls.filter(c => c.path === '/auth/login').length, 2); assert.equal(out.awb, 'AWB123');

  calls = fakeShiprocket({ '/courier/assign/awb': () => ({ response: { data: { awb_assign_error: 'Insufficient wallet balance' } } }) });
  await assert.rejects(() => sr.createShipment(baseOrder(), {}), err => { assert.match(err.message, /wallet/); assert.equal(err.partial.shipmentId, '777'); return true; });
});

/* ------------------------------------------------------------- service */
test('autoShip: ships COD at once, waits for payment on prepaid, never double-ships, records failures', async () => {
  process.env.SHIPROCKET_AUTO_SHIP = 'true';
  fakeShiprocket();
  const Order = fakeOrderModel([baseOrder(), baseOrder({ _id: 'o2', paymentMethod: 'Razorpay', isPaid: false }), baseOrder({ _id: 'o3', paymentMethod: 'Razorpay', isPaid: true })]);
  const a = await service.autoShip({ Order, User: FakeUser, orderId: 'o1' });
  assert.equal(a.awb, 'AWB123');
  const o1 = Order.store.get('o1');
  assert.equal(o1.trackingNumber, 'AWB123'); assert.equal(o1.shiprocketShipmentId, '777'); assert.equal(o1.orderStatus, 'Processing'); assert.equal(o1.shippingError, '');
  assert.equal(o1.trackingEvents.length, 1);
  assert.equal((await service.autoShip({ Order, User: FakeUser, orderId: 'o1' })).skipped, 'already shipped');
  assert.equal((await service.autoShip({ Order, User: FakeUser, orderId: 'o2' })).skipped, 'waiting for payment');
  assert.equal((await service.autoShip({ Order, User: FakeUser, orderId: 'o3' })).awb, 'AWB123');

  fakeShiprocket({ '/orders/create/adhoc': () => ({ __status: 422, __body: { message: 'Pickup location not found' } }) });
  const bad = fakeOrderModel([baseOrder({ _id: 'o4' })]);
  const f = await service.autoShip({ Order: bad, User: FakeUser, orderId: 'o4' });
  assert.match(f.error, /Pickup location/); assert.match(bad.store.get('o4').shippingError, /Pickup location/);
  assert.equal(bad.store.get('o4').orderStatus, 'Pending');                  // the order itself is untouched

  process.env.SHIPROCKET_AUTO_SHIP = 'false';
  assert.equal((await service.autoShip({ Order, User: FakeUser, orderId: 'o1' })).skipped !== undefined, true);
  delete process.env.SHIPROCKET_AUTO_SHIP;
});

test('autoShip does nothing without Shiprocket credentials', async () => {
  const keep = process.env.SHIPROCKET_EMAIL; delete process.env.SHIPROCKET_EMAIL;
  const out = await service.autoShip({ Order: fakeOrderModel([baseOrder()]), User: FakeUser, orderId: 'o1' });
  process.env.SHIPROCKET_EMAIL = keep;
  assert.equal(out.skipped, 'not configured');
});

/* --------------------------------------------------------------- routes */
function serve(router, user) {
  const app = express(); app.use(express.json());
  app.use('/api/shipping', router);
  return new Promise(resolve => { const s = app.listen(0, () => resolve({ s, port: s.address().port })); });
}
const call = (port, method, path, { headers = {}, body } = {}) => new Promise((resolve, reject) => {
  const req = http.request({ port, method, path, headers: { 'Content-Type': 'application/json', ...headers } }, res => {
    let d = ''; res.on('data', c => d += c); res.on('end', () => resolve({ status: res.statusCode, body: d ? JSON.parse(d) : {} }));
  });
  req.on('error', reject); if (body) req.write(JSON.stringify(body)); req.end();
});

test('webhook: needs the token, updates the order, emails once on shipped and once on delivered', async () => {
  fakeShiprocket();
  const Order = fakeOrderModel([baseOrder({ orderStatus: 'Processing', trackingNumber: 'AWB123', shiprocketOrderId: '555' })]);
  const sent = [];
  const router = createShippingRouter({ Order, User: FakeUser, protect: (q, s, n) => n(), authorize: () => (q, s, n) => n(), notifyCustomer: async (o, kind) => sent.push(kind) });
  const { s, port } = await serve(router);
  try {
    assert.equal((await call(port, 'POST', '/api/shipping/webhook', { body: {} })).status, 401);
    assert.equal((await call(port, 'POST', '/api/shipping/webhook', { headers: { 'x-api-key': 'wrong' }, body: {} })).status, 401);
    const hdr = { 'x-api-key': 'hook-secret' };
    const transit = { awb: 'AWB123', sr_order_id: 555, order_id: 'NO-1001', current_status: 'IN TRANSIT', courier_name: 'Delhivery', scans: [{ date: '2026-10-02 09:00:00', activity: 'Picked up', location: 'Thanjavur', 'sr-status-label': 'PICKED UP' }] };
    const r1 = await call(port, 'POST', '/api/shipping/webhook', { headers: hdr, body: transit });
    assert.equal(r1.status, 200); assert.equal(r1.body.matched, true);
    assert.equal(Order.store.get('o1').orderStatus, 'Shipped');
    await call(port, 'POST', '/api/shipping/webhook', { headers: hdr, body: transit });               // duplicate delivery of the same event
    await call(port, 'POST', '/api/shipping/webhook', { headers: hdr, body: { ...transit, current_status: 'DELIVERED', scans: [...transit.scans, { date: '2026-10-04 11:00:00', activity: 'Delivered', 'sr-status-label': 'DELIVERED' }] } });
    assert.equal(Order.store.get('o1').orderStatus, 'Delivered'); assert.equal(Order.store.get('o1').isDelivered, true);
    assert.deepEqual(sent, ['shipped', 'delivered']);
    assert.equal((await call(port, 'POST', '/api/shipping/webhook', { headers: hdr, body: { awb: 'UNKNOWN' } })).body.matched, false);   // unknown parcel is fine
  } finally { s.close(); }
});

test('webhook is closed when no token is configured', async () => {
  const keep = process.env.SHIPROCKET_WEBHOOK_TOKEN; delete process.env.SHIPROCKET_WEBHOOK_TOKEN;
  const router = createShippingRouter({ Order: fakeOrderModel([]), User: FakeUser, protect: (q, s, n) => n(), authorize: () => (q, s, n) => n() });
  const { s, port } = await serve(router);
  try { assert.equal((await call(port, 'POST', '/api/shipping/webhook', { headers: { 'x-api-key': 'x' }, body: {} })).status, 503); }
  finally { s.close(); process.env.SHIPROCKET_WEBHOOK_TOKEN = keep; }
});

test('tracking lookup: owner and admin only, shows newest scan first', async () => {
  fakeShiprocket({ '/courier/track/awb/AWB123': () => ({ tracking_data: { shipment_status: 18, etd: '2026-10-05 00:00:00', shipment_track: [{ current_status: 'IN TRANSIT', courier_name: 'Delhivery' }],
    shipment_track_activities: [{ date: '2026-10-02 09:00:00', activity: 'Picked up', location: 'Thanjavur', 'sr-status-label': 'PICKED UP' }, { date: '2026-10-02 18:00:00', activity: 'Arrived at hub', location: 'Trichy', 'sr-status-label': 'IN TRANSIT' }] } }) });
  const Order = fakeOrderModel([baseOrder({ orderStatus: 'Processing', trackingNumber: 'AWB123', courierService: 'Delhivery', trackingUrl: 'https://shiprocket.co/tracking/AWB123' })]);
  let user = { id: 'u1', role: 'user' };
  const router = createShippingRouter({ Order, User: FakeUser, notifyCustomer: async () => { }, protect: (req, res, next) => { req.user = user; next(); }, authorize: () => (q, s, n) => n() });
  const { s, port } = await serve(router);
  try {
    const mine = await call(port, 'GET', '/api/shipping/track/NO-1001');
    assert.equal(mine.status, 200);
    assert.equal(mine.body.data.status, 'Shipped'); assert.equal(mine.body.data.awb, 'AWB123'); assert.equal(mine.body.data.courier, 'Delhivery');
    assert.equal(mine.body.data.events[0].activity, 'Arrived at hub'); assert.equal(mine.body.data.events.length, 2);
    user = { id: 'someone-else', role: 'user' };
    assert.equal((await call(port, 'GET', '/api/shipping/track/NO-1001')).status, 403);
    user = { id: 'admin', role: 'admin' };
    assert.equal((await call(port, 'GET', '/api/shipping/track/NO-1001')).status, 200);
    assert.equal((await call(port, 'GET', '/api/shipping/track/NO-404')).status, 404);
  } finally { s.close(); }
});

test('guest lookup: needs the right mobile, never reveals whether an order exists, and is rate limited', async () => {
  fakeShiprocket();
  const Order = fakeOrderModel([baseOrder({ orderStatus: 'Shipped', trackingNumber: 'AWB123', courierService: 'Delhivery', trackingUrl: 'https://shiprocket.co/tracking/AWB123', lastTrackingSync: new Date() })]);
  const router = createShippingRouter({ Order, User: FakeUser, protect: (q, s, n) => n(), authorize: () => (q, s, n) => n(), notifyCustomer: async () => { } });
  const { s, port } = await serve(router);
  try {
    const ok = await call(port, 'POST', '/api/shipping/lookup', { body: { orderNumber: '#NO-1001', phone: '098765 43210' } });
    assert.equal(ok.status, 200); assert.equal(ok.body.data.orderNumber, 'NO-1001'); assert.equal(ok.body.data.awb, 'AWB123'); assert.equal(ok.body.data.courier, 'Delhivery');
    assert.equal(ok.body.data.shippingAddress, undefined);                         // no personal data comes back
    const wrongPhone = await call(port, 'POST', '/api/shipping/lookup', { body: { orderNumber: 'NO-1001', phone: '9000000000' } });
    const wrongOrder = await call(port, 'POST', '/api/shipping/lookup', { body: { orderNumber: 'NO-9999', phone: '9876543210' } });
    assert.equal(wrongPhone.status, 404); assert.equal(wrongOrder.status, 404);
    assert.equal(wrongPhone.body.message, wrongOrder.body.message);                // identical answers
    assert.equal((await call(port, 'POST', '/api/shipping/lookup', { body: { orderNumber: 'NO-1001' } })).status, 404);
    let last; for (let i = 0; i < 14; i++) last = await call(port, 'POST', '/api/shipping/lookup', { body: { orderNumber: 'NO-1001', phone: '9000000000' } });
    assert.equal(last.status, 429);
  } finally { s.close(); }
});

/* ------------------------------------------------------ background sync */
function queryModel(orders) {
  const val = (o, k) => o[k] === undefined ? null : o[k];
  const ok = (o, q) => Object.entries(q).every(([k, c]) => {
    if (k === '$or') return c.some(x => ok(o, x));
    const v = val(o, k);
    if (c && typeof c === 'object' && !(c instanceof Date)) {
      if (c.$in && !c.$in.includes(v)) return false;
      if (c.$nin && c.$nin.includes(v)) return false;
      if (c.$lt && !(v && new Date(v) < c.$lt)) return false;
      return true;
    }
    return c === null ? v === null : String(v) === String(c);
  });
  const m = fakeOrderModel(orders);
  m.find = q => { const list = [...m.store.values()].filter(o => ok(o, q)); return { sort: () => ({ limit: async () => list }) }; };
  m.findOneAndUpdate = async (q, u) => { const o = m.store.get(q._id); if (!o || !ok(o, q)) return null; Object.assign(o, u.$set); return o; };
  return m;
}
test('background sync: sends missed paid orders, picks up a courier booked in Shiprocket, and moves tracking on', async () => {
  const old = new Date(Date.now() - 3600e3).toISOString();
  const Order = queryModel([
    baseOrder({ _id: 'a', paymentMethod: 'Razorpay', isPaid: true, createdAt: old, shippingError: 'fetch failed' }),          // never reached Shiprocket
    baseOrder({ _id: 'b', paymentMethod: 'Razorpay', isPaid: true, createdAt: old, shippingError: 'Pincode not serviceable' }), // waits for the admin
    baseOrder({ _id: 'c', orderNumber: 'NO-C', paymentMethod: 'Razorpay', isPaid: true, orderStatus: 'Processing', shiprocketOrderId: '901', shiprocketShipmentId: '902' }),
    baseOrder({ _id: 'd', orderNumber: 'NO-D', paymentMethod: 'Razorpay', isPaid: true, orderStatus: 'Processing', shiprocketOrderId: '903', shiprocketShipmentId: '904', trackingNumber: 'AWB-D' }),
    baseOrder({ _id: 'e', paymentMethod: 'Razorpay', isPaid: false, createdAt: old }),                                           // unpaid: left alone
  ]);
  const mails = [];
  const calls = fakeShiprocket({
    '/orders/show/901': () => ({ data: { id: 901, shipments: { id: 902, awb: 'AWB-C', courier: 'Blue Dart' } } }),
    '/courier/track/awb/AWB-D': () => ({ tracking_data: { shipment_status: 7, shipment_track: [{ current_status: 'DELIVERED', courier_name: 'Delhivery' }], shipment_track_activities: [{ date: '2026-12-16 10:00', activity: 'Delivered', location: 'Thanjavur' }] } }),
  });
  const r = await service.syncOpenOrders({ Order, User: FakeUser, notify: async (o, kind) => mails.push(kind) });
  assert.deepEqual(r, { sent: 1, booked: 1, tracked: 2, errors: 0 });   // c is tracked as soon as its courier appears
  const g = id => Order.store.get(id);
  assert.equal(g('a').shiprocketOrderId, '555'); assert.equal(g('a').trackingNumber, null);   // sent, courier still to book
  assert.equal(g('b').shiprocketOrderId, undefined);
  assert.equal(g('c').trackingNumber, 'AWB-C'); assert.equal(g('c').courierService, 'Blue Dart'); assert.match(g('c').trackingUrl, /AWB-C/);
  assert.equal(g('d').orderStatus, 'Delivered'); assert.deepEqual(mails, ['delivered']);
  assert.equal(g('e').shiprocketOrderId, undefined);
  assert.equal(calls.filter(c => c.path === '/courier/assign/awb').length, 0);                // the sync never books a courier
});
test('background sync does nothing without Shiprocket credentials', async () => {
  const keep = process.env.SHIPROCKET_EMAIL; delete process.env.SHIPROCKET_EMAIL;
  const r = await service.syncOpenOrders({ Order: queryModel([]), User: FakeUser });
  process.env.SHIPROCKET_EMAIL = keep;
  assert.deepEqual(r, { sent: 0, booked: 0, tracked: 0, errors: 0 });
});

test('Book in Shiprocket: sends the order without a courier, opens its Shiprocket page, and picks up the courier booked there', async () => {
  const Order = queryModel([baseOrder({ _id: 'aaaaaaaaaaaaaaaaaaaaaaaa', orderNumber: 'NO-7', paymentMethod: 'Razorpay', isPaid: true }),
                            baseOrder({ _id: 'bbbbbbbbbbbbbbbbbbbbbbbb', orderNumber: 'NO-8', paymentMethod: 'Razorpay', isPaid: false })]);
  const router = createShippingRouter({ Order, User: FakeUser, notifyCustomer: async () => {}, protect: (_q, _r, next) => next(), authorize: () => ((_q, _r, next) => next()) });
  const { s, port } = await serve(router);
  let booked = false;
  const calls = fakeShiprocket({ '/orders/show/555': () => ({ data: { shipments: { id: 777, awb: booked ? 'AWB-SR' : '', courier: booked ? 'Ekart' : '' } } }) });
  try {
    const page = await call(port, 'POST', '/api/shipping/NO-7/shiprocket-page');
    assert.equal(page.status, 200); assert.equal(page.body.url, 'https://app.shiprocket.in/seller/orders/details/555');
    assert.equal(calls.filter(c => c.path === '/courier/assign/awb').length, 0);                 // the courier is chosen in Shiprocket
    assert.equal((await call(port, 'POST', '/api/shipping/NO-7/shiprocket-page')).body.url, page.body.url);
    assert.equal(calls.filter(c => c.path === '/orders/create/adhoc').length, 1);               // sent once
    assert.equal((await call(port, 'POST', '/api/shipping/NO-8/shiprocket-page')).status, 409);  // unpaid

    assert.equal((await call(port, 'POST', '/api/shipping/NO-7/check-courier')).body.booked, false);
    booked = true;
    const back = await call(port, 'POST', '/api/shipping/NO-7/check-courier');
    assert.equal(back.body.booked, true); assert.equal(back.body.awb, 'AWB-SR');
    assert.equal(Order.store.get('aaaaaaaaaaaaaaaaaaaaaaaa').courierService, 'Ekart');

    const list = await call(port, 'POST', '/api/shipping/shiprocket-page', { body: { ids: ['bbbbbbbbbbbbbbbbbbbbbbbb', 'not-an-id'] } });
    assert.equal(list.body.url, 'https://app.shiprocket.in/seller/orders/new'); assert.equal(list.body.sent, 0);
  } finally { s.close(); }
});
test('the Shiprocket page link only ever points to https', () => {
  process.env.SHIPROCKET_PANEL_URL = 'javascript:alert({id})';
  assert.equal(sr.panelUrl(9), 'https://app.shiprocket.in/seller/orders/new');
  delete process.env.SHIPROCKET_PANEL_URL;
  assert.equal(sr.panelUrl('x'), 'https://app.shiprocket.in/seller/orders/new');
});

test('the Shiprocket password reaches Shiprocket whole, whatever characters it has', async () => {
  const dotenv = require('dotenv'), keep = { ...process.env }, sent = [];
  sr._setFetch(async (_url, o) => { sent.push(JSON.parse(o.body)); return { ok: true, status: 200, json: async () => ({ token: 't' }) }; });
  try {
    for (const password of ['ab#cd$1&e', '#start', '"quoted"', "it's", 'plain']) {
      delete process.env.SHIPROCKET_PASSWORD;
      Object.assign(process.env, dotenv.parse('SHIPROCKET_PASSWORD_B64=' + Buffer.from(password).toString('base64') + '\nNEXT=1\n'));
      assert.equal(sr.isConfigured(), true);
      await sr.verifyConnection();
      assert.equal(sent.pop().password, password);
    }
  } finally { delete process.env.SHIPROCKET_PASSWORD_B64; process.env.SHIPROCKET_PASSWORD = keep.SHIPROCKET_PASSWORD; sr._setFetch((...a) => fetch(...a)); }
});
