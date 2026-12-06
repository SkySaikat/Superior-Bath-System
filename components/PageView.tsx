import Link from 'next/link';
import Image from 'next/image';
import { Shell, LandingShell } from './Chrome';
import { Hero, TrustBar, Crumbs, Faq, ReviewStrip, QuoteBand, LinkList, Prose, JsonLd, Quote, ReviewCard } from './Blocks';
import { allPages, classOf, getPage, heroFor, pageH1, pickReviews, posts, readData, stripFirstH1, titleCase, hashStr, cityHubs, childrenOf, type Page } from '@/lib/content';
import { renderMd, toc } from '@/lib/md';
import { pageGraph } from '@/lib/schema';
import { LANDING_PATHS, SITE, NAV } from '@/lib/site';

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
  if (page.fm.type === 'blog-post') { out.push({ name: 'Blog', path: '/blog/' }); }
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

function relatedFor(page: Page) {
  const segs = page.path.split('/').filter(Boolean);
  const cls = classOf(page.path);
  const sections: { title: string; links: { name: string; path: string }[] }[] = [];
  if (cls === 'city-service') {
    const city = segs[0];
    const core = CORE_FOR[segs[1]];
    sections.push({ title: `More in ${titleCase(city)}`, links: [{ name: `All services in ${titleCase(city)}`, path: `/${city}/` }, ...childrenOf(`/${city}/`).filter((c) => c.path !== page.path).map((c) => ({ name: c.fm.title, path: c.path }))].slice(0, 8) });
    const same = allPages().filter((p) => classOf(p.path) === 'city-service' && p.path.split('/')[2] === segs[1] && p.path !== page.path);
    const start = hashStr(page.path) % Math.max(1, same.length);
    const picks = Array.from({ length: Math.min(8, same.length) }, (_, i) => same[(start + i * 5) % same.length]);
    sections.push({ title: `${core ? core[0] : 'This service'} in other cities`, links: picks.map((p) => ({ name: titleCase(p.path.split('/')[1]), path: p.path })) });
    if (core) sections.push({ title: 'Learn more', links: [{ name: core[0], path: core[1] }, { name: 'Pricing and financing', path: '/special-financing/' }, { name: 'Reviews', path: '/reviews/' }] });
  } else if (cls === 'city-hub') {
    sections.push({ title: 'Other service areas', links: cityHubs().filter((c) => c.path !== page.path).slice(hashStr(page.path) % 60, (hashStr(page.path) % 60) + 12).map((c) => ({ name: c.name, path: c.path })) });
  } else {
    const group = NAV.find((n) => n.children?.some((c) => c.href === page.path) || n.href === page.path);
    if (group?.children) sections.push({ title: 'Related services', links: group.children.filter((c) => c.href !== page.path).map((c) => ({ name: c.label, path: c.href })) });
    sections.push({ title: 'Where we work', links: cityHubs().slice(hashStr(page.path) % 55, (hashStr(page.path) % 55) + 12).map((c) => ({ name: c.name, path: c.path })).concat([{ name: 'All service areas', path: '/service-areas/' }]) });
  }
  return sections;
}

function AnswerBlock({ text }: { text: string }) {
  if (!text) return null;
  return <div className="answer"><p>{text}</p></div>;
}

