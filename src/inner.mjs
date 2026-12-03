import { img, esc, arr, withArr, page, SITE, SERVICES, CTA, CTA_SUB, IND, videoBlock, mark, fpos } from './lib.mjs';
import { VERTS } from './data-verticals.mjs';
import { SVCS } from './data-services.mjs';
import { collection, readJSON } from './content.mjs';
import { relatedCards, readingFor } from './articles.mjs';
import { METHOD, METHOD_NAME, OFFERS } from './method.mjs';
import { homeMoved } from './home.mjs';
const SITE_URL = readJSON('settings/site.json').url;

const pad2 = (n) => String(n).padStart(2, '0');
export const subSlug = (n) => n.toLowerCase().replace(/&/g, 'and').replace(/[()]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const faqLd = (items) => ({ '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const tagCls = ['tag-blue', 'tag-amber', 'tag-rust'];

function oHero({ crumb, h, pathNodes, legend = true, foot = 'SAME DECISION. DIFFERENT CONTEXT.', pw, ink, ctaHref = '/contact/', secondary = null }) {
  return `<section class="ohero${ink ? ' ink' : ''}" aria-labelledby="hh">
  <div class="wrap">
    <p class="crumb mono">${crumb}</p>
    <div class="copy">
      <h1 id="hh"><span class="k rv" style="display:block">${esc(h.k)}</span><span class="t rv" style="--d:1"><span>${esc(h.t1)}</span><span class="c-amber">${esc(h.t2)}</span></span></h1>
      <p class="s rv" style="--d:2">${esc(h.s)}</p>
      <div class="ctas rv" style="--d:3"><a class="btn" href="${ctaHref}">${withArr(CTA)}</a>${secondary ? `<a class="link" href="${secondary[1]}">${esc(secondary[0])}</a>` : ''}</div>
    </div>
    <div class="ophoto io">
      <img class="par" data-par="0.05" src="${img(h.img)}" style="${fpos(h.img)}" alt="${esc(`A person mid-decision. The question behind it: ${h.tags[0]}`)}" fetchpriority="high">
      ${mark(h.img, h.tags[0], 'tag-blue')}
    </div>
    <div class="opath io" style="--n:${pathNodes.length};--pw:${pw || (pathNodes.length > 5 ? '1204px' : '640px')}">
      <div class="track">${pathNodes.map((n, i) => `<div class="node${n.cls ? ' ' + n.cls : ''}" style="--i:${i}"><b>${esc(n.b)}</b>${n.s ? `<small>${esc(n.s)}</small>` : ''}</div>`).join('')}</div>
      <p class="foot">${foot}</p>
      ${legend ? `<div class="legend"><span><i class="d"></i>DECISION OBSERVED</span><span><i class="l"></i>SIGNAL</span><span><i class="r"></i>CONTEXT SHAPES IT</span></div>` : ''}
    </div>
  </div>
</section>`;
}

const tcase = (x) => String(x).split(' ').map((w, i) => /^[A-Z&/]{1,3}$/.test(w) ? w : i ? w.toLowerCase() : w.charAt(0) + w.slice(1).toLowerCase()).join(' ');
const secHead = (label, h, dark) => `<div class="sech"><p class="secl rv ${dark ? 'c-grey' : 'c-muted'}">${label}</p><h2 class="h-sec-s rv" style="--d:1">${esc(h)}</h2></div>`;

function faq(items) {
  return `<div class="faq">${items.map(([q, a], i) => `<details class="rv" style="--d:${i}"><summary>${esc(q)}<i aria-hidden="true">+</i></summary><div class="ans"><p>${esc(a)}</p></div></details>`).join('')}</div>`;
}

function calm(h, p, href = '/contact/') {
  return `<section class="ccta" aria-labelledby="cc-h"><div class="wrap"><div class="in">
    <h2 id="cc-h" class="rv">${esc(h)}</h2>
    <p class="rv" style="--d:1">${esc(p)}</p>
    <div class="ctas rv" style="--d:2"><a class="btn" href="${href}">${withArr(CTA)}</a></div>
    <p class="mc rv" style="--d:3">${CTA_SUB}</p>
  </div></div></section>`;
}
function closingCta(c, btn, href = '/contact/') {
  return `<section class="ccta" aria-labelledby="cc-h">
  ${c.img ? `<img class="par" data-par="0.06" src="${img(c.img)}" alt="" loading="lazy">` : ''}
  <div class="wrap"><div class="in">
    <h2 id="cc-h" class="rv">${esc(c.a)}<br><span class="c-amber">${esc(c.b)}</span></h2>
    <p class="rv" style="--d:1">${esc(c.p)}</p>
    <div class="ctas rv" style="--d:2"><a class="btn" href="${href}">${withArr(CTA)}</a></div>
    <p class="mc rv" style="--d:3">${CTA_SUB} No pitch deck.</p>
  </div></div>
</section>`;
}

const icons = {
  doubt: '<svg class="ic" viewBox="0 0 56 56" fill="none"><circle cx="28" cy="28" r="24" stroke="#14161a"/><text x="28" y="38" text-anchor="middle" font-family="Inter Tight, sans-serif" font-weight="300" font-size="38" fill="#f5a624">?</text></svg>',
  choice: '<svg class="ic" viewBox="0 0 56 56" fill="none"><rect x="4" y="24" width="8" height="8" stroke="#14161a"/><rect x="14" y="24" width="8" height="8" stroke="#14161a"/><rect x="24" y="24" width="8" height="8" fill="#f5a624"/><rect x="34" y="24" width="8" height="8" stroke="#14161a"/><rect x="44" y="24" width="8" height="8" stroke="#14161a"/></svg>',
  loss: '<svg class="ic" viewBox="0 0 56 56" fill="none"><circle cx="10" cy="14" r="4" stroke="#14161a"/><path d="M14 18 Q30 22 44 44" stroke="#14161a" stroke-dasharray="3 3"/><circle cx="46" cy="46" r="5" fill="#f5a624"/></svg>',
  habit: '<svg class="ic" viewBox="0 0 56 56" fill="none"><circle cx="28" cy="28" r="22" stroke="#14161a" stroke-dasharray="4 4"/><circle cx="46" cy="16" r="5" fill="#f5a624"/></svg>',
};

/* ---------------- INDUSTRY PAGE ---------------- */
const SVC_LINK = { 'LANDING PAGE DESIGN': 'ux-design', 'CRO': 'digital-marketing', 'UX AUDITS': 'ux-design', 'E-COMMERCE DEV': 'web-development', 'SEARCH ADS': 'paid-media', 'RETARGETING': 'paid-media', 'CREATIVE TESTING': 'paid-media', 'EMAIL & AUTOMATION': 'digital-marketing', 'ANALYTICS': 'digital-marketing', 'PRODUCT DEMOS': 'video-creation', 'TESTIMONIAL VIDEOS': 'video-creation', 'BRAND POSITIONING': 'consulting', 'SALES ENABLEMENT': 'consulting', 'CASE FILMS': 'corporate-films', 'ONBOARDING DESIGN': 'ux-design', 'PRICING PAGE DESIGN': 'ux-design', 'TESTING': 'ux-design', 'APP STORE DESIGN': 'ux-design', 'LIFECYCLE EMAIL': 'digital-marketing', 'PUSH & EMAIL': 'digital-marketing', 'EXPLAINER FILMS': 'video-creation', 'CONTENT DESIGN': 'ux-design' };
const svcHref = (x) => { const k = Object.keys(SVC_LINK).find(k => x.toUpperCase().includes(k)) ; return `/services/${SVC_LINK[k] || (/FILM|VIDEO/.test(x.toUpperCase()) ? 'video-creation' : /ADS|MEDIA/.test(x.toUpperCase()) ? 'paid-media' : /EMAIL|SEO|SOCIAL|CONTENT|ANALYTIC/.test(x.toUpperCase()) ? 'digital-marketing' : /APP|DEV|PORTAL|BUILD/.test(x.toUpperCase()) ? 'web-development' : 'ux-design')}/`; };

const ALL_CASES = () => collection('cases').filter(c => c.published);
const caseRow = (list) => `<div class="hw-grid">${list.map((c, i) => `<a class="hw-card rv" style="--d:${i}" href="/case-studies/${c.slug}/">
      <span class="hw-im"><img src="${c.hero.src.replace(/\.webp$/, '-800.webp')}" alt="${esc(c.hero.alt)}" loading="lazy"${c.hero.pos ? ` style="object-position:${c.hero.pos}"` : ''}></span>
      <span class="hw-k">${esc(c.client)}</span><span class="hw-h">${esc(c.title)}</span>
      <dl class="hw-dl"><dt>The insight</dt><dd class="sigq">${esc(c.insight.line)}</dd><dt>What changed</dt><dd>${esc(c.short.change)}</dd></dl>
      <span class="hw-go">Read the case study ${arr}</span></a>`).join('')}</div>`;
const edHero = ({ crumbs, h1, sub, img: im, alt, ctaHref = '/contact/', ctaTxt = CTA, second }) => `<section class="ed-hero bg-paper" aria-labelledby="hh"><div class="wrap ed-grid">
  <div class="ed-copy">
    <p class="mono c-muted rv">${crumbs}</p>
    <h1 id="hh" class="t-display rv" style="--d:1">${esc(h1)}</h1>
    <p class="cw-lede rv" style="--d:2">${esc(sub)}</p>
    <div class="ctas rv" style="--d:3"><a class="btn" href="${ctaHref}">${esc(ctaTxt)} ${arr}</a>${second ? `<a class="link" href="${second[1]}">${esc(second[0])}</a>` : ''}</div>
  </div>
  <div class="ed-im rv-img"><img src="${img(im)}" style="${fpos(im)}" alt="${esc(alt)}" fetchpriority="high"></div>
</div></section>`;
const methodRows = (lines) => `<ol class="ms">${METHOD.map((m, i) => `<li class="rv" style="--d:${i}"><p class="hm-k">${m.k}</p><p class="ms-h">${esc(m.h)}</p>${lines[i] ? `<p class="ms-d">${esc(lines[i])}</p>` : ''}<p class="ms-r"><span>You receive</span>${esc(m.d)}</p></li>`).join('')}</ol>`;
const IND_CLOSE = { 'e-commerce': 'Every abandoned cart has a reason. Let us find it.', 'b2b-saas': 'Where does your buying committee stall?', healthcare: 'What makes patients delay the next step?', education: 'Where do learners decide to stop?', fintech: 'What would make your product feel safe to try?' };
const IND_CASES = { healthcare: ['optiorx', 'us-dermatology-brand', 'longeny'] };

export function vertical(v) {
  const nodes = v.hero.path.map(([b, s], i) => ({ b, s, cls: i === 3 ? 'warn' : i === 4 ? 'end' : '' }));
  const body = `
${oHero({ crumb: `INDUSTRIES&nbsp;&nbsp;/&nbsp;&nbsp;${v.crumb}`, h: v.hero, pathNodes: nodes, secondary: ['Check your symptoms', '#symptoms'] })}
<section class="sec-m bg-ink" id="symptoms" style="scroll-margin-top:80px"><div class="wrap">
  ${secHead(`02&nbsp;&nbsp;/&nbsp;&nbsp;${v.mapL}`, v.mapH, true)}
  <p class="sym-intro rv">Tick what you are seeing. We turn it into a brief for your fit call, so the first 15 minutes start on your real problem.</p>
  <form class="symptoms" data-symptoms action="/contact/" method="get">
  <div class="map-h" aria-hidden="true"><span>WHAT YOU SEE</span><span></span><span>WHAT WE CHANGE</span><span>SERVICES</span></div>
  ${v.map.map(([p, c, s], i) => `<label class="map-r rv" style="--d:${i}"><span class="p"><input type="checkbox" name="s" value="${esc(p)}"><i aria-hidden="true"></i>${esc(p)}</span><span class="ar" aria-hidden="true">→</span><span class="c">${esc(c)}</span><span class="sv">${s.map(x => `<a class="schip" href="${svcHref(x)}">${esc(x)}</a>`).join('')}</span></label>`).join('')}
  <div class="sym-go"><p class="sym-count" aria-live="polite">Tick at least one symptom.</p><button class="btn" type="submit" disabled>Add these to my brief ${arr}</button></div>
  </form>
</div></section>
<section class="sec-m bg-paper"><div class="wrap">
  ${secHead('03&nbsp;&nbsp;/&nbsp;&nbsp;BEHAVIOURAL INSIGHTS', v.insightsH)}
  <div class="cards4">${v.insights.map(([t, h, p], i) => `<article class="icard rv" style="--d:${i}">${icons[['doubt', 'choice', 'loss', 'habit'][i]]}<p class="tg">${t}</p><h3>${esc(h)}</h3><p>${esc(p)}</p></article>`).join('')}</div>
</div></section>
${(() => { const real = (IND_CASES[v.slug] || []).map(k => ALL_CASES().find(c => c.slug === k)).filter(Boolean); return real.length ? `<section class="hw bg-paper3"><div class="wrap">
  <div class="hw-head"><div><p class="mono c-muted rv">Our work in ${esc(v.name.toLowerCase())}</p><h2 class="rv" style="--d:1">What we found, and what changed.</h2></div><a class="link rv" href="/case-studies/">See all our work ${arr}</a></div>
  ${caseRow(real)}
</div></section>` : ''; })()}
<section class="sec-m bg-ink"><div class="wrap">
  ${secHead('05&nbsp;&nbsp;/&nbsp;&nbsp;WHAT WE BUILD WITH YOU', v.modsH || 'Six ways we help', true)}
  <div class="mods">${v.mods.map(([h, p], i) => `<article class="mod rv" style="--d:${i % 3}"><h3>${esc(h)}</h3><p>${esc(p)}</p></article>`).join('')}</div>
</div></section>
<section class="sec-m bg-paper"><div class="wrap">
  ${secHead('06&nbsp;&nbsp;/&nbsp;&nbsp;QUESTIONS', 'What teams ask first')}
  ${faq(v.faq)}
</div></section>
${readingFor(`/industries/${v.slug}/`).length ? relatedCards(readingFor(`/industries/${v.slug}/`)) : ''}
${closingCta(v.cta, v.cta.btn)}
`;
  return page({ title: `${v.name} behavioural insights`, desc: v.hero.s, path: `/industries/${v.slug}/`, active: 'industries', body, crumbs: [['Industries', '/industries/'], [v.name, `/industries/${v.slug}/`]], schema: [faqLd(v.faq)] });
}

/* ---------------- SERVICE PAGE ---------------- */
const SVC_CLOSE = { consulting: 'Bring us the decision you keep postponing.', 'digital-marketing': 'Where are people losing interest?', 'paid-media': 'Is the spend reaching people who are ready to act?', 'video-creation': 'What should people understand in the first ten seconds?', 'corporate-films': 'What must your buyers believe before they say yes?', 'ux-design': 'Show us the page where people stop.', 'web-development': 'Tell us where the build gets in the way.', 'software-development': 'A tool nobody uses? Start with why.' };
export function service(s) {
  const nodes = s.hero.path.map((b, i) => ({ b: `${pad2(i + 1)} - ${b}`, cls: i === 0 ? 'end' : '' }));
  const short = s.short || s.name;
  const stepK = ['SIGNAL', 'SYSTEM', 'FRICTION', 'INTERVENE', 'OUTCOME'];
  const ctaTxt = CTA;
  const body = `
${oHero({ crumb: `SERVICES&nbsp;&nbsp;/&nbsp;&nbsp;${esc(s.crumb)}`, h: { ...s.hero, cta: ctaTxt }, ctaHref: `/contact/?service=${encodeURIComponent(s.name)}`, pathNodes: nodes, legend: false, foot: '8 SERVICES. ONE BEHAVIOURAL BACKBONE.', pw: '1204px', ink: true, secondary: ['See how we work', '#approach'] })}
${s.video?.url ? `<section class="sec-m bg-ink vreel"><div class="wrap"><p class="mono c-grey2 rv">${esc(s.video.title || 'Showreel')}</p>${videoBlock(s.video, { label: 'Play the reel' })}</div></section>` : ''}
<section class="sec-m bg-paper"><div class="wrap">
  ${secHead('02&nbsp;&nbsp;/&nbsp;&nbsp;THE PROBLEM', s.problemH)}
  <div class="pains">${s.pains.map(([h, p], i) => `<article class="pain rv" style="--d:${i}"><p class="k">PROBLEM ${pad2(i + 1)}</p><h3>${esc(h)}</h3><p>${esc(p)}</p></article>`).join('')}</div>
</div></section>
<section class="sec-m bg-black" id="approach"><div class="wrap">
  ${secHead('03&nbsp;&nbsp;/&nbsp;&nbsp;OUR APPROACH', 'Five steps, in plain language', true)}
  <div class="steps5 io">${s.steps.map((p, i) => `<div class="step5${i === 3 ? ' hot' : ''}${i === 4 ? ' last' : ''}" style="--i:${i}"><p class="n">${pad2(i + 1)}</p><p class="k">${stepK[i]}</p><p>${esc(p)}</p></div>`).join('')}</div>
</div></section>
<section class="sec-m bg-ink"><div class="wrap">
  ${secHead('04&nbsp;&nbsp;/&nbsp;&nbsp;BEHAVIOURAL ANGLES', 'Two ways of seeing the same work', true)}
  <div class="views">
    <article class="view rv"><p class="k c-blue">DATA-DRIVEN VIEW</p><h3>What the data shows</h3><p>${esc(s.views[0])}</p></article>
    <article class="view rv" style="--d:1"><p class="k c-amber">BRAND-FOCUSED VIEW</p><h3>What the brand signals</h3><p>${esc(s.views[1])}</p></article>
  </div>
  <div class="lensbar rv"><p class="mono" style="font-size:12px">Behavioural lens</p><p>${esc(s.lens)}</p></div>
</div></section>
<section class="sec-m bg-paper"><div class="wrap">
  ${secHead('05&nbsp;&nbsp;/&nbsp;&nbsp;EIGHT SERVICES, ONE FLOW', 'What we do, why it works, what you get')}
  <div class="svcs">${s.svcs.map(([h, d, w, o], i) => `<article class="svc rv" style="--d:${i % 4}"><p class="n">${pad2(i + 1)}</p><h3>${esc(h)}</h3><p class="d">${esc(d)}</p><div class="wo"><small>WHY</small><p>${esc(w)}</p><small>OUTCOME</small><p class="o">${esc(o)}</p></div><a href="/contact/?service=${encodeURIComponent(h)}">GET A PROPOSAL ${arr}</a></article>`).join('')}</div>
</div></section>
<section class="sec-m bg-black"><div class="wrap">
  ${secHead('06&nbsp;&nbsp;/&nbsp;&nbsp;DELIVERABLES', 'What you get, and how it is measured', true)}
  <div class="deliv"><div class="dlist rv"><p class="k">WHAT YOU GET</p><ul>${s.deliv.map(d => `<li>${esc(d)}</li>`).join('')}</ul></div>
  <div class="rv" style="--d:1"><p class="k" style="color:var(--grey-2)">HOW IT IS MEASURED</p><p style="font-size:20px;line-height:1.5;color:var(--paper);margin-top:16px">One behaviour and its baseline are agreed before work starts, so you can see what moved.</p></div></div>
</div></section>
${(() => { const real = ALL_CASES().filter(c => (c.services || []).includes(s.slug)).slice(0, 3); return real.length ? `<section class="hw bg-paper3"><div class="wrap">
  <div class="hw-head"><div><p class="mono c-muted rv">In our work</p><h2 class="rv" style="--d:1">Where ${esc(s.name.toLowerCase())} played a part.</h2></div><a class="link rv" href="/case-studies/">See all our work ${arr}</a></div>
  ${caseRow(real)}
</div></section>` : ''; })()}
<section class="sec-m bg-paper"><div class="wrap">
  ${secHead('07&nbsp;&nbsp;/&nbsp;&nbsp;PRICING AND QUESTIONS', 'Know the range before the call')}
  <div class="prices">${['SPRINT', 'PROJECT', 'RETAINER'].map((k, i) => `<div class="price rv${i === 1 ? ' feat' : ''}" style="--d:${i}"><p class="k">${k}</p><b>${esc(s.prices[i])}</b><p>${['Audit and roadmap in 2 to 3 weeks.', 'Build and launch in 2 to 4 months.', 'Ongoing work with monthly reviews.'][i]}</p></div>`).join('')}</div>
  ${faq(s.faq)}
</div></section>
${readingFor(`/services/${s.slug}/`).length ? relatedCards(readingFor(`/services/${s.slug}/`)) : ''}
${closingCta(s.cta, ctaTxt, `/contact/?service=${encodeURIComponent(s.name)}`)}
`;
  return page({ title: s.name, desc: s.hero.s, path: `/services/${s.slug}/`, active: 'services', body, crumbs: [['Services', '/services/'], [s.name, `/services/${s.slug}/`]], schema: [faqLd(s.faq), { '@type': 'Service', name: s.name, description: s.hero.s, provider: { '@id': SITE.url + '/#org' }, areaServed: ['United Kingdom', 'United States', 'India'], hasOfferCatalog: { '@type': 'OfferCatalog', name: s.name, itemListElement: s.svcs.map(([h, d]) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: h, description: d } })) } }] });
}


