(function () {
  'use strict';
  const { $, esc, icon } = A;
  A.route('new-order', async v => {
    const [products, pricing] = await Promise.all([A.load('products', true), A.api('GET','/orders/pricing')]);
    const rules = pricing.data;
    const packs = products.filter(p => p.isActive !== false).flatMap(p => {
      const sizes = p.sizes?.length ? p.sizes : [{ label: '', sku: '', price: p.price }];
      return sizes.filter(s => s.active !== false && s.price > 0 && (s.stock == null || s.stock > 0)).map(s => ({
        product: p._id, sku: s.sku || '', price: s.price, label: [p.name, s.label, A.rupee(s.price)].filter(Boolean).join(' · ')
      }));
    });
    const fields = [['email','Registered customer email','email'],['fullName','Recipient name'],['phone','Mobile number','tel'],['addressLine1','Delivery address'],['addressLine2','Address line 2 (optional)'],['city','City'],['state','State'],['pincode','Pincode'],['receipt','Bank / UPI transfer reference'],['amount','Amount received (₹)','number']];
    v.innerHTML = A.head('New order','Record a transfer you have received. The store’s Shiprocket booking setting applies.','<a class="btn" href="#/orders">Back to orders</a>') +
      '<form id="manualForm" class="card"><div class="card-b stack"><h2>Products</h2><div id="manualLines" class="stack"></div><button type="button" class="btn" id="addLine">Add product line</button><output id="manualTotal" aria-live="polite"></output><h2>Customer and payment</h2><div class="form">' +
      fields.map(([name,label,type]) => '<label class="field">' + label + '<input class="in" name="' + name + '" type="' + (type || 'text') + '" ' + (name === 'addressLine2' ? '' : 'required') + (name === 'amount' ? ' step=".01" min=".01"' : '') + '></label>').join('') +
      '</div><p id="manualResult" role="status"></p></div><div class="card-f"><button class="btn pri" type="submit">Record paid order</button></div></form>';
    const form = $('#manualForm',v), rows = $('#manualLines',v), result = $('#manualResult',v);
    const entries = () => [...rows.children].map(row => ({ pack: packs[row.querySelector('select').value], quantity: Number(row.querySelector('input').value) }));
    function total() {
      const subtotal = entries().reduce((sum, line) => sum + (line.pack?.price || 0) * line.quantity, 0);
      const gst = Math.round(subtotal * rules.gstRate), delivery = subtotal >= rules.freeShippingAbove ? 0 : Number(rules.shippingFee);
      $('#manualTotal',v).textContent = 'Items ' + A.rupee(subtotal) + ' + tax ' + A.rupee(gst) + ' + delivery ' + A.rupee(delivery) + ' = ' + A.rupee(subtotal + gst + delivery);
    }
    function addLine() {
      const row = document.createElement('div'); row.className = 'form';
      row.innerHTML = '<label class="field">Product and pack<select class="sel" required>' + packs.map((p,i) => '<option value="' + i + '">' + esc(p.label) + '</option>').join('') + '</select></label><label class="field">Quantity<input class="in" type="number" value="1" min="1" max="99" required></label><button class="btn sm" type="button">Remove line</button>';
      row.querySelector('button').onclick = () => { row.remove(); total(); }; rows.appendChild(row); total();
    }
    rows.oninput = total; $('#addLine',v).onclick = addLine; addLine();
    form.onsubmit = async ev => {
      ev.preventDefault(); const lines = entries();
      if (!lines.length || lines.some(l => !l.pack)) { result.textContent = 'Choose at least one product.'; return; }
      const { email, receipt, amount, ...shippingAddress } = Object.fromEntries(new FormData(form));
      const button = form.querySelector('[type=submit]'); button.disabled = true; result.textContent = 'Recording order…';
      try {
        const saved = await A.api('POST','/orders/admin/manual',{ email,receipt,amount,shippingAddress,items:lines.map(({pack,quantity}) => ({product:pack.product,sku:pack.sku,quantity})) });
        A.go('#/orders/' + saved.data._id);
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
