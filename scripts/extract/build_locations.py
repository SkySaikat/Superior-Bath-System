#!/usr/bin/env python3
"""Build content/_data/locations.json, the canonical service-area dataset.

Inputs : content/_data/page-classes.json (which pages exist, and which are city/county hubs)
Output : content/_data/locations.json (read by lib/locations.ts)

Geography (county, city vs town) is curated below from public references
(Wikipedia place summaries). Anything not verified is left as county=None and
lands in the "outlying" region. URLs never change: `path` is the existing page.

Run:  python3 scripts/extract/build_locations.py
"""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
CLASSES = json.loads((ROOT / 'content/_data/page-classes.json').read_text())

# slug -> (display name, county or None, incorporated "city"? else "town")
# Counties themselves are handled separately below.
PLACES = {
    'anderson': ('Anderson', 'Madison', 'city'),
    'avon': ('Avon', 'Hendricks', 'town'),
    'beech-grove': ('Beech Grove', 'Marion', 'city'),
    'bloomington': ('Bloomington', 'Monroe', 'city'),
    'boggstown': ('Boggstown', 'Shelby', 'town'),
    'brownsburg': ('Brownsburg', 'Hendricks', 'town'),
    'camby': ('Camby', 'Marion', 'town'),
    'carmel': ('Carmel', 'Hamilton', 'city'),
    'cicero': ('Cicero', 'Hamilton', 'town'),
    'clayton': ('Clayton', 'Hendricks', 'town'),
    'clermont': ('Clermont', 'Marion', 'town'),
    'cloverdale': ('Cloverdale', 'Putnam', 'town'),
    'coatesville': ('Coatesville', 'Hendricks', 'town'),
    'columbus': ('Columbus', 'Bartholomew', 'city'),
    'country-club-heights': ('Country Club Heights', 'Madison', 'town'),
    'daleville': ('Daleville', 'Delaware', 'town'),
    'danville': ('Danville', 'Hendricks', 'town'),
    'edinburgh': ('Edinburgh', 'Johnson', 'town'),
    'fairland': ('Fairland', 'Shelby', 'town'),
    'fishers': ('Fishers', 'Hamilton', 'city'),
    'fortville': ('Fortville', 'Hancock', 'town'),
    'fountaintown': ('Fountaintown', 'Shelby', 'town'),
    'franklin': ('Franklin', 'Johnson', 'city'),
    'frankton': ('Frankton', 'Madison', 'town'),
    'friendswood': ('Friendswood', 'Hendricks', 'town'),
    'greencastle': ('Greencastle', 'Putnam', 'city'),
    'greenfield': ('Greenfield', 'Hancock', 'city'),
    'greensburg': ('Greensburg', 'Decatur', 'city'),
    'greenwood': ('Greenwood', 'Johnson', 'city'),
    'homecroft': ('Homecroft', 'Marion', 'town'),
    'ingalls': ('Ingalls', 'Madison', 'town'),
    'jamestown': ('Jamestown', 'Boone', 'town'),
    'kirklin': ('Kirklin', 'Clinton', 'town'),
    'lafayette': ('Lafayette', 'Tippecanoe', 'city'),
    'lapel': ('Lapel', 'Madison', 'town'),
    'lawrence': ('Lawrence', 'Marion', 'city'),
    'lebanon': ('Lebanon', 'Boone', 'city'),
    'little-point': ('Little Point', 'Morgan', 'town'),
    'lizton': ('Lizton', 'Hendricks', 'town'),
    'markleville': ('Markleville', 'Madison', 'town'),
    'martinsville': ('Martinsville', 'Morgan', 'city'),
    'maxwell': ('Maxwell', 'Hancock', 'town'),
    'mccordsville': ('McCordsville', 'Hancock', 'town'),
    # Four unincorporated Mechanicsburgs exist in Indiana (Boone, Clay, Henry, Decatur): unknown which. Flagged.
    'mechanicsburg': ('Mechanicsburg', None, 'town'),
    'meridian-hills': ('Meridian Hills', 'Marion', 'town'),
    'middletown': ('Middletown', 'Henry', 'town'),
    'monrovia': ('Monrovia', 'Morgan', 'town'),
    'mooresville': ('Mooresville', 'Morgan', 'town'),
    'morristown': ('Morristown', 'Shelby', 'town'),
    'new-palestine': ('New Palestine', 'Hancock', 'town'),
    'noblesville': ('Noblesville', 'Hamilton', 'city'),
    'north-salem': ('North Salem', 'Hendricks', 'town'),
    'pendleton': ('Pendleton', 'Madison', 'town'),
    'pittsboro': ('Pittsboro', 'Hendricks', 'town'),
    'plainfield': ('Plainfield', 'Hendricks', 'town'),
    'providence': ('Providence', 'Johnson', 'town'),
    'rocklane': ('Rocklane', 'Johnson', 'town'),
    'shelbyville': ('Shelbyville', 'Shelby', 'city'),
    'sheridan': ('Sheridan', 'Hamilton', 'town'),
    'smith-valley': ('Smith Valley', 'Johnson', 'town'),
    'southport': ('Southport', 'Marion', 'city'),
    'speedway': ('Speedway', 'Marion', 'town'),
    'springtown': ('Springtown', 'Hendricks', 'town'),
    'stilesville': ('Stilesville', 'Hendricks', 'town'),
    'terhune': ('Terhune', 'Boone', 'town'),
    'ulen': ('Ulen', 'Boone', 'town'),
    'warren-park': ('Warren Park', 'Marion', 'town'),
    'westfield': ('Westfield', 'Hamilton', 'city'),
    'westport': ('Westport', 'Decatur', 'town'),
    'whiteland': ('Whiteland', 'Johnson', 'town'),
    'zionsville': ('Zionsville', 'Boone', 'town'),
}

