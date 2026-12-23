(() => {
  const d = document, w = window;
  const reduce = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  d.documentElement.classList.add('js');
  let hdr, bar, parEls = [], meters = [], lastY = w.scrollY, ticking = false, booted = false;

  function onScroll() {
    const y = w.scrollY;
    if (hdr) {
      hdr.classList.toggle('is-scrolled', y > 8);
      const menuOpen = d.body.classList.contains('menu-open');
      if (!menuOpen) hdr.classList.toggle('is-hidden', y > lastY && y > 320);
    }
    lastY = y;
    if (bar) {
      const max = d.documentElement.scrollHeight - w.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
    }
    if (!reduce && w.innerWidth > 760) {
      const vh = w.innerHeight;
      for (const el of parEls) {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) continue;
        const sp = parseFloat(el.dataset.par) || 0.08;
        const c = (r.top + r.height / 2 - vh / 2);
        el.style.transform = `translate3d(0,${(-c * sp).toFixed(1)}px,0)`;
      }
    }
    for (const m of meters) {
      const t = d.querySelector(m.dataset.meter);
      if (!t) continue;
      const r = t.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (w.innerHeight * 0.6 - r.top) / r.height));
      m.style.setProperty('--p', p.toFixed(3));
    }
    ticking = false;
  }
  function boot() {
    if (booted) return; booted = true;
    w.addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
    w.addEventListener('resize', onScroll);
    d.addEventListener('keydown', e => { if (e.key === 'Escape') d.body.classList.remove('menu-open'); });
  }

  function init() {
  boot();
  d.body.classList.remove('menu-open');
  hdr = d.querySelector('.hdr'); bar = d.querySelector('.progress');
  parEls = [...d.querySelectorAll('[data-par]')]; meters = [...d.querySelectorAll('[data-meter]')];
  onScroll();

  /* ---------- mobile menu ---------- */
  const burger = d.querySelector('.burger');
  if (burger) {
    burger.addEventListener('click', () => {
      const open = d.body.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded', open);
      hdr && hdr.classList.remove('is-hidden');
      d.querySelectorAll('.mmenu a').forEach((a, i) => a.style.transitionDelay = open ? `${0.15 + i * 0.05}s` : '0s');
    });
    d.querySelectorAll('.mmenu a').forEach(a => a.addEventListener('click', () => d.body.classList.remove('menu-open')));
  }

  /* ---------- unit chart dots (1000 visitors, 28 converted) ---------- */
  d.querySelectorAll('.unit-dots').forEach(box => {
    const n = +box.dataset.n || 1000, hits = +box.dataset.hits || 28;
    let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    const hitSet = new Set(); while (hitSet.size < hits) hitSet.add(Math.floor(rnd() * n));
    const frag = d.createDocumentFragment();
    for (let i = 0; i < n; i++) {
      const el = d.createElement('i');
      if (hitSet.has(i)) el.className = 'hit';
      el.style.transitionDelay = `${(i % 50) * 12 + Math.floor(i / 50) * 14}ms`;
      frag.appendChild(el);
    }
    box.appendChild(frag);
  });

  /* ---------- count up ---------- */
  function countUp(el) {
    if (el.dataset.done) return; el.dataset.done = 1;
    const to = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0);
    const pre = el.dataset.pre || '', suf = el.dataset.suf || '';
    if (reduce) { el.textContent = pre + to.toFixed(dec) + suf; return; }
    const dur = 1600, t0 = performance.now();
    const step = t => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = pre + (to * e).toFixed(dec) + suf;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver(entries => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      const el = en.target;
      el.classList.add('is-in');
      el.querySelectorAll('[data-count]').forEach(countUp);
      if (el.hasAttribute('data-count')) countUp(el);
      io.unobserve(el);
    }
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
  d.querySelectorAll('.io,.rv,.rv-l,.rv-img,.mask,[data-count]').forEach(el => io.observe(el));

  /* ---------- focus line in question pairs ---------- */
  const pairs = [...d.querySelectorAll('.pair')];
  if (pairs.length) {
    const pio = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('is-focus', e.isIntersecting)), { rootMargin: '-45% 0px -45% 0px' });
    pairs.forEach(p => pio.observe(p));
  }

  /* ---------- brief chooser ---------- */
  d.querySelectorAll('[data-chooser]').forEach(root => {
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    const views = [...root.querySelectorAll('.cview')];
    const select = i => {
      tabs.forEach((t, j) => { t.setAttribute('aria-selected', i === j); t.tabIndex = i === j ? 0 : -1; });
      views.forEach((v, j) => { v.classList.toggle('is-active', i === j); v.setAttribute('aria-hidden', i !== j); });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(i));
      t.addEventListener('keydown', e => {
        if (['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
          e.preventDefault();
          const n = (i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + tabs.length) % tabs.length;
          tabs[n].focus(); select(n);
        }
      });
    });
    root.querySelectorAll('.copt').forEach(o => o.addEventListener('click', () => {
      const on = o.getAttribute('aria-pressed') !== 'true';
      o.setAttribute('aria-pressed', on);
    }));
  });

  /* ---------- single-select toggle groups ---------- */
  d.querySelectorAll('[data-group]').forEach(g => {
    const btns = [...g.querySelectorAll('button')];
    btns.forEach(b => b.addEventListener('click', () => {
      btns.forEach(x => x.setAttribute('aria-pressed', x === b));
      const target = g.dataset.target && d.querySelector(g.dataset.target);
      if (target) target.value = b.dataset.value || b.textContent.trim();
      if (g.dataset.tz) {
        const tz = d.querySelector(g.dataset.tz);
        if (tz) tz.textContent = b.dataset.tz;
      }
      g.dispatchEvent(new CustomEvent('pick', { detail: b.dataset.value || b.textContent.trim() }));
    }));
  });

  /* ---------- filters (services hub cases, thinking articles) ---------- */
  d.querySelectorAll('[data-filter]').forEach(g => {
    const items = [...d.querySelectorAll(g.dataset.filter)];
    const mode = g.dataset.mode || 'dim';
    g.addEventListener('pick', e => {
      const v = e.detail;
      items.forEach(it => {
        const tags = (it.dataset.tags || '').split('|');
        const show = v === 'All' || tags.includes(v);
        it.classList.toggle(mode === 'hide' ? 'is-hide' : 'is-dim', !show);
      });
    });
  });

  /* ---------- FAQ smooth open ---------- */
  d.querySelectorAll('.faq details').forEach(det => {
    const sum = det.querySelector('summary'), ans = det.querySelector('.ans');
    if (!ans || reduce) return;
    sum.addEventListener('click', e => {
      e.preventDefault();
      if (det.open) {
        ans.style.height = ans.scrollHeight + 'px';
        requestAnimationFrame(() => { ans.style.height = '0px'; });
        ans.addEventListener('transitionend', () => { det.open = false; ans.style.height = ''; }, { once: true });
      } else {
        det.open = true;
        const h = ans.scrollHeight; ans.style.height = '0px';
        requestAnimationFrame(() => { ans.style.height = h + 'px'; });
        ans.addEventListener('transitionend', () => { ans.style.height = ''; }, { once: true });
      }
    });
  });

  /* ---------- article TOC ---------- */
  const tocLinks = [...d.querySelectorAll('.toc a')];
  if (tocLinks.length) {
    const map = new Map(tocLinks.map(a => [a.getAttribute('href').slice(1), a]));
    const tio = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { tocLinks.forEach(a => a.classList.remove('on')); map.get(e.target.id)?.classList.add('on'); }
    }), { rootMargin: '-20% 0px -70% 0px' });
    map.forEach((_, id) => { const s = d.getElementById(id); s && tio.observe(s); });
  }

  /* ---------- booking form (Netlify Forms via fetch) ---------- */
  d.querySelectorAll('form[data-netlify]').forEach(f => {
    f.addEventListener('submit', e => {
      e.preventDefault();
      const ok = f.parentElement.querySelector('.form-ok');
      const btn = f.querySelector('[type="submit"]');
      btn && (btn.disabled = true);
      (() => { const o = { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(f)).toString() }; return fetch('/api/form', o).then(r => r.status === 404 ? fetch('/', o) : r); })()   // AWS endpoint; Netlify Forms while still on Netlify
        .then(r => { if (!r.ok) throw 0; f.style.display = 'none'; ok && ok.classList.add('on');
          /* GA4: a sent brief is a lead; the newsletter and the emailed tool results are sign-ups (mark generate_lead as a key event in GA4) */
          try { const n = f.getAttribute('name') || ''; w.gtag && w.gtag('event', ['newsletter', 'check-result', 'scorer-result'].includes(n) ? 'sign_up' : 'generate_lead', { form_name: n, page_path: location.pathname }); } catch (x) { /* analytics only */ } })
        .catch(() => { btn && (btn.disabled = false); let m = f.querySelector('.form-err'); if (!m) { m = d.createElement('p'); m.className = 'form-err'; m.setAttribute('role', 'alert'); f.appendChild(m); } m.textContent = f.closest('[data-er]') ? 'That did not send. Check your connection and try again, or email hello@cognexadigital.com.' : 'That did not send. Check your connection and try again, or call us on the number below.'; });
    });
  });

  /* ---------- year ---------- */
  d.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
  }
  w.CX = { init };
  if (!w.CX_MANUAL) { if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init(); }
})();

/* nav dropdowns + mobile accordion (bound per page load) */
(() => {
  const w = window, d = document;
  function bindNav() {
    const hdr = d.querySelector('.hdr'); if (!hdr || hdr.dataset.ddBound) return; hdr.dataset.ddBound = 1;
    const wraps = [...hdr.querySelectorAll('[data-dd]')];
    let t;
    const close = () => { wraps.forEach(x => { x.classList.remove('open'); x.querySelector('.ddt').setAttribute('aria-expanded', 'false'); }); hdr.classList.remove('dd-open'); };
    const open = (x) => { clearTimeout(t); wraps.forEach(y => { if (y !== x) { y.classList.remove('open'); y.querySelector('.ddt').setAttribute('aria-expanded', 'false'); } }); x.classList.add('open'); x.querySelector('.ddt').setAttribute('aria-expanded', 'true'); hdr.classList.add('dd-open'); };
    wraps.forEach(x => {
      x.addEventListener('mouseenter', () => open(x));
      x.addEventListener('mouseleave', () => { t = setTimeout(close, 180); });
      x.addEventListener('focusin', () => open(x));
      x.addEventListener('focusout', e => { if (!x.contains(e.relatedTarget)) t = setTimeout(close, 120); });
      x.querySelectorAll('.ddp a').forEach(a => a.addEventListener('click', close));
    });
    d.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    hdr.querySelector('.dd-dim')?.addEventListener('click', close);
    d.querySelectorAll('.mmenu [data-acc]').forEach(row => {
      const b = row.querySelector('.mrow-h');
      b.addEventListener('click', () => { const o = row.classList.toggle('open'); b.setAttribute('aria-expanded', o); });
    });
  }
  const orig = w.CX && w.CX.init;
  if (w.CX) w.CX.init = function () { orig && orig(); bindNav(); };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', bindNav); else bindNav();
})();

