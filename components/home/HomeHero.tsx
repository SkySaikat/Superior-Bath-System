import Image from 'next/image';
import Link from 'next/link';
import { Quote } from '@/components/Blocks';
import { SITE, FALLBACK_HEROES } from '@/lib/site';

export default function HomeHero() {
  return (
    <section className="hm-hero">
      <Image className="hm-hero-img" src={FALLBACK_HEROES[0]} alt="" fill priority sizes="100vw" quality={70} />
      <div className="container hm-hero-grid">
        <div className="hm-hero-copy">
          <Link href="/reviews/" className="hm-rating">
            <span className="hm-stars" aria-hidden="true">★★★★★</span>
            <span>{SITE.googleRating.value} on Google · {SITE.googleRating.count} reviews</span>
          </Link>
          <h1>#1 rated bathroom remodel company in Indianapolis</h1>
          <p className="hm-sub">Full bathroom remodels, baths, showers and walk-in bathtubs, installed fast by a local team.</p>
          <div className="hm-actions">
            <a className="btn btn-red btn-lg" href={SITE.phoneHref}>Call {SITE.phone}</a>
            <Link className="btn btn-outline light btn-lg" href="#quote">Free quote</Link>
          </div>
          <ul className="hm-ticks">
            <li>One-day installs</li>
            <li>Limited lifetime warranty</li>
            <li>BBB A+ rated</li>
            <li>Financing available</li>
          </ul>
        </div>
        <Quote formId="hero-home" heading="Reserve your free consultation" />
      </div>
    </section>
  );
}
