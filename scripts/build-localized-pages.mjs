import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { interfaceCopy } from '../src/i18n/locales/interface.js';
import { validateDraft } from '../src/i18n/drafts.js';
import { localizedPages, localePath, pageAlternates, pageCopyKeys, translatedLocales } from '../src/i18n/routing.js';
import { addLocalizedSitemap, publishedRouteGroups, xmlEscape } from '../src/i18n/sitemap.js';
import { sourceRecords } from './translation-sources.mjs';

const domain = 'https://maxvor.com';
const dist = new URL('../dist/', import.meta.url);
const templatePath = new URL('index.html', dist);
const template = readFileSync(templatePath, 'utf8');
const published = JSON.parse(readFileSync(new URL('../src/i18n/published.json', import.meta.url), 'utf8'));

for (const [locale, content] of Object.entries(published)) {
  const error = validateDraft({ ...content, version: 1, locale, reviewed: true }, sourceRecords, { publishing: true });
  if (error) throw new Error(`${locale}: ${error}`);
}

function withHead(html, tags) {
  return html.replace('</head>', `  ${tags.join('\n    ')}\n  </head>`);
}

function languageShell(locale, title, description) {
  return template.replace('<html lang="en">', `<html lang="${locale.tag}" dir="${locale.dir || 'ltr'}">`)
    .replace(/<title>[^<]*<\/title>/, () => `<title>${xmlEscape(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, (_, prefix) => prefix + xmlEscape(description))
    .replace(/(<meta property="og:title" content=")[^"]*/, (_, prefix) => prefix + xmlEscape(title))
    .replace(/(<meta property="og:description" content=")[^"]*/, (_, prefix) => prefix + xmlEscape(description));
}

function writeShell(path, html) {
  const folder = new URL(`_localized${path}/`, dist);
  mkdirSync(folder, { recursive: true });
  writeFileSync(new URL('index.html', folder), html);
}

for (const locale of translatedLocales) {
  const copy = { ...interfaceCopy[locale.code], ...published[locale.code]?.copy };
  writeShell(`/${locale.code}/_fallback`, withHead(languageShell(locale, 'MAXVOR', copy.heroSubtitle), [
    '<meta name="robots" content="noindex, follow" />',
  ]));
}

for (const { path, available, section, record } of publishedRouteGroups(sourceRecords, published)) {
  const alternates = pageAlternates(path, available).map(([tag, url]) =>
    `<link rel="alternate" hreflang="${tag}" href="${domain}${url}" />`
  );
  for (const locale of available) {
    const url = localePath(locale.code, path);
    const tags = [`<link rel="canonical" href="${domain}${url}" />`, ...alternates];
    if (locale.code === 'en') continue;
    const copy = { ...interfaceCopy[locale.code], ...published[locale.code]?.copy };
    const [nameKey, descriptionKey] = pageCopyKeys[Object.keys(localizedPages).find(key => localizedPages[key] === path)] || [];
    const details = section && published[locale.code][section][record.id];
    const title = details ? details.name || details.title : copy[nameKey];
    const description = details ? details.shortDesc || details.summary : copy[descriptionKey];
    writeShell(url, withHead(languageShell(locale, `${title} | MAXVOR`, description), tags));
  }
}

const sitemap = new URL('sitemap.xml', dist);
writeFileSync(sitemap, addLocalizedSitemap(readFileSync(sitemap, 'utf8'), domain, sourceRecords, published));
