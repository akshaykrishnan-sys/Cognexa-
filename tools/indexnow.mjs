#!/usr/bin/env node
/* IndexNow: tell Bing and other IndexNow engines which URLs changed in this deploy.
   Usage:
     node tools/indexnow.mjs --since 2026-12-20          URLs in public/sitemap.xml with lastmod on or after that date
     node tools/indexnow.mjs /check/ /thinking/charm-pricing/   specific paths
     add --dry to print the request without sending it.
   Run only after the files are live. The key is public by design (it sits in the site root). */
import { readFileSync } from 'node:fs';
const HOST = 'cognexadigital.com';
const KEY = 'b5360731ae869590a3d9c0cba4a4facf';
const args = process.argv.slice(2);
const dry = args.includes('--dry');
const si = args.indexOf('--since');
let urls = [];
if (si > -1) {
  const since = args[si + 1];
  const xml = readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8');
  for (const m of xml.matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g)) if (m[2] >= since) urls.push(m[1]);
} else {
  urls = args.filter(a => !a.startsWith('--')).map(p => `https://${HOST}${p.startsWith('/') ? p : '/' + p}`);
}
urls = [...new Set(urls)].filter(u => new URL(u).host === HOST);
if (!urls.length) { console.log('No URLs to submit.'); process.exit(0); }
const body = { host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls.slice(0, 10000) };
if (dry) { console.log(JSON.stringify(body, null, 2)); process.exit(0); }
const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify(body) });
console.log(`IndexNow: HTTP ${r.status} for ${urls.length} URL(s). 200 or 202 means received; 403 means the key file was not found; 422 means a URL does not match the host; 429 means slow down.`);
process.exit(r.status === 200 || r.status === 202 ? 0 : 1);
