"""Second pass over the WXR export: structured datasets that are not page content.

Writes into <outdir> (migration/data):
  reviews.json        Site Reviews plugin reviews (name, rating, date, title, text) - emails / IPs dropped
  events.json         The Events Calendar events with venue
  before-after.json   BEAF before/after sliders
  menus.json          nav menus as trees
  snippets.json       llms_txt, custom_css, elementor_snippet, grw_feed raw content (tracking / embed code reference)
  old-slugs.json      _wp_old_slug values -> current URL (WordPress auto-redirects these)
  authors.json        display names only

Usage: python3 -I scripts/wp-export/extract_entities.py <export.xml> migration/data
The export is untrusted input: parsed as data only.
"""
import json, os, re, sys
import xml.etree.ElementTree as ET

NS = {'wp': 'http://wordpress.org/export/1.2/', 'content': 'http://purl.org/rss/1.0/modules/content/', 'excerpt': 'http://wordpress.org/export/1.2/excerpt/', 'dc': 'http://purl.org/dc/elements/1.1/'}


def t(el, path):
    x = el.find(path, NS)
    return (x.text or '') if x is not None else ''


def php_unserialize(s):
    """Minimal PHP unserialize (a, s, i, d, b, N) -> python."""
    b = s.encode('utf-8')
    pos = 0

    def read():
        nonlocal pos
        c = chr(b[pos])
        if c == 'N':
            pos += 2
            return None
        if c in 'idb':
            end = b.index(b';', pos)
            v = b[pos + 2:end].decode()
            pos = end + 1
            return int(v) if c == 'i' else (float(v) if c == 'd' else v == '1')
        if c == 's':
            colon = b.index(b':', pos + 2)
            n = int(b[pos + 2:colon])
            start = colon + 2
            v = b[start:start + n].decode('utf-8', 'replace')
            pos = start + n + 2
            return v
        if c == 'a':
            colon = b.index(b':', pos + 2)
            n = int(b[pos + 2:colon])
            pos = colon + 2
            d = {}
            for _ in range(n):
                k = read()
                d[k] = read()
            pos += 1
            return d
        raise ValueError('unsupported type ' + c)

    return read()


def strip_html(h):
    h = re.sub(r'<!--.*?-->', '', h or '', flags=re.S)
    h = re.sub(r'<(script|style)[^>]*>.*?</\1>', '', h, flags=re.S | re.I)
    h = re.sub(r'<br\s*/?>|</p>|</div>|</li>|</h[1-6]>', '\n', h, flags=re.I)
    h = re.sub(r'<[^>]+>', '', h)
    from html import unescape
    return re.sub(r'\n{3,}', '\n\n', re.sub(r'[ \t]+', ' ', unescape(h))).strip()


