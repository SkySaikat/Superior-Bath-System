import Link from 'next/link';
import type { Metadata } from 'next';
import { Shell } from '@/components/Chrome';
import { Hero, TrustBar, Faq, ReviewStrip, QuoteBand, JsonLd, Quote } from '@/components/Blocks';
import { cityHubs, getPage, pickReviews } from '@/lib/content';
import { metaFor } from '@/lib/meta';
import { pageGraph } from '@/lib/schema';
import { SERVICE_IMAGES, FALLBACK_HEROES, SITE } from '@/lib/site';

const home = () => getPage('/')!;

export function generateMetadata(): Metadata {
  return metaFor(home(), FALLBACK_HEROES[0]);
}

const SERVICES = [
  { t: 'Replacement bathtubs', d: 'Enhance your bath with a new tub installed by professional remodelers, often in a single day.', h: '/replacement-bathtubs/', i: SERVICE_IMAGES.bathReplacement },
  { t: 'Showers', d: 'Transform your bathroom into a place of luxury with a one-day shower remodel.', h: '/replacement-showers/', i: SERVICE_IMAGES.shower },
  { t: 'Walk-in baths', d: 'Add comfort and safety with a deep-soaking walk-in bathtub installed by our crew.', h: '/bath-conversions/walk-in-bathtubs/', i: SERVICE_IMAGES.walkin },
  { t: 'One-day baths', d: 'Revamp your bathroom with fast, stylish, professionally installed acrylic baths.', h: '/bathrooms/one-day-baths/', i: SERVICE_IMAGES.bath },
  { t: 'Bath conversions', d: 'Tub to shower and shower to tub conversions that make better use of your space.', h: '/bath-conversions/', i: SERVICE_IMAGES.conversion },
  { t: 'Accessible bathrooms', d: 'Walk-in showers, grab bars and low-threshold designs so you can stay in your home.', h: '/accessible-bathrooms/', i: SERVICE_IMAGES.accessible },
];

const WHY = [
  ['/wp-content/uploads/2020/10/installer.png', 'Certified installers', 'Factory-trained, certified installers can install your bath in as little as a day.'],
  ['/wp-content/uploads/2020/10/custom.png', 'Custom designs', 'Every project is designed around your space, your needs and your style.'],
  ['/wp-content/uploads/2020/10/financing.png', 'Financing options', 'Get started with a bath or shower project that fits your monthly budget.'],
  ['/wp-content/uploads/2020/10/creviews.png', `${SITE.googleRating.value}-star reviews`, 'Hundreds of Central Indiana homeowners recommend our work and our team.'],
  ['/wp-content/uploads/2020/10/warranty.png', 'Lifetime guarantee', 'We only carry industry-leading products backed by manufacturer warranties.'],
];

export default function Home() {
  const page = home();
  const cities = cityHubs();
  const data = pageGraph(page, 'home', [{ name: 'Home', path: '/' }], { faqs: page.fm.faqs, image: FALLBACK_HEROES[0] });
  return (
    <Shell>
      <JsonLd data={data} />
      <Hero h1="#1 rated bathroom remodel company in Indianapolis" sub="Full bathroom remodels, baths, showers and walk-in bathtubs, installed fast by a local team." image={FALLBACK_HEROES[0]}>
        <Quote formId="hero-home" heading="Reserve your free consultation" />
      </Hero>
      <TrustBar />

      <section className="section">
        <div className="container">
          <p className="eyebrow center">What we do</p>
          <h2 className="center">Bathroom remodeling in Indianapolis</h2>
          <p className="lead center" style={{ maxWidth: 720, margin: '0 auto 34px' }}>Baths, showers, walk-in tubs and full renovations, designed for your home and installed in as little as one day.</p>
          <div className="grid g3">
            {SERVICES.map((s) => (
              <Link key={s.h} href={s.h} className="svc"><img src={s.i} alt="" loading="lazy" width={600} height={450} /><div><h3>{s.t}</h3><p>{s.d}</p></div></Link>
            ))}
          </div>
          <p className="center" style={{ marginTop: 30 }}><Link href="/gallery/" className="btn btn-outline">See before and after photos</Link></p>
        </div>
      </section>

      <section className="section dark">
        <div className="container">
          <h2 className="center">Why choose us for your bathroom remodel in Indianapolis?</h2>
          <div className="why">{WHY.map(([i, t, d]) => <div key={t}><img src={i} alt="" width={64} height={64} loading="lazy" /><h3>{t}</h3><p>{d}</p></div>)}</div>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ display: 'grid', gap: 36, gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', alignItems: 'center' }}>
          <img src="/wp-content/uploads/2020/10/Bath-Remodel-Indianapolis-Shower-Remodel-Indy-tub-to-shower-conversions-Superior-Bath-System.jpg" alt="Remodeled bathroom with a tiled-look shower and soaking tub" width={800} height={515} loading="lazy" style={{ borderRadius: 16, boxShadow: 'var(--shadow-card)' }} />
          <div>
            <p className="eyebrow">About Superior Bath System</p>
            <h2>Local bathroom remodelers since {SITE.foundingYear}</h2>
            <p>We have been providing greater Indianapolis with stunning bathroom remodeling and home improvement since {SITE.foundingYear}. Our Superior Bath division specializes in bathroom remodeling, <Link href="/tub-to-shower-conversion/">tub to shower conversion</Link>, hydrotherapy <Link href="/bath-conversions/walk-in-bathtubs/">walk-in tub installation</Link>, walk-in shower remodels and <Link href="/replacement-bathtubs/">bathtub replacement</Link>.</p>
            <p>Our baths and showers are made of modern solid surfaces such as the Onyx Collection or non-porous acrylic, so there is nowhere for dirt and germs to hide. You get the look and feel of tile without the grout to scrub.</p>
            <p style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}><Link className="btn btn-primary" href="/about-us/">About us</Link><Link className="btn btn-outline" href="/bath-builder/">Build your bath</Link></p>
          </div>
        </div>
      </section>

      <ReviewStrip items={pickReviews('home', 3)} />

      <section className="section alt">
        <div className="container">
          <p className="eyebrow center">Service areas</p>
          <h2 className="center">Bathroom remodeling near you in Greater Indianapolis</h2>
          <ul className="areas" style={{ marginTop: 26 }}>{cities.map((c) => <li key={c.path}><Link href={c.path}>{c.name}</Link></li>)}</ul>
          <p className="center" style={{ marginTop: 26 }}><Link href="/service-areas/" className="btn btn-outline">Explore all service areas</Link></p>
        </div>
      </section>

      <Faq faqs={page.fm.faqs} title="Bathroom remodel in Indianapolis: FAQs" />
      <QuoteBand formId="band-home" />
    </Shell>
  );
}
