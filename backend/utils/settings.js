'use strict';
/**
 * Store settings: one place for contact details, delivery charges, COD and the announcement bar.
 * Read through getStoreSettings() (cached for a minute); every value has a default so the store
 * works before the admin has saved anything. Env vars FREE_SHIPPING_ABOVE / SHIPPING_FEE stay as defaults.
 */
const CACHE_MS = 60 * 1000;
let cache = null;
let cachedAt = 0;

function defaults() {
  return {
    storeName: 'Nansei Organics',
    website: { seoTitle:'', seoDescription:'', shareImage:'', accent:'', logo:'', privacy:'', refunds:'', terms:'', menu:[], faq:null, testimonials:[] },
    contact: { phone: '+91 93627 94206', whatsapp: '919362794206', email: 'nansei@gmail.com', address: 'Achankulam, near Srivilliputhur, Tamil Nadu' },
    legal: { businessName: '', gstin: '', fssai: '', grievanceName: '', grievanceEmail: '', grievancePhone: '' },
    shipping: {
      bookingMode: 'manual', pickupLocation: '',
      freeShippingAbove: Number(process.env.FREE_SHIPPING_ABOVE || 999),
      shippingFee: Number(process.env.SHIPPING_FEE || 0),
      codEnabled: true,
      codFee: 0,
      dispatchNote: '',
    },
    announcement: { enabled: true, items: [] },
    homepage: {
      heroEyebrow: 'With Nansai',
      heroTitle: 'Experience the Root of',
      heroEmphasis: 'Nature',
      heroDescription: 'Pure, farm-direct organic products from Tamil Nadu — grown in living soil, harvested for healthy lives.',
      heroCtaText: 'Explore Products →',
      heroCtaHref: '#products',
      heroMediaType: 'video',
      heroMediaUrl: 'https://ik.imagekit.io/bq9dscs4g/agro%20store/videos/slide%20video.mp4?updatedAt=1781177427392',
      showHero: true,
      showCategories: true,
      showProducts: true,
      showBlog: true,
      showFaq: true,
      showReels: true,
      showVideos: true, showGallery: true, showMill: true, showPromise: true, showPress: true, showNewsFeature: true,
      featuredStory: '', featuredVideo: '', productRows: null, promotionCopy: {}, promoSlides: null,
      gallery: [],        // empty = the photos built into the page
      reels: [],          // empty = the reels built into the page
    },
    social: { instagram: '', facebook: '', youtube: '' },
    footer: {
      about: 'Heritage rice, sun-dried flowers and stone-ground flours, grown and packed on our own farm in Tamil Nadu.',
      showMap: true,
    },
    // text and lists that used to be fixed in the pages; empty / null = the page's own built-in content
    content: {
      newsTitle: '', newsEmphasis: '', newsIntro: '', pressTitle: '', pressIntro: '',
      hiddenStories: [],   // ids of the built-in News stories the admin has hidden
      press: null,         // newspaper and magazine coverage on Home and News
      videos: null,        // TV features and YouTube videos in the video section
      promises: null,      // the four promises at the top of the footer, by position; a blank row keeps the original
    },
    // which emails go out (utils/emailTemplates.js): the kinds the admin switched off, and where owner alerts go
    emails: { off: [], adminEmail: '' },
  };
}

/** saved values over defaults, one level deep (empty strings and nulls keep the default) */
function merge(base, saved) {
  const out = JSON.parse(JSON.stringify(base));
  if (!saved) return out;
  for (const k of Object.keys(out)) {
    const v = saved[k];
    if (v === undefined || v === null) continue;
    if (out[k] && typeof out[k] === 'object' && !Array.isArray(out[k])) {
      for (const kk of Object.keys(out[k])) {
        const vv = v[kk];
        if (vv === undefined || vv === null || vv === '') continue;
        out[k][kk] = vv;
      }
    } else if (v !== '') {
      out[k] = v;
    }
  }
  if (saved.announcement && Array.isArray(saved.announcement.items)) {
    out.announcement.items = saved.announcement.items.map(i => ({ text: i.text || '', code: i.code || '', link: i.link || '' })).filter(i => i.text);
  }
  return out;
}

async function getStoreSettings() {
  if (cache && Date.now() - cachedAt < CACHE_MS) return cache;
  let saved = null;
  try {
    const Setting = require('../models/Setting');
    saved = await Setting.findOne({ key: 'store' }).lean();
  } catch (e) { /* database not reachable: use defaults */ }
  cache = merge(defaults(), saved);
  cachedAt = Date.now();
  return cache;
}

function clearSettingsCache() { cache = null; cachedAt = 0; }

/** the numbers the order guard and the checkout need */
function pricingFrom(s) {
  const sh = (s && s.shipping) || defaults().shipping;
  return {
    gstRate: 0.05,
    freeShippingAbove: Number(sh.freeShippingAbove) || 0,
    shippingFee: Number(sh.shippingFee) || 0,
    codEnabled: false,   // online payment only (Razorpay)
    codFee: 0,
  };
}

/** what any visitor may see */
function publicSettings(s) {
  return {
    storeName: s.storeName,
    website: s.website,
    contact: s.contact,
    legal: { businessName: s.legal.businessName, gstin: s.legal.gstin, fssai: s.legal.fssai,
      grievanceName: s.legal.grievanceName, grievanceEmail: s.legal.grievanceEmail, grievancePhone: s.legal.grievancePhone },
    shipping: { ...pricingFrom(s), dispatchNote: s.shipping.dispatchNote },
    announcement: s.announcement.enabled ? s.announcement.items : [],
    announcementEnabled: s.announcement.enabled,
    homepage: s.homepage,
    social: s.social,
    footer: s.footer,
    content: s.content,
  };
}

module.exports = { getStoreSettings, clearSettingsCache, pricingFrom, publicSettings, defaults, merge };