/* ---------- symptom builder, clickable table rows, hesitation check ---------- */
(function () {
  const w = window, d = document;
  function bind() {
    d.querySelectorAll('form[data-symptoms]:not([data-b])').forEach(f => {
      f.dataset.b = 1;
      const btn = f.querySelector('button[type=submit]'), cnt = f.querySelector('.sym-count');
      const upd = () => { const n = f.querySelectorAll('input:checked').length; btn.disabled = !n; cnt.textContent = n ? `${n} symptom${n > 1 ? 's' : ''} ticked. We add ${n > 1 ? 'them' : 'it'} to your brief.` : 'Tick at least one symptom.'; f.querySelectorAll('.map-r').forEach(r => r.classList.toggle('on', r.querySelector('input').checked)); };
      f.addEventListener('change', upd);
      f.querySelectorAll('.schip').forEach(a => a.addEventListener('click', e => e.stopPropagation()));
      upd();
    });
    d.querySelectorAll('tr[data-href]:not([data-b])').forEach(tr => { tr.dataset.b = 1; tr.addEventListener('click', e => { if (!e.target.closest('a')) location.href = tr.dataset.href; }); });
    const f = d.querySelector('form[data-check]:not([data-b])');
    if (!f || !w.CX_CHECK) return;
    f.dataset.b = 1;
    const C = w.CX_CHECK, qs = [...f.querySelectorAll('.chk-q')], res = f.querySelector('.chk-res'), bar = f.querySelector('.chk-bar i');
    let cur = 0;
    const show = i => { cur = i; qs.forEach((q, j) => q.classList.toggle('on', j === i)); res.hidden = i < qs.length; bar.style.width = `${(Math.min(i, qs.length) / qs.length) * 100}%`; const q = qs[i]; if (q) (q.querySelector('input:checked') || q.querySelector('input')).focus({ preventScroll: true }); };
    f.addEventListener('change', e => { if (e.target.type === 'radio') setTimeout(() => cur < qs.length - 1 ? show(cur + 1) : finish(), 220); });
    f.querySelectorAll('[data-back]').forEach(b => b.addEventListener('click', () => show(cur - 1)));
    f.querySelector('[data-restart]').addEventListener('click', () => { f.reset(); show(0); w.cxResult && w.cxResult('check-result', ''); });
    function finish() {
      const sc = { trust: 0, choice: 0, effort: 0, loss: 0, habit: 0 }, ans = [];
      let ind = '', pace = 'audit';
      qs.forEach(q => { const i = q.querySelector('input:checked'); if (!i) return; const o = JSON.parse(i.dataset.sc || '{}'); for (const k in o) sc[k] += o[k]; if (i.dataset.ind !== undefined) ind = i.dataset.ind; if (i.dataset.pace) pace = i.dataset.pace; ans.push(q.querySelector('legend').lastChild.textContent + ' ' + i.nextElementSibling.textContent); });
      const top = Object.keys(sc).sort((a, b) => sc[b] - sc[a])[0], L = C.L[top];
      const $ = k => res.querySelector(`[data-r=${k}]`);
      $('t').textContent = `Most likely: ${L[0].toLowerCase()}.`;
      $('p').textContent = L[1];
      $('moves').innerHTML = L[2].map(m => `<li>${m}</li>`).join('');
      $('pace').textContent = C.P[pace];
      $('links').innerHTML = (ind ? `<a href="/industries/${ind}/">The ${C.I[ind]} playbook →</a>` : '') + `<a href="/services/${L[3][0]}/">${L[3][1]} →</a><a href="/services/${L[4][0]}/">${L[4][1]} →</a>`;
      const brief = `Hesitation check result: ${L[0]}.\n` + ans.map(a => '- ' + a).join('\n');
      $('cta').href = '/contact/?brief=' + encodeURIComponent(brief);
      /* plain-text copy of what is on screen, for the "Email me my result" form */
      const sum = `Hesitation check result: most likely ${L[0].toLowerCase()}.\n${L[1]}\n\nThree first moves:\n${L[2].map((m, i) => `${i + 1}. ${m}`).join('\n')}\n\nWhere we would start: ${C.P[pace]}${ind ? `\nIndustry: ${C.I[ind]}` : ''}\n\nAnswers:\n${ans.map(a => '- ' + a).join('\n')}`;
      w.cxResult && w.cxResult('check-result', sum);
      try { if (typeof window.gtag === 'function') window.gtag('event', 'hesitation_check', { lever: top, industry: ind, pace: pace }); } catch (e) { /* analytics only */ }
      show(qs.length);
      res.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
  const orig = w.CX && w.CX.init;
  if (w.CX) w.CX.init = function () { orig && orig(); bind(); };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', bind); else bind();
})();

/* ---------- free tools: "Email me my result", copy buttons, fit call clicks ---------- */
(function () {
  const w = window, d = document;
  /* show (text) or hide ('') the email form under a tool result; the form posts through the data-netlify handler above */
  w.cxResult = function (name, text) {
    const f = d.querySelector(`form[name="${name}"]`), box = f && f.closest('[data-er]');
    if (!box) return;
    f.elements.result.value = text || '';
    f.elements.page.value = location.pathname;
    if (text) {
      f.style.display = '';
      const b = f.querySelector('[type="submit"]'); b && (b.disabled = false);
      const m = f.querySelector('.form-err'); m && m.remove();
      const ok = box.querySelector('.form-ok'); ok && ok.classList.remove('on');
    }
    box.hidden = !text;
  };
  d.addEventListener('click', e => {
    const t = e.target.closest ? e.target : e.target.parentElement;
    /* copy buttons: <button data-copy="#id"> copies the value or text of #id */
    const c = t && t.closest('[data-copy]');
    if (c) {
      const src = d.querySelector(c.dataset.copy); if (!src) return;
      const v = 'value' in src ? src.value : src.textContent, label = c.dataset.label || (c.dataset.label = c.textContent);
      const done = () => { c.textContent = 'Copied'; setTimeout(() => { c.textContent = label; }, 1800); };
      const old = () => { src.select && src.select(); try { d.execCommand('copy'); done(); } catch (x) { /* text stays selected for a manual copy */ } };
      if (navigator.clipboard && w.isSecureContext) navigator.clipboard.writeText(v).then(done, old); else old();
      return;
    }
    /* GA4: clicks on any link to the fit call form (gtag does nothing without analytics consent) */
    const a = t && t.closest('a[href^="/contact/"]');
    if (a) { try { w.gtag && w.gtag('event', 'cta_click', { page_path: location.pathname, link_text: a.textContent.replace(/\s+/g, ' ').trim().slice(0, 100) }); } catch (x) { /* analytics only */ } }
  });
})();

/* ---------- remember where a visitor came from, for the lead record ---------- */
(function () {
  try {
    const k = 'cx-src';
    /* only with analytics consent: this stores the landing page and referring site for the visit (PECR) */
    const ok = (() => { try { return localStorage.getItem('cx-consent') === 'yes'; } catch (e) { return false; } })();
    if (ok && !sessionStorage.getItem(k)) sessionStorage.setItem(k, JSON.stringify({ landing: location.pathname + location.search, ref: document.referrer || '' }));
    if (!ok) sessionStorage.removeItem(k);
    const fill = () => document.querySelectorAll('input[name=referrer]').forEach(i => { const v = JSON.parse(sessionStorage.getItem(k) || '{}'); i.value = `landing: ${v.landing || ''} · referrer: ${v.ref || 'direct'} · form page: ${location.pathname}`; });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fill); else fill();
    const orig = window.CX && window.CX.init; if (window.CX) window.CX.init = function () { orig && orig(); fill(); };
  } catch (e) { /* storage blocked: the lead is still sent */ }
})();

/* ---------- premium layer: header state, video facades, mobile collapse, sticky CTA ---------- */
(function () {
  const w = window, d = document;
  function bind() {
    const hdr = d.querySelector('.hdr');
    let lastY = w.scrollY; const onS = () => { const y = w.scrollY, up = y < lastY - 4, down = y > lastY + 4; hdr && hdr.classList.toggle('scrolled', y > 8); const m = d.querySelector('.mcta'); if (m && (up || down || y < 480)) { const f = d.querySelector('.ftr'); const nearEnd = f && f.getBoundingClientRect().top < w.innerHeight; m.classList.toggle('on', y > 480 && up && !nearEnd && !d.body.classList.contains('menu-open')); } if (up || down) lastY = y; };
    w.addEventListener('scroll', onS, { passive: true }); onS();
    d.querySelectorAll('.vfacade:not([data-b])').forEach(b => { b.dataset.b = 1; b.addEventListener('click', () => { const f = d.createElement('iframe'); f.src = b.dataset.embed; f.title = b.getAttribute('aria-label') || 'Video'; f.allow = 'autoplay; fullscreen; picture-in-picture'; f.allowFullscreen = true; f.loading = 'lazy'; b.replaceWith(f); }); });
    d.querySelectorAll('[data-mcollapse]:not([data-b])').forEach(c => {
      c.dataset.b = 1;
      const n = +c.dataset.mcollapse || 3, sel = c.dataset.mcSel;
      const items = sel ? [...c.querySelectorAll(sel)] : [...c.children];
      if (items.length <= n) return;
      items.forEach((it, i) => { if (i >= n) { it.classList.add('mc-hide'); let s = it.previousElementSibling; if (s && s.matches('.flow,.sep')) s.classList.add('mc-hide'); } });
      const b = d.createElement('button'); b.type = 'button'; b.className = 'mc-more';
      const lbl = () => (c.classList.contains('open') ? 'Show less' : `Show all ${items.length}`);
      b.textContent = lbl(); b.setAttribute('aria-expanded', 'false');
      b.addEventListener('click', () => { c.classList.toggle('open'); b.textContent = lbl(); b.setAttribute('aria-expanded', c.classList.contains('open')); });
      c.after(b);
    });
  }
  const orig = w.CX && w.CX.init;
  if (w.CX) w.CX.init = function () { orig && orig(); bind(); };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', bind); else bind();
})();

/* ---------- homepage hero sequence + film dialog ---------- */
(function () {
  const w = window, d = document;
  function bind() {
    const hs = d.querySelector('[data-hero-slides]:not([data-b])');
    if (hs) {
      hs.dataset.b = 1;
      const slides = [...hs.querySelectorAll('.hs-s')], dots = [...hs.querySelectorAll('.hs-dots button')];
      const reduce = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const DUR = (i) => (i === 0 ? 7000 : 5200);
      let i = 0, timer = 0, paused = reduce, visible = true, left = DUR(0), started = Date.now();
      const show = (n) => {
        i = (n + dots.length) % dots.length;
        slides.forEach((s, k) => { const on = k === i - 1; s.classList.toggle('on', on); s.setAttribute('aria-hidden', String(!on)); s.tabIndex = on ? 0 : -1; });
        dots.forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.classList.toggle('done', k < i); const f = b.querySelector('i'); f.style.setProperty('--dur', DUR(k) + 'ms'); if (k === i) { f.style.animation = 'none'; void f.offsetWidth; f.style.animation = ''; } });
        left = DUR(i); schedule();
      };
      const schedule = () => { clearTimeout(timer); if (paused || !visible) return; started = Date.now(); timer = setTimeout(() => show(i + 1), left); };
      const pause = (p) => { if (p) { clearTimeout(timer); left = Math.max(400, left - (Date.now() - started)); } paused = p; hs.classList.toggle('paused', p); hs.querySelector('.hs-pause').setAttribute('aria-pressed', String(p)); hs.querySelector('.hs-pause').setAttribute('aria-label', p ? 'Play the slideshow' : 'Pause the slideshow'); if (!p) schedule(); };
      dots.forEach((b, k) => b.addEventListener('click', () => show(k)));
      hs.querySelector('.hs-pause').addEventListener('click', () => pause(!paused));
      new IntersectionObserver(([e]) => { const v = e.isIntersecting; if (v === visible) return; if (!v) { clearTimeout(timer); left = Math.max(400, left - (Date.now() - started)); } visible = v; if (v) schedule(); }).observe(hs);
      d.addEventListener('visibilitychange', () => { if (d.hidden) pause(true); });
      if (reduce) hs.classList.add('paused');
      show(0);
    }
    d.querySelectorAll('[data-film]:not([data-b])').forEach(btn => {
      btn.dataset.b = 1;
      const dlg = d.querySelector('.film-dlg'); if (!dlg) return;
      const v = dlg.querySelector('video');
      btn.addEventListener('click', () => { const hs = d.querySelector('[data-hero-slides]'); hs && hs.querySelector('.hs-pause') && !hs.classList.contains('paused') && hs.querySelector('.hs-pause').click(); dlg.showModal(); v.currentTime = 0; v.play().catch(() => {}); });
      const close = () => { v.pause(); dlg.close(); };
      dlg.querySelector('.film-x').addEventListener('click', close);
      dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
      dlg.addEventListener('close', () => v.pause());
    });
  }
  const orig = w.CX && w.CX.init;
  if (w.CX) w.CX.init = function () { orig && orig(); bind(); };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', bind); else bind();
})();

/* ---------- brand film facade (end of homepage) ---------- */
(function () {
  const w = window, d = document;
  function bind() {
    d.querySelectorAll('[data-cbf]:not([data-b])').forEach(st => {
      st.dataset.b = 1;
      const v = st.querySelector('video'), btn = st.querySelector('.cbf-facade');
      btn.addEventListener('click', () => { st.classList.add('playing'); v.controls = true; v.muted = false; v.play().catch(() => { v.controls = true; }); });
      v.addEventListener('ended', () => { st.classList.remove('playing'); v.controls = false; v.load(); });
    });
  }
  const orig = w.CX && w.CX.init;
  if (w.CX) w.CX.init = function () { orig && orig(); bind(); };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', bind); else bind();
})();

/* ---------- precise markers: reveal when in view ---------- */
(function () {
  const d = document, w = window;
  function bind() {
    const ms = d.querySelectorAll('.mk:not([data-b])'); if (!ms.length) return;
    const io = 'IntersectionObserver' in w ? new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { threshold: 0, rootMargin: '0px 0px -15% 0px' }) : null;
    ms.forEach(m => { m.dataset.b = 1; io ? io.observe(m) : m.classList.add('on'); });
  }
  const orig = w.CX && w.CX.init;
  if (w.CX) w.CX.init = function () { orig && orig(); bind(); };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', bind); else bind();
})();