# County hubs that exist as pages.
COUNTY_HUBS = {'hamilton-county': 'Hamilton', 'hendricks-county': 'Hendricks', 'marion-county': 'Marion', 'morgan-county': 'Morgan'}
# Counties named on the old service-areas page that have no hub page.
COUNTIES_NO_HUB = ['Boone', 'Hancock', 'Henry', 'Howard', 'Johnson', 'Madison', 'Rush', 'Shelby', 'Tipton']

REGION_OF_COUNTY = {
    'Hamilton': 'north', 'Boone': 'north', 'Tipton': 'north', 'Clinton': 'north', 'Howard': 'north',
    'Marion': 'central',
    'Hendricks': 'west', 'Morgan': 'west', 'Putnam': 'west',
    'Johnson': 'south', 'Shelby': 'south', 'Bartholomew': 'south', 'Decatur': 'south',
    'Hancock': 'east', 'Madison': 'east', 'Henry': 'east', 'Rush': 'east', 'Delaware': 'east',
    'Tippecanoe': 'outlying', 'Monroe': 'outlying',
}

# Flat service-specific county landing pages (not hubs). Kept as extra data, never used as the county's main link.
EXTRA_PAGES = {
    'boone-county': [('Bathroom remodeling in Boone County', '/bathroom-remodeling-boone-county-in/'), ('Replacement bathtubs in Boone County', '/boone-county-in-replacement-bathtubs/')],
    'hancock-county': [('Acrylic showers in Hancock County', '/acrylic-showers-hancock-county-in/')],
    'johnson-county': [('Replacement bathtubs in Johnson County', '/replacement-bathtubs-johnson-county-in/')],
    'madison-county': [('Shower surrounds in Madison County', '/shower-surrounds-madison-county-in/')],
}

# Largest / best-known cities, used for the "Major cities" chips.
POPULAR = ['indianapolis', 'carmel', 'fishers', 'noblesville', 'greenwood', 'anderson', 'westfield', 'zionsville', 'avon', 'brownsburg', 'plainfield', 'greenfield']


def child_services(slug):
    out = []
    for p, cls in CLASSES.items():
        parts = p.strip('/').split('/')
        if cls == 'city-service' and len(parts) == 2 and parts[0] == slug:
            out.append(parts[1])
    return sorted(out)


def main():
    hubs = sorted(p.strip('/') for p, c in CLASSES.items() if c == 'city-hub')
    # Slugs that are hubs but not real places (service pages with children, contact page).
    ignore = {'contact-us', 'tub-to-shower-conversion', 'shower-remodel'}
    hubs = [h for h in hubs if h not in ignore]
    missing = [h for h in hubs if h not in PLACES and h not in COUNTY_HUBS]
    if missing:
        raise SystemExit('Unmapped hubs (add geography): %s' % missing)

    locs = []
    for slug, (name, county, kind) in PLACES.items():
        has = ('/%s/' % slug) in CLASSES
        locs.append({
            'slug': slug, 'name': name, 'displayName': name + ', IN', 'type': kind, 'county': county,
            'region': REGION_OF_COUNTY.get(county, 'outlying') if county else 'outlying',
            'path': '/%s/' % slug if has else None, 'services': child_services(slug), 'hasHub': has,
        })
    for slug, county in COUNTY_HUBS.items():
        locs.append({
            'slug': slug, 'name': county + ' County', 'displayName': county + ' County, IN', 'type': 'county', 'county': county,
            'region': REGION_OF_COUNTY[county], 'path': '/%s/' % slug, 'services': child_services(slug), 'hasHub': True,
        })
    for county in COUNTIES_NO_HUB:
        slug = county.lower() + '-county'
        loc = {
            'slug': slug, 'name': county + ' County', 'displayName': county + ' County, IN', 'type': 'county', 'county': county,
            'region': REGION_OF_COUNTY[county], 'path': None, 'services': [], 'hasHub': False,
        }
        if slug in EXTRA_PAGES:
            loc['extraPages'] = [{'label': l, 'path': p} for l, p in EXTRA_PAGES[slug]]
        locs.append(loc)
    # Indianapolis has no hub of its own; it is the Marion County seat, so link to that hub.
    locs.append({
        'slug': 'indianapolis', 'name': 'Indianapolis', 'displayName': 'Indianapolis, IN', 'type': 'city', 'county': 'Marion',
        'region': 'central', 'path': '/marion-county/', 'services': [], 'hasHub': False,
        'extraPages': [{'label': 'Accessible bathrooms in Indianapolis', 'path': '/accessible-bathroom-indianapolis-in/'}],
    })
    for l in locs:
        l['popular'] = l['slug'] in POPULAR
    locs.sort(key=lambda l: l['name'])
    for p in POPULAR:
        assert any(l['slug'] == p for l in locs), p
    (ROOT / 'content/_data/locations.json').write_text(json.dumps(locs, indent=1, ensure_ascii=False) + '\n')
    print('wrote %d locations (%d with a hub page)' % (len(locs), sum(1 for l in locs if l['hasHub'])))


if __name__ == '__main__':
    main()
