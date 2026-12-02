import { raceLap } from './home.mjs';
import { img, esc, arr, withArr, page, SITE , CTA, CTA_SUB, IND, SETTINGS, videoBlock, mark, fpos } from './lib.mjs';
import { ARTICLES, relatedCards } from './articles.mjs';
import { homeMoved, partnerStrip } from './home.mjs';

const pad2 = (n) => String(n).padStart(2, '0');
const tagCls = ['tag-amber', 'tag-blue', 'tag-blue', 'tag-rust', 'tag-amber'];

/* ======================= SERVICES HUB ======================= */
const DISC = [
  { sys: 'growth', n: '01', title: 'Turn attention into commercial movement.', label: 'SYSTEM 01  /  GROWTH', bg: 'bg-paper', alt: false, items: [
    ['digital-marketing', '139:44', 'Digital Marketing', 'Every channel, sequenced to build trust before the ask.', 'Where is confidence being lost?', ['SEO', 'GEO & AEO', 'Content Marketing']],
    ['paid-media', '139:74', 'Ads (Paid Media)', 'Paid reach that matches the message to the moment.', 'Is this the right audience, or just more of it?', ['Search Ads', 'Social Ads', 'Retargeting']],
    ['video-creation', '139:104', 'Video Creation', 'Story-led film built for attention.', 'What should someone feel before they act?', ['Brand Films', 'Explainer Videos', 'Social Video']]] },
  { sys: 'experience', n: '02', title: 'Design around how people decide.', label: 'SYSTEM 02  /  EXPERIENCE', bg: 'bg-paper2', alt: true, items: [
    ['ux-design', '139:143', 'Web Design & UX', 'Interfaces shaped around attention, memory and choice.', 'Which decision should become easier?', ['UX Audits', 'Landing Pages', 'Design Systems']],
    ['web-development', '139:173', 'Web Development', 'Fast, reliable builds that remove friction between intent and action.', 'What is slowing the decision down?', ['Custom Websites', 'E-commerce', 'Performance']],
    ['corporate-films', '139:203', 'Corporate Films', 'Long-form narrative that earns authority and trust.', 'What must someone believe to say yes?', ['Documentaries', 'Interviews', 'Investor Reports']]] },
  { sys: 'transformation', n: '03', title: 'Apply technology where it creates advantage.', label: 'SYSTEM 03  /  TRANSFORMATION', bg: 'bg-paper', alt: false, items: [
    ['consulting', '139:242', 'Consulting', 'Insight turned into a prioritised plan.', 'What is actually driving the outcome?', ['Growth Strategy', 'Journey Mapping', 'Pricing']],
    ['software-development', '139:272', 'Software Development', 'Products and tools built around real decisions.', 'What behaviour will the new system create?', ['Custom SaaS', 'Mobile Apps', 'AI / ML']]] },
];

