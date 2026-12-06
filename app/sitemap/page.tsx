import Link from 'next/link';
import type { Metadata } from 'next';
import { Shell } from '@/components/Chrome';
import { allPages, classOf, cityHubs, getPage, posts, titleCase } from '@/lib/content';
import { metaFor } from '@/lib/meta';
import { pageGraph } from '@/lib/schema';
import { JsonLd } from '@/components/Blocks';
import { NAV } from '@/lib/site';

export const generateMetadata = (): Metadata => metaFor(getPage('/sitemap/')!);

export default function HtmlSitemap() {
  const core = allPages().filter((p) => ['core/other', 'service-child', 'deep-child'].includes(classOf(p.path)) && !/mockup|elementor-|landing/.test(p.path) && p.fm.type === 'page');
  return (
    <Shell>
      <JsonLd data={pageGraph(getPage('/sitemap/')!, 'collection', [{ name: 'Home', path: '/' }, { name: 'Sitemap', path: '/sitemap/' }], {})} />
      <div className="container page">
        <h1>Sitemap</h1>
        <h2>Services</h2>
        <ul className="areas">{NAV.flatMap((n) => [n, ...(n.children || []).map((c) => ({ ...c, href: c.href }))]).map((n: { href: string; label: string }) => <li key={n.href + n.label}><Link href={n.href}>{n.label}</Link></li>)}</ul>
        <h2>All pages</h2>
        <ul className="areas">{core.map((p) => <li key={p.path}><Link href={p.path}>{p.fm.title}</Link></li>)}</ul>
        <h2>Service areas</h2>
        <ul className="areas">{cityHubs().map((c) => <li key={c.path}><Link href={c.path}>{c.name}</Link></li>)}</ul>
        <h2>Articles</h2>
        <ul className="areas" style={{ columns: '1 400px' }}>{posts().map((p) => <li key={p.path}><Link href={p.path}>{p.fm.title}</Link></li>)}</ul>
        <p style={{ marginTop: 20 }}>{titleCase('machine-readable')}: <Link href="/sitemap.xml">sitemap.xml</Link> · <Link href="/llms.txt">llms.txt</Link></p>
      </div>
    </Shell>
  );
}
