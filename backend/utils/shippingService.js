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
 * Creates the shipment for a freshly placed order (COD, or prepaid and paid).
 * `force` re-tries an order that previously failed.
 */
async function autoShip({ Order, User, orderId, force = false, getSettings }) {
  if (!shiprocket.isConfigured()) return { skipped: 'not configured' };
  const options = shiprocket.bookingOptions(getSettings ? (await getSettings()).shipping : undefined);
  if (!force && !options.automatic) return { skipped: 'auto-ship disabled' };
  const order = await Order.findById(orderId);
  if (!order) return { skipped: 'order not found' };
  if (!['Pending','Processing','Packed'].includes(order.orderStatus)) return { skipped: 'order is no longer awaiting dispatch' };
  const cod = String(order.paymentMethod).toUpperCase() === 'COD';
  if (!cod && !order.isPaid) return { skipped: 'waiting for payment' };
  if (order.trackingNumber && (!order.shippingError || !order.shiprocketShipmentId)) return { skipped: 'already shipped' };

  const user = User ? await User.findById(order.user).select('name email phone').lean() : null;
  // Both the payment callback and the admin can book this order, including on different workers.
  const claimed = await Order.findOneAndUpdate({
    _id: order._id, orderStatus: order.orderStatus, trackingNumber: order.trackingNumber || null,
    $or: [{ shippingBookingUntil: null }, { shippingBookingUntil: { $lt: new Date() } }]
  }, { $set: { shippingBookingUntil: new Date(Date.now() + 5 * 60 * 1000) } });
  if (!claimed) return { skipped: 'booking in progress or order changed' };
  try {
    const out = await shiprocket.createShipment(order, user, {
      assignAwb: true,
      pickup: options.pickup,
      existing: { shiprocketOrderId: order.shiprocketOrderId, shipmentId: order.shiprocketShipmentId, awb: order.trackingNumber, courier: order.courierService },
    });
    const events = (order.trackingEvents || []).concat([{ at: new Date(), status: 'Shipment created', activity: out.courier ? 'Courier assigned: ' + out.courier : 'Shipment created', location: '' }]);
    const update = {
      shiprocketOrderId: out.shiprocketOrderId,
      shiprocketShipmentId: out.shipmentId,
      trackingNumber: out.awb,
      courierService: out.courier,
      trackingUrl: out.trackingUrl,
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
    log('shipment created for', order.orderNumber || order._id, 'AWB', out.awb, out.courier);
    return { ok: true, awb: out.awb, pickupError: out.pickupError || '' };
  } catch (err) {
    const partial = err.partial || {};
    const msg = String(err.message || err).slice(0, 300);
    const update = { shippingError: msg, shippingBookingUntil: null };
    if (partial.shiprocketOrderId) { update.shiprocketOrderId = partial.shiprocketOrderId; update.shiprocketShipmentId = partial.shipmentId; }
    try { await Order.findByIdAndUpdate(order._id, update); } catch (_) { /* logged below */ }
    console.error('[Shipping] could not ship', order.orderNumber || order._id, '-', msg);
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

module.exports = { autoShip, handleWebhook, refreshTracking, cancelForOrder, applyTracking, publicTracking, REFRESH_AFTER_MS };
