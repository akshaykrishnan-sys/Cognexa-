// Van Westendorp price sensitivity calculator (/tools/van-westendorp-calculator/).
// Route plugin: build.mjs loads routes() and lastmod. No side effects at import.
// The maths lives in public/assets/js/vw.js and is checked by tools/vw-check.mjs.
import { page, esc, arr, SITE } from '../lib.mjs';

const VW = '/tools/van-westendorp-calculator/';
const HUB = '/tools/';
const NAME = 'Van Westendorp price sensitivity calculator';

export const lastmod = { [VW]: '2026-12-23' };

/* the four questions in the standard order, with the column each answer goes in */
const QUESTIONS = [
  ['Too cheap', 'At what price would you consider the product so cheap that you would doubt its quality?'],
  ['Cheap', 'At what price would you consider the product a bargain, a great buy for the money?'],
  ['Expensive', 'At what price would you say the product is starting to get expensive, though you would still consider it?'],
  ['Too expensive', 'At what price would the product be so expensive that you would not consider buying it?'],
];

const FAQ = [
  ['What is the Van Westendorp price sensitivity meter?', 'It is a survey method for pricing. Each respondent gives four prices: too cheap, cheap, expensive and too expensive. For every price, you plot the share of people who would put it in each group. Where those four curves cross gives a range of prices people find acceptable, and two reference points inside it.'],
  ['What is the difference between the optimal price point and the indifference price point?', 'The optimal price point is where as many people say the price is too cheap as say it is too expensive. The indifference price point is where as many people call it a bargain as call it expensive. They are often close, but neither is a forecast of sales or revenue.'],
  ['Why do other calculators give a different range?', 'Sources define the two ends of the range in two ways. One uses the "cheap" and "expensive" curves. The other uses their opposites, "not cheap" and "not expensive", which usually gives a wider range. This calculator uses the first by default and lets you switch, so you can match another tool or report.'],
  ['How many respondents do I need?', 'There is no single published minimum. This calculator warns below 50 valid answers, because with fewer the curves move in big steps and a few answers can shift the crossing points. That 50 is a Cognexa rule of thumb. Also make sure the people you ask are the people who would buy.'],
  ['Does the optimal price point maximise revenue?', 'No. The questions ask what people think of a price, not whether they would buy at it, so the method cannot show how many people would buy or what revenue would follow. Use the range to choose prices to test, then test them with real buyers.'],
  ['Is my data uploaded anywhere?', 'No. Pasted text and CSV files are read by your browser on your device. Nothing is sent to Cognexa or anyone else, and nothing is stored after you close the page.'],
];

