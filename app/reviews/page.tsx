import type { Metadata } from 'next';
import { Shell } from '@/components/Chrome';
import { Hero, Crumbs, JsonLd, QuoteBand, ReviewCard, TrustBar } from '@/components/Blocks';
import { getPage, heroFor, reviews } from '@/lib/content';
import { metaFor } from '@/lib/meta';
import { pageGraph } from '@/lib/schema';
import { SITE } from '@/lib/site';

const page = () => getPage('/reviews/')!;
export const generateMetadata = (): Metadata => metaFor(page(), heroFor(page()));

export default function Reviews() {
  const p = page();
  const list = reviews();
  const avg = list.reduce((s, r) => s + r.rating, 0) / list.length;
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Reviews', path: '/reviews/' }];
  const g = pageGraph(p, 'contact', crumbs, { rating: true }) as { '@graph': Record<string, unknown>[] };
  g['@graph'] = g['@graph'].map((n) => (n['@type'] === 'ContactPage' ? { ...n, '@type': 'CollectionPage' } : n));
  return (
    <Shell>
      <JsonLd data={g} />
      <Hero h1="Customer reviews" sub={`${list.length} reviews from homeowners across Central Indiana, averaging ${avg.toFixed(1)} out of 5.`} image={heroFor(p)} short badges={false} actions={false} />
      <TrustBar />
      <Crumbs items={crumbs} />
      <div className="container page">
        <p className="lead">Read what our customers say about their new baths and showers. You can also read our <a href={`https://search.google.com/local/reviews?placeid=${SITE.googlePlaceId}`} rel="noopener" target="_blank">Google reviews</a>.</p>
        <div className="grid g3">{list.map((r) => <ReviewCard key={r.id} r={r} />)}</div>
      </div>
      <QuoteBand formId="band-reviews" />
    </Shell>
  );
}
