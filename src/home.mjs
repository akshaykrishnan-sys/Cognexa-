import { img, esc, arr, page , CTA, CTA_SUB, IND, mark, fpos } from './lib.mjs';
import { readFileSync } from 'node:fs';
import { readJSON, collection } from './content.mjs';
import { dims } from './imgsize.mjs';
import { METHOD, METHOD_NAME } from './method.mjs';

const scope = readFileSync(new URL('../public/assets/svg/nested-scope.svg', import.meta.url), 'utf8')
  .replace('<svg ', '<svg aria-hidden="true" ');

const briefs = [
  { v: 3, tab: '“We need a new website.”', q: 'What needs to change because of it?', opts: ['Perception?', 'Understanding?', 'Trust?', 'Navigation?', 'Conversion?'], a: '', b: 'A new interface matters when it changes the right outcome.' },
  { v: 1, tab: '“We need more leads.”', q: 'What makes acquisition the constraint?', opts: ['Not enough people arriving?', 'The wrong people arriving?', 'Enough people arriving, but too few deciding?'], a: 'More leads may be the answer.', b: 'Or they may simply make the existing problem bigger.' },
  { v: 2, tab: '“We need AI.”', q: 'What needs to become better?', opts: ['Speed?', 'Cost?', 'Decision quality?', 'Customer experience?', 'Capability?'], a: 'AI is a capability.', b: 'The business outcome is the brief.' },
  { v: 4, tab: '“We need automation.”', q: 'What should become automatic?', opts: ['And what should not?'], a: 'Faster isn’t always better.', b: 'Better is better.' },
];

const CL = readJSON('settings/clients.json');
const clients = CL.logos.filter(l => !['Challenger Gold', 'HotCar'].includes(l.name)).map(l => [l.logo, l.name, l.context]);
const PT = CL.partner;
// logo grid: case-study clients first, then everyone else; Longeny has no logo file, so it is set as a wordmark
const HERO_PICK = ['blockmate', 'eurogrip', 'saint-gobain', 'pelican', 'case-mate', 'gmr'];
// slots keep the widths of the logos they replaced, so Pelican and everything to its right stay exactly where they were
const HERO_SLOT = ['kate spade new york', 'tvs'];
const LG_CS = { 'TVS': 'tvs-hlx', 'OptioRx': 'optiorx', 'BraveLabs': 'bravelabs' };
const LG = (() => { const cs = [...clients.filter(c => LG_CS[c[1]]).map(c => [c[0], c[1], LG_CS[c[1]]]), [null, 'Longeny', 'longeny']], rest = clients.filter(c => !LG_CS[c[1]]).map(c => [c[0], c[1], '']), out = [...rest], at = [1, 9, 14, 22]; cs.forEach((c, i) => out.splice(Math.min(at[i], out.length), 0, c)); return out; })();
const HERO_LG = HERO_PICK.map(k => clients.find(c => String(c[1]).toLowerCase().replace(/\s+/g, ' ') === k)).filter(c => c && c[0]);
const logoBox = id => { const [w, h] = dims(id) || [3, 1], ar = w / h; let lw = Math.sqrt(5200 * ar), lh = lw / ar; if (lw > 150) { lw = 150; lh = lw / ar; } if (lh > 54) { lh = 54; lw = lh * ar; } return [Math.round(lw), Math.round(lh)]; };
const HW = ['tvs-hlx', 'optiorx', 'longeny'].map(k => collection('cases').find(c => c.slug === k)).filter(Boolean);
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
  ['25:49', 'Growth', 'Turn attention into commercial movement.', ['Marketing Strategy', 'Behavioural Marketing', 'Campaigns', 'MarTech', 'Conversion', 'Customer Decision Mapping'], '/services/#growth'],
  ['25:54', 'Experience', 'Design around how people understand, navigate, evaluate and decide.', ['UX / CX', 'Web & Digital Experience', 'Customer Journeys', 'Product Experience', 'Behavioural Design', 'User Journey Mapping'], '/services/#experience'],
  ['25:59', 'Transformation', 'Apply technology where it creates business advantage.', ['AI', 'Automation', 'Digital Systems', 'Process Redesign', 'Technology Adoption', 'Transformation Strategy'], '/services/#transformation'],
];

