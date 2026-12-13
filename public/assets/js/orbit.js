/* Our work hero: licensed orbit gallery loop. Phones get a portrait cut; plays only while visible; reduced motion keeps the still. */
(function () {
  var d = document, w = window, v = d.querySelector('.ob-vid'), btn = d.querySelector('[data-ob-pause]');
  if (!v) return;
  var small = w.matchMedia('(max-width: 760px)').matches, off = w.matchMedia('(prefers-reduced-motion: reduce)').matches, inView = true;
  if (small && v.dataset.posterSm) v.poster = v.dataset.posterSm;
  function play() { if (off || !inView) return; if (!v.src) v.src = small ? v.dataset.srcSm : v.dataset.src; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  function label() { if (btn) { btn.textContent = off ? 'Play motion' : 'Pause motion'; btn.setAttribute('aria-pressed', off ? 'true' : 'false'); } }
  if ('IntersectionObserver' in w) new IntersectionObserver(function (e) { inView = e[0].isIntersecting; inView ? play() : v.pause(); }, { threshold: 0.05 }).observe(v); else play();
  if (btn) btn.addEventListener('click', function () { off = !off; off ? v.pause() : play(); label(); });
  label();
})();
