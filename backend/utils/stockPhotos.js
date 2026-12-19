'use strict';
/**
 * Stock photos (Unsplash and the like) are not our products. The shop only shows the farm's own photos:
 * uploads, the site's images/… files and our ImageKit library.
 */
const STOCK = /(^|\/\/)([a-z0-9-]+\.)*(unsplash\.com|pexels\.com|pixabay\.com|shutterstock\.com|istockphoto\.com|freepik\.com|placehold\.co|placeholder\.com|picsum\.photos)(\/|$)/i;
const isStockPhoto = url => STOCK.test(String(url || ''));
const urlOf = i => String((i && (i.url || i)) || '');

/** The farm's own photos for each shop number, from the catalogue the site ships with. */
function catalogPhotos(catalog) {
  const map = new Map();
  (Array.isArray(catalog) ? catalog : (catalog && catalog.products) || []).forEach(p => {
    const id = Number(p.id || p.legacyId);
    const urls = (p.images || []).map(urlOf).filter(u => u && !isStockPhoto(u));
    if (id && urls.length) map.set(id, urls);
  });
  return map;
}

/**
 * One-off clean-up, safe to run on every start: products still holding stock photos get the farm's own
 * photos from the catalogue, or no photos at all (the shop then shows "photo coming soon").
 */
async function replaceStockPhotos({ Product, catalog }) {
  const own = catalogPhotos(catalog);
  const found = await Product.find({ 'images.url': { $regex: STOCK.source, $options: 'i' } }).select('legacyId name images').lean();
  const changed = [];
  for (const p of found) {
    const keep = (p.images || []).filter(i => !isStockPhoto(urlOf(i)));
    const images = keep.length ? keep : (own.get(Number(p.legacyId)) || []).map(url => ({ url, alt: p.name }));
    await Product.updateOne({ _id: p._id }, { $set: { images } });
    changed.push({ legacyId: p.legacyId, name: p.name, photos: images.length });
  }
  return changed;
}

module.exports = { isStockPhoto, catalogPhotos, replaceStockPhotos };
