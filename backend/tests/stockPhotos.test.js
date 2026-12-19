'use strict';
// Run with:  cd backend && npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { isStockPhoto, replaceStockPhotos } = require('../utils/stockPhotos');

test('stock photo sites are recognised; our own photos are not', () => {
  assert.equal(isStockPhoto('https://images.unsplash.com/photo-1?w=500'), true);
  assert.equal(isStockPhoto('https://plus.unsplash.com/x.jpg'), true);
  assert.equal(isStockPhoto('https://www.pexels.com/photo/1'), true);
  assert.equal(isStockPhoto('https://ik.imagekit.io/bq9dscs4g/agro%20store/x.png'), false);
  assert.equal(isStockPhoto('images/product%20images/Rice%20category/a.png'), false);
  assert.equal(isStockPhoto('/api/media/0123456789abcdef01234567'), false);
  assert.equal(isStockPhoto('https://example.com/unsplash.com.jpg'), false);
});

test('stock photos in the shop are swapped for the farm\'s catalogue photos, or removed', async () => {
  const docs = [
    { _id: 'a', legacyId: 3, name: 'Arubatham Kuruvai Rice', images: [{ url: 'https://images.unsplash.com/photo-1' }] },
    { _id: 'b', legacyId: 12, name: 'Rose Milk', images: [{ url: 'https://images.unsplash.com/photo-2' }] },
    { _id: 'c', legacyId: 4, name: 'Poongar', images: [{ url: 'https://images.unsplash.com/photo-3' }, { url: '/api/media/0123456789abcdef01234567' }] },
    { _id: 'd', legacyId: 1, name: 'Karunguruvai', images: [{ url: 'https://ik.imagekit.io/own.png' }] },
  ];
  const re = q => new RegExp(q['images.url'].$regex, q['images.url'].$options);
  const Product = {
    find: q => ({ select: () => ({ lean: async () => docs.filter(d => d.images.some(i => re(q).test(i.url))) }) }),
    updateOne: async (q, u) => { Object.assign(docs.find(d => d._id === q._id), u.$set); },
  };
  const catalog = [{ id: 3, images: ['images/product%20images/Rice%20category/Arubatham.png', 'https://images.unsplash.com/skip'] }, { id: 12, images: ['https://images.unsplash.com/photo-2'] }];
  const changed = await replaceStockPhotos({ Product, catalog });
  assert.deepEqual(changed.map(c => c.legacyId), [3, 12, 4]);
  assert.deepEqual(docs[0].images, [{ url: 'images/product%20images/Rice%20category/Arubatham.png', alt: 'Arubatham Kuruvai Rice' }]);
  assert.deepEqual(docs[1].images, []);                                         // no photo of its own yet
  assert.deepEqual(docs[2].images, [{ url: '/api/media/0123456789abcdef01234567' }]);  // keeps its upload
  assert.equal(docs[3].images[0].url, 'https://ik.imagekit.io/own.png');          // untouched
  assert.deepEqual(await replaceStockPhotos({ Product, catalog }), []);           // second run: nothing left
});
