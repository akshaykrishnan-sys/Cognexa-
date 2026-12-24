/* Checkout abandonment audit: a Behavioural Diagnosis scoped to one checkout (basket to order confirmation, mobile and desktop).
   Productised entry page for checkout and cart abandonment searches. Every claim here is reused from site copy:
   the deliverables, timing, needs and pricing terms from diagnosis() in src/pages.mjs, platforms from content/industries/e-commerce.json,
   where we work from the About FAQ. No price: the owner has not set one. Route plugin: routes() returns { path: html }. */
import { page, esc, arr, SITE } from '../lib.mjs';

const P = '/services/checkout-audit/';
const DIAG = '/services/behavioural-diagnosis/';
const SERVICE = 'Checkout audit';
const CONTACT = `/contact/?service=${encodeURIComponent(SERVICE)}`;

export const links = [{ group: 'services', href: P, label: 'Checkout abandonment audit' }];
export const lastmod = { [P]: '2026-12-23' };

/* layout classes come from the market service pages; checkout-audit.css holds the few extra rules */
const CSS = '<link rel="stylesheet" href="/assets/css/markets.css?v=1">\n<link rel="stylesheet" href="/assets/css/checkout-audit.css?v=1">';
const NDA = 'We sign an NDA before any data is shared and work within your security and privacy policies.';
const REPLY = 'We reply within one working day.';
/* the five deliverables, verbatim from diagnosis() in src/pages.mjs */
const RECV = ['A hesitation map: every point where people stall, with the evidence for each.', 'A behavioural diagnosis: the doubt, effort, risk or habit behind each pause, tested against your data.', 'A prioritised plan: the changes worth making, ranked by likely impact and effort.', 'A measurement plan: the one behaviour to move, its baseline and how to read the result.', 'A readout with your team, and the full report to keep.'];

const sec = (id, h, inner, tone = '') => `<section class="mkt-sec ca-sec${tone ? ' ' + tone : ''}" aria-labelledby="${id}"><div class="wrap mkt-g">
  <h2 id="${id}" class="mkt-h rv">${esc(h)}</h2>
  <div class="mkt-b rv" style="--d:1">${inner}</div>
</div></section>`;
const list = (items) => `<ul class="dg-list">${items.map(x => `<li>${x}</li>`).join('')}</ul>`;

