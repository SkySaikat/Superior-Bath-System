import Link from 'next/link';
import Image from 'next/image';
import '@/app/templates.css';
import { Shell, LandingShell } from './Chrome';
import { Hero, TrustBar, Crumbs, Faq, ReviewStrip, QuoteBand, Prose, JsonLd, Quote } from './Blocks';
import { Benefits, Sec, Head, Facts, Glance, Steps, CostFactors, BeforeAfterStrip, CardGrid, ChipRow, ShareLinks, AuthorBox, Toc, authorOf } from './templates/parts';
import { FilterGrid } from './templates/Filters';
import { serviceContentFor, mergeFaqs } from './templates/serviceContent';
import { cityFor, isHubPath, serviceNameOf, otherAreas, topicFor, rotate, localFaqs, hubList, type City } from './templates/local';
import { tidyMd, tidyHtml, packageCards, faqFromMd, dropLinkList, sentenceCase, cleanTitle } from './templates/tidy';
import { allPages, classOf, getPage, heroFor, pageH1, pickReviews, posts, readData, stripFirstH1, titleCase, hashStr, cityHubs, childrenOf, type Page } from '@/lib/content';
import { renderMd, toc, plainText } from '@/lib/md';
import { pageGraph } from '@/lib/schema';
import { LANDING_PATHS, SITE, NAV, FALLBACK_HEROES } from '@/lib/site';

const CORE_FOR: Record<string, [string, string]> = {
  'replacement-showers': ['Replacement showers', '/replacement-showers/'],
  'new-bathtubs': ['Replacement bathtubs', '/replacement-bathtubs/'],
  'replacement-bathtubs': ['Replacement bathtubs', '/replacement-bathtubs/'],
  'bath-conversions': ['Bath conversions', '/bath-conversions/'],
  'walk-in-bathtubs': ['Walk-in bathtubs', '/bath-conversions/walk-in-bathtubs/'],
  'accessible-bathroom-remodel': ['Accessible bathrooms', '/accessible-bathrooms/'],
  'tub-to-shower-conversion': ['Tub to shower conversion', '/tub-to-shower-conversion/'],
  'shower-to-tub-conversion': ['Shower to tub conversion', '/shower-to-tub-conversion/'],
};

export function crumbsFor(page: Page): { name: string; path: string }[] {
  const out = [{ name: 'Home', path: '/' }];
  const segs = page.path.split('/').filter(Boolean);
  const cls = classOf(page.path);
  if (page.fm.type === 'blog-post') {
    const isCase = page.path.startsWith('/case-study/') || (page.fm.categories || []).includes('Case Study');
    out.push(isCase && getPage('/case-studies/') ? { name: 'Case studies', path: '/case-studies/' } : { name: 'Blog', path: '/blog/' });
  }
  else if (cls === 'city-hub' || cls === 'city-service') {
    out.push({ name: 'Service areas', path: '/service-areas/' });
    if (cls === 'city-service') out.push({ name: titleCase(segs[0]), path: `/${segs[0]}/` });
  } else if (page.fm.type === 'event') out.push({ name: 'Events', path: '/events/' });
  else {
    for (let i = 1; i < segs.length; i++) {
      const p = '/' + segs.slice(0, i).join('/') + '/';
      const a = getPage(p);
      if (a) out.push({ name: a.fm.title, path: p });
    }
  }
  out.push({ name: page.fm.title, path: page.path });
  return out;
}

function areaName(page: Page) {
  const segs = page.path.split('/').filter(Boolean);
  const cls = classOf(page.path);
  return cls === 'city-hub' || cls === 'city-service' ? titleCase(segs[0]) : undefined;
}

/* ---------- small helpers ---------- */

const NO_FLAT_LOCAL = new Set([...LANDING_PATHS, '/service-areas/', '/contact-us/', '/about-us/']);
const SERVICE_GROUPS = ['Bathrooms', 'Showers', 'Tile Bathrooms', 'Bath Conversions'];
const SERVICE_HREFS = new Set(NAV.filter((n) => SERVICE_GROUPS.includes(n.label)).flatMap((n) => [n.href, ...(n.children || []).map((c) => c.href)]));

/** Hero image that next/image can load: local paths only (author archives point at a remote gravatar). */
function safeHero(page: Page) {
  const img = heroFor(page).replace(SITE.url, '');
  return img.startsWith('/') ? img : FALLBACK_HEROES[hashStr(page.path) % FALLBACK_HEROES.length];
}

function clip(s: string | null | undefined, n: number) {
  const t = plainText(s || '');
  if (t.length <= n) return t;
  const cut = t.slice(0, n);
  return cut.slice(0, Math.max(cut.lastIndexOf(' '), n - 20)).replace(/[,.;:\s]+$/, '') + '…';
}

const fmtDate = (s: string, opts: Intl.DateTimeFormatOptions = { month: 'long', day: 'numeric', year: 'numeric' }) => new Date(s.replace(' ', 'T') + 'Z').toLocaleDateString('en-US', { ...opts, timeZone: 'UTC' });

