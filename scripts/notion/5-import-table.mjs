/**
 * scripts/notion/5-import-table.mjs
 *
 * Writes the previewed tables into ATNO. Reads ONLY the JSON that 4-preview-table.mjs wrote,
 * so what you reviewed is exactly what lands — this script never calls Notion.
 *
 *   node scripts/notion/5-import-table.mjs <slug> [<slug> ...]      # dry run
 *   node scripts/notion/5-import-table.mjs <slug> --write           # fill empty pages only
 *   node scripts/notion/5-import-table.mjs <slug> --write --overwrite
 *   node scripts/notion/5-import-table.mjs --all --write [--overwrite]
 *
 * ⚠️ REFUSES to replace a non-empty table unless --overwrite is passed. Filling a blank page
 *    and discarding live rows are different operations and must not share one command.
 */
import fs from 'node:fs';
import { PrismaClient } from '../../src/generated/prisma/index.js';

/*
  ⚠️ MIRRORED FROM `src/lib/table-utils.ts`, NOT IMPORTED — Node cannot import TypeScript, and
  adding a loader to a one-off migration script is not worth the dependency. These are faithful
  copies of `createTargetCountriesColumn`, `ensureTargetCountriesColumn` and
  `ensureRowsHaveTargetCountries` as of 26 Nov 2026.

  If the system column's shape ever changes there, change it here too — a table written with a
  stale shape renders a VISIBLE "Target Countries" column to the public instead of a hidden one.
*/
const TARGET_COUNTRIES_COLUMN_ID = 'targetCountries';
const ALL_COUNTRIES = 'ALL';
const createTargetCountriesColumn = () => ({
  id: TARGET_COUNTRIES_COLUMN_ID,
  name: 'Target Countries',
  type: 'text',
  sortable: false,
  filterable: false,
  searchable: false,
  required: false,
  align: 'left',
  validation: [],
  isSystem: true,
  isHidden: true,
  defaultValue: ALL_COUNTRIES,
});
const ensureTargetCountriesColumn = (schema) =>
  schema.columns.some((c) => c.id === TARGET_COUNTRIES_COLUMN_ID)
    ? schema
    : { ...schema, columns: [...schema.columns, createTargetCountriesColumn()], updatedAt: new Date().toISOString() };
const ensureRowsHaveTargetCountries = (rows) =>
  rows.map((row) => {
    const v = row[TARGET_COUNTRIES_COLUMN_ID];
    return !v || String(v).trim() === '' ? { ...row, [TARGET_COUNTRIES_COLUMN_ID]: ALL_COUNTRIES } : row;
  });

const argv = process.argv.slice(2);
const WRITE = argv.includes('--write');
const OVERWRITE = argv.includes('--overwrite');
const ALL = argv.includes('--all');
const slugs = argv.filter((a, i) => !a.startsWith('--') && argv[i - 1] !== '--domain');

const dIdx = argv.indexOf('--domain');
const DOMAIN = dIdx > -1 ? argv[dIdx + 1] : 'gdesign';
const DIR = `scripts/notion/out/preview-${DOMAIN}`;
const available = fs.readdirSync(DIR).filter((f) => f.endsWith('.json')).map((f) => f.replace(/\.json$/, ''));
const targets = ALL ? available : slugs.filter((s) => available.includes(s));
const unknown = ALL ? [] : slugs.filter((s) => !available.includes(s));
if (unknown.length) {
  console.error('no preview for: ' + unknown.join(', '));
  console.error('run 4-preview-table.mjs for those slugs first.');
  process.exit(1);
}
if (!targets.length) { console.error('nothing to do'); process.exit(1); }

const prisma = new PrismaClient();
const host = (fs.readFileSync('.env', 'utf8').split('\n')
  .find((l) => /^\s*DATABASE_URL/.test(l)) || '').match(/@([^.]+)/)?.[1] ?? '(unknown)';

console.log(`\n${WRITE ? '*** WRITING ***' : '--- DRY RUN (no changes) ---'}`);
console.log(`database endpoint: ${host}`);
console.log(`overwrite allowed: ${OVERWRITE ? 'YES' : 'no'}\n`);

