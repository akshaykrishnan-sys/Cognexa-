/* Work showcase: the MacBook lid opens as the section scrolls into place, the screen boots (Cognexa mark and a progress bar),
   then the desktop and folders appear and the first folder invites a click. Scroll drives the lid through an eased follow,
   so it glides rather than jumps; the boot runs on its own clock once the lid is fully open. Runs on every device. */
(() => {
  const sc = document.querySelector('.sc[data-sc]'); if (!sc) return;
  const scroll = sc.querySelector('.sc-scroll'), pin = sc.querySelector('.sc-pin'), head = sc.querySelector('.sc-head'), screen = sc.querySelector('.sc-screen'), note = sc.querySelector('.sc-note');
  if (!scroll || !pin || !screen) return;
  const clamp = v => Math.min(1, Math.max(0, v));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  /* boot screen: black, the Cognexa mark, a thin progress bar */
  const power = document.createElement('div'); power.className = 'sc-power'; power.setAttribute('aria-hidden', 'true');
  power.innerHTML = '<div class="sc-boot"><img src="/favicon.svg" alt="" width="64" height="64"><span class="sc-bar"><i></i></span></div>';
  screen.appendChild(power);
  const NOTE_OPEN = note ? note.textContent : '', NOTE_CLOSED = 'Keep scrolling to open it.';

  let state = '', bootT = 0, hinted = false, hintT = 0;
  const setState = s => {
    if (s === state) return; state = s;
    sc.classList.toggle('lid-boot', s === 'boot'); sc.classList.toggle('lid-open', s === 'open');
    if (note) note.textContent = s === 'open' ? NOTE_OPEN : s === 'boot' ? 'Starting up.' : NOTE_CLOSED;
    clearTimeout(bootT);
    if (s === 'boot') bootT = setTimeout(() => setState('open'), 1700);
    if (s === 'open') { sc.classList.add('in'); if (!hinted) nudge(); }
  };

  /* first-folder nudge, once, until someone uses a folder */
  const stopNudge = () => { clearTimeout(hintT); sc.querySelectorAll('.sc-fold.sc-nudge').forEach(b => b.classList.remove('sc-nudge')); };
  const nudge = () => { hinted = true; hintT = setTimeout(() => { const f = sc.querySelector('.sc-folders .sc-fold'); if (f && !sc.dataset.used) { f.classList.add('sc-nudge'); hintT = setTimeout(stopNudge, 7000); } }, 900); };
  ['pointerover', 'focusin'].forEach(ev => sc.addEventListener(ev, e => { if (e.target.closest('.sc-fold')) { sc.dataset.used = '1'; stopNudge(); } }));

  /* eased follow: the lid chases the scroll position, so trackpads, wheels and touch all look smooth */
  let target = 0, cur = 0, raf = 0, last = 0;
  const apply = () => {
    sc.style.setProperty('--open', ease(cur).toFixed(4));
    if (cur >= 0.995 && target >= 0.995) { if (state !== 'open') setState('boot'); }
    else if (cur < 0.9) setState('closed');
  };
  const loop = now => {
    raf = 0;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60; last = now;
    const d = target - cur, k = 1 - Math.exp(-dt / 0.11);
    cur = Math.abs(d) < 0.0008 ? target : cur + d * k;
    apply();
    if (cur !== target) raf = requestAnimationFrame(loop); else last = 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
  const read = () => {
    const r = scroll.getBoundingClientRect(), run = Math.max(1, r.height - innerHeight);
    target = clamp(-r.top / (run * 0.55));
    kick();
  };

  const tall = () => innerHeight >= 520;
  let mode = '';
  const setup = () => {
    const m = tall() ? 'scroll' : 'view';
    if (m === mode) { if (m === 'scroll') read(); return; }
    mode = m; sc.setAttribute('data-lid', m);
    if (m === 'scroll') {
      if (head && head.parentElement !== pin) pin.insertBefore(head, pin.firstChild);
      addEventListener('scroll', read, { passive: true }); read();
    } else {
      removeEventListener('scroll', read);
      if (head && head.parentElement === pin) sc.insertBefore(head, scroll);
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { target = 1; kick(); io.disconnect(); } }), { threshold: 0.4 });
      io.observe(sc.querySelector('.sc-mac'));
    }
  };
  setState('closed'); apply(); setup();
  let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(setup, 150); });
})();
