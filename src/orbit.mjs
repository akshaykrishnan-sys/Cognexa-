// Our work: hero over the licensed orbit gallery loop (burned-in demo text masked out; our headline sits on the masked band).
import { esc, arr, CTA } from './lib.mjs';
export const orbitHero = () => `<link rel="preload" as="font" type="font/woff2" href="/assets/fonts/dm-serif-display-latin.woff2" crossorigin>
<section class="ob ob-v" data-under aria-labelledby="ob-h">
  <div class="ob-field is-ready" aria-hidden="true">
    <video class="ob-vid" muted loop playsinline preload="none" poster="/assets/img/orbit-poster.webp" data-poster-sm="/assets/img/orbit-poster-sm.webp" data-src="/assets/video/orbit-gallery.mp4" data-src-sm="/assets/video/orbit-gallery-sm.mp4"></video>
  </div>
  <div class="ob-in">
    <p class="ob-k">Our work</p>
    <h1 id="ob-h" class="ob-h1">how people decide <span class="ob-g">shapes what we build.</span></h1>
    <p class="ob-lede">Campaigns, websites, films and behavioural research for brands in fashion, mobility, pharmacy, skincare, longevity and technology. Every piece starts with how people think, perceive and choose.</p>
    <div class="ob-cta"><a class="btn ob-btn" href="#cases">See the case studies ${arr}</a><a class="ob-alt" href="/contact/">${esc(CTA)}</a></div>
  </div>
  <div class="ob-foot"><p class="ob-cap">Case studies below.</p><button class="ob-pause" type="button" data-ob-pause>Pause motion</button></div>
</section>
<script defer src="/assets/js/orbit.js?v=3"></script>`;
