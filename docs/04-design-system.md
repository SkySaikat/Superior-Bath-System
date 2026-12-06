# 04. Design system: current look, updated

Reference screenshots: [reference/screenshots/](reference/screenshots/) (home, service, city, city + service, post, blog index, reviews, contact, gallery; desktop and mobile).

## What the current design is

- **Palette** (Elementor global kit): primary navy `#001689`, secondary sky `#27AAE1`, text `#000000`, accent `#001689`. In use but not in the kit: CTA red on the phone button, charcoal `#4D4D4D`-ish quote band, footer hover red `#B52B29`.
- **Type**: kit defaults are Roboto (600 headings, 400 body, 500 accent) and Roboto Slab (secondary). Rendered headings are a tight geometric sans in upper case for section titles with a light/bold weight split ("STUNNING **BATHROOM REMODEL IN INDIANAPOLIS**"). Confirm the exact family from the kit CSS during build.
- **Layout**: 1140 px container, 20 px widget gap, full-bleed colored bands, slanted section dividers, thin double rule above section titles.
- **Signature elements**: navy promo bar with sky "Get Qualified" button; white header with logo left, red phone + navy quote buttons right; hero with headline left and a white quote card right; six service image cards with "sale ends soon" ribbons; five-column "Why choose us" on a dark photo; service-area card with map; FAQ accordion with plus icons; charcoal "Get free quote" band with offer copy left and form right; navy footer with four link columns.
- **Service / city pages**: photo hero with H1 lower-left and a navy form card overlapping the hero on the right; a navy testimonial + badges sidebar on the left of the body; long text column; "Other services" link cloud; "Serving Greater Indianapolis" city list; Google review carousel on a cloud background; quote band; footer.

## Direction for the update

Keep: navy + sky palette, logo, red phone button, the hero-with-form pattern, the quote band, the service card grid, the trust badges. A returning customer should recognise the site.

Change:

| Today | Updated |
|-------|---------|
| Upper-case light/bold headings everywhere | Sentence-case headings, one weight, upper case only for small eyebrow labels |
| Full-viewport grey hero when video fails | Fixed-height hero (max 640 px desktop) with a real project photo as poster; video is progressive enhancement |
| Three forms per page, each with a wall of consent text | One primary form in the hero (multi-step, 3 short steps), one repeat at the bottom. Consent text collapsed to two lines with "Read full consent" disclosure; full text still stored with the lead |
| Slanted dividers, double rules, cloud background | Flat sections separated by spacing and alternating surface tones |
| "Sale ends soon" ribbon on every card | One offer strip tied to the real offer and end date |
| Cartoon guarantee graphic, 2019 award badge | Real project photography; current badges only (BBB A+, warranty, Google rating with live count) |
| Left testimonial sidebar on 500+ pages | Inline review card after the first section and a review strip above the quote band |
| City list as four long columns | Searchable "Find your city" combobox plus the top 12 cities as chips |
| Black body text on white, tight leading | `#1B2130` body text, 17–18 px, 1.6 line height, 68-character measure |
| 7 rows of header UI on mobile | Slim promo strip, logo + menu button, sticky bottom bar with Call and Free Quote |

## Tokens

```css
:root {
  /* brand */
  --navy-900: #000F5C;
  --navy-700: #001689;   /* primary, unchanged */
  --navy-600: #0A27A8;
  --sky-500:  #27AAE1;   /* secondary, unchanged */
  --sky-600:  #1B8FC2;   /* sky for text on white (contrast) */
  --sky-50:   #EAF6FC;
  --red-600:  #D0202E;   /* phone / urgent CTA */
  --red-700:  #B52B29;

  /* neutrals */
  --ink-900: #1B2130;
  --ink-600: #4A5263;
  --ink-400: #8A91A0;
  --line:    #E3E6EC;
  --surface: #FFFFFF;
  --surface-alt: #F5F7FA;
  --surface-dark: #2B2F3A;  /* quote band, replaces flat charcoal */

  /* feedback */
  --star: #F5B301;
  --success: #1E8E5A;

  /* shape and depth */
  --radius-sm: 6px; --radius-md: 10px; --radius-lg: 16px;
  --shadow-card: 0 1px 2px rgb(16 24 40 / .06), 0 8px 24px rgb(16 24 40 / .08);

  /* layout */
  --container: 1200px;   /* was 1140 */
  --gutter: 24px;
  --section-y: clamp(56px, 8vw, 104px);
}
```