export function hub() {
  let disc = 0;
  const hero = `<section class="ohero hub-hero" aria-labelledby="hh">
  <div class="wrap">
    <p class="crumb mono">SERVICES</p>
    <p class="mono c-grey" style="position:absolute;top:48px;right:var(--pad)">HOW A DECISION GETS MADE</p>
    <div class="copy">
      <h1 id="hh"><span class="k rv" style="display:block">The service comes second.</span><span class="t rv" style="--d:1"><span>We start with the</span><span class="c-amber">behaviour.</span></span></h1>
      <p class="s rv" style="--d:2">Strategy, design, technology and film, each shaped by how people actually decide.</p>
      <div class="ctas rv" style="--d:3"><a class="btn" href="/contact/">${CTA} ${arr}</a><a class="link" href="#questions">How we investigate</a></div>
      <nav class="svc-jump rv" style="--d:4" aria-label="Our services"><p>Our services</p><div>${DISC.flatMap(d => d.items).map(([sl, , n]) => `<a href="/services/${sl}/">${n}</a>`).join('')}</div></nav>
    </div>
    <div class="ophoto io">
      <img class="par" data-par="0.05" src="/assets/img/svc-hero.webp" style="${fpos('/assets/img/svc-hero.webp')}" alt="A man in a café weighing up the menu before ordering" fetchpriority="high">
      ${mark('/assets/img/svc-hero.webp', 'Which one? the menu', 'tag-amber')}
    </div>
    <div class="opath io" style="--n:5;--pw:640px">
      <div class="track">${[['01  /  TRIGGER', 'what prompts the moment'], ['02  /  CONTEXT', 'where & who with'], ['03  /  BIAS', 'what tips the weight'], ['04  /  FRICTION', 'what slows it'], ['05  /  CHOICE', 'what they do']].map(([b, s], i) => `<div class="node${i === 4 ? ' end' : ''}" style="--i:${i}"><b>${b}</b><small>${s}</small></div>`).join('')}</div>
      <p class="foot">SAME DECISION. DIFFERENT CONTEXT.</p>
      <div class="legend"><span><i class="d"></i>DECISION OBSERVED</span><span><i class="l"></i>SIGNAL</span><span><i class="r"></i>CONTEXT SHAPES IT</span></div>
    </div>
  </div>
</section>`;

  const framing = `<section class="sec bg-ink"><div class="wrap" style="display:grid;grid-template-columns:minmax(0,656px) minmax(0,560px);justify-content:space-between;gap:56px 96px" data-grid="framing">
  <div><p class="rv" style="font-size:clamp(34px,3.6vw,52px);line-height:1.1;color:var(--grey)">Behaviour is the diagnosis.</p><h2 class="rv t-display" style="--d:1;font-size:clamp(60px,7.5vw,108px);margin-top:10px">The services are <span class="c-bluel">the intervention.</span></h2></div>
  <div class="io">
    <div class="hub-stats">${[[3, 'SYSTEMS'], [8, 'DISCIPLINES'], [64, 'SERVICES']].map(([n, l]) => `<div><b data-count="${n}">${n}</b><span>${l}</span></div>`).join('')}</div>
    <div class="probsel"><p class="mono-s c-grey">Start from your problem</p>${[['People arrive but do not buy or sign up', 'ux-design', 'Web Design and UX'], ['Ad spend rises, results do not', 'paid-media', 'Ads (Paid Media)'], ['Nobody is sure what to fix first', 'consulting', 'Consulting'], ['A new tool or system is not being adopted', 'software-development', 'Software Development'], ['People do not understand or remember us', 'video-creation', 'Video Creation']].map(([t, sl, n]) => `<a href="/services/${sl}/"><span>${t}</span><b>${n} ${arr}</b></a>`).join('')}<a href="/check/" class="alt"><span>Not sure? Take the 2-minute hesitation check</span><b>${arr}</b></a></div>
  </div>
</div></section>`;

  const systems = DISC.map(S => `<section class="sec-m ${S.bg}" id="${S.sys}" style="scroll-margin-top:80px"><div class="wrap">
  <div class="sys-h"><div><p class="lbl rv"><i></i>${S.label}</p><h2 class="rv" style="--d:1">${esc(S.title)}</h2></div><span class="ghost" aria-hidden="true">${S.n}</span></div>
  <div class="discs">${S.items.map(([slug, im, n, d, q, tags], i) => { disc++; return `<article class="disc${S.alt ? ' alt' : ''} rv" style="--d:${i}">
    <div class="ph"><img src="${img(im)}" alt="" loading="lazy"><span class="cnt">08 SERVICES</span></div>
    <div class="bd"><p class="k">DISCIPLINE ${pad2(disc)}</p><h3>${esc(n)}</h3><p>${esc(d)}</p><hr><div><span class="chip">We also ask:</span><p class="aq">${esc(q)}</p></div>
    <div class="tags">${tags.map(t => `<span>${esc(t)}</span>`).join('')}<span class="more">+5</span></div>
    <a class="link" href="/services/${slug}/">Explore ${esc(n)} ${arr}</a></div></article>`; }).join('')}
    ${S.sys === 'transformation' ? `<aside class="lnote rv" style="--d:2"><div><i></i><p class="k">ONE LAYER, EVERY SERVICE</p><p>Behavioural science runs across all three as an additional way of seeing the problem.</p></div></aside>` : ''}
  </div>
</div></section>`).join('\n');

  const fq = [['140:46', 'SIGNAL', 'What changed, or isn’t changing?'], ['140:58', 'SYSTEM', 'Where is it happening?'], ['140:70', 'BEHAVIOUR', 'What are people actually doing?', 1], ['140:83', 'CONTEXT', 'What is shaping that behaviour?'], ['140:102', 'EVIDENCE', 'What supports the hypothesis?']];
  const questions = `<section class="sec bg-black" id="questions"><div class="wrap">
  <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:32px;flex-wrap:wrap"><h2><span class="rv" style="display:block;font-size:clamp(36px,3.9vw,56px);line-height:1.1">Different services.</span><span class="rv t-display c-bluel" style="--d:1;display:block;font-size:clamp(56px,7.2vw,104px);line-height:1">The same first questions.</span></h2></div>
  <div class="fq" style="margin-top:80px">${fq.map(([im, k, h, on], i) => `<div class="rv" style="--d:${i}"><div class="tl"><i${on ? ' class="on"' : ''}></i><s></s></div><div class="crop rv-img"><img src="${img(im)}" alt="" loading="lazy"></div><span class="lb${on ? ' on' : ''}">${pad2(i + 1)}  /  ${k}</span><h3>${esc(h)}</h3></div>`).join('')}</div>
</div></section>`;

  const rows = [['ONE', [4]], ['THREE', [1, 2, 6]]];
  const scale = `<section class="sec bg-ink"><div class="wrap" style="display:grid;grid-template-columns:minmax(0,676px) minmax(0,540px);justify-content:space-between;gap:56px 96px;align-items:center" data-grid="scale">
  <h2 class="t-display rv" style="font-size:clamp(52px,6.4vw,92px)">Some briefs need<br>one service.<br>Some need three.<br><span class="c-amberl">We’ll tell you which.</span></h2>
  <div class="scope-sel io" aria-label="Scope: one discipline, three disciplines, or decided after the diagnosis">
    ${rows.map(([l, on]) => `<div class="srow"><span class="rl">${l}</span>${Array.from({ length: 8 }, (_, i) => `<b class="${on.includes(i + 1) ? 'on' : ''}" style="--i:${i}">${pad2(i + 1)}</b>`).join('')}</div>`).join('')}
    <div class="srow"><span class="rl">AFTER THE DIAGNOSIS</span>${Array.from({ length: 8 }, (_, i) => `<b class="q">?</b>`).join('')}</div>
  </div>
</div></section>`;

  const angles = `<section class="sec-m bg-paper"><div class="wrap">
  <p class="mono c-muted rv">Behavioural angles</p><h2 class="h-sec rv" style="--d:1;margin-top:16px;font-size:clamp(44px,5.3vw,76px)">Two ways to read<br><span style="color:var(--muted-2)">the same problem.</span></h2>
  <div class="angles" style="margin-top:56px">
    ${[['273:40', 'The data view', 'What the numbers show.', ['Where people hesitate, drop off or come back.', 'Which step carries the most friction.', 'What the behaviour says.']], ['273:54', 'The brand view', 'What the brand signals.', ['How it looks, sounds and feels at the moment of choice.', 'Whether trust is built or lost on the page.', 'What the message promises against what the page delivers.']]].map(([im, h, s, li], i) => `<article class="angle rv" style="--d:${i}"><div class="im"><img src="${img(im)}" alt="" loading="lazy"></div><h3>${h}</h3><p class="sub">${s}</p><ul>${li.map(x => `<li>${esc(x)}</li>`).join('')}</ul></article>`).join('')}
  </div>
  <p class="serif rv" style="font-size:40px;line-height:46px;margin-top:56px">We read both before we recommend anything.</p>
</div></section>`;

  const chips = ['All', 'Digital Marketing', 'Consulting', 'Web Development', 'Software', 'Web Design & UX', 'Video', 'Ads', 'Corporate Films'];
  const pcases = [['273:122', 'D2C RETAIL  /  DIGITAL MARKETING', 'Intent-led search rebuilt', '+41%', 'organic leads', 'Digital Marketing|Ads'], ['273:130', 'SAAS  /  WEB DESIGN AND UX', 'Sign-up flow redesigned', '+21%', 'sign-up completion', 'Web Design & UX|Web Development'], ['273:138', 'FINTECH  /  SOFTWARE DEVELOPMENT', 'Onboarding steps halved', '+26%', 'completion rate', 'Software|Consulting']];
  const cases = `<section class="sec-m bg-ink" id="cases"><div class="wrap">
  <p class="mono c-grey2 rv">Deliverables and case studies</p><h2 class="h-sec rv" style="--d:1;margin-top:16px;font-size:clamp(44px,5.3vw,76px)">What you receive.<br><span class="c-grey2">How it is measured.</span></h2>
  <div class="fchips rv" style="margin-top:56px" data-group data-filter=".pcase" role="group" aria-label="Filter proof by service">${chips.map((c, i) => `<button class="fchip" aria-pressed="${i === 0}">${esc(c)}</button>`).join('')}</div>
  <div class="dv">
    <div class="rv"><p class="k">WHAT YOU RECEIVE</p><ul class="rlist">${['Behavioural audit', 'Journey and friction map', 'Prioritised roadmap', 'Messaging and page structure', 'Design system and prototypes', 'Build and quality assurance', 'Campaign and media plan', 'Measurement dashboard'].map((t, i) => `<li><small>${pad2(i + 1)}</small>${t}</li>`).join('')}</ul></div>
    <div class="rv" style="--d:1"><p class="k">PROOF, FILTERED BY SERVICE</p>${pcases.map(([im, k, h, n, m, tags]) => `<article class="pcase" data-tags="${esc(tags)}"><img src="${img(im)}" alt="" loading="lazy"><div><p class="k" style="color:var(--grey-2)">${esc(k)}</p><h3>${esc(h)}</h3><div class="mz"><span>Measured by</span><b>${m}</b></div></div></article>`).join('')}</div>
  </div>
  <p class="note2 on-dark">Example engagements. Each one agrees a single behaviour and its baseline before work starts.</p>
</div></section>`;

  const pricing = `<section class="sec-m bg-paper3"><div class="wrap">
  <p class="mono c-muted rv">Pricing and questions</p><h2 class="h-sec rv" style="--d:1;margin-top:16px;font-size:clamp(44px,5.3vw,76px)">Know the range<br><span style="color:var(--muted-2)">before the call.</span></h2>
  <div class="prices" style="margin-top:56px">${[['SPRINT', '$8k to $20k', 'Audit and roadmap in 2 to 3 weeks.'], ['PROJECT', '$25k to $120k', 'Build and launch in 2 to 4 months.'], ['RETAINER', '$6k to $20k a month', 'Ongoing work with monthly reviews.']].map(([k, b, p], i) => `<div class="price rv${i === 1 ? ' feat' : ''}" style="--d:${i}"><p class="k">${k}</p><b>${b}</b><p>${p}</p></div>`).join('')}</div>
  <div class="faq">${[['How soon will we see movement?', 'Early signals show in 4 to 8 weeks. Compounding gains follow.'], ['Can you work with our team and tools?', 'Yes. We fit into your stack and reporting rhythm.'], ['What does scope look like?', 'One clear behaviour per phase, with outcomes agreed before we start.'], ['How do you handle security and privacy?', 'We sign an NDA before any data is shared and work within your security and privacy policies.']].map(([q, a], i) => `<details class="rv" style="--d:${i}"><summary>${q}<i aria-hidden="true">+</i></summary><div class="ans"><p>${a}</p></div></details>`).join('')}</div>
  <p class="note" style="color:var(--muted-2)">Indicative ranges. Scope and price are confirmed in writing after the fit call.</p>
</div></section>`;

  const cta = `<section class="empty-cta"><img class="par" data-par="0.06" src="${img('140:172')}" alt="" loading="lazy"><span class="anno">Where do we start?</span>
  <div class="wrap in"><p class="mono c-grey rv">Begin here</p><h2 class="rv" style="--d:1">Not sure what<br><span class="c-bluel">you need?</span></h2><p class="s1 rv" style="--d:2">Good. That usually means the brief needs a second look.</p><p class="s2 rv" style="--d:3">Bring us the problem as you see it. We’ll start with the questions it may have missed.</p><a class="btn rv" style="--d:4" href="/contact/">${CTA} ${arr}</a></div></section>`;

  return page({ title: 'Services', desc: 'Strategy, design, technology and film, each shaped by how people actually decide. Three systems, eight disciplines, 64 services.', path: '/services/', active: 'services', body: [hero, framing, systems, questions, scale, angles, cases, pricing, cta].join('\n') });
}

