// Survey question bias checker (/tools/survey-question-checker/).
// Route plugin: build.mjs loads routes() and lastmod. No side effects at import.
// The rules live in public/assets/js/sqc.js, so the list on the page and the checks in the browser cannot drift apart.
import { page, esc, arr, SITE } from '../lib.mjs';
import { RULES, MAX_LINES } from '../../public/assets/js/sqc.js';

const PATH = '/tools/survey-question-checker/';
const HUB = '/tools/';
const PEW = 'https://www.pewresearch.org/methods/u-s-surveys/writing-survey-questions/';

export const lastmod = { [PATH]: '2026-12-23' };

const FAQ = [
  ['What makes a survey question biased?', 'A question is biased when its wording, its assumptions or its answer options push people towards one answer, or make the answers mean different things to different people. The common forms are leading wording, emotive words, double-barrelled questions, questions that assume an experience, and unbalanced answer scales.'],
  ['What is a double-barrelled question?', 'A question that asks about two things but allows only one answer, such as "How satisfied are you with our prices and delivery?". Someone happy with the prices and unhappy with the delivery has no true answer. Split it into one question per thing.'],
  ['What is a leading question?', 'A question whose wording suggests the answer, such as "Don\'t you agree the new checkout is faster?". Ask it neutrally and name both ends instead: "How would you rate the speed of the new checkout, from very slow to very fast?"'],
  ['Are my questions sent anywhere?', 'No. The checks run in your browser. Your questions are not sent to Cognexa or anyone else, they are not stored, and no AI model reads them, so you can use the checker on a survey that is under NDA. The page address never contains your questions.'],
  ['Why does it flag "How likely are you to recommend us?"', 'Because it names only the positive end. That is the wording of the Net Promoter Score question, so if you report NPS, keep the standard wording to stay comparable with past results and benchmarks, and treat the flag as a reminder rather than an error.'],
  ['Can it check answer scales?', 'Partly. If you include the answer options, it checks whether the scale has as many positive as negative options, and whether number ranges overlap, leave a gap or have no top option. It cannot tell whether your options cover every real answer, so check that in a pilot.'],
  ['Does it work in other languages?', 'English only, in British and US spelling. Arabic and other languages are not supported yet.'],
];

const link = ([t, u]) => `<a href="${esc(u)}"${u.startsWith('/') ? '' : ' rel="noopener"'}>${esc(t)}</a>`;

function rulesList() {
  return RULES.map((r) => `<li class="sqc-rule">
      <h3>${esc(r.name)} <span class="sqc-sev sqc-${r.sev}">${r.sev === 'fix' ? 'Fix' : 'Check'}</span></h3>
      <p><b>Looks for:</b> ${esc(r.looks)}</p>
      <p><b>Why it matters:</b> ${esc(r.why)}</p>
      <p><b>Better:</b> ${esc(r.fix)}</p>
      <p class="sqc-rex"><span>Instead of</span> "${esc(r.ex[0])}" <span>ask</span> "${esc(r.ex[1])}"</p>
      <p class="sqc-src">Source: ${r.src.map(link).join(', ')}.${r.note ? ` ${esc(r.note)}` : ''}</p>
    </li>`).join('\n    ');
}

