const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide product name'],
    trim: true,
    maxlength: [200, 'Product name cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Please provide product description'],
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  price: {
    type: Number,
    required: [true, 'Please provide product price'],
    min: [0, 'Price cannot be negative']
  },
  oldPrice: {
    type: Number,
    min: [0, 'Old price cannot be negative']
  },
  category: {
    type: String,
    required: [true, 'Please provide product category'],
    enum: ['rice', 'kanji', 'flowers', 'beverages', 'flour', 'biscuits', 'other']
  },
  images: [{
    url: {
      type: String,
      required: true
    },
    public_id: String,
    alt: { type: String, trim: true, maxlength: 200 }
  }],
  stock: {
    type: Number,
    required: [true, 'Please provide stock quantity'],
    min: [0, 'Stock cannot be negative'],
    default: 0
  },
  unit: {
    type: String,
    required: [true, 'Please provide unit'],
    enum: ['kg', 'g', 'l', 'ml', 'piece', 'pack']
  },
  weight: {
    type: Number,
    required: [true, 'Please provide weight/quantity']
  },
  quantityOptions: [{
    label: { type: String, required: true, trim: true },
    quantity: { type: Number, min: 0 },
    unit: { type: String, trim: true },
    price: { type: Number, min: 0 }
  }],
  badge: {
    type: String,
    enum: ['new', 'hot', 'sale', 'bestseller'],
    default: 'sale'
  },
  section: {
    type: String,
    enum: ['new', 'bestseller', 'category'],
    default: 'category'
  },
  rating: {
    type: Number,
    default: 0,
    min: [0, 'Rating cannot be less than 0'],
    max: [5, 'Rating cannot be more than 5']
  },
  numReviews: {
    type: Number,
    default: 0
  },
  reviews: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Review'
  }],
  certifications: [{
    type: String,
    enum: ['USDA Organic', 'Kosher', 'Halal', 'FSSAI', 'Non-GMO', 'Fair Trade', 'ISO 22000']
  }],
  ingredients: [String],
  nutritionalInfo: {
    calories: Number,
    protein: Number,
    carbs: Number,
    fat: Number,
    fiber: Number
  },
  benefits: [String],
  howToUse: String,
  shelfLife: String,
  isFeatured: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  tags: [String],
  metaTitle: String,
  metaDescription: String,
  tagline: {
    type: String,
    maxlength: [200, 'Tagline cannot exceed 200 characters']
  },
  slug: {
    type: String,
    unique: true,
    sparse: true
  },
  // the number used by the storefront's links and saved carts (product.html?id=1 ... 16)
  legacyId: { type: Number, unique: true, sparse: true },
  // what customers actually buy: each pack size has its own code, price, printed MRP and stock
  sizes: [{
    sku:    { type: String, required: true, trim: true, uppercase: true, maxlength: 40 },
    label:  { type: String, required: true, trim: true, maxlength: 30 },   // e.g. "500 g", "1 kg", "200 ml", "50 pcs"
    amount: { type: Number, min: 0 },                                      // grams, ml or pieces in the pack
    unit:   { type: String, enum: ['g', 'ml', 'piece'], default: 'g' },
    price:  { type: Number, required: true, min: 1 },                      // selling price incl. GST
    mrp:    { type: Number, min: 0 },                                      // printed MRP (Legal Metrology)
    stock:  { type: Number, default: null, min: 0 },                       // null = not tracked
    active: { type: Boolean, default: true },
  }],
  hsn:     { type: String, trim: true, maxlength: 8 },                      // HSN code for the GST invoice
  gstRate: { type: Number, min: 0, max: 28, default: 5 },
  countryOfOrigin: { type: String, trim: true, default: 'India', maxlength: 60 },
  packedBy: { type: String, trim: true, maxlength: 200 },
  lowStockAt: { type: Number, min: 0, default: 5 },
  // the product page's detail sections (highlights, cooking steps, storage, facts table), edited in the admin
  details: {
    generic:     { type: String, trim: true, maxlength: 200 },   // "Rice, Karunguruvai variety" in the facts table
    ingredients: { type: String, trim: true, maxlength: 500 },
    highlights:  [{ _id: false, title: { type: String, trim: true, maxlength: 60 }, text: { type: String, trim: true, maxlength: 300 } }],
    stepsTitle:  { type: String, trim: true, maxlength: 60 },    // "How to cook" / "How to use"
    steps:       [{ type: String, trim: true, maxlength: 400 }],
    storage:     { type: String, trim: true, maxlength: 600 },
  },
}, {
  timestamps: true
});

// Indexes for high-load query patterns
productSchema.index({ isActive: 1, createdAt: -1 });          // default list
productSchema.index({ isActive: 1, category: 1, createdAt: -1 }); // category filter
productSchema.index({ isActive: 1, badge: 1 });               // badge filter
productSchema.index({ isActive: 1, section: 1 });             // section filter
productSchema.index({ isActive: 1, isFeatured: 1 });          // featured
productSchema.index({ isActive: 1, rating: -1 });             // sort by rating
productSchema.index({ isActive: 1, price: 1 });               // sort by price
productSchema.index({ name: 'text', description: 'text', tags: 'text' }); // full-text search

// Create slug from name
productSchema.pre('save', function(next) {
  if (this.isModified('name')) {
    this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }
  next();
});

// Calculate discount percentage
productSchema.virtual('discount').get(function() {
  if (this.oldPrice && this.oldPrice > this.price) {
    return Math.round(((this.oldPrice - this.price) / this.oldPrice) * 100);
  }
  return 0;
});

productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);
