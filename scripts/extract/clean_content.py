"""Cleanup pass (docs/06): migration/content -> content/pages.

Removes template chrome that the Next.js components replace, normalises links/phones/images,
rewrites internal links that point at redirect sources, and adds hero_subtitle, summary, faqs
and hero_image to the front matter. Also copies datasets into content/_data.

Usage: python3 -I scripts/extract/clean_content.py
"""
import json, os, re, shutil, collections

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'migration', 'content')
OUT = os.path.join(ROOT, 'content', 'pages')
DATA = os.path.join(ROOT, 'migration', 'data')

redirects = {r['source']: r['destination'] for r in json.load(open(os.path.join(DATA, 'redirects.json')))}
BADGE = re.compile(r'Limited-Lifetime-Warranty|bbb-A-rated|Made-in-USA|Google-Reviews|yelp|facebook-reviews|homeadvisor', re.I)
CHROME_LINE = [
    re.compile(r"^Discover how your upcoming renovation", re.I),
    re.compile(r"^Greater Indy.s #1 Bathroom Remodeler", re.I),
    re.compile(r"^Sale Ending Soon", re.I),
    re.compile(r"^\[\s*(CALL NOW|Call Now|GET FREE QUOTE|Get Free Quote)[^\]]*\]\([^)]*\)\s*$", re.I),
    re.compile(r"^\[Home\]\(/\)\s*»"),
    re.compile(r"^\*\*?(GET FREE|Get started today)", re.I),
]
END_MARKERS = [re.compile(p, re.I) for p in (r'^We Come \**Highly Recommended', r'^GET \**FREE QUOTE', r'^#{2,4}\s*More to explore', r'^Get started today!?$', r'^#+\s*Other Bathroom Remodeling Services', r'^#+\s*Serving Greater Indianapolis')]
LINK_BULLET = re.compile(r'^\s*[-*]\s+\[[^\]]+\]\([^)]*\)\s*$')
GENERIC_OG = re.compile(r'Warranty|bbb|Made-in|logo|superior-bath-systems?\.png|favicon', re.I)


def split_fm(text):
    m = re.match(r'---\n(.*?)\n---\n\n?(.*)', text, re.S)
    return m.group(1), m.group(2)


def tel(m):
    digits = re.sub(r'\D', '', m.group(1))
    if len(digits) == 10:
        digits = '1' + digits
    return '(tel:+%s)' % digits


def fix_link(m):
    url = m.group(1)
    base = url.split('#')[0].split('?')[0]
    suffix = url[len(base):]
    if base.startswith('https://www.superiorbathsystem.com'):
        base = base[len('https://www.superiorbathsystem.com'):] or '/'
    if base.startswith('/') and not re.search(r'\.[a-z0-9]{2,5}$', base, re.I):
        if not base.endswith('/'):
            base += '/'
        seen = 0
        while base in redirects and seen < 5:
            base = redirects[base]
            seen += 1
    return '](' + base + suffix + ')'


def clean(body, title, is_landing):
    body = body.replace('https://www.superiorbathsystem.com/wp-content/', '/wp-content/')
    lines = body.split('\n')
    # drop duplicate "FAQs (extracted)" block, faqs go to front matter
    for i, l in enumerate(lines):
        if l.startswith('## FAQs (extracted)'):
            lines = lines[:i]
            break
    # hero chrome before the first H1
    h1 = next((i for i, l in enumerate(lines) if re.match(r'^# ', l)), None)
    hero_sub = ''
    if h1 is not None and h1 > 0:
        for l in lines[:h1]:
            s = l.strip()
            if s and not s.startswith(('[', '!', '#')) and s.lower() != (title or '').lower() and len(s) < 140 and not re.match(r'^(discover|greater indy|sale ending)', s, re.I):
                hero_sub = s
                break
        lines = lines[h1:]
    # end markers
    for i, l in enumerate(lines):
        if any(p.match(l.strip()) for p in END_MARKERS):
            lines = lines[:i]
            break
    # trailing link-only bullet runs (city list / other services)
    i = len(lines)
    while i > 0 and (not lines[i - 1].strip() or LINK_BULLET.match(lines[i - 1])):
        i -= 1
    tail_links = sum(1 for l in lines[i:] if LINK_BULLET.match(l))
    if tail_links >= 8:
        lines = lines[:i]
        while lines and (not lines[-1].strip() or (len(lines[-1]) < 70 and not lines[-1].startswith('#') is False and lines[-1].startswith('#'))):
            lines.pop()
    # post byline list (author / date / time icon-list) right after the H1
    meta = re.compile(r'^\s*-\s+(\[[^\]]*\]\(/(author|authors|\d{4})[^)]*\)|\[[A-Z][a-z]+ \d{1,2}, \d{4}\]\([^)]*\)|[A-Z][a-z]+ \d{1,2}, \d{4}|\d{1,2}:\d{2} (am|pm))\s*$')
    for i in range(1, min(len(lines), 14)):
        if meta.match(lines[i]):
            j = i
            while j < len(lines) and (meta.match(lines[j]) or not lines[j].strip()):
                j += 1
            lines = lines[:i] + lines[j:]
            break
    out = []
    for l in lines:
        s = l.strip()
        if any(p.match(s) for p in CHROME_LINE):
            continue
        if s.startswith('![') and BADGE.search(s):
            continue
        if s.startswith('[![') and BADGE.search(s):
            continue
        out.append(l)
    body = '\n'.join(out)
    body = re.sub(r'\]\(tel:([^)]*)\)', lambda m: '](tel:+%s)' % ((lambda d: ('1' + d) if len(d) == 10 else d)(re.sub(r'\D', '', m.group(1)))), body)
    body = re.sub(r'\]\(([^)\s]+)\)', fix_link, body)
    body = re.sub(r'^(#{1,6})[ \t]*\*\*(.+?)\*\*[ \t]*$', r'\1 \2', body, flags=re.M)
    body = re.sub(r'(?<=\S)\*\*(?=\[)', ' **', body)
    body = re.sub(r'\)\*\*(?=[A-Za-z0-9])', ') **', body)
    body = re.sub(r'\n{3,}', '\n\n', body).strip()
    # drop headings with no content right before another heading / end
    parts = body.split('\n')
    keep = []
    for idx, l in enumerate(parts):
        if l.startswith('## '):
            nxt = next((x for x in parts[idx + 1:] if x.strip()), '')
            if not nxt or re.match(r'^#{1,3} ', nxt):
                continue
        keep.append(l)
    return '\n'.join(keep).strip(), hero_sub


