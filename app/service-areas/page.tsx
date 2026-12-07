import type { Metadata } from 'next';
import Link from 'next/link';
import { Shell } from '@/components/Chrome';
import { Hero, Crumbs, Faq, JsonLd, Prose, Quote, QuoteBand } from '@/components/Blocks';
import AreaFinder from '@/components/AreaFinder';
import { getPage, heroFor, pageH1, stripFirstH1 } from '@/lib/content';
import { locationsForService, getLocations, serviceLabel } from '@/lib/locations';
import { metaFor } from '@/lib/meta';
import { renderMd } from '@/lib/md';
import { pageGraph } from '@/lib/schema';
import { SITE } from '@/lib/site';
import type { FAQ } from '@/lib/content';
import '../areas.css';

const page = () => getPage('/service-areas/')!;
export const generateMetadata = (): Metadata => metaFor(page(), heroFor(page()));

const SERVICES = ['replacement-bathtubs', 'replacement-showers', 'walk-in-bathtubs', 'bath-conversions', 'new-bathtubs', 'accessible-bathroom-remodel'];

const FAQS: FAQ[] = [
  { q: 'Which areas do you serve?', a: 'We serve Greater Indianapolis and the surrounding Central Indiana cities, towns and counties listed on this page, working from our Fishers location.' },
  { q: 'My town is not on the list. Can you still help?', a: `Possibly. Call ${SITE.phone} or send a quote request with your address and we will let you know.` },
  { q: 'Where is your showroom?', a: `${SITE.address.street}, ${SITE.address.city}, ${SITE.address.region} ${SITE.address.zip}. Hours: ${SITE.hours}.` },
  { q: 'Are estimates free?', a: `Yes. Our estimates are free and no-pressure. Call ${SITE.phone} or use the quote form on this page.` },
];

/** The page's own intro copy: drop the H1, the italic tagline (shown in the hero) and the messy link list. */
function introHtml(body: string) {
  const t = stripFirstH1(body).replace(/^\*[^\n]+\*\s*\n+/, '');
  const cut = t.search(/\n- \[/);
  return renderMd((cut === -1 ? t : t.slice(0, cut)).trim());
}

export default function ServiceAreas() {
  const p = page();
  const image = heroFor(p);
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Service Areas', path: '/service-areas/' }];
  const total = getLocations().length;
  const services = SERVICES.map((s) => ({ slug: s, label: serviceLabel(s), areas: locationsForService(s) })).filter((s) => s.areas.length);
  return (
    <Shell>
      <JsonLd data={pageGraph(p, 'service', crumbs, { faqs: FAQS, image })} />
      <Hero h1={pageH1(p)} sub={p.fm.summary || p.fm.hero_subtitle} image={image}>
        <Quote formId="hero-service-areas" />
      </Hero>
      <Crumbs items={crumbs} />

      <section className="section" style={{ paddingTop: 'clamp(32px, 4vw, 48px)', paddingBottom: 'clamp(48px, 6vw, 72px)' }}>
        <div className="container">
          <div className="sa-intro"><Prose html={introHtml(p.body)} /></div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }} aria-labelledby="sa-find">
        <div className="container">
          <div className="sa-section-head">
            <p className="eyebrow">{total} service areas</p>
            <h2 id="sa-find">Find your city or county</h2>
            <p>Search by name, or browse the cities, towns and counties we serve by region.</p>
          </div>
          <AreaFinder />
        </div>
      </section>

      <section className="section alt" aria-labelledby="sa-how">
        <div className="container">
          <div className="sa-section-head">
            <p className="eyebrow">How we serve your area</p>
            <h2 id="sa-how">One local team, Greater Indianapolis</h2>
          </div>
          <ol className="sa-steps">
            <li className="sa-step">
              <h3>Based in Fishers</h3>
              <p>Our showroom is at {SITE.address.street}, {SITE.address.city}, {SITE.address.region} {SITE.address.zip}. <a href={SITE.mapUrl} target="_blank" rel="noopener">Get directions</a></p>
            </li>
            <li className="sa-step">
              <h3>Check your area</h3>
              <p>Find your city or county above. If you do not see it, call <a href={SITE.phoneHref}>{SITE.phone}</a> and we will confirm whether we can help at your address.</p>
            </li>
            <li className="sa-step">
              <h3>Get a free quote</h3>
              <p>Request a quote online or by phone. Estimates are free and no-pressure, and many installs take as little as one day.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="section" aria-labelledby="sa-services">
        <div className="container">
          <div className="sa-section-head">
            <p className="eyebrow">Services by area</p>
            <h2 id="sa-services">Services available near you</h2>
            <p>Choose a service to see the areas that have their own page for it.</p>
          </div>
          <div className="sa-svc">
            {services.map((s) => (
              <details key={s.slug}>
                <summary>{s.label}<span>{s.areas.length} areas</span></summary>
                <ul className="sa-svc-links">
                  {s.areas.map((l) => <li key={l.slug}><Link href={`/${l.slug}/${s.slug}/`}>{l.displayName}</Link></li>)}
                </ul>
              </details>
            ))}
          </div>
        </div>
      </section>

      <Faq faqs={FAQS} title="Service area questions" />
      <QuoteBand formId="band-service-areas" />
    </Shell>
  );
}
