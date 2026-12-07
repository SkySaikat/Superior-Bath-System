import Link from 'next/link';
import type { Metadata } from 'next';
import '@/app/templates.css';
import { Shell } from '@/components/Chrome';
import { allPages, classOf, getPage, posts } from '@/lib/content';
import { metaFor } from '@/lib/meta';
import { pageGraph } from '@/lib/schema';
import { JsonLd, Crumbs } from '@/components/Blocks';
import { cityFor, hubList } from '@/components/templates/local';
import { NAV, LANDING_PATHS } from '@/lib/site';

/** Link label: drop the "| Superior Bath System" SEO suffix and capitalise the first letter. */
const label = (t: string) => {
  const x = t.replace(/&amp;/g, '&').replace(/\s*[|–-]\s*(Superior Bath System|SBS)\b.*$/i, '').replace(/\s*\|\s*[^|]+$/, '').trim() || t;
  return x.charAt(0).toUpperCase() + x.slice(1);
};

export const generateMetadata = (): Metadata => metaFor(getPage('/sitemap/')!);

export default function HtmlSitemap() {
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Sitemap', path: '/sitemap/' }];
  const navHrefs = new Set(NAV.flatMap((n) => [n.href, ...(n.children || []).map((c) => c.href)]));
  const skip = (p: string) => /mockup|elementor-|landing|^\/sitemap\/|^\/thank-you\//.test(p) || LANDING_PATHS.has(p);
  const core = allPages().filter((p) => ['core/other', 'service-child', 'deep-child', 'local-seo-landing', 'service-area'].includes(classOf(p.path)) && !skip(p.path) && p.fm.type === 'page' && !navHrefs.has(p.path));
  const hubPaths = new Set(hubList().map((h) => h.path));
  const local0 = core.filter((p) => !hubPaths.has(p.path) && ( ['local-seo-landing', 'service-area'].includes(classOf(p.path)) || (classOf(p.path) === 'core/other' && cityFor(p) && p.path.split('/').filter(Boolean).length === 1)));
  const local = local0.sort((a, b) => label(a.fm.title).localeCompare(label(b.fm.title)));
  const localSet = new Set(local.map((p) => p.path));
  const other = core.filter((p) => !localSet.has(p.path) && !hubPaths.has(p.path)).sort((a, b) => label(a.fm.title).localeCompare(label(b.fm.title)));
  const singles = NAV.filter((n) => !n.children);
  const groups = NAV.filter((n) => n.children);
  const cities = hubList();
  const letters = [...new Set(cities.map((c) => c.name[0].toUpperCase()))].sort();
  const all = posts();
  const cases = all.filter((p) => p.path.startsWith('/case-study/'));
  const articles = all.filter((p) => !p.path.startsWith('/case-study/'));
  const sections = [
    { id: 'services', label: 'Services', n: groups.reduce((s, g) => s + (g.children?.length || 0), 0) + singles.length },
    { id: 'pages', label: 'More pages', n: other.length },
    { id: 'areas', label: 'Service areas', n: cities.length },
    { id: 'local', label: 'Local pages', n: local.length },
    { id: 'articles', label: 'Articles', n: articles.length },
    { id: 'cases', label: 'Case studies', n: cases.length },
  ].filter((s) => s.n > 0);
  return (
    <Shell>
      <JsonLd data={pageGraph(getPage('/sitemap/')!, 'collection', crumbs, {})} />
      <Crumbs items={crumbs} />
      <div className="container tp-map-head">
        <p className="eyebrow">Find anything</p>
        <h1>Sitemap</h1>
        <p className="lead">Every page on the Superior Bath System website, grouped by topic.</p>
        <nav className="tp-map-jump" aria-label="Jump to a section">
          <ul className="chips">{sections.map((s) => <li key={s.id}><a href={'#' + s.id}>{s.label} ({s.n})</a></li>)}</ul>
        </nav>
      </div>
      <div className="container">
        <section id="services" className="tp-map-sec" aria-labelledby="m-services">
          <h2 id="m-services">Services</h2>
          <div className="tp-map-groups">
            {groups.map((g) => (
              <div key={g.label}>
                <h3><Link href={g.href}>{g.label}</Link></h3>
                <ul className="tp-map-list one">{g.children!.map((c) => <li key={c.href}><Link href={c.href}>{c.label}</Link></li>)}</ul>
              </div>
            ))}
            {singles.length > 0 && (
              <div>
                <h3>More</h3>
                <ul className="tp-map-list one">{singles.map((c) => <li key={c.href}><Link href={c.href}>{c.label}</Link></li>)}</ul>
              </div>
            )}
          </div>
        </section>
        {other.length > 0 && (
          <section id="pages" className="tp-map-sec" aria-labelledby="m-pages">
            <h2 id="m-pages">More pages <span className="n">{other.length}</span></h2>
            <ul className="tp-map-list">{other.map((p) => <li key={p.path}><Link href={p.path}>{label(p.fm.title)}</Link></li>)}</ul>
          </section>
        )}
        <section id="areas" className="tp-map-sec" aria-labelledby="m-areas">
          <h2 id="m-areas">Service areas <span className="n">{cities.length}</span></h2>
          <div className="tp-map-letters">
            {letters.map((l) => (
              <div key={l}>
                <h3>{l}</h3>
                <ul>{cities.filter((c) => c.name[0].toUpperCase() === l).map((c) => <li key={c.path}><Link href={c.path} style={{ display: 'block', padding: '7px 0', textDecoration: 'none' }}>{c.name}</Link></li>)}</ul>
              </div>
            ))}
          </div>
        </section>
        {local.length > 0 && (
          <section id="local" className="tp-map-sec" aria-labelledby="m-local">
            <h2 id="m-local">Local pages <span className="n">{local.length}</span></h2>
            <ul className="tp-map-list">{local.map((p) => <li key={p.path}><Link href={p.path}>{label(p.fm.title)}</Link></li>)}</ul>
          </section>
        )}
        <section id="articles" className="tp-map-sec" aria-labelledby="m-articles">
          <h2 id="m-articles">Articles <span className="n">{articles.length}</span></h2>
          <ul className="tp-map-list wide">{articles.map((p) => <li key={p.path}><Link href={p.path}>{label(p.fm.title)}</Link></li>)}</ul>
        </section>
        {cases.length > 0 && (
          <section id="cases" className="tp-map-sec" aria-labelledby="m-cases">
            <h2 id="m-cases">Case studies <span className="n">{cases.length}</span></h2>
            <ul className="tp-map-list wide">{cases.map((p) => <li key={p.path}><Link href={p.path}>{label(p.fm.title)}</Link></li>)}</ul>
          </section>
        )}
        <p className="tp-map-sec tp-map-machine">Machine-readable: <Link href="/sitemap.xml">sitemap.xml</Link> · <Link href="/llms.txt">llms.txt</Link></p>
      </div>
    </Shell>
  );
}
