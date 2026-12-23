/* Per-template stylesheets cut from public/assets/css/site.css.
   site.css stays the one file people edit (and the CMS preview style). At build time every page gets a
   stylesheet holding only the site.css rules that could ever match on it, in their original order, so the
   cascade is unchanged and the page looks exactly the same while far less CSS blocks the first paint.

   A rule is dropped for a page only when one of its selectors' classes or ids can never be on that page:
   not in the page's HTML (class and id attributes, inline scripts) and not anywhere in the scripts the page
   loads (any word in them counts, so classes added by script are kept). Functional pseudo-classes
   (:not, :is, :where, :has ...) and attribute selectors are treated as "could match". @font-face,
   @property and :root rules are always kept; @keyframes are kept when a kept rule or a script names them.
   Pages are grouped by template and each group gets one cached file, public/assets/css/split/<group>.css.
   If anything in site.css cannot be parsed safely, the build keeps linking the full site.css. */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

/* ---------- parsing ---------- */
function stripComments(s) {
  let o = '', i = 0, q = null;
  while (i < s.length) {
    const c = s[i];
    if (q) { o += c; if (c === '\\') { o += s[i + 1] ?? ''; i += 2; continue; } if (c === q) q = null; i++; continue; }
    if (c === '"' || c === "'") { q = c; o += c; i++; continue; }
    if (c === '/' && s[i + 1] === '*') { const e = s.indexOf('*/', i + 2); if (e < 0) throw new Error('unclosed comment'); i = e + 2; o += ' '; continue; }
    o += c; i++;
  }
  return o;
}
/* index of the "}" that closes the block opened just before i */
function blockEnd(s, i) {
  let depth = 1, q = null;
  for (; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '\\') { i++; continue; } if (c === q) q = null; continue; }
    if (c === '"' || c === "'") { q = c; continue; }
    if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return i;
  }
  throw new Error('unbalanced braces');
}
const GROUPING = /^@(media|supports|container|layer|document)\b/i;
function parse(s) {
  const out = []; let i = 0;
  while (i < s.length) {
    while (i < s.length && /\s/.test(s[i])) i++;
    if (i >= s.length) break;
    let j = i, q = null, paren = 0;
    for (; j < s.length; j++) {
      const c = s[j];
      if (q) { if (c === '\\') { j++; continue; } if (c === q) q = null; continue; }
      if (c === '"' || c === "'") { q = c; continue; }
      if (c === '(') paren++; else if (c === ')') paren--;
      else if (!paren && (c === '{' || c === ';' || c === '}')) break;
    }
    const pre = s.slice(i, j).trim();
    if (s[j] === '}') throw new Error('stray }');
    if (s[j] === ';' || j >= s.length) { if (pre) out.push({ t: 'stmt', pre }); i = j + 1; continue; }
    const e = blockEnd(s, j + 1), body = s.slice(j + 1, e);
    if (pre.startsWith('@')) {
      if (GROUPING.test(pre)) out.push({ t: 'group', pre, kids: parse(body) });
      else out.push({ t: 'at', pre, body });
    } else {
      if (body.includes('{')) throw new Error('nested rule in ' + pre.slice(0, 60));
      out.push({ t: 'rule', pre, body });
    }
    i = e + 1;
  }
  return out;
}