/* ---------------- INDIVIDUAL SERVICE PAGE (64) ---------------- */
const RELATED = { 'digital-marketing': ['e-commerce', 'b2b-saas', 'education'], 'consulting': ['b2b-saas', 'fintech', 'healthcare'], 'web-development': ['e-commerce', 'education', 'fintech'], 'software-development': ['fintech', 'b2b-saas', 'healthcare'], 'ux-design': ['e-commerce', 'fintech', 'healthcare'], 'video-creation': ['education', 'healthcare', 'b2b-saas'], 'paid-media': ['e-commerce', 'education', 'fintech'], 'corporate-films': ['b2b-saas', 'healthcare', 'education'] };
export function serviceDetail(s, i) {
  const [name, desc, why, outcome] = s.svcs[i];
  const slug = subSlug(name);
  const url = `/services/${s.slug}/${slug}/`;
  const prev = s.svcs[(i + 7) % 8], next = s.svcs[(i + 1) % 8];
  const stepK = ['SIGNAL', 'SYSTEM', 'FRICTION', 'INTERVENE', 'OUTCOME'];
  const vmap = Object.fromEntries(VERTS.map(v => [v.slug, v]));
  const body = `
<section class="sd-hero bg-ink" aria-labelledby="hh"><div class="wrap">
  <nav class="crumbs mono" aria-label="Breadcrumb"><a href="/services/">Services</a><span>/</span><a href="/services/${s.slug}/">${esc(s.name)}</a><span>/</span><span aria-current="page">${esc(name)}</span></nav>
  <div class="sd-grid">
    <div>
      <p class="mono c-amber rv">Service ${pad2(i + 1)} of 08&nbsp;&nbsp;/&nbsp;&nbsp;${esc(s.name)}</p>
      <h1 id="hh" class="t-display rv" style="--d:1">${esc(name)}</h1>
      <p class="sd-lede rv" style="--d:2">${esc(desc)}.</p>
      <div class="ctas rv" style="--d:3"><a class="btn" href="/contact/?service=${encodeURIComponent(name)}">Get a proposal for ${esc(name)} ${arr}</a><a class="link c-paper" href="/services/${s.slug}/">All ${esc(s.name)} services</a></div>
    </div>
    <div class="sd-photo rv-img"><img src="${img(s.hero.img)}" style="${fpos(s.hero.img)}" alt="${esc(s.name)}: ${esc(s.hero.k)}" fetchpriority="high">${mark(s.hero.img, why, 'tag-amber')}</div>
  </div>
  <div class="sd-flow io" aria-label="${esc(s.name)} services">${s.svcs.map(([h], j) => `<a href="/services/${s.slug}/${subSlug(h)}/" class="${j === i ? 'on' : ''}" style="--i:${j}"${j === i ? ' aria-current="page"' : ''}><b>${pad2(j + 1)}</b>${esc(h)}</a>`).join('')}</div>
</div></section>

<section class="sec-m bg-paper"><div class="wrap">
  <div class="sech"><p class="secl rv c-muted">01&nbsp;&nbsp;/&nbsp;&nbsp;WHAT, WHY, OUTCOME</p><h2 class="h-sec-s rv" style="--d:1">What it is, and why it works</h2></div>
  <div class="grid-3">
    <article class="pain rv"><p class="k">WHAT</p><h3>${esc(name)}</h3><p>${esc(desc)}.</p></article>
    <article class="pain rv" style="--d:1"><p class="k">WHY</p><h3>${esc(why)}</h3><p>${esc(s.lens)}</p></article>
    <article class="pain rv" style="--d:2;border-color:var(--blue)"><p class="k">OUTCOME</p><h3 class="c-blue">${esc(outcome)}</h3><p>Measured against one agreed behaviour, with the baseline set before work starts.</p></article>
  </div>
</div></section>

<section class="sec-m bg-black"><div class="wrap">
  <div class="sech"><p class="secl rv c-grey">02&nbsp;&nbsp;/&nbsp;&nbsp;HOW WE APPROACH IT</p><h2 class="h-sec-s rv" style="--d:1">Five steps, in plain language</h2></div>
  <div class="steps5 io">${s.steps.map((p, j) => `<div class="step5${j === 3 ? ' hot' : ''}${j === 4 ? ' last' : ''}" style="--i:${j}"><p class="n">${pad2(j + 1)}</p><p class="k">${stepK[j]}</p><p>${esc(p)}</p></div>`).join('')}</div>
  <div class="lensbar rv"><p class="mono" style="font-size:12px">Behavioural lens</p><p>${esc(s.lens)}</p></div>
</div></section>

<section class="sec-m bg-ink"><div class="wrap">
  <div class="sech"><p class="secl rv c-grey">03&nbsp;&nbsp;/&nbsp;&nbsp;WHAT YOU GET</p><h2 class="h-sec-s rv" style="--d:1">Deliverables and measures</h2></div>
  <div class="deliv">
    <div class="dlist rv"><p class="k">DELIVERABLES</p><ul>${s.deliv.map(d => `<li>${esc(d)}</li>`).join('')}</ul></div>
    <div class="dcases">${s.cases.map(([k, h, n, m, lv], j) => `<article class="dcase rv" style="--d:${j}"><p class="k">${esc(k)}</p><h3>${esc(h)}</h3><div class="mz"><span>Measured by</span><b>${esc(m)}</b></div><span class="lever lv-${lv}">LEVER: ${lv.toUpperCase()}</span></article>`).join('')}</div>
  </div>
  <p class="note2">Example engagements. Each one agrees a single behaviour and its baseline before work starts.</p>
</div></section>

<section class="sec-m bg-paper"><div class="wrap">
  <div class="sech"><p class="secl rv c-muted">04&nbsp;&nbsp;/&nbsp;&nbsp;WHERE IT HELPS MOST</p><h2 class="h-sec-s rv" style="--d:1">Industries we apply it in</h2></div>
  <div class="grid-3">${RELATED[s.slug].map((v, j) => `<a class="icard rv sd-ind" style="--d:${j}" href="/industries/${v}/"><p class="tg">${esc(vmap[v].name.toUpperCase())}</p><h3>${esc(vmap[v].hero.k)}</h3><p>${esc(vmap[v].hero.s)}</p><span class="link">Explore ${esc(vmap[v].name)} ${arr}</span></a>`).join('')}</div>
</div></section>

<section class="sec-m bg-paper3"><div class="wrap">
  <div class="sech"><p class="secl rv c-muted">05&nbsp;&nbsp;/&nbsp;&nbsp;PRICING AND QUESTIONS</p><h2 class="h-sec-s rv" style="--d:1">Know the range before the call</h2></div>
  <div class="prices">${['SPRINT', 'PROJECT', 'RETAINER'].map((k, j) => `<div class="price rv${j === 1 ? ' feat' : ''}" style="--d:${j}"><p class="k">${k}</p><b>${esc(s.prices[j])}</b><p>${['Audit and roadmap in 2 to 3 weeks.', 'Build and launch in 2 to 4 months.', 'Ongoing work with monthly reviews.'][j]}</p></div>`).join('')}</div>
  ${faq(s.faq)}
  <p class="note" style="color:var(--muted-2)">Indicative ranges for ${esc(s.name)}. Scope and price are confirmed in writing after the fit call.</p>
</div></section>

<nav class="sd-pn bg-ink" aria-label="More ${esc(s.name)} services"><div class="wrap">
  <a href="/services/${s.slug}/${subSlug(prev[0])}/"><small class="mono">← Previous</small><span class="serif">${esc(prev[0])}</span></a>
  <a href="/services/${s.slug}/${subSlug(next[0])}/" style="text-align:right"><small class="mono">Next →</small><span class="serif">${esc(next[0])}</span></a>
</div></nav>
${closingCta(s.cta, `Get a proposal for ${name}`, `/contact/?service=${encodeURIComponent(name)}`)}
`;
  return page({ title: `${name} - ${s.name}`, desc: `${desc}. ${why} ${outcome} Part of Cognexa's ${s.name} discipline.`, path: url, active: 'services', body,
    crumbs: [['Services', '/services/'], [s.name, `/services/${s.slug}/`], [name, url]],
    schema: [{ '@type': 'Service', name, description: desc, serviceType: s.name, provider: { '@id': SITE.url + '/#org' }, areaServed: ['United Kingdom', 'United States', 'India'] }, faqLd(s.faq)] });
}