/* ======================= ABOUT ======================= */
const ABOUT_FAQ = [['What is Cognexa?', 'Cognexa (Cognexa Digital) is one of the world’s first behaviour-led consumer insights consultancies, and an agency that builds what it finds. Since 2020 it has worked with 600+ clients from offices in London and Bangalore.'], ['What does behaviour-led mean?', 'We start from psychology and behavioural science: how people notice, trust and decide. We find the moment a customer hesitates, then design the strategy, experience, content and technology that removes the doubt.'], ['Who founded Cognexa?', 'Hari Bala Krishnan P, a psychologist and behavioural strategist; Akshay Krishnan, who leads narrative, content and growth; and Hari Krishnan, who leads technology and digital systems.'], ['What services does Cognexa offer?', 'Behavioural consulting, digital marketing, paid media, web design and UX, web and software development, video creation and corporate films. Every service is shaped by behavioural research first.'], ['Where is Cognexa based?', 'London, United Kingdom and Bangalore, India, working with clients worldwide.'], ['How do we start working with Cognexa?', 'Book a 15-minute fit call at cognexadigital.com/contact. Bring the brief as you see it, and we will tell you what may sit behind it.']];
export function about() {
  const body = `
<link rel="stylesheet" href="/assets/css/hero3d.css?v=8">
<section class="g3 ab-page" id="g3" data-under aria-label="About Cognexa">
  <div class="g3-stage">
    <canvas id="g3-canvas" aria-hidden="true"></canvas>
    <div class="g3-shade"></div>
    <div class="g3-labels" id="g3-labels" aria-hidden="true"></div>
    <div class="g3-copy">
      <div class="g3-panel is-on" id="g3-p1">
        <h1 id="hh">Every decision has a reason. We find it.</h1>
        <div class="g3-book"><a class="g3-cta" href="/contact/">Book a call <span aria-hidden="true">→</span></a><span class="g3-with">with the Head of Behavioural Science, Cognexa</span></div>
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
        <h2>Technology does half the work. People decide the rest.</h2>
        <p>600+ clients around the world since 2020.</p>
        <div class="g3-book"><a class="g3-cta" href="/contact/">Book a call <span aria-hidden="true">→</span></a><span class="g3-with">with the Head of Behavioural Science, Cognexa</span></div>
      </div>
    </div>
  </div>
</section>
<script defer src="/assets/js/vendor/three.min.js?v=r128"></script>
<script defer src="/assets/js/hero3d.js?v=10"></script>

<section class="sec bg-black" id="founders"><div class="wrap">
  <p class="secl c-grey rv">THE FOUNDERS</p>
  <h2 class="h-sec rv" style="--d:1;margin-top:20px;font-size:clamp(52px,6.1vw,88px)">A psychologist, a storyteller<br>and an engineer.</h2>
  <div class="founders" style="margin-top:72px">
    ${[['238:41', 'Hari Bala Krishnan P', '01  /  BEHAVIOUR', 'BEHAVIOURAL STRATEGY & EXPERIENCE', 'tag-amber', 'c-amber', 'A psychologist and behavioural strategist who has worked with brands across Europe and the United States on behaviour-led interventions.', 'https://www.linkedin.com/in/haricv/'],
       ['238:54', 'Akshay Krishnan', '02  /  NARRATIVE', 'NARRATIVE, CONTENT & GROWTH', 'tag-paper', 'c-paper', 'Leads narrative, content and growth: brand strategy, narrative systems, content ecosystems and growth campaigns.', 'https://www.linkedin.com/in/akshay-g-krishnan-1bb62528b/'],
       ['238:67', 'Hari Krishnan', '03  /  TECHNOLOGY', 'TECHNOLOGY & DIGITAL SYSTEMS', 'tag-grey', 'c-grey', 'Leads technology and digital systems: web platforms, product engineering, AI automation and systems integration.', '']].map(([im, n, t, r, tc, rc, p, li], i) => `<article class="founder rv" style="--d:${i}"><div class="pt"><img src="${img(im)}" alt="Portrait of ${esc(n)}" loading="lazy"><div class="ov"><span class="tag ${tc}" style="font-size:11px">${t}</span><h3>${esc(n)}</h3><p class="r ${rc}">${esc(r)}</p></div></div><p>${esc(p)}</p>${li ? `<a class="founder-li" href="${li}" target="_blank" rel="noopener me" aria-label="${esc(n)} on LinkedIn">in</a>` : ''}</article>`).join('')}
  </div>
  ${videoBlock(SETTINGS.foundersVideo, { label: 'Meet the founders' })}
  
</div></section>

<section class="sec-m bg-black ab-brief" aria-labelledby="ab-bh"><div class="wrap">
  <h2 id="ab-bh" class="ab-bh rv">The request is rarely the real problem.</h2>
  <div class="ab-bl">${[['“We need more leads.”', 'Often a trust problem.'], ['“We need a better digital experience.”', 'Often a clarity problem.'], ['“We need AI automation.”', 'Often an adoption problem.']].map(([q, r], i) => `<div class="ab-br rv" style="--d:${i}"><p class="ab-bq">${q}</p><p class="ab-ba">${r}</p></div>`).join('')}</div>
  <a class="ab-bm rv" href="/services/">See what we do ${arr}</a>
</div></section>

<section class="sec-m bg-paper"><div class="wrap">
  <p class="secl c-muted rv">FOUNDER PERSPECTIVE</p><h2 class="h-sec-s rv" style="--d:1;margin-top:18px">On AI and human behaviour</h2>
  <blockquote class="quote rv" style="margin-top:56px"><p>“If anything, those questions become more important when technology moves faster than behaviour.”</p><cite>HARI BALA KRISHNAN P&nbsp;&nbsp;/&nbsp;&nbsp;CO-FOUNDER</cite></blockquote>
  <p class="rv" style="font-size:18px;line-height:28px;color:var(--muted-2);margin-top:56px">AI lowers the cost of producing and automating. It does not settle questions of trust, judgment, motivation and adoption.</p>
</div></section>

${homeMoved(['CLIENTS']).replace(/<h2 id="cl-h"[^>]*>[\s\S]*?<\/h2>/, '<h2 id="cl-h" class="rv" style="--d:1">Teams we have worked with</h2>')}
${homeMoved(['COLOUR-BLOCK FILM'])}
<section class="sec-m bg-paper" aria-labelledby="abfaq-h"><div class="wrap">
  <p class="secl c-muted rv">Questions</p><h2 id="abfaq-h" class="h-sec-s rv" style="--d:1;margin-top:18px">Cognexa, in plain answers</h2>
  <div class="faq" style="margin-top:48px">${ABOUT_FAQ.map(([q, a], i) => `<details class="rv" style="--d:${i}"><summary>${esc(q)}<i aria-hidden="true">+</i></summary><div class="ans"><p>${esc(a)}</p></div></details>`).join('')}</div>
</div></section>
<section class="sec-m bg-ink" id="contact"><div class="wrap">
  <h2 class="rv t-display" style="font-size:clamp(44px,5vw,72px);line-height:1.05">Tell us what you are trying to change.</h2>
  <p class="rv" style="font-size:20px;margin-top:20px;color:var(--grey)">A founder reads every message and replies within one working day.</p>
  <form class="aform rv" style="margin-top:24px" name="about-contact" method="POST" data-netlify="true" netlify-honeypot="bot-field" action="/thanks/">
    <input type="hidden" name="form-name" value="about-contact"><input type="hidden" name="referrer" value=""><p hidden><label>Don’t fill this out: <input name="bot-field"></label></p>
    <label class="sr-only" for="a-n">Name</label><input id="a-n" name="name" placeholder="Name" required autocomplete="name">
    <label class="sr-only" for="a-e">Email</label><input id="a-e" name="email" type="email" placeholder="Email" required autocomplete="email">
    <label class="sr-only" for="a-o">Organisation</label><input id="a-o" name="organisation" placeholder="Organisation (optional)" autocomplete="organization">
    <label class="sr-only" for="a-p">What problem are we solving?</label><input id="a-p" name="problem" placeholder="What problem are we solving?" required>
    <button class="btn" type="submit" style="grid-column:1/-1;justify-self:start;margin-top:12px">Send my brief ${arr}</button>
  </form>
  <div class="form-ok" role="status">Thank you. We have your note and will be in touch within one working day.</div>
  <div class="offices rv" style="margin-top:24px"><div><small>LONDON, UK</small><span class="addr">128 City Road, London EC1V 2NX</span><a href="tel:${SITE.telUK}">${SITE.phoneUK}</a></div><div><small>BANGALORE, INDIA</small><a href="tel:${SITE.telIN}">${SITE.phoneIN}</a></div><div><small>ONLINE</small><a href="/contact/">cognexadigital.com</a></div></div>
</div></section>`;
  return page({ title: 'About', desc: 'Cognexa Digital: strategy, design, growth and technology shaped by applied behavioural science. Meet the founders.', path: '/about/', active: 'about', body, schema: [
    { '@type': 'Organization', '@id': SITE.url + '/#org', name: 'Cognexa', legalName: 'Cognexa Digital', url: SITE.url, sameAs: ['https://www.linkedin.com/company/cognexa-digital/'], foundingDate: '2020', description: 'One of the world’s first behaviour-led consumer insights consultancies, and an agency that builds what it finds. Six years, 600+ clients.', founder: [{ '@id': SITE.url + '/about/#hari-bala-krishnan' }, { '@id': SITE.url + '/about/#akshay-krishnan' }, { '@id': SITE.url + '/about/#hari-krishnan' }] },
    { '@type': 'Person', '@id': SITE.url + '/about/#hari-bala-krishnan', name: 'Hari Bala Krishnan P', jobTitle: 'Co-founder, Behavioural Strategy and Experience', description: 'Psychologist and behavioural strategist who has worked with brands across Europe and the United States on behaviour-led interventions.', url: SITE.url + '/about/', knowsAbout: ['Psychology', 'Behavioural science', 'Consumer behaviour', 'Behavioural strategy', 'Customer experience'], worksFor: { '@id': SITE.url + '/#org' }, sameAs: ['https://www.linkedin.com/in/haricv/'] },
    { '@type': 'Person', '@id': SITE.url + '/about/#akshay-krishnan', name: 'Akshay Krishnan', alternateName: 'Akshay G Krishnan', jobTitle: 'Co-founder, Narrative, Content and Growth', description: 'Leads brand strategy, narrative systems, content ecosystems and growth campaigns.', url: SITE.url + '/about/', knowsAbout: ['Brand strategy', 'Content strategy', 'Narrative', 'Growth marketing'], worksFor: { '@id': SITE.url + '/#org' }, sameAs: ['https://www.linkedin.com/in/akshay-g-krishnan-1bb62528b/'] },
    { '@type': 'Person', '@id': SITE.url + '/about/#hari-krishnan', name: 'Hari Krishnan', jobTitle: 'Co-founder, Technology and Digital Systems', description: 'Leads web platforms, product engineering, AI automation and systems integration.', url: SITE.url + '/about/', knowsAbout: ['Web platforms', 'Product engineering', 'AI automation', 'Systems integration'], worksFor: { '@id': SITE.url + '/#org' } },
    { '@type': 'FAQPage', mainEntity: ABOUT_FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] });
}


/* ======================= CONTACT ======================= */
export function contact() {
  const body = `
<section class="sec-m bg-ink"><div class="wrap chero">
  <div><p class="mono c-amber rv">Book a conversation</p><h1 class="rv" style="--d:1;margin-top:28px"><span>Bring us the problem.</span><span class="c-amber">Bring us the brief too.</span></h1><p class="s rv" style="--d:2">Fifteen minutes. We may agree with the brief, take it apart, or find the real opportunity somewhere else. You leave with a clear next step either way.</p></div>
  <div class="c15 rv" style="--d:2"><p class="mono-s" style="color:#9ea1ad">In 15 minutes</p><ul>${['Your brief, as you see it.', 'Our first read of what may sit behind it.', 'A plain next step, even if it is not us.'].map((t, i) => `<li><b>${pad2(i + 1)}</b>${t}</li>`).join('')}</ul></div>
</div></section>

<section class="sec-m bg-paper" id="book"><div class="wrap">
  <p class="secl rv" style="color:#595957">01&nbsp;&nbsp;/&nbsp;&nbsp;BOOK</p><h2 class="h-sec-s rv" style="--d:1;margin-top:12px">Pick a time. Tell us the brief.</h2>
  <div class="bcols" style="margin-top:48px">
    <div class="bcard rv">
      <p class="k">STEP 1&nbsp;&nbsp;/&nbsp;&nbsp;CHOOSE A TIME</p>${SETTINGS.bookingUrl ? `<a class="live-cal" href="${esc(SETTINGS.bookingUrl)}" target="_blank" rel="noopener">See live availability and book instantly ${arr}</a>` : ''}
      <div class="tgl" data-group data-target="#f-office" data-tz="#tz" role="group" aria-label="Office">
        <button aria-pressed="true" data-value="London, UK" data-tz="Times shown in UK time (GMT)">London, UK</button>
        <button aria-pressed="false" data-value="Bangalore, India" data-tz="Times shown in India time (IST)">Bangalore, India</button>
      </div>
      <p class="tz" id="tz">Times shown in UK time (GMT)</p>
      <div class="days" id="days" data-group data-target="#f-day" role="group" aria-label="Day"></div>
      <div class="slots" data-group data-target="#f-time" role="group" aria-label="Time">${['10:00', '11:30', '13:00', '14:30', '16:00', '17:30'].map((t, i) => `<button aria-pressed="${i === 1}">${t}</button>`).join('')}</div>
      <p class="tz">Pick a preferred time. We confirm the slot by email within one working day.</p>
    </div>
    <div class="bcard rv" style="--d:1">
      <p class="k">STEP 2&nbsp;&nbsp;/&nbsp;&nbsp;TELL US THE BRIEF</p>
      <form class="bform" name="fit-call" method="POST" data-netlify="true" netlify-honeypot="bot-field" action="/thanks/">
        <input type="hidden" name="form-name" value="fit-call">
        <input type="hidden" name="referrer" value="">
        <p hidden><label>Don’t fill this out: <input name="bot-field"></label></p>
        <input type="hidden" name="office" id="f-office" value="London, UK">
        <input type="hidden" name="day" id="f-day" value="">
        <input type="hidden" name="time" id="f-time" value="11:30">
        <input type="hidden" name="area" id="f-area" value="Not sure">
        <input type="hidden" name="service" id="f-service" value="">
        <div class="two"><label>Name<input name="name" required autocomplete="name"></label><label>Work email<input name="email" type="email" required autocomplete="email"></label></div>
        <label>Organisation (optional)<input name="organisation" autocomplete="organization"></label>
        <label>The brief, as you see it <span style="font-weight:400;opacity:.7">(optional)</span><textarea name="brief" placeholder="What is happening, what you have tried, and what would count as a win."></textarea></label>
        <div class="bprompts" aria-label="Start from an example"><span class="mono-s">Start from an example</span>${['Traffic is steady but checkout completion is flat.', 'Demos happen, but deals stall at the committee.', 'We launched a new tool and teams are not using it.'].map(t => `<button type="button" data-prompt="${esc(t)}">${esc(t)}</button>`).join('')}</div>
        <div><span class="mono-s" style="color:#595957">Which area is closest?</span><div class="achips" data-group data-target="#f-area" role="group" aria-label="Area">${['Growth', 'Experience', 'Transformation', 'Not sure'].map(t => `<button type="button" aria-pressed="${t === 'Not sure'}">${t}</button>`).join('')}</div></div>
        <p class="fn">By booking, you agree to us contacting you about this call. See our <a href="/privacy/">privacy policy</a>.</p>
        <button class="btn" type="submit">Confirm my 15-min fit call ${arr}</button>
        <div class="who"><span class="faces">${[['238:41', 'Hari Bala Krishnan P'], ['238:54', 'Akshay Krishnan'], ['238:67', 'Hari Krishnan']].map(([id, n]) => `<img src="${img(id)}" alt="${n}" width="40" height="40" loading="lazy">`).join('')}</span><p><b>You speak with one of the three founders.</b> ${CTA_SUB.split('. ')[0]}. No pitch deck, no obligation.</p></div>
      </form>
      <div class="form-ok" role="status"><p class="serif" style="font-size:36px;line-height:1.1">Thank you.</p><p style="margin-top:10px">Your fit call request is in. We’ll confirm the slot by email within one working day.</p></div>
    </div>
  </div>
</div></section>

<section class="sec-m bg-ink"><div class="wrap">
  <p class="secl rv" style="color:#9ea1ad">02&nbsp;&nbsp;/&nbsp;&nbsp;OFFICES</p><h2 class="h-sec rv" style="--d:1;margin-top:12px;font-size:clamp(48px,5.5vw,80px)">Two cities. One conversation.</h2>
  <div class="ocards" style="margin-top:48px">
    <div class="ocard rv"><small>LONDON, UK</small><span class="addr">128 City Road, London EC1V 2NX</span><a href="tel:${SITE.telUK}">${SITE.phoneUK}</a><small>UK time (GMT)</small></div>
    <div class="ocard rv" style="--d:1"><small>BANGALORE, INDIA</small><a href="tel:${SITE.telIN}">${SITE.phoneIN}</a><small>India time (IST)</small></div>
    <div class="ocard rv" style="--d:2"><small>ONLINE</small><a href="mailto:hello@cognexadigital.com">hello@cognexadigital.com</a><small>Or send the brief through the form above</small></div>
  </div>
</div></section>

<section class="sec-m bg-paper"><div class="wrap">
  <p class="secl rv" style="color:#595957">03&nbsp;&nbsp;/&nbsp;&nbsp;AFTER YOU BOOK</p><h2 class="h-sec rv" style="--d:1;margin-top:12px;font-size:clamp(48px,5.5vw,80px)">What happens next.</h2>
  <div class="nsteps" style="margin-top:48px">${[['We read your brief', 'Before the call, we read what you send and note what the brief may be hiding.'], ['Fifteen minutes', 'We tell you whether behavioural work is the right next step for you.'], ['A clear next step', 'You leave knowing what to look at first, even if the answer is not us.']].map(([h, p], i) => `<div class="rv" style="--d:${i}"><p class="mono-s" style="color:#595957">${pad2(i + 1)}</p><h3>${h}</h3><p>${p}</p></div>`).join('')}</div>
</div></section>
<script>
(function(){var d=document.getElementById('days');if(!d)return;var n=new Date(),out=[],t=new Date(n);t.setDate(t.getDate()+1);
while(out.length<5){var w=t.getDay();if(w>0&&w<6)out.push(new Date(t));t.setDate(t.getDate()+1);}
var D=['SUN','MON','TUE','WED','THU','FRI','SAT'];d.innerHTML=out.map(function(x,i){return '<button type="button" aria-pressed="'+(i===1)+'" data-value="'+x.toDateString()+'"><small>'+D[x.getDay()]+'</small><b>'+x.getDate()+'</b></button>'}).join('');
document.getElementById('f-day').value=out[1].toDateString();
var q=new URLSearchParams(location.search),ta=document.querySelector('textarea[name=brief]'),s=q.get('service');if(s){document.getElementById('f-service').value=s;ta.placeholder='About '+s+'…';}
var sy=q.getAll('s'),b=q.get('brief'),lines=[];if(b)lines.push(b);if(sy.length)lines.push('What we are seeing:\\n- '+sy.join('\\n- '));if(lines.length)ta.value=lines.join('\\n\\n')+'\\n\\n';
document.querySelectorAll('[data-prompt]').forEach(function(x){x.addEventListener('click',function(){ta.value=(ta.value?ta.value.trim()+'\\n':'')+x.dataset.prompt;ta.focus();});});})();
</script>`;
  return page({ title: 'Contact & booking', desc: 'Book a 15-minute fit call with Cognexa. Bring us the problem, and the brief too. Offices in London and Bangalore.', path: '/contact/', active: 'contact', body });
}

/* ======================= THINKING ======================= */
const ART_HREF = '/thinking/why-shoppers-hesitate/';

export function thinking() {
  const filters = ['All', 'AI and Transformation', 'Growth and Marketing', 'Consumer Decision-Making', 'Digital Experience', 'Technology Adoption', 'Business Systems', 'Behavioural Science'];
  const body = `
<section class="bg-paper" style="padding:96px 0 56px"><div class="wrap">
  <p class="mono rv" style="color:#595957">Thinking</p>
  <h1 class="t-display rv" style="--d:1;font-size:clamp(60px,7.2vw,104px);line-height:1;margin-top:28px">Behaviour in a digital economy.</h1>
  <p class="rv" style="--d:2;font-size:22px;line-height:32px;color:#595957;margin-top:28px">Ideas, research and perspectives from the intersection of business, behaviour and technology.</p>
</div></section>
<section class="bg-paper" style="padding:24px 0 72px"><div class="wrap">
  <a class="tfeat rv" href="${ART_HREF}"><div class="im"><img src="/assets/img/ig-checkout.webp" alt="Illustrative chart: where shoppers pause in a checkout — the payment step" fetchpriority="high"></div>
  <div><p class="mono" style="font-size:12px;color:#595957">Featured&nbsp;&nbsp;/&nbsp;&nbsp;Consumer decision-making</p><h2>Why shoppers hesitate at the last click</h2><p>A conversion problem is often a trust problem wearing a different label. Here is how to tell which one you have.</p><p class="mono" style="font-size:12px;color:#595957;margin-top:20px">Cognexa team&nbsp;&nbsp;/&nbsp;&nbsp;6 min read</p><span class="link" style="display:inline-block;margin-top:20px">Read the article ${arr}</span></div></a>
</div></section>
<section class="bg-paper" style="padding:24px 0 40px"><div class="wrap">
  <p class="mono-s" style="color:#595957">Filter by topic</p>
  <div class="tfil" data-group data-filter=".art" data-mode="hide" role="group" aria-label="Filter by topic" id="tfil">${filters.map((f, i) => `<button aria-pressed="${i === 0}">${f}</button>`).join('')}</div>
</div></section>
<section class="bg-paper" style="padding:24px 0 96px"><div class="wrap">
  <div class="arts">${ARTICLES.map(({ image: ig, topic: k, title: h, lede: p, read: m, slug }, i) => `<a class="art rv" style="--d:${i % 3}" href="/thinking/${slug}/" data-tags="${k}"><div class="im"><img src="${ig}" alt="" loading="lazy"></div><p class="k">${k.toUpperCase()}</p><h3>${esc(h)}</h3><p>${esc(p)}</p><p class="m">Cognexa team&nbsp;&nbsp;/&nbsp;&nbsp;${m} min read</p></a>`).join('')}</div>
</div></section>
<section class="tcta"><div class="wrap"><p class="mono rv" style="color:#9ea1ad">Fit call</p><h2 class="rv" style="--d:1">Reading is a start. The brief is the conversation.</h2><a class="btn rv" style="--d:2" href="/contact/">Book a call ${arr}</a></div></section>
<script>
(function(){var q=new URLSearchParams(location.search).get('topic');if(!q)return;q=q.replace(/&/g,'and').toLowerCase();var b=[].slice.call(document.querySelectorAll('#tfil button')).find(function(x){return x.textContent.toLowerCase().replace('-',' ')===q.replace('-',' ')||x.textContent.toLowerCase()===q});if(b)setTimeout(function(){b.click()},50);})();
</script>`;
  return page({ title: 'Thinking', desc: 'Ideas, research and perspectives from the intersection of business, behaviour and technology.', path: '/thinking/', active: 'thinking', body });
}

export function article() {
  const body = `
<article>
<header class="bg-paper" style="padding:80px 0 48px"><div class="wrap ahead">
  <p class="mono rv" style="color:#595957">Thinking&nbsp;&nbsp;/&nbsp;&nbsp;Consumer decision-making</p>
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
  return page({ title: 'Why shoppers hesitate at the last click', desc: 'A conversion problem is often a trust problem wearing a different label. Here is how to tell which one you have.', path: ART_HREF, active: 'thinking', body, ogType: 'article', ogImage: img('22:17'), crumbs: [['Thinking', '/thinking/'], ['Why shoppers hesitate at the last click', ART_HREF]] });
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
  const step = (n, t, d) => `<li class="ar-step rv"><span class="ar-n">${n}</span><h3>${t}</h3><p>${d}</p></li>`;
  const body = `<section class="hx hxc ar-hx" data-under aria-labelledby="ar-h1">
  <div class="hxc-bg" aria-hidden="true"><video poster="/assets/img/race/ai-race-hero.webp" autoplay muted loop playsinline preload="auto"><source src="/assets/video/race/ai-race-hero-960.mp4" type="video/mp4" media="(max-width: 760px)"><source src="/assets/video/race/ai-race-hero.mp4" type="video/mp4"></video></div>
  <div class="wrap hxc-in">
    <h1 id="ar-h1" aria-label="Everyone has the same AI. The winners change habits.">Everyone has the same AI. The winners change <span class="cw-l"><span class="cw" aria-hidden="true" data-cw="habits.|workflows.|decisions.|culture." data-cc="#9ec9e6|#b9d8a8|#c9b8ea|#a9dcd0"><span class="cw-in">habits.</span></span></span></h1>
    <p class="ar-hx-sub">The tools are the same for everyone. Adoption is a behaviour, and we design it.</p>
    <a class="btn hxc-cta" href="/contact/">Book a call <span class="arr" aria-hidden="true">→</span></a>
  </div>
</section>

${raceLap(1, 'start', 'The grid', 'Lights out. Everyone starts together.', { full: true })}
<section class="ar-ch bg-ink"><div class="wrap ar-cols">
  <h2 class="rv">The tools are the same for everyone.</h2>
  <div class="rv" style="--d:1"><p>Your competitors have access to the same AI you do, often from the same vendor and on the same day. Buying it puts you on the grid. It does not move you forward.</p><p>What separates teams is adoption: how many people use it, for which tasks, and whether it changes a number the business cares about.</p></div>
</div></section>

${raceLap(2, 'smoke', 'Wheelspin', 'Lots of noise. Very little traction.', { full: true })}
<section class="ar-ch bg-ink"><div class="wrap ar-cols">
  <h2 class="rv">Most AI programmes spin their wheels.</h2>
  <div class="rv" style="--d:1"><p>Licences go unused after the first month. Pilots never leave the pilot. People try a tool once, feel slower, and go back to the old way.</p><p>This is rarely a technology problem. It is a behaviour problem: the first use takes too much effort, nobody trusts the output, the win is invisible, and nobody wants to be the person whose AI mistake gets noticed.</p></div>
</div></section>

${raceLap(3, 'front', 'The finish', 'Brake late. Land the decision.', { full: true })}
<section class="ar-ch bg-ink"><div class="wrap">
  <h2 class="rv">How we help you win the race</h2>
  <p class="ar-sub rv" style="--d:1">We use behavioural science to decide where AI should speed things up, then build the tools, workflows and content that make the new way the easy way.</p>
  <ol class="ar-steps">
    ${step('01', 'Find', 'We map where time, effort and decisions go today, and separate the work AI should speed up from the work where a person must stay in charge.')}
    ${step('02', 'Frame', 'We pick one behaviour to change first, such as weekly active use in one team or time saved on one task, and agree the baseline.')}
    ${step('03', 'Make', 'We design the first use to be effortless: the workflow, the tool, the prompts, the training film. We build the software when it needs building.')}
    ${step('04', 'Move', 'We measure adoption every week, remove the friction we find, and scale what works to the next team.')}
  </ol>
</div></section>

<section class="ar-ch bg-ink"><div class="wrap">
  <h2 class="rv">What we do for you</h2>
  <ol class="ar-steps ar-crew2">
    ${step('A', 'AI adoption audit', 'Where AI fits, where it does not, and what stops your people using it. <a href="/services/consulting/">Consulting</a>')}
    ${step('B', 'Workflow and tool build', 'Internal tools, assistants and automations built around how your teams already work. <a href="/services/software-development/">Software development</a>')}
    ${step('C', 'Enablement content', 'Short films, guides and launch campaigns that make the first use feel safe and worth it. <a href="/services/video-creation/">Video creation</a>')}
    ${step('D', 'Adoption measurement', 'A weekly view of who uses what, and which numbers moved because of it. <a href="/contact/">Talk to us</a>')}
  </ol>
  <ul class="ar-read rv"><li><a href="/thinking/adoption-is-a-behaviour-problem/">Adoption is a behaviour problem</a></li><li><a href="/thinking/what-should-ai-speed-up/">What should AI speed up?</a></li><li><a href="/thinking/ai-scales-content-behaviour-creates-trust/">AI can scale content. Only behaviour creates trust.</a></li></ul>
</div></section>

<section class="ar-end bg-ink"><div class="wrap">
  <h2 class="rv">Where are you on the grid?</h2>
  <p class="rv" style="--d:1">Tell us which tools you have, who is meant to use them and what should have changed by now. We will tell you where the race is being lost.</p>
  <div class="ar-btns rv" style="--d:2"><a class="btn" href="/contact/">Book a call <span aria-hidden="true">→</span></a><a class="ar-link" href="/check/">Take the 2-minute hesitation check <span aria-hidden="true">→</span></a></div>
</div></section>`;
  return page({ title: 'The AI adoption race', desc: 'Every company can buy the same AI. The winners change behaviour. How Cognexa helps teams adopt AI: find, frame, make and move.', path: '/ai-adoption-race/', body, crumbs: [['The AI adoption race', '/ai-adoption-race/']] });
}
