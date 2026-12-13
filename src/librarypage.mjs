// Motion library: licensed motion pieces used across the Cognexa site, shown with live Cognexa type over them.
import { esc, arr, page, CTA } from './lib.mjs';
export function library() {
  const body = `<link rel="preload" as="font" type="font/woff2" href="/assets/fonts/dm-serif-display-latin.woff2" crossorigin>
<section class="lib" data-under aria-labelledby="lib-h">
  <div class="lib-in">
    <header class="lib-head">
      <p class="lib-k">Motion library</p>
      <h1 id="lib-h" class="lib-h1">motion we use <span class="lib-g">to make a point move.</span></h1>
      <p class="lib-lede">Short motion pieces from the Cognexa site, each paired with the idea it carries. Every piece is muted, loops quietly and can be paused.</p>
    </header>

    <figure class="lib-item" aria-labelledby="lib-1">
      <div class="lib-frame lib-neon">
        <video class="lib-vid" muted loop playsinline preload="none" poster="/assets/img/neon-wave-poster.webp" data-src="/assets/video/neon-wave.mp4" data-src-sm="/assets/video/neon-wave-sm.mp4" aria-hidden="true"></video>
        <span class="lib-tag" aria-hidden="true"><span>cognexa</span></span><span class="lib-line" aria-hidden="true"></span>
      </div>
      <figcaption class="lib-cap">
        <h2 id="lib-1" class="lib-t">signals, converging.</h2>
        <p>Four separate signals find one point. It is how we think about research: interviews, sessions, numbers and sales calls only matter once they meet at the decision.</p>
        <p class="lib-meta">Loop, 10 seconds</p>
      </figcaption>
    </figure>

    <figure class="lib-item" aria-labelledby="lib-2">
      <div class="lib-frame lib-orbit">
        <video class="lib-vid" muted loop playsinline preload="none" poster="/assets/img/orbit-poster.webp" data-src="/assets/video/orbit-gallery.mp4" data-src-sm="/assets/video/orbit-gallery.mp4" aria-hidden="true"></video>
        <span class="lib-over" aria-hidden="true">how people decide</span>
      </div>
      <figcaption class="lib-cap">
        <h2 id="lib-2" class="lib-t">orbit.</h2>
        <p>Images travel toward you around a still centre: many options, one choice in focus. It opens our work.</p>
        <p class="lib-meta">Loop, 10 seconds. <a href="/case-studies/">See it on Our work ${arr}</a></p>
      </figcaption>
    </figure>

    <div class="lib-foot"><button class="lib-pause" type="button" data-lib-pause>Pause motion</button><a class="btn lib-btn" href="/contact/">${esc(CTA)} ${arr}</a></div>
  </div>
</section>
<script defer src="/assets/js/library.js?v=1"></script>`;
  return page({ title: 'Motion library', desc: 'Short motion pieces from the Cognexa site, each paired with the idea it carries: signals converging into one decision, and an orbit of options around a single choice.', path: '/library/', active: '', body, crumbs: [['Motion library', '/library/']], ogImage: '/assets/img/neon-wave-poster.webp' });
}
