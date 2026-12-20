'use strict';
/**
 * Order ⇄ Shiprocket glue. Every function takes the models it needs, so it can be tested without MongoDB.
 * Nothing here ever throws into the order flow: shipping problems are stored on the order (shippingError)
 * and logged — the customer's order is never blocked by a courier problem.
 */
const shiprocket = require('./shiprocket');

const REFRESH_AFTER_MS = 15 * 60 * 1000;

const log = (...a) => console.log('[Shipping]', ...a);

/**
 * Sends a paid order to Shiprocket. The courier is booked as well when `force` is set (the admin's
 * "Book courier" button) or when the store is set to book couriers automatically.
 */
async function autoShip({ Order, User, orderId, force = false, assignAwb, getSettings }) {
  if (!shiprocket.isConfigured()) return { skipped: 'not configured' };
  const options = shiprocket.bookingOptions(getSettings ? (await getSettings()).shipping : undefined);
  const assign = typeof assignAwb === 'boolean' ? assignAwb : (force || options.automatic);
  const order = await Order.findById(orderId);
  if (!order) return { skipped: 'order not found' };
  if (!['Pending','Processing','Packed'].includes(order.orderStatus)) return { skipped: 'order is no longer awaiting dispatch' };
  const cod = String(order.paymentMethod).toUpperCase() === 'COD';
  if (!cod && !order.isPaid) return { skipped: 'waiting for payment' };
  if (order.trackingNumber && (!order.shippingError || !order.shiprocketShipmentId)) return { skipped: 'already shipped' };
  if (!assign && order.shiprocketShipmentId) return { skipped: 'already in Shiprocket' };

  const user = User ? await User.findById(order.user).select('name email phone').lean() : null;
  // Both the payment callback and the admin can book this order, including on different workers.
  const claimed = await Order.findOneAndUpdate({
    _id: order._id, orderStatus: order.orderStatus, trackingNumber: order.trackingNumber || null,
    $or: [{ shippingBookingUntil: null }, { shippingBookingUntil: { $lt: new Date() } }]
  }, { $set: { shippingBookingUntil: new Date(Date.now() + 5 * 60 * 1000) } });
  if (!claimed) return { skipped: 'booking in progress or order changed' };
  try {
    const out = await shiprocket.createShipment(order, user, {
      assignAwb: assign,
      pickup: options.pickup,
      existing: { shiprocketOrderId: order.shiprocketOrderId, shipmentId: order.shiprocketShipmentId, awb: order.trackingNumber, courier: order.courierService },
    });
    const events = (order.trackingEvents || []).concat([out.awb
      ? { at: new Date(), status: 'Courier booked', activity: 'Courier assigned: ' + (out.courier || 'courier'), location: '' }
      : { at: new Date(), status: 'Confirmed', activity: 'Order confirmed, being packed', location: '' }]);
    const update = {
      shiprocketOrderId: out.shiprocketOrderId,
      shiprocketShipmentId: out.shipmentId,
      trackingNumber: out.awb || null,
      courierService: out.courier,
      trackingUrl: out.awb ? out.trackingUrl : '',
      shippingError: out.pickupError || '',
      shippingBookingUntil: null,
      trackingEvents: events,
    };
    await Order.findByIdAndUpdate(order._id, update);
    if (order.orderStatus === 'Pending') await Order.findOneAndUpdate({ _id: order._id, orderStatus: 'Pending' }, { $set: { orderStatus: 'Processing' } });
    const latest = await Order.findById(order._id);
    if (latest && ['Cancelled','Refunded'].includes(latest.orderStatus)) {
      await cancelForOrder(latest, Order);
      return { skipped: 'order cancelled while the courier was being booked' };
    }
    log(out.awb ? 'courier booked for' : 'sent to Shiprocket:', order.orderNumber || order._id, out.awb || '', out.courier || '');
    return { ok: true, awb: out.awb, courier: out.courier, pickupError: out.pickupError || '' };
  } catch (err) {
    const partial = err.partial || {};
    const msg = String(err.message || err).slice(0, 300);
    const update = { shippingError: msg, shippingBookingUntil: null };
    if (partial.shiprocketOrderId) { update.shiprocketOrderId = partial.shiprocketOrderId; update.shiprocketShipmentId = partial.shipmentId; }
    try { await Order.findByIdAndUpdate(order._id, update); } catch (_) { /* logged below */ }
    console.error('[Shipping] could not ship', order.orderNumber || order._id, '-', msg);
    // tell the store owner (at most once a day per order while it keeps failing)
    if (order.isPaid && !['Cancelled','Refunded'].includes(order.orderStatus)) require('./mailer').on.shippingFailed(order, msg);
    return { error: msg };
  }
}

