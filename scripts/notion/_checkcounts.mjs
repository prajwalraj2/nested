import fs from 'node:fs';
import { PrismaClient } from '../../src/generated/prisma/index.js';
const p = new PrismaClient();
const S = process.argv[2];
const M = JSON.parse(fs.readFileSync(`scripts/notion/out/${S}-meta.json`, 'utf8'));
const d = await p.domain.findUnique({ where: { slug: S }, select: { id: true } });
const pages = await p.page.findMany({ where: { domainId: d.id },
  select: { id:true, slug:true, parentId:true, sections:true, table:{select:{data:true}} } });
const main = pages.find((x) => x.slug === '__main__');
const nav = new Set((main.sections ?? []).flatMap((s) => s.pageIds ?? []));
const bySlug = {};
for (const x of pages) {
  const sc = (q) => (nav.has(q.id) ? 2 : 0) + (q.parentId === main.id ? 1 : 0);
  if (!bySlug[x.slug] || sc(x) > sc(bySlug[x.slug])) bySlug[x.slug] = x;
}
let wrong = [], thin = [];
for (const k of Object.keys(M).filter((x) => x !== '_note')) {
  const n = bySlug[k]?.table?.data?.rows?.length ?? 0;
  const m = String(M[k]).match(/(\d[\d,]*)/);
  if (m) {
    const claimed = Number(m[1].replace(/,/g, ''));
    if (claimed !== n) wrong.push(`${k}: snippet says ${claimed}, table has ${n}`);
  }
  if (n < 5) thin.push(`${k} (${n} rows)`);
}
console.log('snippets:', Object.keys(M).length - 1);
console.log('wrong counts:', wrong.length ? '\n  ' + wrong.join('\n  ') : 'none');
console.log('snippet on a table under 5 rows:', thin.length ? thin.join(', ') : 'none');
await p.$disconnect();
