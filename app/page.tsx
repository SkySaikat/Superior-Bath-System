import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { Shell } from '@/components/Chrome';
import { Faq, ReviewStrip, QuoteBand, JsonLd } from '@/components/Blocks';
import { getPage, pickReviews } from '@/lib/content';
import AreaFinder from '@/components/AreaFinder';
import { metaFor } from '@/lib/meta';
import { pageGraph } from '@/lib/schema';
import { SERVICE_IMAGES, FALLBACK_HEROES, SITE, OFFERS } from '@/lib/site';
import HomeHero from '@/components/home/HomeHero';
import BeforeAfter from '@/components/home/BeforeAfter';
import './home.css';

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

const STEPS = [
  { t: 'Free estimate', d: 'Call us or send a request. We talk through your goals and your space, with a free, no-pressure estimate.' },
  { t: 'Design and measure', d: 'We take precise measurements and help you choose colors, patterns and hardware. Your bath or shower is built to those exact dimensions.' },
  { t: 'Install day', d: 'Our installers remove the old fixtures and put in your new system, in as little as one day.' },
  { t: 'Aftercare and warranty', d: 'Your new bath is backed by a limited lifetime warranty. Our care and maintenance guide keeps it looking new.' },
];

const MATERIALS = [
  ['Surface', 'Non-porous, so mold and mildew have nowhere to take hold', 'Grout lines are porous and can trap moisture and dirt'],
  ['Cleaning', 'A simple wipe with a damp cloth', 'Grout lines need regular scrubbing'],
  ['Look', 'Dozens of color and pattern combinations, including marble, granite and subway tile looks', 'Classic custom tile, designed to your plan'],
];

const WHY = [
  ['Certified installers', 'Factory-trained, certified installers can install your bath in as little as a day.'],
  ['Custom designs', 'Every project is designed around your space, your needs and your style.'],
  ['Financing options', 'Get started with a bath or shower project that fits your monthly budget.'],
  [`${SITE.googleRating.value}-star reviews`, 'Hundreds of Central Indiana homeowners recommend our work and our team.'],
  ['Lifetime guarantee', 'We only carry industry-leading products backed by manufacturer warranties.'],
];

// Extra educational FAQs (visible on page only; the JSON-LD still uses the 10 front-matter FAQs).
const MORE_FAQS = [
  { q: 'What happens at the free estimate?', a: 'We talk through what you want to change, look at your space and explain your options. Estimates are free and no-pressure.' },
  { q: 'How do I choose between a tub and a shower?', a: 'Think about who uses the bathroom every day, how much space you have and whether you prefer a soak or a quick rinse. We can show you tub, shower and conversion options so you can compare them side by side.' },
  { q: 'What are walk-in baths good for?', a: 'A walk-in bath has a low entry so you step in rather than over a high wall, and many include built-in seating and a deep soak. They are a comfortable option if getting in and out of a standard tub has become difficult.' },
  { q: 'How do I care for my new bath or shower?', a: 'Wipe surfaces down with a soft cloth and a mild cleaner, and avoid abrasive pads that can dull a finish. Our [care and maintenance guide](/care-and-maintenance/) has more detail.' },
  { q: 'Is financing available?', a: `Yes. Current offer: ${OFFERS.promoStrip}. Offers are based on approved credit and restrictions apply. See [special financing](/special-financing/) for details.` },
  { q: 'How do I get started?', a: `Call us at ${SITE.phone} or send a quote request using the form on this page. We will follow up to schedule your free estimate.` },
];

