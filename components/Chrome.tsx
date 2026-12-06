import Link from 'next/link';
import { SITE, OFFERS, NAV, EXTERNAL_NAV, FOOTER_COLS } from '@/lib/site';

export function Promo() {
  return (
    <div className="promo">
      <div className="container">
        <span>{OFFERS.promoStrip}</span>
        <Link href={OFFERS.promoCta.href}>{OFFERS.promoCta.label}</Link>
      </div>
    </div>
  );
}

function Burger() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
  );
}

export function Header() {
  return (
    <>
      <Promo />
      <header className="header">
        <div className="container bar">
          <Link href="/" className="logo" aria-label={SITE.name + ' home'}>
            <img src={SITE.logoWhite} alt={SITE.name} width={168} height={50} />
          </Link>
          <nav className="nav" aria-label="Main">
            <ul>
              {NAV.map((n) => (
                <li key={n.href + n.label}>
                  <Link href={n.href}>{n.label}</Link>
                  {n.children && (
                    <ul className="drop">
                      {n.children.map((c) => <li key={c.href}><Link href={c.href}>{c.label}</Link></li>)}
                    </ul>
                  )}
                </li>
              ))}
              <li><a href={EXTERNAL_NAV.href} rel="noopener">{EXTERNAL_NAV.label}</a></li>
            </ul>
          </nav>
          <div className="header-cta">
            <a className="btn btn-red" href={SITE.phoneHref}>{SITE.phone}</a>
            <Link className="btn btn-sky" href="/contact-us/#quote">Free quote</Link>
          </div>
          <details className="burger">
            <summary aria-label="Menu"><Burger /></summary>
            <nav className="drawer" aria-label="Mobile">
              {NAV.map((n) => n.children ? (
                <details key={n.label}>
                  <summary>{n.label}</summary>
                  <div>
                    <Link href={n.href}>All {n.label.toLowerCase()}</Link>
                    {n.children.map((c) => <Link key={c.href} href={c.href}>{c.label}</Link>)}
                  </div>
                </details>
              ) : <Link key={n.label} href={n.href}>{n.label}</Link>)}
              <a href={EXTERNAL_NAV.href} rel="noopener">{EXTERNAL_NAV.label}</a>
            </nav>
          </details>
        </div>
      </header>
    </>
  );
}

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="container">
        <div className="top">
          <div>
            <img className="flogo" src={SITE.logoWhite} alt={SITE.name} width={190} height={57} loading="lazy" />
            <address>
              <strong style={{ color: '#fff' }}>Showroom</strong><br />
              {SITE.address.street}<br />{SITE.address.city}, {SITE.address.region} {SITE.address.zip}<br />
              <a href={SITE.phoneHref}>{SITE.phone}</a><br />
              {SITE.hours}
            </address>
            <p style={{ marginTop: 14 }}><a href={SITE.facebook} rel="noopener" target="_blank">Facebook</a></p>
          </div>
          <div className="cols">
            {FOOTER_COLS.map((c) => (
              <div key={c.title}>
                <h3>{c.title}</h3>
                <ul>{c.links.map(([l, h]) => <li key={h}><Link href={h}>{l}</Link></li>)}</ul>
              </div>
            ))}
          </div>
        </div>
        <p className="legal">{OFFERS.disclosure}</p>
        <div className="bottom">
          <span>© {year} {SITE.legalName} d/b/a {SITE.name}</span>
          <span>
            <Link href="/sitemap/">Sitemap</Link> · <Link href="/privacy-policy/">Privacy Policy</Link> · <Link href="/terms-conditions/">Terms and Conditions</Link> · <Link href="/sms-terms/">SMS Terms</Link>
          </span>
          <a href="https://builtrightdigital.com/" rel="noopener" target="_blank">Built by Built Right Digital</a>
        </div>
      </div>
    </footer>
  );
}

export function StickyCta() {
  return (
    <div className="sticky-cta">
      <a href={SITE.phoneHref}>Call {SITE.phone}</a>
      <Link href="/contact-us/#quote">Get free quote</Link>
    </div>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <StickyCta />
    </>
  );
}

export function LandingShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <div className="landing-head">
        <div className="container">
          <img src={SITE.logoWhite} alt={SITE.name} width={150} height={45} />
          <a className="btn btn-red" href={SITE.phoneHref}>{SITE.phone}</a>
        </div>
      </div>
      <main id="main">{children}</main>
      <footer className="footer"><div className="container"><p className="legal" style={{ paddingTop: 24 }}>{OFFERS.disclosure}</p><div className="bottom"><span>© {new Date().getFullYear()} {SITE.legalName} d/b/a {SITE.name}</span><span><a href="/privacy-policy/">Privacy Policy</a> · <a href="/terms-conditions/">Terms and Conditions</a> · <a href="/sms-terms/">SMS Terms</a></span></div></div></footer>
    </>
  );
}
