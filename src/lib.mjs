import { SEO } from './seo.mjs';
import { readJSON, collection, ROOT } from './content.mjs';
import { readFileSync as _rf } from 'node:fs';
import { createHash } from 'node:crypto';
// cache-busting version for CSS and JS, so a new deploy is picked up straight away
export const ver = (f) => createHash('sha1').update(_rf(`${ROOT}/public/assets/${f}`)).digest('hex').slice(0, 8);
const V_CSS = ver('css/site.css'), V_JS = ver('js/site.js');
/** One precise marker per photo: a ring on the subject plus one short tag. Position comes from content/settings/focus.json (image path -> [x%, y%]). */
let _focus; const focusOf = (src) => { _focus ??= readJSON('settings/focus.json'); return _focus[src] || [50, 38]; };
/** object-position that keeps the marked point fixed whatever the crop (cover) */
export const fpos = (src) => { const [x, y] = focusOf(img(src)); return `object-position:${x}% ${y}%`; };
export function mark(src, tag, tagCls = 'tag-amber') {
  const [x, y, ex, ey] = focusOf(img(src)); const left = x > 58;
  const gaze = ex != null ? `<svg class="mk-g" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line x1="${ex}" y1="${ey}" x2="${x}" y2="${y}" vector-effect="non-scaling-stroke"/></svg>` : '';
  return `${gaze}<span class="mk${left ? ' mk-l' : ''}" style="--mx:${x}%;--my:${y}%" aria-hidden="true"><i class="mk-r"></i>${tag ? `<span class="tag mk-t ${tagCls}">${esc(tag)}</span>` : ''}</span><span class="crop-marks" aria-hidden="true"></span>`;
}
export const img = (id) => (String(id).startsWith('/') || /^https?:/.test(id) ? id : `/assets/img/n${id.replace(':', '-')}.webp`);
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const arr = '<span class="arr" aria-hidden="true">→</span>';
export const withArr = (s) => esc(s.replace(/\s*→\s*$/, '')) + ' ' + arr;

const S = readJSON('settings/site.json');
export const SETTINGS = S;
export const SITE = { name: S.name, url: S.url, phoneUK: S.phoneUK, telUK: S.telUK, phoneIN: S.phoneIN, telIN: S.telIN, tagline: S.tagline, domainLabel: S.domainLabel };

export const SERVICES = [
  ['digital-marketing', 'Digital Marketing'], ['paid-media', 'Paid Media'], ['video-creation', 'Video Creation'],
  ['ux-design', 'Web Design and UX'], ['web-development', 'Web Development'], ['corporate-films', 'Corporate Films'],
  ['consulting', 'Consulting'], ['software-development', 'Software Development'],
];
export const VERTICALS = [
  ['e-commerce', 'E-commerce'], ['b2b-saas', 'B2B & SaaS'], ['healthcare', 'Healthcare'], ['education', 'Education'], ['fintech', 'Fintech'],
];

/** Countries we serve (schema.org Country). Used by the Organization and every Service node. */
export const AREAS = ['United Kingdom', 'United States', 'United Arab Emirates', 'Saudi Arabia', 'India'].map((name) => ({ '@type': 'Country', name }));
/** Footer links added by route plugins in src/routes/*.mjs (see build.mjs). */
export const EXTRA_LINKS = { services: [], start: [] };
const extra = (g) => EXTRA_LINKS[g].map(({ href, label }) => `<a href="${esc(href)}">${esc(label)}</a>`).join('');
/** The logo every Organization node points to */
const LOGO = { '@type': 'ImageObject', url: SITE.url + '/icon-512.png', width: 512, height: 512 };
/** Default social card (1200x630) for pages that do not pass their own ogImage */
const OG_DEFAULT = '/assets/img/og-default.jpg';

