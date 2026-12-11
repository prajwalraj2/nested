/**
 * scripts/notion/_renameid.mjs — renames ONE page's slug, addressed by page id.
 * Needed when two pages in a domain share a slug and the title-based rename is ambiguous.
 * Refuses if the target slug is already taken in that domain.
 *
 *   node scripts/notion/_renameid.mjs <pageId> <newSlug> [--write]
 */
import { PrismaClient } from '../../src/generated/prisma/index.js';
const p = new PrismaClient();
const [id, to, write] = process.argv.slice(2);
const pg = await p.page.findUnique({
  where: { id },
  select: { id: true, slug: true, title: true, domainId: true },
});
if (!pg) { console.error('page not found'); process.exit(1); }
const clash = await p.page.findFirst({
  where: { domainId: pg.domainId, slug: to },
  select: { id: true, title: true },
});
console.log(`"${pg.slug}" -> "${to}"   (${pg.title.replace(/[^\x20-\x7e]/g, '').trim()})`);
if (clash) {
  console.error(`target slug already in use by ${clash.id} — aborting`);
  process.exit(1);
}
if (write === '--write') {
  await p.page.update({ where: { id }, data: { slug: to } });
  console.log('renamed');
} else {
  console.log('DRY RUN — pass --write to apply.');
}
await p.$disconnect();
