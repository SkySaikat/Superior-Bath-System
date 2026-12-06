import type { Metadata } from 'next';
import { Shell } from '@/components/Chrome';
import { Hero, Crumbs, JsonLd, QuoteBand } from '@/components/Blocks';
import { PostCard } from '@/components/PageView';
import { getPage, heroFor, posts } from '@/lib/content';
import { metaFor } from '@/lib/meta';
import { pageGraph } from '@/lib/schema';

const page = () => getPage('/blog/')!;
export const generateMetadata = (): Metadata => metaFor(page(), heroFor(page()));

export default function Blog() {
  const p = page();
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog/' }];
  const list = posts();
  return (
    <Shell>
      <JsonLd data={pageGraph(p, 'collection', crumbs, {})} />
      <Hero h1="Bathroom remodeling blog" sub="Guides, costs and case studies from our Indianapolis remodeling team." image={heroFor(p)} short badges={false} actions={false} />
      <Crumbs items={crumbs} />
      <div className="container page"><div className="grid g3">{list.map((x) => <PostCard key={x.path} p={x} />)}</div></div>
      <QuoteBand formId="band-blog" />
    </Shell>
  );
}
