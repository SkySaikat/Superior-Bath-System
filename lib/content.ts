import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { FALLBACK_HEROES } from './site';

export type FAQ = { q: string; a: string };
export type FrontMatter = {
  url: string; type: 'home' | 'page' | 'blog-post' | 'event' | 'archive';
  title: string; h1: string | null; seo_title: string; seo_description: string | null;
  canonical: string | null; robots: string | null; og_title: string | null; og_description: string | null; og_image: string | null;
  focus_keyword: string | null; wp_id: number | null; published: string | null; modified: string | null;
  categories?: string[]; tags?: string[]; author?: string | null;
  hero_subtitle: string; hero_image: string; summary: string; answer?: string; faqs: FAQ[]; word_count: number;
};
export type Page = { path: string; fm: FrontMatter; body: string };

const PAGES_DIR = path.join(process.cwd(), 'content', 'pages');
const DATA_DIR = path.join(process.cwd(), 'content', '_data');

let cache: Map<string, Page> | null = null;

function walk(dir: string, out: string[] = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.md')) out.push(p);
  }
  return out;
}

export function allPages(): Page[] {
  if (!cache) {
    cache = new Map();
    for (const f of walk(PAGES_DIR)) {
      const { data, content } = matter(fs.readFileSync(f, 'utf8'));
      const fm = data as unknown as FrontMatter;
      cache.set(fm.url, { path: fm.url, fm, body: content.trim() });
    }
  }
  return [...cache.values()];
}

export function getPage(p: string): Page | undefined {
  allPages();
  return cache!.get(p);
}

const dataCache = new Map<string, unknown>();
export function readData<T>(name: string): T {
  if (!dataCache.has(name)) dataCache.set(name, JSON.parse(fs.readFileSync(path.join(DATA_DIR, name + '.json'), 'utf8')));
  return dataCache.get(name) as T;
}

let hubSet: Set<string> | null = null;
/** A real city or county hub has at least three city-service children (excludes service pages that merely have children). */
function hubs() {
  if (!hubSet) {
    const cls = readData<Record<string, string>>('page-classes');
    const n = new Map<string, number>();
    for (const [p, c] of Object.entries(cls)) if (c === 'city-service') n.set(p.split('/')[1], (n.get(p.split('/')[1]) || 0) + 1);
    hubSet = new Set([...n].filter(([, k]) => k >= 3).map(([s]) => `/${s}/`));
  }
  return hubSet;
}

export function classOf(p: string): string {
  const cls = readData<Record<string, string>>('page-classes');
  const c = cls[p] || 'core/other';
  if (c === 'city-hub' && !hubs().has(p)) return 'core/other';
  return c;
}

export function slugify(s: string) {
  return s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function titleCase(slug: string) {
  return slug.split('-').map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w)).join(' ');
}

export function posts(): Page[] {
  return allPages().filter((p) => p.fm.type === 'blog-post').sort((a, b) => (b.fm.published || '').localeCompare(a.fm.published || ''));
}

export function cityHubs(): { slug: string; name: string; path: string }[] {
  return allPages()
    .filter((p) => classOf(p.path) === 'city-hub')
    .map((p) => { const slug = p.path.replace(/\//g, ''); return { slug, name: titleCase(slug).replace(/ County$/, ' County'), path: p.path }; })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function childrenOf(p: string): Page[] {
  return allPages().filter((x) => x.path !== p && x.path.startsWith(p) && x.path.split('/').filter(Boolean).length === p.split('/').filter(Boolean).length + 1);
}

export function hashStr(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

export function heroFor(page: Page) {
  return page.fm.hero_image || FALLBACK_HEROES[hashStr(page.path) % FALLBACK_HEROES.length];
}

export function stripFirstH1(body: string) {
  return body.replace(/^#\s+.*\n+/, '');
}

export function pageH1(page: Page) {
  return page.fm.h1 || page.fm.title;
}

export type Review = { id: number; title: string; content: string; rating: number; name: string; date: string; status: string; is_approved: boolean };
export function reviews(): Review[] {
  return readData<Review[]>('reviews').filter((r) => r.is_approved && r.status === 'publish');
}

export function pickReviews(key: string, n: number): Review[] {
  const pool = reviews().filter((r) => r.rating >= 5 && r.content.length > 90 && r.content.length < 280);
  const start = hashStr(key) % pool.length;
  return Array.from({ length: n }, (_, i) => pool[(start + i * 7) % pool.length]);
}
