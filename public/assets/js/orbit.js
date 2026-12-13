/* Our work: orbit gallery. Tiles of real work fly toward the viewer through a tunnel around the headline. */
(function () {
  var d = document, w = window;
  var field = d.querySelector('[data-ob]'), dataEl = d.getElementById('ob-data');
  if (!field || !dataEl) return;
  var items = JSON.parse(dataEl.textContent);
  var cap = d.querySelector('[data-ob-cap]'), btn = d.querySelector('[data-ob-pause]');
  var capDefault = cap ? cap.textContent : '';
  var reduce = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var small = w.matchMedia('(max-width: 760px)').matches;
  if (small) items = items.filter(function (_, i) { return i % 3 !== 2; });
  var N = items.length, GA = Math.PI * (3 - Math.sqrt(5));
  var F = 900, ZFAR = -2400, ZNEAR = 640, CYCLE = small ? 26 : 30;
  var tiles = items.map(function (it, i) {
    var el = d.createElement(it.href ? 'a' : 'div');
    el.className = 'ob-t'; if (it.href) { el.href = it.href; el.tabIndex = -1; }
    var im = d.createElement('img'); im.src = it.src; im.width = it.w; im.height = it.h; im.alt = ''; im.decoding = 'async'; im.draggable = false;
    el.appendChild(im); field.appendChild(el);
    var r = (Math.sin(i * 12.9898) * 43758.5453) % 1; r = Math.abs(r);
    var t = { el: el, it: it, a: i * GA, rad: 0.62 + 0.38 * ((i * 0.618) % 1), ph: i / N, rz: (r - 0.5) * 34, ar: it.w / it.h };
    el.addEventListener('pointerenter', function () { hover = t; if (cap) cap.textContent = it.n + ' · ' + it.t + (it.href ? ' · open the case study' : ''); });
    el.addEventListener('pointerleave', function () { if (hover === t) { hover = null; if (cap) cap.textContent = capDefault; } });
    return t;
  });
  var W = 0, H = 0, B = 150, R = 600, R0 = 300, hover = null, running = !reduce, inView = true, t0 = performance.now(), clock = 0, speed = 1, last = t0;
  function size() {
    W = field.clientWidth; H = field.clientHeight;
    B = Math.max(small ? 100 : 132, Math.min(230, Math.min(W, H) * (small ? 0.27 : 0.22)));
    R = Math.max(W, H) * (small ? 0.42 : 0.34);
    R0 = small ? Math.min(W * 0.5, H * 0.32) : Math.min(W * 0.36, H * 0.44);
  }
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    var target = hover ? 0.12 : 1; speed += (target - speed) * Math.min(1, dt * 4);
    if (running && inView) clock += dt * speed;
    draw();
    if (running && inView && !d.hidden) raf = requestAnimationFrame(frame); else raf = 0;
  }
  function draw() {
    var spin = clock * 0.035, cx = W / 2, cy = H / 2;
    for (var i = 0; i < N; i++) {
      var t = tiles[i], p = (t.ph + clock / CYCLE) % 1;
      var z = ZFAR + (ZNEAR - ZFAR) * p, s = F / (F - z);
      var a = t.a + spin, rr = R0 + R * t.rad * (s - 0.25), x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * 0.9;
      var op = Math.min(1, p / 0.14) * Math.min(1, (1 - p) / 0.06);
      var wpx = t.ar >= 1 ? B : B * t.ar, hpx = t.ar >= 1 ? B / t.ar : B;
      if (x < -wpx * s || x > W + wpx * s || y < -hpx * s || y > H + hpx * s) op = 0;
      var ry = Math.cos(a) * -22, rx = Math.sin(a) * 18;
      t.el.style.width = wpx + 'px'; t.el.style.height = hpx + 'px';
      t.el.style.opacity = op.toFixed(3);
      t.el.style.zIndex = String(Math.round(p * 100));
      t.el.style.transform = 'translate3d(' + (x - wpx / 2).toFixed(1) + 'px,' + (y - hpx / 2).toFixed(1) + 'px,0) scale(' + s.toFixed(4) + ') rotateX(' + rx.toFixed(1) + 'deg) rotateY(' + ry.toFixed(1) + 'deg) rotate(' + (t.rz + spin * 8).toFixed(1) + 'deg)';
      t.el.style.pointerEvents = op > 0.5 ? 'auto' : 'none';
    }
  }
  var raf = 0;
  function start() { if (!raf && running && inView && !d.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  size(); clock = reduce ? 9 : 0; draw(); field.classList.add('is-ready');
  w.addEventListener('resize', function () { size(); draw(); });
  if ('IntersectionObserver' in w) new IntersectionObserver(function (e) { inView = e[0].isIntersecting; start(); }, { threshold: 0 }).observe(field);
  d.addEventListener('visibilitychange', start);
  function label() { if (btn) { btn.textContent = running ? 'Pause motion' : 'Play motion'; btn.setAttribute('aria-pressed', running ? 'false' : 'true'); } }
  if (btn) btn.addEventListener('click', function () { running = !running; label(); start(); });
  label(); start();
})();
