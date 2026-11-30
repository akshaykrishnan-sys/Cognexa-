import { img, esc, arr, page , CTA, CTA_SUB, IND, mark, fpos } from './lib.mjs';
import { readFileSync } from 'node:fs';
import { readJSON } from './content.mjs';
import { dims } from './imgsize.mjs';

const scope = readFileSync(new URL('../public/assets/svg/nested-scope.svg', import.meta.url), 'utf8')
  .replace('<svg ', '<svg aria-hidden="true" ');

const briefs = [
  { tab: '“We need more leads.”', q: 'What makes acquisition the constraint?', opts: ['Not enough people arriving?', 'The wrong people arriving?', 'Enough people arriving, but too few deciding?'], a: 'More leads may be the answer.', b: 'Or they may simply make the existing problem bigger.' },
  { tab: '“We need AI.”', q: 'What needs to become better?', opts: ['Speed?', 'Cost?', 'Decision quality?', 'Customer experience?', 'Capability?'], a: 'AI is a capability.', b: 'The business outcome is the brief.' },
  { tab: '“We need a new website.”', q: 'What needs to change because of it?', opts: ['Perception?', 'Understanding?', 'Trust?', 'Navigation?', 'Conversion?'], a: '', b: 'A new interface matters when it changes the right outcome.' },
  { tab: '“We need automation.”', q: 'What should become automatic?', opts: ['And what should not?'], a: 'Faster isn’t always better.', b: 'Better is better.' },
];

const CL = readJSON('settings/clients.json');
const clients = CL.logos.map(l => [l.logo, l.name, l.context]);
const PT = CL.partner;
// every logo gets the same optical area, whatever its shape
const logoTile = ([id, n], dup) => {
  const [w, h] = dims(id) || [3, 1], ar = w / h;
  let lw = Math.sqrt(7600 * ar), lh = lw / ar;
  if (lw > 168) { lw = 168; lh = lw / ar; }
  if (lh > 70) { lh = 70; lw = lh * ar; }
  return `<li class="lw-c"${dup ? ' aria-hidden="true"' : ''}><img src="${img(id)}" alt="${dup ? '' : esc(n) + ' logo'}" style="--w:${Math.round(lw)}px;--h:${Math.round(lh)}px" loading="lazy"></li>`;
};

const lenses = [['24:43', 'Technology', 'What becomes possible?'], ['24:47', 'Experience', 'What does someone encounter?'], ['24:51', 'Context', 'What shapes the decision?'], ['24:55', 'Behaviour', 'What happens in practice?', true], ['24:59', 'Business', 'What outcome follows?']];

const stages = [
  ['24:81', 'Signal', 'What changed, or isn’t changing?', ['Revenue. Conversion. Adoption. Efficiency. Engagement. Experience.']],
  ['24:93', 'System', 'Where is it happening?', ['Across the market, customer journey, technology, process or organisation.']],
  ['24:105', 'Behaviour', 'What are people actually doing?', ['Not simply what the process assumes they do.'], true],
  ['24:117', 'Context', 'What is shaping that behaviour?', ['Information. Friction. Incentives. Expectations. Environment. Constraints.']],
  ['24:136', 'Evidence', 'What supports the hypothesis?', ['And what contradicts it?']],
  ['24:149', 'Intervention', 'What should change?', ['Strategy. Technology. Experience. Communication. Process. Behaviour.', 'Or some combination of them.']],
];

const systems = [
  ['25:49', 'Growth', 'Turn attention into commercial movement.', ['Marketing Strategy', 'Behavioural Marketing', 'Campaigns', 'MarTech', 'Conversion', 'Customer Decision Journeys'], '/services/#growth'],
  ['25:54', 'Experience', 'Design around how people understand, navigate, evaluate and decide.', ['UX / CX', 'Web & Digital Experience', 'Customer Journeys', 'Product Experience', 'Behavioural Design', 'User Journey Mapping'], '/services/#experience'],
  ['25:59', 'Transformation', 'Apply technology where it creates business advantage.', ['AI', 'Automation', 'Digital Systems', 'Process Redesign', 'Technology Adoption', 'Transformation Strategy'], '/services/#transformation'],
];

const pairs = [
  ['“How do we increase conversion?”', 'Where is confidence being lost?'],
  ['“How do we improve adoption?”', 'What is the existing behaviour accomplishing that the new system isn’t?'],
  ['“How should we redesign the journey?”', 'Which decision should become easier because of the redesign?'],
  ['“How do we automate the process?”', 'Which parts benefit from automation, and which still depend on judgement?'],
  ['“How should we communicate this?”', 'What must someone understand, believe or feel confident about before they act?'],
];

const outcomes = [[23, 'Revenue', 'E-commerce. Checkout conversion.'], [31, 'Conversion', 'B2B and SaaS. Demo bookings.'], [18, 'Customer value', 'Healthcare. Return visits.'], [37, 'Efficiency', 'Education. Forms completed.'], [19, 'Adoption', 'B2B and SaaS. Trial activation.'], [29, 'Decision quality', 'Fintech. First deposits.']];

// hero slideshow: slug, name, photo, question, tag, tag colour, ring/tag position (% of the photo)
const HS = IND.map(([slug, name, im, , q], i) => [slug, name, im, q, ['Doubt? returns', 'Risk? internal blame', 'Effort? next step', 'Belonging?', 'Trust? security signals'][i], ['tag-amber', 'tag-rust', 'tag-blue', 'tag-amber', 'tag-blue'][i], [62, 50, 62, 50, 40][i], [43, 45, 43, 45, 42][i]]);
const verticals = [['e-commerce', 'E-commerce', 'Why do shoppers hesitate at the last step?'], ['b2b-saas', 'B2B & SaaS', 'Why do buying committees stall?'], ['healthcare', 'Healthcare', 'Why do patients delay the next step?'], ['education', 'Education', 'Why do learners drop off?'], ['fintech', 'Fintech', 'Why does a good product still not feel trusted?']];

const topics = ['AI & Transformation', 'Growth & Marketing', 'Consumer Decision-Making', 'Digital Experience', 'Technology Adoption', 'Business Systems', 'Behavioural Science'];

const topAnn = [['The offer?', 26, 'Is the offer clear in the first five seconds?'], ['The audience?', 166, 'Are the right people arriving?'], ['Price?', 326, 'Is the price read in context, or on its own?'], ['Competition?', 446, 'What are they comparing you with?'], ['Technology?', 586, 'Does anything break or slow down at the moment of choice?'], ['Experience?', 716, 'Where does the path ask for more effort than it gives back?']];
const botAnn = [['Trust?', 56, 'What happens if something goes wrong, and can they see it?'], ['Decision effort?', 216, 'How many choices stand between intent and action?'], ['Sales follow-up?', 376, 'What happens after the first yes?'], ['Timing?', 536, 'Are we asking at the moment they are ready?'], ['Context?', 696, 'Where are they, and what else is competing for attention?']];