const pairs = [
  ['“How do we increase conversion?”', 'Where is confidence being lost?'],
  ['“How do we improve adoption?”', 'What is the existing behaviour accomplishing that the new system isn’t?'],
  ['“How should we redesign the experience?”', 'Which decision should become easier because of the redesign?'],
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
const DX_TABS = [['ads', 'Ads'], ['film', 'Motion & AI films'], ['web', 'Websites & UI/UX']];
const DV = [['pelican', 'Pelican', 'iPhone brand-story page', 'Benefits ordered by the question a buyer asks next, so the page answers before doubt sets in.'], ['morgan', 'Kate Spade NY', 'Morgan wallets page', 'One hero product per screen: fewer choices, faster yes.'], ['devin', 'Kate Spade NY', 'Devin clutch page', 'Close-up texture before price, so value is felt before it is judged.'], ['pouch', 'Case-Mate', 'Waterproof pouch page', 'Proof shown in use, in water, which removes the risk a buyer is weighing.'], ['studio52', 'Studio 52', 'Creative production studio', 'The work leads the page, so visitors judge the quality before they read a word.'], ['sharpeagle', 'SharpEagle', 'Industrial safety products', 'Certifications and standards up front: proof first for buyers in high-risk industries.'], ['saudifilm', 'Saudi Film Permit', 'Film permit service, Saudi Arabia', 'One clear Apply now path, repeated as the page builds confidence.'], ['uaefilm', 'UAE Film Permit', 'Film permit service, UAE', 'Locations sell the destination first, so the permit feels like the easy next step.'], ['optiorx', 'OptioRx', 'US pharmacy', 'Warm, human imagery and plain language for patients looking for care.']];
const DF_SAAS = [['saas-1', 'SaaS launch film: the story'], ['saas-2', 'SaaS launch film: the AI assistant'], ['saas-3', 'SaaS launch film: at scale']];
const DF_AI = [['ai-ks-tortoise', 'Kate Spade New York: tortoiseshell case'], ['ai-ks-floral', 'Kate Spade New York: floral case'], ['ai-ks-sleeves', 'Kate Spade New York: laptop sleeve'], ['ai-pelican', 'Pelican: iPhone case launch']];
const DF_MG = [['mg-podosphere', 'Explainer'], ['mg-vision-ai', 'Product explainer'], ['mg-never-slow', 'Kinetic type'], ['mg-security', '3D motion'], ['mg-it-team', 'Character animation'], ['mg-business', 'Motion graphics']];
const DC_MK = [['ui-mock-devin', 'Kate Spade NY', 'Devin clutch page'], ['ui-mock-morgan', 'Kate Spade NY', 'Morgan wallets page'], ['ui-mock-pelican', 'Pelican', 'iPhone brand page'], ['ui-mock-pouch', 'Case-Mate', 'Waterproof pouch page']];
const DC_KS = ['ks-sleeve-1', 'ks-sleeve-7', 'ks-navratri-0', 'ks-exclusive-1', 'ks-baddie-2', 'ks-carousel-3', 'ks-sleeve-2', 'ks-navratri-2', 'ks-sleeve-3', 'ks-exclusive-3', 'ks-carousel-1', 'ks-baddie-1', 'ks-sleeve-5', 'ks-exclusive-4'];
const DC_CX = [['cx-better-butchers', 'The Better Butchers'], ['cx-chimney-fire', 'Chimney Fire Coffee'], ['cx-base-culture', 'Base Culture'], ['cx-busy-brains', 'Busy Brains'], ['cx-plonty', 'Plonty'], ['cx-faircode', 'Faircode'], ['cx-lanes', 'Lanes'], ['cx-ugly-face', 'Ugly Face'], ['cx-collide', 'Collide'], ['cx-bohempia', 'Bohempia'], ['cx-vgan', 'VGAN Chocolate'], ['cx-maison-celia', 'Maison Celia'], ['cx-noomf', 'Noomf'], ['cx-mach', 'Mach'], ['cx-blanc-bloc', 'Blanc Bloc'], ['cx-aliange', 'Aliange'], ['cx-mycogenius', 'Mycogenius'], ['cx-magnolia-soap', 'Magnolia Soap'], ['cx-flower-bar', 'The Flower Bar Co'], ['cx-lyons-leather', 'Lyons Leather Co']];
const WG = [['faircode-1', 'Faircode', 1], ['cx-maison-celia', 'Maison Celia'], ['ks-sleeve-7', 'Kate Spade New York'], ['cx-collide', 'Collide'], ['cx-noomf', 'Noomf'], ['faircode-2', 'Faircode', 1], ['ks-baddie-1', 'Kate Spade New York'], ['cx-chimney-fire', 'Chimney Fire Coffee'], ['cx-aliange', 'Aliange'], ['cx-mycogenius', 'Mycogenius'], ['faircode-3', 'Faircode', 1], ['ks-navratri-0', 'Kate Spade New York'], ['cx-blanc-bloc', 'Blanc Bloc'], ['cx-plonty', 'Plonty'], ['cx-bohempia', 'Bohempia'], ['faircode-4', 'Faircode', 1], ['ks-carousel-3', 'Kate Spade New York'], ['cx-vgan', 'VGAN Chocolate'], ['ks-sleeve-3', 'Kate Spade New York'], ['ks-baddie-2', 'Kate Spade New York']];
const SC_ADS = ['faircode-1', 'cx-maison-celia', 'ks-sleeve-7', 'cx-collide', 'cx-noomf', 'ks-baddie-1', 'faircode-2', 'cx-chimney-fire', 'cx-aliange', 'cx-mycogenius', 'ks-navratri-0', 'cx-blanc-bloc', 'faircode-3', 'cx-plonty', 'cx-bohempia', 'ks-carousel-3', 'cx-vgan', 'ks-sleeve-3', 'faircode-4', 'ks-baddie-2', 'cx-aliange', 'cx-base-culture', 'cx-better-butchers', 'cx-busy-brains', 'cx-faircode', 'cx-flower-bar', 'cx-lanes', 'cx-lyons-leather', 'cx-mach', 'cx-magnolia-soap', 'cx-ugly-face', 'ks-carousel-1', 'ks-exclusive-1', 'ks-exclusive-3', 'ks-exclusive-4', 'ks-navratri-2', 'ks-sleeve-1', 'ks-sleeve-2', 'ks-sleeve-5', 'soc-lightphone', 'soc-turbo', 'soc-agora', 'soc-trixel', 'soc-when', 'soc-afanotes', 'soc-smarthop', 'soc-flex', 'soc-zana', 'soc-alphaloops', 'soc-appendix', 'soc-aven', 'soc-econnex', 'soc-lupa', 'soc-pug', 'soc-sereneaid'].filter((x, i, a) => a.indexOf(x) === i);
const SC_VID = [['showreel-v3', 'showreel'], ['ai-ks-tortoise'], ['ai-ks-floral'], ['ai-ks-sleeves'], ['ai-pelican'], ['mg-podosphere'], ['mg-vision-ai'], ['mg-never-slow'], ['mg-security'], ['mg-it-team'], ['mg-business'], ['saas-1'], ['saas-2'], ['saas-3']];
const wh = (src) => { const d = dims(src) || [1, 1]; return { w: d[0], h: d[1] }; };
const SC_DATA = { collections: [
  { id: 'ads', name: 'Advertising and social', short: 'Advertising', items: SC_ADS.map(f => ({ src: `/assets/img/dc/${f}.webp`, ...wh(`/assets/img/dc/${f}.webp`) })) },
  { id: 'motion', name: 'Motion and film', short: 'Motion', items: SC_VID.map(([v, pst]) => ({ src: `/assets/video/dc/${v}.mp4`, poster: `/assets/video/dc/${pst || v}.webp`, ...wh(`/assets/video/dc/${pst || v}.webp`) })) },
  { id: 'web', name: 'Websites and digital experiences', short: 'Websites', items: DV.map(([k, , t]) => ({ web: `/assets/img/ui/${k}-web.webp`, mob: `/assets/img/ui/${k}-mob.webp`, title: t })) },
  { id: 'cases', name: 'Case studies', short: 'Case studies', items: collection('cases').filter(c => c.published).map(c => { const src = c.hero.src.replace(/\.webp$/, '-800.webp'); return { src, title: c.client, href: `/case-studies/${c.slug}/`, ...wh(src) }; }) },
] };
const DC_SOC = ['soc-agora', 'soc-turbo', 'soc-smarthop', 'soc-lightphone', 'soc-alphaloops', 'soc-when', 'soc-appendix', 'soc-aven', 'soc-afanotes', 'soc-trixel', 'soc-zana', 'soc-flex', 'soc-sereneaid', 'soc-lupa', 'soc-pug', 'soc-econnex'];
function homeBody() {
  const body = `
<!-- 01 HERO -->
<div class="sh is-under" data-sh data-tone="dark">
<div class="sh-stage">
<section class="hx hxc hx2" aria-labelledby="h1">
  <div class="hxc-bg" aria-hidden="true"><video data-src="/assets/video/hero-premium.mp4" data-src-sm="/assets/video/hero-premium-sm.mp4" poster="/assets/img/hero-premium.webp" autoplay muted loop playsinline preload="auto"></video><script>(function(v){v.src=innerWidth<761?v.dataset.srcSm:v.dataset.src})(document.currentScript.previousElementSibling)</script></div>
  <div class="wrap hxc-in hx2-in">
    <h1 id="h1" class="hx2-h">We find out why customers hesitate. <span class="hx2-fix">Then we fix it.</span></h1>
    <p class="hx2-sub">Cognexa is a behavioural insights consultancy for founders and brand teams in the UK, US and India. We study where your customers stall, then design and build the fix.</p>
    <div class="hx2-ctas"><a class="btn hx2-cta" href="/contact/">${CTA} ${arr}</a><a class="hx2-alt" href="/check/">Take the 2-minute hesitation check</a></div>
  </div>
  <div class="wrap hx2-logos" aria-label="Some of the brands we have worked with"><p class="hx2-lk" aria-hidden="true">Trusted by</p><ul>${HERO_LG.map(([id, n], i) => { const sl = HERO_SLOT[i] && clients.find(c => String(c[1]).toLowerCase() === HERO_SLOT[i]); return `<li${sl ? ` class="hx2-slot" style="--sw:${logoBox(sl[0])[0]}px;--sh:${logoBox(sl[0])[1]}px"` : ''}><img src="${img(id)}" alt="${esc(n)}" style="--w:${logoBox(id)[0]}px;--h:${logoBox(id)[1]}px" loading="eager" decoding="async"></li>`; }).join('')}</ul>
  </div>
</section>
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
<section class="lg" aria-labelledby="lg-h">
  <div class="lg-in">
    <h2 id="lg-h" class="lg-h">Brands we have worked with</h2>
    <ul class="lg-grid">${LG.map(([id, n, cs]) => `<li class="lg-c">${cs ? `<a class="lg-a" href="/case-studies/${cs}/" aria-label="${esc(n)}: read the case study">` : '<div class="lg-a">'}${id ? `<img src="${img(id)}" alt="${cs ? '' : esc(n) + ' logo'}" loading="lazy" style="--w:${logoBox(id)[0]}px;--h:${logoBox(id)[1]}px">` : `<span class="lg-word">${esc(n)}</span>`}${cs ? '<span class="lg-cs">Case study</span></a>' : '</div>'}</li>`).join('')}</ul>
  </div>
</section>

<!-- FILM -->
<section class="flm" id="film" aria-labelledby="flm-h">
  <div class="wrap flm-in">
    <header class="flm-top flm-top2">
      <p class="flm-k" data-rv>Our film</p>
      <h2 id="flm-h" class="flm-h" data-rv>Houston, we have a conversion problem. <span class="flm-g">Watch what stopped your customer.</span></h2>
    </header>

    <div class="flm-stage" data-rv>
      <button class="flm-card" type="button" data-flm-open aria-label="Play the Cognexa film, 59 seconds, with sound. Contains strong language, bleeped.">
        <video class="flm-loop" muted loop playsinline preload="none" aria-hidden="true" data-src="/assets/video/houston-loop.mp4"></video>
        <picture class="flm-still">
          <source media="(max-width:760px)" srcset="/assets/img/houston-poster-960.webp">
          <img src="/assets/img/houston-poster.webp" alt="" width="1920" height="1080" loading="lazy" decoding="async">
        </picture>
        <span class="flm-shade" aria-hidden="true"></span>
        <span class="flm-play" aria-hidden="true"><span class="flm-glass"><i></i></span><span class="flm-play-l"><b>Watch the film</b><small>0:59 · sound on · strong language, bleeped</small></span></span>
      </button>
      <p class="flm-cr">Archive footage courtesy of NASA, which does not endorse Cognexa. Voices are AI-generated.</p>
    </div>
  </div>
</section>

<div class="flm-modal" role="dialog" aria-modal="true" aria-label="Cognexa film" hidden>
  <div class="flm-backdrop" data-flm-close></div>
  <div class="flm-player sq">
    <video class="flm-v" playsinline controls controlslist="nodownload" preload="none"
           poster="/assets/img/houston-square.webp"
           data-src="/assets/video/cognexa-houston-1080.mp4" data-src-sm="/assets/video/cognexa-houston-720.mp4">
      <track kind="captions" src="/assets/video/cognexa-houston.vtt" srclang="en" label="English">
    </video>
  </div>
  <button class="flm-x" type="button" data-flm-close aria-label="Close the film"><span></span><span></span></button>
</div>

<!-- 01b BRIEF CHOOSER -->
<section class="vcs gc" aria-labelledby="cx-h" data-gc>
  <div class="wrap gc-in">
    <header class="gc-head">
      <h2 id="cx-h">Every brief is a guess. <span>We start with the problem.</span></h2>
      <p>Pick the one that sounds like yours. We’ll show you the question we ask before anything gets built.</p>
    </header>
  </div>
  <div class="gc-card">
    <div class="gc-stage is-struck is-asked" aria-live="polite">
      <p class="gc-k">The brief</p>
      <p class="gc-brief"><span class="gc-t">${esc(briefs[0].tab.replace(/[“”]/g, ''))}</span></p>
      <p class="gc-k gc-k2">The question we ask</p>
      <p class="gc-q">${esc(briefs[0].q)}</p>
      <p class="gc-sub">${briefs[0].a ? esc(briefs[0].a) + ' ' : ''}${esc(briefs[0].b)}</p>
    </div>
  </div>
  <div class="wrap gc-foot">
    <div class="gc-tabs" role="group" aria-label="Choose a brief">${briefs.map((b, i) => `<button type="button" class="gc-tab${i === 0 ? ' is-on' : ''}" aria-pressed="${i === 0}" data-t="${esc(b.tab.replace(/[“”]/g, ''))}" data-q="${esc(b.q)}" data-s="${esc((b.a ? b.a + ' ' : '') + b.b)}"><span>${esc(b.tab)}</span><i aria-hidden="true"></i></button>`).join('')}</div>
    <a class="gc-cta" href="/contact/">Book a call <span aria-hidden="true">›</span></a>
  </div>
  <script>(function(){var r=document.querySelector('[data-gc]');if(!r)return;var st=r.querySelector('.gc-stage'),t=st.querySelector('.gc-t'),q=st.querySelector('.gc-q'),s=st.querySelector('.gc-sub'),tabs=[].slice.call(r.querySelectorAll('.gc-tab')),rm=matchMedia('(prefers-reduced-motion:reduce)').matches,timers=[],cur=0,auto=true,hold=false,seen=false,DWELL=7000,left=DWELL,startAt=0,nextT=null;
  function clr(){timers.forEach(clearTimeout);timers=[]}
  function schedule(ms){clearTimeout(nextT);if(!auto)return;startAt=Date.now();left=ms;nextT=setTimeout(function(){play((cur+1)%tabs.length)},ms)}
  function play(i){clr();cur=i;r.classList.toggle('is-auto',auto);tabs.forEach(function(x,k){x.classList.toggle('is-on',k===i);x.setAttribute('aria-pressed',k===i);x.classList.remove('run')});
   st.classList.add('gc-reset');st.classList.remove('is-in','is-struck','is-asked');void st.offsetWidth;st.classList.remove('gc-reset');
   t.textContent=tabs[i].dataset.t;q.textContent=tabs[i].dataset.q;s.textContent=tabs[i].dataset.s;
   if(rm){st.classList.add('is-in','is-struck','is-asked');return}
   timers.push(setTimeout(function(){st.classList.add('is-in')},40));
   timers.push(setTimeout(function(){st.classList.add('is-struck')},900));
   timers.push(setTimeout(function(){st.classList.add('is-asked')},1500));
   if(auto){void tabs[i].offsetWidth;tabs[i].classList.add('run');schedule(DWELL)}}
  tabs.forEach(function(b,i){b.addEventListener('click',function(){auto=false;clearTimeout(nextT);r.classList.remove('is-auto');play(i)})});
  r.addEventListener('mouseenter',function(){if(!auto)return;hold=true;clearTimeout(nextT);left-=Date.now()-startAt;r.classList.add('is-hold')});
  r.addEventListener('mouseleave',function(){if(!auto||!hold)return;hold=false;r.classList.remove('is-hold');schedule(Math.max(400,left))});
  if(!rm){st.classList.add('gc-reset');st.classList.remove('is-struck','is-asked');void st.offsetWidth;st.classList.remove('gc-reset')}
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&!seen){seen=true;play(0)}})},{threshold:.35}).observe(r);else play(0);})();</script>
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

<!-- DESIGN CAPABILITIES: Dhiren Sharma's work for Cognexa clients (assets only), shown as a MacBook desktop -->
<link rel="stylesheet" href="/assets/css/showcase.css?v=37">
<section class="sc" data-sc aria-labelledby="sc-h">
  <div class="wrap sc-head"><p class="sc-k rv">Creative work</p><h2 id="sc-h" class="rv" style="--d:1">Made for the moment people decide.</h2><p class="rv" style="--d:2">Campaigns, films and websites in three folders, and our case studies on the drive. Hover over a folder to peek inside, or open it.</p></div>
  <div class="sc-scroll"><div class="sc-pin"><div class="sc-glow" aria-hidden="true"></div>
    <div class="sc-mac"><div class="sc-lid"><div class="sc-screen"><span class="sc-notch" aria-hidden="true"></span><div class="sc-wall" aria-hidden="true"></div><div class="sc-menu" aria-hidden="true"></div><div class="sc-folders" role="group" aria-label="Folders of our work"></div><div class="sc-finder" role="region" aria-label="Folder contents" aria-hidden="true"></div><div class="sc-dock" aria-hidden="true"></div></div></div><div class="sc-base" aria-hidden="true"></div><div class="sc-floor" aria-hidden="true"></div></div>
    <p class="sc-note">Open a folder to see the work we have done lately.</p>
  </div></div>
  <noscript><p class="wrap" style="color:#aaa;padding:24px 0">Turn on JavaScript to browse the work.</p></noscript>
  <script type="application/json" id="sc-data">${JSON.stringify(SC_DATA).replace(/</g, '\\u003c')}</script>
</section>
<script defer src="/assets/js/showcase.js?v=20"></script>
<script defer src="/assets/js/showcase-lid.js?v=20"></script>
<script defer src="/assets/js/film.js?v=2"></script>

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
<section class="hw" aria-labelledby="pf-h">
  <div class="wrap">
    <div class="hw-head"><div><p class="mono c-muted rv">Selected work</p><h2 id="pf-h" class="rv" style="--d:1">Three problems we solved, and how.</h2></div><a class="link rv" href="/case-studies/">See all our work ${arr}</a></div>
    <div class="hw-grid">${HW.map((c, i) => `<a class="hw-card rv" style="--d:${i}" href="/case-studies/${c.slug}/">
      <span class="hw-im"><img src="${c.hero.src.replace(/\.webp$/, '-800.webp')}" alt="${esc(c.hero.alt)}" loading="lazy"${c.hero.pos ? ` style="object-position:${c.hero.pos}"` : ''}></span>
      <span class="hw-k">${esc(c.client)}</span>
      <span class="hw-h">${esc(c.title)}</span>
      <dl class="hw-dl"><dt>The problem</dt><dd>${esc(c.short.problem)}</dd><dt>The insight</dt><dd>${esc(c.insight.line)}</dd><dt>What changed</dt><dd>${esc(c.short.change)}</dd><dt>${c.slug === 'tvs-hlx' ? 'Context' : 'Result'}</dt><dd>${esc(c.short.result)}</dd></dl>
      <span class="hw-go">Read the case study ${arr}</span>
    </a>`).join('')}</div>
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
    <p class="fine2">One behaviour, one baseline, agreed before any work starts. <a href="/case-studies/">See the thinking in our case studies ${arr}</a></p>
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

<!-- METHOD -->
<section class="hm-mt" aria-labelledby="hm-mt-h">
  <div class="wrap">
    <div class="hm-mt-head"><p class="hm-mt-l rv">How we work</p><h2 id="hm-mt-h" class="hm-mt-h rv" style="--d:1">${METHOD_NAME}. <span class="c-grey2">One behaviour, one baseline, agreed before any work starts.</span></h2></div>
    <ol class="hm-mt-g">${METHOD.map((m, i) => `<li class="rv" style="--d:${i}"><p class="hm-mt-k">${esc(m.k)}</p><h3>${esc(m.h)}</h3><p>${esc(m.p)}</p></li>`).join('')}</ol>
    <div class="hm-mt-cta rv"><a class="btn btn-ink" href="/services/behavioural-diagnosis/">Start with a Behavioural Diagnosis ${arr}</a><a class="link" href="/method/">How the method works</a></div>
  </div>
</section>

<!-- AI RACE -->
<section class="arx" aria-labelledby="arx-h">
${raceLap(1, "start", "The AI adoption race", "AI is booming. <span class=\"rc-g\">Is your brand?</span>", { full: true, img: 'boom', sub: 'Everyone has the same AI. The winners change behaviour.', href: '/ai-adoption-race/', cta: 'Read the race', h: 'arx-h' })}

</section>
<!-- 12 FINAL CTA -->
<section class="fx" aria-labelledby="fc-h">
  <div class="fx-in">
    <p class="fx-k rv">Bring us the brief</p>
    <h2 id="fc-h" class="fx-h rv" style="--d:1">Start with what you really want to change.</h2>
    <p class="fx-p rv" style="--d:2">Tell us the business problem as you see it. We will start with the questions the brief may have missed.</p>
    <div class="fx-ctas rv" style="--d:3"><a class="btn fx-btn" href="/contact/">${CTA} ${arr}</a></div>
  </div>
</section>
<div class="rails" aria-hidden="true"></div>
`;
  return body;
}

/* the homepage keeps a few clean folds; the rest live on other pages */
const blocks = () => {
  const out = {};
  homeBody().split(/\n(?=<!-- )/).forEach(b => { const m = b.match(/^<!--\s*(?:\d+b?\s+)?([A-Z][A-Z \-≠]+?)(?::|\s*-->)/); if (m) out[m[1].trim()] = b + '\n'; });
  return out;
};
const HOME_KEEP = ['HERO', 'CLIENTS', 'FILM', 'METHOD', 'BRIEF CHOOSER', 'PROOF', 'DESIGN CAPABILITIES', 'FINAL CTA'];
export function home() {
  const B = blocks(), missing = HOME_KEEP.filter(k => !B[k]); if (missing.length) throw new Error('home blocks missing: ' + missing);
  const body = HOME_KEEP.map(k => B[k]).join('');
  return page({ title: 'Cognexa', desc: 'Cognexa is a behavioural science and consumer insights consultancy. We find why customers hesitate, then design and build the fix.', path: '/', body, fitFooter: false });
}
export const partnerStrip = () => PT ? `<div class="gx io">
      <div class="gx-stage">
        <span class="gx-mark"><span class="gx-flow"><img src="${img(PT.logo)}" alt="${esc(PT.name)} logo" loading="lazy"><i></i><i></i></span></span>
      </div>
      <p class="gx-line">We design and build with our UI/UX partner <b>GoodUX</b>, who have designed for 2,000+ brands since 2012.</p>
    </div>` : '';
export function homeMoved(keys) { const B = blocks(); return keys.map(k => { if (!B[k]) throw new Error('home block missing: ' + k); return B[k]; }).join(''); }


export function raceLap(n, k, name, line, o = {}) {
  const num = String(n).padStart(2, '0');
  const lap = '';
  const head = o.h ? `<h2 id="${o.h}" class="rc-line">${line}</h2>` : `<span class="rc-line">${line}</span>`;
  const cta = (o.href ? `<a class="btn rc-cta" href="${o.href}">${o.cta} <span aria-hidden="true">→</span></a>` : '') + (o.sound ? `<button type="button" class="rc-hear" aria-label="Hear the engine"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6h3l4-3v10L5 10H2z"/><path d="M11 5.5c1 .7 1.5 1.6 1.5 2.5s-.5 1.8-1.5 2.5M12.8 3.6c1.6 1.2 2.4 2.7 2.4 4.4s-.8 3.2-2.4 4.4" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg><span>Hear the engine</span></button>` : '');
  return `<div class="rc rc-${k}${o.full ? ' rc-full' : ''}" data-rc="${k}"${o.img ? ' data-flat="1"' : ''}${o.h ? '' : ' aria-hidden="true"'}><div class="rc-pin">
<img class="rc-img" src="/assets/img/race/rc-${o.img || k}-1280.webp" srcset="/assets/img/race/rc-${o.img || k}-1280.webp 1280w, /assets/img/race/rc-${o.img || k}-2560.webp 2560w" sizes="100vw" alt="" loading="lazy" decoding="async">
<div class="rc-shade"></div>
<div class="rc-txt">${lap}<span class="rc-name">${name}</span>${head}${o.sub ? `<p class="rc-sub">${o.sub}</p>` : ''}${cta}</div>
<div class="rc-bar"><i></i></div><div class="rc-out"></div></div></div>`;
}
