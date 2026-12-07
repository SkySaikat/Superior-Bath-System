import type { Metadata } from 'next';
import '@/app/templates.css';
import { Shell } from '@/components/Chrome';
import { Hero, Crumbs, JsonLd, QuoteBand, ReviewCard, TrustBar } from '@/components/Blocks';
import { Sec } from '@/components/templates/parts';
import { FilterGrid } from '@/components/templates/Filters';
import { getPage, heroFor, reviews } from '@/lib/content';
import { metaFor } from '@/lib/meta';
import { pageGraph } from '@/lib/schema';
import { SITE } from '@/lib/site';

const page = () => getPage('/reviews/')!;
export const generateMetadata = (): Metadata => metaFor(page(), heroFor(page()));

export default function Reviews() {
  const p = page();
  const list = reviews().sort((a, b) => b.date.localeCompare(a.date));
  const avg = list.reduce((s, r) => s + r.rating, 0) / list.length;
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Reviews', path: '/reviews/' }];
  const g = pageGraph(p, 'contact', crumbs, { rating: true }) as { '@graph': Record<string, unknown>[] };
  g['@graph'] = g['@graph'].map((n) => (n['@type'] === 'ContactPage' ? { ...n, '@type': 'CollectionPage' } : n));
  const dist = [5, 4, 3, 2, 1].map((n) => ({ n, c: list.filter((r) => r.rating === n).length })).filter((d) => d.c > 0);
  const google = `https://search.google.com/local/reviews?placeid=${SITE.googlePlaceId}`;
  const write = `https://search.google.com/local/writereview?placeid=${SITE.googlePlaceId}`;
  const options = [{ key: 'all', label: 'All reviews', count: list.length }, ...dist.map((d) => ({ key: 'r' + d.n, label: `${d.n} star${d.n > 1 ? 's' : ''}`, count: d.c }))];
  return (
    <Shell>
      <JsonLd data={g} />
      <Hero h1="Customer reviews" sub={`${list.length} reviews from homeowners across Central Indiana, averaging ${avg.toFixed(1)} out of 5.`} image={heroFor(p)} short badges={false} actions={false} />
      <TrustBar />
      <Crumbs items={crumbs} />
      <Sec label="tp-reviews-h">
        <div className="tp-rating">
          <div className="tp-score">
            <div className="big" aria-label={`${avg.toFixed(1)} out of 5`}>{avg.toFixed(1)}</div>
            <div className="stars" aria-hidden="true">★★★★★</div>
            <p>{list.length} reviews on this site</p>
          </div>
          <ul className="tp-bars" aria-label="Rating breakdown">
            {dist.map((d) => (
              <li key={d.n}><span>{d.n} stars</span><span className="track"><span className="fill" style={{ width: `${(d.c / list.length) * 100}%` }} /></span><span className="c">{d.c}</span></li>
            ))}
          </ul>
          <div className="tp-rating-actions">
            <p className="small">{SITE.googleRating.value} on Google from {SITE.googleRating.count} reviews</p>
            <a className="btn btn-primary" href={google} target="_blank" rel="noopener noreferrer">Read Google reviews</a>
            <a className="btn btn-outline" href={write} target="_blank" rel="noopener noreferrer">Leave a review</a>
          </div>
        </div>
        <h2 id="tp-reviews-h" className="sr">All customer reviews</h2>
        <FilterGrid layout="masonry" options={options} pageSize={24} noun="reviews" label="Filter by rating" items={list.map((r) => ({ id: String(r.id), tags: ['r' + r.rating], node: <ReviewCard r={r} /> }))} />
      </Sec>
      <QuoteBand formId="band-reviews" />
    </Shell>
  );
}
