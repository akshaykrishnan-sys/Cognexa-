// Free tools hub (/tools/) and the minimum detectable effect calculator for A/B tests.
// Route plugin: build.mjs loads routes(), links and lastmod. No side effects at import.
import { page, esc, arr, SITE } from '../lib.mjs';

const MDE = '/tools/ab-test-mde-calculator/';
const HUB = '/tools/';

export const links = [{ group: 'start', href: HUB, label: 'Free tools' }];
export const lastmod = { [HUB]: '2026-12-23', [MDE]: '2026-12-23' };

const TOOLS = [
  ['/check/', 'Hesitation check', 'Hesitation check: a 2-minute conversion quiz', 'Five questions show the behaviour most likely holding your results back, with three first moves.'],
  ['/tools/pricing-page-scorer/', 'Pricing page checker', 'Pricing page checker: score a pricing page against 12 buying biases', 'Answer twelve questions about your pricing page and get a score out of 100, with what to fix first.'],
  ['/buying-biases/', 'Buying biases library', 'Buying biases library', 'The biases that shape buying decisions, with the research behind each one and how to use it honestly.'],
  [MDE, 'Minimum detectable effect calculator', 'Minimum detectable effect calculator', 'See the smallest lift your traffic can detect in an A/B test, and how many weeks a test would take.'],
  ['/tools/van-westendorp-calculator/', 'Van Westendorp calculator', 'Van Westendorp calculator: find an acceptable price range', 'Paste four price answers per respondent and get the acceptable range, the optimal price point and the four curves.'],
  ['/tools/survey-question-checker/', 'Survey question bias checker', 'Survey question bias checker', 'Paste survey questions and see which are leading, double-barrelled, loaded or hard to answer, with a better way to ask.'],
];

