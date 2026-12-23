import { mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { home } from './home.mjs';
import { vertical, service, VERTS, SVCS, industriesLanding, caseStudies, caseStudy, privacy, editorial, CASES } from './inner.mjs';
import { ARTICLES, articlePage } from './articles.mjs';
import { hub, about, contact, thinking, article, thanks, notFound, aiRace, diagnosis, houstonFilm } from './pages.mjs';
import { methodPage } from './methodpage.mjs';
import { SITE, EXTRA_LINKS } from './lib.mjs';
import { check } from './check.mjs';
import { biasesHub, scorer } from './biases.mjs';
import { markItalics, unmatched } from './italics.mjs';
import { sizeImages } from './imgsize.mjs';
import { splitCss, groupOf } from './cssplit.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'public');
const routes = {};
/* source files behind each route (template module plus its content), for a truthful sitemap lastmod */
const SRC = {};
const add = (path, html, ...src) => { routes[path] = html; SRC[path] = src; };
/* articles report their own publish or update date, so the sitemap lastmod stays truthful */
const LASTMOD = Object.fromEntries(ARTICLES.map(a => [`/thinking/${a.slug}/`, String(a.updated || a.date || '').slice(0, 10)]).filter(([, d]) => d));

/* Route plugins: every src/routes/<name>.mjs exports routes() -> { '/path/': html from page() },
   and may export links = [{ group: 'services' | 'start', href, label }] (footer) and lastmod = { '/path/': 'YYYY-MM-DD' } (sitemap).
   Links are registered before any page renders, so every footer carries them. */
const PLUGIN_DIR = join(ROOT, 'src', 'routes');
const PLUGINS = [];
if (existsSync(PLUGIN_DIR)) {
  for (const f of readdirSync(PLUGIN_DIR).filter(x => x.endsWith('.mjs')).sort()) {
    const mod = await import(pathToFileURL(join(PLUGIN_DIR, f)).href);
    if (typeof mod.routes !== 'function') throw new Error(`src/routes/${f} must export routes()`);
    for (const l of mod.links || []) {
      if (!EXTRA_LINKS[l.group]) throw new Error(`src/routes/${f}: unknown link group "${l.group}"`);
      EXTRA_LINKS[l.group].push({ href: l.href, label: l.label });
    }
    PLUGINS.push([f, mod]);
  }
}

add('/', home(), 'src/home.mjs', 'content/settings/clients.json', 'content/cases');
add('/services/', hub(), 'src/pages.mjs', 'content/services');
add('/services/behavioural-diagnosis/', diagnosis(), 'src/pages.mjs');
add('/method/', methodPage(), 'src/methodpage.mjs', 'src/method.mjs');
for (const s of SVCS) add(`/services/${s.slug}/`, service(s), 'src/inner.mjs', `content/services/${s.slug}.json`);
for (const v of VERTS) add(`/industries/${v.slug}/`, vertical(v), 'src/inner.mjs', `content/industries/${v.slug}.json`);
add('/industries/', industriesLanding(), 'src/inner.mjs');
add('/case-studies/', caseStudies(), 'src/inner.mjs', 'content/cases');
for (const c of CASES.filter(x => x.full)) add(`/case-studies/${c.slug}/`, caseStudy(c), 'src/inner.mjs', `content/cases/${c.slug}.json`);
add('/privacy/', privacy(), 'src/inner.mjs', 'content/pages/privacy.json');
add('/editorial-standards/', editorial(), 'src/inner.mjs', 'content/pages/editorial.json');
for (const a of ARTICLES) add(`/thinking/${a.slug}/`, articlePage(a), 'src/articles.mjs', `content/articles/${a.slug}.json`);
add('/about/', about(), 'src/pages.mjs');
add('/ai-adoption-race/', aiRace(), 'src/pages.mjs');
add('/films/houston/', houstonFilm(), 'src/pages.mjs');
add('/contact/', contact(), 'src/pages.mjs');
add('/thinking/', thinking(), 'src/pages.mjs', 'content/articles');
if (!ARTICLES.some(a => a.slug === 'why-shoppers-hesitate')) add('/thinking/why-shoppers-hesitate/', article(), 'src/pages.mjs');
add('/check/', check(), 'src/check.mjs');
add('/buying-biases/', biasesHub(), 'src/biases.mjs');
add('/tools/pricing-page-scorer/', scorer(), 'src/biases.mjs');
add('/thanks/', thanks(), 'src/pages.mjs');

for (const [f, mod] of PLUGINS) {
  for (const [path, html] of Object.entries(mod.routes())) {
    if (routes[path] !== undefined) throw new Error(`src/routes/${f}: route ${path} already exists`);
    add(path, html, `src/routes/${f}`);
  }
  Object.assign(LASTMOD, mod.lastmod || {});
}

/* date of the latest commit that touched a route's sources; null if git is unavailable or has no record */
const gitDates = new Map();
function gitDate(files) {
  const k = files.join('\0');
  if (!gitDates.has(k)) {
    let d = null;
    try { d = execFileSync('git', ['log', '-1', '--format=%cs', '--', ...files], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() || null; } catch { d = null; }
    gitDates.set(k, d && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : null);
  }
  return gitDates.get(k);
}
const NOINDEX = new Set();

const BUILT = {};
for (const [r, html] of Object.entries(routes)) {
  const out = sizeImages(markItalics(markBehave(withHead(html))));
  if (out.includes('<meta name="robots" content="noindex')) NOINDEX.add(r);
  BUILT[r] = out;
}
BUILT['404'] = sizeImages(markItalics(notFound()));
/* each template gets only the site.css rules it can use (src/cssplit.mjs) */
const SPLIT = splitCss(BUILT, { publicDir: OUT, groupOf });
const FINAL = SPLIT ? SPLIT.pages : BUILT;
for (const [r, out] of Object.entries(FINAL)) {
  const f = r === '404' ? join(OUT, '404.html') : join(OUT, r, 'index.html');
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, out);
}
writeFileSync(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${SITE.url}/sitemap.xml\n`);
const lastmodOf = (r) => LASTMOD[r] || gitDate(SRC[r] || []);
writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.keys(routes).filter(r => r !== '/thanks/' && !NOINDEX.has(r)).map(r => { const d = lastmodOf(r); return `  <url><loc>${SITE.url}${r}</loc>${d ? `<lastmod>${d}</lastmod>` : ''}</url>`; }).join('\n')}\n</urlset>\n`);
writeFileSync(join(OUT, 'favicon.svg'), readFileSync(new URL('./favicon.svg', import.meta.url), 'utf8'));
if (process.env.ITDEBUG) console.log('unmatched italics:', unmatched());
console.log(`Built ${Object.keys(routes).length + 1} pages${SPLIT ? `, ${Object.keys(SPLIT.files).length} split stylesheets` : ''}`);


// Signal highlight: wrap behave / behaviour words inside h1 and h2 text (never attributes)
/* the closing "Book a call" sections say who the call is with; other buttons stay clean */
function withHead(html) {
  return html.replace(/<section class="(?:ccta|fcta|fx|empty-cta)[\s\S]*?<\/section>/g, sec => sec.replace(/<a class="(btn(?:-amber)?(?: [^"]*)?)"([^>]*href="\/contact\/[^"]*"[^>]*)>([\s\S]*?)<\/a>/, (m, cls) =>
    /hdr-cta/.test(cls) ? m : `<span class="cta-with">${m}<span class="cta-with-l">15 minutes with a co-founder. We reply within one working day.</span></span>`));
}
function markBehave(html) {
  return html.replace(/<(h[12])\b([^>]*)>([\s\S]*?)<\/\1>/g, (m, tag, attrs, inner) => /class="(?:bl|ab3|ab4|sv5|cw3|hm|mx|ob|lib|cl)-|class="wk-l/.test(attrs) ? m :
    `<${tag}${attrs}>` + inner.replace(/(^|>)([^<]*)/g, (x, gt, text) =>
      gt + text.replace(/\b(behav(?:e|es|ed|ing|iour|iours|ioural|ior|iors|ioral)?)\b(?!-)([.,!?;:]?)/gi, '<span class="sig-w"><span class="sig">$1</span>$2</span>')) + `</${tag}>`);
}
