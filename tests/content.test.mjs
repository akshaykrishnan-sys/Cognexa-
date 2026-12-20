import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { toJSON, fromJSON, collection, ROOT } from '../src/content.mjs';

test('content JSON converts to template tuples and back without loss', () => {
  for (const [dir, kind] of [['industries', 'industry'], ['services', 'service'], ['articles', 'article']]) {
    for (const f of readdirSync(`${ROOT}/content/${dir}`)) {
      const raw = JSON.parse(readFileSync(`${ROOT}/content/${dir}/${f}`, 'utf8'));
      assert.deepEqual(toJSON(kind, fromJSON(kind, raw)), raw, `${dir}/${f}`);
    }
  }
});

test('every industry has the card fields the homepage and menu need', () => {
  for (const v of collection('industries')) for (const k of ['image', 'headline', 'question', 'pause', 'change']) assert.ok(v.card?.[k], `${v.slug} card.${k}`);
});

test('related articles point at real articles', () => {
  const slugs = new Set(collection('articles').map(a => a.slug));
  for (const a of collection('articles', 'article')) for (const r of a.rel) assert.ok(slugs.has(r), `${a.slug} → ${r}`);
});

test('the CMS config names every content folder', () => {
  const cfg = readFileSync(`${ROOT}/public/admin/config.yml`, 'utf8');
  for (const d of ['content/industries', 'content/services', 'content/articles', 'content/cases', 'content/settings/site.json', 'content/settings/seo.json', 'content/settings/clients.json', 'content/pages/privacy.json']) assert.ok(cfg.includes(d), d);
});

test('the site builds and every page exists', () => {
  const out = execFileSync('node', ['src/build.mjs'], { cwd: ROOT }).toString();
  assert.match(out, /Built \d+ pages/);
  for (const p of ['index.html', 'industries/fintech/index.html', 'services/ux-design/index.html', 'thinking/index.html', 'case-studies/index.html', 'case-studies/tvs-hlx/index.html', 'check/index.html', 'privacy/index.html']) assert.ok(existsSync(`${ROOT}/public/${p}`), p);
});

test('no page ships draft or placeholder legal wording', () => {
  const bad = /draft structure|to be supplied|this section will|legal copy|lorem ipsum|\[(?:insert|tbc|tbd)[^\]]*\]|\bTBC\b|\bTBD\b/i;
  const pv = JSON.parse(readFileSync(`${ROOT}/content/pages/privacy.json`, 'utf8'));
  assert.equal(pv.draftNotice, undefined, 'privacy.json must not carry a draftNotice');
  assert.match(pv.updated, /^\d{1,2} [A-Z][a-z]+ \d{4}$/, 'privacy.json needs a real "updated" date');
  assert.ok(pv.sections.some(s => s.heading === 'Cookies and analytics'), 'privacy policy must explain cookies');
  assert.equal(pv.sections[3].heading, 'Cookies and analytics', 'Cookie settings links point at #pp4');
  assert.doesNotMatch(JSON.stringify(pv), bad);
  for (const f of ['privacy', 'editorial-standards']) {
    const p = `${ROOT}/public/${f}/index.html`;
    if (existsSync(p)) assert.doesNotMatch(readFileSync(p, 'utf8').replace(/<script[\s\S]*?<\/script>/g, ''), bad, `${f} contains draft wording`);
  }
});

test('analytics only loads after consent', () => {
  const lib = readFileSync(`${ROOT}/src/lib.mjs`, 'utf8');
  assert.match(lib, /if\(CXC==='yes'\)addEventListener\('load',cxLoadGA\)/, 'GA must be gated on stored consent');
  assert.doesNotMatch(lib, /<script async src="https:\/\/www\.googletagmanager\.com\/gtag\/js/, 'GA must not be a static script tag');
});
