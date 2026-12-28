/*
 * NanseiCatalog — the one place pages get product names, prices, pack sizes and stock from.
 *   1. the copy saved in this browser last time (instant)
 *   2. data/catalog.json published with the site (instant, works if the server is asleep or down)
 *   3. the live server (GET /api/products) — what the admin edits; replaces the above when it answers
 * Products with pack sizes are for sale. A product with no size and no price yet has soon = true: pages show it as
 * "Coming soon", and it goes on sale by itself once the admin adds a size with a price.
 * The server re-checks every price when an order is placed, so a stale copy can never undercharge.
 *
 * Use:  NanseiCatalog.get(1)            -> product or null   (storefront number or database id)
 *       NanseiCatalog.onUpdate(fn)      -> fn(catalog) now (if loaded) and after every refresh
 */
(function () {
  if (window.NanseiCatalog) return;
  var CACHE_KEY = 'ns_catalog_v4';
  var local = ['localhost', '127.0.0.1'].indexOf(location.hostname) >= 0 || location.protocol === 'file:';
  var API = window.API_BASE || (local ? 'http://localhost:5000/api' : '/api');
  var CATEGORY = { rice: 'Rice Varieties', flowers: 'Dried Flowers', beverages: 'Beverages', flour: 'Flour Varieties', kanji: 'Kanji Mixes', biscuits: 'Biscuits', other: 'Other Products' };
  var listeners = [];
  /* photos uploaded in the admin are served by the backend: /api/media/<id> */
  var ORIGIN = /^https?:\/\//i.test(API) ? API.replace(/\/api\/?$/, '') : '';
  function media(u) { u = String(u || ''); return /^\/api\/media\/[a-f0-9]{24}$/i.test(u) ? ORIGIN + u : u.replace(/^\/?pages\/images\//i, 'images/'); }
  var state = { products: [], source: 'none' };

  function fromSnapshot(p) {
    return {
      id: p.legacyId, legacyId: p.legacyId, dbId: null, name: p.name, category: p.category,
      image: (p.images || [])[0] || '', images: p.images || [], description: p.description || '',
      sizes: (p.sizes || []).map(function (z) { return { sku: z.sku, label: z.label, amount: z.amount, unit: z.unit, price: z.price, mrp: z.mrp, stock: z.stock == null ? null : z.stock, active: z.active !== false }; }),
      active: true, soon: !!p.soon, section: p.section || '', badge: p.badge || '', tagline: p.tagline || '', details: p.details || null,
    };
  }
  function fromApi(p) {
    var imgs = (p.images || []).map(function (i) { return media(i && (i.url || i)); }).filter(Boolean);
    return {
      id: p.legacyId != null ? p.legacyId : p._id, legacyId: p.legacyId != null ? p.legacyId : null, dbId: p._id, name: p.name,
      category: CATEGORY[p.category] || p.category, image: imgs[0] || '', images: imgs, description: p.description || '',
      sizes: (p.sizes || []).filter(function (z) { return z.active !== false; }).map(function (z) {
        return { sku: z.sku, label: z.label, amount: z.amount, unit: z.unit, price: z.price, mrp: z.mrp, stock: z.stock == null ? null : z.stock, active: true };
      }),
      active: p.isActive !== false, soon: isSoon(p), section: p.section || '', badge: p.badge || '', featured: !!p.isFeatured,
      rating: Number(p.numReviews || 0) > 0 ? Number(p.rating || 0) : 0, reviews: p.numReviews || 0,
      tagline: p.tagline || '', details: p.details || null, shelfLife: p.shelfLife || '',
    };
  }
  /* no pack size and no price yet */
  function isSoon(p) { return !(p.sizes && p.sizes.length) && !(Number(p.price) > 0); }
  function publish(list, source) {
    // what can be bought comes first; "coming soon" products follow
    list = list.filter(function (p) { return !p.soon; }).concat(list.filter(function (p) { return p.soon; }));
    state.products = list; state.source = source;
    listeners.forEach(function (fn) { try { fn(api); } catch (e) { console.warn('catalog listener', e); } });
  }
  function merge(base, live) {
    // live products (with sizes) win; snapshot products stay for anything the server does not have yet
    var out = base.slice();
    live.forEach(function (lp) {
      var i = out.findIndex(function (bp) { return (lp.legacyId != null && bp.legacyId === lp.legacyId) || (bp.dbId && bp.dbId === lp.dbId); });
      if (i >= 0) out[i] = lp; else out.push(lp);
    });
    return out.filter(function (p) { return p.active; });
  }

  /* pages use both the short key and the full category name */
  function isRice(p) { return p.category === 'rice' || p.category === CATEGORY.rice; }
  function isKanji(p) { return p.category === 'kanji' || p.category === CATEGORY.kanji; }
  function riceKey(p) { return String((p && p.name) || '').toLowerCase().replace(/\(.*?\)/g, '').replace(/\b(kanji|mix|rice)\b/g, '').replace(/[^a-z]/g, ''); }

  var api = window.NanseiCatalog = {
    get products() { return state.products; },
    get source() { return state.source; },
    get: function (id) {
      var s = String(id);
      return state.products.find(function (p) { return String(p.id) === s || String(p.legacyId) === s || String(p.dbId) === s; }) || null;
    },
    /** the size to show first: the 1 kg / 1 L pack when there is one, otherwise the first */
    defaultSize: function (p) {
      if (!p || !p.sizes || !p.sizes.length) return null;
      return p.sizes.find(function (z) { return z.amount === 1000 && z.stock !== 0; }) || p.sizes.find(function (z) { return z.stock !== 0; }) || p.sizes[0];
    },
    size: function (p, skuOrLabel) {
      if (!p || !p.sizes) return null;
      var k = String(skuOrLabel || '').toUpperCase().replace(/\s+/g, '');
      return p.sizes.find(function (z) { return String(z.sku).toUpperCase() === k || String(z.label).toUpperCase().replace(/\s+/g, '') === k; }) || null;
    },
    media: media,
    /** "Mani Samba Kanji Mix" belongs to "Mani Samba Rice": matched by name, so mixes added in the admin pair up too */
    kanjiOf: function (rice) { return state.products.find(function (p) { return isKanji(p) && riceKey(p) === riceKey(rice); }) || null; },
    riceOf: function (mix) { return state.products.find(function (p) { return isRice(p) && riceKey(p) === riceKey(mix); }) || null; },
    /** the Rice listing: each rice followed by its own kanji mix, then the rices that are coming soon */
    riceShelf: function (list) {
      var rices = list.filter(isRice), out = [], used = [];
      rices.forEach(function (r) { out.push(r); list.forEach(function (k) { if (isKanji(k) && riceKey(k) === riceKey(r)) { out.push(k); used.push(k); } }); });
      return out.concat(list.filter(function (k) { return isKanji(k) && used.indexOf(k) < 0; }));
    },
    onUpdate: function (fn) { listeners.push(fn); if (state.products.length || state.source === 'live') fn(api); },
    ready: null,
  };

  try { var cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'); if (Array.isArray(cached)) state.products = cached, state.source = 'saved'; } catch (e) { /* ignore */ }

  var snapshot = fetch('data/catalog.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : []; })
    .then(function (list) { return (list || []).filter(function (p) { return p.active !== false && ((p.sizes && p.sizes.length) || p.soon); }).map(fromSnapshot); }).catch(function () { return []; });

  api.ready = snapshot.then(function (snap) {
    if (state.source !== 'saved' && snap.length) publish(snap, 'snapshot');
    async function readPage(page) {
      var r = await fetch(API + '/products?limit=200' + (page > 1 ? '&page=' + page : ''));
      var data = await r.json();
      if (!r.ok || !data.success || !Array.isArray(data.products)) throw new Error('Catalogue unavailable');
      return data;
    }
    return readPage(1).then(async function (d) {
      var rows = d.products.slice();
      for (var page = 2; page <= d.pages; page++) rows.push(...(await readPage(page)).products);
      var managed = d.catalogManaged || rows.some(function (p) { return p.legacyId != null; });
      var live = rows.filter(function (p) { return p.isActive !== false && (isSoon(p) || (p.sizes && p.sizes.some(function (z) { return z.active !== false; }))); }).map(fromApi);
      var list = managed ? live : merge(snap, live);
      try { localStorage.setItem(CACHE_KEY, JSON.stringify(list)); } catch (e) { /* ignore */ }
      publish(list, 'live');
      return api;
    }).catch(function () { return api; });
  });
})();
