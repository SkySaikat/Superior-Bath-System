# 11. Testing and QA

Tests compare the new build against the prepared data (`migration/data/*`) so parity is checked by machine, not by eye.

## Automated (run in CI on every push, and against staging before launch)

### 1. URL parity

- Input: `url-map.csv` rows with decision `keep`, `keep-noindex`, `keep-archive`, `keep-asset`.
- Assert: each path returns 200 without redirect; path with the trailing slash removed returns one redirect to the slash form.
- Assert: no built route exists that is not in the content index (catches accidental pages).

### 2. Redirects

- Input: `redirects.json` (148).
- Assert: one hop, `Location` equals `destination`, destination 200, query string preserved. See doc 03 for the full list of assertions.

### 3. Metadata parity

For each page compare built HTML with `content-index.json`:

| Field | Rule |
|-------|------|
| title | equal, unless the path is in `seo-changes.csv` |
| meta description | equal, same exception |
| canonical | `https://www.superiorbathsystem.com` + path |
| robots | same index/noindex state |
| H1 | exactly one, equal to front matter |
| OG title, description, image | present; image URL returns 200 |

Report: counts of equal / changed-on-purpose / changed-unexpectedly. Launch blocker if the last is not zero.

### 4. Content parity

- Word count of the rendered main content within −15% / +40% of the cleaned source (after the documented chrome removal).
- Every image in the source body is present; every internal link in the source is present or mapped through a redirect.

### 5. Structured data

- Parse all JSON-LD; every `@id` reference resolves; required properties per type present (doc 07 table).
- One page per template through Google's Rich Results Test and the Schema.org validator (manual step recorded in the release checklist if no API is used).

### 6. Links

- Crawl the build: zero internal 404s, zero internal links to redirect sources, zero `http://` internal links, no malformed `tel:` or `mailto:`.
- External links checked weekly, not as a blocker.

### 7. Sitemap, robots, AEO files

- Every sitemap URL returns 200, is indexable and canonical to itself; every indexable page is in the sitemap; no noindex page is.
- `/robots.txt`, `/sitemap.xml`, `/sitemap_index.xml`, `/llms.txt`, `/llms-full.txt` return 200 with the right content type.
- For a sample of 50 pages, `{path}index.md` returns 200 `text/markdown` with `X-Robots-Tag: noindex`.

### 8. Performance budget (Lighthouse CI, mobile profile)

Templates: home, core service, city + service, post, reviews. Budgets: Performance ≥ 90, LCP ≤ 2.5 s (lab), CLS ≤ 0.05, total JS ≤ 180 KB gzip before third parties, no image over 250 KB on first view.

### 9. Accessibility

axe on the same five templates plus the form states: zero critical or serious issues. Keyboard path test for menu, form, accordion, before/after slider, lightbox.

### 10. Forms

- Unit tests for validation and payload shape.
- Integration test posting to a mock endpoint: attribution fields, consent text version and timestamp present; honeypot and rate limit reject.

### 11. Build integrity

- Front matter schema validation for all content files.
- Every referenced image exists under `public/`.
- TypeScript, lint, and a check that no secret-looking strings are committed.

## Manual

| Area | Check |
|------|-------|
| Visual | Each template on iPhone Safari, Android Chrome, desktop Chrome/Safari/Firefox/Edge at 360, 390, 768, 1024, 1440 px. Compare with `docs/reference/screenshots/` for missing sections |
| Content | Read the top 25 pages in full; spot-check 5 pages per template for leftover chrome, broken lists, odd headings |
| Forms | Real submission from six placements (doc 10) arriving at the real destination; thank-you page; error states; double-submit |
| Tracking | GTM preview: page view, `lead_submit`, phone click, chat open. CallRail number swaps on a visit with `?gclid=test`. GA4 real-time shows events once |
| Ads landing pages | Each campaign URL the client still uses loads with its query string and converts |
| Reviews, events, gallery, before/after | Data complete, images load, lightbox works |
| 404 | Unknown URL returns a real 404 status with the helpful page |
| Social | Share preview for home, a service, a post (Facebook debugger, LinkedIn inspector) |
| AI crawlers | `curl -A` with GPTBot, ClaudeBot, PerplexityBot returns 200 for a page and its `.md` twin |

## Staging rules

- Staging is password protected or `noindex` by header, and `robots.txt` disallows all. A launch check confirms production does **not** inherit either.
- Staging uses test lead destinations.

## Sign-off record

A short `RELEASE.md` filled at launch: date, commit, test report counts, who approved design, content, tracking and forms.
