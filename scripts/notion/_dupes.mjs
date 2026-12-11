import { PrismaClient } from '../../src/generated/prisma/index.js';
const p = new PrismaClient();
const S = process.argv[2];
const d = await p.domain.findUnique({ where: { slug: S }, select: { id: true } });
const pages = await p.page.findMany({ where: { domainId: d.id },
  select: { id:true, slug:true, title:true, parentId:true, contentType:true, sections:true,
            table:{select:{data:true}}, richTextContent:{select:{wordCount:true}} } });
const main = pages.find((x) => x.slug === '__main__');
const nav = new Set((main.sections ?? []).flatMap((s) => s.pageIds ?? []));
const counts = {};
for (const x of pages) counts[x.slug] = (counts[x.slug] ?? 0) + 1;
for (const slug of Object.keys(counts).filter((s) => counts[s] > 1)) {
  console.log(`\n=== "${slug}" x${counts[slug]} ===`);
  for (const x of pages.filter((q) => q.slug === slug)) {
    const rows = x.table?.data?.rows?.length ?? 0;
    const w = x.richTextContent?.wordCount ?? 0;
    console.log(`  ${x.id}`);
    console.log(`     title : ${x.title.replace(/[^\x20-\x7e]/g, '').trim()}`);
    console.log(`     type  : ${x.contentType}  rows=${rows} words=${w}`);
    console.log(`     nav   : ${nav.has(x.id) ? 'IN NAV' : 'unlisted'}   top-level: ${x.parentId === main.id}`);
  }
}
await p.$disconnect();
