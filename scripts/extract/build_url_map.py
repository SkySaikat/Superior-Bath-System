"""Build the master URL map and the redirect list for the Next.js migration.

Inputs (migration/data): content-index.json, gsc-pages.json, ahrefs-pages-by-backlinks.json,
                         redirects-wp-export.tsv, old-slugs.json, inventory.json
Outputs:
  extra-url-status.json  live status of every URL known to GSC / Ahrefs / redirect rules but not in the crawl
  url-map.csv            one row per known URL path with signals + decision
  redirects.json         every redirect the new site must serve (source, destination, permanent, origin)

Usage: python3 -I scripts/extract/build_url_map.py [--no-fetch]
"""
import csv, json, os, re, ssl, sys, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urlparse, urljoin, unquote, quote

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = os.path.join(ROOT, 'migration', 'data')
BASE = 'https://www.superiorbathsystem.com'
UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/130.0 Safari/537.36'
L = lambda n: json.load(open(os.path.join(D, n), encoding='utf-8'))

# Hand-mapped targets for dead URLs that still have backlinks / impressions / repeated 404 hits.
MANUAL = {
    '/author/kevinmbuiltrightdigital-com/': '/blog/',  # archive named after a staff email address
    '/showers/': '/replacement-showers/', '/showers/tub-shower-conversion/': '/tub-to-shower-conversion/', '/showers/ada-compliant-showers/': '/accessible-bathrooms/',
    '/about/': '/about-us/', '/about/why-easycare/': '/about-us/', '/aboutus/': '/about-us/', '/bathtubs/': '/replacement-bathtubs/', '/bathtubs/bathtub-liners/': '/replacement-bathtubs/',
    '/bathtubs/bathtub-options/': '/replacement-bathtubs/', '/projects/': '/gallery/', '/contact/': '/contact-us/', '/contactus/': '/contact-us/', '/get-a-quote/': '/get-free-quote/',
    '/free-estimate/': '/get-free-quote/', '/get-in-touch/': '/contact-us/', '/walk-in-tubs/': '/bath-conversions/walk-in-bathtubs/', '/walk-in-tubs/hydrotherapy-tubs/': '/bath-conversions/therapeutic-tubs/',
    '/walk-in-tubs/safe-bathing/': '/accessible-bathrooms/', '/one-day-baths/': '/bathrooms/one-day-baths/', '/tub-to-shower-conversions/': '/tub-to-shower-conversion/',
    '/shower-doors/': '/shower-enclosures/', '/services/': '/bathrooms/', '/our-services/': '/bathrooms/', '/accessibility/': '/accessible-bathrooms/',
    '/bathroom-remodeling/full-shower-replacement/': '/replacement-showers/', '/bathroom-remodeling/tub-to-shower-conversions/': '/tub-to-shower-conversion/',
    '/customer-reviews/mark-peters/': '/reviews/', '/customer-reviews/penny-ford-williams/': '/reviews/', '/thank-you-brochure/': '/', '/thank-you-inquiry/': '/',
    '/blog/onyx-shower-surround-systems-fishers/': '/bath-conversions/onyx/', '/project/walk-bathtub-dayton-oh/': '/bath-conversions/walk-in-bathtubs/',
    '/shower-remodeling/': '/shower-remodel/', '/virtual-estimate/': '/get-free-quote/',
    '/blog/one-day-bath-remodel-noblesville-2/': '/noblesville/', '/blog/one-day-bath-remodel-noblesville/': '/noblesville/',
}


def norm(path):
    p = urlparse(path)
    path = p.path or '/'
    if not re.search(r'\.[a-z0-9]{2,5}$', path, re.I) and not path.endswith('/'):
        path += '/'
    return path


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):
        return None


opener = urllib.request.build_opener(NoRedirect, urllib.request.HTTPSHandler(context=ssl.create_default_context()))


