// The Decision Moment Method page: film typography (DM Serif Display), NASA archive footage, a spoken guide and a small live experiment.
import { esc, arr, page, CTA, CTA_SUB } from './lib.mjs';
import { collection } from './content.mjs';
import { METHOD, METHOD_NAME, METHOD_LINE } from './method.mjs';

/* full-bleed archive interludes between the moves: [after move index, clip, line, alt-free caption] */
const INTERLUDES = {
  0: ['mt-floor', ['watch what people do,', 'not what they say.'], 'Apollo 11 launch control, July 1969'],
  2: ['mt-board', ['then measure', 'what actually moved.'], 'Launch status board, Apollo 11, July 1969'],
};
const interlude = ([clip, lines, cap]) => `<div class="mx-int" role="presentation">
    <video class="mx-ivid" muted loop playsinline preload="none" aria-hidden="true" poster="/assets/img/${clip}.webp" data-poster-sm="/assets/img/${clip}-sm.webp" data-src="/assets/video/${clip}.mp4" data-src-sm="/assets/video/${clip}-sm.mp4"></video>
    <p class="mx-int-t"><span>${lines[0]}</span> <span>${lines[1]}</span></p>
    <p class="mx-int-cr">${cap}. NASA archive.</p>
  </div>`;

const ASKS = [
  ['What changed, or is not changing?', 'Where is it happening?', 'What are people actually doing?'],
  ['What is shaping that behaviour?', 'What supports the hypothesis, and what contradicts it?', 'Which pause costs the most?'],
  ['What should change: strategy, technology, experience, communication, process or behaviour?', 'What is the smallest change that matters?'],
  ['Which behaviour are we moving, from which baseline?', 'What did we learn, and what should change next?'],
];