const plan = [];
for (const slug of targets) {
  const p = JSON.parse(fs.readFileSync(`${DIR}/${slug}.json`, 'utf8'));
  const page = await prisma.page.findUnique({
    where: { id: p.pageId ?? '00000000-0000-0000-0000-000000000000' },
    select: { id: true, title: true, slug: true, contentType: true, table: { select: { id: true, data: true } } },
  }).catch(() => null);

  if (!page) { plan.push({ slug, skip: 'no such page in the database' }); continue; }
  if (page.contentType !== 'table') { plan.push({ slug, skip: `page contentType is "${page.contentType}", not "table"` }); continue; }

  const live = page.table ? (page.table.data?.rows?.length ?? 0) : null;
  if (live != null && live > 0 && !OVERWRITE) {
    plan.push({ slug, skip: `has ${live} live rows — pass --overwrite to replace them` });
    continue;
  }
  plan.push({ slug, p, page, live, action: page.table ? 'OVERWRITE' : 'FILL' });
}

for (const e of plan) {
  if (e.skip) { console.log(`  SKIP      /${DOMAIN}/${e.slug.padEnd(22)} ${e.skip}`); continue; }
  console.log(`  ${e.action.padEnd(9)} /${DOMAIN}/${e.slug.padEnd(22)} ${String(e.p.rows.length).padStart(3)} rows` +
    (e.live ? `  (replacing ${e.live})` : '') + `   [${e.p.columns.map((c) => c.name).join(' | ')}]`);
}

const doable = plan.filter((e) => !e.skip);
console.log(`\n${doable.length} table(s) ready, ${plan.length - doable.length} skipped`);

if (!WRITE) { console.log('\nRe-run with --write to apply.'); await prisma.$disconnect(); process.exit(0); }
if (!doable.length) { await prisma.$disconnect(); process.exit(0); }

let filled = 0, replaced = 0, rowTotal = 0;
for (const e of doable) {
  // Strip preview-only annotations; keep exactly the TableColumn shape the app expects.
  const columns = e.p.columns.map(({ notionName, notionType, why, filled: _f, total: _t, ...c }) => c);
  const schema = ensureTargetCountriesColumn({ columns, version: 1, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
  const rows = ensureRowsHaveTargetCountries(e.p.rows);

  /*
    ⚠️ Settings are NOT rebuilt on an overwrite. A table that is already live may carry
    pagination, column-hiding or responsive choices made by hand in the admin, and a rebuilt
    default object would silently discard them — the rebuild-by-explicit-field-list bug that
    NEW-IMPROVEMENTS.md records seven times. New tables get the documented defaults.
  */
  const defaults = {
    ui: { density: 'normal', showBorders: true, stickyHeader: true, alternatingRows: false },
    export: { enabled: true, formats: ['csv', 'json'] },
    sorting: { enabled: true, multiSort: true },
    filtering: { enabled: true, globalSearch: true, columnFilters: true, advancedFilters: false },
    pagination: { enabled: true, pageSize: 25, showInfo: true, showSizeSelector: true },
    responsive: { enabled: true, breakpoint: 'md', hideColumns: [], stackColumns: false },
  };

  if (e.page.table) {
    await prisma.table.update({
      where: { id: e.page.table.id },
      data: { name: `${e.page.title} Table`, schema, data: { rows } },
    });
    replaced++;
  } else {
    await prisma.table.create({
      data: { name: `${e.page.title} Table`, pageId: e.page.id, schema, data: { rows }, settings: defaults },
    });
    filled++;
  }
  rowTotal += rows.length;
  console.log(`  ok  /${DOMAIN}/${e.slug.padEnd(22)} ${rows.length} rows`);
}

console.log(`\nfilled ${filled}, overwrote ${replaced}, ${rowTotal} rows total`);
console.log('⚠️ The public site caches for up to 60s (ISR) — give it a moment before checking.');
await prisma.$disconnect();
