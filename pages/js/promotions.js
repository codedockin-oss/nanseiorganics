/* Shared by the homepage editor and the storefront. Empty overrides use the original page copy. */
(function () {
  const sections = [
    ['categories', 'Shop by category', '#homeCategorySection', 'showCategories', '#omBrowseTitle'],
    ['products', 'Product rows', '#products', 'showProducts', '.nx-title', '.nx-lead'],
    ['news', 'Homepage news', '#blog-section', 'showBlog', '#homeNewsTitle', '#homeNewsTitle + p'],
    ['videos', 'Featured videos', '#homeVideos', 'showVideos'],
    ['gallery', 'Farm gallery', '#gallery', 'showGallery', '#gmTitle'],
    ['mill', 'Wooden mill feature', '#mill-heritage-section', 'showMill', '#hmTitle', '.nx-lead'],
    ['promise', 'Why choose us', '#why-section', 'showPromise', 'h2', '#sr-why-hdr p'],
    ['faq', 'Questions and answers', '#faq', 'showFaq', '#faqTitle']
  ];
  const slides = [
    { title: '25 Acres of naturally grown goodness', eyebrow: 'With Nansai', description: 'Pure, farm-direct organic products from Tamil Nadu - grown in living soil, harvested for healthy lives.', button: 'Explore products', href: '#products', mediaType: 'video', media: 'https://ik.imagekit.io/bq9dscs4g/agro%20store/videos/slide%20video.mp4?updatedAt=1781177427392' },
    { title: '22 years of organic farming', eyebrow: 'Organic Products', description: 'Heritage rice varieties, dried flowers, and natural beverages. Certified. Lab-tested. Direct from the farm.', button: 'Shop now', href: '#products' },
    { title: 'Cultivated in Living Soil, Harvested for Healthy Lives.', eyebrow: 'With Nansai', description: 'Zero chemicals. Zero compromise. 9 internationally recognised certifications.', button: 'Our promise', href: '#why-section' },
    { title: 'Paddy · Banana Fig · Herbs', eyebrow: 'Our Harvest', description: '25 acres of certified organic land seven crop varieties, 200+ farming families.', button: 'View products', href: '#products', media: 'https://ik.imagekit.io/bq9dscs4g/agro%20store/WhatsApp%20Image%202026-03-30%20at%204.03.01%20PM.jpeg?updatedAt=1775668143591' }
  ];
  const asset = u => /^\/api\/media\//.test(u || '') && /^https?:/.test(window.API_BASE) ? window.API_BASE.replace(/\/api\/?$/, '') + u : u || '';
  async function news() {
    const json = async url => { const r = await fetch(url); if (!r.ok) throw new Error('News unavailable'); return r.json(); };
    const [local, live] = await Promise.all([json('data/news.json?v=20261220a').catch(() => ({})), json((window.API_BASE || '/api') + '/news').catch(() => ({}))]);
    const updates = (live.data || []).map(n => {
      const photos = (n.gallery && n.gallery.length ? n.gallery : n.image ? [{ url: n.image, alt: n.imageAlt }] : []).slice(0, 3).map(g => ({ src: asset(g.url), alt: g.alt || n.title }));
      return {
        id: 'u-' + n._id, kind: n.category === 'visit' ? 'visit' : 'update', label: n.catLabel || 'Farm update', place: n.place || '', date: n.publishedAt || n.createdAt,
        pinned: !!n.pinned, title: n.title, summary: n.excerpt || '', cover: photos.length ? photos[0].src : '',
        gallery: photos, photos: photos.length > 1 ? photos.length : 0, html: n.content || ''
      };
    });
    return { stories: updates.filter(n => n.pinned).concat(updates.filter(n => !n.pinned), local.stories || []), media: local.media || [] };
  }
  /* what the visitor sees: stories the admin hid are left out; press items saved in the admin replace the built-in ones */
  function visible(feed, st) {
    const ct = (st && st.content) || {};
    const hidden = new Set(ct.hiddenStories || []);
    const media = Array.isArray(ct.press) ? ct.press.map(p => ({ kind: 'article', publisher: p.publisher, section: p.section, title: p.title, about: p.about,
      url: p.url, thumb: asset(p.thumb), logo: asset(p.logo), lang: /[\u0B80-\u0BFF]/.test(p.title || '') ? 'ta' : '' })) : (feed.media || []);
    return { stories: (feed.stories || []).filter(s => !hidden.has(s.id)), media };
  }
  function featured(stories, id) {
    const story = id && stories.find(s => s.id === id);
    return story ? [story, ...stories.filter(s => s !== story)] : stories;
  }
  const collections = [['new', 'New arrivals'], ['bestseller', 'Best sellers'], ['rice', 'Rice'], ['kanji', 'Kanji mix'], ['flowers', 'Dried flowers'], ['beverages', 'Beverages'], ['flour', 'Flour'], ['biscuits', 'Biscuits'], ['other', 'Other products']];
  window.NanseiPromotions = { sections, slides, news, visible, featured, asset, collections };
})();
