/* Homepage hero: live northern lights behind the portrait. Curtains span the full width and reach the lower edge,
   bend and brighten towards the pointer, and are cut out around the face so the light sits behind her, never on her.
   Half resolution, about 30 fps, paused off screen. Without WebGL the hero simply shows the video. */
(() => {
  const cv = document.querySelector('canvas[data-aurora-hero]'); if (!cv) return;
  const gl = cv.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: false, powerPreference: 'low-power' });
  if (!gl) { cv.remove(); return; }
  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FS = `precision mediump float;
uniform vec2 r;uniform float t;uniform vec2 m;uniform float mi;uniform vec2 fc;uniform vec2 fr;uniform sampler2D vt;uniform vec2 vo;uniform vec2 vs;uniform float vr;uniform float ue;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
float fb3(vec2 p){float v=0.,a=.5;for(int i=0;i<3;i++){v+=a*n(p);p=p*2.07+vec2(5.1,1.3);a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/r;float ar=r.x/r.y;
  vec3 col=vec3(0.);
  float glowSum=0.;
  for(int i=0;i<4;i++){
    float fi=float(i);
    float x=uv.x*ar;
    // folds: the curtain line wanders and folds back on itself
    float fx=x+.38*(fb3(vec2(x*.45+fi*3.1,t*.035+fi))-.5);
    float baseY=(fi<.5?.70:(fi<1.5?.52:(fi<2.5?.34:.10)));
    float base=baseY+.11*sin(fx*1.1+t*.07+fi*2.3)+.06*sin(fx*2.7-t*.05+fi)+.08*(fb3(vec2(fx*.8+t*.02,fi*4.))-.5);
    // pointer: the nearest curtain leans towards it
    float px=m.x*ar;float near=exp(-pow((x-px)/.38,2.));
    base+=near*mi*clamp(m.y-base,-.12,.12)*.55;
    float d=uv.y-base;
    float rays=fbm(vec2(fx*18.+fi*7.+t*.12,uv.y*.6-t*.03));
    rays=pow(smoothstep(.32,.88,rays),1.5);
    float pulse=.7+.3*sin(t*.55+fx*2.2+fi*1.7)*sin(t*.23+fi);
    float fall=exp(-max(d,0.)*(3.8+fi*.9));
    float curtain=smoothstep(-.035,.008,d)*fall*(.12+1.45*rays);
    float edge=smoothstep(-.03,0.,d)*exp(-max(d,0.)*40.)*.55*(.6+.8*rays);
    float a=(curtain+edge)*pulse*(fi<2.5?(.62-.1*fi):.38);
    a*=1.+.7*near*mi;
    // colour by altitude above the lower border: green, then teal, then violet and a little red at the top
    // colour: the lower border shifts hue along the sky (green, magenta, cyan, violet, amber) and every curtain turns violet and red higher up
    float hv=fb3(vec2(fx*.55+fi*2.7,t*.04+fi*1.3))*1.6+fi*.37+.1*sin(t*.11+fi);
    vec3 p0=vec3(.22,1.,.55),p1=vec3(1.,.32,.72),p2=vec3(.2,.82,1.),p3=vec3(.62,.38,1.),p4=vec3(1.,.72,.3);
    float hf=fract(hv)*6.;vec3 p5=vec3(.3,1.,.75);
    vec3 lo=hf<1.?mix(p0,p1,hf):(hf<2.?mix(p1,p5,hf-1.):(hf<3.?mix(p5,p2,hf-2.):(hf<4.?mix(p2,p3,hf-3.):(hf<5.?mix(p3,p4,hf-4.):mix(p4,p0,hf-5.)))));
    vec3 c=mix(vec3(1.,.35,.75),lo,smoothstep(-.03,.01,d));
    c=mix(c,mix(lo,vec3(.3,.9,.95),.35),smoothstep(.04,.14,d));
    c=mix(c,vec3(.62,.33,1.),smoothstep(.12,.30,d));
    c=mix(c,vec3(1.,.25,.42),smoothstep(.26,.48,d)*.6);
    col+=c*a;glowSum+=a;
  }
  // horizon haze: a soft green glow along the bottom, as the light catches the air low in the sky
  float haze=exp(-uv.y*5.)*(.5+.5*fb3(vec2(uv.x*ar*1.5+t*.02,t*.05)));
  col+=vec3(.08,.42,.28)*haze*.55;
  float stars=step(.9972,h(floor(gl_FragCoord.xy/1.5)))*(.5+.5*sin(t*1.7+h(floor(gl_FragCoord.xy))*40.));
  col+=vec3(stars)*.5*smoothstep(.35,.9,uv.y)*(1.-clamp(glowSum,0.,1.));
  // keep the light off the face: soft cut-out around the head and neck
  vec2 q=(gl_FragCoord.xy-fc)/fr;float face=mix(1.,smoothstep(.92,1.3,length(q)),ue);
  // and wherever the portrait itself is lit (read from the video), so the light stays behind her on every screen
  vec2 vu=(gl_FragCoord.xy-vo)/vs;vu.y=1.-vu.y;
  float lum=0.;
  for(int j=0;j<5;j++){float fj=float(j);vec2 o=fj<.5?vec2(0.):(fj<1.5?vec2(.04,0.):(fj<2.5?vec2(-.04,0.):(fj<3.5?vec2(0.,.06):vec2(0.,-.06))));
    vec3 tx=texture2D(vt,clamp(vu+o,0.,1.)).rgb;lum=max(lum,dot(tx,vec3(.3,.59,.11)));}
  float lit=mix(1.,1.-smoothstep(.035,.13,lum),vr);
  col*=face*lit;
  col=1.-exp(-col*2.3);
  gl_FragColor=vec4(col,1.);
}`;
  const sh = (ty, src) => { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { cv.remove(); return; }
  gl.useProgram(pr);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = k => gl.getUniformLocation(pr, k); const uR = U('r'), uT = U('t'), uM = U('m'), uMi = U('mi'), uFc = U('fc'), uFr = U('fr'), uVo = U('vo'), uVs = U('vs'), uVr = U('vr'), uUe = U('ue');
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
  [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR));
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
  gl.uniform1i(U('vt'), 0);
  const small = document.createElement('canvas'); small.width = 128; small.height = 72; const sx = small.getContext('2d', { willReadFrequently: false });
  let vready = 0;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, phone = innerWidth < 761;
  const scale = phone ? .45 : .5, speed = reduce ? .3 : 1.9;
  const vid = cv.parentElement.querySelector('video');
  /* head and neck of the portrait, in video coordinates (0 to 1): centre and radii */
  const HEAD = { x: .52, y: .52, rx: .25, ry: .62 };
  let face = [0, 0, 1, 1], vbox = [0, 0, 1, 1];
  const size = () => {
    const W = cv.clientWidth, H = cv.clientHeight, w = Math.max(2, Math.round(W * scale)), hh = Math.max(2, Math.round(H * scale));
    if (cv.width !== w || cv.height !== hh) { cv.width = w; cv.height = hh; gl.viewport(0, 0, w, hh); }
    const vw = (vid && vid.videoWidth) || 1920, vh = (vid && vid.videoHeight) || 1080;
    const vb = vid ? vid.getBoundingClientRect() : cv.getBoundingClientRect(), cb = cv.getBoundingClientRect();
    const op = (vid ? getComputedStyle(vid).objectPosition : '50% 50%').split(' ').map(v => parseFloat(v) / 100);
    const s = Math.max(vb.width / vw, vb.height / vh), dw = vw * s, dh = vh * s;
    const ox = vb.left - cb.left + (vb.width - dw) * (isNaN(op[0]) ? .5 : op[0]), oy = vb.top - cb.top + (vb.height - dh) * (isNaN(op[1]) ? .5 : op[1]);
    const k = cv.width / W;
    face = [(ox + HEAD.x * dw) * k, (H - (oy + HEAD.y * dh)) * k, HEAD.rx * dw * k, HEAD.ry * dh * k];
    vbox = [ox * k, (H - (oy + dh)) * k, dw * k, dh * k];
  };
  /* pointer, eased so the light drifts rather than snaps */
  let tx = .5, ty = .6, mx = .5, my = .6, ti = 0, mi = 0;
  const hero = cv.closest('section') || document.body;
  hero.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = 1 - (e.clientY - r.top) / r.height; ti = 1; }, { passive: true });
  hero.addEventListener('pointerleave', () => { ti = 0; });
  let on = true, last = 0, t0 = performance.now(), raf = 0;
  const frame = now => {
    raf = 0; if (!on || document.hidden) return;
    if (now - last > 32) {
      last = now; size();
      mx += (tx - mx) * .06; my += (ty - my) * .06; mi += (ti - mi) * .04;
      gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, (now - t0) / 1000 * speed + 40);
      gl.uniform2f(uM, mx, my); gl.uniform1f(uMi, reduce ? 0 : mi);
      gl.uniform2f(uFc, face[0], face[1]); gl.uniform2f(uFr, face[2], face[3]);
      if (vid && vid.readyState >= 2) { try { sx.drawImage(vid, 0, 0, 128, 72); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, small); vready = 1; } catch (e) { vready = 0; } }
      gl.uniform2f(uVo, vbox[0], vbox[1]); gl.uniform2f(uVs, vbox[2], vbox[3]); gl.uniform1f(uVr, vready); gl.uniform1f(uUe, phone && vready ? 0 : 1);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); cv.classList.add('on');
    }
    raf = requestAnimationFrame(frame);
  };
  const go = () => { if (!raf) raf = requestAnimationFrame(frame); };
  if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => { on = e.isIntersecting; if (on) go(); })).observe(cv); else go();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) go(); });
  addEventListener('resize', go);
  go();
})();
