import fs from 'node:fs';
import { PrismaClient } from '../../src/generated/prisma/index.js';
const p = new PrismaClient();
const SLUG = process.argv[2];
const D = JSON.parse(fs.readFileSync(`scripts/notion/out/${SLUG}-descriptions.json`, 'utf8'));
const M = JSON.parse(fs.readFileSync(`scripts/notion/out/${SLUG}-meta.json`, 'utf8'));
const d = await p.domain.findUnique({ where: { slug: SLUG }, select: { id: true } });
const pages = await p.page.findMany({ where: { domainId: d.id },
  select: { id:true, slug:true, sections:true, parentId:true, description:true, metaDescription:true } });
const main = pages.find((x) => x.slug === '__main__');
const nav = new Set((main.sections ?? []).flatMap((s) => s.pageIds ?? []));
const bySlug = {};
for (const x of pages) {
  const sc = (q) => (nav.has(q.id) ? 2 : 0) + (q.parentId === main.id ? 1 : 0);
  if (!bySlug[x.slug] || sc(x) > sc(bySlug[x.slug])) bySlug[x.slug] = x;
}
let bad = [];
for (const k of Object.keys(D).filter((x) => x !== '_note')) {
  const live = bySlug[k];
  if (!live) { bad.push(`${k}: no page`); continue; }
  if ((live.description ?? '') !== D[k]) bad.push(`${k}: description differs`);
  const want = M[k] ?? null;
  if ((live.metaDescription ?? null) !== want) bad.push(`${k}: meta differs (live=${JSON.stringify(live.metaDescription)})`);
}
console.log('checked:', Object.keys(D).length - 1);
console.log('mismatches:', bad.length ? '\n  ' + bad.join('\n  ') : 'none');
const navPages = [...nav].map((i) => pages.find((x) => x.id === i)).filter(Boolean);
console.log('nav pages:', navPages.length,
  '| with description:', navPages.filter((x) => x.description).length,
  '| with snippet:', navPages.filter((x) => x.metaDescription).length);
const short = navPages.filter((x) => x.description && x.description.length < 40);
console.log('below META_BORROW_FLOOR (40):', short.length ? short.map((x) => x.slug).join(', ') : 'none');
const long = navPages.filter((x) => (x.metaDescription ?? x.description ?? '').length > 155);
console.log('over 155 (truncated by Google):', long.length ? long.map((x) => x.slug).join(', ') : 'none');
await p.$disconnect();
