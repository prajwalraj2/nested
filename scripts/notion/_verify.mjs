import { PrismaClient } from '../../src/generated/prisma/index.js';
const p = new PrismaClient();
const SLUG = process.argv[2];
const d = await p.domain.findUnique({ where: { slug: SLUG }, select: { id: true } });
const pages = await p.page.findMany({ where: { domainId: d.id },
  select: { id:true, slug:true, title:true, sections:true, parentId:true, contentType:true,
            table:{select:{data:true}} } });
const main = pages.find((x) => x.slug === '__main__');
const secs = (main.sections ?? []).slice().sort((a,b)=>a.order-b.order||a.column-b.column);
const refs = secs.flatMap((s) => s.pageIds ?? []);
const byId = Object.fromEntries(pages.map((x) => [x.id, x]));
console.log('pages:', pages.length, ' sections:', secs.length, ' refs:', refs.length);
console.log('dangling refs:', refs.filter((i) => !byId[i]).length);
const sl = pages.map((x) => x.slug);
console.log('dup slugs:', [...new Set(sl.filter((v,i)=>sl.indexOf(v)!==i))].join(',') || 'none');
const nested = refs.map((i)=>byId[i]).filter((x)=>x && x.parentId !== main.id);
console.log('refs not top-level:', nested.length ? nested.map((x)=>x.slug).join(',') : 'none');
const inNav = new Set(refs);
const orph = pages.filter((x)=>x.slug!=='__main__' && !inNav.has(x.id));
console.log('\nunlisted (' + orph.length + '): ' + orph.map((x)=>x.slug).join(', '));
console.log('\nsections:');
for (const s of secs) console.log('  '+s.order+'.'+s.column+'  '+String(s.title).slice(0,50).padEnd(52)+(s.pageIds??[]).length);
const empty = refs.map((i)=>byId[i]).filter((x)=>x && x.contentType==='table' && !(x.table?.data?.rows?.length));
console.log('\nempty tables in nav:', empty.length);
await p.$disconnect();
