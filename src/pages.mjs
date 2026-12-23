import { raceLap } from './home.mjs';
import { img, esc, arr, withArr, page, SITE , CTA, CTA_SUB, IND, SETTINGS, videoBlock, mark, fpos, ver } from './lib.mjs';
import { ARTICLES, relatedCards, readingFor } from './articles.mjs';
import { homeMoved, partnerStrip } from './home.mjs';
import { collection, readJSON } from './content.mjs';
import { METHOD, METHOD_NAME, METHOD_LINE, OFFERS } from './method.mjs';

/* owner values (content/settings/offer.json): anything that depends on an empty value renders nothing */
const OFFER = (() => { try { return readJSON('settings/offer.json'); } catch { return {}; } })();
const pad2 = (n) => String(n).padStart(2, '0');
const tagCls = ['tag-amber', 'tag-blue', 'tag-blue', 'tag-rust', 'tag-amber'];

/* ======================= SERVICES HUB ======================= */
const DISC = [
  { sys: 'growth', n: '01', title: 'Turn attention into commercial movement.', label: 'SYSTEM 01  /  GROWTH', bg: 'bg-paper', alt: false, items: [
    ['digital-marketing', '139:44', 'Digital Marketing', 'Every channel, sequenced to build trust before the ask.', 'Where is confidence being lost?', ['SEO', 'GEO & AEO', 'Content Marketing']],
    ['paid-media', '139:74', 'Paid Media', 'Paid reach that matches the message to the moment.', 'Is this the right audience, or just more of it?', ['Search Ads', 'Social Ads', 'Retargeting']],
    ['video-creation', '139:104', 'Video Creation', 'Story-led film built for attention.', 'What should someone feel before they act?', ['Brand Films', 'Explainer Videos', 'Social Video']]] },
  { sys: 'experience', n: '02', title: 'Design around how people decide.', label: 'SYSTEM 02  /  EXPERIENCE', bg: 'bg-paper2', alt: true, items: [
    ['ux-design', '139:143', 'Web Design and UX', 'Interfaces shaped around attention, memory and choice.', 'Which decision should become easier?', ['UX Audits', 'Landing Pages', 'Design Systems']],
    ['web-development', '139:173', 'Web Development', 'Fast, reliable builds that remove friction between intent and action.', 'What is slowing the decision down?', ['Custom Websites', 'E-commerce', 'Performance']],
    ['corporate-films', '139:203', 'Corporate Films', 'Long-form narrative that earns authority and trust.', 'What must someone believe to say yes?', ['Documentaries', 'Interviews', 'Investor Reports']]] },
  { sys: 'transformation', n: '03', title: 'Apply technology where it creates advantage.', label: 'SYSTEM 03  /  TRANSFORMATION', bg: 'bg-paper', alt: false, items: [
    ['consulting', '139:242', 'Consulting', 'Insight turned into a prioritised plan.', 'What is actually driving the outcome?', ['Growth Strategy', 'Decision Mapping', 'Pricing']],
    ['software-development', '139:272', 'Software Development', 'Products and tools built around real decisions.', 'What behaviour will the new system create?', ['Custom SaaS', 'Mobile Apps', 'AI / ML']]] },
];

const SVC_ALL = Object.fromEntries(collection('services').map(x => [x.slug, x]));
const CASE_ALL = Object.fromEntries(collection('cases').map(c => [c.slug, c]));
const workCards = (slugs) => `<div class="hw-grid">${slugs.map(k => CASE_ALL[k]).filter(Boolean).map((c, i) => `<a class="hw-card rv" style="--d:${i}" href="/case-studies/${c.slug}/">
      <span class="hw-im"><img src="${c.hero.src.replace(/\.webp$/, '-800.webp')}" alt="${esc(c.hero.alt)}" loading="lazy"${c.hero.pos ? ` style="object-position:${c.hero.pos}"` : ''}></span>
      <span class="hw-k">${esc(c.client)}</span><span class="hw-h">${esc(c.title)}</span>
      <dl class="hw-dl"><dt>The insight</dt><dd class="sigq">${esc(c.insight.line)}</dd><dt>What changed</dt><dd>${esc(c.short.change)}</dd></dl>
      <span class="hw-go">Read the case study ${arr}</span></a>`).join('')}</div>`;
export const calmCta = (h, p, href = '/contact/', btn = CTA) => `<section class="ccta" aria-labelledby="cc-h"><div class="wrap"><div class="in">
    <h2 id="cc-h" class="rv">${esc(h)}</h2>
    <p class="rv" style="--d:1">${esc(p)}</p>
    <div class="ctas rv" style="--d:2"><a class="btn" href="${href}">${esc(btn)} ${arr}</a></div>
    <p class="mc rv" style="--d:3">${CTA_SUB}</p>
  </div></div></section>`;
const methodStrip = (dark) => `<ol class="ms${dark ? ' on-dark' : ''}">${METHOD.map((m, i) => `<li class="rv" style="--d:${i}"><p class="hm-k">${m.k}</p><p class="ms-h">${esc(m.h)}</p><p class="ms-d">${esc(m.d)}</p></li>`).join('')}</ol>`;

export function hub() {
  const chev = '<span aria-hidden="true">›</span>';
  const SYSN = { growth: 'Growth', experience: 'Experience', transformation: 'Transformation' };
  const ALL = DISC.flatMap(d => d.items);
  const hero = `<section class="sv-hx" data-under aria-labelledby="hh">
  <video class="sv-hx-bg" poster="/assets/img/svc-hero-poster.webp" autoplay muted loop playsinline preload="auto" aria-hidden="true"><source src="/assets/video/svc-hero-960.mp4" type="video/mp4" media="(max-width: 760px)"><source src="/assets/video/svc-hero.mp4" type="video/mp4"></video>
  <div class="wrap sv-hx-in">
    <p class="ar2-k sv-k">Services</p>
    <h1 id="hh"><span class="sv-h1a">The service comes second.</span> <span class="sv-h1b">We start with the behaviour.</span></h1>
    <p class="sv-hx-sub">Cognexa offers three kinds of work: a Behavioural Diagnosis that finds why customers hesitate, a redesign of the experience that removes the hesitation, and the growth and creative work that brings people back. Strategy, design, technology and film are how the change gets delivered.</p>
    <div class="ar2-ctas"><a class="btn hxc-cta" href="/contact/">${CTA} ${arr}</a><a class="ar2-chk" href="/services/behavioural-diagnosis/">Start with a Behavioural Diagnosis${chev}</a></div>
  </div>
</section>`;

  const start = `<section class="ab2 ab2-light sv-sec sv-start" aria-labelledby="sv-st-h"><div class="wrap">
  <div class="ab2-head"><div><h2 id="sv-st-h" class="ab2-h rv">Three ways to start</h2></div></div>
  <ul class="sv-st">
    <li class="rv"><a href="/check/"><span><b>Free:</b> the 2-minute hesitation check. Know where to look.</span><i aria-hidden="true">›</i></a></li>
    <li class="rv" style="--d:1"><a href="/services/behavioural-diagnosis/"><span><b>Behavioural Diagnosis:</b> two to three weeks for one purchase path. Know what to change and why.${OFFER.diagnosisFrom ? ` From ${esc(OFFER.diagnosisFrom)}.` : ''}</span><i aria-hidden="true">›</i></a></li>
    <li class="rv" style="--d:2"><p><span><b>Make and measure:</b> we build the change and measure one agreed behaviour. Quoted after the diagnosis.</span></p></li>
  </ul>
</div></section>`;

  const framing = `<section class="ab2 ab2-light sv-sec"><div class="wrap">
  <div class="ab2-head"><div><p class="ab2-k rv">Start from your problem</p><h2 class="sv5-x ab2-h rv" style="--d:1">We diagnose the behaviour first,<br>then choose the service.</h2></div><a class="ab2-pill rv" href="/check/">Take the 2-minute check${chev}</a></div>
  <ul class="sv5-rows">${[['People arrive but do not buy or sign up', 'ux-design', 'Web Design and UX'], ['Ad spend rises, results do not', 'paid-media', 'Paid Media'], ['Nobody is sure what to fix first', 'consulting', 'Consulting'], ['A new tool or system is not being adopted', 'software-development', 'Software Development'], ['People do not understand or remember us', 'video-creation', 'Video Creation']].map(([t, sl, n], i) => `<li class="rv" style="--d:${i}"><a class="sv5-row" href="/services/${sl}/"><span class="sv5-t">${t}</span><span class="sv5-n">${n}${chev}</span></a></li>`).join('')}</ul></div>
</div></section>`;

  const systems = DISC.map(S => `<section class="ab2 ab2-light sv-sec" id="${S.sys}" style="scroll-margin-top:80px"><div class="wrap">
  <div class="ab2-head"><div><p class="ab2-k rv">${SYSN[S.sys]}</p><h2 class="ab2-h rv" style="--d:1">${esc(S.title)}</h2></div></div>
  <div class="sv5-grid">${S.items.map(([slug, im, n, d], i) => `<a class="sv5-card rv" style="--d:${i}" href="/services/${slug}/"><img src="${img(im)}" alt="" loading="lazy"><span class="sv5-ct"><span class="sv5-h">${esc(n)}</span><span class="sv5-d">${esc(d)}</span><span class="sv5-go">Explore${chev}</span></span></a>`).join('')}
    ${S.sys === 'transformation' ? `<aside class="sv5-note rv" style="--d:2"><span class="sv5-nk">One layer, every service</span><span class="sv5-nt">Behavioural science runs across all three as an additional way of seeing the problem.</span><a class="sv5-pill" href="/services/behavioural-diagnosis/">Behavioural Diagnosis${chev}</a></aside>` : ''}
  </div>
</div></section>`).join('\n');

  const fq = [['140:46', 'Signal', 'What changed, or isn’t changing?'], ['140:58', 'System', 'Where is it happening?'], ['140:70', 'Behaviour', 'What are people actually doing?'], ['140:83', 'Context', 'What is shaping that behaviour?'], ['140:102', 'Evidence', 'What supports the hypothesis?']];
  const questions = `<section class="ab2 ab2-light sv-sec" id="questions"><div class="wrap">
  <div class="sv5-dark rv"><div class="sv5-dl"><p class="sv5-k">Different services</p><h2 class="sv5-dh">The same first questions.</h2><p class="sv5-dp">Whatever the brief, we start with these five before we recommend anything.</p></div>
  <ol class="sv5-qg">${fq.map(([, k, h]) => `<li><span>${k}</span><b>${esc(h)}</b></li>`).join('')}<li class="sv5-qx"><span>Then</span><b>The service that fits.</b></li></ol></div>
</div></section>`;

  const short = ['Digital Marketing', 'Paid Media', 'Video', 'Web Design and UX', 'Web Development', 'Corporate Films', 'Consulting', 'Software'];
  const rows = [['One service', [4]], ['Three services', [1, 2, 6]], ['After the diagnosis', []]];
  const scale = `<section class="ab2 ab2-light sv-sec"><div class="wrap">
  <div class="sv5-dark rv"><div class="sv5-dl"><p class="sv5-k">Scope</p><h2 class="sv5-dh">We will tell you whether your brief needs one service or three.</h2><p class="sv5-dp">Some briefs need one fix. Others touch several steps before a decision. The diagnosis decides.</p></div>
  <div class="sv5-scope" aria-label="Scope: one service, three services, or decided after the diagnosis">
    ${rows.map(([l, on], r) => `<div class="sv5-sr"><span class="sv5-sl">${l}</span><div>${short.map((n, i) => `<span class="sv5-sp${on.includes(i + 1) ? ' on' : ''}${r === 2 ? ' q' : ''}">${r === 2 ? '?' : n}</span>`).join('')}</div></div>`).join('')}
  </div></div>
</div></section>`;

  const angles = `<section class="ab2 ab2-light sv-sec"><div class="wrap">
  <div class="ab2-head"><div><p class="ab2-k rv">Behavioural angles</p><h2 class="ab2-h rv" style="--d:1">Two ways to read the same problem.</h2></div></div>
  <div class="sv5-ang">${[['273:40', 'The data view', 'What the numbers show.', ['Where people hesitate, drop off or come back.', 'Which step carries the most friction.', 'What the behaviour says.']], ['273:54', 'The brand view', 'What the brand signals.', ['How it looks, sounds and feels at the moment of choice.', 'Whether trust is built or lost on the page.', 'What the message promises against what the page delivers.']]].map(([im, h, sb, li], i) => `<article class="sv5-ac rv" style="--d:${i}"><div class="sv5-ai"><img src="${img(im)}" alt="" loading="lazy"></div><div class="sv5-at"><p class="sv5-ak">${sb}</p><h3 class="sv5-ah">${h}</h3><ul>${li.map(x => `<li>${x}</li>`).join('')}</ul></div></article>`).join('')}</div>
  <p class="sv-close rv">We read both before we recommend anything.</p>
</div></section>`;

  const cases = `<section class="ab2 ab2-light sv-sec" id="cases"><div class="wrap">
  <div class="sv5-dark rv"><div class="sv5-dl"><p class="sv5-k">Deliverables</p><h2 class="sv5-dh">What you receive and how it is measured</h2><p class="sv5-dp">One behaviour and its baseline are agreed before work starts, so you can see what moved.</p><a class="sv5-pill" href="/case-studies/">See our work${chev}</a></div>
  <ul class="sv5-qg sv5-dg">${['Behavioural audit', 'Decision and friction map', 'Prioritised roadmap', 'Messaging and page structure', 'Design system and prototypes', 'Build and quality assurance', 'Campaign and media plan', 'Measurement dashboard'].map(t => `<li><b>${t}</b></li>`).join('')}</ul></div>
</div></section>`;

  const pricing = `<section class="ab2 ab2-light sv-sec"><div class="wrap">
  <div class="ab2-head"><div><p class="ab2-k rv">Questions</p><h2 class="ab2-h rv" style="--d:1">What clients ask before the call</h2></div><a class="ab2-pill rv" href="/contact/">${CTA}${chev}</a></div>
  <div class="ab2-faq sv-faq"><div class="faq">${[['How soon will we see movement?', 'Early signals show in 4 to 8 weeks. Compounding gains follow.'], ['Can you work with our team and tools?', 'Yes. We fit into your stack and reporting rhythm.'], ['What does scope look like?', 'One clear behaviour per phase, with outcomes agreed before we start.'], ['How do you handle security and privacy?', 'We sign an NDA before any data is shared and work within your security and privacy policies.']].map(([q, a], i) => `<details class="rv" style="--d:${i}"><summary>${q}<i aria-hidden="true">+</i></summary><div class="ans"><p>${a}</p></div></details>`).join('')}</div></div>
</div></section>`;

  const cta = `<section class="ar2 ar2-end sv-end"><img class="sv-end-bg" src="${img('140:172')}" alt="" loading="lazy"><div class="wrap">
  <p class="ar2-k rv">Begin here</p>
  <h2 class="ar2-eh rv" style="--d:1">Not sure what you need?</h2>
  <p class="ar2-es rv" style="--d:2">Good. That usually means the brief needs a second look. Bring us the problem as you see it. We’ll start with the questions it may have missed.</p>
  <div class="ar2-ctas ar2-ctas-c rv" style="--d:3"><a class="btn" href="/contact/">${CTA} ${arr}</a><a class="ar2-chk" href="/check/">Take the 2-minute hesitation check${chev}</a></div>
</div></section>
<div class="rails" aria-hidden="true"></div>`;

  return page({ title: 'Services', desc: 'Strategy, design, technology and film, each shaped by how people actually decide. Start with a Behavioural Diagnosis.', path: '/services/', active: 'services', body: [hero, start, framing, systems, questions, scale, angles, cases, pricing, cta].join('\n'), crumbs: [['Services', '/services/']] });
}

