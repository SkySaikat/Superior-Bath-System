import Link from 'next/link';
import { Shell } from '@/components/Chrome';
import { SITE } from '@/lib/site';

export const metadata = { title: { absolute: 'Page not found | Superior Bath System' }, robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <Shell>
      <div className="container notfound">
        <p className="eyebrow">Error 404</p>
        <h1>We can’t find that page</h1>
        <p className="lead">It may have moved. Try one of these, or call us at <a href={SITE.phoneHref}>{SITE.phone}</a>.</p>
        <ul className="chips" style={{ justifyContent: 'center', marginTop: 24 }}>
          {[['Home', '/'], ['Replacement bathtubs', '/replacement-bathtubs/'], ['Replacement showers', '/replacement-showers/'], ['Tub to shower', '/tub-to-shower-conversion/'], ['Walk-in tubs', '/bath-conversions/walk-in-bathtubs/'], ['Service areas', '/service-areas/'], ['Contact us', '/contact-us/']].map(([n, h]) => <li key={h}><Link href={h}>{n}</Link></li>)}
        </ul>
      </div>
    </Shell>
  );
}
