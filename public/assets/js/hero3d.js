/* About page hero: three worlds (behaviour, narrative, technology) that meet in one system. Needs three.js r128. */
(function () {
  if (!document.getElementById('g3')) return;

  'use strict';

  var hero   = document.getElementById('g3');
  var stage  = hero.querySelector('.g3-stage');
  var canvas = document.getElementById('g3-canvas');
  var labelsEl = document.getElementById('g3-labels');
  var cue    = document.getElementById('g3-cue');
  var railBtns = Array.prototype.slice.call(document.querySelectorAll('#g3-rail button'));
  var panels = [
    { el: document.getElementById('g3-p1'), a: -1,   b: -0.5, c: 0.13, d: 0.22 },
    { el: document.getElementById('g3-p2'), a: 0.20, b: 0.29, c: 0.44, d: 0.50 },
    { el: document.getElementById('g3-p3'), a: 0.50, b: 0.58, c: 0.70, d: 0.77 },
    { el: document.getElementById('g3-p4'), a: 0.80, b: 0.90, c: 1.10, d: 1.20 }
  ];

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PHONE = window.innerWidth < 761;   /* phones: lower resolution and half the particles, so the scene stays smooth */

  /* ---------- small helpers ---------- */
  function clamp(x, a, b) { return Math.min(b, Math.max(a, x)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function gauss() { return (Math.random() + Math.random() + Math.random() - 1.5) / 1.5; }

  if (!window.THREE) { hero.classList.add('g3-off'); return; }

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' });
  } catch (e) {
    hero.classList.add('g3-off');
    return;
  }

  /* software WebGL (no GPU): every frame costs the CPU a lot, so draw only while the visitor scrolls */
  var SOFT = false;
  try { var gl0 = renderer.getContext(), dbg0 = gl0.getExtension('WEBGL_debug_renderer_info'); SOFT = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(dbg0 ? String(gl0.getParameter(dbg0.UNMASKED_RENDERER_WEBGL)) : ''); } catch (e) {}

  var css = getComputedStyle(hero);
  function tok(name) { return new THREE.Color(css.getPropertyValue(name).trim() || '#ffffff'); }
  var C = {
    bg: tok('--bg'), behaviour: tok('--behaviour'), narrative: tok('--narrative'),
    technology: tok('--technology'), core: tok('--core')
  };
  renderer.setClearColor(C.bg, 1);

  /* ---------- the Milky Way: a galactic band (warm core, blue arms, dark dust lanes) and a twinkling star field.
     It drifts slowly, turns with scroll and leans with the pointer. The glow is drawn at a third of the resolution. ---------- */
  var sky = (function () {
    var N = new THREE.Vector3(-0.32, 0.92, 0.22).normalize();
    var fwd = new THREE.Vector3(0, 0, -1), E = fwd.clone().sub(N.clone().multiplyScalar(fwd.dot(N))).normalize(), F = new THREE.Vector3().crossVectors(N, E);
    var CD = E.clone().multiplyScalar(Math.cos(0.95)).add(F.clone().multiplyScalar(Math.sin(0.95))).normalize();
    var cam = new THREE.PerspectiveCamera(50, 1, 0.1, 100); cam.rotation.order = 'YXZ';
    var rt = new THREE.WebGLRenderTarget(8, 8, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
    var GLSL_NOISE = [
      'float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
      'float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);',
      '  return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }',
      'float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int k = 0; k < 6; k++){ v += a * n(p); p = p * 2.07 + vec2(1.7, 9.2); a *= 0.5; } return v; }'].join('\n');
    var su = { uT: { value: 0 }, uN: { value: N }, uE: { value: E }, uF: { value: F }, uC: { value: CD } };
    var band = new THREE.Mesh(new THREE.SphereGeometry(50, 64, 32), new THREE.ShaderMaterial({
      uniforms: su, side: THREE.BackSide, depthWrite: false,
      vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: ['uniform float uT; uniform vec3 uN, uE, uF, uC; varying vec3 vD;', GLSL_NOISE,
        'void main(){',
        '  vec3 d = normalize(vD);',
        '  float lat = asin(clamp(dot(d, uN), -1.0, 1.0));',
        '  float lon = atan(dot(d, uF), dot(d, uE));',
        '  float toC = acos(clamp(dot(d, uC), -1.0, 1.0));',
        '  float bulge = exp(-pow(toC / 0.5, 2.0));',
        '  float w = 0.13 + 0.2 * bulge;',
        '  float bandF = exp(-lat * lat / (w * w));',
        '  vec2 g = vec2(lon * 3.2, lat * 10.0);',
        '  float t = uT * 0.012;',
        '  float n1 = fbm(g + vec2(t, 0.0));',
        '  float n2 = fbm(g * 2.3 + vec2(7.0, -t));',
        '  float lane = smoothstep(0.42, 0.72, fbm(vec2(lon * 5.0, lat * 26.0) + vec2(3.0, t))) * exp(-pow((lat + 0.02 * sin(lon * 6.0)) / 0.06, 2.0));',
        '  vec3 col = vec3(0.42, 0.52, 0.78) * bandF * (0.25 + 0.75 * n1) * 0.55;',
        '  col += vec3(1.0, 0.82, 0.60) * bulge * bandF * (0.55 + 0.6 * n2) * 0.8;',
        '  col += vec3(0.96, 0.62, 0.22) * bulge * exp(-lat * lat / 0.004) * 0.35;',
        '  col += vec3(0.80, 0.40, 0.42) * pow(n2, 5.0) * bandF * 0.5;',
        '  col *= 1.0 - 0.85 * lane;',
        '  col *= 0.42;',
        '  col += vec3(0.03, 0.045, 0.09) * smoothstep(0.35, 0.85, fbm(vec2(lon, lat) * 2.0 + 11.0));',
        '  gl_FragColor = vec4(col, 1.0);',
        '}'].join('\n')
    }));
    var bandScene = new THREE.Scene(); bandScene.add(band);

    // stars: two thirds crowd the band, the rest scatter across the sky
    var NS = PHONE ? 4500 : 9000, pos = new Float32Array(NS * 3), sz = new Float32Array(NS), col = new Float32Array(NS * 3), ph = new Float32Array(NS);
    var tints = [[1, 1, 1], [0.78, 0.86, 1], [1, 0.9, 0.74], [1, 0.8, 0.62], [0.86, 0.92, 1]];
    for (var s = 0; s < NS; s++) {
      var d = new THREE.Vector3();
      if (s < NS * 0.66) {
        var lo = (Math.random() * 2 - 1) * Math.PI, la = gauss() * (0.12 + 0.2 * Math.exp(-Math.pow(lo - 0.95, 2) / 0.4));
        d.copy(E).multiplyScalar(Math.cos(la) * Math.cos(lo)).add(F.clone().multiplyScalar(Math.cos(la) * Math.sin(lo))).add(N.clone().multiplyScalar(Math.sin(la)));
      } else { var u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, r = Math.sqrt(1 - u * u); d.set(r * Math.cos(th), u, r * Math.sin(th)); }
      d.normalize().multiplyScalar(40); pos[s * 3] = d.x; pos[s * 3 + 1] = d.y; pos[s * 3 + 2] = d.z;
      var m = Math.random(); sz[s] = 0.5 + 2.6 * Math.pow(m, 6);
      var tc = tints[Math.floor(Math.random() * tints.length)]; col[s * 3] = tc[0]; col[s * 3 + 1] = tc[1]; col[s * 3 + 2] = tc[2];
      ph[s] = Math.random();
    }
    var sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); sg.setAttribute('aS', new THREE.BufferAttribute(sz, 1));
    sg.setAttribute('aC', new THREE.BufferAttribute(col, 3)); sg.setAttribute('aP', new THREE.BufferAttribute(ph, 1));
    var stu = { uT: { value: 0 }, uPx: { value: 1 } };
    var stars = new THREE.Points(sg, new THREE.ShaderMaterial({
      uniforms: stu, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
      vertexShader: ['uniform float uT, uPx; attribute float aS, aP; attribute vec3 aC; varying vec3 vC; varying float vA;',
        'void main(){ vec4 c = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = c;',
        '  float tw = 0.65 + 0.35 * sin(uT * (0.6 + aP * 2.2) + aP * 40.0);',
        '  float sy = c.y / c.w; float fade = mix(0.25, 1.0, smoothstep(-0.95, -0.15, sy));',
        '  vA = tw * fade * min(1.0, 0.35 + aS * 0.4); vC = aC; gl_PointSize = (1.0 + aS * 1.6) * uPx; }'].join('\n'),
      fragmentShader: 'varying vec3 vC; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d); gl_FragColor = vec4(vC * a, a * vA); }'
    })); stars.frustumCulled = false;
    var starScene = new THREE.Scene(); starScene.add(stars);

    // composite: upscale the glow, darken it behind the copy and at the edges, add a whisper of dither
    var oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    var comp = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      uniforms: { uTex: { value: rt.texture }, uBg: { value: C.bg.clone() } }, depthWrite: false, depthTest: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: 'uniform sampler2D uTex; uniform vec3 uBg; varying vec2 vUv; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } void main(){ vec3 c = texture2D(uTex, vUv).rgb; float v = smoothstep(1.25, 0.35, length((vUv - vec2(0.5, 0.58)) * vec2(1.0, 1.25))); c *= v * mix(0.28, 1.0, smoothstep(0.05, 0.5, vUv.y)); c += (h(gl_FragCoord.xy) - 0.5) / 255.0; gl_FragColor = vec4(uBg + c, 1.0); }'
    }));
    var compScene = new THREE.Scene(); compScene.add(comp);
    var frame = 0;
    return {
      size: function (w, h, pr) { rt.setSize(Math.max(8, Math.round(w / 3)), Math.max(8, Math.round(h / 3))); cam.aspect = w / h; cam.updateProjectionMatrix(); stu.uPx.value = pr; },
      draw: function (t, p, px, py) {
        su.uT.value = t; stu.uT.value = t;
        /* timelapse: the sky turns continuously around the view (roll) and drifts sideways, whatever the scroll; pointer and scroll lean it */
        cam.rotation.z = t * 0.035;
        cam.rotation.y = t * 0.012 + p * 0.45 + px * 0.16;
        cam.rotation.x = 0.04 - py * 0.1 - p * 0.08;
        if ((frame++ & 1) === 0) { renderer.setRenderTarget(rt); renderer.clear(); renderer.render(bandScene, cam); renderer.setRenderTarget(null); }
        renderer.render(compScene, oc);
        renderer.render(starScene, cam);
      }
    };
  })();
  renderer.autoClear = false;

  var scene  = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(45, 1, 0.1, 120);
  var root   = new THREE.Group();
  scene.add(root);

  /* ---------- glowing point material (additive, soft round sprites) ---------- */
  var pointMats = [];
  var VERT = [
    'uniform float uTime; uniform float uSize; uniform float uPixel; uniform float uBreath;',
    'attribute float aRand; varying float vAlpha;',
    'void main(){',
    '  vec3 p = position;',
    '  p *= 1.0 + uBreath * sin(uTime * 1.1 + aRand * 31.4 + length(position) * 2.5);',
    '  vec4 mv = modelViewMatrix * vec4(p, 1.0);',
    '  gl_Position = projectionMatrix * mv;',
    '  gl_PointSize = uSize * uPixel * (0.55 + aRand * 0.9) / max(0.1, -mv.z);',
    '  vAlpha = 0.35 + 0.65 * aRand;',
    '}'
  ].join('\n');
  var FRAG = [
    'uniform vec3 uColor; uniform float uOpacity; varying float vAlpha;',
    'void main(){',
    '  float d = length(gl_PointCoord - 0.5);',
    '  float a = smoothstep(0.5, 0.0, d); a *= a;',
    '  gl_FragColor = vec4(uColor * (0.6 + 0.8 * a), a * vAlpha * uOpacity);',
    '}'
  ].join('\n');

  function pointMaterial(color, size, breath) {
    var m = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 }, uSize: { value: size }, uPixel: { value: 1 },
        uBreath: { value: breath || 0 }, uColor: { value: color.clone() }, uOpacity: { value: 1 }
      },
      vertexShader: VERT, fragmentShader: FRAG,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    });
    pointMats.push(m);
    return m;
  }

  function buildPoints(arr, color, size, breath) {
    var n = arr.length / 3;
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(arr), 3));
    var r = new Float32Array(n);
    for (var i = 0; i < n; i++) r[i] = Math.random();
    g.setAttribute('aRand', new THREE.BufferAttribute(r, 1));
    var pts = new THREE.Points(g, pointMaterial(color, size, breath));
    pts.frustumCulled = false;
    return pts;
  }

  function lineMaterial(color) {
    return new THREE.LineBasicMaterial({ color: color, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending });
  }

  /* soft radial glow texture */
  function glowTexture() {
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var x = c.getContext('2d');
    var g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.25, 'rgba(255,255,255,0.35)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }
  var glowTex = glowTexture();
  function glowSprite(color, scale, opacity) {
    var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: color, transparent: true, opacity: opacity, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.scale.set(scale, scale, 1);
    return s;
  }

  /* ---------- 1. Behaviour: a breathing, organic cloud ---------- */
  function buildBehaviour() {
    var g = new THREE.Group(), arr = [], n = 3200;
    for (var i = 0; i < n; i++) {
      var u = Math.random() * 2 - 1, t = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
      var dx = s * Math.cos(t), dy = u, dz = s * Math.sin(t);
      var wob = 1 + 0.22 * Math.sin(dx * 3.1 + 1.3) * Math.cos(dy * 2.7) + 0.16 * Math.sin(dz * 4.2 + dy * 2.0);
      var shell = Math.random() < 0.72 ? 1 : Math.sqrt(Math.random()) * 0.85;
      var r = 1.35 * wob * shell;
      arr.push(dx * r, dy * r, dz * r);
    }
    g.add(buildPoints(arr, C.behaviour, 34, 0.045));
    g.add(glowSprite(C.behaviour, 5.2, 0.28));
    return g;
  }

  /* ---------- 2. Narrative: a knotted ribbon that never quite ends ---------- */
  function knotPoint(t, k) {
    var r = 2 + Math.cos(3 * t);
    return [k * r * Math.cos(2 * t), k * r * Math.sin(2 * t), k * Math.sin(3 * t)];
  }
  function buildNarrative() {
    var g = new THREE.Group(), arr = [], n = 3400, k = 0.5, i, p;
    for (i = 0; i < n; i++) {
      p = knotPoint(Math.random() * Math.PI * 2, k);
      arr.push(p[0] + gauss() * 0.11, p[1] + gauss() * 0.11, p[2] + gauss() * 0.11);
    }
    g.add(buildPoints(arr, C.narrative, 34, 0.02));

    var line = [];
    for (i = 0; i < 420; i++) { p = knotPoint(i / 420 * Math.PI * 2, k); line.push(new THREE.Vector3(p[0], p[1], p[2])); }
    var lg = new THREE.BufferGeometry().setFromPoints(line);
    var loop = new THREE.LineLoop(lg, lineMaterial(C.narrative));
    loop.material.opacity = 0.72;
    g.add(loop);
    g.add(glowSprite(C.narrative, 5.2, 0.26));
    g.userData.lines = [loop];
    return g;
  }

  /* ---------- 3. Technology: a lattice with an inner core ---------- */
  function pointsFromSegments(wire, perEdge) {
    var a = wire.attributes.position, out = [];
    for (var i = 0; i < a.count; i += 2) {
      for (var j = 0; j <= perEdge; j++) {
        var t = j / perEdge;
        out.push(lerp(a.getX(i), a.getX(i + 1), t), lerp(a.getY(i), a.getY(i + 1), t), lerp(a.getZ(i), a.getZ(i + 1), t));
      }
    }
    return out;
  }
  function buildTechnology() {
    var g = new THREE.Group();
    var outer = new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.4, 1));
    var inner = new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(0.72, 0));

    var l1 = new THREE.LineSegments(outer, lineMaterial(C.technology)); l1.material.opacity = 0.62;
    var l2 = new THREE.LineSegments(inner, lineMaterial(C.technology)); l2.material.opacity = 0.7;
    g.add(l1, l2);

    g.add(buildPoints(pointsFromSegments(outer, 6), C.technology, 26, 0.0));   // data along the edges
    g.add(buildPoints(pointsFromSegments(inner, 3), C.technology, 40, 0.0));

    // brighter nodes at the outer vertices
    var pos = new THREE.IcosahedronGeometry(1.4, 1).attributes.position, seen = {}, v = [];
    for (var i = 0; i < pos.count; i++) {
      var key = pos.getX(i).toFixed(3) + pos.getY(i).toFixed(3) + pos.getZ(i).toFixed(3);
      if (!seen[key]) { seen[key] = 1; v.push(pos.getX(i), pos.getY(i), pos.getZ(i)); }
    }
    g.add(buildPoints(v, C.core, 120, 0.0));
    g.add(glowSprite(C.technology, 5.2, 0.24));
    g.userData.lines = [l1, l2];
    return g;
  }

  var worlds = [buildBehaviour(), buildNarrative(), buildTechnology()];
  var WORLD_R = [1.95, 1.8, 1.5]; // outer reach of each shape, incl. the cloud's wobble and the knot's scatter
  root.add(worlds[0], worlds[1], worlds[2]);
  var worldNames = ['Behaviour', 'Narrative', 'Technology'];
  var worldCols  = [C.behaviour, C.narrative, C.technology];

  /* ---------- the core where the three meet ---------- */
  var core = new THREE.Group();
  var coreWire = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(0.62, 1)), lineMaterial(C.core));
  var coreGlow = glowSprite(C.core, 1, 0);
  var coreGlow2 = glowSprite(C.technology, 1, 0);
  core.add(coreWire, coreGlow, coreGlow2);
  root.add(core);

  var wave = new THREE.Mesh(
    new THREE.RingGeometry(0.94, 1, 128),
    new THREE.MeshBasicMaterial({ color: C.core, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  root.add(wave);

  /* ---------- the journey ring: notice, understand, ... return ---------- */
  var STEPS = ['Notice', 'Understand', 'Believe', 'Trust', 'Choose', 'Learn', 'Use', 'Adopt', 'Return'];
  var RING_R = 3.3;
  var ring = new THREE.Group();
  var ringPts = [], nodeArr = [], spokeArr = [];
  (function () {
    var i, a;
    for (i = 0; i < 180; i++) { a = i / 180 * Math.PI * 2; ringPts.push(new THREE.Vector3(Math.cos(a) * RING_R, Math.sin(a) * RING_R, 0)); }
    for (i = 0; i < STEPS.length; i++) {
      a = i / STEPS.length * Math.PI * 2;
      nodeArr.push(Math.cos(a) * RING_R, Math.sin(a) * RING_R, 0);
      spokeArr.push(0, 0, 0, Math.cos(a) * RING_R, Math.sin(a) * RING_R, 0);
    }
  })();
  var ringLine = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(ringPts), lineMaterial(C.core));
  var spokeGeo = new THREE.BufferGeometry(); spokeGeo.setAttribute('position', new THREE.Float32BufferAttribute(spokeArr, 3));
  var spokes = new THREE.LineSegments(spokeGeo, lineMaterial(C.technology));
  var nodes = buildPoints(nodeArr, C.core, 190, 0);
  ring.add(ringLine, spokes, nodes);
  ring.rotation.x = 1.12;
  root.add(ring);

  /* ---------- drifting dust for depth ---------- */
  var dustArr = [];
  for (var di = 0; di < (PHONE ? 900 : 1800); di++) {
    var dr = 8 + Math.random() * 26, dt = Math.random() * Math.PI * 2, du = Math.random() * 2 - 1, ds = Math.sqrt(1 - du * du);
    dustArr.push(Math.cos(dt) * ds * dr, du * dr * 0.7, Math.sin(dt) * ds * dr - 6);
  }
  var dust = buildPoints(dustArr, new THREE.Color('#d9d4cb'), 44, 0);
  dust.material.uniforms.uOpacity.value = 0.55;
  scene.add(dust);

  /* ---------- warp streaks: a tunnel of lines around the camera, used only on the way out ---------- */
  var WARP_N = PHONE ? 500 : 900, warpArr = new Float32Array(WARP_N * 6), warpZ = new Float32Array(WARP_N);
  for (var wj = 0; wj < WARP_N; wj++) {
    var wr = 1.6 + Math.pow(Math.random(), 0.7) * 16, wt = Math.random() * Math.PI * 2, wz = -Math.random() * 90;
    warpArr[wj * 6] = warpArr[wj * 6 + 3] = Math.cos(wt) * wr; warpArr[wj * 6 + 1] = warpArr[wj * 6 + 4] = Math.sin(wt) * wr;
    warpArr[wj * 6 + 2] = warpArr[wj * 6 + 5] = wz; warpZ[wj] = wz;
  }
  var warpGeo = new THREE.BufferGeometry(); var warpPos = new THREE.BufferAttribute(warpArr, 3); warpGeo.setAttribute('position', warpPos);
  var warpLines = new THREE.LineSegments(warpGeo, new THREE.LineBasicMaterial({ color: new THREE.Color('#dbe6ff'), transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
  warpLines.frustumCulled = false; warpLines.visible = false; scene.add(warpLines);
  var copyEl = stage.querySelector('.g3-copy');
  var fadeEl = document.createElement('div'); fadeEl.className = 'g3-fade'; fadeEl.setAttribute('aria-hidden', 'true');
  stage.insertBefore(fadeEl, labelsEl.nextSibling);

  /* ---------- DOM labels that follow 3D positions ---------- */
  function makeTag(text, color, extra) {
    var el = document.createElement('div');
    el.className = 'g3-tag' + (extra ? ' g3-' + extra : '');
    var dot = document.createElement('i');
    if (color) dot.style.setProperty('--c', '#' + color.getHexString());
    el.appendChild(dot);
    el.appendChild(document.createTextNode(text));
    labelsEl.appendChild(el);
    return el;
  }
  var worldTags = worldNames.map(function (n, i) { return makeTag(n, worldCols[i]); });
  var nodeTags  = STEPS.map(function (n) { return makeTag(n, C.core, 'node'); });

  /* ---------- sizing ---------- */
  var W = 1, H = 1, aspect = 1;
  function resize() {
    W = stage.clientWidth; H = stage.clientHeight; aspect = W / H;
    renderer.setPixelRatio(SOFT ? 1 : Math.min(window.devicePixelRatio || 1, PHONE ? 1.5 : 2));
    renderer.setSize(W, H, false);
    sky.size(W, H, renderer.getPixelRatio());
    camera.aspect = aspect; camera.updateProjectionMatrix();
    var px = renderer.getPixelRatio() * (H / 900);
    pointMats.forEach(function (m) { m.uniforms.uPixel.value = px; });
  }
  window.addEventListener('resize', resize);
  resize();

  /* ---------- interaction ---------- */
  var pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener('pointermove', function (e) {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  /* the story runs over the first P_END of the hero's scroll; the final frame then holds still for the rest */
  var P_END = 0.9;
  var STAGE_AT = [0.02, 0.36, 0.65, 0.97].map(function (x) { return x * P_END; });
  railBtns.forEach(function (b, i) {
    b.addEventListener('click', function () {
      var total = hero.offsetHeight - stage.offsetHeight;
      var top = hero.getBoundingClientRect().top + window.pageYOffset;
      window.scrollTo({ top: top + total * STAGE_AT[i], behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });

  /* split each headline into masked words, keeping inline markup (highlighted words) intact */
  panels.forEach(function (pn) {
    var h = pn.el.querySelector('h1, h2'); if (!h) return;
    var k = 0, nodes = Array.prototype.slice.call(h.childNodes); h.textContent = '';
    function word(content) { var w = document.createElement('span'); w.className = 'g3-w'; var i = document.createElement('span'); i.className = 'g3-wi'; i.style.setProperty('--i', k++); if (typeof content === 'string') i.textContent = content; else i.appendChild(content); w.appendChild(i); h.appendChild(w); h.appendChild(document.createTextNode(' ')); }
    nodes.forEach(function (n) { if (n.nodeType === 3) n.textContent.split(/\s+/).forEach(function (t) { if (t) word(t); }); else word(n); });
    pn.el.style.setProperty('--n', k);
  });
  var shown = -2, fitY = 0, fitS = 1, fitInit = false;
  var visible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { threshold: 0 }).observe(hero);
  }

  /* ---------- main loop ---------- */
  var time = 0, last = performance.now(), prog = 0, softDrawn = false;
  var v3 = new THREE.Vector3();
  var rot = [0.16, 0.22, 0.13];

  function project(v) {
    v3.copy(v).project(camera);
    return { x: (v3.x * 0.5 + 0.5) * W, y: (-v3.y * 0.5 + 0.5) * H };
  }

  function frame(now) {
    requestAnimationFrame(frame);
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!visible) return;
    if (SOFT) {
      var r0 = hero.getBoundingClientRect(), t0 = clamp(-r0.top / Math.max(1, hero.offsetHeight - stage.offsetHeight), 0, 1);
      if (softDrawn && Math.abs(t0 - prog) < 0.0005) return;
      softDrawn = true;
    }
    time += dt * (reduceMotion ? 0.12 : 1);

    // scroll -> progress (smoothed)
    var rect = hero.getBoundingClientRect();
    var total = Math.max(1, hero.offsetHeight - stage.offsetHeight);
    var target = clamp(-rect.top / total, 0, 1);
    prog += (target - prog) * (1 - Math.exp(-dt * 6));
    var p = Math.min(1, prog / P_END);
    var warp = 0;   /* no exit animation: the final frame holds, then the page scrolls on normally */
    var warpE = warp * warp * (3 - 2 * warp);
    var wm = reduceMotion ? 0 : warpE;                     // motion part of the warp (none for reduced motion)

    var conv   = smooth(0.20, 0.55, p);   // the three worlds converge
    var ignite = smooth(0.46, 0.60, p);   // the core lights up
    var fin    = smooth(0.68, 0.90, p);   // the journey ring opens

    var narrow = aspect < 0.85;
    var spread = narrow ? 1.9 : Math.min(3.9, 2.2 + aspect * 0.95);
    var baseScale = narrow ? 0.72 : 1;

    // worlds
    var xs = [-1, 0, 1], ys = [0.3, -0.35, 0.3], zs = [-0.6, 0.5, -0.6];
    for (var i = 0; i < 3; i++) {
      var w = worlds[i];
      var k = 1 - conv;
      w.position.set(xs[i] * spread * k, ys[i] * k, zs[i] * k);
      w.scale.setScalar(baseScale * (1 - 0.45 * conv));
      w.rotation.y = time * rot[i] * (1 + 2 * conv) + p * (i % 2 ? -5.5 : 5.5);
      w.rotation.x = time * rot[i] * 0.5 + p * 2.4 * (i === 1 ? -1 : 1);
      w.rotation.z = p * 1.2 * (i - 1);
    }
    var worldFade = 1;
    worlds.forEach(function (w) {
      w.children.forEach(function (c) {
        if (c.material && c.material.uniforms) c.material.uniforms.uOpacity.value = worldFade;
      });
    });

    // core + shockwave
    var cs = 0.5 + 0.9 * ignite + 0.25 * fin;
    core.scale.setScalar(cs);
    core.rotation.y = time * 0.5 + p * 4; core.rotation.x = time * 0.3;
    coreWire.material.opacity = ignite * 0.9;
    /* a softer core glow, so the three worlds inside it stay visible */
    coreGlow.scale.setScalar(4.2 * ignite + 1 + 10 * wm); coreGlow.material.opacity = ignite * 0.3 + 0.45 * Math.sin(Math.PI * wm);
    coreGlow2.scale.setScalar(9 * ignite + 1); coreGlow2.material.opacity = ignite * 0.12;

    var wk = smooth(0.50, 0.76, p);
    wave.scale.setScalar(0.4 + wk * 8.5);
    wave.material.opacity = smooth(0.50, 0.54, p) * (1 - wk) * 0.75;

    // ring
    var ro = smooth(0.70, 0.88, p);
    ring.scale.setScalar(Math.max(0.001, 0.15 + 0.85 * ro) * (narrow ? 0.62 : 1));
    ring.rotation.z = time * 0.22 + p * 1.2;   /* the nine steps orbit continuously */
    ring.rotation.x = 1.12 + Math.sin(time * 0.3) * 0.04;
    ringLine.material.opacity = ro * 0.6;
    spokes.material.opacity = ro * 0.22;
    nodes.material.uniforms.uOpacity.value = ro;

    // dust parallax
    dust.rotation.y = time * 0.01 + p * 0.5;
    dust.position.z = p * 4;

    // pointer parallax
    pointer.x += (pointer.tx - pointer.x) * (1 - Math.exp(-dt * 3));
    pointer.y += (pointer.ty - pointer.y) * (1 - Math.exp(-dt * 3));
    root.rotation.y = pointer.x * 0.14;
    root.rotation.x = pointer.y * 0.07;

    // camera: pull in while converging, ease back to reveal the ring
    var baseZ = narrow ? 14.5 : 10.5;
    var lookDown = lerp(narrow ? 1.5 : 1.15, narrow ? 0.9 : 0.55, fin);
    camera.position.set(pointer.x * 0.5 * (1 - wm), (0.35 * fin - pointer.y * 0.25) * (1 - wm), baseZ - 1.9 * conv + 0.4 * fin - wm * (baseZ + 3));
    /* warp: fly forward through the ring and the core, looking ahead rather than back at the centre */
    camera.lookAt(0, -lookDown * (1 - wm), -40 * wm);
    var fov = 45 + 38 * wm;
    if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }

    root.position.y = fitY; root.scale.setScalar(fitS);
    root.updateMatrixWorld(true); camera.updateMatrixWorld();
    var bx0 = 1e9, bx1 = -1e9, by0 = 1e9, by1 = -1e9;
    function bound(x, y, z, m) { var q = v3.set(x, y, z).applyMatrix4(m || root.matrixWorld); q.project(camera); var sx = (q.x * 0.5 + 0.5) * W, sy = (-q.y * 0.5 + 0.5) * H; bx0 = Math.min(bx0, sx); bx1 = Math.max(bx1, sx); by0 = Math.min(by0, sy); by1 = Math.max(by1, sy); }
    if (conv < 0.98) for (var bi = 0; bi < 3; bi++) { var bw = worlds[bi], br = WORLD_R[bi] * bw.scale.x; bound(bw.position.x, bw.position.y + br, bw.position.z); bound(bw.position.x, bw.position.y - br, bw.position.z); bound(bw.position.x - br, bw.position.y, bw.position.z); bound(bw.position.x + br, bw.position.y, bw.position.z); }
    if (ignite > 0.05) { var crr = 0.9 * cs; bound(0, crr, 0); bound(0, -crr, 0); }
    if (ro > 0.05) { ring.updateMatrixWorld(true); for (var bn = 0; bn < STEPS.length; bn++) bound(nodeArr[bn * 3], nodeArr[bn * 3 + 1], nodeArr[bn * 3 + 2], ring.matrixWorld); }
    var fsr = stage.getBoundingClientRect(), fp = (ro > 0.05 ? panels[3] : panels[shown >= 0 ? shown : 0]).el, fh = fp.querySelector('h1, h2');
    var availB = (fh ? fh.getBoundingClientRect().top : fp.getBoundingClientRect().top) - fsr.top - (narrow ? 36 : 56);
    /* reserve the header's full height even while it is slid away, so it never comes back down over the shapes */
    var fhd = document.querySelector('.hdr'), availT = Math.max(16, fhd ? Math.max(fhd.offsetHeight, fhd.getBoundingClientRect().bottom) - fsr.top + 20 : 16);
    if (by1 > by0 && warp <= 0 && fsr.top > -2) {   /* hold the fit once the exit starts, so the ring never shrinks on the way out */
      var needS = Math.min((availB - availT) * 0.96 / (by1 - by0), (W - 48) / Math.max(1, bx1 - bx0));
      var tS = clamp(fitS * needS, 0.3, ro > 0.05 ? 1.6 : 1);   /* the open ring may grow to fill the space above the final headline */
      var dpx = (by0 + by1) / 2 - (availT + availB) / 2;
      var dist = camera.position.distanceTo(v3.set(0, fitY, 0)), wpp = 2 * dist * Math.tan(camera.fov * Math.PI / 360) / H;
      /* ease in smoothly, but snap at once when the shapes would cross the header */
      var ease = (fitInit && by0 >= availT - 2) ? 1 - Math.exp(-dt * 5) : 1; fitInit = true;
      fitS += (tS - fitS) * ease; fitY += dpx * wpp * ease;
      root.position.y = fitY; root.scale.setScalar(fitS);
    }

    for (var m = 0; m < pointMats.length; m++) pointMats[m].uniforms.uTime.value = reduceMotion ? 0 : time;

    renderer.clear();
    sky.draw(time, p, pointer.x, pointer.y);
    renderer.clearDepth();
    /* ---- warp: light streaks rush past, the copy fades, and the scene dims into the next section's background ---- */
    if (wm > 0.001) {
      warpLines.visible = true;
      var wa = warpPos.array, len = 0.4 + 16 * wm, spd = 70 * wm;
      for (var wi = 0; wi < WARP_N; wi++) {
        var z = warpZ[wi] + dt * spd; if (z > 2) z -= 90; warpZ[wi] = z;
        var b6 = wi * 6; wa[b6 + 2] = z; wa[b6 + 5] = z - len;
      }
      warpPos.needsUpdate = true;
      warpLines.position.copy(camera.position); warpLines.quaternion.copy(camera.quaternion);
      warpLines.material.opacity = 0.85 * Math.min(1, wm * 2.2) * (1 - smooth(0.9, 1, warp));
    } else warpLines.visible = false;
    copyEl.style.opacity = (1 - smooth(0, 0.35, warp)).toFixed(3);
    labelsEl.style.opacity = (1 - smooth(0, 0.3, warp)).toFixed(3);
    fadeEl.style.opacity = smooth(reduceMotion ? 0.2 : 0.86, 1, warp).toFixed(3);

    renderer.render(scene, camera);

    // ---- copy panels ----
    var cur = -1, best = 0.35;
    panels.forEach(function (pn, i) { var o = smooth(pn.a, pn.b, p) * (1 - smooth(pn.c, pn.d, p)); if (o > best) { best = o; cur = i; } });
    if (cur !== shown) { panels.forEach(function (pn, i) { pn.el.classList.toggle('is-on', i === cur); }); shown = cur; }

    // ---- world tags (float above each shape while they are apart) ----
    var tagO = smooth(0.03, 0.10, p) * (1 - smooth(0.30, 0.42, p));
    /* captions sit under the shapes on one shared baseline */
    var caps = [], base = 0, top = 1e9;
    for (var t = 0; t < 3; t++) {
      var wp = v3.copy(worlds[t].position); wp.y -= 1.75 * worlds[t].scale.x + 0.15;
      var s = project(wp); caps.push(s.x); base = Math.max(base, s.y);
      wp = v3.copy(worlds[t].position); wp.y += 1.75 * worlds[t].scale.x + 0.15;
      top = Math.min(top, project(wp).y);
    }
    /* keep the captions clear of the headline: under the shapes when there is room, above them when not, never under the header */
    var pnl = panels[shown >= 0 ? shown : 0].el, hd = pnl.querySelector('h1, h2'), sr = stage.getBoundingClientRect();
    var copyTop = (hd ? hd.getBoundingClientRect().top : pnl.getBoundingClientRect().top) - sr.top - 28;
    var hdr = document.querySelector('.hdr'), hdrB = hdr ? Math.max(hdr.offsetHeight, hdr.getBoundingClientRect().bottom) - sr.top + 18 : 18;
    var capFit = 1;
    if (base > copyTop) { base = Math.max(top, hdrB); if (base > copyTop) capFit = 0; }
    tagO *= capFit;
    var half = W / 2; for (t = 0; t < 3; t++) { var tw = worldTags[t].offsetWidth / 2 + 16; caps[t] = Math.min(W - tw, Math.max(tw, caps[t])); }
    for (t = 0; t < 3; t++) {
      worldTags[t].style.opacity = tagO.toFixed(3);
      worldTags[t].style.transform = 'translate(' + caps[t].toFixed(1) + 'px,' + base.toFixed(1) + 'px) translate(-50%,-50%)';
    }

    // ---- journey labels ----
    root.updateMatrixWorld(true);
    var active = Math.floor(time * 0.9) % STEPS.length;
    for (var n = 0; n < STEPS.length; n++) {
      var lp = new THREE.Vector3(nodeArr[n * 3], nodeArr[n * 3 + 1], nodeArr[n * 3 + 2]).applyMatrix4(ring.matrixWorld);
      var front = smooth(-RING_R * 0.5, RING_R * 0.5, lp.z);
      var sp = project(lp);
      var lo = smooth(0.76, 0.86, p) * (0.7 + 0.3 * front) * (n === active ? 1 : 0.88);
      nodeTags[n].style.opacity = lo.toFixed(3);
      var nw = nodeTags[n].offsetWidth, nx = sp.x + 14 + nw > W - 10 ? sp.x - 14 - nw : sp.x + 14;
      nodeTags[n].style.transform = 'translate(' + Math.max(10, nx).toFixed(1) + 'px,' + (sp.y).toFixed(1) + 'px) translate(0,-50%)';
    }

    // ---- rail + cue ----

  }
  requestAnimationFrame(frame);
})();
