import { Marked } from 'marked';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const slug = (s: string) => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const marked = new Marked({ gfm: true, breaks: false });
marked.use({
  renderer: {
    image({ href, title, text }) {
      return `<img src="${esc(href)}" alt="${esc(text || '')}"${title ? ` title="${esc(title)}"` : ''} loading="lazy" decoding="async">`;
    },
    heading({ tokens, depth }) {
      const inner = this.parser.parseInline(tokens);
      const d = depth === 1 ? 2 : depth; // the page template owns the single H1
      return `<h${d} id="${slug(inner)}">${inner}</h${d}>\n`;
    },
    link({ href, title, tokens }) {
      const inner = this.parser.parseInline(tokens);
      const external = /^https?:\/\//.test(href) && !href.includes('superiorbathsystem.com');
      return `<a href="${esc(href)}"${title ? ` title="${esc(title)}"` : ''}${external ? ' target="_blank" rel="noopener"' : ''}>${inner}</a>`;
    },
  },
});

export function renderMd(md: string): string {
  return marked.parse(md, { async: false }) as string;
}

export function toc(md: string): { id: string; text: string }[] {
  return [...md.matchAll(/^##\s+(.+)$/gm)].map((m) => ({ text: m[1].replace(/[*_`]/g, ''), id: slug(m[1].replace(/[*_`]/g, '')) })).slice(0, 14);
}

export function plainText(md: string) {
  return md.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*_`>#|]/g, '').replace(/\s+/g, ' ').trim();
}