/* ================= INDUSTRIES LANDING (Figma 362:2) ================= */
export function industriesLanding() {
  const h = { img: '362:24', k: 'Every industry decides in its own way.', t1: 'Find where', t2: 'people pause.', s: 'Behavioural insights for five industries. We study how people decide, then remove what slows them.', cta: 'Bring us the brief', tags: ['Trust? evidence', 'Effort? next step', 'Risk? regret'] };
  const nodes = [['01 - NOTICE', 'what draws them in'], ['02 - WEIGH', 'what they compare'], ['03 - CHECK', 'what they verify'], ['04 - DOUBT', 'what stops them'], ['05 - ACT', 'what finally tips it']].map(([b, sub], i) => ({ b, s: sub, cls: i === 3 ? 'warn' : i === 4 ? 'end' : '' }));
  const cards = [['362:285', 'e-commerce', 'E-COMMERCE', 'Shoppers pause on trust.', 'Reviews, returns and delivery promises settle the sale. We find the doubt that stops the order.', 'E-commerce'],
    ['362:292', 'b2b-saas', 'B2B AND SAAS', 'Buying committees choose safety.', 'Several people share one decision. We make the safe choice easy to defend.', 'B2B and SaaS'],
    ['362:299', 'healthcare', 'HEALTHCARE', 'Patients act when they feel sure.', 'Clear next steps and calm language bring people back to care.', 'Healthcare'],
    ['362:307', 'education', 'EDUCATION', 'Learners choose where they belong.', 'Belonging, effort and visible outcomes shape which programme feels right.', 'Education'],
    ['362:314', 'fintech', 'FINTECH', 'Money decisions carry regret.', 'Clarity, control and visible safeguards decide who signs up and who stays.', 'Fintech']];
  const rows = [['E-commerce', 'One shopper, often on a phone', 'Doubt at checkout', 'Trust cues, clear totals, easier returns'], ['B2B and SaaS', 'A buying committee', 'Fear of a poor choice', 'Proof a champion can reuse internally'], ['Healthcare', 'Patients and carers', 'Uncertainty about the next step', 'Plain language and safer first actions'], ['Education', 'Learners and families', 'The risk of choosing wrong', 'Visible belonging and clear outcomes'], ['Fintech', 'Individuals handling money', 'Fear of regret', 'Visible safeguards and real control']];
  const faqs = [['Which industries do you work in?', 'Five today: e-commerce, B2B and SaaS, healthcare, education and fintech. Each has its own page and plan.'], ['Can you work across more than one industry?', 'Yes. The behavioural method carries over, and we adapt the questions to each decision context.'], ['How do we know which page fits us?', 'Start with who makes the decision and what slows them. If that is unclear, bring the brief and we will map it with you.'], ['How long does a first engagement take?', 'An insight sprint runs 4 to 6 weeks. We agree the scope with you before we start.']];
  const body = `
${oHero({ crumb: 'INDUSTRIES', h, pathNodes: nodes, secondary: ['Explore the five industries', '#five'] })}
<section class="sec-m bg-paper" id="five" style="scroll-margin-top:80px"><div class="wrap">
  ${secHead('02&nbsp;&nbsp;/&nbsp;&nbsp;FIVE INDUSTRIES', 'Where do your buyers hesitate?')}
  <div class="ind-cards mscroll">${cards.map(([im, slug, k, t, p, n], i) => `<a class="ind-card rv" style="--d:${i % 3}" href="/industries/${slug}/"><div class="im"><img src="${img(im)}" alt="" loading="lazy"></div><div class="bd"><p class="k">${esc(tcase(k))}</p><h3>${esc(t)}</h3><p>${esc(p)}</p><span class="link">Explore ${esc(n)} ${arr}</span></div></a>`).join('')}</div>
</div></section>
<section class="sec-m bg-ink"><div class="wrap">
  ${secHead('03&nbsp;&nbsp;/&nbsp;&nbsp;HOW DECISIONS DIFFER', 'Same method, different pause.', true)}
  <table class="dtable rv"><thead><tr><th>INDUSTRY</th><th>WHO DECIDES</th><th>WHAT SLOWS THEM</th><th>WHAT WE CHANGE</th><th><span class="sr">Link</span></th></tr></thead>
  <tbody>${rows.map((r, i) => `<tr data-href="/industries/${cards[i][1]}/">${r.map((c, j) => `<td>${j === 0 ? `<a href="/industries/${cards[i][1]}/">${esc(c)}</a>` : esc(c)}</td>`).join('')}<td class="go" aria-hidden="true">→</td></tr>`).join('')}</tbody></table>
</div></section>
<section class="sec-m bg-paper"><div class="wrap">
  ${secHead('04&nbsp;&nbsp;/&nbsp;&nbsp;QUESTIONS', 'What teams ask first')}
  ${faq(faqs)}
</div></section>
${closingCta({ a: 'Find the pause.', b: 'Ease it.', p: 'A 15-minute fit call. We bring a first read of where your buyers hesitate.' }, 'Book your industry review')}
`;
  return page({ title: 'Industries', desc: h.s, path: '/industries/', active: 'industries', body, crumbs: [['Industries', '/industries/']],
    schema: [faqLd(faqs), { '@type': 'CollectionPage', name: 'Behavioural insights by industry' }, { '@type': 'ItemList', itemListElement: cards.map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL}/industries/${c[1]}/`, name: c[5] })) }] });
}

/* ================= OUR WORK: case studies hub and case pages ================= */
// Case studies: /content/cases/*.json. published=true gets a page. Every case follows one structure:
// client and industry, overview, challenge, behavioural insight, approach, solution, outcome, visuals.
const CASE_DATA = collection('cases');
export const CASES = CASE_DATA.map(c => ({ ...c, full: !!c.published }));
const PUB = () => CASES.filter(c => c.full);
const WORK_DATE = '2026-12-03';
const SITES = { 'tvs-hlx': 'https://www.tvsmotor.com/', optiorx: 'https://optiorx.com/', bravelabs: 'https://thebravelabs.com/' };
const srcset = (src) => { const s = src.replace(/\.webp$/, '-800.webp'); return `srcset="${s} 800w, ${src} 1600w"`; };
const pic = (im, sizes, eager) => `<img src="${im.src}" ${srcset(im.src)} sizes="${sizes}" alt="${esc(im.alt)}"${im.pos ? ` style="object-position:${im.pos}"` : ''}${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`;
const logoPlate = (c, cls = '') => c.logo ? `<span class="cw-logo ${cls}"><img src="${c.logo}" alt="${esc(c.logoAlt || c.client)}" loading="lazy"></span>` : `<span class="cw-logo cw-logo-t ${cls}">${esc(c.client)}</span>`;
const PHOTO_NOTE = 'Photography is licensed stock from Pexels, chosen to show the setting and the people the work was about. It does not show project activity.';
const SVC_NAME = Object.fromEntries(collection('services').map(x => [x.slug, x.name]));
const caseCta = () => closingCta({ a: 'Bring us the decision.', b: 'We will find the behaviour behind it.', p: 'A 15-minute fit call. We bring a first read of where your customers, patients or teams hesitate.' }, 'Book a call');

export function caseStudies() {
  const list = PUB();
  const [f, ...rest] = list;
  const where = (c) => [c.industry.split(',')[0], c.market].filter(Boolean).join(', ');
  const card = (c, i, big) => `<a class="cw2-card${big ? ' big' : ''} rv" style="--d:${i % 2}" href="/case-studies/${c.slug}/" id="${c.slug}">
    <span class="cw2-im">${pic(c.hero, big ? '100vw' : '(max-width: 900px) 100vw, 50vw', big)}</span>
    <span class="cw2-in">
      <span class="cw2-k">${esc(c.client.replace(/^A US dermatology and skincare brand$/, 'US dermatology brand'))}<i aria-hidden="true"></i>${esc(where(c))}</span>
      <span class="cw2-h">${esc(c.title)}</span>
      ${big ? `<span class="cw2-d">${esc(c.dek)}</span>` : ''}
      <span class="cw2-go">Read the case study ${arr}</span>
    </span>
  </a>`;
  const body = `
<section class="cw2-hero bg-paper"><div class="wrap">
  <div class="cw2-top">
    <div><p class="wk-l rv">Our work</p><h1 class="t-display rv" style="--d:1">How people decide shapes what we build.</h1></div>
    <p class="cw-lede rv" style="--d:2">Behavioural research and strategy for brands in mobility, pharmacy, skincare, longevity and marketing. Every case starts with how people think, perceive and choose.</p>
  </div>
  <ul class="cw2-logos rv" style="--d:3" aria-label="Clients in these case studies">${list.map(c => `<li>${c.logo ? `<img src="${c.logo}" alt="${esc(c.logoAlt || c.client)}" loading="lazy">` : `<span>US dermatology brand</span>`}</li>`).join('')}</ul>
</div></section>
<section class="cw2-grid bg-paper"><div class="wrap">
  ${card(f, 0, true)}
  <div class="cw2-two">${rest.map((c, i) => card(c, i)).join('')}</div>
</div></section>
<section class="cw2-ins bg-ink"><div class="wrap">
  <div class="cw2-ins-h"><p class="wk-l rv">The insight behind each brief</p><h2 class="h-sec-s rv" style="--d:1">Every brief had a behaviour underneath it.</h2></div>
  <ul class="cw2-list">${list.map((c, i) => `<li class="rv" style="--d:${i}"><a href="/case-studies/${c.slug}/"><span class="c">${esc(c.client)}</span><span class="q">${esc(c.insight.line)}</span><span class="a" aria-hidden="true">→</span></a></li>`).join('')}</ul>
</div></section>
<section class="cw-how bg-paper"><div class="wrap">
  <div><p class="wk-l rv">How these cases are written</p><h2 class="h-sec-s rv" style="--d:1">The thinking, not a highlight reel.</h2></div>
  <div class="cw-how-t rv" style="--d:2">
    <p>Every case follows the same structure: the client and the brief, the challenge, the behavioural insight, our approach, what we delivered and what it led to.</p>
    <p>We do not publish invented figures. Where a client milestone is mentioned, it is shown as business context with its public source. One client is not named at its request.</p>
    <p class="cw-small">${PHOTO_NOTE} Client logos are trademarks of their owners.</p>
  </div>
</div></section>
${caseCta()}`;
  return page({ title: 'Our work', desc: '', path: '/case-studies/', active: 'work', body, crumbs: [['Our work', '/case-studies/']], ogImage: f?.hero.src,
    schema: [{ '@type': 'CollectionPage', '@id': SITE.url + '/case-studies/#webpage', url: SITE.url + '/case-studies/', name: 'Our work: case studies from Cognexa', inLanguage: 'en-GB', isPartOf: { '@id': SITE.url + '/#website' }, about: { '@id': SITE.url + '/#org' },
      mainEntity: { '@type': 'ItemList', itemListElement: list.map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE.url}/case-studies/${c.slug}/`, name: `${c.client}: ${c.title}` })) } }] });
}

