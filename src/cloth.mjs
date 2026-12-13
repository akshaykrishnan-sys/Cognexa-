// Our work, second fold: a fabric card (WebGL cloth) whose gallery cycles through six Cognexa creatives. Real HTML stays underneath for links, readers and no-WebGL.
import { esc, arr, CTA } from './lib.mjs';
export const CLOTH = [
  { src: '/assets/img/dc/ks-sleeve-1.webp', n: 'Kate Spade New York', t: 'Social creative' },
  { src: '/assets/img/dc/faircode-1.webp', n: 'Faircode', t: 'Ad creative' },
  { src: '/assets/img/dc/cx-maison-celia.webp', n: 'Maison Celia', t: 'Ad creative' },
  { src: '/assets/img/dc/ks-navratri-0.webp', n: 'Kate Spade New York', t: 'Festive campaign' },
  { src: '/assets/img/dc/cx-better-butchers.webp', n: 'The Better Butchers', t: 'Ad creative' },
  { src: '/assets/img/dc/cx-mach.webp', n: 'Mach', t: 'Ad creative' },
];
export const clothFold = () => `<section class="cl" aria-labelledby="cl-h">
  <div class="cl-stage" data-cl>
    <span class="cl-shadow" aria-hidden="true"></span>
    <canvas class="cl-gl" aria-hidden="true"></canvas>
    <div class="cl-card">
      <div class="cl-txt">
        <p class="cl-k">Selected creative</p>
        <h2 id="cl-h" class="cl-h">Made to move people</h2>
        <p class="cl-sub">Campaign, social and web creative for brands like Kate Spade New York and Faircode, each built on how people actually decide.</p>
        <div class="cl-ctas"><a class="cl-b cl-b1" href="/contact/">${esc(CTA)} <span aria-hidden="true">→</span></a><a class="cl-b cl-b2" href="#cases">See the case studies</a></div>
      </div>
      <figure class="cl-img"><img src="${CLOTH[0].src}" alt="" width="900" height="1122" loading="lazy" decoding="async"><figcaption>${esc(CLOTH[0].n)}, ${esc(CLOTH[0].t.toLowerCase())}</figcaption></figure>
    </div>
  </div>
  <div class="cl-foot"><p class="cl-now" data-cl-now aria-live="off">Now showing: ${esc(CLOTH[0].n)}</p><button class="cl-pause" type="button" data-cl-pause hidden>Pause motion</button></div>
  <script type="application/json" id="cl-data">${JSON.stringify(CLOTH)}</script>
  <script defer src="/assets/js/cloth.js?v=4"></script>
</section>`;
