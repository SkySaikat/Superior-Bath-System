"""Crawl the live WordPress site: sitemaps + every inventory URL.
Saves raw HTML to migration/raw/html/ and a summary to migration/data/live-crawl.json.
Usage: python3 -I scripts/crawl/crawl_live.py
"""
import json, os, re, ssl, sys, time, hashlib, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
from html import unescape

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BASE = 'https://www.superiorbathsystem.com'
UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/130.0 Safari/537.36'
RAW = os.path.join(ROOT, 'migration/raw/html'); DATA = os.path.join(ROOT, 'migration/data')
CTX = ssl.create_default_context()

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k): return None
opener = urllib.request.build_opener(NoRedirect, urllib.request.HTTPSHandler(context=CTX))

def fetch(url, tries=3):
    """Return (chain, status, body). chain = list of (url, status) hops."""
    chain = []
    cur = url
    for _ in range(8):
        for attempt in range(tries):
            try:
                req = urllib.request.Request(cur, headers={'User-Agent': UA, 'Accept': 'text/html,application/xml,*/*'})
                with opener.open(req, timeout=45) as r:
                    return chain + [(cur, r.status)], r.status, r.read()
            except urllib.error.HTTPError as e:
                if e.code in (301, 302, 303, 307, 308):
                    loc = urllib.request.urljoin(cur, e.headers.get('Location', ''))
                    chain.append((cur, e.code)); cur = loc; break
                if e.code in (429, 503) and attempt < tries - 1:
                    time.sleep(5 * (attempt + 1)); continue
                return chain + [(cur, e.code)], e.code, b''
            except Exception as e:
                if attempt == tries - 1: return chain + [(cur, 0)], 0, str(e).encode()
                time.sleep(3)
        else:
            break
    return chain, 0, b'too many redirects'

def rx(p, s, flags=re.I | re.S):
    m = re.search(p, s, flags); return unescape(m.group(1).strip()) if m else ''

def meta(html, attr, name):
    for m in re.finditer(r'<meta\b[^>]*>', html, re.I):
        tag = m.group(0)
        if re.search(r'%s=["\']%s["\']' % (attr, re.escape(name)), tag, re.I):
            return rx(r'content=["\'](.*?)["\']', tag)
    return ''

def summarize(url):
    chain, status, body = fetch(url)
    rec = {'url': url, 'status': status, 'chain': chain, 'final_url': chain[-1][0] if chain else url}
    if status == 200:
        html = body.decode('utf-8', 'replace')
        name = hashlib.sha1(url.encode()).hexdigest()[:16] + '.html'
        open(os.path.join(RAW, name), 'w').write(html)
        rec.update({
            'file': name, 'bytes': len(body), 'title': rx(r'<title[^>]*>(.*?)</title>', html),
            'description': meta(html, 'name', 'description'), 'robots': meta(html, 'name', 'robots'),
            'canonical': rx(r'<link[^>]+rel=["\']canonical["\'][^>]*href=["\'](.*?)["\']', html),
            'og_title': meta(html, 'property', 'og:title'), 'og_description': meta(html, 'property', 'og:description'),
            'og_image': meta(html, 'property', 'og:image'), 'og_type': meta(html, 'property', 'og:type'),
            'h1': [unescape(re.sub(r'<[^>]+>', '', h)).strip() for h in re.findall(r'<h1[^>]*>(.*?)</h1>', html, re.I | re.S)],
            'jsonld_types': sorted(set(re.findall(r'"@type"\s*:\s*"([^"]+)"', ' '.join(re.findall(r'<script[^>]+application/ld\+json[^>]*>(.*?)</script>', html, re.I | re.S))))),
        })
    return rec

def main():
    urls, sitemaps = {}, {}
    _, st, body = fetch(BASE + '/sitemap_index.xml')
    idx = re.findall(r'<loc>(.*?)</loc>', body.decode('utf-8', 'replace'))
    for sm in idx:
        _, st, b = fetch(sm)
        locs = re.findall(r'<url>\s*<loc>(.*?)</loc>(?:\s*<lastmod>(.*?)</lastmod>)?', b.decode('utf-8', 'replace'))
        sitemaps[sm] = len(locs)
        for loc, lastmod in locs: urls[unescape(loc)] = {'sitemap': sm.rsplit('/', 1)[-1], 'lastmod': lastmod}
    inv = json.load(open(os.path.join(DATA, 'inventory.json')))['items']
    for i in inv:
        if i['type'] in ('page', 'post', 'tribe_events') and i['status'] == 'publish' and i['link'].startswith(BASE) and '?' not in i['link']:
            urls.setdefault(i['link'], {'sitemap': None, 'lastmod': ''})
    extra = sys.argv[1:]
    for u in extra: urls.setdefault(u, {'sitemap': None, 'lastmod': ''})
    print('sitemaps', sitemaps, 'total urls', len(urls), flush=True)
    out = []
    with ThreadPoolExecutor(4) as ex:
        for n, rec in enumerate(ex.map(summarize, sorted(urls))):
            rec.update(urls[rec['url']]); out.append(rec)
            if n % 100 == 0: print(n, rec['url'], rec['status'], flush=True)
    json.dump({'sitemaps': sitemaps, 'pages': out}, open(os.path.join(DATA, 'live-crawl.json'), 'w'), indent=1)
    import collections
    print(collections.Counter(r['status'] for r in out))

if __name__ == '__main__':
    main()
