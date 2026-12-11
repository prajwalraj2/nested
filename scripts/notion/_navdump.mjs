import { PrismaClient } from '../../src/generated/prisma/index.js';
const p = new PrismaClient();
const SLUG = process.argv[2];
const d = await p.domain.findUnique({ where: { slug: SLUG }, select: { id: true } });
const pages = await p.page.findMany({ where: { domainId: d.id },
  select: { id:true, slug:true, title:true, sections:true, parentId:true, contentType:true,
            description:true, metaDescription:true,
            table:{select:{data:true}}, richTextContent:{select:{wordCount:true}} } });
const main = pages.find((x) => x.slug === '__main__');
const secs = (main.sections ?? []).slice().sort((a,b)=>a.order-b.order||a.column-b.column);
const byId = Object.fromEntries(pages.map((x) => [x.id, x]));
for (const s of secs) {
  console.log(`\n[${s.order}.${s.column}] ${s.title}`);
  for (const id of s.pageIds ?? []) {
    const x = byId[id]; if (!x) { console.log('   <dangling>'); continue; }
    const n = x.table?.data?.rows?.length ?? 0;
    const w = x.richTextContent?.wordCount ?? 0;
    const cols = (x.table?.data?.columns ?? []).filter((c)=>!c.isSystem).map((c)=>c.name).join('/');
    console.log(`   ${x.slug.padEnd(24)} ${(n?n+'r':w+'w').padStart(5)}  ${x.title.replace(/[^\x20-\x7e]/g,'').trim().slice(0,42).padEnd(44)}${cols.slice(0,46)}`);
  }
}
console.log('\nexisting descriptions:', pages.filter((x)=>x.description).length, '| snippets:', pages.filter((x)=>x.metaDescription).length);
await p.$disconnect();
