/* Reports, per domain, how many LIVE tables have rows with a non-ALL country code. */
import { PrismaClient } from '../../src/generated/prisma/index.js';
const p = new PrismaClient();
const doms = await p.domain.findMany({ select: { id: true, slug: true }, orderBy: { slug: 'asc' } });
for (const d of doms) {
  const pages = await p.page.findMany({ where: { domainId: d.id },
    select: { slug: true, table: { select: { data: true } } } });
  let tables = 0, rows = 0;
  const codes = {};
  for (const pg of pages) {
    const rs = pg.table?.data?.rows ?? [];
    const non = rs.filter((r) => (r.targetCountries ?? 'ALL') !== 'ALL');
    if (non.length) {
      tables++;
      rows += non.length;
      for (const r of non) codes[r.targetCountries] = (codes[r.targetCountries] ?? 0) + 1;
    }
  }
  if (tables) {
    console.log(`${d.slug.padEnd(22)} ${String(tables).padStart(3)} tables  ${String(rows).padStart(4)} geo rows  ${JSON.stringify(codes)}`);
  }
}
await p.$disconnect();