export const CTA = S.cta;
export const CTA_SUB = S.ctaSub;
// slug, name, card image, headline, question, typical pause, what we change (from each industry's "card" fields)
export const IND = collection('industries').map(v => [v.slug, v.name.replace('&', 'and'), v.card.image, v.card.headline, v.card.question, v.card.pause, v.card.change]);
const IND_DD = IND.map(([s, n, , d]) => [s, n, d]);
const SYS = [['growth', 'GROWTH'], ['experience', 'EXPERIENCE'], ['transformation', 'TRANSFORMATION']];
const SVC_DD = SYS.map(([k, g]) => [g, collection('services').filter(x => x.sys === k).map(x => [x.slug, x.nav?.label || x.name, x.nav?.tagline || ''])]);
const chev = '<svg class="chev" width="9" height="5" viewBox="0 0 9 5" fill="none" aria-hidden="true"><path d="M.5.5l4 4 4-4" stroke="currentColor"/></svg>';

function header(active, home = false) {
  const cur = (k) => (k === active ? ' aria-current="page"' : '');
  const indPanel = `<div class="ddp" id="dd-ind" role="region" aria-label="Industries"><div class="wrap ddp-in">
      <div class="ddp-intro"><p class="mono c-muted">Industries</p><p class="ddp-h">Five industries, one method.</p><p class="ddp-s">Each industry decides in its own way. Start with yours.</p><a class="link" href="/industries/">See all industries ${arr}</a><a class="ddp-chk" href="/check/">Not sure which fits? Take the 2-minute hesitation check ${arr}</a></div>
      <div class="ddp-ind">${IND.map(([s, n, im, d, , pause]) => `<a class="ddi" href="/industries/${s}/"><span class="th"><img src="${img(im)}" alt="" loading="lazy"></span><b>${n}</b><span class="d">${d}</span><span class="pz"><em>Typical pause</em>${pause}</span></a>`).join('')}</div>
    </div></div>`;
  const svcPanel = `<div class="ddp" id="dd-svc" role="region" aria-label="Services"><div class="wrap ddp-in">
      <div class="ddp-intro"><p class="mono c-muted">Services</p><p class="ddp-h">Eight disciplines, three systems.</p><p class="ddp-s">Strategy, design, technology and film, each shaped by how people actually decide.</p><a class="link" href="/services/">See all services ${arr}</a><a class="ddp-chk" href="/check/">Not sure what you need? Take the 2-minute hesitation check ${arr}</a></div>
      <div class="ddp-svc">${SVC_DD.map(([g, items], gi) => `<div class="ddg"><p class="ddg-h mono-s">0${gi + 1}&nbsp;&nbsp;/&nbsp;&nbsp;${g}</p>${items.map(([s, n, d]) => `<a class="dds" href="/services/${s}/"><b>${n}</b><span>${d}</span></a>`).join('')}</div>`).join('')}</div>
    </div></div>`;
  const mrow = (label, href, k, sub) => sub
    ? `<div class="mrow" data-acc><button class="mrow-h" aria-expanded="false"><span>${label}</span>${chev}</button><div class="mrow-sub"><a class="all" href="${href}">See all ${label.toLowerCase()} ${arr}</a>${sub}</div></div>`
    : `<div class="mrow"><a class="mrow-h" href="${href}"${cur(k)}><span>${label}</span></a></div>`;
  return `<a class="skip" href="#main">Skip to content</a>
<header class="hdr${home ? ' is-float on-hero' : ''}">
  <div class="wrap hdr-in">
    <a class="logo" href="/" aria-label="Cognexa home"><img src="${img('28:32')}" alt="Cognexa" width="276" height="62"><img class="logo-l" src="${img('28:32')}" alt="" aria-hidden="true" width="276" height="62"></a>
    <nav class="nav" aria-label="Primary">
      <a href="/services/"${cur('services')}>Services</a>
      <a href="/thinking/"${cur('thinking')}>Blog</a>
      <a href="/ai-adoption-race/"${cur('race')}>AI race</a>
      <a href="/about/"${cur('about')}>About us</a>
      <a href="/contact/"${cur('contact')}>Contact</a>
    </nav>
    <a class="btn btn-ink hdr-cta" href="/contact/">${CTA} ${arr}</a>
    <button class="burger" aria-label="Menu" aria-expanded="false" aria-controls="mmenu"><span></span><span></span><span></span></button>
  </div>
  <div class="dd-dim" aria-hidden="true"></div>
</header>
<div class="mmenu" id="mmenu">
  ${mrow('Services', '/services/', 'services')}
  ${mrow('Blog', '/thinking/', 'thinking')}
  ${mrow('AI race', '/ai-adoption-race/', 'race')}
  ${mrow('About us', '/about/', 'about')}
  ${mrow('Contact', '/contact/', 'contact')}
  <div class="mm-act"><a class="btn" href="/contact/">${CTA} ${arr}</a><a class="mm-chk" href="/check/">Take the 2-minute hesitation check ${arr}</a><p class="mono-s c-grey2">Registered in London. Team in Bangalore.</p><a class="mm-priv" href="/privacy/">Privacy policy</a><a class="mm-priv" href="/privacy/#pp4" data-cookie-settings>Cookie settings</a></div>
</div>`;
}

