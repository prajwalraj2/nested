/* Migration status across every domain: pages, rows, descriptions, snippets, domain desc. */
import { PrismaClient } from '../../src/generated/prisma/index.js';
const p = new PrismaClient();
const doms = await p.domain.findMany({
  select: { id: true, slug: true, name: true, description: true, metaDescription: true },
  orderBy: { slug: 'asc' },
});
const done = [], partial = [], untouched = [];
let tp = 0, tr = 0, td = 0, ts = 0;
for (const d of doms) {
  const pages = await p.page.findMany({ where: { domainId: d.id },
    select: { id:true, slug:true, sections:true, description:true, metaDescription:true,
              table:{select:{data:true}} } });
  const main = pages.find((x) => x.slug === '__main__');
  const nav = new Set((main?.sections ?? []).flatMap((s) => s.pageIds ?? []));
  const navPages = pages.filter((x) => nav.has(x.id));
  const rows = navPages.reduce((n, x) => n + (x.table?.data?.rows?.length ?? 0), 0);
  const desc = navPages.filter((x) => x.description).length;
  const snip = navPages.filter((x) => x.metaDescription).length;
  const rec = { slug: d.slug, nav: navPages.length, rows, desc, snip, dd: !!d.description };
  if (rec.nav === 0) untouched.push(rec);
  else if (rec.dd && rec.desc === rec.nav) { done.push(rec); tp += rec.nav; tr += rows; td += desc; ts += snip; }
  else partial.push(rec);
}
const line = (r) => `  ${r.slug.padEnd(22)} ${String(r.nav).padStart(3)} pages  ${String(r.rows).padStart(5)} rows  ${String(r.desc).padStart(3)} desc  ${String(r.snip).padStart(3)} snip  ${r.dd ? 'domain-desc ✓' : 'domain-desc ✗'}`;
console.log(`=== COMPLETE (${done.length}) ===`);
done.sort((a, b) => b.rows - a.rows).forEach((r) => console.log(line(r)));
console.log(`\n=== PARTIAL (${partial.length}) ===`);
partial.sort((a, b) => b.nav - a.nav).forEach((r) => console.log(line(r)));
console.log(`\n=== NOT STARTED (${untouched.length}) ===`);
console.log('  ' + untouched.map((r) => r.slug).join(', '));
console.log(`\nTOTALS (complete only): ${tp} pages, ${tr.toLocaleString()} rows, ${td} descriptions, ${ts} snippets`);
await p.$disconnect();