const journey = (d) => `<figure class="cw-jr">
  <p class="wk-l">${esc(d.title)}</p>
  <ol>${d.steps.map((t, i) => `<li class="rv${i === d.focus ? ' on' : ''}" style="--d:${i}"${i === d.focus ? ' aria-current="step"' : ''}><i aria-hidden="true"></i><span>${esc(t)}</span>${i === d.focus ? '<em>Where the work focused</em>' : ''}</li>`).join('')}</ol>
  <figcaption>${esc(d.caption)}</figcaption>
</figure>`;

export function caseStudy(c) {
  const list = PUB(); const k = list.findIndex(x => x.slug === c.slug); const nx = list[(k + 1) % list.length];
  const url = `${SITE.url}/case-studies/${c.slug}/`;
  const site = SITES[c.slug];
  const sec = (label, inner, cls = '') => `<section class="cw-sec ${cls}"><div class="wrap cw-g"><h2 class="wk-l rv">${label}</h2><div class="cw-t rv" style="--d:1">${inner}</div></div></section>`;
  const paras = (a) => a.map(x => `<p>${esc(x)}</p>`).join('');
  const meta = [['Client', c.clientFull], ['Industry', c.industry], ['Market', c.market], ['Scope', c.scope], ['Engagement', c.relationship]].filter(([, v]) => v);
  const body = `
<section class="cw-chero bg-paper"><div class="wrap">
  <p class="cw-crumb rv"><a href="/case-studies/">Our work</a> <span aria-hidden="true">/</span> ${esc(c.client)}</p>
  <div class="cw-chead">
    <div>${logoPlate(c, 'rv')}<h1 class="t-display rv" style="--d:1">${esc(c.title)}</h1><p class="cw-lede rv" style="--d:2">${esc(c.dek)}</p></div>
  </div>
  <dl class="cw-meta rv" style="--d:3">${meta.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}${site ? `<div><dt>Website</dt><dd><a href="${site}" target="_blank" rel="noopener">${site.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '')}</a></dd></div>` : ''}</dl>
</div></section>
<figure class="cw-full rv-img">${pic(c.hero, '100vw', true)}</figure>
${sec('Project overview', `<p class="cw-big">${esc(c.overview)}</p>`)}
${sec('The challenge', paras(c.challenge))}
<section class="cw-ins bg-ink"><div class="wrap cw-g">
  <h2 class="wk-l rv">The behavioural insight</h2>
  <div><p class="cw-ins-q rv" style="--d:1">${esc(c.insight.line)}</p><p class="cw-ins-t rv" style="--d:2">${esc(c.insight.text)}</p></div>
</div></section>
${sec('Our strategic approach', paras(c.approach))}
<section class="cw-sec"><div class="wrap">
  <div class="cw-g"><h2 class="wk-l rv">The solution</h2><p class="cw-t cw-big rv" style="--d:1">What the engagement delivered.</p></div>
  <ul class="cw-sol">${c.solution.map(([h, p], i) => `<li class="rv" style="--d:${i % 3}"><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('')}</ul>
