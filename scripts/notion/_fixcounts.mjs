/*
  Rewrites the leading number of every snippet to the table's ACTUAL live row count.
  ⚠️ Counts must never be written from memory — datascience had 20 wrong because they
  were guessed for sections that had not been printed. This makes the live table the
  source of truth, and only touches the leading integer.
*/
import fs from 'node:fs';
import { PrismaClient } from '../../src/generated/prisma/index.js';
const p = new PrismaClient();
const S = process.argv[2];
const WRITE = process.argv.includes('--write');
const P = `scripts/notion/out/${S}-meta.json`;
const M = JSON.parse(fs.readFileSync(P, 'utf8'));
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
let fixed = 0;
for (const k of Object.keys(M).filter((x) => x !== '_note')) {
  const n = bySlug[k]?.table?.data?.rows?.length ?? 0;
  const m = String(M[k]).match(/^(\d[\d,]*)/);
  if (!m) continue;
  if (Number(m[1].replace(/,/g, '')) !== n) {
    const next = String(M[k]).replace(/^\d[\d,]*/, String(n));
    console.log(`  ${k}: ${m[1]} -> ${n}`);
    M[k] = next;
    fixed++;
  }
}
console.log(WRITE ? `rewrote ${fixed}` : `would rewrite ${fixed} (pass --write)`);
if (WRITE) fs.writeFileSync(P, JSON.stringify(M, null, 2));
await p.$disconnect();