def fetch(url):
    chain, cur = [], url
    for _ in range(6):
        try:
            p = urlparse(cur)
            req = urllib.request.Request(p._replace(path=quote(unquote(p.path), safe='/%')).geturl(), headers={'User-Agent': UA}, method='GET')
            r = opener.open(req, timeout=30)
            chain.append([cur, r.status])
            r.close()
            break
        except urllib.error.HTTPError as e:
            chain.append([cur, e.code])
            loc = e.headers.get('Location')
            if e.code in (301, 302, 303, 307, 308) and loc:
                cur = urljoin(cur, loc)
                continue
            break
        except Exception as e:
            chain.append([cur, 0])
            break
    return {'url': url, 'status': chain[0][1], 'final_url': chain[-1][0], 'final_status': chain[-1][1], 'hops': len(chain) - 1}


def main():
    idx = L('content-index.json')
    crawl = {norm(r['path']): r for r in idx}
    gsc = {}
    for g in L('gsc-pages.json'):
        u = urlparse(g['page'])
        key = u.path if re.search(r'\.[a-z0-9]{2,5}$', u.path, re.I) else norm(u.path)
        e = gsc.setdefault(key, {'clicks': 0, 'impressions': 0, 'position': None, 'kw': g.get('top_keyword'), 'raw': []})
        e['clicks'] += g.get('clicks') or 0
        e['impressions'] += g.get('impressions') or 0
        e['position'] = g.get('position') if e['position'] is None else min(e['position'], g.get('position') or 999)
        e['raw'].append(g['page'])
    ah = {}
    for a in L('ahrefs-pages-by-backlinks.json'):
        u = urlparse(a['url_to'])
        if not u.netloc.endswith('superiorbathsystem.com'):
            continue
        key = u.path if re.search(r'\.[a-z0-9]{2,5}$', u.path, re.I) else norm(u.path)
        e = ah.setdefault(key, {'refdomains': 0, 'links': 0})
        e['refdomains'] = max(e['refdomains'], a.get('refdomains_target') or 0)
        e['links'] += a.get('links_to_target') or 0
    wp = []
    for line in open(os.path.join(D, 'redirects-wp-export.tsv'), encoding='utf-8'):
        if line.startswith('#') or not line.strip():
            continue
        i, en, grp, hits, src, dst = line.split()
        wp.append({'id': int(i), 'enabled': en == '1', 'hits': int(hits), 'source': src, 'destination': dst})
    old = L('old-slugs.json')

    known = set(crawl) | set(gsc) | set(ah) | {norm(r['source']) for r in wp} | set(MANUAL)
    extra = sorted(k for k in known if k not in crawl or crawl[k].get('status') != 200)
    cache_p = os.path.join(D, 'extra-url-status.json')
    cache = L('extra-url-status.json') if os.path.exists(cache_p) else {}
    todo = [k for k in extra if k not in cache]
    if todo and '--no-fetch' not in sys.argv:
        with ThreadPoolExecutor(4) as ex:
            for k, res in zip(todo, ex.map(lambda k: fetch(BASE + k), todo)):
                cache[k] = res
        json.dump(cache, open(cache_p, 'w'), indent=1)

    live200 = {k for k, r in crawl.items() if r.get('status') == 200 and r.get('type')}

    def resolve(path, depth=0):
        """Follow WP rules / live redirects to a final live path (flattens chains)."""
        if path in live200 or depth > 6:
            return path
        for r in wp:
            if r['enabled'] and norm(r['source']) == path:
                return resolve(norm(r['destination']), depth + 1)
        c = cache.get(path)
        if c and c['hops'] and c['final_status'] == 200:
            fu = urlparse(c['final_url'])
            if fu.netloc.endswith('superiorbathsystem.com'):
                return norm(fu.path)
        if path in MANUAL:
            return resolve(MANUAL[path], depth + 1)
        return path

    redirects, seen = [], set()

    def add(src, dst, origin, note=''):
        src = norm(src) if not re.search(r'\.[a-z0-9]{2,5}$', src, re.I) else src
        dst = resolve(norm(dst))
        if src == dst or src in seen:
            return
        seen.add(src)
        redirects.append({'source': src, 'destination': dst, 'permanent': True, 'origin': origin, 'destination_live': dst in live200, 'gsc_clicks': gsc.get(src, {}).get('clicks', 0),
                          'refdomains': ah.get(src, {}).get('refdomains', 0), 'note': note})

    for r in wp:
        if r['enabled']:
            add(r['source'], r['destination'], 'redirection-plugin', 'hits=%d' % r['hits'])
    for o in old:
        cur = urlparse(o['current']).path
        parent = cur.rstrip('/').rsplit('/', 1)[0]
        add(parent + '/' + unquote(o['old_slug']) + '/', cur, 'wp-old-slug')
    for k, c in sorted(cache.items()):
        if c['hops'] and c['final_status'] == 200 and urlparse(c['final_url']).netloc.endswith('superiorbathsystem.com') and not re.search(r'\.[a-z0-9]{2,5}$', k, re.I):
            add(k, urlparse(c['final_url']).path, 'live-redirect-observed')
    for k, v in MANUAL.items():
        add(k, v, 'proposed-new', 'dead URL with backlinks / impressions / 404-log hits')

    rows = []
    for k in sorted(known):
        r = crawl.get(k, {})
        c = cache.get(k, {})
        status = r.get('status') if r.get('status') == 200 and r.get('type') else (c.get('status') or r.get('status'))
        is_asset = bool(re.search(r'\.[a-z0-9]{2,5}$', k, re.I))
        red = next((x for x in redirects if x['source'] == k), None)
        robots = r.get('robots') or ''
        if red:
            decision = 'redirect -> ' + red['destination']
        elif status == 200 and is_asset:
            decision = 'keep-asset (serve at same path)'
        elif status == 200 and 'noindex' in robots:
            decision = 'keep-noindex'
        elif status == 200 and r.get('type') == 'archive':
            decision = 'keep-archive'
        elif status == 200:
            decision = 'keep'
        elif is_asset:
            decision = 'dead-asset (410 or optional redirect, see docs/04)'
        else:
            decision = 'dead (needs decision)'
        rows.append({'path': k, 'live_status': status, 'type': r.get('type') or ('asset' if is_asset else ''), 'wp_id': r.get('wp_id', ''), 'in_sitemap': r.get('sitemap') and 1 or 0, 'robots': robots.split(',')[0] if robots else '',
                     'gsc_clicks': gsc.get(k, {}).get('clicks', ''), 'gsc_impressions': gsc.get(k, {}).get('impressions', ''), 'gsc_position': round(gsc[k]['position'], 1) if k in gsc and gsc[k]['position'] else '',
                     'gsc_top_keyword': gsc.get(k, {}).get('kw', ''), 'ahrefs_refdomains': ah.get(k, {}).get('refdomains', ''), 'word_count': r.get('word_count', ''), 'title': r.get('seo_title', ''),
                     'canonical': r.get('canonical', ''), 'decision': decision, 'content_file': r.get('content_file', '')})
    with open(os.path.join(D, 'url-map.csv'), 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        w.writeheader()
        w.writerows(rows)
    json.dump(redirects, open(os.path.join(D, 'redirects.json'), 'w'), indent=1)
    import collections
    print('urls', len(rows), collections.Counter(re.sub(r' ->.*', '', r['decision']) for r in rows))
    print('redirects', len(redirects), collections.Counter(r['origin'] for r in redirects), 'dest not live:', [(r['source'], r['destination']) for r in redirects if not r['destination_live']])
    print('dead needing decision:', [(r['path'], r['gsc_clicks'], r['gsc_impressions'], r['ahrefs_refdomains']) for r in rows if r['decision'].startswith('dead (')])


if __name__ == '__main__':
    main()
