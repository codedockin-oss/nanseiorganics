/*
 * Product photo gallery with zoom (product.html).
 *   Computer: move the pointer over the photo to magnify that spot; click for the full-screen viewer.
 *   Phone:    swipe between photos; tap for the viewer, then pinch or double-tap to zoom and drag to look around.
 *   Keyboard: Enter opens; arrows change photo; + and - zoom; Escape closes.
 * Use:  var g = PhotoZoom.mount({ zone, img, thumbs });  g.show(['a.webp', 'b.png'], 'Product name');
 * Our own photos (images/products/x.webp) also exist as x-600 and x-2000; the large one loads only when zooming.
 */
(function () {
  'use strict';
  if (window.PhotoZoom) return;
  var OWN = /((?:^|\/)images\/products\/[\w-]+?)(?:-(?:600|2000))?\.webp$/;
  var MAX = 4, STEP = 1.6;
  var big = function (u) { return OWN.test(u) ? u.replace(OWN, '$1-2000.webp') : u; };
  var small = function (u) { return OWN.test(u) ? u.replace(OWN, '$1-600.webp') : (window.ikThumb ? ikThumb(u, 200) : u); };
  var svg = function (d) { return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var ICON = {
    plus: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8M11 8v6M8 11h6"/>'), minus: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8M8 11h6"/>'),
    x: svg('<path d="M18 6 6 18M6 6l12 12"/>'), prev: svg('<path d="m15 5-7 7 7 7"/>'), next: svg('<path d="m9 5 7 7-7 7"/>')
  };
  var CSS =
    '.pz-zone{cursor:zoom-in;touch-action:pan-y pinch-zoom}' +
    '.pz-zone:focus-visible{outline:3px solid #0f2218;outline-offset:3px}' +
    '.pz-lens{position:absolute;inset:0;z-index:5;opacity:0;pointer-events:none;background-repeat:no-repeat;background-color:#fff;transition:opacity .18s ease}' +
    '.pz-lens.on{opacity:1}' +
    '.pz-hint{position:absolute;right:14px;bottom:14px;z-index:12;display:inline-flex;align-items:center;gap:7px;height:38px;padding:0 14px 0 11px;border-radius:999px;background:rgba(255,253,247,.94);color:#0f2218;font:700 .8rem Quicksand,system-ui,sans-serif;box-shadow:0 4px 16px rgba(15,34,24,.16);pointer-events:none;transition:opacity .2s}' +
    '.pz-hint svg{width:17px;height:17px;color:#8a6a1d}' +
    '.pz-lens.on~.pz-hint{opacity:0}' +
    '.pz-thumbs{display:flex;gap:10px;margin-top:14px;padding:3px;overflow-x:auto;scrollbar-width:none}' +
    '.pz-thumbs::-webkit-scrollbar{display:none}' +
    '.pz-thumbs[hidden],.pz-hint[hidden]{display:none}' +
    '.pz-t{flex:0 0 auto;width:72px;height:72px;padding:0;border:0;border-radius:14px;overflow:hidden;background:#f4f2ec;cursor:pointer;box-shadow:0 0 0 1px rgba(15,34,24,.12);transition:box-shadow .2s}' +
    '.pz-t img{display:block;width:100%;height:100%;object-fit:cover}' +
    '.pz-t:hover{box-shadow:0 0 0 2px rgba(15,34,24,.35)}' +
    '.pz-t[aria-current=true]{box-shadow:0 0 0 2px #0f2218}' +
    '.pz-t:focus-visible,.pz-b:focus-visible{outline:2px solid #c9a84c;outline-offset:3px}' +
    '.pz-v{position:fixed;inset:0;z-index:2147483000;display:none;flex-direction:column;background:#0f2218;color:#f7f3ec;font-family:Quicksand,system-ui,sans-serif;overscroll-behavior:contain}' +
    '.pz-v.open{display:flex;animation:pzin .2s ease}@keyframes pzin{from{opacity:0}}' +
    '.pz-top{display:flex;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top,0px)) 14px 10px}' +
    '.pz-name{flex:1;min-width:0;font-size:.95rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.pz-name small{margin-left:10px;color:#b9c4bb;font-size:.82rem;font-weight:600}' +
    '.pz-b{display:grid;place-items:center;width:44px;height:44px;flex:none;padding:0;border:1px solid rgba(247,243,236,.22);border-radius:50%;background:rgba(15,34,24,.7);color:#f7f3ec;cursor:pointer;transition:background .2s,color .2s}' +
    '.pz-b:hover:not(:disabled){background:#f7f3ec;color:#0f2218}.pz-b:disabled{opacity:.35;cursor:default}' +
    '.pz-stage{position:relative;flex:1;min-height:0;overflow:hidden;touch-action:none;cursor:zoom-in;user-select:none;-webkit-user-select:none}' +
    '.pz-stage.zoomed{cursor:grab}.pz-stage.drag{cursor:grabbing}' +
    '.pz-stage img{position:absolute;inset:0;margin:auto;max-width:100%;max-height:100%;width:auto;height:100%;object-fit:contain;border-radius:6px;transform-origin:50% 50%;will-change:transform;-webkit-user-drag:none}' +
    '.pz-stage img.ease{transition:transform .25s cubic-bezier(.2,.7,.2,1)}' +
    '.pz-nav{position:absolute;top:50%;z-index:2;margin-top:-22px}.pz-prev{left:14px}.pz-next{right:14px}' +
    '.pz-v .pz-thumbs{justify-content:center;margin:0;padding:12px 14px calc(14px + env(safe-area-inset-bottom,0px))}' +
    '.pz-v .pz-t{width:56px;height:56px;border-radius:10px;box-shadow:none;opacity:.55}.pz-v .pz-t[aria-current=true]{opacity:1;box-shadow:0 0 0 2px #c9a84c}' +
    '.pz-one .pz-nav,.pz-one .pz-thumbs{display:none}' +
    '@media(max-width:767px){.pz-main{padding:0 16px}.pz-t{width:62px;height:62px;border-radius:12px}.pz-nav{display:none}.pz-v .pz-thumbs{justify-content:flex-start}}' +
    '@media(prefers-reduced-motion:reduce){.pz-lens,.pz-stage img.ease,.pz-v.open{transition:none;animation:none}}';

  function mount(o) {
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var zone = o.zone, main = o.img, thumbs = o.thumbs, list = [], name = '', at = 0;
    var fine = window.matchMedia('(hover:hover) and (pointer:fine)');
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

    /* ---------- on the page ---------- */
    var lens = document.createElement('div'); lens.className = 'pz-lens';
    var hint = document.createElement('span'); hint.className = 'pz-hint'; hint.innerHTML = ICON.plus + (fine.matches ? 'Click to zoom' : 'Tap to zoom');
    zone.classList.add('pz-zone'); zone.append(lens, hint);
    zone.tabIndex = 0; zone.setAttribute('role', 'button');
    thumbs.className = 'pz-thumbs pz-main';

    function thumbHTML() {
      return list.map(function (u, i) { return '<button type="button" class="pz-t" data-i="' + i + '" aria-current="' + (i === at) + '" aria-label="Photo ' + (i + 1) + ' of ' + list.length + '"><img src="' + esc(small(u)) + '" alt="" loading="lazy" decoding="async"/></button>'; }).join('');
    }
    function mark(box) {
      box.querySelectorAll('.pz-t').forEach(function (b, i) {
        b.setAttribute('aria-current', String(i === at));
        if (i === at && box.scrollWidth > box.clientWidth) box.scrollLeft = b.offsetLeft - box.offsetLeft - (box.clientWidth - b.offsetWidth) / 2;
      });
    }
    function select(i) {
      at = (i + list.length) % list.length;
      var u = list[at];
      if (OWN.test(u)) { main.sizes = '(min-width:768px) 48vw, 100vw'; main.srcset = u.replace(OWN, '$1-600.webp') + ' 600w, ' + u + ' 1200w'; }
      else { main.removeAttribute('srcset'); main.removeAttribute('sizes'); }
      main.src = u; main.alt = name + (list.length > 1 ? ', photo ' + (at + 1) : '');
      lens.classList.remove('on'); lens.style.backgroundImage = '';
      mark(thumbs);
      if (view && view.classList.contains('open')) fillView();
    }
    thumbs.addEventListener('click', function (e) { var b = e.target.closest('.pz-t'); if (b) select(Number(b.dataset.i)); });

    /* magnify under the pointer */
    zone.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || !list.length) return;
      if (e.target.closest('button,a')) { lens.classList.remove('on'); return; }
      var r = zone.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      if (!lens.style.backgroundImage) {
        var u = big(list[at]), im = new Image();
        lens.style.backgroundImage = 'url("' + list[at] + '")';               // what is on screen, until the large one is here
        im.onload = function () { if (big(list[at]) === u) lens.style.backgroundImage = 'url("' + u + '")'; };
        im.src = u;
      }
      var ar = (main.naturalWidth / main.naturalHeight) || 1, w = r.width * 2.2 * Math.max(1, ar * r.height / r.width), h = w / ar;
      lens.style.backgroundSize = w + 'px ' + h + 'px';
      lens.style.backgroundPosition = -(w - r.width) * x + 'px ' + -(h - r.height) * y + 'px';
      lens.classList.add('on');
    });
    zone.addEventListener('pointerleave', function () { lens.classList.remove('on'); });

    /* swipe on phones */
    var sx = null, sy = 0, swiped = false;
    zone.addEventListener('touchstart', function (e) { sx = e.touches.length === 1 ? e.touches[0].clientX : null; sy = e.touches[0].clientY; swiped = false; }, { passive: true });
    zone.addEventListener('touchend', function (e) {
      if (sx === null || list.length < 2) return;
      var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) { swiped = true; select(at + (dx < 0 ? 1 : -1)); }
    });
    zone.addEventListener('click', function (e) { if (swiped) { swiped = false; return; } if (!e.target.closest('button,a')) open(); });
    zone.addEventListener('keydown', function (e) { if (e.target === zone && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(); } });

    /* ---------- full screen ---------- */
    var view, stage, pic, s = 1, tx = 0, ty = 0, back = null, overflow = '';
    function build() {
      view = document.createElement('div'); view.className = 'pz-v'; view.setAttribute('role', 'dialog'); view.setAttribute('aria-modal', 'true');
      view.innerHTML = '<div class="pz-top"><div class="pz-name" aria-live="polite"></div>' +
        '<button type="button" class="pz-b" data-a="out" aria-label="Zoom out">' + ICON.minus + '</button><button type="button" class="pz-b" data-a="in" aria-label="Zoom in">' + ICON.plus + '</button>' +
        '<button type="button" class="pz-b" data-a="close" aria-label="Close photo">' + ICON.x + '</button></div>' +
        '<div class="pz-stage"><img alt="" draggable="false"/><button type="button" class="pz-b pz-nav pz-prev" data-a="prev" aria-label="Previous photo">' + ICON.prev + '</button><button type="button" class="pz-b pz-nav pz-next" data-a="next" aria-label="Next photo">' + ICON.next + '</button></div>' +
        '<div class="pz-thumbs"></div>';
      document.body.appendChild(view);
      stage = view.querySelector('.pz-stage'); pic = stage.querySelector('img');
      view.addEventListener('click', function (e) {
        var t = e.target.closest('.pz-t'); if (t) { select(Number(t.dataset.i)); return; }
        var b = e.target.closest('[data-a]'); if (!b) return;
        ({ out: function () { zoomTo(s / STEP); }, 'in': function () { zoomTo(s * STEP); }, close: close, prev: function () { select(at - 1); }, next: function () { select(at + 1); } })[b.dataset.a]();
      });
      gestures();
    }
    function draw(ease) {
      var box = stage.getBoundingClientRect(), mx = Math.max(0, (pic.offsetWidth * s - box.width) / 2), my = Math.max(0, (pic.offsetHeight * s - box.height) / 2);
      tx = Math.max(-mx, Math.min(mx, tx)); ty = Math.max(-my, Math.min(my, ty));
      pic.classList.toggle('ease', !!ease);
      pic.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + s + ')';
      stage.classList.toggle('zoomed', s > 1);
      view.querySelector('[data-a=out]').disabled = s <= 1; view.querySelector('[data-a=in]').disabled = s >= MAX;
    }
    /* keep the point under the finger or pointer where it is */
    function zoomTo(n, cx, cy, quick) {
      n = Math.max(1, Math.min(MAX, n));
      var r = stage.getBoundingClientRect(), px = (cx == null ? 0 : cx - r.left - r.width / 2), py = (cy == null ? 0 : cy - r.top - r.height / 2);
      tx = px - (px - tx) * n / s; ty = py - (py - ty) * n / s; s = n;
      if (s === 1) tx = ty = 0;
      draw(!quick);
    }
    function fillView() {
      var u = list[at];
      s = 1; tx = ty = 0; pic.style.transform = '';
      pic.alt = main.alt; pic.src = u;
      if (big(u) !== u) { var im = new Image(); im.onload = function () { if (list[at] === u) pic.src = im.src; }; im.src = big(u); }
      view.querySelector('.pz-name').innerHTML = esc(name) + (list.length > 1 ? '<small>' + (at + 1) + ' of ' + list.length + '</small>' : '');
      var strip = view.querySelector('.pz-thumbs');
      if (strip.children.length !== list.length || strip._k !== list.join()) { strip.innerHTML = thumbHTML(); strip._k = list.join(); }
      mark(strip); draw();
    }
    function open() {
      if (!list.length) return;
      if (!view) build();
      back = document.activeElement; overflow = document.body.style.overflow; document.body.style.overflow = 'hidden';
      view.setAttribute('aria-label', name + ' photos'); view.classList.toggle('pz-one', list.length < 2); view.classList.add('open');
      fillView();
      view.querySelector('[data-a=close]').focus({ preventScroll: true });
      document.addEventListener('keydown', keys, true);
    }
    function close() {
      view.classList.remove('open'); document.body.style.overflow = overflow;
      document.removeEventListener('keydown', keys, true);
      if (back && back.focus) back.focus({ preventScroll: true });
    }
    function keys(e) {
      var k = e.key;
      if (k === 'Escape') close();
      else if (k === 'ArrowLeft' && list.length > 1) select(at - 1);
      else if (k === 'ArrowRight' && list.length > 1) select(at + 1);
      else if (k === '+' || k === '=') zoomTo(s * STEP);
      else if (k === '-') zoomTo(s / STEP);
      else if (k === 'Tab') {                                                  // stay inside the viewer
        var f = [].filter.call(view.querySelectorAll('button'), function (b) { return !b.disabled && b.offsetParent; }), i = f.indexOf(document.activeElement);
        f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      } else return;
      e.preventDefault(); e.stopPropagation();
    }
    function gestures() {
      var pts = {}, start = null, moved = false, lastTap = 0, tapTimer;
      var all = function () { return Object.keys(pts).map(function (k) { return pts[k]; }); };
      var mid = function (p) { return { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2, d: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1 }; };
      stage.addEventListener('pointerdown', function (e) {
        if (e.target.closest('button') || e.button > 0) return;
        try { stage.setPointerCapture(e.pointerId); } catch (er) { /* already released */ }
        pts[e.pointerId] = { x: e.clientX, y: e.clientY };
        var p = all(); if (p.length === 1) moved = false;
        start = p.length === 2 ? Object.assign(mid(p), { s: s }) : { x: e.clientX, y: e.clientY, tx: tx, ty: ty };
      });
      stage.addEventListener('pointermove', function (e) {
        if (!pts[e.pointerId]) return;
        pts[e.pointerId] = { x: e.clientX, y: e.clientY };
        var p = all();
        if (p.length === 2) { var m = mid(p); moved = true; tx += m.x - start.x; ty += m.y - start.y; start.x = m.x; start.y = m.y; zoomTo(start.s * m.d / start.d, m.x, m.y, true); return; }
        var dx = e.clientX - start.x, dy = e.clientY - start.y;
        if (Math.abs(dx) + Math.abs(dy) > 8) moved = true;
        if (s > 1 && moved) { stage.classList.add('drag'); tx = start.tx + dx; ty = start.ty + dy; draw(); }
      });
      function up(e) {
        if (!pts[e.pointerId]) return;
        var dx = e.clientX - start.x, dy = e.clientY - start.y, n = all().length;
        delete pts[e.pointerId]; stage.classList.remove('drag');
        if (n === 2) { var q = all()[0]; start = { x: q.x, y: q.y, tx: tx, ty: ty }; return; }   // one finger still down: carry on dragging
        if (e.type === 'pointercancel') return;
        if (s === 1 && moved && list.length > 1 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { select(at + (dx < 0 ? 1 : -1)); return; }
        if (moved) return;
        if (e.pointerType === 'mouse') { zoomTo(s > 1 ? 1 : 2.4, e.clientX, e.clientY); return; }
        if (Date.now() - lastTap < 320) { lastTap = 0; clearTimeout(tapTimer); zoomTo(s > 1 ? 1 : 2.4, e.clientX, e.clientY); } else lastTap = Date.now();
      }
      stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
      stage.addEventListener('wheel', function (e) { e.preventDefault(); zoomTo(s * (e.deltaY < 0 ? 1.18 : 1 / 1.18), e.clientX, e.clientY, true); }, { passive: false });
      window.addEventListener('resize', function () { if (view.classList.contains('open')) draw(); });
    }

    return {
      open: open, close: close,
      show: function (urls, title) {
        var keep = list[at]; name = title || '';
        list = urls.filter(Boolean).filter(function (u, i, a) { return a.indexOf(u) === i; });
        zone.setAttribute('aria-label', 'Zoom photo of ' + name);
        hint.hidden = !list.length; thumbs.hidden = list.length < 2;
        if (!list.length) { main.removeAttribute('src'); main.style.visibility = 'hidden'; thumbs.innerHTML = ''; return; }
        main.style.visibility = '';
        at = Math.max(0, keep ? list.indexOf(keep) : 0);
        thumbs.innerHTML = thumbHTML(); select(at);
      }
    };
  }
  window.PhotoZoom = { mount: mount, big: big, small: small };
})();