/* ================= scroll motion engine (one rAF loop, scrubbed by scroll position) ================= */
(function () {
  const w = window, d = document;
  const reduce = w.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  let items = [];
  function prog(el, start, end) { const r = el.getBoundingClientRect(), h = innerHeight; return clamp((h * start - r.top) / (h * (start - end) + r.height * 0)); }
  function splitWords(el) {
    if (el.dataset.split) return; el.dataset.split = 1;
    const walk = (n) => { [...n.childNodes].forEach(c => { if (c.nodeType === 3) { const f = d.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(t => { if (!t) return; if (/^\s+$/.test(t)) f.append(t); else { const s = d.createElement('span'); s.className = 'w'; s.textContent = t; f.append(s); } }); c.replaceWith(f); } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c); }); };
    walk(el);
  }
  function bind() {
    items = [];
    if (reduce.matches) return;
    const desk = innerWidth > 760;
    d.querySelectorAll('[data-words]').forEach(el => { splitWords(el); const ws = [...el.querySelectorAll('.w')]; items.push(() => { const p = clamp((innerHeight * .92 - el.getBoundingClientRect().top) / (innerHeight * .5)); ws.forEach((s, i) => s.style.setProperty('--o', (.16 + .84 * clamp(p * ws.length - i)).toFixed(3))); }); });
    const tp = d.querySelector('[data-ribbon]');
    if (tp) items.push(() => { const r = tp.closest('.ribbon').getBoundingClientRect(); const p = (innerHeight - r.top) / (innerHeight + r.height); tp.setAttribute('startOffset', (8 - 70 * p).toFixed(2) + '%'); });
    d.querySelectorAll('.itile, .ocell').forEach((el, i) => { el.classList.add('settle'); const dir = i % 2 ? 1 : -1, rot = dir * (7 + (i % 3) * 3), off = 160 + (i % 3) * 70, sx = dir * (30 + (i % 4) * 20); items.push(() => { const p = ease(clamp((innerHeight * 1.02 - el.getBoundingClientRect().top) / (innerHeight * .55))); el.style.setProperty('--sy', ((1 - p) * off).toFixed(1) + 'px'); el.style.setProperty('--sx', ((1 - p) * sx).toFixed(1) + 'px'); el.style.setProperty('--sr', ((1 - p) * rot).toFixed(2) + 'deg'); }); });
    const mk = d.querySelector('[data-mark]');
    if (mk) { const ls = [...mk.children]; items.push(() => { const p = clamp((innerHeight - mk.getBoundingClientRect().top) / (mk.offsetHeight * 1.6)); ls.forEach((s, i) => s.style.setProperty('--my', ((1 - ease(clamp(p * 1.6 - i * .09))) * 100).toFixed(1) + '%')); }); }
    tick();
  }
  let raf = 0; function tick() { raf = 0; items.forEach(f => f()); }
  const req = () => { if (!raf) raf = requestAnimationFrame(tick); };
  w.addEventListener('scroll', req, { passive: true }); w.addEventListener('resize', () => { bind(); });
  const orig = w.CX && w.CX.init;
  if (w.CX) w.CX.init = function () { orig && orig(); bind(); };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', bind); else bind();
})();

/* ================= bolder scroll scenes: smooth scroll, hero shrink, pinned expand ================= */
(function () {
  const w = window, d = document;
  const reduce = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  if (reduce) return;
  let lenis = null;
  if (w.Lenis && w.matchMedia('(pointer: fine)').matches && !w.CX_MANUAL) {
    lenis = new w.Lenis({ lerp: 0.085, smoothWheel: true, anchors: true });
    const loop = (t) => { lenis.raf(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
    d.documentElement.classList.add('smooth');
  }
  let fns = [];
  function bind() {
    fns = [];
    const desk = innerWidth > 1024;
    const hx = d.querySelector('.hx-bg');
    if (hx) fns.push(() => { const p = clamp(scrollY / innerHeight); hx.style.setProperty('--hz', (1.06 + .1 * p).toFixed(4)); hx.style.setProperty('--hy', (p * 90).toFixed(1) + 'px'); });
    const hp = d.querySelector('.h-hero-photo');
    if (hp && desk) fns.push(() => { const p = ease(clamp(scrollY / (innerHeight * .8))); hp.style.setProperty('--hs', (1 - .08 * p).toFixed(4)); hp.style.setProperty('--hr', (p * 36).toFixed(1) + 'px'); hp.classList.add('shrink'); });
    const px = d.querySelector('.pin-x');
    if (px && desk) {
      px.classList.add('on'); const ww = px.querySelector('.wherewhy'), im = ww.querySelector('img'), st = ww.querySelector('.stmt'), mk = ww.querySelectorAll('.mk, .mk-g');
      fns.push(() => {
        const r = px.getBoundingClientRect(); const p = clamp(-r.top / (r.height - innerHeight));
        const e = ease(clamp(p / .62));
        ww.style.clipPath = `inset(${(24 * (1 - e)).toFixed(2)}% ${(31 * (1 - e)).toFixed(2)}% round ${(32 * (1 - e)).toFixed(1)}px)`;
        im.style.transform = `scale(${(1.28 - .28 * e).toFixed(4)})`;
        const t = clamp((p - .5) / .25); st.style.opacity = t; st.style.transform = `translateY(${(40 * (1 - t)).toFixed(1)}px)`;
        mk.forEach(m => { m.style.opacity = clamp((p - .62) / .15); });
      });
    }
    tick();
  }
  let raf = 0; const tick = () => { raf = 0; fns.forEach(f => f()); }; const req = () => { if (!raf) raf = requestAnimationFrame(tick); };
  if (lenis) lenis.on('scroll', req); w.addEventListener('scroll', req, { passive: true }); w.addEventListener('resize', bind);
  const orig = w.CX && w.CX.init; if (w.CX) w.CX.init = function () { orig && orig(); bind(); };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', bind); else bind();
})();

/* ================= hero v3 + second-fold interactions ================= */
(function () {
  const w = window, d = document;
  const reduce = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  function maskWords(el) {
    if (el.dataset.mk) return; el.dataset.mk = 1; let n = 0;
    const walk = (node) => [...node.childNodes].forEach(c => {
      if (c.nodeType === 3) { const f = d.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(t => { if (!t) return; if (/^\s+$/.test(t)) { f.append(t); return; } const s = d.createElement('span'); s.className = 'mw'; const i = d.createElement('i'); i.textContent = t; i.style.setProperty('--w', n++); s.append(i); f.append(s); }); c.replaceWith(f); }
      else if (c.nodeType === 1) walk(c);
    });
    walk(el);
  }
  function bind() {
    d.querySelectorAll('[data-mask]').forEach(maskWords);
    const hx = d.querySelector('[data-hx]:not([data-b])');
    if (hx && !reduce && w.matchMedia('(pointer: fine)').matches) {
      hx.dataset.b = 1; const bg = hx.querySelector('.hx-bg'), gr = hx.querySelector('.hx-grid'); let tx = 0, ty = 0, cx = 0, cy = 0, run = false;
      const loop = () => { cx += (tx - cx) * .07; cy += (ty - cy) * .07; bg.style.setProperty('--px', (cx * -18).toFixed(2) + 'px'); bg.style.setProperty('--py', (cy * -12).toFixed(2) + 'px'); gr.style.setProperty('--gx', (cx * 6).toFixed(2) + 'px'); gr.style.setProperty('--gy', (cy * 4).toFixed(2) + 'px'); if (Math.abs(tx - cx) + Math.abs(ty - cy) > .001) requestAnimationFrame(loop); else run = false; };
      hx.addEventListener('mousemove', (e) => { const r = hx.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5; if (!run) { run = true; requestAnimationFrame(loop); } });
      hx.addEventListener('mouseleave', () => { tx = 0; ty = 0; if (!run) { run = true; requestAnimationFrame(loop); } });
    }
    d.querySelectorAll('[data-spot]:not([data-sb])').forEach(el => { el.dataset.sb = 1; el.addEventListener('mousemove', (e) => { const r = el.getBoundingClientRect(); el.style.setProperty('--sx', (e.clientX - r.left) + 'px'); el.style.setProperty('--sy', (e.clientY - r.top) + 'px'); }); });
    const ch = d.querySelector('.cx2 .chooser');
    if (ch && !reduce) {
      const f = () => { const r = ch.getBoundingClientRect(); const p = clamp((innerHeight - r.top) / (innerHeight * .7)); const e = 1 - Math.pow(1 - p, 3); ch.style.setProperty('--tx', '0deg'); ch.style.setProperty('--ty', ((1 - e) * 60).toFixed(1) + 'px'); ch.style.setProperty('--ts', '1'); ch.style.opacity = (0.2 + 0.8 * e).toFixed(3); };
      w.addEventListener('scroll', () => requestAnimationFrame(f), { passive: true }); f();
    }
  }
  const orig = w.CX && w.CX.init; if (w.CX) w.CX.init = function () { orig && orig(); bind(); };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', bind); else bind();
})();

/* brief section: one clip per brief; the open panel plays, the rest rest.
   Plays even with reduced motion (slow, ambient, no flashing); a pause button gives control. */
(function () {
  const w = window, d = document;
  function bind() {
    d.querySelectorAll('[data-vb]:not([data-b])').forEach(root => {
      root.dataset.b = 1;
      const tabs = [...root.querySelectorAll('.vb-tab')], panes = [...root.querySelectorAll('.vb-p')];
      const small = w.innerWidth < 761;   // only phones get the small file
      let seen = false, cur = 0, paused = false;
      const btn = d.createElement('button');
      btn.className = 'vb-pause'; btn.type = 'button';
      const label = () => { btn.setAttribute('aria-label', paused ? 'Play the brief videos' : 'Pause the brief videos'); btn.dataset.state = paused ? 'paused' : 'playing'; };
      label(); root.appendChild(btn);
      const play = () => panes.forEach((p, j) => {
        const v = p.querySelector('video');
        v.muted = true; v.defaultMuted = true; v.playsInline = true;
        if (j === cur && seen && !paused) {
          if (!v.src) { v.src = small ? v.dataset.srcSm : v.dataset.src; v.load(); }
          const pr = v.play(); if (pr && pr.catch) pr.catch(() => {
            const kick = () => { v.play().catch(() => {}); ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(e => w.removeEventListener(e, kick)); };
            ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(e => w.addEventListener(e, kick, { once: true, passive: true }));
          });
        } else if (v.src) v.pause();
      });
      btn.addEventListener('click', () => { paused = !paused; label(); play(); });
      const select = i => {
        cur = i;
        tabs.forEach((t, j) => { t.setAttribute('aria-selected', i === j); t.tabIndex = i === j ? 0 : -1; });
        panes.forEach((p, j) => { p.classList.toggle('is-on', i === j); p.querySelector('.vb-body').hidden = i !== j; });
        play();
      };
      tabs.forEach((t, i) => {
        t.addEventListener('click', () => select(i));
        t.addEventListener('keydown', e => {
          if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
          e.preventDefault();
          const n = (i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + tabs.length) % tabs.length;
          tabs[n].focus(); select(n);
        });
      });
      panes.forEach((p, i) => p.addEventListener('click', e => { if (!p.classList.contains('is-on') && !e.target.closest('button')) select(i); }));
      root.querySelectorAll('.copt').forEach(o => o.addEventListener('click', () => o.setAttribute('aria-pressed', o.getAttribute('aria-pressed') !== 'true')));
      if ('IntersectionObserver' in w) new IntersectionObserver(([e]) => { seen = e.isIntersecting; play(); }, { rootMargin: '150px 0px' }).observe(root);
      else { seen = true; play(); }
    });
  }
  const orig = w.CX && w.CX.init; if (w.CX) w.CX.init = function () { orig && orig(); bind(); };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', bind); else bind();
})();

/* hero markers: keep the scan-path pinned to the photo however object-fit crops it */
(function () {
  const w = window, d = document;
  function fit() {
    d.querySelectorAll('.hx-mk-in').forEach(el => {
      const img = el.closest('.hx-media').querySelector('img'); if (!img) return;
      const cw = img.clientWidth, ch = img.clientHeight, iw = +el.dataset.iw, ih = +el.dataset.ih;
      const s = Math.max(cw / iw, ch / ih), rw = iw * s, rh = ih * s;
      const pos = getComputedStyle(img).objectPosition.split(' ').map(v => parseFloat(v) / 100);
      Object.assign(el.style, { width: rw + 'px', height: rh + 'px', left: (cw - rw) * (pos[0] || .5) + 'px', top: (ch - rh) * (pos[1] || .5) + 'px' });
    });
  }
  function bind() { fit(); }
  w.addEventListener('resize', fit);
  const orig = w.CX && w.CX.init; if (w.CX) w.CX.init = function () { orig && orig(); bind(); };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', bind); else bind();
  w.addEventListener('load', fit);
})();

/* brand film under the hero: grows with scroll, plays muted while in view, sound on request */
(function () {
  const w = window, d = document;
  function bind() {
    d.querySelectorAll('[data-bf]:not([data-b])').forEach(sec => {
      sec.dataset.b = 1;
      const v = sec.querySelector('video'), snd = sec.querySelector('.bf-sound'), pz = sec.querySelector('.bf-pause'), bar = sec.querySelector('.bf-bar');
      const small = w.innerWidth < 761;   // only phones get the small file
      let inView = false, userPaused = false;
      v.muted = true; v.defaultMuted = true; v.playsInline = true;
      const load = () => { if (!v.src) { v.src = small ? v.dataset.srcSm : v.dataset.src; v.load(); } };
      const go = () => { if (inView && !userPaused) { load(); const pr = v.play(); if (pr && pr.catch) pr.catch(() => { const k = () => { v.play().catch(() => {}); }; ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(e => w.addEventListener(e, k, { once: true, passive: true })); }); } else if (v.src) v.pause(); };
      if ('IntersectionObserver' in w) new IntersectionObserver(([e]) => { inView = e.isIntersecting; go(); }, { threshold: .2 }).observe(sec.querySelector('.bf-frame')); else { inView = true; go(); }
      const still = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const onScroll = () => { if (still) return; const r = sec.getBoundingClientRect(); const span = r.height - w.innerHeight; const p = Math.min(1, Math.max(0, -r.top / (span * .55 || 1))); sec.style.setProperty('--p', p.toFixed(4)); };
      w.addEventListener('scroll', onScroll, { passive: true }); w.addEventListener('resize', onScroll); onScroll();
      (function tick() { if (v.duration) bar.style.setProperty('--vp', (v.currentTime / v.duration * 100).toFixed(2) + '%'); w.requestAnimationFrame(tick); })();
      snd.addEventListener('click', () => {
        const on = v.muted;
        load(); userPaused = false; sec.classList.remove('is-paused');
        if (on) { v.currentTime = 0; v.muted = false; v.loop = false; sec.classList.add('is-sound'); snd.querySelector('span').textContent = 'Mute'; }
        else { v.muted = true; v.loop = true; sec.classList.remove('is-sound'); snd.querySelector('span').textContent = 'Watch with sound'; }
        v.play().catch(() => {});
      });
      v.addEventListener('ended', () => { v.muted = true; v.loop = true; sec.classList.remove('is-sound'); snd.querySelector('span').textContent = 'Watch with sound'; v.currentTime = 0; go(); });
      pz.addEventListener('click', () => { userPaused = !userPaused; sec.classList.toggle('is-paused', userPaused); pz.setAttribute('aria-label', userPaused ? 'Play the film' : 'Pause the film'); go(); });
    });
  }
  const orig = w.CX && w.CX.init; if (w.CX) w.CX.init = function () { orig && orig(); bind(); };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', bind); else bind();
})();

/* device adaptation: odd card counts on tablets, sticky call button that stays out of the way */
(function () {
  const w = window, d = document;
  function grids() {
    d.querySelectorAll('.g-span').forEach(e => e.classList.remove('g-span'));
    d.querySelectorAll('.g-three').forEach(e => e.classList.remove('g-three'));
    if (w.innerWidth < 600 || w.innerWidth > 1024) return;
    d.querySelectorAll('main *, #app *').forEach(g => {
      if (g.closest('footer,header,.ftr,.hdr,.mmenu')) return;
      const cs = getComputedStyle(g); if (cs.display !== 'grid' && cs.display !== 'inline-grid') return;
      const kids = [...g.children].filter(k => getComputedStyle(k).display !== 'none' && getComputedStyle(k).position !== 'absolute');
      const cols = cs.gridTemplateColumns.split(' ').filter(Boolean).length;
      if (cols !== 2 || kids.length < 3 || kids.length % 2 === 0) return;
      if (kids.length === 3 && g.clientWidth >= 700 && kids.every(k => k.scrollHeight < 520)) g.classList.add('g-three');
      else kids[kids.length - 1].classList.add('g-span');
    });
  }
  function cta() {
    const m = d.querySelector('.mcta'); if (!m || !('IntersectionObserver' in w)) return;
    if (m.dataset.cb) return; m.dataset.cb = 1;
    const seen = new Set();
    const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); m.classList.toggle('mcta-hide', seen.size > 0); }, { threshold: 0 });
    d.querySelectorAll('.hx, .bf, form, a.btn[href*="contact"], .btn-amber, .btn-blue').forEach(e => { if (!e.closest('.mmenu,.hdr,.ftr,footer')) io.observe(e); });
  }
  let t; const run = () => { clearTimeout(t); t = setTimeout(() => { grids(); cta(); }, 120); };
  const orig = w.CX && w.CX.init; if (w.CX) w.CX.init = function () { orig && orig(); run(); };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', run); else run();
  w.addEventListener('resize', run); w.addEventListener('load', run);
})();