</div></section>
<section class="cw-sec cw-vis"><div class="wrap">
  ${journey(c.diagram)}
  ${c.gallery.length ? `<div class="cw-gal n${c.gallery.length}">${c.gallery.map(g => `<figure class="rv-img">${pic(g, '(max-width: 900px) 100vw, 50vw')}</figure>`).join('')}</div>` : ''}
  <p class="cw-small rv">${PHOTO_NOTE}</p>
</div></section>
<section class="cw-sec cw-out bg-paper3"><div class="wrap cw-g">
  <h2 class="wk-l rv">${c.slug === 'tvs-hlx' ? 'Business context' : 'Outcome'}</h2>
  <div class="cw-t rv" style="--d:1">${c.outcome.text.map((x, i) => `<p${i === 0 ? ' class="cw-big"' : ''}>${esc(x)}</p>`).join('')}
  ${c.outcome.refs?.length ? `<div class="cw-refs"><p class="wk-l">Sources</p><ul>${c.outcome.refs.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ul></div>` : ''}</div>
</div></section>
<section class="cw-sec cw-rel"><div class="wrap cw-g">
  <h2 class="wk-l rv">Related services</h2>
  <ul class="cw-svc rv" style="--d:1">${c.services.map(s => `<li><a href="/services/${s}/">${esc(SVC_NAME[s] || s)} ${arr}</a></li>`).join('')}${c.industryLink ? `<li><a href="/industries/${c.industryLink}/">${esc(IND.find(([x]) => x === c.industryLink)?.[1] || 'Healthcare')} insights ${arr}</a></li>` : ''}</ul>
