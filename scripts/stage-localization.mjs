import { readFileSync, writeFileSync } from 'node:fs';
import { validateDraft } from '../src/i18n/drafts.js';
import { sourceRecords } from './translation-sources.mjs';

try {
  const file = process.argv[2];
  if (!file) throw new Error('Usage: npm run translations:stage -- <approved-export.json>');
  const draft = JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  const error = validateDraft(draft, sourceRecords, { publishing: true });
  if (error) throw new Error(error);
  const target = new URL('../src/i18n/published.json', import.meta.url);
  const published = JSON.parse(readFileSync(target, 'utf8'));
  const { copy, categories, products, articles } = draft;
  const sections = { copy, categories, products, articles };
  if (!Object.values(sections).some(records => Object.keys(records).length)) throw new Error('The export is empty.');
  published[draft.locale] = Object.fromEntries(Object.entries(sections).map(([key, records]) => [
    key, { ...published[draft.locale]?.[key], ...records },
  ]));
  writeFileSync(target, JSON.stringify(published, null, 2) + '\n');
  console.log(`Staged ${draft.locale}. Review and commit src/i18n/published.json.`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
