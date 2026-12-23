import { esc, arr, page, SITE } from './lib.mjs';

import { collection } from './content.mjs';
// Thinking articles: /content/articles/*.json (edited in the CMS)
export const ARTICLES = collection('articles', 'article').sort((a, b) => String(b.date).localeCompare(String(a.date)) || (a.order ?? 99) - (b.order ?? 99));
export const bySlug = Object.fromEntries(ARTICLES.map(a => [a.slug, a]));
/* an article marked noindex stays live at its URL but is never suggested as further reading */
const listed = (sl) => bySlug[sl] && !bySlug[sl].noindex;
export const artHref = (slug) => `/thinking/${slug}/`;

export function relatedCards(slugs) {
  const fmt = d => d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).replace('Sept', 'Sep') : '';
  return `<section class="bl-page bl-rel"><div class="wrap">
  <h2 class="bl-h1 bl-relh"><span>Keep reading</span><span class="g">More from the blog</span></h2>
  <div class="bl-grid">${slugs.filter(listed).map(sl => { const a = bySlug[sl]; return `<div class="bl-card"><article><a class="bl-a" href="${artHref(sl)}"><div class="bl-im"><img src="${a.image}" alt="${esc(a.imageAlt || a.title)}" loading="lazy"></div><div class="bl-tx"><div class="bl-m"><span>${esc(a.topic)}</span>${a.date ? `<i aria-hidden="true"></i><time datetime="${a.date}">${fmt(a.date)}</time>` : ''}<i aria-hidden="true"></i><span>${a.read} min read</span></div><h3 class="bl-t">${esc(a.title)}</h3><p class="bl-p">${esc(a.lede)}</p></div></a></article><span class="vl" aria-hidden="true"></span></div>`; }).join('')}</div>
</div></section>`;
}

/* section text: blank lines split blocks; "### " starts a subheading; a block of "- " lines is a list;
   "::video src | poster | WxH | caption" and "::image src | alt | WxH | caption" place media (video loads only when played) */
/* internal links: "[anchor](/path/)" becomes a link only for a site-relative path; anything else stays escaped text,
   so external sources live in refs, never inline */
