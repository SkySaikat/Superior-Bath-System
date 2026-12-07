import Link from 'next/link';
import { SITE, OFFERS, NAV, EXTERNAL_NAV, FOOTER_COLS } from '@/lib/site';

export function Promo() {
  return (
    <div className="promo">
      <div className="container">
        <div className="promo-msg">
          <span>{OFFERS.promoStrip}</span>
          <Link className="promo-cta" href={OFFERS.promoCta.href}>{OFFERS.promoCta.label}</Link>
        </div>
        <a className="promo-ext" href={EXTERNAL_NAV.href} rel="noopener">{EXTERNAL_NAV.label} ↗</a>
      </div>
    </div>
  );
}

function Svg({ d, size = 24, sw = 2 }: { d: string; size?: number; sw?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
  );
}
const ICON = {
  burger: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6L6 18',
  chevron: 'M6 9l6 6 6-6',
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
};

/** Short, generic descriptions shown in the desktop menu panels (keyed by href). */
const DESC: Record<string, string> = {
  '/bathrooms/renovation/': 'Full bathroom remodels, planned around your space.',
  '/bathrooms/one-day-baths/': 'Acrylic baths and showers installed in as little as a day.',
  '/replacement-bathtubs/': 'Swap a worn tub for a fresh new one.',
  '/accessible-bathrooms/': 'Safer, easier bathing spaces for every stage of life.',
  '/bath-surrounds/': 'Wall panels that finish the tub area.',
  '/bathrooms/dreamstone/': 'Explore the Dreamstone collection.',
  '/bathrooms/installers/': 'Professional installation by our crew.',
  '/bathrooms/tile-bathroom-renovation/': 'Classic tile, designed for your bathroom.',
  '/shower-remodel/': 'Update the whole shower area.',
  '/shower-surrounds/': 'Wall panels for your shower.',
  '/shower-enclosures/': 'Doors and enclosures to complete the look.',
  '/acrylic-showers/': 'Low-maintenance acrylic, no grout to scrub.',
  '/custom-tile-showers/': 'Custom tile showers built for you.',
  '/shower-pans/': 'The base your shower is built on.',
  '/tub-to-shower-conversion/': 'Replace a tub with a walk-in style shower.',
  '/shower-to-tub-conversion/': 'Swap a shower for a full-size tub.',
  '/bath-conversions/tub-to-tile/': 'Turn a tub into a tile shower.',
  '/bath-conversions/walk-in-bathtubs/': 'Deep soaking tubs with a low step-in door.',
  '/bath-conversions/therapeutic-tubs/': 'Soaking tubs with therapy features.',
  '/bath-conversions/onyx/': 'Solid-surface shower bases and wall panels.',
  '/wall-colors/': 'Browse wall panel colors.',
  '/bathrooms/color-patterns/': 'Colors and patterns to match your style.',
  '/bathrooms/accessories/': 'Finishing touches for your bath.',
  '/bathrooms/cabinetry/': 'Vanities and storage options.',
  '/bathrooms/flooring-options/': 'Flooring to complete the room.',
  '/bath-builder/': 'Plan your bath step by step.',
};

export function Header() {
  return (
    <>
      <Promo />
      <header className="header">
        <div className="container wide bar">
          <Link href="/" className="logo" aria-label={SITE.name + ' home'}>
            <img src={SITE.logoWhite} alt={SITE.name} width={164} height={49} />
          </Link>
          <nav className="nav" aria-label="Main">
            <ul>
              {NAV.map((n) => {
                const compact = !!n.children && n.children.length > 8;
                return (
                  <li key={n.href + n.label} className={n.children ? 'has-drop' : undefined}>
                    <Link href={n.href}>{n.label}{n.children && <Svg d={ICON.chevron} size={14} sw={2.4} />}</Link>
                    {n.children && (
                      <ul className={'drop' + (compact ? ' compact' : '')}>
                        {n.children.map((c) => (
                          <li key={c.href}>
                            <Link href={c.href}>{c.label}{DESC[c.href] && <small>{DESC[c.href]}</small>}</Link>
                          </li>
                        ))}
                        <li className="drop-all"><Link href={n.href}>All {n.label.toLowerCase()}</Link></li>
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="header-cta">
            <Link className="btn btn-outline light btn-quote" href="/contact-us/#quote">Free quote</Link>
            <a className="btn btn-red" href={SITE.phoneHref}><Svg d={ICON.phone} size={18} />{SITE.phone}</a>
          </div>
          <div className="header-mobile">
            <a className="icon-btn call" href={SITE.phoneHref} aria-label={'Call ' + SITE.phone}><Svg d={ICON.phone} size={20} /></a>
            <details className="burger">
              <summary aria-label="Menu"><span className="ico-open"><Svg d={ICON.burger} /></span><span className="ico-close"><Svg d={ICON.close} /></span></summary>
              <nav className="drawer" aria-label="Mobile">
                {NAV.map((n) => n.children ? (
                  <details key={n.label}>
                    <summary>{n.label}</summary>
                    <div>
                      <Link className="all" href={n.href}>All {n.label.toLowerCase()}</Link>
                      {n.children.map((c) => <Link key={c.href} href={c.href}>{c.label}</Link>)}
                    </div>
                  </details>
                ) : <Link key={n.label} href={n.href}>{n.label}</Link>)}
                <a href={EXTERNAL_NAV.href} rel="noopener">{EXTERNAL_NAV.label} ↗</a>
              </nav>
            </details>
          </div>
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
            <span className="flogo" role="img" aria-label={SITE.name} style={{ '--logo': `url(${SITE.logoWhite})` } as React.CSSProperties} />
            <address>
              <strong>Showroom</strong><br />
              {SITE.address.street}<br />{SITE.address.city}, {SITE.address.region} {SITE.address.zip}<br />
              <a className="phone" href={SITE.phoneHref}>{SITE.phone}</a><br />
              {SITE.hours}
            </address>
            <p style={{ marginTop: 12 }}><a href={SITE.facebook} rel="noopener" target="_blank">Facebook</a></p>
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
      <footer className="footer"><div className="container"><p className="legal" style={{ borderTop: 0, paddingTop: 40 }}>{OFFERS.disclosure}</p><div className="bottom"><span>© {new Date().getFullYear()} {SITE.legalName} d/b/a {SITE.name}</span><span><a href="/privacy-policy/">Privacy Policy</a> · <a href="/terms-conditions/">Terms and Conditions</a> · <a href="/sms-terms/">SMS Terms</a></span></div></div></footer>
    </>
  );
}