/* ======================= BEHAVIOURAL DIAGNOSIS (entry offer) ======================= */
export function diagnosis() {
  const recv = ['A hesitation map: every point where people stall, with the evidence for each.', 'A behavioural diagnosis: the doubt, effort, risk or habit behind each pause, tested against your data.', 'A prioritised plan: the changes worth making, ranked by likely impact and effort.', 'A measurement plan: the one behaviour to move, its baseline and how to read the result.', 'A readout with your team, and the full report to keep.'];
  const forWho = ['Traffic and spend look fine, but conversion is flat.', 'A new product, feature or tool is not being adopted.', 'A launch or campaign underperformed and nobody agrees why.', 'A redesign is planned and you want evidence before you commit.'];
  const faqs = [['How long does it take?', 'Usually two to three weeks for one purchase path, product or process, depending on the data available.'], ['What do you need from us?', 'Access to your analytics and any research you already have, and time with the people closest to the customer. We arrange customer interviews with you.'], ['What does it cost?', `A Behavioural Diagnosis has a fixed price, agreed in writing before work starts. We give you the figure after the fit call.${OFFER.diagnosisFrom ? ` It starts at ${OFFER.diagnosisFrom}.` : ''}`], ['What happens afterwards?', 'You keep the diagnosis and the plan. Act on it with your own team, or ask us to make the change and measure it.']];
  const body = `
<section class="sv-hero bg-paper"><div class="wrap">
  <p class="mono c-muted rv"><a href="/services/">Services</a> / Behavioural Diagnosis</p>
  <h1 class="t-display rv" style="--d:1">Find out why customers hesitate, before you change anything.</h1>
  <div class="sv-sub"><div class="rv" style="--d:2"><p class="cw-lede">A Behavioural Diagnosis is a fixed-scope study of one purchase path, product or process, such as a checkout, a pricing page or a sign-up flow. It finds where people drop off and why, and ends with a prioritised plan and a measurement plan. It usually takes two to three weeks, and the price is agreed in writing before work starts.</p>${OFFER.diagnosisFrom ? `<p class="dg-from">From ${esc(OFFER.diagnosisFrom)}</p>` : ''}</div>
  <div class="ctas rv" style="--d:3"><a class="btn" href="/contact/?service=${encodeURIComponent('Behavioural Diagnosis')}">Book a call about a diagnosis ${arr}</a><a class="link" href="/check/">Try the 2-minute hesitation check first</a></div></div>
</div></section>
<section class="cw-sec"><div class="wrap cw-g"><h2 class="wk-l rv">Who it is for</h2><ul class="dg-list rv" style="--d:1">${forWho.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></section>
<section class="sv-method bg-ink"><div class="wrap">
  <div class="hm-head"><div><p class="mono c-grey2 rv">What we do</p><h2 class="rv" style="--d:1">The first two stages of the method.</h2></div><p class="hm-lede rv" style="--d:2">The diagnosis covers Find and Frame from ${METHOD_NAME}. Make and Move follow if you want us to build and measure the change.</p></div>
  <div class="dg-two">${METHOD.slice(0, 2).map((m, i) => `<div class="rv" style="--d:${i}"><p class="hm-k">${m.k}</p><h3>${esc(m.h)}</h3><p>${esc(m.p)}</p></div>`).join('')}</div>
</div></section>
<section class="cw-sec"><div class="wrap cw-g"><h2 class="wk-l rv">What you receive</h2><ul class="dg-recv rv" style="--d:1">${recv.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></section>
<section class="cw-sec dg-sec"><div class="wrap cw-g"><h2 class="wk-l rv">What a behavioural conversion audit covers</h2><div class="dg-copy rv" style="--d:1">
  <p>A Behavioural Diagnosis is a behavioural conversion audit of one purchase path, product or process: a pricing page, a checkout or a sign-up flow. We find where people stall and why, and test each reason against your data.</p>
  <p>It ends with five deliverables: a hesitation map, a behavioural diagnosis of each pause, a prioritised plan, a measurement plan, and a readout with your team and the full report to keep.</p>
</div></div></section>
<section class="cw-sec dg-sec"><div class="wrap cw-g"><h2 class="wk-l rv">For low-traffic sites and startups</h2><div class="dg-copy rv" style="--d:1">
  <p>A/B tests need a lot of traffic to show a real difference. A diagnosis does not wait for a test to finish: it uses your analytics, session evidence and customer interviews to find what to change first.</p>
  <p>Not sure where to look yet? Start with the free <a href="/check/">2-minute hesitation check</a>.</p>
</div></div></section>
<section class="cw-sec dg-sec"><div class="wrap cw-g"><h2 class="wk-l rv">Auditing landing pages for paid traffic</h2><div class="dg-copy rv" style="--d:1">
  <p>When you pay for every visit, the ad, the landing page and the offer should make the same promise. When they do not, paid visitors hesitate, and more spend buys more of the same drop-off.</p>
  <p>The diagnosis finds where paid visitors hesitate, so you can fix it before you scale spend.</p>
</div></div></section>
<section class="hw bg-paper3"><div class="wrap">
  <div class="hw-head"><div><p class="mono c-muted rv">Diagnosis in practice</p><h2 class="rv" style="--d:1">What a diagnosis has uncovered.</h2></div><a class="link rv" href="/case-studies/">See all our work ${arr}</a></div>
  ${workCards(['longeny', 'us-dermatology-brand', 'bravelabs'])}
</div></section>
<section class="sv-price bg-paper"><div class="wrap">
  <div class="sv-price-h"><p class="mono c-muted rv">Questions</p><h2 class="h-sec-s rv" style="--d:1">Before you book.</h2></div>
  <div class="faq">${faqs.map(([q, a], i) => `<details class="rv" style="--d:${i}"><summary>${esc(q)}<i aria-hidden="true">+</i></summary><div class="ans"><p>${esc(a)}</p></div></details>`).join('')}</div>
</div></section>
${readingFor('/services/behavioural-diagnosis/').length ? relatedCards(readingFor('/services/behavioural-diagnosis/')) : ''}
${calmCta('Start with the evidence.', 'A 15-minute fit call to agree the focus, the question and the scope of your diagnosis.', `/contact/?service=${encodeURIComponent('Behavioural Diagnosis')}`)}`;
  const url = SITE.url + '/services/behavioural-diagnosis/';
  return page({ title: 'Behavioural Diagnosis', desc: '', path: '/services/behavioural-diagnosis/', active: 'services', body, crumbs: [['Services', '/services/'], ['Behavioural Diagnosis', '/services/behavioural-diagnosis/']],
    schema: [{ '@type': 'Service', '@id': url + '#service', name: 'Behavioural Diagnosis', serviceType: 'Behavioural science consulting', description: 'A fixed-scope study of one purchase path, product or process that finds where and why customers hesitate, with a prioritised plan and measurement plan.', provider: { '@id': SITE.url + '/#org' }, areaServed: ['United Kingdom', 'United States', 'United Arab Emirates', 'Saudi Arabia', 'India'].map(name => ({ '@type': 'Country', name })), url },
      { '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] });
}

/* ======================= THE METHOD ======================= */
export function methodPage() {
  const asks = [['What changed, or is not changing?', 'Where is it happening?', 'What are people actually doing?'], ['What is shaping that behaviour?', 'What supports the hypothesis, and what contradicts it?', 'Which pause costs the most?'], ['What should change: strategy, technology, experience, communication, process or behaviour?', 'What is the smallest change that matters?'], ['Which behaviour are we moving, from which baseline?', 'What did we learn, and what should change next?']];
  const body = `
<section class="sv-hero bg-paper"><div class="wrap">
  <p class="mono c-muted rv">How we work</p>
  <h1 class="t-display rv" style="--d:1">${METHOD_NAME}.</h1>
  <div class="sv-sub"><p class="cw-lede rv" style="--d:2">${esc(METHOD_LINE)} Four stages we use on every engagement, so a diagnosis turns into a change, and the change into a number you can see.</p></div>
</div></section>
<section class="mt-list bg-paper"><div class="wrap">
  ${METHOD.map((m, i) => `<article class="mt-row rv">
    <p class="mt-k">${m.k}</p>
    <div class="mt-b"><h2>${esc(m.h)}</h2><p>${esc(m.p)}</p><p class="mt-d"><span>You receive</span>${esc(m.d)}</p></div>
    <div class="mt-q"><p class="mono c-muted">Questions we ask</p><ul>${asks[i].map(q => `<li>${esc(q)}</li>`).join('')}</ul></div>
  </article>`).join('')}
</div></section>
<section class="mt-pr bg-ink"><div class="wrap">
  <p class="mono c-grey2 rv">Two rules we keep</p>
  <div class="mt-pr-g">
    <div class="rv"><h2>One behaviour, one baseline, agreed before any work starts.</h2><p>So everyone knows what success looks like, and nobody argues about it afterwards.</p></div>
    <div class="rv" style="--d:1"><h2>Sometimes the right answer is smaller than the brief.</h2><p>We size the change to the problem. Often the most valuable fix is a sentence, a step or a default, not a rebuild.</p></div>
  </div>
</div></section>
<section class="hw bg-paper"><div class="wrap">
  <div class="hw-head"><div><p class="mono c-muted rv">The method in our work</p><h2 class="rv" style="--d:1">Where it has been applied.</h2></div><a class="link rv" href="/case-studies/">See all our work ${arr}</a></div>
  ${workCards(['tvs-hlx', 'optiorx', 'longeny'])}
</div></section>
${calmCta('Start with Find and Frame.', 'Most clients begin with a Behavioural Diagnosis: the first two stages of the method, as a fixed-scope study.', '/services/behavioural-diagnosis/', 'See the Behavioural Diagnosis')}`;
  return page({ title: 'The Decision Moment Method', desc: '', path: '/method/', active: 'services', body, crumbs: [['The Decision Moment Method', '/method/']],
    schema: [{ '@type': 'HowTo', name: METHOD_NAME, description: METHOD_LINE, step: METHOD.map((m, i) => ({ '@type': 'HowToStep', position: i + 1, name: m.k, text: `${m.h} ${m.p}` })) }] });
}

/* ======================= ABOUT ======================= */
const HEARD = ['Google search', 'Bing search', 'ChatGPT or another AI assistant', 'LinkedIn', 'A colleague or referral', 'A directory (Clutch, DesignRush and similar)', 'Other'];
const heardSelect = (id, first = '') => `<select id="${id}" name="heard"><option value="">${esc(first)}</option>${HEARD.map(h => `<option>${esc(h)}</option>`).join('')}</select>`;
const ABOUT_FAQ = [['What is Cognexa?', 'Cognexa Digital is a behavioural science and consumer insights consultancy that also builds what it finds. The company is Cognexa Consulting Limited, registered in England and Wales (company number 16837072, incorporated 6 November 2025), with its registered office at 128 City Road, London EC1V 2NX.'], ['What does behaviour-led mean?', 'We start from psychology and behavioural science: how people notice, trust and decide. We find the moment a customer hesitates, then design the strategy, experience, content and technology that removes the doubt.'], ['Who founded Cognexa?', 'Hari Bala Krishnan P, a psychologist and behavioural strategist; Akshay Krishnan, who leads narrative, content and growth; and Hari Krishnan, who leads technology and digital systems.'], ['What services does Cognexa offer?', 'Three ways to work with us: a Behavioural Diagnosis (a fixed-scope study of why customers hesitate), experience and conversion redesign, and growth and creative execution. Consulting, web design and UX, web and software development, digital marketing, paid media, video and corporate films are how the change gets delivered.'], ['How does Cognexa work?', 'Every engagement follows The Decision Moment Method: find the moment people hesitate, frame why it happens, make the change, and move the number, measured against one behaviour and its baseline agreed before work starts.'], ['Where is Cognexa based?', 'Cognexa Consulting Limited is registered in London. Part of the team works from Bangalore, India. We work remotely with brands in the UK, the US, the UAE and the wider Gulf, and India.'], ['How do we start working with Cognexa?', 'Book a 15-minute fit call at cognexadigital.com/contact. Bring the brief as you see it, and we will tell you what may sit behind it.']];
export function about() {
  const body = `
<link rel="stylesheet" href="/assets/css/hero3d.css?v=11">
<link rel="preload" as="image" href="/assets/img/about-hero-poster-m.webp" media="(max-width: 760px)">
<section class="g3 ab-page" id="g3" data-under aria-label="About Cognexa">
  <div class="g3-stage">
    <canvas id="g3-canvas" aria-hidden="true"></canvas>
    <div class="g3-shade"></div>
    <div class="g3-labels" id="g3-labels" aria-hidden="true"></div>
    <div class="g3-copy">
      <div class="g3-panel is-on" id="g3-p1">
        <h1 id="hh">Every decision has a reason. We find it.</h1>
        <div class="g3-book"><a class="g3-cta" href="/contact/">Book a call <span aria-hidden="true">→</span></a></div>
      </div>
      <div class="g3-panel" id="g3-p2">
        <h2>Most brands fix what they can see.</h2>
        <p>Research, story and technology are bought as separate projects. The friction customers feel sits in the gaps between them.</p>
      </div>
      <div class="g3-panel" id="g3-p3">
        <h2>We work in the gaps.</h2>
        <p>One team does the research, the message and the build, so nothing is lost between them.</p>
      </div>
      <div class="g3-panel" id="g3-p4">
        <h2>Technology can do half the work, but people still make the decision.</h2>
        <p>Brands we have worked with include Kate Spade New York, Saint-Gobain, TVS and Murugappa.</p>
        <div class="g3-book"><a class="g3-cta" href="/contact/">Book a call <span aria-hidden="true">→</span></a></div>
      </div>
    </div>
  </div>
</section>
<script>/* About hero: three.js (600 KB) and the scene start on the first scroll, tap or key press, or once the browser is idle after load on larger screens, so they never hold up the first paint or the first tap. Phones show a still of the opening frame (hero3d.css) and only fetch the scripts in the background until then. */
(function(){var w=window,d=document;if(!d.getElementById('g3'))return;var on=false,ev=['scroll','wheel','pointerdown','touchstart','keydown'],js=['/assets/js/vendor/three.min.js?v=r128','/assets/js/hero3d.js?v=13'];
function start(){if(on)return;on=true;ev.forEach(function(t){w.removeEventListener(t,start)});js.forEach(function(s){var e=d.createElement('script');e.src=s;e.async=false;d.body.appendChild(e)})}
ev.forEach(function(t){w.addEventListener(t,start,{passive:true})});
w.addEventListener('load',function(){if(on)return;if(w.matchMedia('(max-width: 760px)').matches){var c=navigator.connection;if(c&&c.saveData)return;js.forEach(function(s){var l=d.createElement('link');l.rel='prefetch';l.as='script';l.href=s;d.head.appendChild(l)})}else(w.requestIdleCallback||function(f){setTimeout(f,200)})(start,{timeout:1500})})})();</script>

<section class="ab2 ab2-light" id="founders" aria-labelledby="ab2-fh"><div class="wrap" id="team">
  <p class="ab2-intro rv">Cognexa Digital (Cognexa Consulting Limited, company number 16837072, incorporated in England and Wales on 6 November 2025) is a behavioural science and consumer insights consultancy that also builds what it finds. It was founded by Hari Bala Krishnan P, a psychologist and behavioural strategist, with Akshay Krishnan and Hari Krishnan.</p>
  <div class="ab2-head"><div><p class="ab2-k rv">Founders and core team</p><h2 id="ab2-fh" class="ab2-h rv" style="--d:1">The people who do the work.</h2></div><a class="ab2-pill rv" href="/contact/">Book a call<span aria-hidden="true">›</span></a></div>
  <div class="ab3-fg ab3-g4">
    ${[['238:41', 'Hari Bala Krishnan P', 'Co-founder, Head of Behavioural Science', 'Psychologist and behavioural strategist. Helps leaders adapt their people, roles and ways of working so AI delivers lasting value.', 'https://www.linkedin.com/in/haricv/'],
       ['/assets/img/akshay-krishnan.webp', 'Akshay Krishnan', 'Co-founder, Head of Project and Delivery', 'Works across brand intelligence, growth systems and behavioural AI. Leads brand narrative, compliant AI and product delivery work.', 'https://www.linkedin.com/in/akshay-krishnan-1bb62528b/'],
       ['238:67', 'Hari Krishnan', 'Co-founder, Head of Technology', '10+ years overseeing LLM, GLM, ML and GPU stacks. Leads web platforms, product engineering, AI automation and systems integration.', '#team'],
       ['/assets/img/team-harshita.webp', 'Harshita Sharma', 'Founding member, Head of Growth', 'Partners with 50+ brands across B2B, B2C, D2C, personal brands, global markets. Knows what scales and what quietly breaks a brand.', 'https://www.linkedin.com/in/harshita-sharma-8303/'],
       ['/assets/img/team-kannan.webp', 'Kannan Natarajan', 'Founding member, Head of User Experience', '20+ years in user experience across 2,000+ clients. Founder and director of GoodUX and co-founder of Zillion Zeal Private Limited.', 'https://goodux.in/Home/', 'GoodUX'],
       ['/assets/img/team-boopathi.webp', 'Boopathi', 'Head of Performance Marketing', '9 years in performance marketing, technical SEO and analytics. Has built tracking and reporting for more than 300 client websites.', 'https://www.linkedin.com/in/boopathi-mv/'],
       ['/assets/img/team-dhiren.webp', 'Dhiren Sharma', 'Head of Behavioural Design', '9+ years in design, video, motion and UI/UX for brands in India, the US, Canada and Australia. Makes creative that wins attention.', 'https://www.linkedin.com/in/dhiren-sharma-b41443181/'],
       ['/assets/img/team-varun.webp', 'Varun Kumar', 'Head of Video Production', 'Founder of The Broduction Team, a crew of directors, DOPs and editors. Makes commercials, motorsport, documentary and short films.', 'https://www.thebroductionteam.com/', 'The Broduction Team'],
       ['/assets/img/team-sreelakshmi.webp', 'Sree Lakshmi', 'Behavioural and Consumer Researcher', '4+ years in behavioural and consumer research. Studies how people decide and buy, so our work starts with evidence, not guesswork.', 'https://www.linkedin.com/in/sreelakshmi-m-273134168/'],
       ['/assets/img/team-amrita.webp', 'Amrita Ajith', 'Psychologist and Behavioural Researcher', 'Psychologist and behavioural researcher. Brings clinical insight into how people think, feel and act to Cognexa\'s client research.', 'https://www.linkedin.com/in/amrita-ajith-05013b1b2/'],
       ['/assets/img/team-sreeraj.webp', 'Sreeraj M J', 'Full-Stack Developer and Researcher', 'Full-stack developer and researcher. Works across front-end and back-end builds and the research that shapes what the team builds.', 'https://www.linkedin.com/in/sreeraj-m-j-2296621b2/'],
       ['/assets/img/team-ahmed.webp', 'Ahmed Shaban', 'Full-Stack Developer (MERN)', 'Full-stack MERN developer. Builds REST APIs with Express and Node.js, works with MongoDB and SQL, and creates responsive React UI.', 'https://www.linkedin.com/in/ahmed-shabann/'],
       ['/assets/img/team-aljen.webp', 'Aljen Magat', 'Full-Stack Developer and AI Workflow Engineer', 'Full-stack developer with DevOps experience. Builds clean APIs, AI/RAG workflows, internal tools and automations to simplify work.', 'https://www.linkedin.com/in/aljen-magat-b966223ab/'],
       ['/assets/img/team-bhavya.webp', 'Bhavya Pandya', 'User Experience Researcher', 'Helps teams take MVPs from 0 to 1. An official Framer Partner and a design engineer working across product, project and community.', 'https://www.linkedin.com/in/bhavyapandya07/'],
       ['/assets/img/team-paul.webp', 'Paul Nnamdi', 'Copywriter and Content Strategist', 'Conversion copywriter and content strategist for real estate and SaaS. Writes emails, ads and landing page copy that builds trust.', 'https://www.linkedin.com/in/paul-nnamdi/'],
       ['/assets/img/team-archana.webp', 'Archana PS', 'System Engineer', 'System engineer. Works on the systems and infrastructure that keep the team\'s builds, tools and client platforms running smoothly.', 'https://www.linkedin.com/in/archanaps09/']].map(([im, n, r, p, li, lt], i) => `<article class="ab3-fc rv" style="--d:${i % 4}"><div class="ab3-ph"><img src="${img(im)}${im.startsWith('/assets/img/team-') ? '?v=' + ver(im.slice(8)) : ''}" alt="Portrait of ${esc(n)}" loading="lazy"></div><div class="ab3-ft"><p class="ab3-role">${esc(r)}</p><h3 class="ab3-n">${esc(n)}</h3><p class="ab3-bio">${esc(p)}</p>${li ? `<a class="ab3-li" href="${li}"${li.startsWith('http') ? ' target="_blank" rel="noopener"' : ''} aria-label="${esc(n)} on ${esc(lt || 'LinkedIn')}">${esc(lt || 'LinkedIn')}<span aria-hidden="true">›</span></a>` : ''}</div></article>`).join('')}
  </div>
  ${videoBlock(SETTINGS.foundersVideo, { label: 'Meet the founders' })}
</div></section>

<section class="ab2 ab2-light ab2-brief" aria-labelledby="ab-bh"><div class="wrap">
  <div class="ab4-panel rv">
    <div class="ab4-pl"><p class="ab4-tag">What we hear</p><h2 id="ab-bh" class="ab4-h">The request is rarely the real problem.</h2><p class="ab4-p">Most briefs name a symptom. We study the behaviour behind it first, then decide what to make.</p><a class="ab2-pill ab2-pill-d" href="/services/">See what we do<span aria-hidden="true">›</span></a></div>
    <dl class="ab4-grid">${[['“We need more leads.”', 'Often a trust problem.'], ['“We need a better digital experience.”', 'Often a clarity problem.'], ['“We need AI automation.”', 'Often an adoption problem.'], ['Then', 'One team researches, designs and builds the fix.']].map(([q, r]) => `<div><dt>${q}</dt><dd>${r}</dd></div>`).join('')}</dl>
  </div>
</div></section>

<section class="ab2 ab2-light ab2-pv" aria-labelledby="ab2-ph"><div class="wrap">
  <div class="ab2-head"><div><p class="ab2-k rv">Founder perspective</p><h2 id="ab2-ph" class="ab4-h rv" style="--d:1">On AI and human behaviour</h2><p class="ab4-p rv" style="--d:2">AI lowers the cost of producing and automating. It does not settle questions of trust, judgment, motivation and adoption.</p></div><a class="ab2-pill rv" href="/contact/">Book a call<span aria-hidden="true">›</span></a></div>
  <div class="ab5-qs">${[['238:41', 'Hari Bala Krishnan P', 'Co-founder, behavioural strategy', '“If anything, those questions become more important when technology moves faster than behaviour.”'],
    ['/assets/img/akshay-krishnan.webp', 'Akshay Krishnan', 'Co-founder, narrative and growth', '“AI did not make content mediocre. It made mediocre cheap. Brand intelligence that overlooks behaviour is not intelligence, just faster guessing.”']].map(([im, n, r, q], i) => `<figure class="ab5-q rv" style="--d:${i}"><div class="ab5-ph"><img src="${img(im)}" alt="${esc(n)}" loading="lazy"></div><blockquote><p>${q}</p></blockquote><figcaption><b>${esc(n)}</b><span>${esc(r)}</span></figcaption></figure>`).join('')}</div>
</div></section>

${homeMoved(['CLIENTS']).replace(/<h2 id="cl-h"[^>]*>[\s\S]*?<\/h2>/, '<h2 id="cl-h" class="rv" style="--d:1">Brands we have worked with.</h2>')}
<section class="ab2 ab2-light ab2-film" aria-labelledby="cbf-h"><div class="wrap">
  <div class="ab2-head"><div><p class="ab2-k rv">Brand film</p><h2 id="cbf-h" class="ab2-h rv" style="--d:1">Where people pause.</h2></div></div>
  <div class="ab2-vid rv" style="--d:2" data-cbf>
    <video preload="none" playsinline poster="/assets/video/remove-it-thumb.webp" src="/assets/video/cognexa-colour-block.mp4" aria-label="Brand film: Where people pause"></video>
    <button class="cbf-facade ab2-vf" type="button" aria-label="Play the brand film, Where people pause, 27 seconds, with sound">
      <span class="ab2-vcap"><span class="ab2-vplay" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span><span class="ab2-vt"><b>Nine moments of doubt</b><span>And how we help people move past them. Sound on.</span></span></span>
      <span class="ab2-vdur">0:27</span>
    </button>
  </div>
</div></section>
<section class="ab2 ab2-light ab2-faq" aria-labelledby="abfaq-h"><div class="wrap">
  <p class="ab2-k rv">Questions</p><h2 id="abfaq-h" class="ab2-h rv" style="--d:1">Cognexa, in plain answers</h2>
  <div class="faq">${ABOUT_FAQ.map(([q, a], i) => `<details class="rv" style="--d:${i}"><summary>${esc(q)}<i aria-hidden="true">+</i></summary><div class="ans"><p>${esc(a)}</p></div></details>`).join('')}</div>
</div></section>
<section class="ab2 ab2-ct" id="contact"><div class="wrap"><div class="ab4-ww">
  <h2 class="ab2-ch rv">Tell us what you are trying to change.</h2>
  <p class="ab2-cs rv">A founder reads every message and replies within one working day.</p>
  <form class="aform rv" name="about-contact" method="POST" data-netlify="true" netlify-honeypot="bot-field" action="/thanks/">
    <input type="hidden" name="form-name" value="about-contact"><input type="hidden" name="referrer" value=""><p hidden><label>Don’t fill this out: <input name="bot-field"></label></p>
    <label class="sr-only" for="a-n">Name</label><input id="a-n" name="name" placeholder="Name" required autocomplete="name">
    <label class="sr-only" for="a-e">Email</label><input id="a-e" name="email" type="email" placeholder="Email" required autocomplete="email">
    <label class="sr-only" for="a-o">Organisation</label><input id="a-o" name="organisation" placeholder="Organisation (optional)" autocomplete="organization">
    <label class="sr-only" for="a-p">What problem are we solving?</label><input id="a-p" name="problem" placeholder="What problem are we solving?" required>
    <label class="sr-only" for="a-h">How did you hear about us? (optional)</label>${heardSelect('a-h', 'How did you hear about us? (optional)')}
    <button class="btn ab2-send" type="submit">Send my brief ${arr}</button>
  </form>
  <div class="form-ok" role="status">Thank you. We have your note and will be in touch within one working day.</div>
  </div>
  <div class="offices rv"><div><small>Registered office, London</small><span class="addr">128 City Road, London EC1V 2NX</span><a href="tel:${SITE.telUK}">${SITE.phoneUK}</a></div><div><small>Bangalore, India</small><a href="tel:${SITE.telIN}">${SITE.phoneIN}</a></div><div><small>Online</small><a href="/contact/">cognexadigital.com</a></div></div>
  <dl class="ab-co rv"><div><dt>Company</dt><dd>Cognexa Consulting Limited</dd></div><div><dt>Company number</dt><dd>16837072</dd></div><div><dt>Incorporated</dt><dd>6 November 2025</dd></div><div><dt>Director</dt><dd>Hari Bala Krishnan Pakkiaraj</dd></div><div><dt>Registered office</dt><dd>128 City Road, London EC1V 2NX</dd></div></dl>
</div></section>
<div class="rails" aria-hidden="true"></div>`;
  return page({ title: 'About', desc: 'Cognexa Digital is a behavioural science and consumer insights consultancy that also builds what it finds. Registered in London, team in Bangalore.', path: '/about/', active: 'about', body, crumbs: [['About', '/about/']], schema: [
    { '@id': SITE.url + '/#org' },
    { '@type': 'Person', '@id': SITE.url + '/about/#hari-bala-krishnan', name: 'Hari Bala Krishnan P', jobTitle: 'Co-founder, Behavioural Strategy and Experience', description: 'Psychologist and behavioural strategist who has worked with brands across Europe and the United States on behaviour-led interventions.', url: SITE.url + '/about/', knowsAbout: ['Psychology', 'Behavioural science', 'Consumer behaviour', 'Behavioural strategy', 'Customer experience'], worksFor: { '@id': SITE.url + '/#org' }, sameAs: ['https://www.linkedin.com/in/haricv/'] },
    { '@type': 'Person', '@id': SITE.url + '/about/#akshay-krishnan', name: 'Akshay Krishnan', alternateName: 'Akshay G Krishnan', jobTitle: 'Co-founder, Narrative, Content and Growth', description: 'Leads brand strategy, narrative systems, content ecosystems and growth campaigns.', url: SITE.url + '/about/', knowsAbout: ['Brand strategy', 'Content strategy', 'Narrative', 'Growth marketing'], worksFor: { '@id': SITE.url + '/#org' }, sameAs: ['https://www.linkedin.com/in/akshay-g-krishnan-1bb62528b/'] },
    { '@type': 'Person', '@id': SITE.url + '/about/#hari-krishnan', name: 'Hari Krishnan', jobTitle: 'Co-founder, Technology and Digital Systems', description: 'Leads web platforms, product engineering, AI automation and systems integration.', url: SITE.url + '/about/', knowsAbout: ['Web platforms', 'Product engineering', 'AI automation', 'Systems integration'], worksFor: { '@id': SITE.url + '/#org' } },
    { '@type': 'FAQPage', mainEntity: ABOUT_FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] });
}


/* ======================= CONTACT ======================= */
const CONTACT_FAQ = [
  ['What happens on the fit call?', 'Fifteen minutes with a founder. We ask what you want to change, what you have tried and what data you have. You leave with a clear next step, whether or not it is us.'],
  ['How much does a project cost?', 'It depends on scope. A Behavioural Diagnosis has a fixed price, agreed in writing before work starts. We give you the figure after the fit call.'],
  ['How quickly will you reply?', 'We read every brief before we reply. Expect a note within one working day.'],
  ['What should I bring?', 'The brief, the number you want to move, and access to your analytics if you can share it.']];
export function contact() {
  const SUG = 'Suggest a time for me';
  const wa = String(OFFER.whatsapp || '').replace(/\D/g, '');
  /* slot times and holidays for the booking script; escaped so the JSON cannot close the script tag */
  const BOOK = JSON.stringify({ slots: OFFER.slots || {}, holidays: OFFER.holidays || [], sug: SUG }).replace(/</g, '\\u003c');
  const body = `
<section class="ct-hx" data-under aria-labelledby="ct-h1"><canvas class="aur aur-bg" data-aurora data-base=".46" aria-hidden="true"></canvas><div class="wrap ct-in">
  <div><p class="ar2-k ct-k rv">Book a conversation</p><h1 id="ct-h1" class="rv" style="--d:1"><span class="ct-a">Bring us the problem.</span> <span class="ct-b">Bring us the brief too.</span></h1><p class="ct-s rv" style="--d:2">Fifteen minutes. We may agree with the brief, take it apart, or find the real opportunity somewhere else. You leave with a clear next step either way.</p>
  <div class="ar2-ctas rv" style="--d:3"><a class="btn ct-cta" href="#book">Pick a time ${arr}</a><a class="ar2-chk" href="mailto:hello@cognexadigital.com">hello@cognexadigital.com<span aria-hidden="true">›</span></a></div></div>
  <div class="ar2-glass ct-15 rv" style="--d:2"><p class="ar2-k">In 15 minutes</p><ul>${['Your brief, as you see it.', 'Our first read of what may sit behind it.', 'A plain next step, even if it is not us.'].map((t, i) => `<li><div class="ar2-lap" aria-hidden="true"><i style="--p:${(i + 1) * 33.4}%"></i></div>${t}</li>`).join('')}</ul></div>
</div></section>
<script defer src="/assets/js/aurora.js?v=3"></script>

<section class="ab2 ab2-light ct-book" id="book" style="scroll-margin-top:80px"><div class="wrap">
  <div class="ab2-head"><div><p class="ab2-k rv">Book</p><h2 class="ab2-h rv" style="--d:1">Pick a time and tell us the brief</h2></div></div>
  <div class="bcols">
    <div class="bcard bpick rv">
      <p class="ab2-k">Choose a time</p>${SETTINGS.bookingUrl ? `<a class="live-cal" href="${esc(SETTINGS.bookingUrl)}" target="_blank" rel="noopener">See live availability and book instantly ${arr}</a>` : ''}
      <p class="tz" id="tz">Times shown in your time.</p>
      <div class="days" id="days" role="group" aria-label="Day"></div>
      <div class="slots" id="slots" role="group" aria-label="Time"><button type="button" class="sl-sug" aria-pressed="true" data-sug>${SUG}</button></div>
      <p class="tz sl-none" id="sl-none" hidden>No times fit your working day on this date. Pick another day, or choose ${SUG}.</p>
      <p class="tz">Pick a time that suits you. We confirm the slot by email within one working day.</p>
    </div>
    <div class="bcard bform-card rv" style="--d:1">
      <p class="ab2-k">Tell us the brief</p>
      <form class="bform" name="fit-call" method="POST" data-netlify="true" netlify-honeypot="bot-field" action="/thanks/">
        <input type="hidden" name="form-name" value="fit-call">
        <input type="hidden" name="referrer" value="">
        <p hidden><label>Don’t fill this out: <input name="bot-field"></label></p>
        <input type="hidden" name="day" id="f-day" value="">
        <input type="hidden" name="time" id="f-time" value="${SUG}">
        <input type="hidden" name="visitor_tz" id="f-vtz" value="">
        <input type="hidden" name="slot_local" id="f-sl" value="">
        <input type="hidden" name="slot_uk" id="f-suk" value="">
        <input type="hidden" name="team" id="f-team" value="">
        <input type="hidden" name="area" id="f-area" value="Not sure">
        <input type="hidden" name="service" id="f-service" value="">
        <div class="two"><label>Name<input name="name" required autocomplete="name"></label><label>Email<input name="email" type="email" required autocomplete="email"></label></div>
        <div class="two"><label>Organisation (optional)<input name="organisation" autocomplete="organization"></label><label>WhatsApp or phone (optional)<input name="phone" type="tel" autocomplete="tel"></label></div>
        <label>The brief, as you see it <span style="font-weight:400;opacity:.7">(optional)</span><textarea name="brief" placeholder="What is happening, what you have tried, and what would count as a win."></textarea></label>
        <div class="bprompts" aria-label="Start from an example"><span class="ct-l">Start from an example</span>${['Traffic is steady but checkout completion is flat.', 'Demos happen, but deals stall at the committee.', 'We launched a new tool and teams are not using it.'].map(t => `<button type="button" data-prompt="${esc(t)}">${esc(t)}</button>`).join('')}</div>
        <div><span class="ct-l">Which area is closest?</span><div class="achips" data-group data-target="#f-area" role="group" aria-label="Area">${['Growth', 'Experience', 'Transformation', 'Not sure'].map(t => `<button type="button" aria-pressed="${t === 'Not sure'}">${t}</button>`).join('')}</div></div>
        <label>How did you hear about us? (optional)${heardSelect('f-heard')}</label>
        <p class="fn">By booking, you agree to us contacting you about this call. See our <a href="/privacy/">privacy policy</a>.</p>
        <button class="btn" type="submit">Confirm my 15-min fit call ${arr}</button>
        <div class="who"><span class="faces">${[['238:41', 'Hari Bala Krishnan P'], ['/assets/img/akshay-krishnan.webp', 'Akshay Krishnan'], ['238:67', 'Hari Krishnan']].map(([id, n]) => `<img src="${img(id)}" alt="${n}" width="40" height="40" loading="lazy">`).join('')}</span><p><b>You speak with a co-founder.</b> We reply within one working day. No pitch deck, no obligation.</p></div>
      </form>
      <div class="form-ok" role="status"><p class="serif" style="font-size:36px;line-height:1.1">Thank you, your request is in.</p><p style="margin-top:10px">We will email you from hello@cognexadigital.com within one working day to confirm the time. While you wait, take the <a href="/check/">2-minute hesitation check</a>, so the call starts on your real problem.</p></div>
    </div>
  </div>
  <div class="ct-where rv">
    <p>In the Gulf or the US? Part of our team works from Bangalore, 90 minutes ahead of Dubai, so Bangalore times suit Gulf mornings. Calls from the US East Coast fit our London afternoon slots. We do not have offices in either region; we work with clients there remotely, and you speak with one of the three founders.</p>
    ${OFFER.replyNote ? `<p>${esc(OFFER.replyNote)}</p>` : ''}${wa ? `<p>Prefer WhatsApp? <a href="https://wa.me/${wa}" rel="noopener">Message us on +${wa}</a></p>` : ''}
  </div>
</div></section>

<section class="ar2 sv-dark ct-off"><div class="wrap">
  <div class="ar2-head"><div><p class="ar2-k rv">Where we work</p><h2 class="ar2-h rv" style="--d:1">Registered in London. Team in Bangalore.</h2></div></div>
  <div class="ocards">
    <div class="ocard ar2-glass rv"><small>Registered office</small><span class="addr">128 City Road, London EC1V 2NX</span><span class="addr">Cognexa Consulting Limited, company number 16837072</span><a class="ch-link" href="https://find-and-update.company-information.service.gov.uk/company/16837072" target="_blank" rel="noopener">Companies House record</a><a href="tel:${SITE.telUK}">${SITE.phoneUK}</a><small>UK time</small></div>
    <div class="ocard ar2-glass rv" style="--d:1"><small>Team, Bangalore, India</small><a href="tel:${SITE.telIN}">${SITE.phoneIN}</a><small>India time</small></div>
    <div class="ocard ar2-glass rv" style="--d:2"><small>Online</small><a href="mailto:hello@cognexadigital.com">hello@cognexadigital.com</a><small>Or send the brief through the form above</small></div>
  </div>
</div></section>

<section class="ab2 ab2-light ct-next"><div class="wrap">
  <div class="ab2-head"><div><p class="ab2-k rv">After you book</p><h2 class="ab2-h rv" style="--d:1">What happens next.</h2></div></div>
  <div class="nsteps">${[['We read your brief', 'Before the call, we read what you send and note what the brief may be hiding.'], ['Fifteen minutes', 'We tell you whether behavioural work is the right next step for you.'], ['A clear next step', 'You leave knowing what to look at first, even if the answer is not us.']].map(([h, p], i) => `<div class="ar2-card ct-step rv" style="--d:${i}"><div class="ar2-lap" aria-hidden="true"><i style="--p:${(i + 1) * 33.4}%"></i></div><h3>${h}</h3><p>${p}</p></div>`).join('')}</div>
</div></section>
<section class="ab2 ab2-light ab2-faq ct-faq" aria-labelledby="ctfaq-h"><div class="wrap">
  <p class="ab2-k rv">Questions</p><h2 id="ctfaq-h" class="ab2-h rv" style="--d:1">Before you book</h2>
  <div class="faq">${CONTACT_FAQ.map(([q, a], i) => `<details class="rv" style="--d:${i}"><summary>${esc(q)}<i aria-hidden="true">+</i></summary><div class="ans"><p>${esc(a)}</p></div></details>`).join('')}</div>
</div></section>
<div class="rails" aria-hidden="true"></div>
<script>
(function(){var q=new URLSearchParams(location.search),ta=document.querySelector('textarea[name=brief]'),s=q.get('service');if(!ta)return;if(s){document.getElementById('f-service').value=s;ta.placeholder='About '+s+'…';}
var sy=q.getAll('s'),b=q.get('brief'),lines=[];if(b)lines.push(b);if(sy.length)lines.push('What we are seeing:\\n- '+sy.join('\\n- '));if(lines.length)ta.value=lines.join('\\n\\n')+'\\n\\n';
document.querySelectorAll('[data-prompt]').forEach(function(x){x.addEventListener('click',function(){ta.value=(ta.value?ta.value.trim()+'\\n':'')+x.dataset.prompt;ta.focus();});});})();
/* Booking: team slots (offer.json) become absolute instants in their own zone, then show in the visitor's zone between 08:00 and 18:30 */
(function(){var C=${BOOK},dEl=document.getElementById('days'),sEl=document.getElementById('slots'),none=document.getElementById('sl-none'),tzL=document.getElementById('tz');if(!dEl||!sEl||!window.Intl)return;
var F=function(id){return document.getElementById(id)},me='Europe/London';try{me=Intl.DateTimeFormat().resolvedOptions().timeZone||me}catch(e){}if(me==='Asia/Calcutta')me='Asia/Kolkata';
var H=C.holidays||[],GULF=['Asia/Riyadh','Asia/Qatar','Asia/Kuwait','Asia/Bahrain'].indexOf(me)>-1,TEAM={'Europe/London':['London','UK time'],'Asia/Kolkata':['Bangalore','India time']},FM={},LB={};
F('f-vtz').value=me;tzL.textContent='Times shown in your time ('+me.replace(/_/g,' ')+').';
function parts(tz,t){var f=FM[tz]||(FM[tz]=new Intl.DateTimeFormat('en-GB',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'})),o={};f.formatToParts(new Date(t)).forEach(function(x){o[x.type]=x.value});o.hour=('0'+(+o.hour%24)).slice(-2);return o}
function off(tz,t){var p=parts(tz,t);return Date.UTC(+p.year,p.month-1,+p.day,+p.hour,+p.minute)-Math.floor(t/6e4)*6e4}
function inst(y,m,d,hm,tz){var h=hm.split(':'),g=Date.UTC(y,m-1,d,+h[0],+h[1]),o1=off(tz,g),t=g-o1,o2=off(tz,t);return o2===o1?t:g-o2}
function iso(x){return x.toISOString().slice(0,10)}
function dateLab(t,tz){var f=LB[tz]||(LB[tz]=new Intl.DateTimeFormat('en-GB',{timeZone:tz,weekday:'short',day:'numeric',month:'short',year:'numeric'})),o={};f.formatToParts(new Date(t)).forEach(function(x){o[x.type]=x.value});return o.weekday+' '+o.day+' '+String(o.month).replace('Sept','Sep')+' '+o.year}
function stamp(t,tz){var p=parts(tz,t);return dateLab(t,tz)+' '+p.hour+':'+p.minute+', '+tz}
var now=parts(me,Date.now()),days=[],k=1;while(days.length<5&&k<60){var x=new Date(Date.UTC(+now.year,now.month-1,+now.day+k)),w=x.getUTCDay();k++;if(w===0||w===6||(GULF&&w===5)||H.indexOf(iso(x))>-1)continue;days.push(x)}
function slotsFor(dx){var want=iso(dx),out=[],seen={};Object.keys(C.slots||{}).forEach(function(tz){(C.slots[tz]||[]).forEach(function(hm){for(var j=-1;j<=1;j++){var td=new Date(Date.UTC(dx.getUTCFullYear(),dx.getUTCMonth(),dx.getUTCDate()+j)),tw=td.getUTCDay();if(tw===0||tw===6||H.indexOf(iso(td))>-1)continue;
var t=inst(td.getUTCFullYear(),td.getUTCMonth()+1,td.getUTCDate(),hm,tz),p=parts(me,t),lm=+p.hour*60+ +p.minute,lab=p.hour+':'+p.minute;if(p.year+'-'+p.month+'-'+p.day!==want||lm<480||lm>1110||seen['t'+t]||seen[lab])continue;seen['t'+t]=seen[lab]=1;out.push({t:t,lab:lab,tz:tz,hm:hm})}})});return out.sort(function(a,b){return a.t-b.t})}
var cur=[];function clear(){F('f-time').value=C.sug;F('f-sl').value=F('f-suk').value=F('f-team').value=''}
function pick(o){F('f-time').value=o.lab;F('f-sl').value=stamp(o.t,me);F('f-suk').value=stamp(o.t,'Europe/London');F('f-team').value=TEAM[o.tz]?TEAM[o.tz][0]:o.tz.split('/').pop().replace(/_/g,' ')}
function team(o){return o.hm+' '+(TEAM[o.tz]?TEAM[o.tz][1]:o.tz.split('/').pop().replace(/_/g,' ')+' time')}
function draw(i){[].forEach.call(dEl.children,function(b,j){b.setAttribute('aria-pressed',j===i)});var dx=days[i];F('f-day').value=dx?dateLab(dx.getTime(),'UTC'):'';cur=dx?slotsFor(dx):[];
[].slice.call(sEl.querySelectorAll('button:not([data-sug])')).forEach(function(b){b.remove()});sEl.querySelector('[data-sug]').setAttribute('aria-pressed','true');
cur.forEach(function(o,n){var b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed','false');b.dataset.i=n;b.setAttribute('aria-label',o.lab+', '+team(o));b.innerHTML='<b>'+o.lab+'</b><small>'+team(o)+'</small>';sEl.appendChild(b)});none.hidden=cur.length>0;clear()}
dEl.innerHTML=days.map(function(x){var l=dateLab(x.getTime(),'UTC').split(' ');return '<button type="button" aria-pressed="false" aria-label="'+dateLab(x.getTime(),'UTC')+'"><small>'+l[0]+'</small><b>'+x.getUTCDate()+'</b></button>'}).join('');
dEl.addEventListener('click',function(e){var b=e.target.closest('button');if(b)draw([].indexOf.call(dEl.children,b))});
sEl.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;[].forEach.call(sEl.querySelectorAll('button'),function(x){x.setAttribute('aria-pressed',x===b)});if(b.hasAttribute('data-sug'))clear();else pick(cur[+b.dataset.i])});
draw(0)})();
</script>`;
  return page({ title: 'Contact & booking', desc: 'Book a 15-minute fit call with a Cognexa Digital co-founder. Bring us the problem, and the brief too. Registered in London, team in Bangalore.', path: '/contact/', active: 'contact', body, crumbs: [['Contact', '/contact/']],
    schema: [{ '@type': 'FAQPage', '@id': SITE.url + '/contact/#faq', mainEntity: CONTACT_FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] });
}

/* ======================= THINKING ======================= */
const ART_HREF = '/thinking/why-shoppers-hesitate/';

export function thinking() {
  const PILLARS = { 'Consumer insights and research': ['consumer-insights-vs-market-research', 'what-is-behaviour-led-consumer-insights', 'consumer-research-methods', 'jobs-to-be-done', 'ai-in-consumer-research'], 'Behavioural science in business': ['behavioural-science-in-marketing', 'nudge-theory-marketing', 'behavioural-science-frameworks', 'adoption-is-a-behaviour-problem'], 'Consumer psychology and purchasing': ['cognitive-biases-in-purchasing', 'choice-overload-product-pages', 'loss-aversion-pricing-page', 'trust-signals-that-cost-nothing', 'why-shoppers-hesitate'], 'Buying biases': ['anchoring-effect-pricing', 'social-proof-website', 'default-effect', 'decoy-effect-pricing', 'scarcity-urgency-marketing', 'framing-effect-pricing', 'endowment-effect-free-trials', 'peak-end-rule', 'reciprocity-marketing', 'zero-price-effect', 'charm-pricing', 'halo-effect-marketing', 'mere-exposure-effect', 'ikea-effect'], 'Customer experience and UX': ['what-is-conversion-rate-optimisation', 'behavioural-ux-audit-checklist', 'cognitive-load-ux', 'hicks-law', 'dark-patterns', 'five-second-rule-homepage'], 'Marketing and AI': ['ai-agents-shopping-websites', 'automation-bias-ai-agents', 'when-channels-tell-different-stories', 'ai-scales-content-behaviour-creates-trust', 'what-should-ai-speed-up'], 'AI news explained': ['how-to-master-muse-ai', 'chatgpt-for-marketing', 'gpt-6-3-astra', 'openai-skydive', 'chatgpt-dots', 'full-duplex-voice-ai', 'nano-banana-3', 'how-people-search-2026', 'universal-commerce-protocol', 'linkedin-algorithm-2026', 'eu-ai-act-article-50'] };
  const SHORT = { 'Consumer insights and research': 'Insights', 'Behavioural science in business': 'Behavioural science', 'Consumer psychology and purchasing': 'Psychology', 'Buying biases': 'Buying biases', 'Customer experience and UX': 'Experience', 'Marketing and AI': 'Marketing and AI', 'AI news explained': 'AI news' };
  const FEATURED = ['what-is-conversion-rate-optimisation', 'cognitive-biases-in-purchasing', 'behavioural-science-in-marketing'];
  const CARDS = 12;
  /* every published article is listed: the first 12 as cards, the rest as a text list grouped by pillar */
  const live = ARTICLES.filter(a => !a.draft && !a.noindex);
  const hes = { slug: 'why-shoppers-hesitate', title: 'Why shoppers hesitate at the last click', topic: 'Consumer decision-making', lede: 'A conversion problem is often a trust problem wearing a different label. Here is how to tell which one you have.', read: 6, image: '/assets/img/ig-checkout.webp', imageAlt: 'Where shoppers pause in a checkout' };
  const all = live.some(a => a.slug === hes.slug) ? live : [...live, hes];
  /* an article missing from PILLARS falls back to its own topic, so nothing is ever left off the index */
  const pillarOf = (a) => Object.keys(PILLARS).find(p => PILLARS[p].includes(a.slug)) || a.topic || 'More';
  const list = [...FEATURED.map(s => all.find(a => a.slug === s)).filter(Boolean), ...all.filter(a => !FEATURED.includes(a.slug))];
  const NEWS = 'AI news explained';
  const order = [...new Set([...Object.keys(PILLARS), ...list.map(pillarOf)])].filter(k => k !== NEWS).concat(NEWS);
  const TABS = order.filter(k => list.some(a => pillarOf(a) === k));
  const top = list.slice(0, CARDS), rest = list.slice(CARDS);
  const groups = TABS.map(k => [k, rest.filter(a => pillarOf(a) === k)]).filter(([, xs]) => xs.length);
  const fmt = d => d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).replace('Sept', 'Sep') : '';
  const dot = '<i aria-hidden="true"></i>';
  const card = (a, i) => { const f = FEATURED.includes(a.slug); const meta = [f ? '<span class="bl-f">Featured</span>' : `<span>${esc(a.topic)}</span>`, a.date ? `<time datetime="${a.date}">${fmt(a.date)}</time>` : '', `<span>${a.read} min read</span>`].filter(Boolean).join(dot);
    return `<div class="bl-card" data-tags="${esc(pillarOf(a))}"><article><a class="bl-a" href="/thinking/${a.slug}/"><div class="bl-im"><img src="${a.image}" alt="${esc(a.imageAlt || a.title)}"${i < 3 ? ' fetchpriority="high"' : ' loading="lazy"'}></div><div class="bl-tx"><div class="bl-m">${meta}</div><h2 class="bl-t">${esc(a.title)}</h2><p class="bl-p">${esc(a.lede)}</p></div></a></article><span class="vl" aria-hidden="true"></span></div>`; };
  const more = groups.length ? `<section class="bl-more" aria-labelledby="bl-more-h"><h2 id="bl-more-h" class="bl-h1 bl-relh"><span>More articles</span><span class="g">By topic</span></h2>
<div class="bl-groups">${groups.map(([k, xs]) => `<div class="bl-grp" data-tags="${esc(k)}"><h3 class="bl-gh">${esc(k)}</h3><ul>${xs.map(a => `<li><a href="/thinking/${a.slug}/">${esc(a.title)}</a>${a.date ? `<time datetime="${a.date}">${fmt(a.date)}</time>` : ''}</li>`).join('')}</ul></div>`).join('')}</div></section>` : '';
  const body = `
<div class="bl-page"><div class="wrap">
<section class="bl-hd" aria-labelledby="bl-h"><h1 id="bl-h" class="bl-h1"><span>Blog</span> <span class="g">Behaviour, decoded</span></h1><p class="bl-intro">Ideas and research on how people decide, buy and trust, and what businesses can do about it.</p></section>
<section aria-label="Articles">
${TABS.length > 1 ? `<nav aria-label="Article topics" class="bl-tabs" data-group data-filter=".bl-card, .bl-grp" data-mode="hide" id="tfil"><button type="button" aria-pressed="true" data-value="All">All</button>${TABS.map(k => `<button type="button" aria-pressed="false" data-value="${esc(k)}">${esc(SHORT[k] || k)}</button>`).join('')}</nav>` : ''}
<div class="bl-grid">${top.map(card).join('')}</div>
${more}
</section>
</div></div>
<section class="tcta"><div class="wrap"><p class="mono rv" style="color:#9ea1ad">Fit call</p><h2 class="rv" style="--d:1">Reading is a start. The brief is the conversation.</h2><a class="btn rv" style="--d:2" href="/contact/">Book a call ${arr}</a></div></section>
<script>
(function(){var g=document.querySelector('.bl-grid');if(!g)return;function lines(){var c=getComputedStyle(g).gridTemplateColumns.split(' ').length,k=0;[].forEach.call(g.children,function(x){if(x.classList.contains('is-hide'))return;k++;x.classList.toggle('end',k%c===0)})}lines();addEventListener('resize',lines);var t=document.getElementById('tfil');if(t)t.addEventListener('click',function(){setTimeout(lines,0)});})();
(function(){var q=new URLSearchParams(location.search).get('topic');if(!q)return;var n=function(x){return x.toLowerCase().replace(/&/g,'and').replace(/[-\s]+/g,' ').trim()};q=n(q);var b=[].slice.call(document.querySelectorAll('#tfil button')).find(function(x){return n(x.dataset.value)===q||n(x.textContent)===q});if(b)setTimeout(function(){b.click()},50);})();
</script>`;
  return page({ title: 'Blog', desc: 'Ideas, research and perspectives from the intersection of business, behaviour and technology.', path: '/thinking/', active: 'thinking', body, crumbs: [['Blog', '/thinking/']] });
}

export function article() {
  const body = `
<article>
<header class="bg-paper" style="padding:80px 0 48px"><div class="wrap ahead">
  <p class="mono rv" style="color:#595957">Blog&nbsp;&nbsp;/&nbsp;&nbsp;Consumer decision-making</p>
  <h1 class="rv" style="--d:1">Why shoppers hesitate at the last click</h1>
  <p class="s rv" style="--d:2">A conversion problem is often a trust problem wearing a different label.</p>
  <p class="mono rv" style="--d:3;font-size:12px;color:#595957;margin-top:26px">Cognexa team&nbsp;&nbsp;/&nbsp;&nbsp;6 min read&nbsp;&nbsp;/&nbsp;&nbsp;Sample article</p>
</div></header>
<div class="bg-paper" style="padding:0 0 64px"><div class="wrap"><div class="rv-img"><img src="/assets/img/ig-checkout-wide.webp" alt="Illustrative chart: hesitation peaks at the payment step, where shoppers ask about total cost and return policy" fetchpriority="high" style="width:100%"></div></div></div>
<div class="bg-paper" style="padding:0 0 96px"><div class="wrap abody">
  <nav class="toc" aria-label="In this article"><p class="mono-s" style="color:#595957">In this article</p><a href="#s1" class="on">01&nbsp;&nbsp; The brief says conversion</a><a href="#s2">02&nbsp;&nbsp; Look at the moment</a><a href="#s3">03&nbsp;&nbsp; A smaller, safer last step</a></nav>
  <div class="prose">
    <p class="rv">A shopper who reaches checkout has already decided something. What happens next is rarely about the product. It is about whether the last step feels safe, fair and small.</p>
    <h2 id="s1" class="rv">The brief says conversion. The behaviour says doubt.</h2>
    <p class="rv">When a store asks why checkout completion is low, the usual answer is a shorter form or a faster page. Sometimes that is right. Often the hesitation sits earlier: an unexpected cost, a return policy that is hard to find, a payment step that looks unfamiliar.</p>
    <blockquote class="rv">A conversion problem is often a trust problem wearing a different label.</blockquote>
    <h2 id="s2" class="rv">Look at the moment</h2>
    <p class="rv">We start by watching where people slow down, go back or leave, and then ask what they were weighing at that moment. Effort, risk and uncertainty each leave different traces.</p>
    <div class="callout rv"><p class="mono-s" style="color:#595957">What we look for</p><ul><li>•&nbsp; Where people pause.</li><li>•&nbsp; What they check before paying.</li><li>•&nbsp; What they go back to read.</li></ul></div>
    <figure class="fig rv"><div class="fflow"><div><span>Cart</span></div><div><span>Details</span></div><div><em>Doubt</em><span class="on">Payment</span></div><div><span>Confirm</span></div></div><figcaption>Figure 1. Where hesitation tends to show up in a checkout flow (illustrative).</figcaption></figure>
    <h2 id="s3" class="rv">A smaller, safer last step</h2>
    <p class="rv">Once the doubt is named, the fix is usually modest: say the total early, make returns visible, and keep the payment step familiar. The aim is a decision that feels safe.</p>
    <figure class="fig rv"><img src="/assets/img/ig-doubts.webp" alt="Three doubts and three small fixes: show the total early, make returns visible, keep the payment step familiar" loading="lazy"><figcaption>Figure 2. Three doubts shoppers carry to the last click, and the small fixes that answer them (illustrative).</figcaption></figure>
    <p class="mono rv" style="font-size:12px;color:#595957;border-top:1px solid var(--line);padding-top:20px;text-transform:none;letter-spacing:.02em">Written by the Cognexa team.</p>
  </div>
</div></div>
</article>
${relatedCards(['what-should-ai-speed-up', 'five-second-rule-homepage'])}
<section class="tcta"><div class="wrap"><p class="mono rv" style="color:#9ea1ad">Fit call</p><h2 class="rv" style="--d:1">Bring us the brief. We will tell you what may sit behind it.</h2><a class="btn rv" style="--d:2" href="/contact/">Book a call ${arr}</a></div></section>`;
  return page({ title: 'Why shoppers hesitate at the last click', desc: 'A conversion problem is often a trust problem wearing a different label. Here is how to tell which one you have.', path: ART_HREF, active: 'thinking', body, ogType: 'article', ogImage: img('22:17'), crumbs: [['Blog', '/thinking/'], ['Why shoppers hesitate at the last click', ART_HREF]] });
}

export function thanks() {
  const body = `<section class="sec bg-ink" style="min-height:70vh"><div class="wrap"><p class="mono c-amber rv">Received</p><h1 class="t-display rv" style="--d:1;font-size:clamp(60px,7vw,104px);margin-top:24px">Thank you.<br><span class="c-amber">We’ll be in touch.</span></h1><p class="rv" style="--d:2;font-size:20px;color:var(--grey);margin-top:28px;max-width:560px">We read every brief before we reply. Expect a note from us within one working day.</p>${SETTINGS.bookingUrl ? `<a class="btn rv" style="--d:3;margin-top:36px" href="${esc(SETTINGS.bookingUrl)}" target="_blank" rel="noopener">Pick your slot now ${arr}</a> ` : ''}<a class="${SETTINGS.bookingUrl ? 'link' : 'btn'} rv" style="--d:3;margin-top:36px;margin-left:${SETTINGS.bookingUrl ? '24px' : '0'}" href="/">Back to home ${arr}</a></div></section>
<script>if(/[?&]n=1/.test(location.search)){var h=document.querySelector('h1');if(h)h.innerHTML='You are subscribed.';}</script>`;
  return page({ title: 'Thank you', desc: 'Thanks for your brief.', path: '/thanks/', body, noindex: true });
}

export function notFound() {
  const body = `<section class="sec bg-paper" style="min-height:70vh"><div class="wrap"><p class="mono c-muted rv">404</p><h1 class="t-display rv" style="--d:1;font-size:clamp(60px,9vw,140px);margin-top:24px">That page sounds<br>like a <span class="hl">solution.</span></h1><p class="rv io" style="--d:2;font-size:20px;color:var(--muted);margin-top:28px;max-width:560px">We couldn’t find it. Let’s start with the problem instead.</p><div class="ctas rv" style="--d:3;margin-top:36px"><a class="btn" href="/">Back to home ${arr}</a><a class="link" href="/contact/">Bring us the brief</a></div></div></section>`;
  return page({ title: 'Page not found', desc: 'Page not found.', path: '/404', body, noindex: true });
}


/* The AI adoption race: a story page told in three laps */
export function aiRace() {
  const step = (t, d) => `<li class="ar3-step"><h3>${t}</h3><p>${d}</p></li>`;
  const row = (t, d, href, l) => `<li class="ar3-row rv"><h3>${t}</h3><p>${d}</p><a class="ar2-pill ar2-pill-d" href="${href}">${l}<span aria-hidden="true">›</span></a></li>`;
  const fmt = d => d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).replace('Sept', 'Sep') : '';
  const rd = ['adoption-is-a-behaviour-problem', 'what-should-ai-speed-up', 'ai-scales-content-behaviour-creates-trust'].map(sl => ARTICLES.find(x => x.slug === sl)).filter(Boolean);
  const body = `<section class="hx hxc ar-hx" data-under aria-labelledby="ar-h1">
  <div class="hxc-bg" aria-hidden="true"><video poster="/assets/img/race/ai-race-hero.webp" autoplay muted loop playsinline preload="auto"><source src="/assets/video/race/ai-race-hero-960.mp4" type="video/mp4" media="(max-width: 760px)"><source src="/assets/video/race/ai-race-hero.mp4" type="video/mp4"></video></div>
  <div class="wrap hxc-in">
    <p class="ar2-k ar2-k-hx">The AI adoption race</p>
    <h1 id="ar-h1">Everyone has the same AI. The winners change behaviour.</h1>
    <p class="ar-hx-sub">AI adoption consulting helps a team actually use the AI tools it has bought. Cognexa treats adoption as a behaviour: we find where people stop using a tool, lower the effort, show an early win and fit the tool into existing habits.</p>
    <div class="ar2-ctas"><a class="btn hxc-cta" href="/contact/">Book a call <span class="arr" aria-hidden="true">→</span></a><a class="ar2-chk" href="/check/">Take the 2-minute hesitation check<span aria-hidden="true">›</span></a></div>
  </div>
  <div class="ar2-flag" aria-hidden="true"></div>
</section>

${raceLap(1, 'start', 'The grid', 'Lights out. Everyone starts together.', { full: true })}
<section class="ar2 ar3-ch"><div class="wrap ar3-split">
  <div><p class="ar2-k rv">The grid</p><h2 class="ar2-h rv" style="--d:1">The tools are the same for everyone.</h2></div>
  <div class="ar3-copy rv" style="--d:2"><p>Your competitors have access to the same AI you do, often from the same vendor and on the same day. Buying it puts you on the grid. It does not move you forward.</p><p>What separates teams is adoption: how many people use it, for which tasks, and whether it changes a number the business cares about.</p></div>
</div></section>

${raceLap(2, 'smoke', 'Wheelspin', 'Lots of noise. Very little traction.', { full: true })}
<section class="ar2 ar3-ch"><div class="wrap ar3-split">
  <div><p class="ar2-k rv">Wheelspin</p><h2 class="ar2-h rv" style="--d:1">Most AI programmes spin their wheels.</h2></div>
  <div class="ar3-copy rv" style="--d:2"><p>Licences go unused after the first month. Pilots never leave the pilot. People try a tool once, feel slower, and go back to the old way.</p><p>The technology is rarely what fails. The first use takes too much effort, nobody trusts the output, the win is invisible, and nobody wants to be the person whose AI mistake gets noticed.</p></div>
</div></section>

${raceLap(3, 'front', 'The finish', 'Brake late. Land the decision.', { full: true })}
<section class="ar2"><div class="wrap">
  <div class="ar2-head"><div><p class="ar2-k rv">Race plan</p><h2 class="ar2-h rv" style="--d:1">How we help you win the race</h2></div><a class="ar2-pill rv" href="/contact/">Book a call<span aria-hidden="true">›</span></a></div>
  <div class="ar3-feat rv"><img src="/assets/img/race/rc-start-1280.webp" alt="" loading="lazy" decoding="async"><div class="ar3-feat-in">
    <div class="ar3-feat-l"><p class="ar3-tag">Behavioural science, applied to AI</p><p class="ar3-lede">We decide where AI should speed things up, then build the tools, workflows and content that make the new way the easy way.</p></div>
    <ul class="ar3-steps">
      ${step('Find', 'Where time, effort and decisions go today, and which work AI should speed up.')}
      ${step('Frame', 'One behaviour to change first, such as weekly use in one team, with a baseline.')}
      ${step('Make', 'A first use that takes seconds: the workflow, the tool, the prompts, the training film.')}
      ${step('Move', 'Adoption measured every week, friction removed, and what works scaled to the next team.')}
    </ul>
  </div></div>
</div></section>

<section class="ar2"><div class="wrap">
  <div class="ar2-head"><div><p class="ar2-k rv">Pit crew</p><h2 class="ar2-h rv" style="--d:1">What we do for you</h2></div></div>
  <ul class="ar3-rows">
    ${row('AI adoption audit', 'Where AI fits, where it does not, and what stops your people using it.', '/services/consulting/', 'Consulting')}
    ${row('Workflow and tool build', 'Internal tools, assistants and automations built around how your teams already work.', '/services/software-development/', 'Software development')}
    ${row('Enablement content', 'Short films, guides and launch campaigns that make the first use feel safe and worth it.', '/services/video-creation/', 'Video creation')}
    ${row('Adoption measurement', 'A weekly view of who uses what, and which numbers moved because of it.', '/contact/', 'Talk to us')}
  </ul>
</div></section>

<section class="ar2 ar3-read"><div class="wrap">
  <div class="ar2-head"><div><p class="ar2-k rv">Further reading</p><h2 class="ar2-h rv" style="--d:1">From our thinking</h2></div><a class="ar2-pill rv" href="/thinking/">All articles<span aria-hidden="true">›</span></a></div>
  <div class="bl-grid ar3-cards">${rd.map(a => `<div class="bl-card"><article><a class="bl-a" href="/thinking/${a.slug}/"><div class="bl-im"><img src="${a.image}" alt="${esc(a.imageAlt || a.title)}" loading="lazy"></div><div class="bl-tx"><div class="bl-m"><span>${esc(a.topic)}</span><i aria-hidden="true"></i><time datetime="${a.date}">${fmt(a.date)}</time><i aria-hidden="true"></i><span>${a.read} min read</span></div><h3 class="bl-t">${esc(a.title)}</h3><p class="bl-p">${esc(a.lede)}</p></div></a></article><span class="vl" aria-hidden="true"></span></div>`).join('')}</div>
</div></section>

<section class="ar2 ar2-end"><div class="ar2-flag" aria-hidden="true"></div><div class="wrap">
  <div class="ar2-lights rv" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
  <h2 class="ar2-eh rv" style="--d:1">Where are you on the grid?</h2>
  <p class="ar2-es rv" style="--d:2">Tell us which tools you have, who is meant to use them and what should have changed by now. We will tell you where the race is being lost.</p>
  <div class="ar2-ctas ar2-ctas-c rv" style="--d:3"><a class="btn" href="/contact/">Book a call <span aria-hidden="true">→</span></a><a class="ar2-chk" href="/check/">Take the 2-minute hesitation check<span aria-hidden="true">›</span></a></div>
</div></section>
<div class="rails" aria-hidden="true"></div>`;
  return page({ title: 'The AI adoption race', desc: 'Every company can buy the same AI. The winners change behaviour. How Cognexa helps teams adopt AI: find, frame, make and move.', path: '/ai-adoption-race/', active: 'race', body, crumbs: [['The AI adoption race', '/ai-adoption-race/']] });
}

/* Houston: the second Cognexa film, on its own page (the homepage keeps the brand film) */
const HOUSTON_LINES = [
  ['Narrator', 'In 1969, mankind landed on the moon...'], ['Narrator', 'with less computing power than your phone.'],
  ['Cognexa', 'And you still can’t get a stranger to press buy.'], ['Narrator', 'Houston.'], ['Narrator', 'We have a conversion problem.'],
  ['Mission control', 'Copy that, Houston.'], ['Mission control', 'It’s you.'], ['Narrator', 'This is your marketing.'],
  ['Cognexa', 'This is your marketing... on AI.'], ['Narrator', 'Observe. The customer.'], ['Narrator', 'One tap from checkout.'],
  ['Cognexa', '[bleep] dead.'], ['Mission control', 'Uh... we’ve lost him.'], ['Agency', 'Brand awareness is up!'],
  ['Cognexa', 'Translation: nothing happened.'], ['Cognexa', 'People don’t buy the best product.'], ['Cognexa', 'They buy the safest yes.'],
  ['Cognexa', 'Your AI knows what they clicked.'], ['Cognexa', 'Not why they left.'], ['Cognexa', 'We find out why.'],
  ['Cognexa', 'AI is done. Marketing is done.'], ['Cognexa', 'People aren’t.'], ['Narrator', 'This has been a public service announcement.']];
export function houstonFilm() {
  const body = `<section class="flm flm-pg" id="film" aria-labelledby="flm-h">
  <div class="wrap flm-in">
    <header class="flm-top flm-top2">
      <p class="flm-k" data-rv>A Cognexa film</p>
      <h1 id="flm-h" class="flm-h" data-rv>Houston, we have a conversion problem. <span class="flm-g">59 seconds on why customers stall.</span></h1>
    </header>
    <div class="flm-stage" data-rv>
      <button class="flm-card" type="button" data-flm-open aria-label="Play Houston, we have a conversion problem, 59 seconds, with sound. Contains strong language, bleeped.">
        <video class="flm-loop" muted loop playsinline preload="none" aria-hidden="true" data-src="/assets/video/houston-loop.mp4"></video>
        <picture class="flm-still">
          <source media="(max-width:760px)" srcset="/assets/img/houston-poster-960.webp">
          <img src="/assets/img/houston-poster.webp" alt="" width="1920" height="1080" fetchpriority="high" decoding="async">
        </picture>
        <span class="flm-shade" aria-hidden="true"></span>
        <span class="flm-play" aria-hidden="true"><span class="flm-glass"><i></i></span><span class="flm-play-l"><b>Watch the film</b><small>0:59 · sound on · strong language, bleeped</small></span></span>
      </button>
      <p class="flm-cr">Archive footage courtesy of NASA, which does not endorse Cognexa. Voices are AI-generated.</p>
    </div>
  </div>
</section>

<div class="flm-modal" role="dialog" aria-modal="true" aria-label="Houston, we have a conversion problem" hidden>
  <div class="flm-backdrop" data-flm-close></div>
  <div class="flm-player hst-sq">
    <video class="flm-v" playsinline controls controlslist="nodownload" preload="none"
           poster="/assets/img/houston-square.webp"
           data-src="/assets/video/cognexa-houston-1080.mp4" data-src-sm="/assets/video/cognexa-houston-720.mp4">
      <track kind="captions" src="/assets/video/cognexa-houston.vtt" srclang="en" label="English">
    </video>
  </div>
  <button class="flm-x" type="button" data-flm-close aria-label="Close the film"><span></span><span></span></button>
</div>

<section class="hst" aria-labelledby="hst-h">
  <div class="wrap hst-in">
    <div class="hst-why">
      <h2 id="hst-h" class="rv">Why we made it</h2>
      <p class="rv" style="--d:1">We landed people on the moon in 1969. Today a stranger still won’t press buy. Most marketing measures what people clicked. It rarely asks why they stopped.</p>
      <p class="rv" style="--d:2">That moment is the work we do. We find where your customers hesitate, then design and build the fix.</p>
      <div class="ctas rv" style="--d:3"><a class="btn btn-ink" href="/contact/">${CTA} ${arr}</a><a class="link" href="/check/">Take the 2-minute hesitation check</a></div>
    </div>
    <div class="hst-tx">
      <h2 class="rv">Transcript</h2>
      <ol class="hst-lines">${HOUSTON_LINES.map(([w, l]) => `<li><span>${esc(w)}</span>${esc(l)}</li>`).join('')}</ol>
      <p class="hst-note">Strong language is bleeped. Archive footage courtesy of NASA, which does not endorse Cognexa. Voices are AI-generated with ElevenLabs.</p>
    </div>
  </div>
</section>
<script defer src="/assets/js/film.js?v=2"></script>`;
  const schema = [{ '@context': 'https://schema.org', '@type': 'VideoObject', name: 'Houston, we have a conversion problem', description: 'A 59-second Cognexa film about the moment customers hesitate before they buy.', thumbnailUrl: `${SITE.url}/assets/img/houston-poster.webp`, uploadDate: '2026-12-12', duration: 'PT59S', contentUrl: `${SITE.url}/assets/video/cognexa-houston-1080.mp4`, publisher: { '@id': SITE.url + '/#org' } }];
  return page({ title: 'Houston, we have a conversion problem', desc: 'A 59-second Cognexa film on why customers stall one tap from checkout, with NASA archive footage. Watch it, then read the transcript.', path: '/films/houston/', body, schema, ogImage: '/assets/img/houston-poster.webp', crumbs: [['Houston, we have a conversion problem', '/films/houston/']] });
}
