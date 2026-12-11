import { PrismaClient } from '../../src/generated/prisma/index.js';
const p = new PrismaClient();
const SLUG = process.argv[2];
const d = await p.domain.findUnique({ where: { slug: SLUG }, select: { id:true, name:true, description:true, metaDescription:true } });
const pages = await p.page.findMany({ where: { domainId: d.id },
  select: { id:true, slug:true, sections:true, parentId:true, table:{select:{data:true}} } });
const main = pages.find((x) => x.slug === '__main__');
const nav = new Set((main.sections ?? []).flatMap((s) => s.pageIds ?? []));
let navRows = 0, allRows = 0;
for (const x of pages) {
  const n = x.table?.data?.rows?.length ?? 0;
  allRows += n;
  if (nav.has(x.id)) navRows += n;
}
console.log('domain name  :', d.name);
console.log('description  :', JSON.stringify(d.description));
console.log('meta         :', JSON.stringify(d.metaDescription));
console.log('rows in nav  :', navRows);
console.log('rows total   :', allRows);
console.log('nav pages    :', nav.size);
await p.$disconnect();
