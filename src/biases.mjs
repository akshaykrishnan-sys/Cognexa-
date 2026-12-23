// Buying biases hub and the free pricing page bias scorer.
import { esc, arr, page, CTA, CTA_SUB, SITE } from './lib.mjs';
import { bySlug } from './articles.mjs';
import { TOOL_STYLE, resultForm, faqHtml, faqSchema, citeBox } from './check.mjs';

const GROUPS = [
  ['Biases that shape price', 'How buyers judge whether a price is fair.', ['anchoring-effect-pricing', 'decoy-effect-pricing', 'framing-effect-pricing', 'zero-price-effect', 'charm-pricing', 'loss-aversion-pricing-page']],
  ['Biases that shape the choice', 'How buyers pick between options, or put the choice off.', ['default-effect', 'choice-overload-product-pages', 'social-proof-website', 'scarcity-urgency-marketing']],
  ['Biases that shape trust and memory', 'Why buyers commit, come back and recommend.', ['endowment-effect-free-trials', 'reciprocity-marketing', 'peak-end-rule', 'ikea-effect', 'halo-effect-marketing', 'mere-exposure-effect', 'trust-signals-that-cost-nothing']],
];

export function biasesHub() {
  const card = (sl) => { const a = bySlug[sl]; if (!a) return ''; return `<div class="bl-card"><article><a class="bl-a" href="/thinking/${sl}/"><div class="bl-im"><img src="${a.image}" alt="${esc(a.imageAlt || a.title)}" loading="lazy"></div><div class="bl-tx"><div class="bl-m"><span>${a.read} min read</span></div><h3 class="bl-t">${esc(a.title)}</h3><p class="bl-p">${esc(a.lede)}</p></div></a></article><span class="vl" aria-hidden="true"></span></div>`; };
  const all = GROUPS.flatMap(g => g[2]).filter(s => bySlug[s]);
  const body = `
<section class="bg-ink chk-hero"><div class="wrap">
  <p class="mono c-amber rv">Buying biases</p>
  <h1 class="rv" style="--d:1"><span>Why people buy.</span> <span class="c-amber">And why they don't.</span></h1>
  <p class="s rv" style="--d:2">A practical library of the biases that shape buying decisions. Each page covers the research, where the bias shows up on websites, pricing pages and checkouts, and how to use it honestly.</p>
  <div class="bh-ctas rv" style="--d:3"><a class="btn" href="/tools/pricing-page-scorer/">Score your pricing page ${arr}</a><a class="link" href="/thinking/cognitive-biases-in-purchasing/">Read the short glossary ${arr}</a></div>
</div></section>
<div class="bl-page bh"><div class="wrap">
${GROUPS.map(([h, p, sl]) => `<section class="bh-g" aria-label="${esc(h)}"><div class="bh-gh"><h2>${esc(h)}</h2><p>${esc(p)}</p></div><div class="bl-grid">${sl.map(card).join('')}</div></section>`).join('\n')}
</div></div>
<section class="tcta"><div class="wrap"><p class="mono rv" style="color:#9ea1ad">Fit call</p><h2 class="rv" style="--d:1">Know the bias. Find where it costs you.</h2><a class="btn rv" style="--d:2" href="/contact/">${CTA} ${arr}</a></div></section>`;
  const url = SITE.url + '/buying-biases/';
  const schema = [{ '@type': 'CollectionPage', '@id': url, name: 'Buying biases', url, inLanguage: 'en-GB', publisher: { '@id': SITE.url + '/#org' },
    mainEntity: { '@type': 'ItemList', itemListElement: all.map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE.url + `/thinking/${s}/`, name: bySlug[s].title })) } }];
  return page({ title: 'Buying biases: the psychology of why people buy', desc: 'A practical library of the biases that shape buying decisions: anchoring, decoys, framing, defaults, social proof, scarcity and loss aversion, with fixes.', path: '/buying-biases/', active: 'thinking', body, schema, ogImage: '/assets/img/og-buying-biases.jpg', crumbs: [['Blog', '/thinking/'], ['Buying biases', '/buying-biases/']] });
}

