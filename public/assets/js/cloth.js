/* Our work, second fold: the card is drawn to a canvas, mapped onto a WebGL mesh and moved like fabric.
   The gallery cross-fades through six creatives. Real HTML buttons sit over their drawn twins. */
(function () {
  var d = document, w = window;
  var stage = d.querySelector('[data-cl]'); if (!stage) return;
  var cv = stage.querySelector('.cl-gl'), card = stage.querySelector('.cl-card');
  var items = JSON.parse(d.getElementById('cl-data').textContent);
  var now = d.querySelector('[data-cl-now]'), pauseBtn = d.querySelector('[data-cl-pause]');
  var reduce = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: true });
  if (!gl || !gl.getExtension('OES_standard_derivatives')) return;           // static HTML card stays
  var b1 = card.querySelector('.cl-b1'), b2 = card.querySelector('.cl-b2');

  /* ---------- texture: the card drawn in 2D ---------- */
  var tc = d.createElement('canvas'), tx = tc.getContext('2d');
  var imgs = items.map(function (it) { var i = new Image(); i.decoding = 'async'; i._src = it.src; return i; });
  var cur = 0, nxt = 0, fade = 1, hover = 0, W = 0, H = 0, M = 0.06, dpr = 1, L = null;
  function layout() {
    var r = stage.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(W < 700 ? 1.5 : 2, w.devicePixelRatio || 1);
    var wide = W / H > 1.15, s = W / 1200, P = {};
    if (wide) {
      P.pad = W * 0.072; P.img = { x: W * 0.53, y: H * 0.09, w: W * 0.4, h: H * 0.82 };
      P.tx = P.pad; P.tw = W * 0.4; P.k = 13 * s; P.h = Math.max(30, 56 * s); P.sub = Math.max(15, 19.5 * s); P.btnH = Math.max(42, 52 * s); P.btnF = Math.max(14, 17 * s);
    } else {
      P.pad = W * 0.07; var iw = W - P.pad * 2; P.img = { x: P.pad, y: P.pad, w: iw, h: Math.min(iw * 1.05, H * 0.5) };
      P.tx = P.pad; P.tw = iw; P.k = 12; P.h = Math.max(28, W * 0.085); P.sub = 15; P.btnH = 44; P.btnF = 14;
    }
    P.wide = wide; P.r = Math.max(10, 20 * s); return P;
  }
  function wrap(text, maxW) {
    var words = text.split(' '), lines = [], line = '';
    words.forEach(function (wd) { var t = line ? line + ' ' + wd : wd; if (tx.measureText(t).width > maxW && line) { lines.push(line); line = wd; } else line = t; });
    if (line) lines.push(line); return lines;
  }
  function rr(x, y, w2, h2, r) { tx.beginPath(); tx.moveTo(x + r, y); tx.arcTo(x + w2, y, x + w2, y + h2, r); tx.arcTo(x + w2, y + h2, x, y + h2, r); tx.arcTo(x, y + h2, x, y, r); tx.arcTo(x, y, x + w2, y, r); tx.closePath(); }
  function cover(img, b, alpha) {
    if (!img.complete || !img.naturalWidth) return; var ir = img.naturalWidth / img.naturalHeight, br = b.w / b.h, sw, sh, sx, sy;
    if (ir > br) { sh = img.naturalHeight; sw = sh * br; sx = (img.naturalWidth - sw) / 2; sy = 0; } else { sw = img.naturalWidth; sh = sw / br; sx = 0; sy = (img.naturalHeight - sh) * 0.35; }
    tx.globalAlpha = alpha; tx.drawImage(img, sx, sy, sw, sh, b.x, b.y, b.w, b.h); tx.globalAlpha = 1;
  }
  var SANS = 'Switzer, "Inter Tight", system-ui, sans-serif';
  function paint(ix, tex) {
    if (ix === undefined) { ix = cur; tex = texA; }
    var P = L, mW = W * (1 + 2 * M), mH = H + W * 2 * M;
    tc.width = Math.round(mW * dpr); tc.height = Math.round(mH * dpr);
    tx.setTransform(dpr, 0, 0, dpr, W * M * dpr, W * M * dpr); tx.clearRect(-W * M, -W * M, mW, mH);
    rr(0, 0, W, H, P.r); tx.fillStyle = '#fbfaf8'; tx.fill();
    // gallery
    var b = P.img; tx.save(); rr(b.x, b.y, b.w, b.h, P.r * 0.8); tx.clip(); tx.fillStyle = '#e6e2dc'; tx.fillRect(b.x, b.y, b.w, b.h);
    cover(imgs[ix], b, 1);
    var g = tx.createLinearGradient(0, b.y + b.h * 0.72, 0, b.y + b.h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); tx.fillStyle = g; tx.fillRect(b.x, b.y + b.h * 0.6, b.w, b.h * 0.4);
    var it = items[ix]; tx.fillStyle = '#fff'; tx.font = '500 ' + Math.max(12, P.k * 1.05) + 'px ' + SANS; tx.textBaseline = 'alphabetic';
    tx.fillText(it.n + ', ' + it.t.toLowerCase(), b.x + P.r * 0.9, b.y + b.h - P.r * 0.9); tx.restore();
    // text column
    var y = P.wide ? H * 0.5 : b.y + b.h + P.pad * 0.85;
    tx.font = '600 ' + P.h + 'px ' + SANS; var hl = wrap('Made to move people', P.tw); tx.font = '400 ' + P.sub + 'px ' + SANS; var sl = wrap('Campaign, social and web creative for brands like Kate Spade New York and Faircode, each built on how people actually decide.', P.tw * (P.wide ? 0.92 : 1));
    var blockH = P.k * 2.4 + hl.length * P.h * 1.04 + P.h * 0.45 + sl.length * P.sub * 1.5 + P.sub * 1.4 + P.btnH;
    if (P.wide) y = (H - blockH) / 2;
    tx.fillStyle = '#7a7a78'; tx.font = '500 ' + P.k + 'px ' + SANS; tx.textBaseline = 'top'; tx.fillText('Selected creative', P.tx, y); y += P.k * 2.4;
    tx.fillStyle = '#121212'; tx.font = '600 ' + P.h + 'px ' + SANS; hl.forEach(function (l) { tx.fillText(l, P.tx - P.h * 0.03, y); y += P.h * 1.04; }); y += P.h * 0.45;
    tx.fillStyle = '#5c5c5a'; tx.font = '400 ' + P.sub + 'px ' + SANS; sl.forEach(function (l) { tx.fillText(l, P.tx, y); y += P.sub * 1.5; }); y += P.sub * 1.4;
    // buttons (drawn) + their real twins positioned on top
    tx.font = '600 ' + P.btnF + 'px ' + SANS; var t1 = b1.textContent.replace(/\s+/g, ' ').trim(), t2 = b2.textContent.trim();
    var w1 = tx.measureText(t1).width + P.btnF * 2.6, w2 = tx.measureText(t2).width + P.btnF * 2.6, gap = P.btnF * 0.9, x1 = P.tx, x2 = P.tx + w1 + gap;
    if (x2 + w2 > P.tx + P.tw + 2) { x2 = P.tx; }
    var y2 = x2 === P.tx ? y + P.btnH + gap : y;
    rr(x1, y, w1, P.btnH, P.btnH * 0.18); tx.fillStyle = hover === 1 ? '#000' : '#141414'; tx.fill();
    tx.fillStyle = '#fff'; tx.textBaseline = 'middle'; tx.fillText(t1, x1 + P.btnF * 1.3, y + P.btnH / 2 + 1);
    rr(x2 + 0.75, y2 + 0.75, w2 - 1.5, P.btnH - 1.5, P.btnH * 0.18); tx.fillStyle = hover === 2 ? '#efede9' : '#fbfaf8'; tx.fill(); tx.lineWidth = 1.5; tx.strokeStyle = '#cfccc6'; tx.stroke();
    tx.fillStyle = '#141414'; tx.fillText(t2, x2 + P.btnF * 1.3, y2 + P.btnH / 2 + 1);
    place(b1, x1, y, w1, P.btnH); place(b2, x2, y2, w2, P.btnH);
    P.end = y2 + P.btnH + P.pad * 0.9;
    upload(tex);
  }
  function place(a, x, y, w2, h2) { a.style.left = x + 'px'; a.style.top = y + 'px'; a.style.width = w2 + 'px'; a.style.height = h2 + 'px'; }

  /* ---------- WebGL ---------- */
  var VS = 'attribute vec2 uv;uniform float t;uniform float asp;uniform float mg;uniform float amp;varying vec2 v;varying float z;' +
    'float f(vec2 p){return 0.5*sin(6.0*p.x+1.5*t+1.4*sin(2.0*p.y+0.6*t))+0.34*sin(8.5*p.y*1.0-1.15*t+3.0*p.x)+0.2*sin(13.0*p.x+6.0*p.y+2.2*t)+0.12*sin(19.0*p.y-17.0*p.x+1.7*t);}' +
    'void main(){vec2 p=uv;float h=f(p);float e=0.35+0.65*max(abs(p.x-0.5),abs(p.y-0.5))*2.0;z=amp*h*e;' +
    'vec2 q=p+vec2(0.0026*sin(5.0*p.y+1.3*t)*e,0.0045*sin(4.0*p.x+1.1*t)*e)*(amp/0.012);' +
    'float s=1.0/(1.0-z*2.2);vec2 c=(q-0.5)*s+0.5;' +
    'float W=1.0+2.0*mg;vec2 clip=vec2((c.x+mg)/W*2.0-1.0,1.0-(c.y*asp+mg)/(asp+2.0*mg)*2.0);' +
    'v=vec2((p.x+mg)/W,(p.y*asp+mg)/(asp+2.0*mg));gl_Position=vec4(clip,0.0,1.0);}';
  var FS = '#extension GL_OES_standard_derivatives : enable\nprecision mediump float;uniform sampler2D tex;uniform sampler2D tex2;uniform float mx;varying vec2 v;varying float z;' +
    'void main(){vec4 c=mix(texture2D(tex,v),texture2D(tex2,v),mx);vec3 n=normalize(vec3(-dFdx(z)*900.0,dFdy(z)*900.0,1.0));vec3 L=normalize(vec3(-0.45,0.55,0.9));' +
    'float lam=dot(n,L);float sh=mix(0.8,1.07,lam*0.5+0.5);float sp=pow(max(dot(reflect(-L,n),vec3(0.0,0.0,1.0)),0.0),14.0)*0.1;' +
    'gl_FragColor=vec4(c.rgb*sh+sp*c.a,c.a);}';
  function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  var prog;
  try { prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link'); }
  catch (e) { return; }
  gl.useProgram(prog);
  var NX = 64, NY = 36, verts = [], idx = [];
  for (var j = 0; j <= NY; j++) for (var i = 0; i <= NX; i++) verts.push(i / NX, j / NY);
  for (j = 0; j < NY; j++) for (i = 0; i < NX; i++) { var a = j * (NX + 1) + i; idx.push(a, a + 1, a + NX + 1, a + 1, a + NX + 2, a + NX + 1); }
  var vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
  var ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(prog, 'uv'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var U = { t: gl.getUniformLocation(prog, 't'), asp: gl.getUniformLocation(prog, 'asp'), mg: gl.getUniformLocation(prog, 'mg'), amp: gl.getUniformLocation(prog, 'amp') };
  function mkTex() { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
  var texA = mkTex(), texB = mkTex();
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.uniform1i(gl.getUniformLocation(prog, 'tex'), 0); gl.uniform1i(gl.getUniformLocation(prog, 'tex2'), 1); var uMx = gl.getUniformLocation(prog, 'mx');
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  function upload(t) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tc); }
  function size() {
    L = layout(); var cw = W * (1 + 2 * M), ch = H + W * 2 * M;
    cv.style.left = -W * M + 'px'; cv.style.top = -W * M + 'px'; cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
    cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); gl.viewport(0, 0, cv.width, cv.height); paint();
    if (!L.wide && !fit && Math.abs(L.end - H) > 4) { fit = true; stage.style.height = Math.ceil(L.end) + 'px'; size(); fit = false; }
  }
  var fit = false;
  var clock = 0, last = 0, running = !reduce, inView = false, raf = 0, amp = 0.012, hold = 0;
  function draw() {
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texA); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texB); gl.uniform1f(uMx, fade < 1 ? fade : 0);
    gl.uniform1f(U.t, clock); gl.uniform1f(U.asp, H / W); gl.uniform1f(U.mg, M); gl.uniform1f(U.amp, amp);
    gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
  }
  function frame(ts) {
    var dt = last ? Math.min(0.05, (ts - last) / 1000) : 0; last = ts;
    if (running) {
      clock += dt; hold += dt;
      if (fade < 1) { fade = Math.min(1, fade + dt / 0.9); if (fade >= 1) { cur = nxt; var tmp = texA; texA = texB; texB = tmp; } }
      else if (hold > 3.6) { hold = 0; nxt = (cur + 1) % items.length; paint(nxt, texB); fade = 0; if (now) now.textContent = 'Now showing: ' + items[nxt].n; }
    }
    draw();
    raf = (running && inView && !d.hidden) ? requestAnimationFrame(frame) : 0;
  }
  function start() { if (!raf && inView && !d.hidden) { last = 0; raf = requestAnimationFrame(frame); } }
  var go = function () { stage.classList.add('is-gl'); if (pauseBtn) pauseBtn.hidden = false; size(); draw(); start(); };
  var booted = false;
  function boot() {
    if (booted) return; booted = true; imgs.forEach(function (i) { i.src = i._src; });
    (d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve()).then(function () {
      var pending = imgs.slice(0, 1).map(function (i) { return i.decode ? i.decode().catch(function () {}) : null; });
      Promise.all(pending).then(go);
    });
  }
  imgs.forEach(function (i, k) { i.addEventListener('load', function () { if (L && k === cur) { paint(); draw(); } }); });
  w.addEventListener('resize', function () { if (L) { size(); draw(); } });
  if ('IntersectionObserver' in w) new IntersectionObserver(function (e) { inView = e[0].isIntersecting; if (inView) (w.requestIdleCallback || setTimeout)(boot, { timeout: 600 }); if (L) start(); }, { rootMargin: '0px' }).observe(stage); else { inView = true; boot(); }
  d.addEventListener('visibilitychange', function () { if (L) start(); });
  [[b1, 1], [b2, 2]].forEach(function (p) { p[0].addEventListener('pointerenter', function () { hover = p[1]; if (L) { paint(); draw(); } }); p[0].addEventListener('pointerleave', function () { hover = 0; if (L) { paint(); draw(); } }); });
  function label() { if (pauseBtn) { pauseBtn.textContent = running ? 'Pause motion' : 'Play motion'; pauseBtn.setAttribute('aria-pressed', running ? 'false' : 'true'); } }
  if (pauseBtn) pauseBtn.addEventListener('click', function () { running = !running; label(); start(); });
  label();
})();
