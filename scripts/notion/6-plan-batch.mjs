/**
 * scripts/notion/6-plan-batch.mjs — READ ONLY.
 * Splits the previews into FILL (page has no table) and OVERWRITE (page has live rows),
 * so the two can be run as separate, separately-reviewed batches.
 */
import fs from 'node:fs';
import { PrismaClient } from '../../src/generated/prisma/index.js';
const prisma = new PrismaClient();
const dIdx=process.argv.indexOf('--domain');
const DOMAIN = dIdx>-1 ? process.argv[dIdx+1] : 'gdesign';
const DIR = `scripts/notion/out/preview-${DOMAIN}`;
const files = fs.readdirSync(DIR).filter(f => f.endsWith('.json'));
const fill = [], over = [], broken = [];
for (const f of files) {
  const p = JSON.parse(fs.readFileSync(`${DIR}/${f}`, 'utf8'));
  if (!p.pageId) { broken.push({ slug: p.slug, why: 'no ATNO page' }); continue; }
  const page = await prisma.page.findUnique({
    where: { id: p.pageId },
    select: { title:true, contentType:true, table:{ select:{ data:true } } },
  });
  if (!page) { broken.push({ slug: p.slug, why: 'page id not found' }); continue; }
  if (page.contentType !== 'table') { broken.push({ slug: p.slug, why: `contentType=${page.contentType}` }); continue; }
  const live = page.table ? (page.table.data?.rows?.length ?? 0) : 0;
  (live > 0 ? over : fill).push({ slug: p.slug, title: page.title, rows: p.rows.length, live });
}
const show = (name, list) => {
  console.log(`\n=== ${name} (${list.length}) ===`);
  list.sort((a,b)=>b.rows-a.rows).forEach(x =>
    console.log(`  ${String(x.rows).padStart(4)} rows  ${x.live?`(replacing ${String(x.live).padStart(3)})  `:'              '}/${DOMAIN}/${x.slug.padEnd(24)} ${x.title.slice(0,38)}`));
  console.log(`  total rows: ${list.reduce((n,x)=>n+x.rows,0)}`);
};
show('FILL — page is empty, nothing at risk', fill);
show('OVERWRITE — page has live rows', over);
if (broken.length) { console.log(`\n=== SKIPPED (${broken.length}) ===`); broken.forEach(b=>console.log(`  ${b.slug}: ${b.why}`)); }
fs.writeFileSync(`scripts/notion/out/${DOMAIN}-batch-plan.json`, JSON.stringify({ fill, over, broken }, null, 2));
console.log(`\nfill slugs:\n${fill.map(x=>x.slug).join(' ')}`);
await prisma.$disconnect();
