'use client';

import { useState, type ReactNode } from 'react';

export type FilterOption = { key: string; label: string; count: number };
export type FilterItem = { id: string; tags: string[]; node: ReactNode };

/**
 * Chip filter + "show more" over a list that is fully server-rendered.
 * Hidden items stay in the HTML (so they are crawlable) and are toggled with the `hidden` attribute.
 */
export function FilterGrid({ options, items, pageSize = 12, layout = 'grid', label = 'Filter', noun = 'items' }: { options: FilterOption[]; items: FilterItem[]; pageSize?: number; layout?: 'grid' | 'masonry'; label?: string; noun?: string }) {
  const [active, setActive] = useState('all');
  const [limit, setLimit] = useState(pageSize);
  const matching = items.filter((i) => active === 'all' || i.tags.includes(active));
  const visible = new Set(matching.slice(0, limit).map((i) => i.id));
  const shown = Math.min(limit, matching.length);
  return (
    <div className="tp-filter">
      {options.length > 1 && (
        <div className="tp-filter-bar" role="group" aria-label={label}>
          {options.map((o) => (
            <button key={o.key} type="button" className="tp-chip" aria-pressed={active === o.key} onClick={() => { setActive(o.key); setLimit(pageSize); }}>
              {o.label}<span className="n">{o.count}</span>
            </button>
          ))}
        </div>
      )}
      <p className="tp-filter-count" aria-live="polite">Showing {shown} of {matching.length} {noun}</p>
      <div className={layout === 'masonry' ? 'tp-masonry' : 'tp-cards'}>
        {items.map((i) => <div key={i.id} className="tp-item" hidden={!visible.has(i.id)}>{i.node}</div>)}
      </div>
      {matching.length > limit && (
        <p className="center tp-more"><button type="button" className="btn btn-outline" onClick={() => setLimit(limit + pageSize)}>Show more {noun}</button></p>
      )}
    </div>
  );
}