export function footer({ fit = false } = {}) {
  return `<footer class="ftr">
  <div class="wrap">
    ${fit ? `<div class="fit">
      <p class="mono c-grey2 rv">Fit call</p>
      <h2 class="rv" style="--d:1">Not sure where to start?<br><span class="c-grey2">Book a call.</span></h2>
      <p class="rv" style="--d:2">Bring us the brief as you see it. In 15 minutes we will tell you whether behavioural work is the right next step.</p>
      <a class="btn btn-pill rv" style="--d:3" href="/contact/">Book a call ${arr}</a>
    </div>
    <div class="ftr-rule"></div>` : ''}
    <nav class="ftr-map" aria-label="Site map">
      <div><p class="mono-s">Industries</p>${IND.map(([s, n]) => `<a href="/industries/${s}/">${n}</a>`).join('')}<a href="/industries/">All industries</a></div>
      <div><p class="mono-s">Services</p>${SVC_DD.flatMap(([, items]) => items).map(([s, n]) => `<a href="/services/${s}/">${n}</a>`).join('')}${extra('services')}</div>
      <div><p class="mono-s">Company</p><a href="/about/">About us</a><a href="/method/">Our method</a><a href="/case-studies/">Our work</a><a href="/thinking/">Blog</a><a href="/buying-biases/">Buying biases</a><a href="/films/houston/">Houston film</a><a href="/contact/">Contact</a></div>
      <div><p class="mono-s">Start here</p><a href="/contact/">${CTA}</a><a href="/services/behavioural-diagnosis/">Behavioural Diagnosis</a><a href="/check/">2-minute hesitation check</a><a href="/tools/pricing-page-scorer/">Pricing page bias scorer</a><a href="/thinking/why-shoppers-hesitate/">Read: Why shoppers hesitate</a>${extra('start')}<p class="ftr-note">${CTA_SUB}</p></div>
    </nav>
    ${S.newsletter ? `<div class="ftr-news-w"><form class="ftr-news" name="newsletter" method="POST" data-netlify="true" netlify-honeypot="bot-field" action="/thanks/?n=1"><input type="hidden" name="form-name" value="newsletter"><p hidden><label>Leave empty <input name="bot-field"></label></p><div><p class="mono-s">Thinking, by email</p><p class="ftr-note">One short note a month: a decision we studied, what moved it, and one idea you can test. Unsubscribe any time.</p></div><label class="sr" for="nl-email">Work email</label><input id="nl-email" name="email" type="email" required placeholder="you@company.com" autocomplete="email"><button class="btn" type="submit">Subscribe</button></form><p class="form-ok ftr-ok" role="status">You are subscribed. The next note arrives at the start of the month.</p></div>` : ''}
    <a class="ftr-logo" href="/" aria-label="Cognexa home"><img src="/assets/img/logo-light.webp" alt="Cognexa" width="552" height="125" loading="lazy"></a>
    <div class="ftr-base">
      <p class="tl">${SITE.tagline}</p>
      <p class="of"><span>Registered office: 128 City Road, London EC1V 2NX, UK&nbsp; <a href="tel:${SITE.telUK}">${SITE.phoneUK}</a></span><span>Team in Bangalore, India&nbsp; <a href="tel:${SITE.telIN}">${SITE.phoneIN}</a></span><span><a href="/">${SITE.domainLabel}</a>&nbsp;&nbsp; <a href="mailto:hello@cognexadigital.com">hello@cognexadigital.com</a></span><span><a href="https://www.linkedin.com/company/cognexa-digital/" target="_blank" rel="noopener me">LinkedIn</a>&nbsp; <a href="https://x.com/cognexadigital" target="_blank" rel="noopener me">X</a>&nbsp; <a href="https://www.youtube.com/@CognexaDigital" target="_blank" rel="noopener me">YouTube</a></span><span><a href="/ai-adoption-race/">The AI adoption race</a>&nbsp;&nbsp; <a href="/privacy/">Privacy policy</a>&nbsp;&nbsp; <a href="/privacy/#pp4" data-cookie-settings>Cookie settings</a>&nbsp;&nbsp; <a href="/editorial-standards/">Editorial standards</a></span></p>
      <p class="of ftr-legal">Cognexa Consulting Limited, company number 16837072. Registered office: 128 City Road, London EC1V 2NX.</p>
    </div>
  </div>
</footer>`;
}


