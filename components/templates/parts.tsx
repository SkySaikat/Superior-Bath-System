import Link from 'next/link';
import Image from 'next/image';
import { SITE } from '@/lib/site';
import { readData, hashStr } from '@/lib/content';
import type { Titled, ServiceContent } from './serviceContent';

export function Sec({ children, tone, id, label }: { children: React.ReactNode; tone?: 'alt' | 'dark'; id?: string; label?: string }) {
  return (
    <section id={id} aria-labelledby={label} className={'tp-sec' + (tone ? ' ' + tone : '')}>
      <div className="container">{children}</div>
    </section>
  );
}

export function Head({ eyebrow, title, lead, id, center }: { eyebrow?: string; title: string; lead?: string; id?: string; center?: boolean }) {
  return (
    <header className={'tp-head' + (center ? ' center' : '')}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 id={id}>{title}</h2>
      {lead && <p className="lead">{lead}</p>}
    </header>
  );
}

export function Facts({ items }: { items: { label: string; value: React.ReactNode }[] }) {
  return (
    <dl className="tp-facts">
      {items.map((f) => (
        <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>
      ))}
    </dl>
  );
}

const AT_A_GLANCE = ['Free, no-pressure estimates', 'One-day acrylic installs', 'Limited lifetime warranty', 'Financing available'];
export function Glance({ title = 'At a glance' }: { title?: string }) {
  return (
    <aside className="tp-glance" aria-label={title}>
      <h2>{title}</h2>
      <ul className="tp-checks">{AT_A_GLANCE.map((x) => <li key={x}>{x}</li>)}<li>Serving Indiana since {SITE.foundingYear}</li></ul>
      <a className="btn btn-primary" href={SITE.phoneHref}>Call {SITE.phone}</a>
    </aside>
  );
}

export function Benefits({ items, title = 'Why homeowners choose it', eyebrow = 'Benefits' }: { items: Titled[]; title?: string; eyebrow?: string }) {
  if (!items.length) return null;
  return (
    <Sec tone="alt" label="tp-benefits-h">
      <Head eyebrow={eyebrow} title={title} id="tp-benefits-h" />
      <ul className="tp-tiles">
        {items.map((b, i) => (
          <li key={b.title}><span className="tp-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span><h3>{b.title}</h3><p>{b.text}</p></li>
        ))}
      </ul>
    </Sec>
  );
}

export function Steps({ items, title, eyebrow = 'How it works', lead, tone }: { items: Titled[]; title: string; eyebrow?: string; lead?: string; tone?: 'alt' }) {
  if (!items.length) return null;
  return (
    <Sec tone={tone} label="tp-steps-h">
      <Head eyebrow={eyebrow} title={title} lead={lead} id="tp-steps-h" />
      <ol className="tp-steps">
        {items.map((s) => <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>)}
      </ol>
    </Sec>
  );
}

