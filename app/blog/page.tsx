import Link from 'next/link';
import Image from 'next/image';
import type { Metadata } from 'next';
import '@/app/templates.css';
import { Shell } from '@/components/Chrome';
import { Hero, Crumbs, JsonLd, QuoteBand } from '@/components/Blocks';
import { PostCard, categoryLabel, readMinutes } from '@/components/PageView';
import { Sec, Head } from '@/components/templates/parts';
import { FilterGrid } from '@/components/templates/Filters';
import { cleanTitle } from '@/components/templates/tidy';
import { getPage, heroFor, posts, type Page } from '@/lib/content';
import { metaFor } from '@/lib/meta';
import { pageGraph } from '@/lib/schema';
import { SITE } from '@/lib/site';
import { plainText } from '@/lib/md';

const page = () => getPage('/blog/')!;
export const generateMetadata = (): Metadata => metaFor(page(), heroFor(page()));

const TOPICS: { key: string; label: string; re: RegExp }[] = [
  { key: 'showers', label: 'Showers', re: /shower/i },
  { key: 'tubs', label: 'Tubs', re: /\btubs?\b|bathtub|soaking/i },
  { key: 'accessibility', label: 'Accessibility', re: /accessib|walk-in|senior|aging|safety|safe\b|mobility/i },
  { key: 'cost', label: 'Cost and financing', re: /cost|price|pricing|financ|budget|afford|worth/i },
];

function tagsFor(p: Page) {
  const t: string[] = [categoryLabel(p) === 'Case study' ? 'case-study' : 'article'];
  for (const x of TOPICS) if (x.re.test(p.fm.title)) t.push(x.key);
  return t;
}

export default function Blog() {
  const p = page();
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog/' }];
  const all = posts();
  const img = (x: Page) => (x.fm.og_image && !/Warranty|bbb|Made-in|logo|gravatar/i.test(x.fm.og_image) ? x.fm.og_image.replace(SITE.url, '') : '');
  const featured = all.find((x) => categoryLabel(x) === 'Article' && img(x)) || all[0];
  const rest = all.filter((x) => x !== featured);
  const items = rest.map((x) => ({ id: x.path, tags: tagsFor(x), node: <PostCard p={x} /> }));
  const count = (k: string) => items.filter((i) => i.tags.includes(k)).length;
  const options = [
    { key: 'all', label: 'All', count: items.length },
    { key: 'article', label: 'Articles', count: count('article') },
    { key: 'case-study', label: 'Case studies', count: count('case-study') },
    ...TOPICS.map((t) => ({ key: t.key, label: t.label, count: count(t.key) })),
  ].filter((o) => o.count > 0);
  return (
    <Shell>
      <JsonLd data={pageGraph(p, 'collection', crumbs, {})} />
      <Hero h1="Bathroom remodeling blog" sub="Guides, costs and case studies from our Indianapolis remodeling team." image={heroFor(p)} short badges={false} actions={false} />
      <Crumbs items={crumbs} />
      <Sec label="tp-blog-h">
        {featured && (
          <Link href={featured.path} className="tp-feature">
            <div className="ph"><Image src={img(featured) || heroFor(featured)} alt="" fill priority sizes="(max-width: 900px) 100vw, 640px" quality={70} /></div>
            <div className="body">
              <p className="kind">Latest {categoryLabel(featured).toLowerCase()}</p>
              <h2>{cleanTitle(featured.fm.title)}</h2>
              <p>{plainText(featured.fm.seo_description || featured.fm.summary || '').slice(0, 190)}</p>
              <p className="more">Read the {categoryLabel(featured).toLowerCase()} <span aria-hidden="true">→</span> <span className="sr">({readMinutes(featured)} minute read)</span></p>
            </div>
          </Link>
        )}
        <Head eyebrow="Browse" title="All articles and case studies" id="tp-blog-h" />
        <FilterGrid options={options} items={items} pageSize={12} noun="posts" label="Filter posts" />
      </Sec>
      <QuoteBand formId="band-blog" />
    </Shell>
  );
}
