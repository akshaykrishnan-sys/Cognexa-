/* Homepage film: silent preview on hover, full film with sound in a modal. */
(function () {
  var sec = document.querySelector('.flm'), modal = document.querySelector('.flm-modal');
  if (!sec || !modal) return;
  var card = sec.querySelector('.flm-card'), loop = sec.querySelector('.flm-loop'), v = modal.querySelector('.flm-v');
  var small = window.matchMedia('(max-width:760px)').matches;
  var canHover = window.matchMedia('(hover:hover) and (pointer:fine)').matches &&
                 !window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  var lastFocus = null, closeT = null, hovering = false;

  // entrance; on desktops the silent preview is fetched once the section is near, so hover starts instantly
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es, o) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        sec.classList.add('is-in');
        if (canHover && !loop.src) { loop.preload = 'auto'; loop.src = loop.dataset.src; }
        o.disconnect();
      });
    }, { threshold: 0.15 }).observe(sec);
  } else sec.classList.add('is-in');

  // static thumbnail until hover; on hover the preview fades in only once a real frame is drawn,
  // resumes where it left off (no seek stall) and fades out before pausing
  if (canHover) {
    var showT = null, pauseT = null;
    var reveal = function () {
      if (!hovering) return;
      if (loop.requestVideoFrameCallback) loop.requestVideoFrameCallback(function () { if (hovering) card.classList.add('is-live'); });
      else showT = setTimeout(function () { if (hovering) card.classList.add('is-live'); }, 60);
    };
    card.addEventListener('mouseenter', function () {
      hovering = true; clearTimeout(pauseT);
      if (!loop.src) { loop.preload = 'auto'; loop.src = loop.dataset.src; }
      var go = function () { var p = loop.play(); if (p && p.then) p.then(reveal).catch(function () {}); else reveal(); };
      if (loop.readyState >= 3) go(); else loop.addEventListener('canplay', function h() { loop.removeEventListener('canplay', h); if (hovering) go(); });
    });
    card.addEventListener('mouseleave', function () {
      hovering = false; clearTimeout(showT); card.classList.remove('is-live');
      pauseT = setTimeout(function () { if (!hovering) loop.pause(); }, 750);
    });
  }

  function open() {
    lastFocus = document.activeElement; clearTimeout(closeT);
    hovering = false; card.classList.remove('is-live'); loop.pause();
    if (!v.src) v.src = small ? v.dataset.srcSm : v.dataset.src;
    modal.hidden = false; document.documentElement.classList.add('flm-lock');
    requestAnimationFrame(function () { requestAnimationFrame(function () { modal.classList.add('is-open'); }); });
    v.muted = false; var p = v.play(); if (p && p.catch) p.catch(function () {});
    modal.querySelector('.flm-x').focus({ preventScroll: true });
    if (window.gtag) gtag('event', 'film_play', { film: 'launch_v4' });
  }
  function close() {
    modal.classList.remove('is-open'); v.pause();
    document.documentElement.classList.remove('flm-lock');
    closeT = setTimeout(function () { modal.hidden = true; }, 450);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  document.querySelectorAll('[data-flm-open]').forEach(function (b) { b.addEventListener('click', open); });
  modal.querySelectorAll('[data-flm-close]').forEach(function (b) { b.addEventListener('click', close); });
  document.addEventListener('keydown', function (e) {
    if (modal.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === v ? modal.querySelector('.flm-x') : v).focus(); }
  });
  v.addEventListener('ended', function () {
    if (window.gtag) gtag('event', 'film_complete', { film: 'launch_v4' });
    setTimeout(close, 1200);
  });
})();