/* showreel hero: keep it under the sticky header, and start the photo hero's entrance when it comes into view */
(function () {
  const w = window, d = document;
  function bind() {
    const hdr = d.querySelector('.hdr'), sr = d.querySelector('.bf-hero');
    if (sr && hdr) { const set = () => sr.style.setProperty('--hh', hdr.offsetHeight + 'px'); set(); if (!sr.dataset.hh) { sr.dataset.hh = 1; w.addEventListener('resize', set); } }
    d.querySelectorAll('.hx.hx-wait').forEach(hx => {
      if (!sr || !('IntersectionObserver' in w)) { hx.classList.remove('hx-wait'); return; }
      const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { hx.classList.remove('hx-wait'); io.disconnect(); } }, { threshold: .3 });
      io.observe(hx);
    });
  }
  const orig = w.CX && w.CX.init; if (w.CX) w.CX.init = function () { orig && orig(); bind(); };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', bind); else bind();
})();

/* hero slides: slide 1 is the hero photo; the video then takes its place, filling the hero the same way,
   with a caption per slide. One fold, no extra scrolling. */
(function () {
  const w = window, d = document;
  function bind() {
    d.querySelectorAll('[data-sh]:not([data-b])').forEach(sh => {
      sh.dataset.b = 1;
      if (w.innerWidth < 761) sh.querySelectorAll('.sh-reel, .sh-slides, .sh-dots').forEach(e => e.remove());   /* phones: the hero film only, no showreel slides */
      const hdr = d.querySelector('.hdr'), reel = sh.querySelector('.sh-reel'), slides = [...sh.querySelectorAll('.sh-s')], dots = [...sh.querySelectorAll('.sh-dots button')];
      if (!reel) { const s0 = () => sh.style.setProperty('--hh', (hdr ? hdr.offsetHeight : 0) + 'px'); s0(); w.addEventListener('resize', s0); return; }   /* hero with no film slides */
      const v = reel.querySelector('video'), snd = reel.querySelector('.bf-sound'), pz = reel.querySelector('.bf-pause'), bar = reel.querySelector('.bf-bar');
      const off = sh.querySelector('.hx') ? 0 : 1;   // no photo slide: start on the film and never leave it
      const still = false, N = slides.length + 1;   // slides run for everyone; the pause button stops them
      let cur = 0, timer = null, userPaused = false, inView = true, first = true;
      const setH = () => sh.style.setProperty('--hh', (hdr ? hdr.offsetHeight : 0) + 'px'); setH(); w.addEventListener('resize', setH);
      v.muted = true; v.defaultMuted = true; v.playsInline = true;
      const load = () => { if (!v.src) { v.src = (w.innerWidth < 761) ? v.dataset.srcSm : v.dataset.src; v.load(); } };
      const play = on => { if (on && !userPaused && (cur > 0 || v.src)) { load(); const pr = v.play(); if (pr && pr.catch) pr.catch(() => { const k = () => { if (cur > 0 && !userPaused) v.play().catch(() => {}); }; ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(e => w.addEventListener(e, k, { once: true, passive: true })); }); } else if (v.src && !v.paused) v.pause(); };
      const dur = i => (i === 0 ? (first ? 7000 : 5000) : 5200);
      const show = (i, user) => {
        cur = (i + N) % N; if (cur === 0 && (off || !v.muted)) cur = 1;          // with sound on, stay on the video slides
        sh.classList.toggle('is-video', cur > 0); sh.dataset.slide = cur;
        slides.forEach((el, k) => el.classList.toggle('on', k === cur - 1));
        dots.forEach((b, k) => { const j = k + off; b.classList.toggle('on', j === cur); b.style.setProperty('--d', dur(j) + 'ms'); b.setAttribute('aria-current', j === cur ? 'true' : 'false'); });
        play(inView);                                                  // the film keeps running under slide 1, so it is never interrupted
        clearTimeout(timer); sh.classList.toggle('is-auto', !still && !userPaused);
        if (!still && !userPaused && inView) timer = setTimeout(() => { first = false; show(cur + 1); }, dur(cur));
      };
      dots.forEach((b, k) => b.addEventListener('click', () => { first = false; show(k + off, true); }));
      if ('IntersectionObserver' in w) new IntersectionObserver(([e]) => { inView = e.isIntersecting; show(cur); }, { threshold: .25 }).observe(sh);
      const early = () => setTimeout(() => { load(); play(inView); }, 4200); /* fetch the film just before slide 1 ends, not on page open */
      if (d.readyState === 'complete') early(); else w.addEventListener('load', early, { once: true });
      (function tick() { if (v.duration) bar.style.setProperty('--vp', (v.currentTime / v.duration * 100).toFixed(2) + '%'); w.requestAnimationFrame(tick); })();
      snd.addEventListener('click', () => {
        const on = v.muted; userPaused = false; reel.classList.remove('is-paused');
        v.muted = !on; reel.classList.toggle('is-sound', on); snd.querySelector('span').textContent = on ? 'Mute' : 'Sound on'; show(cur || 1);
      });
      pz.addEventListener('click', () => { userPaused = !userPaused; reel.classList.toggle('is-paused', userPaused); pz.setAttribute('aria-label', userPaused ? 'Play' : 'Pause'); show(cur); });
      show(off);
    });
  }
  const orig = w.CX && w.CX.init; if (w.CX) w.CX.init = function () { orig && orig(); bind(); };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', bind); else bind();
})();

/* homepage: header floats over the hero and returns to the normal bar once the hero is scrolled past */
(function () {
  const w = window, d = document;
  let bound = false;
  function upd() {
    const hdr = d.querySelector('.hdr'); if (!hdr) return;
    const main = d.querySelector('main');
    const sh = d.querySelector('[data-sh],[data-under]') || (main && main.firstElementChild);
    if (!sh) { hdr.classList.remove('on-hero', 'on-light', 'is-float'); return; }
    hdr.classList.add('is-float');
    const logo = hdr.querySelector('.logo'), img = logo && logo.querySelector('img:not(.logo-l)');
    if (img && !logo.querySelector('.logo-l')) { const l = d.createElement('img'); l.className = 'logo-l'; l.alt = ''; l.setAttribute('aria-hidden', 'true'); l.src = img.getAttribute('src').replace(/[^\/]+$/, 'logo-light.webp'); logo.appendChild(l); }
    const hh = hdr.offsetHeight;
    if (!sh.classList.contains('is-under')) {
      sh.style.setProperty('--hh', hh + 'px'); sh.classList.add('is-under');
      if (!sh.matches('[data-sh],[data-under]')) { const pt = parseFloat(getComputedStyle(sh).paddingTop) || 0; sh.style.paddingTop = (pt + hh) + 'px'; }
      let dark = true;
      for (let n = sh; n; n = n.parentElement) { const c = getComputedStyle(n).backgroundColor.match(/[\d.]+/g); if (c && (c.length < 4 || +c[3] > 0)) { dark = (.299 * c[0] + .587 * c[1] + .114 * c[2]) < 140; break; } }
      sh.dataset.tone = dark ? 'dark' : 'light';
      w.dispatchEvent(new Event('resize'));
    }
    const over = sh.matches('[data-sh],[data-under]') ? sh.getBoundingClientRect().bottom > hh + 4 : w.scrollY < Math.min(sh.offsetHeight, w.innerHeight) - hh;
    hdr.classList.toggle('on-hero', over && sh.dataset.tone === 'dark');
    hdr.classList.toggle('on-light', over && sh.dataset.tone === 'light');
  }
  function bind() { upd(); if (bound) return; bound = true; w.addEventListener('scroll', upd, { passive: true }); w.addEventListener('resize', () => { const hdr = d.querySelector('.hdr'), sh = d.querySelector('[data-sh],[data-under]'); if (hdr && sh && !hdr.classList.contains('on-hero')) return; upd(); }); }
  const orig = w.CX && w.CX.init; if (w.CX) w.CX.init = function () { orig && orig(); bind(); };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', bind); else bind();
})();