/* Design tonality for every page not yet rebuilt by hand: sentence-case labels, no 01/02 numbering */
const TN_DONE = new Set(['/', '/about/', '/ai-adoption-race/', '/services/', '/contact/']);
const ACR = { AI: 'AI', UX: 'UX', UI: 'UI', SEO: 'SEO', GEO: 'GEO', AEO: 'AEO', CRO: 'CRO', TVS: 'TVS', HLX: 'HLX', B2B: 'B2B', B2C: 'B2C', SAAS: 'SaaS', ML: 'ML', UK: 'UK', US: 'US', USA: 'USA', GMT: 'GMT', IST: 'IST', FAQ: 'FAQ', FAQS: 'FAQs', CTA: 'CTA', D2C: 'D2C', DTC: 'DTC', AOG: 'AOG', EAST: 'EAST', MINDSPACE: 'MINDSPACE', NDA: 'NDA', ROI: 'ROI', KPI: 'KPI', KPIS: 'KPIs', CMS: 'CMS', API: 'API', PPC: 'PPC', CX: 'CX', EU: 'EU', GDPR: 'GDPR', PDF: 'PDF', QA: 'QA', RTR: 'RTR', CEO: 'CEO', CMO: 'CMO', TV: 'TV', PR: 'PR', SKU: 'SKU', COGNEXA: 'Cognexa', OPTIORX: 'OptioRx', LONGENY: 'Longeny', BRAVELABS: 'BraveLabs', INDIA: 'India', BANGALORE: 'Bangalore', LONDON: 'London', BENGALURU: 'Bengaluru', GOOGLE: 'Google', YOUTUBE: 'YouTube', META: 'Meta', LINKEDIN: 'LinkedIn', ML_: 'ML' };
function sentence(t) {
  let first = true;
  return t.replace(/[A-Za-z][A-Za-z0-9&’']*/g, (w) => {
    const k = w.toUpperCase().replace(/[’']S$/, '');
    let out;
    if (ACR[k]) out = ACR[k] + w.slice(k.length).toLowerCase();
    else if (/\d/.test(w)) out = w;
    else out = w.toLowerCase();
    if (first) { out = out.charAt(0).toUpperCase() + out.slice(1); first = false; }
    return out;
  }).replace(/([.!?:]\s+)([a-z])/g, (m, a, b) => a + b.toUpperCase());
}
function tidyText(t) {
  const N = '(?:\\s|&nbsp;)';
  let x = t;
  if (new RegExp(`^${N}*0\\d${N}*$`).test(x)) return '';
  x = x.replace(new RegExp(`^(${N}*)0\\d${N}*(?:\\/|-|·|\\.|:)?${N}*(?=[A-Za-z])`), '$1');
  x = x.replace(new RegExp(`(\\b[A-Za-z]{3,})${N}+0\\d(${N}*)$`), '$1$2');
  const letters = x.replace(/&[a-z]+;/g, '').replace(/[^A-Za-z]/g, '');
  if (letters.length >= 3 && letters === letters.toUpperCase() && /[A-Z]{2}/.test(letters)) {
    const words = x.replace(/&[a-z]+;/g, ' ').match(/[A-Za-z][A-Za-z0-9&’']*/g) || [];
    if (words.length === 1 && ACR[words[0].toUpperCase()]) x = x.replace(words[0], ACR[words[0].toUpperCase()]); else x = sentence(x);
  }
  return x;
}
export function tonality(html) {
  return html.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>)/).map((part) => (part.startsWith('<') ? part : (part.trim() ? tidyText(part) : part))).join('');
}

export function page({ title, desc, path, active = '', body, fitFooter = false, schema = [], crumbs = null, noindex = false, ogImage = null, ogType = 'website', published = null, modified = null }) {
  const seo = SEO[path];
  /* fallback title: '<title> | Cognexa Digital', else a shorter brand, else the title alone, so it stays within 60 characters (search results cut longer titles) */
  const fb = (t) => [`${t} | Cognexa Digital`, `${t} | Cognexa`].find(x => x.replace(/&amp;/g, '&').length <= 60) || t;
  const full = seo ? seo[0] : (title === 'Cognexa' ? 'Cognexa: Behavioural Consumer Insights Agency' : fb(title));
  if (seo) desc = seo[1];
  const ld = [...schema];
  const WEBSITE = { '@type': 'WebSite', '@id': SITE.url + '/#website', name: 'Cognexa Digital', alternateName: 'Cognexa', url: SITE.url, inLanguage: 'en-GB', publisher: { '@id': SITE.url + '/#org' } };
  if (path === '/') ld.push({ '@type': 'Organization', '@id': SITE.url + '/#org', name: 'Cognexa Digital', alternateName: 'Cognexa', url: SITE.url, address: { '@type': 'PostalAddress', streetAddress: '128 City Road', addressLocality: 'London', postalCode: 'EC1V 2NX', addressCountry: 'GB' }, sameAs: ['https://www.linkedin.com/company/cognexa-digital/', 'https://x.com/cognexadigital', 'https://www.youtube.com/@CognexaDigital', 'https://find-and-update.company-information.service.gov.uk/company/16837072'], disambiguatingDescription: 'Behavioural science and consumer insights consultancy, company number 16837072, England and Wales.', foundingDate: '2025-11-06',
      location: { '@type': 'Place', name: 'Bengaluru, India', address: { '@type': 'PostalAddress', addressLocality: 'Bengaluru', addressCountry: 'IN' } },
      logo: LOGO, image: SITE.url + '/icon-512.png',
      description: 'Cognexa Digital is a behavioural science and consumer insights consultancy registered in London that also builds what it finds. We find the moment people hesitate and design the strategy, experience, content and technology that moves them.',
      email: 'hello@cognexadigital.com', telephone: [SITE.telUK, SITE.telIN], areaServed: AREAS,
      legalName: 'Cognexa Consulting Limited', identifier: { '@type': 'PropertyValue', propertyID: 'UK Companies House company number', value: '16837072' }, publishingPrinciples: SITE.url + '/editorial-standards/', slogan: 'We design for the moment people decide.', founder: [{ '@type': 'Person', '@id': SITE.url + '/about/#hari-bala-krishnan', name: 'Hari Bala Krishnan P', sameAs: ['https://www.linkedin.com/in/haricv/'] }, { '@type': 'Person', '@id': SITE.url + '/about/#akshay-krishnan', name: 'Akshay Krishnan', sameAs: ['https://www.linkedin.com/in/akshay-g-krishnan-1bb62528b/'] }, { '@type': 'Person', '@id': SITE.url + '/about/#hari-krishnan', name: 'Hari Krishnan' }],
      knowsAbout: ['AI adoption', 'Customer insight', 'Choice architecture', 'Marketing psychology', 'Psychology', 'Consumer psychology', 'Behavioural economics', 'Consumer insights', 'Behavioural science', 'Consumer behaviour', 'Conversion rate optimisation', 'UX design', 'Digital marketing', 'Paid media', 'Web development', 'Software development', 'Video production', 'AI automation'],
      contactPoint: [{ '@type': 'ContactPoint', contactType: 'sales', email: 'hello@cognexadigital.com', telephone: SITE.telUK, areaServed: ['GB', 'US', 'AE', 'SA'], availableLanguage: 'en' }, { '@type': 'ContactPoint', contactType: 'sales', email: 'hello@cognexadigital.com', telephone: SITE.telIN, areaServed: ['IN'], availableLanguage: 'en' }] },
    WEBSITE);
  /* every other page carries a slim Organization and the WebSite, so each author, publisher and provider @id resolves to a name */
  const named = (id) => { const seen = []; const walk = (n) => { if (!n || typeof n !== 'object' || seen.includes(n)) return false; seen.push(n); if (!Array.isArray(n) && n['@id'] === id && n.name) return true; return Object.values(n).some(walk); }; return walk(ld); };
  if (path !== '/') {
    if (!named(SITE.url + '/#org')) ld.push({ '@type': 'Organization', '@id': SITE.url + '/#org', name: 'Cognexa Digital', alternateName: 'Cognexa', legalName: 'Cognexa Consulting Limited', url: SITE.url, logo: LOGO });
    if (!named(SITE.url + '/#website')) ld.push(WEBSITE);
  }
  if (crumbs) ld.push({ '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], ...crumbs].map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: SITE.url + u })) });
  if (path === '/thinking/why-shoppers-hesitate/' && !ld.some(n => n['@type'] === 'Article')) ld.push({ '@type': 'Article', headline: 'Why shoppers hesitate at the last click', description: desc, inLanguage: 'en-GB', author: { '@id': SITE.url + '/#org' }, publisher: { '@id': SITE.url + '/#org' }, image: SITE.url + img('22:17'), datePublished: '2026-11-30', dateModified: '2026-12-12', mainEntityOfPage: SITE.url + path });
  if (!ld.some(n => /^(WebPage|AboutPage|ContactPage|CollectionPage|Article)$/.test(String(n['@type'])))) ld.push({ '@type': path === '/about/' ? 'AboutPage' : path === '/contact/' ? 'ContactPage' : ['/services/', '/thinking/', '/industries/', '/case-studies/'].includes(path) ? 'CollectionPage' : 'WebPage',
    '@id': SITE.url + path + '#webpage', url: SITE.url + path, name: full, description: desc, inLanguage: 'en-GB', isPartOf: { '@id': SITE.url + '/#website' }, about: { '@id': SITE.url + '/#org' } });
  const OGI = ogImage ? (ogImage.startsWith('http') ? ogImage : SITE.url + ogImage) : SITE.url + OG_DEFAULT;
  const ldTag = ld.length ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': ld }).replace(/</g, '\\u003c')}</script>\n` : '';
  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? '' : `<link rel="canonical" href="${SITE.url}${path}">`}
<meta property="og:type" content="${ogType}">${published ? `\n<meta property="article:published_time" content="${published}">` : ''}${modified ? `\n<meta property="article:modified_time" content="${modified}">` : ''}
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${OGI}">${ogImage ? '' : '\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">'}
<meta property="og:url" content="${SITE.url}${path}">
<meta property="og:site_name" content="Cognexa Digital">
<meta property="og:locale" content="en_GB">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(full)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${OGI}">
<meta name="robots" content="${noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large,max-snippet:-1'}">
${ldTag}<meta name="theme-color" content="#f3eee6">
<link rel="icon" href="/favicon.ico?v=6" sizes="48x48">
<link rel="icon" href="/favicon-96x96.png?v=6" type="image/png" sizes="96x96">
<link rel="icon" href="/favicon.svg?v=6" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png?v=6">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" as="font" type="font/woff2" href="/assets/fonts/inter-tight-latin.woff2" crossorigin>
${path === '/' ? '<link rel="preload" as="image" href="/assets/img/hero-premium.webp" fetchpriority="high">\n' : ''}<link rel="stylesheet" href="/assets/css/site.css?v=${V_CSS}">
<link rel="expect" href="#under-done" blocking="render">${[...String(body).matchAll(/<link rel="stylesheet" href="([^"]+)">/g)].map(m => `\n<link rel="preload" as="style" href="${m[1]}">`).join('')}
<script defer src="/assets/js/site.js?v=${V_JS}"></script>
${S.analytics?.plausibleDomain ? `<script defer data-domain="${esc(S.analytics.plausibleDomain)}" src="https://plausible.io/js/script.outbound-links.js"></script>` : ''}${S.analytics?.ga4Id ? `<script>/* Google Analytics runs only after the visitor accepts analytics cookies (UK and EU GDPR, PECR). The choice is kept in localStorage under cx-consent; gtag() is a no-op until then. */window.dataLayer=window.dataLayer||[];var CXC=(function(){try{return localStorage.getItem('cx-consent')}catch(e){return null}})();function gtag(){if(CXC==='yes')dataLayer.push(arguments)}function cxLoadGA(){if(window.__cxga)return;window.__cxga=1;window['ga-disable-${esc(S.analytics.ga4Id)}']=false;gtag('js',new Date());gtag('config','${esc(S.analytics.ga4Id)}',{anonymize_ip:true});var g=document.createElement('script');g.async=true;g.src='https://www.googletagmanager.com/gtag/js?id=${esc(S.analytics.ga4Id)}';document.head.appendChild(g)}if(CXC==='yes')addEventListener('load',cxLoadGA);</script>` : ''}
</head>
<body${TN_DONE.has(path) ? '' : ' class="tn"'}>
${header(active, path === '/')}
<main id="main">
${TN_DONE.has(path) ? body : tonality(body) + '\n<div class="rails" aria-hidden="true"></div>'}
</main>
<script>/* put the first section under the floating header before the first paint, so nothing shifts when site.js runs */(function(){var d=document,w=window,h=d.querySelector('.hdr'),m=d.querySelector('main');if(!h||!m)return;var s=d.querySelector('[data-sh],[data-under]')||m.firstElementChild;if(!s||s.classList.contains('is-under'))return;h.classList.add('is-float');var o=h.querySelector('.logo'),i=o&&o.querySelector('img:not(.logo-l)');if(i&&!o.querySelector('.logo-l')){var l=d.createElement('img');l.className='logo-l';l.alt='';l.setAttribute('aria-hidden','true');l.src=i.getAttribute('src').replace(/[^\\/]+$/,'logo-light.webp');o.appendChild(l)}var hh=h.offsetHeight;s.style.setProperty('--hh',hh+'px');s.classList.add('is-under');if(!s.matches('[data-sh],[data-under]')){var pt=parseFloat(getComputedStyle(s).paddingTop)||0;s.style.paddingTop=(pt+hh)+'px'}var dk=true;for(var n=s;n;n=n.parentElement){var c=getComputedStyle(n).backgroundColor.match(/[\\d.]+/g);if(c&&(c.length<4||+c[3]>0)){dk=(.299*c[0]+.587*c[1]+.114*c[2])<140;break}}s.dataset.tone=dk?'dark':'light';var ov=s.matches('[data-sh],[data-under]')?s.getBoundingClientRect().bottom>hh+4:w.scrollY<Math.min(s.offsetHeight,w.innerHeight)-hh;h.classList.toggle('on-hero',ov&&dk);h.classList.toggle('on-light',ov&&!dk)})();</script><i id="under-done" hidden></i>
${footer({ fit: fitFooter })}
${path === '/contact/' || /^\/thinking\/.+/.test(path) ? '' : `<a class="mcta" href="/contact/">${esc(S.cta)} ${arr}</a>`}
${S.analytics?.ga4Id ? `<div class="cxc" id="cxc" role="region" aria-label="Cookie choice" hidden><p>We would like to use Google Analytics cookies to understand how this site is used. They are only set if you accept. <a href="/privacy/#pp4">Privacy policy</a></p><div class="cxc-b"><button type="button" class="cxc-btn" data-c="no">Reject</button><button type="button" class="cxc-btn" data-c="yes">Accept</button></div></div><script>(function(){var b=document.getElementById('cxc');if(!b)return;function show(){b.hidden=false}if(CXC!=='yes'&&CXC!=='no')show();b.addEventListener('click',function(e){var c=e.target.getAttribute&&e.target.getAttribute('data-c');if(!c)return;try{localStorage.setItem('cx-consent',c)}catch(x){}CXC=c;b.hidden=true;if(c==='yes'){cxLoadGA();return}window['ga-disable-${esc(S.analytics.ga4Id)}']=true;try{sessionStorage.removeItem('cx-src')}catch(e){}var host=location.hostname,base=host.replace(/^www\\./,'');document.cookie.split(';').forEach(function(k){var n=k.split('=')[0].trim();if(!/^_ga/.test(n))return;['', ';domain='+host, ';domain=.'+base].forEach(function(dm){document.cookie=n+'=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/'+dm})})});document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-cookie-settings]');if(!t)return;e.preventDefault();show();var r=b.querySelector('[data-c="no"]');r&&r.focus()})})();</script>` : ''}
</body>
</html>
`;
}

/** Video slot: a self-hosted MP4, or a YouTube/Vimeo link loaded only when the visitor presses play. Renders nothing until a URL is set in the CMS. */
export function videoBlock(v, { label = 'Watch', dark = true } = {}) {
  if (!v || !v.url) return '';
  const u = String(v.url).trim();
  const yt = u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/);
  const vm = u.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  const poster = v.poster ? img(v.poster) : '';
  const cap = v.caption ? `<figcaption>${esc(v.caption)}</figcaption>` : '';
  if (yt || vm) {
    const src = yt ? `https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&rel=0` : `https://player.vimeo.com/video/${vm[1]}?autoplay=1&dnt=1`;
    return `<figure class="vblock${dark ? ' on-dark' : ''}"><button class="vfacade" type="button" data-embed="${esc(src)}" aria-label="${esc(label)}: ${esc(v.title || 'video')}">${poster ? `<img src="${poster}" alt="" loading="lazy">` : ''}<span class="vplay" aria-hidden="true"><svg viewBox="0 0 24 24" width="28" height="28"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span><span class="vlabel">${esc(label)}${v.title ? ` · ${esc(v.title)}` : ''}</span></button>${cap}</figure>`;
  }
  return `<figure class="vblock${dark ? ' on-dark' : ''}"><video controls playsinline preload="none"${poster ? ` poster="${poster}"` : ''}><source src="${esc(u)}" type="video/mp4">${v.captions ? `<track kind="captions" src="${esc(v.captions)}" srclang="en" label="English" default>` : ''}</video>${cap}</figure>`;
}
