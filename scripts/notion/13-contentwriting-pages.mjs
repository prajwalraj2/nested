/**
 * scripts/notion/13-contentwriting-pages.mjs — READ ONLY.
 *
 * Builds the Pages review workbook for contentwriting: Notion's 60 entries matched against
 * the 58 live pages, with the Action (CREATE / UPDATE) each one needs.
 *
 *   node scripts/notion/13-contentwriting-pages.mjs
 *
 * ⚠️ MANUAL_MATCH below is the whole point of this file. The automatic matcher found only
 *    20 of 60 because this domain was built BEFORE the Notion page was reorganised, so the
 *    same resource lives under two different names ("Plagiarism Checker" vs "Plagiarism
 *    Tools", "Icons Libraries" vs "Icons & Emojis"). Creating those as new pages would
 *    duplicate live content that already has rows, and strand the old page as an orphan.
 */
import fs from 'node:fs';
import XLSX from 'xlsx';
import { PrismaClient } from '../../src/generated/prisma/index.js';

/*
  Notion title (cleaned)  ->  live slug it is ALREADY on the site as.
  Each one was confirmed by hand against the live row counts, not guessed from the words.
*/
const MANUAL_MATCH = {
  'blogs magazines publications': 'learningreference',   // 5 rows live, same list
  'plagiarism checker': 'plagiarismtools',               // 10 rows live
  'icons libraries': 'icons',                            // 25 rows live
  'freelance services you can provide': 'definingservices', // subcategory_list, 8 children
  'finding acquiring client': 'findingclients',          // subcategory_list, 6 children
};

/*
  Live NAV pages Notion no longer lists. They are NOT deleted here — Notion is the source of
  truth for CONTENT, but a live page with rows is evidence of work that predates the reorg.
  They are reported so the decision is explicit instead of silent.
*/
const prisma = new PrismaClient();

const notion = JSON.parse(fs.readFileSync('scripts/notion/out/contentwriting-notion.json', 'utf8'));
const domain = await prisma.domain.findFirst({ where: { slug: 'contentwriting' }, select: { id: true, name: true, pageType: true } });
const main = await prisma.page.findFirst({ where: { domainId: domain.id, slug: '__main__' }, select: { id: true, sections: true } });
const pages = await prisma.page.findMany({
  where: { domainId: domain.id, slug: { not: '__main__' } },
  select: {
    id: true, slug: true, title: true, parentId: true, contentType: true, status: true,
    description: true, metaDescription: true, order: true,
    table: { select: { data: true } }, richTextContent: { select: { wordCount: true } },
  },
});
const nav = new Set((main.sections || []).flatMap((s) => s.pageIds || []));

/*
  ⚠️ `comm\w+` not `coming`. Notion spells it "Commimg Soon" — typo, twice — ending in "mg",
  not "ng". A pattern anchored on the correct spelling leaves the words in the key and the
  manual match silently misses, which is exactly how `findingclients` first showed up as a
  page Notion had dropped.
*/
const clean = (s) => String(s)
  .replace(/\[\s*final[^\]]*\]/ig, '')
  .replace(/\(?\s*com\w*\s+soon\s*\)?/ig, '')
  .replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}️]/gu, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// A short, readable slug for a new page. Long Notion titles would otherwise become
// 60-character URLs.
const SLUGIFY = {
  'article content publishing platforms': 'publishing',
  'cms platforms content managment system': 'cms',
  'transcription tools audio to text': 'transcription',
  'headline analyzers word counters': 'headlines',
  'grammar readability tone parapharse': 'grammar',
  'docs collaboration tools': 'docstools',
  'content planning strategizing tools pre scheduling': 'contentplanning',
  'keyword research tool': 'keywordresearch',
  'job boards remote hybrid on site': 'jobboards',
  'internships entry jobs platforms': 'internships',
  'job roles position': 'jobroles',
  'mcp servers for writers': 'mcpservers',
  'chatgpt plugins for designers': 'chatgptplugins',
  'core text gen ai llms': 'llms',
  'image gen ai tools': 'imagegen',
  'simple design tools for writers light': 'designtools',
  'all in one writer s toolkit': 'writerstoolkit',
  'all in one work management tool second brain': 'workmanagement',
  'collaboration whiteboard tools': 'whiteboards',
  'video communication screen sharing': 'videocalls',
  'screen recording tools': 'screenrecording',
  'ai stock photos videos': 'aistock',
  'colors color palettes': 'colourpalettes',
  'gradients': 'gradients',
  'mock ups': 'mockupassets',
  '3d assets models hdris': '3dassets',
  'patterns textures backgrounds': 'patterns',
  'vectors clipart': 'vectors',
  'shapes blobs svg generators': 'svgshapes',
  'events meetups conferences': 'designevents',
  'subreddits': 'subreddits',
  'discord servers': 'discordservers',
  'slack communities groups': 'slackgroups',
  'x accounts communities': 'xaccounts',
  'online forums discussions communities': 'onlineforums',
};