</div></section>
<section class="cw-next bg-paper"><div class="wrap">
  <a class="cw-nx" href="/case-studies/${nx.slug}/"><span class="wk-l">Next case study</span><b>${esc(nx.title)}</b><span class="cw-nx-c">${esc(nx.client)} ${arr}</span></a>
</div></section>
${caseCta()}`;
  const about = c.logo || c.slug !== 'us-dermatology-brand' ? { '@type': 'Organization', name: c.client, ...(site ? { url: site } : {}) } : undefined;
  return page({ title: `${c.client}: ${c.title}`, desc: c.dek, path: `/case-studies/${c.slug}/`, active: 'work', body, ogType: 'article', ogImage: c.hero.src, published: WORK_DATE, modified: WORK_DATE,
    crumbs: [['Our work', '/case-studies/'], [c.client, `/case-studies/${c.slug}/`]],
    schema: [{ '@type': 'Article', '@id': url + '#article', headline: `${c.client}: ${c.title}`, description: c.dek, inLanguage: 'en-GB', articleSection: 'Case study',
      author: { '@id': SITE.url + '/#org' }, publisher: { '@id': SITE.url + '/#org' }, datePublished: WORK_DATE, dateModified: WORK_DATE, image: SITE.url + c.hero.src, mainEntityOfPage: url,
      isPartOf: { '@id': SITE.url + '/case-studies/#webpage' }, publishingPrinciples: SITE.url + '/editorial-standards/', ...(about ? { about } : {}),
      ...(c.outcome.refs?.length ? { citation: c.outcome.refs.map(([t, u]) => ({ '@type': 'CreativeWork', name: t, url: u })) } : {}) }] });
}

/* ================= EDITORIAL STANDARDS (same layout as the privacy policy) ================= */
export function editorial() {
  const ED = readJSON('pages/editorial.json');
  const S = ED.sections.map(x => [x.heading, x.body]);
  const body = `
