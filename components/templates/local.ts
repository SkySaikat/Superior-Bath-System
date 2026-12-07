import { cityHubs, childrenOf, classOf, getPage, hashStr, readData, titleCase, type FAQ, type Page } from '@/lib/content';
import { SITE } from '@/lib/site';
import { getLocationBySlug, getLocations } from '@/lib/locations';

export type City = { slug: string; name: string; path: string };

const NOT_CITIES = new Set(['/contact-us/', '/tub-to-shower-conversion/']);
/** City hubs plus hub-like pages (such as /carmel/ and /fishers/) that have fewer than three service children. */
export function hubList(): City[] {
  const base = cityHubs();
  const have = new Set(base.map((h) => h.path));
  const extra = Object.entries(readData<Record<string, string>>('page-classes'))
    .filter(([p, c]) => c === 'city-hub' && !have.has(p) && !NOT_CITIES.has(p) && getPage(p))
    .map(([p]) => { const slug = p.replace(/\//g, ''); return { slug, name: titleCase(slug), path: p }; });
  return [...base, ...extra].sort((a, b) => a.name.localeCompare(b.name));
}
export const isHubPath = (p: string) => hubList().some((h) => h.path === p);

/** City (or county) that a page is about, from its URL. Handles /{city}/..., /{city}/{service}/ and flat local landers like /avon-bath-renovation/. */
export function cityFor(page: Page): City | null {
  const segs = page.path.split('/').filter(Boolean);
  const hubs = hubList();
  const cls = classOf(page.path);
  if (cls === 'city-hub' || cls === 'city-service' || isHubPath(page.path)) return hubs.find((h) => h.slug === segs[0]) || null;
  if (segs.length !== 1) return null;
  const parts = segs[0].split('-');
  let best: City | null = null;
  for (const h of hubs) {
    const hp = h.slug.split('-');
    for (let i = 0; i + hp.length <= parts.length; i++) {
      if (hp.every((w, k) => parts[i + k] === w) && (!best || hp.length > best.slug.split('-').length)) best = h;
    }
  }
  return best;
}

/** "Shower Replacement in Avon" -> "Shower Replacement" */
export function serviceNameOf(page: Page, city: City | null): string {
  // "in" must be a separate word: "Walk-In Bathtubs" must not be cut to "Walk".
  // drop marketing subtitles first: "Acrylic Showers in Noblesville, IN: Durable Bath Upgrades"
  let t = page.fm.title.replace(/:\s+[^:]+$/, '').replace(/(\s*[,–|]\s*|\s+-\s+|\s+)in\s+[^,]+(,\s*IN)?$/i, '').trim();
  if (city) {
    const c = city.name.replace(/ County$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    t = t.replace(new RegExp(`\\s*(in\\s+)?${c}(\\s+County)?(,\\s*IN)?$`, 'i'), '').trim();
    t = t.replace(new RegExp(`^${c}(\\s+County)?(,\\s*IN)?\\s+`, 'i'), '').trim();
  }
  return t || page.fm.title;
}

/** Other communities we serve. No geographic ordering is implied: it is a stable, per-page selection. */
export function otherAreas(exclude: string, n = 10): City[] {
  const key = exclude.split('/')[0];
  const me = getLocationBySlug(key) || getLocations().find((l) => key.startsWith(l.slug));
  if (me) {
    const near = getLocations().filter((l) => l.region === me.region && l.slug !== me.slug && l.path && l.type !== 'county').map((l) => ({ slug: l.slug, name: l.displayName || l.name, path: l.path as string }));
    if (near.length >= 4) { const o = hashStr(exclude) % near.length; return [...near.slice(o), ...near.slice(0, o)].slice(0, n); }
  }
  const all = cityHubs().filter((c) => c.slug !== exclude);
  if (!all.length) return [];
  const start = hashStr(exclude) % all.length;
  return Array.from({ length: Math.min(n, all.length) }, (_, i) => all[(start + i * 7) % all.length]);
}

type Topic = { kind: 'shower' | 'tub' | 'conversion' | 'access' | 'general'; steps: string[]; ask: string[] };

const SHOWER: Topic = {
  kind: 'shower',
  steps: [
    'Decide between a walk-in layout and a tub-and-shower layout.',
    'Measure the current footprint and note where the plumbing and drain sit.',
    'Think about entry height, seating and grab bars for everyday comfort.',
    'Pick wall surfaces and colors that are easy to keep clean.',
    'Choose the valve, showerhead and glass or curtain you want to live with.',
    'Decide how much storage, such as niches and shelves, you would like.',
  ],
  ask: ['How are waterproofing and drainage handled?', 'What does the warranty cover?', 'Which surfaces and finishes can I choose from?', 'How is the work area protected during installation?'],
};
const TUB: Topic = {
  kind: 'tub',
  steps: [
    'Confirm the tub size that fits the existing alcove.',
    'Choose soaking depth, seat shape and surface texture.',
    'Match the wall surround and colors to the rest of the room.',
    'Plan faucet, drain and accessory finishes together.',
    'Note any access needs, such as a lower step-over or a grab bar.',
    'Decide whether you want to update the vanity or floor at the same time.',
  ],
  ask: ['How is the old tub removed and the area protected?', 'What does the warranty cover?', 'Which colors and patterns are available?', 'What is the installation process from start to finish?'],
};
const CONVERSION: Topic = {
  kind: 'conversion',
  steps: [
    'Decide whether you want a tub, a shower or a combination going forward.',
    'Check how much floor and wall space the new layout can use.',
    'Plan for door or step-over height that suits everyone who uses the bath.',
    'Choose wall surfaces, colors and a drain position that suit the new layout.',
    'Pick fixtures and storage together so they work as one design.',
    'Think about whether a seat or grab bars would help now or later.',
  ],
  ask: ['Does the plumbing need to be moved?', 'What does the warranty cover?', 'Which surfaces and fixtures can I choose from?', 'What does a typical installation day look like?'],
};
const ACCESS: Topic = {
  kind: 'access',
  steps: [
    'List who will use the bath and any mobility or balance needs.',
    'Consider a low step-over or barrier-free entry.',
    'Plan seating, grab bars and a handheld shower or faucet within easy reach.',
    'Choose slip-resistant surfaces and clear floor space.',
    'Think about lighting and storage that can be reached without stretching.',
    'Look at the whole room so the new bath works with the doorway and vanity.',
  ],
  ask: ['Which accessibility features can be added?', 'How are comfort and safety handled in the design?', 'What does the warranty cover?', 'How long will the bathroom be out of use?'],
};
const GENERAL: Topic = {
  kind: 'general',
  steps: [
    'Write down what you like and dislike about your current bathroom.',
    'Measure the room and note where plumbing and electrical sit.',
    'Collect a few photos of colors, tile or fixtures you like.',
    'Decide which pieces matter most: shower, tub, vanity, floor.',
    'Think about daily use, storage and ease of cleaning.',
    'Ask about financing so you can plan around a monthly payment.',
  ],
  ask: ['What does the estimate include?', 'What does the warranty cover?', 'How is the work area protected?', 'What choices do I have for colors and finishes?'],
};

export function topicFor(name: string, slug = ''): Topic {
  const s = (name + ' ' + slug).toLowerCase();
  if (/accessib|walk-in tub|walk in tub|walk-in-bath|therapeutic/.test(s)) return ACCESS;
  if (/conversion|tub[- ]to|shower[- ]to/.test(s)) return CONVERSION;
  if (/shower|enclosure|pan\b|surround/.test(s) && !/tub/.test(s)) return SHOWER;
  if (/tub|bath/.test(s) && !/remodel|renovation|tile/.test(s)) return TUB;
  return GENERAL;
}

/** Rotate a list by a per-page offset so neighbouring pages do not read identically. */
export function rotate<T>(list: T[], key: string, take = list.length): T[] {
  if (!list.length) return list;
  const o = hashStr(key) % list.length;
  return [...list.slice(o), ...list.slice(0, o)].slice(0, take);
}

export function cityServices(city: City) {
  return childrenOf(city.path);
}

export function localFaqs(city: City, serviceName: string | null, available: Page[]): FAQ[] {
  const names = available.map((p) => p.fm.title.replace(/\s+in\s+.*$/i, '')).filter(Boolean);
  const list = names.length ? names.slice(0, 6).join(', ').replace(/, ([^,]*)$/, ', and $1') : 'replacement bathtubs, replacement showers, bath conversions, walk-in bathtubs and accessible bathrooms';
  const base: FAQ[] = [
    { q: `Does Superior Bath System serve ${city.name}?`, a: `Yes. We serve ${city.name} and communities across Central Indiana. Call ${SITE.phone} or send a quote request and we will confirm details for your address.` },
    { q: `Which bathroom services are available in ${city.name}?`, a: `Services listed for ${city.name} include ${list}. Not sure which fits? Call ${SITE.phone} and we will talk it through.` },
    { q: `How do I get a free quote in ${city.name}?`, a: `Call ${SITE.phone} or use the quote form on this page. We offer free, no-pressure estimates.` },
    { q: 'Where is the Superior Bath System showroom?', a: `We are at ${SITE.address.street}, ${SITE.address.city}, ${SITE.address.region} ${SITE.address.zip}. Hours: ${SITE.hours}.` },
  ];
  if (serviceName) base.splice(1, 0, { q: `What should I decide before a ${serviceName.toLowerCase()} project?`, a: `It helps to know what you want to change, how the space is used each day, which colors and finishes you like, and whether you want to use financing. Bring photos or measurements if you have them and we will help with the rest.` });
  return base;
}

export const slugName = titleCase;
