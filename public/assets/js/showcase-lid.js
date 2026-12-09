/* Work showcase. As the section scrolls into place:
   1. the MacBook lid opens and the screen boots (Cognexa mark and a progress bar),
   2. the MacBook zooms towards the viewer until its screen fills the window, frame sliding off the edges,
   3. a Liquid Glass callout invites a click into the folders.
   Scroll drives everything through an eased follow, so trackpads, wheels and touch all glide. Runs on every device. */
(() => {
  const sc = document.querySelector('.sc[data-sc]'); if (!sc) return;
  const scroll = sc.querySelector('.sc-scroll'), pin = sc.querySelector('.sc-pin'), head = sc.querySelector('.sc-head'), screen = sc.querySelector('.sc-screen'), note = sc.querySelector('.sc-note'), mac = sc.querySelector('.sc-mac');
  if (!scroll || !pin || !screen || !mac) return;
  const clamp = v => Math.min(1, Math.max(0, v));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  /* boot screen: black, the Cognexa mark, a thin progress bar */
  const power = document.createElement('div'); power.className = 'sc-power'; power.setAttribute('aria-hidden', 'true');
  power.innerHTML = '<div class="sc-boot"><img src="/favicon.svg" alt="" width="64" height="64"><span class="sc-bar"><i></i></span></div>';
  screen.appendChild(power);
  const NOTE_OPEN = note ? note.textContent : '', NOTE_CLOSED = 'Keep scrolling to open it.';

  /* Liquid Glass callout: the real number of pieces across the folders, and one clear action */
  let total = 0; try { total = JSON.parse(document.getElementById('sc-data').textContent).collections.filter(c => c.id !== 'cases').reduce((n, c) => n + c.items.length, 0); } catch (e) {}
  const cta = document.createElement('div'); cta.className = 'sc-cta3';
  cta.innerHTML = `<p>${total ? total + ' pieces of work.' : 'Our recent work.'} <span>Pick a folder.</span></p><button type="button">Open the work<span aria-hidden="true">›</span></button>`;
  pin.appendChild(cta);
  cta.querySelector('button').addEventListener('click', () => { const f = sc.querySelector('.sc-ws .sc-wt') || sc.querySelector('.sc-folders .sc-fold:not(.sc-drvf)'); if (f) f.click(); });

  let state = '', bootT = 0, hinted = false, hintT = 0;
  const setState = s => {
    if (s === state) return; state = s;
    sc.classList.toggle('lid-boot', s === 'boot'); sc.classList.toggle('lid-open', s === 'open');
    if (note) note.textContent = s === 'open' ? NOTE_OPEN : s === 'boot' ? 'Starting up.' : NOTE_CLOSED;
    clearTimeout(bootT);
    if (s === 'boot') bootT = setTimeout(() => setState('open'), 1500);
    if (s === 'open') { sc.classList.add('in'); if (!hinted) nudge(); }
  };

  /* first-folder nudge, once, until someone uses a folder */
  const stopNudge = () => { clearTimeout(hintT); sc.querySelectorAll('.sc-fold.sc-nudge').forEach(b => b.classList.remove('sc-nudge')); };
  const nudge = () => { hinted = true; hintT = setTimeout(() => { const f = sc.querySelector('.sc-folders .sc-fold'); if (f && !sc.dataset.used) { f.classList.add('sc-nudge'); hintT = setTimeout(stopNudge, 7000); } }, 900); };
  ['pointerover', 'focusin'].forEach(ev => sc.addEventListener(ev, e => { if (e.target.closest('.sc-fold')) { sc.dataset.used = '1'; stopNudge(); } }));

  /* zoom geometry, measured with the MacBook at rest */
  let G = null;
  const measure = () => {
    const prevOpen = sc.style.getPropertyValue('--open'); sc.style.setProperty('--open', '1');
    mac.style.setProperty('transition', 'none', 'important');
    mac.style.setProperty('transform', 'none', 'important');
    const p = pin.getBoundingClientRect(), m = mac.getBoundingClientRect(), s = screen.getBoundingClientRect();
    const hdr = document.querySelector('.hdr'), hh = hdr ? hdr.getBoundingClientRect().height : 64;
    const ctaH = innerWidth < 761 ? 152 : 112;
    const probe = document.createElement('div'); probe.className = 'wrap'; probe.style.cssText = 'height:0;padding-top:0;padding-bottom:0;visibility:hidden;width:100%;align-self:stretch;box-sizing:border-box'; pin.appendChild(probe);
    const fr = probe.getBoundingClientRect(), frameW = fr.width; probe.remove();
    pin.style.clipPath = 'none';
    const top = hh + 16, bottom = p.height - ctaH, availW = frameW - (innerWidth < 761 ? 0 : 48), availH = bottom - top;
    const phone = innerWidth < 761;
    const extra = Math.max(0, m.bottom - s.bottom); // chin and base below the screen stay in view, above the callout
    const wsOn = sc.classList.contains('sc-ws-on'); // the work screen needs all three tiles in view, so phones fit the width
    const z = Math.max(1, phone && !wsOn ? Math.min(availH / (s.height + extra), 3.8) : Math.min((phone ? innerWidth - 16 : availW) / s.width, availH / (s.height + extra)));
    const used = z * (s.height + extra), y0 = top + Math.max(0, (availH - used) / 2);
    G = { ox: s.left + s.width / 2 - m.left, oy: s.top + s.height / 2 - m.top, dx: p.left + p.width / 2 - (s.left + s.width / 2), dy: y0 + z * s.height / 2 - (s.top - p.top + s.height / 2), z };
    mac.style.transformOrigin = `${G.ox}px ${G.oy}px`;
    sc.style.setProperty('--open', prevOpen || '0');
  };
  let zcur = 0;
  let dirty = true;
  const zoomTo = e => {
    zcur = e;
    if (e <= 0) { dirty = true; sc.classList.remove('sc-zgrid'); if (G) { mac.style.setProperty('transform', 'none', 'important'); sc.style.setProperty('--zoom', '0'); sc.classList.remove('sc-zoomed'); } return; }
    if (dirty || !G) { dirty = false; measure(); }
    if (!G) return;
    const k = ease(e);
    mac.style.setProperty('transform', `translate(${(G.dx * k).toFixed(2)}px,${(G.dy * k).toFixed(2)}px) scale(${(1 + (G.z - 1) * k).toFixed(4)})`, 'important');
    sc.style.setProperty('--zoom', k.toFixed(4));
    sc.classList.toggle('sc-zoomed', k > 0.85); sc.classList.toggle('sc-zgrid', innerWidth < 761 && k > 0.12);
  };

  /* eased follow on one scroll value: first third opens the lid, the rest zooms in */
  let target = 0, cur = 0, raf = 0, last = 0;
  const apply = () => {
    const lid = clamp(cur / 0.3), zm = clamp((cur - 0.38) / 0.42);
    sc.style.setProperty('--open', ease(lid).toFixed(4));
    if (lid >= 0.995 && clamp(target / 0.3) >= 0.995) { if (state !== 'open') setState('boot'); }
    else if (lid < 0.9) setState('closed');
    zoomTo(zm);
  };
  const loop = now => {
    raf = 0;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60; last = now;
    const d = target - cur, k = 1 - Math.exp(-dt / 0.11);
    cur = Math.abs(d) < 0.0006 ? target : cur + d * k;
    apply();
    if (cur !== target) raf = requestAnimationFrame(loop); else last = 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
  const read = () => {
    const r = scroll.getBoundingClientRect(), run = Math.max(1, r.height - innerHeight);
    sc.style.setProperty('--exit', clamp((r.bottom - innerHeight) / (innerHeight * -0.35)).toFixed(3));
    target = clamp(-r.top / (run * 0.92));
    kick();
  };

  let mode = '';
  const setup = () => {
    const m = innerHeight >= 520 ? 'scroll' : 'view';
    if (m !== mode) {
      mode = m; sc.setAttribute('data-lid', m);
      if (m === 'scroll') {
        if (head && head.parentElement !== pin) pin.insertBefore(head, pin.firstChild);
        addEventListener('scroll', read, { passive: true });
      } else {
        removeEventListener('scroll', read);
        if (head && head.parentElement === pin) sc.insertBefore(head, scroll);
        const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { target = 0.3; kick(); io.disconnect(); } }), { threshold: 0.4 });
        io.observe(mac);
      }
    }
    if (m === 'scroll') { dirty = true; read(); } else { mac.style.removeProperty('transform'); G = null; }
  };
  setState('closed'); apply(); setup();
  let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(setup, 150); });
})();