/* second fold: interactive unit chart. Pick a possible cause -> the grid shows where we would look first. */
(function () {
  const w = window, d = document;
  function bind() {
    d.querySelectorAll('[data-sig]:not([data-b])').forEach(unit => {
      const box = unit.querySelector('.unit-dots'), tags = [...unit.querySelectorAll('button.anno')], sec = unit.closest('.signal'), q = sec && sec.querySelector('.sig-q');
      if (!box || !tags.length || !q) return;
      const dots = [...box.children]; if (!dots.length) return;                   // dots are built by the base script first
      unit.dataset.b = 1;
      const qk = q.querySelector('.sig-qk'), qt = q.querySelector('.sig-qt');
      let cur = -1, auto = null, touched = false, inView = false, cleared = false;
      const cols = () => getComputedStyle(box).gridTemplateColumns.split(' ').filter(Boolean).length || 50;
      const vis = () => dots.filter(e => e.offsetParent !== null).length;
      const rnd = s => { let x = Math.sin(s * 127.1) * 43758.5453; return x - Math.floor(x); };
      const select = (i, user) => {
        if (user) { touched = true; clearInterval(auto); }
        if (!cleared) { dots.forEach(e => { e.style.transitionDelay = '0ms'; }); cleared = true; }
        cur = i; unit.classList.add('has-sel');
        tags.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
        qk.textContent = tags[i].textContent.trim(); qt.textContent = tags[i].dataset.q;
        q.classList.remove('sw'); void q.offsetWidth; q.classList.add('sw');
        // a soft-edged region of the grid, different for each cause
        const C = cols(), n = vis(), R = Math.ceil(n / C);
        const cx = (.14 + .72 * rnd(i + 1)) * C, cy = (.2 + .6 * rnd(i + 11)) * R, rx = C * (.2 + .1 * rnd(i + 21)), ry = R * (.3 + .16 * rnd(i + 31));
        dots.forEach((e, k) => {
          const c = k % C, r = Math.floor(k / C);
          const dd = Math.hypot((c - cx) / rx, (r - cy) / ry) + (rnd(k * 3.3 + i * 17) - .5) * .5;
          e.classList.toggle('look', k < n && dd < 1);
        });
        const row = tags[i].parentElement; if (row && row.scrollWidth > row.clientWidth + 4) row.scrollTo({ left: tags[i].offsetLeft - row.offsetLeft - (row.clientWidth - tags[i].offsetWidth) / 2, behavior: 'smooth' });
      };
      tags.forEach((b, i) => {
        b.addEventListener('click', () => select(i, true));
        b.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse') select(i, true); });
      });
      const run = () => { clearInterval(auto); if (touched || !inView) return; auto = setInterval(() => select((cur + 1) % tags.length), 2600); };
      if ('IntersectionObserver' in w) new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView && cur < 0 && !touched) setTimeout(() => { if (cur < 0) select(0); }, 1600); run(); }, { threshold: .12 }).observe(unit);
      // the dots lean towards the pointer
      let near = [];
      box.addEventListener('pointermove', ev => {
        if (ev.pointerType !== 'mouse') return;
        const r = box.getBoundingClientRect(), C = cols(), n = vis(), R = Math.ceil(n / C);
        const c = (ev.clientX - r.left) / r.width * C - .5, rr = (ev.clientY - r.top) / r.height * R - .5;
        near.forEach(e => e.classList.remove('near')); near = [];
        for (let y = Math.max(0, Math.floor(rr - 2)); y <= Math.min(R - 1, Math.ceil(rr + 2)); y++) for (let x = Math.max(0, Math.floor(c - 2)); x <= Math.min(C - 1, Math.ceil(c + 2)); x++) {
          if (Math.hypot(x - c, y - rr) < 2.1) { const e = dots[y * C + x]; if (e) { e.classList.add('near'); near.push(e); } }
        }
      });
      box.addEventListener('pointerleave', () => { near.forEach(e => e.classList.remove('near')); near = []; });
    });
  }
  const orig = w.CX && w.CX.init; if (w.CX) w.CX.init = function () { orig && orig(); bind(); };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', () => setTimeout(bind, 0)); else setTimeout(bind, 0);
})();

/* design capabilities rows: slow automatic drift; swipe on touch, drag with a mouse, wheel sideways; drift resumes after a pause */
(function () {
  const w = window, d = document;
  function bind() {
    d.querySelectorAll('.dcap-row:not([data-b])').forEach(row => {
      row.dataset.b = 1;
      const track = row.querySelector('.dcap-track'); if (!track) return;
      const rev = row.classList.contains('dcap-r'), speed = row.classList.contains('dcap-s') ? 1.0 : 1.2;   /* px per frame: brisk enough to show the range of work */
      let half = 0, pos = 0, hold = 0, inView = false, drag = null;
      const measure = () => { half = track.scrollWidth / 2; if (!pos) pos = rev ? half : 0; };
      const wrap = () => { if (!half) return; if (pos >= half) pos -= half; if (pos < 0) pos += half; };
      const pause = () => { hold = performance.now() + 400; };   /* rows keep drifting through hover; a swipe only takes over for a moment */
      measure(); w.addEventListener('resize', measure); w.addEventListener('load', measure); track.querySelectorAll('img').forEach(i => i.addEventListener('load', measure));
      row.scrollLeft = pos;
      if ('IntersectionObserver' in w) new IntersectionObserver(([e]) => { inView = e.isIntersecting; }, { rootMargin: '200px' }).observe(row); else inView = true;
      ['touchstart', 'wheel'].forEach(t => row.addEventListener(t, pause, { passive: true }));
      row.addEventListener('scroll', () => { if (performance.now() < hold) { pos = row.scrollLeft; if (half && (pos >= half || pos <= 0)) { wrap(); row.scrollLeft = pos; } } }, { passive: true });
      row.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; drag = { x: e.clientX, s: row.scrollLeft, moved: false }; row.classList.add('is-drag'); hold = Infinity; });
      w.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 3) drag.moved = true; pos = drag.s - dx; wrap(); row.scrollLeft = pos; });
      w.addEventListener('pointerup', () => { if (!drag) return; drag = null; row.classList.remove('is-drag'); pause(); });
      (function tick(t) {
        if (inView && half && t > hold) { pos += rev ? -speed : speed; wrap(); row.scrollLeft = pos; }
        w.requestAnimationFrame(tick);
      })(0);
    });
  }
  const orig = w.CX && w.CX.init; if (w.CX) w.CX.init = function () { orig && orig(); bind(); };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', bind); else bind();
})();

/* design capabilities, Ads tab: 3D arc. Each ad sits on a curved arc (strong depth, crisp: images are 2x).
   Follows page scroll (one full loop per scroll past; fast = fast, slow = slow, up = back), self-spins when the
   page is still, leans with speed, drag/swipe with momentum, click a side ad to bring it to the front. */
