# 14. Build notes: the Next.js site

The site described in docs 00–13 is now built in this repository. This file records what exists, how to run it, and what is still open.

## Run it

```bash
npm install
```

```bash
npm run dev
```

Production build and local check:

```bash
NEXT_PUBLIC_ALLOW_INDEXING=yes npx next build && NEXT_PUBLIC_ALLOW_INDEXING=yes npx next start -p 3100
```

```bash
npm run test:parity
```

The parity test runs against `http://localhost:3100` and checks all 836 pages and 149 redirects (see "Verified" below).

## Environment (`.env.example`)

| Variable | Purpose |
|----------|---------|
| `GEMINI_API_KEY` | Only for `npm run images`. Lives in `.env.local` (git-ignored). Never commit it |
| `LEAD_WEBHOOK_URL` | Where `/api/lead/` posts every quote request. **Not set yet** (open question Q1). In production the endpoint returns 503 until it is set, so no lead is lost silently |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin, default `https://www.superiorbathsystem.com` |
| `NEXT_PUBLIC_ALLOW_INDEXING` | Must be `yes` on the production deployment only. Otherwise `robots.txt` disallows everything (previews are safe by default) |
| `NEXT_PUBLIC_TRACKING` | `on` loads GTM `GTM-NCRMR9T`, CallRail and the Blazeo chat. Set on production only |

## Layout

| Path | What |
|------|------|
| `app/page.tsx` | Home |
| `app/[...slug]/page.tsx` | Every other page; reads the content index, `dynamicParams = false` so only known paths exist |
| `app/blog`, `reviews`, `events`, `sitemap` | Bespoke pages |
| `app/api/lead/route.ts` | Lead endpoint: validation, honeypot, time check, rate limit, consent logging, webhook delivery |
| `app/md/[[...slug]]/route.ts` | Markdown twin for every page, served at `{path}index.md` through a rewrite |
| `app/llms.txt`, `app/llms-full.txt`, `app/sitemap.ts`, `app/robots.ts` | AEO and crawl files |
| `components/` | `Chrome` (header, footer, shells), `Blocks` (hero, trust bar, FAQ, reviews, quote band), `QuoteForm` (the only client component besides Next internals), `PageView` (templates) |
| `lib/` | `site` (business facts, nav, offers, consent text), `content` (loader), `md`, `schema` (JSON-LD), `meta`, `twin`, `llms` |
| `content/pages/**.md` | 836 cleaned pages (output of `scripts/extract/clean_content.py` from `migration/content`) |
| `content/_data/*.json` | Redirects, reviews, events, before/after, menus, page classes, image briefs |
| `public/wp-content/uploads/**` | 481 original media files at their old paths |
| `public/images/generated/**` | 5 Gemini-generated concept and background images, each with a sidecar recording prompt and model |
| `docs/new-site-screenshots/` | Screenshots of the new build for review |

Regenerate content after a re-crawl: run the scripts listed in `docs/README.md`, then `python3 -I scripts/extract/clean_content.py`.

## Verified (2026-12-07, production build served locally)

- 836 of 836 content URLs return 200 at their existing paths.
- Titles identical to the live site on 836 of 836 pages; meta descriptions identical on 836 of 836; canonical is self-referencing on all; index/noindex state unchanged.
- Exactly one H1 per page; JSON-LD present and valid JSON on every page.
- 149 of 149 redirects return one permanent hop to a page that returns 200; query strings are preserved; Yoast sitemap URLs and Events Calendar date views redirect.
- Markdown twin returns 200 `text/markdown` with `X-Robots-Tag: noindex` for all 836 pages.
- No internal link points at a redirect source.
- Unknown URL returns a real 404.
- `/api/lead/` rejects invalid input (422) and, without a webhook, refuses to pretend delivery (503).

## Deliberate differences from the plan

- **Plain CSS with design tokens instead of Tailwind.** Fewer moving parts for 11 templates; tokens are in `app/globals.css` and match doc 04.
- **One generic template** for service, city and company pages, driven by data, instead of separate files per template. City and service sections come from the content index.
- **Titles and descriptions are unchanged from the live site** (parity first, doc 07). The long-title fix pass is still to do.
- **Header uses a navy bar with the white logo** because the only colour logo file on the site is 160×39 px and would look soft. Ask the client for the vector logo (Q17).
- The site icon is a placeholder drawn from the logo's dot motif, not an official asset.
- **Business hours** in the footer and schema read Mon–Fri 8:00 am – 5:00 pm, taken from the contact page text. The old schema said Tue–Fri 9–6. Confirm against the Google Business Profile (Q9).
- `/author/kevinmbuiltrightdigital-com/` (an archive named after a staff email address) is no longer built; it redirects to `/blog/`. Post bylines show "Superior Bath System".

## Not done

- **Lead delivery** (needs `LEAD_WEBHOOK_URL`; the destination and any consent-recording tool on the funnel are unknown, Q1).
- The Funnelforms multi-step quote funnel is replaced by a two-step form (project type, then contact). The original steps and fields still need to be exported from wp-admin to confirm nothing is lost.
- Google reviews widget: the site shows the rating text and links to reviews; a live feed is not wired.
- Interactive tools (`/bath-builder/`, `/price-calculator/`) render their migrated text only.
- Gallery and before/after sliders: images from the migrated pages are shown; the BEAF slider component is not built (data is in `content/_data/before-after.json`).
- Content improvements from doc 06 (answer blocks, FAQs, rewritten titles) are not started. `fm.answer` is read by the templates when present.
- No hosting deployment, no DNS, nothing sent to the live WordPress site.
- Lighthouse and axe runs have not been done.

## Redesign round (2026-12-08)

Five Sonnet 5.5 builders redesigned the site in parallel (design system and chrome, home page, service areas, page templates, service-page content), then three Opus 5.5 reviewers audited and fixed design, UI/UX, accessibility, SEO integrity and claims. Production build verified: 836/836 pages, 149/149 redirects, titles and descriptions identical to the live site.

What changed: new design system (`app/globals.css`), refined header/footer, richer home page, a single canonical locations dataset (`content/_data/locations.json`, 85 areas, all shown as "City, IN", grouped by region with search), richer service pages from `content/_data/service-content.json`, cleaner blog/reviews/events/gallery/FAQ/pricing presentation, working filters, accessible quote form.

Claims for the client to confirm (flagged by QA): "#1 rated", BBB A+, 4.8 / 301 reviews, "our own crews", walk-in tub timing (one day vs one to three days), "Made in the USA", "factory-trained and certified installers", Onyx lifetime guarantee wording, older home FAQ price ranges and 65 to 75 percent return. Offers disagree across pages (/ads/ vs quote band vs financing page); /pricing/ lost its package labels; /warranty/ is one sentence. Four extra phone numbers appear in page copy (probably call tracking).

Open: `content/_data/home-extra.json` is written but not used by a page; city pages show FAQs without FAQPage schema; some migrated pages (/ads/) still have fused headings.
