import { PrismaClient } from '../../src/generated/prisma/index.js';
const p = new PrismaClient();
const [dom, ...slugs] = process.argv.slice(2);
const d = await p.domain.findUnique({ where: { slug: dom }, select: { id: true } });
for (const s of slugs) {
  const pg = await p.page.findFirst({ where: { domainId: d.id, slug: s }, select: { table: true } });
  if (!pg?.table) { console.log(`/${dom}/${s}: no table`); continue; }
  console.log(`\n/${dom}/${s}`);
  console.log('   table keys:', Object.keys(pg.table).join(', '));
  const data = pg.table.data ?? {};
  console.log('   data keys :', Object.keys(data).join(', '));
  const cols = pg.table.schema?.columns ?? pg.table.schema ?? [];
  console.log('   columns   :', Array.isArray(cols)
    ? cols.map((c) => `${c.name}[${c.type}]${c.isSystem ? '*SYS' : ''}${c.isHidden ? '*HID' : ''}`).join('  ')
    : JSON.stringify(cols).slice(0, 300));
}
await p.$disconnect();
