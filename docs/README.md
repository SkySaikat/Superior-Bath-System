# Superior Bath System: WordPress → Next.js migration

Planning package and build for https://www.superiorbathsystem.com/ (WordPress + Elementor → Next.js). This folder is the plan; `migration/` is the prepared data; `scripts/` regenerates it. **The site is built; see [14-build-notes.md](14-build-notes.md) for how to run it and what is still open.**

Prepared 2026-12-07 from: the WordPress export (2026-12-06), a full crawl of the live site, the Elementor connector, Google Search Console and Ahrefs (project 6149432), and the Redirection plugin read from wp-admin.

## Read in this order

| # | Doc | What it settles |
|---|-----|-----------------|
| 00 | [Master plan](00-master-plan.md) | Phases, order of work, definition of done |
| 01 | [Current site audit](01-current-site-audit.md) | What exists today: stack, plugins, content counts, problems |
| 02 | [URL inventory and IA](02-url-inventory-and-ia.md) | Every URL group, what is kept, navigation |
| 03 | [Redirects](03-redirects.md) | The 148 redirects the new site must serve, and rules |
| 04 | [Design system](04-design-system.md) | Current look, the updated look, tokens, components |
| 05 | [Page templates](05-page-templates.md) | The 11 templates and their sections |
| 06 | [Content migration](06-content-migration.md) | Where each content type comes from and how it is cleaned |
| 07 | [SEO](07-seo.md) | Titles, descriptions, canonicals, schema, sitemap, robots |
| 08 | [AEO and llms.txt](08-aeo-llms.md) | Markdown twins, llms.txt, answer-first content |
| 09 | [Media and image generation](09-media-and-image-generation.md) | Downloaded assets, optimisation, Gemini usage |
| 10 | [Forms, integrations, tracking](10-forms-integrations-tracking.md) | Lead forms, quote funnel, GTM, CallRail, chat, reviews |
| 11 | [Testing and QA](11-testing-qa.md) | Automated and manual checks before launch |
| 12 | [Launch checklist](12-launch-checklist.md) | Cutover day and the 30 days after |
| 13 | [Open questions](13-open-questions.md) | Decisions needed from Built Right Digital / the client |
| 14 | [Build notes](14-build-notes.md) | What was built, how to run it, verification results, what is not done |
| A1 | [Appendix: redirect table](appendix-redirects.md) | Generated from `migration/data/redirects.json` |
| A2 | [Appendix: URL groups](appendix-url-groups.md) | Generated lists per template |

Reference screenshots of the live site (desktop and mobile) are in [reference/screenshots/](reference/screenshots/).

## What is in `migration/`

| Path | Contents |
|------|----------|
| `migration/content/**.md` | 837 pages, one per live URL: YAML front matter (SEO title, description, canonical, robots, OG, focus keyword, WP id, dates, schema types) + cleaned markdown body |
| `migration/content/**.json` | Sidecar per page: all meta tags, live JSON-LD, FAQs, forms, images with alt text, internal links, Yoast / Search Atlas values |
| `migration/data/url-map.csv` | 1,097 known URL paths with live status, GSC clicks/impressions, Ahrefs referring domains, and a keep / redirect / dead decision |
| `migration/data/redirects.json` | 148 redirects (109 from the Redirection plugin, 35 proposed, 3 observed live, 1 old slug), chains flattened, every destination verified live |
| `migration/data/redirects-wp-export.tsv` | Raw Redirection plugin rules with hit counts |
| `migration/data/content-index.json`, `page-classes.json` | One row per crawled URL; template class per path |
| `migration/data/reviews.json` | 205 on-site reviews (203 approved) |
| `migration/data/events.json`, `before-after.json`, `menus.json`, `snippets.json`, `old-slugs.json`, `authors.json` | Events with venues, before/after pairs, nav menus, tracking snippets |
| `migration/data/gsc-pages.json`, `ahrefs-pages-by-backlinks.json` | Search Console and Ahrefs exports |
| `migration/data/inventory.json`, `attachments.json` | Full export inventory (1,259 items, 734 attachments) |
| `migration/data/media-manifest.json`, `images-used.json` | Media list with alt text and the pages that use each file |
| `migration/assets/wp-content/uploads/**` | 481 downloaded files (108 MB), same paths as the live site |
| `migration/raw/` | Raw crawl HTML (379 MB). Git-ignored; regenerate with the crawl script |

## Regenerating the data

```bash
python3 -I scripts/wp-export/inventory.py <export.xml> migration/data
```

```bash
python3 -I scripts/wp-export/extract_entities.py <export.xml> migration/data
```

```bash
python3 -I scripts/crawl/crawl_live.py
```

```bash
python3 -I scripts/extract/extract_content.py
```

```bash
python3 -I scripts/extract/build_url_map.py
```

```bash
python3 -I scripts/extract/download_media.py
```

```bash
python3 -I scripts/extract/build_appendices.py
```

Screenshots: `node scripts/crawl/screenshot.mjs docs/reference/screenshots name=url [name=url@mobile]`.

Notes: the live server drops requests whose User-Agent contains `(KHTML, like Gecko)`, so the scripts send a UA without it. Personal email addresses were removed from the data files; `inventory.json` and `reviews.json` contain no reviewer emails or IPs.