const HX_ROW1 = ['ai-ks-tortoise', 'ui-mock-devin', 'showreel', 'ai-ks-floral', 'ui-mock-pelican', 'film-v10', 'ai-pelican', 'ui-mock-morgan', 'hero-pause', 'ai-ks-sleeves', 'ui-mock-pouch'];
const HX_ROW2 = ['ks-sleeve-7', 'cx-maison-celia', 'cx-collide', 'cx-chimney-fire', 'ks-navratri-0', 'cx-ugly-face', 'cx-noomf', 'cx-lanes', 'cx-bohempia', 'cx-flower-bar'];
const DX_TABS = [['ads', 'Ads'], ['film', 'Motion and AI films']];
const DV = [['pelican', 'Pelican', 'iPhone brand-story page', 'Benefits ordered by the question a buyer asks next, so the page answers before doubt sets in.'], ['morgan', 'Kate Spade NY', 'Morgan wallets page', 'One hero product per screen: fewer choices, faster yes.'], ['devin', 'Kate Spade NY', 'Devin clutch page', 'Close-up texture before price, so value is felt before it is judged.'], ['pouch', 'Case-Mate', 'Waterproof pouch page', 'Proof shown in use, in water, which removes the risk a buyer is weighing.'], ['studio52', 'Studio 52', 'Creative production studio', 'The work leads the page, so visitors judge the quality before they read a word.'], ['sharpeagle', 'SharpEagle', 'Industrial safety products', 'Certifications and standards up front: proof first for buyers in high-risk industries.'], ['saudifilm', 'Saudi Film Permit', 'Film permit service, Saudi Arabia', 'One clear Apply now path, repeated as the page builds confidence.'], ['uaefilm', 'UAE Film Permit', 'Film permit service, UAE', 'Locations sell the destination first, so the permit feels like the easy next step.'], ['optiorx', 'OptioRx', 'US specialty pharmacy', 'Warm, human imagery and plain language for patients looking for care.'], ['epath', 'ePathUSA', 'US public-sector technology partner', 'Credentials such as CMMI Level 3 shown early for government buyers.']];
const DF_SAAS = [['saas-1', 'SaaS product film'], ['saas-2', 'SaaS product film'], ['saas-3', 'SaaS product film']];
const DF_AI = [['ai-ks-tortoise', 'AI product film'], ['ai-ks-floral', 'AI product film'], ['ai-ks-sleeves', 'AI product film'], ['ai-pelican', 'AI product launch']];
const DF_MG = [['mg-podosphere', 'Explainer'], ['mg-vision-ai', 'Product explainer'], ['mg-never-slow', 'Kinetic type'], ['mg-security', '3D motion'], ['mg-it-team', 'Character animation'], ['mg-business', 'Motion graphics']];
const DC_MK = [['ui-mock-devin', 'Kate Spade NY', 'Devin clutch page'], ['ui-mock-morgan', 'Kate Spade NY', 'Morgan wallets page'], ['ui-mock-pelican', 'Pelican', 'iPhone brand page'], ['ui-mock-pouch', 'Case-Mate', 'Waterproof pouch page']];
const DC_KS = ['ks-sleeve-1', 'ks-sleeve-7', 'ks-navratri-0', 'ks-exclusive-1', 'ks-baddie-2', 'ks-carousel-3', 'ks-sleeve-2', 'ks-navratri-2', 'ks-sleeve-3', 'ks-exclusive-3', 'ks-carousel-1', 'ks-baddie-1', 'ks-sleeve-5', 'ks-exclusive-4'];
const DC_CX = [['cx-better-butchers', 'The Better Butchers'], ['cx-chimney-fire', 'Chimney Fire Coffee'], ['cx-base-culture', 'Base Culture'], ['cx-busy-brains', 'Busy Brains'], ['cx-plonty', 'Plonty'], ['cx-faircode', 'Faircode'], ['cx-lanes', 'Lanes'], ['cx-ugly-face', 'Ugly Face'], ['cx-collide', 'Collide'], ['cx-bohempia', 'Bohempia'], ['cx-vgan', 'VGAN Chocolate'], ['cx-maison-celia', 'Maison Celia'], ['cx-noomf', 'Noomf'], ['cx-mach', 'Mach'], ['cx-blanc-bloc', 'Blanc Bloc'], ['cx-aliange', 'Aliange'], ['cx-mycogenius', 'Mycogenius'], ['cx-magnolia-soap', 'Magnolia Soap'], ['cx-flower-bar', 'The Flower Bar Co'], ['cx-lyons-leather', 'Lyons Leather Co']];
const DC_SOC = ['soc-agora', 'soc-turbo', 'soc-smarthop', 'soc-lightphone', 'soc-alphaloops', 'soc-when', 'soc-appendix', 'soc-aven', 'soc-afanotes', 'soc-trixel', 'soc-zana', 'soc-flex', 'soc-sereneaid', 'soc-lupa', 'soc-pug', 'soc-econnex'];
function homeBody() {
  const body = `
<!-- 01 HERO -->
<div class="sh" data-sh>
<div class="sh-stage">
<section class="hx hxc" aria-labelledby="h1">
  <div class="hxc-bg" aria-hidden="true"><video src="/assets/video/hero-mono.mp4" poster="/assets/img/hero-mono.webp" autoplay muted loop playsinline preload="auto"></video></div>
  <div class="wrap hxc-in">
    <h1 id="h1" aria-label="We design for the moment people decide.">We design for the moment <span class="hxl">people <span class="hxw" aria-hidden="true" data-cycle="decide.|trust.|choose.|buy."><b>decide.</b></span></span></h1>
    <a class="btn hxc-cta" href="/contact/">${CTA} ${arr}</a>
  </div>
</section>
  <div class="sh-reel">
    <div class="bf-frame">
      <video class="bf-v" muted playsinline loop preload="none" poster="/assets/img/showreel-poster.webp" data-src="/assets/video/cognexa-showreel-1080.mp4" data-src-sm="/assets/video/cognexa-showreel-sm.mp4" aria-label="Cognexa showreel"></video>
      <div class="bf-ui">
        <button class="bf-sound" type="button"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M2 6h3l4-3v10L5 10H2z" fill="currentColor"/><path class="w" d="M11 5.5c1 .7 1.5 1.6 1.5 2.5s-.5 1.8-1.5 2.5" stroke="currentColor" stroke-width="1.4" fill="none"/></svg><span>Sound on</span></button>
        <button class="bf-pause" type="button" aria-label="Pause the video"></button>
      </div>
      <div class="bf-bar" aria-hidden="true"><i></i></div>
    </div>
  </div>
  <div class="sh-slides">
    <article class="sh-s"><p class="k mono">01 &nbsp;/&nbsp; The number</p><h2>Every business has a number <em>it wants to move.</em></h2><p>But numbers don’t make decisions. People do.</p></article>
    <article class="sh-s"><p class="k mono">02 &nbsp;/&nbsp; The behaviour</p><h2>So we start with behaviour, <em>not the brief.</em></h2><p>We observe how people really decide, and find the moment they hesitate.</p></article>
    <article class="sh-s"><p class="k mono">03 &nbsp;/&nbsp; The change</p><h2>Then we design the change <em>that moves them.</em></h2><p>Strategy, design, technology and film, shaped by behavioural science.</p><a class="btn-amber" href="/contact/">Book a 15-min fit call <span class="arr" aria-hidden="true">→</span></a></article>
  </div>
  <div class="sh-dots" role="group" aria-label="Hero slides"><button type="button" aria-label="Slide 1: hero image"><i></i></button><button type="button" aria-label="Slide 2"><i></i></button><button type="button" aria-label="Slide 3"><i></i></button><button type="button" aria-label="Slide 4"><i></i></button></div>
</div>
</div>

<!-- 02 SIGNAL ≠ DIAGNOSIS -->
<section class="signal" aria-labelledby="sig-h">
  <div class="wrap signal-top">
    <div>
      <p class="big-num rv" aria-label="2.8 percent" data-count="2.8" data-dec="1" data-suf="%">2.8%</p>
      <p class="conv rv" style="--d:1" id="sig-h">Conversion.</p>
      <div class="verdict rv" style="--d:2"><p class="mono-n">Useful signal.</p><p class="serif">Incomplete diagnosis.</p></div>
      <div class="sig-q" aria-live="polite"><p class="sig-qk mono">Pick a question</p><p class="sig-qt">Eleven things could sit behind this number. Each one points somewhere different.</p></div>
    </div>
    <div class="unit io" data-sig aria-label="Unit chart: 1,000 visitors, 28 converted. Pick a possible cause to see where we would look.">
      <div class="sig-tags">
      ${topAnn.map(([t, x, q], i) => `<button type="button" class="anno tag-paper" data-q="${q}" style="left:${(x / 808 * 100).toFixed(2)}%;top:66px;transition-delay:${0.6 + i * 0.08}s">${t}</button>`).join('')}
      ${botAnn.map(([t, x, q], i) => `<button type="button" class="anno tag-paper" data-q="${q}" style="left:${(x / 808 * 100).toFixed(2)}%;top:490px;transition-delay:${1.1 + i * 0.08}s">${t}</button>`).join('')}
      </div>
      ${topAnn.map(([t, x], i) => `<span class="probe" style="left:${((x + 12) / 808 * 100).toFixed(2)}%;top:96px;height:30px;transition-delay:${0.8 + i * 0.08}s"></span>`).join('')}
      <div class="unit-dots" data-n="1000" data-hits="28"></div>
      ${botAnn.map(([t, x], i) => `<span class="probe" style="left:${((x + 12) / 808 * 100).toFixed(2)}%;top:446px;height:44px;transition-delay:${1.2 + i * 0.08}s"></span>`).join('')}
      <p class="sig-note mono" aria-hidden="true"><i></i>Illustration: where we would look first</p>
    </div>
  </div>
  <div class="pin-x"><div class="pin-s">
  <div class="wherewhy">
    <img src="${img('23:1234')}" alt="A man reviewing an online checkout on a laptop at night" loading="lazy" width="1440" height="680">
    <svg class="marks" viewBox="0 0 1440 680" preserveAspectRatio="xMidYMid slice" aria-hidden="true" fill="none"><path d="M28 54.8V30.5H50M1412 54.8V30.5H1390M28 650V672H50M1412 650V672H1390" stroke="#F3EEE6" stroke-opacity=".7" stroke-width="1.5"/></svg>
    ${mark('23:1234', 'Decision effort?', 'tag-blue')}
    <div class="stmt">
      <p class="s1 rv">A metric tells us where something is happening.</p>
      <h2 class="rv" style="--d:1">Why it happens needs a closer look.</h2>
      <p class="n rv" style="--d:2">Cognexa investigates the mechanisms behind performance before recommending the intervention.</p>
    </div>
  </div>
  </div></div>
</section>

<!-- CLIENTS -->
<section class="clients" aria-labelledby="cl-h">
  <div class="wrap">
    <p class="mono c-muted rv">Worked with · ${clients.length} organisations</p>
    <h2 id="cl-h" class="rv" style="--d:1">Brands that got curious<br><span style="color:var(--muted-2)">about how their customers behave.</span></h2>
  </div>
  <div class="lw rv" style="--d:2">
    ${[0, 1].map(r => { const row = clients.filter((_, i) => i % 2 === r); return `<div class="lw-row" style="--n:${row.length}"><ul class="lw-track">${[0, 1].map(k => row.map(c => logoTile(c, k)).join('')).join('')}</ul></div>`; }).join('\n    ')}
  </div>
  <div class="wrap">
    <p class="fine">${esc(CL.note)}</p>
    ${PT ? `<div class="gx io">
      <div class="gx-stage">
        <span class="gx-mark"><span class="gx-flow"><img src="${img(PT.logo)}" alt="${esc(PT.name)} logo" loading="lazy"><i></i><i></i></span></span>
      </div>
      <div class="gx-body">
        <p class="mono">${esc(PT.role)}</p>
        <p class="gx-p">${esc(PT.brief)}</p>
      </div>
    </div>` : ''}
  </div>
</section>

<!-- 01b BRIEF CHOOSER -->
<section class="vcs" aria-labelledby="cx-h">
  <div class="wrap vc-head">
    <h2 id="cx-h">Every brief is a guess about the problem.</h2>
    <p>Pick the one that sounds like yours. We’ll show you the questions we ask before anything gets built.</p>
  </div>
  <div class="vc" data-vc role="region" aria-roledescription="carousel" aria-label="Briefs we hear">
    <div class="vc-view">
      <ul class="vc-track">
        ${briefs.map((b, i) => `<li class="vc-s${i === 0 ? ' is-on' : ''}" data-i="${i}" aria-roledescription="slide" aria-label="${i + 1} of ${briefs.length}">
          <video class="vc-v" muted loop playsinline preload="none" poster="/assets/img/brief-${i + 1}.webp" data-src="/assets/video/brief-${i + 1}.mp4" data-src-sm="/assets/video/brief-${i + 1}-sm.mp4" aria-hidden="true"></video>
          <div class="vc-shade" aria-hidden="true"></div>
          <p class="vc-q">${esc(b.tab)}</p>
          <div class="vc-body">
            <h3>${esc(b.q)}</h3>
            <div class="vc-opts">${b.opts.map(o => `<button type="button" class="vc-o" aria-pressed="false">${esc(o)}</button>`).join('')}</div>
            <p class="vc-find">${b.a ? `<span>${esc(b.a)}</span> ` : ''}${esc(b.b)}</p>
            <a class="vc-cta" href="/contact/?brief=${encodeURIComponent(b.tab)}">Discuss this in a 15-min call ${arr}</a>
          </div>
        </li>`).join('')}
      </ul>
    </div>
    <div class="wrap vc-bar">
      <div class="vc-prog" role="tablist" aria-label="Choose a brief">${briefs.map((b, i) => `<button type="button" role="tab" aria-selected="${i === 0}" aria-label="${esc(b.tab)}"><i></i><span>${esc(b.tab)}</span></button>`).join('')}</div>
      <div class="vc-nav"><button type="button" class="vc-prev" aria-label="Previous brief">&larr;</button><button type="button" class="vc-next" aria-label="Next brief">&rarr;</button></div>
    </div>
  </div>
</section>

<!-- INDUSTRY TILES -->
<section class="itiles" aria-labelledby="it-h">
  <div class="wrap">
    <div class="it-head"><div><p class="mono c-muted rv">Start with your industry</p>
    <h2 id="it-h" class="rv" style="--d:1" data-words>Same behavioural science.<br><span style="color:var(--muted-2)">Different pause.</span></h2></div>
    <a class="link rv" href="/industries/">Compare all five industries ${arr}</a></div>
    <div class="it-grid mscroll">
      ${IND.map(([s, n, im, , q, pause, change], i) => `<a class="itile rv" style="--d:${i}" href="/industries/${s}/"><div class="im"><img src="${img(im)}" alt="" loading="lazy"></div><div class="bd"><p class="k">${esc(n)}</p><h3>${esc(q)}</h3><dl><dt>Typical pause</dt><dd>${esc(pause)}</dd><dt>What we change</dt><dd>${esc(change)}</dd></dl><span class="go">See the playbook ${arr}</span></div></a>`).join('')}
    </div>
  </div>
</section>

<!-- 03 THE COGNEXA DIFFERENCE -->
<section class="sec diff" id="difference" aria-labelledby="df-h">
  <div class="wrap">
    <div class="twoq">
      <div class="conv rv"><p class="mono c-muted">Most Transformation Asks:</p><p>What can the system do?</p></div>
      <div class="rv" style="--d:1"><span class="chip">We also ask:</span><h2 id="df-h">What does the system ask people to do?</h2></div>
    </div>
    <div class="lenses io">
      ${lenses.map(([id, k, q, key], i) => `<div class="lens${key ? ' key' : ''}" style="--spread:${(i - 2) * -40};z-index:${key ? 2 : 1}"><div class="ph" style="${key ? 'box-shadow:0 0 0 8px var(--blue)' : 'box-shadow:0 0 0 5px var(--paper)'}"><img src="${img(id)}" alt="" loading="lazy"></div><div class="cap"><p class="mono-s">${k}</p><p>${q}</p></div></div>`).join('')}
      <span class="dot" style="left:calc(50% - 365px);background:var(--rust)"></span><span class="dot" style="left:calc(50% - 129px);background:#7b9cf5"></span><span class="dot" style="left:calc(50% + 107px);background:var(--blue)"></span><span class="dot" style="left:calc(50% + 343px);background:var(--amber)"></span>
    </div>
    <div class="synth io">
      <p class="rv">Technology, experience, context and behaviour do not operate independently.</p>
      <p class="rv" style="--d:1">Neither should transformation.</p>
      <p class="pay rv" style="--d:2"><span class="hl">Cognexa works where they meet.</span></p>
    </div>
  </div>
</section>

<!-- 04 THE COGNEXA AUDIT -->
<section class="sec audit" aria-labelledby="au-h">
  <div class="wrap">
    <div class="audit-grid">
      <div class="audit-head">
        <p class="rv" id="au-h">Before we decide what to change,</p>
        <p class="serif rv" style="--d:1">we investigate what’s driving the outcome.</p>
        <div class="audit-meter" data-meter="#stages" aria-hidden="true"><span></span></div>
      </div>
      <div id="stages" data-mcollapse="2" data-mc-sel=".stage">
        ${stages.map(([id, k, h, ps, on], i) => `${i ? '<p class="flow" aria-hidden="true">↓</p>' : ''}<article class="stage rv"><div class="crop rv-img"><img src="${img(id)}" alt="" loading="lazy"></div><div><span class="lbl${on ? ' on' : ''}">${k.toUpperCase()}</span><h3>${esc(h)}</h3>${ps.map(p => `<p>${esc(p)}</p>`).join('')}</div></article>`).join('\n        ')}
      </div>
    </div>
    <div class="principle">
      <div class="rv"><p>The goal is a clear diagnosis.</p><p class="serif" data-words>Understanding what’s actually driving the outcome.</p></div>
      
    </div>
  </div>
</section>

<!-- 05 WHAT WE CHANGE -->
<section class="sec systems bg-paper" aria-labelledby="sy-h">
  <div class="wrap">
    <h2 id="sy-h"><span class="a rv">One diagnostic layer.</span><span class="b rv" style="--d:1">Three intervention systems.</span></h2>
    <div class="panels mscroll">
      ${systems.map(([id, t, p, , href], i) => `<a class="panel rv" style="--d:${i}" href="${href}"><img class="par" data-par="0.05" src="${img(id)}" alt="" loading="lazy"><div class="cap"><h3>${t.toUpperCase()}</h3><p>${esc(p)}</p></div></a>`).join('')}
    </div>
    <div class="layer rv"><i></i>Behavioural science runs across all three as an additional way of seeing the problem.</div>
    <div class="caps mobile-hide">
      ${systems.map(([, t, , list, href], i) => `<div class="rv" style="--d:${i}"><ul>${list.map(l => `<li>${esc(l)}</li>`).join('')}</ul><a class="link" href="${href}">Explore ${t} ${arr}</a></div>`).join('')}
    </div>
  </div>
</section>

<!-- DESIGN CAPABILITIES: Dhiren Sharma's work for Cognexa clients (assets only) -->
<section class="dcap" aria-labelledby="dc-h">
  <div class="wrap dcap-head">
    <p class="mono dcap-k">Behavioural design</p>
    <h2 id="dc-h" class="rv">Creative built on <em>how people decide.</em></h2>
    <p class="dcap-sub rv" style="--d:1">Every ad, page and film starts with behavioural intelligence: where attention lands first, what earns trust in a glance, and what tips someone from browsing to buying. Then we design for that moment.</p>
  </div>
  <div class="dx" data-dx>
    <div class="wrap"><p class="dx-lbl"><b>01</b> Ads</p></div>

    <div class="dx-panel" id="dxp-ads">
      <div class="dcf" data-dcf data-start="2" role="region" aria-roledescription="carousel" aria-label="Meta ads for Cognexa clients">
        <div class="dcf-stage"><ul class="dcf-ring">${DC_CX.map(([f, b], i) => `<li class="dcf-card" data-i="${i}"><img src="/assets/img/dc/${f}.webp" alt="${esc(b)}: Meta ad" width="900" height="1122" loading="lazy" decoding="async" draggable="false"><i class="dcf-shade"></i></li>`).join('')}</ul></div>
      </div>
      <div class="dcap-rows" aria-label="More ad and social creatives">
        ${[[DC_KS, 'p'], [DC_SOC, 's']].map(([row, k]) => `<div class="dcap-row dcap-${k}" style="--n:${row.length}"><ul class="dcap-track">${[0, 1].map(d => row.map(f => `<li${d ? ' aria-hidden="true"' : ''}><img src="/assets/img/dc/${f}.webp" alt="${d ? '' : 'Ad creative'}" loading="lazy"></li>`).join('')).join('')}</ul></div>`).join('')}
      </div>
    </div>

    <div class="dx-panel dx-film" id="dxp-film">
      <div class="wrap"><p class="dx-lbl"><b>02</b> Motion and AI films</p></div>
      <div class="wrap df" data-df>
        <figure class="df-reel"><video data-src="/assets/video/dc/showreel-v3.mp4" poster="/assets/video/dc/showreel.webp" muted loop playsinline preload="none" aria-label="Design showreel: ad creatives, UI/UX, motion and AI work"></video><figcaption>Showreel</figcaption></figure>
        <ul class="df-ai">${DF_AI.map(([v, t]) => `<li><figure><video data-src="/assets/video/dc/${v}.mp4" poster="/assets/video/dc/${v}.webp" muted loop playsinline preload="none"></video><figcaption>${esc(t)}</figcaption></figure></li>`).join('')}</ul>
        <ul class="df-mg">${DF_MG.map(([v, t]) => `<li><figure><video data-src="/assets/video/dc/${v}.mp4" poster="/assets/video/dc/${v}.webp" muted loop playsinline preload="none"></video><figcaption>${esc(t)}</figcaption></figure></li>`).join('')}</ul>
        <ul class="df-saas">${DF_SAAS.map(([v, t]) => `<li><figure><video data-src="/assets/video/dc/${v}.mp4" poster="/assets/video/dc/${v}.webp" muted loop playsinline preload="none"></video><figcaption>${esc(t)}</figcaption></figure></li>`).join('')}</ul>
      </div>
    </div>

    </div>
  </div>
  <div class="wrap"><ul class="dcap-chips">${['Attention: the first place the eye lands', 'Pattern interrupt: the scroll stops', 'Cognitive ease: understood in a second', 'Social proof: others already chose it', 'Choice architecture: one clear next step', 'Memory cues: recalled at the shelf'].map(c => `<li>${c}</li>`).join('')}</ul></div>
</section>

<!-- BRAND FILM: plays muted as it scrolls into view, grows to full width -->
<section class="bf" aria-labelledby="bf-h" data-bf>
  <div class="bf-pin">
    <div class="bf-head wrap"><p class="mono bf-k" id="bf-h">The film&nbsp;&nbsp;·&nbsp;&nbsp;0:33</p></div>
    <div class="bf-frame">
      <video class="bf-v" muted playsinline loop preload="none" poster="/assets/img/film-v10-poster.webp" data-src="/assets/video/cognexa-film-v10.mp4" data-src-sm="/assets/video/cognexa-film-v10-720.mp4" aria-label="Cognexa brand film"><track kind="captions" src="/assets/video/cognexa-film.en.vtt" srclang="en" label="English"></video>
      <div class="bf-ui">
        <button class="bf-sound" type="button"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M2 6h3l4-3v10L5 10H2z" fill="currentColor"/><path class="w" d="M11 5.5c1 .7 1.5 1.6 1.5 2.5s-.5 1.8-1.5 2.5" stroke="currentColor" stroke-width="1.4" fill="none"/></svg><span>Watch with sound</span></button>
        <button class="bf-pause" type="button" aria-label="Pause the film"></button>
      </div>
      <div class="bf-bar" aria-hidden="true"><i></i></div>
    </div>
  </div>
</section>

<!-- 06 BEHAVIOURAL ADVANTAGE -->
<section class="sec adv" aria-labelledby="ad-h">
  <div class="wrap">
    <h2 id="ad-h" class="rv">We ask different questions before we build the answer.</h2>
    <div class="adv-grid">
      <div class="pairs" data-mcollapse="2" data-mc-sel=".pair">
        ${pairs.map(([q, a], i) => `${i ? '<div class="sep" aria-hidden="true">/</div>' : ''}<div class="pair rv"><p class="q">${esc(q)}</p><span class="chip">We also ask:</span><p class="a">${esc(a)}</p></div>`).join('')}
      </div>
      <div class="observer rv-img"><img src="${img('25:155')}" alt="A man pausing to think, hand on chin" loading="lazy"></div>
    </div>
    <div class="adv-pay rv"><p>Behavioural science changes the questions.</p><p class="serif">Better questions can change the intervention.</p></div>
  </div>
</section>

<!-- 08 RECOMMENDATION -->
<section class="sec bg-ink" aria-labelledby="rc-h">
  <div class="wrap">
    <div class="rec-top">
      <h2 id="rc-h" class="rv" data-words>Sometimes the right answer is <span class="c-amberl">smaller than the brief.</span></h2>
      <div class="scope io">${scope}</div>
    </div>
    <div class="recon mscroll">
      <div class="rv"><h3>You may not need more leads.</h3><p>The opportunity may sit after acquisition.</p></div>
      <div class="rv" style="--d:1"><h3>You may not need another platform.</h3><p>The constraint may sit in the process around it.</p></div>
      <div class="rv" style="--d:2"><h3>You may not need more automation.</h3><p>The workflow itself may need reconsidering first.</p></div>
    </div>
    <div class="matters rv"><span class="sq" aria-hidden="true"></span><div><p>We size the intervention to the problem.</p><p class="serif">We look for the one that matters.</p></div></div>
  </div>
</section>

<!-- 09 PROOF -->
<section class="sec proof bg-paper" aria-labelledby="pf-h">
  <div class="wrap">
    <h2 id="pf-h"><span class="a rv">An intervention only matters</span><span class="b rv" style="--d:1">if something consequential moves.</span></h2>
    <div class="chart io">
      <ul aria-label="Outcomes that count">${['Revenue.', 'Conversion.', 'Customer value.', 'Efficiency.', 'Adoption.', 'Decision quality.', 'Business performance.'].map(t => `<li>${t}</li>`).join('')}</ul>
      <svg viewBox="0 0 1042 300" fill="none" role="img" aria-label="Illustrative outcome line: flat through the brief, rising sharply after the intervention">
        <g stroke="#14161A" stroke-opacity=".08">${[0, 50, 100, 150, 200, 250].map(y => `<path d="M0 ${y}H1042"/>`).join('')}</g>
        <path d="M260.5 0V300M781.5 0V300" stroke="#14161A" stroke-opacity=".15"/>
        <path d="M521 0V300" stroke="#14161A" stroke-opacity=".6" stroke-dasharray="6 6"/>
        <path class="draw0" d="M0 230C130.25 236 260.5 222 390.75 232C521 242 521 228 521 228" stroke="#14161A" stroke-opacity=".55" stroke-width="2.5"/>
        <path class="draw" d="M521 228C677.3 224 755.45 120 885.7 70C1015.95 20 1032 40 1032 40" stroke="#14161A" stroke-width="10" stroke-linecap="round"/>
        <path class="draw" d="M521 228C677.3 224 755.45 120 885.7 70C1015.95 20 1032 40 1032 40" stroke="#F4A024" stroke-width="6" stroke-linecap="round"/>
        <circle class="endpt" cx="1032" cy="40" r="10" fill="#F4A024" stroke="#14161A" stroke-width="2"/>
        <path d="M0 299.5H1042" stroke="#14161A"/>
      </svg>
    </div>
    <div class="stages-x">
      <div class="rv"><span class="lbl r">THE BRIEF</span><p>What the organisation initially believed it needed.</p><span class="ar" aria-hidden="true">↓</span></div>
      <div class="rv" style="--d:1"><span class="lbl">WHAT WE FOUND</span><p>What the evidence revealed beneath the visible problem.</p><span class="ar" aria-hidden="true">↓</span></div>
      <div class="rv" style="--d:2"><span class="lbl">WHAT CHANGED</span><p>The intervention across strategy, technology, experience, communication, process or behaviour.</p><span class="ar" aria-hidden="true">↓</span></div>
      <div class="rv" style="--d:3"><span class="lbl a">WHAT MOVED</span><p>The commercial, operational or behavioural outcome.</p></div>
    </div>
    <a class="link rv" href="/case-studies/">Explore selected work ${arr}</a>
  </div>
</section>

<!-- 09b OUTCOME GRID -->
<section class="outcomes" aria-labelledby="oc-h">
  <div class="wrap">
    <p class="mono c-grey2 rv">What we measure</p>
    <h2 id="oc-h" class="rv" style="--d:1">Outcomes over outputs.<br><span class="c-grey2">Measured where behaviour shows up.</span></h2>
    <div class="ogrid" data-mcollapse="3">
      ${outcomes.map(([n, t, p], i) => `<div class="ocell rv" style="--d:${i % 3}"><div><p class="num-w">${t}</p></div><div><h3>${p.split('. ')[1].replace('.', '')}</h3><p>${p.split('. ')[0]}</p></div></div>`).join('')}
    </div>
    <p class="fine2">One behaviour, one baseline, agreed before any work starts. <a href="/case-studies/checkout-trust-gap-closed/">See how it works in a full case ${arr}</a></p>
  </div>
</section>

<!-- 11 THINKING -->
<section class="sec bg-paper" aria-labelledby="th-h">
  <div class="wrap think-grid">
    <div>
      <div class="cover rv-img"><img src="${img('26:223')}" alt="A team reviewing a wall of research notes" loading="lazy"></div>
      <h2 id="th-h" class="rv">Behaviour in a digital economy.</h2>
      <p class="d rv" style="--d:1">Ideas, research and perspectives from the intersection of business, behaviour and technology.</p>
    </div>
    <div>
      <nav class="topics" aria-label="Thinking topics">${topics.map((t, i) => `<a class="rv${i === 2 ? ' on' : ''}" style="--d:${i}" href="/thinking/?topic=${encodeURIComponent(t)}"><span>${esc(t)}</span><i></i></a>`).join('')}</nav>
      <a class="link rv" style="display:inline-block;margin-top:32px" href="/thinking/">Explore thinking ${arr}</a>
    </div>
  </div>
</section>

<!-- 11b COLOUR-BLOCK FILM -->
<section class="cb-film" aria-labelledby="cbf-h">
  <div class="wrap">
    <div class="cbf-head">
      <div><p class="mono-s c-amber rv">Brand film</p><h2 id="cbf-h" class="rv" style="--d:1">Where people pause.</h2></div>
      <p class="cbf-meta rv" style="--d:2"><span>27s</span><span>1080p</span><span>Play with sound on</span></p>
    </div>
    <div class="cbf-stage rv" style="--d:2" data-cbf>
      <video preload="metadata" playsinline poster="/assets/video/colour-block-thumb.webp" src="/assets/video/cognexa-colour-block.mp4" aria-label="Brand film: Where people pause"></video>
      <button class="cbf-facade" type="button" aria-label="Play the brand film, Where people pause, 27 seconds, with sound">
        <span class="cbf-shade"></span>
        <span class="cbf-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span>
        <span class="cbf-lbl"><b>Brand film:</b> nine moments of doubt, and how we help people move past them. Play with sound on.</span>
        <span class="cbf-dur">0:27</span>
      </button>
    </div>
  </div>
</section>

<!-- 12 FINAL CTA -->
<section class="fcta io" aria-labelledby="fc-h">
  <img class="par" data-par="0.06" src="${img('26:253')}" alt="" loading="lazy">
  <div class="wrap in">
    <div class="dissolve" aria-hidden="true"><span>“We need more leads.”</span><span>“We need AI.”</span><span>“We need automation.”</span><span>“We need a new website.”</span></div>
    <h2 id="fc-h" class="rv" data-words>What are you really trying to <span class="c-bluel">change?</span></h2>
    <p class="s1 rv">Bring us the business problem as you currently see it.</p>
    <p class="s2 rv" style="--d:1">We’ll start with the questions the brief may have missed.</p>
    <a class="btn rv" style="--d:2" href="/contact/">${CTA} ${arr}</a>
  </div>
</section>
`;
  return body;
}

