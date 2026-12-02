import { useState } from 'react';
import { contentFields, createDraft, validateDraft } from '../../i18n/drafts';
import { interfaceCopy } from '../../i18n/locales/interface';
import { translate } from '../../i18n/localization';
import published from '../../i18n/published.json';
import { translatedLocales } from '../../i18n/routing';

const sections = { copy: 'Site copy', categories: 'Categories', products: 'Products', articles: 'Articles' };
const fieldStyle = 'w-full rounded-lg border border-slate-300 bg-white p-2 text-sm';
const actionStyle = 'rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold hover:bg-slate-100';

function sourceText(section, record, field) {
  if (section === 'copy') return translate('en', field);
  if (field === 'relatedLabel') return record.relatedLink?.label || '';
  if (field === 'body') return new DOMParser().parseFromString(record.content || '', 'text/html').body.textContent;
  if (field === 'specsText') {
    const specs = record.detailedSpecs || record.specs || {};
    const rows = Array.isArray(specs) ? specs.map(spec => [spec.label || spec.key || spec.name, spec.value]) : Object.entries(specs);
    return rows.map(row => row.filter(Boolean).join(': ')).join('\n');
  }
  const value = record[field];
  return Array.isArray(value) ? value.map(item => typeof item === 'string' ? item : item.title || item.label || item.text).filter(Boolean).join('\n') : value || '';
}

export default function TranslationManagement({ siteData }) {
  const [code, setCode] = useState(translatedLocales[0].code);
  const [section, setSection] = useState('copy');
  const [recordId, setRecordId] = useState('');
  const locale = translatedLocales.find(item => item.code === code);
  const sourceRecords = {
    categories: siteData.categoriesEn || [],
    products: siteData.productsEn || [],
    articles: siteData.articlesEn || [],
  };
  const copyKeys = Object.keys(interfaceCopy[code]);
  const options = section === 'copy'
    ? copyKeys.map(key => ({ id: key, name: key.replace(/([A-Z])/g, ' $1') }))
    : sourceRecords[section];
  const selected = options.find(record => record.id === recordId) || options[0];

  return (
    <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-4 md:p-6">
      <div>
        <h2 className="text-xl font-bold">Languages &amp; Translations</h2>
        <p className="mt-1 text-sm text-slate-600">English is the source. Drafts are saved in this browser. Export them to continue on another computer. An approved export can be staged with the site code and deployed.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-sm font-semibold">Target language
          <select value={code} onChange={event => setCode(event.target.value)} className={fieldStyle}>
            {translatedLocales.map(item => <option key={item.code} value={item.code}>{item.name}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold">Content type
          <select value={section} onChange={event => { setSection(event.target.value); setRecordId(''); }} className={fieldStyle}>
            {Object.entries(sections).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold">Source item
          <select value={selected?.id || ''} onChange={event => setRecordId(event.target.value)} className={fieldStyle}>
            {options.map(item => <option key={item.id} value={item.id}>{item.name || item.title || item.id}</option>)}
          </select>
        </label>
      </div>
      <TranslationEditor key={code} locale={locale} section={section} selected={selected} sourceRecords={sourceRecords} />
    </section>
  );
}

function TranslationEditor({ locale, section, selected, sourceRecords }) {
  const code = locale.code;
  const storageKey = `maxvor_locale_draft_v1_${code}`;
  const [draft, setDraft] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (saved?.locale === code && !validateDraft(saved, sourceRecords)) return saved;
    } catch { /* A draft can still be edited and exported with storage disabled. */ }
    return createDraft(code, published[code]);
  });
  const [message, setMessage] = useState('');
  const id = selected?.id;
  const fields = section === 'copy' ? (id ? { [id]: 'Translation' } : {}) : contentFields[section];

  function persist(next, success) {
    setDraft(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setMessage(success);
    } catch {
      setMessage('Browser storage is unavailable. Export the draft to retain your changes.');
    }
  }

  function edit(field, value) {
    const records = { ...draft[section] };
    if (section === 'copy') {
      if (value.trim()) records[id] = value;
      else delete records[id];
    } else {
      const item = { ...records[id] };
      if (value.trim()) item[field] = value;
      else delete item[field];
      if (Object.keys(item).length) records[id] = item;
      else delete records[id];
    }
    persist({ ...draft, [section]: records, reviewed: false }, '');
  }

  function approve() {
    const next = { ...draft, reviewed: true };
    const error = validateDraft(next, sourceRecords, { publishing: true });
    if (error) return setMessage(error);
    if (!Object.keys(sections).some(key => Object.keys(next[key]).length)) return setMessage('Enter a translation before approving.');
    persist(next, 'Approved. Export this file to stage the translations.');
  }

  function download() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(draft, null, 2) + '\n'], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `maxvor-${code}-${draft.reviewed ? 'approved' : 'draft'}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function upload(event) {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    try {
      const incoming = JSON.parse(await file.text());
      const error = validateDraft(incoming, sourceRecords) || (incoming.locale !== code ? 'Select the target language of this file before importing.' : '');
      if (error) return setMessage(error);
      const merged = Object.fromEntries(Object.keys(sections).map(key => {
        const records = { ...draft[key] };
        for (const [id, record] of Object.entries(incoming[key])) {
          records[id] = key === 'copy' ? record : { ...records[id], ...record };
        }
        return [key, records];
      }));
      persist({ ...draft, ...merged, reviewed: false }, 'Imported into the current draft. Review the merged edits before approval.');
    } catch {
      setMessage('Choose a valid JSON translation export.');
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600" role="status">{message || (draft.reviewed ? 'Approved for export' : 'Draft · changes are saved in this browser as you edit')}</p>
      {selected && Object.entries(fields).map(([field, label]) => (
        <div key={field} className="grid gap-2 md:grid-cols-2">
          <label className="min-w-0 text-sm font-semibold">English · {section === 'copy' ? 'Source' : label}
            <textarea className={fieldStyle} readOnly lang="en" dir="ltr" rows={field === 'body' ? 7 : 3} value={sourceText(section, selected, field)} />
          </label>
          <label className="min-w-0 text-sm font-semibold">{locale.name} · {label}
            <textarea className={fieldStyle} maxLength={50000} lang={locale.tag} dir={locale.dir || 'ltr'} rows={field === 'body' ? 7 : 3}
              value={section === 'copy' ? draft.copy[id] || '' : draft[section][id]?.[field] || ''}
              onChange={event => edit(field, event.target.value)}
            />
          </label>
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={actionStyle} onClick={approve}>Approve for export</button>
        <button type="button" className={actionStyle} onClick={download}>Export JSON</button>
        <label className={`${actionStyle} cursor-pointer focus-within:ring-2 focus-within:ring-secondary`}>
          Import JSON <input type="file" accept=".json,application/json" className="sr-only" onChange={upload} />
        </label>
      </div>
    </div>
  );
}
