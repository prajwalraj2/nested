import { PrismaClient } from '../../src/generated/prisma/index.js';
const p = new PrismaClient();
const [dom, from, to, write] = process.argv.slice(2);
const d = await p.domain.findUnique({ where: { slug: dom }, select: { id: true } });
const all = await p.page.findMany({ where: { domainId: d.id, slug: { in: [from, to] } },
  select: { id:true, slug:true, title:true, parentId:true } });
const src = all.filter((x) => x.slug === from);
const clash = all.filter((x) => x.slug === to);
console.log(`"${from}" pages:`, src.length, '| existing', `"${to}"`, 'pages:', clash.length);
for (const x of src) console.log('   source:', x.id, x.title);
for (const x of clash) console.log('   CLASH :', x.id, x.title);
if (src.length !== 1) { console.error('expected exactly 1 source page'); process.exit(1); }
if (clash.length) { console.error('target slug already in use — aborting'); process.exit(1); }
if (write === '--write') {
  await p.page.update({ where: { id: src[0].id }, data: { slug: to } });
  console.log(`renamed -> /${dom}/${to}`);
} else console.log('\nDRY RUN — pass --write to apply.');
await p.$disconnect();
