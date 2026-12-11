/**
 * scripts/notion/8-draft-descriptions.mjs — READ ONLY.
 *
 * Builds a review sheet for page descriptions: what Google sees TODAY (the generated
 * template), next to a drafted Description for you to edit. Writes nothing.
 *
 *   node scripts/notion/8-draft-descriptions.mjs [domainSlug]
 *
 * ⚠️ THE 40-CHARACTER RULE. A Description of 40+ characters is ALSO used as the search
 *    snippet when Search description is empty (`META_BORROW_FLOOR` in src/lib/descriptions.ts).
 *    So one good line does both jobs, and every draft here is written to clear 40.
 */
import fs from 'node:fs';
import path from 'node:path';
import XLSX from 'xlsx';
import { PrismaClient } from '../../src/generated/prisma/index.js';

const DOMAIN = process.argv[2] || 'gdesign';
const prisma = new PrismaClient();

const stripEmoji = (s) => String(s || '')
  .replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}️]/gu, '').replace(/\s{2,}/g, ' ').trim();

const domain = await prisma.domain.findFirst({
  where: { slug: DOMAIN },
  select: { id: true, name: true, description: true, metaDescription: true },
});
const domainName = stripEmoji(domain.name);

const main = await prisma.page.findFirst({
  where: { domainId: domain.id, slug: '__main__' }, select: { id: true, sections: true } });
const sectionOf = {};
(main.sections || []).forEach((s) => s.pageIds.forEach((id, i) => (sectionOf[id] = { title: s.title, pos: i + 1, order: s.order, col: s.column })));

const pages = await prisma.page.findMany({
  where: { domainId: domain.id, slug: { not: '__main__' } },
  select: {
    id: true, slug: true, title: true, contentType: true, status: true,
    description: true, metaDescription: true,
    table: { select: { schema: true, data: true } },
    richTextContent: { select: { wordCount: true, plainText: true } },
  },
});

/** Reproduces `buildPageDescription` in src/app/domain/[...slug]/page.tsx — what Google sees now. */
function currentlyGenerated(pg) {
  const title = stripEmoji(pg.title);
  const prose = pg.richTextContent?.plainText?.trim();
  if (prose && prose.length >= 40) return prose.slice(0, 155) + (prose.length > 155 ? '…' : '');
  switch (pg.contentType) {
    case 'table':
      return `${title} in ${domainName} - a curated, comparable list of options on ATNO.`;
    case 'section_based':
    case 'subcategory_list':
      return `Browse ${title} in ${domainName}. Hand-picked tools, resources and channels, organised by category on ATNO.`;
    default:
      return `${title} in ${domainName}. Hand-picked resources and recommendations on ATNO.`;
  }
}

/**
 * A first-pass Description built from what the page ACTUALLY holds — row count, the kinds of
 * thing listed, the badge values. Deliberately factual rather than marketing copy: "23 design
 * podcasts in English and Hindi" is checkable, "the best podcasts" is not.
 */
