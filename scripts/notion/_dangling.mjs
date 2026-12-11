import { PrismaClient } from '../../src/generated/prisma/index.js';
const p = new PrismaClient();
const S = process.argv[2];
const d = await p.domain.findUnique({ where: { slug: S }, select: { id: true } });
const pages = await p.page.findMany({ where: { domainId: d.id }, select: { id: true, slug: true } });
const main = pages.find((x) => x.slug === '__main__');
const full = await p.page.findUnique({ where: { id: main.id }, select: { sections: true } });
const ids = new Set(pages.map((x) => x.id));
for (const s of full.sections ?? []) {
  for (const [i, ref] of (s.pageIds ?? []).entries()) {
    if (!ids.has(ref)) console.log(`section "${s.title}" [${s.order}.${s.column}] slot ${i}: ${ref} — NOT FOUND`);
  }
}
await p.$disconnect();
