'use client';

import Link from 'next/link';
import { useId, useMemo, useState } from 'react';
import { getLocations, groupedLocations, popularLocations, type Location } from '@/lib/locations';
import { SITE } from '@/lib/site';
import '../app/areas.css';

/**
 * Service-area finder.
 * - <AreaFinder />            full finder: search-as-you-type, region jump links, areas grouped by region
 *                             (uniform city/town grid, counties on one line underneath).
 * - <AreaFinder limit={12} /> compact: up to `limit` major-city chips plus a button to /service-areas/.
 * Everything is server-rendered as plain grouped lists; the search box is progressive enhancement
 * (hidden when JavaScript is off).
 */
export default function AreaFinder({ limit }: { limit?: number }) {
  return limit ? <Compact limit={limit} /> : <Full />;
}

function Compact({ limit }: { limit: number }) {
  const linked = getLocations().filter((l) => l.path && l.type !== 'county');
  const picks = [...popularLocations(), ...linked.filter((l) => !l.popular)]
    .filter((l, i, a) => l.path && a.findIndex((x) => x.slug === l.slug) === i)
    .slice(0, limit);
  return (
    <div className="sa-compact">
      <ul className="sa-chips">
        {picks.map((l) => <li key={l.slug}><Link href={l.path!}>{l.displayName}</Link></li>)}
      </ul>
      <Link className="btn btn-outline" href="/service-areas/">See all {getLocations().length} service areas</Link>
    </div>
  );
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();

function matches(l: Location, q: string) {
  const hay = norm([l.name, l.displayName, l.county ? l.county + ' county' : '', l.county || ''].join(' '));
  return q.split(' ').every((t) => hay.includes(t));
}

function Item({ l }: { l: Location }) {
  return l.path
    ? <Link className="sa-item" href={l.path}>{l.displayName}</Link>
    : <span className="sa-item sa-static">{l.displayName}</span>;
}

/** Counties sit on one quiet line under each region's city grid, so the grid stays uniform. */
function Counties({ list }: { list: Location[] }) {
  if (!list.length) return null;
  return (
    <p className="sa-counties">
      <span className="sa-counties-label">Counties</span>
      {list.map((l) => (
        <span key={l.slug}>{l.path ? <Link href={l.path}>{l.displayName}</Link> : l.displayName}</span>
      ))}
    </p>
  );
}

function Full() {
  const [raw, setRaw] = useState('');
  const id = useId();
  const q = norm(raw);
  const groups = useMemo(() => {
    const g = groupedLocations();
    if (!q) return g;
    return g.map((x) => ({ ...x, locations: x.locations.filter((l) => matches(l, q)) })).filter((x) => x.locations.length);
  }, [q]);
  const total = getLocations().length;
  const shown = groups.reduce((n, g) => n + g.locations.length, 0);
  const all = groupedLocations();

  return (
    <div className="sa-finder">
      <noscript><style>{'.sa-search{display:none}'}</style></noscript>
      <div className="sa-tools">
        <div className="sa-search">
          <div style={{ position: 'relative' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <label className="sr" htmlFor={id}>Search service areas by city, town or county</label>
            <input id={id} type="search" value={raw} onChange={(e) => setRaw(e.target.value)} placeholder="Search city or county" autoComplete="off" spellCheck={false} enterKeyHint="search" />
          </div>
          <p className="sa-status" role="status" aria-live="polite">{q ? (shown ? `${shown} of ${total} areas` : 'No matching areas') : ''}</p>
        </div>
        {!q && (
          <ul className="sa-jump" aria-label="Jump to a region">
            {all.map((g) => <li key={g.region.id}><a href={'#sa-' + g.region.id}>{g.region.label} <span>{g.locations.length}</span></a></li>)}
          </ul>
        )}
      </div>

      <div className="sa-groups">
        {groups.map((g) => {
          const towns = g.locations.filter((l) => l.type !== 'county');
          const counties = g.locations.filter((l) => l.type === 'county');
          return (
            <section key={g.region.id} id={'sa-' + g.region.id} className="sa-group" aria-labelledby={'sa-h-' + g.region.id}>
              <div className="sa-group-head">
                <h3 id={'sa-h-' + g.region.id}>{g.region.label}</h3>
                <span className="sa-n">{g.locations.length} {g.locations.length === 1 ? 'area' : 'areas'}</span>
                <p className="sa-blurb">{g.region.blurb}</p>
              </div>
              {towns.length > 0 && (
                <ul className="sa-grid">
                  {towns.map((l) => <li key={l.slug}><Item l={l} /></li>)}
                </ul>
              )}
              <Counties list={counties} />
            </section>
          );
        })}
        {!groups.length && (
          <p className="sa-empty"><strong>No match for “{raw.trim()}”.</strong> We may still be able to help. Call <a href={SITE.phoneHref}>{SITE.phone}</a> or request a free quote below and we will confirm your address.</p>
        )}
      </div>
    </div>
  );
}
