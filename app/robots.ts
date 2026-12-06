import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  // Previews and local builds must never be indexed; only the production deployment sets this.
  if (process.env.NEXT_PUBLIC_ALLOW_INDEXING !== 'yes') return { rules: { userAgent: '*', disallow: '/' } };
  return { rules: { userAgent: '*', allow: '/', disallow: ['/api/'] }, sitemap: `${SITE.url}/sitemap.xml` };
}