const GENERIC_STEPS = [
  { title: 'Request your free quote', text: `Call ${SITE.phone} or send the quote form and tell us what you would like to change in your bathroom.` },
  { title: 'Plan your design', text: 'Talk through the layout, colors, surfaces and fixtures with our team, and ask any questions about financing.' },
  { title: 'Installation and care', text: 'Our team handles the installation and explains how to care for your new surfaces.' },
];

/** Column count that avoids a lonely last row. */
const bestCols = (n: number): 3 | 4 => (n === 4 || n === 7 || n === 8 || (n > 9 && n % 4 !== 1 && n % 3 !== 0) ? 4 : 3);

type Layout = 'service' | 'hub' | 'city-service' | 'local' | 'case-index' | 'page';

function layoutFor(page: Page, city: City | null): Layout {
  const cls = classOf(page.path);
  if (page.path === '/case-studies/') return 'case-index';
  if (cls === 'city-hub' || isHubPath(page.path)) return 'hub';
  if (cls === 'city-service') return 'city-service';
  if (cls === 'local-seo-landing' || cls === 'service-area') return 'local';
  if (cls === 'service-child' || cls === 'deep-child' || SERVICE_HREFS.has(page.path) || serviceContentFor(page.path)) return 'service';
  if (cls === 'core/other' && city && !NO_FLAT_LOCAL.has(page.path) && page.path.split('/').filter(Boolean).length === 1) return 'local';
  return 'page';
}

function AnswerBlock({ text }: { text: string }) {
  if (!text) return null;
  return <div className="answer"><p>{text}</p></div>;
}

