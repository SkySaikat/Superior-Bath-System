/**
 * Canonical service-area dataset (content/_data/locations.json, built by
 * scripts/extract/build_locations.py). Pure data + helpers: no fs, so it is safe
 * to import from server AND client components.
 *
 * Helpers for other components:
 *   getLocations()              -> Location[]  every area, A-Z by name
 *   getLocationBySlug('avon')   -> Location | undefined   (slug = URL slug, e.g. 'hamilton-county')
 *   getLocationByPath('/avon/') -> Location | undefined
 *   groupedLocations()          -> { region, locations }[]  grouped by region in display order
 *                                  (cities/towns A-Z first, then counties)
 *   popularLocations(n?)        -> major cities, A-Z (use for city chips; each links to a hub)
 *   locationsForService(slug)   -> areas that have a real /{area}/{service}/ page
 *   formatLocation(x)           -> 'Carmel, IN' / 'Hamilton County, IN'. Accepts a Location,
 *                                  a slug ('carmel') or any raw name ('Carmel, IN, USA'); always
 *                                  returns the one consistent "City, IN" form.
 *   cleanName(raw)              -> 'Carmel' from 'Carmel, IN, USA' / 'Clarksville, IN 46060, USA'
 *   serviceLabel(slug)          -> human label for a city-service slug
 *   REGIONS                     -> region metadata (id, label, blurb)
 *
 * Location fields: slug, name ('Carmel'), displayName ('Carmel, IN'), type city|town|county,
 * county (null if unverified), region, path (page to link, null = no page), services
 * (child-page slugs under /{slug}/), hasHub (path is the area's own hub page),
 * popular, extraPages (flat service-specific landing pages, optional).
 */
import data from '@/content/_data/locations.json';

export type LocationType = 'city' | 'town' | 'county';
export type RegionId = 'north' | 'central' | 'west' | 'south' | 'east' | 'outlying';
export type Location = {
  slug: string; name: string; displayName: string; type: LocationType; county: string | null;
  region: RegionId; path: string | null; services: string[]; hasHub: boolean; popular: boolean;
  extraPages?: { label: string; path: string }[];
};

export const REGIONS: { id: RegionId; label: string; blurb: string }[] = [
  { id: 'north', label: 'North', blurb: 'Hamilton, Boone, Clinton, Tipton and Howard counties' },
  { id: 'central', label: 'Central', blurb: 'Indianapolis and Marion County' },
  { id: 'west', label: 'West', blurb: 'Hendricks, Morgan and Putnam counties' },
  { id: 'south', label: 'South', blurb: 'Johnson, Shelby, Bartholomew and Decatur counties' },
  { id: 'east', label: 'East', blurb: 'Hancock, Madison, Henry, Delaware and Rush counties' },
  { id: 'outlying', label: 'Outlying', blurb: 'Farther-out communities' },
];

const SERVICE_LABELS: Record<string, string> = {
  'replacement-bathtubs': 'Replacement bathtubs',
  'replacement-showers': 'Replacement showers',
  'walk-in-bathtubs': 'Walk-in bathtubs',
  'bath-conversions': 'Bath conversions',
  'new-bathtubs': 'New bathtubs',
  'accessible-bathroom-remodel': 'Accessible bathrooms',
  'shower-remodel': 'Shower remodel',
  'shower-doors': 'Shower doors',
  'shower-enclosures': 'Shower enclosures',
  'shower-surrounds': 'Shower surrounds',
  'bath-surrounds': 'Bath surrounds',
  'bathroom-renovation': 'Bathroom renovation',
  'one-day-bath': 'One-day baths',
  'one-day-baths': 'One-day baths',
  'tub-to-shower-conversion': 'Tub-to-shower conversion',
  'shower-to-tub-conversion': 'Shower-to-tub conversion',
  'bath-installation': 'Bath installation',
};

const all = (data as Location[]).slice().sort((a, b) => a.name.localeCompare(b.name));

export function getLocations(): Location[] { return all; }
export function getLocationBySlug(slug: string): Location | undefined { return all.find((l) => l.slug === slug); }
export function getLocationByPath(path: string): Location | undefined { return all.find((l) => l.path === path); }

export function cleanName(raw: string): string {
  return raw.replace(/,?\s*(IN|Indiana)\b.*$/i, '').replace(/,?\s*USA$/i, '').trim();
}

export function formatLocation(x: Location | string): string {
  if (typeof x !== 'string') return x.displayName;
  const bySlug = getLocationBySlug(x);
  if (bySlug) return bySlug.displayName;
  const n = cleanName(x);
  const byName = all.find((l) => l.name.toLowerCase() === n.toLowerCase());
  return byName ? byName.displayName : `${n}, IN`;
}

export function groupedLocations(): { region: (typeof REGIONS)[number]; locations: Location[] }[] {
  return REGIONS.map((region) => {
    const locations = all.filter((l) => l.region === region.id);
    // Cities and towns first, counties last; each group A-Z.
    locations.sort((a, b) => Number(a.type === 'county') - Number(b.type === 'county') || a.name.localeCompare(b.name));
    return { region, locations };
  }).filter((g) => g.locations.length);
}

export function popularLocations(n?: number): Location[] {
  const list = all.filter((l) => l.popular);
  return typeof n === 'number' ? list.slice(0, n) : list;
}

export function locationsForService(service: string): Location[] {
  return all.filter((l) => l.hasHub && l.services.includes(service));
}

export function serviceLabel(slug: string): string {
  return SERVICE_LABELS[slug] || slug.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
}
