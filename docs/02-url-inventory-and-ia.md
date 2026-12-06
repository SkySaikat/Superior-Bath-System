# 02. URL inventory and information architecture

Source of truth: [`migration/data/url-map.csv`](../migration/data/url-map.csv) (1,097 rows). Generated lists per group: [appendix-url-groups.md](appendix-url-groups.md).

## Rule 1: URLs do not change

Every live, indexable URL keeps its exact path, including the trailing slash. The site has ranking and backlink history on these paths and there is no SEO upside to renaming them during a platform move. Consolidation (merging duplicates, moving posts under `/blog/`) is a **second project after launch**, once the new site has been stable in Search Console for a few weeks.

Set `trailingSlash: true` in Next.js so `/acrylic-showers` 308s to `/acrylic-showers/` exactly like WordPress does today.

## Decision summary

| Decision | URLs | Meaning |
|----------|------|---------|
| `keep` | 745 | Build at the same path, indexable |
| `keep-noindex` | 82 | Tag and author archives. Build as simple list pages with `noindex, follow` (or redirect, see doc 13 Q4) |
| `keep-archive` | 10 | 9 category archives and `/events/` |
| `keep-asset` | 11 | Files that have search clicks or backlinks; serve at the same path from `public/` |
| `redirect` | 147 | See doc 03 |
| `dead-asset` | 102 | Old image URLs with backlinks; see doc 03, "Dead image URLs" |

## Route map for Next.js

| Route file | Matches | Count | Data |
|------------|---------|-------|------|
| `app/page.tsx` | `/` | 1 | `content/index.md` |
| `app/blog/page.tsx` | `/blog/` | 1 | post list, paginated |
| `app/reviews/page.tsx`, `gallery`, `contact-us`, `faq`, `before-and-after`, `service-areas`, `case-studies`, `sitemap` | bespoke pages | ~10 | page md + datasets |
| `app/events/page.tsx`, `app/event/[slug]/page.tsx` | events | 1 + 15 | `events.json` + md |
| `app/category/[slug]/page.tsx`, `app/tag/[slug]/page.tsx`, `app/author/[slug]/page.tsx` | archives | 9 + 77 + 5 | derived from posts |
| `app/[...slug]/page.tsx` | everything else | ~720 | resolves the path in the content index and picks the template from `type` + `page-classes.json` |

A single catch-all with a typed content index is the safest way to guarantee path parity: the route list is the content index, and `generateStaticParams` returns exactly the paths in it. `dynamicParams = false` makes anything else a real 404.

## Page groups

### Core service pages (keep, highest priority)

`/bathrooms/` (+ renovation, installers, one-day-baths, dreamstone, accessories, cabinetry, flooring-options, color-patterns, tile-bathroom-renovation), `/replacement-bathtubs/`, `/accessible-bathrooms/`, `/bath-surrounds/`, `/replacement-showers/`, `/shower-remodel/`, `/shower-surrounds/`, `/shower-enclosures/`, `/acrylic-showers/`, `/custom-tile-showers/`, `/shower-pans/`, `/custom-tile-bathrooms/`, `/bath-conversions/` (+ onyx, therapeutic-tubs, tub-to-tile, walk-in-bathtubs, walk-in-bathtubs/cost), `/tub-to-shower-conversion/`, `/shower-to-tub-conversion/`, `/wall-colors/`, `/walk-in-shower/`, `/walk-in-bathtub/`.

### Company pages (keep)

`/about-us/`, `/contact-us/`, `/reviews/`, `/gallery/`, `/before-and-after/`, `/offers/`, `/special-financing/`, `/pricing/`, `/payback-program/`, `/warranty/`, `/faq/`, `/care-and-maintenance/`, `/service-areas/`, `/case-studies/`, `/blog/`, `/bath-builder/`, `/sitemap/`, `/privacy-policy/`, `/terms-conditions/`, `/sms-terms/`.

### Location pages (keep)

- 77 city hubs: `/{city}/`
- 413 city + service pages: `/{city}/{service}/`. Five services exist for 73 cities (bath-conversions, new-bathtubs, replacement-bathtubs, replacement-showers, walk-in-bathtubs); `accessible-bathroom-remodel` exists for 30; a handful of one-offs.
- 2 older `/service-areas/{city}/` pages (Carmel has 17,340 impressions).
- 26 local SEO landing pages with flat slugs (`/acrylic-showers-noblesville-in/`, `/shower-surrounds-madison-county-in/`), plus about 20 older flat local pages (`/brownsburg-one-day-bath/`, `/camby-bath-surrounds/`).