export default function Home() {
  const page = home();
  const data = pageGraph(page, 'home', [{ name: 'Home', path: '/' }], { faqs: [...page.fm.faqs, ...MORE_FAQS], image: FALLBACK_HEROES[0] });
  return (
    <Shell>
      <JsonLd data={data} />
      <HomeHero />

      <div className="hm-proof">
        <ul className="container">
          <li><Link href="/reviews/"><strong><span className="hm-stars" aria-hidden="true">★</span> {SITE.googleRating.value}</strong><span>{SITE.googleRating.count} Google reviews</span></Link></li>
          <li><strong>A+</strong><span>BBB rated</span></li>
          <li><strong>1 day</strong><span>Installs in as little as</span></li>
          <li><strong>Lifetime</strong><span>Limited warranty</span></li>
          <li><strong>{SITE.foundingYear}</strong><span>Serving Indiana since</span></li>
        </ul>
      </div>

      <section className="hm-section">
        <div className="container">
          <div className="hm-head">
            <p className="hm-eyebrow">What we do</p>
            <h2>Bathroom remodeling in Indianapolis</h2>
            <p className="hm-lead">Baths, showers, walk-in tubs and full renovations, designed for your home and installed in as little as one day.</p>
          </div>
          <div className="hm-svc-grid">
            {SERVICES.map((s) => (
              <Link key={s.h} href={s.h} className="hm-svc">
                <div className="hm-svc-img"><Image src={s.i} alt="" fill sizes="(min-width: 960px) 380px, (min-width: 640px) 50vw, 100vw" quality={70} /></div>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
                <span className="hm-link">Learn more <span aria-hidden="true">→</span></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="hm-section hm-process">
        <Image className="hm-bg" src="/images/generated/concept-calm-light-navy.png" alt="" fill sizes="100vw" quality={55} />
        <div className="container">
          <div className="hm-head">
            <p className="hm-eyebrow">How it works</p>
            <h2>A simple path to your new bathroom</h2>
            <p className="hm-lead">Four clear steps, from your first call to a bath that is built to last.</p>
          </div>
          <ol className="hm-steps">
            {STEPS.map((s, i) => (
              <li key={s.t}>
                <span className="hm-num" aria-hidden="true">{i + 1}</span>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </li>
            ))}
          </ol>
          <p className="center hm-more"><a className="btn btn-primary btn-lg" href="#quote">Start with a free estimate</a></p>
        </div>
      </section>

      <section className="hm-section">
        <div className="container hm-split hm-split-fill">
          <div className="hm-media">
            <Image src="/wp-content/uploads/2026/11/white-acrylic-walk-in-shower.jpg" alt="Bright bathroom with a white acrylic shower, glass door and built-in shelves" width={1600} height={893} sizes="(min-width: 960px) 560px, 100vw" quality={75} style={{ objectPosition: '82% 50%' }} />
          </div>
          <div>
            <p className="hm-eyebrow">Materials</p>
            <h2>Acrylic or tile: choose what suits your home</h2>
            <p className="hm-lead">Our baths and showers are made of modern solid surfaces such as the Onyx Collection or non-porous acrylic, so there is nowhere for dirt and germs to hide. You get the look and feel of tile without the grout to scrub.</p>
            <div className="hm-table" role="table" aria-label="Acrylic compared with tile">
              <div role="row" className="hm-tr hm-th"><span role="columnheader" /><span role="columnheader">Acrylic and Onyx</span><span role="columnheader">Grouted tile</span></div>
              {MATERIALS.map(([k, a, t]) => (
                <div role="row" className="hm-tr" key={k}><span role="rowheader" className="hm-k">{k}</span><span role="cell" data-label="Acrylic and Onyx">{a}</span><span role="cell" data-label="Grouted tile">{t}</span></div>
              ))}
            </div>
            <p className="hm-links"><Link href="/acrylic-showers/">Acrylic showers</Link><Link href="/bath-conversions/onyx/">Onyx</Link><Link href="/custom-tile-bathrooms/">Tile bathrooms</Link><Link href="/bathrooms/color-patterns/">Colors and patterns</Link></p>
          </div>
        </div>
      </section>

      <section className="hm-section hm-offer">
        <div className="container">
          <div className="hm-head">
            <p className="hm-eyebrow">Current offers</p>
            <h2>Make your remodel fit your budget</h2>
            <p className="hm-lead">{OFFERS.promoStrip}</p>
          </div>
          <ul className="hm-offers">
            {OFFERS.lines.map((l) => <li key={l}>{l}</li>)}
          </ul>
          <p className="center hm-more">
            <Link className="btn btn-sky btn-lg" href={OFFERS.promoCta.href}>{OFFERS.promoCta.label}</Link>
            <Link className="btn btn-outline light btn-lg" href="/offers/">See all offers</Link>
          </p>
          <p className="hm-fine">Sale ends {OFFERS.endDate}. {OFFERS.disclosure}</p>
        </div>
      </section>

      <BeforeAfter />

      <section className="hm-section hm-alt">
        <div className="container hm-split hm-split-rev">
          <div className="hm-media">
            <Image src="/wp-content/uploads/2020/10/Bath-Remodel-Indianapolis-Shower-Remodel-Indy-tub-to-shower-conversions-Superior-Bath-System.jpg" alt="Remodeled bathroom with a tiled-look shower and soaking tub" width={800} height={515} sizes="(min-width: 960px) 560px, 100vw" quality={70} />
          </div>
          <div>
            <p className="hm-eyebrow">About Superior Bath System</p>
            <h2>Local bathroom remodelers since {SITE.foundingYear}</h2>
            <p className="hm-lead">We have been providing greater Indianapolis with stunning bathroom remodeling and home improvement since {SITE.foundingYear}. Our Superior Bath division specializes in bathroom remodeling, <Link href="/tub-to-shower-conversion/">tub to shower conversion</Link>, hydrotherapy <Link href="/bath-conversions/walk-in-bathtubs/">walk-in tub installation</Link>, walk-in shower remodels and <Link href="/replacement-bathtubs/">bathtub replacement</Link>.</p>
            <ul className="hm-why">
              {WHY.map(([t, d]) => <li key={t}><strong>{t}</strong><span>{d}</span></li>)}
            </ul>
            <p className="hm-btns"><Link className="btn btn-primary" href="/about-us/">About us</Link><Link className="btn btn-outline" href="/bath-builder/">Build your bath</Link></p>
          </div>
        </div>
      </section>

      <ReviewStrip items={pickReviews('home', 3)} />

      <section className="hm-section hm-areas">
        <div className="container">
          <div className="hm-head">
            <p className="hm-eyebrow">Service areas</p>
            <h2>Bathroom remodeling near you in Greater Indianapolis</h2>
            <p className="hm-lead">From our showroom in {SITE.address.city}, our crews serve cities, towns and counties across Central Indiana. Start with a major city below, or see the full list.</p>
          </div>
          <AreaFinder limit={12} />
        </div>
      </section>

      <Faq faqs={[...page.fm.faqs, ...MORE_FAQS]} title="Bathroom remodel in Indianapolis: FAQs" />
      <QuoteBand formId="band-home" />
    </Shell>
  );
}
