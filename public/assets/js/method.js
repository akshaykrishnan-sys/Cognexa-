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