def main(xml_path, outdir):
    reviews, events, venues, bafg, menu_items, snippets, old_slugs, authors, terms = [], [], {}, [], [], [], [], [], {}
    attach = {}
    for ev, el in ET.iterparse(xml_path, events=('end',)):
        tag = el.tag
        if tag == '{%s}author' % NS['wp']:
            authors.append({'id': t(el, 'wp:author_id'), 'display_name': t(el, 'wp:author_display_name'), 'slug': t(el, 'wp:author_login') if '@' not in t(el, 'wp:author_login') else ''})
            el.clear()
        elif tag == '{%s}term' % NS['wp']:
            if t(el, 'wp:term_taxonomy') == 'nav_menu':
                terms[t(el, 'wp:term_slug')] = t(el, 'wp:term_name')
            el.clear()
        elif tag == 'item':
            pt, status = t(el, 'wp:post_type'), t(el, 'wp:status')
            meta = {}
            for pm in el.findall('wp:postmeta', NS):
                meta[t(pm, 'wp:meta_key')] = t(pm, 'wp:meta_value')
            base = {'id': int(t(el, 'wp:post_id') or 0), 'title': t(el, 'title'), 'status': status, 'date': t(el, 'wp:post_date'), 'link': t(el, 'link'), 'slug': t(el, 'wp:post_name')}
            content = t(el, 'content:encoded')
            if pt == 'attachment':
                attach[base['id']] = t(el, 'wp:attachment_url')
            elif pt == 'site-review':
                x = {}
                try:
                    x = php_unserialize(meta.get('_glsr_export', '')) or {}
                except Exception:
                    pass
                reviews.append({'id': base['id'], 'status': status, 'title': x.get('title') or base['title'], 'content': x.get('content') or strip_html(content), 'rating': int(x.get('rating') or 0),
                                'name': x.get('name') or '', 'date': x.get('date') or base['date'], 'is_approved': str(x.get('is_approved')) in ('1', 'True'), 'is_pinned': str(x.get('is_pinned')) in ('1', 'True'),
                                'is_verified': str(x.get('is_verified')) in ('1', 'True'), 'type': x.get('type'), 'response': x.get('response') or '', 'assigned_posts': x.get('assigned_posts') or ''})
            elif pt == 'tribe_events':
                events.append(dict(base, content_html=content, content_text=strip_html(content), start=meta.get('_EventStartDate'), end=meta.get('_EventEndDate'), start_utc=meta.get('_EventStartDateUTC'), end_utc=meta.get('_EventEndDateUTC'),
                                   timezone=meta.get('_EventTimezone'), all_day=meta.get('_EventAllDay') == 'yes', cost=meta.get('_EventCost'), event_url=meta.get('_EventURL'), venue_id=meta.get('_EventVenueID'), thumbnail_id=meta.get('_thumbnail_id'),
                                   seo_title=meta.get('_metasync_otto_title') or meta.get('_yoast_wpseo_title'), seo_description=meta.get('_metasync_otto_description') or meta.get('_yoast_wpseo_metadesc')))
            elif pt == 'tribe_venue':
                venues[str(base['id'])] = {'name': base['title'], 'address': meta.get('_VenueAddress'), 'city': meta.get('_VenueCity'), 'state': meta.get('_VenueState') or meta.get('_VenueStateProvince'), 'zip': meta.get('_VenueZip'), 'url': meta.get('_VenueURL')}
            elif pt == 'bafg':
                bafg.append(dict(base, before=meta.get('bafg_before_image'), after=meta.get('bafg_after_image'), before_label=meta.get('bafg_before_label'), after_label=meta.get('bafg_after_label'), orientation=meta.get('bafg_image_styles'), before_alt=meta.get('before_img_alt'), after_alt=meta.get('after_img_alt')))
            elif pt == 'nav_menu_item':
                menu = [c.get('nicename') for c in el.findall('category') if c.get('domain') == 'nav_menu']
                menu_items.append({'id': base['id'], 'menu': menu[0] if menu else None, 'order': int(t(el, 'wp:menu_order') or 0), 'title': base['title'], 'type': meta.get('_menu_item_type'), 'object': meta.get('_menu_item_object'),
                                   'object_id': meta.get('_menu_item_object_id'), 'parent': meta.get('_menu_item_menu_item_parent'), 'url': meta.get('_menu_item_url'), 'target': meta.get('_menu_item_target')})
            elif pt in ('llms_txt', 'custom_css', 'elementor_snippet', 'grw_feed', 'wp_global_styles'):
                snippets.append(dict(base, type=pt, content=content, code=meta.get('_elementor_code'), location=meta.get('_elementor_location'), priority=meta.get('_elementor_priority')))
            if meta.get('_wp_old_slug') and status == 'publish' and pt in ('page', 'post', 'tribe_events'):
                old_slugs.append({'old_slug': meta['_wp_old_slug'], 'current': base['link'], 'type': pt})
            el.clear()
    for e in events:
        e['venue'] = venues.get(str(e.pop('venue_id') or ''))
        e['image'] = attach.get(int(e.pop('thumbnail_id') or 0))
    # menus -> trees (page titles resolved later by build step via object_id)
    menus = {}
    for slug in sorted({m['menu'] for m in menu_items if m['menu']}):
        items = sorted([m for m in menu_items if m['menu'] == slug], key=lambda m: m['order'])
        menus[slug] = {'name': terms.get(slug, slug), 'items': items}
    dump = lambda name, obj: json.dump(obj, open(os.path.join(outdir, name), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    reviews.sort(key=lambda r: r['date'], reverse=True)
    dump('reviews.json', reviews)
    dump('events.json', sorted(events, key=lambda e: e['start'] or ''))
    dump('before-after.json', bafg)
    dump('menus.json', menus)
    dump('snippets.json', snippets)
    dump('old-slugs.json', old_slugs)
    dump('authors.json', authors)
    print('reviews', len(reviews), 'events', len(events), 'bafg', len(bafg), 'menus', {k: len(v['items']) for k, v in menus.items()}, 'snippets', len(snippets), 'old slugs', len(old_slugs))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