function checkerPage() {
  const cite = `<a href="${SITE.url}${PATH}">Survey question bias checker</a> by <a href="${SITE.url}/">Cognexa Digital</a>`;
  const body = `
<link rel="stylesheet" href="/assets/css/tools.css?v=1">
<link rel="stylesheet" href="/assets/css/sqc.css?v=1">
<section class="bg-ink chk-hero tl-hero sqc-hero"><div class="wrap">
  <p class="tl-crumb"><a href="${HUB}">Free tools</a></p>
  <h1>Survey question bias checker</h1>
  <p class="s">Paste your survey questions. See which ones are leading, double-barrelled, loaded or hard to answer, why that matters, and a better way to ask. It runs in your browser: nothing is sent or stored, and no AI reads your questions.</p>
</div></section>
<section class="tl-sec"><div class="wrap">
  <form class="sqc" data-sqc novalidate>
    <label class="sqc-lab" for="sqc-in">Your questions, one per line</label>
    <p class="tl-h" id="sqc-h">Put answer options on the lines under a question, each starting with a dash, or in brackets after it, like (Very good / Good / Poor). The scale and range checks run only when options are included. Up to ${MAX_LINES} lines.</p>
    <textarea id="sqc-in" name="q" rows="10" spellcheck="true" autocomplete="off" aria-describedby="sqc-h sqc-count" placeholder="How satisfied are you with our prices and delivery?"></textarea>
    <p class="sqc-count" id="sqc-count" data-lines>0 of ${MAX_LINES} lines</p>
    <div class="sqc-btns">
      <button type="submit" class="tl-btn">Check questions</button>
      <button type="button" class="sqc-sec" data-ex>Load examples</button>
      <button type="button" class="tl-reset" data-clear>Clear</button>
    </div>
    <p class="tl-h sqc-lang">The examples are made up to show each check. English only, in British and US spelling; Arabic is not supported yet.</p>
    <noscript><p class="sqc-nojs">The checker needs JavaScript. The full list of checks below works without it.</p></noscript>
    <div class="sqc-out" data-out hidden tabindex="-1">
      <h2 class="sqc-oh">Results</h2>
      <div class="sqc-sum" data-sum aria-live="polite"></div>
      <ol class="sqc-list" data-list></ol>
      <div class="sqc-acts" data-acts hidden>
        <button type="button" class="tl-btn" data-copyrep>Copy report</button>
        <button type="button" class="sqc-sec" data-dl>Download report (TXT)</button>
        <p class="sqc-status" data-status role="status"></p>
      </div>
      <p class="tl-note">"Fix" means the wording is likely to change answers. "Check" means it is worth a second look but can be right in context. This tool checks wording only, so pilot the survey with a few real people before you send it.</p>
    </div>
  </form>
  <div class="tl-next sqc-next">
    <p>Need research that people answer honestly? We design and run consumer research.</p>
    <p class="tl-links"><a href="/services/consulting/">Consulting and market research ${arr}</a><a href="/services/behavioural-diagnosis/">Behavioural Diagnosis ${arr}</a></p>
  </div>
</div></section>
<section class="tl-body"><div class="wrap tl-prose sqc-prose">
  <h2>Why wording matters</h2>
  <p>Small changes in wording can move results a long way. In a January 2003 survey, the Pew Research Center found that adding a mention of possible US casualties to a question about military action in Iraq cut support from 68% to 43% (<a href="${PEW}" rel="noopener">Pew Research Center</a>). Most survey bias is less dramatic, but it works the same way: the question, not the respondent, shapes part of the answer.</p>
  <p>Customer surveys are easy to tilt without noticing. When the team that built the product writes the questions, praise slips into the wording, two features end up in one question, and "would you buy" stands in for what people actually do.</p>
  <h2>How it works</h2>
  <p>The checker runs ${RULES.length} checks on each question: lists of words and phrases, a few sentence patterns, the Flesch Reading Ease formula and, when you include answer options, a count of positive and negative options and a check of number ranges. Each flag names the problem, highlights the words that triggered it, explains why it matters, gives a better pattern and links to its source. Where a simple rewrite is possible, such as splitting "prices and delivery" or naming both ends of a scale, it suggests one.</p>
  <p>There is no AI and no server. Everything runs in your browser, nothing is saved, and the report is created on your device when you copy or download it.</p>
  <h2>What it checks</h2>
  <ul class="sqc-rules">
    ${rulesList()}
  </ul>
  <h2>Limits</h2>
  <ul>
    <li>It checks wording patterns, not meaning. It can miss a biased question that uses ordinary words, and it can flag a fine one, such as "and" inside a product name.</li>
    <li>It cannot judge question order, survey length, who you sample or whether your answer options cover every real answer. Earlier questions can change how people answer later ones.</li>
    <li>The readability score is approximate, because syllables are counted with a simple rule.</li>
    <li>A pilot with a few real respondents catches problems no checker can. Ask them to say out loud what each question means to them.</li>
  </ul>
  <p>For when a survey is the right method at all, read <a href="/thinking/consumer-research-methods/">consumer research methods: how to choose the right one</a> and <a href="/thinking/consumer-insights-vs-market-research/">consumer insights vs market research</a>.</p>
  <h2>Questions</h2>
  <div class="tl-faq">${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
  <div class="tl-cite">
    <h2>Cite this tool</h2>
    <p>Free to link to from course notes, research guides and articles. Copy the HTML below.</p>
    <label class="tl-vh" for="sqc-cite">HTML to cite this tool</label>
    <textarea id="sqc-cite" readonly rows="3">${esc(cite)}</textarea>
    <button type="button" class="tl-btn" data-copy="#sqc-cite">Copy HTML</button>
  </div>
  <p class="tl-more">More free tools: <a href="${HUB}">see them all</a>.</p>
</div></section>
<script type="module" src="/assets/js/sqc.js?v=1"></script>`;
  const url = SITE.url + PATH;
  const desc = 'Paste your survey questions and see which ones are leading, double-barrelled, loaded or hard to answer, with a reason and a fix for each. Free, runs in your browser.';
  const schema = [
    { '@type': 'WebApplication', '@id': url + '#app', name: 'Survey question bias checker', url, applicationCategory: 'BusinessApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'GBP' }, publisher: { '@id': SITE.url + '/#org' }, inLanguage: 'en-GB',
      description: 'A free checker that flags leading, double-barrelled, loaded, one-sided and hard-to-read survey questions, unbalanced answer scales and overlapping ranges, with a reason, a better pattern and a source for each flag. Runs in the browser; nothing is sent or stored.',
      featureList: RULES.map((r) => r.name) },
    { '@type': 'FAQPage', '@id': url + '#faq', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ];
  return page({ title: 'Survey question bias checker', desc, path: PATH, active: '', body, schema, crumbs: [['Free tools', HUB], ['Survey question bias checker', PATH]], ogImage: '/assets/img/og-sqc.jpg' });
}

export function routes() {
  return { [PATH]: checkerPage() };
}
