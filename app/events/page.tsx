import Link from 'next/link';
import type { Metadata } from 'next';
import '@/app/templates.css';
import { Shell } from '@/components/Chrome';
import { Hero, Crumbs, JsonLd, QuoteBand } from '@/components/Blocks';
import { Sec, Head } from '@/components/templates/parts';
import { getPage, heroFor, readData } from '@/lib/content';
import { metaFor } from '@/lib/meta';
import { pageGraph } from '@/lib/schema';
import { SITE } from '@/lib/site';

type Ev = { link: string; title: string; start: string; end: string; venue: { name: string } | null };
const page = () => getPage('/events/')!;
export const generateMetadata = (): Metadata => metaFor(page(), heroFor(page()));

const D = (s: string) => new Date(s.replace(' ', 'T') + 'Z');

export default function Events() {
  const p = page();
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Events', path: '/events/' }];
  const all = readData<Ev[]>('events');
  const now = Date.now();
  const upcoming = all.filter((e) => D(e.end).getTime() >= now).sort((a, b) => a.start.localeCompare(b.start));
  const past = all.filter((e) => !upcoming.includes(e)).sort((a, b) => b.start.localeCompare(a.start));
  const range = (e: Ev) => {
    const s = D(e.start), t = D(e.end);
    const f = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString('en-US', { ...o, timeZone: 'UTC' });
    return e.start.slice(0, 10) === e.end.slice(0, 10) ? f(s, { dateStyle: 'long' }) : `${f(s, { month: 'long', day: 'numeric' })} to ${f(t, { month: 'long', day: 'numeric', year: 'numeric' })}`;
  };
  const Row = ({ e, isPast }: { e: Ev; isPast?: boolean }) => (
    <li>
      <Link href={e.link.replace(SITE.url, '')} className={'tp-event-row' + (isPast ? ' past' : '')}>
        <span className="tp-date" aria-hidden="true"><span className="m">{D(e.start).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' })}</span><span className="d">{D(e.start).getUTCDate()}</span></span>
        <div><h3>{e.title}</h3><p>{range(e)}{e.venue ? ` · ${e.venue.name}` : ''}</p></div>
        <span className="go">{isPast ? 'Event details' : 'Details'} <span aria-hidden="true">→</span></span>
      </Link>
    </li>
  );
  return (
    <Shell>
      <JsonLd data={pageGraph(p, 'collection', crumbs, {})} />
      <Hero h1="Events" sub="Come meet the Superior Bath System team at events around Central Indiana." image={heroFor(p)} short badges={false} actions={false} />
      <Crumbs items={crumbs} />
      <Sec label="tp-up-h">
        <Head eyebrow="Meet the team" title="Upcoming events" id="tp-up-h" />
        {upcoming.length ? <ul className="tp-events">{upcoming.map((e) => <Row key={e.link} e={e} />)}</ul> : <div className="tp-empty"><p>No events are scheduled right now. Check back soon, or <Link href="/contact-us/">contact us</Link>.</p></div>}
      </Sec>
      {past.length > 0 && (
        <Sec tone="alt" label="tp-past-h">
          <Head eyebrow="Archive" title="Past events" id="tp-past-h" />
          <ul className="tp-events">{past.map((e) => <Row key={e.link} e={e} isPast />)}</ul>
        </Sec>
      )}
      <QuoteBand formId="band-events" />
    </Shell>
  );
}
