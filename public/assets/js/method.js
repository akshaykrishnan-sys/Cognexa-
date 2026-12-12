/* Method page: archive footage loop, spoken guide with captions, scroll rail, and the decision experiment. */
(function () {
  var d = document, w = window;
  var reduce = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var small = w.matchMedia('(max-width: 760px)').matches;

  /* 1. Background footage: phones get a portrait cut; reduced motion keeps the still; plays only while visible */
  var vid = d.querySelector('.mx-vid'), pauseBtn = d.querySelector('[data-mx-pause]'), userPaused = reduce;
  if (vid) {
    if (small && vid.dataset.posterSm) vid.poster = vid.dataset.posterSm;
    var setLabel = function () { if (pauseBtn) { pauseBtn.textContent = userPaused ? 'Play footage' : 'Pause footage'; pauseBtn.setAttribute('aria-label', userPaused ? 'Play the background footage' : 'Pause the background footage'); } };
    var load = function () { if (!vid.src) vid.src = small ? vid.dataset.srcSm : vid.dataset.src; };
    var play = function () { if (userPaused) return; load(); var p = vid.play(); if (p && p.catch) p.catch(function () {}); };
    setLabel();
    if ('IntersectionObserver' in w) new IntersectionObserver(function (e) { e[0].isIntersecting ? play() : vid.pause(); }, { threshold: 0.1 }).observe(vid);
    else play();
    if (pauseBtn) pauseBtn.addEventListener('click', function () { userPaused = !userPaused; userPaused ? vid.pause() : play(); setLabel(); });
  }

  /* 2. Spoken guide: never autoplays; captions and the matching move follow the voice */
  var CUES = [
    [0.74, 3.15, 'People rarely tell you why they didn’t buy.'], [3.79, 5.24, 'They just... stop.'],
    [6.37, 9.0, 'The Decision Moment Method starts right there.'], [10.1, 10.6, 'Find.', 'find'],
    [11.48, 17.96, 'We read the numbers, then watch real behaviour, and mark every place people slow down, stall, or turn back.', 'find'],
    [18.79, 19.37, 'Frame.', 'frame'], [20.14, 28.27, 'Every pause has a cause. A doubt. An effort. A risk. A habit. We name it, and rank it by what it costs you.', 'frame'],
    [28.98, 29.45, 'Make.', 'make'], [30.16, 35.21, 'The same team designs and builds exactly what the diagnosis calls for. Nothing more.', 'make'],
    [35.86, 36.37, 'Move.', 'move'], [37.09, 43.37, 'Before any work starts, we agree one behaviour and its baseline. Then we measure what actually moved.', 'move'],
    [44.08, 46.98, 'Understand the human. Change the outcome.']];
  var btn = d.querySelector('[data-mx-listen]'), au = d.querySelector('.mx-audio'), cap = d.querySelector('[data-mx-cap]');
  var tEl = btn && btn.querySelector('.mx-t'), lab = btn && btn.querySelector('.mx-listen-l'), spoken = null;
  var fmt = function (s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); };
  var mark = function (step) {
    if (step === spoken) return; spoken = step;
    d.querySelectorAll('[data-mx-move]').forEach(function (m) { m.classList.toggle('is-spoken', m.dataset.mxMove === step); });
  };
  var reset = function () {
    btn.setAttribute('aria-pressed', 'false'); btn.classList.remove('is-on'); lab.textContent = 'Listen to the method';
    tEl.textContent = fmt(au.duration || 47); cap.hidden = true; mark(null);
  };
  if (btn && au) {
    btn.addEventListener('click', function () {
      if (!au.src) au.src = au.dataset.src;
      if (au.paused) {
        var p = au.play(); if (p && p.catch) p.catch(reset);
        btn.setAttribute('aria-pressed', 'true'); btn.classList.add('is-on'); lab.textContent = 'Pause';
      } else { au.pause(); btn.setAttribute('aria-pressed', 'false'); btn.classList.remove('is-on'); lab.textContent = 'Resume'; cap.hidden = true; }
    });
    au.addEventListener('timeupdate', function () {
      var t = au.currentTime, c = null;
      for (var i = 0; i < CUES.length; i++) if (t >= CUES[i][0] - 0.05 && t <= CUES[i][1] + 0.35) c = CUES[i];
      tEl.textContent = fmt((au.duration || 47) - t);
      if (c) { if (cap.textContent !== c[2]) cap.textContent = c[2]; cap.hidden = false; } else cap.hidden = true;
      var step = null; for (var j = 0; j < CUES.length; j++) if (CUES[j][3] && t >= CUES[j][0]) step = CUES[j][3];
      mark(t > 43.6 ? null : step);
    });
    au.addEventListener('ended', function () { au.currentTime = 0; reset(); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !au.paused) btn.click(); });
  }

  /* 3. Rail: sits under the header while it shows, at the top when it hides; the move in view is marked as current */
  var hdr = d.querySelector('.hdr'), rail = d.querySelector('.mx-rail');
  if (hdr && rail) {
    var place = function () { d.documentElement.style.setProperty('--mx-top', hdr.classList.contains('is-hidden') ? '0px' : hdr.offsetHeight + 'px'); };
    place(); new MutationObserver(place).observe(hdr, { attributes: true, attributeFilter: ['class'] }); w.addEventListener('resize', place);
  }
  var links = d.querySelectorAll('[data-mx-step]');
  if (links.length && 'IntersectionObserver' in w) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (a) { var on = a.dataset.mxStep === e.target.dataset.mxMove; a.classList.toggle('is-cur', on); on ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'); }); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    d.querySelectorAll('[data-mx-move]').forEach(function (m) { io.observe(m); });
  }

  /* 4. The experiment: time from first sight of the choice to the click, and how often attention switched sides */
  var labBox = d.querySelector('[data-mx-lab]');
  if (labBox) {
    var opts = labBox.querySelectorAll('.mx-opt'), res = labBox.querySelector('[data-mx-res]');
    var t0 = 0, last = null, switches = 0, done = false;
    var start = function () { if (!t0) t0 = performance.now(); };
    var lean = function (o) { if (done) return; start(); if (last && last !== o) switches++; last = o; };
    if ('IntersectionObserver' in w) new IntersectionObserver(function (e) { if (e[0].isIntersecting) start(); }, { threshold: 0.6 }).observe(labBox.querySelector('.mx-opts'));
    opts.forEach(function (o) {
      o.addEventListener('pointerenter', function () { lean(o.dataset.opt); });
      o.addEventListener('focus', function () { lean(o.dataset.opt); });
      o.addEventListener('click', function () {
        if (done) return; start(); done = true;
        var secs = (performance.now() - t0) / 1000;
        opts.forEach(function (x) { x.classList.toggle('is-picked', x === o); x.setAttribute('aria-pressed', x === o ? 'true' : 'false'); x.disabled = x !== o; });
        res.querySelector('[data-mx-sec]').textContent = secs.toFixed(1);
        res.querySelector('[data-mx-sw]').textContent = String(switches);
        res.querySelector('[data-mx-read]').textContent = o.dataset.opt === 'monthly'
          ? 'You paid more to keep the exit open. For many people the fear of being stuck outweighs a saving: that is loss aversion, and it shapes pricing pages every day.'
          : 'You paid upfront for the discount. For some people a commitment feels like a saving; for others the same plan reads as a risk. The price is identical, the feeling is not.';
        res.hidden = false;
      });
    });
    labBox.querySelector('[data-mx-again]').addEventListener('click', function () {
      done = false; t0 = performance.now(); switches = 0; last = null; res.hidden = true;
      opts.forEach(function (x) { x.classList.remove('is-picked'); x.removeAttribute('aria-pressed'); x.disabled = false; });
      opts[0].focus();
    });
  }
})();

