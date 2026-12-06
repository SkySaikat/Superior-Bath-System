import { SITE } from './site';
import { classOf, stripFirstH1, pageH1, type Page } from './content';

/** Markdown twin of a page for AI agents (docs/08). */
export function twin(page: Page): string {
  const fm = page.fm;
  const lines: string[] = [`# ${pageH1(page)}`, ''];
  if (fm.summary) lines.push(`> ${fm.summary}`, '');
  const body = stripFirstH1(page.body).replace(/^# /gm, '## ').replace(/\]\((\/[^)]*)\)/g, (_m, p) => `](${SITE.url}${p})`);
  lines.push(body, '');
  if (fm.faqs?.length) {
    lines.push('## Frequently asked questions', '');
    for (const f of fm.faqs) lines.push(`### ${f.q}`, '', f.a, '');
  }
  lines.push('---', `Superior Bath System · ${SITE.address.street}, ${SITE.address.city}, ${SITE.address.region} ${SITE.address.zip} · ${SITE.phone}`, `Page: ${SITE.url}${page.path}`);
  if (fm.modified) lines.push(`Last updated: ${fm.modified.slice(0, 10)}`);
  void classOf;
  return lines.join('\n') + '\n';
}
