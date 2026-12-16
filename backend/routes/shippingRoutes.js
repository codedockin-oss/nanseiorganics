'use strict';
const express = require('express');
const crypto = require('crypto');
const service = require('../utils/shippingService');
const shiprocket = require('../utils/shiprocket');

/**
 * Shipping routes. `deps` can be injected (tests do); production uses the real models.
 *
 *   POST /api/shipping/webhook        Shiprocket → us. Public, protected by the x-api-key token.
 *   POST /api/shipping/lookup         Guest tracking: order number + mobile number on the order.
 *   GET  /api/shipping/track/:id      Customer (own order) or admin. :id is the order's _id or order number.
 *   POST /api/shipping/:id/ship       Admin safety net: retry a shipment that failed.
 */
module.exports = function createShippingRouter(deps = {}) {
  const Order = deps.Order || require('../models/Order');
  const User = deps.User || require('../models/User');
  const { protect, authorize } = deps.protect ? deps : require('../middleware/auth');
  const notifyCustomer = deps.notifyCustomer || require('../utils/shippingEmails').notifyCustomer;
  const router = express.Router();
  const notify = (order, kind) => notifyCustomer(order, kind, User);

  const findOrder = id => /^[0-9a-fA-F]{24}$/.test(String(id)) ? Order.findById(id) : Order.findOne({ orderNumber: String(id) });

  function tokenOk(got, expected) {
    const a = Buffer.from(String(got || '')), b = Buffer.from(String(expected || ''));
    return a.length === b.length && a.length > 0 && crypto.timingSafeEqual(a, b);
  }

  router.post('/webhook', async (req, res) => {
    const expected = process.env.SHIPROCKET_WEBHOOK_TOKEN;
    if (!expected) return res.status(503).json({ success: false, message: 'Shipping webhook is not configured' });
    if (!tokenOk(req.get('x-api-key'), expected)) return res.status(401).json({ success: false, message: 'Unauthorized' });
    try {
      const out = await service.handleWebhook({ Order, payload: req.body || {}, notify });
      res.status(200).json({ success: true, matched: out.matched });
    } catch (err) {
      // answer 200 so Shiprocket doesn't hammer us with retries; the live lookup will catch up later
      console.error('[Shipping] webhook error:', err.message);
      res.status(200).json({ success: true, matched: false });
    }
  });

  /* Guest lookup: order number + the mobile number used on the order. Wrong combinations all get the same answer,
     and each IP is limited, so this cannot be used to discover which order numbers exist. */
  const hits = new Map();
  function limited(ip) {
    const now = Date.now(), w = 15 * 60 * 1000, list = (hits.get(ip) || []).filter(x => now - x < w);
    list.push(now); hits.set(ip, list);
    if (hits.size > 5000) { for (const [k, v] of hits) if (!v.some(x => now - x < w)) hits.delete(k); }
    return list.length > 12;
  }
  const last10 = s => String(s || '').replace(/\D/g, '').slice(-10);
  router.post('/lookup', async (req, res) => {
    const notFound = () => res.status(404).json({ success: false, message: 'We could not find that order. Please check the order number and mobile number.' });
    try {
      if (limited(req.ip || 'unknown')) return res.status(429).json({ success: false, message: 'Too many tries. Please wait a few minutes and try again.' });
      const num = String((req.body && req.body.orderNumber) || '').trim().replace(/^#/, '').slice(0, 40);
      const phone = last10(req.body && req.body.phone);
      if (!num || phone.length < 10) return notFound();
      let order = await Order.findOne({ orderNumber: num });
      if (!order && /^[0-9a-fA-F]{24}$/.test(num)) order = await Order.findById(num);
      if (!order || last10(order.shippingAddress && order.shippingAddress.phone) !== phone) return notFound();
      order = await service.refreshTracking({ Order, order, notify });
      res.json({ success: true, data: service.publicTracking(order) });
    } catch (err) {
      console.error('[Shipping] lookup error:', err.message);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  });

  router.get('/track/:id', protect, async (req, res) => {
    try {
      let order = await findOrder(req.params.id);
      if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
      const isOwner = String(order.user) === String(req.user.id || req.user._id);
      if (!isOwner && req.user.role !== 'admin') return res.status(403).json({ success: false, message: 'Not authorized' });
      order = await service.refreshTracking({ Order, order, notify });
      res.json({ success: true, data: service.publicTracking(order) });
    } catch (err) {
      console.error('[Shipping] track error:', err.message);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  });

  router.post('/connection', protect, authorize('admin'), async (_req, res) => {
    if (!shiprocket.isConfigured()) return res.status(503).json({ success: false, message: 'Set the Shiprocket API email and password on the server first.' });
    try {
      await shiprocket.verifyConnection();
      res.json({ success: true, message: 'Shiprocket accepted the API credentials.' });
    } catch (err) {
      const denied = [401, 403].includes(err.status);
      res.status(502).json({ success: false, message: denied ? 'Shiprocket declined the API credentials.' : 'Could not verify the Shiprocket connection. Check the API account and try again.' });
    }
  });

  router.post('/:id/refresh', protect, authorize('admin'), async (req, res) => {
    try {
      const order = await findOrder(req.params.id);
      if (!order) return res.status(404).json({ success:false, message:'Order not found.' });
      if (!shiprocket.isConfigured() || !order.trackingNumber || ['Delivered','Cancelled','Refunded'].includes(order.orderStatus)) {
        return res.status(409).json({ success:false, message:'Tracking requires an active shipment with an AWB and a Shiprocket connection.' });
      }
      const current = await service.refreshTracking({ Order, order, notify, force:true });
      res.json({success:true,data:service.publicTracking(current)});
    } catch (_) {
      res.status(502).json({ success:false, message:'Unable to refresh the courier scans. Try again shortly.' });
    }
  });

  router.post('/:id/cancel', protect, authorize('admin'), async (req, res, next) => {
    try {
      const order = await findOrder(req.params.id);
      if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
      if (!['Cancelled','Refunded'].includes(order.orderStatus)) return res.status(409).json({ success: false, message: 'Cancel the store order first.' });
      const result = await service.cancelForOrder(order, Order);
      if (!result.ok) return res.status(result.skipped ? 409 : 502).json({ success:false, message: result.error || 'No configured Shiprocket booking was found.' });
      res.json({ success:true, message:'Courier booking cancelled.' });
    } catch (err) { next(err); }
  });

  router.post('/:id/label', protect, authorize('admin'), async (req, res, next) => {
    try {
      const order = await findOrder(req.params.id);
      if (!order) return res.status(404).json({ success:false, message:'Order not found.' });
      if (!order.shiprocketShipmentId || !order.trackingNumber || ['Cancelled','Refunded'].includes(order.orderStatus)) {
        return res.status(409).json({ success:false, message:'A current Shiprocket booking with an AWB is required.' });
      }
      res.set('Cache-Control','no-store');
      try {
        const url = await shiprocket.generateLabel(order.shiprocketShipmentId);
        res.json({ success:true, url });
      } catch {
        res.status(502).json({ success:false, message:'Shiprocket did not return a label. Check the booking and try again.' });
      }
    } catch (err) { next(err); }
  });

  router.post('/:id/invoice', protect, authorize('admin'), async (req, res, next) => {
    try {
      const order = await findOrder(req.params.id);
      if (!order) return res.status(404).json({ success:false, message:'Order not found.' });
      if (!order.shiprocketOrderId) return res.status(409).json({ success:false, message:'Book the order with Shiprocket first.' });
      res.set('Cache-Control','no-store');
      try {
        const url = await shiprocket.generateInvoice(order.shiprocketOrderId);
        res.json({ success:true, url });
      } catch {
        res.status(502).json({ success:false, message:'Shiprocket did not return an invoice. Try again shortly.' });
      }
    } catch (err) { next(err); }
  });

  /** Book in Shiprocket: makes sure the order is in Shiprocket (no courier yet) and returns its page there. */
  router.post('/:id/shiprocket-page', protect, authorize('admin'), async (req, res) => {
    try {
      let order = await findOrder(req.params.id);
      if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
      if (!shiprocket.isConfigured()) return res.status(409).json({ success: false, message: 'Shiprocket is not connected yet. Add the Shiprocket login on the server first.' });
      if (!order.shiprocketOrderId) {
        if (!order.isPaid) return res.status(409).json({ success: false, message: 'This order is not paid yet.' });
        const out = await service.autoShip({ Order, User, orderId: order._id, force: true, assignAwb: false, getSettings: deps.getSettings || require('../utils/settings').getStoreSettings });
        if (out.error) return res.status(502).json({ success: false, message: out.error });
        order = await findOrder(req.params.id);
        if (!order || !order.shiprocketOrderId) return res.status(409).json({ success: false, message: 'The order could not be sent to Shiprocket' + (out.skipped ? ' (' + out.skipped + ')' : '') + '.' });
      }
      res.set('Cache-Control', 'no-store');
      res.json({ success: true, url: shiprocket.panelUrl(order.shiprocketOrderId), shiprocketOrderId: order.shiprocketOrderId });
    } catch (err) {
      console.error('[Shipping] shiprocket page error:', err.message);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  });

  /** Several orders: sends any that are not in Shiprocket yet, then returns Shiprocket's list of orders to ship. */
  router.post('/shiprocket-page', protect, authorize('admin'), async (req, res) => {
    try {
      if (!shiprocket.isConfigured()) return res.status(409).json({ success: false, message: 'Shiprocket is not connected yet. Add the Shiprocket login on the server first.' });
      const ids = (Array.isArray(req.body && req.body.ids) ? req.body.ids : []).map(String).filter(id => /^[0-9a-fA-F]{24}$/.test(id)).slice(0, 100);
      let sent = 0, failed = 0;
      for (const id of ids) {
        const o = await Order.findById(id);
        if (!o || o.shiprocketOrderId || !o.isPaid) continue;
        const out = await service.autoShip({ Order, User, orderId: o._id, force: true, assignAwb: false, getSettings: deps.getSettings || require('../utils/settings').getStoreSettings }).catch(e => ({ error: e.message }));
        if (out.ok) sent++; else failed++;
      }
      res.json({ success: true, url: shiprocket.panelListUrl(), sent, failed });
    } catch (err) {
      console.error('[Shipping] shiprocket list error:', err.message);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  });

  /** Back from Shiprocket: was the courier booked there? */
  router.post('/:id/check-courier', protect, authorize('admin'), async (req, res) => {
    try {
      const order = await findOrder(req.params.id);
      if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
      if (order.trackingNumber) return res.json({ success: true, booked: true, awb: order.trackingNumber, courier: order.courierService || '' });
      const w = await service.pickUpCourier({ Order, order });
      res.json({ success: true, booked: !!w, awb: w ? w.trackingNumber : '', courier: w ? w.courierService || '' : '' });
    } catch (err) {
      res.status(502).json({ success: false, message: 'Shiprocket could not be reached. Try again in a minute.' });
    }
  });

  router.post('/:id/ship', protect, authorize('admin'), async (req, res) => {
    try {
      const order = await findOrder(req.params.id);
      if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
      const out = await service.autoShip({ Order, User, orderId: order._id, force: true, getSettings: deps.getSettings || require('../utils/settings').getStoreSettings });
      if (out.error) return res.status(502).json({ success: false, message: out.error });
      if (out.skipped) {
        if (out.skipped === 'already shipped') return res.json({ success: true, message: 'This order already has a courier booking.' });
        return res.status(409).json({ success: false, message: 'Shipment was not booked (' + out.skipped + ').' });
      }
      res.json({ success: true, data: out, message: out.pickupError ? 'AWB ' + out.awb + ' assigned. Pickup needs attention in Shiprocket.' : 'Courier booked' + (out.courier ? ' with ' + out.courier : '') + ' · AWB ' + out.awb });
    } catch (err) {
      console.error('[Shipping] ship error:', err.message);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  });

  return router;
};
