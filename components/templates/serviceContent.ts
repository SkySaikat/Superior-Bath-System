import fs from 'node:fs';
import path from 'node:path';
import type { FAQ } from '@/lib/content';

export type Titled = { title: string; text: string };
export type ServiceContent = {
  intro: string;
  benefits: Titled[];
  process: Titled[];
  costFactors: Titled[];
  comparison: { title: string; columns: [string, string]; rows: [string, string, string][] } | null;
  faqs: FAQ[];
};

const DIR = path.join(process.cwd(), 'content', '_data');
const MAIN = path.join(DIR, 'service-content.json');
const SAMPLE = path.join(DIR, 'service-content.sample.json');

let cache: { key: string; data: Record<string, unknown> } | null = null;

function mtime(f: string) {
  try { return fs.statSync(f).mtimeMs; } catch { return 0; }
}

/**
 * Reads content/_data/service-content.json when present. The sample fixture is only used
 * by `next dev` when the real file does not exist yet, so production builds never see it.
 */
function raw(): Record<string, unknown> {
  const hasMain = mtime(MAIN) > 0;
  const useSample = !hasMain && process.env.NODE_ENV === 'development' && mtime(SAMPLE) > 0;
  const file = hasMain ? MAIN : useSample ? SAMPLE : '';
  if (!file) return {};
  const key = file + mtime(file);
  if (cache && cache.key === key) return cache.data;
  let data: Record<string, unknown> = {};
  try { data = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { data = {}; }
  cache = { key, data };
  return data;
}

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const titled = (v: unknown): Titled[] => (Array.isArray(v) ? v : []).map((x) => ({ title: str((x as Titled)?.title), text: str((x as Titled)?.text) })).filter((x) => x.title && x.text);

export function serviceContentFor(p: string): ServiceContent | null {
  const r = raw()[p] as Record<string, unknown> | undefined;
  if (!r || typeof r !== 'object') return null;
  const cmp = r.comparison as { title?: unknown; columns?: unknown; rows?: unknown } | null | undefined;
  const cols = Array.isArray(cmp?.columns) ? (cmp!.columns as unknown[]).map(str) : [];
  const rows = Array.isArray(cmp?.rows) ? (cmp!.rows as unknown[]).filter((x) => Array.isArray(x) && x.length >= 3).map((x) => (x as unknown[]).slice(0, 3).map(str) as [string, string, string]) : [];
  const out: ServiceContent = {
    intro: str(r.intro),
    benefits: titled(r.benefits),
    process: titled(r.process),
    costFactors: titled(r.costFactors),
    comparison: cmp && cols.length >= 2 && rows.length ? { title: str(cmp.title) || 'Compare your options', columns: [cols[0], cols[1]], rows } : null,
    faqs: (Array.isArray(r.faqs) ? r.faqs : []).map((x) => ({ q: str((x as FAQ)?.q), a: str((x as FAQ)?.a) })).filter((x) => x.q && x.a),
  };
  const empty = !out.intro && !out.benefits.length && !out.process.length && !out.costFactors.length && !out.comparison && !out.faqs.length;
  return empty ? null : out;
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** Page FAQs first, then additional FAQs whose question is not already present. */
export function mergeFaqs(...lists: FAQ[][]): FAQ[] {
  const seen = new Set<string>();
  const out: FAQ[] = [];
  for (const l of lists) for (const f of l) {
    const k = norm(f.q);
    if (!k || seen.has(k)) continue;
    seen.add(k); out.push(f);
  }
  return out;
}