async function findOrderForPayload(Order, p) {
  const or = [];
  if (p.awb) or.push({ trackingNumber: String(p.awb) });
  if (p.sr_order_id) or.push({ shiprocketOrderId: String(p.sr_order_id) });
  if (p.order_id) or.push({ orderNumber: String(p.order_id) });
  if (!or.length) return null;
  return Order.findOne({ $or: or });
}

/** Applies one tracking payload (webhook or live lookup) to its order. Returns the update summary. */
async function applyTracking({ Order, order, payload, notify }) {
  const r = shiprocket.buildTrackingUpdate(order, payload);
  const written = await Order.findOneAndUpdate(
    { _id:order._id, orderStatus:order.orderStatus, lastTrackingSync:order.lastTrackingSync || null },
    { $set:r.update }
  );
  if (!written) return { changed:false, update:{} };
  if (notify) {
    // the email should show the courier and tracking number this update just brought in
    const latest = Object.assign({}, order.toObject ? order.toObject() : order, r.update);
    if (r.becameDelivered) await notify(latest, 'delivered');
    else if (r.becameRto) await notify(latest, 'rto');
    else if (r.becameAttempt) await notify(latest, 'attempt');
    else if (r.becameOutForDelivery) await notify(latest, 'out_for_delivery');
    else if (r.becameShipped) await notify(latest, 'shipped');
  }
  return r;
}

async function handleWebhook({ Order, payload, notify }) {
  const order = await findOrderForPayload(Order, payload || {});
  if (!order) return { matched: false };
  const r = await applyTracking({ Order, order, payload, notify });
  return { matched: true, status: r.update.orderStatus || order.orderStatus };
}

/** Live lookup when the customer opens tracking and our stored data is stale. */
async function refreshTracking({ Order, order, notify, force = false }) {
  if (!shiprocket.isConfigured() || !order.trackingNumber) return order;
  const last = order.lastTrackingSync ? new Date(order.lastTrackingSync).getTime() : 0;
  if (!force && Date.now() - last < REFRESH_AFTER_MS) return order;
  if (order.orderStatus === 'Delivered' || order.orderStatus === 'Cancelled') return order;
  try {
    const payload = await shiprocket.trackAwb(order.trackingNumber);
    await applyTracking({ Order, order, payload, notify });
    return (await Order.findById(order._id)) || order;
  } catch (err) {
    if (force) throw err;
    console.warn('[Shipping] live tracking failed:', err.message);
    return order;
  }
}

/** Called when an order is cancelled — releases the courier booking if one exists and hasn't been picked up. */
async function cancelForOrder(order, Order) {
  if (!shiprocket.isConfigured() || !order.shiprocketOrderId) return { skipped: true };
  if (order.courierCancelledAt) return { ok: true };
  try {
    const result = await shiprocket.cancelShipment(order.shiprocketOrderId);
    if (result.status === false || result.status === 0 || result.errors) throw new Error('Shiprocket declined the cancellation. Check the shipment in Shiprocket.');
    if (Order) await Order.findByIdAndUpdate(order._id, { courierCancelledAt: new Date(), courierCancelError: '' });
    return { ok: true };
  } catch (err) {
    const message = String(err.message).slice(0,300);
    if (Order) await Order.findByIdAndUpdate(order._id, { courierCancelError: message }).catch(() => {});
    return { error: message };
  }
}

/** Customer-facing shape of an order's tracking, for GET /api/shipping/track/:id */
function publicTracking(order) {
  // where the parcel is, in the five steps the tracking page draws
  const s = order.orderStatus;
  let stage = order.shipmentStage || '';
  if (s === 'Delivered') stage = 'delivered';
  else if (s === 'Cancelled' || s === 'Refunded') stage = 'cancelled';
  else if (!stage) stage = s === 'Shipped' ? 'shipped' : s === 'Packed' ? 'packed' : s === 'Processing' ? 'confirmed' : 'placed';
  return {
    orderNumber: order.orderNumber || String(order._id),
    status: order.orderStatus,
    stage,
    label: order.shipmentLabel || '',
    placedAt: order.createdAt || null,
    paymentMethod: order.paymentMethod || '',
    total: order.totalPrice,
    items: (order.items || []).map(i => ({ name: i.name, quantity: i.quantity, size: i.selectedQuantity || '' })),
    city: (order.shippingAddress && order.shippingAddress.city) || '',
    shipmentStatus: order.shipmentStatus || '',
    courier: order.courierService || '',
    awb: order.trackingNumber || '',
    trackingUrl: order.trackingUrl || '',
    estimatedDelivery: order.estimatedDelivery || null,
    deliveredAt: order.deliveredAt || null,
    events: (order.trackingEvents || []).map(e => ({ at: e.at, status: e.status, activity: e.activity, location: e.location })).sort((a, b) => new Date(b.at) - new Date(a.at)),
  };
}

