"""Turn the crawled live HTML into clean per-URL content files for the Next.js build.

Reads   migration/data/live-crawl.json + migration/raw/html/*.html + migration/data/inventory.json
Writes  migration/content/<url-path>.md      (YAML front matter + markdown body)
        migration/content/<url-path>.json    (schema JSON-LD, images, links, FAQs, forms, raw meta)
        migration/data/content-index.json    (one row per URL)
        migration/data/images-used.json      (every image URL referenced by content, with alt + pages)

Usage: python3 -I scripts/extract/extract_content.py
Stdlib only. HTML is untrusted input: it is parsed, never executed.
"""
import json, os, re, sys, hashlib, collections
from html.parser import HTMLParser
from html import unescape
from urllib.parse import urljoin, urlparse

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
RAW = os.path.join(ROOT, 'migration', 'raw', 'html')
OUT = os.path.join(ROOT, 'migration', 'content')
DATA = os.path.join(ROOT, 'migration', 'data')
HOST = 'www.superiorbathsystem.com'
BASE = 'https://' + HOST

VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'}
SKIP_TAGS = {'script', 'style', 'noscript', 'svg', 'form', 'nav', 'iframe', 'template', 'button', 'select', 'input', 'textarea', 'video', 'audio', 'canvas'}
# Elementor template ids that are global chrome / repeated blocks, not page content
GLOBAL_TEMPLATE_IDS = {'192', '195', '15799', '498', '18068', '188'}
FAQ_TEMPLATE_ID = '15641'
MAIN_TYPES = ('wp-page', 'wp-post', 'single-post', 'single-page', 'single', 'archive', 'search-results', 'error-404', 'loop-item')


class Node:
    __slots__ = ('tag', 'attrs', 'children', 'parent')

    def __init__(self, tag, attrs=None, parent=None):
        self.tag, self.attrs, self.children, self.parent = tag, dict(attrs or []), [], parent

    def cls(self):
        return (self.attrs.get('class') or '').split()

    def walk(self):
        yield self
        for c in self.children:
            if isinstance(c, Node):
                yield from c.walk()

    def text(self):
        out = []
        for c in self.children:
            if isinstance(c, str):
                out.append(c)
            elif c.tag not in ('script', 'style', 'noscript'):
                out.append(c.text())
                if c.tag in ('br', 'p', 'div', 'li'):
                    out.append(' ')
        return re.sub(r'\s+', ' ', ''.join(out)).strip()


