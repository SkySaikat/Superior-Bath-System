# 03. Redirects

Machine-readable list: [`migration/data/redirects.json`](../migration/data/redirects.json). Human-readable table: [appendix-redirects.md](appendix-redirects.md). Raw plugin rules with hit counts: [`migration/data/redirects-wp-export.tsv`](../migration/data/redirects-wp-export.tsv).

## Where redirects come from today

| Source | Count | Notes |
|--------|-------|-------|
| Redirection plugin (v5.10.1) | 112 rules, 110 enabled | Read from wp-admin on 2026-12-07. All are plain 301, exact URL match, case-insensitive, no regex. Not included in the WordPress XML export. |
| WordPress core | implicit | http → https, non-www → www, missing trailing slash → slash, `_wp_old_slug` (4 posts), attachment and `?p=` lookups |
| Yoast | implicit | Strips some attachment URLs |

Plugin settings worth knowing: post and page slug changes are monitored and auto-create redirects ("Modified Posts" group, currently empty); 404s are logged for 7 days (429 distinct 404 paths in the log at read time).

## What the new site serves: 148 redirects

| Origin | Count | Description |
|--------|-------|-------------|
| `redirection-plugin` | 109 | Every enabled plugin rule, deduplicated (two rules existed for `/baths/` and `/bathroom-remodeling/bathroom-remodelers/`) |
| `proposed-new` | 35 | Dead URLs that still have backlinks, impressions or repeated 404-log hits (for example `/showers/` with 12 referring domains → `/replacement-showers/`) |
| `live-redirect-observed` | 3 | Redirects seen in the crawl that are not plugin rules |
| `wp-old-slug` | 1 | Old post slug not already covered by a plugin rule |

### Chains are flattened

Several plugin rules chain today, for example:

- `/test/` → `/bathroom-project/` → `/bathroom-remodel/`
- `/form-test/` → `/form/` → `/price-calculator/`
- `/shower-remodel/custom-tile/` → `/replacement-showers/custom-tile/` → `/custom-tile-showers/`
- `/dreamstone/` → `/baths/dreamstone/` → `/bathrooms/dreamstone/`
- `/bathroom-remodel-in-frankton/` → `/frankton-2/` → `/frankton/`

In `redirects.json` each source points straight at the final live page. The build script verified that **all 148 destinations return 200 today**.

### Disabled rules that are not carried over

- `/events/` → `/event/` (disabled; the enabled rule is the reverse, `/event/` → `/events/`)
- `/bathroom-remodeling/bathroom-remodelers/` → `/` (disabled duplicate; an enabled twin exists and is carried over)

## Implementation

```js
// next.config.mjs (sketch)
import redirects from './data/redirects.json' with { type: 'json' };

export default {
  trailingSlash: true,
  async redirects() {
    return redirects.map((r) => ({ source: r.source.replace(/\/$/, '') || '/', destination: r.destination, permanent: true }));
  },
};
```

Notes:

- `permanent: true` emits 308 in Next.js. Google treats 308 like 301. If a literal 301 is required for a third-party tool, set `statusCode: 301` instead of `permanent`.
- With `trailingSlash: true`, write sources without the trailing slash; Next.js matches both forms.
- 148 static redirects are far below Vercel's 1,024 route limit, so no middleware or edge lookup is needed.
- Host-level redirects (http → https, apex → www) are configured in the hosting project's domain settings, not in code. `www.superiorbathsystem.com` stays the canonical host. Ahrefs shows 1,086 referring domains pointing at the apex and 75 at `http://`, so these two must be verified on launch day.
- Query strings: WordPress ignores unknown query parameters; ad traffic arrives with `utm_*`, `gclid`, `msclkid`, `gbraid`. Next.js redirects preserve the query string by default, which is what the ad landing pages need.

## Dead image URLs with backlinks (102)

Two older generations of the site left image URLs that other sites still embed or link:

- `/images/...` (for example `/images/product-slider/bathroom-remodel.jpg`, 63 referring domains)
- `/wp-content/uploads/sites/13|17|40/...` (for example `bathcrest-5-06.jpg`, 52 referring domains)

They 404 today, so nothing is lost by leaving them. Options:

| Option | Effect | Recommendation |
|--------|--------|----------------|
| Leave as 404 | Same as today | Acceptable |
| Return 410 for both prefixes | Tells crawlers to stop requesting them | **Recommended**: two pattern rules, cleaner logs |
| 301 both prefixes to `/gallery/` | Passes whatever link value hotlinks carry; hotlinked `<img>` tags on other sites stay broken | Optional; decide in doc 13 Q7 |

## Live files that must keep their path (11)

Served from `public/` at the identical path. The important one: `/wp-content/uploads/2023/06/Acrylic-Cleaning-Instructions-1.pdf` (32 search clicks, position 8.7 for "bci eliminate cleaner"). All 481 downloaded files keep their `/wp-content/uploads/...` paths so image search results and third-party embeds continue to resolve.

## Not redirected on purpose

- `/wp-admin/`, `/wp-login.php`, `/wp-json/*`, `/xmlrpc.php`, `/feed/`: return 404 (or 410). Scanner noise.
- `/events/{date}/`, `/events/month/{yyyy-mm}/`: redirect to `/events/` with one pattern rule, since they were calendar views.
- Tag archives: stay live as `noindex` unless doc 13 Q4 decides to redirect them.

## Tests (run in CI and against production after cutover)

1. For every entry: request `source`, expect one 301/308 hop, `Location` equals `destination`, destination returns 200.
2. No `destination` is itself a `source`.
3. No `source` equals a path in the content index.
4. Same assertions with and without trailing slash, and with a `?utm_source=test` query.
5. `http://superiorbathsystem.com/`, `http://www…`, `https://superiorbathsystem.com/` each reach `https://www.superiorbathsystem.com/` in at most two hops.
