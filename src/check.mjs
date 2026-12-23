// 2-minute hesitation check: a low-commitment next step that ends in a pre-filled brief.
import { esc, arr, page, CTA, CTA_SUB, IND, SITE } from './lib.mjs';

const Q = [
  { q: 'Which industry are you in?', k: 'ind', o: [...IND.map(([s, n]) => [n, {}, s]), ['Something else', {}, '']] },
  { q: 'Where do people stop?', o: [['Before they enquire or sign up', { trust: 2 }], ['While comparing options or plans', { choice: 2 }], ['At the final step: checkout, booking or signing', { loss: 2, effort: 1 }], ['After they start: onboarding or first use', { effort: 2, habit: 1 }], ['They come once and do not come back', { habit: 2 }]] },
  { q: 'What do you hear most from customers?', o: [['“Is this safe? Can I trust it?”', { trust: 2 }], ['“Which one should I pick?”', { choice: 2 }], ['“This takes too long.”', { effort: 2 }], ['“What if it goes wrong?”', { loss: 2 }], ['“We will stick with what we have.”', { habit: 2 }]] },
  { q: 'What have you already tried?', o: [['More traffic or more ads', { trust: 1, choice: 1 }], ['A redesign', { effort: 1 }], ['Discounts or offers', { loss: 1 }], ['A new tool or automation', { habit: 1 }], ['Nothing yet', {}]] },
  { q: 'How soon do you need to see movement?', k: 'pace', o: [['This quarter', {}, 'sprint'], ['In the next six months', {}, 'audit'], ['We are exploring', {}, 'read']] },
];

const LEVERS = {
  trust: ['A trust gap', 'People want to act but are not yet sure it is safe. Proof arrives too late, or not where the doubt peaks.', ['Place proof at the exact step where people pause', 'Make guarantees, returns or safeguards visible before the ask', 'Use the words customers use to describe the risk'], ['ux-design', 'Web Design and UX'], ['video-creation', 'Video Creation']],
  choice: ['Choice overload', 'Too many options, plans or messages. People delay rather than risk the wrong pick.', ['Offer one clear default and explain why', 'Cut or group options until the first choice is easy', 'Show who each option is for, in plain words'], ['ux-design', 'Web Design and UX'], ['consulting', 'Consulting']],
  effort: ['Too much effort', 'Each step asks a little too much. The total feels bigger than the reward.', ['Remove or delay every field and step that is not needed now', 'Show progress and what comes next', 'Make the first win happen in the first session'], ['web-development', 'Web Development'], ['software-development', 'Software Development']],
  loss: ['Fear of loss', 'Costs, risks or commitments feel bigger than the gain at the moment of decision.', ['Show the full cost early, with no late surprises', 'Make the first commitment small and reversible', 'Frame the decision around what people keep, not what they give up'], ['ux-design', 'Web Design and UX'], ['digital-marketing', 'Digital Marketing']],
  habit: ['The pull of habit', 'Your real competitor is what people already do. Switching or returning feels like work.', ['Make the new behaviour easier than the old one', 'Prompt at the moment the habit usually happens', 'Celebrate the first repeat as much as the first visit'], ['digital-marketing', 'Digital Marketing'], ['software-development', 'Software Development']],
};
const PACE = { sprint: 'Start with a 4 to 6 week insight sprint focused on one behaviour.', audit: 'Start with a behavioural audit of each step, then a phased plan.', read: 'Start with a reading of where you lose people, then decide together.' };

/* shared by the two free tools (/check/ and the pricing page checker) */
export const TOOL_STYLE = `<style>
.er{max-width:880px;margin:24px auto 0;background:var(--card);border:1px solid var(--line-2);padding:36px 48px}
.er.er-w{max-width:960px}
.er label[for]{display:block;font-size:19px;line-height:1.4;font-weight:500;color:var(--ink)}
.er-row{display:flex;gap:12px;margin-top:16px}
.er-row input{flex:1;min-width:0;height:56px;padding:0 16px;border:1px solid var(--line);background:#fff;font:inherit;font-size:16px;color:var(--ink);border-radius:0}
.er-row input:focus{border-color:var(--ink);outline:none;box-shadow:0 0 0 3px rgba(0,0,0,.08)}
.er-row .btn{height:56px;padding:0 26px;justify-content:center}
.er-opt{display:flex;gap:10px;align-items:center;margin-top:16px;font-size:16px;line-height:1.4;cursor:pointer}
.er-opt input{width:18px;height:18px;flex:none;accent-color:#000}
.er-fn{font-size:14px;line-height:1.5;color:var(--muted);margin-top:12px}
.er-fn a{color:inherit;text-decoration:underline}
.er .form-err{font-size:15px;margin-top:12px;color:var(--ink)}
.tl-copy .prose p+p{margin-top:18px}
.tl-copy .prose h3{font-size:21px;line-height:1.3;font-weight:600;margin-top:34px}
.tl-copy .prose ul{margin:18px 0 0;padding-left:22px;display:grid;gap:12px;font-size:20px;line-height:32px;color:#292b30}
.tl-copy .prose a{text-decoration:underline;text-underline-offset:3px}
.tl-copy .faq{margin-top:20px}
.cite{border:1px solid var(--ink);padding:28px 32px;margin-top:56px}
.cite h2{font-size:28px!important;line-height:1.2!important}
.cite textarea{display:block;width:100%;margin-top:16px;padding:14px 16px;border:1px solid var(--line-2);background:#fff;color:var(--ink);font:14px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;resize:none;border-radius:0}
.cite .cite-r{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center;margin-top:14px}
.cite button{background:#000;color:#fff;border:0;font:inherit;font-size:15px;font-weight:500;padding:12px 20px;cursor:pointer}
@media (max-width:760px){.er{padding:26px 20px}.er-row{flex-direction:column}.er-row input{flex:none;width:100%}.er-row .btn{width:100%}.cite{padding:22px 20px}.cite textarea{min-height:120px}}
</style>`;

