/* Live northern lights for any canvas[data-aurora]. One small WebGL shader, rendered at reduced resolution,
   capped near 30 fps and paused while off screen. Falls back to nothing if WebGL is unavailable. */
(() => {
  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FS = `precision mediump float;
uniform vec2 r;uniform float t;uniform float k;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/r;float ar=r.x/r.y;vec2 p=vec2(uv.x*ar,uv.y);
  vec3 col=vec3(0.);
  for(int i=0;i<3;i++){
    float fi=float(i);
    float x=p.x+fi*.9;
    float base=k+.06*fi+.09*sin(x*1.6+t*.09+fi*2.)+.06*sin(x*3.7-t*.06)+.08*(fbm(vec2(x*.7+t*.02,fi))-.5);
    float d=uv.y-base;
    float rays=fbm(vec2(x*16.+t*.18+fi*7.,uv.y*.35-t*.025));
    rays=pow(smoothstep(.35,.85,rays),1.6);
    float fall=exp(-max(d,0.)*(5.5+fi*1.5));
    float curtain=smoothstep(-.012,.01,d)*fall*(.15+1.35*rays);
    float edge=smoothstep(-.012,0.,d)*exp(-max(d,0.)*60.)*.55;
    float shimmer=.75+.25*sin(t*.7+x*9.+fi);
    float a=(curtain+edge)*shimmer*(.62-.16*fi);
    vec3 c=fi<.5?vec3(.2,1.,.6):(fi<1.5?vec3(.15,.8,.95):vec3(.6,.4,1.));
    c=mix(c,vec3(.85,.4,.95),smoothstep(.05,.22,d)*.6);
    col+=c*a;
  }
  float stars=step(.9975,h(floor(gl_FragCoord.xy/1.5)))*(.5+.5*sin(t*1.7+h(floor(gl_FragCoord.xy))*40.));
  col+=vec3(stars)*.45*smoothstep(.45,.85,uv.y);
  col*=smoothstep(.25,.6,uv.y);
  gl_FragColor=vec4(col,1.);
}`;
  const items = [...document.querySelectorAll('canvas[data-aurora]')]; if (!items.length) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  items.forEach(cv => {
    const gl = cv.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: false, powerPreference: 'low-power' });
    if (!gl) { cv.remove(); return; }
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { cv.remove(); return; }
    gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't'), uK = gl.getUniformLocation(pr, 'k');
    /* software WebGL (no GPU) burns the CPU on every frame: draw one still frame there instead */
    const dbg = gl.getExtension('WEBGL_debug_renderer_info'), rn = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
    const still = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(rn);
    const scale = +(cv.dataset.scale || .5) * (innerWidth < 761 ? .7 : 1), base = +(cv.dataset.base || .66), speed = reduce ? .35 : 1;
    const size = () => { const w = Math.max(2, Math.round(cv.clientWidth * scale)), h = Math.max(2, Math.round(cv.clientHeight * scale)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); } };
    let on = true, last = 0, t0 = performance.now(), raf = 0;
    const frame = now => {
      raf = 0; if (!on || document.hidden || (still && cv.classList.contains('on'))) return;
      if (now - last > 32) { last = now; size(); gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, (now - t0) / 1000 * speed + 40); gl.uniform1f(uK, base); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); cv.classList.add('on'); }
      raf = requestAnimationFrame(frame);
    };
    let ready = false;
    const go = () => { if (ready && !raf) raf = requestAnimationFrame(frame); };
    if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => { on = e.isIntersecting; if (on) go(); })).observe(cv); else go();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) go(); });
    window.addEventListener('resize', () => { if (still) cv.classList.remove('on'); go(); });
    /* start once the page is idle, so the first render and input are never held up */
    const start = () => ('requestIdleCallback' in window ? requestIdleCallback(() => { ready = true; go(); }, { timeout: 1500 }) : setTimeout(() => { ready = true; go(); }, 600));
    if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
  });
})();
