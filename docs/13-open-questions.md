# 13. Open questions and decisions needed

Each has a recommended default so work can proceed; the first two block the build.

| # | Question | Why it matters | Recommended default |
|---|----------|----------------|---------------------|
| Q1 | **Where do form leads go today?** (CRM, webhook, email addresses; any TrustedForm/Jornaya or session-recording consent tool on the funnel) | Lead delivery must be identical on day one. Not visible from outside WordPress | Read Elementor form actions and Funnelforms settings in wp-admin; replicate exactly |
| Q2 | **Design approval path.** Who approves, and from how many mockups? | "Current but more updated" needs a concrete target before templates are coded | Two homepage directions + one service page from doc 04 tokens; one review round |
| Q3 | Remove the mockup and test pages (`/home-mockup*`, `/elementor-18212/`, `/bathrub-installation/`) and the off-topic local pages (windows, roofing, gutters)? | They are indexable today and dilute the site | Redirect the first five to their real equivalents; ask the client about the sister-company pages |
| Q4 | Keep 77 tag archives and 5 author archives (all `noindex` today)? | 82 thin pages to build and maintain | Keep the Mitch Richey author page; redirect tags to `/blog/` after confirming none has backlinks (none appear in Ahrefs' list) |
| Q5 | Which campaign landing pages are still used by ads, mailers and QR codes? | A broken ad destination wastes spend immediately | Keep every one live at launch; prune later |
| Q6 | Publish the 39 scheduled pages and 19 scheduled posts on their dates? Migrate the 53 drafts? | They are not live, so they were not crawled; their content must come from the export | Extract scheduled items from the export and publish on schedule; leave drafts out |
| Q7 | Dead image URLs with backlinks (102): 410, or 301 to `/gallery/`? | Minor link-equity question | 410 |
| Q8 | Sign-off on claims and offer terms: "#1 rated", 4.8 stars, "301 reviews", $3,000 / $1,200 off, $89/month, 0% APR for 60 months, 18 months no payment, sale end date 01-01-2027, lifetime warranty wording | These become structured, quotable facts in schema, `llms.txt` and answer blocks | Copy exactly as live until the client confirms each |
| Q9 | Which phone number is the real business line for schema and directories: (317) 942-3277, 317-678-7430 or another? What are the real opening hours (schema says Tue–Fri 9–6 and is ambiguous for Sat–Mon)? | NAP consistency for local SEO and AEO | Use the Google Business Profile values |
| Q10 | Allow AI crawlers (GPTBot, ClaudeBot, PerplexityBot, Google-Extended)? Is the current blocking of some user agents intentional? | AEO depends on access | Allow |
| Q11 | Source file for the homepage hero video, and a set of real project photos (20–40) for heroes and gallery | Screens currently show an empty grey hero when the video does not load | Client supplies; otherwise use the best gallery images |
| Q12 | Hosting and repository: Vercel? Which Git host? Is committing 108 MB of media and 30 MB of screenshots acceptable, or use Git LFS / object storage? | Affects redirects, image optimisation, repo size | Vercel; media in the repo under `public/` for simplicity unless the host limits size |
| Q13 | Export of Header Footer Code Manager and WPCode snippets, and a list of what GTM fires | Scripts outside Elementor's custom code are not in the export | Agency exports from wp-admin before the freeze |
| Q14 | ~~Gemini API key~~ Received later in chat and stored in the git-ignored `.env.local`. Used for 5 concept and background images. **The key was pasted into a chat, so rotate it when the project is finished** | Key hygiene | Rotate after launch |
| Q17 | Vector or high-resolution colour logo, and an official favicon | The only colour logo on the site is 160×39 px | Client supplies SVG |
| Q15 | Who edits content after launch, and how often (posts, events, offers)? | Decides whether markdown-in-repo is enough or a headless CMS is needed | Markdown in repo for launch; add a CMS for posts, events and offers if non-developers edit weekly |
| Q16 | Keep Search Atlas OTTO? | It rewrites tags at render time through a WordPress plugin and will not run on the new site unless its script is installed | Do not install; its current output is already captured as the static values |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Lead delivery differs from today (missing field, wrong pipeline) | Medium | Q1 first; end-to-end tests with the real destination; compare lead counts daily after launch |
| Ranking dip from template change across 500 near-duplicate location pages | Medium | Parity at launch (same URLs, titles, copy); improvements staged afterwards and measured |
| Missed URLs (only 250 pages in the Search Console export; long tail unknown) | Low–medium | Catch-all built from the full crawl; 404 monitoring with fast redirect additions |
| Content published in WordPress after the export | High unless frozen | Freeze date + re-run scripts + diff |
| Extracted bodies still contain template chrome | Certain until cleaned | Scripted cleanup with word-count diff report (doc 06) |
| GTM triggers bound to Elementor selectors stop firing | Medium | Audit container; add `lead_submit` dataLayer event |
| Third-party scripts erase the performance gain | Medium | Load after interaction; measure with and without |
| Generated imagery mistaken for real projects | Low if rules followed | Doc 09 rules; manifest flag; human review |

## Things verified during preparation

- 842 of 843 known URLs respond; 837 pages extracted with metadata and schema.
- 148 redirects compiled; every destination returned 200.
- 481 media files downloaded with zero failures.
- No personal email addresses remain in `inventory.json`, `authors.json` or `reviews.json` (business contact addresses that are public on the site remain in page content).

## Not done in this package

- (Superseded: the Next.js app has since been built, see 14-build-notes.md.) No deployment and no changes to the live WordPress site.
- Scheduled and draft items were inventoried but their bodies were not extracted.
- Funnelforms step definitions, popup contents and Elementor form actions were identified but not yet exported.
- The cleanup pass on extracted bodies (doc 06) is specified, not yet run.
- Nothing has been committed to Git.