All are generated from one location template fed by a `locations` dataset (city, county, state, slug, nearby cities, services available). Keep the migrated body copy per page for launch; the dataset drives breadcrumbs, schema `areaServed`, internal links and the "nearby areas" block.

### Blog and case studies (keep, same paths)

111 posts at their current category-based paths. One post template serves all bases; case studies get a variant with project facts. Author page for Mitch Richey lives at `/blog/mitch-richey/` (the Redirection rule sends `/authors/mitch-richey/` there).

### Landing pages without site chrome (keep, review each)

`/ads/`, `/darwin-mailers/`, `/get-quote/`, `/get-free-quote/`, `/events-quote/`, `/one-day-bath-promotion/`, `/price-calculator/`, `/bathroom-remodel/`, `/10000-bath-makeover/`, `/transform-your-bathroom-in-just-1-day/`, `/shower-enclosures-landing-page/`, `/walk-in-showers-landing-page/`, `/bathroom-remodel-near-you/`, `/how-you-can-earn-money-back/`, `/say-payback/`, `/yes-payback/`, `/thank-you/`. These are paid and mail campaign targets: **confirm which are still in use before launch** so no ad destination breaks (doc 13 Q5). Recommend `noindex` for pure campaign pages and thank-you pages.

### Recommended for removal or noindex (needs approval, doc 13 Q3)

| URL | Why | Recommendation |
|-----|-----|----------------|
| `/home-mockup/`, `/home-mockup-version-1/`, `/home-mockup-version-2/` | Design mockups, duplicate homepage title | 301 → `/` |
| `/elementor-18212/` | Untitled builder page | 301 → `/` |
| `/bathrub-installation/` | Typo slug | 301 → `/bathrooms/installers/` |
| `/edinburgh-windows/`, `/fairland-roofing/`, `/fortville-gutters/` | Services of the sister company | 301 → matching energysmartrestoration.com page or keep, client decision |
| `/danville-cabinetry/` | Off-pattern local page | keep (cabinetry is offered) |

These are **not** in `redirects.json` yet; they are built as `keep` until approved.

## Navigation

Main menu today (from the Elementor connector, saved in `migration/data/menus.json`):

- **Bathrooms**: Bathroom Renovation, Replacement Bathtubs, Accessible Bathrooms, Dreamstone, Bath Installers, One-day Baths, Bath Surrounds, Tile Bathroom Renovation, Accessories (Cabinetry, Flooring Options, Colors Patterns), Wall Colors
- **Showers**: Shower Remodel, Shower Surrounds, Shower Enclosures, Acrylic Showers, Custom Tile Showers, Shower Pans, Wall Colors
- **Tile Bathrooms**
- **Bath Conversions**: Tub To Shower, Shower To Tub, Tub to Tile Showers, Walk-in Bathtubs, Therapeutic Tubs, Onyx, Wall Colors
- **Exterior Remodeling** (external: energysmartrestoration.com Windows, Roofing, Siding, Gutters)
- **About Us**: Contact, Gallery, Reviews, Offers, Blog, Case Studies, Special Financing, Pricing, Bath Builder, Warranty, FAQs, Service Areas, Events, Care & Maintenance
- **Payback Program**
- Utility menu: Reviews, Offers, Gallery, Events

Proposed (same destinations, fewer rows):

- Utility row merges into the main bar; promo bar stays as a slim dismissible strip.
- Mega menu with three columns for Bathrooms / Showers / Conversions, each with a short description and one image.
- "Wall Colors" appears once (under a "Design options" group with Accessories, Cabinetry, Flooring, Colors) instead of four times.
- "Service Areas" promoted to top level because location pages are 60% of the site.
- Right side: phone (CallRail swap target) and "Get Free Quote" button; both persist in a sticky bottom bar on mobile.
- Footer keeps four link columns (Bathrooms, Baths, Showers, Company), NAP, license line, legal links, social.

## Internal linking rules

1. No internal link may point to a redirect source. The build fails if a link target is in `redirects.json`.
2. Every city + service page links up to its city hub and across to the same service in three nearby cities.
3. Every core service page links to its top city pages by impressions and to two related posts.
4. Breadcrumbs on every page below the homepage, mirrored in `BreadcrumbList` schema.
