import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const repository = fileURLToPath(new URL('../', import.meta.url));
const output = resolve(process.argv[2] ?? join(repository, '..', 'releases', 'cms-history'));
const subpath = relative(repository, output);
if (!subpath || (!isAbsolute(subpath) && subpath !== '..' && !subpath.startsWith('..' + sep))) {
  throw new Error('Choose a CMS snapshot directory outside the Git repository.');
}

const fields = ['productsEn', 'categoriesEn', 'articlesEn', 'navigation', 'pageContent', 'seo'];
const response = await fetch('https://maxvor.com/api/site-data.ashx', {
  headers: { Accept: 'application/json' },
  cache: 'no-store',
  redirect: 'error',
  signal: AbortSignal.timeout(15000),
});
if (!response.ok) throw new Error(`Live CMS returned HTTP ${response.status}.`);
let live;
try {
  live = await response.json();
} catch {
  throw new Error('Live CMS returned invalid JSON. No snapshot was saved.');
}
if (!live || !Array.isArray(live.productsEn) || !Array.isArray(live.articlesEn)) {
  throw new Error('The server did not return an initialized Maxvor CMS.');
}
const snapshot = Object.fromEntries(fields.filter(key => Object.hasOwn(live, key)).map(key => [key, live[key]]));

function recordsById(list) {
  const entries = list.map(item => [item?.id || item?.slug || item?.path, item]);
  const records = new Map(entries);
  return records.has(undefined) || records.size !== list.length ? null : records;
}

function summarize(section, before, after) {
  if (isDeepStrictEqual(before, after)) return;
  if (Array.isArray(before) && Array.isArray(after)) {
    const previous = recordsById(before);
    const current = recordsById(after);
    if (previous && current) {
      for (const [id, record] of current) {
        if (!previous.has(id)) console.log(`  ${section} added ${id}`);
        else if (!isDeepStrictEqual(previous.get(id), record)) console.log(`  ${section} changed ${id}`);
      }
      for (const id of previous.keys()) {
        if (!current.has(id)) console.log(`  ${section} removed ${id}`);
      }
      if (!isDeepStrictEqual([...previous.keys()].filter(id => current.has(id)), [...current.keys()].filter(id => previous.has(id)))) {
        console.log(`  ${section} order changed`);
      }
      return;
    }
  }
  console.log(`  ${section} changed`);
}

await mkdir(output, { recursive: true });
const files = await readdir(output);
const previousFile = files.filter(name => /^cms-\d{8}T\d{9}Z\.json$/.test(name)).sort().at(-1);
const previous = previousFile ? JSON.parse(await readFile(join(output, previousFile), 'utf8')) : undefined;
console.log(`Live CMS: ${snapshot.productsEn.length} products, ${snapshot.articlesEn.length} articles.`);
if (isDeepStrictEqual(previous, snapshot)) {
  console.log(`No content changes since ${previousFile}.`);
} else {
  if (previous) {
    console.log(`Changes since ${previousFile}:`);
    for (const section of fields) summarize(section, previous[section], snapshot[section]);
  }
  const stamp = new Date().toISOString().replace(/[-:.]/g, '');
  const file = join(output, `cms-${stamp}.json`);
  await writeFile(file, JSON.stringify(snapshot, null, 2) + '\n', { flag: 'wx' });
  console.log(`${previous ? 'Snapshot' : 'First baseline'} saved to ${file}`);
}
