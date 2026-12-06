import type { Metadata } from 'next';
import { SITE } from './site';
import type { Page } from './content';

const NOINDEX_PATHS = new Set(['/thank-you/']);

export function robotsFor(page: Page): Metadata['robots'] {
  const raw = (page.fm.robots || '').toLowerCase();
  const noindex = raw.includes('noindex') || NOINDEX_PATHS.has(page.path);
  if (noindex) return { index: false, follow: true };
  return { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } };
}

export function metaFor(page: Page, image?: string): Metadata {
  const fm = page.fm;
  const og = fm.og_image && !/Warranty|bbb|Made-in|logo/i.test(fm.og_image) ? fm.og_image : image ? SITE.url + image : undefined;
  const title = fm.seo_title || fm.title;
  const description = fm.seo_description || undefined;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: SITE.url + page.path },
    robots: robotsFor(page),
    openGraph: {
      type: fm.type === 'blog-post' ? 'article' : 'website', url: SITE.url + page.path, siteName: SITE.name, locale: 'en_US',
      title: fm.og_title || title, description: fm.og_description || description,
      ...(og ? { images: [{ url: og }] } : {}),
      ...(fm.type === 'blog-post' && fm.published ? { publishedTime: fm.published.replace(' ', 'T') + 'Z', modifiedTime: (fm.modified || fm.published).replace(' ', 'T') + 'Z' } : {}),
    },
    twitter: { card: 'summary_large_image', title: fm.og_title || title, description: fm.og_description || description, ...(og ? { images: [og] } : {}) },
  };
}
