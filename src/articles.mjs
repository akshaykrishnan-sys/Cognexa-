import { esc, arr, page, SITE } from './lib.mjs';

import { collection } from './content.mjs';
// Thinking articles: /content/articles/*.json (edited in the CMS)
export const ARTICLES = collection('articles', 'article').sort((a, b) => String(b.date).localeCompare(String(a.date)) || (a.order ?? 99) - (b.order ?? 99));
export const bySlug = Object.fromEntries(ARTICLES.map(a => [a.slug, a]));
export const artHref = (slug) => `/thinking/${slug}/`;

export function relatedCards(slugs) {
  return `<section class="bg-paper3" style="padding:80px 0"><div class="wrap">
  <p class="mono" style="font-size:12px;color:#595957">Keep reading</p>
  <div class="related">${slugs.map((sl, i) => { const a = bySlug[sl]; if (!a) return ''; return `<a class="art rv" style="--d:${i}" href="${artHref(sl)}"><div class="im"><img src="${a.image}" alt="" loading="lazy"></div><p class="k">${a.topic.toUpperCase()}</p><h3>${esc(a.title)}</h3></a>`; }).join('')}</div>
</div></section>`;
}

/* section text: blank lines split blocks; "### " starts a subheading; a block of "- " lines is a list */
function blocks(text) {
  return String(text).split(/\n\s*\n/).map(x => x.trim()).filter(Boolean).map(x => {
    if (x.startsWith('### ')) return `<h3 class="rv">${esc(x.slice(4))}</h3>`;
    const lines = x.split('\n');
    if (lines.every(l => /^- /.test(l))) return `<ul class="plist rv">${lines.map(l => `<li>${esc(l.slice(2))}</li>`).join('')}</ul>`;
    return `<p class="rv">${esc(x)}</p>`;
  }).join('');
}

/* related reading on service and industry pages, so every article is reachable from the pages that sell the work */
export const READING = {
  '/services/consulting/': ['behavioural-science-in-marketing', 'what-is-behaviour-led-consumer-insights', 'consumer-research-methods'],
  '/services/ux-design/': ['choice-overload-product-pages', 'five-second-rule-homepage', 'trust-signals-that-cost-nothing'],
  '/services/digital-marketing/': ['behavioural-science-in-marketing', 'when-channels-tell-different-stories', 'ai-scales-content-behaviour-creates-trust'],
  '/services/paid-media/': ['when-channels-tell-different-stories', 'trust-signals-that-cost-nothing', 'behavioural-science-in-marketing'],
  '/services/web-development/': ['five-second-rule-homepage', 'choice-overload-product-pages', 'trust-signals-that-cost-nothing'],
  '/services/software-development/': ['adoption-is-a-behaviour-problem', 'what-should-ai-speed-up', 'consumer-research-methods'],
  '/services/video-creation/': ['ai-scales-content-behaviour-creates-trust', 'behavioural-science-in-marketing'],
  '/services/corporate-films/': ['ai-scales-content-behaviour-creates-trust', 'what-is-behaviour-led-consumer-insights'],
  '/industries/e-commerce/': ['choice-overload-product-pages', 'trust-signals-that-cost-nothing', 'loss-aversion-pricing-page'],
  '/industries/b2b-saas/': ['loss-aversion-pricing-page', 'adoption-is-a-behaviour-problem', 'consumer-research-methods'],
  '/industries/fintech/': ['trust-signals-that-cost-nothing', 'choice-overload-product-pages', 'adoption-is-a-behaviour-problem'],
  '/industries/healthcare/': ['consumer-research-methods', 'five-second-rule-homepage', 'trust-signals-that-cost-nothing'],
  '/industries/education/': ['consumer-research-methods', 'choice-overload-product-pages', 'five-second-rule-homepage'],
};
export const readingFor = (path) => (READING[path] || []).filter(sl => bySlug[sl]);

export function articlePage(a) {
  const ids = a.s.map((_, i) => `s${i + 1}`);
  const url = SITE.url + artHref(a.slug);
  const imgAbs = a.image ? (a.image.startsWith('http') ? a.image : SITE.url + a.image) : undefined;
  const faq = a.faq || [];
  const refs = a.refs || [];
  const words = [a.intro, ...a.s.map(([h, p]) => h + ' ' + p), ...faq.map(([q, x]) => q + ' ' + x)].join(' ').split(/\s+/).length;
  const body = `
<article>
<header class="bg-paper" style="padding:80px 0 48px"><div class="wrap ahead">
  <p class="mono rv" style="color:#595957"><a href="/thinking/" style="text-decoration:none">Thinking</a>&nbsp;&nbsp;/&nbsp;&nbsp;${esc(a.topic)}</p>
  <h1 class="rv" style="--d:1">${esc(a.title)}</h1>
  <p class="s rv" style="--d:2">${esc(a.lede)}</p>
  <p class="mono rv" style="--d:3;font-size:12px;color:#595957;margin-top:26px">${esc(a.author || 'Cognexa team')}&nbsp;&nbsp;/&nbsp;&nbsp;${a.read} min read${a.date ? `&nbsp;&nbsp;/&nbsp;&nbsp;${new Date(a.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}` : ''}${a.updated && a.updated !== a.date ? `&nbsp;&nbsp;/&nbsp;&nbsp;Updated ${new Date(a.updated).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}` : ''}</p>
</div></header>
<div class="bg-paper" style="padding:0 0 64px"><div class="wrap"><div class="acover rv-img"><img src="${a.image}" alt="${esc(a.imageAlt || a.title)}" fetchpriority="high"></div></div></div>
<div class="bg-paper" style="padding:0 0 96px"><div class="wrap abody">
  <nav class="toc" aria-label="In this article"><p class="mono-s" style="color:#595957">In this article</p>${a.s.map(([h], i) => `<a href="#${ids[i]}"${i ? '' : ' class="on"'}>${String(i + 1).padStart(2, '0')}&nbsp;&nbsp; ${esc(h)}</a>`).join('')}${faq.length ? `<a href="#faq">${String(a.s.length + 1).padStart(2, '0')}&nbsp;&nbsp; Questions</a>` : ''}</nav>
  <div class="prose">
    <p class="rv">${esc(a.intro)}</p>
    ${a.s.map(([h, p], i) => `<h2 id="s${i + 1}" class="rv">${esc(h)}</h2>${blocks(p)}${i === 0 && a.quote ? `<blockquote class="rv">${esc(a.quote)}</blockquote>` : ''}${i === 1 && a.call?.length ? `<div class="callout rv"><p class="mono-s" style="color:#595957">${esc(a.callT || '')}</p><ul>${a.call.map(c => `<li>•&nbsp; ${esc(c)}</li>`).join('')}</ul></div>` : ''}`).join('\n    ')}
    ${faq.length ? `<h2 id="faq" class="rv">Questions people ask</h2><div class="faq">${faq.map(([q, x], i) => `<details class="rv" style="--d:${i}"><summary>${esc(q)}<i aria-hidden="true">+</i></summary><div class="ans"><p>${esc(x)}</p></div></details>`).join('')}</div>` : ''}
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
  if (faq.length) schema.push({ '@type': 'FAQPage', '@id': url + '#faq', mainEntity: faq.map(([q, x]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: x } })) });
  return page({ title: a.title, desc: a.desc || a.lede, path: artHref(a.slug), active: 'thinking', body, crumbs: [['Thinking', '/thinking/'], [a.title, artHref(a.slug)]],
    ogType: 'article', ogImage: a.image, published: a.date, modified: a.updated || a.date, schema });
}
