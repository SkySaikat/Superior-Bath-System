import Link from 'next/link';
import '@/app/templates.css';
import { Shell } from '@/components/Chrome';
import { Head, CardGrid, ChipRow } from '@/components/templates/parts';
import { hubList } from '@/components/templates/local';
import { SITE } from '@/lib/site';

export const metadata = { title: { absolute: 'Page not found | Superior Bath System' }, robots: { index: false, follow: true } };

const POPULAR = [
  { title: 'Replacement bathtubs', text: 'Update a worn tub with a durable new one.', href: '/replacement-bathtubs/' },
  { title: 'Replacement showers', text: 'A fresh, easy-to-clean shower.', href: '/replacement-showers/' },
  { title: 'Tub to shower conversion', text: 'Swap a tub for a walk-in shower.', href: '/tub-to-shower-conversion/' },
  { title: 'Walk-in bathtubs', text: 'Comfortable, accessible bathing.', href: '/bath-conversions/walk-in-bathtubs/' },
  { title: 'Financing', text: 'See payment options.', href: '/special-financing/' },
  { title: 'Customer reviews', text: 'Hear from Indiana homeowners.', href: '/reviews/' },
];
const TOP_CITIES = ['fishers', 'carmel', 'noblesville', 'westfield', 'zionsville', 'avon', 'greenwood', 'plainfield', 'brownsburg', 'greenfield', 'lebanon', 'anderson'];

export default function NotFound() {
  const hubs = hubList();
  const cities = TOP_CITIES.map((s) => hubs.find((h) => h.slug === s)).filter((x): x is NonNullable<typeof x> => !!x).map((c) => ({ name: c.name, path: c.path }));
  return (
    <Shell>
      <div className="container tp-404">
        <span className="num" aria-hidden="true">404</span>
        <p className="eyebrow">Page not found</p>
        <h1>We can’t find that page</h1>
        <p className="lead">It may have moved or the address may have a typo. Try one of the links below, or call us at <a href={SITE.phoneHref}>{SITE.phone}</a>.</p>
        <div className="actions">
          <Link className="btn btn-primary btn-lg" href="/">Go to the home page</Link>
          <a className="btn btn-outline btn-lg" href={SITE.phoneHref}>Call {SITE.phone}</a>
        </div>
      </div>
      <div className="container tp-404-more">
        <Head center eyebrow="Popular pages" title="Where to go next" id="nf-pop" />
        <CardGrid cols={3} items={POPULAR.map((p) => ({ ...p, cta: 'Open' }))} />
        <div className="tp-gap tp-center-chips">
          <ChipRow title="Find your city" links={[...cities, { name: 'All service areas', path: '/service-areas/' }]} id="nf-cities" />
        </div>
      </div>
    </Shell>
  );
}