/* the homepage keeps a few clean folds; the rest live on other pages */
const blocks = () => {
  const out = {};
  homeBody().split(/\n(?=<!-- )/).forEach(b => { const m = b.match(/^<!--\s*(?:\d+b?\s+)?([A-Z][A-Z \-≠]+?)(?::|\s*-->)/); if (m) out[m[1].trim()] = b + '\n'; });
  return out;
};

/* ===== Homepage v2: editorial redesign (docs/REDESIGN-BRIEF.md). Real work and real people only. ===== */
const HP_SYS = [
  ['growth', '01', 'Growth', 'Customer acquisition, performance marketing, consumer insight and brand growth, planned around how your buyers actually choose.', [['Digital marketing', '/services/digital-marketing/'], ['Paid media', '/services/paid-media/'], ['Video and content', '/services/video-creation/']]],
  ['experience', '02', 'Experience', 'UX, websites, product experiences and conversion, designed around the moment people hesitate.', [['UX and web design', '/services/ux-design/'], ['Web development', '/services/web-development/'], ['Brand films', '/services/corporate-films/']]],
  ['transformation', '03', 'Transformation', 'AI consulting, automation, technology strategy and software that people trust enough to use.', [['AI and automation', '/services/software-development/ai-ml-and-automation/'], ['Software development', '/services/software-development/'], ['Strategy consulting', '/services/consulting/']]]
];
const HP_FEAT = { img: '/assets/img/dc/ui-mock-pelican.webp', client: 'Pelican', ind: 'Consumer electronics · Amazon brand store', title: 'Making rugged protection felt through a screen.', ch: 'Rugged protection is hard to feel through a screen.', ap: 'A dark, cinematic page: a three-word promise up top, proof in context, feature tiles with one idea each, then a comparison to close.', out: 'Designed web-first and mobile-first, with the same story order on both.' };
const HP_WORK = [
  ['/assets/img/work/adorn-3-1.webp', 'Adorn512', 'D2C jewellery · Amazon', '+32%', 'Amazon click-through rate', 'Real faces, a parent-friendly care guide and a simple comparison table: reassurance for the person who pays.'],
  ['/assets/img/work/soc-60ctr.webp', 'B2B SaaS portfolio', 'Technology · Paid social', '60%', 'higher click-through rate', 'Visual metaphors instead of screenshots: one idea, one focal point, a short headline.'],
  ['/assets/img/work/longeny-grid.webp', 'Longeny', 'Longevity and wellness', '0 → 11.2K', 'followers built from zero', 'From clinical information to emotional clarity: human-centred visuals and a consistent content system.'],
  ['/assets/img/work/bravelabs-web.webp', 'BraveLabs', 'US healthcare app', 'Shipped', 'with the development team', 'Calm visual hierarchy and trust-first messaging for patients and providers, built pixel-perfect with developers.']
];
const HP_STEPS = [['Discover', 'Understand the business, its customers and the real problem underneath the brief.'], ['Define', 'Turn evidence into insight, find the opportunity and agree the strategy.'], ['Deliver', 'Translate strategy into work that ships: campaigns, experiences, technology.'], ['Evolve', 'Measure what moved, learn from it and keep improving.']];
const HP_IND = [['Consumer brands and e-commerce', 'Acquisition, conversion and loyalty for D2C and retail brands.', '/industries/e-commerce/'], ['Technology and SaaS', 'Growth, onboarding and adoption for software businesses.', '/industries/b2b-saas/'], ['Healthcare and health-tech', 'Patient acquisition, experience and trust for practices and health-tech companies.', '/industries/healthcare/'], ['AI-enabled businesses', 'Practical AI: opportunity assessment, automation, agents and team coaching.', '/services/software-development/ai-ml-and-automation/']];
const HP_PEOPLE = [['238:41', 'Hari Bala Krishnan P', 'Behavioural strategy and experience', 'A psychologist and behavioural strategist who has worked with brands across Europe and the United States on behaviour-led interventions.'], ['238:54', 'Akshay Krishnan', 'Narrative, content and growth', 'Leads brand strategy, narrative systems, content ecosystems and growth campaigns.'], ['238:67', 'Hari Krishnan', 'Technology and digital systems', 'Leads web platforms, product engineering, AI automation and systems integration.']];