function relatedPosts(page: Page, n = 3): Page[] {
  const stop = new Set(['bathroom', 'bathrooms', 'remodel', 'remodeling', 'indianapolis', 'indiana', 'replacement', 'services', 'service', 'with', 'your', 'best']);
  const words = (page.fm.title + ' ' + page.path).toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 3 && !stop.has(w));
  return posts()
    .map((p) => ({ p, s: words.reduce((a, w) => a + (p.fm.title.toLowerCase().includes(w) ? 1 : 0), 0) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, n)
    .map((x) => x.p);
}

function ReadingList({ list, title = 'From the blog' }: { list: Page[]; title?: string }) {
  if (!list.length) return null;
  return (
    <Sec tone="alt" label="tp-read-h">
      <Head eyebrow="Keep reading" title={title} id="tp-read-h" />
      <div className="tp-cards">{list.map((p) => <PostCard key={p.path} p={p} />)}</div>
    </Sec>
  );
}

function WhereWeWork({ page }: { page: Page }) {
  const off = hashStr(page.path) % 55;
  const links = cityHubs().slice(off, off + 12).map((c) => ({ name: c.name, path: c.path })).concat([{ name: 'All service areas', path: '/service-areas/' }]);
  return <ChipRow title="Where we work" links={links} id="tp-where-h" />;
}

/* ---------- generic pages ---------- */

export function GenericView({ page }: { page: Page }) {
  const cls = classOf(page.path);
  const crumbs = crumbsFor(page);
  const image = safeHero(page);
  const city = cityFor(page);
  const layout = layoutFor(page, city);
  const isLocation = cls === 'city-hub' || cls === 'city-service' || cls === 'local-seo-landing' || cls === 'service-area';
  const kind = page.path === '/contact-us/' ? 'contact' : page.path === '/about-us/' ? 'about' : isLocation ? 'location' : cls === 'core/other' || cls === 'service-child' || cls === 'deep-child' ? 'service' : 'page';
  const hubKids = layout === 'hub' && city ? childrenOf(city.path) : [];
  const body = dropLinkList(tidyMd(stripFirstH1(page.body)), new Set(hubKids.map((c) => c.path)));
  const html = tidyHtml(packageCards(renderMd(body)));
  const faqPage = layout === 'page' ? faqFromMd(body) : null;
  const headings = faqPage ? [] : toc(body);
  const special = page.path === '/gallery/' ? 'gallery' : page.path === '/thank-you/' ? 'thanks' : page.path === '/contact-us/' ? 'contact' : null;
  const wide = html.includes('tp-pkgs');
  const content = layout === 'service' ? serviceContentFor(page.path) : null;
  const pageFaqs = page.fm.faqs || [];
  const schemaFaqs = mergeFaqs(pageFaqs, content?.faqs || []);
  const formId = 'hero-' + (page.path.replace(/\W+/g, '-').replace(/^-|-$/g, '') || 'home');
  const data = pageGraph(page, kind as never, crumbs, { faqs: schemaFaqs, areaName: areaName(page), image });
  const answer = page.fm.answer || '';
  const intro = content?.intro || '';
  const serviceName = city ? serviceNameOf(page, city) : page.fm.title;
  const hubChildren = hubKids;
  const shortTitle = (c: Page) => (city ? serviceNameOf(c, city) : c.fm.title).replace(new RegExp(`^${city?.name || '#'}\\s+`, 'i'), '').replace(/,\s*$/, '');
  const cityChildren = (layout === 'city-service' || layout === 'local') && city ? childrenOf(city.path).filter((c) => c.path !== page.path) : [];
  const localQa = city ? localFaqs(city, layout === 'hub' ? null : serviceName, layout === 'hub' ? hubChildren : [page, ...cityChildren]) : [];
  const faqs = city ? mergeFaqs(pageFaqs, localQa) : schemaFaqs;
  const topic = topicFor(serviceName, page.path);
  const segs = page.path.split('/').filter(Boolean);
  const core = layout === 'city-service' ? CORE_FOR[segs[1]] : undefined;

  const hero = (
    <>
      <Hero h1={sentenceCase(pageH1(page))} sub={special === 'thanks' ? undefined : page.fm.hero_subtitle} image={image} short={special === 'thanks'} badges={special !== 'thanks'} actions={special !== 'thanks'}>
        {special !== 'thanks' && <Quote formId={formId} />}
      </Hero>
      <TrustBar />
      <Crumbs items={crumbs} />
    </>
  );

  /* location facts shared by hub / city-service / local */
  const facts = city && layout !== 'service' && layout !== 'page'
    ? [
        { label: layout === 'hub' ? 'Service area' : 'Service', value: layout === 'hub' ? `${city.name}, IN` : serviceName },
        { label: layout === 'hub' ? 'Services listed' : 'Area', value: layout === 'hub' ? (hubChildren.length ? `${hubChildren.length} in ${city.name}` : 'Call to ask') : `${city.name}, IN` },
        { label: 'Showroom', value: `${SITE.address.city}, ${SITE.address.region}` },
        { label: 'Estimates', value: 'Free and no-pressure' },
      ]
    : null;

  return (
    <Shell>
      <JsonLd data={data} />
      {hero}

      {/* ---------- SERVICE ---------- */}
      {layout === 'service' && (
        <>
          {(intro || answer) && (
            <section className="tp-sec tight" aria-label="Overview">
              <div className="container tp-intro">
                <div>
                  <p className="eyebrow">Overview</p>
                  <p className="lead tp-lead">{intro || answer}</p>
                  {intro && answer && answer !== intro && <AnswerBlock text={answer} />}
                </div>
                <Glance />
              </div>
            </section>
          )}
          {content && <Benefits items={content.benefits} />}
          <section className="tp-sec" aria-label="Details">
            <div className={'container tp-doc' + (headings.length < 3 ? ' cols2' : '')}>
              <Toc items={headings} />
              <div className="tp-doc-main">
                <Toc items={headings} mobile />
                <Prose html={html} />
              </div>
              {headings.length < 3 && <DocAside />}
            </div>
          </section>
          {content ? <Steps items={content.process} title="What the process looks like" tone="alt" /> : <Steps items={GENERIC_STEPS} title="What to expect" tone="alt" />}
          {content && <CostFactors items={content.costFactors} comparison={content.comparison} />}
          <BeforeAfterStrip seed={page.path} tone="alt" />
          <ReviewStrip items={pickReviews(page.path, 3)} />
          <Faq faqs={schemaFaqs} />
          <ServiceRelated page={page} />
          <ReadingList list={relatedPosts(page)} />
        </>
      )}

      {/* ---------- CITY HUB ---------- */}
      {layout === 'hub' && city && (
        <>
          <section className="tp-sec tight" aria-label="At a glance"><div className="container"><Facts items={facts!} /></div></section>
          {hubChildren.length > 0 && (
            <Sec tone="alt" label="tp-city-svc-h">
              <Head eyebrow="Services" title={`Bath and shower services in ${city.name}`} lead={`Choose a service to see how we can help in ${city.name}.`} id="tp-city-svc-h" />
              <CardGrid cols={bestCols(hubChildren.length)} items={hubChildren.map((c) => ({ title: shortTitle(c), text: clip(c.fm.seo_description || c.fm.summary, 120), href: c.path, cta: 'View service' }))} />
            </Sec>
          )}
          <section className="tp-sec" aria-label="About this area">
            <div className="container tp-doc cols2">
              <div className="tp-doc-main">
                <AnswerBlock text={answer} />
                <Prose html={html} />
              </div>
              <Glance title={`Remodeling in ${city.name}`} />
            </div>
          </section>
          <Steps items={GENERIC_STEPS} title={`How a project in ${city.name} works`} tone="alt" />
          <ReviewStrip items={pickReviews(page.path, 3)} />
          <Faq faqs={faqs} />
          <Sec label="tp-near-h">
            <ChipRow title="Other areas we serve" links={otherAreas(city.slug, 12).map((c) => ({ name: c.name.replace(/, IN$/, ''), path: c.path }))} id="tp-near-h" />
            <p className="tp-more-link"><Link href="/service-areas/">See all service areas →</Link></p>
          </Sec>
        </>
      )}

      {/* ---------- CITY + SERVICE / FLAT LOCAL ---------- */}
      {(layout === 'city-service' || layout === 'local') && (
        <>
          {facts && <section className="tp-sec tight" aria-label="At a glance"><div className="container"><Facts items={facts} /></div></section>}
          <section className="tp-sec" aria-label="Details">
            <div className="container tp-doc cols2">
              <div className="tp-doc-main">
                {headings.length >= 5 && <Toc items={headings} mobile />}
                <AnswerBlock text={answer} />
                <Prose html={html} />
              </div>
              <aside className="tp-glance tp-links" aria-label="Related pages">
                <h2>{city ? `${serviceName} in ${city.name}` : serviceName}</h2>
                <ul>
                  {city && <li><Link href={city.path}>All services in {city.name}</Link></li>}
                  {core && <li><Link href={core[1]}>About {core[0].toLowerCase()}</Link></li>}
                  <li><Link href="/special-financing/">Pricing and financing</Link></li>
                  <li><Link href="/reviews/">Customer reviews</Link></li>
                  <li><Link href="/service-areas/">All service areas</Link></li>
                </ul>
                <a className="btn btn-primary" href={SITE.phoneHref}>Call {SITE.phone}</a>
              </aside>
            </div>
          </section>
          {layout === 'city-service' && (
            <Sec tone="alt" label="tp-plan-h">
              <Head eyebrow="Plan ahead" title={`Planning your ${serviceName.toLowerCase()}${city ? ` in ${city.name}` : ''}`} lead="Thinking these through before your estimate helps you get more from the conversation." id="tp-plan-h" />
              <div className="tp-two">
                <div className="tp-panel">
                  <h3>Things to decide</h3>
                  <ul className="tp-checks">{rotate(topic.steps, page.path, 5).map((x) => <li key={x}>{x}</li>)}</ul>
                </div>
                <div className="tp-panel">
                  <h3>Questions to ask any contractor</h3>
                  <ul className="tp-checks q">{rotate(topic.ask, page.path + 'q').map((x) => <li key={x}>{x}</li>)}</ul>
                </div>
              </div>
            </Sec>
          )}
          {city && cityChildren.length > 0 && (
            <Sec label="tp-more-svc-h">
              <Head eyebrow={city.name} title={`More services in ${city.name}`} id="tp-more-svc-h" />
              <CardGrid cols={bestCols(Math.min(8, cityChildren.length))} items={cityChildren.slice(0, 8).map((c) => ({ title: shortTitle(c), text: clip(c.fm.seo_description || c.fm.summary, 90), href: c.path, cta: 'View' }))} />
            </Sec>
          )}
          {layout === 'local' && <Steps items={GENERIC_STEPS} title="What to expect" tone="alt" />}
          <ReviewStrip items={pickReviews(page.path, 3)} />
          <Faq faqs={faqs} />
          {city && (
            <Sec label="tp-near-h">
              <NearbyLinks page={page} city={city} />
            </Sec>
          )}
        </>
      )}

      {/* ---------- CASE STUDY INDEX ---------- */}
      {layout === 'case-index' && <CaseStudyIndex html={html} />}

      {/* ---------- PLAIN PAGES ---------- */}
      {layout === 'page' && special === 'thanks' && <ThankYou />}
      {layout === 'page' && special === 'gallery' && <Gallery seed={page.path} />}
      {layout === 'page' && !special?.match(/thanks|gallery/) && (
        <>
          <section className="tp-sec" aria-label="Content">
            <div className={'container tp-doc' + (wide ? ' tp-wide' : headings.length < 3 ? ' cols2' : '')}>
              <Toc items={headings} />
              <div className="tp-doc-main">
                <Toc items={headings} mobile />
                <AnswerBlock text={answer} />
                {faqPage ? (
                  <>
                    {plainText(faqPage.intro).length > 0 && <Prose html={tidyHtml(renderMd(faqPage.intro))} />}
                    <div className="faq tp-faq-page">
                      {faqPage.items.map((f) => (
                        <details key={f.q}>
                          <summary>{f.q}</summary>
                          <div className="ans" dangerouslySetInnerHTML={{ __html: renderMd(f.a) }} />
                        </details>
                      ))}
                    </div>
                    {faqPage.outro && <Prose html={renderMd(faqPage.outro)} />}
                  </>
                ) : <Prose html={html} />}
              </div>
              {!wide && headings.length < 3 && (special === 'contact' ? <ContactCard /> : <DocAside self={page.path} />)}
            </div>
          </section>
          <Faq faqs={faqs} />
        </>
      )}

      {special !== 'thanks' && special !== 'contact' && <QuoteBand formId={'band-' + formId} />}
    </Shell>
  );
}

const ASIDE_LINKS: [string, string][] = [
  ['Pricing', '/pricing/'], ['Financing', '/special-financing/'], ['Customer reviews', '/reviews/'],
  ['Project gallery', '/gallery/'], ['Frequently asked questions', '/faq/'],
];

function DocAside({ self }: { self?: string }) {
  const links = ASIDE_LINKS.filter(([, h]) => h !== self).slice(0, 4);
  return (
    <aside className="tp-glance tp-links" aria-label="Helpful links">
      <h2>Ready when you are</h2>
      <ul>{links.map(([n, h]) => <li key={h}><Link href={h}>{n}</Link></li>)}</ul>
      <a className="btn btn-primary" href={SITE.phoneHref}>Call {SITE.phone}</a>
    </aside>
  );
}

function ContactCard() {
  const a = SITE.address;
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${a.street}, ${a.city}, ${a.region} ${a.zip}`)}`;
  return (
    <aside className="tp-glance tp-contact" aria-label="Contact details">
      <h2>Talk to our team</h2>
      <dl>
        <div><dt>Phone</dt><dd><a href={SITE.phoneHref}>{SITE.phone}</a></dd></div>
        <div><dt>Showroom</dt><dd>{a.street}<br />{a.city}, {a.region} {a.zip}</dd></div>
        <div><dt>Hours</dt><dd>{SITE.hours}</dd></div>
      </dl>
      <a className="btn btn-primary" href={SITE.phoneHref}>Call {SITE.phone}</a>
      <a className="btn btn-outline" href={map} target="_blank" rel="noopener noreferrer">Get directions</a>
    </aside>
  );
}

function ThankYou() {
  const next = [
    { title: 'Read customer reviews', text: 'Hear from homeowners across Central Indiana.', href: '/reviews/', cta: 'Read reviews' },
    { title: 'See before and after photos', text: 'Real bathrooms, before and after the remodel.', href: '/before-and-after/', cta: 'View photos' },
    { title: 'Explore financing', text: 'Payment options to talk through at your estimate.', href: '/special-financing/', cta: 'See options' },
  ];
  return (
    <>
      <section className="tp-sec" aria-labelledby="tp-ty-h">
        <div className="container tp-thanks">
          <span className="tick" aria-hidden="true" />
          <h2 id="tp-ty-h">Your request is in</h2>
          <p className="lead">Thank you for choosing {SITE.name}. A member of our team will be in touch shortly.</p>
          <p>Want to talk now? Call us at <a href={SITE.phoneHref}>{SITE.phone}</a> ({SITE.hours}).</p>
          <p><Link className="btn btn-outline" href="/">Back to the home page</Link></p>
        </div>
      </section>
      <Sec tone="alt" label="tp-ty-next">
        <Head center eyebrow="While you wait" title="Get ready for your estimate" id="tp-ty-next" />
        <CardGrid cols={3} items={next} />
      </Sec>
    </>
  );
}

function Gallery({ seed }: { seed: string }) {
  const cases = posts().filter((p) => categoryLabel(p) === 'Case study' && postImage(p)).slice(0, 6);
  return (
    <>
      <BeforeAfterStrip seed={seed} count={8} title="Before and after" lead="Real Central Indiana bathrooms, before and after the remodel." />
      {cases.length > 0 && (
        <Sec tone="alt" label="tp-gal-cases">
          <Head eyebrow="Real projects" title="Recent case studies" lead="See how each project came together, from the old bathroom to the finished space." id="tp-gal-cases" />
          <div className="tp-cards">{cases.map((p) => <PostCard key={p.path} p={p} />)}</div>
          <p className="tp-more-link"><Link href="/case-studies/">All case studies →</Link></p>
        </Sec>
      )}
    </>
  );
}

/**
 * Two short, non-overlapping link rows: the same service in nearby communities (same region first),
 * then other nearby communities. Capped at 8 each so the 400+ city pages stay useful, not link-farmy.
 */
function NearbyLinks({ page, city }: { page: Page; city: City }) {
  const segs = page.path.split('/').filter(Boolean);
  const near = otherAreas(city.slug + page.path, 40);
  const rank = new Map(near.map((c, i) => [c.path, i]));
  let same: { name: string; path: string }[] = [];
  let isNear = false;
  if (classOf(page.path) === 'city-service') {
    const hub = (p: Page) => '/' + p.path.split('/')[1] + '/';
    const all = allPages().filter((p) => classOf(p.path) === 'city-service' && p.path.split('/')[2] === segs[1] && p.path !== page.path);
    const nearFirst = all.filter((p) => rank.has(hub(p))).sort((a, b) => rank.get(hub(a))! - rank.get(hub(b))!);
    isNear = nearFirst.length >= 3;
    const start = all.length ? hashStr(page.path) % all.length : 0;
    const picks = isNear ? nearFirst : Array.from({ length: Math.min(8, all.length) }, (_, i) => all[(start + i * 5) % all.length]);
    same = picks.slice(0, 8).map((p) => ({ name: titleCase(p.path.split('/')[1]), path: p.path }));
  }
  const taken = new Set(same.map((s) => '/' + s.path.split('/')[1] + '/'));
  const others = near.filter((c) => !taken.has(c.path)).slice(0, 8).map((c) => ({ name: c.name.replace(/, IN$/, ''), path: c.path }));
  const core = CORE_FOR[segs[1]];
  return (
    <div className="tp-nearby">
      <ChipRow title={`${core ? core[0] : serviceNameOf(page, city)} ${isNear ? `near ${city.name}` : 'in other cities'}`} links={same} id="tp-same-h" />
      <ChipRow title="Other areas we serve" links={[...others, { name: 'All service areas', path: '/service-areas/' }]} id="tp-near-h" />
    </div>
  );
}

function ServiceRelated({ page }: { page: Page }) {
  const group = NAV.find((n) => n.children?.some((c) => c.href === page.path) || n.href === page.path);
  const sibs = (group?.children || []).filter((c) => c.href !== page.path).map((c) => ({ title: c.label, text: clip(getPage(c.href)?.fm.seo_description || getPage(c.href)?.fm.summary, 100), href: c.href, cta: 'Explore' }));
  const kids = childrenOf(page.path).map((c) => ({ title: c.fm.title, text: clip(c.fm.seo_description || c.fm.summary, 100), href: c.path, cta: 'Explore' }));
  const items = [...kids, ...sibs].slice(0, 6);
  return (
    <Sec label="tp-rel-h">
      {items.length > 0 && (
        <>
          <Head eyebrow="Keep exploring" title="Related services" id="tp-rel-h" />
          <CardGrid cols={bestCols(items.length)} items={items} />
        </>
      )}
      <div className={items.length ? 'tp-gap' : ''}><WhereWeWork page={page} /></div>
    </Sec>
  );
}

function CaseStudyIndex({ html }: { html: string }) {
  const list = posts().filter((p) => p.path.startsWith('/case-study/') || (p.fm.categories || []).includes('Case Study'));
  return (
    <>
      {plainText(html).length > 0 && <section className="tp-sec tight"><div className="container"><Prose html={html} /></div></section>}
      <Sec label="tp-cases-h">
        <Head eyebrow="Real projects" title={`${list.length} case studies from across Central Indiana`} id="tp-cases-h" />
        <FilterGrid options={[{ key: 'all', label: 'All', count: list.length }]} noun="case studies" pageSize={12} items={list.map((p) => ({ id: p.path, tags: [], node: <PostCard p={p} /> }))} />
      </Sec>
    </>
  );
}

/* ---------- blog ---------- */

function postImage(p: Page) {
  return p.fm.og_image && !/Warranty|bbb|Made-in|logo|gravatar/i.test(p.fm.og_image) ? p.fm.og_image.replace(SITE.url, '') : '';
}

export function categoryLabel(p: Page) {
  const c = p.path.startsWith('/case-study/') || (p.fm.categories || []).includes('Case Study') ? 'Case study' : 'Article';
  return c;
}

export function readMinutes(p: Page) {
  return Math.max(2, Math.round((p.fm.word_count || 800) / 220));
}

export function PostView({ page }: { page: Page }) {
  const crumbs = crumbsFor(page);
  const image = postImage(page) || safeHero(page);
  const body = tidyMd(stripFirstH1(page.body));
  const html = tidyHtml(renderMd(body));
  const t = toc(body);
  const isCase = categoryLabel(page) === 'Case study';
  const pool = posts().filter((p) => p.path !== page.path);
  const cats = new Set(page.fm.categories || []);
  const sameKind = pool.filter((p) => (categoryLabel(p) === 'Case study') === isCase);
  const scored = sameKind.filter((p) => (p.fm.categories || []).some((c) => cats.has(c)) && (p.fm.categories || []).length > 0);
  const related = [...scored, ...sameKind.filter((p) => !scored.includes(p))].slice(0, 3);
  const faqs = page.fm.faqs || [];
  const data = pageGraph(page, 'post', crumbs, { faqs, image });
  const author = authorOf(page.fm.author);
  const date = page.fm.published ? fmtDate(page.fm.published) : '';
  const upd = page.fm.modified ? fmtDate(page.fm.modified) : '';
  const city = cityFor({ ...page, path: '/' + page.path.split('/').filter(Boolean).pop() + '/' });
  const projectCat = (page.fm.categories || []).find((c) => !/^(blog|case study)$/i.test(c));
  const firstPara = plainText(body).slice(0, 80).toLowerCase();
  const dekRaw = [page.fm.seo_description, page.fm.summary].find((d) => d && !firstPara.startsWith(plainText(d).slice(0, 40).toLowerCase())) || '';
  const dek = clip(dekRaw, 220);
  return (
    <Shell>
      <JsonLd data={data} />
      <Crumbs items={crumbs} />
      <header className="container tp-post-head">
        <p className="eyebrow"><Link href={isCase ? '/case-studies/' : '/blog/'}>{isCase ? 'Case study' : 'Article'}</Link></p>
        <h1>{pageH1(page)}</h1>
        {dek && <p className="lead">{dek}</p>}
        <div className="tp-byline">
          <span className="av" aria-hidden="true">{author.person ? 'MR' : 'SB'}</span>
          <div>
            <p className="who">{author.name}</p>
            <p className="when">{date && <time dateTime={page.fm.published || undefined}>{date}</time>}{upd && upd !== date && <> · Updated <time dateTime={page.fm.modified || undefined}>{upd}</time></>} · {readMinutes(page)} min read</p>
          </div>
          <ShareLinks path={page.path} title={pageH1(page)} />
        </div>
      </header>
      <div className="container">
        <div className="tp-post-img"><Image src={image} alt="" fill priority sizes="(max-width: 1200px) 100vw, 1152px" quality={75} /></div>
      </div>
      <div className="container tp-post">
        <article>
          {isCase && (city || projectCat) && (
            <Facts items={[...(city ? [{ label: 'Location', value: city.name }] : []), ...(projectCat ? [{ label: 'Project', value: projectCat }] : []), { label: 'Published', value: date }]} />
          )}
          {page.fm.answer && <div className="tp-takeaways"><h2>Key takeaways</h2><p>{page.fm.answer}</p></div>}
          <Toc items={t} mobile />
          <Prose html={html} />
          <footer className="tp-post-foot">
            <ShareLinks path={page.path} title={pageH1(page)} />
            <AuthorBox raw={page.fm.author} />
          </footer>
        </article>
        <aside className="tp-side" aria-label="Sidebar">
          <Toc items={t} />
          <div className="tp-cta">
            <h2>Planning a bathroom project?</h2>
            <p>Get a free, no-pressure estimate.</p>
            <a className="btn btn-primary" href={SITE.phoneHref}>Call {SITE.phone}</a>
            <Link className="btn btn-outline" href="/contact-us/#quote">Request a quote</Link>
          </div>
          <ChipRow title="Popular services" id="tp-pop-h" links={[['Walk-in tubs', '/bath-conversions/walk-in-bathtubs/'], ['Tub to shower', '/tub-to-shower-conversion/'], ['Replacement showers', '/replacement-showers/'], ['One-day baths', '/bathrooms/one-day-baths/'], ['Financing', '/special-financing/']].map(([name, path]) => ({ name, path }))} />
        </aside>
      </div>
      <Faq faqs={faqs} />
      {related.length > 0 && (
        <Sec tone="alt" label="tp-keep-h">
          <Head eyebrow="Keep reading" title={isCase ? 'More case studies' : 'More from the blog'} id="tp-keep-h" />
          <div className="tp-cards">{related.map((p) => <PostCard key={p.path} p={p} />)}</div>
          <p className="tp-more-link"><Link href={isCase ? '/case-studies/' : '/blog/'}>{isCase ? 'All case studies →' : 'All articles →'}</Link></p>
        </Sec>
      )}
      <QuoteBand formId={'band-post-' + page.fm.wp_id} />
    </Shell>
  );
}

export function PostCard({ p }: { p: Page }) {
  const real = postImage(p);
  // Illustrative AI-generated concept images (docs/09) stand in when a post has no photo of its own.
  const img = real || ['/images/generated/concept-spa-still-life.png', '/images/generated/concept-hard-water.png'][hashStr(p.path) % 2];
  const date = p.fm.published ? fmtDate(p.fm.published, { month: 'short', day: 'numeric', year: 'numeric' }) : '';
  return (
    <Link href={p.path} className="tp-post-card">
      <div className="ph"><Image src={img} alt="" fill sizes="(max-width: 700px) 100vw, 380px" /></div>
      <div className="body">
        <p className="kind">{categoryLabel(p)}</p>
        <h3>{cleanTitle(p.fm.title)}</h3>
        <p className="ex">{clip(p.fm.seo_description || p.fm.summary, 120)}</p>
        <p className="meta2">{date}{date && ' · '}{readMinutes(p)} min read</p>
      </div>
    </Link>
  );
}

/* ---------- events ---------- */

type EventRec = { link: string; title: string; start: string; end: string; timezone: string; content_text: string; venue: { name: string; address: string } | null; image: string | null };

export function EventView({ page }: { page: Page }) {
  const ev = readData<EventRec[]>('events').find((e) => e.link.replace(SITE.url, '') === page.path);
  const crumbs = crumbsFor(page);
  const image = safeHero(page);
  const off = '-05:00';
  const fmt = (s: string) => new Date(s.replace(' ', 'T') + 'Z').toLocaleString('en-US', { dateStyle: 'full', timeStyle: 'short', timeZone: 'UTC' });
  const eventNode = ev ? {
    '@type': 'Event', '@id': SITE.url + page.path + '#event', name: ev.title, startDate: ev.start.replace(' ', 'T') + off, endDate: ev.end.replace(' ', 'T') + off,
    eventStatus: 'https://schema.org/EventScheduled', eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: { '@type': 'Place', name: ev.venue?.name || 'Indiana', address: ev.venue?.address || 'Indiana' },
    organizer: { '@id': SITE.url + '/#business' }, ...(ev.image ? { image: ev.image } : {}), description: page.fm.seo_description || undefined,
  } : undefined;
  const data = pageGraph(page, 'event', crumbs, { event: eventNode, image });
  const ended = ev ? new Date(ev.end.replace(' ', 'T') + 'Z').getTime() < Date.now() : false;
  const sameDay = ev ? ev.start.slice(0, 10) === ev.end.slice(0, 10) : false;
  const when = ev ? (sameDay ? fmtDate(ev.start, { dateStyle: 'full' } as never) : `${fmtDate(ev.start, { month: 'long', day: 'numeric' })} to ${fmtDate(ev.end)}`) : '';
  const allDay = ev ? ev.start.slice(11, 16) === '00:00' && /^23:5\d/.test(ev.end.slice(11, 16)) : false;
  const calHref = !ended ? (/\]\((https:\/\/www\.google\.com\/calendar\/event[^)\s]+)\)/.exec(page.body) || [])[1] : undefined;
  const time = allDay ? 'All day' : ev ? `${new Date(ev.start.replace(' ', 'T') + 'Z').toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' })} to ${new Date(ev.end.replace(' ', 'T') + 'Z').toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' })}` : '';
  const mapHref = ev?.venue?.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ev.venue.address)}` : '';
  return (
    <Shell>
      <JsonLd data={data} />
      <Hero h1={pageH1(page)} sub={ev ? `${allDay ? when : fmt(ev.start)}${ev.venue ? ' · ' + ev.venue.name : ''}` : undefined} image={image} short badges={false} actions={false} />
      <Crumbs items={crumbs} />
      <div className="container tp-post tp-event">
        <article>
          {ended && <div className="answer"><p>This event has ended. See our <Link href="/events/">upcoming events</Link>.</p></div>}
          {ev && (
            <Facts items={[
              { label: 'When', value: when },
              { label: 'Time', value: time },
              ...(ev.venue ? [{ label: 'Where', value: ev.venue.name }] : []),
              ...(ev.venue?.address && ev.venue.address !== ev.venue.name ? [{ label: 'Address', value: ev.venue.address }] : []),
            ]} />
          )}
          <Prose html={tidyHtml(renderMd(tidyMd(stripFirstH1(page.body), { event: true })))} />
        </article>
        <aside className="tp-side" aria-label="Event actions">
          <div className="tp-cta">
            <h2>Visit our booth</h2>
            <p>Come say hello and talk through your bathroom project with our team.</p>
            {mapHref && <a className="btn btn-primary" href={mapHref} target="_blank" rel="noopener noreferrer">Get directions</a>}
            {calHref && <a className="btn btn-outline" href={calHref} target="_blank" rel="noopener noreferrer">Add to Google Calendar</a>}
            <a className="btn btn-outline" href={SITE.phoneHref}>Call {SITE.phone}</a>
          </div>
          <p className="tp-more-link"><Link href="/events/">← All events</Link></p>
        </aside>
      </div>
      <QuoteBand formId={'band-event-' + page.fm.wp_id} />
    </Shell>
  );
}

/* ---------- archives ---------- */

const archiveSlug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function ArchiveView({ page }: { page: Page }) {
  const crumbs = crumbsFor(page);
  const seg = page.path.split('/').filter(Boolean);
  const key = seg[1];
  const list = posts().filter((p) => seg[0] === 'category' ? (p.fm.categories || []).some((c) => archiveSlug(c) === key) : seg[0] === 'tag' ? (p.fm.tags || []).some((t) => archiveSlug(t) === key) : false);
  const cats = allPages().filter((p) => p.path.startsWith('/category/') && p.fm.type === 'archive');
  const data = pageGraph(page, 'collection', crumbs, {});
  return (
    <Shell>
      <JsonLd data={data} />
      <Hero h1={pageH1(page)} image={safeHero(page)} short badges={false} actions={false} />
      <Crumbs items={crumbs} />
      <div className="container tp-archive">
        {seg[0] === 'category' && cats.length > 1 && (
          <nav aria-label="Categories"><ul className="chips">{cats.map((c) => <li key={c.path}><Link href={c.path} aria-current={c.path === page.path ? 'page' : undefined}>{titleCase(c.path.split('/')[2])}</Link></li>)}</ul></nav>
        )}
        {list.length > 0 && <FilterGrid options={[{ key: 'all', label: 'All', count: list.length }]} noun={list.length === 1 ? 'article' : 'articles'} pageSize={12} items={list.map((p) => ({ id: p.path, tags: [], node: <PostCard p={p} /> }))} />}
        {list.length === 0 && <p className="lead">Nothing here yet. Browse our <Link href="/blog/">latest articles</Link>.</p>}
      </div>
      <QuoteBand formId={'band-archive-' + hashStr(page.path)} />
    </Shell>
  );
}

/* ---------- landing ---------- */

export function LandingView({ page }: { page: Page }) {
  const image = safeHero(page);
  const body = tidyMd(stripFirstH1(page.body));
  const html = tidyHtml(renderMd(body));
  const formId = 'land-' + page.path.replace(/\W+/g, '-');
  const data = pageGraph(page, 'page', [{ name: 'Home', path: '/' }, { name: page.fm.title, path: page.path }], { image });
  return (
    <LandingShell>
      <JsonLd data={data} />
      <Hero h1={pageH1(page)} sub={page.fm.hero_subtitle} image={image}><Quote formId={formId} /></Hero>
      <TrustBar />
      <section className="tp-sec" aria-label="Details">
        <div className="container tp-doc cols2">
          <div className="tp-doc-main"><Prose html={html} /></div>
          <Glance title="Why homeowners call us" />
        </div>
      </section>
      <Steps items={GENERIC_STEPS} title="What to expect" tone="alt" />
      <BeforeAfterStrip seed={page.path} />
      <ReviewStrip items={pickReviews(page.path, 3)} />
      <QuoteBand formId={'band-' + formId} />
    </LandingShell>
  );
}

export function PageView({ page }: { page: Page }) {
  if (LANDING_PATHS.has(page.path)) return <LandingView page={page} />;
  if (page.fm.type === 'blog-post') return <PostView page={page} />;
  if (page.fm.type === 'event') return <EventView page={page} />;
  if (page.fm.type === 'archive') return <ArchiveView page={page} />;
  return <GenericView page={page} />;
}