const live = pages.map((p) => ({ ...p, key: clean(p.title), top: p.parentId === main.id }));
const bySlug = Object.fromEntries(live.map((p) => [p.slug, p]));

const used = new Set();
const rows = [];
let pos = 0;

for (const s of notion.sections) {
  pos = 0;
  for (const np of s.pages) {
    pos++;
    const k = clean(np.title);
    let match = null;

    if (MANUAL_MATCH[k]) {
      match = bySlug[MANUAL_MATCH[k]] ?? null;
    } else {
      let cands = live.filter((x) => x.key === k && !used.has(x.id));
      if (!cands.length) cands = live.filter((x) => (x.key.includes(k) || k.includes(x.key)) && k.length > 6 && !used.has(x.id));
      // ⚠️ Prefer a TOP-LEVEL page. A nested page winning the match is the Facebook Groups
      //    bug: the section pointed at a page that does not render at the domain root.
      cands.sort((a, b) => (b.top ? 1 : 0) - (a.top ? 1 : 0));
      match = cands[0] ?? null;
    }
    if (match) used.add(match.id);

    const liveRows = match ? (match.table?.data?.rows?.length ?? 0) : 0;
    const liveWords = match ? (match.richTextContent?.wordCount ?? 0) : 0;
    const cleanTitle = np.title.replace(/\[[^\]]*\]/g, '').replace(/\s{2,}/g, ' ').trim();

    rows.push({
      SecOrder: s.order,
      Col: s.column,
      'Section title (Notion)': s.title,
      'Section title (final)': s.title,
      Pos: pos,
      'Title (proposed)': cleanTitle,
      'URL slug': match ? match.slug : (SLUGIFY[k] ?? k.replace(/\s+/g, '').slice(0, 24)),
      Action: match ? 'UPDATE' : 'CREATE',
      'Content type': match ? match.contentType : 'table',
      Status: /comm?ing soon/i.test(np.title) ? 'UPCOMING' : 'PUBLISHED',
      Icon: '',
      Description: match?.description ?? '',
      'Search description': match?.metaDescription ?? '',
      'Target countries': 'ALL',
      'Live rows': liveRows,
      'Live words': liveWords,
      'In nav now': match ? (nav.has(match.id) ? 'yes' : 'NO') : '',
      'Top level': match ? (match.top ? 'yes' : 'NO — CHECK') : '',
      Matched: MANUAL_MATCH[k] ? 'manual (renamed in Notion)' : (match ? 'auto' : ''),
      'Notion title': np.title,
      notionId: np.id,
    });
  }
}

// Live NAV pages Notion has dropped.
const dropped = live.filter((p) => !used.has(p.id) && nav.has(p.id)).map((p) => ({
  Slug: p.slug,
  Title: p.title,
  Type: p.contentType,
  Rows: p.table?.data?.rows?.length ?? 0,
  Words: p.richTextContent?.wordCount ?? 0,
  Note: 'in the live nav, NOT in Notion — decide: keep, merge, or retire',
}));

const sections = notion.sections.map((s) => ({
  SecOrder: s.order, Col: s.column,
  'Section title (Notion)': s.title,
  'Section title (final)': s.title,
  Pages: s.pages.length,
}));

const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), 'Pages');
XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(sections), 'Sections');
XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(dropped), 'Not in Notion');

const OUT = 'scripts/notion/out/contentwriting-pages.xlsx';
XLSX.writeFile(wb, OUT);   // ⚠️ EBUSY if open in Excel — close it and re-run.

console.log(`\nnotion entries : ${rows.length}`);
console.log(`  UPDATE (exists) : ${rows.filter((r) => r.Action === 'UPDATE').length}`);
console.log(`  CREATE (new)    : ${rows.filter((r) => r.Action === 'CREATE').length}`);
console.log(`  manual matches  : ${rows.filter((r) => r.Matched.startsWith('manual')).length}`);
console.log(`\nlive nav pages Notion drops: ${dropped.length}`);
dropped.forEach((x) => console.log(`  ${x.Slug.padEnd(20)} ${String(x.Rows).padStart(3)}r ${String(x.Words).padStart(5)}w  ${x.Title.slice(0, 40)}`));

const dupe = rows.map((r) => r['URL slug']).filter((s, i, a) => a.indexOf(s) !== i);
console.log(`\nduplicate slugs in the sheet: ${dupe.length ? [...new Set(dupe)].join(', ') : 'none'}`);
console.log(`\n${OUT}`);
await prisma.$disconnect();
