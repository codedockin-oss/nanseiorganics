const Product = require('../models/Product');
const { bustCache } = require('../middleware/cache');

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// @route   GET /api/products
exports.getProducts = async (req, res, next) => {
  try {
    const { category, search, sort, page = 1, limit = 20, badge, section } = req.query;

    const query = { isActive: true };
    if (category) query.category = category;
    if (badge)    query.badge    = badge;
    if (section)  query.section  = section;
    if (search) {
      const safe = escapeRegex(search);
      query.$or = [
        { name:        { $regex: safe, $options: 'i' } },
        { description: { $regex: safe, $options: 'i' } },
        { tags:        { $regex: safe, $options: 'i' } },
      ];
    }

    const sortMap = {
      'price-low':  { price: 1 },
      'price-high': { price: -1 },
      'rating':     { rating: -1 },
      'newest':     { createdAt: -1 },
    };
    const sortBy = { ...(sortMap[sort] || { createdAt: -1 }), _id: -1 };

    const skip = (parseInt(page) - 1) * parseInt(limit);

    // lean() returns plain JS objects — much faster, no Mongoose overhead
    const [products, total] = await Promise.all([
      Product.find(query)
        .select('-reviews -__v')   // exclude heavy fields on list view
        .sort(sortBy)
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Product.countDocuments(query),
    ]);

    // A migrated shop may have hidden every original product.
    const catalogManaged = products.some(p => p.legacyId != null) ||
      !!(await Product.exists({ legacyId: { $ne: null } }));
    res.status(200).json({
      success: true,
      catalogManaged,
      count: products.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      products,
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/products/:id   (database id, or the storefront's number 1, 2, 3 ...)
exports.getProduct = async (req, res, next) => {
  try {
    const id = String(req.params.id);
    const where = /^\d{1,6}$/.test(id) ? { legacyId: Number(id) } : (/^[a-f0-9]{24}$/i.test(id) ? { _id: id } : null);
    if (!where) return res.status(404).json({ success: false, message: 'Product not found' });
    where.isActive = { $ne: false };                     // products the admin switched off are not shown
    const product = await Product.findOne(where)
      .populate({ path: 'reviews', populate: { path: 'user', select: 'name avatar' } })
      .lean();

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.status(200).json({ success: true, product });
  } catch (error) {
    next(error);
  }
};


// ---- pack sizes: each has its own code, price, MRP and stock ----
const txt = (v, max) => String(v == null ? '' : v).replace(/<[^>]*>/g, '').trim().slice(0, max);
/** grams, millilitres or pieces in a pack, read from its name: "1 kg" -> 1000, "500 ml" -> 500, "1 L" -> 1000, "50 pcs" -> 50 */
function amountOf(label) {
  const m = String(label || '').toLowerCase().replace(',', '.').match(/(\d+(?:\.\d+)?)\s*(kg|g|gm|grams?|l|ltr|litres?|liters?|ml|pcs?|pieces?|nos?)\b/);
  if (!m) return undefined;
  const n = Number(m[1]), u = m[2];
  if (u === 'kg' || /^(l|ltr|lit)/.test(u)) return Math.round(n * 1000);
  return Math.round(n);
}
function cleanSizes(raw, legacyId) {
  if (raw === undefined) return undefined;
  if (!Array.isArray(raw)) throw Object.assign(new Error('Sizes must be a list'), { status: 400 });
  const seen = new Set();
  return raw.slice(0, 12).map((z, n) => {
    const label = txt(z && z.label, 30);
    const price = Math.round(Number(z && z.price));
    const mrp = z && z.mrp !== '' && z.mrp != null ? Math.round(Number(z.mrp)) : undefined;
    const stock = z && z.stock !== '' && z.stock != null ? Math.max(0, Math.round(Number(z.stock))) : null;
    if (!label) throw Object.assign(new Error(`Size ${n + 1}: please give it a name, like "500 g"`), { status: 400 });
    if (!(price >= 1)) throw Object.assign(new Error(`${label}: please enter a selling price`), { status: 400 });
    if (mrp !== undefined && mrp < price) throw Object.assign(new Error(`${label}: the MRP cannot be lower than the selling price`), { status: 400 });
    let sku = txt(z && z.sku, 40).toUpperCase().replace(/[^A-Z0-9-]/g, '');
    if (!sku) sku = ('P' + (legacyId || '') + '-' + label.toUpperCase().replace(/[^A-Z0-9]/g, '')).slice(0, 40);
    if (seen.has(sku)) throw Object.assign(new Error(`Two sizes share the code ${sku}`), { status: 400 });
    seen.add(sku);
    const unit = ['g', 'ml', 'piece'].includes(z && z.unit) ? z.unit : (/ml|\bl\b/i.test(label) ? 'ml' : /pc|piece/i.test(label) ? 'piece' : 'g');
    return { sku, label, amount: Number(z && z.amount) || amountOf(label), unit, price, mrp, stock: Number.isFinite(stock) ? stock : null, active: !(z && z.active === false) };
  });
}
/** headline price / MRP / stock follow the sizes, so lists and old pages stay right */
function summarise(update) {
  // no sizes at all: the product has no price yet and the shop shows it as "Coming soon"
  if (Array.isArray(update.sizes) && !update.sizes.length && !(Number(update.price) > 0)) { update.price = 0; update.stock = update.stock || 0; }
  const sizes = (update.sizes || []).filter(z => z.active);
  if (!sizes.length) return update;
  const first = sizes[0];
  update.price = first.price;
  update.oldPrice = first.mrp || first.price;
  const tracked = sizes.filter(z => z.stock != null);
  update.stock = tracked.length ? tracked.reduce((n, z) => n + z.stock, 0) : (update.stock != null ? update.stock : 0);
  return update;
}
/** photo links the shop can show: https://…, photos uploaded to /api/media/…, or the site's own images/… files */
const { isStockPhoto } = require('../utils/stockPhotos');
function cleanImages(raw) {
  if (raw === undefined) return undefined;
  if (!Array.isArray(raw)) throw Object.assign(new Error('Photos must be a list'), { status: 400 });
  const ok = u => /^https:\/\/[^\s"'<>]+$/i.test(u) || /^\/api\/media\/[a-f0-9]{24}$/i.test(u) || /^(\.\/)?images\/[^"'<>]+$/i.test(u);
  return raw.slice(0, 12).map(i => ({ url: txt(i && (i.url || i), 600).replace(/^\/?pages\/images\//i, 'images/'), alt: txt(i && i.alt, 200) })).filter(i => {
    if (!i.url) return false;
    if (!ok(i.url)) throw Object.assign(new Error('This photo link cannot be used: ' + i.url.slice(0, 80)), { status: 400 });
    if (isStockPhoto(i.url)) throw Object.assign(new Error('Stock photos cannot be used for products. Upload a photo of your own product.'), { status: 400 });
    return true;
  });
}
/** Product page sections from the admin form: trimmed, empty rows dropped, sizes capped. */
function cleanDetails(raw) {
  if (raw == null || typeof raw !== 'object') return undefined;
  const t = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
  return {
    generic: t(raw.generic, 200), ingredients: t(raw.ingredients, 500), stepsTitle: t(raw.stepsTitle, 60), storage: t(raw.storage, 600),
    highlights: (Array.isArray(raw.highlights) ? raw.highlights : []).map(h => ({ title: t(h && h.title, 60), text: t(h && h.text, 300) })).filter(h => h.title || h.text).slice(0, 6),
    steps: (Array.isArray(raw.steps) ? raw.steps : String(raw.steps || '').split('\n')).map(x => t(x, 400)).filter(Boolean).slice(0, 12),
  };
}

const EXTRA = ['hsn', 'gstRate', 'countryOfOrigin', 'packedBy', 'lowStockAt', 'shelfLife', 'howToUse', 'metaTitle', 'metaDescription'];

// @route   POST /api/products
exports.createProduct = async (req, res, next) => {
  try {
    const { name, description, price, oldPrice, stock, category, badge, section, tags, isFeatured, isActive, sku, unit, weight, tagline } = req.body;
    let imgs;
    try { imgs = cleanImages(req.body.images); } catch (e) { return res.status(e.status || 400).json({ success: false, message: e.message }); }
    let sizes;
    try { sizes = cleanSizes(req.body.sizes, req.body.legacyId); } catch (e) { return res.status(e.status || 400).json({ success: false, message: e.message }); }
    const extra = {}; EXTRA.forEach(k => { if (req.body[k] !== undefined) extra[k] = req.body[k]; });
    if (req.body.details !== undefined) extra.details = cleanDetails(req.body.details);
    if (req.body.legacyId != null && req.body.legacyId !== '') extra.legacyId = Number(req.body.legacyId);
    const doc = summarise({ name, description, price, oldPrice, stock, category, images: imgs || [], badge, section, tags, isFeatured, isActive, sku, unit: unit || 'pack', weight: weight || 1, tagline, sizes, ...extra });
    Object.keys(doc).forEach(k => doc[k] === undefined && delete doc[k]);
    const product = await Product.create({ ...doc, name, tagline });
    bustCache('/api/products');
    bustCache('/api/categories');
    res.status(201).json({ success: true, message: 'Product created successfully', product });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/products/:id
exports.updateProduct = async (req, res, next) => {
  try {
    const { name, description, price, oldPrice, stock, category, images, badge, section, tags, isFeatured, isActive, sku, unit, weight, tagline } = req.body;
    const updates = { name, description, price, oldPrice, stock, category, images, badge, section, tags, isFeatured, isActive, sku, unit, weight, tagline };
    try { updates.images = cleanImages(req.body.images); } catch (e) { return res.status(e.status || 400).json({ success: false, message: e.message }); }
    try { updates.sizes = cleanSizes(req.body.sizes, req.body.legacyId); } catch (e) { return res.status(e.status || 400).json({ success: false, message: e.message }); }
    EXTRA.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });
    if (req.body.details !== undefined) updates.details = cleanDetails(req.body.details);
    if (oldPrice === '' || oldPrice === null) updates.oldPrice = undefined;   // the old price can be cleared
    if (updates.sizes) summarise(updates);
    Object.keys(updates).forEach(k => updates[k] === undefined && delete updates[k]);

    const match = { _id: req.params.id };
    if (req.body.expectedUpdatedAt !== undefined) {
      const expected = new Date(req.body.expectedUpdatedAt);
      if (typeof req.body.expectedUpdatedAt !== 'string' || Number.isNaN(expected.getTime())) {
        return res.status(400).json({ success: false, message: 'Invalid product revision' });
      }
      match.updatedAt = expected;
    }
    const product = await Product.findOneAndUpdate(match, updates, { new: true, runValidators: true }).lean();
    if (!product && match.updatedAt) return res.status(409).json({ success: false, message: 'This product or its stock changed. Reload the page to review the latest counts before saving.' });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    bustCache('/api/products');
    res.status(200).json({ success: true, message: 'Product updated successfully', product });
  } catch (error) {
    next(error);
  }
};

// @route   DELETE /api/products/:id
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id).lean();
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    bustCache('/api/products');
    res.status(200).json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/products/featured
exports.getFeaturedProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ isFeatured: true, isActive: true })
      .select('-reviews -__v')
      .limit(8)
      .sort('-createdAt')
      .lean();
    res.status(200).json({ success: true, count: products.length, products });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/products/:id/related
exports.getRelatedProducts = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).select('category').lean();
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    const products = await Product.find({
      category: product.category,
      _id: { $ne: product._id },
      isActive: true,
    })
      .select('-reviews -__v')
      .limit(4)
      .sort('-rating')
      .lean();

    res.status(200).json({ success: true, count: products.length, products });
  } catch (error) {
    next(error);
  }
};
