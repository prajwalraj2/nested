import fs from 'node:fs';
import { PrismaClient } from '../../src/generated/prisma/index.js';
const p = new PrismaClient();
const SLUG = process.argv[2];
const D = `scripts/notion/out/preview-${SLUG}`;
const d = await p.domain.findUnique({ where: { slug: SLUG }, select: { id: true } });
const pages = await p.page.findMany({ where: { domainId: d.id },
  select: { id:true, slug:true, parentId:true, sections:true, contentType:true, table:{select:{data:true}} } });
const main = pages.find((x) => x.slug === '__main__');
const nav = new Set((main.sections ?? []).flatMap((s) => s.pageIds ?? []));
const bySlug = {};
for (const x of pages) {
  const prev = bySlug[x.slug];
  const score = (q) => (nav.has(q.id) ? 2 : 0) + (q.parentId === main.id ? 1 : 0);
  if (!prev || score(x) > score(prev)) bySlug[x.slug] = x;
}
let bad = [], geoBad = [], ok = 0, total = 0;
for (const f of fs.readdirSync(D).filter((x) => x.endsWith('.json'))) {
  const j = JSON.parse(fs.readFileSync(`${D}/${f}`, 'utf8'));
  const live = bySlug[j.slug];
  if (!live) { bad.push(`${j.slug}: NO LIVE PAGE`); continue; }
  const rows = live.table?.data?.rows ?? [];
  const cols = live.table?.data?.columns ?? [];
  total += rows.length;
  const gc = cols.find((c) => c.id === 'targetCountries' || /countr/i.test(c.name ?? ''));
  if (gc && !(gc.isSystem && gc.isHidden)) geoBad.push(`${j.slug}: geo col visible`);
  if (rows.length !== j.rows.length) bad.push(`${j.slug}: live ${rows.length} vs preview ${j.rows.length}`);
  else ok++;
}
console.log('previews checked:', ok + bad.length, ' matching:', ok, ' live rows:', total);
console.log('mismatches:', bad.length ? '\n  ' + bad.join('\n  ') : 'none');
console.log('geo problems:', geoBad.length ? '\n  ' + geoBad.join('\n  ') : 'none');
const emptyNav = [...nav].map((i)=>pages.find((x)=>x.id===i)).filter((x)=>x && x.contentType==='table' && !(x.table?.data?.rows?.length));
console.log('empty tables still in nav:', emptyNav.length ? emptyNav.map((x)=>x.slug).join(', ') : 'none');
await p.$disconnect();
