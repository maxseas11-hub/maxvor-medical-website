import { isComplete } from './drafts.js';
import { locales, localizedPages, pageAlternates } from './routing.js';

export function publishedRouteGroups(source, published) {
  const groups = Object.values(localizedPages).map(path => ({ path, available: locales }));
  for (const [section, prefix, disabled] of [
    ['products', '/products', 'isActive'], ['articles', '/blog', 'isPublished'],
  ]) {
    for (const record of source[section]) {
      if (record[disabled] === false) continue;
      const slug = record.slug || record.id;
      if (!/^[a-zA-Z0-9_-]+$/.test(slug)) continue;
      const available = locales.filter(({ code }) => code === 'en' || isComplete(section, published[code]?.[section]?.[record.id]));
      if (available.length > 1) groups.push({ path: `${prefix}/${slug}`, available, section, record });
    }
  }
  return groups;
}

export function xmlEscape(value) {
  const chars = { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' };
  return String(value).replace(/[<>&"']/g, character => chars[character]);
}

export function addLocalizedSitemap(xml, domain, source, published) {
  const groups = publishedRouteGroups(source, published);
  const base = domain.replace(/\/$/, '');
  const entries = new Map();
  for (const group of groups) {
    const alternates = pageAlternates(group.path, group.available);
    const links = alternates.map(([tag, path]) =>
      `    <xhtml:link rel="alternate" hreflang="${tag}" href="${xmlEscape(base + path)}" />`
    ).join('\n');
    for (const [, path] of alternates.slice(0, -1)) entries.set(xmlEscape(base + path), links);
  }
  xml = xml.replace('<urlset ', '<urlset xmlns:xhtml="http://www.w3.org/1999/xhtml" ');
  xml = xml.replace(/<url>([\s\S]*?)<\/url>/g, (entry, contents) => {
    const loc = contents.match(/<loc>([^<]+)<\/loc>/)?.[1];
    const links = entries.get(loc);
    if (!links) return entry;
    entries.delete(loc);
    return `${entry.slice(0, -6).trimEnd()}\n${links}\n  </url>`;
  });
  const newEntries = [...entries].map(([loc, links]) => `  <url>\n    <loc>${loc}</loc>\n${links}\n  </url>`).join('\n');
  return xml.replace('</urlset>', `${newEntries}\n</urlset>`);
}
