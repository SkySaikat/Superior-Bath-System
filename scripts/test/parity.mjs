// Parity tests against a running build (default http://localhost:3100).
// Usage: node scripts/test/parity.mjs [baseUrl]
// Checks: kept URLs return 200, redirects are single-hop to a live page, metadata matches the live site,
// one H1 per page, JSON-LD parses, markdown twins respond, no internal link points at a redirect source.
import fs from 'node:fs';

const BASE = (process.argv[2] || 'http://localhost:3100').replace(/\/$/, '');
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const redirects = read('content/_data/redirects.json');
const redirectSources = new Set(redirects.map((r) => r.source));
// Retired URLs (now redirects) are not built as pages.
const index = read('migration/data/content-index.json').filter((r) => r.type && !redirectSources.has(r.path));
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#x2F;/g, '/');
const fails = {};
const fail = (k, m) => ((fails[k] ||= []).push(m));

async function pool(items, n, fn) {
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const it = items[i++]; try { await fn(it); } catch (e) { fail('error', `${it.path || it.source}: ${e.message}`); } } }));
}

let tagOnly = 0, checked = 0, titleSame = 0, descSame = 0;
await pool(index, 12, async (r) => {
  const res = await fetch(BASE + r.path, { redirect: 'manual' });
  if (res.status !== 200) return fail('status', `${r.path} -> ${res.status}`);
  const html = await res.text();
  checked++;
  const title = decode((html.match(/<title>([^<]*)<\/title>/) || [])[1] || '');
  const desc = decode((html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '');
  const canon = (html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1] || '';
  const robots = (html.match(/<meta name="robots" content="([^"]*)"/) || [])[1] || '';
  const h1s = (html.match(/<h1[ >]/g) || []).length;
  if (title === r.seo_title) titleSame++; else fail('title', `${r.path}\n     live: ${r.seo_title}\n     new:  ${title}`);
  if (desc === (r.seo_description || '')) descSame++; else fail('description', r.path);
  if (!canon.endsWith(r.path)) fail('canonical', `${r.path} -> ${canon}`);
  const liveNoindex = (r.robots || '').includes('noindex');
  if (liveNoindex !== robots.includes('noindex') && r.path !== '/thank-you/') fail('robots', `${r.path} live=${r.robots} new=${robots}`);
  if (h1s !== 1) fail('h1', `${r.path} has ${h1s}`);
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (!ld.length) fail('jsonld', `${r.path} none`);
  for (const m of ld) { try { JSON.parse(m[1]); } catch { fail('jsonld', `${r.path} invalid`); } }
  for (const m of html.matchAll(/<a [^>]*href="(\/[^"#?]*)"/g)) { const h = decode(m[1]); if (redirectSources.has(h)) fail('link-to-redirect', `${r.path} -> ${h}`); }
  const md = await fetch(BASE + r.path.replace(/\/$/, '') + '/index.md');
  if (md.status !== 200 || !(md.headers.get('content-type') || '').includes('markdown')) fail('markdown-twin', r.path);
});

let redirOk = 0;
await pool(redirects, 12, async (r) => {
  const res = await fetch(BASE + r.source, { redirect: 'manual' });
  const loc = res.headers.get('location') || '';
  if (![301, 308].includes(res.status) || !loc.replace(BASE, '').startsWith(r.destination)) return fail('redirect', `${r.source} -> ${res.status} ${loc} (want ${r.destination})`);
  const dest = await fetch(BASE + r.destination, { redirect: 'manual' });
  if (dest.status !== 200) return fail('redirect', `${r.source} destination ${r.destination} -> ${dest.status}`);
  redirOk++;
});

for (const f of ['/robots.txt', '/sitemap.xml', '/llms.txt', '/llms-full.txt', '/sitemap_index.xml']) {
  const res = await fetch(BASE + f, { redirect: 'follow' });
  if (res.status !== 200) fail('files', `${f} ${res.status}`);
}
const nf = await fetch(BASE + '/definitely-not-a-page/');
if (nf.status !== 404) fail('404', `unknown url returned ${nf.status}`);

console.log(`pages checked ${checked}/${index.length} | titles identical ${titleSame} | descriptions identical ${descSame} | redirects ok ${redirOk}/${redirects.length}`);
let bad = 0;
for (const [k, v] of Object.entries(fails)) { bad += v.length; console.log(`\n✗ ${k}: ${v.length}`); v.slice(0, 8).forEach((x) => console.log('   ' + x)); }
console.log(bad ? `\n${bad} problems` : '\nall checks passed');
process.exit(bad ? 1 : 0);
