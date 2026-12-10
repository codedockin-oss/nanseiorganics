const express = require('express');
const router = express.Router();
const { getProducts, getProduct, createProduct, updateProduct, deleteProduct } = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');
const { cache } = require('../middleware/cache');
const Product = require('../models/Product');

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Admin: get ALL products (including inactive)
router.get('/admin/all', protect, authorize('admin'), async (req, res) => {
  try {
    const { search, category, page = 1, limit = 100 } = req.query;
    let query = {};
    if (category && category !== 'all') query.category = category;
    if (search) query.name = { $regex: escapeRegex(search), $options: 'i' };
    const skip = (page - 1) * limit;
    const [products, total] = await Promise.all([
      Product.find(query).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(parseInt(limit)),
      Product.countDocuments(query)
    ]);
    res.json({ success: true, products, total });
  } catch (error) {
    console.error('[Products] GET /admin/all error:', error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.get('/',    cache(30),  getProducts);   // cache 30s
router.get('/:id', cache(60),  getProduct);    // cache 60s
router.post('/', protect, authorize('admin'), createProduct);
router.put('/:id', protect, authorize('admin'), updateProduct);
router.delete('/:id', protect, authorize('admin'), deleteProduct);

/**
 * PATCH /api/products/:id/stock — admin: set or adjust the stock of one pack size.
 * Body: { sku, stock }        stock = number to set, or null to stop tracking that size
 *    or { sku, delta }        add (positive) or remove (negative) packs; never goes below 0
 */
router.patch('/:id/stock', protect, authorize('admin'), async (req, res) => {
  try {
    const { bustCache } = require('../middleware/cache');
    const sku = String((req.body && req.body.sku) || '').toUpperCase().trim();
    if (!sku) return res.status(400).json({ success: false, message: 'Which size? (sku missing)' });
    const { stock, delta, expectedStock } = req.body;
    const isDelta = delta !== undefined;
    const raw = isDelta ? delta : stock;
    const untrack = !isDelta && (stock === null || stock === '');
    if ((isDelta && stock !== undefined) || (!untrack &&
        (!['string', 'number'].includes(typeof raw) || !String(raw).trim() ||
        !Number.isSafeInteger(Number(raw)) || (!isDelta && Number(raw) < 0)))) {
      return res.status(400).json({ success: false, message: 'Enter a whole pack count' });
    }
    const sizeMatch = { sku };
    if (expectedStock !== undefined) {
      if (expectedStock !== null && !Number.isSafeInteger(expectedStock)) {
        return res.status(400).json({ success: false, message: 'Invalid starting count' });
      }
      sizeMatch.stock = expectedStock;
    }
    // Use the count in MongoDB at write time, including any intervening order.
    const newCount = isDelta
      ? { $max: [0, { $add: [{ $ifNull: ['$$size.stock', 0] }, Number(delta)] }] }
      : untrack ? null : Number(stock);
    const tracked = { $filter: { input: '$sizes', as: 'size', cond: { $and: [
      { $ne: ['$$size.active', false] }, { $ne: [{ $ifNull: ['$$size.stock', null] }, null] }
    ] } } };
    const p = await Product.findOneAndUpdate({ _id: req.params.id, sizes: { $elemMatch: sizeMatch } }, [
      { $set: { sizes: { $map: { input: '$sizes', as: 'size', in: {
        $cond: [{ $eq: ['$$size.sku', { $literal: sku }] }, { $mergeObjects: ['$$size', { stock: newCount }] }, '$$size']
      } } } } },
      { $set: { stock: { $let: { vars: { tracked }, in: {
        $cond: [{ $gt: [{ $size: '$$tracked' }, 0] }, { $sum: '$$tracked.stock' }, '$stock']
      } } } } }
    ], { new: true, projection: { stock: 1, sizes: 1 } }).lean();
    if (!p) {
      if (expectedStock !== undefined) return res.status(409).json({ success: false, message: 'Stock or size changed. Refresh Stock and check the count before retrying.' });
      return res.status(404).json({ success: false, message: 'Product or size not found' });
    }
    const z = p.sizes.find(s => s.sku === sku);
    bustCache('/api/products');
    res.json({ success: true, data: { sku: z.sku, label: z.label, stock: z.stock, productStock: p.stock } });
  } catch (err) {
    console.error('[Products] stock error:', err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
