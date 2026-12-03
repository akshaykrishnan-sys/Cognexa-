/* Cognexa work showcase. Reads its collections from #sc-data, builds a MacBook desktop, lets the work emerge on scroll, and opens a Photos-style gallery. No dependencies. */
(() => {
  const root = document.querySelector('[data-sc]'); if (!root) return;
  const DATA = JSON.parse(document.getElementById('sc-data').textContent);
  const BASE = root.dataset.base || '/';
  const u = p => BASE + String(p).replace(/^\//, '');
  const W = window, D = document, reduce = W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => 1 - Math.pow(1 - t, 3);
  const easeBack = t => { const c = 1.35; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  const el = (tag, cls, html) => { const e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const C = DATA.collections; // [{id,name,short,items:[...]}]
  const thumbOf = (c, it) => c.id === 'motion' ? u(it.poster) : c.id === 'web' ? u(it.web) : u(it.src);
  const ICON = {
    play: '<svg viewBox="0 0 10 12"><path d="M0 0l10 6-10 6z"/></svg>',
    open: '<svg viewBox="0 0 12 12"><path d="M4 1h7v7M11 1L4.5 7.5M8 11H1V4" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    close: '<svg viewBox="0 0 16 16"><path d="M3 3l10 10M13 3L3 13"/></svg>',
    prev: '<svg viewBox="0 0 16 16"><path d="M10 3L5 8l5 5"/></svg>',
    next: '<svg viewBox="0 0 16 16"><path d="M6 3l5 5-5 5"/></svg>',
    full: '<svg viewBox="0 0 16 16"><path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4"/></svg>',
  };

  /* ---------------- desktop scene ---------------- */
  const pin = root.querySelector('.sc-pin'), screen = root.querySelector('.sc-screen'), mac = root.querySelector('.sc-mac');
  // wallpaper: a quiet dusk over the bay
  root.querySelector('.sc-wall').innerHTML = `<svg viewBox="0 0 1600 1035" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="scA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#ebe4da"/><stop offset="1" stop-color="#b9b0a6"/></linearGradient>
      <linearGradient id="scB" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7f3ee"/><stop offset=".6" stop-color="#d6cdc2"/><stop offset="1" stop-color="#9f978e"/></linearGradient>
      <linearGradient id="scC" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#c3c7d2"/><stop offset=".5" stop-color="#e4e3e6"/><stop offset="1" stop-color="#fbfaf8"/></linearGradient>
      <filter id="scSoft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter>
    </defs>
    <path d="M-80 180 C 260 60 520 120 700 300 C 880 480 1100 520 1680 380 L1680 -40 L-80 -40Z" fill="url(#scA)"/>
    <path d="M-80 180 C 260 60 520 120 700 300 C 880 480 1100 520 1680 380" fill="none" stroke="#8f877e" stroke-opacity=".35" stroke-width="22" filter="url(#scSoft)"/>
    <path d="M-80 1100 C 200 760 520 700 820 760 C 1120 820 1340 700 1680 560 L1680 1100Z" fill="url(#scB)"/>
    <path d="M-80 1100 C 200 760 520 700 820 760 C 1120 820 1340 700 1680 560" fill="none" stroke="#7c746b" stroke-opacity=".3" stroke-width="26" filter="url(#scSoft)"/>
    <path d="M1680 520 C 1420 600 1240 560 1060 470 C 900 390 760 420 600 560 C 480 660 300 700 -80 640 L-80 760 C 300 820 520 760 700 640 C 860 540 980 520 1120 590 C 1300 680 1480 700 1680 640Z" fill="url(#scC)" opacity=".9"/>
  </svg>`;
  // menu bar
  const now = new Date(), days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], mons = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const hh = now.getHours() % 12 || 12, mm = String(now.getMinutes()).padStart(2, '0');
  root.querySelector('.sc-notch').innerHTML = '<i></i>';
  root.querySelector('.sc-menu').innerHTML = `<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="7" fill="none" stroke="#1d1d1f" stroke-width="2"/><circle cx="10" cy="10" r="2.6"/></svg><b>Finder</b><span>File</span><span>Edit</span><span>View</span><span>Go</span><span>Window</span><span>Help</span><span class="sp"></span><span class="gap"></span><span class="sp"></span>
    <svg viewBox="0 0 26 12"><rect x=".5" y=".5" width="22" height="11" rx="3" fill="none" stroke="#1d1d1f"/><rect x="2" y="2" width="16" height="8" rx="1.6"/><rect x="23.5" y="4" width="2" height="4" rx="1"/></svg>
    <svg viewBox="0 0 16 12"><path d="M8 11.5L.6 4.3a10.5 10.5 0 0114.8 0z"/></svg>
    <span>${days[now.getDay()]} ${mons[now.getMonth()]} ${now.getDate()}&nbsp; ${hh}:${mm} ${now.getHours() < 12 ? 'AM' : 'PM'}</span>`;
  // dock: plain tiles with simple glyphs, no real app marks
  const g = (bg, svg) => `<i style="background:${bg}">${svg}</i>`;
  root.querySelector('.sc-dock').innerHTML = [
    g('linear-gradient(180deg,#7cc4ff,#2b7de9)', '<svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" fill="#fff"/></svg>'),
    g('linear-gradient(180deg,#fdfdfd,#dfe3ea)', '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#3d8bfd"/><path d="M15.5 8.5l-2 5-5 2 2-5z" fill="#fff"/></svg>'),
    g('linear-gradient(180deg,#7ef08a,#21b94a)', '<svg viewBox="0 0 24 24"><path d="M12 4c5 0 9 3.1 9 7s-4 7-9 7c-1 0-2-.1-2.9-.4L5 19l1.2-3.3C4.2 14.4 3 12.8 3 11c0-3.9 4-7 9-7z" fill="#fff"/></svg>'),
    g('linear-gradient(180deg,#6fc3ff,#1a73e8)', '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="2" fill="#fff"/><path d="M3.5 7l8.5 6 8.5-6" stroke="#1a73e8" stroke-width="1.5" fill="none"/></svg>'),
    g('linear-gradient(180deg,#ffffff,#eef0f4)', '<svg viewBox="0 0 24 24">' + ['#ff9f0a', '#ffd60a', '#30d158', '#64d2ff', '#5e5ce6', '#ff375f'].map((c, i) => `<ellipse cx="12" cy="6.5" rx="3" ry="5" fill="${c}" opacity=".85" transform="rotate(${i * 60} 12 12)"/>`).join('') + '</svg>'),
    g('linear-gradient(180deg,#ff6b81,#f0284a)', '<svg viewBox="0 0 24 24"><path d="M15 4v10.5a2.5 2.5 0 11-1.6-2.3V7l-5 1.2v7.3a2.5 2.5 0 11-1.6-2.3V6.5z" fill="#fff"/></svg>'),
    g('linear-gradient(180deg,#ffffff,#f1f1f3)', `<svg viewBox="0 0 24 24"><text x="12" y="7.5" font-size="5" text-anchor="middle" fill="#ff3b30" font-family="-apple-system,Arial" font-weight="600">${days[now.getDay()].toUpperCase()}</text><text x="12" y="19" font-size="11" text-anchor="middle" fill="#1d1d1f" font-family="-apple-system,Arial">${now.getDate()}</text></svg>`),
    g('linear-gradient(180deg,#fff7c2,#ffd84d)', '<svg viewBox="0 0 24 24"><path d="M5 8h14M5 12h14M5 16h9" stroke="#b28a00" stroke-width="1.4"/></svg>'),
    g('linear-gradient(180deg,#c9ccd3,#8e939d)', '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="6.5" fill="none" stroke="#fff" stroke-width="2.4" stroke-dasharray="3 2"/><circle cx="12" cy="12" r="2.6" fill="#fff"/></svg>'),
    '<span class="sep"></span>',
    g('linear-gradient(180deg,#78bbf7,#3f86e0)', '<svg viewBox="0 0 24 24"><path d="M3 8a2 2 0 012-2h4l2 2h8a2 2 0 012 2v7a2 2 0 01-2 2H5a2 2 0 01-2-2z" fill="#cfe6ff"/></svg>'),
    g('linear-gradient(180deg,rgba(255,255,255,.55),rgba(220,225,235,.4))', '<svg viewBox="0 0 24 24"><path d="M7 7h10l-1 12H8z" fill="none" stroke="#fff" stroke-width="1.5"/><path d="M6 7h12M10 5h4" stroke="#fff" stroke-width="1.5"/></svg>'),
  ].join('');

  // three folders on the desktop
  const folders = root.querySelector('.sc-folders');
  C.forEach((c, ci) => {
    const b = el('button', 'sc-fold', `<span class="sc-ficon"><span class="b"></span><img data-src="${thumbOf(c, c.items[0])}" alt=""><span class="f"></span></span>${c.short}<small>${c.items.length} items</small>`);
    b.type = 'button'; b.setAttribute('aria-label', `Open ${c.name}, ${c.items.length} items`);
    b.addEventListener('click', () => openGal(ci, 0, b));
    folders.appendChild(b);
  });
  // Finder window showing the first collection
  const ads = C[0];
  root.querySelector('.sc-finder').innerHTML = `<div class="sc-fbar"><span class="sc-lights" aria-hidden="true"><i></i><i></i><i></i></span><div class="sc-ftitle">${ads.name}<small>${ads.items.length} items</small></div><div class="sc-seg" aria-hidden="true"><span class="on">Grid</span><span>List</span></div></div>
    <div class="sc-fbody"><div class="sc-side" aria-hidden="true"><p>Collections</p>${C.map((c, i) => `<span class="${i ? '' : 'on'}"><i></i>${c.short}</span>`).join('')}<p style="margin-top:1.4cqw">Locations</p><span><i style="background:#c7ccd6"></i>Studio</span></div>
    <div class="sc-fgrid" aria-hidden="true">${ads.items.slice(0, 18).map((it, i) => `<figure><img data-src="${u(it.src)}" alt=""><span>Ad ${String(i + 1).padStart(2, '0')}</span></figure>`).join('')}</div></div>`;

  // the pieces that emerge from the screen: [collection, index, x, y (in screen widths from the screen centre), z, rotateY, width (screen widths)]
  const LAYOUT = [
    ['web', 0, -.47, -.2, 140, 16, .34], ['web', 5, .47, -.14, 110, -16, .32],
    ['motion', 0, 0, -.42, 230, 0, .15], ['motion', 6, .64, .22, 60, -24, .13],
    ['ads', 0, -.2, -.5, 190, 7, .15], ['ads', 1, .2, -.52, 200, -7, .14], ['ads', 2, -.68, .12, 50, 24, .14],
    ['ads', 4, -.43, .25, 170, 10, .12], ['ads', 6, .42, .27, 180, -10, .12],
  ];
  const floatBox = root.querySelector('.sc-float');
  const pieces = LAYOUT.map(([cid, i, fx, fy, fz, ry, fw], k) => {
    const ci = C.findIndex(c => c.id === cid), c = C[ci], it = c.items[i];
    const b = el('button', 'sc-p' + (cid === 'web' ? ' web' : ''));
    b.type = 'button';
    let inner, aspect;
    if (cid === 'web') { aspect = .64; inner = `<span class="sc-pi"><span class="sc-chrome"><span class="sc-lights"><i></i><i></i><i></i></span><b></b></span><span class="sc-viewport"><img data-src="${u(it.web)}" alt=""></span><span class="sc-tag">${ICON.open}Explore site</span></span>`; }
    else if (cid === 'motion') { aspect = it.h / it.w; inner = `<span class="sc-pi"><video muted loop playsinline preload="none" data-src="${u(it.src)}" data-poster="${u(it.poster)}"></video><span class="sc-play">${ICON.play}</span><span class="sc-tag">${ICON.play}Play film</span></span>`; }
    else { aspect = it.h / it.w; inner = `<span class="sc-pi"><img data-src="${u(it.src)}" alt=""><span class="sc-tag">${ICON.open}View</span></span>`; }
    b.innerHTML = inner;
    b.setAttribute('aria-label', `${cid === 'web' ? 'Explore website design' : cid === 'motion' ? 'Play film' : 'View advertisement'} ${i + 1} of ${c.items.length} in ${c.name}`);
    b.addEventListener('click', () => openGal(ci, i, b));
    b.addEventListener('mouseenter', () => floatBox.classList.add('hovering')); b.addEventListener('mouseleave', () => floatBox.classList.remove('hovering'));
    b.addEventListener('focus', () => floatBox.classList.add('hovering')); b.addEventListener('blur', () => floatBox.classList.remove('hovering'));
    floatBox.appendChild(b);
    return { b, fx, fy, fz, ry, fw, aspect, web: cid === 'web', vid: b.querySelector('video'), dl: k * .055 };
  });

  // mobile shelves
  const mob = root.querySelector('.sc-mob');
  mob.innerHTML = C.map((c, ci) => `<section class="sc-shelf" aria-label="${c.name}"><h3>${c.name}<small>${c.items.length} items</small></h3><div class="sc-row${c.id === 'web' ? ' wide' : c.id === 'motion' ? ' mo' : ''}">${c.items.map((it, i) => `<button type="button" data-c="${ci}" data-i="${i}" aria-label="Open ${c.short} ${i + 1} of ${c.items.length}"><img loading="lazy" src="${thumbOf(c, it)}" alt=""></button>`).join('')}</div></section>`).join('');
  mob.addEventListener('click', e => { const b = e.target.closest('button[data-c]'); if (b) openGal(+b.dataset.c, +b.dataset.i, b); });

  // CTA after the composition settles
  const cta = root.querySelector('.sc-cta');
  cta.innerHTML = C.map((c, ci) => `<button type="button" data-c="${ci}">${c.short}</button>`).join('');
  cta.addEventListener('click', e => { const b = e.target.closest('button[data-c]'); if (b) openGal(+b.dataset.c, 0, b); });

  /* lazy load the scene when it gets close */
  let loaded = false;
  const loadScene = () => { if (loaded) return; loaded = true; root.querySelectorAll('img[data-src]').forEach(im => { im.src = im.dataset.src; }); pieces.forEach(p => { if (p.vid) p.vid.poster = p.vid.dataset.poster; }); };
  let inView = false;
  if ('IntersectionObserver' in W) new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) loadScene(); inView = e.isIntersecting; if (!inView) pieces.forEach(p => p.vid && p.vid.pause()); else kick(); }), { rootMargin: '900px 0px' }).observe(root);
  else loadScene();

  /* geometry */
  let G = {}, desktop = false;
  const scroller = root.querySelector('.sc-scroll');
  function measure() {
    desktop = W.innerWidth >= 820;
    if (!desktop) return;
    const vw = pin.clientWidth, vh = pin.clientHeight;
    const mw = Math.min(1060, vw * .66, vh * .54 * 16 / 10.35), lidH = mw * 10.35 / 16, bh = Math.max(10, mw * .02), my = vh * .6;
    root.style.setProperty('--mw', mw + 'px'); root.style.setProperty('--bh', bh + 'px'); root.style.setProperty('--my', (my / vh * 100) + '%');
    const top = my - (lidH + bh) / 2, pad = mw * .0135, sw = mw - pad * 2, sh = lidH - pad - mw * .022;
    G = { vw, vh, sx: vw / 2, sy: top + pad + sh / 2, sw, sh };
  }

  /* scroll progress, eased toward its target for a fluid feel */
  let target = 0, prog = 0, raf = 0;
  const readTarget = () => { const r = scroller.getBoundingClientRect(), span = r.height - W.innerHeight; target = span > 0 ? clamp(-r.top / span) : 1; };
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }
  function tick() {
    raf = 0;
    if (!desktop) return;
    readTarget();
    if (reduce) prog = target > .02 ? 1 : 1; else prog += (target - prog) * .14;
    if (Math.abs(target - prog) < .0005) prog = target;
    paint(prog);
    if (Math.abs(target - prog) > .0005) kick();
  }
  const set = (k, v) => root.style.setProperty(k, v);
  let wasLive = false;
  function paint(p) {
    const e1 = ease(clamp(p / .12)), e3 = ease(clamp((p - .26) / .18)), e4 = clamp((p - .42) / .42), live = p > .84;
    set('--mo', e1); set('--mty', (1 - e1) * 70 + 'px'); set('--ms', .92 + .08 * e1); set('--g', clamp((p - .3) / .4) * .9);
    root.querySelectorAll('.sc-fold').forEach((f, i) => { const t = easeBack(clamp((p - .1 - i * .035) / .14)); f.style.setProperty('--fo', clamp(t)); f.style.setProperty('--fty', (1 - t) * 12 + 'px'); f.style.setProperty('--fsc', .8 + .2 * t); f.style.setProperty('--fx', i === 0 ? (-38 * e3) + 'deg' : '0deg'); });
    set('--wo', e3); set('--wsc', .4 + .6 * easeBack(clamp((p - .26) / .18))); set('--tg', 1 - e4 * .65);
    pieces.forEach(pc => {
      const t = clamp((e4 - pc.dl) / .55), k = easeBack(t), w = pc.fw * G.sw, h = w * pc.aspect + (pc.web ? 28 : 0);
      if (pc.web) pc.b.style.setProperty('--vh', (w * pc.aspect) + 'px');
      const fx = G.sx + pc.fx * G.sw, fy = G.sy + pc.fy * G.sw;
      const sx = G.sx + pc.fx * G.sw * .12, sy = G.sy + pc.fy * G.sw * .12;
      const x = sx + (fx - sx) * k - w / 2, y = sy + (fy - sy) * k - h / 2;
      const s = pc.b.style;
      s.setProperty('--w', w + 'px'); s.setProperty('--x', x + 'px'); s.setProperty('--y', y + 'px'); s.setProperty('--z', (pc.fz * k) + 'px');
      s.setProperty('--ry', (pc.ry * k) + 'deg'); s.setProperty('--rx', (6 * (1 - k)) + 'deg'); s.setProperty('--s', .32 + .68 * k); s.setProperty('--o', clamp(t * 2.2));
      pc.b.tabIndex = t > .6 ? 0 : -1; pc.b.style.pointerEvents = t > .6 ? 'auto' : 'none';
    });
    set('--co', live ? 1 : 0); set('--ho', 1 - clamp(p / .2));
    root.classList.toggle('live', live);
    if (live !== wasLive) { wasLive = live; pieces.forEach(pc => { if (!pc.vid || reduce) return; if (live && inView) { if (!pc.vid.src) pc.vid.src = pc.vid.dataset.src; pc.vid.play().catch(() => {}); } else pc.vid.pause(); }); }
  }
  W.addEventListener('scroll', kick, { passive: true });
  W.addEventListener('resize', () => { measure(); kick(); });
  measure(); kick();

  /* ---------------- gallery ---------------- */
  const gal = el('div', 'sc-gal'); gal.setAttribute('role', 'dialog'); gal.setAttribute('aria-modal', 'true'); gal.setAttribute('aria-label', 'Work gallery');
  gal.innerHTML = `<div class="sc-gal-bg"></div>
    <div class="sc-gal-top"><button type="button" class="sc-ib sc-glass sc-x" aria-label="Close gallery">${ICON.close}<span>Close</span></button>
      <div class="sc-tabs sc-glass" role="tablist" aria-label="Collections">${C.map((c, i) => `<button type="button" role="tab" data-c="${i}" aria-selected="false">${c.short}</button>`).join('')}</div>
      <span class="sc-count" aria-live="polite"></span><button type="button" class="sc-ib sc-glass sc-fs" aria-label="Full screen">${ICON.full}</button></div>
    <button type="button" class="sc-ib sc-glass sc-nav prev" aria-label="Previous">${ICON.prev}</button>
    <div class="sc-stage"></div>
    <button type="button" class="sc-ib sc-glass sc-nav next" aria-label="Next">${ICON.next}</button>
    <div class="sc-strip"><div class="sc-strip-in sc-glass" role="listbox" aria-label="Pieces in this collection"></div></div>`;
  D.body.appendChild(gal);
  const stage = gal.querySelector('.sc-stage'), strip = gal.querySelector('.sc-strip-in'), count = gal.querySelector('.sc-count'), bg = gal.querySelector('.sc-gal-bg');
  let cur = { c: 0, i: 0 }, opener = null, device = 'desktop';
  function renderStrip() {
    const c = C[cur.c];
    strip.innerHTML = c.items.map((it, i) => `<button type="button" role="option" data-i="${i}" aria-label="${c.short} ${i + 1}"><img loading="lazy" src="${thumbOf(c, it)}" alt=""></button>`).join('');
    gal.querySelectorAll('.sc-tabs button').forEach((b, i) => b.setAttribute('aria-selected', i === cur.c));
  }
  function show() {
    const c = C[cur.c], it = c.items[cur.i];
    stage.querySelectorAll('video').forEach(v => v.pause());
    let html;
    if (c.id === 'motion') html = `<div class="sc-media"><video controls autoplay playsinline src="${u(it.src)}" poster="${u(it.poster)}" aria-label="Film ${cur.i + 1} of ${c.items.length}"></video></div>`;
    else if (c.id === 'web') html = `<div class="sc-media" style="width:100%;height:100%"><div class="sc-browser${device === 'mobile' ? ' mob' : ''}" style="margin:0 auto"><div class="sc-bbar"><span class="sc-lights" aria-hidden="true"><i></i><i></i><i></i></span><span class="sc-url">${it.title}</span><span class="sc-dev" role="group" aria-label="Device"><button type="button" data-d="desktop" aria-pressed="${device === 'desktop'}">Desktop</button><button type="button" data-d="mobile" aria-pressed="${device === 'mobile'}">Mobile</button></span></div><div class="sc-bview" tabindex="0" aria-label="Scroll to explore the page"><img src="${u(device === 'mobile' ? it.mob : it.web)}" alt="${it.title}, full page design"></div></div></div>`;
    else html = `<div class="sc-media"><img src="${u(it.src)}" alt="Advertisement ${cur.i + 1} of ${c.items.length}"></div>`;
    stage.innerHTML = html;
    bg.style.backgroundImage = `url("${thumbOf(c, it)}")`;
    count.textContent = `${cur.i + 1} of ${c.items.length}`;
    strip.querySelectorAll('button').forEach((b, i) => { b.setAttribute('aria-current', i === cur.i); if (i === cur.i) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' }); });
    // preload neighbours
    [cur.i - 1, cur.i + 1].forEach(j => { const n = c.items[(j + c.items.length) % c.items.length]; if (n && c.id !== 'motion') { const im = new Image(); im.src = c.id === 'web' ? u(n.web) : u(n.src); } });
  }
  function openGal(ci, i, from) {
    opener = from || D.activeElement; cur = { c: ci, i }; renderStrip(); show();
    gal.classList.add('on'); D.documentElement.style.overflow = 'hidden';
    pieces.forEach(p => p.vid && p.vid.pause());
    gal.querySelector('.sc-x').focus({ preventScroll: true });
  }
  function closeGal() {
    stage.querySelectorAll('video').forEach(v => v.pause()); stage.innerHTML = '';
    gal.classList.remove('on'); D.documentElement.style.overflow = '';
    if (D.fullscreenElement) D.exitFullscreen().catch(() => {});
    if (opener && opener.focus) opener.focus({ preventScroll: true });
    if (wasLive && inView && !reduce) pieces.forEach(p => p.vid && p.vid.src && p.vid.play().catch(() => {}));
  }
  const step = d => { const n = C[cur.c].items.length; cur.i = (cur.i + d + n) % n; show(); };
  gal.querySelector('.sc-x').addEventListener('click', closeGal);
  gal.querySelector('.prev').addEventListener('click', () => step(-1));
  gal.querySelector('.next').addEventListener('click', () => step(1));
  gal.querySelector('.sc-tabs').addEventListener('click', e => { const b = e.target.closest('button[data-c]'); if (!b) return; cur = { c: +b.dataset.c, i: 0 }; renderStrip(); show(); });
  strip.addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (b) { cur.i = +b.dataset.i; show(); } });
  stage.addEventListener('click', e => { const d = e.target.closest('[data-d]'); if (d) { device = d.dataset.d; show(); } });
  gal.querySelector('.sc-fs').addEventListener('click', () => { if (D.fullscreenElement) D.exitFullscreen().catch(() => {}); else if (gal.requestFullscreen) gal.requestFullscreen().catch(() => {}); });
  D.addEventListener('keydown', e => {
    if (!gal.classList.contains('on')) return;
    if (e.key === 'Escape') { e.preventDefault(); closeGal(); }
    else if (e.key === 'ArrowRight' && !e.target.closest('.sc-bview')) step(1);
    else if (e.key === 'ArrowLeft' && !e.target.closest('.sc-bview')) step(-1);
    else if (e.key === 'Tab') { const f = [...gal.querySelectorAll('button,video,[tabindex="0"]')].filter(x => x.offsetParent); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && D.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && D.activeElement === z) { e.preventDefault(); a.focus(); } }
  });
  let tx = null;
  stage.addEventListener('touchstart', e => { if (e.target.closest('.sc-bview,video')) return; tx = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', e => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); });
})();
