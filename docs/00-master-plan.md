# 00. Master plan

## Goal

Replace the WordPress/Elementor site with a Next.js site that:

1. Serves **every URL that is live today at the same path** (837 pages) and **every existing redirect** (plus fixes for dead URLs that still have backlinks or impressions).
2. Keeps the brand and page structure visitors know, with a cleaner, faster, more modern execution ("current but more updated").
3. Carries over all SEO metadata, improves it where it is weak, and ships complete JSON-LD schema.
4. Adds an AEO layer: `llms.txt`, a markdown twin for every page, answer-first content blocks, FAQ schema.
5. Keeps lead capture working on day one: quote forms, the multi-step funnel, CallRail number swapping, GTM, chat, reviews.

## Non-goals for v1

- Rewriting all 837 pages. Content is migrated as is, cleaned, then improved in priority order (see doc 06).
- A CMS. Content lives in the repo as markdown/JSON. A headless CMS can be added later without changing URLs.
- Migrating the 21 draft pages, 39 scheduled pages, 32 draft posts and 19 scheduled posts as live pages (see doc 13, Q6).

## Proposed stack

| Concern | Choice | Why |
|---------|--------|-----|
| Framework | Next.js (App Router), TypeScript, static generation for all content routes | 837 pages are static; fastest and cheapest to serve |
| Styling | Tailwind CSS with design tokens from doc 04 | Small CSS, consistent tokens |
| Content | Markdown + front matter in `content/`, typed loader, `generateStaticParams` | Already prepared in `migration/content` |
| Images | `next/image`, originals in `public/wp-content/uploads/` at their old paths | Old image URLs keep working, including the PDF that earns search clicks |
| Forms | Route handler → CRM / email webhook, spam protection, consent text stored with the lead | See doc 10 |
| Hosting | Vercel (assumed, see doc 13 Q1) | Redirects, ISR, image optimisation, previews |
| Redirects | `redirects()` in `next.config` generated from `migration/data/redirects.json` | One source of truth, tested in CI |

## Phases

### Phase 0. Preparation (done in this package)

- [x] Parse the WordPress export; inventory of 1,259 items
- [x] Crawl all 843 live URLs; save HTML, status, meta, schema
- [x] Pull Search Console pages and Ahrefs backlinked pages
- [x] Read the 112 Redirection plugin rules and the 404 log from wp-admin
- [x] Read header, footer, menus and global styles through the Elementor connector
- [x] Full-page reference screenshots (desktop and mobile)
- [x] Extract every page to markdown + JSON sidecar
- [x] Extract reviews, events, before/after pairs, menus, tracking snippets
- [x] Download the 481 media files in use
- [x] Build URL map and redirect list; verify every redirect destination is live
- [x] Write this plan

### Phase 1. Decisions (blocking, see doc 13)

- [ ] Hosting, form destination (CRM/webhook), who owns DNS
- [ ] What to do with the 26 AI local landing pages, the mockup/test pages, and the 82 noindexed archives
- [ ] Approve the updated design direction (doc 04) from two or three homepage mockups
- [ ] Gemini API key delivered outside the repo (it was not in the original message)

### Phase 2. Foundation

- [ ] Scaffold Next.js app, TypeScript, Tailwind, lint, CI
- [ ] Design tokens, fonts, base layout, header (mega menu + mobile drawer), footer, sticky mobile call/quote bar
- [ ] Content loader: reads `content/**.md`, validates front matter with a schema, fails the build on bad data
- [ ] `next.config` redirects generated from `redirects.json`; trailing-slash policy (`trailingSlash: true`)
- [ ] Global SEO: metadata helpers, JSON-LD helpers, `sitemap.ts`, `robots.ts`, `llms.txt` route

### Phase 3. Templates (doc 05), in traffic order

1. Home
2. Core service page (22 pages)
3. City hub (77) and city + service (413) from one data-driven template
4. Blog post (111) and blog index, category, author
5. Reviews, gallery / before-and-after, contact, about, FAQ, pricing, financing, offers, warranty, service areas
6. Landing pages without header/footer (ads, mailers, quote pages), thank-you pages
7. Events (15) and events index
8. Legal pages, HTML sitemap, 404

### Phase 4. Content load and cleanup (doc 06)

- [ ] Move `migration/content` to `content/`, apply the cleanup rules, strip repeated sidebar/hero chrome from bodies
- [ ] Rewrite internal links to final paths; no link may point at a redirect source
- [ ] Image pass: map every body image to a local file, fix missing alt text
- [ ] Titles over 60 characters (477 pages) and duplicate titles (10) fixed
- [ ] Priority rewrite of the top 25 pages by clicks and impressions

### Phase 5. Integrations (doc 10)

- [ ] Quote form and multi-step funnel wired to the lead destination, with consent logging
- [ ] GTM `GTM-NCRMR9T`, GA4 `G-YDX56N2B6N` through GTM, CallRail swap script, Blazeo chat, thank-you conversion pixel
- [ ] Google reviews widget replacement and on-site reviews

### Phase 6. QA (doc 11)

- [ ] Automated: URL parity, redirect tests, metadata parity, schema validation, link check, Lighthouse budget, accessibility
- [ ] Manual: template review on real devices, form submissions end to end, tracking verification

### Phase 7. Launch and aftercare (doc 12)

- [ ] Staging sign-off, DNS cutover, Search Console checks, 404 monitoring for 30 days

## Definition of done

- 100% of `url-map.csv` rows marked `keep*` return 200 at the same path with a self-referencing canonical.
- 100% of `redirects.json` sources return a single 301 hop to a 200 page.
- No page loses its indexability state by accident (indexable stays indexable).
- Every page has a unique title and description, one H1, valid JSON-LD, and a markdown twin.
- Mobile Lighthouse on the five main templates: Performance ≥ 90, Accessibility ≥ 95, SEO 100.
- A test lead from each form type arrives at the agreed destination with source page and consent text.
