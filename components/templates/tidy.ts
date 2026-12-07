/**
 * Render-time cleanup for migrated WordPress markdown. Content files stay untouched;
 * these passes only fix presentation defects (stray markup, junk widgets, shouty headings).
 */

const KEEP_CAPS = ['Superior Bath System', 'Energy Smart', 'Indianapolis', 'Indiana', 'Indy', 'ADA', 'LVT', 'APR', 'BBB', 'IN', 'Onyx'];

/** "WITH SUPERIOR BATH SYSTEM FINANCING OPTIONS" -> "With Superior Bath System financing options" */
export function sentenceCase(s: string): string {
  if (/[a-z]/.test(s) || !/[A-Z]{3}/.test(s)) return s;
  let out = s.toLowerCase().replace(/^(\W*)(\w)/, (_, a, b) => a + b.toUpperCase());
  out = out.replace(/([.!?]\s+)(\w)/g, (_, a, b) => a + b.toUpperCase());
  for (const k of KEEP_CAPS) out = out.replace(new RegExp(`\\b${k}\\b`, 'gi'), k);
  return out;
}

/** Bold markers glued to words ("STUNNING**BATHROOM**", "**Avon**projects") never parse; add the missing space. */
function unglueBold(line: string): string {
  if (!line.includes('**')) return line;
  let open = false;
  return line.replace(/\*\*/g, (m, i: number) => {
    const before = line[i - 1] || ' ';
    const after = line[i + 2] || ' ';
    let r = m;
    if (!open && /\w/.test(before)) r = ' ' + m;
    if (open && /\w/.test(after)) r = m + ' ';
    open = !open;
    return r;
  });
}

const CAL = /^\s*-\s*\[(Google Calendar|iCalendar|Outlook 365|Outlook Live|Export Outlook \.ics file|Export \.ics file)\]\([^)]*\)\s*$/;

export type TidyOpts = { event?: boolean };

