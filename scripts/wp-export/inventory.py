"""Build a JSON inventory of every item in the WordPress WXR export.
Usage: python3 -I scripts/wp-export/inventory.py <export.xml> <out_dir>
"""
import sys, json, collections, os
import xml.etree.ElementTree as ET

NS = {'wp': 'http://wordpress.org/export/1.2/', 'content': 'http://purl.org/rss/1.0/modules/content/',
      'excerpt': 'http://wordpress.org/export/1.2/excerpt/', 'dc': 'http://purl.org/dc/elements/1.1/'}
SKIP_META_VALUE = {'_elementor_data', '_elementor_css', '_elementor_page_assets', '_elementor_element_cache',
                   '_elementor_controls_usage', '_wp_attachment_metadata', '_elementor_page_settings'}

def t(el, path):
    return el.findtext(path, namespaces=NS) or ''

def main(src, out):
    os.makedirs(out, exist_ok=True)
    items, attachments, terms, authors = [], [], [], []
    site = {}
    for ev, el in ET.iterparse(src, events=('end',)):
        tag = el.tag
        if tag == 'item':
            meta = {}
            sizes = {}
            for m in el.findall('wp:postmeta', NS):
                k = t(m, 'wp:meta_key'); v = t(m, 'wp:meta_value')
                if k in SKIP_META_VALUE or len(v) > 2000:
                    sizes[k] = len(v)
                else:
                    meta[k] = v
            cats = [{'domain': c.get('domain'), 'slug': c.get('nicename'), 'name': c.text} for c in el.findall('category')]
            rec = {
                'id': int(t(el, 'wp:post_id') or 0), 'type': t(el, 'wp:post_type'), 'status': t(el, 'wp:status'),
                'title': el.findtext('title') or '', 'link': el.findtext('link') or '', 'slug': t(el, 'wp:post_name'),
                'parent': int(t(el, 'wp:post_parent') or 0), 'menu_order': int(t(el, 'wp:menu_order') or 0),
                'date': t(el, 'wp:post_date'), 'modified': t(el, 'wp:post_modified'),
                'author': el.findtext('dc:creator', namespaces=NS) or '',
                'excerpt': t(el, 'excerpt:encoded'), 'content_len': len(t(el, 'content:encoded')),
                'terms': cats, 'meta': meta, 'big_meta_sizes': sizes,
            }
            if rec['type'] == 'attachment':
                rec['url'] = t(el, 'wp:attachment_url')
                attachments.append(rec)
            elif rec['type'] != 'revision':
                items.append(rec)
            el.clear()
        elif tag == '{%s}category' % NS['wp'] or tag == '{%s}tag' % NS['wp'] or tag == '{%s}term' % NS['wp']:
            terms.append({c.tag.split('}')[-1]: (c.text or '') for c in el})
        elif tag == '{%s}author' % NS['wp']:
            authors.append({c.tag.split('}')[-1]: (c.text or '') for c in el})
        elif tag in ('title', 'link', 'description', 'language') and len(site) < 4 and tag not in site:
            site[tag] = el.text or ''
    json.dump({'site': site, 'authors': authors, 'terms': terms, 'items': items}, open(os.path.join(out, 'inventory.json'), 'w'), indent=1)
    json.dump(attachments, open(os.path.join(out, 'attachments.json'), 'w'), indent=1)
    c = collections.Counter((i['type'], i['status']) for i in items)
    print(site); print(len(attachments), 'attachments'); print(c.most_common())

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