<section class="bg-ink" style="padding:96px 0"><div class="wrap">
  <p class="mono c-grey2 rv">Standards</p>
  <h1 class="t-display rv" style="--d:1;font-size:clamp(56px,6.4vw,96px);margin-top:24px">Editorial standards</h1>
  <p class="rv" style="--d:2;font-size:20px;line-height:30px;max-width:640px;margin-top:24px">${esc(ED.intro)}</p>
  <p class="mono rv" style="--d:3;font-size:12px;color:#b2b5bf;margin-top:24px">Last updated: ${esc(ED.updated)}</p>
</div></section>
<section class="bg-paper" style="padding:96px 0"><div class="wrap">
  <div class="pcols">
    <nav class="ptoc" aria-label="Contents"><p class="mono-s c-muted">Contents</p>${S.map(([h], i) => `<a href="#es${i + 1}">${pad2(i + 1)}&nbsp;&nbsp; ${esc(h)}</a>`).join('')}</nav>
    <div>${S.map(([h, p], i) => `<section class="psec" id="es${i + 1}"><p class="mono-s c-muted">${pad2(i + 1)}</p><h2>${esc(h)}</h2><p>${esc(p)}</p></section>`).join('')}</div>
  </div>
</div></section>
<section class="bg-ink" style="padding:96px 0"><div class="wrap"><h2 class="h-sec-s rv">Read the research behind our work.</h2><p class="rv" style="font-size:18px;color:var(--grey);margin-top:24px">Guides on consumer behaviour, research methods and digital decisions.</p><a class="btn rv" style="margin-top:24px" href="/thinking/">Go to Thinking ${arr}</a></div></section>`;
  return page({ title: 'Editorial standards', desc: ED.intro, path: '/editorial-standards/', body, crumbs: [['Editorial standards', '/editorial-standards/']],
    schema: [{ '@type': 'WebPage', '@id': SITE.url + '/editorial-standards/#webpage', url: SITE.url + '/editorial-standards/', name: 'Editorial standards', description: ED.intro, inLanguage: 'en-GB', isPartOf: { '@id': SITE.url + '/#website' }, about: { '@id': SITE.url + '/#org' }, dateModified: '2026-12-02' }] });
}

/* ================= PRIVACY (Figma 366:2) ================= */
export function privacy() {
  const PV = readJSON('pages/privacy.json');
  const S = PV.sections.map(x => [x.heading, x.body]);
  const body = `
