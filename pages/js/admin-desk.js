(function () {
  'use strict';
  const { $, esc, icon } = A;
  /* ───────── Prices: every product and size on one page, saved together ───────── */
  A.pricesPage = async v => {
    const shop = A.shop, all = await A.load('products', true);
    const q0 = A.query().get('q') || '', without = all.filter(shop.noPrice).length;
    let tab = q0 ? 'all' : A.query().get('tab') || (without ? 'none' : 'all');
    // what is on screen, kept apart from the saved product until Save
    const rows = all.map(p => ({ p, sizes: (p.sizes || []).map(z => ({ ...z })), changed: false, error: '' }));
    v.innerHTML = A.head('Prices', 'A product can be bought as soon as it has a price.', '', ['#/products', 'Products']) +
      '<div class="card ix"><div class="tabs" role="tablist" id="prTabs"></div><div class="ix-bar"><div class="search">' + icon('search', 15) + '<input class="in" type="search" id="prQ" placeholder="Search products" aria-label="Search products" value="' + esc(q0) + '"/></div>' +
      '<select class="sel" id="prCat" aria-label="Category"><option value="">All categories</option>' + shop.CATS.map(([k, l]) => '<option value="' + k + '">' + esc(l) + '</option>').join('') + '</select></div><div id="prList"></div></div>';
    const list = $('#prList', v), q = $('#prQ', v), cat = $('#prCat', v);
    const off = z => Number(z.mrp) > Number(z.price) && Number(z.price) > 0 ? Math.round((1 - z.price / z.mrp) * 100) + '% off' : '';
    const sizeRow = (r, z, i) => '<div class="pr-size" data-i="' + i + '">' +
      (z.fresh ? '<input class="in" data-k="label" maxlength="30" placeholder="500 g" value="' + esc(z.label || '') + '" aria-label="Size"/>' : '<b>' + esc(z.label) + (z.active === false ? ' <small class="muted">switched off</small>' : '') + '</b>') +
      '<label class="prefix"><span>₹</span><input class="in" data-k="price" type="number" inputmode="numeric" min="1" step="1" placeholder="Price" value="' + esc(z.price ?? '') + '" aria-label="Price for ' + esc(r.p.name + ' ' + (z.label || 'new size')) + '"/></label>' +
      '<label class="prefix"><span>MRP</span><input class="in" data-k="mrp" type="number" inputmode="numeric" min="0" step="1" placeholder="Optional" value="' + esc(z.mrp ?? '') + '" aria-label="MRP for ' + esc(r.p.name + ' ' + (z.label || 'new size')) + '"/></label>' +
      '<span class="pr-off">' + off(z) + '</span>' + (z.fresh ? '<button class="btn sm icon ghost" type="button" data-drop aria-label="Remove this size">' + icon('x', 14) + '</button>' : '<i></i>') + '</div>';
    const quick = r => { const have = r.sizes.map(z => String(z.label || '').trim().toLowerCase()); return (shop.PRESETS[r.p.category] || []).filter(l => !have.includes(l.toLowerCase())); };
    const rowHtml = r => '<div class="pr-row' + (r.changed ? ' changed' : '') + '" data-id="' + esc(r.p._id) + '"><div class="cell"><img class="thumb" src="' + esc(A.firstImg(r.p)) + '" alt="" loading="lazy"/><div><a href="#/products/' + esc(r.p._id) + '"><b>' + esc(r.p.name) + '</b></a><small>' + esc(shop.catName(r.p.category)) + (shop.isLive(r.p) ? '' : ' · Hidden') + '</small></div></div>' +
      '<div class="pr-sizes">' + r.sizes.map((z, i) => sizeRow(r, z, i)).join('') + (r.error ? '<p class="hint err" role="alert">' + esc(r.error) + '</p>' : '') +
      '<div class="pr-add"><span class="small muted">Add size</span>' + quick(r).map(l => '<button class="btn xs" type="button" data-add="' + esc(l) + '">' + esc(l) + '</button>').join('') + '<button class="btn xs" type="button" data-add="">Other</button></div></div></div>';
    const tabs = [['none', 'No price yet', r => shop.noPrice(r.p)], ['all', 'All', () => true]];
    function draw() {
      $('#prTabs', v).innerHTML = tabs.map(([k, l, f]) => '<button type="button" role="tab" data-k="' + k + '" class="' + (k === tab ? 'on' : '') + '" aria-selected="' + (k === tab) + '">' + l + '<i>' + rows.filter(f).length + '</i></button>').join('');
      const f = tabs.find(t => t[0] === tab) || tabs[1], s = q.value.trim().toLowerCase();
      // rows being edited stay in view whatever the filter says, so nothing unsaved is out of sight
      const shown = rows.filter(r => r.changed || (f[2](r) && (!s || r.p.name.toLowerCase().includes(s)) && (!cat.value || r.p.category === cat.value)));
      list.innerHTML = shown.map(rowHtml).join('') || '<div class="empty"><b>' + (tab === 'none' && !s && !cat.value ? 'Every product has a price' : 'Nothing matches') + '</b>' + (tab === 'none' && !s && !cat.value ? 'Open All to change one.' : 'Try another tab or search.') + '</div>';
    }
    const redraw = r => { const el = list.querySelector('[data-id="' + r.p._id + '"]'); if (el) el.outerHTML = rowHtml(r); };
    const rowOf = el => rows.find(r => r.p._id === el.closest('.pr-row').dataset.id);
    const H = { save, discard: () => { A.setDirty(null); A.refresh(); } };
    const touch = r => { r.changed = true; r.error = ''; A.setDirty(H); };
    list.addEventListener('input', e => {
      const k = e.target.dataset.k; if (!k) return;
      const r = rowOf(e.target), line = e.target.closest('.pr-size'), z = r.sizes[Number(line.dataset.i)];
      z[k] = e.target.value.trim(); touch(r);
      $('.pr-off', line).textContent = off(z); line.closest('.pr-row').classList.add('changed');
    });
    list.addEventListener('click', e => {
      const add = e.target.closest('[data-add]'), drop = e.target.closest('[data-drop]');
      if (!add && !drop) return;
      const r = rowOf(e.target);
      if (add) {
        if (r.sizes.length >= 12) { A.toast('A product can have up to 12 sizes.', true); return; }
        r.sizes.push({ label: add.dataset.add, price: '', mrp: '', stock: null, active: true, fresh: true });
        touch(r); redraw(r);
        const line = [...list.querySelectorAll('[data-id="' + r.p._id + '"] .pr-size')].pop();
        $(add.dataset.add ? '[data-k=price]' : '[data-k=label]', line).focus();
      } else {
        r.sizes.splice(Number(drop.closest('.pr-size').dataset.i), 1);
        r.changed = r.sizes.some(z => z.fresh) || JSON.stringify(r.sizes) !== JSON.stringify(r.p.sizes || []); r.error = '';
        redraw(r); if (!rows.some(x => x.changed)) A.setDirty(null);
      }
    });
    function problem(r) {
      const seen = new Set();
      for (const z of r.sizes) {
        const l = String(z.label || '').trim(), price = Number(z.price), mrp = z.mrp === '' || z.mrp == null ? null : Number(z.mrp);
        if (!l) return 'Name the new size, for example 500 g.';
        if (seen.has(l.toLowerCase())) return 'There are two sizes called ' + l + '.';
        seen.add(l.toLowerCase());
        if (!Number.isInteger(price) || price < 1) return l + ': enter a price in whole rupees.';
        if (mrp !== null && (!Number.isInteger(mrp) || mrp < price)) return l + ': the MRP must be a whole number, the same as the price or higher.';
      }
      return '';
    }
    async function save() {
      const todo = rows.filter(r => r.changed);
      todo.forEach(r => { r.error = problem(r); });
      const bad = todo.find(r => r.error);
      if (bad) { draw(); list.querySelector('[data-id="' + bad.p._id + '"]').scrollIntoView({ block: 'center' }); A.toast(bad.p.name + ': ' + bad.error, true); return; }
      let ok = 0;
      for (const r of todo) {
        try {
          const res = await A.api('PUT', '/products/' + r.p._id, {
            sizes: r.sizes.map(z => ({ label: String(z.label).trim(), price: z.price, mrp: z.mrp, stock: z.stock, sku: z.sku, active: z.active, unit: z.unit || shop.unitOf(z.label), amount: z.amount })),
            legacyId: r.p.legacyId, expectedUpdatedAt: r.p.updatedAt,
          });
          r.p = res.product; r.sizes = (res.product.sizes || []).map(z => ({ ...z })); r.changed = false; ok++;
        } catch (er) { r.error = er.message; }
      }
      A.forget('products');
      A.setDirty(rows.some(r => r.changed) ? H : null);
      draw();
      A.batchNotice(ok, todo.length, 'product', 'saved', ok === todo.length ? '' : 'The rest are still marked below.');
    }
    $('#prTabs', v).onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; tab = b.dataset.k; A.setQuery({ tab: tab === 'all' ? null : tab, q: null }); draw(); };
    q.addEventListener('input', A.debounce(draw, 150)); cat.onchange = draw;
    draw();
  };

  /* ───────── Settings › Admin access: who can open this panel, and your own password ───────── */
  A.accessCard = async box => {
    box.innerHTML = '<div class="card"><div class="card-b"><p class="muted">Loading…</p></div></div>';
    const mine = String(A.me._id || A.me.id), nm = a => a.name || [a.firstName, a.lastName].filter(Boolean).join(' ') || a.email;
    let admins;
    try { admins = (await A.api('GET', '/users/admins')).data; } catch (er) { box.innerHTML = '<div class="card"><div class="empty">' + esc(er.message) + '</div></div>'; return; }
    box.innerHTML = '<div class="card"><div class="card-h"><h2>People with admin access</h2><span class="sp"></span><small>' + A.plural(admins.length, 'person', 'people') + '</small></div><div class="card-b tight">' +
      admins.map(a => '<div class="line-item" data-id="' + esc(a._id) + '"><span class="av">' + esc(nm(a).split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase()) + '</span><div style="flex:1;min-width:0"><b>' + esc(nm(a)) + '</b><div class="q">' + esc(a.email) + ' · since ' + A.date(a.createdAt) + '</div>' +
        (a.setOnServer && String(a._id) !== mine ? '<div class="q">Set as ADMIN_EMAIL on the server, so each deploy gives access back.</div>' : '') + '</div>' +
        (String(a._id) === mine ? '<span class="badge b-forest plain">You</span>' : '<button class="btn sm red" type="button" data-revoke>Remove access</button>') + '</div>').join('') + '</div>' +
      '<form class="card-f" id="grantForm"><input class="in" type="email" name="email" required placeholder="Email of a registered customer" aria-label="Email of a registered customer" style="flex:1;min-width:200px;max-width:340px"/><button class="btn" type="submit">Give admin access</button></form></div>' +
      '<div class="card"><div class="card-h"><h2>Your password</h2></div><form id="pwForm"><div class="card-b form"><input type="email" name="username" autocomplete="username" value="' + esc(A.me.email || '') + '" hidden/>' +
      '<label class="field">Current password<input class="in" type="password" name="now" autocomplete="current-password" required/></label><div></div>' +
      '<label class="field">New password<input class="in" type="password" name="next" autocomplete="new-password" minlength="8" required/></label>' +
      '<label class="field">New password again<input class="in" type="password" name="again" autocomplete="new-password" minlength="8" required/></label>' +
      '<p class="hint full">At least 8 characters. Use one you have not used on another website.</p></div><div class="card-f"><button class="btn pri" type="submit">Change password</button><span class="hint" id="pwMsg" role="status" style="margin:0"></span></div></form></div>';
    box.onclick = async e => {
      const b = e.target.closest('[data-revoke]'); if (!b) return;
      const a = admins.find(x => x._id === b.closest('[data-id]').dataset.id);
      if (!await A.confirm('Remove admin access for ' + esc(nm(a)) + '?', esc(a.email) + ' can no longer open this panel. The account stays as a normal customer account, and you can delete it under Customers.', 'Remove access', true)) return;
      try { await A.api('PUT', '/users/' + a._id + '/role', { role: 'customer' }); A.forget('customers'); A.toast('Admin access removed.'); A.accessCard(box); } catch (er) { A.toast(er.message, true); }
    };
    $('#grantForm', box).onsubmit = async e => {
      e.preventDefault();
      const email = e.target.elements.email.value.trim().toLowerCase();
      if (admins.some(a => a.email === email)) { A.toast('That person already has admin access.', true); return; }
      try {
        const c = (await A.load('customers', true)).find(x => x.email === email);
        if (!c) { A.toast('No account uses that email. Ask them to register on the shop first.', true); return; }
        if (!await A.confirm('Give ' + esc(nm(c)) + ' admin access?', esc(email) + ' will see every order and customer and can change the whole shop.', 'Give admin access', true)) return;
        await A.api('PUT', '/users/' + c._id + '/role', { role: 'admin' }); A.forget('customers'); A.toast('Admin access given.'); A.accessCard(box);
      } catch (er) { A.toast(er.message, true); }
    };
    $('#pwForm', box).onsubmit = async e => {
      e.preventDefault();
      const f = e.target, x = f.elements, msg = $('#pwMsg', box), b = f.querySelector('[type=submit]');
      const say = (t, err) => { msg.textContent = t; msg.classList.toggle('err', !!err); };
      if (x.next.value !== x.again.value) { say('The two new passwords are not the same.', true); x.again.focus(); return; }
      if (x.next.value === x.now.value) { say('Choose a password different from the current one.', true); x.next.focus(); return; }
      b.disabled = true; say('Changing…');
      try { await A.api('PUT', '/auth/change-password', { currentPassword: x.now.value, newPassword: x.next.value }, { keepSession: true }); f.reset(); say('Password changed. Use the new one next time you sign in.'); }
      catch (er) { say(er.message, true); } finally { b.disabled = false; }
    };
  };

  A.route('new-order', async v => {
    const [products, pricing, people] = await Promise.all([A.load('products', true), A.api('GET', '/orders/pricing'), A.load('customers').catch(() => [])]);
    const rules = pricing.data;
    const packs = products.filter(p => p.isActive !== false).flatMap(p => {
      const sizes = p.sizes?.length ? p.sizes : [{ label: '', sku: '', price: p.price }];
      return sizes.filter(s => s.active !== false && s.price > 0 && (s.stock == null || s.stock > 0)).map(s => ({
        product: p._id, sku: s.sku || '', price: s.price, label: [p.name, s.label, A.rupee(s.price)].filter(Boolean).join(' · ')
      }));
    });
    const inp = ([name, label, opt]) => { opt = opt || {}; return '<label class="field' + (opt.full ? ' full' : '') + '">' + label + '<input class="in" name="' + name + '" type="' + (opt.type || 'text') + '"' + (opt.attr || '') + (opt.optional ? '' : ' required') + '></label>'; };
    v.classList.add('narrow');
    v.innerHTML = A.head('New order', 'For an order already paid by bank transfer or UPI outside the website.', '', ['#/orders', 'Orders']) +
      '<form id="manualForm" class="split"><div>' +
      '<div class="card"><div class="card-h"><h2>Products</h2></div><div class="card-b"><div id="manualLines"></div><button type="button" class="btn sm" id="addLine">' + icon('plus') + 'Add product</button></div></div>' +
      '<div class="card"><div class="card-h"><h2>Customer</h2></div><div class="card-b form">' +
      inp(['email', 'Registered customer email', { type: 'email', full: true, attr: ' list="manualPeople" autocomplete="off"' }]) + '<datalist id="manualPeople">' + people.map(c => '<option value="' + esc(c.email) + '">' + esc(c.name || '') + '</option>').join('') + '</datalist>' +
      [['fullName', 'Recipient name'], ['phone', 'Mobile number', { type: 'tel' }], ['addressLine1', 'Delivery address', { full: true }], ['addressLine2', 'Address line 2 (optional)', { full: true, optional: true }], ['city', 'City'], ['state', 'State'], ['pincode', 'Pincode', { attr: ' inputmode="numeric" maxlength="6"' }]].map(inp).join('') + '</div></div></div>' +
      '<aside><div class="card stick"><div class="card-h"><h2>Payment</h2></div><div class="card-b"><output id="manualTotal" aria-live="polite"></output><div class="stack" style="margin-top:14px">' +
      inp(['receipt', 'Bank or UPI transaction reference', { attr: ' minlength="8" maxlength="35" autocomplete="off"' }]) +
      inp(['amount', 'Amount received (₹)', { type: 'number', attr: ' step=".01" min=".01"' }]) +
      '<p class="hint">Check your bank account first. The amount must match the total.</p><button class="btn pri wide" type="submit">Record paid order</button><p id="manualResult" class="hint err" role="status"></p></div></div></div></aside></form>';
    const form = $('#manualForm', v), rows = $('#manualLines', v), result = $('#manualResult', v), el = form.elements;
    const entries = () => [...rows.children].map(row => ({ pack: packs[row.querySelector('select').value], quantity: Number(row.querySelector('input').value) }));
    function total() {
      const lines = entries();
      [...rows.children].forEach((row, i) => { $('.line-sum', row).textContent = A.rupee((lines[i].pack?.price || 0) * lines[i].quantity); $('[data-off]', row).hidden = rows.children.length < 2; });
      const subtotal = lines.reduce((sum, line) => sum + (line.pack?.price || 0) * line.quantity, 0);
      const gst = Math.round(subtotal * rules.gstRate), delivery = subtotal >= rules.freeShippingAbove ? 0 : Number(rules.shippingFee);
      $('#manualTotal', v).innerHTML = [['Items', subtotal], ['GST', gst], ['Delivery', delivery]].map(([k, n]) => '<div class="tot"><span class="muted">' + k + '</span><span class="tab-nums">' + A.rupee(n) + '</span></div>').join('') + '<div class="tot big"><span>Total</span><span class="tab-nums">' + A.rupee(subtotal + gst + delivery) + '</span></div>';
    }
    function addLine() {
      const row = document.createElement('div'); row.className = 'order-line';
      row.innerHTML = '<select class="sel" required aria-label="Product and pack">' + packs.map((p, i) => '<option value="' + i + '">' + esc(p.label) + '</option>').join('') + '</select><input class="in" type="number" inputmode="numeric" value="1" min="1" max="99" required aria-label="Quantity"/><b class="line-sum tab-nums"></b><button class="btn sm icon ghost" type="button" data-off aria-label="Remove this product">' + icon('x', 14) + '</button>';
      $('[data-off]', row).onclick = () => { row.remove(); total(); }; rows.appendChild(row); total();
    }
    rows.oninput = total; $('#addLine', v).onclick = addLine;
    if (packs.length) addLine(); else { rows.innerHTML = ''; $('#addLine', v).disabled = true; result.textContent = 'No product has a price and stock yet.'; form.querySelector('[type=submit]').disabled = true; }
    // a known customer: bring in their name, phone and last delivery address, without touching what is typed
    el.email.addEventListener('change', async () => {
      const c = people.find(x => x.email === el.email.value.trim().toLowerCase()); if (!c) return;
      let last = {};
      try { const o = (await A.api('GET', '/orders?limit=500')).data.find(x => x.user && String(x.user._id || x.user) === String(c._id)); last = (o && o.shippingAddress) || {}; } catch (_) { /* fill what we know */ }
      const known = { fullName: last.fullName || c.name, phone: last.phone || c.phone, addressLine1: last.addressLine1, addressLine2: last.addressLine2, city: last.city, state: last.state, pincode: last.pincode };
      Object.keys(known).forEach(k => { if (known[k] && !el[k].value.trim()) el[k].value = known[k]; });
    });
    form.onsubmit = async ev => {
      ev.preventDefault(); const lines = entries();
      if (!lines.length || lines.some(l => !l.pack)) { result.textContent = 'Choose at least one product.'; return; }
      const { email, receipt, amount, ...shippingAddress } = Object.fromEntries(new FormData(form));
      const button = form.querySelector('[type=submit]'); button.disabled = true; result.textContent = '';
      try {
        const saved = await A.api('POST', '/orders/admin/manual', { email, receipt, amount, shippingAddress, items: lines.map(({ pack, quantity }) => ({ product: pack.product, sku: pack.sku, quantity })) });
        A.toast('Order recorded.'); A.go('#/orders/' + saved.data._id);
      } catch (err) { result.textContent = err.message; } finally { button.disabled = false; }
    };
  }, 'New order');
  A.route('pictures', async v => {
    v.innerHTML = A.head('Pictures', 'Every photo uploaded for products, news and the website. Copy a link to reuse one.', '<button class="btn pri" id="picAdd">' + A.icon('upload') + 'Upload pictures</button>') +
      '<input hidden type="file" accept="image/*" multiple id="picFile"/><div class="drop" id="picDrop" role="button" tabindex="0">' + A.icon('upload', 22) + '<b>Drop pictures here, or click to choose</b><p id="picStats" class="muted"></p></div>' +
      '<label class="field pic-search">Search pictures<input class="in" id="picQuery" type="search" placeholder="Picture name"/></label><div class="library-grid" id="pictureList"></div>';
    const grid = $('#pictureList', v), query = $('#picQuery', v), file = $('#picFile', v), stats = $('#picStats', v);
    let pictures = [];
    function draw() {
      const selected = pictures.filter(p => String(p.name || '').toLowerCase().includes(query.value.trim().toLowerCase()));
      stats.textContent = A.plural(pictures.length, 'picture') + ' · ' + A.kb(pictures.reduce((sum, p) => sum + (p.size || 0), 0));
      grid.innerHTML = selected.map(p => '<div class="card library-photo"><img loading="lazy" src="' + esc(A.media(p.url)) + '" alt=""/><b>' +
        esc(p.name || 'Picture') + '</b><small>' + esc([p.width && p.height ? p.width + ' × ' + p.height : '', A.kb(p.size)].filter(Boolean).join(' · ')) +
        '</small><button class="btn sm" data-copy="' + esc(p.url) + '">Copy link</button></div>').join('') || '<p class="empty">No pictures to show.</p>';
    }
    async function load() { pictures = await A.load('media', true); draw(); }
    const upload = async files => { await A.uploadMany(files); try { await load(); } catch (e) { A.toast(e.message, true); } };
    $('#picAdd', v).onclick = () => file.click();
    file.onchange = () => { const files = [...file.files]; file.value = ''; upload(files); };
    A.dropTarget($('#picDrop', v), upload);
    $('#picDrop', v).onclick = () => file.click();
    $('#picDrop', v).onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); file.click(); } };
    query.oninput = draw;
    grid.onclick = async e => { const b = e.target.closest('[data-copy]'); if (b) try { await navigator.clipboard.writeText(A.absLink(b.dataset.copy)); A.toast('Picture link copied.'); } catch (_) { A.toast('Your browser could not copy the picture link.', true); } };
    await load();
  }, 'Pictures');

  A.route('enquiries', async v => {
    const rows = (await A.api('GET', '/desk/enquiries')).data;
    v.innerHTML = A.head('Enquiries', '', '<a class="btn" href="enquiry.html" target="_blank" rel="noopener">View enquiry form</a>') + '<div id="enquiryTable"></div>';
    const stages = ['New', 'In progress', 'Closed'];
    const table = A.table({ el: $('#enquiryTable', v), key: r => r._id, rows: () => rows.filter(r => !$('#enquiryType')?.value || $('#enquiryType').value === r.type),
      tabs: [['all', 'All'], ...stages.map(s => [s, s, r => r.status === s])], tab: A.query().get('tab') || 'all', placeholder: 'Name, email or message',
      tools: '<select id="enquiryType" class="sel" aria-label="Enquiry type"><option value="">All types</option>' + ['Product','Bulk order','Delivery','Other'].map(s => '<option>' + s + '</option>').join('') + '</select>',
      search: (r,q) => [r.name,r.email,r.message].some(s => s.toLowerCase().includes(q)), cols: [
        { k:'date', label:'Received', html:r => A.dateTime(r.createdAt) }, { k:'who', label:'From', html:r => '<b>' + esc(r.name) + '</b><small>' + esc(r.email) + '</small>' },
        { k:'type', label:'Type', html:r => esc(r.type) }, { k:'msg', label:'Message', html:r => esc(r.message.slice(0,80)) }, { k:'status', label:'Status', html:r => esc(r.status) }
      ], empty:'<div class="empty">No enquiries here.</div>',
      onOpen: r => {
        A.drawer(r.type + ' enquiry', '<p><b>' + esc(r.name) + '</b> · ' + esc(r.email) + '</p><p class="enquiry-message">' + esc(r.message) +
          '</p><label class="field">Status<select class="sel" id="enquiryStatus">' + stages.map(s => '<option' + (r.status === s ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></label>',
          '<a class="btn" href="mailto:' + esc(encodeURI(r.email)) + '">Reply by email</a><button class="btn pri" id="enquirySave">Save status</button>');
        $('#enquirySave').onclick = async e => { const b = e.currentTarget; b.disabled = true; try { const status = $('#enquiryStatus').value; await A.api('PATCH','/desk/enquiries/' + encodeURIComponent(r._id),{status}); r.status = status; A.closeDrawer(); table.draw(); A.toast('Enquiry marked ' + status.toLowerCase() + '.'); } catch (err) { A.toast(err.message,true); } finally { b.disabled = false; } };
      }
    });
    $('#enquiryType').onchange = () => { table.state.page = 1; table.draw(); };
  }, 'Enquiries');

  A.route('activity', async v => {
    const page = Math.max(1, parseInt(A.query().get('page'), 10) || 1);
    const log = await A.api('GET','/desk/activity?page=' + page);
    // record ids and route paths mean nothing to a shop owner; show them only when they read as words
    const item = t => { t = String(t || ''); if (/^razorpay\b/i.test(t)) return 'Online payment'; if (/^[a-f0-9]{24}\b/i.test(t)) return ''; return t.replace(/\s*\/\s*[a-z-]+$/i, ''); };
    v.innerHTML = A.head('Activity log', 'Changes made in the admin panel and orders placed on the shop, newest first.') + '<div class="card tbl"><table><thead><tr><th>When</th><th>Who</th><th>What</th><th>Item</th></tr></thead><tbody>' +
      (log.data.map(r => '<tr><td class="small">' + A.dateTime(r.at) + '</td><td>' + esc(r.actor) + '</td><td>' + esc(r.action) + '</td><td class="muted small">' + esc(item(r.item)) + '</td></tr>').join('') ||
      '<tr><td colspan="4" class="empty">Admin changes will appear here as they happen.</td></tr>') + '</tbody></table></div><div class="pager">' +
      (page > 1 ? '<a class="btn" href="#/activity?page=' + (page-1) + '">Previous</a>' : '') + (log.more ? '<a class="btn" href="#/activity?page=' + (page+1) + '">Next</a>' : '') + '</div>';
  }, 'Activity log');
})();