def summary_of(body):
    for para in re.split(r'\n\s*\n', body):
        p = para.strip()
        if not p or p.startswith(('#', '!', '-', '>', '|', '1.')):
            continue
        plain = re.sub(r'\[([^\]]+)\]\([^)]*\)', r'\1', p)
        plain = re.sub(r'[*_`]', '', plain).strip()
        if re.fullmatch(r'\[[^\]]+\]\([^)]*\)', p) or len(plain) < 70:
            continue
        out = ''
        for sent in re.split(r'(?<=[.!?])\s+', plain):
            if out and len(out) + len(sent) > 320:
                break
            out = (out + ' ' + sent).strip()
            if len(out) >= 150:
                break
        return out[:320]
    return ''


def main():
    if os.path.exists(OUT):
        shutil.rmtree(OUT)
    stats = collections.Counter()
    drops = []
    for root, _, files in os.walk(SRC):
        for f in files:
            if not f.endswith('.md'):
                continue
            p = os.path.join(root, f)
            rel = os.path.relpath(p, SRC)
            fm, body = split_fm(open(p, encoding='utf-8').read())
            side = json.load(open(p[:-3] + '.json', encoding='utf-8'))
            title = re.search(r'^title: (.*)$', fm, re.M)
            title = json.loads(title.group(1)) if title else ''
            typ = json.loads(re.search(r'^type: (.*)$', fm, re.M).group(1))
            urlp = json.loads(re.search(r'^url: (.*)$', fm, re.M).group(1))
            if urlp in redirects:
                continue  # retired URL: the new site redirects it instead of building it
            landing = urlp in ('/ads/', '/darwin-mailers/', '/get-quote/', '/get-free-quote/', '/events-quote/', '/one-day-bath-promotion/', '/price-calculator/', '/bathroom-remodel/')
            before = len(body.split())
            cleaned, hero_sub = clean(body, title, landing)
            after = len(cleaned.split())
            faqs = [{'q': q['q'], 'a': re.sub(r'\n{3,}', '\n\n', q['a'].replace('https://www.superiorbathsystem.com/wp-content/', '/wp-content/'))} for q in side.get('faqs', []) if not q.get('in_global_faq_template')]
            og = re.search(r'^og_image: (.*)$', fm, re.M)
            og = json.loads(og.group(1)) if og and og.group(1) != 'null' else ''
            hero = og.replace('https://www.superiorbathsystem.com', '') if og and not GENERIC_OG.search(og) else ''
            extra = 'hero_subtitle: %s\nhero_image: %s\nsummary: %s\nfaqs: %s\n' % (json.dumps(hero_sub, ensure_ascii=False), json.dumps(hero), json.dumps(summary_of(cleaned), ensure_ascii=False), json.dumps(faqs, ensure_ascii=False))
            dst = os.path.join(OUT, rel)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            open(dst, 'w', encoding='utf-8').write('---\n' + fm + '\n' + extra + '---\n\n' + cleaned + '\n')
            stats['pages'] += 1
            if before and after < before * 0.6:
                drops.append((urlp, before, after))
    print(dict(stats), 'pages losing >40% words:', len(drops))
    for d in sorted(drops, key=lambda x: x[1] - x[2], reverse=True)[:8]:
        print('  ', d)
    dd = os.path.join(ROOT, 'content', '_data')
    os.makedirs(dd, exist_ok=True)
    for n in ('reviews', 'events', 'before-after', 'menus', 'redirects', 'content-index', 'page-classes', 'media-manifest'):
        shutil.copy(os.path.join(DATA, n + '.json'), os.path.join(dd, n + '.json'))


if __name__ == '__main__':
    main()