export function GenericView({ page }: { page: Page }) {
  const cls = classOf(page.path);
  const crumbs = crumbsFor(page);
  const image = heroFor(page);
  const isLocation = cls === 'city-hub' || cls === 'city-service' || cls === 'local-seo-landing' || cls === 'service-area';
  const kind = page.path === '/contact-us/' ? 'contact' : page.path === '/about-us/' ? 'about' : isLocation ? 'location' : cls === 'core/other' || cls === 'service-child' || cls === 'deep-child' ? 'service' : 'page';
  const html = renderMd(stripFirstH1(page.body));
  const faqs = page.fm.faqs || [];
  const hubChildren = cls === 'city-hub' ? childrenOf(page.path) : [];
  const formId = 'hero-' + (page.path.replace(/\W+/g, '-').replace(/^-|-$/g, '') || 'home');
  const data = pageGraph(page, kind as never, crumbs, { faqs, areaName: areaName(page), image });
  const reviewKey = page.path;
  return (
    <Shell>
      <JsonLd data={data} />
      <Hero h1={pageH1(page)} sub={page.fm.hero_subtitle} image={image}>
        <Quote formId={formId} />
      </Hero>
      <TrustBar />
      <Crumbs items={crumbs} />
      <div className="container page">
        <article>
          <AnswerBlock text={page.fm.answer || ''} />
          <Prose html={html} />
          {hubChildren.length > 0 && (
            <section style={{ marginTop: 36 }}>
              <h2>Services in {titleCase(page.path.replace(/\//g, ''))}</h2>
              <div className="grid g4">
                {hubChildren.map((c) => (
                  <Link key={c.path} href={c.path} className="card"><div className="body"><h3>{c.fm.title.replace(/ in .*$/, '')}</h3><p>{c.fm.seo_description?.slice(0, 110)}…</p><span className="more">View service →</span></div></Link>
                ))}
              </div>
            </section>
          )}
          <section style={{ marginTop: 40 }}>
            <ReviewCard r={pickReviews(reviewKey, 1)[0]} compact />
          </section>
        </article>
      </div>
      <Faq faqs={faqs} />
      <section className="section">
        <div className="container">{relatedFor(page).map((s) => <LinkList key={s.title} title={s.title} links={s.links} />)}</div>
      </section>
      <QuoteBand formId={'band-' + formId} />
    </Shell>
  );
}

export function PostView({ page }: { page: Page }) {
  const crumbs = crumbsFor(page);
  const image = page.fm.og_image && !/Warranty|bbb|Made-in|logo/i.test(page.fm.og_image) ? page.fm.og_image.replace(SITE.url, '') : heroFor(page);
  const body = stripFirstH1(page.body);
  const html = renderMd(body);
  const t = toc(body);
  const cats = new Set(page.fm.categories || []);
  const related = posts().filter((p) => p.path !== page.path && (p.fm.categories || []).some((c) => cats.has(c))).slice(0, 3);
  const date = page.fm.published ? new Date(page.fm.published.replace(' ', 'T') + 'Z') : null;
  const upd = page.fm.modified ? new Date(page.fm.modified.replace(' ', 'T') + 'Z') : null;
  const fmt = (d: Date) => d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  const words = page.fm.word_count || 800;
  const faqs = page.fm.faqs || [];
  const isCase = page.path.startsWith('/case-study/');
  const data = pageGraph(page, 'post', crumbs, { faqs, image });
  return (
    <Shell>
      <JsonLd data={data} />
      <Hero h1={pageH1(page)} image={image} short badges={false} actions={false} />
      <Crumbs items={crumbs} />
      <div className="container page with-side">
        <article>
          <div className="meta">
            <span>By {SITE.name}</span>
            {date && <span>Published {fmt(date)}</span>}
            {upd && date && fmt(upd) !== fmt(date) && <span>Updated {fmt(upd)}</span>}
            <span>{Math.max(2, Math.round(words / 220))} min read</span>
            {isCase && <span>Case study</span>}
          </div>
          <AnswerBlock text={page.fm.answer || ''} />
          {t.length >= 4 && <nav className="toc" aria-label="Contents"><strong>In this article</strong><ol>{t.map((x) => <li key={x.id}><a href={'#' + x.id}>{x.text}</a></li>)}</ol></nav>}
          <Prose html={html} />
        </article>
        <aside className="side">
          <Quote formId={'post-' + page.fm.wp_id} heading="Free bathroom quote" hint="Get a no-pressure estimate for your project." />
          <div className="related"><h2 style={{ fontSize: 20 }}>Popular services</h2><ul className="chips">{[['Walk-in tubs', '/bath-conversions/walk-in-bathtubs/'], ['Tub to shower', '/tub-to-shower-conversion/'], ['Replacement showers', '/replacement-showers/'], ['One-day baths', '/bathrooms/one-day-baths/'], ['Financing', '/special-financing/']].map(([n, h]) => <li key={h}><Link href={h}>{n}</Link></li>)}</ul></div>
        </aside>
      </div>
      <Faq faqs={faqs} />
      {related.length > 0 && (
        <section className="section alt"><div className="container"><h2>Keep reading</h2><div className="grid g3">{related.map((p) => <PostCard key={p.path} p={p} />)}</div></div></section>
      )}
      <QuoteBand formId={'band-post-' + page.fm.wp_id} />
    </Shell>
  );
}

export function PostCard({ p }: { p: Page }) {
  const real = p.fm.og_image && !/Warranty|bbb|Made-in|logo/i.test(p.fm.og_image) ? p.fm.og_image.replace(SITE.url, '') : '';
  // Illustrative AI-generated concept images (docs/09) stand in when a post has no photo of its own.
  const img = real || ['/images/generated/concept-spa-still-life.png', '/images/generated/concept-hard-water.png'][hashStr(p.path) % 2];
  return (
    <Link href={p.path} className="card">
      <div className="ph"><Image src={img} alt="" fill sizes="(max-width: 700px) 100vw, 380px" /></div>
      <div className="body"><h3>{p.fm.title}</h3><p>{(p.fm.seo_description || p.fm.summary || '').slice(0, 130)}…</p><span className="more">Read more →</span></div>
    </Link>
  );
}

type EventRec = { link: string; title: string; start: string; end: string; timezone: string; content_text: string; venue: { name: string; address: string } | null; image: string | null };

export function EventView({ page }: { page: Page }) {
  const ev = readData<EventRec[]>('events').find((e) => e.link.replace(SITE.url, '') === page.path);
  const crumbs = crumbsFor(page);
  const image = heroFor(page);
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
  return (
    <Shell>
      <JsonLd data={data} />
      <Hero h1={pageH1(page)} sub={ev ? `${fmt(ev.start)}${ev.venue ? ' · ' + ev.venue.name : ''}` : undefined} image={image} short badges={false} actions={false} />
      <Crumbs items={crumbs} />
      <div className="container page with-side">
        <article>
          {ended && <div className="answer"><p>This event has ended. See our <Link href="/events/">upcoming events</Link>.</p></div>}
          <Prose html={renderMd(stripFirstH1(page.body))} />
        </article>
        <aside className="side"><Quote formId={'event-' + page.fm.wp_id} /></aside>
      </div>
      <QuoteBand formId={'band-event-' + page.fm.wp_id} />
    </Shell>
  );
}

export function ArchiveView({ page }: { page: Page }) {
  const crumbs = crumbsFor(page);
  const seg = page.path.split('/').filter(Boolean);
  const key = seg[1];
  const list = posts().filter((p) => seg[0] === 'category' ? (p.fm.categories || []).some((c) => c.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') === key) : seg[0] === 'tag' ? (p.fm.tags || []).some((t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') === key) : false);
  const data = pageGraph(page, 'collection', crumbs, {});
  return (
    <Shell>
      <JsonLd data={data} />
      <Hero h1={pageH1(page)} image={heroFor(page)} short badges={false} actions={false} />
      <Crumbs items={crumbs} />
      <div className="container page">
        <div className="grid g3">{list.map((p) => <PostCard key={p.path} p={p} />)}</div>
        {list.length === 0 && <p>Browse our <Link href="/blog/">latest articles</Link>.</p>}
      </div>
    </Shell>
  );
}

export function LandingView({ page }: { page: Page }) {
  const image = heroFor(page);
  const html = renderMd(stripFirstH1(page.body));
  const formId = 'land-' + page.path.replace(/\W+/g, '-');
  const data = pageGraph(page, 'page', [{ name: 'Home', path: '/' }, { name: page.fm.title, path: page.path }], { image });
  return (
    <LandingShell>
      <JsonLd data={data} />
      <Hero h1={pageH1(page)} sub={page.fm.hero_subtitle} image={image}><Quote formId={formId} /></Hero>
      <TrustBar />
      <div className="container page"><Prose html={html} /></div>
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