const sel = (id, label, opts, def) => `<div class="tl-f"><label for="${id}">${esc(label)}</label><select id="${id}">${opts.map(([v, t]) => `<option value="${v}"${v === def ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></div>`;

function vwPage() {
  const cite = `<a href="${SITE.url}${VW}">Van Westendorp price sensitivity calculator</a> by <a href="${SITE.url}/">Cognexa Digital</a>`;
  const cols = ['Too cheap', 'Cheap', 'Expensive', 'Too expensive'].map((l, i) => `<div class="tl-f"><label for="vw-col${i}">${l}</label><select id="vw-col${i}"><option value="${i}">Column ${i + 1}</option></select></div>`).join('');
  const card = (k, name) => `<div class="vw-pt"><p class="vw-pk">${name} (${k})</p><p class="vw-pv" data-pt="${k}">&nbsp;</p><p class="vw-pd" data-def="${k}"></p></div>`;
  const body = `
<link rel="stylesheet" href="/assets/css/tools.css?v=1">
<link rel="stylesheet" href="/assets/css/vw.css?v=1">
<section class="bg-ink chk-hero tl-hero"><div class="wrap">
  <p class="tl-crumb"><a href="${HUB}">Free tools</a></p>
  <h1>Van Westendorp calculator</h1>
  <p class="s">Paste four price answers per respondent. Get the acceptable price range, the optimal and indifference price points, the four curves and a plain-English reading. It runs in your browser. Nothing is sent or stored.</p>
</div></section>
<section class="tl-sec vw-sec"><div class="wrap">
  <div class="vw-qs">
    <h2>Ask these four questions</h2>
    <p class="vw-lede">Show people the product first, then ask the questions in this order. Each answer is a price. Keep each person's four answers on one row, in the same order.</p>
    <dl class="vw-ql" id="vw-q">${QUESTIONS.map(([k, q]) => `<div><dt>${k}</dt><dd>${esc(q)}</dd></div>`).join('')}</dl>
    <button type="button" class="tl-btn vw-ghost" data-copy="#vw-q">Copy the questions</button>
  </div>

  <form class="tl-calc vw-calc" data-vw novalidate>
    <fieldset class="tl-in"><legend>Your answers</legend>
      <div class="tl-f vw-ta">
        <label for="vw-data">One respondent per row: too cheap, cheap, expensive, too expensive</label>
        <textarea id="vw-data" rows="9" spellcheck="false" autocomplete="off" aria-describedby="vw-data-h">too_cheap,cheap,expensive,too_expensive</textarea>
        <p class="tl-h" id="vw-data-h">Comma, tab or semicolon separated, for example a column copied from a spreadsheet. A header row is fine. Currency signs and thousands separators are removed. Rows with a missing value, or with answers out of order, are left out and counted.</p>
      </div>
      <div class="vw-acts">
        <label class="tl-btn vw-file" for="vw-file">Upload CSV</label>
        <input id="vw-file" class="tl-vh" type="file" accept=".csv,.tsv,.txt,text/csv,text/plain">
        <button type="button" class="tl-btn vw-ghost" data-sample-load>Load sample data</button>
        <button type="button" class="tl-reset" data-clear>Clear</button>
      </div>
      <p class="vw-sample" data-sample hidden><strong>Illustrative sample, not real survey data.</strong> 200 made-up respondents, plus two rows that break the rules (one out of order, one with a missing value) to show how cleaning works.</p>
      <p class="vw-status" data-status aria-live="polite">Turn on JavaScript to use the calculator.</p>
    </fieldset>

    <fieldset class="tl-in vw-set"><legend>Settings</legend>
      <div class="tl-grid">
        ${sel('vw-cur', 'Currency (changes the label only)', [['GBP', 'Pounds sterling (GBP)'], ['USD', 'US dollars (USD)'], ['EUR', 'Euros (EUR)'], ['AED', 'UAE dirhams (AED)'], ['SAR', 'Saudi riyals (SAR)']], 'GBP')}
        <div class="tl-f"><label for="vw-mine">Your current or planned price (optional)</label><input id="vw-mine" type="text" inputmode="decimal" autocomplete="off" placeholder="For example 29"></div>
      </div>
      <fieldset class="vw-conv">
        <legend>Curves used for the range</legend>
        <label><input type="radio" name="conv" value="A" checked> <span>Cheap and expensive <span class="tl-h">The lower bound is where "too cheap" meets "expensive", the upper where "too expensive" meets "cheap". This is how Wikipedia describes the range.</span></span></label>
        <label><input type="radio" name="conv" value="B"> <span>Not cheap and not expensive <span class="tl-h">The lower bound is where "too cheap" meets "not cheap", the upper where "too expensive" meets "not expensive". This is how SurveyMonkey's guide describes it, and it usually gives a wider range.</span></span></label>
      </fieldset>
      <details class="vw-cols"><summary>Columns (change these if your file has other columns first)</summary><div class="tl-grid vw-colgrid">${cols}</div></details>
    </fieldset>

    <p class="tl-err vw-warn" data-warn role="status" hidden></p>
    <div class="vw-out" data-out hidden>
      <div class="vw-range"><p class="vw-pk">Acceptable price range</p><p class="vw-rv" data-range></p></div>
      <div class="vw-pts">${card('PMC', 'Point of marginal cheapness')}${card('OPP', 'Optimal price point')}${card('IPP', 'Indifference price point')}${card('PME', 'Point of marginal expensiveness')}</div>
      <div class="vw-read"><h2>What this means</h2><div data-reading aria-live="polite"></div></div>
      <figure class="vw-fig">
        <div class="vw-chart" data-chart></div>
        <figcaption>Share of respondents who would put each price in each group. The shaded band is the acceptable range. Markers show where the curves cross.</figcaption>
      </figure>
      <div class="vw-btns">
        <button type="button" class="tl-btn" data-dl-csv>Download curves (CSV)</button>
        <button type="button" class="tl-btn vw-ghost" data-dl-svg>Download chart (SVG)</button>
        <button type="button" class="tl-btn vw-ghost" data-copy-sum>Copy summary</button>
      </div>
      <div class="tl-tw vw-tw">
        <table class="tl-t">
          <caption>Shares at 20 prices across your answers</caption>
          <thead data-thead></thead>
          <tbody data-rows></tbody>
        </table>
      </div>
      <div class="tl-next">
        <p>Want to know why buyers hesitate at your price, not just where?</p>
        <p class="tl-links"><a href="/services/behavioural-diagnosis/">Book a Behavioural Diagnosis ${arr}</a><a href="/tools/pricing-page-scorer/">Check your pricing page ${arr}</a></p>
      </div>
    </div>
  </form>
</div></section>
<section class="tl-body"><div class="wrap tl-prose">
  <h2>How the calculator works</h2>
  <p>It first cleans your data. A row is kept only if it has four prices and they run in order: too cheap at or below cheap, cheap at or below expensive, expensive at or below too expensive. Everything else is left out and counted, so you can see what was dropped.</p>
  <p>It then builds four curves over 1,000 equal steps, from the lowest answer to the highest. At each price:</p>
  <ul>
    <li><strong>Too cheap</strong> is the share of people whose "too cheap" answer is at or above that price. It falls as the price rises.</li>
    <li><strong>Cheap</strong> is the share whose "cheap" answer is at or above that price. It also falls.</li>
    <li><strong>Expensive</strong> is the share whose "expensive" answer is at or below that price. It rises.</li>
    <li><strong>Too expensive</strong> is the share whose "too expensive" answer is at or below that price. It also rises.</li>
    <li><strong>Not cheap</strong> is 100% minus cheap, and <strong>not expensive</strong> is 100% minus expensive.</li>
  </ul>
  <p>The four results are where pairs of curves cross. The optimal price point is where too cheap meets too expensive. The indifference price point is where cheap meets expensive, which is the same price as where not cheap meets not expensive. The two ends of the acceptable range depend on the convention you pick above.</p>
  <p>To find a crossing, the calculator takes the gap between two curves at each step, finds the first step where the gap changes sign, and draws a straight line between those two steps. If the curves sit level with each other for several steps, it takes the middle of that stretch. If two curves never cross, it says so and shows no value.</p>
  <h2>Which curves define the range?</h2>
  <p>Sources disagree. <a href="https://en.wikipedia.org/wiki/Van_Westendorp%27s_Price_Sensitivity_Meter" rel="noopener">Wikipedia's article</a> puts the lower bound where too cheap meets expensive and the upper bound where too expensive meets cheap, and notes that explanations of the crossing curves vary. <a href="https://www.surveymonkey.com/learn/market-research/van-westendorp-price-sensitivity-meter/" rel="noopener">SurveyMonkey's guide</a> uses the opposites, not cheap and not expensive. This calculator follows Wikipedia by default. If you are comparing with a report or another tool, switch to the convention it uses.</p>
  <h2>Worked example</h2>
  <p>Four made-up respondents give these answers: 5, 10, 15, 20. Then 10, 15, 20, 25. Then 15, 20, 25, 30. Then 20, 25, 30, 35.</p>
  <p>At a price of 20, one person in four says it is too cheap (the one whose too cheap answer is 20) and one in four says it is too expensive (the one whose too expensive answer is 20). Below 20 the too cheap share is higher, and above 20 the too expensive share is, so the optimal price point is 20. Two people call 20 a bargain and two call it expensive, so the indifference price point is also 20.</p>
  <p>With the default curves, too cheap and expensive sit level at 25% from 15 to 20, so the lower bound is the middle, about 17.50. In the same way the upper bound is about 22.50. With the not cheap and not expensive curves, the range is 15 to 25. The calculator may differ from a hand calculation by one step of its grid, which is a thousandth of the gap between the lowest and highest answer. Paste the four rows above to check.</p>
  <h2>Limits</h2>
  <ul>
    <li>Stated prices are not purchases. People often say one thing and do another, which is the <a href="/thinking/consumer-research-methods/">say-do gap</a>.</li>
    <li>The method gives a range, not a demand curve. It cannot tell you how many people would buy at each price.</li>
    <li>Results depend on who you ask. Answers from people who would never buy can pull the curves in any direction.</li>
    <li>Answers are shaped by what people saw before the questions, including any price they were shown. See <a href="/thinking/anchoring-effect-pricing/">the anchoring effect in pricing</a>.</li>
    <li>Definitions of the crossing points vary between sources, as explained above.</li>
  </ul>
  <h2>Questions</h2>
  <div class="tl-faq">${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
  <h2>Sources</h2>
  <ul>
    <li><a href="https://en.wikipedia.org/wiki/Van_Westendorp%27s_Price_Sensitivity_Meter" rel="noopener">Van Westendorp's Price Sensitivity Meter</a>, Wikipedia.</li>
    <li><a href="https://www.surveymonkey.com/learn/market-research/van-westendorp-price-sensitivity-meter/" rel="noopener">Van Westendorp price sensitivity meter</a>, SurveyMonkey.</li>
    <li><a href="https://courses.ems.psu.edu/ba850/book/export/html/733" rel="noopener">Van Westendorp Meter</a>, BA 850 course notes, Penn State.</li>
  </ul>
  <div class="tl-cite">
    <h2>Cite this tool</h2>
    <p>Free to link to from articles, course notes and documentation. Copy the HTML below.</p>
    <label class="tl-vh" for="vw-cite">HTML to cite this tool</label>
    <textarea id="vw-cite" readonly rows="3">${esc(cite)}</textarea>
    <button type="button" class="tl-btn" data-copy="#vw-cite">Copy HTML</button>
  </div>
  <p class="tl-more">More free tools: <a href="${HUB}">see them all</a>.</p>
</div></section>
<script type="module" src="/assets/js/vw.js?v=1"></script>`;
  const url = SITE.url + VW;
  const schema = [
    { '@type': 'WebApplication', '@id': url + '#app', name: NAME, alternateName: 'Van Westendorp calculator', url, applicationCategory: 'BusinessApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'GBP' }, publisher: { '@id': SITE.url + '/#org' }, inLanguage: 'en-GB',
      featureList: ['Paste or upload survey answers as CSV', 'Point of marginal cheapness, optimal price point, indifference price point and point of marginal expensiveness', 'Acceptable price range', 'Chart of the four curves', 'Download curves as CSV and the chart as SVG', 'Runs in the browser; nothing is uploaded'],
      description: 'A free calculator for Van Westendorp price sensitivity surveys. Paste four price answers per respondent and get the acceptable price range, optimal price point, indifference price point and a chart of the four curves.' },
    { '@type': 'FAQPage', '@id': url + '#faq', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ];
  return page({ title: 'Van Westendorp calculator: free price sensitivity meter', desc: 'Paste four price answers per respondent. Get the optimal price, indifference price and acceptable range, with a chart. Free, runs in your browser.', path: VW, active: '', body, schema, crumbs: [['Free tools', HUB], ['Van Westendorp calculator', VW]], ogImage: '/assets/img/og-van-westendorp.jpg' });
}

export function routes() {
  return { [VW]: vwPage() };
}