<section class="bg-ink" style="padding:96px 0"><div class="wrap">
  <p class="mono c-grey2 rv">Legal</p>
  <h1 class="t-display rv" style="--d:1;font-size:clamp(64px,7.2vw,104px);margin-top:24px">Privacy policy</h1>
  <p class="rv" style="--d:2;font-size:20px;line-height:30px;max-width:640px;margin-top:24px">${esc(PV.intro)}</p>
  <p class="mono rv" style="--d:3;font-size:12px;color:#b2b5bf;margin-top:24px">Last updated: ${esc(PV.updated)}</p>
</div></section>
<section class="bg-paper" style="padding:96px 0"><div class="wrap">
  ${PV.draftNotice ? `<p class="draft">${esc(PV.draftNotice)}</p>` : ''}
  <div class="pcols">
    <nav class="ptoc" aria-label="Contents"><p class="mono-s c-muted">Contents</p>${S.map(([h], i) => `<a href="#pp${i + 1}">${pad2(i + 1)}&nbsp;&nbsp; ${h}</a>`).join('')}</nav>
    <div>${S.map(([h, p], i) => `<section class="psec" id="pp${i + 1}"><p class="mono-s c-muted">${pad2(i + 1)}</p><h2>${h}</h2><p>${p}</p></section>`).join('')}</div>
  </div>
</div></section>
<section class="bg-ink" style="padding:96px 0"><div class="wrap"><h2 class="h-sec-s rv">Questions about your data?</h2><p class="rv" style="font-size:18px;color:var(--grey);margin-top:24px">Contact us and we will route it to the right person.</p><a class="btn rv" style="margin-top:24px" href="/contact/">Contact us ${arr}</a></div></section>`;
  return page({ title: 'Privacy policy', desc: 'How Cognexa handles information about the people who visit this site and the teams we work with.', path: '/privacy/', body, crumbs: [['Privacy policy', '/privacy/']] });
}

export { VERTS, SVCS };