/* "Email me my result": hidden until a result shows; site.js fills result and page, then posts it to /api/form */
export const resultForm = (name, path, wide = false) => `
  <div class="er${wide ? ' er-w' : ''}" data-er hidden>
    <form name="${name}" method="POST" data-netlify="true" netlify-honeypot="bot-field" action="/thanks/">
      <input type="hidden" name="form-name" value="${name}">
      <input type="hidden" name="result" value="">
      <input type="hidden" name="page" value="${path}">
      <p hidden><label>Leave empty <input name="bot-field" tabindex="-1" autocomplete="off"></label></p>
      <label for="er-${name}">Email me this result and the first moves.</label>
      <div class="er-row"><input id="er-${name}" name="email" type="email" required autocomplete="email" placeholder="you@company.com"><button class="btn" type="submit">Email me ${arr}</button></div>
      <label class="er-opt"><input type="checkbox" name="monthly-note" value="yes"><span>Also send me the monthly note</span></label>
      <p class="er-fn">We use your email only to send this result, and the monthly note if you tick the box. <a href="/privacy/">Privacy policy</a></p>
    </form>
    <p class="form-ok" role="status">Thank you. We will email your result within one working day.</p>
  </div>`;

export const faqHtml = (faq) => `<div class="faq">${faq.map(([q, x]) => `<details><summary>${esc(q)}<i aria-hidden="true">+</i></summary><div class="ans"><p>${esc(x)}</p></div></details>`).join('')}</div>`;
export const faqSchema = (url, faq) => ({ '@type': 'FAQPage', '@id': url + '#faq', mainEntity: faq.map(([q, x]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: x } })) });

export const citeBox = (id, url, label) => {
  const code = `<a href="${url}">${label}</a>`;
  return `<div class="cite"><h2 class="bl-ph">Cite this tool</h2><p>Writing about conversion, pricing or buyer psychology? You are welcome to link to the tool:</p><label class="sr-only" for="cite-${id}">HTML link to this tool</label><textarea id="cite-${id}" rows="3" readonly>${esc(code)}</textarea><div class="cite-r"><button type="button" data-copy="#cite-${id}">Copy the HTML</button></div></div>`;
};

const FAQ = [
  ['Is the hesitation check free?', 'Yes. There is no sign-up and nothing to install. It is five questions, takes about two minutes, and shows your result without asking for an email address.'],
  ['Is this the same as a conversion audit?', 'No. An audit looks at your real pages, analytics and customers. This check works only from your answers, so it tells you where an audit should start, not what it would find.'],
  ['What happens after I see my result?', 'You get three first moves to try, links to the matching services and your industry playbook, and a brief you can bring to a fit call. You can also ask us to email the result to you.'],
];

