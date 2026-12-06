# 01. Current site audit

## Business facts (from live schema, header and footer)

| Field | Value |
|-------|-------|
| Name | Superior Bath System (legal: Energy Smart, Inc. d/b/a Superior Bath System) |
| Tagline | "We won't let you down" |
| Address | 10089 Allisonville Rd, Suite C-3, Fishers, IN 46038 |
| Phones | (317) 942-3277 in header and body (CallRail tracked); 317-678-7430 in footer; 317-942-3277 on city pages |
| Email in schema | info@superiorbathsystem.com |
| Geo | 39.9327, -86.0593 |
| Hours in schema | Tue–Fri 09:00–18:00; Sat, Sun, Mon marked 00:00–00:00 (ambiguous, see doc 13 Q9) |
| Social | facebook.com/SuperiorBathSystem (only profile in schema) |
| Sister site | energysmartrestoration.com (linked from the main menu as "Exterior Remodeling") |
| Claims on site | "#1 Rated Bathroom Remodel Company in Indianapolis", 4.8 star reviews, 301 Google reviews, BBB A+, lifetime warranty, Angie's List 2019 |
| Offers | No money down, 0% APR for 60 months; $3,000 off full remodel; $1,200 off tub or shower; from $89/month; 18 months no payment no interest; "Sale ending soon 01-01-2027" |

## Stack

WordPress, Hello Elementor 3.4.9, Elementor + Elementor Pro 4.4.2. Notable plugins: Yoast SEO 29.0, Search Atlas OTTO 2.7.7 (rewrites titles, descriptions, schema, alt text at render time), Redirection 5.10.1, Site Reviews, The Events Calendar, Funnelforms Pro, BEAF before/after slider, Website LLMs.txt, Trustindex and Rich Showcase Google reviews, Premium Addons, WP Rocket, Imagify, Auto-Linker, Header Footer Code Manager, WPCode Lite, FormsDB.

Because Search Atlas rewrites output at render time, the **live HTML is the source of truth** for titles, descriptions and schema, not the Yoast fields in the export. The extraction uses live values and keeps the Yoast/Search Atlas fields in each sidecar for reference.

## Content counts

| Type | Published | Other |
|------|-----------|-------|
| Pages | 622 | 39 scheduled, 21 draft |
| Posts | 114 | 19 scheduled, 32 draft |
| On-site reviews | 203 approved | 2 pending (both 1 star) |
| Events | 15 | 14 venues |
| Before/after sliders | 4 | |
| Media attachments | 734 | 481 actually referenced and downloaded |
| Elementor templates | 55 | header 192, footer 195, global FAQ 15641, post template 631, global form widget 15799, popups 188 and 18068 |

## Crawl result (2026-12-07)

843 URLs requested (sitemaps ∪ export): 842 returned 200 or redirected to a 200, 1 returned 404 (`/blog/one-day-bath-remodel-noblesville/`, still listed in the post sitemap). 837 distinct live pages were extracted.

| Template class | Pages | Avg words | Indexable |
|----------------|-------|-----------|-----------|
| Home | 1 | 1,344 | yes |
| Core service and company pages | 85 | 768 | yes |
| Service sub-pages (`/bathrooms/*`, `/bath-conversions/*`) | 15 | 642 | yes |
| City hubs (`/avon/`) | 77 | 833 | yes |
| City + service (`/avon/replacement-showers/`) | 413 | 813 | yes |
| Local SEO landing pages (`/acrylic-showers-noblesville-in/`) | 26 | 1,940 | yes |
| Service-area pages (`/service-areas/carmel/`) | 2 | 1,000 | yes |
| Blog posts (eight URL bases, see doc 02) | 111 | 815 | yes |
| Events | 15 | 552 | yes |
| Archives (9 categories, 77 tags, 5 authors, events index) | 92 | 19 | tags and authors noindex (82); categories and `/events/` indexable (10) |

## Search performance (Search Console, Aug 2025 – Dec 2026)

250 pages with impressions, 1,740 clicks, 835,781 impressions. The homepage has 1,339 clicks (77%). Next: `/reviews/` 74, `/gallery/` 40, the acrylic cleaning PDF 32, `/bathrooms/one-day-baths/` 27, `/about-us/` 20, `/pricing/` 19, `/contact-us/` 15.

