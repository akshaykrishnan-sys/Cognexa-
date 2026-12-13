/* Motion library: each loop plays only while on screen; the Cognexa tag on the neon piece follows the video's own reveal timing. */
(function () {
  var d = document, w = window, off = w.matchMedia('(prefers-reduced-motion: reduce)').matches, small = w.matchMedia('(max-width: 760px)').matches;
  var vids = [].slice.call(d.querySelectorAll('.lib-vid')), btn = d.querySelector('[data-lib-pause]'), seen = new Map();
  function play(v) { if (off || !seen.get(v)) return; if (!v.src) v.src = small ? v.dataset.srcSm : v.dataset.src; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  vids.forEach(function (v) {
    if ('IntersectionObserver' in w) new IntersectionObserver(function (e) { seen.set(v, e[0].isIntersecting); e[0].isIntersecting ? play(v) : v.pause(); }, { threshold: 0.3 }).observe(v);
    else { seen.set(v, true); play(v); }
  });
  var neon = d.querySelector('.lib-neon'), nv = neon && neon.querySelector('video');
  function sync() {
    if (!nv) return;
    var t = nv.currentTime || 0, still = off || !nv.src;
    neon.style.setProperty('--tag', still ? 1 : Math.max(0, Math.min(1, (t - 0.9) / 0.45)));
    neon.style.setProperty('--line', still ? 1 : Math.max(0, Math.min(1, (t - 1.8) / 0.8)));
    if (!still && !nv.paused) requestAnimationFrame(sync);
  }
  if (nv) { nv.addEventListener('play', sync); nv.addEventListener('seeked', sync); sync(); }
  function label() { if (btn) { btn.textContent = off ? 'Play motion' : 'Pause motion'; btn.setAttribute('aria-pressed', off ? 'true' : 'false'); } }
  if (btn) btn.addEventListener('click', function () { off = !off; vids.forEach(function (v) { off ? v.pause() : play(v); }); label(); sync(); });
  label();
})();
