/* Work showcase: the MacBook lid opens as the section scrolls into place, the screen wakes, then the first folder invites a click.
   Large screens: the section holds while the lid opens (progress follows scroll). Phones, tablets and reduced motion: the lid opens once when it comes into view. */
(() => {
  const sc = document.querySelector('.sc[data-sc]'); if (!sc) return;
  const scroll = sc.querySelector('.sc-scroll'), pin = sc.querySelector('.sc-pin'), head = sc.querySelector('.sc-head'), screen = sc.querySelector('.sc-screen'), note = sc.querySelector('.sc-note');
  if (!scroll || !pin || !screen) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = v => Math.min(1, Math.max(0, v));
  const ease = t => 1 - Math.pow(1 - t, 3);

  const power = document.createElement('div'); power.className = 'sc-power'; power.setAttribute('aria-hidden', 'true'); screen.appendChild(power);
  const NOTE_OPEN = note ? note.textContent : '';

  let opened = null, hinted = false;
  const set = p => {
    sc.style.setProperty('--open', ease(clamp(p / 0.72)).toFixed(4));
    sc.style.setProperty('--wake', clamp((p - 0.58) / 0.3).toFixed(4));
    const done = p >= 0.92;
    if (done !== opened) { opened = done; sc.classList.toggle('lid-open', done); if (note) note.textContent = done ? NOTE_OPEN : 'Keep scrolling to open it.'; }
    if (p >= 0.9) sc.classList.add('in');
    if (done && !hinted) hint();
  };

  /* after the lid opens, the first folder pulses gently with a "Click to open" label, until someone uses a folder */
  let hintTimer = 0;
  const stopHint = () => { clearTimeout(hintTimer); sc.querySelectorAll('.sc-fold.sc-nudge').forEach(b => b.classList.remove('sc-nudge')); };
  const hint = () => {
    hinted = true;
    hintTimer = setTimeout(() => { const f = sc.querySelector('.sc-folders .sc-fold'); if (f && !sc.dataset.used) { f.classList.add('sc-nudge'); hintTimer = setTimeout(stopHint, 7000); } }, 700);
  };
  sc.addEventListener('pointerover', e => { if (e.target.closest('.sc-fold')) { sc.dataset.used = '1'; stopHint(); } });
  sc.addEventListener('focusin', e => { if (e.target.closest('.sc-fold')) { sc.dataset.used = '1'; stopHint(); } });

  const wide = () => !reduce && innerWidth >= 1024 && innerHeight >= 620;
  let mode = '', raf = 0, io = null;
  const onScroll = () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const r = scroll.getBoundingClientRect(), run = Math.max(1, r.height - innerHeight);
      set(clamp(-r.top / (run * 0.9)));
    });
  };
  const setup = () => {
    const m = wide() ? 'scroll' : 'view';
    if (m === mode) return;
    mode = m; sc.setAttribute('data-lid', m);
    removeEventListener('scroll', onScroll); if (io) { io.disconnect(); io = null; }
    if (m === 'scroll') {
      if (head && head.parentElement !== pin) pin.insertBefore(head, pin.firstChild);
      addEventListener('scroll', onScroll, { passive: true }); onScroll();
    } else {
      if (head && head.parentElement === pin) sc.insertBefore(head, scroll);
      if (reduce) { set(1); return; }
      if (!opened) set(0);
      io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { sc.classList.add('lid-anim'); requestAnimationFrame(() => set(1)); io.disconnect(); } }), { threshold: 0.35 });
      io.observe(sc.querySelector('.sc-mac'));
    }
  };
  setup();
  let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(setup, 150); });
})();
