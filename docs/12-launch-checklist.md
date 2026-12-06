# 12. Launch checklist

## Two weeks before

- [ ] All decisions in doc 13 answered
- [ ] Content freeze date agreed with the client; anything published in WordPress after the 2026-12-06 export is re-exported and re-crawled (rerun the scripts in `docs/README.md`), then diffed against `content-index.json`
- [ ] Re-read the Redirection plugin rules on freeze day and diff against `redirects-wp-export.tsv`
- [ ] Export Header Footer Code Manager and WPCode snippets, Elementor form actions, popup rules, Funnelforms definitions
- [ ] Record every DNS record for the domain; lower TTL on `www` and apex to 300 s
- [ ] Search Console: export Performance (pages, queries), Pages indexing report, sitemaps list. Ahrefs: note referring domains and top pages
- [ ] Full backup of the WordPress site (files + database) kept for at least 12 months; old site stays reachable on a private hostname for 60 days

## Staging sign-off

- [ ] Automated suite green (doc 11): URL parity, redirects, metadata, schema, links, sitemap, performance, accessibility
- [ ] Manual checks complete on real devices
- [ ] Test leads received from every form placement at the real destination
- [ ] GTM, GA4, CallRail, chat, thank-you conversion verified in preview
- [ ] Client approves design, content of top 25 pages, offers and legal text
- [ ] Production environment variables set (lead webhook, bot protection keys); no test values

## Cutover day (low-traffic window, early morning Eastern, Tuesday–Thursday)

1. [ ] Final content diff from WordPress applied
2. [ ] Deploy production build; smoke test on the hosting preview URL with the production domain header
3. [ ] Add `www.superiorbathsystem.com` and `superiorbathsystem.com` to the hosting project; apex redirects to `www`; certificates issued
4. [ ] Switch DNS for `www` and apex; leave MX, SPF, DKIM, DMARC and all other records untouched
5. [ ] Verify within minutes:
   - [ ] `https://www.superiorbathsystem.com/` 200, correct title, no `noindex`, `robots.txt` allows crawling
   - [ ] `http://`, apex and `http://www` reach `https://www` in ≤ 2 hops
   - [ ] Run the redirect and URL parity tests against production
   - [ ] Submit a real test lead; place a test call to the swapped number
   - [ ] GA4 real-time shows visits; GTM fires once
6. [ ] Search Console: submit `/sitemap.xml`; URL-inspect and request indexing for home, top 10 services, top 5 city pages, top 5 posts
7. [ ] Bing Webmaster Tools: submit sitemap
8. [ ] Purge any CDN in front of the old site; confirm nothing still serves WordPress HTML

Rollback: DNS back to the old host (kept running, unchanged). Decide within the first two hours if leads or tracking are broken and cannot be fixed forward.

## First 48 hours

- [ ] Watch hosting logs for 404s; add redirects for any real URL missed (compare with the Redirection 404 log patterns in doc 03)
- [ ] Watch lead volume and call volume against the same weekdays last month
- [ ] Check Search Console → Pages for spikes in "Not found (404)", "Redirect error", "Excluded by noindex"
- [ ] Check Core Web Vitals in field tools once data appears

## Days 3–30

- [ ] Weekly: clicks, impressions and average position by template versus the pre-launch baseline; investigate any template down more than 15% after week 2
- [ ] Weekly: crawl the production site (same crawler script) and diff against the launch crawl
- [ ] Confirm Google has recrawled the top 50 URLs (last crawl date in URL inspection)
- [ ] Update Google Business Profile, Facebook, BBB and directory links if any URL changed (none should)
- [ ] Ask the top linking sites that point at old dead paths to update links (optional)
- [ ] Day 30: remove staging protections left by mistake, raise DNS TTLs, archive the WordPress host after day 60

## After stabilisation (separate projects)

1. Title and description fix pass (477 long titles)
2. Location page consolidation and rewrite
3. Blog URL consolidation under `/blog/`
4. Answer blocks, FAQs and summaries beyond the first priority set