export function CostFactors({ items, comparison, tone }: { items: Titled[]; comparison: ServiceContent['comparison']; tone?: 'alt' }) {
  if (!items.length && !comparison) return null;
  return (
    <Sec tone={tone} label="tp-cost-h">
      {items.length > 0 && (
        <>
          <Head eyebrow="Planning your budget" title="What affects the cost" lead="Every bathroom is different. These are the things that shape a project, so you know what to talk through during your free estimate." id="tp-cost-h" />
          <ul className="tp-factors">{items.map((c) => <li key={c.title}><h3>{c.title}</h3><p>{c.text}</p></li>)}</ul>
        </>
      )}
      {comparison && (
        <div className="tp-compare">
          <h3>{comparison.title}</h3>
          <div className="tp-table-wrap" tabIndex={0} role="region" aria-label={comparison.title}>
            <table>
              <thead><tr><th scope="col"><span className="sr">Feature</span></th><th scope="col">{comparison.columns[0]}</th><th scope="col">{comparison.columns[1]}</th></tr></thead>
              <tbody>{comparison.rows.map((r) => <tr key={r[0]}><th scope="row">{r[0]}</th><td data-label={comparison.columns[0]}>{r[1]}</td><td data-label={comparison.columns[1]}>{r[2]}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
      )}
    </Sec>
  );
}

type BA = { id: number; status: string; before: string; after: string; before_label: string; after_label: string };
export function BeforeAfterStrip({ seed, count = 2, tone, title = 'Before and after', lead }: { seed: string; count?: number; tone?: 'alt'; title?: string; lead?: string }) {
  const all = readData<BA[]>('before-after').filter((b) => b.status === 'publish' && b.before && b.after);
  if (!all.length) return null;
  const start = hashStr(seed) % all.length;
  const picks = Array.from({ length: Math.min(count, all.length) }, (_, i) => all[(start + i) % all.length]);
  const local = (u: string) => u.replace(SITE.url, '');
  return (
    <Sec tone={tone} label="tp-ba-h">
      <Head eyebrow="Our work" title={title} lead={lead} id="tp-ba-h" />
      <div className="tp-ba">
        {picks.map((b) => (
          <div key={b.id} className="tp-ba-pair">
            <figure><div className="ph"><Image src={local(b.before)} alt="Bathroom before remodeling" fill sizes="(max-width: 700px) 50vw, 300px" quality={70} /></div><figcaption>{b.before_label || 'Before'}</figcaption></figure>
            <figure><div className="ph"><Image src={local(b.after)} alt="Bathroom after remodeling" fill sizes="(max-width: 700px) 50vw, 300px" quality={70} /></div><figcaption>{b.after_label || 'After'}</figcaption></figure>
          </div>
        ))}
      </div>
      <p className="tp-more-link"><Link href="/before-and-after/">See more before and after photos →</Link></p>
    </Sec>
  );
}

export function CardGrid({ items, cols = 3 }: { items: { title: string; text?: string; href: string; cta?: string; current?: boolean }[]; cols?: 3 | 4 }) {
  return (
    <ul className={'tp-linkcards c' + cols}>
      {items.map((c) => (
        <li key={c.href}>
          <Link href={c.href} aria-current={c.current ? 'page' : undefined}>
            <h3>{c.title}</h3>
            {c.text && <p>{c.text}</p>}
            <span className="more">{c.cta || 'Learn more'} <span aria-hidden="true">→</span></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function ChipRow({ title, links, id }: { title: string; links: { name: string; path: string }[]; id?: string }) {
  if (!links.length) return null;
  return (
    <div className="tp-chiprow">
      <h3 id={id}>{title}</h3>
      <ul className="chips" aria-labelledby={id}>{links.map((l) => <li key={l.path}><Link href={l.path}>{l.name}</Link></li>)}</ul>
    </div>
  );
}

export function ShareLinks({ path, title }: { path: string; title: string }) {
  const u = encodeURIComponent(SITE.url + path);
  const t = encodeURIComponent(title);
  const items: [string, string][] = [
    ['Facebook', `https://www.facebook.com/sharer/sharer.php?u=${u}`],
    ['X', `https://twitter.com/intent/tweet?url=${u}&text=${t}`],
    ['LinkedIn', `https://www.linkedin.com/sharing/share-offsite/?url=${u}`],
    ['Email', `mailto:?subject=${t}&body=${u}`],
  ];
  return (
    <div className="tp-share" role="group" aria-label="Share this page">
      <span>Share</span>
      {items.map(([n, h]) => <a key={n} href={h} target={h.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" aria-label={`Share on ${n}`}>{n}</a>)}
    </div>
  );
}

export function authorOf(raw?: string | null): { name: string; href: string | null; person: boolean } {
  const a = (raw || '').trim();
  if (/^mitch r/i.test(a)) return { name: 'Mitch Richey', href: '/author/mitch-richey/', person: true };
  return { name: SITE.name + ' team', href: null, person: false };
}

export function AuthorBox({ raw }: { raw?: string | null }) {
  const a = authorOf(raw);
  const initials = a.person ? a.name.split(' ').map((w) => w[0]).join('') : 'SB';
  return (
    <aside className="tp-author" aria-label="About the author">
      <span className="av" aria-hidden="true">{initials}</span>
      <div>
        <p className="who">Written by {a.href ? <Link href={a.href}>{a.name}</Link> : a.name}</p>
        <p>Articles from {SITE.name}, a bathroom remodeler in {SITE.address.city}, Indiana. Have a question about your own bathroom? Call <a href={SITE.phoneHref}>{SITE.phone}</a> for a free, no-pressure estimate.</p>
      </div>
    </aside>
  );
}

export function Toc({ items, mobile }: { items: { id: string; text: string }[]; mobile?: boolean }) {
  if (items.length < 3) return null;
  const list = <ol>{items.map((x) => <li key={x.id}><a href={'#' + x.id}>{x.text}</a></li>)}</ol>;
  if (mobile) return <details className="tp-toc m"><summary>In this article</summary>{list}</details>;
  return <nav className="tp-toc d" aria-label="Contents"><strong>In this article</strong>{list}</nav>;
}
