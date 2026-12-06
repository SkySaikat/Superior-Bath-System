import type { MetadataRoute } from 'next';
import { allPages, classOf } from '@/lib/content';
import { LANDING_PATHS, SITE } from '@/lib/site';
import { robotsFor } from '@/lib/meta';

const CAMPAIGN = /^\/(ads|darwin-mailers|get-quote|get-free-quote|events-quote|one-day-bath-promotion|price-calculator|bathroom-remodel|10000-bath-makeover|transform-your-bathroom-in-just-1-day|shower-enclosures-landing-page|walk-in-showers-landing-page|bathroom-remodel-near-you|how-you-can-earn-money-back|say-payback|yes-payback|thank-you|home-mockup[^/]*|elementor-\d+)\/$/;

export default function sitemap(): MetadataRoute.Sitemap {
  return allPages()
    .filter((p) => {
      const r = robotsFor(p) as { index?: boolean };
      return r.index !== false && !CAMPAIGN.test(p.path) && !LANDING_PATHS.has(p.path);
    })
    .map((p) => {
      const cls = classOf(p.path);
      return {
        url: SITE.url + p.path,
        lastModified: p.fm.modified ? new Date(p.fm.modified.replace(' ', 'T') + 'Z') : undefined,
        changeFrequency: p.path === '/' ? 'weekly' : p.fm.type === 'blog-post' ? 'monthly' : 'monthly',
        priority: p.path === '/' ? 1 : cls === 'core/other' || cls === 'service-child' ? 0.8 : cls === 'city-hub' ? 0.7 : p.fm.type === 'blog-post' ? 0.5 : 0.6,
      };
    });
}