/* Interludes and the drawn verbs */
(function () {
  var d = document, w = window;
  var reduce = w.matchMedia('(prefers-reduced-motion: reduce)').matches, small = w.matchMedia('(max-width: 760px)').matches;
  var hero = d.querySelector('[data-mx-pause]');
  d.querySelectorAll('.mx-ivid').forEach(function (v) {
    if (small && v.dataset.posterSm) v.poster = v.dataset.posterSm;
    if (reduce || !('IntersectionObserver' in w)) return;
    new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { if (v.dataset.off) return; if (!v.src) v.src = small ? v.dataset.srcSm : v.dataset.src; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else v.pause();
    }, { threshold: 0.25 }).observe(v);
  });
  /* the hero's pause control also stills the interludes, so one choice covers the page */
  if (hero) hero.addEventListener('click', function () {
    var off = /Play/.test(hero.textContent);
    d.querySelectorAll('.mx-ivid').forEach(function (v) { off ? v.pause() : (v.src && v.play().catch(function () {})); v.dataset.off = off ? '1' : ''; });
  });
  /* the rail turns dark while footage sits under it */
  var rail = d.querySelector('.mx-rail');
  if (rail && 'IntersectionObserver' in w) {
    var over = new Set();
    var ro = new IntersectionObserver(function (es) { es.forEach(function (e) { e.isIntersecting ? over.add(e.target) : over.delete(e.target); }); rail.classList.toggle('on-dark', over.size > 0); }, { rootMargin: '-60px 0px -88% 0px' });
    d.querySelectorAll('.mx-int').forEach(function (i) { ro.observe(i); });
  }
  if (reduce || !('IntersectionObserver' in w)) return;
  d.documentElement.classList.add('mx-draw');
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-drawn'); io.unobserve(e.target); } });
  }, { threshold: 0.35 });
  d.querySelectorAll('.mx-move, .mx-int').forEach(function (m) { io.observe(m); });
})();

