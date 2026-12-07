import type { NextConfig } from 'next';
import redirects from './content/_data/redirects.json';

const config: NextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  images: { unoptimized: true, qualities: [55, 70, 75], formats: ['image/avif', 'image/webp'], deviceSizes: [480, 768, 1080, 1440, 1920], imageSizes: [96, 200, 400, 640] },
  async redirects() {
    const fromData = (redirects as { source: string; destination: string }[]).flatMap((r) => {
      const source = r.source === '/' ? '/' : r.source.replace(/\/$/, '');
      const rule = { source, destination: r.destination, permanent: true };
      // Non-ASCII slugs (one old case study has an emoji) arrive percent-encoded.
      return encodeURI(source) !== source ? [rule, { ...rule, source: encodeURI(source) }] : [rule];
    });
    return [
      ...fromData,
      // Events Calendar date and month views were calendar pages, not content.
      { source: '/events/month/:path*', destination: '/events/', permanent: true },
      { source: '/events/page/:path*', destination: '/events/', permanent: true },
      { source: '/events/:date(\\d{4}-\\d{2}-\\d{2})', destination: '/events/', permanent: true },
      // Yoast sitemap URLs that Search Console and robots.txt reference today.
      { source: '/sitemap_index.xml', destination: '/sitemap.xml', permanent: true },
      { source: '/:kind(page|post|category|post_tag|author|tribe_events)-sitemap.xml', destination: '/sitemap.xml', permanent: true },
    ];
  },
  async rewrites() {
    return [
      { source: '/index.md', destination: '/md' },
      { source: '/:path*/index.md', destination: '/md/:path*' },
    ];
  },
  async headers() {
    return [
      { source: '/wp-content/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      { source: '/:path*', headers: [{ key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }] },
    ];
  },
};

export default config;
