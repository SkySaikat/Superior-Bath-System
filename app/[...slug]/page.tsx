import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { allPages, getPage, heroFor } from '@/lib/content';
import { metaFor } from '@/lib/meta';
import { BESPOKE_PATHS } from '@/lib/site';
import { PageView } from '@/components/PageView';

export const dynamicParams = false;

const toPath = (slug: string[]) => '/' + slug.join('/') + '/';

export function generateStaticParams() {
  return allPages()
    .filter((p) => !BESPOKE_PATHS.has(p.path) && p.path !== '/')
    .map((p) => ({ slug: p.path.split('/').filter(Boolean) }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string[] }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = getPage(toPath(slug));
  if (!page) return {};
  return metaFor(page, heroFor(page));
}

export default async function Page({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const page = getPage(toPath(slug));
  if (!page) notFound();
  return <PageView page={page} />;
}
