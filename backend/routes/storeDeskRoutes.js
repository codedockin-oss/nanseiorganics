const express = require('express');
const mongoose = require('mongoose');
const { protect, admin } = require('../middleware/auth');

const enquirySchema = new mongoose.Schema({
  name: { type: String, required: true, maxlength: 100 },
  email: { type: String, required: true, maxlength: 160 },
  type: { type: String, enum: ['Product', 'Bulk order', 'Delivery', 'Other'], required: true },
  message: { type: String, required: true, maxlength: 2000 },
  status: { type: String, enum: ['New', 'In progress', 'Closed'], default: 'New' }
}, { timestamps: true });
enquirySchema.index({ createdAt: -1 });
const Enquiry = mongoose.model('StoreEnquiry', enquirySchema);
const Activity = mongoose.model('StoreActivity', new mongoose.Schema({
  actor: String, action: String, item: String, at: { type: Date, default: Date.now, index: true }
}));
const router = express.Router();
router.post('/enquiries', async (req, res, next) => {
  const { name, email, type, message } = req.body || {};
  if (![name, email, type, message].every(x => typeof x === 'string' && x.trim()) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return res.status(400).json({ success: false, message: 'Enter your name, email, enquiry type and message.' });
  try {
    const enquiry = await Enquiry.create({ name: name.trim(), email: email.trim(), type, message: message.trim() });
    require('../utils/mailer').on.enquiry(enquiry);   // a copy to the customer with a reference, and the message to the store owner
    res.status(201).json({ success: true, reference: require('../utils/emailTemplates').enquiryRef(enquiry) });
  } catch (err) { next(err); }
});
router.get('/enquiries', protect, admin, async (_req, res, next) => {
  try { res.json({ success: true, data: await Enquiry.find().sort('-createdAt').lean() }); } catch (err) { next(err); }
});
router.get('/attention', protect, admin, async (_req, res, next) => {
  try {
    const Order = require('../models/Order');
    const [enquiries, refunds, cancellations] = await Promise.all([
      Enquiry.countDocuments({status:'New'}),
      Order.countDocuments({orderStatus:'Cancelled',isPaid:true}),
      Order.countDocuments({orderStatus:{$in:['Cancelled','Refunded']},courierCancelError:{$type:'string',$ne:''}})
    ]);
    res.json({success:true,data:{enquiries,refunds,cancellations}});
  } catch (err) { next(err); }
});
router.patch('/enquiries/:id', protect, admin, async (req, res, next) => {
  if (!['New','In progress','Closed'].includes(req.body.status)) return res.status(400).json({ success: false, message: 'Choose a valid enquiry status.' });
  try {
    const row = await Enquiry.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true }).lean();
    if (!row) return res.status(404).json({ success: false, message: 'Enquiry no longer exists.' });
    res.json({ success: true, data: row });
  } catch (err) { next(err); }
});
router.get('/activity', protect, admin, async (req, res, next) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  try {
    const rows = await Activity.find().sort({ at: -1, _id: -1 }).skip((page - 1) * 50).limit(51).lean();
    res.json({ success: true, data: rows.slice(0, 50), more: rows.length > 50 });
  } catch (err) { next(err); }
});
// Log successful store-management writes. Request bodies may contain customer or payment details.
function recordAdminChange(req, res, next) {
  const parts = req.path.split('/').filter(Boolean);
  const areas = { products: 'Product', settings: 'Website', media: 'Picture', coupons: 'Promo code', news: 'News', orders: 'Order', reviews: 'Review', users: 'Customer', shipping: 'Shipment', desk: 'Enquiry' };
  const verbs = { POST: 'created', PUT: 'updated', PATCH: 'updated', DELETE: 'deleted' };
  if (verbs[req.method] && areas[parts[0]]) res.once('finish', () => {
    if (req.user?.role !== 'admin' || res.statusCode >= 300 || (parts[0] === 'desk' && req.method !== 'PATCH')) return;
    if (parts[0] === 'shipping' && (parts[1] === 'connection' || parts[1] === 'lookup')) return;
    const courierAction = { ship:'Shipment booked',cancel:'Courier cancellation requested',refresh:'Tracking refreshed' };
    const action = parts[0] === 'shipping' ? courierAction[parts[2]] : parts[0] === 'users' && parts[2] === 'role' ? 'Admin access changed' : areas[parts[0]] + ' ' + verbs[req.method];
    if (!action) return;
    Activity.create({ actor: req.user.name || req.user.email, action,
      item: parts.slice(1).join(' / ') || areas[parts[0]] }).catch(err => console.error('[Activity] Could not record change:', err.name));
  });
  next();
}
module.exports = { router, recordAdminChange };