/* 12 questions, each tied to one bias page */
const Q = [
  ['anchoring-effect-pricing', 'Anchoring', 'Do buyers see a higher reference point (a premium plan, the cost of the problem, or the price before a discount) before the price you want them to pick?', 'Show the premium plan or the cost of doing nothing first, so your main price is judged against it.'],
  ['decoy-effect-pricing', 'Decoy effect', 'Is one plan clearly the best value, so the comparison makes the choice easy?', 'Shape the plans so one is the obvious pick, and say who each plan is for.'],
  ['default-effect', 'Defaults', 'Is the plan and billing option that suits most customers highlighted or pre-selected?', 'Pre-select or highlight the option most customers should choose, and make changing it easy.'],
  ['choice-overload-product-pages', 'Choice overload', 'Are there four plans or fewer, each with a short line on who it is for?', 'Cut or group plans until the first choice is easy. Move edge cases to a "talk to us" option.'],
  ['framing-effect-pricing', 'Framing', 'Is each price shown in the unit buyers compare in (per month, per user, per order), with the total easy to find?', 'Show the unit buyers think in, and put the full cost one glance away.'],
  ['zero-price-effect', 'Zero price', 'If you offer a free plan, trial or free extra, is it stated clearly near the price, along with what happens when it ends?', 'Say "free" plainly where it applies, and explain the step to paid in one line.'],
  ['loss-aversion-pricing-page', 'Loss aversion', 'Is the risk of buying reduced near the price: a guarantee, cancel any time, or a refund promise?', 'Put guarantees, cancellation terms and refunds right next to the button.'],
  ['social-proof-website', 'Social proof', 'Is there proof from customers similar to the buyer (logos, numbers, quotes) close to the price?', 'Place proof from similar customers beside the price, not only on the homepage.'],
  ['scarcity-urgency-marketing', 'Scarcity and urgency', 'Is every deadline, countdown or "only a few left" message true and verifiable?', 'Remove any urgency that is not real. Keep true limits and explain them.'],
  ['trust-signals-that-cost-nothing', 'Trust', 'Are taxes, fees and minimum terms shown before checkout, with no surprises later?', 'Show every fee and minimum term on the pricing page itself.'],
  ['endowment-effect-free-trials', 'Endowment', 'Can people set something up, import their data or create something before they pay?', 'Let people make the product their own early: a first project, their data, a saved setup.'],
  ['reciprocity-marketing', 'Reciprocity', 'Do buyers get something useful before you ask for money or contact details (a calculator, a demo, an answer)?', 'Give something genuinely useful first, without a form in front of it.'],
];
const BANDS = [[85, 'Strong', 'Your pricing page already works with the way buyers decide. The gains now are in testing the details.'], [60, 'Promising', 'The basics are in place, but a few gaps are likely costing you buyers at the moment of choice.'], [35, 'Leaking', 'Several biases are working against you. Buyers are probably leaving to think it over, and not coming back.'], [0, 'Working against you', 'The page makes the decision harder than it needs to be. The fixes below are a good place to start.']];

const FAQ = [
  ['Is the pricing page checker free?', 'Yes. There is no sign-up and it runs in your browser. You see your score without giving an email address, and nothing is sent unless you ask us to email the result.'],
  ['How long does it take?', 'Twelve questions, each answered yes, partly or no. With your pricing page open in another tab, it takes a few minutes.'],
  ['Can I check a competitor\'s pricing page?', 'Yes. The questions work for any pricing page you can see. Checking a competitor\'s page next to yours shows where theirs answers a question that yours does not.'],
  ['Does a high score mean my pricing page converts well?', 'No. The score reflects your answers, not what buyers do. It shows how many of the twelve biases your page works with, which tells you where to look, not how many people buy.'],
];

