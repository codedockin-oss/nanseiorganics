// Real admin pages with an isolated same-origin storefront and in-memory shop data.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { launch } = require('./lib');
const PAGES_URL = 'http://nansei.test/';
const publicRoot = path.resolve(__dirname,'../../pages');
const { defaults, publicSettings, merge } = require('../../backend/utils/settings');
const { cleanSettings } = require('../../backend/routes/settingsRoutes');
const { recordTransfer } = require('../../backend/utils/manualOrder');

async function run() {
  const browser = await launch();
  const page = await browser.newPage();
  page.setDefaultTimeout(10000);
  const product = { _id:'100000000000000000000001', name:'Rice', sizes:[{sku:'RICE',label:'1kg',price:100,stock:4}] };
  const rules = { gstRate:.05, shippingFee:0, freeShippingAbove:500 };
  const enquiries = [{ _id:'enquiry1', type:'Bulk order', status:'New', name:'Test buyer', email:'buyer@example.com', message:'Please quote for ten packs.' }];
  let settings = defaults(), order, checks = 0, booking = false, visible = false;
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.evaluateOnNewDocument(() => localStorage.setItem('admin_token','shop-test'));
  await page.setRequestInterception(true);
  page.on('request', async req => {
    if (req.isInterceptResolutionHandled()) return;
    const url = new URL(req.url());
    if (url.origin !== new URL(PAGES_URL).origin) return req.abort();
    if (!url.pathname.startsWith('/api/')) {
      const file = path.resolve(publicRoot,'.' + decodeURIComponent(url.pathname));
      if (!file.startsWith(publicRoot + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return req.respond({status:404});
      const mime = {'.js':'application/javascript','.html':'text/html; charset=utf-8','.css':'text/css','.json':'application/json','.svg':'image/svg+xml'};
      return req.respond({status:200,contentType:mime[path.extname(file)] || 'application/octet-stream',body:fs.readFileSync(file)});
    }
    if (req.method() === 'OPTIONS') return req.respond({status:204,headers:{
      'access-control-allow-origin':new URL(PAGES_URL).origin,'access-control-allow-credentials':'true',
      'access-control-allow-headers':'Authorization, Content-Type','access-control-allow-methods':'GET, POST, PATCH, PUT, OPTIONS'
    }},5);
    const endpoint = url.pathname.slice(4), body = JSON.parse(req.postData() || '{}');
    let data = { success:true, data:[] }, status = 200;
    try {
      if (endpoint === '/auth/me') data.user = {name:'Shop owner',role:'admin'};
      if (endpoint === '/products/admin/all') data.products = [product];
      if (endpoint === '/products') {
        data.catalogManaged = true;
        data.pages = visible ? 2 : 0;
        data.products = !visible ? [] : url.searchParams.get('page') === '2' ? [product] : [{ ...product, _id:'a'.repeat(24), legacyId:1, name:'Other rice' }];
      }
      if (endpoint === '/products/' + product._id && visible) data.product = product;
      if (endpoint === '/orders/admin/fulfillment') data.sales = { sales1:105, orders1:1, sales7:105, orders7:1, sales30:105, orders30:1 };
      if (endpoint === '/products/' + product._id + '/stock') {
        assert.equal(body.sku,'RICE');
        assert.equal(body.expectedStock,product.sizes[0].stock);
        product.sizes[0].stock += body.delta;
        data.data = {stock:product.sizes[0].stock,productStock:product.sizes[0].stock};
      }
      if (endpoint === '/orders/pricing') data.data = rules;
      if (endpoint === '/orders/admin/manual') {
        const result = await recordTransfer(body, {
          transaction: fn => fn(null), lookup: async () => order, customer: async () => ({_id:'buyer'}),
          products: async () => [product], rules: async () => rules,
          deduct: async items => { product.sizes[0].stock -= items[0].quantity; },
          save: async doc => (order = {...doc,_id:'order1',orderStatus:'Pending',createdAt:new Date()})
        });
        data.data = result.order;
      }
      if (endpoint === '/orders/order1') data.data = order;
      if (endpoint === '/settings/admin') data.effective = settings;
      if (endpoint === '/settings') {
        if (req.method() === 'PUT') { settings = merge(defaults(),cleanSettings(body)); data.effective = settings; }
        else data.data = publicSettings(settings);
      }
      if (endpoint === '/settings/emails') data.data = {configured:false,off:[],emails:[]};
      if (endpoint === '/settings/status') data.data = {shipping:{shiprocket:true,pickup:'Farm'},webhooks:{shiprocket:'/api/shipping/webhook'}};
      if (endpoint === '/shipping/connection') { checks++; data.message = 'Shiprocket accepted the API credentials.'; }
      if (endpoint === '/shipping/order1/label') data.url = 'https://example.org/label.pdf';
      if (endpoint === '/shipping/order1/ship') Object.assign(order,{shiprocketOrderId:'321',shiprocketShipmentId:'654'});
      if (endpoint === '/shipping/order1/ship') { booking = true; order.trackingNumber = 'TESTAWB'; data.message = 'Shipment booked · AWB TESTAWB'; }
      if (endpoint === '/desk/enquiries') data.data = enquiries;
      if (endpoint === '/desk/enquiries/enquiry1') enquiries[0].status = body.status;
    } catch (err) { status = err.status || 500; data = {success:false,message:err.message}; }
    await req.respond({status,contentType:'application/json',headers:{'access-control-allow-origin':url.origin === new URL(PAGES_URL).origin ? url.origin : new URL(PAGES_URL).origin,'access-control-allow-headers':'Authorization, Content-Type','access-control-allow-methods':'GET, POST, PATCH, PUT, OPTIONS','access-control-allow-credentials':'true'},body:JSON.stringify(data)}, 5);
  });
  const visit = async route => { await page.goto(PAGES_URL + 'admin-panel.html#/' + route, {waitUntil:'domcontentloaded'}); };
  try {
    await visit('orders'); await page.waitForSelector('#view a[href="#/new-order"]'); await page.click('#view a[href="#/new-order"]'); await page.waitForSelector('#manualForm');
    await page.evaluate(() => {
      const f = document.querySelector('#manualForm');
      Object.entries({email:'buyer@example.com',fullName:'Test Buyer',phone:'9876543210',addressLine1:'10 Farm Road',city:'Chennai',state:'Tamil Nadu',pincode:'600001',receipt:'123456781234',amount:'90'}).forEach(([k,v]) => f.elements[k].value = v);
      f.requestSubmit();
    });
    await page.waitForFunction(() => document.querySelector('#manualResult')?.textContent.includes('105'));
    assert.equal(product.sizes[0].stock,4);
    await page.evaluate(() => { const f=document.querySelector('#manualForm'); f.elements.amount.value='105'; f.requestSubmit(); });
    await page.waitForSelector('#oBook'); assert.equal(product.sizes[0].stock,3);
    await page.click('#oBook'); await page.waitForFunction(() => document.body.innerText.includes('TESTAWB')); assert.ok(booking);
    await page.waitForSelector('#getLabel');
    await page.evaluate(() => { window.open = () => ({ location: { set href(url) { window.labelUrl = url; } }, close() {} }); });
    await page.click('#getLabel');
    await page.waitForFunction(() => window.labelUrl === 'https://example.org/label.pdf');
    await visit('settings?s=connections'); await page.waitForSelector('#testShiprocket'); await page.click('#testShiprocket');
    await page.waitForFunction(() => document.querySelector('#shipConnectionResult')?.textContent.includes('accepted')); assert.equal(checks,1);
    await visit('enquiries'); await page.waitForSelector('#enquiryTable tbody tr'); await page.click('#enquiryTable tbody tr');
    await page.waitForFunction(() => document.querySelector('#enquirySave')?.getBoundingClientRect().right <= innerWidth);
    await page.select('#enquiryStatus','Closed'); await page.click('#enquirySave'); await page.waitForFunction(() => document.querySelector('#enquiryTable tbody')?.innerText.includes('Closed'));
    assert.equal(enquiries[0].status,'Closed');
    await visit('homepage?tab=seo'); await page.waitForSelector('[data-f="website.seoTitle"]');
    await page.type('[data-f="website.seoTitle"]','Nansei farm shop');
    await Promise.all([page.waitForResponse(r => r.url().endsWith('/settings') && r.request().method() === 'PUT'),page.click('#sitePublish')]);
    assert.equal(settings.website.seoTitle,'Nansei farm shop');
    await page.waitForSelector('#savebar.on',{hidden:true});
    await visit('inventory'); await page.waitForSelector('#stockTotals h2');
    assert.equal(await page.$eval('#stockTotals h2', el => el.textContent),'3');
    await page.click('#iTable [data-d="1"]');
    await page.waitForFunction(() => document.querySelector('#stockTotals h2')?.textContent === '4');
    await visit('homepage'); await page.waitForSelector('#slideAdd');
    await page.evaluate(() => {
      const field = key => document.querySelector('[data-f="homepage.'+key+'"]');
      field('heroTitle').value='Harvest season';
      field('promotionCopy.newsTitle').value='Farm journal';
      field('showMill').checked=false;
      field('heroTitle').dispatchEvent(new Event('input',{bubbles:true}));
    });
    await Promise.all([page.waitForResponse(r => r.url().endsWith('/settings') && r.request().method() === 'PUT'),page.click('#sitePublish')]);
    await page.waitForSelector('#savebar.on',{hidden:true});
    await page.goto(PAGES_URL + 'index.html',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(() => document.querySelector('#homeHeroTitle')?.textContent.includes('Harvest season'));
    assert.equal(settings.homepage.showMill,false);
    assert.equal(settings.homepage.promotionCopy.newsTitle,'Farm journal');
    assert.equal(await page.title(),'Nansei farm shop');
    await page.waitForFunction(() => window.NanseiCatalog?.source === 'live');
    assert.equal(await page.evaluate(() => NanseiCatalog.products.length),0);
    await page.goto(PAGES_URL + 'product.html?id=1',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(() => location.pathname === '/collection.html');
    visible = true;
    await page.goto(PAGES_URL + 'product.html?id=' + product._id,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(() => window.currentProduct?.name === 'Rice' && window.NanseiCatalog?.products.length === 2);
    assert.equal(await page.evaluate(() => NanseiCatalog.get(currentProduct.id)?.name),'Rice');
    assert.deepEqual(errors,[]);
    console.log('PASS manual orders, pricing, stock, courier booking, connection check, enquiry status, homepage publishing and storefront readback.');
  } catch (err) {
    console.error('Admin screen at failure:', page.url(), await page.evaluate(() => document.body.innerText.slice(-1100)), errors);
    throw err;
  } finally { await browser.close(); }
}
run().catch(err => { console.error(err); process.exitCode=1; });
