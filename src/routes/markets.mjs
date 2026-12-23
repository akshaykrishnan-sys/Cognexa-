/* Service pages for buyers in specific markets: UAE and Saudi brands, and US brands.
   These are service pages, not location pages. Cognexa has no office in Dubai, Riyadh or New York,
   and the copy says so plainly. Route plugin: routes() returns { path: html }, links feed the footer. */
import { page, esc, arr, SITE } from '../lib.mjs';

const UAE = '/services/for-uae-brands/';
const US = '/services/for-us-brands/';

export const links = [
  { group: 'services', href: UAE, label: 'For UAE and Saudi brands' },
  { group: 'services', href: US, label: 'For US brands' },
];
export const lastmod = { [UAE]: '2026-12-23', [US]: '2026-12-23' };

/* shared facts, quoted from site copy */
const NDA = 'We sign an NDA before any data is shared and work within your security and privacy policies.';
const REPLY = 'We reply within one working day.';
const CSS = '<link rel="stylesheet" href="/assets/css/markets.css?v=1">';
/* the five deliverables, verbatim from diagnosis() in src/pages.mjs */
const RECV = ['A hesitation map: every point where people stall, with the evidence for each.', 'A behavioural diagnosis: the doubt, effort, risk or habit behind each pause, tested against your data.', 'A prioritised plan: the changes worth making, ranked by likely impact and effort.', 'A measurement plan: the one behaviour to move, its baseline and how to read the result.', 'A readout with your team, and the full report to keep.'];
const READ = {
  why: ['/thinking/why-shoppers-hesitate/', 'Why shoppers hesitate at the last click'],
  biases: ['/thinking/cognitive-biases-in-purchasing/', 'Cognitive biases in purchasing decisions: a practical glossary'],
  audit: ['/thinking/behavioural-ux-audit-checklist/', 'A behavioural UX audit checklist for conversion'],
  cro: ['/thinking/what-is-conversion-rate-optimisation/', 'What is conversion rate optimisation? A plain guide to CRO'],
  uae: ['/thinking/uae-checkout-abandonment/', 'Why UAE shoppers abandon checkout'],
  ramadan: ['/thinking/ramadan-2027-ecommerce/', 'Ramadan 2027 ecommerce: how UAE and Saudi shoppers buy'],
  cost: ['/thinking/cro-audit-cost/', 'How much does a CRO audit cost? Published prices compared'],
  checkout: ['/services/checkout-audit/', 'Checkout abandonment audit'],
};

const contactHref = (service) => `/contact/?service=${encodeURIComponent(service)}`;

const hero = ({ crumb, h1, lede, service }) => `<section class="sv-hero bg-paper mkt-hero"><div class="wrap">
  <p class="mono c-muted rv"><a href="/services/">Services</a> / ${esc(crumb)}</p>
  <h1 class="t-display rv" style="--d:1">${esc(h1)}</h1>
  <p class="cw-lede mkt-lede rv" style="--d:2">${esc(lede)}</p>
  <div class="ctas rv" style="--d:3"><a class="btn" href="${contactHref(service)}">Book a call ${arr}</a><a class="link" href="/check/">Take the 2-minute hesitation check</a></div>
</div></section>`;

/* one section: heading on the left, body on the right */
const sec = (id, h, inner, tone = '') => `<section class="mkt-sec${tone ? ' ' + tone : ''}" aria-labelledby="${id}"><div class="wrap mkt-g">
  <h2 id="${id}" class="mkt-h rv">${esc(h)}</h2>
  <div class="mkt-b rv" style="--d:1">${inner}</div>
</div></section>`;

const readList = (keys) => `<ul class="mkt-read">${keys.map(k => `<li><a class="link" href="${READ[k][0]}">${esc(READ[k][1])}</a></li>`).join('')}</ul>`;