export function check() {
  const body = `
<section class="bg-ink chk-hero"><div class="wrap">
  <p class="mono c-amber rv">Hesitation check</p>
  <h1 class="rv" style="--d:1"><span>Two minutes.</span> <span class="c-amber">Find where people pause.</span></h1>
  <p class="s rv" style="--d:2">A free conversion audit quiz in five questions. You get the behaviour most likely to be holding your results back, three first moves, and a brief you can bring to a fit call. Nothing is sent until you choose to.</p>
</div></section>
<section class="bg-paper chk-sec"><div class="wrap">
  <form class="chk" data-check novalidate>
    <div class="chk-bar" aria-hidden="true"><i></i></div>
    ${Q.map((x, i) => `<fieldset class="chk-q${i === 0 ? ' on' : ''}" data-i="${i}"><legend><span class="mono-s">Question ${i + 1} of ${Q.length}</span>${esc(x.q)}</legend>
      <div class="chk-o">${x.o.map(([t, sc, v], j) => `<label><input type="radio" name="q${i}" value="${j}" data-sc='${JSON.stringify(sc)}'${x.k ? ` data-${x.k}="${v}"` : ''}><span>${esc(t)}</span></label>`).join('')}</div>
      <div class="chk-nav">${i ? '<button type="button" class="link" data-back>Back</button>' : '<span></span>'}<span class="mono-s">${i === Q.length - 1 ? 'Last question' : 'Pick one to continue'}</span></div>
    </fieldset>`).join('')}
    <div class="chk-res" hidden aria-live="polite">
      <p class="mono-s">Your result</p>
      <h2 data-r="t">Your result</h2>
      <p class="lede" data-r="p"></p>
      <div class="chk-cols">
        <div><p class="mono-s">Three first moves</p><ol data-r="moves"></ol></div>
        <div><p class="mono-s">Where we would start</p><p data-r="pace"></p><p class="chk-links" data-r="links"></p></div>
      </div>
      <div class="ctas"><a class="btn" data-r="cta" href="/contact/">${CTA} ${arr}</a><button type="button" class="link" data-restart>Start again</button></div>
      <p class="fn">${CTA_SUB} Your answers are added to the brief so the call starts on your real problem.</p>
    </div>
  </form>${resultForm('check-result', '/check/')}
</div></section>
<section class="bg-paper psc-how tl-copy"><div class="wrap prose">
  <h2 class="bl-ph">What the check looks at</h2>
  <p>When visitors leave without buying, the cause is not always a broken page. Sometimes a behaviour gets in the way at the moment they decide. The check looks for five of these levers:</p>
  <ul>${Object.values(LEVERS).map(([n, d]) => `<li><b>${esc(n)}.</b> ${esc(d)}</li>`).join('')}</ul>
  <h2 class="bl-ph">How the result is worked out</h2>
  <p>The first question, your industry, does not change the result. It only picks which industry playbook the result links to.</p>
  <p>The next three questions give points to the five levers. Where people stop gives 2 points to one lever, and two of those answers add a point to a second lever: the final step adds 1 to effort, and onboarding adds 1 to habit. What you hear most from customers gives 2 points to one lever. What you have already tried gives 1 point: more traffic or ads adds 1 to trust and 1 to choice, a redesign adds 1 to effort, discounts add 1 to loss, a new tool adds 1 to habit, and nothing yet adds none.</p>
  <p>The lever with the most points is your result. If two levers tie, the check picks the first in this order: trust, choice, effort, loss, habit.</p>
  <p>The last question, how soon you need movement, does not change the lever either. It sets where we would start: an insight sprint, a behavioural audit or a first reading.</p>
  <p>The check runs in your browser. Your answers reach us only if you send the fit call brief or ask us to email your result. If you accepted analytics cookies, we also count the top lever, industry and pace.</p>
  <h2 class="bl-ph">What it cannot tell you</h2>
  <p>Five questions cannot see your site, your data or your customers. The result is a first hypothesis built from what you report, not a diagnosis. More than one lever can be at work at once, and the check names only the one with the most points.</p>
  <p>Treat it as the place to look first. Then check it against evidence: where people drop off in your analytics, what they ask before buying, and what happens when you test one change. If you want a team to do that with you, our <a href="/services/behavioural-diagnosis/">behavioural diagnosis</a> starts from exactly this question.</p>
  <h2 class="bl-ph" id="faq">Questions people ask</h2>
  ${faqHtml(FAQ)}
  ${citeBox('check', SITE.url + '/check/', 'Hesitation check by Cognexa Digital')}
</div></section>
${TOOL_STYLE}
<script>window.CX_CHECK=${JSON.stringify({ L: LEVERS, P: PACE, I: Object.fromEntries(IND.map(([s, n]) => [s, n])) }).replace(/</g, '\\u003c')};</script>`;
  const url = SITE.url + '/check/';
  const schema = [{ '@type': 'WebApplication', '@id': url + '#app', name: 'Hesitation check', url, applicationCategory: 'BusinessApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript', isAccessibleForFree: true, offers: { '@type': 'Offer', price: 0, priceCurrency: 'GBP' }, publisher: { '@id': SITE.url + '/#org' },
    description: 'A free five-question conversion quiz that shows which behaviour is most likely stopping visitors from buying or enquiring, with three first moves.' }, faqSchema(url, FAQ)];
  return page({ title: 'Free conversion quiz: why aren\'t visitors buying? (2 minutes)', desc: 'A free 2-minute hesitation check from Cognexa. Five questions show the behaviour most likely holding your results back, with three first moves.', path: '/check/', active: '', body, schema, ogImage: '/assets/img/og-check.jpg', crumbs: [['Hesitation check', '/check/']] });
}
