import { interfaceCopy } from './locales/interface.js';
import { translatedLocales } from './routing.js';

export const contentFields = {
  categories: { name: 'Name', shortName: 'Short name', tagline: 'Description' },
  products: { name: 'Name', shortDesc: 'Description', keyFeatures: 'Key features (one per line)', applications: 'Applications (one per line)', specsText: 'Specifications (one label: value per line)' },
  articles: {
    title: 'Title',
    summary: 'Summary',
    body: 'Body (separate blocks with an empty line, start headings with ##)',
    relatedLabel: 'Related link text (optional)',
  },
};

const requiredFields = {
  categories: ['name'],
  products: ['name', 'shortDesc', 'keyFeatures', 'applications', 'specsText'],
  articles: ['title', 'summary', 'body'],
};

export function isComplete(section, record) {
  return requiredFields[section].every(key => Boolean(record?.[key]?.trim()));
}

function isObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value);
}

export function validateDraft(draft, sourceRecords, { publishing = false } = {}) {
  if (!isObject(draft) || draft.version !== 1 || !translatedLocales.some(item => item.code === draft.locale)) {
    return 'Choose a supported translation file.';
  }
  const dictionary = interfaceCopy[draft.locale];
  const sections = { copy: dictionary, ...contentFields };
  for (const section of Object.keys(draft)) {
    if (!['version', 'locale', 'reviewed', ...Object.keys(sections)].includes(section)) return `Unknown section: ${section}.`;
  }
  if (typeof draft.reviewed !== 'boolean') return 'The review status must be true or false.';
  if (publishing && !draft.reviewed) return 'Approve the draft in the translation workspace before staging it.';

  const validText = value => typeof value === 'string' && value.trim() && value.length <= 50000;
  for (const [section, fields] of Object.entries(sections)) {
    const records = draft[section];
    if (!isObject(records)) return `Missing section: ${section}.`;
    for (const [id, record] of Object.entries(records)) {
      if (section === 'copy') {
        if (!Object.hasOwn(fields, id) || !validText(record)) return `Invalid site copy key: ${id}.`;
        continue;
      }
      if (!sourceRecords[section].some(entry => entry.id === id) || !isObject(record)) return `Unknown ${section} record: ${id}.`;
      for (const [field, value] of Object.entries(record)) {
        if (!Object.hasOwn(fields, field) || !validText(value)) return `Invalid field: ${section}/${id}/${field}.`;
      }
      if (publishing && !isComplete(section, record)) return `Complete the required fields for ${section}/${id}.`;
      if (record.specsText && record.specsText.split(/\r?\n/).filter(line => line.trim())
        .some(line => !/^\s*[^:]+:\s*\S/.test(line))) return `Use one label: value per line for ${id} specifications.`;
    }
  }
  return '';
}

export function createDraft(locale, published) {
  return {
    version: 1, locale, reviewed: false, copy: published?.copy || {},
    categories: published?.categories || {}, products: published?.products || {}, articles: published?.articles || {},
  };
}
