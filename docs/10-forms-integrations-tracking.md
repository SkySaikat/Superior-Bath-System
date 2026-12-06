# 10. Forms, integrations and tracking

Lead capture is the purpose of the site. Each item below must work on the new site before cutover.

## Lead forms today

### A. Elementor "Get free quote" form

One form design, placed through at least 15 form instances (ids such as `5b478c3`, `681ad6c`, `9ecef6a`) across hero cards, the global form widget (template 15799) and the quote band; it appears on nearly every service, city and post page, often more than once per page.

Fields: First Name, Last Name, Email, Phone, consent checkbox (required).

Consent text (keep verbatim, stored with every lead): "By checking this box and clicking "GET FREE QUOTE," I agree to receive marketing and informational calls, text messages, and emails from Superior Bath System at the phone number and email address I provided, including calls and texts made using an automatic telephone dialing system or other automated technology, and calls using an artificial, prerecorded, or AI-generated voice…" followed by links to SMS Terms, Terms & Conditions and Privacy Policy, and the offer disclosure ("Only certain bathroom setups qualify… Restrictions apply and based on approved credit").

**Unknown from the outside:** where submissions go (email, webhook, CRM such as LeadPerfection, Zoho or GoHighLevel) and which hidden fields are sent. The actions are stored in Elementor form settings and FormsDB. This is the most important open question (doc 13 Q1).

### B. Funnelforms multi-step funnel (homepage hero, `/get-quote/`, `/price-calculator/`, `/bath-builder/`)

Step 1 "Let's bring your future project to life: choose what fits your vision": Shower to Tub, Bath, Shower, Bath Remodel, Tub to Shower. Further steps and contact capture follow (the progress bar shows several steps). A notice says the form records activity on the page for consent records (a session-recording consent tool such as TrustedForm or Jornaya is likely attached; confirm).

The funnel definitions are in the export as `af2_*` items. During build, read those items to reproduce every step, option, validation and the final payload exactly.

### C. Other

- "Get Qualified" button (promo bar) → financing page or lender application link.
- Popups 188 and 18068 (Elementor popups): capture their trigger rules and content from the Elementor connector before build.
- Event quote page `/events-quote/`.

## New implementation

| Piece | Design |
|-------|--------|
| UI | `QuoteForm` component with two variants (compact, 3-step). Visible labels, inline validation, phone mask, real `<button type="submit">` |
| Endpoint | `POST /api/lead` (route handler). Validates with a schema, rejects bots (honeypot + time-to-submit + Cloudflare Turnstile or equivalent), rate-limits by IP |
| Payload | first/last name, email, phone, project type and funnel answers, page URL, referrer, UTM parameters, click ids (`gclid`, `gbraid`, `wbraid`, `msclkid`, `fbclid`), consent text version + timestamp + IP + user agent, TrustedForm/Jornaya token if used |
| Delivery | To the same destination as today (webhook/CRM/email). Secondary: email notification to the office. Failed deliveries are queued and retried, and logged |
| After submit | Redirect to `/thank-you/` (keeps existing conversion tracking) with the event pushed to `dataLayer` |
| Secrets | Webhook URLs and keys in environment variables only |
| Privacy | No lead data stored in the repo or logs beyond what delivery needs; retention agreed with the client |

Acceptance test: submit from home hero, a service page, a city page, a post sidebar, a landing page and mobile sticky CTA; each arrives once, with the correct source page and attribution fields.

## Tracking and third-party scripts found

| Tool | Identifier / source | Where today | New site |
|------|--------------------|-------------|----------|
| Google Tag Manager | `GTM-NCRMR9T` | Elementor custom code, `<head>` | `@next/third-parties` GTM component; same container |
| Google Analytics 4 | `G-YDX56N2B6N` | Present in page source | Fire through GTM only (avoid double counting) |
| CallRail | `cdn.calltrk.com/companies/803612413/…/swap.js` | body end | Load `afterInteractive`; phone numbers rendered as plain text + `tel:` link so swapping works. Schema keeps the real number |
| Blazeo live chat | `blazeo.com/scripts/invitation.ashx?company=SuperiorBathSystems` | body start | Load on idle or first interaction |
| Thank-you conversion pixel | "Thank You Page Pixel Code" snippet | `<head>` of the thank-you page | Keep on `/thank-you/` only; identify vendor from the snippet in `snippets.json` |
| Google site verification | meta tag in `snippets.json` | `<head>` | Metadata `verification.google` |
| Google reviews widgets | Trustindex and Rich Showcase (`grw_feed`, place id `ChIJo3JhOd6yFIgREwxbYWyjOnc`) | home, service pages, footer | See below |
| Header Footer Code Manager / WPCode snippets | not in the export | unknown | **Export from wp-admin before launch** and review each (doc 13 Q13) |

Anything configured inside GTM (Google Ads conversions, Meta pixel, Microsoft UET, remarketing) keeps working as long as the container loads and the same events exist. Before launch, list GTM triggers that depend on Elementor CSS classes or form ids (for example "Form Submission – elementor-form") and re-point them to a `dataLayer` event `lead_submit` emitted by the new form.

Consent: the site targets US visitors and has no cookie banner today. Keep that unless the client's counsel says otherwise.

## Reviews

- On-site reviews: 203 approved, in `reviews.json` (name, rating, date, title, text). Rendered statically on `/reviews/` and in `ReviewCard`s.
- Google reviews: replace the two widget plugins with one of: (a) Google Places API fetched at build/ISR and rendered as HTML, respecting Google's display terms; (b) a single lightweight third-party widget loaded lazily. Recommendation: (a) for speed, showing the live rating and count with a link to the profile.
- "Leave a review" flows and review schema follow doc 07.

## Events

15 events with venues in `events.json`. Static pages; when the client adds events they add a markdown file (or a small CMS later). The Events Calendar's date-archive URLs are redirected to `/events/`.

## Before/after sliders

4 pairs in `before-after.json`, images downloaded. Rebuilt as an accessible component; no plugin script.

## Sister-site links

Main menu links to energysmartrestoration.com (Windows, Roofing, Siding, Gutters). Keep as external links with `rel="noopener"`.

## Email and DNS

The website move does not touch mail if only the `A`/`CNAME` records for `www` and the apex change. Record all current DNS records before cutover (doc 12).
