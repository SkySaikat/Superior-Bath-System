"""Download every media file the migrated content needs, keeping the WordPress path
(so /wp-content/uploads/... URLs keep working when copied into public/).

Sources: images-used.json (content + og images), before-after.json, events.json, url-map.csv (live assets with
search clicks or backlinks, e.g. PDFs), attachments.json (logo / favicon lookups).
Output:  migration/assets/<same path as on the live site>  +  migration/data/media-manifest.json

Usage: python3 -I scripts/extract/download_media.py
"""
import csv, json, os, re, ssl, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urlparse, quote, unquote

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = os.path.join(ROOT, 'migration', 'data')
A = os.path.join(ROOT, 'migration', 'assets')
HOSTS = ('www.superiorbathsystem.com', 'superiorbathsystem.com')
UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/130.0 Safari/537.36'
L = lambda n: json.load(open(os.path.join(D, n), encoding='utf-8'))
ctx = ssl.create_default_context()

want = {}
def add(u, why):
    if not u:
        return
    p = urlparse(u if '://' in u else 'https://www.superiorbathsystem.com' + u)
    if p.netloc not in HOSTS or not re.search(r'\.(jpe?g|png|gif|webp|svg|avif|pdf|ico|mp4|webm)$', p.path, re.I):
        return
    want.setdefault(p.path, set()).add(why)

used = L('images-used.json')
for src, e in used.items():
    add(src, 'content')
for b in L('before-after.json'):
    add(b.get('before'), 'before-after'); add(b.get('after'), 'before-after')
for e in L('events.json'):
    add(e.get('image'), 'event')
for r in csv.DictReader(open(os.path.join(D, 'url-map.csv'), encoding='utf-8')):
    if r['decision'].startswith('keep-asset'):
        add(r['path'], 'indexed-or-backlinked-asset')
for a in L('attachments.json'):
    u = a.get('url') or ''
    if re.search(r'logo|favicon|icon|superior-bath-system', u, re.I):
        add(u, 'brand')

def get(path):
    dst = os.path.join(A, unquote(path).lstrip('/'))
    if os.path.exists(dst) and os.path.getsize(dst) > 0:
        return path, 200, os.path.getsize(dst)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    try:
        req = urllib.request.Request('https://www.superiorbathsystem.com' + quote(unquote(path), safe='/'), headers={'User-Agent': UA})
        with urllib.request.urlopen(req, timeout=60, context=ctx) as r:
            data = r.read()
        open(dst, 'wb').write(data)
        return path, 200, len(data)
    except Exception as e:
        return path, getattr(e, 'code', 0), 0

manifest = []
with ThreadPoolExecutor(4) as ex:
    for path, status, size in ex.map(get, sorted(want)):
        u = used.get('https://www.superiorbathsystem.com' + path, {})
        manifest.append({'path': path, 'status': status, 'bytes': size, 'why': sorted(want[path]), 'alts': u.get('alts', []), 'pages': u.get('pages', [])})
json.dump(manifest, open(os.path.join(D, 'media-manifest.json'), 'w'), indent=1)
ok = [m for m in manifest if m['status'] == 200]
print('wanted', len(manifest), 'downloaded', len(ok), 'MB', round(sum(m['bytes'] for m in ok) / 1e6, 1), 'failed', [(m['path'], m['status']) for m in manifest if m['status'] != 200][:15])