function checkoutAudit() {
  const title = 'Checkout Abandonment Audit for Ecommerce';
  const desc = 'A behavioural audit of one checkout, from basket to order confirmation, on mobile and desktop. Find where shoppers abandon and why. Shopify and custom stores.';
  const lede = 'A checkout abandonment audit is a Behavioural Diagnosis scoped to one checkout: from the basket to the order confirmation page, on mobile and on desktop. It shows where shoppers stall, the doubt behind each pause, and which changes to make first. It usually takes two to three weeks. The price depends on the scope and nature of the work, and is agreed in writing after a 15-minute fit call.';

  const faqs = [
    ['How much does a checkout audit cost?', 'We do not publish prices. The price depends on the scope and nature of the work, so we propose it after a 15-minute fit call, once we know your checkout and the data you have, and agree it in writing before work starts.'],
    ['How long does it take?', 'Usually two to three weeks for one checkout, depending on the data available.'],
    ['Can you audit a Shopify checkout?', 'Yes. We work inside Shopify, Magento and custom stacks, so findings become changes on the platform you already run, without a rebuild.'],
    ['Do we need a lot of traffic?', 'No. A/B tests need a lot of traffic to show a real difference. The audit does not wait for a test to finish: it uses your analytics, session evidence and customer interviews to find what to change first.'],
    ['Do you make the changes too?', 'If you want us to. You keep the diagnosis and the plan. Act on it with your own team, or ask us to make the change and measure it.'],
    ['Do you work with UK stores?', 'Yes. Cognexa Consulting Limited is registered in England and Wales, and part of the team works from Bangalore, India. We work remotely with brands in the UK, the US, the UAE and the wider Gulf, and India.'],
    ['Is our customer data safe?', NDA],
  ];

  const body = `${CSS}
<section class="sv-hero bg-paper mkt-hero"><div class="wrap">
  <p class="mono c-muted rv"><a href="/services/">Services</a> / Checkout abandonment audit</p>
  <h1 class="t-display rv" style="--d:1">Checkout abandonment audit: find out why shoppers leave at the last step.</h1>
  <p class="cw-lede mkt-lede rv" style="--d:2">${esc(lede)}</p>
  <div class="ctas rv" style="--d:3"><a class="btn" href="${CONTACT}">Book a call ${arr}</a><a class="link" href="/check/">Take the 2-minute hesitation check</a></div>
</div></section>
${sec('ca-for', 'Who it is for', `
  <p>Online stores where people reach the checkout and do not finish. For example:</p>
  ${list([
    'Shoppers add to the basket, but few of them complete payment.',
    'Mobile shoppers finish the checkout less often than desktop shoppers.',
    'You changed the checkout, the payment provider or the delivery options, and orders dipped.',
    'A checkout redesign is planned and you want evidence before you commit.',
  ])}`)}
${sec('ca-scope', 'What the audit covers', `
  <p>One checkout, end to end: the basket, delivery details, account or guest checkout, payment, and the order confirmation page. We look at it on mobile and on desktop.</p>
  <p>Each pause is read against the doubts that most often sit behind last-step hesitation:</p>
  ${list([
    '<b>Price</b>: is this the real total, or will fees appear late?',
    '<b>Trust</b>: is this shop real, and is my money safe?',
    '<b>Effort</b>: forms, accounts and errors.',
    '<b>Delivery and returns</b>: what if it is late, or wrong?',
    '<b>Payment</b>: can I pay the way I expect?',
  ])}
  <p>Each doubt and the fix it needs is explained in our guide <a class="link" href="/thinking/why-shoppers-hesitate/">Why shoppers abandon carts at the last step</a>. The audit tests which of them, if any, is costing your store orders.</p>`, 'bg-paper2')}
${sec('ca-recv', 'What you receive', `
  <p>The same five deliverables as every <a class="link" href="${DIAG}">Behavioural Diagnosis</a>, written for your checkout:</p>
  <ul class="dg-recv">${RECV.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`)}
${sec('ca-need', 'What we need from you', `
  ${list([
    'Access to your analytics and any research you already have.',
    'Time with the people closest to the customer. We arrange customer interviews with you.',
    esc(NDA),
  ])}`, 'bg-paper2')}
${sec('ca-ab', 'Before you A/B test the checkout', `
  <p>A/B tests need a lot of traffic to show a real difference, and a checkout only sees the shoppers who got that far. The audit does not wait for a test to finish. It uses your analytics, session evidence and customer interviews to find what to change first, and the measurement plan says how to read the result.</p>
  <p>To see what your own traffic can detect, try our free <a class="link" href="/tools/ab-test-mde-calculator/">minimum detectable effect calculator</a>. It shows the smallest lift a test could pick up after one to eight weeks.</p>`)}
${sec('ca-check', 'A checklist audit or a behavioural one?', `
  <p>A checklist audit compares your checkout with a list of good practice. That is a useful start, and you can run one yourself with our free <a class="link" href="/thinking/behavioural-ux-audit-checklist/">behavioural UX audit checklist</a>.</p>
  <p>A behavioural audit starts from your shoppers instead: where they stall in your data, and why. Each reason is tested against your analytics and what customers tell us, so the plan ranks changes for your checkout, not for an average one.</p>`, 'bg-paper2')}
${sec('ca-not', 'What it is not', `
  ${list([
    'Not a rebuild or a move to a new platform. Findings become changes on the store you already run.',
    'Not a whole-site audit. Product pages, ads and email sit outside the scope unless we agree otherwise on the call.',
    'Not a testing programme. The audit tells you what to change and how to measure it. Building and testing the change is separate, if you want it.',
    'Not a promised uplift. We agree one behaviour to move and its baseline, and the measurement plan shows how to read what happens.',
  ])}
  <p>If a wider look suits you better, the <a class="link" href="${DIAG}">Behavioural Diagnosis</a> can cover another purchase path, product or process. Selling online more broadly? See our <a class="link" href="/industries/e-commerce/">e-commerce work</a>.</p>`)}
${sec('ca-start', 'Price and how work starts', `
  ${list([
    `Book a call from our <a class="link" href="${CONTACT}">contact page</a>, or email <a class="link" href="mailto:hello@cognexadigital.com">hello@cognexadigital.com</a>. ${esc(REPLY)}`,
    'In a 15-minute fit call with one of the three founders, we agree the checkout, the question and the scope, or tell you plainly that an audit is not the right next step.',
    'The price depends on the scope and nature of the work. We propose it after the fit call, and it is agreed in writing before work starts.',
  ])}
  <p>Not ready for a call? The free <a class="link" href="/check/">2-minute hesitation check</a> names the behaviour most likely holding your results back.</p>`, 'bg-paper2')}
<section class="sv-price bg-paper mkt-faq" aria-labelledby="ca-fq"><div class="wrap">
  <div class="sv-price-h"><h2 id="ca-fq" class="h-sec-s rv">Questions before you book.</h2></div>
  <div class="faq">${faqs.map(([q, a], i) => `<details class="rv" style="--d:${i}"><summary>${esc(q)}<i aria-hidden="true">+</i></summary><div class="ans"><p>${esc(a)}</p></div></details>`).join('')}</div>
</div></section>
<!-- class order matters: build.mjs adds its own call line only to sections whose class starts with ccta; this one says who the call is with itself -->
<section class="mkt-cta ccta" aria-labelledby="cc-h"><div class="wrap"><div class="in">
  <h2 id="cc-h" class="rv">Start with one checkout.</h2>
  <p class="rv" style="--d:1">Tell us where shoppers drop out, and we will tell you whether a checkout audit is the right next step.</p>
  <div class="ctas rv" style="--d:2"><a class="btn" href="${CONTACT}">Book a call ${arr}</a></div>
  <p class="mc ca-mc rv" style="--d:3">${esc(REPLY)} You speak with one of the three founders.</p>
</div></div></section>`;

  const url = SITE.url + P;
  const schema = [
    { '@type': 'Service', '@id': url + '#service', url, name: 'Checkout abandonment audit', alternateName: ['Cart abandonment audit', 'Shopify checkout audit', 'Ecommerce checkout audit'], serviceType: 'Checkout abandonment audit',
      description: 'A Behavioural Diagnosis scoped to one ecommerce checkout, from basket to order confirmation on mobile and desktop. It finds where shoppers stall and why, with a hesitation map, a prioritised plan and a measurement plan.',
      provider: { '@id': SITE.url + '/#org' }, isRelatedTo: { '@id': SITE.url + DIAG + '#service' },
      areaServed: ['United Kingdom', 'United States', 'United Arab Emirates', 'Saudi Arabia', 'India'].map(name => ({ '@type': 'Country', name })) },
    { '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ];
  return page({ title, desc, path: P, active: 'services', body, crumbs: [['Services', '/services/'], ['Checkout abandonment audit', P]], schema, ogImage: '/assets/img/og-checkout-audit.jpg' });
}

export function routes() {
  return { [P]: checkoutAudit() };
}
