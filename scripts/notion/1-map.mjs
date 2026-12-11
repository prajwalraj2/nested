// scripts/notion/1-map.mjs — READ ONLY. Walks a Notion domain page and emits its structure.
import fs from 'node:fs';
for (const l of fs.readFileSync('.env','utf8').split('\n')) {
  const m = l.match(/^\s*NOTION_TOKEN\s*=\s*["']?([^"'\r]+)/); if (m) process.env.NOTION_TOKEN = m[1].trim();
}
const H = { Authorization:'Bearer '+process.env.NOTION_TOKEN, 'Notion-Version':'2022-06-28' };
const sleep = ms => new Promise(r=>setTimeout(r,ms));
async function kids(id, all=[], cursor){
  const u = new URL(`https://api.notion.com/v1/blocks/${id}/children`);
  u.searchParams.set('page_size','100'); if (cursor) u.searchParams.set('start_cursor',cursor);
  const r = await fetch(u,{headers:H}); const j = await r.json();
  if (j.object==='error') { console.error('  ! '+j.code, j.message); return all; }
  all.push(...j.results); await sleep(120);
  return j.has_more ? kids(id, all, j.next_cursor) : all;
}
const txt = b => { const v=b[b.type]; if(b.type==='child_page'||b.type==='child_database') return v.title||'';
  return (v&&v.rich_text)? v.rich_text.map(x=>x.plain_text).join('') : ''; };

const ROOT = process.argv[2];
/*
  ⚠️ The domain slug is the SECOND argument and decides the output filename. It used to be
  hardcoded to `gdesign-notion.json`, so every run overwrote the previous domain's map and had
  to be renamed by hand afterwards — easy to forget, and a silently stale map is the worst kind.
*/
const SLUG = process.argv[3];
if (!ROOT || !SLUG) {
  console.error('usage: node scripts/notion/1-map.mjs <notionPageId> <domainSlug>');
  process.exit(1);
}
const blocks = await kids(ROOT);
const lists = blocks.filter(b=>b.type==='column_list');
const out = { rootId: ROOT, sections: [] };
let listIdx = 0;
for (const cl of lists) {
  listIdx++;
  const cols = await kids(cl.id);
  for (let c=0;c<cols.length;c++){
    const inner = await kids(cols[c].id);
    const heading = inner.find(b=>['paragraph','heading_1','heading_2','heading_3'].includes(b.type) && txt(b).trim());
    const pages = inner.filter(b=>b.type==='child_page'||b.type==='child_database')
                       .map(b=>({ id:b.id, title:txt(b), kind:b.type }));
    if (!pages.length) continue;
    out.sections.push({ order:listIdx, column:c+1, title: heading?txt(heading).trim():'(untitled)', pages });
  }
}
/*
  ⚠️ SECTIONS THAT ARE NOT IN A column_list. appdev/crossplatform ends with
  "Collaboration & Project Management": a paragraph heading followed by six child_page
  blocks sitting directly at the top level, with no column wrapper. The loop above only
  walks column_lists, so those six pages were silently dropped and the sheet was built
  without them. Any run of top-level child_page blocks is therefore collected here, titled
  from the nearest preceding non-empty paragraph or heading.
*/
const topPages = [];
let pendingHeading = '(untitled)';
for (const b of blocks) {
  if (['paragraph', 'heading_1', 'heading_2', 'heading_3'].includes(b.type)) {
    const t = txt(b).trim();
    if (t) pendingHeading = t;
    continue;
  }
  if (b.type === 'child_page' || b.type === 'child_database') {
    topPages.push({ heading: pendingHeading, page: { id: b.id, title: txt(b), kind: b.type } });
  }
}
if (topPages.length) {
  const byHeading = new Map();
  for (const { heading, page } of topPages) {
    if (!byHeading.has(heading)) byHeading.set(heading, []);
    byHeading.get(heading).push(page);
  }
  for (const [heading, pages] of byHeading) {
    listIdx++;
    out.sections.push({ order: listIdx, column: 1, title: heading, pages });
    console.log(`  + top-level section "${heading}" (${pages.length} pages) — not in a column_list`);
  }
}

const OUT = `scripts/notion/out/${SLUG}-notion.json`;
fs.writeFileSync(OUT, JSON.stringify(out,null,2));
console.log(OUT);
let n=0; out.sections.forEach(s=>n+=s.pages.length);
console.log(`sections: ${out.sections.length}  pages: ${n}`);
out.sections.forEach(s=>console.log(`  order${s.order} col${s.column}  ${s.title}  (${s.pages.length})`));