(function () {
  const w = window, d = document;
  function bind() {
    d.querySelectorAll('[data-dcf]:not([data-b])').forEach(el => {
      el.dataset.b = 1;
      const stage = el.querySelector('.dcf-stage');
      const cards = [...el.querySelectorAll('.dcf-card')], n = cards.length; if (!n) return;
      const shades = cards.map(c => c.querySelector('.dcf-shade'));
      const AUTO = 1.1; /* ads per second, always turning */
      let base = +el.dataset.start || 0, drift = 0, vel = 0, scr = null, inView = false, hover = false, drag = null, target = null;
      let pos = base, prevPos = pos, lean = 0, cw = 0, R = 0, ARC = 0, P = 1000, lastT = 0, still = 0, near = -1;
      const wrapO = o => { o = ((o % n) + n) % n; return o > n / 2 ? o - n : o; };
      const PX = () => Math.max(40, (w.innerHeight + el.offsetHeight) / (n + 2));
      const scrollOff = () => { const r = el.getBoundingClientRect(); return -(r.top + r.height / 2 - w.innerHeight / 2) / PX(); };
      function layout() {
        cw = cards[0].offsetWidth || 300; const mob = w.innerWidth < 761;
        ARC = mob ? 34 : 27;                                   /* degrees between neighbours: the curve */
        R = cw * (mob ? .98 : 1.04) / (2 * Math.sin(ARC * Math.PI / 360));
        P = Math.round(cw * (mob ? 2.6 : 3.1)); stage.style.perspective = 'none';
      }
      function render() {
        let nn = 0, best = 9;
        for (let i = 0; i < n; i++) {
          const c = cards[i], o = wrapO(i - pos), a = Math.abs(o);
          if (a < best) { best = a; nn = i; }
          if (a > 4.2) { if (c._v) { c.style.visibility = 'hidden'; c._v = 0; } continue; }
          if (!c._v) { c.style.visibility = ''; c._v = 1; }
          const th = o * ARC * Math.PI / 180, lift = Math.max(0, 1 - a) * cw * .12;
          const x = R * Math.sin(th), z = -R * (1 - Math.cos(th)) + lift, xs = x * P / (P - z); /* project x ourselves */
          const ht = c._t || 0, hx = ht ? (c._mx || 0) : 0, hy = ht ? (c._my || 0) : 0; /* hover: lift forward and tilt toward the cursor */
          c.style.transform = `translateX(${xs.toFixed(1)}px) perspective(${P}px) translateZ(${(z + ht * cw * .16).toFixed(1)}px) rotateY(${(o * ARC * (1 - ht) + hx * 22 * ht).toFixed(2)}deg) rotateX(${(lean * (1 - ht) - hy * 16 * ht).toFixed(2)}deg) scale(${(1 + ht * .06).toFixed(3)})`;
          c.style.zIndex = 100 - Math.round(a * 10) + Math.round(ht * 60);
          shades[i].style.opacity = Math.min(.82, a * .2 + a * a * .04).toFixed(3);
        }
        if (nn !== near) { if (near > -1) { cards[near].classList.remove('is-on'); cards[near].setAttribute('aria-hidden', 'true'); } cards[nn].classList.add('is-on'); cards[nn].setAttribute('aria-hidden', 'false'); near = nn; }
      }
      let hc = -1, spd = 1;
      stage.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const c = e.target.closest && e.target.closest('.dcf-card'); hc = c ? cards.indexOf(c) : -1; if (c) { const b = c.getBoundingClientRect(); c._mx = (e.clientX - b.left) / b.width - .5; c._my = (e.clientY - b.top) / b.height - .5; } });
      stage.addEventListener('pointerleave', () => { hc = -1; });
      const unit = () => cw * 1.04;
      stage.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, b: base, id: e.pointerId, on: false, t: performance.now(), lx: e.clientX, v: 0 }; target = null; });
      w.addEventListener('pointermove', e => {
        if (!drag || e.pointerId !== drag.id) return;
        const dx = e.clientX - drag.x;
        if (!drag.on && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(e.clientY - drag.y)) { drag.on = true; el.classList.add('is-drag'); }
        if (drag.on) { const now = performance.now(), dt = Math.max(8, now - drag.t); drag.v = drag.v * .6 + (-(e.clientX - drag.lx) / unit() / dt * 1000) * .4; drag.t = now; drag.lx = e.clientX; base = drag.b - dx / unit(); }
      });
      const end = e => {
        if (!drag || (e && e.pointerId !== drag.id)) return;
        const dd = drag; drag = null; el.classList.remove('is-drag');
        if (dd.on) { vel = Math.max(-16, Math.min(16, dd.v)); return; }
        const c = e && e.target.closest && e.target.closest('.dcf-card');
        if (c && !c.classList.contains('is-on')) target = base + wrapO(+c.dataset.i - pos);
      };
      w.addEventListener('pointerup', end); w.addEventListener('pointercancel', end);
      el.tabIndex = 0;
      el.addEventListener('keydown', e => { const k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (k) target = base + wrapO(Math.round(pos) + k - pos); });
      if ('IntersectionObserver' in w) { new IntersectionObserver(([e]) => { inView = e.isIntersecting; }, { rootMargin: '200px 0px' }).observe(el); const pre = new IntersectionObserver(([e]) => { if (e.isIntersecting) { cards.forEach(c => { c.querySelector('img').loading = 'eager'; }); pre.disconnect(); } }, { rootMargin: '900px 0px' }); pre.observe(el); } else inView = true; /* ads load as the section approaches, not on page open */
      w.addEventListener('resize', () => { layout(); render(); });
      el.addEventListener('dx:show', () => { layout(); scr = null; render(); });
      function tick(now) {
        const dt = lastT ? Math.min(.05, (now - lastT) / 1000) : .016; lastT = now;
        if ((inView || drag) && el.offsetParent) {
          if (!cw) layout();
          const so = scrollOff(); if (scr === null) scr = so;
          const g = so - scr; scr += g * (1 - Math.exp(-dt * 9));
          still = Math.abs(g) < .01 ? still + dt : 0;
          if (!drag) {
            if (target !== null) { const t = target - base; base += t * (1 - Math.exp(-dt * 8)); if (Math.abs(t) < .002) { base = target; target = null; } }
            else {
              vel *= Math.exp(-dt * 2.6); base += vel * dt;
              spd += ((hc > -1 ? .06 : 1) - spd) * (1 - Math.exp(-dt * 5)); /* always turning; nearly still while a creative is hovered */
              if (!d.hidden) drift += AUTO * spd * dt;
            }
          }
          cards.forEach((c, i) => { c._t = (c._t || 0) + ((i === hc ? 1 : 0) - (c._t || 0)) * (1 - Math.exp(-dt * 9)); if (c._t < .001) c._t = 0; });
          pos = base + drift + scr;
          const speed = (pos - prevPos) / Math.max(dt, .001); prevPos = pos;
          const want = Math.max(-8, Math.min(8, speed * 1.1));
          lean += (want - lean) * (1 - Math.exp(-dt * 6));
          render();
        }
        w.requestAnimationFrame(tick);
      }
      layout(); pos = prevPos = base + scrollOff(); render(); w.requestAnimationFrame(tick);
    });

    /* tabs */
    d.querySelectorAll('[data-dx]:not([data-b])').forEach(dx => {
      dx.dataset.b = 1;
      const tabs = [...dx.querySelectorAll('[role="tab"]')], ink = dx.querySelector('.dx-ink');
      if (!tabs.length || !ink) return; /* no tab bar: panels are shown as stacked folds */
      const moveInk = t => { ink.style.width = t.offsetWidth + 'px'; ink.style.transform = `translateX(${t.offsetLeft}px)`; };
      const show = t => {
        tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; const p = d.getElementById(x.getAttribute('aria-controls')); p.hidden = !on; p.classList.toggle('is-in', on); });
        moveInk(t);
        const p = d.getElementById(t.getAttribute('aria-controls'));
        p.querySelectorAll('[data-dcf],[data-dv],[data-df]').forEach(x => x.dispatchEvent(new Event('dx:show')));
        w.dispatchEvent(new Event('resize'));
      };
      tabs.forEach((t, i) => {
        t.addEventListener('click', () => show(t));
        t.addEventListener('keydown', e => { const k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (k) { const nt = tabs[(i + k + tabs.length) % tabs.length]; nt.focus(); show(nt); } });
      });
      const first = tabs.find(t => t.getAttribute('aria-selected') === 'true') || tabs[0];
      requestAnimationFrame(() => moveInk(first)); w.addEventListener('resize', () => moveInk(tabs.find(t => t.getAttribute('aria-selected') === 'true')));
      if (d.fonts && d.fonts.ready) d.fonts.ready.then(() => moveInk(tabs.find(t => t.getAttribute('aria-selected') === 'true')));
    });

    /* websites: laptop + phone scroll through the real pages, then move to the next project */
    d.querySelectorAll('[data-dv]:not([data-b])').forEach(dv => {
      dv.dataset.b = 1;
      const pages = [...dv.querySelectorAll('.dv-page')], btns = [...dv.querySelectorAll('.dv-pick button')];
      let k = 0, anims = [], timer = 0, inView = false, hover = false;
      const run = () => {
        anims.forEach(a => a.cancel()); anims = [];
        if (!dv.offsetParent) return;
        let longest = 0;
        pages.forEach(img => {
          const scr = img.parentElement, dist = Math.max(0, img.offsetHeight - scr.clientHeight);
          if (!dist) return;
          const dur = Math.max(6000, dist * 7); longest = Math.max(longest, dur);
          const a = img.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(0)', offset: .08 }, { transform: `translateY(${-dist}px)`, offset: .92 }, { transform: `translateY(${-dist}px)` }], { duration: dur, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' });
          if (!inView || hover) a.pause(); anims.push(a);
        });
        clearTimeout(timer);
        if (anims.length) anims[0].finished.then(() => { if (inView && !hover) timer = setTimeout(() => pick((k + 1) % btns.length), 700); }).catch(() => {});
      };
      const pick = i => {
        k = i; btns.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
        const key = btns[i].dataset.k, lbl = btns[i].querySelector('b').textContent + ' ' + btns[i].querySelector('span').textContent;
        dv.classList.add('is-swap');
        setTimeout(() => {
          let left = pages.length;
          pages.forEach(img => {
            const kind = img.closest('.dv-phone') ? 'mob' : 'web';
            img.onload = () => { if (--left === 0) { dv.classList.remove('is-swap'); run(); } };
            img.alt = lbl + (kind === 'mob' ? ': mobile page' : ': desktop page');
            img.src = img.getAttribute('src').replace(/[^/]*$/, `${key}-${kind}.webp`); /* keep whatever base path the page uses */
            if (img.complete) img.onload();
          });
        }, 250);
      };
      btns.forEach((b, i) => b.addEventListener('click', () => { clearTimeout(timer); pick(i); }));
      const stg = dv.querySelector('.dv-stage'); /* only the devices pause on hover, not the project list */
      stg.addEventListener('mouseenter', () => { hover = true; anims.forEach(a => a.pause()); });
      stg.addEventListener('mouseleave', () => { hover = false; if (inView) anims.forEach(a => a.play()); });
      new IntersectionObserver(([e]) => { inView = e.isIntersecting; anims.forEach(a => inView && !hover ? a.play() : a.pause()); if (inView && !anims.length) run(); }, { threshold: .3 }).observe(dv);
      const warm = () => { if (dv._w) return; dv._w = 1; const b0 = pages[0].getAttribute('src').replace(/[^/]*$/, ''); btns.forEach(b => ['web', 'mob'].forEach(k => { const im = new Image(); im.decoding = 'async'; im.src = `${b0}${b.dataset.k}-${k}.webp`; })); pages.forEach(p => { p.loading = 'eager'; }); };
      const tabW = d.getElementById('dxt-web'); if (tabW) ['pointerenter', 'focus', 'touchstart'].forEach(ev => tabW.addEventListener(ev, warm, { once: true, passive: true }));
      if ('IntersectionObserver' in w) { const wio = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { warm(); wio.disconnect(); } }, { rootMargin: '600px 0px' }); wio.observe(dv.closest('[data-dx]') || dv); }
      dv.addEventListener('dx:show', () => { warm(); pages.forEach(p => { p.loading = 'eager'; }); setTimeout(run, 60); });
      pages.forEach(p => p.addEventListener('load', () => { if (!anims.length) run(); }, { once: true }));
    });

    /* films: load and play only what is on screen; sound toggle on the reel */
    d.querySelectorAll('[data-df]:not([data-b])').forEach(df => {
      df.dataset.b = 1;
      const vids = [...df.querySelectorAll('video')];
      const io = new IntersectionObserver(es => es.forEach(e => {
        const v = e.target;
        if (e.isIntersecting) { if (!v.src && v.dataset.src) v.src = v.dataset.src; const p = v.play(); if (p && p.catch) p.catch(() => {}); }
        else v.pause();
      }), { threshold: .25 });
      vids.forEach(v => io.observe(v));
      const snd = df.querySelector('.df-snd'), reel = df.querySelector('.df-reel video');
      if (snd && reel) snd.addEventListener('click', () => { reel.muted = !reel.muted; snd.textContent = reel.muted ? 'Sound' : 'Mute'; snd.setAttribute('aria-label', reel.muted ? 'Sound on' : 'Sound off'); if (!reel.muted) { vids.forEach(v => { if (v !== reel) v.muted = true; }); reel.play(); } });
    });
  }
  const orig = w.CX && w.CX.init; if (w.CX) w.CX.init = function () { orig && orig(); bind(); };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', bind); else bind();
})();

/* hero: the last word of the headline changes, each in its own colour */
(function () {
  const w = window, d = document;
  function bind() {
    d.querySelectorAll('.cw[data-cw]:not([data-b])').forEach(el => {
      el.dataset.b = 1;
      const words = el.dataset.cw.split('|'), cols = el.dataset.cc.split('|'), inner = el.querySelector('.cw-in');
      const meas = d.createElement('span'); meas.className = 'cw-in'; meas.style.cssText = 'position:absolute;visibility:hidden;left:-9999px;top:0';
      el.appendChild(meas);
      const width = t => { meas.textContent = t; return meas.getBoundingClientRect().width; };
      const letters = (t, c) => [...t].map((ch, i) => `<span class="cw-c ${c}" style="--i:${i}">${ch}</span>`).join('');
      let k = 0;
      const setW = () => { el.style.width = width(words[k]) + 'px'; };
      el.style.setProperty('--cwc', cols[0]); setW();
      w.addEventListener('resize', setW); if (d.fonts) d.fonts.ready.then(setW);
      setInterval(() => {
        if (d.hidden || !el.isConnected) return;
        const prev = words[k]; k = (k + 1) % words.length;
        inner.innerHTML = letters(prev, 'cw-o');
        setTimeout(() => { el.style.setProperty('--cwc', cols[k]); el.style.width = width(words[k]) + 'px'; inner.innerHTML = letters(words[k], 'cw-n'); }, 420);
      }, 2600);
    });
  }
  const orig = w.CX && w.CX.init; if (w.CX) w.CX.init = function () { orig && orig(); bind(); };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', bind); else bind();
})();

/* brief chooser: cinematic video carousel (autoplay with progress, arrows, swipe, click a peeking slide) */
(function () {
  const w = window, d = document;
  function bind() {
    d.querySelectorAll('[data-vc]:not([data-b])').forEach(vc => {
      vc.dataset.b = 1;
      const track = vc.querySelector('.vc-track'), slides = [...vc.querySelectorAll('.vc-s')], tabs = [...vc.querySelectorAll('.vc-prog button')];
      const DUR = 9000, small = w.innerWidth < 761; let cur = 0, t0 = performance.now(), held = true, inView = false, drag = null, done = 0;
      const vid = s => s.querySelector('video');
      const load = v => { if (small) return; /* phones: still images only */ if (!v.src) { v.src = v.dataset.src; v.muted = true; v.playsInline = true; } };
      const offset = i => slides[i].offsetLeft - slides[0].offsetLeft;
      function go(i, user) {
        cur = (i + slides.length) % slides.length;
        slides.forEach((s, k) => { const on = k === cur; s.classList.toggle('is-on', on); s.setAttribute('aria-hidden', on ? 'false' : 'true'); const v = vid(s); if (on && inView) { load(v); v.play().catch(() => {}); } else if (v.src) v.pause(); if (k === cur + 1 || (cur === slides.length - 1 && k === 0)) load(v); });
        tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === cur); t.style.setProperty('--p', k < cur ? 1 : 0); });
        track.style.transform = vc.classList.contains('vc-static') ? 'none' : `translateX(${-offset(cur)}px)`;
        t0 = performance.now(); if (user) held = true;
      }
      vc.querySelector('.vc-prev').addEventListener('click', () => go(cur - 1, true));
      vc.querySelector('.vc-next').addEventListener('click', () => go(cur + 1, true));
      tabs.forEach((t, k) => t.addEventListener('click', () => go(k, true)));
      slides.forEach((s, k) => s.addEventListener('click', e => { if (!s.classList.contains('is-on') && !done) { e.preventDefault(); go(k, true); } }));
      vc.querySelectorAll('.vc-o').forEach(o => o.addEventListener('click', () => { o.setAttribute('aria-pressed', o.getAttribute('aria-pressed') !== 'true'); held = true; }));
      vc.addEventListener('mouseenter', () => { held = true; }); vc.addEventListener('mouseleave', () => { held = true; t0 = performance.now() - DUR * (parseFloat(tabs[cur].style.getPropertyValue('--p')) || 0); });
      track.addEventListener('pointerdown', e => { if (e.target.closest('a,button')) return; drag = { x: e.clientX, y: e.clientY, on: false }; done = 0; });
      w.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x; if (!drag.on && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - drag.y)) { drag.on = true; vc.classList.add('is-drag'); } if (drag.on) track.style.transform = `translateX(${-offset(cur) + dx}px)`; });
      w.addEventListener('pointerup', e => { if (!drag) return; const dd = drag, dx = e.clientX - dd.x; drag = null; vc.classList.remove('is-drag'); if (dd.on) { done = 1; setTimeout(() => { done = 0; }, 50); go(Math.abs(dx) > 60 ? cur + (dx < 0 ? 1 : -1) : cur, true); } });
      vc.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(cur + 1, true); if (e.key === 'ArrowLeft') go(cur - 1, true); });
      if ('IntersectionObserver' in w) new IntersectionObserver(([e]) => { inView = e.isIntersecting; const v = vid(slides[cur]); if (inView) { load(v); v.play().catch(() => {}); } else if (v.src) v.pause(); }, { threshold: .25 }).observe(vc); else inView = true;
      w.addEventListener('resize', () => { track.style.transition = 'none'; track.style.transform = `translateX(${-offset(cur)}px)`; requestAnimationFrame(() => { track.style.transition = ''; }); });
      (function tick(now) {
        if (inView && !held && !d.hidden && !drag) { const p = Math.min(1, (now - t0) / DUR); tabs[cur].style.setProperty('--p', p.toFixed(4)); if (p >= 1) go(cur + 1); }
        else t0 = now - DUR * (parseFloat(tabs[cur].style.getPropertyValue('--p')) || 0);
        w.requestAnimationFrame(tick);
      })(performance.now());
      go(0);
    });
  }
  const orig = w.CX && w.CX.init; if (w.CX) w.CX.init = function () { orig && orig(); bind(); };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', bind); else bind();
})();

