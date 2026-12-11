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
  const thumbOf = (c, it) => c.id === 'cases' ? u(it.src) : c.id === 'motion' ? u(it.poster) : c.id === 'web' ? u(it.web) : u(it.src);
  const ICON = {
    play: '<svg viewBox="0 0 10 12"><path d="M0 0l10 6-10 6z"/></svg>',
    open: '<svg viewBox="0 0 12 12"><path d="M4 1h7v7M11 1L4.5 7.5M8 11H1V4" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    close: '<svg viewBox="0 0 16 16"><path d="M3 3l10 10M13 3L3 13"/></svg>',
    prev: '<svg viewBox="0 0 16 16"><path d="M10 3L5 8l5 5"/></svg>',
    next: '<svg viewBox="0 0 16 16"><path d="M6 3l5 5-5 5"/></svg>',
    full: '<svg viewBox="0 0 16 16"><path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4"/></svg>',
  };

  /* click sound: a short soft tick like a trackpad click, synthesised on the fly */
  let AC = null;
  const click1 = (ctx, at, vol, f) => {
    const n = Math.floor(ctx.sampleRate * 0.006), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    const nz = ctx.createBufferSource(); nz.buffer = buf; const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2400;
    const o = ctx.createOscillator(); o.type = 'square'; o.frequency.setValueAtTime(f, at); o.frequency.exponentialRampToValueAtTime(f * 0.45, at + 0.012);
    const og = ctx.createGain(); og.gain.setValueAtTime(vol * 0.35, at); og.gain.exponentialRampToValueAtTime(0.0001, at + 0.014);
    const ng = ctx.createGain(); ng.gain.setValueAtTime(vol, at); ng.gain.exponentialRampToValueAtTime(0.0001, at + 0.02);
    nz.connect(hp).connect(ng).connect(ctx.destination); o.connect(og).connect(ctx.destination);
    nz.start(at); nz.stop(at + 0.03); o.start(at); o.stop(at + 0.02);
  };
  const tick = (vol = 0.32) => {
    try {
      AC = AC || new (W.AudioContext || W.webkitAudioContext)();
      if (AC.state === 'suspended') AC.resume();
      const t0 = AC.currentTime + 0.005; click1(AC, t0, vol, 2600); click1(AC, t0 + 0.07, vol * 0.4, 3400);
    } catch (e) {}
  };
  root.addEventListener('click', e => { if (e.target.closest('button, a')) tick(); }, true);

  /* ---------------- desktop scene ---------------- */
  const pin = root.querySelector('.sc-pin'), screen = root.querySelector('.sc-screen'), mac = root.querySelector('.sc-mac');
  // wallpaper: deep blue and violet curves
  root.querySelector('.sc-wall').innerHTML = `<img src="${u('/assets/img/sc-wall-pause3-2000.webp')}" srcset="${u('/assets/img/sc-wall-pause3-1200.webp')} 1200w, ${u('/assets/img/sc-wall-pause3-2000.webp')} 2000w" sizes="(max-width: 900px) 100vw, 80vw" alt="" decoding="async" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">`;
  // menu bar
  const now = new Date(), days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], mons = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const hh = now.getHours() % 12 || 12, mm = String(now.getMinutes()).padStart(2, '0');
  root.querySelector('.sc-notch').innerHTML = '<i></i>';
  root.querySelector('.sc-menu').innerHTML = `<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="7" fill="none" stroke="#fff" stroke-width="2"/><circle cx="10" cy="10" r="2.6"/></svg><b>Finder</b><span>File</span><span>Edit</span><span>View</span><span>Go</span><span>Window</span><span>Help</span><span class="sp"></span><span class="gap"></span><span class="sp"></span>
    <span class="sc-st">
      <svg viewBox="0 0 20 16" aria-hidden="true"><rect x="2" y="2" width="16" height="10.5" rx="1.4"/><path d="M7 15h6M10 12.5V15" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/></svg>
      <button type="button" class="sc-np" aria-label="Play music"><svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.6" fill="none" stroke="#fff" stroke-width="1.5"/><path class="pl" d="M6.6 5.4l4 2.6-4 2.6z"/><path class="pa" d="M6 5.3h1.4v5.4H6zM8.6 5.3H10v5.4H8.6z"/></svg></button>
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10.6 2.2A6.2 6.2 0 1013.8 12a5.4 5.4 0 01-3.2-9.8z"/></svg>
      <svg viewBox="0 0 30 14" aria-hidden="true" class="bat"><rect x=".75" y=".75" width="25" height="12.5" rx="3.6" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.5"/><rect x="2.6" y="2.6" width="6.4" height="8.8" rx="1.8"/><path d="M27.6 4.8v4.4c.9-.3 1.4-1.2 1.4-2.2s-.5-1.9-1.4-2.2z" fill-opacity=".55"/></svg>
      <svg viewBox="0 0 18 14" aria-hidden="true"><path d="M9 12.6l2.4-2.5a3.5 3.5 0 00-4.8 0z"/><path d="M4.4 7.9a6.5 6.5 0 019.2 0" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/><path d="M1.6 5.1a10.4 10.4 0 0114.8 0" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/></svg>
      <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="6.8" cy="6.8" r="4.6" fill="none" stroke="#fff" stroke-width="1.7"/><path d="M10.3 10.3L14 14" stroke="#fff" stroke-width="1.9" stroke-linecap="round"/></svg>
      <svg viewBox="0 0 16 16" aria-hidden="true" class="eq"><rect x="1.5" y="5" width="1.6" height="6" rx=".8"/><rect x="4.6" y="2" width="1.6" height="12" rx=".8"/><rect x="7.7" y="4" width="1.6" height="8" rx=".8"/><rect x="10.8" y="1.5" width="1.6" height="13" rx=".8"/><rect x="13.9" y="5.5" width="1.6" height="5" rx=".8"/></svg>
      <button type="button" class="sc-cc" aria-label="Appearance" aria-expanded="false"><svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="2" width="13" height="5" rx="2.5" fill="none" stroke="#fff" stroke-width="1.4"/><circle cx="4.5" cy="4.5" r="1.6"/><rect x="1.5" y="9" width="13" height="5" rx="2.5" fill="none" stroke="#fff" stroke-width="1.4"/><circle cx="11.5" cy="11.5" r="1.6"/></svg></button>
    </span><span class="sc-clock"></span>`;
  const clockEl = root.querySelector('.sc-clock');
  const tickClock = () => { const n = new Date(), h = n.getHours() % 12 || 12; clockEl.innerHTML = `<span>${days[n.getDay()]} ${n.getDate()} ${mons[n.getMonth()]}</span><span>${h}:${String(n.getMinutes()).padStart(2, '0')}\u202f${n.getHours() < 12 ? 'AM' : 'PM'}</span>`; };
  /* appearance: a Control Centre style panel with a Liquid Glass slider, from clear to tinted (macOS 27 style) */
  const ccp = el('div', 'sc-ccp', '<p class="sc-ccp-h">Appearance</p><label class="sc-ccp-r"><span>Liquid Glass</span><input type="range" min="0" max="100" value="60" aria-label="Liquid Glass, clear to tinted"></label><div class="sc-ccp-l"><span>Clear</span><span>Tinted</span></div>');
  ccp.setAttribute('role', 'dialog'); ccp.setAttribute('aria-label', 'Appearance');
  root.querySelector('.sc-screen').appendChild(ccp);
  const ccb = root.querySelector('.sc-cc'), rng = ccp.querySelector('input');
  const setGlass = v => root.style.setProperty('--gt', (v / 100).toFixed(2));
  setGlass(60);
  rng.addEventListener('input', () => setGlass(+rng.value));
  ccb.addEventListener('click', e => { e.stopPropagation(); const on = !ccp.classList.contains('on'); ccp.classList.toggle('on', on); ccb.setAttribute('aria-expanded', on); });
  D.addEventListener('click', e => { if (!e.target.closest('.sc-ccp, .sc-cc')) { ccp.classList.remove('on'); ccb.setAttribute('aria-expanded', 'false'); } });
  const wg = el('div', 'sc-widgets'); wg.setAttribute('aria-hidden', 'true');
  const face = (city, tz) => `<div class="sc-wclock" data-tz="${tz}"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="19"/>${Array.from({ length: 12 }, (_, i) => `<text x="${(20 + 14.5 * Math.sin(i * Math.PI / 6)).toFixed(1)}" y="${(21.6 - 14.5 * Math.cos(i * Math.PI / 6)).toFixed(1)}">${i || 12}</text>`).join('')}<line class="h" x1="20" y1="20" x2="20" y2="11"/><line class="m" x1="20" y1="20" x2="20" y2="6"/><line class="s" x1="20" y1="23" x2="20" y2="5"/><circle cx="20" cy="20" r="1.2" class="c"/></svg><span>${city}</span></div>`;
  wg.innerHTML = `<div class="sc-wd sc-wd-clocks">${face('London', 'Europe/London')}${face('Bangalore', 'Asia/Kolkata')}</div><div class="sc-wd sc-wd-cal"><b class="d"></b><span class="w"></span><span class="m"></span><p>Free for a 15-minute call</p></div>${(() => { const ads = C.find(c => c.id === 'ads'); if (!ads) return ''; const pick = [1, 2, 14, 5, 9, 20].map(i => ads.items[i]).filter(Boolean); return `<div class="sc-wd sc-wd-work"><span class="sc-wk-ph">${pick.map((it, k) => `<img data-src="${thumbOf(ads, it)}" alt="" style="--k:${k}">`).join('')}</span><span class="sc-wk-l">Recent work</span></div>`; })()}`;
  screen.appendChild(wg);
  { const wk = wg.querySelector('.sc-wd-work'); if (wk) { const r = el('div', 'sc-widgets sc-widgets-r'); r.setAttribute('aria-hidden', 'true'); r.appendChild(wk); screen.appendChild(r); } }
  const tzParts = tz => { const f = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: 'numeric', minute: 'numeric', second: 'numeric', hour12: false }).formatToParts(new Date()); const g = k => +f.find(x => x.type === k).value; return [g('hour'), g('minute'), g('second')]; };
  const tickWidgets = () => {
    wg.querySelectorAll('.sc-wclock').forEach(c => { let h, m, s2; try { [h, m, s2] = tzParts(c.dataset.tz); } catch (e) { const n = new Date(); [h, m, s2] = [n.getHours(), n.getMinutes(), n.getSeconds()]; } c.querySelector('.h').setAttribute('transform', `rotate(${(h % 12) * 30 + m / 2} 20 20)`); c.querySelector('.m').setAttribute('transform', `rotate(${m * 6} 20 20)`); c.querySelector('.s').setAttribute('transform', `rotate(${s2 * 6} 20 20)`); });
    const n = new Date(); wg.querySelector('.sc-wd-cal .d').textContent = n.getDate(); wg.querySelector('.sc-wd-cal .w').textContent = n.toLocaleDateString('en-GB', { weekday: 'long' }); wg.querySelector('.sc-wd-cal .m').textContent = n.toLocaleDateString('en-GB', { month: 'long' });
  };
  tickClock(); tickWidgets(); setInterval(tickClock, 10000); setInterval(tickWidgets, 1000);
  // dock: plain tiles with simple glyphs, no real app marks
  const DOCK = ['Finder', 'Safari: our websites', 'Messages: contact us', 'Mail: hello@cognexadigital.com', 'Photos: our ads', 'Music: play or pause', 'Calendar: book a call', 'Notes: our thinking', 'Settings: about us', 'Case studies', 'Trash: close all windows'];
  let di = 0;
  const g = (bg, svg) => { const k = di++; return `<button type="button" class="sc-dk" data-k="${k}" aria-label="${DOCK[k]}" title="${DOCK[k]}"><i style="background:${bg}">${svg}</i><b class="sc-dot"></b></button>`; };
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

  // three folders on the desktop. Hovering one makes its work pop up out of it; clicking opens it.
  const folders = root.querySelector('.sc-folders'), finder = root.querySelector('.sc-finder');
  /* the hover pop shows the three strongest pieces from each folder */
  const PICK = { ads: [1, 2, 14], motion: [1, 3, 4], web: [0, 1, 3], cases: [0, 2, 4] };
  const fanOf = c => (PICK[c.id] || [0, 1, 2]).map(i => c.items[i]).filter(Boolean).slice(0, 3);
  const CASES = C.findIndex(c => c.id === 'cases');
  const openCases = from => { if (CASES < 0) return; if (W.innerWidth < 820) { setTimeout(() => { location.href = '/case-studies/'; }, 120); return; } openFolder(CASES, from); };
  C.forEach((c, ci) => {
    if (c.id === 'cases') return; // case studies live on the external drive, not in a folder
    const fan = fanOf(c).map((it, k) => `<span class="sc-pk sc-pk-${c.id}" style="--k:${k - 1}"><img data-src="${thumbOf(c, it)}" alt=""></span>`).join('');
    const b = el('button', 'sc-fold', `<span class="sc-ficon"><span class="b"></span><span class="sc-pop" aria-hidden="true">${fan}</span><span class="f"></span></span><span class="sc-fname">${c.short}</span><small>${c.items.length} items</small>`);
    b.type = 'button'; b.setAttribute('aria-label', `Open the ${c.short} folder, ${c.items.length} items`);
    b.addEventListener('click', () => { if (c.id === 'cases' && W.innerWidth < 820) { setTimeout(() => { location.href = '/case-studies/'; }, 120); return; } if (W.innerWidth < 820) openGal(ci, 0, b); else openFolder(ci, b); });
    folders.appendChild(b);
  });
  /* Cognexa work screen: three cinematic tiles built from the work itself (no imitation desktop chrome) */
  (() => {
    const scr = root.querySelector('.sc-screen'); if (!scr || true) return; // work screen parked: the macOS desktop is the chosen design
    const ws = el('div', 'sc-ws'); const total = C.filter(c => c.id !== 'cases').reduce((a, c) => a + c.items.length, 0);
    ws.innerHTML = `<div class="sc-ws-top"><span class="sc-ws-brand">Cognexa <i>Work</i></span><span class="sc-ws-count">${total} pieces, three disciplines</span></div><div class="sc-ws-grid"></div>`;
    const grid = ws.querySelector('.sc-ws-grid');
    C.forEach((c, ci) => {
      if (c.id === 'cases') return;
      const t = el('button', 'sc-wt sc-wt-' + c.id); t.type = 'button'; t.setAttribute('aria-label', `Open ${c.short}, ${c.items.length} pieces`);
      let media = '';
      if (c.id === 'ads') { const pick = [1, 2, 14, 5, 9, 20].map(i => c.items[i]).filter(Boolean); media = `<span class="sc-wt-m sc-wt-fade">${pick.map((it, k) => `<img loading="lazy" decoding="async" src="${thumbOf(c, it)}" alt="" style="--k:${k}">`).join('')}</span>`; }
      else if (c.id === 'motion') { const it = c.items.find(x => /ai-ks-tortoise/.test(x.src)) || c.items[0]; media = `<span class="sc-wt-m"><img loading="lazy" decoding="async" src="${u(it.poster)}" alt=""><video muted loop playsinline preload="none" data-src="${u(it.src)}"></video></span>`; }
      else { const it = c.items[0]; media = `<span class="sc-wt-m sc-wt-page"><img loading="lazy" decoding="async" src="${u(it.web)}" alt=""></span>`; }
      t.innerHTML = `${media}<span class="sc-wt-shade"></span><span class="sc-wt-cap"><b>${c.short}</b><small>${c.items.length} pieces</small><em>Open <span aria-hidden="true">›</span></em></span>`;
      const v = t.querySelector('video');
      t.addEventListener('mouseenter', () => { t.classList.add('is-hot'); if (v && !reduce) { if (!v.src) v.src = v.dataset.src; const p = v.play(); if (p && p.then) p.then(() => t.classList.add('is-live')).catch(() => {}); } });
      t.addEventListener('mouseleave', () => { t.classList.remove('is-hot', 'is-live'); if (v) v.pause(); });
      t.addEventListener('click', () => { root.dataset.used = '1'; openGal(ci, 0, t); });
      grid.appendChild(t);
    });
    scr.appendChild(ws); root.classList.add('sc-ws-on');
  })();
  // the external drive: an icon on the desktop (top right, as macOS shows mounted drives), a tile in the phone grid, and the physical drive beside the MacBook
  if (false && CASES >= 0) { // case studies now live in their own section further down the homepage
    const n = C[CASES].items.length, glyph = '<span class="sc-dglyph" aria-hidden="true"><i></i></span>';
    const di = el('button', 'sc-dicon', `${glyph}<span class="sc-fname">Case studies</span><small>${n} projects</small>`);
    di.type = 'button'; di.setAttribute('aria-label', `Open the Case studies drive, ${n} projects`);
    di.addEventListener('click', () => openCases(di)); root.querySelector('.sc-screen').appendChild(di);
    const dt = el('button', 'sc-fold sc-drvf', `<span class="sc-ficon sc-dficon">${glyph}</span><span class="sc-fname">Case studies</span><small>${n} projects</small>`);
    dt.type = 'button'; dt.setAttribute('aria-label', `Open the Case studies drive, ${n} projects`);
    dt.addEventListener('click', () => openCases(dt)); folders.appendChild(dt);
    const hd = el('button', 'sc-hdd', '<svg class="sc-cable" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 34 C30 34 40 6 70 8 S96 20 100 22" fill="none"/></svg><span class="sc-hbody"><i class="sc-hled"></i></span><span class="sc-hlab">Case studies</span>');
    hd.type = 'button'; hd.setAttribute('aria-label', `Open the Case studies drive, ${n} projects`);
    hd.addEventListener('click', () => openCases(hd)); root.querySelector('.sc-mac').appendChild(hd);
  }
  // Finder window: shows one folder's work; any piece opens the gallery
  function openFolder(ci, from) {
    const c = C[ci];
    finder.innerHTML = `<div class="sc-fbar"><div class="sc-lights sc-wl"><button type="button" class="sc-fclose" aria-label="Close window"><i></i></button><button type="button" class="sc-fmin" aria-label="Minimise window"><i></i></button><button type="button" class="sc-fmax" aria-label="Maximise window"><i></i></button></div><div class="sc-ftitle">${c.name}<small>${c.items.length} items</small></div><div class="sc-hist"><button type="button" class="sc-back" aria-label="Back"><svg viewBox="0 0 16 16"><path d="M10 3L5 8l5 5"/></svg></button><button type="button" class="sc-fwd" aria-label="Forward"><svg viewBox="0 0 16 16"><path d="M6 3l5 5-5 5"/></svg></button></div><div class="sc-seg" role="group" aria-label="View"><button type="button" class="on" data-v="grid">Grid</button><button type="button" data-v="list">List</button></div><label class="sc-search"><svg viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5L14 14"/></svg><input type="search" placeholder="Search" aria-label="Search this folder"></label></div>
      <div class="sc-fbody"><nav class="sc-side" aria-label="Folders"><p>Favourites</p>${C.map((x, i) => `<button type="button" data-c="${i}" class="${i === ci ? 'on' : ''}"${i === ci ? ' aria-current="true"' : ''}><i></i>${x.short}</button>`).join('')}</nav>
      <div class="sc-fgrid${c.id === 'web' ? ' web' : c.id === 'motion' ? ' mo' : c.id === 'cases' ? ' cs' : ''}">${c.items.map((it, i) => `<button type="button" data-i="${i}" aria-label="Open ${c.short} ${i + 1} of ${c.items.length}"><span class="th"><img loading="lazy" src="${thumbOf(c, it)}" alt="">${c.id === 'motion' ? `<span class="pl">${ICON.play}</span>` : ''}</span><span>${c.id === 'web' || c.id === 'cases' ? it.title : (c.id === 'motion' ? 'Film ' : 'Ad ') + String(i + 1).padStart(2, '0')}</span></button>`).join('')}</div></div>`;
    finder.dataset.c = ci; finder.classList.add('on'); finder.removeAttribute('aria-hidden'); root.classList.add('folder-open');
    finder.querySelector('.sc-fclose').addEventListener('click', closeFolder);
    const grid = finder.querySelector('.sc-fgrid');
    finder.querySelectorAll('.sc-seg button').forEach(sb => sb.addEventListener('click', () => { finder.querySelectorAll('.sc-seg button').forEach(x => x.classList.toggle('on', x === sb)); grid.classList.toggle('list', sb.dataset.v === 'list'); }));
    finder.querySelector('.sc-search input').addEventListener('input', e => { const q = e.target.value.trim().toLowerCase(); grid.querySelectorAll('button[data-i]').forEach(x => { x.hidden = q && !x.textContent.toLowerCase().includes(q); }); });
    if (hist[hp] !== ci) { hist = hist.slice(0, hp + 1); hist.push(ci); hp = hist.length - 1; }
    finder.querySelector('.sc-back').disabled = hp <= 0; finder.querySelector('.sc-fwd').disabled = hp >= hist.length - 1;
    finder.querySelector('.sc-back').addEventListener('click', () => { if (hp > 0) openFolder(hist[--hp]); });
    finder.querySelector('.sc-fwd').addEventListener('click', () => { if (hp < hist.length - 1) openFolder(hist[++hp]); });
    finder.querySelector('.sc-fmin').addEventListener('click', minFolder);
    finder.querySelector('.sc-fmax').addEventListener('click', () => { finder.classList.toggle('max'); });
    finder.classList.remove('min'); openCi = ci; dockDot();
    finder.querySelector('.sc-side').addEventListener('click', e => { const x = e.target.closest('button[data-c]'); if (x) openFolder(+x.dataset.c); });
    finder.querySelector('.sc-fgrid').addEventListener('click', e => { const x = e.target.closest('button[data-i]'); if (!x) return; if (c.id === 'cases') { const it = c.items[+x.dataset.i]; setTimeout(() => { location.href = it.href; }, 120); return; } openGal(ci, +x.dataset.i, x); });
    lastFolder = from || lastFolder;
    setTimeout(() => { const f = finder.querySelector('.sc-fgrid button'); if (f) f.focus({ preventScroll: true }); }, 350);
  }
  let lastFolder = null;
  let openCi = -1, hist = [], hp = -1;
  function minFolder() { finder.classList.add('min'); finder.classList.remove('on'); root.classList.remove('folder-open'); dockDot(); }
  function restoreFolder() { if (openCi < 0) return openFolder(0); finder.classList.remove('min'); finder.classList.add('on'); root.classList.add('folder-open'); dockDot(); }
  function dockDot() { const f = root.querySelector('.sc-dk[data-k="0"]'); if (f) f.classList.toggle('run', finder.classList.contains('on') || finder.classList.contains('min')); }
  function closeFolder() { finder.classList.remove('min', 'max'); openCi = -1; setTimeout(dockDot, 0); finder.classList.remove('on'); finder.setAttribute('aria-hidden', 'true'); root.classList.remove('folder-open'); if (lastFolder) lastFolder.focus({ preventScroll: true }); }
  D.addEventListener('keydown', e => { if (e.key === 'Escape' && finder.classList.contains('on') && !gal.classList.contains('on')) closeFolder(); });

  /* load the folder previews when the section gets close, and bring the laptop in */
  let loaded = false;
  const loadScene = () => { if (loaded) return; loaded = true; root.querySelectorAll('img[data-src]').forEach(im => { im.src = im.dataset.src; }); };
  if ('IntersectionObserver' in W) {
    new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) loadScene(); }), { rootMargin: '900px 0px' }).observe(root);
    new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) root.classList.add('in'); }), { threshold: .25 }).observe(root.querySelector('.sc-mac'));
  } else { loadScene(); root.classList.add('in'); }
  if (reduce) root.classList.add('in');

  /* ---------------- gallery ---------------- */
  const gal = el('div', 'sc-gal'); gal.setAttribute('role', 'dialog'); gal.setAttribute('aria-modal', 'true'); gal.setAttribute('aria-label', 'Work gallery');
  gal.innerHTML = `<div class="sc-gal-bg"></div>
    <div class="sc-gal-top"><button type="button" class="sc-ib sc-glass sc-x" aria-label="Close gallery">${ICON.close}<span>Close</span></button>
      <div class="sc-tabs sc-glass" role="tablist" aria-label="Collections">${C.map((c, i) => c.id === 'cases' ? '' : `<button type="button" role="tab" data-c="${i}" aria-selected="false">${c.short}</button>`).join('')}</div>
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
    gal.querySelector('.sc-x').focus({ preventScroll: true });
  }
  function closeGal() {
    stage.querySelectorAll('video').forEach(v => v.pause()); stage.innerHTML = '';
    gal.classList.remove('on'); D.documentElement.style.overflow = '';
    if (D.fullscreenElement) D.exitFullscreen().catch(() => {});
    if (opener && opener.focus) opener.focus({ preventScroll: true });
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

  /* ---------------- music: "Opalescent" by Eugenio Mininni (Mixkit Stock Music Free License), loaded only when it plays ---------------- */
  const np = root.querySelector('.sc-np');
  let au = null, playing = false, wantMusic = true, inView = false, fade = 0;
  const VOL = 0.42;
  const fadeTo = (v, ms, done) => {
    cancelAnimationFrame(fade); const from = au.volume, t0 = performance.now();
    const f = now => { const k = Math.min(1, (now - t0) / ms); au.volume = Math.min(1, Math.max(0, from + (v - from) * k)); if (k < 1) fade = requestAnimationFrame(f); else if (done) done(); };
    fade = requestAnimationFrame(f);
  };
  function musicStart() {
    try {
      if (!au) { au = new Audio(u('/assets/audio/opalescent.mp3')); au.loop = true; au.preload = 'auto'; au.volume = 0; }
      const pr = au.play(); if (pr && pr.catch) pr.catch(() => { playing = false; np.classList.remove('on'); root.classList.remove('music-on'); musicDot(); });
      fadeTo(VOL, 1800);
      playing = true; np.classList.add('on'); root.classList.add('music-on'); np.setAttribute('aria-label', 'Pause music'); musicDot();
    } catch (e) {}
  }
  function musicStop(user) {
    if (user) wantMusic = false;
    if (au) fadeTo(0, 600, () => au.pause());
    playing = false; np.classList.remove('on'); root.classList.remove('music-on'); np.setAttribute('aria-label', 'Play music'); musicDot();
  }
  const musicToggle = () => { if (playing) musicStop(true); else { wantMusic = true; musicStart(); } };
  function musicDot() { const m = root.querySelector('.sc-dk[data-k="5"]'); if (m) m.classList.toggle('run', playing); }
  np.addEventListener('click', e => { e.stopPropagation(); musicToggle(); });
  // browsers only allow sound after a tap or key press: start on the first one while the desktop is on screen
  let unlocked = false;
  const kick = () => { if (inView && wantMusic && !playing && unlocked) musicStart(); };
  const unlock = () => { if (!unlocked) unlocked = true; kick(); };
  ['pointerdown', 'keydown', 'touchend'].forEach(ev => D.addEventListener(ev, unlock, { passive: true }));
  if ('IntersectionObserver' in W) new IntersectionObserver(es => es.forEach(e => { inView = e.isIntersecting; if (inView) { tickClock(); kick(); } else if (playing) musicStop(false); }), { threshold: .3 }).observe(root.querySelector('.sc-mac'));

  /* ---------------- right-click on the desktop ---------------- */
  const ctx = el('div', 'sc-ctx'); ctx.setAttribute('role', 'menu'); screen.appendChild(ctx);
  const CTX = [['New Folder', null], ['Get Info', () => go('/about/')], ['Change Wallpaper…', null], 0, ['Book a Call…', () => go('/contact/')], ['Read Our Thinking', () => go('/thinking/')], 0, ['Use Stacks', null], ['Sort By', null, true], ['Clean Up', () => { root.querySelectorAll('.sc-fold').forEach((f, i) => { f.animate([{ transform: 'scale(.9)' }, { transform: 'none' }], { duration: 300, delay: i * 60, easing: 'cubic-bezier(.3,1.5,.5,1)' }); }); }], ['Show View Options', null]];
  ctx.innerHTML = CTX.map((x, i) => x === 0 ? '<hr>' : `<button type="button" role="menuitem" data-i="${i}"${x[1] ? '' : ' disabled'}>${x[0]}${x[2] ? '<span>›</span>' : ''}</button>`).join('');
  const hideCtx = () => ctx.classList.remove('on');
  screen.addEventListener('contextmenu', e => {
    if (e.target.closest('.sc-finder, .sc-dock, .sc-menu')) return;
    e.preventDefault(); const r = screen.getBoundingClientRect();
    ctx.classList.add('on'); const w = ctx.offsetWidth, h = ctx.offsetHeight;
    ctx.style.left = Math.min(e.clientX - r.left, r.width - w - 6) + 'px'; ctx.style.top = Math.min(e.clientY - r.top, r.height - h - 6) + 'px';
  });
  ctx.addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (!b || b.disabled) return; hideCtx(); CTX[+b.dataset.i][1](); });
  D.addEventListener('pointerdown', e => { if (!e.target.closest('.sc-ctx')) hideCtx(); });
  D.addEventListener('keydown', e => { if (e.key === 'Escape') hideCtx(); });


  /* ---------------- dock magnification ---------------- */
  const dock = root.querySelector('.sc-dock');
  if (W.matchMedia('(hover: hover)').matches && !reduce) {
    dock.addEventListener('mousemove', e => { dock.querySelectorAll('.sc-dk').forEach(b => { const r = b.getBoundingClientRect(), d = Math.abs(e.clientX - (r.left + r.width / 2)) / r.width; b.style.setProperty('--mag', Math.max(0, 1 - d / 2.2).toFixed(3)); }); });
    dock.addEventListener('mouseleave', () => dock.querySelectorAll('.sc-dk').forEach(b => b.style.setProperty('--mag', 0)));
  }

  /* ---------------- dock: every icon does something real ---------------- */
  const go = href => setTimeout(() => { location.href = href; }, 140);
  const idx = id => C.findIndex(c => c.id === id);
  root.querySelector('.sc-dock').addEventListener('click', e => {
    const b = e.target.closest('.sc-dk'); if (!b) return;
    b.classList.remove('bounce'); void b.offsetWidth; b.classList.add('bounce');
    const k = +b.dataset.k, small = W.innerWidth < 820;
    const folder = id => { const i = idx(id); if (i < 0) return; if (id === 'cases' && small) return go('/case-studies/'); small ? openGal(i, 0, b) : openFolder(i, b); };
    if (k === 0) return finder.classList.contains('min') ? restoreFolder() : (finder.classList.contains('on') ? minFolder() : folder(C[0].id));
    if (k === 1) return folder('web');
    if (k === 2) return go('/contact/');
    if (k === 3) return go('mailto:hello@cognexadigital.com');
    if (k === 4) { const i = idx('ads'); return i >= 0 && openGal(i, 0, b); }
    if (k === 5) return musicToggle();
    if (k === 6) return go('/contact/');
    if (k === 7) return go('/thinking/');
    if (k === 8) return go('/about/');
    if (k === 9) return folder('cases');
    if (k === 10) { if (gal.classList.contains('on')) closeGal(); return closeFolder(); }
  });
})();
