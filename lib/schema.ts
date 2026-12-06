import { SITE } from './site';
import { reviews, type Page, type FAQ } from './content';

const abs = (p: string) => (p.startsWith('http') ? p : SITE.url + p);
type Obj = Record<string, unknown>;

export const BUSINESS_ID = SITE.url + '/#business';
export const WEBSITE_ID = SITE.url + '/#website';

export function businessNode(full = false): Obj {
  const base: Obj = { '@type': ['HomeAndConstructionBusiness', 'Organization'], '@id': BUSINESS_ID, name: SITE.name, url: SITE.url + '/' };
  if (!full) return base;
  return {
    ...base,
    legalName: SITE.legalName,
    slogan: SITE.tagline,
    description: 'Bathroom remodeling company in Fishers, Indiana serving Greater Indianapolis since 2015: one-day acrylic bath and shower replacements, tub-to-shower conversions, walk-in tubs, custom tile and accessible bathrooms.',
    foundingDate: String(SITE.foundingYear),
    logo: { '@type': 'ImageObject', url: abs(SITE.logoWhite) },
    image: abs('/wp-content/uploads/2020/10/Indianapolis-Bathroom-remodeling-baths-showers-Indy-Superior-Bath-System-44.jpg'),
    telephone: SITE.phoneE164,
    email: SITE.email,
    address: { '@type': 'PostalAddress', streetAddress: SITE.address.street, addressLocality: SITE.address.city, addressRegion: SITE.address.region, postalCode: SITE.address.zip, addressCountry: SITE.address.country },
    geo: { '@type': 'GeoCoordinates', latitude: SITE.geo.lat, longitude: SITE.geo.lng },
    hasMap: SITE.mapUrl,
    openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:00', closes: '17:00' }],
    areaServed: { '@type': 'AdministrativeArea', name: 'Greater Indianapolis, Indiana' },
    sameAs: [SITE.facebook],
    priceRange: '$$',
  };
}

export function aggregateRating(): Obj {
  const r = reviews();
  const avg = r.reduce((s, x) => s + x.rating, 0) / r.length;
  return { '@type': 'AggregateRating', ratingValue: Number(avg.toFixed(2)), reviewCount: r.length, bestRating: 5, worstRating: 1 };
}

export function websiteNode(): Obj {
  return { '@type': 'WebSite', '@id': WEBSITE_ID, url: SITE.url + '/', name: SITE.name, publisher: { '@id': BUSINESS_ID }, inLanguage: 'en-US' };
}

export function breadcrumbNode(url: string, items: { name: string; path: string }[]): Obj {
  return {
    '@type': 'BreadcrumbList', '@id': abs(url) + '#breadcrumb',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) })),
  };
}

export function faqNode(url: string, faqs: FAQ[]): Obj {
  const strip = (s: string) => s.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*_`#>]/g, '').replace(/\s+/g, ' ').trim();
  return {
    '@type': 'FAQPage', '@id': abs(url) + '#faq',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: strip(f.a) } })),
  };
}

export function graph(nodes: Obj[]) {
  return { '@context': 'https://schema.org', '@graph': nodes };
}

type Kind = 'home' | 'service' | 'location' | 'post' | 'event' | 'collection' | 'contact' | 'about' | 'page';

export function pageGraph(page: Page, kind: Kind, crumbs: { name: string; path: string }[], opts: { faqs?: FAQ[]; areaName?: string; image?: string; event?: Obj; rating?: boolean } = {}) {
  const url = page.path;
  const nodes: Obj[] = [businessNode(kind === 'home' || kind === 'contact'), websiteNode()];
  const webType = kind === 'contact' ? 'ContactPage' : kind === 'about' ? 'AboutPage' : kind === 'collection' ? 'CollectionPage' : (opts.faqs && opts.faqs.length && kind === 'page' ? 'FAQPage' : 'WebPage');
  const web: Obj = {
    '@type': webType, '@id': abs(url) + '#webpage', url: abs(url), name: page.fm.seo_title, isPartOf: { '@id': WEBSITE_ID }, about: { '@id': BUSINESS_ID }, inLanguage: 'en-US',
    ...(page.fm.seo_description ? { description: page.fm.seo_description } : {}),
    ...(page.fm.modified ? { dateModified: page.fm.modified.replace(' ', 'T') } : {}),
    ...(crumbs.length > 1 ? { breadcrumb: { '@id': abs(url) + '#breadcrumb' } } : {}),
    ...(opts.image ? { primaryImageOfPage: { '@type': 'ImageObject', url: abs(opts.image) } } : {}),
  };
  nodes.push(web);
  if (crumbs.length > 1) nodes.push(breadcrumbNode(url, crumbs));
  if (kind === 'home' || (kind === 'contact' && opts.rating)) { const b = nodes[0]; b.aggregateRating = aggregateRating(); }
  if (kind === 'service' || kind === 'location') {
    nodes.push({
      '@type': 'Service', '@id': abs(url) + '#service', name: page.fm.h1 || page.fm.title, serviceType: page.fm.title, url: abs(url), provider: { '@id': BUSINESS_ID },
      areaServed: opts.areaName ? { '@type': 'City', name: opts.areaName, containedInPlace: { '@type': 'State', name: 'Indiana' } } : { '@type': 'AdministrativeArea', name: 'Greater Indianapolis, Indiana' },
      ...(page.fm.seo_description ? { description: page.fm.seo_description } : {}),
    });
  }
  if (kind === 'post') {
    nodes.push({
      '@type': 'BlogPosting', '@id': abs(url) + '#article', headline: (page.fm.h1 || page.fm.title).slice(0, 110), mainEntityOfPage: { '@id': abs(url) + '#webpage' },
      ...(opts.image ? { image: [abs(opts.image)] } : {}),
      datePublished: (page.fm.published || '').replace(' ', 'T'), dateModified: (page.fm.modified || page.fm.published || '').replace(' ', 'T'),
      author: { '@type': 'Organization', name: SITE.name, url: SITE.url + '/' }, publisher: { '@id': BUSINESS_ID }, inLanguage: 'en-US',
      ...(page.fm.seo_description ? { description: page.fm.seo_description } : {}),
    });
  }
  if (kind === 'event' && opts.event) nodes.push(opts.event);
  if (opts.faqs && opts.faqs.length) nodes.push(faqNode(url, opts.faqs));
  return graph(nodes);
}

export function jsonLd(obj: unknown) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}