const sel = (id, label, opts, def, hint = '') => `<div class="tl-f"><label for="${id}">${esc(label)}</label><select id="${id}" name="${id.slice(4)}"${hint ? ` aria-describedby="${id}-h"` : ''}>${opts.map(([v, t]) => `<option value="${v}"${v === def ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>${hint ? `<p class="tl-h" id="${id}-h">${esc(hint)}</p>` : ''}</div>`;

const FAQ = [
  ['What is a minimum detectable effect?', 'It is the smallest real change in conversion rate that a test of a given size will reliably pick up. Here it is shown as a relative lift: a 20% lift on a 2% conversion rate means moving from 2% to 2.4%. Smaller changes may still be real, but the test is likely to miss them.'],
  ['Why does low traffic rule out small changes?', 'Conversion data is noisy. With a few hundred visitors per variant, random swings are larger than most real improvements, so only big differences stand out from the noise. More visitors, a higher conversion rate or a longer test all shrink the effect you can detect.'],
  ['Should I run a test if my four-week result is above 20%?', 'Only for bold changes that could plausibly move conversion by that much. For smaller ideas, research gives a better return: talk to customers, watch sessions and find the reason people hesitate, then ship the fix and watch the trend.'],
  ['Does this work for revenue or average order value?', 'No. The formula is for conversion rates, where each visitor either converts or does not. Revenue per visitor needs the spread of order values, which this calculator does not ask for.'],
];

function mdePage() {
  const cite = `<a href="${SITE.url}${MDE}">Minimum detectable effect calculator</a> by <a href="${SITE.url}/">Cognexa Digital</a>`;
  const body = `
<link rel="stylesheet" href="/assets/css/tools.css?v=1">
<section class="bg-ink chk-hero tl-hero"><div class="wrap">
  <p class="tl-crumb"><a href="${HUB}">Free tools</a></p>
  <h1>Minimum detectable effect calculator</h1>
  <p class="s">Enter weekly visitors and your conversion rate. See the smallest lift an A/B test can detect after 1 to 8 weeks, and whether a test is worth running yet. It runs in your browser. Nothing is sent or stored.</p>
</div></section>
<section class="tl-sec"><div class="wrap">
  <form class="tl-calc" data-mde novalidate>
    <fieldset class="tl-in"><legend>Your test</legend>
      <div class="tl-grid">
        <div class="tl-f"><label for="mde-v">Weekly visitors to the page being tested</label><input id="mde-v" name="v" type="number" inputmode="numeric" min="1" step="1" value="1000" required></div>
        <div class="tl-f"><label for="mde-cr">Baseline conversion rate (%)</label><input id="mde-cr" name="cr" type="number" inputmode="decimal" min="0.01" max="99.99" step="0.01" value="2" required></div>
        ${sel('mde-k', 'Variants, including control', [['2', '2 (A and B)'], ['3', '3'], ['4', '4']], '2', 'With more than two, the significance level is split between the comparisons (Bonferroni).')}
        ${sel('mde-c', 'Confidence', [['90', '90%'], ['95', '95%'], ['99', '99%']], '95')}
        ${sel('mde-p', 'Power', [['80', '80%'], ['90', '90%']], '80')}
        ${sel('mde-s', 'Test type', [['2', 'Two-sided'], ['1', 'One-sided']], '2', 'Two-sided checks for a win or a loss. One-sided only checks for a win.')}
      </div>
    </fieldset>
    <p class="tl-err" data-err role="alert" hidden></p>
    <div class="tl-out" aria-live="polite">
      <div class="tl-tw">
        <table class="tl-t">
          <caption>Smallest lift you can detect, by test length</caption>
          <thead><tr><th scope="col">Test length</th><th scope="col">Visitors per variant</th><th scope="col">Smallest detectable lift</th><th scope="col">Absolute change</th></tr></thead>
          <tbody data-rows><tr><td colspan="4">Turn on JavaScript to see the results.</td></tr></tbody>
        </table>
      </div>
      <p class="tl-note">The lift is relative to your conversion rate. The absolute change is in percentage points (pp).</p>
      <div class="tl-verdict" data-verdict>
        <p class="tl-v4" data-v4></p>
        <p class="tl-vt" data-vt></p>
        <p class="tl-vs">The 10% and 20% thresholds behind this verdict are Cognexa defaults, not a statistical rule.</p>
      </div>
      <div class="tl-next">
        <p>Not enough traffic to test? Find out why visitors hesitate first.</p>
        <p class="tl-links"><a href="/services/behavioural-diagnosis/">Behavioural Diagnosis ${arr}</a><a href="/check/">Take the 2-minute hesitation check ${arr}</a></p>
      </div>
    </div>
    <div class="tl-rev">
      <h2>Plan a test for a lift you care about</h2>
      <div class="tl-f tl-lift"><label for="mde-l">I want to detect a lift of</label><span class="tl-u"><input id="mde-l" name="l" type="number" inputmode="decimal" min="0.1" step="0.1" value="20"><span aria-hidden="true">%</span></span></div>
      <p class="tl-plan" data-plan aria-live="polite"></p>
      <p class="tl-h">Weeks are rounded up, with a minimum of two so the test covers at least two full weekly cycles.</p>
    </div>
    <div class="tl-share">
      <label for="mde-url">Share these results (the link holds only the numbers above)</label>
      <div class="tl-copy"><input id="mde-url" type="text" readonly value="${SITE.url}${MDE}"><button type="button" class="tl-btn" data-copy="#mde-url">Copy link</button></div>
      <button type="button" class="tl-reset" data-reset>Reset to the example</button>
    </div>
  </form>
  <aside class="tl-peek"><h2>Do not stop early</h2><p>Decide the test length before you start and read the result at the end. Stopping a test as soon as it looks significant raises the chance of a false win, because every extra look gives random noise another chance to cross the line.</p></aside>
</div></section>
<section class="tl-body"><div class="wrap tl-prose">
  <h2>How it works</h2>
  <p>The calculator uses the standard sample size formula for comparing two conversion rates with a z-test. In words: take the z value for your confidence level times the spread you would expect if nothing changed, add the z value for your power times the spread you would expect if the change were real, square the total, then divide by the square of the difference between the two rates. That gives the visitors each variant needs.</p>
  <p>To find the smallest detectable lift, it works backwards. It splits your weekly visitors evenly across the variants, multiplies by the number of weeks, then searches for the lift whose required sample size matches the visitors you have. With three or four variants, the significance level is divided by the number of comparisons with control.</p>
  <h2>Worked example</h2>
  <p>A page gets 1,000 visitors a week and converts at 2%. Split between A and B, each variant sees 500 visitors a week, or 2,000 after four weeks. At 95% confidence and 80% power, the formula says the smallest lift that test can reliably detect is about 72%: from 2% to roughly 3.4%. Few page changes do that. Detecting a 20% lift would take 21,109 visitors per variant, which is 43 weeks at this traffic. These numbers come from the formula, not from client data.</p>
  <p>This is why low-traffic sites get more from research than from testing small tweaks. Find the reason people hesitate, fix it, and save testing for bold changes.</p>
  <h2>Limits</h2>
  <ul>
    <li>It assumes each visitor is counted once and traffic is split evenly between variants.</li>
    <li>It covers conversion rates only, not revenue or order value.</li>
    <li>It uses a normal approximation, which is less accurate when very few conversions are expected.</li>
    <li>It plans a fixed-length test read once at the end. It does not cover sequential or Bayesian methods.</li>
  </ul>
  <h2>Questions</h2>
  <div class="tl-faq">${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
  <div class="tl-cite">
    <h2>Cite this tool</h2>
    <p>Free to link to from articles, course notes and documentation. Copy the HTML below.</p>
    <label class="tl-vh" for="mde-cite">HTML to cite this tool</label>
    <textarea id="mde-cite" readonly rows="3">${esc(cite)}</textarea>
    <button type="button" class="tl-btn" data-copy="#mde-cite">Copy HTML</button>
  </div>
  <p class="tl-more">Not enough traffic to test? Read <a href="/thinking/cro-for-low-traffic-websites/">CRO for low traffic websites</a>. More free tools: <a href="${HUB}">see them all</a>.</p>
</div></section>
<script type="module" src="/assets/js/mde.js?v=1"></script>`;
  const url = SITE.url + MDE;
  const schema = [
    { '@type': 'WebApplication', '@id': url + '#app', name: 'Minimum detectable effect calculator', url, applicationCategory: 'BusinessApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'GBP' }, publisher: { '@id': SITE.url + '/#org' }, inLanguage: 'en-GB',
      description: 'A free calculator that shows the smallest lift an A/B test can detect from weekly visitors and conversion rate, and how many weeks a test needs.' },
    { '@type': 'FAQPage', '@id': url + '#faq', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ];
  return page({ title: 'Minimum detectable effect calculator', desc: 'Enter weekly visitors and your conversion rate. See the smallest lift you can detect after 1 to 8 weeks, and whether an A/B test is worth running yet.', path: MDE, active: '', body, schema, crumbs: [['Free tools', HUB], ['Minimum detectable effect calculator', MDE]], ogImage: '/assets/img/og-mde.jpg' });
}

function hubPage() {
  const body = `
<link rel="stylesheet" href="/assets/css/tools.css?v=1">
<section class="bg-ink chk-hero tl-hero"><div class="wrap">
  <h1>Free tools</h1>
  <p class="s">Small tools for finding where people hesitate and what is worth changing. They run in your browser, and nothing you enter is sent unless you choose to send it.</p>
</div></section>
<section class="tl-sec"><div class="wrap">
  <ul class="tl-hub">${TOOLS.map(([href, name, line, more]) => `<li><a href="${href}"><span class="tl-hn">${esc(line)}</span><span class="tl-hp">${esc(more)}</span><span class="tl-ha">Open ${esc(name.toLowerCase().startsWith('buying') ? 'the library' : 'the tool')} ${arr}</span></a></li>`).join('')}</ul>
  <div class="tl-next tl-hubnext"><p>Want someone to find the reason for you?</p><p class="tl-links"><a href="/services/behavioural-diagnosis/">See Behavioural Diagnosis ${arr}</a></p></div>
</div></section>`;
  const url = SITE.url + HUB;
  const schema = [{ '@type': 'CollectionPage', '@id': url + '#webpage', name: 'Free CRO and pricing tools', url, inLanguage: 'en-GB', isPartOf: { '@id': SITE.url + '/#website' }, publisher: { '@id': SITE.url + '/#org' },
    mainEntity: { '@type': 'ItemList', itemListElement: TOOLS.map(([href, name], i) => ({ '@type': 'ListItem', position: i + 1, url: SITE.url + href, name })) } }];
  return page({ title: 'Free CRO and pricing tools', desc: 'Free tools from Cognexa: a 2-minute hesitation check, a pricing page checker, a buying biases library and a minimum detectable effect calculator.', path: HUB, active: '', body, schema, crumbs: [['Free tools', HUB]], ogImage: '/assets/img/og-tools.jpg' });
}

export function routes() {
  return { [HUB]: hubPage(), [MDE]: mdePage() };
}
