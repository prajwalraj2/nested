import { PrismaClient } from '../../src/generated/prisma/index.js';
const p = new PrismaClient();
const S = process.argv[2];
const d = await p.domain.findUnique({ where: { slug: S },
  select: { id:true, name:true, pageType:true, description:true, metaDescription:true } });
console.log('domain:', d.name, '| pageType:', d.pageType);
const pages = await p.page.findMany({ where: { domainId: d.id },
  select: { id:true, slug:true, title:true, parentId:true, contentType:true, sections:true,
            table:{select:{data:true}}, richTextContent:{select:{wordCount:true}} } });
console.log('pages:', pages.length);
for (const x of pages) {
  const n = x.table?.data?.rows?.length ?? 0;
  const w = x.richTextContent?.wordCount ?? 0;
  const secs = Array.isArray(x.sections) ? x.sections.length : 0;
  console.log(`  ${x.slug.padEnd(24)} ${x.contentType.padEnd(16)} ${(n ? n + 'r' : w + 'w').padStart(6)}  sections=${secs}  ${x.title.replace(/[^\x20-\x7e]/g, '').trim().slice(0, 40)}`);
}
await p.$disconnect();
