/*
 * Shared top bar, header, category row, mobile menu, mobile bottom bar and footer for every storefront page.
 * Layout follows Organic Mandya's storefront, in Nansei's forest green + gold, Quicksand font.
 * Use:  <script src="js/site-shell.js" data-part="header"></script>   (top of <body>)
 *       <script src="js/site-shell.js" data-part="footer"></script>   (end of <body>)
 * Optional on the header tag: data-bottom-bar="off" for pages with their own sticky bar.
 *
 * Keeps the element ids page scripts rely on (searchInput, mobSearchInput, searchSuggestions, cartCount,
 * wishlistCount, mobDrawer, navSignInBtn, navSignInText, mobSignInLink, mobLogoutLink, adminCircleBtn,
 * mobBarCartCount, nshWhatsapp, nshAddress, nshFssai, nshSocial).
 */
(function () {
  var script = document.currentScript;
  var part = script && script.getAttribute('data-part');

  if (!window.NanseiShell) {
    var PAGE = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    var ON_HOME = PAGE === 'index.html' || PAGE === '';

    var CATS = [
      ['rice', 'Heritage Rice'], ['kanji', 'Kanji Mix'], ['biscuits', 'Biscuits'], ['flowers', 'Dried Flowers'], ['flour', 'Flours & Mixes'], ['beverages', 'Drinks'], ['other', 'Fig & Flower Powders']
    ];

    var I = function (d, w) { return '<svg viewBox="0 0 24 24" width="' + (w || 20) + '" height="' + (w || 20) + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
    var ICON = {
      search: I('<circle cx="11" cy="11" r="7.5"/><path d="m20.5 20.5-4.2-4.2"/>', 18),
      user: I('<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'),
      heart: I('<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>'),
      cart: I('<circle cx="9" cy="20" r="1.3"/><circle cx="18" cy="20" r="1.3"/><path d="M2.5 3h2.4l2.5 11.6a1.8 1.8 0 0 0 1.8 1.4h8.6a1.8 1.8 0 0 0 1.7-1.3L21.5 7H6"/>'),
      home: I('<path d="M3 10.5 12 3l9 7.5V20a1.5 1.5 0 0 1-1.5 1.5H15v-6H9v6H4.5A1.5 1.5 0 0 1 3 20z"/>'),
      grid: I('<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>'),
      play: I('<rect x="3" y="3" width="18" height="18" rx="4"/><path d="m10 8.5 5 3.5-5 3.5z"/>'),
      truck: I('<path d="M1.5 5.5h12v10h-12zM13.5 9h4l3 3v3.5h-7"/><circle cx="6" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>', 18),
      chev: I('<path d="m6 9 6 6 6-6"/>', 16),
      leaf: I('<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10z"/><path d="M2 21c0-3 1.9-5.4 5.1-6 2.4-.5 4.9-2 5.9-3"/>', 18),
      map: I('<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>', 18),
      wa: '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.8 14.1c-.2.7-1.4 1.3-2 1.4-.5 0-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.1-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.1.1.3 0 .5l-.3.5-.4.5c-.1.1-.3.3-.1.6.2.3.7 1.2 1.5 1.9 1 .9 1.9 1.2 2.2 1.4.3.1.4.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.1.1.7-.2 1.4z"/></svg>',
      out: I('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>', 18),
      box: I('<path d="M21 8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7z"/><path d="M3.3 7 12 12l8.7-5M12 22V12"/>', 18),
      book: I('<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>', 18)
    };

    var F = '"Quicksand",system-ui,-apple-system,sans-serif';
    // the farm itself, so the map shows Nansei in Achankulam and not every match in Tamil Nadu
    var FARM_PLACE = 'Nansei Organics, Achankulam, Tamil Nadu';
    var FARM_MAP = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(FARM_PLACE);
    var CSS = [
      '.nsh-r,.nsh-r *{box-sizing:border-box}',
      '.nsh-r button,.nsh-r input,.nsh-r a,.nsh-r p,.nsh-r ul,.nsh-r li,.nsh-r h3,.nsh-r span,.nsh-r nav{margin:0;padding:0;border:0;background:none;box-shadow:none;font:inherit;color:inherit;letter-spacing:normal;text-transform:none;text-align:left;width:auto;height:auto;min-height:0;max-width:none;float:none;border-radius:0}',
      ':root{--nsh-forest:#0f2218;--nsh-forest-2:#1a3a2a;--nsh-mid:#2d5a3d;--nsh-leaf:#4a8c5c;--nsh-gold:#c9a84c;--nsh-gold-lt:#e8c97a;--nsh-cream:#f7f3ec;--nsh-tile:#eef3ee;--nsh-ink:#1a2416;--nsh-grey:#6b7a6f;--nsh-h:76px}',
      '.nsh-r{font-family:' + F + ';line-height:1.3;color:var(--nsh-ink)}',
      /* top bar */
      '.nsh-top{background:var(--nsh-forest);color:#f3efe6;font-size:.78rem;font-weight:600}',
      '.nsh-top .nsh-in{height:34px;display:flex;align-items:center;justify-content:space-between;gap:16px}',
      '.nsh-top .nsh-ann{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;text-align:center}',
      '.nsh-top .nsh-ann b{color:var(--nsh-gold-lt);font-weight:700}',
      '.nsh-top .nsh-help{display:flex;align-items:center;gap:14px;flex-shrink:0}',
      '.nsh-top a{color:#f3efe6;text-decoration:none;display:inline-flex;align-items:center;gap:6px}',
      '.nsh-top a:hover{color:var(--nsh-gold-lt)}',
      '.nsh-top .nsh-left{flex-shrink:0;display:flex;gap:14px}',
      /* header */
      '.nsh-in{max-width:1320px;margin:0 auto;padding:0 24px}',
      '.nsh-head{position:sticky;top:0;z-index:1000;background:#fff;box-shadow:0 1px 0 rgba(15,34,24,.08)}',
      '.nsh-head.scrolled{box-shadow:0 6px 24px rgba(15,34,24,.08)}',
      '.nsh-main{height:var(--nsh-h);display:flex;align-items:center;gap:18px}',
      '.nsh-logo{flex-shrink:0;display:flex;align-items:center;text-decoration:none}',
      '.nsh-logo img{height:58px;width:auto;display:block}',
      '.nsh-catbtn{display:flex;align-items:center;gap:8px;height:44px;padding:0 14px!important;border-radius:12px!important;font-weight:700!important;font-size:.92rem!important;color:var(--nsh-forest)!important;cursor:pointer;white-space:nowrap}',
      '.nsh-catbtn:hover,.nsh-catbtn[aria-expanded=true]{background:var(--nsh-tile)!important}',
      '.nsh-catbtn svg:last-child{transition:transform .2s}',
      '.nsh-catbtn[aria-expanded=true] svg:last-child{transform:rotate(180deg)}',
      '.nsh-catwrap{position:relative;flex-shrink:0}',
      '.nsh-catmenu{position:absolute;top:calc(100% + 10px);left:0;width:300px;background:#fff;border:1px solid rgba(15,34,24,.1);border-radius:16px;box-shadow:0 22px 50px rgba(15,34,24,.16);padding:8px;display:none;z-index:1300}',
      '.nsh-catmenu.open{display:block}',
      '.nsh-catmenu a{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;border-radius:10px;font-weight:600;font-size:.95rem;color:var(--nsh-ink);text-decoration:none}',
      '.nsh-catmenu a:hover{background:var(--nsh-tile);color:var(--nsh-forest)}',
      '.nsh-catmenu a span{color:var(--nsh-grey);font-size:.8rem;font-weight:500}',
      '.nsh-search{position:relative;flex:1;min-width:0;max-width:560px}',
      '.nsh-search input,.nsh-msearch input{width:100%!important;height:46px!important;padding:0 50px 0 20px!important;border:1.5px solid rgba(15,34,24,.14)!important;border-radius:30px!important;background:#f7f8f6!important;font:500 .92rem ' + F + '!important;color:var(--nsh-ink)!important;outline:none;transition:border-color .2s,background .2s}',
      '.nsh-search input:focus,.nsh-msearch input:focus{background:#fff!important;border-color:var(--nsh-mid)!important}',
      '.nsh-sbtn{position:absolute!important;right:5px;top:50%;transform:translateY(-50%);width:36px!important;height:36px!important;border-radius:50%!important;background:var(--nsh-forest)!important;color:#fff!important;display:grid!important;place-items:center;cursor:pointer}',
      '.nsh-r .nsh-sbtn{width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important}',
      '.nsh-sbtn:hover{background:var(--nsh-mid)!important}',
      '.nsh-head .search-suggestions,.nsh-msearch .search-suggestions{display:none;position:absolute;top:calc(100% + 10px);left:0;right:0;background:#fff;border:1px solid rgba(15,34,24,.1);border-radius:20px;box-shadow:0 28px 60px -24px rgba(15,34,24,.38),0 2px 6px rgba(15,34,24,.05);overflow:hidden;z-index:1200;text-align:left}',
      '.nsh-head .search-suggestions.show,.nsh-msearch .search-suggestions.show{display:block;animation:nssIn .18s ease-out}',
      '@keyframes nssIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}',
      '.nsh-r .nss{max-height:min(70vh,560px);overflow-y:auto;overscroll-behavior:contain;padding:8px 8px 10px;font-family:' + F + '}',
      '.nsh-r .nss-h{display:flex;align-items:center;justify-content:space-between;padding:12px 12px 6px;font-size:.68rem;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#9b762c}',
      '.nsh-r .nss-clr{border:0;background:none;color:#6b7a6f;font:600 .76rem ' + F + ';letter-spacing:0;text-transform:none;cursor:pointer;padding:6px 4px;min-height:32px}',
      '.nsh-r .nss-clr:hover{color:var(--nsh-forest)}',
      '.nsh-r .nss-chips{display:flex;flex-wrap:wrap;gap:8px;padding:4px 10px 8px}',
      '.nsh-r .nss-chip{display:inline-flex;align-items:center;min-height:38px;padding:0 15px;border:1px solid rgba(15,34,24,.12);border-radius:999px;color:var(--nsh-forest)!important;font-size:.84rem;font-weight:600;text-decoration:none!important;background:#fff;transition:border-color .2s,background .2s}',
      '.nsh-r .nss-chip:hover,.nsh-r .nss-chip.on{border-color:#c9a84c;background:#fbf8f1}',
      '.nsh-r .nss-r,.nsh-r .nss-p,.nsh-r .nss-all{display:flex;align-items:center;gap:12px;width:100%;min-height:48px;padding:8px 12px;border:0;border-radius:14px;background:none;color:var(--nsh-ink)!important;text-decoration:none!important;text-align:left;cursor:pointer;font:500 .9rem ' + F + ';transition:background .15s}',
      '.nsh-r .nss-r svg{color:#9aa69d;flex:none}',
      '.nsh-r .nss-r:hover,.nsh-r .nss-r.on,.nsh-r .nss-p:hover,.nsh-r .nss-p.on,.nsh-r .nss-all:hover,.nsh-r .nss-all.on{background:#f4f1e8}',
      '.nsh-r .nss-p img,.nsh-r .nss-p i{width:48px;height:48px;flex:none;border-radius:12px;object-fit:cover;background:#f3f1ec}',
      '.nsh-r .nss-p i{display:grid;place-items:center;color:#b8922a;font:700 1.1rem ' + F + ';font-style:normal}',
      '.nsh-r .nss-pt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}',
      '.nsh-r .nss-pt b{font-weight:700;color:var(--nsh-forest);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.nsh-r .nss-pt b mark{background:linear-gradient(transparent 60%,rgba(201,168,76,.38) 60%);color:inherit;padding:0}',
      '.nsh-r .nss-pt small{font-size:.76rem;color:#6b7a6f}',
      '.nsh-r .nss-pr{flex:none;display:flex;flex-direction:column;align-items:flex-end;font-weight:700;color:var(--nsh-forest);font-variant-numeric:tabular-nums}',
      '.nsh-r .nss-pr small{font-size:.66rem;font-weight:600;color:#9aa69d}',
      '.nsh-r .nss-all{justify-content:space-between;margin-top:6px;border-top:1px solid rgba(15,34,24,.07);border-radius:0 0 14px 14px;color:var(--nsh-forest)!important;font-weight:600}',
      '.nsh-r .nss-all b{font-weight:700}',
      '.nsh-r .nss-all svg{flex:none;color:#b8922a;transition:transform .2s}',
      '.nsh-r .nss-all:hover svg,.nsh-r .nss-all.on svg{transform:translateX(3px)}',
      '.nsh-r .nss-none{display:flex;flex-direction:column;gap:6px;padding:18px 12px 8px;color:#6b7a6f;font-size:.86rem}',
      '.nsh-r .nss-none b{color:var(--nsh-forest);font-size:.95rem}',
      '.nsh-r .nss-dym{border:0;background:none;padding:0 2px;color:var(--nsh-forest);font:700 .86rem ' + F + ';text-decoration:underline;text-decoration-color:#c9a84c;text-underline-offset:3px;cursor:pointer}',
      '.nsh-r .nss-dym.on{background:#f4f1e8;border-radius:4px}',
      '.nsh-sclear{position:absolute!important;right:54px;top:50%;transform:translateY(-50%);width:32px;height:32px;border:0;border-radius:50%;background:transparent;color:#6b7a6f;display:grid;place-items:center;cursor:pointer}',
      '.nsh-sclear:hover{background:rgba(15,34,24,.06);color:var(--nsh-forest)}',
      '.nsh-sclear[hidden]{display:none!important}',
      '.nsh-kbd{position:absolute;right:58px;top:50%;transform:translateY(-50%);min-width:22px;height:22px;padding:0 6px;border:1px solid rgba(15,34,24,.16);border-bottom-width:2px;border-radius:6px;color:#6b7a6f;font:600 .72rem ' + F + ';display:grid;place-items:center;pointer-events:none}',
      '.nsh-search input:focus~.nsh-kbd,.nsh-search input:not(:placeholder-shown)~.nsh-kbd{display:none}',
      '.nsh-search input[type=search]::-webkit-search-cancel-button,.nsh-msearch input[type=search]::-webkit-search-cancel-button{-webkit-appearance:none;display:none}',
      '.nsh-search input:focus,.nsh-msearch input:focus{box-shadow:0 0 0 4px rgba(201,168,76,.18)!important}',
      '.nsh-search input,.nsh-msearch input{padding-right:92px!important}',
      '.nsh-sr{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}',
      '@media(max-width:900px){.nsh-r .nss{max-height:calc(100dvh - 190px)}.nsh-msearch .search-suggestions{top:calc(100% + 8px);border-radius:18px}.nss-p img,.nsh-r .nss-p i{width:44px;height:44px}}',
      '@media(prefers-reduced-motion:reduce){.nsh-head .search-suggestions.show,.nsh-msearch .search-suggestions.show{animation:none}.nss-all svg{transition:none}}',
      '.nsh-track{display:inline-flex!important;align-items:center;gap:7px;height:42px;padding:0 16px!important;border:1.5px solid var(--nsh-mid)!important;border-radius:30px!important;color:var(--nsh-mid)!important;font-weight:700!important;font-size:.86rem!important;text-decoration:none;white-space:nowrap;flex-shrink:0}',
      '.nsh-track:hover{background:var(--nsh-mid)!important;color:#fff!important}',
      '.nsh-acts{display:flex;align-items:center;gap:4px;margin-left:auto;flex-shrink:0}',
      '.nsh-act{position:relative;display:flex!important;flex-direction:column;align-items:center;gap:3px;min-width:58px;padding:6px 6px!important;border-radius:12px!important;color:var(--nsh-ink)!important;text-decoration:none;cursor:pointer;font-size:.74rem!important;font-weight:600!important}',
      '.nsh-r .nsh-act{min-height:44px!important;justify-content:center}',
      '.nsh-act:hover{background:var(--nsh-tile)!important;color:var(--nsh-forest)!important}',
      '.nsh-act .nsh-lbl{text-align:center!important;max-width:84px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}',
      '.nsh-badge{position:absolute!important;top:2px;right:12px;min-width:17px;height:17px;padding:0 4px!important;border-radius:20px!important;background:var(--nsh-gold)!important;color:var(--nsh-forest)!important;font-size:.64rem!important;font-weight:800!important;display:flex;align-items:center;justify-content:center;border:2px solid #fff!important}',
      '.nsh-admin{display:none;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%!important;background:var(--nsh-forest)!important;color:var(--nsh-gold-lt)!important;border:1px solid var(--nsh-gold)!important;font-weight:800!important;font-size:.66rem!important;text-decoration:none;flex-shrink:0}',
      '.nsh-ham{display:none!important;width:42px;height:42px;border-radius:12px!important;align-items:center;justify-content:center;cursor:pointer;flex-direction:column;gap:5px}',
      '.nsh-r .nsh-ham{width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;padding:0!important}',
      '.nsh-ham span{display:block;width:20px;height:2px;background:var(--nsh-forest)!important;border-radius:2px!important;transition:transform .25s,opacity .25s}',
      '.nsh-ham.open span:nth-child(1){transform:translateY(7px) rotate(45deg)}.nsh-ham.open span:nth-child(2){opacity:0}.nsh-ham.open span:nth-child(3){transform:translateY(-7px) rotate(-45deg)}',
      /* category row */
      '.nsh-cats{border-top:1px solid rgba(15,34,24,.07)}',
      '.nsh-cats ul{list-style:none;display:flex;align-items:center;gap:4px;height:48px;overflow-x:auto;scrollbar-width:none}',
      '.nsh-cats ul::-webkit-scrollbar{display:none}',
      '.nsh-cats ul.nsh-in{padding:0 24px}',
      '.nsh-cats a{display:inline-flex!important;align-items:center;gap:6px;height:34px;padding:0 14px!important;border-radius:20px!important;font-weight:600!important;font-size:.88rem!important;color:var(--nsh-ink)!important;text-decoration:none;white-space:nowrap}',
      '.nsh-cats a:hover,.nsh-cats a[aria-current=page]{background:var(--nsh-tile)!important;color:var(--nsh-forest)!important}',
      '.nsh-cats .nsh-hl{color:var(--nsh-mid)!important;font-weight:700!important}',
      '.nsh-cats .nsh-sep{width:1px;height:18px;background:rgba(15,34,24,.12);margin:0 6px;flex-shrink:0}',
      /* mobile search + drawer + bar */
      '.nsh-msearch{display:none;padding:0 14px 12px;background:#fff}',
      '.nsh-msearch .nsh-wrap{position:relative}',
      '.nsh-msearch input{font-size:16px!important;height:44px!important}',
      '.nsh-drawer{display:none;position:fixed;inset:0;z-index:1500;background:rgba(15,34,24,.45)}',
      '.nsh-drawer .nsh-panel{position:absolute;top:0;left:0;bottom:0;width:min(86vw,360px);background:#fff;overflow-y:auto;padding:18px 16px 90px;box-shadow:12px 0 40px rgba(0,0,0,.2);animation:nshIn .25s ease}',
      '@keyframes nshIn{from{transform:translateX(-30px);opacity:0}to{transform:none;opacity:1}}',
      '.nsh-drawer .nsh-ptop{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px}',
      '.nsh-drawer .nsh-ptop img{height:46px}',
      '.nsh-drawer .nsh-x{width:40px;height:40px;border-radius:50%!important;background:var(--nsh-tile)!important;font-size:1.4rem!important;line-height:1;cursor:pointer;display:grid!important;place-items:center;color:var(--nsh-forest)!important}',
      '.nsh-drawer h3{font-size:.72rem!important;font-weight:700!important;letter-spacing:.14em!important;text-transform:uppercase!important;color:var(--nsh-grey)!important;margin:16px 6px 6px!important}',
      '.nsh-drawer a{display:flex!important;align-items:center;gap:12px;padding:13px 10px!important;border-radius:12px!important;font-weight:600!important;font-size:1rem!important;color:var(--nsh-ink)!important;text-decoration:none}',
      '.nsh-drawer a:hover,.nsh-drawer a[aria-current=page]{background:var(--nsh-tile)!important}',
      '.nsh-drawer a svg{color:var(--nsh-mid);flex-shrink:0}',
      '.nsh-drawer .nsh-catlink{justify-content:space-between}',
      '.nsh-drawer .nsh-logout{display:none!important;color:#b83232!important}',
      '.nsh-drawer .nsh-wa{margin-top:16px;background:var(--nsh-forest)!important;color:#fff!important;justify-content:center}',
      '.nsh-drawer .nsh-wa svg{color:#fff}',
      '.nsh-bar{display:none;position:fixed;left:0;right:0;bottom:0;z-index:1080;background:#fff;border-top:1px solid rgba(15,34,24,.08);box-shadow:0 -6px 24px rgba(15,34,24,.08);padding:6px 6px calc(6px + env(safe-area-inset-bottom,0px))}',
      '.nsh-bar a{position:relative;flex:1;display:flex!important;flex-direction:column;align-items:center;gap:3px;padding:5px 2px!important;font-size:.68rem!important;font-weight:600!important;color:var(--nsh-grey)!important;text-decoration:none;-webkit-tap-highlight-color:transparent;text-align:center!important}',
      '.nsh-bar a[aria-current=page]{color:var(--nsh-forest)!important}',
      '.nsh-bar a[aria-current=page] svg{color:var(--nsh-mid)}',
      '.nsh-bar .nsh-iw{position:relative;display:flex}',
      '.nsh-bar .nsh-bbadge{position:absolute!important;top:-5px;right:-9px;min-width:16px;height:16px;padding:0 3px!important;border-radius:20px!important;background:var(--nsh-gold)!important;color:var(--nsh-forest)!important;font-size:.6rem!important;font-weight:800!important;display:flex;align-items:center;justify-content:center;border:2px solid #fff!important}',
      '@media(max-width:1100px){.nsh-track{display:none!important}.nsh-act{min-width:52px}}',
      '@media(max-width:900px){:root{--nsh-h:64px}.nsh-in{padding:0 14px}.nsh-main{gap:8px}.nsh-catwrap,.nsh-search,.nsh-cats,.nsh-top .nsh-left{display:none}.nsh-ham{display:flex!important}.nsh-logo{margin-right:auto}.nsh-logo img{height:46px}.nsh-msearch{display:block}.nsh-act{min-width:44px;padding:6px 4px!important}.nsh-act .nsh-lbl{display:none}.nsh-badge{right:2px}.nsh-top .nsh-in{height:30px}.nsh-top{font-size:.72rem}.nsh-top .nsh-help a:not(.nsh-tw){display:none}}',
      '@media(max-width:900px){body.nsh-has-bar{padding-bottom:70px}.nsh-bar{display:flex}}',
      /* the bar slides away while scrolling down and comes back on scrolling up */
      '.nsh-bar{transition:transform .32s cubic-bezier(.2,.7,.2,1),box-shadow .32s}.nsh-bar.nsh-hide{transform:translateY(calc(100% + 2px));box-shadow:none}',
      '@media(prefers-reduced-motion:reduce){.nsh-bar{transition:none}}',
      /* phones: the logo sits in the middle of the bar, larger; menu on the left, icons on the right */
      '@media(max-width:900px){:root{--nsh-h:72px}.nsh-main{position:relative}.nsh-logo{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);margin:0!important}.nsh-logo img{height:60px}.nsh-acts{margin-left:auto}}',
      '@media(max-width:360px){.nsh-logo img{height:50px}}',
      '@media(max-width:420px){.nsh-acts .nsh-wish{display:none!important}}',
      /* footer */
      '.nsh-foot{background:var(--nsh-forest);color:rgba(243,239,230,.78);font-family:' + F + ';margin-top:0}',
      '.nsh-foot a{color:rgba(243,239,230,.78)!important;text-decoration:none}',
      '.nsh-foot a:hover{color:var(--nsh-gold-lt)!important}',
      '.nsh-fgrid{display:grid;grid-template-columns:1.4fr 1fr 1fr 1.2fr;gap:36px;padding-top:48px;padding-bottom:40px}',
      '.nsh-fmap{padding:0 24px 36px}.nsh-fmap .nsh-mapbox{max-width:1272px;margin:0 auto;overflow:hidden;border:1px solid rgba(243,239,230,.15);border-radius:14px}.nsh-fmap iframe{display:block;width:100%;height:250px;border:0;filter:saturate(.8)}.nsh-fmap a{display:inline-flex;align-items:center;gap:8px;margin:10px auto 0;max-width:1272px;font-size:.86rem}',
      '.nsh-flogo{height:62px;filter:brightness(0) invert(1);margin-bottom:14px}',
      '.nsh-fabout{font-size:.9rem;line-height:1.7;max-width:320px}',
      '.nsh-foot h3{color:#fff!important;font-size:1.02rem!important;font-weight:700!important;margin:0 0 16px!important}',
      '.nsh-foot ul{list-style:none}',
      '.nsh-foot li{margin:0 0 11px!important;font-size:.9rem}',
      '.nsh-fpay{margin-top:18px;display:flex;flex-wrap:wrap;gap:6px}',
      '.nsh-fpay span{font-size:.72rem;font-weight:700;letter-spacing:.06em;padding:5px 10px;border:1px solid rgba(243,239,230,.2);border-radius:20px}',
      '.nsh-fbottom{border-top:1px solid rgba(243,239,230,.1)}',
      '.nsh-fbottom .nsh-in{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;padding-top:18px;padding-bottom:18px;font-size:.8rem}',
      '.nsh-fbottom nav{display:flex;flex-wrap:wrap;gap:18px}',
      '@media(max-width:1000px){.nsh-fgrid{grid-template-columns:1fr 1fr}}',
      '@media(max-width:600px){.nsh-fgrid{grid-template-columns:1fr 1fr;gap:26px;padding-top:36px}.nsh-fgrid>div:first-child{grid-column:1/-1}.nsh-fmap{padding:0 14px 28px}.nsh-fmap iframe{height:210px}}'
    ].join('\n');

    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function readJSON(k, d) { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } }
    function cur(page) { return PAGE === page ? ' aria-current="page"' : ''; }
    function catHref(c) { return 'collection.html?category=' + encodeURIComponent(c); }
    function applyWebsite(web) {
      function asset(u) { return /^\/api\/media\//.test(u) && /^https?:/.test(window.API_BASE) ? window.API_BASE.replace(/\/api\/?$/, '') + u : u; }
      function replaceContent(el, render) {
        if (!el) return;
        if (el._original === undefined) el._original = el.innerHTML;
        el.innerHTML = el._original;
        if (render) { el.replaceChildren(); render(el); }
      }
      const append = (el, tag, value) => { const child=document.createElement(tag);child.textContent=value;el.append(child);return child; };
      ['--nsh-mid','--nsh-leaf','--forest-leaf'].forEach(key => {
        if (/^#[0-9a-f]{6}$/i.test(web.accent || '')) document.documentElement.style.setProperty(key,web.accent);
        else document.documentElement.style.removeProperty(key);
      });
      document.querySelectorAll('.nsh-logo img,#nshFooterLogo').forEach(el => {
        if (!el.dataset.originalLogo) el.dataset.originalLogo=el.getAttribute('src');
        el.src=web.logo ? asset(web.logo) : el.dataset.originalLogo;
      });
      document.querySelectorAll('[data-shop-menu-link]').forEach(el=>el.remove());
      (web.menu || []).forEach(item=>{
        if (!/^(https:\/\/|#[\w-]+$|[a-z0-9][\w./?=&%#-]*$)/i.test(item.href)) return;
        [document.querySelector('.nsh-cats ul'),document.querySelector('#mobLogoutLink')?.parentElement,document.getElementById('nshContact')].filter(Boolean).forEach(host=>{
          const a=document.createElement('a');a.href=item.href;a.textContent=item.label;
          const node=host.tagName==='UL'?document.createElement('li'):a;if(node!==a)node.append(a);node.dataset.shopMenuLink='';host.append(node);
        });
      });
      const policy={'privacy-policy':'privacy','refund-policy':'refunds','terms-and-conditions':'terms'}[PAGE.replace(/\.html$/,'')];
      if(policy) replaceContent(document.querySelector('.nx-prose'),web[policy] && (el=>web[policy].split(/\n\s*\n/).forEach(p=>{append(el,'p',p).style.whiteSpace='pre-line';})));
      if(!ON_HOME)return;
      const title=document.querySelector('title');
      if(title){if(!title.dataset.original)title.dataset.original=title.textContent;document.title=web.seoTitle || title.dataset.original;}
      [['name','description',web.seoDescription],['property','og:title',web.seoTitle],['property','og:description',web.seoDescription],['property','og:image',web.shareImage && new URL(asset(web.shareImage),location.href).href]].forEach(([attr,k,value])=>{
        let el=document.querySelector('meta['+attr+'="'+k+'"]');if(!el && !value)return;if(!el){el=document.createElement('meta');el.setAttribute(attr,k);document.head.append(el);}
        if(el.dataset.original===undefined)el.dataset.original=el.content || '';el.content=value || el.dataset.original;
      });
      replaceContent(document.querySelector('#faq .faq-list'),web.faq?.length && (el=>web.faq.forEach(row=>{
        const details=document.createElement('details');append(details,'summary',row.question);append(details,'p',row.answer);el.append(details);
      })));
      document.getElementById('farmTestimonials')?.remove();
      if(web.testimonials?.length){
        const section=document.createElement('section');section.id='farmTestimonials';section.className='om-wrap';section.style.paddingBlock='36px';
        append(section,'h2','What our customers say').className='nx-title';
        web.testimonials.forEach(t=>{const quote=document.createElement('blockquote');append(quote,'p',t.quote);append(quote,'cite',t.name);section.append(quote);});
        document.getElementById('faq')?.before(section);
      }
    }
    /* Older shared links use index.html#shop-rice; send them to the collection page. */
    function shopHashToCollection() {
      if (!/^#shop-/.test(location.hash)) return;
      var hashCategory = location.hash.slice(6);
      if (hashCategory === 'all' || CATS.some(function (category) { return category[0] === hashCategory; })) location.replace(catHref(hashCategory));
    }
    shopHashToCollection();
    /* also when an old #shop-… link is clicked on a page that is already open */
    window.addEventListener('hashchange', shopHashToCollection);

    var Shell = window.NanseiShell = {
      injectStyle: function () {
        if (document.getElementById('nsh-style')) return;
        if (!document.querySelector('link[href*="family=Quicksand"]')) {
          var l = document.createElement('link');
          l.rel = 'stylesheet';
          l.href = 'https://fonts.googleapis.com/css2?family=Quicksand:wght@400;500;600;700&display=swap';
          document.head.appendChild(l);
        }
        var st = document.createElement('style');
        st.id = 'nsh-style';
        st.textContent = CSS;
        document.head.appendChild(st);
      },

      header: function (bottomBar) {
        var h = '' +
          '<div class="nsh-top nsh-r"><div class="nsh-in">' +
          '<div class="nsh-left"><a href="track-order.html">' + ICON.truck + 'Track order</a></div>' +
          '<p class="nsh-ann" id="nshAnn">Free delivery on orders above <b>₹999</b> &middot; Packed at our farm in Achankulam</p>' +
          '<div class="nsh-help"><a class="nsh-tw" id="nshTopWa" href="https://wa.me/919362794206" target="_blank" rel="noopener">' + ICON.wa + '<span>Need help? WhatsApp us</span></a></div>' +
          '</div></div>' +

          '<header class="nsh-head nsh-r" id="siteHeader">' +
          '<div class="nsh-in nsh-main">' +
          '<button type="button" class="nsh-ham" id="mobHam" aria-label="Open menu" aria-controls="mobDrawer" aria-expanded="false" onclick="NanseiShell.toggleDrawer()"><span></span><span></span><span></span></button>' +
          '<a class="nsh-logo" href="index.html" aria-label="Nansei Organics home"><img src="nansei_org_logo.svg" alt="Nansei Organics"/></a>' +
          '<div class="nsh-catwrap"><button type="button" class="nsh-catbtn" id="nshCatBtn" aria-expanded="false" aria-controls="nshCatMenu" onclick="NanseiShell.toggleCats()">' + ICON.grid + 'Shop by category' + ICON.chev + '</button>' +
          '<div class="nsh-catmenu" id="nshCatMenu" role="menu">' +
          CATS.map(function (c) { return '<a role="menuitem" href="' + catHref(c[0]) + '" onclick="return NanseiShell.goCat(\'' + c[0] + '\')">' + c[1] + '<span>&rarr;</span></a>'; }).join('') +
          '<a role="menuitem" href="' + (ON_HOME ? '#products' : 'index.html#products') + '" onclick="return NanseiShell.goCat(\'all\')">All products<span>&rarr;</span></a>' +
          '</div></div>' +
          '<div class="nsh-search" role="search">' +
          '<input id="searchInput" type="search" placeholder="Search heritage rice, dried flowers, flours…" autocomplete="off" spellcheck="false" enterkeyhint="search" aria-label="Search products"/>' +
          '<button type="button" class="nsh-sclear" aria-label="Clear search" hidden><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
          '<kbd class="nsh-kbd" aria-hidden="true">/</kbd>' +
          '<button type="button" class="nsh-sbtn" aria-label="Search">' + ICON.search + '</button>' +
          '<div id="searchSuggestions" class="search-suggestions"></div>' +
          '<span id="nshSearchLive" class="nsh-sr" aria-live="polite"></span>' +
          '</div>' +
          '<a class="nsh-track" href="track-order.html"' + cur('track-order.html') + '>' + ICON.truck + 'Track order</a>' +
          '<div class="nsh-acts">' +
          '<a id="adminCircleBtn" class="nsh-admin" href="admin-panel.html" title="Admin panel">AD</a>' +
          '<a href="wishlist.html" class="nsh-act nsh-wish" aria-label="Wishlist"' + cur('wishlist.html') + '>' + ICON.heart + '<span class="nsh-lbl">Wishlist</span><span class="nsh-badge" id="wishlistCount">0</span></a>' +
          '<a id="navSignInBtn" href="login.html" class="nsh-act" aria-label="Account">' + ICON.user + '<span class="nsh-lbl" id="navSignInText">Sign in</span></a>' +
          '<button type="button" class="nsh-act" aria-label="Cart" onclick="NanseiShell.openCart()">' + ICON.cart + '<span class="nsh-lbl">Cart</span><span class="nsh-badge" id="cartCount">0</span></button>' +
          '</div></div>' +
          '<nav class="nsh-cats" aria-label="Categories"><ul class="nsh-in">' +
          CATS.map(function (c) { return '<li><a href="' + catHref(c[0]) + '" onclick="return NanseiShell.goCat(\'' + c[0] + '\')">' + c[1] + '</a></li>'; }).join('') +
          '<li class="nsh-sep" aria-hidden="true"></li>' +
          '<li><a href="' + (ON_HOME ? '#gallery' : 'index.html#gallery') + '">Our farm</a></li>' +
          '<li><a href="news.html"' + cur('news.html') + '>News</a></li>' +
          '<li><a href="' + FARM_MAP + '" target="_blank" rel="noopener">Map</a></li>' +
          '</ul></nav>' +
          '<div class="nsh-msearch" role="search"><div class="nsh-wrap">' +
          '<input id="mobSearchInput" type="search" placeholder="Search rice, flowers, flours…" autocomplete="off" spellcheck="false" enterkeyhint="search" aria-label="Search products"/>' +
          '<button type="button" class="nsh-sclear" aria-label="Clear search" hidden><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
          '<button type="button" class="nsh-sbtn" aria-label="Search">' + ICON.search + '</button>' +
          '<div id="mobSearchSuggestions" class="search-suggestions"></div>' +
          '</div></div>' +
          '</header>' +

          '<div id="mobDrawer" class="nsh-drawer nsh-r" style="display:none" onclick="if(event.target===this)NanseiShell.closeDrawer()">' +
          '<div class="nsh-panel" role="dialog" aria-modal="true" aria-label="Menu">' +
          '<div class="nsh-ptop"><img src="nansei_org_logo.svg" alt="Nansei Organics"/><button type="button" class="nsh-x" aria-label="Close menu" onclick="NanseiShell.closeDrawer()">&times;</button></div>' +
          '<a id="mobSignInLink" href="login.html">' + ICON.user + '<span>Sign in</span></a>' +
          '<h3>Shop by category</h3>' +
          CATS.map(function (c) { return '<a class="nsh-catlink" href="' + catHref(c[0]) + '" onclick="NanseiShell.closeDrawer();return NanseiShell.goCat(\'' + c[0] + '\')">' + c[1] + '<span>&rarr;</span></a>'; }).join('') +
          '<h3>Your orders</h3>' +
          '<a href="account.html"' + cur('account.html') + '>' + ICON.box + 'My orders</a>' +
          '<a href="track-order.html"' + cur('track-order.html') + '>' + ICON.truck + 'Track order</a>' +
          '<a href="wishlist.html"' + cur('wishlist.html') + '>' + ICON.heart + 'Wishlist</a>' +
          '<h3>From the farm</h3>' +
          '<a href="' + (ON_HOME ? '#gallery' : 'index.html#gallery') + '" onclick="NanseiShell.closeDrawer()">' + ICON.leaf + 'Our farm</a>' +
          '<a href="news.html"' + cur('news.html') + '>' + ICON.book + 'News</a>' +
          '<a href="' + FARM_MAP + '" target="_blank" rel="noopener">' + ICON.map + 'Map</a>' +
          '<a id="mobLogoutLink" class="nsh-logout" href="#" onclick="NanseiShell.logout();return false;">' + ICON.out + 'Log out</a>' +
          '<a class="nsh-wa" id="nshDrawerWa" href="https://wa.me/919362794206" target="_blank" rel="noopener">' + ICON.wa + 'Chat with us on WhatsApp</a>' +
          '</div></div>';

        if (bottomBar) {
          h += '<nav class="nsh-bar nsh-r" id="nshBar" aria-label="Quick links">' +
            '<a href="index.html"' + cur('index.html') + '><span class="nsh-iw">' + ICON.home + '</span>Home</a>' +
            '<a href="#" onclick="event.stopPropagation();NanseiShell.toggleDrawer(true);return false;"><span class="nsh-iw">' + ICON.grid + '</span>Categories</a>' +
            '<a href="news.html"' + cur('news.html') + '><span class="nsh-iw">' + ICON.book + '</span>News</a>' +
            '<a href="wishlist.html"' + cur('wishlist.html') + '><span class="nsh-iw">' + ICON.heart + '<span class="nsh-bbadge" id="mobBarWishCount">0</span></span>Wishlist</a>' +
            '</nav>';
        }
        return h;
      },

      footer: function () {
        return '' +
          '<footer id="site-footer" class="nsh-foot nsh-r">' +
          '<div class="nsh-in nsh-fgrid">' +
          '<div>' +
          '<img class="nsh-flogo" id="nshFooterLogo" loading="lazy" decoding="async" src="nansei_org_logo.svg" alt="Nansei Organics"/>' +
          '<p class="nsh-fabout" id="nshFooterAbout">Heritage rice, sun-dried flowers and stone-ground flours, grown and packed on our own farm in Tamil Nadu.</p>' +
          '<div class="nsh-fpay"><span>UPI</span><span>CARDS</span><span>NET BANKING</span><span>WALLETS</span></div>' +
          '</div>' +
          '<div><h3>Shop</h3><ul>' +
          CATS.map(function (c) { return '<li><a href="' + catHref(c[0]) + '" onclick="return NanseiShell.goCat(\'' + c[0] + '\')">' + c[1] + '</a></li>'; }).join('') +
          '</ul></div>' +
          '<div><h3>Help</h3><ul>' +
          '<li><a href="track-order.html"' + cur('track-order.html') + '>Track your order</a></li>' +
          '<li><a href="account.html">My orders</a></li>' +
          '<li><a href="refund-policy.html">Returns &amp; refunds</a></li>' +
          '<li><a href="privacy-policy.html">Privacy policy</a></li>' +
          '<li><a href="terms-and-conditions.html">Terms &amp; conditions</a></li>' +
          '</ul></div>' +
          '<div><h3>Contact</h3><ul id="nshContact">' +
          '<li><a id="nshPhone" href="tel:+919362794206">+91 93627 94206</a></li>' +
          '<li><a id="nshEmail" href="mailto:nansei@gmail.com">nansei@gmail.com</a></li>' +
          '<li><a id="nshFootWa" href="https://wa.me/919362794206" target="_blank" rel="noopener">WhatsApp us</a></li>' +
          '<li><span id="nshAddress">Achankulam, Tamil Nadu, India</span></li>' +
          '<li id="nshFssai" style="display:none"></li>' +
          '<li id="nshGst" style="display:none"></li>' +
          '<li id="nshGrievance" style="display:none"></li>' +
          '<li id="nshSocial" style="display:none"></li>' +
          '<li><a href="news.html">News from the farm</a></li>' +
          '<li><a href="enquiry.html">Contact the farm or ask about bulk orders</a></li>' +
          '</ul></div>' +
          '</div>' +
          '<div class="nsh-fmap" id="nshFooterMap"><div class="nsh-mapbox"><iframe id="nshMap" title="Map to Nansei Organics farm" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=' + encodeURIComponent(FARM_PLACE) + '&z=14&output=embed"></iframe></div><div class="nsh-in"><a id="nshMapLink" href="' + FARM_MAP + '" target="_blank" rel="noopener">' + ICON.map + ' Open farm location in Google Maps</a></div></div>' +
          '<div class="nsh-fbottom"><div class="nsh-in">' +
          '<span>&copy; ' + new Date().getFullYear() + ' <span id="nshFooterStoreName">Nansei Organics</span>. All rights reserved.</span>' +
          '<nav aria-label="Legal"><a href="privacy-policy.html">Privacy</a><a href="terms-and-conditions.html">Terms</a><a href="refund-policy.html">Refunds</a></nav>' +
          '</div></div>' +
          '</footer>';
      },

      /* ---- behaviour ---- */
      search: function (q) {
        q = (q || '').trim();
        if (ON_HOME && typeof window.doSearch === 'function') {
          var a = document.getElementById('searchInput'), b = document.getElementById('mobSearchInput');
          if (a) a.value = q;
          if (b) b.value = q;
          window.doSearch();
          return;
        }
        location.href = 'index.html' + (q ? '?search=' + encodeURIComponent(q) : '#products');
      },
      /* ---- search: one engine for every page ----
       * Matches every word of the query against product names first, then the category, then the description.
       * Understands a few Tamil/English pairs used on the packs (karuppu = black, poo = flower …) and small typos.
       * The drop-down is a combobox: arrow keys move, Enter opens, Escape closes. */
      wireSearch: function () {
        var SYN = {
          karuppu: ['black'], black: ['karuppu', 'kalabatti'], vellai: ['white'], white: ['vellai'],
          arisi: ['rice'], rice: ['arisi', 'samba'], poo: ['flower'], flower: ['poo', 'flowers'], flowers: ['poo', 'flower'],
          maavu: ['flour'], flour: ['maavu', 'powder'], flours: ['flour', 'maavu'], podi: ['powder'], powder: ['podi', 'flour'],
          drink: ['beverages', 'milk', 'sherbet'], drinks: ['beverages', 'milk', 'sherbet'], juice: ['sherbet'],
          rose: ['paneer', 'panneer'], paneer: ['rose', 'panneer'], panneer: ['paneer', 'rose'],
          sangupoo: ['butterfly', 'pea'], butterfly: ['sangupoo'], seeraga: ['jeeraga', 'jeera'], jeera: ['seeraga'], jeeraga: ['seeraga'],
          kanji: ['porridge', 'kanjee'], kanjee: ['kanji'], kanchi: ['kanji'], porridge: ['kanji'], biscuit: ['biscuits'], cookies: ['biscuits'], cookie: ['biscuits'],
          // other common spellings of the rice names
          kalabati: ['kalabatti'], kalabhat: ['kalabatti'], batti: ['kalabatti'], paati: ['kalabatti'], illupai: ['iluppai'], illuppai: ['iluppai'], illuppaipoo: ['iluppai'], karunkuruvai: ['karunguruvai'],
          kichadi: ['kichili'], attur: ['athur'], aathur: ['athur'], mapillai: ['mappillai'], poongaar: ['poongar'], kauni: ['kavuni'], kouni: ['kavuni'],
          athi: ['fig'], fig: ['athi'], aavaram: ['avarampoo', 'avaram'], avarampoo: ['aavaram'], avaram: ['aavaram']
        };
        var CAT_OF = { 'rice varieties': 'rice', 'dried flowers': 'flowers', 'flour varieties': 'flour', 'beverages': 'beverages', 'kanji mixes': 'kanji', 'biscuits': 'biscuits', 'other products': 'other' };
        var CAT_NAME = {}; CATS.forEach(function (c) { CAT_NAME[c[0]] = c[1]; });
        var RECENT = 'nsh_recent_search';
        var norm = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\u0b80-\u0bff]+/g, ' ').trim(); };
        var words = function (s) { return norm(s).split(' ').filter(Boolean); };
        function near(a, b, max) {            // edit distance, stops early once it passes max
          if (Math.abs(a.length - b.length) > max) return false;
          var prev = [], cur, i, j;
          for (j = 0; j <= b.length; j++) prev[j] = j;
          for (i = 1; i <= a.length; i++) {
            cur = [i]; var best = i;
            for (j = 1; j <= b.length; j++) {
              cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
              if (cur[j] < best) best = cur[j];
            }
            if (best > max) return false;
            prev = cur;
          }
          return prev[b.length] <= max;
        }
        /* how well one query word fits a list of words: 3 exact, 2 start of a word, 1.2 inside a word, 0.8 a small typo */
        function fit(t, ws, joined) {
          var s = 0, typo = t.length >= 7 ? 2 : t.length >= 4 ? 1 : 0;
          for (var i = 0; i < ws.length; i++) {
            var w = ws[i];
            if (w === t) return 3;
            if (w.indexOf(t) === 0) s = Math.max(s, 2);
            else if (t.length >= 3 && w.indexOf(t) > 0) s = Math.max(s, 1.2);
            else if (typo && s < 0.8 && near(t, w.slice(0, t.length + typo), typo)) s = 0.8;
          }
          if (!s && t.length >= 3 && joined.indexOf(t) >= 0) s = 1;   // "kichili" inside "athurkichili"
          return s;
        }
        /* every catalogue product in one shape, whichever page we are on */
        function items() {
          var src = (window.NanseiCatalog && NanseiCatalog.products && NanseiCatalog.products.length) ? NanseiCatalog.products : (Array.isArray(window.products) ? window.products : []);
          return src.filter(function (p) { return p && p.name && p.active !== false; }).map(function (p) {
            var key = CAT_NAME[p.category] ? p.category : (CAT_OF[String(p.category || '').toLowerCase()] || 'other');
            var live = (p.sizes || []).filter(function (z) { return z.active !== false && Number(z.price) > 0; });
            var prices = live.map(function (z) { return Number(z.price); });
            var img = String(p.image || '');
            if (/photo-coming-soon|images\.unsplash\.com/i.test(img)) img = '';
            if (img && window.NanseiCatalog && NanseiCatalog.media) img = NanseiCatalog.media(img);
            if (/images\/products\/[\w-]+\.webp$/.test(img)) img = img.replace(/\.webp$/, '-600.webp');
            if (img.indexOf('ik.imagekit.io') >= 0 && !/[?&]tr=/.test(img)) img += (img.indexOf('?') >= 0 ? '&' : '?') + 'tr=w-120,h-120';
            return {
              id: p.id, name: p.name, cat: key, catName: CAT_NAME[key] || 'Products', image: img,
              price: prices.length ? Math.min.apply(null, prices) : Number(p.price) || 0, many: prices.length > 1,
              soon: !!p.soon, soldOut: live.length > 0 && live.every(function (z) { return z.stock === 0; }),
              best: p.section === 'bestseller',
              _n: words(p.name), _nj: norm(p.name).replace(/ /g, ''),
              _c: words((CAT_NAME[key] || '') + ' ' + (p.category || '') + ' ' + key), _d: words((p.description || p.desc || '') + ' ' + (p.tagline || ''))
            };
          });
        }
        /* products for a query, best first. Every word has to match; if nothing does, any word may (closer=false). */
        function rank(q, list) {
          var ts = words(q); if (!ts.length) return { list: [], close: false };
          var whole = norm(q).replace(/ /g, '');
          function score(p, needAll) {
            var total = 0, hit = 0;
            for (var i = 0; i < ts.length; i++) {
              var alts = [ts[i]].concat(SYN[ts[i]] || []), best = 0;
              for (var k = 0; k < alts.length; k++) {
                var f = k ? 0.85 : 1, a = alts[k];
                best = Math.max(best, fit(a, p._n, p._nj) * 10 * f, fit(a, p._c, '') * 4 * f, fit(a, p._d, '') * 1 * f);
              }
              if (best) hit++; else if (needAll) return 0;
              total += best;
            }
            if (!hit) return 0;
            if (p._nj.indexOf(whole) === 0) total += 8; else if (p._nj.indexOf(whole) > 0) total += 4;
            return total + (p.best ? 0.5 : 0) - (p.soldOut ? 3 : 0) - (p.soon ? 2 : 0);
          }
          /* weak matches (a word only in the description) drop out when strong name matches exist */
          var run = function (all) {
            var r = list.map(function (p) { return { p: p, s: score(p, all) }; }).filter(function (x) { return x.s > 0; }).sort(function (a, b) { return b.s - a.s || a.p.name.localeCompare(b.p.name); });
            var floor = r.length ? r[0].s * 0.25 : 0;
            return r.filter(function (x) { return x.s >= floor; }).map(function (x) { return x.p; });
          };
          var strict = run(true);
          return strict.length || ts.length < 2 ? { list: strict, close: false } : { list: run(false), close: true };
        }
        /* a product name with the typed words marked */
        function mark(name, q) {
          var ts = words(q).filter(function (t) { return t.length >= 2; }), out = esc(name);
          if (!ts.length) return out;
          var re = new RegExp('(' + ts.map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).sort(function (a, b) { return b.length - a.length; }).join('|') + ')', 'gi');
          return out.replace(re, '<mark>$1</mark>');
        }
        function didYouMean(q, list) {
          var t = words(q).pop(); if (!t || t.length < 4) return '';
          var seen = {}, best = '';
          list.forEach(function (p) { p._n.forEach(function (w) { if (!seen[w] && w.length >= 4 && near(t, w, t.length >= 7 ? 2 : 1)) { seen[w] = 1; best = best || w; } }); });
          return best;
        }
        var money = function (n) { return '₹' + Number(n || 0).toLocaleString('en-IN'); };
        var recent = function () { try { return (JSON.parse(localStorage.getItem(RECENT) || '[]') || []).filter(Boolean).slice(0, 5); } catch (e) { return []; } };
        var remember = function (q) {
          q = String(q || '').trim(); if (q.length < 2) return;
          try { localStorage.setItem(RECENT, JSON.stringify([q].concat(recent().filter(function (r) { return r.toLowerCase() !== q.toLowerCase(); })).slice(0, 5))); } catch (e) { /* private mode */ }
        };
        Shell.rankProducts = function (q, list) { return rank(q, list || items()).list; };
        Shell.rememberSearch = remember;

        /* the catalogue lives in js/catalog.js; pages without it fetch it the first time someone searches */
        var loading = false;
        function needCatalog(then) {
          if (items().length) return then();
          if (window.NanseiCatalog) { NanseiCatalog.onUpdate(function () { then(); }); return; }
          if (loading) return; loading = true;
          var s = document.createElement('script'); s.src = 'js/catalog.js?v=20261215a'; s.async = true;
          s.onload = function () { if (window.NanseiCatalog) NanseiCatalog.onUpdate(function () { then(); }); };
          document.head.appendChild(s);
        }

        var SVG = {
          clock: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
          arrow: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
          x: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'
        };

        function setup(input, box) {
          if (!input || !box || input._nshSearchWired) return;
          input._nshSearchWired = true;
          var wrap = input.parentElement, clear = wrap.querySelector('.nsh-sclear'), timer = 0, active = -1;
          var lid = box.id + 'List';
          input.setAttribute('role', 'combobox'); input.setAttribute('aria-autocomplete', 'list');
          input.setAttribute('aria-expanded', 'false'); input.setAttribute('aria-controls', lid);
          box.setAttribute('role', 'presentation');
          var opts = function () { return Array.prototype.slice.call(box.querySelectorAll('[data-opt]')); };
          function open(html) {
            box.innerHTML = '<div class="nss" id="' + lid + '" role="listbox" aria-label="Search suggestions">' + html + '</div>';
            box.classList.add('show'); input.setAttribute('aria-expanded', 'true'); active = -1; input.removeAttribute('aria-activedescendant');
            opts().forEach(function (o, i) { o.id = box.id + 'o' + i; o.setAttribute('role', 'option'); o.setAttribute('aria-selected', 'false'); });
          }
          function close() { box.classList.remove('show'); box.innerHTML = ''; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); active = -1; }
          function move(d) {
            var o = opts(); if (!o.length) return;
            if (active >= 0 && o[active]) { o[active].classList.remove('on'); o[active].setAttribute('aria-selected', 'false'); }
            active = (active + 1 + d + o.length + 1) % (o.length + 1) - 1;     // -1 = back in the box
            if (active < 0) { input.removeAttribute('aria-activedescendant'); return; }
            o[active].classList.add('on'); o[active].setAttribute('aria-selected', 'true');
            input.setAttribute('aria-activedescendant', o[active].id); o[active].scrollIntoView({ block: 'nearest' });
          }
          var catChips = function (only) {
            var all = items(), list = CATS.map(function (c) { return { k: c[0], n: c[1], c: all.filter(function (p) { return p.cat === c[0]; }).length }; });
            if (only) list = list.filter(function (c) { return only.indexOf(c.k) >= 0; });
            return list.filter(function (c) { return c.c; }).map(function (c) { return '<a class="nss-chip" data-opt href="' + catHref(c.k) + '">' + esc(c.n) + '</a>'; }).join('');
          };
          var row = function (p, q) {
            return '<a class="nss-p" data-opt data-q="' + esc(input.value.trim()) + '" href="product.html?id=' + encodeURIComponent(p.id) + '">' +
              (p.image ? '<img src="' + esc(p.image) + '" alt="" width="48" height="48" loading="lazy" decoding="async"/>' : '<i aria-hidden="true">' + esc(p.name.charAt(0)) + '</i>') +
              '<span class="nss-pt"><b>' + mark(p.name, q) + '</b><small>' + esc(p.catName) + (p.soon ? ' · Coming soon' : p.soldOut ? ' · Sold out' : '') + '</small></span>' +
              (p.price ? '<span class="nss-pr">' + (p.many ? '<small>from</small>' : '') + money(p.price) + '</span>' : '') + '</a>';
          };
          function idle() {
            var r = recent(), all = items(), best = all.filter(function (p) { return p.best && !p.soldOut; }).slice(0, 3), h = '';
            if (r.length) h += '<div class="nss-h"><span>Recent searches</span><button type="button" class="nss-clr" data-clear-recent>Clear</button></div>' +
              r.map(function (q) { return '<button type="button" class="nss-r" data-opt data-run="' + esc(q) + '">' + SVG.clock + '<span>' + esc(q) + '</span></button>'; }).join('');
            h += '<div class="nss-h"><span>Shop by category</span></div><div class="nss-chips">' + catChips() + '</div>';
            if (best.length) h += '<div class="nss-h"><span>Best sellers</span></div>' + best.map(function (p) { return row(p, ''); }).join('');
            open(h);
          }
          function show() {
            var q = input.value.trim();
            if (clear) clear.hidden = !q;
            if (!q) { idle(); return; }
            var all = items(), res = rank(q, all), list = res.list, h = '';
            var cats = CATS.filter(function (c) { var ws = words(c[1] + ' ' + c[0]); return words(q).some(function (t) { return [t].concat(SYN[t] || []).some(function (a) { return fit(a, ws, '') >= 2; }); }); }).map(function (c) { return c[0]; });
            if (cats.length) h += '<div class="nss-h"><span>Categories</span></div><div class="nss-chips">' + catChips(cats) + '</div>';
            if (list.length) {
              h += '<div class="nss-h"><span>' + (res.close ? 'Closest matches' : 'Products') + '</span></div>' + list.slice(0, 6).map(function (p) { return row(p, q); }).join('');
              h += '<button type="button" class="nss-all" data-opt data-run="' + esc(q) + '"><span>See all ' + list.length + ' result' + (list.length === 1 ? '' : 's') + ' for <b>“' + esc(q) + '”</b></span>' + SVG.arrow + '</button>';
            } else if (!cats.length) {
              var dym = didYouMean(q, all);
              h += '<div class="nss-none"><b>No products match “' + esc(q) + '”</b>' +
                (dym ? '<span>Did you mean <button type="button" class="nss-dym" data-opt data-run="' + esc(dym) + '">' + esc(dym) + '</button>?</span>' : '<span>Try a product name, like kavuni, hibiscus or fig.</span>') + '</div>' +
                '<div class="nss-h"><span>Shop by category</span></div><div class="nss-chips">' + catChips() + '</div>';
            }
            open(h);
            var live = document.getElementById('nshSearchLive');
            if (live) live.textContent = list.length ? list.length + ' products found' : 'No products found';
          }
          function go(o) {
            if (o.hasAttribute('data-run')) { input.value = o.getAttribute('data-run'); close(); remember(input.value); Shell.search(input.value); return; }
            if (o.getAttribute('data-q')) remember(o.getAttribute('data-q'));
            if (o.href) location.href = o.href;
          }
          var showIfFocused = function () { if (document.activeElement === input) show(); };
          input.addEventListener('focus', function () { needCatalog(showIfFocused); });
          input.addEventListener('click', function () { if (!box.classList.contains('show')) needCatalog(showIfFocused); });
          input.addEventListener('input', function () {
            clearTimeout(timer); timer = setTimeout(function () { needCatalog(showIfFocused); }, 70);
            if (!input.value.trim() && ON_HOME && document.querySelector('#productGrid.hv-search') && typeof window.doSearch === 'function') {
              ['searchInput', 'mobSearchInput'].forEach(function (id) { var o = document.getElementById(id); if (o) o.value = ''; });
              window.doSearch(false);
            }
          });
          input.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowDown') { e.preventDefault(); if (!box.classList.contains('show')) needCatalog(showIfFocused); move(1); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
            else if (e.key === 'Escape') { if (box.classList.contains('show')) { e.preventDefault(); close(); } else input.blur(); }
            else if (e.key === 'Enter') {
              e.preventDefault();
              var o = opts()[active];
              if (o) { go(o); return; }
              close(); remember(input.value); Shell.search(input.value); input.blur();
            } else if (e.key === 'Tab') close();
          });
          box.addEventListener('mousedown', function (e) { if (e.target.closest('[data-opt],[data-clear-recent]')) e.preventDefault(); });   // keep focus in the box
          box.addEventListener('click', function (e) {
            if (e.target.closest('[data-clear-recent]')) { try { localStorage.removeItem(RECENT); } catch (er) { /* ignore */ } idle(); return; }
            var o = e.target.closest('[data-opt]'); if (!o) return;
            e.preventDefault(); go(o);
          });
          if (clear) clear.addEventListener('click', function () {
            ['searchInput', 'mobSearchInput'].forEach(function (id) { var o = document.getElementById(id); if (o) o.value = ''; });
            clear.hidden = true; input.focus(); show();
            if (ON_HOME && document.querySelector('#productGrid.hv-search') && typeof window.doSearch === 'function') window.doSearch(false);
          });
          document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) close(); });
          var btn = wrap.querySelector('.nsh-sbtn');
          if (btn) btn.addEventListener('click', function () { close(); remember(input.value); Shell.search(input.value); });
          if (clear) clear.hidden = !input.value.trim();
        }
        setup(document.getElementById('searchInput'), document.getElementById('searchSuggestions'));
        setup(document.getElementById('mobSearchInput'), document.getElementById('mobSearchSuggestions'));
        /* "/" jumps to the search box, as on most shops */
        if (!document._nshSlash) {
          document._nshSlash = true;
          document.addEventListener('keydown', function (e) {
            if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
            var t = e.target, tag = t && t.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
            var d = document.getElementById('searchInput'), m = document.getElementById('mobSearchInput');
            var el = d && d.offsetParent ? d : (m && m.offsetParent ? m : null);
            if (el) { e.preventDefault(); el.focus(); }
          });
        }
      },
      /* Category links open the collection view for the selected category. */
      goCat: function (cat) {
        Shell.toggleCats(false);
        window.location.href = catHref(cat);
        return false;
      },
      toggleCats: function (force) {
        var m = document.getElementById('nshCatMenu'), b = document.getElementById('nshCatBtn');
        if (!m) return;
        var open = typeof force === 'boolean' ? force : !m.classList.contains('open');
        m.classList.toggle('open', open);
        if (b) b.setAttribute('aria-expanded', open ? 'true' : 'false');
      },
      openCart: function () {
        if (typeof window.openCart === 'function') window.openCart();
        else location.href = 'checkoutmyorderpage.html';
      },
      toggleDrawer: function (force) {
        var d = document.getElementById('mobDrawer'), ham = document.getElementById('mobHam');
        if (!d) return;
        var open = typeof force === 'boolean' ? force : d.style.display !== 'block';
        d.style.display = open ? 'block' : 'none';
        if (ham) { ham.classList.toggle('open', open); ham.setAttribute('aria-expanded', open ? 'true' : 'false'); }
        document.body.style.overflow = open ? 'hidden' : '';
      },
      closeDrawer: function () { Shell.toggleDrawer(false); },
      /* hide the bottom bar while the visitor scrolls down, bring it back as soon as they scroll up;
         --nsh-bar-off on <html> is its current height (0 when hidden) for other bars that sit above it */
      wireBar: function () {
        var b = document.getElementById('nshBar'); if (!b) return;
        var root = document.documentElement, last = window.pageYOffset || 0, busy = false;
        var off = function () { root.style.setProperty('--nsh-bar-off', (b.classList.contains('nsh-hide') ? 0 : b.offsetHeight) + 'px'); };
        window.addEventListener('scroll', function () {
          if (busy) return; busy = true;
          requestAnimationFrame(function () {
            var y = window.pageYOffset || 0, d = y - last;
            var nearEnd = window.innerHeight + y >= document.documentElement.scrollHeight - 4;
            if (y < 80 || d < -6 || nearEnd) { b.classList.remove('nsh-hide'); last = y; }
            else if (d > 8) { b.classList.add('nsh-hide'); last = y; }
            off(); busy = false;
          });
        }, { passive: true });
        window.addEventListener('resize', off);
        off();
      },
      logout: function () {
        if (window.Auth && typeof window.Auth.logout === 'function') { window.Auth.logout('index.html'); return; }
        ['nansai_token', 'nansai_user'].forEach(function (k) { localStorage.removeItem(k); sessionStorage.removeItem(k); });
        location.href = 'index.html';
      },
      updateCounts: function () {
        var cart = readJSON('cart', []), wish = readJSON('wishlist', []);
        var c = 0;
        for (var i = 0; i < cart.length; i++) c += Number(cart[i] && cart[i].qty) || 1;
        document.querySelectorAll('#cartCount,#mobBarCartCount').forEach(function (el) { el.textContent = c; el.style.display = c ? '' : 'none'; });
        document.querySelectorAll('#wishlistCount,#mobBarWishCount').forEach(function (el) { el.textContent = wish.length; el.style.display = wish.length ? '' : 'none'; });
      },
      /* WhatsApp, address, offers, FSSAI number and social links from the admin's store settings */
      applySettings: function (st) {
        if (!st) return;
        applyWebsite(st.website || {});
        var c = st.contact || {}, set = function (id, fn) { var el = document.getElementById(id); if (el) fn(el); };
        var ft = st.footer || {};
        if (st.storeName) {
          set('nshFooterStoreName', function (el) { el.textContent = st.storeName; });
          set('nshFooterLogo', function (el) { el.alt = st.storeName; });
        }
        if (ft.about) set('nshFooterAbout', function (el) { el.textContent = ft.about; });
        set('nshFooterMap', function (el) { el.style.display = ft.showMap === false ? 'none' : ''; });
        set('nshMap', function (el) { el.title = 'Map to ' + (st.storeName || 'the farm'); });
        set('nshMapLink', function (el) { el.textContent = 'Open ' + (st.storeName || 'farm') + ' location in Google Maps'; });
        var wa = c.whatsapp ? 'https://wa.me/' + String(c.whatsapp).replace(/\D/g, '') : '';
        if (wa) ['nshWhatsapp', 'nshTopWa', 'nshDrawerWa', 'nshFootWa'].forEach(function (id) { set(id, function (el) { el.href = wa; }); });
        if (c.address) {
          set('nshAddress', function (el) { el.textContent = c.address; });
          // an address that only names the state or country would map all of Tamil Nadu: keep the farm then
          var regionOnly = /^[\s,]*(tamil\s*nadu|india|tn)?[\s,]*(tamil\s*nadu|india)?[\s,.]*$/i.test(c.address);
          var q = encodeURIComponent(regionOnly ? FARM_PLACE : (st.storeName || 'Nansei Organics') + ', ' + c.address);
          set('nshMap', function (el) { el.src = 'https://www.google.com/maps?q=' + q + '&z=14&output=embed'; });
          set('nshMapLink', function (el) { el.href = 'https://www.google.com/maps/search/?api=1&query=' + q; });
          document.querySelectorAll('a[href="' + FARM_MAP + '"]').forEach(function (el) { el.href = 'https://www.google.com/maps/search/?api=1&query=' + q; });
        }
        if (c.phone) set('nshPhone', function (el) { el.href = 'tel:' + String(c.phone).replace(/[^+\d]/g, ''); el.textContent = c.phone; });
        if (c.email) set('nshEmail', function (el) { el.href = 'mailto:' + c.email; el.textContent = c.email; });
        var sh = st.shipping || {};
        // the public settings send the lines as a list (empty when the admin switched the bar off); older copies sent { enabled, items }
        var ann = Array.isArray(st.announcement) ? { items: st.announcement } : (st.announcement || {});
        var items = (ann.items || []).filter(function (i) { return i && i.text; });
        set('nshAnn', function (el) {
          clearInterval(el._t); el._t = null;
          el.style.visibility = '';
          el.textContent = '';
        });
        if (ann.enabled === false || st.announcementEnabled === false) set('nshAnn', function (el) { el.style.visibility = 'hidden'; });
        else if (items.length) set('nshAnn', function (el) {
          var k = 0, show = function () { var i = items[k % items.length], link = /^(https:\/\/|#[\w-]+$|[a-z0-9][\w./?=&%#-]*$)/i.test(i.link || '') ? i.link : ''; el.innerHTML = (link ? '<a href="' + esc(link) + '">' : '') + esc(i.text) + (i.code ? ' &middot; code <b>' + esc(i.code) + '</b>' : '') + (link ? '</a>' : ''); k++; };
          show(); if (items.length > 1 && !el._t) el._t = setInterval(show, 4500);
        });
        else if (sh.freeShippingAbove > 0) set('nshAnn', function (el) { el.innerHTML = 'Free delivery on orders above <b>₹' + Number(sh.freeShippingAbove).toLocaleString('en-IN') + '</b> &middot; Packed at our farm in Achankulam'; });
        var lg = st.legal || {};
        if (lg.fssai) set('nshFssai', function (el) { el.textContent = 'FSSAI Lic. No. ' + lg.fssai; el.style.display = ''; });
        if (lg.gstin) set('nshGst', function (el) { el.textContent = 'GSTIN ' + lg.gstin; el.style.display = ''; });
        if (lg.grievanceName || lg.grievanceEmail || lg.grievancePhone) set('nshGrievance', function (el) {
          var e = function (v) { return String(v).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; }); };
          el.innerHTML = 'Grievance officer: ' + [lg.grievanceName ? e(lg.grievanceName) : '',
            lg.grievanceEmail ? '<a href="mailto:' + e(lg.grievanceEmail) + '">' + e(lg.grievanceEmail) + '</a>' : '',
            lg.grievancePhone ? '<a href="tel:' + e(String(lg.grievancePhone).replace(/[^+\d]/g, '')) + '">' + e(lg.grievancePhone) + '</a>' : ''].filter(Boolean).join(', ');
          el.style.display = '';
        });
        var so = st.social || {}, links = [];
        [['instagram', 'Instagram'], ['facebook', 'Facebook'], ['youtube', 'YouTube']].forEach(function (k) {
          if (so[k[0]] && /^https:\/\//i.test(so[k[0]])) links.push('<a href="' + esc(so[k[0]]) + '" target="_blank" rel="noopener">' + k[1] + '</a>');
        });
        if (links.length) set('nshSocial', function (el) { el.innerHTML = links.join(' &middot; '); el.style.display = ''; });
        window.NANSEI_SETTINGS = st;
        try { document.dispatchEvent(new CustomEvent('nansei:settings', { detail: st })); } catch (e) { /* old browsers */ }
      },
      loadSettings: function () {
        try { var cached = JSON.parse(localStorage.getItem('nsh_settings') || 'null'); if (cached) Shell.applySettings(cached); } catch (e) { /* ignore */ }
        var local = ['localhost', '127.0.0.1'].indexOf(location.hostname) >= 0 || location.protocol === 'file:';
        var base = window.API_BASE || (local ? 'http://localhost:5000/api' : '/api');
        fetch(base + '/settings').then(function (r) { return r.json(); }).then(function (d) {
          if (!d || !d.success) return;
          try { localStorage.setItem('nsh_settings', JSON.stringify(d.data)); } catch (e) { /* ignore */ }
          Shell.applySettings(d.data);
        }).catch(function () { /* keep the built-in details */ });
      },
      applyUser: function () {
        var user = readJSON('nansai_user', null);
        var token = localStorage.getItem('nansai_token') || sessionStorage.getItem('nansai_token');
        if (!user || !token) return;
        var first = (user.firstName || user.name || '').split(' ')[0] || 'there';
        var btn = document.getElementById('navSignInBtn'), txt = document.getElementById('navSignInText');
        var mob = document.getElementById('mobSignInLink'), out = document.getElementById('mobLogoutLink');
        if (btn) btn.href = 'account.html';
        if (txt) txt.textContent = 'Hi, ' + first;
        if (mob) { mob.href = 'account.html'; mob.lastChild.textContent = 'Hi, ' + first + ' — your account'; }
        if (out) out.style.setProperty('display', 'flex', 'important');
        if (user.role === 'admin') { var ad = document.getElementById('adminCircleBtn'); if (ad) ad.style.display = 'flex'; }
      }
    };

    /* keep the badges right whenever any page script saves the cart or wishlist */
    try {
      var origSet = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k, v) {
        origSet.apply(this, arguments);
        if (k === 'cart' || k === 'wishlist') setTimeout(Shell.updateCounts, 0);
      };
    } catch (e) { /* ignore */ }
    window.addEventListener('storage', function (e) { if (e.key === 'cart' || e.key === 'wishlist') Shell.updateCounts(); });
    document.addEventListener('click', function (e) {
      var w = document.querySelector('.nsh-catwrap');
      if (w && !w.contains(e.target)) Shell.toggleCats(false);
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { Shell.closeDrawer(); Shell.toggleCats(false); } });
    window.addEventListener('scroll', function () { var h = document.getElementById('siteHeader'); if (h) h.classList.toggle('scrolled', window.scrollY > 10); }, { passive: true });
    /* the home page has its own toggleMobDrawer; give every other page the same name */
    if (typeof window.toggleMobDrawer !== 'function') window.toggleMobDrawer = function () { Shell.toggleDrawer(); };
  }

  var Shell = window.NanseiShell;
  Shell.injectStyle();
  if (part === 'header') {
    var bar = true;   // the bottom bar is on every page (pages with their own sticky bar sit it just above, using --nsh-bar-off)
    script.insertAdjacentHTML('afterend', Shell.header(bar));
    Shell.wireSearch();
    if (bar) { document.body.classList.add('nsh-has-bar'); Shell.wireBar(); }
    Shell.updateCounts();
    Shell.applyUser();
  } else if (part === 'footer') {
    script.insertAdjacentHTML('afterend', Shell.footer());
    Shell.loadSettings();
  }
})();