class Tree(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = Node('root')
        self.cur = self.root

    def handle_starttag(self, tag, attrs):
        n = Node(tag, attrs, self.cur)
        self.cur.children.append(n)
        if tag not in VOID:
            self.cur = n

    def handle_startendtag(self, tag, attrs):
        self.cur.children.append(Node(tag, attrs, self.cur))

    def handle_endtag(self, tag):
        n = self.cur
        while n is not None and n.tag != tag:
            n = n.parent
        if n is not None and n.parent is not None:
            self.cur = n.parent

    def handle_data(self, data):
        self.cur.children.append(data)


def parse(html):
    t = Tree()
    try:
        t.feed(html)
    except Exception:
        pass
    return t.root


def absurl(u, page):
    if not u:
        return ''
    u = u.strip()
    if u.startswith(('data:', 'javascript:', '#')):
        return u if u.startswith('#') else ''
    return urljoin(page, u)


def localize(u):
    """Internal links -> site-relative paths."""
    p = urlparse(u)
    if p.netloc in (HOST, 'superiorbathsystem.com'):
        return (p.path or '/') + (('?' + p.query) if p.query else '') + (('#' + p.fragment) if p.fragment else '')
    return u


def img_src(n, page):
    a = n.attrs
    src = a.get('data-lazy-src') or a.get('data-src') or a.get('src') or ''
    if src.startswith('data:'):
        src = a.get('data-lazy-src') or a.get('data-src') or ''
    return absurl(src, page)


class MD:
    """Small HTML -> Markdown converter that also collects images and links."""

    def __init__(self, page):
        self.page, self.images, self.links = page, [], []

    def inline(self, n):
        out = []
        for c in n.children:
            if isinstance(c, str):
                out.append(re.sub(r'\s+', ' ', c))
                continue
            t = c.tag
            if t in SKIP_TAGS:
                continue
            if t == 'br':
                out.append('  \n')
            elif t == 'img':
                out.append(self.image(c))
            elif t == 'a':
                txt = self.inline(c).strip()
                href = absurl(c.attrs.get('href', ''), self.page)
                if href and txt and not href.startswith('#'):
                    self.links.append({'href': localize(href), 'text': re.sub(r'!\[[^\]]*\]\([^)]*\)', '', txt).strip()[:120]})
                    out.append('[%s](%s)' % (txt, localize(href)))
                else:
                    out.append(txt)
            elif t in ('strong', 'b'):
                txt = self.inline(c).strip()
                out.append('**%s**' % txt if txt else '')
            elif t in ('em', 'i'):
                txt = self.inline(c).strip()
                out.append('*%s*' % txt if txt else '')
            else:
                out.append(self.inline(c))
        return ''.join(out)

    def image(self, n):
        src = img_src(n, self.page)
        if not src:
            return ''
        alt = (n.attrs.get('alt') or '').strip()
        self.images.append({'src': src, 'alt': alt, 'width': n.attrs.get('width'), 'height': n.attrs.get('height')})
        return '![%s](%s)' % (alt.replace(']', ''), src)

    def block(self, n, depth=0):
        out = []
        buf = []

        def flush():
            s = re.sub(r'[ \t]+', ' ', ''.join(buf)).strip()
            buf.clear()
            if s:
                out.append(s)

        for c in n.children:
            if isinstance(c, str):
                buf.append(re.sub(r'\s+', ' ', c))
                continue
            t = c.tag
            if t in SKIP_TAGS or skip_node(c):
                continue
            if re.fullmatch(r'h[1-6]', t):
                flush()
                txt = self.inline(c).strip()
                if txt:
                    out.append('#' * int(t[1]) + ' ' + re.sub(r'\s+', ' ', txt))
            elif t == 'p':
                flush()
                txt = self.inline(c).strip()
                if txt:
                    out.append(txt)
            elif t in ('ul', 'ol'):
                flush()
                items = []
                i = 0
                for li in c.children:
                    if isinstance(li, Node) and li.tag == 'li':
                        i += 1
                        txt = re.sub(r'\s+', ' ', self.inline(li)).strip()
                        if txt:
                            items.append(('%d. ' % i if t == 'ol' else '- ') + txt)
                if items:
                    out.append('\n'.join(items))
            elif t == 'blockquote':
                flush()
                txt = re.sub(r'\s+', ' ', self.inline(c)).strip()
                if txt:
                    out.append('> ' + txt)
            elif t == 'table':
                flush()
                rows = []
                for tr in c.walk():
                    if tr.tag == 'tr':
                        cells = [re.sub(r'\s+', ' ', self.inline(td)).strip().replace('|', '\\|') for td in tr.children if isinstance(td, Node) and td.tag in ('td', 'th')]
                        if cells:
                            rows.append(cells)
                if rows:
                    w = max(len(r) for r in rows)
                    rows = [r + [''] * (w - len(r)) for r in rows]
                    out.append('\n'.join(['| ' + ' | '.join(rows[0]) + ' |', '|' + ' --- |' * w] + ['| ' + ' | '.join(r) + ' |' for r in rows[1:]]))
            elif t == 'img':
                buf.append(self.image(c))
            elif t == 'hr':
                flush()
            elif t in ('a', 'span', 'strong', 'b', 'em', 'i', 'small', 'sup', 'sub', 'u', 'label', 'time', 'cite', 'code', 'abbr', 'mark', 'br', 'font'):
                buf.append(self.inline(Node('x', None, None)) if False else self.inline_one(c))
            else:
                flush()
                sub = self.block(c, depth + 1)
                if sub:
                    out.append(sub)
        flush()
        return '\n\n'.join(o for o in out if o)

    def inline_one(self, c):
        wrap = Node('x')
        wrap.children = [c]
        return self.inline(wrap)


def skip_node(n):
    cl = n.cls()
    a = n.attrs
    if a.get('data-elementor-type') in ('header', 'footer', 'popup'):
        return True
    if a.get('data-elementor-id') in GLOBAL_TEMPLATE_IDS or a.get('data-elementor-id') == FAQ_TEMPLATE_ID:
        return True
    if a.get('aria-hidden') == 'true' and n.tag not in ('i', 'span'):
        return True
    wt = a.get('data-widget_type', '')
    if wt.split('.')[0] in ('form', 'nav-menu', 'google_maps', 'social-icons', 'share-buttons', 'facebook-button', 'breadcrumbs', 'posts', 'shortcode', 'html', 'spacer', 'divider', 'testimonial-carousel', 'star-rating', 'post-navigation', 'post-comments'):
        return True
    for c in cl:
        if c in ('elementor-screen-only', 'screen-reader-text', 'elementor-hidden', 'ti-widget', 'wp-gr', 'af2_form_wrapper'):
            return True
    return False


def first(root, pred):
    for n in root.walk():
        if pred(n):
            return n
    return None


def find_main(root):
    cands = [n for n in root.walk() if n.attrs.get('data-elementor-type') in MAIN_TYPES and n.attrs.get('data-elementor-id') not in GLOBAL_TEMPLATE_IDS]
    if cands:
        return cands[0]
    return first(root, lambda n: n.tag == 'main') or first(root, lambda n: n.tag == 'body') or root


def faqs_from(root):
    """Accordion / toggle widgets -> [{q, a}] (page-level and global FAQ template)."""
    out, seen = [], set()
    for n in root.walk():
        cl = n.cls()
        if 'elementor-accordion-item' in cl or 'elementor-toggle-item' in cl or (n.tag == 'details' and 'e-n-accordion-item' in cl):
            q = first(n, lambda x: 'elementor-tab-title' in x.cls() or x.tag == 'summary')
            a = first(n, lambda x: 'elementor-tab-content' in x.cls() or (x.attrs.get('role') == 'region'))
            if q and a:
                qt = q.text()
                if qt and qt not in seen:
                    seen.add(qt)
                    md = MD(BASE)
                    out.append({'q': qt, 'a': md.block(a) or a.text(), 'in_global_faq_template': in_template(n, FAQ_TEMPLATE_ID)})
    return out


def in_template(n, tid):
    while n is not None:
        if n.attrs.get('data-elementor-id') == tid:
            return True
        n = n.parent
    return False


def widget_summary(main):
    c = collections.Counter()
    for n in main.walk():
        wt = n.attrs.get('data-widget_type')
        if wt:
            c[wt.split('.')[0]] += 1
    return dict(c.most_common())


def forms_from(root, page):
    out = []
    for n in root.walk():
        if n.tag == 'form' and (n.attrs.get('name') or 'elementor-form' in n.cls()):
            fields = []
            for f in n.walk():
                if f.tag in ('input', 'textarea', 'select') and f.attrs.get('type') not in ('hidden', 'submit'):
                    fields.append({'name': f.attrs.get('name'), 'type': f.attrs.get('type') or f.tag, 'placeholder': f.attrs.get('placeholder'), 'required': 'required' in f.attrs or f.attrs.get('aria-required') == 'true'})
            hidden = {f.attrs.get('name'): f.attrs.get('value') for f in n.walk() if f.tag == 'input' and f.attrs.get('type') == 'hidden' and f.attrs.get('name') in ('form_id', 'post_id', 'queried_id')}
            out.append({'name': n.attrs.get('name'), 'hidden': hidden, 'fields': fields})
    # de-dupe by (name, field names)
    uniq, seen = [], set()
    for f in out:
        k = (f['name'], tuple(x['name'] for x in f['fields']))
        if k not in seen:
            seen.add(k)
            uniq.append(f)
    return uniq


def jsonld_from(html):
    out = []
    for m in re.finditer(r'<script[^>]*type=["\']application/ld\+json["\'][^>]*>(.*?)</script>', html, re.S | re.I):
        raw = m.group(1).strip()
        try:
            out.append(json.loads(raw))
        except Exception:
            out.append({'_unparsed': raw[:5000]})
    return out


def meta_from(root):
    m = {}
    for n in root.walk():
        if n.tag == 'meta':
            k = n.attrs.get('name') or n.attrs.get('property')
            if k and n.attrs.get('content') is not None and (k.startswith(('og:', 'twitter:', 'article:')) or k in ('description', 'robots', 'keywords', 'author', 'geo.region', 'geo.placename', 'geo.position', 'ICBM')):
                m.setdefault(k, n.attrs['content'])
        elif n.tag == 'link' and n.attrs.get('rel') in ('canonical', 'prev', 'next'):
            m['link:' + n.attrs['rel']] = n.attrs.get('href')
        elif n.tag == 'body':
            break
    return m


def yaml_val(v):
    if v is None:
        return 'null'
    if isinstance(v, bool):
        return 'true' if v else 'false'
    if isinstance(v, (int, float)):
        return str(v)
    if isinstance(v, (list, dict)):
        return json.dumps(v, ensure_ascii=False)
    return json.dumps(str(v), ensure_ascii=False)


def classify(path, item, body_cls):
    seg = [s for s in path.split('/') if s]
    t = (item or {}).get('type')
    if path == '/':
        return 'home'
    if t == 'post' or 'single-post' in body_cls:
        return 'blog-post'
    if t == 'tribe_events' or (seg and seg[0] == 'event'):
        return 'event'
    if seg and seg[0] in ('category', 'tag', 'author', 'authors') or 'archive' in body_cls:
        return 'archive'
    return 'page'


def out_path(path):
    p = path.strip('/')
    return (p or 'index')


def main():
    crawl = json.load(open(os.path.join(DATA, 'live-crawl.json')))
    inv = json.load(open(os.path.join(DATA, 'inventory.json')))
    by_link = {}
    for it in inv['items']:
        if it.get('status') == 'publish' and it.get('link'):
            by_link[urlparse(it['link']).path.rstrip('/') + '/'] = it
    index, images_used = [], {}
    n_ok = 0
    for pg in crawl['pages']:
        url = pg['url']
        path = urlparse(url).path or '/'
        row = {'url': url, 'path': path, 'status': pg.get('status'), 'final_url': pg.get('final_url'), 'sitemap': pg.get('sitemap')}
        item = by_link.get(path.rstrip('/') + '/')
        if item:
            row.update({'wp_id': item['id'], 'wp_type': item['type'], 'wp_parent': item.get('parent'), 'modified': item.get('modified'), 'published': item.get('date')})
        f = pg.get('file')
        fp = os.path.join(RAW, f) if f else None
        if pg.get('status') != 200 or not fp or not os.path.exists(fp) or (pg.get('final_url') and pg['final_url'].rstrip('/') != url.rstrip('/')):
            index.append(row)
            continue
        html = open(fp, encoding='utf-8', errors='replace').read()
        root = parse(html)
        body = first(root, lambda n: n.tag == 'body')
        body_cls = ' '.join(body.cls()) if body else ''
        meta = meta_from(root)
        title_n = first(root, lambda n: n.tag == 'title')
        title = title_n.text() if title_n else ''
        mainn = find_main(root)
        md = MD(url)
        body_md = md.block(mainn)
        body_md = re.sub(r'\n{3,}', '\n\n', body_md).strip()
        h1s = [n.text() for n in (body.walk() if body else []) if n.tag == 'h1']
        faqs = faqs_from(root)
        kind = classify(path, item, body_cls)
        words = len(re.findall(r'\w+', re.sub(r'!\[[^\]]*\]\([^)]*\)|\]\([^)]*\)', ' ', body_md)))
        schema = jsonld_from(html)
        schema_types = []
        for s in schema:
            for g in (s.get('@graph') if isinstance(s, dict) and '@graph' in s else [s]) if isinstance(s, dict) else (s if isinstance(s, list) else []):
                if isinstance(g, dict):
                    tt = g.get('@type')
                    schema_types += tt if isinstance(tt, list) else [tt]
        schema_types = sorted({str(t) for t in schema_types if t})
        im = (item or {}).get('meta', {})
        fm = collections.OrderedDict()
        fm['url'] = path
        fm['type'] = kind
        fm['title'] = (item or {}).get('title') or (h1s[0] if h1s else title)
        fm['h1'] = h1s[0] if h1s else None
        fm['seo_title'] = title
        fm['seo_description'] = meta.get('description')
        fm['canonical'] = localize(meta.get('link:canonical') or '') or None
        fm['robots'] = meta.get('robots')
        fm['og_title'] = meta.get('og:title')
        fm['og_description'] = meta.get('og:description')
        fm['og_image'] = meta.get('og:image')
        fm['focus_keyword'] = im.get('_yoast_wpseo_focuskw') or None
        fm['wp_id'] = (item or {}).get('id')
        fm['wp_type'] = (item or {}).get('type')
        fm['wp_parent_id'] = (item or {}).get('parent') or None
        fm['published'] = (item or {}).get('date')
        fm['modified'] = (item or {}).get('modified') or meta.get('article:modified_time')
        if kind == 'blog-post':
            fm['categories'] = [t['name'] for t in (item or {}).get('terms', []) if t.get('domain') == 'category']
            fm['tags'] = [t['name'] for t in (item or {}).get('terms', []) if t.get('domain') == 'post_tag']
            fm['author'] = meta.get('author')
        fm['schema_types'] = schema_types
        fm['word_count'] = words
        fm['faq_count'] = len([q for q in faqs if not q['in_global_faq_template']])
        fm['in_sitemap'] = bool(pg.get('sitemap'))
        rel = out_path(path)
        dst = os.path.join(OUT, rel + '.md')
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        with open(dst, 'w', encoding='utf-8') as o:
            o.write('---\n' + ''.join('%s: %s\n' % (k, yaml_val(v)) for k, v in fm.items()) + '---\n\n' + body_md + '\n')
            page_faqs = [q for q in faqs if not q['in_global_faq_template']]
            if page_faqs:
                o.write('\n\n## FAQs (extracted)\n\n' + '\n\n'.join('### %s\n\n%s' % (q['q'], q['a']) for q in page_faqs) + '\n')
        side = {'url': url, 'meta': meta, 'title_tag': title, 'h1': h1s, 'body_class': body_cls, 'elementor_templates': re.findall(r'data-elementor-type="([^"]+)" data-elementor-id="(\d+)"', html),
                'widgets': widget_summary(mainn), 'schema': schema, 'faqs': faqs, 'forms': forms_from(root, url), 'images': md.images, 'links': md.links,
                'wp_meta_seo': {k: v for k, v in im.items() if k.startswith(('_yoast_wpseo', '_metasync', 'metasync', 'rank_math', '_aioseo'))}}
        json.dump(side, open(os.path.join(OUT, rel + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        for i in md.images:
            e = images_used.setdefault(i['src'], {'alts': [], 'pages': []})
            if i['alt'] and i['alt'] not in e['alts']:
                e['alts'].append(i['alt'])
            if path not in e['pages'] and len(e['pages']) < 25:
                e['pages'].append(path)
        if meta.get('og:image'):
            images_used.setdefault(meta['og:image'], {'alts': [], 'pages': []})['og'] = True
        row.update({'type': kind, 'title': fm['title'], 'h1': fm['h1'], 'seo_title': title, 'seo_description': meta.get('description'), 'canonical': fm['canonical'], 'robots': meta.get('robots'),
                    'schema_types': schema_types, 'word_count': words, 'faq_count': fm['faq_count'], 'images': len(md.images), 'content_file': 'migration/content/' + rel + '.md'})
        index.append(row)
        n_ok += 1
    json.dump(index, open(os.path.join(DATA, 'content-index.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump(images_used, open(os.path.join(DATA, 'images-used.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('pages extracted', n_ok, 'of', len(crawl['pages']), '| images referenced', len(images_used))


if __name__ == '__main__':
    main()