/* Sound: off by default. When switched on, each archive scene has its own room tone; reading sections stay quiet. */
(function () {
  var d = document, w = window, AC = w.AudioContext || w.webkitAudioContext;
  var btn = d.querySelector('[data-mx-snd]'), fx = d.querySelector('[data-mx-snd-fx]');
  if (!btn || !AC) { if (btn) btn.hidden = true; return; }
  var ctx, on = false, bufs = {}, gains = {}, guide = d.querySelector('.mx-audio');
  var scenes = [[d.querySelector('.mx-hero'), { room: 0.55 }]];
  d.querySelectorAll('.mx-int').forEach(function (el, i) { scenes.push([el, i === 0 ? { room: 0.85 } : { board: 1, room: 0.12 }]); });
  var visible = new Map();
  function target() {
    var t = { room: 0, board: 0 };
    scenes.forEach(function (s) { var r = visible.get(s[0]) || 0; if (r > 0.15) Object.keys(s[1]).forEach(function (k) { t[k] = Math.max(t[k], s[1][k] * Math.min(1, r * 1.6)); }); });
    var duck = guide && !guide.paused ? 0.22 : 1;
    Object.keys(gains).forEach(function (k) { gains[k].gain.setTargetAtTime(on ? t[k] * duck : 0, ctx.currentTime, 0.5); });
  }
  function load(name) {
    return fetch('/assets/audio/amb-' + name + '.mp3').then(function (r) { return r.arrayBuffer(); }).then(function (a) {
      return new Promise(function (res, rej) { ctx.decodeAudioData(a, res, rej); });
    }).then(function (b) {
      var g = ctx.createGain(); g.gain.value = 0; g.connect(ctx.destination); gains[name] = g;
      var src = ctx.createBufferSource(); src.buffer = b; src.loop = true; src.loopStart = 0.06; src.loopEnd = b.duration - 0.06; src.connect(g); src.start(0, 0.06);
    });
  }
  function set(v) {
    on = v; btn.setAttribute('aria-pressed', on ? 'true' : 'false'); btn.textContent = on ? 'Sound: on' : 'Sound: off';
    if (fx) fx.hidden = !on;
    if (on) {
      if (!ctx) { ctx = new AC(); Promise.all([load('room'), load('board')]).then(target).catch(function () { set(false); btn.hidden = true; }); }
      if (ctx.state === 'suspended') ctx.resume();
    }
    if (ctx) target();
  }
  btn.addEventListener('click', function () { set(!on); });
  if (fx) fx.addEventListener('click', function () { set(false); btn.focus({ preventScroll: true }); });
  if ('IntersectionObserver' in w) {
    var th = []; for (var i = 0; i <= 10; i++) th.push(i / 10);
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { visible.set(e.target, e.intersectionRatio); }); if (ctx) target(); }, { threshold: th });
    scenes.forEach(function (s) { io.observe(s[0]); });
  }
  if (guide) { guide.addEventListener('play', function () { if (ctx) target(); }); guide.addEventListener('pause', function () { if (ctx) target(); }); }
  d.addEventListener('visibilitychange', function () { if (ctx) d.hidden ? ctx.suspend() : on && ctx.resume(); });
})();