const diagnosisSec = (id) => sec(id, 'Start with a Behavioural Diagnosis', `
  <p>Most work with Cognexa begins with a Behavioural Diagnosis: a fixed-scope study of one purchase path, product or process. It usually takes two to three weeks. You receive:</p>
  <ul class="dg-recv">${RECV.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
  <p>From you, we need access to your analytics and any research you already have, and time with the people closest to the customer. Afterwards you keep the diagnosis and the plan. Act on it with your own team, or ask us to make the change and measure it.</p>
  <p class="mkt-more"><a class="link" href="/services/behavioural-diagnosis/">How the Behavioural Diagnosis works ${arr}</a></p>`);

const startSec = (id, service, when) => sec(id, 'How work starts', `
  <ul class="dg-list">
    <li>Book a call from our <a class="link" href="${contactHref(service)}">contact page</a>, or email <a class="link" href="mailto:hello@cognexadigital.com">hello@cognexadigital.com</a>. ${esc(REPLY)}</li>
    <li>You speak with one of the three founders, ${esc(when)}. In 15 minutes we agree the focus, the question and the scope of your diagnosis, or tell you plainly that behavioural work is not the right next step.</li>
    <li>Terms are agreed in writing before work starts, and the NDA is signed before any data is shared.</li>
  </ul>`);

const faqSec = (faqs) => `<section class="sv-price bg-paper mkt-faq" aria-labelledby="mkt-fq"><div class="wrap">
  <div class="sv-price-h"><h2 id="mkt-fq" class="h-sec-s rv">Questions before you book.</h2></div>
  <div class="faq">${faqs.map(([q, a], i) => `<details class="rv" style="--d:${i}"><summary>${esc(q)}<i aria-hidden="true">+</i></summary><div class="ans"><p>${esc(a)}</p></div></details>`).join('')}</div>
</div></section>`;

/* class order matters: build.mjs adds a "Head of Behavioural Growth" line to sections whose class starts with ccta; these pages say who the call is with themselves */
const closing = (h, p, service) => `<section class="mkt-cta ccta" aria-labelledby="cc-h"><div class="wrap"><div class="in">
    <h2 id="cc-h" class="rv">${esc(h)}</h2>
    <p class="rv" style="--d:1">${esc(p)}</p>
    <div class="ctas rv" style="--d:2"><a class="btn" href="${contactHref(service)}">Book a call ${arr}</a></div>
    <p class="mc rv" style="--d:3">${esc(REPLY)} You speak with one of the three founders.</p>
  </div></div></section>`;

