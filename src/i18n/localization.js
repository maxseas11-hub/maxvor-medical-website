import { interfaceCopy } from './locales/interface.js';
import { categoryNames } from './locales/categories.js';
import { en } from './locales/en.js';
import { isComplete } from './drafts.js';
import bundles from './published.json';

export const published = bundles;

export function translate(code, key, fallback = '') {
  return published[code]?.copy?.[key] || interfaceCopy[code]?.[key] || en[key] || fallback || key;
}

export function hasTranslation(code, section, id) {
  return code === 'en' || isComplete(section, published[code]?.[section]?.[id]);
}

export function localizedRecord(code, section, source) {
  if (!source || code === 'en') return source;
  const copy = published[code]?.[section]?.[source.id];
  if (section === 'categories') {
    const name = copy?.name || categoryNames[code]?.[source.id];
    return name ? { ...source, name, shortName: copy?.shortName || name, tagline: copy?.tagline || '' } : source;
  }
  if (!hasTranslation(code, section, source.id)) return { ...source, contentLocale: 'en' };
  if (section === 'articles') {
    return {
      ...source, title: copy.title, summary: copy.summary, translatedBody: copy.body, contentLocale: code,
      relatedLink: source.relatedLink && { ...source.relatedLink, label: copy.relatedLabel || source.relatedLink.label },
    };
  }
  const lines = value => value.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  return {
    ...source, name: copy.name, shortDesc: copy.shortDesc,
    sourceName: source.name, contentLocale: code,
    highlights: lines(copy.keyFeatures), keyFeatures: lines(copy.keyFeatures), applications: lines(copy.applications),
    specs: lines(copy.specsText).map(line => {
      const separator = line.indexOf(':');
      return { label: line.slice(0, separator).trim(), value: line.slice(separator + 1).trim() };
    }),
  };
}
