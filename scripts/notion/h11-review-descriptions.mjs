/**
 * scripts/notion/h11-review-descriptions.mjs — HIERARCHICAL twin of 11-review-descriptions.mjs.
 *
 *   node scripts/notion/h11-review-descriptions.mjs --domain webdev --root withcode
 *
 * ⚠️ Reads sections from the ROOT page rather than __main__, and only considers pages inside
 *    that root's subtree. In webdev 37 slugs exist under both roots, so a domain-wide page
 *    list would put `nocode` pages in a `withcode` review sheet.
 *
 * ⚠️ THE 40-CHARACTER RULE still applies: a Description of 40+ chars doubles as the search
 *    snippet when Search description is empty (META_BORROW_FLOOR in src/lib/descriptions.ts).
 */
import fs from 'node:fs';
import XLSX from 'xlsx';
import { PrismaClient } from '../../src/generated/prisma/index.js';

const argv = process.argv.slice(2);
const dIdx = argv.indexOf('--domain');
const rIdx = argv.indexOf('--root');
const DOMAIN = dIdx > -1 ? argv[dIdx + 1] : null;
const ROOT = rIdx > -1 ? argv[rIdx + 1] : null;
if (!DOMAIN || !ROOT) { console.error('usage: --domain <slug> --root <rootSlug>'); process.exit(1); }
const KEY = `${DOMAIN}-${ROOT}`;
const META_BORROW_FLOOR = 40;

const desc = JSON.parse(fs.readFileSync(`scripts/notion/out/${KEY}-descriptions.json`, 'utf8'));
const meta = JSON.parse(fs.readFileSync(`scripts/notion/out/${KEY}-meta.json`, 'utf8'));

const prisma = new PrismaClient();
const stripEmoji = (s) => String(s || '')
  .replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}️]/gu, '').replace(/\s{2,}/g, ' ').trim();

const domain = await prisma.domain.findFirst({
  where: { slug: DOMAIN }, select: { id: true, name: true },
});
const main = await prisma.page.findFirst({
  where: { domainId: domain.id, slug: ROOT, parentId: null }, select: { id: true, sections: true },
});
if (!main) { console.error(`no top-level page "${ROOT}" in /${DOMAIN}`); process.exit(1); }

// Where each page sits in the nav, so the sheet reads in the same order as the site.
const place = {};
(main.sections || []).forEach((s) =>
  (s.pageIds || []).forEach((id, i) => (place[id] = { title: s.title, pos: i + 1, order: s.order, col: s.column })));

const pages = await prisma.page.findMany({
  where: { domainId: domain.id },
  select: {
    id: true, slug: true, title: true, contentType: true, status: true,
    description: true, metaDescription: true, table: { select: { data: true } },
  },
});

const rows = pages
  .filter((p) => place[p.id])
  .sort((a, b) => {
    const A = place[a.id], B = place[b.id];
    return A.order - B.order || A.col - B.col || A.pos - B.pos;
  })
  .map((p) => {
    const d = desc[p.slug] ?? '';
    const m = meta[p.slug] ?? '';
    // Which string Google actually gets, per the chain in src/lib/descriptions.ts.
    const serves = m ? 'Search description' : (d.length >= META_BORROW_FLOOR ? 'Description (borrowed)' : 'TEMPLATE — too short!');
    return {
      Section: place[p.id].title,
      Pos: place[p.id].pos,
      Slug: `/${DOMAIN}/${p.slug}`,
      Title: stripEmoji(p.title),
      Rows: p.table?.data?.rows?.length ?? 0,
      Type: p.contentType,
      'Description NOW': p.description ?? '(none — template)',
      'Description NEW': d,
      Len: d.length,
      'Search description NEW': m,
      MetaLen: m.length,
      SEARCH: serves,
    };
  });

const missing = rows.filter((r) => !r['Description NEW']);
const tooLong = rows.filter((r) => r.Len > 155 || r.MetaLen > 155);
const tooShort = rows.filter((r) => r.Len > 0 && r.Len < META_BORROW_FLOOR);

const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), 'Descriptions');
const OUT = `scripts/notion/out/${KEY}-descriptions-REVIEW.xlsx`;
XLSX.writeFile(wb, OUT);   // ⚠️ EBUSY if open in Excel — close it and re-run rather than skipping the review.

console.log(`\nnav pages: ${rows.length}`);
console.log(`descriptions: ${rows.length - missing.length} | search snippets: ${rows.filter((r) => r.MetaLen).length}`);
console.log(`missing : ${missing.length ? missing.map((r) => r.Slug).join(', ') : 'none'}`);
console.log(`over 155: ${tooLong.length ? tooLong.map((r) => r.Slug).join(', ') : 'none'}`);
console.log(`under ${META_BORROW_FLOOR} (would fall back to template): ${tooShort.length ? tooShort.map((r) => r.Slug).join(', ') : 'none'}`);
console.log(`\n${OUT}`);
await prisma.$disconnect();
