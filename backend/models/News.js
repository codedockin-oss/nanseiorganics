const mongoose = require('mongoose');

const NewsSchema = new mongoose.Schema({
  title:      { type: String, required: true, trim: true },
  category:   { type: String, required: true },
  catLabel:   { type: String },
  catColor:   { type: String },
  catBg:      { type: String },
  readTime:   { type: String, default: '3 min read' },
  image:      { type: String, default: '' },
  excerpt:    { type: String },
  content:    { type: String, required: true },
  rawContent: { type: String },
  pinned:     { type: Boolean, default: false },
  featured:   { type: Boolean, default: false },
  isActive:   { type: Boolean, default: true },
  imageAlt:   { type: String, maxlength: 200 },
  gallery:    { type: [{ _id: false, url: { type: String, trim: true }, alt: { type: String, maxlength: 200 } }], validate: [v => v.length <= 3, 'Add up to 3 photos'] },
  place:      { type: String, trim: true, maxlength: 80 },   // where it happened, shown beside the date
  metaTitle:  { type: String, maxlength: 70 },
  metaDescription: { type: String, maxlength: 170 },
  publishedAt: { type: Date, default: null },     // date shown on the site; a future date keeps the post hidden until then
}, { timestamps: true });

module.exports = mongoose.model('News', NewsSchema);