const LINK = /\[([^\]\n]+)\]\(([^)\s]+)\)/g;
const SAFE_PATH = /^\/(?!\/)[a-z0-9/#?=&-]*$/; /* never "//host", which would leave the site */
function inline(t) {
  let out = '', last = 0;
  for (const m of String(t).matchAll(LINK)) {
    out += esc(t.slice(last, m.index));
    out += SAFE_PATH.test(m[2]) ? `<a href="${esc(m[2])}">${esc(m[1])}</a>` : esc(m[0]);
    last = m.index + m[0].length;
  }
  return out + esc(String(t).slice(last));
}
const plain = (t) => String(t).replace(LINK, (m, x, u) => (SAFE_PATH.test(u) ? x : m));
/* "::youtube ID | title | YYYY-MM-DD | caption": official video, click-to-load from youtube-nocookie, local thumbnail */
const ytParse = x => { const [id, title, date, cap] = x.slice(10).split('|').map(s => s.trim()); return { id, title, date, cap }; };
function youtube(x) {
  const { id, title, cap } = ytParse(x);
  return `<figure class="afig ayt rv"><button type="button" class="ytb" data-yt="${esc(id)}" aria-label="Play video: ${esc(title)}"><img src="/assets/img/yt-${esc(id)}.webp" alt="" width="1280" height="720" loading="lazy" decoding="async"><span class="ytp" aria-hidden="true"></span></button>${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>`;
}
const YT_JS = `<script>document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.ytb');if(!b)return;var f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+b.dataset.yt+'?autoplay=1&rel=0';f.title=b.getAttribute('aria-label').replace('Play video: ','');f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.width=1280;f.height=720;b.replaceWith(f)})</script>`;
function media(x) {
  const [kind, rest] = [x.slice(2, x.indexOf(' ')), x.slice(x.indexOf(' ') + 1)];
  const [src, b, wh, cap] = rest.split('|').map(s => s.trim()); const [w, h] = (wh || '16x9').split('x');
  const fig = kind === 'video'
    ? `<video controls playsinline preload="none" poster="${esc(b)}" width="${w}" height="${h}"><source src="${esc(src)}" type="video/mp4"></video>`
    : `<img src="${esc(src)}" alt="${esc(b)}" width="${w}" height="${h}" loading="lazy" decoding="async">`;
  return `<figure class="afig rv">${fig}${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>`;
}
function blocks(text) {
  return String(text).split(/\n\s*\n/).map(x => x.trim()).filter(Boolean).map(x => {
    if (/^::(video|image) /.test(x)) return media(x);
    if (x.startsWith('::youtube ')) return youtube(x);
    if (x.startsWith('### ')) return `<h3 class="rv">${esc(x.slice(4))}</h3>`;
    const lines = x.split('\n');
    if (lines.every(l => /^- /.test(l))) return `<ul class="plist rv">${lines.map(l => `<li>${inline(l.slice(2))}</li>`).join('')}</ul>`;
    return `<p class="rv">${inline(x)}</p>`;
  }).join('');
}

/* related reading on service and industry pages, so every article is reachable from the pages that sell the work */
export const READING = {
  '/services/behavioural-diagnosis/': ['what-is-conversion-rate-optimisation', 'behavioural-ux-audit-checklist', 'why-shoppers-hesitate'],
  '/services/consulting/': ['consumer-insights-vs-market-research', 'jobs-to-be-done', 'consumer-research-methods'],
  '/services/ux-design/': ['what-is-conversion-rate-optimisation', 'behavioural-ux-audit-checklist', 'cognitive-load-ux'],
  '/services/digital-marketing/': ['behavioural-science-in-marketing', 'nudge-theory-marketing', 'cognitive-biases-in-purchasing'],
  '/services/paid-media/': ['cognitive-biases-in-purchasing', 'mere-exposure-effect', 'trust-signals-that-cost-nothing'],
  '/services/web-development/': ['hicks-law', 'behavioural-ux-audit-checklist', 'five-second-rule-homepage'],
  '/services/software-development/': ['ai-in-consumer-research', 'adoption-is-a-behaviour-problem', 'what-should-ai-speed-up'],
  '/services/video-creation/': ['ai-scales-content-behaviour-creates-trust', 'behavioural-science-in-marketing', 'what-is-behaviour-led-consumer-insights'],
  '/services/corporate-films/': ['ai-scales-content-behaviour-creates-trust', 'halo-effect-marketing', 'what-is-behaviour-led-consumer-insights'],
  '/industries/e-commerce/': ['what-is-conversion-rate-optimisation', 'why-shoppers-hesitate', 'choice-overload-product-pages'],
  '/industries/b2b-saas/': ['loss-aversion-pricing-page', 'behavioural-science-frameworks', 'adoption-is-a-behaviour-problem'],
  '/industries/fintech/': ['trust-signals-that-cost-nothing', 'cognitive-biases-in-purchasing', 'adoption-is-a-behaviour-problem'],
  '/industries/healthcare/': ['behavioural-science-frameworks', 'consumer-research-methods', 'five-second-rule-homepage'],
  '/industries/education/': ['consumer-research-methods', 'behavioural-science-frameworks', 'five-second-rule-homepage'],
};
export const readingFor = (path) => (READING[path] || []).filter(listed);

/* every article links to the services that put it into practice, with descriptive anchors */
const HELP_LINKS = {
  consulting: ['/services/consulting/', 'Behavioural science consulting and consumer insights', 'research that finds why customers hesitate, and a ranked plan to change it'],
  ux: ['/services/ux-design/', 'UX design, UX audits and conversion rate optimisation', 'behavioural UX research and redesigns tested with real users'],
  marketing: ['/services/digital-marketing/', 'Performance and digital marketing', 'search, social, email and landing pages aligned to the decision customers face'],
  paid: ['/services/paid-media/', 'Paid media and paid social', 'Meta ads, PPC and message match from ad to landing page'],
  web: ['/services/web-development/', 'Web development and landing pages', 'fast sites built around what visitors need to believe before they act'],
  software: ['/services/software-development/', 'Custom software and AI tools', 'tools and automations designed to be adopted after launch'],
  video: ['/services/video-creation/', 'Explainer video production', 'short films that answer the question a viewer already has'],
  films: ['/services/corporate-films/', 'Corporate film production', 'brand films and interviews that build trust over time'],
  ai: ['/ai-adoption-race/', 'AI adoption consulting', 'helping teams turn AI tools into daily habits'],
  ecom: ['/industries/e-commerce/', 'E-commerce conversion and cart abandonment', 'checkout research and the changes that make the last step feel safe'],
};
export const HELP = {
  'cro-for-low-traffic-websites': ['consulting', 'ux', 'ecom'],
  'cro-audit-cost': ['consulting', 'ux', 'ecom'],
  'behavioural-science-consultancies-compared': ['consulting', 'ux'],
  'uae-checkout-abandonment': ['ecom', 'ux', 'consulting'],
  'ramadan-2027-ecommerce': ['ecom', 'ux', 'consulting'],
  'traffic-but-no-sales': ['ecom', 'ux', 'consulting'],
  'hire-a-behavioural-scientist': ['consulting', 'ux', 'marketing'],
  'behavioural-science-in-marketing': ['consulting', 'marketing', 'ux'],
  'choice-overload-product-pages': ['ux', 'ecom', 'consulting'],
  'consumer-research-methods': ['consulting', 'ux'],
  'what-is-behaviour-led-consumer-insights': ['consulting', 'marketing'],
  'loss-aversion-pricing-page': ['ux', 'consulting'],
  'trust-signals-that-cost-nothing': ['ux', 'ecom', 'web'],
  'five-second-rule-homepage': ['ux', 'web'],
  'adoption-is-a-behaviour-problem': ['ai', 'software'],
  'what-should-ai-speed-up': ['ai', 'software', 'consulting'],
  'ai-scales-content-behaviour-creates-trust': ['marketing', 'video', 'ai'],
  'consumer-insights-vs-market-research': ['consulting', 'marketing'],
  'behavioural-science-frameworks': ['consulting', 'ux'],
  'cognitive-biases-in-purchasing': ['ux', 'consulting', 'ecom'],
  'behavioural-ux-audit-checklist': ['ux', 'web', 'ecom'],
  'ai-in-consumer-research': ['consulting', 'ai', 'software'],
  'anchoring-effect-pricing': ['ux', 'consulting', 'ecom'],
  'social-proof-website': ['ux', 'web', 'marketing'],
  'default-effect': ['ux', 'software', 'consulting'],
  'decoy-effect-pricing': ['ux', 'consulting', 'ecom'],
  'scarcity-urgency-marketing': ['marketing', 'ecom', 'ux'],
  'framing-effect-pricing': ['ux', 'consulting', 'marketing'],
  'endowment-effect-free-trials': ['software', 'ux', 'consulting'],
  'peak-end-rule': ['ux', 'consulting', 'ecom'],
  'reciprocity-marketing': ['marketing', 'consulting', 'video'],
  'zero-price-effect': ['ux', 'ecom', 'consulting'],
  'nudge-theory-marketing': ['consulting', 'ux', 'marketing'],
  'dark-patterns': ['ux', 'ecom', 'consulting'],
  'jobs-to-be-done': ['consulting', 'software'],
  'what-is-conversion-rate-optimisation': ['ux', 'ecom', 'web'],
  'cognitive-load-ux': ['ux', 'web'],
  'hicks-law': ['ux', 'web'],
  'charm-pricing': ['ux', 'ecom', 'consulting'],
  'halo-effect-marketing': ['web', 'ux', 'films'],
  'mere-exposure-effect': ['marketing', 'paid', 'video'],
  'ikea-effect': ['software', 'ux'],
  'how-to-master-muse-ai': ['ai', 'software', 'consulting'],
  'ai-agents-shopping-websites': ['ecom', 'web', 'ux'],
  'automation-bias-ai-agents': ['ai', 'software', 'ux'],
  'chatgpt-for-marketing': ['marketing', 'ai', 'consulting'],
  'gpt-6-3-astra': ['ai', 'video', 'consulting'],
  'openai-skydive': ['ux', 'web', 'ai'],
  'chatgpt-dots': ['ecom', 'consulting', 'ux'],
  'full-duplex-voice-ai': ['ai', 'ux', 'software'],
  'nano-banana-3': ['marketing', 'paid', 'films'],
  'how-people-search-2026': ['marketing', 'web', 'consulting'],
  'universal-commerce-protocol': ['ecom', 'paid', 'web'],
  'linkedin-algorithm-2026': ['marketing', 'paid', 'video'],
  'eu-ai-act-article-50': ['ai', 'ux', 'consulting'],
  'why-shoppers-hesitate': ['ecom', 'ux', 'consulting'],
};
function helpBlock(slug) {
  const ks = listed(slug) ? HELP[slug] || [] : []; if (!ks.length) return '';
  return `<div class="ahelp rv"><p class="mono-s" style="color:#595957">Where Cognexa can help</p><ul>${ks.map(k => { const [u, a, d] = HELP_LINKS[k]; return `<li><a href="${u}">${esc(a)}</a>: ${esc(d)}.</li>`; }).join('')}</ul></div>`;
}

/* pricing articles carry a short pointer to the free scorer after their second section */
const PRICING_TOOL = new Set(['charm-pricing', 'anchoring-effect-pricing', 'decoy-effect-pricing', 'framing-effect-pricing', 'zero-price-effect', 'loss-aversion-pricing-page']);
const toolCard = `<div class="callout rv"><p>Score your own pricing page against 12 buying biases. Two minutes, free.</p><p><a href="/tools/pricing-page-scorer/">Try the pricing page checker</a></p></div>`;

export function articlePage(a) {
  const ids = a.s.map((_, i) => `s${i + 1}`);
  const url = SITE.url + artHref(a.slug);
  const imgAbs = a.image ? (a.image.startsWith('http') ? a.image : SITE.url + a.image) : undefined;
  const faq = a.faq || [];
  const refs = a.refs || [];
  const words = [a.intro, ...a.s.map(([h, p]) => h + ' ' + plain(p)), ...faq.map(([q, x]) => q + ' ' + x)].join(' ').split(/\s+/).length;
  const body = `
<article>
<header class="bg-paper" style="padding:80px 0 48px"><div class="wrap ahead">
  <p class="mono rv" style="color:#595957"><a href="/thinking/" style="text-decoration:none">Blog</a>&nbsp;&nbsp;/&nbsp;&nbsp;${esc(a.topic)}</p>
  <h1 class="bl-ah rv" style="--d:1">${esc(a.title)}</h1>
  <p class="s rv" style="--d:2">${esc(a.lede)}</p>
  <p class="mono rv" style="--d:3;font-size:12px;color:#595957;margin-top:26px">${esc(a.author || 'Cognexa team')}&nbsp;&nbsp;/&nbsp;&nbsp;${a.read} min read${a.date ? `&nbsp;&nbsp;/&nbsp;&nbsp;${new Date(a.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}` : ''}${a.updated && a.updated !== a.date ? `&nbsp;&nbsp;/&nbsp;&nbsp;Updated ${new Date(a.updated).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}` : ''}</p>
</div></header>
<div class="bg-paper" style="padding:0 0 64px"><div class="wrap"><div class="acover rv-img"><img src="${a.image}" alt="${esc(a.imageAlt || a.title)}" fetchpriority="high"></div>${a.imageCredit ? `<p class="acred">${esc(a.imageCredit)}</p>` : ''}</div></div>
<div class="bg-paper" style="padding:0 0 96px"><div class="wrap abody">
  <nav class="toc" aria-label="In this article"><p class="mono-s" style="color:#595957">In this article</p>${a.s.map(([h], i) => `<a href="#${ids[i]}"${i ? '' : ' class="on"'}>${esc(h)}</a>`).join('')}${faq.length ? `<a href="#faq">${String(a.s.length + 1).padStart(2, '0')}&nbsp;&nbsp; Questions</a>` : ''}</nav>
  <div class="prose">
    ${a.key?.length ? `<div class="akey rv"><p class="mono-s" style="color:#595957">Key points</p><ul>${a.key.map(k => `<li>${esc(k)}</li>`).join('')}</ul></div>` : ''}
    <p class="rv">${esc(a.intro)}</p>
    ${a.s.map(([h, p], i) => `<h2 id="s${i + 1}" class="bl-ph rv">${esc(h)}</h2>${blocks(p)}${i === 0 && a.quote ? `<blockquote class="rv">${esc(a.quote)}</blockquote>` : ''}${i === 1 && a.call?.length ? `<div class="callout rv"><p class="mono-s" style="color:#595957">${esc(a.callT || '')}</p><ul>${a.call.map(c => `<li>•&nbsp; ${esc(c)}</li>`).join('')}</ul></div>` : ''}${i === 1 && PRICING_TOOL.has(a.slug) ? toolCard : ''}`).join('\n    ')}
    ${faq.length ? `<h2 id="faq" class="bl-ph rv">Questions people ask</h2><div class="faq">${faq.map(([q, x], i) => `<details class="rv" style="--d:${i}"><summary>${esc(q)}<i aria-hidden="true">+</i></summary><div class="ans"><p>${esc(x)}</p></div></details>`).join('')}</div>` : ''}
    ${a.topic === 'Buying biases' ? `<p class="rv bh-more">Part of our <a href="/buying-biases/">buying biases library</a>. See how your own page does with the free <a href="/tools/pricing-page-scorer/">pricing page bias scorer</a>.</p>` : ''}
    ${helpBlock(a.slug)}
    ${refs.length ? `<div class="arefs rv"><p class="mono-s" style="color:#595957">References</p><ol>${refs.map(([t, u]) => `<li>${esc(t)}${u ? ` <a href="${esc(u)}" rel="noopener" target="_blank">Source</a>` : ''}</li>`).join('')}</ol></div>` : ''}
    <p class="mono rv" style="font-size:12px;color:#595957;border-top:1px solid var(--line);padding-top:20px;text-transform:none;letter-spacing:.02em">Written by ${esc(a.author || 'the Cognexa team')}.${a.sample ? ' Sample article text, to be replaced.' : ''} How we research and write: <a href="/editorial-standards/">editorial standards</a>.</p>
  </div>
</div></div>
</article>
${relatedCards(a.rel)}
<section class="tcta"><div class="wrap"><p class="mono rv" style="color:#9ea1ad">Fit call</p><h2 class="rv" style="--d:1">Bring us the brief. We will tell you what may sit behind it.</h2><a class="btn rv" style="--d:2" href="/contact/">Book a call ${arr}</a></div></section>`;
  const schema = [{ '@type': 'Article', '@id': url + '#article', headline: a.title, description: a.desc || a.lede, inLanguage: 'en-GB',
    author: { '@id': SITE.url + '/#org' }, publisher: { '@id': SITE.url + '/#org' },
    datePublished: a.date, dateModified: a.updated || a.date, publishingPrinciples: SITE.url + '/editorial-standards/', image: imgAbs, mainEntityOfPage: url, articleSection: a.topic,
    ...(a.keywords ? { keywords: a.keywords } : {}), wordCount: words,
    ...(refs.length ? { citation: refs.map(([t, u]) => u ? { '@type': 'CreativeWork', name: t, url: u } : t) } : {}) }];
  const vids = a.s.flatMap(([, p]) => String(p).split(/\n\s*\n/).map(x => x.trim()).filter(x => x.startsWith('::youtube ')).map(ytParse));
  for (const v of vids) schema.push({ '@type': 'VideoObject', '@id': url + '#video-' + v.id, name: v.title, description: v.cap || v.title, thumbnailUrl: SITE.url + '/assets/img/yt-' + v.id + '.webp', uploadDate: v.date, embedUrl: 'https://www.youtube.com/embed/' + v.id, url: 'https://www.youtube.com/watch?v=' + v.id });
  if (faq.length) schema.push({ '@type': 'FAQPage', '@id': url + '#faq', mainEntity: faq.map(([q, x]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: x } })) });
  return page({ title: a.seoTitle || a.title, desc: a.desc || a.lede, path: artHref(a.slug), active: 'thinking', body: body + (vids.length ? YT_JS : ''), crumbs: [['Blog', '/thinking/'], [a.title, artHref(a.slug)]],
    ogType: 'article', ogImage: a.image, published: a.date, modified: a.updated || a.date, schema, noindex: !!a.noindex });
}
