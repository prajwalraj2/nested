// scripts/notion/2-build-sheet.mjs — READ ONLY. Builds the review spreadsheet.
import fs from 'node:fs';
import XLSX from 'xlsx';
import { PrismaClient } from '../../src/generated/prisma/index.js';
const p = new PrismaClient();

const match = JSON.parse(fs.readFileSync('scripts/notion/out/gdesign-match.json','utf8'));
const probe = JSON.parse(fs.readFileSync('scripts/notion/out/gdesign-probe.json','utf8'));

// Strip Notion workflow markers. These are production state, NOT part of the title.
const stripMarkers = s => s
  .replace(/\[\s*F-?inal\s*-?\s*[\d.]*\s*\]/gi,'')
  .replace(/\[\s*Funded\s*-?\s*[\d.]*\s*\]/gi,'')
  .replace(/\(\s*(S|Comming Soon|Coming Soon)\s*\)/gi,'')
  .replace(/-\s*Done\s*(Both|both)/gi,'')
  .replace(/\s{2,}/g,' ').trim();

const slugify = s => stripMarkers(s)
  .replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}\uFE0F]/gu,'')
  .toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,60);

const d = await p.domain.findFirst({ where:{slug:'gdesign'}, select:{id:true,name:true,slug:true} });
const existing = await p.page.findMany({ where:{domainId:d.id}, select:{slug:true} });
const taken = new Set(existing.map(x=>x.slug));

const rows = [];
for (const r of match.rows) {
  const pr = probe[r.notionId] || {};
  const title = stripMarkers(r.notionTitle);
  let slug = r.atnoSlug || slugify(r.notionTitle);
  if (!r.atnoSlug) { let base=slug, i=2; while(taken.has(slug)) slug=`${base}-${i++}`; taken.add(slug); }
  rows.push({
    'Action': r.action,
    'Section': r.section,
    'Col': r.column,
    'SecOrder': r.order,
    'Pos': r.pos,
    'Title (proposed)': title,
    'URL slug': slug,
    'Content type': r.action==='UPDATE' ? r.atnoType : (pr.suggest||'table'),
    'Status': 'PUBLISHED',
    'Parent': '__main__',
    'Icon': '',
    'Description': '',
    'Search description': '',
    'Target countries': 'ALL',
    'Existing content': r.existing,
    'ATNO title (current)': r.atnoTitle,
    'Notion title (raw)': r.notionTitle,
    'Notion ID': r.notionId,
    'Notion signals': `db:${pr.db||0} sub:${pr.childPages||0} prose:${pr.prose||0}`,
  });
}

const orphans = match.orphans.map(o=>({
  'ATNO title': o.title, 'slug': o.slug, 'Content type': o.contentType, 'Status': o.status,
  'Content': o.rows!=null?`${o.rows} rows`:(o.words!=null?`${o.words}w`:'-'),
  'Decision (KEEP / DELETE / MOVE)': 'KEEP',
}));

const sections = [];
const seen = new Set();
for (const r of match.rows) {
  const k = `${r.order}|${r.column}`;
  if (seen.has(k)) continue; seen.add(k);
  sections.push({ 'SecOrder':r.order, 'Col':r.column, 'Section title (Notion)':r.section,
                  'Section title (final)':r.section, 'Pages':match.rows.filter(x=>x.order===r.order&&x.column===r.column).length });
}

const wb = XLSX.utils.book_new();
const addSheet = (name, data, widths) => {
  const ws = XLSX.utils.json_to_sheet(data);
  ws['!cols'] = widths.map(w=>({wch:w}));
  ws['!autofilter'] = { ref: ws['!ref'] };
  ws['!freeze'] = { xSplit:0, ySplit:1 };
  XLSX.utils.book_append_sheet(wb, ws, name);
};
addSheet('Pages', rows, [9,30,5,9,5,46,34,16,11,10,10,30,30,15,15,34,46,38,22]);
addSheet('Sections', sections, [9,5,42,42,7]);
addSheet('Orphans', orphans, [46,30,16,11,12,30]);

const readme = [
  { Field:'Action', Meaning:'CREATE = new page. UPDATE = ATNO page already exists and was matched.' },
  { Field:'Title (proposed)', Meaning:'Notion title with [Final-x.x] / (S) / - Done Both stripped. EDIT THIS if wrong.' },
  { Field:'URL slug', Meaning:'PERMANENT once created. Changing later breaks every link - no redirects exist.' },
  { Field:'Content type', Meaning:'table / rich_text / subcategory_list / section_based. Inferred from Notion; see Notion signals.' },
  { Field:'Status', Meaning:'PUBLISHED = live immediately. DRAFT = 404 until you publish. UPCOMING = listed, not a link.' },
  { Field:'Parent', Meaning:'__main__ for all top-level pages in a Direct domain. Do not change without reason.' },
  { Field:'Description', Meaning:'Optional, one line under the <h1>. 40+ chars is also borrowed as the Google snippet.' },
  { Field:'Search description', Meaning:'Optional. Used verbatim, no minimum length. Leave blank to use the generated one.' },
  { Field:'Target countries', Meaning:'ALL, or codes like IN. A restricted page is noindexed and dropped from sitemap.xml.' },
  { Field:'Notion signals', Meaning:'db = child databases, sub = child pages, prose = text blocks. The basis for Content type.' },
  { Field:'', Meaning:'' },
  { Field:'WARNING', Meaning:'Pages default to PUBLISHED = live the moment they are created. Set DRAFT if not ready.' },
  { Field:'WARNING', Meaning:'Orphans sheet lists 49 ATNO pages with no Notion match. Default KEEP - nothing is deleted.' },
];
addSheet('README', readme, [20,105]);

fs.writeFileSync('scripts/notion/out/gdesign-pages.xlsx', XLSX.write(wb,{type:'buffer',bookType:'xlsx'}));
console.log('rows:', rows.length, '| sections:', sections.length, '| orphans:', orphans.length);
console.log('CREATE:', rows.filter(r=>r.Action==='CREATE').length, ' UPDATE:', rows.filter(r=>r.Action==='UPDATE').length);
await p.$disconnect();