function hpBody(B) {
  const hero = `<!-- HP HERO -->
<section class="hp-hero" data-hdr-hero aria-labelledby="h1">
  <div class="hp-hero-bg" aria-hidden="true"><video src="/assets/video/hero-mono.mp4" poster="/assets/img/hero-mono.webp" autoplay muted loop playsinline preload="auto"></video></div>
  <div class="wrap hp-hero-in">
    <p class="hp-k">Behavioural science · Strategy · Technology</p>
    <h1 id="h1">Better business begins with a deeper understanding of <em>people.</em></h1>
    <p class="hp-lede">Cognexa combines behavioural science, strategy, creativity and technology to help businesses understand their customers, solve complex problems and grow.</p>
    <div class="hp-ctas"><a class="hp-btn" href="/contact/">Start a conversation ${arr}</a><a class="hp-link" href="#work">Explore our work</a></div>
  </div>
  <p class="wrap hp-hero-foot">Registered in the UK · Working internationally</p>
</section>
`;
  const persp = `<!-- HP PERSPECTIVE -->
<section class="hp-sec hp-persp" aria-labelledby="pp-h">
  <div class="wrap hp-grid">
    <p class="hp-label rv">Our perspective</p>
    <div>
      <h2 id="pp-h" class="hp-statement rv">Technology changes what businesses can do. <em>Understanding people</em> changes what they achieve.</h2>
      <ul class="hp-three">
        <li class="rv"><b>Better decisions</b><span>Strategy grounded in how customers actually choose, not how we assume they do.</span></li>
        <li class="rv" style="--d:1"><b>Better experiences</b><span>Journeys designed around the moment people hesitate.</span></li>
        <li class="rv" style="--d:2"><b>Better adoption</b><span>Technology and AI that people trust enough to use.</span></li>
      </ul>
    </div>
  </div>
</section>
`;
  const sys = `<!-- HP SYSTEMS -->
<section class="hp-sys" aria-labelledby="sy-h">
  <div class="wrap hp-sys-head"><p class="hp-label rv">What we do</p><h2 id="sy-h" class="hp-h2 rv">Three ways we help businesses <em>grow.</em></h2></div>
  ${HP_SYS.map(([k, n, t, d, links]) => `<article class="hp-row hp-row-${k}">
    <div class="wrap hp-row-in">
      <p class="hp-num">${n}</p>
      <h3 class="rv">${t}</h3>
      <p class="hp-row-d rv">${esc(d)}</p>
      <ul class="hp-row-l rv">${links.map(([l, h]) => `<li><a href="${h}">${esc(l)} <span aria-hidden="true">→</span></a></li>`).join('')}</ul>
    </div>
  </article>`).join('')}
</section>
`;
  const work = `<!-- HP WORK -->
<section class="hp-sec hp-work" id="work" aria-labelledby="wk-h">
  <div class="wrap">
    <div class="hp-work-head"><p class="hp-label rv">Selected work</p><h2 id="wk-h" class="hp-h2 rv">Design that earns attention, <em>and moves a number.</em></h2><p class="hp-note rv">Delivered by Cognexa’s design practice, led by Dhiren Sharma. Results are as reported for each project.</p></div>
    <article class="hp-feat rv">
      <figure><img src="${HP_FEAT.img}" alt="${esc(HP_FEAT.client)} brand-story page shown on laptop and phone" width="900" height="1125" loading="lazy"></figure>
      <div class="hp-feat-t">
        <p class="hp-meta"><b>${esc(HP_FEAT.client)}</b>${esc(HP_FEAT.ind)}</p>
        <h3>${esc(HP_FEAT.title)}</h3>
        <dl><div><dt>Challenge</dt><dd>${esc(HP_FEAT.ch)}</dd></div><div><dt>Approach</dt><dd>${esc(HP_FEAT.ap)}</dd></div><div><dt>Outcome</dt><dd>${esc(HP_FEAT.out)}</dd></div></dl>
      </div>
    </article>
    <div class="hp-cases">${HP_WORK.map(([im, c, ind, big, unit, d], i) => `<article class="hp-case rv" style="--d:${i % 2}"><figure><img src="${im}" alt="${esc(c)} project" loading="lazy"></figure><p class="hp-meta"><b>${esc(c)}</b>${esc(ind)}</p><p class="hp-big">${esc(big)}<span>${esc(unit)}</span></p><p class="hp-case-d">${esc(d)}</p></article>`).join('')}</div>
  </div>
</section>
`;
  const method = `<!-- HP METHOD -->
<section class="hp-sec hp-method" aria-labelledby="mt-h">
  <div class="wrap">
    <div class="hp-grid"><p class="hp-label rv">How we work</p><h2 id="mt-h" class="hp-h2 rv">Evidence first. <em>Then the work.</em></h2></div>
    <ol class="hp-steps">${HP_STEPS.map(([t, d], i) => `<li class="rv" style="--d:${i}"><span class="hp-step-n">0${i + 1}</span><h3>${t}</h3><p>${esc(d)}</p></li>`).join('')}</ol>
  </div>
</section>
`;
  const ind = `<!-- HP INDUSTRIES -->
<section class="hp-sec hp-ind" aria-labelledby="in-h">
  <div class="wrap">
    <div class="hp-grid"><p class="hp-label rv">Industries</p><h2 id="in-h" class="hp-h2 rv">Where we do <em>our best work.</em></h2></div>
    <ul class="hp-ind-list">${HP_IND.map(([t, d, h]) => `<li class="rv"><a href="${h}"><span class="t">${esc(t)}</span><span class="d">${esc(d)}</span><span class="a" aria-hidden="true">→</span></a></li>`).join('')}</ul>
  </div>
</section>
`;
  const people = `<!-- HP PEOPLE -->
<section class="hp-sec hp-people" aria-labelledby="pe-h">
  <div class="wrap">
    <div class="hp-grid"><p class="hp-label rv">The people behind Cognexa</p><h2 id="pe-h" class="hp-h2 rv">Three disciplines. <em>One shared question:</em> why do people decide the way they do?</h2></div>
    <div class="hp-people-row">${HP_PEOPLE.map(([im, n, r, b], i) => `<article class="rv" style="--d:${i}"><figure><img src="${img(im)}" alt="Portrait of ${esc(n)}" width="632" height="840" loading="lazy"></figure><h3>${esc(n)}</h3><p class="r">${esc(r)}</p><p class="b">${esc(b)}</p></article>`).join('')}</div>
    <p class="hp-note rv">Design practice led by Dhiren Sharma, designer and neuromarketer. <a href="/about/#founders">More about the team ${arr}</a></p>
  </div>
</section>
`;
  const cta = `<!-- HP CTA -->
<section class="hp-cta" aria-labelledby="ct-h">
  <div class="wrap">
    <h2 id="ct-h" class="rv">Have a business challenge <em>worth solving?</em></h2>
    <p class="rv" style="--d:1">Tell us what you are seeing. In fifteen minutes we will tell you, honestly, whether we can help. ${esc(CTA_SUB)}</p>
    <div class="hp-ctas rv" style="--d:2"><a class="hp-btn" href="/contact/">Start a conversation ${arr}</a><a class="hp-link" href="/contact/">${CTA}</a></div>
  </div>
</section>
`;
  const archive = B['DESIGN CAPABILITIES'].replace('<p class="mono dcap-k">Behavioural design</p>', '<p class="mono dcap-k">The design archive</p>');
  return `<div class="hp">${hero}${B['CLIENTS']}${persp}${B['BRIEF CHOOSER']}${sys}${work}${archive}${method}${ind}${people}${cta}</div>`;
}
const HOME_KEEP = ['HERO', 'CLIENTS', 'BRIEF CHOOSER', 'DESIGN CAPABILITIES', 'PROOF', 'FINAL CTA'];
export function home() {
  const B = blocks(), missing = HOME_KEEP.filter(k => !B[k]); if (missing.length) throw new Error('home blocks missing: ' + missing);
  const card = ([im, c, ind, big, unit, d], dup) => `<li${dup ? ' aria-hidden="true"' : ''}><article class="hp-case"><figure><img src="${im}" alt="${dup ? '' : esc(c) + ' project'}" loading="lazy" draggable="false"></figure><p class="hp-meta"><b>${esc(c)}</b>${esc(ind)}</p><p class="hp-big">${esc(big)}<span>${esc(unit)}</span></p><p class="hp-case-d">${esc(d)}</p></article></li>`;
  const work = `<!-- SELECTED WORK: real results from the design practice, as a drifting carousel -->
<div class="hp"><section class="hp-sec hp-work" id="work" aria-labelledby="wk-h">
  <div class="wrap hp-work-head"><p class="hp-label rv">Selected work</p><h2 id="wk-h" class="hp-h2 rv">Design that earns attention, and moves a number.</h2><p class="hp-note rv">Delivered by Cognexa’s design practice, led by Dhiren Sharma. Results are as reported for each project.</p></div>
  <div class="dcap-row hp-work-row" style="--n:${HP_WORK.length}" aria-label="Project results"><ul class="dcap-track">${[0, 1, 2].map(k => HP_WORK.map(w => card(w, k)).join('')).join('')}</ul></div>
</section></div>
`;
  const sites = `<!-- WEBSITES: Dhiren's store pages on laptop and phone -->
<section class="dcap hp-sites" aria-labelledby="ws-h">
  <div class="wrap dcap-head">
    <p class="dx-lbl"><b>03</b> Websites and UI/UX</p>
    <h2 id="ws-h" class="rv">Pages built around the next question a buyer asks.</h2>
    <p class="dcap-sub rv" style="--d:1">Real websites and brand-store pages, from consumer brands to healthcare and government technology, shown scrolling on desktop and mobile. Pick one to see why it works.</p>
  </div>
      <div class="wrap dv" data-dv>
        <div class="dv-stage">
          <figure class="dv-laptop"><div class="dv-lid"><div class="dv-screen"><img class="dv-page" src="/assets/img/ui/${DV[0][0]}-web.webp" alt="${esc(DV[0][1])}: desktop page" loading="lazy" decoding="async"></div></div><div class="dv-base"></div></figure>
          <figure class="dv-phone"><div class="dv-screen"><img class="dv-page" src="/assets/img/ui/${DV[0][0]}-mob.webp" alt="${esc(DV[0][1])}: mobile page" loading="lazy" decoding="async"></div></figure>
        </div>
        <div class="dv-side">
          <ul class="dv-pick">${DV.map(([k, b, t, why], i) => `<li><button type="button" data-k="${k}" aria-pressed="${i ? 'false' : 'true'}"><b>${esc(b)}</b><span>${esc(t)}</span><em>${esc(why)}</em></button></li>`).join('')}</ul>
        </div>
    </section>
`;
  const about = `<!-- ABOUT: the people behind Cognexa -->
<div class="hp"><section class="hp-sec hp-people" id="about" aria-labelledby="ab-h">
  <div class="wrap">
    <div class="hp-grid"><p class="hp-label rv">About Cognexa</p><div><h2 id="ab-h" class="hp-h2 rv">Three disciplines, one shared question: why do people decide the way they do?</h2><p class="hp-note rv">A UK-registered consultancy with offices in London and Bangalore, combining behavioural science, strategy, design and technology. Design practice led by Dhiren Sharma, designer and neuromarketer.</p></div></div>
    <div class="hp-people-row">${HP_PEOPLE.map(([im, n, r, b], i) => `<article class="rv" style="--d:${i}"><figure><img src="${img(im)}" alt="Portrait of ${esc(n)}" width="632" height="840" loading="lazy"></figure><h3>${esc(n)}</h3><p class="r">${esc(r)}</p><p class="b">${esc(b)}</p></article>`).join('')}</div>
    <div class="hp-ctas rv"><a class="hp-btn" href="/about/">More about us ${arr}</a></div>
  </div>
</section></div>
`;
  const body = HOME_KEEP.map(k => B[k] + (k === 'DESIGN CAPABILITIES' ? sites + work + about : '')).join('');
  return page({ title: 'Cognexa', desc: 'Cognexa combines behavioural science, AI and digital transformation to understand what is really driving a business outcome, before deciding what to change.', path: '/', body, fitFooter: true });
}
export function homeMoved(keys) { const B = blocks(); return keys.map(k => { if (!B[k]) throw new Error('home block missing: ' + k); return B[k]; }).join(''); }
