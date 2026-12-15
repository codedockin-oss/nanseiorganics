/*
 * NanseiVideos — every video on the site in one list, each with a real thumbnail, plus a premium white
 * video section and a shared player.
 *   <div data-videos="section" data-limit="4" data-more="news.html#videos"></div>   home page / news page
 * Thumbnails: clips hosted on ImageKit use their own first frame (…/video.mp4/ik-thumbnail.jpg);
 * YouTube videos use YouTube's image. Styles are inside this file so any page can use it.
 */
(function () {
  'use strict';
  if (window.NanseiVideos) return;
  var IK = 'https://ik.imagekit.io/bq9dscs4g/agro%20store/';
  var VIDEOS = [
    /* the first video without "tall" is the large main frame of the video section */
    { id: 'yt-dw', yt: '5k7UVcMQqO4', smallPlay: true, tag: 'DW தமிழ்', title: '"ஒரே வருஷத்துல பல மடங்கு லாபம்" - உரமில்லா Organic Farming; வறண்ட மண்ணில் சாதித்துக் காட்டிய தம்பதி!', about: 'Organic farming without chemical fertiliser, on dry land.' },
    { id: 'tv-feature', src: IK + 'videos/WhatsApp%20Video%202026-06-11%20at%209.47.12%20AM.mp4', tag: 'TV feature', title: 'Our farm on Tamil television', about: 'A Tamil TV news segment about our farm and the way we grow.' },
    { id: 'yt-sirkali', yt: 'zs95Lp43Ook', tag: 'Sirkali TV', title: 'நெல் உமி நீக்க வாகை மரத்தினால் செய்யப்பட்ட மரத்திருகை', about: 'A hand mill made of vaagai wood for removing paddy husk, easy enough for children and elders to use.' },
    { id: 'yt-nammalvar', yt: 'm0htTSaPPIY', tag: 'Nammalvar Uraigal', title: 'நம்மாழ்வார் உரைகள் – மரத்திருவை', about: 'Nammalvar on the wooden hand mill, the way we still husk our paddy.' },
    { id: 'reel-hibiscus', src: IK + 'reel%205.mp4', tall: true, tag: 'Dried flowers', title: 'Hibiscus, fresh off the plant and sun-dried', product: { id: 9, name: 'Hibiscus Flower' } },
    { id: 'reel-pond', src: IK + 'reel%201.mp4', tall: true, tag: 'On the farm', title: 'Morning on the farm pond' },
    { id: 'reel-figs', src: IK + 'reel%203.mp4', tall: true, tag: 'Fig powder', title: 'Country figs ripening on the trunk', product: { id: 16, name: 'Native Fig Powder' } },
    { id: 'reel-banana', src: IK + 'reel2.mp4', tall: true, tag: 'On the farm', title: 'Banana and fig trees between the fields' },
    { id: 'reel-vines', src: IK + 'reel4.mp4', tall: true, tag: 'On the farm', title: 'Vines in flower along the fence' }
  ];

  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ta = function (s) { return /[஀-௿]/.test(s) ? ' lang="ta"' : ''; };
  function thumb(v, w) {
    if (v.thumb) return v.thumb;
    if (v.yt) return 'https://i.ytimg.com/vi/' + encodeURIComponent(v.yt) + '/' + (w > 480 ? 'hqdefault' : 'mqdefault') + '.jpg';
    if (/^https:\/\/ik\.imagekit\.io\//.test(v.src || '')) return v.src.split('?')[0] + '/ik-thumbnail.jpg?tr=w-' + (w || 720);
    return '';
  }

  /* ---------- styles ---------- */
  var css = [
    '.nv{background:#fff;padding:72px 0 76px;border-top:1px solid rgba(15,34,24,.07)}',
    '.nv-in{max-width:1240px;margin:0 auto;padding:0 24px}',
    '.nv-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:28px}',
    '.nv-eyebrow{display:inline-flex;align-items:center;gap:10px;font-size:.72rem;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:#a8862c}',
    '.nv-eyebrow::before{content:"";width:26px;height:2px;border-radius:2px;background:#c9a84c}',
    '.nv-title{font-size:clamp(1.8rem,3.4vw,2.6rem);line-height:1.1;color:#0f2218;margin:12px 0 6px;font-weight:700;letter-spacing:-.015em}',
    '.nv-title span{background:linear-gradient(transparent 62%,rgba(74,140,92,.28) 62%);padding:0 .06em}',
    '.nv-sub{color:#5b6a5f;line-height:1.7;margin:0;max-width:58ch}',
    '.nv-all{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 20px;border:1.5px solid rgba(15,34,24,.16);border-radius:30px;color:#0f2218;font-weight:700;text-decoration:none;font-size:.9rem}',
    '.nv-all:hover{border-color:#2d5a3d;background:#f6f9f3}',
    '.nv-more{display:flex;justify-content:center;margin-top:26px}',
    '.nv-grid{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:22px;align-items:stretch}',
    '.nv-feature{position:relative;border:0;padding:0;border-radius:24px;overflow:hidden;cursor:pointer;background:#eef3ee;min-height:380px;box-shadow:0 24px 60px rgba(15,34,24,.12);text-align:left;isolation:isolate}',
    '.nv-feature img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform 1.1s cubic-bezier(.2,.7,.2,1);z-index:-2}',
    '.nv-feature::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 45%,rgba(8,20,13,.82));z-index:-1}',
    '.nv-feature:hover img{transform:scale(1.04)}',
    '.nv-feature .nv-cap{position:absolute;left:0;right:0;bottom:0;padding:24px 26px;color:#fff}',
    '.nv-feature h3{font-size:clamp(1.15rem,2vw,1.55rem);line-height:1.35;margin:10px 0 6px;font-weight:700;color:#fff}',
    '.nv-feature p{margin:0;color:rgba(255,255,255,.82);font-size:.9rem;line-height:1.55;max-width:60ch}',
    '.nv-play{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);width:76px;height:76px;border-radius:50%;background:rgba(255,255,255,.95);display:grid;place-items:center;box-shadow:0 14px 40px rgba(0,0,0,.3);transition:transform .25s}',
    '.nv-feature:hover .nv-play{transform:translate(-50%,-50%) scale(1.08)}',
    '.nv-play.sm{width:52px;height:52px}.nv-play.sm::before{inset:-7px}',
    '.nv-play::before{content:"";position:absolute;inset:-10px;border-radius:50%;border:2px solid rgba(255,255,255,.55);animation:nvPulse 2.4s ease-out infinite}',
    '@keyframes nvPulse{from{transform:scale(.9);opacity:1}to{transform:scale(1.35);opacity:0}}',
    '.nv-tag{display:inline-flex;align-items:center;gap:6px;font-size:.7rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;padding:5px 11px;border-radius:30px;background:#e8c97a;color:#0f2218}',
    '.nv-list{display:flex;flex-direction:column;gap:12px}',
    '.nv-item{display:grid;grid-template-columns:150px minmax(0,1fr);gap:14px;align-items:center;border:1px solid rgba(15,34,24,.09);border-radius:18px;padding:10px;background:#fff;cursor:pointer;text-align:left;font:inherit;color:inherit;transition:box-shadow .25s,border-color .25s,transform .25s}',
    '.nv-item:hover{border-color:rgba(45,90,61,.35);box-shadow:0 14px 34px rgba(15,34,24,.09);transform:translateY(-2px)}',
    '.nv-item:focus-visible,.nv-feature:focus-visible,.nv-card:focus-visible{outline:3px solid #c9a84c;outline-offset:3px}',
    '.nv-th{position:relative;aspect-ratio:16/10;border-radius:12px;overflow:hidden;background:#eef3ee}',
    '.nv-th img{width:100%;height:100%;object-fit:cover;transition:transform .6s}',
    '.nv-item:hover .nv-th img,.nv-card:hover .nv-th img{transform:scale(1.06)}',
    '.nv-th i{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:38px;height:38px;border-radius:50%;background:rgba(255,255,255,.95);display:grid;place-items:center;box-shadow:0 6px 18px rgba(0,0,0,.25)}',
    '.nv-th .nv-kind{position:absolute;left:8px;bottom:8px;font-size:.62rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;background:rgba(15,34,24,.78);color:#e8c97a;padding:3px 7px;border-radius:6px}',
    '.nv-item b{display:block;font-size:.95rem;line-height:1.4;color:#0f2218;font-weight:700;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
    '.nv-item small{display:block;margin-top:4px;color:#a8862c;font-size:.72rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase}',
    '.nv-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:16px;margin-top:22px}',
    '.nv-card{border:0;padding:0;background:#fff;text-align:left;cursor:pointer;font:inherit;color:inherit}',
    '.nv-card .nv-th{aspect-ratio:9/14;border-radius:18px;border:1px solid rgba(15,34,24,.08)}',
    '.nv-card b{display:block;margin-top:10px;font-size:.92rem;line-height:1.4;color:#0f2218}',
    '.nv-card small{display:block;margin-top:3px;color:#a8862c;font-size:.7rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase}',
    '[lang=ta]{font-family:"Noto Sans Tamil","Quicksand",sans-serif}',
    /* player */
    '.nvp{position:fixed;inset:0;z-index:2200;background:rgba(15,34,24,.55);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:none;align-items:center;justify-content:center;padding:18px}',
    '.nvp.on{display:flex;animation:nvIn .2s ease}',
    '@keyframes nvIn{from{opacity:0}}',
    '.nvp-card{position:relative;background:#fff;border-radius:22px;overflow:hidden;width:min(960px,100%);max-height:94vh;display:flex;flex-direction:column;box-shadow:0 30px 80px rgba(0,0,0,.35)}',
    '.nvp-card.tall{width:min(420px,100%)}',
    '.nvp-media{position:relative;background:#f4f1ea;aspect-ratio:16/9}',
    '.nvp-card.tall .nvp-media{aspect-ratio:9/16;max-height:72vh}',
    '.nvp-media iframe,.nvp-media video{position:absolute;inset:0;width:100%;height:100%;border:0;background:#f4f1ea;object-fit:contain}',
    '.nvp-info{padding:16px 20px 18px;display:flex;align-items:flex-start;gap:14px}',
    '.nvp-info div{flex:1;min-width:0}',
    '.nvp-info h3{margin:6px 0 4px;font-size:1.05rem;line-height:1.4;color:#0f2218;font-weight:700}',
    '.nvp-info p{margin:0;color:#5b6a5f;font-size:.88rem;line-height:1.55}',
    '.nvp-info a{display:inline-block;margin-top:8px;color:#2d5a3d;font-weight:700;font-size:.88rem}',
    '.nvp-x{flex-shrink:0;width:42px;height:42px;border-radius:50%;border:1.5px solid rgba(15,34,24,.14);background:#fff;color:#0f2218;font-size:1.4rem;cursor:pointer;display:grid;place-items:center}',
    '.nvp-x:hover{border-color:#2d5a3d}',
    '@media(max-width:860px){.nv-grid{grid-template-columns:minmax(0,1fr)}.nv-feature{min-height:0;width:100%;aspect-ratio:16/10}}',
    '@media(max-width:560px){.nv{padding:48px 0 54px}.nv-in{padding:0 16px}.nv-item{grid-template-columns:120px minmax(0,1fr)}.nv-cards{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.nv-feature p{display:none}.nv-feature h3{font-size:.95rem;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.nv-cap{padding:14px 16px!important}}',
    '@media(prefers-reduced-motion:reduce){.nv-play::before{animation:none}}'
  ].join('\n');
  function addCss() { if (document.getElementById('nvCss')) return; var s = document.createElement('style'); s.id = 'nvCss'; s.textContent = css; document.head.appendChild(s); }

  /* ---------- player ---------- */
  var P, lastFocus = null;
  function buildPlayer() {
    if (P) return;
    P = document.createElement('div');
    P.className = 'nvp'; P.setAttribute('role', 'dialog'); P.setAttribute('aria-modal', 'true'); P.setAttribute('aria-label', 'Video');
    P.innerHTML = '<div class="nvp-card"><div class="nvp-media"></div><div class="nvp-info"><div></div><button type="button" class="nvp-x" aria-label="Close video">&times;</button></div></div>';
    document.body.appendChild(P);
    P.addEventListener('click', function (e) { if (e.target === P || e.target.closest('.nvp-x')) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && P.classList.contains('on')) close(); });
  }
  function play(v) {
    if (typeof v === 'string') v = VIDEOS.filter(function (x) { return x.id === v; })[0];
    if (!v) return;
    addCss(); buildPlayer(); lastFocus = document.activeElement;
    var card = P.querySelector('.nvp-card'); card.classList.toggle('tall', !!v.tall);
    P.querySelector('.nvp-media').innerHTML = v.yt
      ? '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v.yt) + '?autoplay=1&rel=0&modestbranding=1" title="' + esc(v.title) + '" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>'
      : '<video src="' + esc(v.src) + '" poster="' + esc(thumb(v, 1200)) + '" controls autoplay playsinline></video>';
    P.querySelector('.nvp-info div').innerHTML = '<span class="nv-tag">' + esc(v.tag) + '</span><h3' + ta(v.title) + '>' + esc(v.title) + '</h3>' + (v.about ? '<p>' + esc(v.about) + '</p>' : '') +
      (v.product ? '<a href="product.html?id=' + encodeURIComponent(v.product.id) + '">Shop ' + esc(v.product.name) + ' &rarr;</a>' : v.yt ? '<a href="https://youtu.be/' + encodeURIComponent(v.yt) + '" target="_blank" rel="noopener">Watch on YouTube &#8599;</a>' : '');
    P.classList.add('on'); document.body.style.overflow = 'hidden';
    setTimeout(function () { P.querySelector('.nvp-x').focus(); }, 30);
    try { document.dispatchEvent(new CustomEvent('nansei:video-open')); } catch (e) { /* old browsers */ }
  }
  function close() {
    P.classList.remove('on'); P.querySelector('.nvp-media').innerHTML = ''; document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* ---------- section ---------- */
  function playIcon(size) { return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="#0f2218" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>'; }
  function mount(host) {
    addCss();
    var limit = Number(host.getAttribute('data-limit') || 0);
    var more = host.getAttribute('data-more');
    var wide = VIDEOS.filter(function (v) { return !v.tall; }), tall = VIDEOS.filter(function (v) { return v.tall; });
    var selected = window.NANSEI_SETTINGS?.homepage?.featuredVideo;
    var f = VIDEOS.find(v => v.id === selected) || wide[0], side = wide.filter(v => v !== f);
    tall = tall.filter(v => v !== f);
    var reels = limit ? tall.slice(0, limit) : tall;
    host.innerHTML = '<section class="nv" aria-labelledby="nvTitle-' + (host.id || 'v') + '"><div class="nv-in">' +
      '<div class="nv-head"><div><span class="nv-eyebrow">Watch</span><h2 class="nv-title" id="nvTitle-' + (host.id || 'v') + '">Videos from <span>our farm</span></h2><p class="nv-sub">Television features, the wooden hand mill at work and short clips from the fields.</p></div>' +
      '</div>' +
      '<div class="nv-grid"><button type="button" class="nv-feature" data-v="' + esc(f.id) + '" aria-label="Play: ' + esc(f.title) + '"><img src="' + esc(thumb(f, 1200)) + '" alt="" loading="lazy"/><span class="nv-play' + (f.smallPlay ? ' sm' : '') + '">' + playIcon(f.smallPlay ? 20 : 28) + '</span><span class="nv-cap"><span class="nv-tag">' + esc(f.tag) + '</span><h3' + ta(f.title) + '>' + esc(f.title) + '</h3>' + (f.about ? '<p>' + esc(f.about) + '</p>' : '') + '</span></button>' +
      '<div class="nv-list">' + side.map(function (v) { return '<button type="button" class="nv-item" data-v="' + esc(v.id) + '" aria-label="Play: ' + esc(v.title) + '"><span class="nv-th"><img src="' + esc(thumb(v, 480)) + '" alt="" loading="lazy"/><i>' + playIcon(16) + '</i><span class="nv-kind">' + (v.yt ? 'YouTube' : 'Video') + '</span></span><span><b' + ta(v.title) + '>' + esc(v.title) + '</b><small>' + esc(v.tag) + '</small></span></button>'; }).join('') + '</div></div>' +
      (reels.length ? '<div class="nv-cards">' + reels.map(function (v) { return '<button type="button" class="nv-card" data-v="' + esc(v.id) + '" aria-label="Play: ' + esc(v.title) + '"><span class="nv-th"><img src="' + esc(thumb(v, 480)) + '" alt="" loading="lazy"/><i>' + playIcon(16) + '</i><span class="nv-kind">Reel</span></span><b>' + esc(v.title) + '</b><small>' + esc(v.tag) + '</small></button>'; }).join('') + '</div>' : '') +
      (more ? '<div class="nv-more"><a class="nv-all" href="' + esc(more) + '">Watch more &rarr;</a></div>' : '') +
      '</div></section>';
    host.onclick = function (e) { var b = e.target.closest('[data-v]'); if (b) play(b.getAttribute('data-v')); };
  }
  function init() { [].forEach.call(document.querySelectorAll('[data-videos]'), mount); }

  window.NanseiVideos = { list: VIDEOS, thumb: thumb, play: play, mount: mount };
  document.addEventListener('nansei:settings', init);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