export function tidyMd(md: string, opts: TidyOpts = {}): string {
  let lines = md.split('\n');

  if (opts.event) {
    // drop the date line the template already shows, the calendar-export widget and the plugin's venue boxes
    const firstText = lines.findIndex((l) => l.trim());
    if (firstText >= 0 && /^[A-Z][a-z]+ \d{1,2}(,? \d{4})?( @ [^-]+)?\s*(-|–|to)\s*([A-Z][a-z]+ )?\d{1,2}/.test(lines[firstText].trim())) lines.splice(firstText, 1);
    lines = lines.filter((l) => !CAL.test(l));
    const out: string[] = [];
    let skip = false;
    for (const l of lines) {
      const h = /^(#{1,6})\s+(.*)$/.exec(l);
      if (h) skip = h[1].length <= 2 && /(event details and venue|^venue$|^details$|^organizer$)/i.test(h[2].trim());
      if (!skip) out.push(l);
    }
    lines = out;
  }

  lines = lines
    .map((l) => l.replace(/\s*\bSALE ENDS SOON\b\.?/g, ''))
    .map(unglueBold)
    .map((l) => {
      const h = /^(#{1,6})\s+(.*?)\s*$/.exec(l);
      if (!h) return l;
      const text = sentenceCase(h[2].replace(/\s*:$/, ''));
      return `${h[1]} ${text}`;
    })
    // a paragraph that is only a short bold phrase is a heading in disguise ("**The Challenge**")
    .map((l) => {
      const m = /^\*\*([^*]{2,60}?)\*\*\s*$/.exec(l.trim());
      return m && !/[:.,;]$/.test(m[1]) ? `### ${m[1]}` : l;
    })
    // empty headings
    .filter((l) => !/^#{1,6}\s*$/.test(l))
    // all-caps taglines and "A • B • C" / "A | B | C" keyword strips left over from page builders
    .filter((l) => {
      const t = l.trim();
      if (!t || /^[#>\-*!|]/.test(t)) return true;
      const plain = t.replace(/\*\*/g, '');
      if ((plain.match(/ [•|] /g) || []).length >= 2 && plain.length < 140) return false;
      if (plain.length > 12 && !/[a-z]/.test(plain) && /[A-Z]{4}/.test(plain)) return false;
      return true;
    });

  return lines.join('\n').replace(/\n{3,}/g, '\n\n');
}

/* ---------- HTML passes ---------- */

const LOGO = /logo|bbb|accredit|angie|award|badge|riley|wishfor|wish-for|ribbon|\/va\.|pngwing|certif/i;
const srcOf = (img: string) => (/src="([^"]+)"/.exec(img) || [])[1] || '';

/** Runs of image-only paragraphs become a tidy grid; logos and badges get a small, contained treatment. */
export function tidyHtml(html: string): string {
  const imgP = /<p>\s*(<img [^>]+>)\s*<\/p>/g;
  html = html.replace(imgP, (m, img: string) => (LOGO.test(srcOf(img)) ? `<p class="tp-logo">${img}</p>` : m));
  // group consecutive logos
  html = html.replace(/(?:<p class="tp-logo"><img [^>]+><\/p>\s*){2,}/g, (run) => `<div class="tp-logos">${run.replace(/<\/?p[^>]*>/g, '')}</div>\n`);
  // group 3+ consecutive photos
  html = html.replace(/(?:<p>\s*<img [^>]+>\s*<\/p>\s*){3,}/g, (run) => `<div class="tp-gallery">${run.replace(/<\/?p>/g, '')}</div>\n`);
  return html;
}

/** "### Base: $12,000+ / **Includes:** / list" blocks become package cards. */
export function packageCards(html: string): string {
  const pkg = /<h3 id="[^"]*">([^<]+?):\s*(\$[\d,]+\+?)<\/h3>\s*<p><strong>Includes:?<\/strong><\/p>\s*<ul>([\s\S]*?)<\/ul>/g;
  if (!pkg.test(html)) return html;
  html = html.replace(pkg, (_, name: string, price: string, items: string) => {
    const lis = items.replace(/<li>\s*(No\b[^<]*)<\/li>/g, '<li class="no">$1</li>');
    return `<div class="tp-pkg"><h3>${name}</h3><p class="price">${price}</p><p class="inc">Includes</p><ul>${lis}</ul></div>`;
  });
  // wrap each run; start a new group when a package name repeats (the page lists two separate price sets)
  return html.replace(/(?:<div class="tp-pkg">[\s\S]*?<\/ul><\/div>\s*)+/g, (run) => {
    const cards = run.match(/<div class="tp-pkg">[\s\S]*?<\/ul><\/div>/g) || [];
    const groups: string[][] = [];
    let seen = new Set<string>();
    for (const c of cards) {
      const name = (/<h3>([^<]+)<\/h3>/.exec(c) || [])[1] || '';
      if (!groups.length || seen.has(name)) { groups.push([]); seen = new Set(); }
      seen.add(name);
      groups[groups.length - 1].push(c);
    }
    return groups.map((g) => `<div class="tp-pkgs n${g.length}">${g.join('')}</div>\n`).join('');
  });
}

/** Split a markdown page whose H2s are mostly questions into intro + Q&A pairs. */
export function faqFromMd(md: string): { intro: string; items: { q: string; a: string }[]; outro: string } | null {
  const parts = md.split(/^##\s+/m);
  const intro = parts.shift() || '';
  const items = parts.map((p) => { const nl = p.indexOf('\n'); return { q: p.slice(0, nl < 0 ? undefined : nl).trim(), a: nl < 0 ? '' : p.slice(nl + 1).trim() }; });
  if (items.length < 6 || items.filter((i) => i.q.endsWith('?')).length / items.length < 0.7) return null;
  let outro = '';
  const last = items[items.length - 1];
  if (/any (more|other) questions/i.test(last.q)) { outro = last.a; items.pop(); }
  return { intro, items: items.filter((i) => i.a), outro };
}

/** Removes a bullet list made only of links to the given paths (it repeats the service cards above it). */
export function dropLinkList(md: string, paths: Set<string>): string {
  if (!paths.size) return md;
  return md.replace(/(?:^[-*]\s+\[[^\]]+\]\(([^)]+)\)\s*\n?){3,}/gm, (block) => {
    const hrefs = [...block.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1].replace(/^https?:\/\/[^/]+/, ''));
    return hrefs.every((h) => paths.has(h)) ? '' : block;
  });
}

/** Card / link label: drop a trailing "| Superior Bath System" style SEO suffix. */
export const cleanTitle = (t: string) => t.replace(/&amp;/g, '&').replace(/&#0?39;|&rsquo;/g, '’').replace(/\s*[|]\s*(Superior Bath System|SBS)\b.*$/i, '').trim() || t;