Contrast ratios (computed): white on `--navy-700` 14.2:1; white on `--red-600` 5.3:1; `--navy-600` on white 11.2:1; `--ink-900` on white 16.1:1; `--ink-600` on white 7.8:1. `--sky-600` on white is only 3.6:1, so links in body copy use `--navy-600` underlined, and sky is kept for large text, icons and fills. White text on `--sky-500` fails AA (2.7:1), which is what the current "Get Qualified" and "Get Free Quote" buttons do; the updated sky button uses navy text (5.4:1).

## Typography

| Role | Family | Size (mobile → desktop) | Weight | Notes |
|------|--------|-------------------------|--------|-------|
| Display (hero H1) | Inter Tight (or keep kit heading family if confirmed) | 34 → 56 px | 700 | -1% tracking |
| H2 | same | 26 → 38 px | 700 | |
| H3 | same | 20 → 24 px | 600 | |
| Eyebrow | Inter | 12–13 px | 600 | upper case, +8% tracking, sky-600 |
| Body | Inter | 17 → 18 px | 400 | 1.6 line height |
| Small / legal | Inter | 13 px | 400 | ink-600 |

Load with `next/font` (self-hosted, `display: swap`, two families, variable). No Roboto Slab: it is declared in the kit but not visibly used.

## Components

| Component | Notes |
|-----------|-------|
| `PromoStrip` | Offer text + "Get qualified" link to `/special-financing/`; dismissible; content from one config file |
| `Header` / `MegaMenu` / `MobileDrawer` | From `menus.json`; keyboard and screen-reader operable |
| `StickyCtaBar` (mobile) | Call + Free quote, appears after 400 px scroll |
| `Hero` | Variants: home (video poster), service (photo), city (photo + city name), post (title + meta), landing (no nav) |
| `QuoteForm` | Variants: 3-step funnel (project type → details → contact), compact 4-field. Shared consent block |
| `ServiceCardGrid` | Image, title, one-line description, link |
| `TrustBar` | BBB, warranty, Google rating (count from config), made in USA |
| `WhyChooseUs` | Five reasons, icons |
| `BeforeAfter` | Accessible slider (range input), from `before-after.json` |
| `ReviewCard`, `ReviewCarousel`, `ReviewGrid` | From `reviews.json` and Google feed |
| `ProcessSteps` | "How a one-day install works" |
| `FinancingBand` | Offer + monthly payment example + disclosure |
| `ServiceAreaFinder` | Combobox + chips + static map image |
| `FaqAccordion` | `<details>` based, emits `FAQPage` schema |
| `Prose` | Styles for migrated markdown: headings, lists, tables, images, callouts |
| `RelatedLinks` | Sibling services, nearby cities, related posts |
| `QuoteBand` | Dark band with offer and compact form |
| `Footer` | NAP, columns, legal, social |
| `Breadcrumbs`, `Pagination`, `PostCard`, `EventCard`, `GalleryGrid` + lightbox | |

## Motion and interaction

Subtle only: 150–200 ms ease-out on hover and accordion; fade-up on first view for section headings, disabled under `prefers-reduced-motion`. No parallax, no scroll-jacking.

## Accessibility baseline

WCAG 2.2 AA. Visible focus ring (`2px` sky-600 + `2px` offset). Targets ≥ 44 px. Form fields have visible labels (not placeholder-only as today). Skip link. One H1 per page. Alt text from `images-used.json`, reviewed for the 25 top pages.

## Mockups before build

Produce two homepage directions and one service page from these tokens for approval before templates are coded (doc 13 Q2). The current-site screenshots in `reference/screenshots/` are the baseline for side-by-side review.