The gap worth chasing: non-brand pages with large impressions and poor position, for example `/bathrooms/one-day-baths/` (93,337 impressions, position 43), `/replacement-showers/` (49,864, position 47), `/replacement-bathtubs/` (45,172, position 56), `/service-areas/carmel/` (17,340, position 28), `/bath-conversions/walk-in-bathtubs/` (15,853, position 36), `/lafayette/` (15,365, position 32), `/shower-enclosures/` (14,871, position 30).

Ahrefs: 673 referring domains to the homepage; only 20 pages rank in Ahrefs' index. 237 URLs have backlinks, of which 102 are dead image URLs from two older site generations (`/images/...` and `/wp-content/uploads/sites/13|17|40/...`).

## Problems found

### SEO

1. **477 of 837 titles are longer than 60 characters**; 10 titles are duplicated (the homepage title is used on 5 pages).
2. **Duplicate and near-duplicate templates.** 413 city + service pages share one body with the city name swapped. 26 AI-generated local landing pages overlap with them (`/noblesville/replacement-showers/` and `/shower-remodel-noblesville-in/`).
3. **Test and mockup pages are indexable and in the sitemap:** `/home-mockup/`, `/home-mockup-version-1/`, `/home-mockup-version-2/`, `/elementor-18212/`, `/bathrub-installation/` (typo), and off-topic pages `/edinburgh-windows/`, `/fairland-roofing/`, `/fortville-gutters/`, `/danville-cabinetry/`.
4. **Posts live under eight URL bases** because the permalink uses the category: `/blog/` (59), `/case-study/` (34), `/bathroom-remodeling/` (11), `/news/` (3), and one each under `/baths/`, `/bath-conversions/`, `/replacement-showers/`, `/walk-in-bathtubs/`. Some `/news/…` URLs are live posts while others redirect to `/blog/`.
5. **Schema is inconsistent.** `LocalBusiness` is on 834 pages but `Service` on only 224, `FAQPage` on 14, `Article`/`BlogPosting` on 6 of 111 posts. The service catalog inside the business schema points at URLs that redirect (`/baths/one-day-bath/`, `/walk-in-bathtubs/`).
6. **Internal links point at redirect sources.** The Redirection log shows thousands of hits on old paths such as `/walk-in-bathtubs/` (3,078), `/bathroom-remodeling/` (2,744), `/baths/` (2,707), `/baths/one-day-bath/` (2,262).
7. **Broken markup creates 404s:** URLs like `/terhune/300px`, `/ingalls/<span`, and `srcset` strings requested as paths show malformed HTML in several city pages.
8. **Events date archives 404** (`/events/2026-12-05/`, `/events/month/2026-11/`, `/events/page/`).
9. `tel:` links written as relative URLs produce `/tel:13179423277` 404s.
10. `/get-free-quote/` has no H1.
11. **An agency staff email address is exposed as a public author name**: the live author archive `/author/kevinmbuiltrightdigital-com/` and three post bylines show it. It was redacted from the extracted content; on the new site those posts should be attributed to Superior Bath System or Mitch Richey, and that author URL redirected to `/blog/`.

### UX and design

1. The homepage hero is a full-viewport grey area when the video does not load, with the headline centered far below the fold line on tall screens.
2. Three separate lead forms on most pages (hero sidebar, mid-page, footer), each followed by a long block of consent text that visually dominates the form.
3. Header carries two menus, a promo bar, a phone button and a quote button: seven rows of UI on mobile before content.
4. Large empty gaps mid-page (homepage "Why choose" section, service area map) where embeds load late or not at all.
5. "Sale ends soon" ribbons on every service card, plus a countdown date, dilute the real offer.
6. Stock cartoon "lifetime guarantee" graphic and a 2019 award badge date the page.
7. Body copy is set in tight, long lines on city pages; the left "Greater Indy's #1" sidebar repeats on 500+ pages.

### Technical

1. Homepage HTML is 660 KB before assets; Elementor, Premium Addons, Trustindex, Funnelforms and BEAF scripts all load on most pages.
2. Images are lazy-loaded through WP Rocket with placeholder `src`, so they are invisible without JavaScript.
3. The server rejects requests with a standard Chrome User-Agent string containing `(KHTML, like Gecko)` (returns no response). Worth confirming this is intentional bot protection and that it does not block real monitoring tools.
4. Missing `apple-touch-icon.png` (69 logged 404s) and `ads.txt`.
