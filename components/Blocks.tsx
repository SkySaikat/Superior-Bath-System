import Image from 'next/image';
import Link from 'next/link';
import QuoteForm from './QuoteForm';
import { SITE, OFFERS, CONSENT_TEXT } from '@/lib/site';
import { renderMd } from '@/lib/md';
import { jsonLd } from '@/lib/schema';
import type { FAQ, Review } from '@/lib/content';

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />;
}

export function Quote(props: { formId: string; variant?: 'card' | 'band'; heading?: string; hint?: string }) {
  return <QuoteForm consent={CONSENT_TEXT} disclosure={OFFERS.disclosure} phone={SITE.phone} {...props} />;
}

export function Hero({ h1, sub, image, children, short, badges = true, actions = true }: { h1: string; sub?: string; image: string; children?: React.ReactNode; short?: boolean; badges?: boolean; actions?: boolean }) {
  return (
    <section className={'hero' + (short ? ' short' : '')}>
      <Image className="hero-img" src={image} alt="" fill priority sizes="100vw" quality={70} />
      <div className="container">
        <div>
          <h1>{h1}</h1>
          {sub && <p className="sub">{sub}</p>}
          {actions && (
            <div className="actions">
              <a className="btn btn-red btn-lg" href={SITE.phoneHref}>Call {SITE.phone}</a>
              <Link className="btn btn-outline light btn-lg" href="#quote">Free quote</Link>
            </div>
          )}
          {badges && <div className="badges"><span>One-day installs</span><span>Lifetime warranty</span><span>BBB A+ rated</span><span>Financing available</span></div>}
        </div>
        {children}
      </div>
    </section>
  );
}

export function TrustBar() {
  return (
    <div className="trust">
      <div className="container">
        <Link href="/reviews/" className="rate" style={{ textDecoration: 'none', color: 'inherit' }}>
          <span className="stars" aria-hidden="true">★★★★★</span>
          <span>{SITE.googleRating.value} on Google · {SITE.googleRating.count} reviews</span>
        </Link>
        <span>BBB A+ rated</span>
        <span>Limited lifetime warranty</span>
        <span>Made in the USA</span>
        <span>Serving Indiana since {SITE.foundingYear}</span>
      </div>
    </div>
  );
}

export function Crumbs({ items }: { items: { name: string; path: string }[] }) {
  if (items.length < 2) return null;
  return (
    <nav className="crumbs container" aria-label="Breadcrumb">
      <ol>
        {items.map((it, i) => <li key={it.path}>{i < items.length - 1 ? <Link href={it.path}>{it.name}</Link> : <span aria-current="page">{it.name}</span>}</li>)}
      </ol>
    </nav>
  );
}

export function Faq({ faqs, title = 'Frequently asked questions' }: { faqs: FAQ[]; title?: string }) {
  if (!faqs.length) return null;
  return (
    <section className="section alt">
      <div className="container">
        <h2 className="center">{title}</h2>
        <div className="faq">
          {faqs.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <div className="ans" dangerouslySetInnerHTML={{ __html: renderMd(f.a) }} />
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ReviewCard({ r, compact }: { r: Review; compact?: boolean }) {
  const d = new Date(r.date.replace(' ', 'T') + 'Z');
  const when = isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  return (
    <figure className={'review' + (compact ? ' compact' : '')} style={{ margin: 0 }}>
      <div className="stars" aria-label={`${r.rating} out of 5 stars`}>{'★'.repeat(r.rating)}</div>
      {r.title && <div className="t">{r.title}</div>}
      <blockquote>{r.content}</blockquote>
      <footer>{r.name}{when ? ` · ${when}` : ''}</footer>
    </figure>
  );
}

export function ReviewStrip({ items }: { items: Review[] }) {
  return (
    <section className="section">
      <div className="container">
        <p className="eyebrow center">Customer reviews</p>
        <h2 className="center">Homeowners across Central Indiana recommend us</h2>
        <div className="grid g3" style={{ marginTop: 28 }}>{items.map((r) => <ReviewCard key={r.id} r={r} />)}</div>
        <p className="center" style={{ marginTop: 26 }}><Link className="btn btn-outline" href="/reviews/">Read all reviews</Link></p>
      </div>
    </section>
  );
}

export function QuoteBand({ formId, heading = 'Get your free quote' }: { formId: string; heading?: string }) {
  return (
    <section className="band" aria-labelledby={formId + '-h'}>
      <Image className="band-bg" src="/images/generated/texture-water-navy.png" alt="" fill sizes="100vw" quality={55} />
      <div className="container">
        <div>
          <p className="eyebrow">Sale ends {OFFERS.endDate}</p>
          <h2 id={formId + '-h'}>{heading}</h2>
          <ul className="offers">{OFFERS.lines.map((l) => <li key={l}>{l}</li>)}</ul>
          <p className="end">Call <a href={SITE.phoneHref} style={{ color: '#fff', fontWeight: 700 }}>{SITE.phone}</a> or send a request. Free, no-pressure estimates.</p>
        </div>
        <Quote formId={formId} variant="band" heading="Request your free quote" />
      </div>
    </section>
  );
}

export function LinkList({ title, links }: { title: string; links: { name: string; path: string }[] }) {
  if (!links.length) return null;
  return (
    <div className="related">
      <h2>{title}</h2>
      <ul className="chips">{links.map((l) => <li key={l.path}><Link href={l.path}>{l.name}</Link></li>)}</ul>
    </div>
  );
}

export function Prose({ html }: { html: string }) {
  return <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />;
}