export function methodPage() {
  const cases = Object.fromEntries(collection('cases').map(c => [c.slug, c]));
  const work = ['tvs-hlx', 'optiorx', 'longeny'].map(k => cases[k]).filter(Boolean);
  const body = `
<link rel="preload" as="font" type="font/woff2" href="/assets/fonts/dm-serif-display-latin.woff2" crossorigin>
<section class="mx-hero" data-under aria-labelledby="mx-h">
  <div class="mx-media" aria-hidden="true">
    <video class="mx-vid" muted loop playsinline preload="none" poster="/assets/img/mt-poster-v2.webp"
      data-src="/assets/video/mt-loop-v2.mp4" data-src-sm="/assets/video/mt-loop-sm.mp4" data-poster-sm="/assets/img/mt-poster-sm.webp"></video>
  </div>
  <div class="mx-hero-in">
    <p class="mx-k">${METHOD_NAME}</p>
    <h1 id="mx-h" class="mx-h1"><span class="mx-l">we study why</span> <span class="mx-l">you do what</span> <span class="mx-l">you do.</span></h1>
    <p class="mx-lede">${esc(METHOD_LINE)} Four moves on every engagement, from the second someone hesitates to a number you can see.</p>
    <div class="mx-ctl">
      <button class="mx-listen" type="button" data-mx-listen aria-pressed="false"><span class="mx-eq" aria-hidden="true"><i></i><i></i><i></i></span><span class="mx-listen-l">Listen to the method</span><span class="mx-t">0:45</span></button>
      <a class="mx-down" href="#mx-moves">See the four moves</a>
    </div>
  </div>
  <div class="mx-foot">
    <p>Archive footage: Apollo 11 launch control, July 1969. Courtesy of NASA, which does not endorse Cognexa.</p>
    <span class="mx-foot-c"><button class="mx-snd" type="button" data-mx-snd aria-pressed="false">Sound: off</button><button class="mx-pause" type="button" data-mx-pause>Pause footage</button></span>
  </div>
  <audio class="mx-audio" preload="none" data-src="/assets/audio/method-guide.mp3"></audio>
</section>

<section class="mx-belief" aria-labelledby="mx-b">
  <div class="mx-wrap mx-belief-in">
    <p class="mx-k">What we believe</p>
    <h2 id="mx-b" class="mx-big rv">people don’t buy what you think they buy.</h2>
    <div class="mx-belief-p">
      <p class="rv" style="--d:1">They buy what feels safe enough, clear enough and worth the effort, in the few seconds before they decide. Most of that never shows up in a survey or a dashboard.</p>
      <p class="rv" style="--d:2">So we do not start with the brief. We start with the behaviour, and work back to what should change.</p>
    </div>
  </div>
</section>

<section class="mx-moves" id="mx-moves" aria-label="The four moves">
  <nav class="mx-rail" aria-label="The four moves">${METHOD.map(m => `<a href="#mx-${m.k.toLowerCase()}" data-mx-step="${m.k.toLowerCase()}">${m.k}</a>`).join('')}</nav>
  ${METHOD.map((m, i) => `<article class="mx-move" id="mx-${m.k.toLowerCase()}" data-mx-move="${m.k.toLowerCase()}" aria-labelledby="mx-mh-${i}">
    <div class="mx-word" aria-hidden="true"><span>${m.k.toLowerCase()}.</span></div>
    <div class="mx-move-b">
      <h2 id="mx-mh-${i}" class="mx-move-h rv">${esc(m.h)}</h2>
      <p class="mx-move-p rv" style="--d:1">${esc(m.p)}</p>
      <dl class="mx-dl rv" style="--d:2">
        <dt>You receive</dt><dd>${esc(m.d)}</dd>
        <dt>Questions we ask</dt><dd><ul>${ASKS[i].map(q => `<li>${esc(q)}</li>`).join('')}</ul></dd>
      </dl>
    </div>
  </article>${INTERLUDES[i] ? interlude(INTERLUDES[i]) : ''}`).join('')}
</section>

<section class="mx-exp" aria-labelledby="mx-e">
  <div class="mx-wrap mx-exp-in">
    <div class="mx-exp-head">
      <p class="mx-k">A small experiment</p>
      <h2 id="mx-e" class="mx-big">watch yourself decide.</h2>
      <p class="mx-exp-note">An illustration, not a study. Nothing you do here is stored or sent anywhere.</p>
    </div>
    <div class="mx-lab" data-mx-lab>
      <p class="mx-lab-q" id="mx-lab-q">You are signing up for a service you will use every week. Which plan do you choose?</p>
      <div class="mx-opts" role="group" aria-labelledby="mx-lab-q">
        <button type="button" class="mx-opt" data-opt="monthly"><b>Monthly</b><span>£12 a month</span><small>Cancel anytime</small></button>
        <button type="button" class="mx-opt" data-opt="annual"><b>Annual</b><span>£120 a year</span><small>Two months free, paid upfront</small></button>
      </div>
      <div class="mx-res" data-mx-res aria-live="polite" hidden>
        <p class="mx-res-n"><span data-mx-sec>0.0</span><small>seconds to decide</small></p>
        <p class="mx-res-n"><span data-mx-sw>0</span><small>times you leaned the other way</small></p>
        <div class="mx-res-p">
          <p data-mx-read></p>
          <p>A dashboard records the click. It never sees the doubt before it. Finding that doubt, and naming it, is the Find and Frame part of the method.</p>
          <p class="mx-res-a"><a class="link" href="/thinking/loss-aversion-pricing-page/">Why the same price reads differently ${arr}</a><button type="button" class="mx-again" data-mx-again>Try again</button></p>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="mx-rules" aria-label="Two rules we keep">
  <div class="mx-wrap">
    <p class="mx-k">Two rules we keep</p>
    <div class="mx-rules-g">
      <div class="rv"><h2 class="mx-rule">one behaviour, one baseline, agreed before any work starts.</h2><p>So everyone knows what success looks like, and nobody argues about it afterwards.</p></div>
      <div class="rv" style="--d:1"><h2 class="mx-rule">sometimes the right answer is smaller than the brief.</h2><p>We size the change to the problem. Often the most valuable fix is a sentence, a step or a default, not a rebuild.</p></div>
    </div>
  </div>
</section>

<section class="mx-work" aria-labelledby="mx-w">
  <div class="mx-wrap">
    <div class="mx-work-head"><div><p class="mx-k">The method in our work</p><h2 id="mx-w" class="mx-big">where it has been applied.</h2></div><a class="link" href="/case-studies/">See all our work ${arr}</a></div>
    <ol class="mx-cases">${work.map(c => `<li class="rv"><a href="/case-studies/${c.slug}/">
      <span class="mx-c-im"><img src="${c.hero.src.replace(/\.webp$/, '-800.webp')}" alt="${esc(c.hero.alt)}" loading="lazy" decoding="async"${c.hero.pos ? ` style="object-position:${c.hero.pos}"` : ''}></span>
      <span class="mx-c-k">${esc(c.client)}</span>
      <span class="mx-c-q">${esc(c.insight.line)}</span>
      <span class="mx-c-ch"><b>What changed</b>${esc(c.short.change)}</span>
      <span class="mx-c-go" aria-hidden="true">${arr}</span></a></li>`).join('')}</ol>
  </div>
</section>

<section class="mx-end" aria-labelledby="mx-x">
  <div class="mx-wrap">
    <h2 id="mx-x" class="mx-end-h"><span>understand the human.</span> <span class="mx-g">change the outcome.</span></h2>
    <div class="mx-end-cta">
      <a class="btn mx-btn" href="/contact/">${CTA} ${arr}</a>
      <a class="mx-end-alt" href="/services/behavioural-diagnosis/">Start with a Behavioural Diagnosis, the Find and Frame stages as a fixed-scope study ${arr}</a>
    </div>
    <p class="mx-end-sub">${CTA_SUB}</p>
  </div>
</section>

<div class="mx-cap" data-mx-cap aria-live="polite" hidden></div>
<button class="mx-snd-fx" type="button" data-mx-snd-fx hidden>Sound on <span aria-hidden="true">·</span> turn off</button>
<script defer src="/assets/js/method.js?v=6"></script>`;
  return page({
    title: 'The Decision Moment Method', desc: 'How Cognexa works: find the moment people hesitate, frame why it happens, make the change and move the number. Four moves, one agreed behaviour and baseline, on every engagement.',
    path: '/method/', active: 'services', body, crumbs: [['The Decision Moment Method', '/method/']], ogImage: '/assets/img/mt-poster-v2.webp',
    schema: [{ '@type': 'ItemList', name: METHOD_NAME, description: METHOD_LINE, numberOfItems: METHOD.length, itemListElement: METHOD.map((m, i) => ({ '@type': 'ListItem', position: i + 1, name: m.k, description: `${m.h} ${m.p}` })) }],
  });
}
