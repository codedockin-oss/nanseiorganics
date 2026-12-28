'use strict';
/**
 * December 2026 product photos: runs once on the live shop, then never again.
 *   - products already in the shop get the farm's own photo in place of the old pack pictures; prices, stock and any photo
 *     uploaded in the admin stay. The old picture links are kept in the run record, in case they are wanted back
 *   - products in data/catalog.json marked "soon" are added without a price, so the shop shows them as "Coming soon"
 * After it has run, whatever the admin changes or deletes stays that way.
 */
const RUN_ID = 'farm-photos-2026-12';
const CATEGORY = { 'Rice Varieties': 'rice', 'Dried Flowers': 'flowers', 'Beverages': 'beverages', 'Flour Varieties': 'flour', 'Kanji Mixes': 'kanji', 'Biscuits': 'biscuits', 'Other Products': 'other' };
const isOldPack = u => /^(\.?\/)?images\/(product(%20| )images|(Rice|Flower|Powder)(%20| )category)\//.test(u) || /ik\.imagekit\.io\/[^/]+\/agro(%20| )store\//.test(u);
const isFarm = u => /^images\/products\//.test(String(u || ''));
const urlOf = i => String((i && (i.url || i)) || '');
const norm = s => String(s || '').toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]/g, '');

/** The farm photos, then photos uploaded in the admin; the old pack pictures go. Null when nothing would change. */
function withFarmPhotos(images, farm, name) {
  const have = images || [];
  if (!farm.length) return null;
  const next = farm.map(url => ({ url, alt: name })).concat(have.filter(i => !farm.includes(urlOf(i)) && !isOldPack(urlOf(i)))).slice(0, 12);
  return next.length === have.length && next.every((i, n) => urlOf(i) === urlOf(have[n])) ? null : next;
}

/** Databases set up with setup-atlas-schema.js only accept the categories known then: let the new ones in. */
async function allowCategories(db) {
  const [info] = await db.listCollections({ name: 'products' }).toArray();
  const rule = info && info.options && info.options.validator;
  const cat = rule && rule.$jsonSchema && rule.$jsonSchema.properties && rule.$jsonSchema.properties.category;
  const missing = cat && Array.isArray(cat.enum) ? Object.values(CATEGORY).filter(c => !cat.enum.includes(c)) : [];
  if (!missing.length) return;
  cat.enum.push(...missing);
  await db.command({ collMod: 'products', validator: rule });
}

async function applyFarmPhotos({ Product, runs, catalog, db }) {
  if (await runs.findOne({ _id: RUN_ID })) return null;
  if (db) await allowCategories(db);
  const all = await Product.find({}).select('legacyId name images').lean();
  const done = { photos: [], added: [], removed: {} };
  for (const c of catalog) {
    const farm = (c.images || []).filter(isFarm);
    if (!farm.length) continue;
    const p = c.soon ? all.find(x => norm(x.name) === norm(c.name)) : all.find(x => x.legacyId === c.legacyId);
    if (p) {
      const images = withFarmPhotos(p.images, farm, p.name);
      if (images) {
        const gone = (p.images || []).map(urlOf).filter(u => isOldPack(u));
        if (gone.length) done.removed[String(p._id)] = gone;
        await Product.updateOne({ _id: p._id }, { $set: { images } }); done.photos.push(p.name);
      }
    } else if (c.soon) {
      let legacyId = c.legacyId;
      while (all.some(x => x.legacyId === legacyId)) legacyId += 100;      // the number was given to another product
      const doc = {
        legacyId, name: c.name, category: CATEGORY[c.category] || 'other', description: c.description, tagline: c.tagline,
        images: farm.map(url => ({ url, alt: c.name })), sizes: [], price: 0, stock: 0, unit: 'pack', weight: 1,
        badge: 'new', section: 'category', countryOfOrigin: 'India', details: c.details, isActive: true,
      };
      await Product.create(doc);
      all.push(doc);
      done.added.push(c.name);
    }
  }
  await runs.insertOne({ _id: RUN_ID, at: new Date(), ...done });          // last, so a failed run is tried again
  return done;
}

module.exports = { applyFarmPhotos, withFarmPhotos, allowCategories, CATEGORY, RUN_ID };