export function scorer() {
  const opts = [['2', 'Yes'], ['1', 'Partly'], ['0', 'No']];
  const body = `
<section class="bg-ink chk-hero"><div class="wrap">
  <p class="mono c-amber rv">Free tool</p>
  <h1 class="rv" style="--d:1"><span>Pricing page checker.</span> <span class="c-amber">Twelve questions. One score.</span></h1>
  <p class="s rv" style="--d:2">Open your pricing page in another tab and answer honestly. You get a score out of 100, the three biases most likely costing you buyers, and what to change first. Runs in your browser. Nothing is sent unless you ask us to email it.</p>
</div></section>
<section class="bg-paper chk-sec"><div class="wrap">
  <form class="chk psc" data-psc novalidate>
    <ol class="psc-q">${Q.map(([sl, n, q], i) => `<li><fieldset><legend><span class="mono-s">${String(i + 1).padStart(2, '0')} · ${esc(n)}</span>${esc(q)}</legend><div class="psc-o">${opts.map(([v, t]) => `<label><input type="radio" name="q${i}" value="${v}"><span>${t}</span></label>`).join('')}</div></fieldset></li>`).join('')}</ol>
    <div class="psc-go"><button class="btn" type="submit">See my score ${arr}</button><span class="mono-s" data-left>Answer all 12 to see your score</span></div>
    <div class="chk-res" hidden aria-live="polite" data-res>
      <p class="mono-s">Your score</p>
      <h2><span data-r="n"></span><small>/100</small> <span class="psc-b" data-r="b"></span></h2>
      <p class="lede" data-r="p"></p>
      <div class="chk-cols"><div><p class="mono-s">Fix these first</p><ol data-r="fix"></ol></div><div><p class="mono-s">Want a second pair of eyes?</p><p>We review pricing pages against all 12 biases with real buyer evidence, and rank the changes by likely impact.</p><p class="chk-links"><a href="/services/ux-design/">UX audits and conversion work</a><a href="/buying-biases/">All buying biases</a></p></div></div>
      <div class="ctas"><a class="btn" href="/contact/">${CTA} ${arr}</a><button type="button" class="link" data-again>Start again</button><a class="link" data-share target="_blank" rel="noopener" href="#">Share the tool on LinkedIn</a></div>
      <p class="fn">${CTA_SUB}</p>
    </div>
  </form>${resultForm('scorer-result', '/tools/pricing-page-scorer/', true)}
</div></section>
<section class="bg-paper psc-how tl-copy"><div class="wrap prose">
  <h2 class="bl-ph">How the score works</h2>
  <p>Each of the twelve questions checks your pricing page for one buying bias: ${Q.map(x => x[1].toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' and $1')}. Each one links to a page with the research behind it and the sources.</p>
  <p>A yes scores 2 points, partly scores 1 and no scores 0. The checker adds up your points, divides the total by the maximum of 24 and rounds to a whole number out of 100. Every question counts the same. There is no weighting, so a gap on anchoring costs exactly as much as a gap on reciprocity. One point is worth just over 4 on the final score, so a single answer can move you across a band.</p>
  <p>Your score then falls into one of four bands: ${BANDS.map(([n, b], i) => i === BANDS.length - 1 ? `below ${BANDS[i - 1][0]} is <b>${b}</b>` : i ? `${n} to ${BANDS[i - 1][0] - 1} is <b>${b}</b>` : `${n} or more is <b>${b}</b>`).join(', ').replace(/, ([^,]*)$/, ' and $1')}.</p>
  <p>The list of fixes shows up to three questions you did not answer yes to. Answers of no come before answers of partly, and where two answers are the same, the one earlier on the page comes first. If you answer yes to all twelve, the list is empty and the next step is testing the details with real buyers.</p>
  <h2 class="bl-ph">What it does not measure</h2>
  <p>This is a self-assessment. It records what you believe about your own page, not what your buyers actually do on it. Two people on the same team can answer differently and get different scores. A high score does not prove the page sells well, and a low one does not prove it sells badly.</p>
  <p>It also cannot see your traffic, your prices, your competitors or how ready your buyers are when they arrive. Use it to decide where to look first. To find out what is really happening, you need evidence from real buyers: what they click, what they ask before they buy, and what changes when you test one thing at a time.</p>
  <h2 class="bl-ph">Want a person to review it?</h2>
  <p>We review pricing pages against the same twelve biases, using evidence from your buyers rather than a checklist alone, and rank the changes by likely impact. Read how our <a href="/services/behavioural-diagnosis/">behavioural diagnosis</a> works, or <a href="/contact/?service=Pricing%20page%20review">ask for a pricing page review</a>.</p>
  <h2 class="bl-ph" id="faq">Questions people ask</h2>
  ${faqHtml(FAQ)}
  ${citeBox('psc', SITE.url + '/tools/pricing-page-scorer/', 'Pricing page checker by Cognexa Digital')}
</div></section>
${TOOL_STYLE}
<script>window.CX_PSC=${JSON.stringify({ Q: Q.map(([sl, n, , f]) => [sl, n, f]), B: BANDS }).replace(/</g, '\\u003c')};
(function(){var f=document.querySelector('[data-psc]');if(!f)return;var D=window.CX_PSC,res=f.querySelector('[data-res]'),left=f.querySelector('[data-left]'),N=D.Q.length;
function ans(){var a=[];for(var i=0;i<N;i++){var c=f.querySelector('input[name=q'+i+']:checked');a.push(c?+c.value:null)}return a}
f.addEventListener('change',function(){var n=ans().filter(function(x){return x===null}).length;left.textContent=n?('Answer '+n+' more to see your score'):'Ready'});
f.addEventListener('submit',function(e){e.preventDefault();var a=ans(),miss=a.indexOf(null);if(miss>-1){var el=f.querySelectorAll('.psc-q li')[miss];el.classList.add('miss');el.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(function(){el.classList.remove('miss')},1600);return}
var s=Math.round(a.reduce(function(x,y){return x+y},0)/(N*2)*100),b=D.B.find(function(x){return s>=x[0]});
res.querySelector('[data-r=n]').textContent=s;res.querySelector('[data-r=b]').textContent=b[1];res.querySelector('[data-r=p]').textContent=b[2];
var w=a.map(function(v,i){return[v,i]}).filter(function(x){return x[0]<2}).sort(function(x,y){return x[0]-y[0]||x[1]-y[1]}).slice(0,3);
res.querySelector('[data-r=fix]').innerHTML=w.length?w.map(function(x){var q=D.Q[x[1]];return'<li><b>'+q[1]+'.</b> '+q[2]+' <a href="/thinking/'+q[0]+'/">Why it works</a></li>'}).join(''):'<li>No gaps on these 12 checks. Test the details with real buyers next.</li>';
res.querySelector('[data-share]').href='https://www.linkedin.com/sharing/share-offsite/?url='+encodeURIComponent(location.origin+'/tools/pricing-page-scorer/');
var lab=['No','Partly','Yes'],sum='Pricing page checker result: '+s+'/100 ('+b[1]+').\\n'+b[2]+'\\n\\nFix these first:\\n'+(w.length?w.map(function(x,k){var q=D.Q[x[1]];return(k+1)+'. '+q[1]+'. '+q[2]}).join('\\n'):'No gaps on these 12 checks.')+'\\n\\nAnswers:\\n'+a.map(function(v,i){return'- '+D.Q[i][1]+': '+lab[v]}).join('\\n');window.cxResult&&cxResult('scorer-result',sum);
res.hidden=false;res.scrollIntoView({behavior:'smooth',block:'start'});try{window.gtag&&gtag('event','psc_score',{value:s})}catch(_){}});
f.querySelector('[data-again]').addEventListener('click',function(){f.reset();window.cxResult&&cxResult('scorer-result','');res.hidden=true;left.textContent='Answer all 12 to see your score';f.scrollIntoView({behavior:'smooth'})});})();
</script>`;
  const url = SITE.url + '/tools/pricing-page-scorer/';
  const schema = [{ '@type': 'WebApplication', '@id': url, name: 'Pricing page checker', alternateName: 'Pricing page bias scorer', url, applicationCategory: 'BusinessApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'GBP' }, publisher: { '@id': SITE.url + '/#org' },
    description: 'A free 12-question tool that scores a pricing page against the cognitive biases that shape buying decisions, and shows what to fix first.' }, faqSchema(url, FAQ)];
  return page({ title: 'Pricing page checker: free pricing psychology audit', desc: 'Check your pricing page against 12 buying biases, including anchoring, decoys, defaults, framing and social proof. A free score out of 100 that runs in your browser.', path: '/tools/pricing-page-scorer/', active: '', body, schema, ogImage: '/assets/img/og-pricing-checker.jpg', crumbs: [['Buying biases', '/buying-biases/'], ['Pricing page checker', '/tools/pricing-page-scorer/']] });
}