/* logo strip: hold the first frame (top brands) until the strip is on screen */
(function () {
  const w = window, d = document;
  function bind() {
    d.querySelectorAll('.lw:not([data-lb])').forEach(lw => {
      lw.dataset.lb = 1;
      if (!('IntersectionObserver' in w)) { lw.classList.add('is-live'); return; }
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setTimeout(() => lw.classList.add('is-live'), 1200); io.disconnect(); } }, { threshold: .5 });
      io.observe(lw);
    });
  }
  const orig = w.CX && w.CX.init; if (w.CX) w.CX.init = function () { orig && orig(); bind(); };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', bind); else bind();
})();

/* proof chart: pick an outcome and the line redraws to it; move across the chart to ride the line; stages light up their stretch */
(() => {
  const ch = document.querySelector('.proof .chart'); if (!ch) return;
  const svg = ch.querySelector('svg'), lis = [...ch.querySelectorAll('ul li')], st = document.querySelector('.proof .stages-x');
  const stages = st ? [...st.children] : [];
  const p0 = svg.querySelector('.draw0'), draws = [...svg.querySelectorAll('.draw')], end = svg.querySelector('.endpt');
  if (!p0 || !draws.length || !lis.length) return;
  const NS = 'http://www.w3.org/2000/svg', mk = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const band = mk('rect', { class: 'pf-band', x: 0, y: 0, width: 260.5, height: 300 });
  const guide = mk('line', { class: 'pf-guide', x1: 0, x2: 0, y1: 0, y2: 300 });
  const rider = mk('circle', { class: 'pf-rider', r: 7, cx: 0, cy: 0 });
  const tag = mk('text', { class: 'pf-tag', x: 1012, y: 12, 'text-anchor': 'end' });
  svg.insertBefore(band, svg.firstChild); svg.appendChild(guide); svg.appendChild(rider); svg.appendChild(tag);
  const yAt = x => { const p = x < 521 ? p0 : draws[0], L = p.getTotalLength(); let lo = 0, hi = L;
    for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (p.getPointAtLength(m).x < x) lo = m; else hi = m; } return p.getPointAtLength(lo).y; };
  const hot = i => { stages.forEach((d, k) => d.classList.toggle('is-hot', k === i)); st && st.classList.toggle('pf-hot', i >= 0);
    band.classList.toggle('on', i >= 0); if (i >= 0) band.style.transform = `translateX(${i * 260.5}px)`; };
  const ride = x => { const y = yAt(x); guide.setAttribute('x1', x); guide.setAttribute('x2', x); rider.setAttribute('cx', x); rider.setAttribute('cy', y);
    guide.classList.add('on'); rider.classList.add('on'); hot(Math.min(3, Math.floor(x / 260.5))); };
  const calm = () => { guide.classList.remove('on'); rider.classList.remove('on'); hot(-1); };
  let k = 0, auto = 0, idle = 0;
  const pick = (i, user) => { k = i; ch.classList.add('pf-on'); lis.forEach((l, j) => { l.classList.toggle('is-on', j === i); l.setAttribute('aria-pressed', j === i); });
    tag.textContent = lis[i].textContent.replace(/\.$/, '') + ' moved.';
    draws.forEach(p => { const L = p.getTotalLength(); p.animate([{ strokeDasharray: L, strokeDashoffset: L }, { strokeDasharray: L, strokeDashoffset: 0 }], { duration: 1100, easing: 'cubic-bezier(.6,0,.2,1)' }); });
    tag.animate([{ opacity: 0 }, { opacity: 0, offset: .75 }, { opacity: 1 }], { duration: 1300 });
    end.animate([{ transform: 'scale(0)' }, { transform: 'scale(0)', offset: .8 }, { transform: 'scale(1.5)', offset: .9 }, { transform: 'scale(1)' }], { duration: 1300 });
    if (user) { idle = Date.now(); } };
  lis.forEach((l, i) => { l.tabIndex = 0; l.setAttribute('role', 'button');
    l.addEventListener('mouseenter', () => { if (k !== i) pick(i, 1); else idle = Date.now(); });
    l.addEventListener('click', () => pick(i, 1));
    l.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i, 1); } }); });
  const toX = e => { const m = svg.getScreenCTM(); if (!m) return null; const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; return pt.matrixTransform(m.inverse()).x; };
  svg.addEventListener('pointermove', e => { const x = toX(e); if (x == null) return; idle = Date.now(); ride(Math.max(0, Math.min(1032, x))); });
  svg.addEventListener('pointerleave', calm);
  stages.forEach((d, i) => { d.addEventListener('mouseenter', () => { idle = Date.now(); ride(i * 260.5 + 130); });
    d.addEventListener('mouseleave', calm); d.addEventListener('click', () => ride(i * 260.5 + 130)); });
  new IntersectionObserver(([en]) => {
    clearInterval(auto);
    if (en.isIntersecting) { if (!ch.classList.contains('pf-on')) setTimeout(() => pick(0), 1600);
      auto = setInterval(() => { if (document.hidden || Date.now() - idle < 6000) return; pick((k + 1) % lis.length); }, 3200); }
  }, { threshold: .4 }).observe(ch);
})();

/* selected work: each fold rises in as it reaches the screen */
(() => {
  const sec = document.querySelector('.dcap'); if (!sec || !('IntersectionObserver' in window)) return;
  const panels = [...sec.querySelectorAll('.dx-panel')]; if (!panels.length) return;
  sec.classList.add('dx-io');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -8% 0px' });
  panels.forEach(p => io.observe(p));
})();

/* film ring: turns one film at a time; the front film plays muted, a tap plays it with sound and controls */
(() => {
  const fr = document.querySelector('[data-fr]'); if (!fr) return;
  const ring = fr.querySelector('.fr-ring'), cards = [...fr.querySelectorAll('.fr-c')], n = cards.length; if (!n) return;
  const cap = fr.querySelector('.fr-cap'), step = 360 / n;
  let k = 0, rot = 0, timer = 0, inView = false, hover = false, sound = false, R = 0;
  const lay = () => { const w = ring.offsetWidth; R = Math.round(w / 2 / Math.tan(Math.PI / n) + w * .06);
    cards.forEach((c, i) => { c.style.transform = `rotateY(${i * step}deg) translateZ(${R}px)`; }); ring.style.transform = `translateZ(${-R}px) rotateY(${rot}deg)`; };
  const vid = c => c.querySelector('video');
  const load = v => { if (!v.src && v.dataset.src) v.src = v.dataset.src; };
  const stopSound = () => { cards.forEach(c => { const v = vid(c); if (c.classList.contains('is-sound')) { v.muted = true; v.controls = false; v.loop = true; c.classList.remove('is-sound'); } }); sound = false; };
  const show = (i, dir) => {
    stopSound();
    const prev = k; k = ((i % n) + n) % n;
    let d = k - prev; if (dir) d = dir * ((dir > 0 ? (k - prev + n) % n : (prev - k + n) % n) || n); else if (Math.abs(d) > n / 2) d -= Math.sign(d) * n;
    rot -= d * step; ring.style.transform = `translateZ(${-R}px) rotateY(${rot}deg)`;
    cards.forEach((c, j) => { const off = Math.min((j - k + n) % n, (k - j + n) % n); c.classList.toggle('is-on', j === k); c.classList.toggle('is-far', off > 1);
      const v = vid(c); if (j === k && inView) { load(v); const p = v.play(); if (p && p.catch) p.catch(() => {}); } else if (off <= 1) { load(v); v.pause(); } else v.pause(); });
    cap.textContent = cards[k].querySelector('figcaption').textContent + '  ' + (k + 1) + ' / ' + n;
    arm();
  };
  const arm = () => { clearTimeout(timer); if (!inView || hover || sound) return; timer = setTimeout(() => show(k + 1, 1), 6500); };
  cards.forEach((c, i) => {
    c.addEventListener('click', e => { if (i !== k) { show(i); return; } if (e.target.closest('.fr-play')) { const v = vid(c); load(v); v.muted = false; v.loop = false; v.controls = true; v.currentTime = 0; v.play().catch(() => {}); c.classList.add('is-sound'); sound = true; clearTimeout(timer); } });
    vid(c).addEventListener('ended', () => { if (c.classList.contains('is-sound')) { stopSound(); show(k + 1, 1); } });
  });
  fr.querySelector('.fr-prev').addEventListener('click', () => show(k - 1, -1));
  fr.querySelector('.fr-next').addEventListener('click', () => show(k + 1, 1));
  const stage = fr.querySelector('.fr-stage'); let sx = null;
  stage.addEventListener('pointerdown', e => { sx = e.clientX; });
  addEventListener('pointerup', e => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) show(k + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); });
  fr.addEventListener('mouseenter', () => { hover = true; clearTimeout(timer); });
  fr.addEventListener('mouseleave', () => { hover = false; arm(); });
  fr.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(k + 1, 1); if (e.key === 'ArrowLeft') show(k - 1, -1); });
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView) show(k); else { clearTimeout(timer); stopSound(); cards.forEach(c => vid(c).pause()); } }, { threshold: .3 }).observe(fr);
  addEventListener('resize', lay); lay(); show(0);
})();

/* product films player: cross-fades between seven films; the active one plays muted, the button plays it with sound */
(() => {
  const fp = document.querySelector('[data-fp]'); if (!fp) return;
  const vids = [...fp.querySelectorAll('.fp-v')], thumbs = [...fp.querySelectorAll('.fp-t')], n = vids.length; if (!n) return;
  const title = fp.querySelector('.fp-title'), play = fp.querySelector('.fp-play'), DUR = 8000;
  let k = 0, t0 = 0, inView = false, hold = false, sound = false, raf = 0;
  const load = v => { if (!v.src && v.dataset.src) v.src = v.dataset.src; };
  const quiet = () => { const v = vids[k]; v.muted = true; v.controls = false; v.loop = true; sound = false; fp.classList.remove('is-sound'); };
  const show = i => {
    quiet(); const prev = k; k = ((i % n) + n) % n;
    vids.forEach((v, j) => { v.classList.toggle('is-on', j === k); if (j !== k) v.pause(); });
    thumbs.forEach((b, j) => { b.classList.toggle('is-on', j === k); b.querySelector('i').style.setProperty('--p', 0); });
    const v = vids[k]; load(v); if (inView) { const p = v.play(); if (p && p.catch) p.catch(() => {}); }
    load(vids[(k + 1) % n]);
    title.textContent = thumbs[k].getAttribute('aria-label');
    if (prev !== k && thumbs[k].scrollIntoView && innerWidth < 760) thumbs[k].parentElement.parentElement.scrollTo({ left: thumbs[k].parentElement.offsetLeft - 16, behavior: 'smooth' });
    t0 = performance.now();
  };
  const tick = t => { raf = requestAnimationFrame(tick); if (!inView || hold || sound) { t0 = t - (parseFloat(thumbs[k].querySelector('i').style.getPropertyValue('--p')) || 0) * DUR; return; }
    const p = Math.min(1, (t - t0) / DUR); thumbs[k].querySelector('i').style.setProperty('--p', p.toFixed(3)); if (p >= 1) show(k + 1); };
  thumbs.forEach((b, i) => b.addEventListener('click', () => show(i)));
  play.addEventListener('click', () => { const v = vids[k]; load(v); v.muted = false; v.loop = false; v.controls = true; v.currentTime = 0; v.play().catch(() => {}); sound = true; fp.classList.add('is-sound'); });
  vids.forEach(v => v.addEventListener('ended', () => { if (sound) show(k + 1); }));
  fp.querySelector('.fp-main').addEventListener('mouseenter', () => { hold = true; });
  fp.querySelector('.fp-main').addEventListener('mouseleave', () => { hold = false; });
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView) { const v = vids[k]; load(v); v.play().catch(() => {}); } else { quiet(); vids.forEach(v => v.pause()); } }, { threshold: .3 }).observe(fp);
  show(0); raf = requestAnimationFrame(tick);
})();

