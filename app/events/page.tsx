import Link from 'next/link';
import type { Metadata } from 'next';
import { Shell } from '@/components/Chrome';
import { Hero, Crumbs, JsonLd, QuoteBand } from '@/components/Blocks';
import { getPage, heroFor, readData } from '@/lib/content';
import { metaFor } from '@/lib/meta';
import { pageGraph } from '@/lib/schema';
import { SITE } from '@/lib/site';

type Ev = { link: string; title: string; start: string; end: string; venue: { name: string } | null };
const page = () => getPage('/events/')!;
export const generateMetadata = (): Metadata => metaFor(page(), heroFor(page()));

export default function Events() {
  const p = page();
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Events', path: '/events/' }];
  const all = readData<Ev[]>('events');
  const now = Date.now();
  const upcoming = all.filter((e) => new Date(e.end.replace(' ', 'T') + 'Z').getTime() >= now);
  const past = all.filter((e) => !upcoming.includes(e)).reverse();
  const fmt = (s: string) => new Date(s.replace(' ', 'T') + 'Z').toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' });
  const Row = ({ e }: { e: Ev }) => (
    <Link href={e.link.replace(SITE.url, '')} className="card"><div className="body"><p className="eyebrow">{fmt(e.start)}</p><h3>{e.title}</h3>{e.venue && <p>{e.venue.name}</p>}</div></Link>
  );
  return (
    <Shell>
      <JsonLd data={pageGraph(p, 'collection', crumbs, {})} />
      <Hero h1="Events" sub="Come meet the Superior Bath System team at events around Central Indiana." image={heroFor(p)} short badges={false} actions={false} />
      <Crumbs items={crumbs} />
      <div className="container page">
        <section>
          <h2>Upcoming events</h2>
          {upcoming.length ? <div className="grid g3">{upcoming.map((e) => <Row key={e.link} e={e} />)}</div> : <p>No events are scheduled right now. Check back soon, or <Link href="/contact-us/">contact us</Link>.</p>}
        </section>
        {past.length > 0 && <section><h2>Past events</h2><div className="grid g3">{past.map((e) => <Row key={e.link} e={e} />)}</div></section>}
      </div>
      <QuoteBand formId="band-events" />
    </Shell>
  );
}
