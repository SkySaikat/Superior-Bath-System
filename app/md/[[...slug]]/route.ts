import { allPages, getPage } from '@/lib/content';
import { twin } from '@/lib/twin';
import { SITE } from '@/lib/site';

export const dynamicParams = false;

export function generateStaticParams() {
  return allPages().map((p) => ({ slug: p.path.split('/').filter(Boolean) }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug = [] } = await params;
  const path = slug.length ? '/' + slug.join('/') + '/' : '/';
  const page = getPage(path);
  if (!page) return new Response('Not found', { status: 404 });
  return new Response(twin(page), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'X-Robots-Tag': 'noindex',
      Link: `<${SITE.url}${path}>; rel="canonical"`,
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