const faqLd = (faqs) => ({ '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const serviceLd = (path, name, desc, countries) => ({ '@type': 'Service', '@id': SITE.url + path + '#service', url: SITE.url + path, name, serviceType: 'Behavioural science consulting', description: desc, provider: { '@id': SITE.url + '/#org' }, areaServed: countries.map(c => ({ '@type': 'Country', name: c })) });

/* ======================= UAE AND SAUDI BRANDS ======================= */
function uaePage() {
  const service = 'UAE and Saudi brands';
  const title = 'CRO and Behavioural Insight for UAE Brands';
  const desc = 'Behavioural science and conversion work for UAE and Saudi brands. Registered in London, team in Bangalore. No Dubai office. Founder-led calls.';
  const lede = 'Cognexa Digital is a behavioural science and consumer insights consultancy that also builds what it finds. We take on work for brands in the UAE and Saudi Arabia. The company is registered in London, and part of our team works from Bangalore, which is 90 minutes ahead of Dubai and two and a half hours ahead of Riyadh, so your morning is our working day too. We do not have an office in Dubai or Riyadh. What we offer instead: a founder on your first call, a reply within one working day, and a Behavioural Diagnosis that shows where customers stall on your site, product or process, and why.';
  const faqs = [
    ['Do you have an office in Dubai?', 'No. The company is registered in London and part of the team works from Bangalore. We work with Gulf clients remotely.'],
    ['How do calls work across time zones?', 'Bangalore is 90 minutes ahead of Dubai and two and a half hours ahead of Riyadh, so our team is already at work when your day starts. Calls can be booked on any weekday. Pick a time on our contact page and we confirm the slot by email within one working day.'],
    ['Who will I speak to?', 'One of the three founders. A founder reads every message, and we reply within one working day.'],
    ['Is our data safe with you?', NDA],
  ];
  const tz = [
    ['Dubai', '+4', '10:00'],
    ['Riyadh', '+3', '09:00'],
    ['Bangalore', '+5:30', '11:30'],
    ['London', '+0 in winter, +1 from 28 March 2027', '06:00 in winter, 07:00 from 28 March 2027'],
  ];
  const body = `${CSS}
${hero({ crumb: 'For UAE and Saudi brands', h1: 'Why customers in the UAE hesitate, and how to fix it.', lede, service })}
${sec('mkt-how', 'How we work with Gulf brands without an office there', `
  <p>We work with Gulf clients remotely, and the clock is on our side. Our team in Bangalore starts work before Dubai and Riyadh do, and London overlaps with your afternoon.</p>
  <div class="mkt-tw"><table class="mkt-tz">
    <caption>The same moment in four cities</caption>
    <thead><tr><th scope="col">City</th><th scope="col">Hours ahead of UTC</th><th scope="col">When it is 10:00 in Dubai</th></tr></thead>
    <tbody>${tz.map(([c, o, t]) => `<tr><th scope="row">${esc(c)}</th><td>${esc(o)}</td><td>${esc(t)}</td></tr>`).join('')}</tbody>
  </table></div>
  <p>Calls can be booked on any weekday. Monday to Thursday suits both the UAE and the Saudi working week. The first call is with one of the three founders, and ${REPLY.charAt(0).toLowerCase() + REPLY.slice(1)}</p>
  <p>${esc(NDA)}</p>`)}
${sec('mkt-where', 'Where Gulf buyers hesitate', `
  <p>We do not arrive with a theory about Gulf shoppers. A diagnosis starts with questions and lets your data answer them. Three we would raise early with a brand selling in the UAE or Saudi Arabia:</p>
  <ul class="dg-list">
    <li>How do payment choices, such as cash on delivery, change what people do at checkout?</li>
    <li>How do seasonal peaks, such as Ramadan, change when people browse, what they compare and when they buy?</li>
    <li>What happens when a journey switches between Arabic and English, for example from an advert to a product page, or from a page to a form?</li>
  </ul>
  <p>Each answer comes from your analytics, your existing research and the journey itself, not from a general rule about the region. For the thinking behind these questions:</p>
  ${readList(['uae', 'ramadan', 'why', 'checkout'])}`, 'bg-paper2')}
${diagnosisSec('mkt-dg')}
${sec('mkt-work', 'Work in the region', `
  <p>Work shown on our <a class="link" href="/">homepage</a> includes two film permit services in the region:</p>
  <ul class="dg-list">
    <li><b>Saudi Film Permit</b>: film permit service, Saudi Arabia. One clear Apply now path, repeated as the page builds confidence.</li>
    <li><b>UAE Film Permit</b>: film permit service, UAE. Locations sell the destination first, so the permit feels like the easy next step.</li>
  </ul>`, 'bg-paper2')}
${startSec('mkt-start', service, 'on a weekday call')}
${sec('mkt-lang', 'Language', `
  <p>We work in English. If your customer journey runs in Arabic, tell us on the call and we will say plainly what we can and cannot cover.</p>`)}
${faqSec(faqs)}
${closing('Start with one call.', 'Fifteen minutes with one of the three founders. Tell us where customers stall, and we will tell you whether a Behavioural Diagnosis is the right next step.', service)}`;
  return page({ title, desc, path: UAE, active: 'services', body, crumbs: [['Services', '/services/'], ['For UAE and Saudi brands', UAE]],
    schema: [serviceLd(UAE, 'Behavioural Diagnosis and conversion work for UAE and Saudi brands', desc, ['United Arab Emirates', 'Saudi Arabia']), faqLd(faqs)] });
}

/* ======================= US BRANDS ======================= */
function usPage() {
  const service = 'US brands';
  /* the title uses US spelling on purpose, for US searches; the body stays British */
  const title = 'Behavioral Science and CRO for US Brands';
  const desc = 'A UK behavioural science consultancy that works with US brands, with calls in US morning hours. Find why customers hesitate, then fix it.';
  const lede = 'Cognexa Digital is a behavioural science and consumer insights consultancy registered in England and Wales, with part of the team in Bangalore. We do not have a US office. We work with US brands remotely. Work shown on our homepage includes product pages for Kate Spade New York, Pelican and Case-Mate, and a site for OptioRx, a US pharmacy. Most engagements start with a Behavioural Diagnosis: a fixed-scope study of one purchase path, product or process that shows where people stall and why, usually in two to three weeks.';
  const faqs = [
    ['Do you have a US office?', 'No. The company is registered in England and Wales, and part of the team works from Bangalore. We work with US brands remotely.'],
    ['Is it behavioral or behavioural?', 'Same discipline. We are a UK company, so we write behavioural.'],
    ['How do calls work across time zones?', 'We hold US calls in your morning, which is our afternoon in London. In winter, London 14:30, 16:00 and 17:30 are 09:30, 11:00 and 12:30 in New York. From the West Coast, email hello@cognexadigital.com and we will find a time.'],
    ['Who will I speak to?', 'One of the three founders. A founder reads every message, and we reply within one working day.'],
  ];
  const slots = [['14:30', '09:30', '10:30'], ['16:00', '11:00', '12:00'], ['17:30', '12:30', '13:30']];
  const body = `${CSS}
${hero({ crumb: 'For US brands', h1: 'Behavioural science for US brands, from a team that also builds the fix.', lede, service })}
${sec('mkt-atl', 'Working across the Atlantic', `
  <p>We hold US calls in your morning, which is our afternoon in London. In winter, New York is five hours behind London.</p>
  <div class="mkt-tw"><table class="mkt-tz">
    <caption>Call times on our contact page, in London and New York</caption>
    <thead><tr><th scope="col">London</th><th scope="col">New York, in winter</th><th scope="col">New York, 14 to 28 March 2027</th></tr></thead>
    <tbody>${slots.map(([l, n, m]) => `<tr><th scope="row">${l}</th><td>${n}</td><td>${m}</td></tr>`).join('')}</tbody>
  </table></div>
  <p>Watch March. US clocks change on 14 March 2027 and UK clocks on 28 March 2027. For those two weeks New York is four hours behind London, not five, so the same London times fall an hour later in New York. From 28 March the five-hour gap returns.</p>
  <p>From the West Coast, email <a class="link" href="mailto:hello@cognexadigital.com">hello@cognexadigital.com</a> and we will find a time.</p>`)}
${sec('mkt-look', 'What we look at', `
  <p>Conversion work often starts with tests. We start one step earlier, with where people stall on one purchase path, product or process, and the doubt, effort, risk or habit behind each pause. Then we fix it, and measure the one behaviour that matters.</p>
  <p>If you want to see how we think before you book a call:</p>
  ${readList(['cost', 'checkout', 'biases', 'cro'])}`, 'bg-paper2')}
${diagnosisSec('mkt-dg')}
${sec('mkt-data', 'Contracts and data', `
  <p>${esc(NDA)}</p>`, 'bg-paper2')}
${startSec('mkt-start', service, 'on a call in your morning')}
${faqSec(faqs)}
${closing('Start with one call.', 'Fifteen minutes with one of the three founders, in your morning. Tell us where customers stall, and we will tell you whether a Behavioural Diagnosis is the right next step.', service)}`;
  return page({ title, desc, path: US, active: 'services', body, crumbs: [['Services', '/services/'], ['For US brands', US]],
    schema: [serviceLd(US, 'Behavioural Diagnosis and conversion work for US brands', desc, ['United States']), faqLd(faqs)] });
}

export function routes() {
  return { [UAE]: uaePage(), [US]: usPage() };
}
