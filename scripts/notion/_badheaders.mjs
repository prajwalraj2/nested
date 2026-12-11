import { PrismaClient } from '../../src/generated/prisma/index.js';
const p = new PrismaClient();
const BAD = /^(multi-?select|text|select|untitled|property|column|nothing|noting|tags?|number|checkbox|date|url|files?( & media)?|person|email|phone)$/i;
const doms = await p.domain.findMany({ select: { id: true, slug: true } });
let hits = 0;
for (const d of doms) {
  const pages = await p.page.findMany({ where: { domainId: d.id },
    select: { slug: true, table: { select: { data: true } } } });
  for (const pg of pages) {
    for (const c of pg.table?.data?.columns ?? []) {
      if (c.isSystem) continue;
      if (BAD.test(String(c.name ?? '').trim())) {
        console.log(`  /${d.slug}/${pg.slug}`.padEnd(42) + `"${c.name}" [${c.type}]`);
        hits++;
      }
    }
  }
}
console.log('\nmeaningless public column headers live:', hits);
await p.$disconnect();
