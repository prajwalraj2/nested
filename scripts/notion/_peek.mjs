import { PrismaClient } from '../../src/generated/prisma/index.js';
const p = new PrismaClient();
const [dom, ...slugs] = process.argv.slice(2);
const d = await p.domain.findUnique({ where: { slug: dom }, select: { id: true } });
for (const s of slugs) {
  const pg = await p.page.findFirst({ where: { domainId: d.id, slug: s },
    select: { title:true, table:{select:{data:true}} } });
  if (!pg) { console.log(`\n== ${s}: NOT FOUND`); continue; }
  const rows = pg.table?.data?.rows ?? [];
  console.log(`\n== ${s} (${rows.length}r) ${pg.title.replace(/[^\x20-\x7e]/g,'').trim()}`);
  console.log('   ' + rows.map((r) => String(r.col_1 ?? '')).join(', '));
}
await p.$disconnect();
