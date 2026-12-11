/**
 * scripts/notion/7-dump-live.mjs — READ ONLY.
 *
 * Dumps what is ACTUALLY in the database right now for a set of pages, as a workbook.
 * Use it to review content after an import, or to inspect live rows before an overwrite.
 *
 *   node scripts/notion/7-dump-live.mjs fill      # the 36 just imported
 *   node scripts/notion/7-dump-live.mjs over      # the 17 pending overwrites
 *   node scripts/notion/7-dump-live.mjs <slug> [<slug> ...]
 */
import fs from 'node:fs';
import path from 'node:path';
import XLSX from 'xlsx';
import { PrismaClient } from '../../src/generated/prisma/index.js';

const prisma = new PrismaClient();
const plan = JSON.parse(fs.readFileSync('scripts/notion/out/batch-plan.json', 'utf8'));
const args = process.argv.slice(2);

let slugs, label;
if (args[0] === 'fill') { slugs = plan.fill.map((x) => x.slug); label = 'IMPORTED-36'; }
else if (args[0] === 'over') { slugs = plan.over.map((x) => x.slug); label = 'LIVE-OVERWRITE-17'; }
else { slugs = args; label = 'LIVE-' + args.length; }
if (!slugs.length) { console.error('nothing to dump'); process.exit(1); }

const domain = await prisma.domain.findFirst({ where: { slug: 'gdesign' }, select: { id: true } });
const wb = XLSX.utils.book_new();
const summary = [];
let totalRows = 0;

for (const slug of slugs) {
  const page = await prisma.page.findFirst({
    where: { domainId: domain.id, slug },
    select: { title: true, table: { select: { schema: true, data: true, updatedAt: true } } },
  });
  if (!page?.table) { summary.push({ Slug: slug, Page: page?.title ?? '(no page)', Rows: 0, Columns: '(no table)', Geo: '' }); continue; }

  const cols = page.table.schema.columns.filter((c) => !c.isSystem);
  const rows = page.table.data.rows ?? [];
  totalRows += rows.length;

  const geo = rows.reduce((a, r) => { const k = r.targetCountries ?? 'ALL'; a[k] = (a[k] || 0) + 1; return a; }, {});
  summary.push({
    Slug: slug,
    Page: page.title,
    Rows: rows.length,
    Columns: cols.map((c) => `${c.name} (${c.type})`).join(', '),
    Geo: Object.entries(geo).map(([k, v]) => `${k}:${v}`).join('  '),
    Updated: page.table.updatedAt.toISOString().slice(0, 16).replace('T', ' '),
  });

  const sheetRows = rows.map((r, i) => {
    const o = { '#': i + 1 };
    cols.forEach((c) => (o[c.name] = r[c.id]));
    o['Target Countries'] = r.targetCountries ?? 'ALL';
    return o;
  });
  const ws = XLSX.utils.json_to_sheet(sheetRows);
  ws['!cols'] = [{ wch: 4 }, ...cols.map((c) => ({ wch: c.type === 'description' ? 62 : 28 })), { wch: 16 }];
  if (ws['!ref']) ws['!autofilter'] = { ref: ws['!ref'] };
  XLSX.utils.book_append_sheet(wb, ws, slug.slice(0, 31));
}

const sws = XLSX.utils.json_to_sheet(summary);
sws['!cols'] = [22, 34, 7, 74, 28, 18].map((w) => ({ wch: w }));
XLSX.utils.book_append_sheet(wb, sws, 'Summary');
wb.SheetNames.unshift(wb.SheetNames.pop()); // Summary first

const out = path.join('scripts', 'notion', 'out', 'preview', label + '.xlsx');
fs.writeFileSync(out, XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }));
console.log(`tables: ${wb.SheetNames.length - 1}   rows: ${totalRows}`);
console.log('\n' + path.resolve(out));
await prisma.$disconnect();
