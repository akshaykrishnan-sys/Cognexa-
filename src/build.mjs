import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { home } from './home.mjs';
import { vertical, service, VERTS, SVCS, industriesLanding, caseStudies, caseStudy, privacy, editorial, CASES } from './inner.mjs';
import { ARTICLES, articlePage } from './articles.mjs';
import { hub, about, contact, thinking, article, thanks, notFound, aiRace, diagnosis, houstonFilm } from './pages.mjs';
import { methodPage } from './methodpage.mjs';
import { library } from './librarypage.mjs';
import { SITE } from './lib.mjs';
import { check } from './check.mjs';
import { biasesHub, scorer } from './biases.mjs';
import { markItalics, unmatched } from './italics.mjs';
import { sizeImages } from './imgsize.mjs';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const routes = {};
/* articles report their own publish or update date, so the sitemap lastmod stays truthful */
const LASTMOD = Object.fromEntries(ARTICLES.map(a => [`/thinking/${a.slug}/`, String(a.updated || a.date || '').slice(0, 10)]).filter(([, d]) => d));
routes['/'] = home();
routes['/services/'] = hub();
routes['/services/behavioural-diagnosis/'] = diagnosis();
routes['/method/'] = methodPage();
for (const s of SVCS) routes[`/services/${s.slug}/`] = service(s);
for (const v of VERTS) routes[`/industries/${v.slug}/`] = vertical(v);
routes['/industries/'] = industriesLanding();
routes['/case-studies/'] = caseStudies();
for (const c of CASES.filter(x => x.full)) routes[`/case-studies/${c.slug}/`] = caseStudy(c);
routes['/privacy/'] = privacy();
routes['/editorial-standards/'] = editorial();
for (const a of ARTICLES) routes[`/thinking/${a.slug}/`] = articlePage(a);
routes['/about/'] = about();
routes['/ai-adoption-race/'] = aiRace();
routes['/films/houston/'] = houstonFilm();
routes['/library/'] = library();
routes['/contact/'] = contact();
routes['/thinking/'] = thinking();
routes['/thinking/why-shoppers-hesitate/'] = article();
routes['/check/'] = check();
routes['/buying-biases/'] = biasesHub();
routes['/tools/pricing-page-scorer/'] = scorer();
routes['/thanks/'] = thanks();

for (const [r, html] of Object.entries(routes)) {
  const f = join(OUT, r, 'index.html');
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, sizeImages(markItalics(markBehave(withHead(html)))));
}
writeFileSync(join(OUT, '404.html'), sizeImages(markItalics(notFound())));
writeFileSync(join(OUT, 'robots.txt'), `User-agent: Googlebot\nAllow: /\n\nUser-agent: Bingbot\nAllow: /\n\nUser-agent: GPTBot\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: ChatGPT-User\nAllow: /\n\nUser-agent: ClaudeBot\nAllow: /\n\nUser-agent: Claude-SearchBot\nAllow: /\n\nUser-agent: Claude-User\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /\n\nUser-agent: Google-Extended\nAllow: /\n\nUser-agent: Applebot\nAllow: /\n\nUser-agent: Applebot-Extended\nAllow: /\n\nUser-agent: DuckDuckBot\nAllow: /\n\nUser-agent: CCBot\nAllow: /\n\nUser-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${SITE.url}/sitemap.xml\n`);
writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.keys(routes).filter(r => r !== '/thanks/').map(r => `  <url><loc>${SITE.url}${r}</loc><lastmod>${LASTMOD[r] || new Date().toISOString().slice(0, 10)}</lastmod></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(OUT, 'favicon.svg'), readFileSync(new URL('./favicon.svg', import.meta.url), 'utf8'));
if (process.env.ITDEBUG) console.log('unmatched italics:', unmatched());
console.log(`Built ${Object.keys(routes).length + 1} pages`);


// Signal highlight: wrap behave / behaviour words inside h1 and h2 text (never attributes)
/* the closing "Book a call" sections say who the call is with; other buttons stay clean */
function withHead(html) {
  return html.replace(/<section class="(?:ccta|fcta|fx|empty-cta)[\s\S]*?<\/section>/g, sec => sec.replace(/<a class="(btn(?:-amber)?(?: [^"]*)?)"([^>]*href="\/contact\/[^"]*"[^>]*)>([\s\S]*?)<\/a>/, (m, cls) =>
    /hdr-cta/.test(cls) ? m : `<span class="cta-with">${m}<span class="cta-with-l">Speak with our Head of Behavioural Growth today.</span></span>`));
}
function markBehave(html) {
  return html.replace(/<(h[12])\b([^>]*)>([\s\S]*?)<\/\1>/g, (m, tag, attrs, inner) => /class="(?:bl|ab3|ab4|sv5|cw3|hm|mx|ob|lib)-|class="wk-l/.test(attrs) ? m :
    `<${tag}${attrs}>` + inner.replace(/(^|>)([^<]*)/g, (x, gt, text) =>
      gt + text.replace(/\b(behav(?:e|es|ed|ing|iour|iours|ioural|ior|iors|ioral)?)\b(?!-)([.,!?;:]?)/gi, '<span class="sig-w"><span class="sig">$1</span>$2</span>')) + `</${tag}>`);
}