/* race3d: WebGL camera flight over each lap photo, live smoke at three depths, motion blur. Falls back to CSS transforms. */
(() => {
  const els = [...document.querySelectorAll('[data-rc]')]; if (!els.length) return;
  const sc = document.getElementById('sc') || null;           // preview page scrolls its own box; the site scrolls the window
  const viewH = () => sc ? sc.clientHeight : innerHeight;
  const viewTop = () => sc ? sc.getBoundingClientRect().top : 0;
  const tgtEl = sc || window;
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const LAP = { start: 0, smoke: 1, front: 2 };

  const VS = 'attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;varying vec2 v;
uniform sampler2D T;uniform vec2 R,I;uniform float P,Tm,V,L;uniform vec2 M;
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int k=0;k<5;k++){s+=a*n(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}
mat3 rot(float y,float x){float cy=cos(y),sy=sin(y),cx=cos(x),sx=sin(x);return mat3(cy,0.,-sy,0.,1.,0.,sy,0.,cy)*mat3(1.,0.,0.,0.,cx,sx,0.,-sx,cx);}
vec2 cover(vec2 q){float ra=R.x/R.y,ia=I.x/I.y;vec2 s=ra>ia?vec2(1.,ia/ra):vec2(ra/ia,1.);return (q-.5)*s+.5;}
vec2 plane(vec2 s,float dist,float yaw,float pitch,vec2 pan,float fov){
 float ra=R.x/R.y;vec3 d=normalize(vec3(s.x*ra*fov,s.y*fov,1.));vec3 c=vec3(pan,-dist);
 mat3 r=rot(yaw,pitch);vec3 nn=r*vec3(0,0,-1);float t=dot(-c,nn)/dot(d,nn);vec3 hit=c+t*d;
 vec3 lp=hit*r;return vec2(lp.x/(ra*fov*dist)*.5+.5,lp.y/(fov*dist)*.5+.5);}
void main(){
 vec2 s=v;float p=P;
 float dist,yaw,pitch,fov=.42;vec2 pan;vec2 dir;
 if(L<.5){dist=1.-p*.28;yaw=-.22+p*.36;pitch=.10-p*.12;pan=vec2(-.04+p*.10,.02-p*.05);dir=normalize(vec2(1.,.55));}
 else if(L<1.5){dist=1.-p*.38;yaw=.18-p*.30;pitch=-.06+p*.08;pan=vec2(-.10+p*.06,.0);dir=vec2(0.);}
 else{dist=1.05-p*p*.62;yaw=.08*sin(p*3.14);pitch=-.10+p*.10;pan=vec2(0.,.03*p);dir=vec2(0.);}
 yaw+=M.x*.05;pitch+=M.y*.04;
 vec2 uv=plane(s,dist,yaw,pitch,pan,fov);uv=(uv-.5)*.86+.5;
 float b=clamp(V,0.,1.);vec3 col=vec3(0.);float w=0.;
 for(int k=0;k<10;k++){if(b<.015&&k>0)break;float f=b<.015?0.:float(k)/9.-.5;vec2 o;
  if(L<.5)o=dir*f*b*.028;
  else if(L<1.5){vec2 c=vec2(.36,.47);vec2 q=uv-c;float a=f*b*.13;o=vec2(cos(a)*q.x-sin(a)*q.y,sin(a)*q.x+cos(a)*q.y)-q;}
  else o=(uv-vec2(.46,.56))*f*b*.07;
  vec2 u=cover(uv+o);float m=step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);
  col+=texture2D(T,clamp(u,0.,1.)).rgb*m;w+=1.;}
 col/=w;
 if(L>1.5){vec2 q=uv+vec2(0.,.004*sin(uv.x*90.+Tm*6.)*smoothstep(.35,.75,uv.y)*(1.-uv.y));col=mix(col,texture2D(T,cover(q)).rgb,.35);}
 float sm=0.;
 for(int j=0;j<3;j++){float fj=float(j);float par=.6+fj*.55;
  vec2 sp=(s+pan*par*3.+vec2(yaw,pitch)*par)*vec2(R.x/R.y,1.)*(1.4+fj*.7);
  vec3 q=vec3(sp*(1.+p*.5*par),Tm*.06+fj*3.);
  if(L<.5)q.x-=Tm*.55*(1.+b*3.);if(L>.5&&L<1.5){q.x-=Tm*.18;q.y+=Tm*.07;}if(L>1.5)q.y-=Tm*.05;
  vec2 wq=vec2(fbm(q),fbm(q+vec3(5.2,1.3,2.8)));float d=fbm(q+vec3(wq*2.2,0.));
  float mask;
  if(L<.5)mask=smoothstep(.25,-.9,s.y-s.x*.25)*(.8+b);
  else if(L<1.5)mask=smoothstep(-.6,.9,s.x)*1.05+.25;
  else mask=smoothstep(.05,-1.,s.y)*1.;
  sm+=smoothstep(.42,.95,d)*mask*(.55-fj*.12);}
 sm=clamp(sm,0.,.92);
 col=mix(col,vec3(.90,.89,.86),sm);
 float g=dot(col,vec3(.299,.587,.114));col=vec3(g);
 vec2 vq=v*.5;col*=1.-dot(vq,vq)*.9;
 col+=(h(vec3(gl_FragCoord.xy,Tm*60.))-.5)*.05;
 gl_FragColor=vec4(col,1.);}`;

  let raf = 0; function kick() { if (!raf) raf = requestAnimationFrame(tick); }
  const st = els.map(el => ({ el, k: el.dataset.rc, img: el.querySelector('.rc-img'), cur: 0, v: 0, on: false, gl: null }));

  function setupGL(s) {
    const cv = document.createElement('canvas'); cv.className = 'rc-gl'; cv.setAttribute('aria-hidden', 'true');
    const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) return false;
    const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(p => gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const U = {}; ['T', 'R', 'I', 'P', 'Tm', 'V', 'L', 'M'].forEach(n => U[n] = gl.getUniformLocation(pr, n));
    s.gl = { cv, gl, U, ready: false, iw: 1, ih: 1 };
    const load = () => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, s.img); s.gl.iw = s.img.naturalWidth; s.gl.ih = s.img.naturalHeight; s.gl.ready = true; s.el.classList.add('rc-3d'); kick(); };
    s.img.after(cv); s.img.loading = 'eager';
    if (s.img.complete && s.img.naturalWidth) load(); else s.img.addEventListener('load', load, { once: true });
    return true;
  }
  st.forEach(s => { if (s.el.dataset.flat) return; try { setupGL(s); } catch (e) { s.gl = null; } });

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', e => { mouse.tx = e.clientX / innerWidth * 2 - 1; mouse.ty = -(e.clientY / innerHeight * 2 - 1); }, { passive: true });

  if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => es.forEach(e => { st.find(x => x.el === e.target).on = e.isIntersecting; kick(); }), { root: sc, rootMargin: '20% 0px' }); st.forEach(s => io.observe(s.el)); }
  else st.forEach(s => s.on = true);
  tgtEl.addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick);
  const cam = { start: p => `translate3d(${-p * 4}vw,${-p * 3}vh,0) scale(${1.04 + p * .3})`, smoke: p => `translate3d(${p * 1.5}vw,0,0) scale(${1 + p * .75})`, front: p => `translate3d(0,${p * 2}vh,0) scale(${1 + p * p * 1.6})` };
  const t0 = performance.now();
  let last = 0;
  function tick(now) {
    raf = 0; const dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now; const ease = 1 - Math.exp(-dt * 5.5); const vh = viewH(), top0 = viewTop(); let anyOn = false;
    mouse.x += (mouse.tx - mouse.x) * .05; mouse.y += (mouse.ty - mouse.y) * .05;
    for (const s of st) {
      const r = s.el.getBoundingClientRect(), top = r.top - top0;
      const tgt = Math.min(1, Math.max(0, -top / Math.max(1, r.height - vh)));
      const d = (tgt - s.cur) * ease; s.cur += d; s.v += (Math.abs(d) / dt - s.v) * Math.min(1, dt * 8);
      if (!s.on) continue; anyOn = true;
      const p = s.cur, y = s.el.style;
      y.setProperty('--p', p.toFixed(4)); y.setProperty('--tin', ss(.12, .4, p).toFixed(3)); y.setProperty('--out', ss(.9, 1, p).toFixed(3)); y.setProperty('--sh', ss(.5, 1, p).toFixed(4));
      const g = s.gl;
      if (g && g.ready) {
        const small = innerWidth < 761, dpr = Math.min(devicePixelRatio || 1, small ? 1.25 : 1.6), w = Math.round(g.cv.clientWidth * dpr), h = Math.round(g.cv.clientHeight * dpr);   /* phones: lower resolution and pixel budget */
        const k = Math.min(1, Math.sqrt((small ? 1.2e6 : 2.2e6) / (w * h || 1))), W = Math.round(w * k), H = Math.round(h * k);
        if (g.cv.width !== W || g.cv.height !== H) { g.cv.width = W; g.cv.height = H; g.gl.viewport(0, 0, W, H); }
        const gl = g.gl, U = g.U;
        gl.uniform1i(U.T, 0); gl.uniform2f(U.R, W, H); gl.uniform2f(U.I, g.iw, g.ih); gl.uniform1f(U.P, p);
        gl.uniform1f(U.Tm, (now - t0) / 1000); gl.uniform1f(U.V, Math.min(1, s.v * 1.4)); gl.uniform1f(U.L, LAP[s.k]); gl.uniform2f(U.M, mouse.x, mouse.y);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      } else s.img.style.transform = s.el.dataset.flat ? `scale(${1 + p * .08})` : cam[s.k](p);
    }
    if (anyOn) kick();
  }
  kick();
})();

/* Highlighted behave/behaviour words in headlines are static (styled in CSS) */


/* work gallery: a 3D ring that turns slowly, can be dragged or stepped, and opens a piece full size */
(() => {
  document.querySelectorAll('[data-wg]').forEach(root => {
    const stage = root.querySelector('.wg-stage'), ring = root.querySelector('.wg-ring'), cards = [...ring.children], n = cards.length, step = 360 / n;
    const cap = root.querySelector('.wg-cap'), lb = root.parentElement.querySelector('.wg-lb');
    let rot = 0, vel = 0, target = null, drag = false, moved = 0, lastX = 0, idleUntil = 0, visible = true, hover = false, radius = 0;
    const layout = () => { const w = cards.reduce((a, c) => a + c.offsetWidth, 0) / n; radius = Math.round((w * 1.12) / (2 * Math.tan(Math.PI / n))); ring.style.setProperty('--r', radius + 'px'); cards.forEach((c, i) => c.style.setProperty('--a', i * step + 'deg')); };
    layout(); addEventListener('resize', layout);
    if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => visible = e.isIntersecting)).observe(root);
    stage.addEventListener('mouseenter', () => hover = true); stage.addEventListener('mouseleave', () => hover = false);
    const go = d => { target = Math.round(rot / step) * step - d * step; idleUntil = Date.now() + 5000; };
    root.querySelector('.wg-prev').addEventListener('click', () => go(-1));
    root.querySelector('.wg-next').addEventListener('click', () => go(1));
    stage.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
    stage.addEventListener('pointerdown', e => { drag = true; moved = 0; lastX = e.clientX; target = null; vel = 0; stage.classList.add('is-drag'); });
    addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx); rot += dx * 0.16; vel = dx * 0.16; });
    addEventListener('pointerup', () => { if (!drag) return; drag = false; stage.classList.remove('is-drag'); idleUntil = Date.now() + 4000; target = Math.round((rot + vel * 8) / step) * step; });
    cards.forEach(c => c.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); return; } if (lb && lb.showModal) { lb.querySelector('img').src = c.dataset.src; lb.querySelector('img').alt = c.dataset.t + ': ad creative, full size'; lb.showModal(); } }));
    if (lb) { lb.addEventListener('click', e => { if (e.target === lb || e.target.closest('.wg-x')) lb.close(); }); }
    let shown = -1;
    const frame = () => {
      if (!drag) {
        if (target !== null) { rot += (target - rot) * 0.1; if (Math.abs(target - rot) < 0.05) { rot = target; target = null; } }
        else if (visible && !hover && Date.now() > idleUntil) rot -= 0.05;
      }
      ring.style.transform = `translateZ(${-radius}px) rotateY(${rot}deg)`;
      let best = 0, bd = 999;
      cards.forEach((c, i) => {
        const a = ((i * step + rot) % 360 + 540) % 360 - 180, d = Math.abs(a);
        if (d < bd) { bd = d; best = i; }
        c.style.opacity = d > 110 ? 0 : (1 - Math.max(0, d - 18) / 92 * 0.9).toFixed(3);
        c.style.filter = `brightness(${(1 - Math.min(d, 100) / 100 * 0.5).toFixed(3)})`;
        c.tabIndex = d < step / 2 ? 0 : -1; c.style.pointerEvents = d < 60 ? 'auto' : 'none';
      });
      if (best !== shown && cap) { shown = best; cap.textContent = `${cards[best].dataset.t}, ${best + 1} of ${n}`; }
      requestAnimationFrame(frame);
    };
    stage.tabIndex = 0; requestAnimationFrame(frame);
  });
})();
