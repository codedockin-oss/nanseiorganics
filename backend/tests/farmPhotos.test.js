'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { applyFarmPhotos, withFarmPhotos, CATEGORY, RUN_ID } = require('../utils/farmPhotos');
const catalog = require('../data/catalog.json');

function shop(products) {
  const marks = [];
  return {
    products, marks,
    Product: {
      find: () => ({ select: () => ({ lean: async () => products.map(p => ({ ...p })) }) }),
      updateOne: async (q, u) => { Object.assign(products.find(p => p._id === q._id), u.$set); },
      create: async d => { products.push({ _id: 'n' + products.length, ...d }); },
    },
    runs: { findOne: async q => marks.find(m => m._id === q._id) || null, insertOne: async d => { marks.push(d); } },
    catalog,
  };
}

test('farm photo replaces the old pack pictures; uploaded photos, price and stock stay', async () => {
  const old = ['https://ik.imagekit.io/x/agro%20store/images/Rice%20category/K/K.png?updatedAt=1', 'images/product%20images/Rice%20category/K/K%20benefits.png'];
  const s = shop([
    { _id: 'a', legacyId: 1, name: 'Karunguruvai Rice', images: [...old, '/api/media/0123456789abcdef01234567'].map(url => ({ url })), price: 88, stock: 4 },
    { _id: 'b', legacyId: 4, name: 'Poongar Rice', images: [{ url: old[0] }] },          // no new photo: keeps its picture
  ]);
  await applyFarmPhotos(s);
  assert.deepStrictEqual(s.products[0].images.map(i => i.url), ['images/products/karunguruvai-rice.webp', '/api/media/0123456789abcdef01234567']);
  assert.strictEqual(s.products[0].price, 88);
  assert.strictEqual(s.products[0].stock, 4);
  assert.deepStrictEqual(s.products[1].images, [{ url: old[0] }]);
  assert.deepStrictEqual(s.marks[0].removed, { a: old });
});

test('coming soon products are added with no price, once', async () => {
  const s = shop([]);
  const done = await applyFarmPhotos(s);
  assert.strictEqual(done.added.length, 13);
  assert.ok(s.products.every(p => p.price === 0 && !p.sizes.length && p.isActive));
  assert.strictEqual(s.products.filter(p => p.category === 'kanji').length, 4);
  assert.strictEqual(s.products.filter(p => p.category === 'biscuits').length, 2);
  s.products.length = 0;                                       // the admin deletes them
  assert.strictEqual(await applyFarmPhotos(s), null);
  assert.strictEqual(s.products.length, 0);
  assert.strictEqual(s.marks[0]._id, RUN_ID);
});

test('a number already used by another product is not reused, and a failed run is tried again', async () => {
  const s = shop([{ _id: 'a', legacyId: 28, name: 'Something else', images: [] }]);
  await applyFarmPhotos(s);
  assert.strictEqual(s.products[0].name, 'Something else');
  assert.strictEqual(new Set(s.products.map(p => p.legacyId)).size, s.products.length);
  const b = shop([]); const create = b.Product.create; let n = 0;
  b.Product.create = async d => { if (++n === 3) throw new Error('down'); return create(d); };
  await assert.rejects(applyFarmPhotos(b));
  assert.strictEqual(b.marks.length, 0);
  await applyFarmPhotos(b);
  assert.strictEqual(b.products.length, 13);
});

test('nothing changes when the photo is already first', () => {
  assert.strictEqual(withFarmPhotos([{ url: 'images/products/a.webp' }], ['images/products/a.webp'], 'A'), null);
});

test('every photo exists in three sizes, and both catalogue copies match', () => {
  const pages = path.join(__dirname, '../../pages');
  for (const u of catalog.flatMap(p => p.images).filter(u => u.startsWith('images/products/')))
    for (const v of [u, u.replace('.webp', '-600.webp'), u.replace('.webp', '-2000.webp')]) assert.ok(fs.existsSync(path.join(pages, v)), v);
  assert.deepStrictEqual(JSON.parse(fs.readFileSync(path.join(pages, 'data/catalog.json'), 'utf8')), catalog);
  assert.ok(catalog.every(p => CATEGORY[p.category]));
});

test('saved products pass the product model', () => {
  const Product = require('../models/Product');
  const c = catalog.find(p => p.legacyId === 28);
  const err = new Product({ legacyId: 28, name: c.name, category: 'kanji', description: c.description, images: [{ url: c.images[0] }], sizes: [], price: 0, stock: 0, unit: 'pack', weight: 1, badge: 'new', section: 'category', details: c.details }).validateSync();
  assert.strictEqual(err, undefined);
});
