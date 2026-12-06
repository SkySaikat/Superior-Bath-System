# 05. Page templates

Eleven templates cover all 837 pages. Template is chosen from front matter `type` plus `migration/data/page-classes.json`. Section order is top to bottom. "Body" means the migrated markdown rendered through `Prose`.

## T1. Home (1)

Reference: `home-desktop.png`, `home-mobile.png`.

1. PromoStrip, Header
2. Hero: H1 "#1 Rated Bathroom Remodel Company in Indianapolis" (keep wording), service list, call button, 3-step QuoteForm card
3. TrustBar
4. ServiceCardGrid: Baths, Showers, Walk-in Baths, One Day Baths, Bath Conversions, Bath Renovation
5. BeforeAfter + link to gallery
6. WhyChooseUs (certified installers, custom designs, financing, 4.8 stars, lifetime guarantee)
7. About block ("Why choose Superior Bath System", since 2015) with real photo
8. ReviewCarousel
9. ServiceAreaFinder
10. FaqAccordion (10 questions already on the page)
11. FinancingBand / QuoteBand
12. Footer

Schema: `WebSite`, `Organization`, `HomeAndConstructionBusiness`, `FAQPage`, `AggregateRating` (only if backed by on-page reviews, see doc 07).

## T2. Core service (about 37: core services + `/bathrooms/*` + `/bath-conversions/*`)

Reference: `service-acrylic-showers-desktop.png`.

1. Hero: photo, H1, one-line value statement, call button, compact QuoteForm card
2. Breadcrumbs
3. Answer block: 2–3 sentence direct answer to "what is it / who is it for / how long / from what price" (new, for AEO)
4. Body (migrated copy)
5. Inline ReviewCard
6. Product options (colors, patterns, accessories) where relevant, linking `/wall-colors/`, `/bathrooms/color-patterns/`
7. ProcessSteps
8. GalleryGrid (filtered by service)
9. FaqAccordion (service-specific, new content where missing)
10. RelatedLinks: sibling services + top cities for this service
11. QuoteBand, Footer

Schema: `Service` (with `provider`, `areaServed`, `offers` where a price exists), `BreadcrumbList`, `FAQPage`.

## T3. City hub (77)

Reference: `city-avon-desktop.png`.

1. Hero with city name in H1 ("Avon Bathroom Remodel"), compact form
2. Breadcrumbs: Home › Service Areas › Avon
3. Answer block: what Superior does in the city, drive time from the Fishers showroom, typical install time
4. Body
5. Services in this city: cards linking to the `/{city}/{service}/` children that exist
6. ReviewCard (prefer a reviewer from that city when one exists)
7. Nearby cities chips
8. FaqAccordion (3–5 local questions)
9. QuoteBand, Footer

Schema: `Service` with `areaServed: City`, `BreadcrumbList`, `FAQPage`. Do **not** emit a separate `LocalBusiness` with the city as address; there is one physical location.

## T4. City + service (413), also the 26 + ~20 flat local landing pages

Reference: `city-service-desktop.png`.

Same skeleton as T3, with: H1 "{Service} in {City}, IN"; parent link to the city hub and to the core service page; "same service nearby" links. Because bodies are near-duplicates today, the template adds page-unique elements from data (county, nearby cities, distance, local review, local FAQ) so each page has distinct content before any rewriting is done.

## T5. Blog post (77) and T6. Case study (34)

Reference: `post-desktop.png`, `post-mobile.png`.

1. Header
2. Post hero: category eyebrow, H1, excerpt, author, published and updated dates, reading time
3. Two columns on desktop: Prose body (max 720 px) with auto table of contents; sticky side column with compact form and "related services"
4. Key takeaways box at top (from front matter `summary`, new)
5. Author box (Mitch Richey → `/blog/mitch-richey/`)
6. Related posts (3)
7. QuoteBand, Footer

Case study variant adds a facts strip (city, project type, duration, products) and before/after images.

Schema: `BlogPosting` (case study: `Article`), `BreadcrumbList`, `Person` for the author; `FAQPage` when the post has a Q&A section.

## T7. Listing pages

`/blog/` (paginated, 12 per page, filter by category), `/case-studies/`, `/category/{slug}/` (9), `/tag/{slug}/` (77, noindex), `/author/{slug}/` (5, noindex), `/events/`. PostCard grid, pagination with real links. Schema: `CollectionPage`, `BreadcrumbList`.

## T8. Company pages (bespoke sections on a shared shell)

| Page | Specific sections |
|------|-------------------|
| `/reviews/` | Rating summary, ReviewGrid from `reviews.json` (203 approved), Google reviews link, "leave a review" link |
| `/gallery/`, `/before-and-after/` | GalleryGrid with filters and lightbox; BeforeAfter sliders |
| `/contact-us/` | NAP, hours, map, full form, showroom photo. Schema `ContactPage` |
| `/about-us/` | Story, team, badges, service area |
| `/faq/` | Grouped accordion, `FAQPage` |
| `/pricing/`, `/special-financing/`, `/offers/`, `/payback-program/` | Offer cards, disclosures, FinancingBand |
| `/warranty/`, `/care-and-maintenance/` | Prose + downloadable PDF (keep the cleaning-instructions PDF path) |
| `/service-areas/` | All 77 cities grouped by county, finder, map |
| `/wall-colors/`, `/bathrooms/color-patterns/` | Swatch grid |
| `/bath-builder/`, `/price-calculator/` | Interactive tools, see doc 10 |
| `/sitemap/` | Generated HTML sitemap |

## T9. Campaign landing pages (no header nav, no footer links)

`/ads/`, `/darwin-mailers/`, `/get-quote/`, `/get-free-quote/`, `/events-quote/`, `/one-day-bath-promotion/`, `/bathroom-remodel/`, `/10000-bath-makeover/`, `/transform-your-bathroom-in-just-1-day/`, `/shower-enclosures-landing-page/`, `/walk-in-showers-landing-page/`, `/bathroom-remodel-near-you/`, `/how-you-can-earn-money-back/`, `/say-payback/`, `/yes-payback/`.

Logo + phone only in the header, hero with offer and form, proof (reviews, badges, before/after), repeat CTA, legal footer. Today WordPress excludes the site header and footer on pages 1621, 13019, 13527 and 13612 (`/one-day-bath-promotion/`, `/ads/`, `/price-calculator/`, `/bathroom-remodel/`); keep that behaviour. `noindex` unless the page earns organic traffic.

## T10. Event (15) and events index

Title, date range, venue with address, description, "visit our booth" CTA, map link. Past events stay live with an "event ended" note. Schema: `Event` with `location`, `startDate`, `endDate`, `eventStatus`, `organizer`.

## T11. Utility

`/privacy-policy/`, `/terms-conditions/`, `/sms-terms/` (Prose only), `/thank-you/` (noindex, fires conversion event), `not-found.tsx` (search-free 404 with top services, phone, and service-area finder).

## Shared rules

- Exactly one H1, taken from front matter `h1` (falls back to `title`).
- First screen on mobile shows H1, one line of value, and a CTA without scrolling.
- Every template renders its markdown twin at `{path}index.md` (doc 08).
- Largest hero image is `priority`; everything below the fold lazy-loads with explicit width and height.
