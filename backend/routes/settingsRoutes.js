const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/auth');
const Setting = require('../models/Setting');
const { getStoreSettings, clearSettingsCache, publicSettings } = require('../utils/settings');

const text = (v, max) => String(v == null ? '' : v).replace(/<[^>]*>/g, '').replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, max);
const amount = (v, max) => {
  if (v === '' || v === null || v === undefined) return undefined;
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0 || n > max) throw new Error('Please enter an amount between 0 and ' + max);
  return Math.round(n);
};
const url = v => {
  const s = text(v, 300);
  if (s && !/^https:\/\//i.test(s)) throw new Error('Links must start with https://');
  return s;
};
const storefrontHref = (v, max, label) => {
  const s = text(v, max);
  if (s && !(/^(https:\/\/|#[a-z0-9_-]+$)/i.test(s) || /^[a-z0-9][a-z0-9_./?=&%#-]*$/i.test(s))) throw new Error(label + ' must be a safe site path or https:// link');
  return s;
};

/** Only these fields can be saved, each cleaned and checked. */
/** an https:// link, a photo uploaded to /api/media/…, or one of the site's own files (images/…, videos/…) */
function mediaLink(v, what) {
  const u = text(v, 600);
  if (!u) return '';
  if (/^https:\/\/[^\s"'<>]+$/i.test(u) || /^\/api\/media\/[a-f0-9]{24}$/i.test(u) || /^(\.\/)?(images|videos)\/[^"'<>]+$/i.test(u)) return u;
  throw new Error(what + ' must be an https:// link or an uploaded photo');
}
/** undefined = leave as is; otherwise a cleaned list without empty rows */
function listOf(v, max, map, keep) {
  if (v === undefined) return undefined;
  if (!Array.isArray(v)) return [];
  return v.slice(0, max).map(x => map(x || {})).filter(keep);
}
/** a YouTube video id from a link (watch, youtu.be, shorts, embed) or the id itself */
function youtubeId(v) {
  const s = text(v, 200);
  if (!s) return '';
  const m = s.match(/^[A-Za-z0-9_-]{11}$/) ? [0, s] : s.match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (!m) throw new Error('Use a YouTube link such as https://youtu.be/… or leave it empty');
  return m[1];
}
function cleanContent(ct) {
  ct = ct || {};
  return {
    newsTitle: text(ct.newsTitle, 80), newsEmphasis: text(ct.newsEmphasis, 40), newsIntro: text(ct.newsIntro, 400),
    pressTitle: text(ct.pressTitle, 80), pressIntro: text(ct.pressIntro, 300),
    hiddenStories: [...new Set((Array.isArray(ct.hiddenStories) ? ct.hiddenStories : []).filter(id => typeof id === 'string').map(id => text(id, 120)).filter(Boolean))].slice(0, 50),
    press: ct.press == null ? null : listOf(ct.press, 20, p => {
      const out = { publisher: text(p.publisher, 80), title: text(p.title, 300), url: text(p.url, 600), section: text(p.section, 60), about: text(p.about, 300),
        thumb: mediaLink(p.thumb, 'Press photo'), logo: mediaLink(p.logo, 'Newspaper logo') };
      if (!(out.publisher || out.title || out.url)) return out;
      if (!out.publisher || !out.title || !/^https:\/\/[^\s"'<>]+$/i.test(out.url)) throw new Error('Each press item needs the newspaper name, the headline and an https:// link to the story.');
      return out;
    }, p => p.publisher),
    videos: ct.videos == null ? null : listOf(ct.videos, 20, x => {
      const out = { title: text(x.title, 200), about: text(x.about, 300), tag: text(x.tag, 40), youtube: youtubeId(x.youtube),
        video: mediaLink(x.video, 'Video file'), thumb: mediaLink(x.thumb, 'Video cover photo'), productId: text(x.productId, 40).replace(/[^a-zA-Z0-9]/g, '') };
      if (!(out.title || out.youtube || out.video)) return out;
      if (!out.title || !(out.youtube || out.video)) throw new Error('Each video needs a title and either a YouTube link or an https:// .mp4 link.');
      return out;
    }, x => x.title),
    promises: ct.promises == null ? null : Array.from({ length: 4 }, (_, i) => {
      const p = (Array.isArray(ct.promises) && ct.promises[i]) || {};
      return { title: text(p.title, 60), text: text(p.text, 80) };
    }),
  };
}
function cleanSettings(b) {
  b = b || {};
  const web = b.website || {};
  if (web.accent && !/^#[a-f0-9]{6}$/i.test(web.accent)) throw new Error('Use a six-digit hex colour, for example #24583b.');
  function pairs(list, max, a, b, cleanB) {
    return listOf(list, max, row => {
      const first = text(row[a], 160), second = cleanB(row[b]);
      if (!!first !== !!second) throw new Error('Complete both fields in each row, or remove the row.');
      return { [a]:first, [b]:second };
    }, row => row[a]);
  }
  const c = b.contact || {}, l = b.legal || {}, sh = b.shipping || {}, an = b.announcement || {}, so = b.social || {}, home = b.homepage || {}, footer = b.footer || {};
  const email = text(c.email, 120).toLowerCase();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Please enter a valid email address');
  const gstin = text(l.gstin, 15).toUpperCase();
  if (gstin && !/^[0-9]{2}[A-Z0-9]{13}$/.test(gstin)) throw new Error('GSTIN should be 15 characters, starting with the 2-digit state code');
  const fssai = text(l.fssai, 20);
  const grievanceEmail = text(l.grievanceEmail, 120).toLowerCase();
  if (grievanceEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(grievanceEmail)) throw new Error('Please enter a valid email for the grievance officer');
  if (fssai && !/^[0-9]{14}$/.test(fssai)) throw new Error('FSSAI licence numbers are 14 digits');
  const items = Array.isArray(an.items) ? an.items.slice(0, 8).map(i => ({
    text: text(i && i.text, 140), code: text(i && i.code, 30).toUpperCase(), link: storefrontHref(i && i.link, 300, 'Announcement link'),
  })).filter(i => i.text) : [];
  const heroMediaType = ['image', 'video'].includes(home.heroMediaType) ? home.heroMediaType : undefined;
  const heroMediaUrl = text(home.heroMediaUrl, 500);
  if (heroMediaUrl && !/^https:\/\//i.test(heroMediaUrl) && !/^(?!\/\/)[a-z0-9][a-z0-9_./?=&%#-]*$/i.test(heroMediaUrl)) throw new Error('Hero media must be an https:// URL or a relative asset path');
  return {
    website: b.website === undefined ? undefined : {
      seoTitle:text(web.seoTitle,100), seoDescription:text(web.seoDescription,300), shareImage:mediaLink(web.shareImage,'Sharing image'),
      accent:text(web.accent,7), logo:mediaLink(web.logo,'Logo'),
      ...Object.fromEntries(['privacy','refunds','terms'].map(k => [k,String(web[k] || '').trim().slice(0,30000)])),
      menu:pairs(web.menu,12,'label','href',v=>storefrontHref(v,300,'Menu link')),
      faq:web.faq == null ? web.faq : pairs(web.faq,30,'question','answer',v=>text(v,1000)),
      testimonials:pairs(web.testimonials,16,'name','quote',v=>text(v,600))
    },
    storeName: text(b.storeName, 80),
    contact: { phone: text(c.phone, 20), whatsapp: text(c.whatsapp, 20).replace(/\D/g, ''), email, address: text(c.address, 300) },
    legal: { businessName: text(l.businessName, 120), gstin, fssai, grievanceName: text(l.grievanceName, 80), grievanceEmail, grievancePhone: text(l.grievancePhone, 20) },
    shipping: {
      bookingMode: ['manual','automatic','inherit'].includes(sh.bookingMode) ? sh.bookingMode : undefined,
      pickupLocation: text(sh.pickupLocation,80),
      freeShippingAbove: amount(sh.freeShippingAbove, 100000),
      shippingFee: amount(sh.shippingFee, 1000),
      codEnabled: sh.codEnabled === undefined ? undefined : !!sh.codEnabled,
      codFee: amount(sh.codFee, 500),
      dispatchNote: text(sh.dispatchNote, 160),
    },
    announcement: { enabled: an.enabled === undefined ? true : !!an.enabled, items },
    homepage: {
      heroEyebrow: text(home.heroEyebrow, 80), heroTitle: text(home.heroTitle, 120), heroEmphasis: text(home.heroEmphasis, 60),
      heroDescription: text(home.heroDescription, 300), heroCtaText: text(home.heroCtaText, 50),
      heroCtaHref: storefrontHref(home.heroCtaHref, 300, 'Hero button link'),
      heroMediaType, heroMediaUrl,
      ...Object.fromEntries(['showVideos', 'showGallery', 'showMill', 'showPromise', 'showPress', 'showNewsFeature'].filter(k => home[k] !== undefined).map(k => [k, !!home[k]])),
      featuredStory: home.featuredStory === undefined ? undefined : text(home.featuredStory, 120),
      featuredVideo: home.featuredVideo === undefined ? undefined : text(home.featuredVideo, 80),
      productRows: home.productRows == null ? home.productRows : [...new Set((Array.isArray(home.productRows) ? home.productRows : [])
        .filter(k => ['new','bestseller','rice','kanji','flowers','beverages','flour','biscuits','other'].includes(k)))],
      promotionCopy: home.promotionCopy === undefined ? undefined : Object.fromEntries(Object.entries(home.promotionCopy || {})
        .filter(([k]) => /^(categories|products|news|gallery|mill|promise|faq)(Title|Description)$/.test(k))
        .map(([k, v]) => [k, text(v, k.endsWith('Title') ? 120 : 300)])),
      promoSlides: home.promoSlides == null ? home.promoSlides : listOf(home.promoSlides, 12, s => {
        const title = text(s.title, 120), button = text(s.button, 50), href = storefrontHref(s.href, 300, 'Slide button link');
        if (!title || !!button !== !!href) throw new Error('Each slide needs a title. Use both button text and link, or leave both empty.');
        return { title, button, href, eyebrow: text(s.eyebrow, 80), description: text(s.description, 300),
          mediaType: s.mediaType === 'video' ? 'video' : 'image', media: mediaLink(s.media, 'Slide background') };
      }, () => true),
      showHero: home.showHero === undefined ? undefined : !!home.showHero,
      showCategories: home.showCategories === undefined ? undefined : !!home.showCategories,
      showProducts: home.showProducts === undefined ? undefined : !!home.showProducts,
      showBlog: home.showBlog === undefined ? undefined : !!home.showBlog,
      showFaq: home.showFaq === undefined ? undefined : !!home.showFaq,
      showReels: home.showReels === undefined ? undefined : !!home.showReels,
      gallery: listOf(home.gallery, 24, g => ({ image: mediaLink(g.image, 'Gallery photo'), caption: text(g.caption, 120), tag: text(g.tag, 40) }), g => g.image),
      reels: listOf(home.reels, 20, r => ({ video: mediaLink(r.video, 'Reel video'), title: text(r.title, 120), tag: text(r.tag, 40), productId: text(r.productId, 40).replace(/[^a-zA-Z0-9]/g, '') }), r => r.video),
    },
    social: { instagram: url(so.instagram), facebook: url(so.facebook), youtube: url(so.youtube) },
    footer: { about: text(footer.about, 500), showMap: footer.showMap === undefined ? undefined : !!footer.showMap },
    content: b.content === undefined ? undefined : cleanContent(b.content),
    emails: b.emails === undefined ? undefined : cleanEmails(b.emails),
  };
}

/** email switches: only real template names, and a valid address for the owner's alerts */
function cleanEmails(e) {
  e = e || {};
  const kinds = Object.keys(require('../utils/emailTemplates').TEMPLATES);
  const off = [...new Set((Array.isArray(e.off) ? e.off : []).filter(k => typeof k === 'string' && kinds.includes(k)))];
  const adminEmail = text(e.adminEmail, 120).toLowerCase();
  if (adminEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail)) throw new Error('Please enter a valid email for store alerts');
  return { off, adminEmail };
}

// GET /api/settings — public: contact details, delivery and COD rules, announcement bar
router.get('/', async (req, res) => {
  const s = await getStoreSettings();
  res.set('Cache-Control', 'public, max-age=60');
  res.json({ success: true, data: publicSettings(s) });
});

// GET /api/settings/admin — admin: everything, as saved (blank fields = default in use)
router.get('/admin', protect, admin, async (req, res) => {
  const saved = await Setting.findOne({ key: 'store' }).lean();
  res.json({ success: true, data: saved || {}, effective: await getStoreSettings() });
});

// PUT /api/settings — admin: save
router.put('/', protect, admin, async (req, res) => {
  let clean;
  try { clean = cleanSettings(req.body); } catch (e) { return res.status(400).json({ success: false, message: e.message }); }
  try {
    const { homepage, ...update } = clean;
    for (const [k, value] of Object.entries(homepage)) if (value !== undefined) update['homepage.' + k] = value;
    const doc = await Setting.findOneAndUpdate(
      { key: 'store' },
      { $set: { ...update, key: 'store', updatedBy: req.user.id } },
      { upsert: true, new: true, runValidators: true }
    ).lean();
    clearSettingsCache();
    res.json({ success: true, data: doc, effective: await getStoreSettings() });
  } catch (e) {
    console.error('[Settings] save error:', e.message);
    res.status(500).json({ success: false, message: 'Could not save the settings' });
  }
});

// GET /api/settings/status — admin: which outside services are set up on the server (never the keys themselves)
router.get('/status', protect, admin, async (req, res) => {
  const env = process.env, has = k => !!String(env[k] || '').trim();
  const keyId = String(env.RAZORPAY_KEY_ID || '');
  const sendEmail = require('../utils/sendEmail');
  const from = String(env.EMAIL_FROM || '');
  const courier = require('../utils/shiprocket').bookingOptions((await getStoreSettings()).shipping);
  res.json({ success: true, data: {
    payments: { razorpay: has('RAZORPAY_KEY_ID') && has('RAZORPAY_KEY_SECRET'), mode: /^rzp_live_/.test(keyId) ? 'live' : /^rzp_test_/.test(keyId) ? 'test' : '', webhook: has('RAZORPAY_WEBHOOK_SECRET') },
    email: { configured: sendEmail.isConfigured(), provider: has('RESEND_API_KEY') ? 'Resend' : (has('EMAIL_USER') ? 'SMTP' : ''), from: (from.match(/<([^>]+)>/) || [0, from])[1] || '', adminCopy: has('ADMIN_EMAIL') },
    shipping: { shiprocket: has('SHIPROCKET_EMAIL') && has('SHIPROCKET_PASSWORD'), autoShip: courier.automatic, webhook: has('SHIPROCKET_WEBHOOK_TOKEN'), pickup: courier.pickup },
    google: { signIn: has('GOOGLE_CLIENT_ID') },
    webhooks: { razorpay: '/api/orders/razorpay/webhook', shiprocket: '/api/shipping/webhook' },
  } });
});

// POST /api/settings/test-email — admin: send a short test email to the signed-in admin
router.post('/test-email', protect, admin, async (req, res) => {
  try {
    const sendEmail = require('../utils/sendEmail');
    if (!sendEmail.isConfigured()) return res.status(400).json({ success: false, message: 'Email is not set up on the server yet (RESEND_API_KEY).' });
    const to = req.user && req.user.email;
    if (!to) return res.status(400).json({ success: false, message: 'Your account has no email address.' });
    const out = await sendEmail({ email: to, subject: 'Test email from your Nansei Organics admin', html: '<p>This is a test from the store admin panel. If you can read it, order emails will reach your customers.</p>' });
    if (out && out.skipped) return res.status(400).json({ success: false, message: 'The email was not sent: ' + out.skipped });
    res.json({ success: true, message: 'Test email sent to ' + to });
  } catch (e) {
    console.error('[Settings] test email failed:', e.message);
    res.status(502).json({ success: false, message: 'The email service refused it: ' + String(e.message || '').slice(0, 160) });
  }
});

/* ── Emails: what the shop sends, with previews and test sends (Settings › Emails) ── */

// GET /api/settings/emails — admin: every email, which are switched off, and where owner alerts go
router.get('/emails', protect, admin, async (req, res) => {
  const T = require('../utils/emailTemplates'), mailer = require('../utils/mailer'), sendEmail = require('../utils/sendEmail');
  const st = await getStoreSettings();
  res.json({ success: true, data: {
    emails: T.catalogue(), off: (st.emails && st.emails.off) || [], adminEmail: (st.emails && st.emails.adminEmail) || '',
    alertsTo: await mailer.adminAddress(), configured: sendEmail.isConfigured(),
  } });
});

// GET /api/settings/emails/:kind/preview — admin: the email filled in with sample data and the store's own details
router.get('/emails/:kind/preview', protect, admin, async (req, res) => {
  const T = require('../utils/emailTemplates');
  if (!T.TEMPLATES[req.params.kind]) return res.status(404).json({ success: false, message: 'No such email' });
  const m = T.render(req.params.kind, T.storeInfo(await getStoreSettings()), T.sample(req.params.kind));
  res.json({ success: true, data: m });
});

// POST /api/settings/emails/:kind/test — admin: send that sample email to the signed-in admin
router.post('/emails/:kind/test', protect, admin, async (req, res) => {
  const T = require('../utils/emailTemplates'), sendEmail = require('../utils/sendEmail');
  if (!T.TEMPLATES[req.params.kind]) return res.status(404).json({ success: false, message: 'No such email' });
  if (!sendEmail.isConfigured()) return res.status(400).json({ success: false, message: 'Email is not set up on the server yet (RESEND_API_KEY).' });
  const to = req.user && req.user.email;
  if (!to) return res.status(400).json({ success: false, message: 'Your account has no email address.' });
  try {
    const m = T.render(req.params.kind, T.storeInfo(await getStoreSettings()), T.sample(req.params.kind));
    await sendEmail({ email: to, subject: '[Test] ' + m.subject, html: m.html, text: m.text, tags: [{ name: 'type', value: 'test' }] });
    res.json({ success: true, message: 'Test sent to ' + to });
  } catch (e) {
    res.status(502).json({ success: false, message: 'The email service refused it: ' + String(e.message || '').slice(0, 160) });
  }
});

module.exports = router;
module.exports.cleanSettings = cleanSettings;
