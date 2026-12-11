/*
  Builds the batch plan with the OVERWRITE set PINNED to an explicit slug list.
  ⚠️ 6-plan-batch.mjs classifies by CURRENT live row count. Run after the FILL import,
  it sees the 63 just-filled tables as non-empty and sweeps them all into OVERWRITE —
  the affiliatemarketing mistake (77 tables overwritten when 10 were intended).
*/
import fs from 'node:fs';
import { PrismaClient } from '../../src/generated/prisma/index.js';
const prisma = new PrismaClient();
const DOMAIN = process.argv[2];
const OVER = new Set(process.argv.slice(3));
const DIR = `scripts/notion/out/preview-${DOMAIN}`;
const fill = [], over = [], broken = [];
for (const f of fs.readdirSync(DIR).filter((x) => x.endsWith('.json'))) {
  const p = JSON.parse(fs.readFileSync(`${DIR}/${f}`, 'utf8'));
  if (!p.pageId) { broken.push({ slug: p.slug, why: 'no ATNO page' }); continue; }
  const page = await prisma.page.findUnique({ where: { id: p.pageId },
    select: { title: true, contentType: true, table: { select: { data: true } } } });
  if (!page) { broken.push({ slug: p.slug, why: 'page id not found' }); continue; }
  const live = page.table ? (page.table.data?.rows?.length ?? 0) : 0;
  const rec = { slug: p.slug, title: page.title, rows: p.rows.length, live };
  (OVER.has(p.slug) ? over : fill).push(rec);
}
const missing = [...OVER].filter((s) => !over.some((x) => x.slug === s));
if (missing.length) { console.error('pinned slug has no preview:', missing.join(',')); process.exit(1); }
fs.writeFileSync(`scripts/notion/out/${DOMAIN}-batch-plan.json`, JSON.stringify({ fill, over, broken }, null, 2));
console.log('OVERWRITE (' + over.length + '):');
over.sort((a, b) => b.rows - a.rows).forEach((x) =>
  console.log(`  ${String(x.live).padStart(3)} -> ${String(x.rows).padStart(3)}   /${DOMAIN}/${x.slug}`));
console.log('FILL bucket (not re-touched):', fill.length);
if (broken.length) console.log('broken:', broken.map((b) => `${b.slug} (${b.why})`).join(', '));
await prisma.$disconnect();
