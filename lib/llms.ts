import { SITE, NAV } from './site';
import { allPages, getPage, posts, cityHubs, stripFirstH1, type Page } from './content';
import { twin } from './twin';

const md = (p: string) => `${SITE.url}${p}index.md`;
const desc = (p?: Page) => (p?.fm.seo_description || p?.fm.summary || '').replace(/\s+/g, ' ').trim();
const line = (path: string, title?: string) => {
  const p = getPage(path);
  if (!p) return null;
  return `- [${title || p.fm.title}](${md(path)}): ${desc(p)}`;
};

export function llmsTxt(): string {
  const out: string[] = [
    `# ${SITE.name}`, '',
    `> Bathroom remodeling company in Fishers, Indiana serving Greater Indianapolis since ${SITE.foundingYear}: one-day acrylic bath and shower replacements, tub-to-shower conversions, walk-in tubs, custom tile and accessible bathrooms. Showroom: ${SITE.address.street}, ${SITE.address.city}, ${SITE.address.region} ${SITE.address.zip}. Phone: ${SITE.phone}.`, '',
    'Key facts:',
    `- Service area: ${cityHubs().length} cities and counties across Central Indiana (see Service areas)`,
    '- Typical install: as little as one day for acrylic bath and shower systems',
    `- Reviews: ${SITE.googleRating.value} stars from ${SITE.googleRating.count}+ Google reviews, plus on-site reviews at ${SITE.url}/reviews/`,
    `- Hours: ${SITE.hours}`, '',
    '## Services', '',
  ];
  const seen = new Set<string>();
  for (const n of NAV) for (const c of [{ label: n.label, href: n.href }, ...(n.children || []).map((x) => ({ label: x.label, href: x.href }))]) {
    if (seen.has(c.href) || c.href === '/service-areas/') continue;
    seen.add(c.href);
    const l = line(c.href, c.label);
    if (l) out.push(l);
  }
  out.push('', '## Pricing, financing and offers', '');
  for (const p of ['/pricing/', '/special-financing/', '/offers/', '/payback-program/', '/warranty/']) { const l = line(p); if (l) out.push(l); }
  out.push('', '## Service areas', '');
  const sa = line('/service-areas/'); if (sa) out.push(sa);
  for (const c of cityHubs().slice(0, 24)) { const l = line(c.path, `Bathroom remodeling in ${c.name}`); if (l) out.push(l); }
  out.push('', '## Company', '');
  for (const p of ['/about-us/', '/reviews/', '/gallery/', '/before-and-after/', '/faq/', '/care-and-maintenance/', '/contact-us/']) { const l = line(p); if (l) out.push(l); }
  out.push('', '## Guides and case studies', '');
  for (const p of posts().slice(0, 20)) out.push(`- [${p.fm.title}](${md(p.path)}): ${desc(p)}`);
  out.push('', '## Optional', '', `- [Full text of key pages](${SITE.url}/llms-full.txt)`, `- [Sitemap](${SITE.url}/sitemap.xml)`, `- [Privacy policy](${md('/privacy-policy/')})`, '');
  return out.join('\n');
}

export function llmsFull(): string {
  const keys = ['/', '/bathrooms/', '/replacement-bathtubs/', '/replacement-showers/', '/bath-conversions/', '/tub-to-shower-conversion/', '/bath-conversions/walk-in-bathtubs/', '/accessible-bathrooms/', '/bathrooms/one-day-baths/', '/pricing/', '/special-financing/', '/warranty/', '/faq/', '/about-us/', '/service-areas/'];
  const parts: string[] = [`# ${SITE.name}: key pages in full`, ''];
  for (const k of keys) {
    const p = getPage(k);
    if (!p) continue;
    parts.push(`<!-- ${SITE.url}${k} -->`, twin({ ...p, body: stripFirstH1(p.body) ? p.body : p.body }), '');
  }
  const total = parts.join('\n');
  void allPages;
  return total.length > 160_000 ? total.slice(0, 160_000) : total;
}