const OPEN = ['Pending', 'Processing', 'Packed'];

/** Asks Shiprocket whether a courier was booked for this order in their panel; if so, stores it here.
    Returns the updated order, or null when no courier is booked yet. Throws when Shiprocket can't be reached. */
async function pickUpCourier({ Order, order, now = Date.now() }) {
  if (!order || !order.shiprocketOrderId || order.trackingNumber || !OPEN.includes(order.orderStatus)) return null;
  const d = await shiprocket.orderDetails(order.shiprocketOrderId);
  if (!d.awb) return null;
  const events = (order.trackingEvents || []).concat([{ at: new Date(now), status: 'Courier booked', activity: 'Courier assigned: ' + (d.courier || 'courier'), location: '' }]);
  const set = { trackingNumber: d.awb, courierService: d.courier || order.courierService || '', trackingUrl: shiprocket.trackingUrlFor(d.awb), shippingError: '', trackingEvents: events };
  if (d.shipmentId && !order.shiprocketShipmentId) set.shiprocketShipmentId = d.shipmentId;
  if (order.orderStatus === 'Pending') set.orderStatus = 'Processing';
  const w = await Order.findOneAndUpdate({ _id: order._id, orderStatus: order.orderStatus, $or: [{ trackingNumber: null }, { trackingNumber: '' }] }, { $set: set }, { new: true });
  if (w) log('courier booked in Shiprocket for', order.orderNumber || order._id, d.awb);
  return w;
}
const networkError = e => /fetch failed|ECONN|ETIMEDOUT|ENOTFOUND|socket|network|timed? ?out|abort|HTTP 5\d\d/i.test(String(e || ''));

/**
 * Background check, every 30 minutes on the server. Keeps orders moving without anyone pressing a button:
 *  1. paid orders that never reached Shiprocket (network trouble) are sent again;
 *  2. a courier booked in the Shiprocket dashboard is picked up here (AWB, courier, tracking link);
 *  3. booked parcels get their latest scans, so Shipped / Delivered and the customer emails happen on their own.
 * Works even when the Shiprocket webhook is not set up. Never throws.
 */
async function syncOpenOrders({ Order, User, notify, getSettings, now = Date.now(), limit = 60, staleMs = 25 * 60 * 1000 }) {
  const out = { sent: 0, booked: 0, tracked: 0, errors: 0 };
  if (!shiprocket.isConfigured()) return out;
  const many = async (q, sort) => { const r = Order.find(q); return (r && r.sort ? r.sort(sort || { createdAt: 1 }).limit(limit) : r); };
  try {
    // 1. not in Shiprocket yet
    const unsent = await many({ orderStatus: { $in: OPEN }, isPaid: true, $or: [{ shiprocketOrderId: null }, { shiprocketOrderId: '' }], createdAt: { $lt: new Date(now - 2 * 60 * 1000) } });
    for (const o of unsent || []) {
      if (o.shippingError && !networkError(o.shippingError)) continue;      // address or weight problems wait for the admin
      const r = await autoShip({ Order, User, orderId: o._id, getSettings }).catch(e => ({ error: e.message }));
      if (r.ok) out.sent++; else if (r.error) out.errors++;
    }
    // 2. in Shiprocket, no courier yet: was one booked in the Shiprocket dashboard?
    const waiting = await many({ orderStatus: { $in: OPEN }, shiprocketOrderId: { $nin: [null, ''] }, $or: [{ trackingNumber: null }, { trackingNumber: '' }] });
    for (const o of waiting || []) {
      try { if (await pickUpCourier({ Order, order: o, now })) out.booked++; } catch (e) { out.errors++; }
    }
    // 3. booked: fetch the latest scans
    const moving = await many({ orderStatus: { $in: OPEN.concat('Shipped') }, trackingNumber: { $nin: [null, ''] }, $or: [{ lastTrackingSync: null }, { lastTrackingSync: { $lt: new Date(now - staleMs) } }] }, { lastTrackingSync: 1 });
    for (const o of moving || []) {
      try { await refreshTracking({ Order, order: o, notify, force: true }); out.tracked++; } catch (e) { out.errors++; }
    }
  } catch (e) {
    console.warn('[Shipping] background sync failed:', e.message);
  }
  return out;
}

module.exports = { syncOpenOrders, pickUpCourier, autoShip, handleWebhook, refreshTracking, cancelForOrder, applyTracking, publicTracking, REFRESH_AFTER_MS };