/* ---------- selectors ---------- */
function splitTop(s, sep) {
  const parts = []; let d = 0, q = null, start = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '\\') { i++; continue; } if (c === q) q = null; continue; }
    if (c === '"' || c === "'") q = c;
    else if (c === '(' || c === '[') d++;
    else if (c === ')' || c === ']') d--;
    else if (c === sep && !d) { parts.push(s.slice(start, i)); start = i + 1; }
  }
  parts.push(s.slice(start));
  return parts.map(x => x.trim()).filter(Boolean);
}
/* drop attribute selectors and the arguments of functional pseudo-classes: they never rule a page out */
function bare(sel) {
  let o = '', d = 0, q = null;
  for (let i = 0; i < sel.length; i++) {
    const c = sel[i];
    if (q) { if (c === '\\') { i++; continue; } if (c === q) q = null; continue; }
    if (c === '"' || c === "'") { q = c; continue; }
    if (c === '(' || c === '[') { d++; continue; }
    if (c === ')' || c === ']') { d--; continue; }
    if (!d) o += c;
  }
  return o;
}
const needsOf = (sel) => {
  const b = bare(sel);
  if (b.includes('\\')) return null; // escaped selector: never drop it
  return { cls: [...b.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map(m => m[1]), ids: [...b.matchAll(/#(-?[_a-zA-Z][\w-]*)/g)].map(m => m[1]) };
};

/* ---------- vocabulary of one page ---------- */
const WORD = /[A-Za-z_-][\w-]*/g;
const jsCache = new Map();
function jsVocab(file) {
  if (!jsCache.has(file)) {
    let src = '';
    try { src = readFileSync(file, 'utf8'); } catch { src = ''; }
    const count = new Map();
    for (const w of src.match(WORD) || []) count.set(w, (count.get(w) || 0) + 1);
    /* a word that only ever appears inside a selector the script looks up (querySelector, closest, matches,
       classList.contains ...) is never put on the page by this script, so it does not count */
    const asked = new Map();
    for (const m of src.matchAll(/(?:querySelector(?:All)?|closest|matches|getElementsByClassName|classList\.contains)\(\s*(['"`])((?:(?!\1)[^\\\n$])*)\1\s*[,)]/g))
      for (const w of m[2].match(WORD) || []) asked.set(w, (asked.get(w) || 0) + 1);
    const words = new Set([...count.keys()].filter(w => asked.get(w) !== count.get(w)));
    /* class names built by joining strings ('g3-' + x, `sc-pk-${id}`): keep every class with that prefix */
    const prefixes = new Set([...src.matchAll(/([A-Za-z_][\w-]*-)(?:['"`]\s*\+|\$\{)/g)].map(m => m[1]));
    jsCache.set(file, { words, prefixes, ok: !!src });
  }
  return jsCache.get(file);
}
function pageVocab(html, publicDir) {
  const words = new Set(), prefixes = new Set();
  for (const m of html.matchAll(/\sclass\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) for (const w of (m[1] ?? m[2]).split(/\s+/)) if (w) words.add(w);
  for (const m of html.matchAll(/\sid\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) words.add(m[1] ?? m[2]);
  for (const m of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) for (const w of m[1].match(WORD) || []) words.add(w);
  /* data-* values can be handed to a script as class names */
  for (const m of html.matchAll(/\sdata-[\w-]+\s*=\s*"([^"]*)"/g)) for (const w of m[1].match(WORD) || []) words.add(w);
  /* inline <style> blocks and style attributes can name keyframes */
  for (const m of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>|\sstyle\s*=\s*"([^"]*)"/gi)) for (const w of (m[1] ?? m[2]).match(WORD) || []) words.add(w);
  /* scripts the page loads: script tags, plus local scripts an inline script injects later (named by path).
     A remote or missing script means we cannot know what it adds: that page keeps the full site.css */
  const srcs = [...html.matchAll(/<script\b[^>]*\ssrc\s*=\s*"([^"]+)"/gi)].map(m => m[1]);
  for (const m of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) for (const u of m[1].match(/\/assets\/js\/[\w./-]+\.m?js/g) || []) srcs.push(u);
  for (const src of srcs) {
    if (/^https?:|^\/\//.test(src)) { if (/plausible\.io|googletagmanager/.test(src)) continue; return null; }
    const v = jsVocab(join(publicDir, src.split('?')[0]));
    if (!v.ok) return null;
    v.words.forEach(w => words.add(w)); v.prefixes.forEach(p => prefixes.add(p));
  }
  return { words, prefixes: [...prefixes] };
}
const has = (V, name) => V.words.has(name) || V.prefixes.some(p => name.startsWith(p));

/* ---------- pruning ---------- */
function keepRule(pre, V) {
  for (const sel of splitTop(pre, ',')) {
    const n = needsOf(sel);
    if (!n || (n.cls.every(c => has(V, c)) && n.ids.every(id => has(V, id)))) return true;
  }
  return false;
}
/* returns the kept rule indexes (into the flat list of style rules) for one page */
function usedRules(nodes, V, flat) {
  const keep = new Set();
  const walk = (list) => { for (const n of list) { if (n.t === 'group') walk(n.kids); else if (n.t === 'rule' && keepRule(n.pre, V)) keep.add(flat.get(n)); } };
  walk(nodes);
  return keep;
}
const squash = (s) => {
  /* collapse whitespace outside strings; tidy around braces and semicolons */
  let o = '', q = null;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { o += c; if (c === '\\') { o += s[++i] ?? ''; continue; } if (c === q) q = null; continue; }
    if (c === '"' || c === "'") { q = c; o += c; continue; }
    if (/\s/.test(c)) { if (!/\s$/.test(o)) o += ' '; continue; }
    o += c;
  }
  return o.trim().replace(/\s*;\s*/g, ';').replace(/;$/, '');
};
function emit(nodes, keep, flat, V) {
  /* keyframes: keep the ones a kept rule or a script names */
  const named = new Set();
  const collect = (list) => { for (const n of list) { if (n.t === 'group') collect(n.kids); else if (n.t === 'rule' && keep.has(flat.get(n))) for (const w of n.body.match(WORD) || []) named.add(w); } };
  collect(nodes);
  const walk = (list) => list.map(n => {
    if (n.t === 'stmt') return n.pre + ';';
    if (n.t === 'rule') return keep.has(flat.get(n)) ? `${squash(n.pre)}{${squash(n.body)}}` : '';
    if (n.t === 'group') { const inner = walk(n.kids); return inner ? `${squash(n.pre)}{${inner}}` : ''; }
    const kf = n.pre.match(/^@(?:-webkit-)?keyframes\s+(\S+)/i);
    if (kf && !named.has(kf[1]) && !has(V, kf[1])) return '';
    return `${squash(n.pre)}{${squash(n.body).replace(/\s*\{\s*/g, '{').replace(/\s*\}\s*/g, '}')}}`;
  }).filter(Boolean).join('\n');
  return walk(nodes);
}

/* ---------- entry point ---------- */
/** pages: { route: html }. Rewrites each page's site.css link to its template's file and writes the files.
    Returns { pages, files } or null when site.css could not be parsed (pages are then left as they are). */
export function splitCss(pages, { publicDir, groupOf, log = console.log }) {
  const cssFile = join(publicDir, 'assets/css/site.css');
  const outDir = join(publicDir, 'assets/css/split');
  const LINK = /<link rel="stylesheet" href="\/assets\/css\/site\.css\?v=[^"]*">/;
  let nodes;
  try { nodes = parse(stripComments(readFileSync(cssFile, 'utf8'))); }
  catch (e) { log(`css split skipped (${e.message}); pages keep the full site.css`); return null; }
  const flat = new Map(); let k = 0;
  const index = (list) => { for (const n of list) { if (n.t === 'group') index(n.kids); else if (n.t === 'rule') flat.set(n, k++); } };
  index(nodes);

  const groups = new Map(); // group -> { routes, keep:Set, vocab }
  for (const [route, html] of Object.entries(pages)) {
    if (!LINK.test(html)) continue;
    const V = pageVocab(html, publicDir);
    if (!V) continue; // unknown scripts: this page keeps the full file
    const g = groupOf(route);
    if (!groups.has(g)) groups.set(g, { routes: [], keep: new Set(), words: new Set(), prefixes: new Set() });
    const G = groups.get(g);
    G.routes.push(route);
    usedRules(nodes, V, flat).forEach(x => G.keep.add(x));
    V.words.forEach(w => G.words.add(w)); V.prefixes.forEach(p => G.prefixes.add(p));
  }
  if (existsSync(outDir)) for (const f of readdirSync(outDir)) if (f.endsWith('.css')) rmSync(join(outDir, f));
  mkdirSync(outDir, { recursive: true });
  const out = { ...pages }, files = {};
  for (const [g, G] of groups) {
    const css = `/* generated by src/cssplit.mjs from site.css for: ${g}. Edit site.css, not this file. */\n` + emit(nodes, G.keep, flat, { words: G.words, prefixes: [...G.prefixes] }) + '\n';
    const name = `${g}.css`, v = createHash('sha1').update(css).digest('hex').slice(0, 8);
    writeFileSync(join(outDir, name), css);
    files[name] = css.length;
    for (const r of G.routes) out[r] = out[r].replace(LINK, `<link rel="stylesheet" href="/assets/css/split/${name}?v=${v}">`);
  }
  return { pages: out, files };
}

/** default grouping: one file per template family */
export function groupOf(route) {
  if (route === '/') return 'home';
  if (route === '404') return 'error';
  const seg = route.split('/').filter(Boolean);
  if (seg.length === 1) return seg[0];
  if (seg[0] === 'services' && seg[1] === 'behavioural-diagnosis') return 'diagnosis';
  return `${seg[0]}-item`;
}