function draft(pg) {
  const title = stripEmoji(pg.title);
  if (pg.contentType === 'table' && pg.table) {
    const cols = pg.table.schema.columns.filter((c) => !c.isSystem);
    const rows = pg.table.data?.rows ?? [];
    const n = rows.length;
    const badgeCol = cols.find((c) => c.type === 'badge');
    const badges = badgeCol
      ? [...new Set(rows.flatMap((r) => String(r[badgeCol.id] || '').split(', ')).filter(Boolean))]
      : [];
    const noun = title.toLowerCase();
    let s = `${n} hand-picked ${noun}`;
    if (badges.length && badges.length <= 4) s += ` covering ${badges.join(', ')}`;
    s += ` for graphic designers, with a short note on each.`;
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  if (pg.contentType === 'rich_text') {
    const t = pg.richTextContent?.plainText?.trim() || '';
    const firstSentence = t.split(/(?<=[.!?])\s/)[0] || '';
    if (firstSentence.length >= 40 && firstSentence.length <= 200) return firstSentence;
    return `A practical guide to ${title.toLowerCase()} for graphic designers.`;
  }
  return `Browse ${title.toLowerCase()} in ${domainName} on ATNO.`;
}

const rows = pages
  .map((pg) => {
    const sec = sectionOf[pg.id];
    const content = pg.table
      ? `${pg.table.data?.rows?.length ?? 0} rows`
      : pg.richTextContent ? `${pg.richTextContent.wordCount}w` : 'empty';
    const d = draft(pg);
    return {
      'In nav': sec ? 'yes' : 'ORPHAN',
      Section: sec?.title ?? '',
      Pos: sec?.pos ?? '',
      Slug: pg.slug,
      Title: stripEmoji(pg.title),
      Type: pg.contentType,
      Content: content,
      Status: pg.status,
      'Description (DRAFT — edit me)': d,
      Len: d.length,
      'Search description (optional)': '',
      'Google sees today': currentlyGenerated(pg),
    };
  })
  .sort((a, b) => (a['In nav'] === b['In nav'] ? String(a.Section).localeCompare(String(b.Section)) || a.Pos - b.Pos : a['In nav'] === 'yes' ? -1 : 1));

const wb = XLSX.utils.book_new();
const ws = XLSX.utils.json_to_sheet(rows);
ws['!cols'] = [8, 30, 5, 22, 40, 16, 10, 11, 92, 6, 70, 92].map((w) => ({ wch: w }));
ws['!autofilter'] = { ref: ws['!ref'] };
XLSX.utils.book_append_sheet(wb, ws, 'Pages');

const dom = [{
  Field: 'Domain name', Value: domainName,
}, {
  Field: 'description (live)', Value: domain.description ?? '',
}, {
  Field: 'metaDescription (live)', Value: domain.metaDescription ?? '',
}];
const dws = XLSX.utils.json_to_sheet(dom);
dws['!cols'] = [26, 100].map((w) => ({ wch: w }));
XLSX.utils.book_append_sheet(wb, dws, 'Domain');

const readme = [
  { Field: 'Description', Meaning: 'One line under the page heading. ALSO becomes the Google snippet when it is 40+ characters and Search description is empty.' },
  { Field: 'Search description', Meaning: 'Optional. Used verbatim with NO minimum length. Leave blank unless the Description is a poor snippet.' },
  { Field: 'Len', Meaning: 'Length of the draft. Under 40 means it will NOT be borrowed for search. Aim 40-155.' },
  { Field: 'Google sees today', Meaning: 'The generated template currently emitted. Near-identical across all 64 table pages - which is why this pass is worth doing.' },
  { Field: 'In nav', Meaning: 'ORPHAN = the page is live but sits in no section, so it is reachable only by direct URL.' },
  { Field: '', Meaning: '' },
  { Field: 'HOW TO USE', Meaning: 'Edit the Description column. Clear a row to skip it. Blank rows are left untouched on import.' },
  { Field: 'LIMIT', Meaning: 'Both fields are plain text, max 300 characters. HTML is rejected.' },
];
const rws = XLSX.utils.json_to_sheet(readme);
rws['!cols'] = [22, 120].map((w) => ({ wch: w }));
XLSX.utils.book_append_sheet(wb, rws, 'README');

const out = path.join('scripts', 'notion', 'out', `${DOMAIN}-descriptions.xlsx`);
fs.writeFileSync(out, XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }));
console.log(`pages: ${rows.length}  (in nav ${rows.filter((r) => r['In nav'] === 'yes').length}, orphans ${rows.filter((r) => r['In nav'] === 'ORPHAN').length})`);
console.log(`under 40 chars: ${rows.filter((r) => r.Len < 40).length}`);
console.log('\n' + path.resolve(out));
await prisma.$disconnect();
