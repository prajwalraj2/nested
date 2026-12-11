/**
 * scripts/notion/h4-preview-table.mjs — the HIERARCHICAL twin of 4-preview-table.mjs.
 *
 * Pulls every Notion database for ONE ROOT of a hierarchical domain and writes the preview
 * JSON + workbook, scoped so a sibling root is never read or overwritten.
 *
 *   node scripts/notion/h4-preview-table.mjs --domain webdev --root withcode --all
 *
 * ⚠️ WHY A SEPARATE FILE. See the note at the top of h3-create-pages.mjs. 29 direct domains
 *    depend on the original's behaviour; this structure is used by two.
 *
 * ⚠️ THE TWO BUGS THIS FILE EXISTS TO PREVENT.
 *    1. PREVIEW FILES ARE KEYED BY SLUG. In webdev 37 slugs exist under both `withcode` and
 *       `nocode`, so a shared preview directory would have the two `ytube` pages overwrite
 *       each other's JSON. The directory is per root: preview-webdev-withcode/.
 *    2. THE PAGE LOOKUP. The original resolves (domainId, slug) and prefers the child of
 *       __main__. There is no __main__ here, and the same slug exists under both roots, so
 *       the lookup is confined to the chosen root's subtree and prefers its direct child.
 */
import fs from 'node:fs';
import XLSX from 'xlsx';
import { PrismaClient } from '../../src/generated/prisma/index.js';

for (const l of fs.readFileSync('.env', 'utf8').split('\n')) {
  const m = l.match(/^\s*NOTION_TOKEN\s*=\s*["']?([^"'\r]+)/);
  if (m) process.env.NOTION_TOKEN = m[1].trim();
}
const H = {
  Authorization: 'Bearer ' + process.env.NOTION_TOKEN,
  'Notion-Version': '2022-06-28',
  'Content-Type': 'application/json',
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * ⚠️ TYPO ALIASES — real misspellings in the Notion source.
 *
 * `Target Counties` is the dangerous one. Without the alias the row-geo column is not
 * recognised, every row silently defaults to ALL, and rows meant for one country become
 * visible worldwide. Aliased rather than fixed in Notion so the import is reproducible
 * even if the source is never corrected.
 */
const ALIASES = {
  Desription: 'Description',
  Descrption: 'Description',   // contentwriting/writerstoolkit — a second, different misspelling
  Noting: 'Nothing',
  'Target Counties': 'Target Countries',
  'Target Countrires': 'Target Countries',   // affiliatemarketing/podcasts - a THIRD misspelling
  'Target Countires': 'Target Countries',
  'Target Coutries': 'Target Countries',
  /*
    ⚠️ "Text" IS A LEFTOVER NOTION DEFAULT, not a meaningful column name. It holds the
    resource's name in `jobboards` and `internships` ("LinkedIn Job Board", "FoundIT"),
    and shipping a column header that says "Text" to the public is meaningless.
  */
  Text: 'Name',
  /*
    ⚠️ "Multi-select" is the same kind of leftover Notion default — the type name shown
    when a multi_select property is never given one. In blockchain/xaccounts it holds the
    account's topic ("DeFi", "Security"), so the public header read "Multi-select".
  */
  'Multi-select': 'Category',
};
const canon = (n) => ALIASES[n] ?? n;
const isGeo = (n) => canon(n).toLowerCase().replace(/\s/g, '') === 'targetcountries';

/** One Notion property value -> a flat string for a table cell. */
const plain = (v) => {
  if (!v) return '';
  switch (v.type) {
    case 'title':
    case 'rich_text':
      return (v[v.type] || []).map((x) => x.plain_text).join('').trim();
    case 'url': return v.url || '';
    case 'select': return v.select?.name || '';
    case 'status': return v.status?.name || '';
    case 'multi_select': return (v.multi_select || []).map((x) => x.name).join(', ');
    case 'number': return v.number ?? '';
    case 'checkbox': return v.checkbox ? 'Yes' : 'No';
    case 'date': return v.date?.start || '';
    case 'email': return v.email || '';
    case 'phone_number': return v.phone_number || '';
    case 'files':
      return (v.files || []).map((f) => f.file?.url || f.external?.url || '').filter(Boolean).join(', ');
    default: return '';
  }
};

/**
 * Notion property type (+ content shape for rich_text) -> ATNO ColumnType.
 * The 80-character split is the only judgement call: below it a value fits a cell, above it
 * it needs truncation, which is what `description` provides.
 */
/** A column whose NAME says it holds prose, regardless of how long the values happen to be. */
/*
  ⚠️ "…About" and "Used For" ARE DESCRIPTIONS, even though they do not say "description".
  `Posts About` on the Instagram tables measures 69 chars on average and `Used For` on the
  equipment tables 84 — so the length rule alone typed one as `text` and its near-identical
  twin as `description`. The column's JOB is the same in both: a sentence about the row.
*/
/*
  ⚠️ A description column is often named for WHAT IT TELLS YOU, not "Description".
  gamedev names it "Best use" on 42 tables and "Best suited for" on 5 — real prose
  ("Node-based terrain generation"), but averaging 34-60 chars, under the 80-char
  auto-promotion threshold. Without these names those 47 tables would have shipped
  with no description column at all.
*/
/*
  ⚠️ importexport names it "What It Provides" (mean 34 chars) — again real prose under the
  80-char auto-promotion threshold. The "what it ..." family is the same pattern as
  "best use": the column is named for the QUESTION it answers.
*/
const DESC_RE = /^(desc|description|desription|descrption|summary|notes?|details?|(.*\s)?about|used for|main use|best use|best used for|best suited for|best for|good for|ideal for|use case|use cases|talks about|posts about|what it (provides|does|offers|covers|includes)|what you get)$/i;

function pickType(notionType, values, colName = '') {
  const nonEmpty = values.filter((v) => String(v).trim());
  const mean = nonEmpty.length
    ? nonEmpty.reduce((n, v) => n + String(v).length, 0) / nonEmpty.length
    : 0;
  switch (notionType) {
    case 'title': return { type: 'text', why: 'title property' };
    case 'url': return { type: 'link', why: 'url property' };
    case 'select':
    case 'multi_select':
    case 'status': {
      const distinct = new Set(nonEmpty.flatMap((v) => String(v).split(', '))).size;
      return { type: 'badge', why: `${notionType}, ${distinct} distinct` };
    }
    case 'email': return { type: 'email', why: 'email property' };
    case 'phone_number': return { type: 'phone', why: 'phone property' };
    case 'number': return { type: 'number', why: 'number property' };
    case 'date': return { type: 'date', why: 'date property' };
    case 'checkbox': return { type: 'boolean', why: 'checkbox property' };
    case 'files': return { type: 'image', why: 'files property' };
    case 'rich_text':
      /*
        ⚠️ A COLUMN CALLED "DESCRIPTION" IS ALWAYS `description`, WHATEVER ITS LENGTH.
        The mean-length rule alone got this wrong three times (logoinspiration 74 chars,
        networking 71, mockupassets 40): a short description is still a description, and
        rendering it as `text` loses the truncate-and-expand behaviour the column exists for.
        Length only decides the cases where the NAME does not already say what it is.
      */
      if (DESC_RE.test(colName)) return { type: 'description', why: 'named as a description' };
      /*
        ⚠️ A rich_text COLUMN WHOSE VALUES ARE ALL URLs IS A LINK COLUMN. Notion only reports
        `url` when the property was created as a URL property; copywriting/competitorresearch
        holds 21 perfectly good URLs in a plain text property, which would otherwise render as
        21 unclickable strings. Requires EVERY non-empty value to be a URL, so a description
        that merely mentions a link is never promoted.
      */
      /*
        ⚠️ Tolerate whitespace INSIDE the URL. videography/storystructure had one cell typed
        as "https:// dramatica.com/" — a single stray space after the scheme. Because the
        rule below demands that EVERY value match, that one typo kept the whole column as
        text and would have shipped 8 unclickable links. The space is stripped on import.
      */
      if (nonEmpty.length && nonEmpty.every((v) => /^https?:\/\/\s*\S/i.test(String(v).trim())))
        return { type: 'link', why: `rich_text, but all ${nonEmpty.length} values are URLs` };
      /*
        ⚠️ A link column does not always carry the scheme. photography/compatibility and
        /cropfactor hold "sony.com/electronics/support" and "camerasize.com" — real links
        typed without https://, so the test above missed them and 16 rows would have
        shipped as unclickable text. Only treat a BARE DOMAIN as a link when the column is
        named like one, so a description mentioning "example.com" is never promoted.
      */
      const BARE_DOMAIN = /^[a-z0-9][a-z0-9.-]*\.[a-z]{2,}(\/\S*)?$/i;
      if (nonEmpty.length && /link|url|website|site/i.test(colName)
          && nonEmpty.every((v) => BARE_DOMAIN.test(String(v).trim())))
        return { type: 'link', why: `rich_text, all ${nonEmpty.length} values are bare domains` };
      return mean >= 80
        ? { type: 'description', why: `rich_text, mean ${Math.round(mean)} chars` }
        : { type: 'text', why: `rich_text, mean ${Math.round(mean)} chars` };
    default: return { type: 'text', why: `unmapped (${notionType})` };
  }
}

async function queryAll(dbId) {
  const rows = [];
  let cursor;
  do {
    const r = await fetch(`https://api.notion.com/v1/databases/${dbId}/query`, {
      method: 'POST',
      headers: H,
      body: JSON.stringify({ page_size: 100, ...(cursor ? { start_cursor: cursor } : {}) }),
    });
    const j = await r.json();
    if (j.object === 'error') throw new Error(j.code + ': ' + j.message);
    rows.push(...j.results);
    cursor = j.has_more ? j.next_cursor : null;
    await sleep(110);
  } while (cursor);
  return rows;
}

const prisma = new PrismaClient();

/*
  `--domain <slug>` picks which domain's files to use. Everything is keyed off it, so a run for
  one domain can never read or overwrite another's previews.
*/
const dIdx = process.argv.indexOf('--domain');
const DOMAIN = dIdx > -1 ? process.argv[dIdx + 1] : null;
const rIdx = process.argv.indexOf('--root');
const ROOT = rIdx > -1 ? process.argv[rIdx + 1] : null;
if (!DOMAIN || !ROOT) { console.error('usage: --domain <slug> --root <rootSlug> [--all]'); process.exit(1); }
const KEY = `${DOMAIN}-${ROOT}`;
const DBS_PATH = `scripts/notion/out/${KEY}-dbs.json`;
const PREVIEW_DIR = `scripts/notion/out/preview-${KEY}`;

const sheet = XLSX.utils.sheet_to_json(
  XLSX.readFile(`scripts/notion/out/${KEY}-pages.xlsx`).Sheets['Pages'], { defval: '' });

/*
  The database survey: for every page in the sheet, which Notion child_database does it hold?
  Cached to disk because it costs two API calls per page and never changes between preview runs.
  Delete the file to force a re-survey after restructuring the Notion page.
*/
let dbs;
if (fs.existsSync(DBS_PATH)) {
  dbs = JSON.parse(fs.readFileSync(DBS_PATH, 'utf8'));
} else {
  console.log(`surveying ${sheet.length} Notion pages for databases (one-off, cached)…`);
  dbs = {};
  for (const r of sheet) {
    const nid = String(r['Notion ID']);
    const j = await (await fetch(`https://api.notion.com/v1/blocks/${nid}/children?page_size=50`, { headers: H })).json();
    await sleep(110);
    const db = (j.results || []).find((b) => b.type === 'child_database');
    dbs[nid] = db
      ? { title: db.child_database.title, db: db.id }
      : { title: String(r['Title (proposed)']), db: null };
    process.stderr.write(db ? '.' : 'x');
  }
  fs.writeFileSync(DBS_PATH, JSON.stringify(dbs, null, 2));
  console.log(`\n  with a database: ${Object.values(dbs).filter((v) => v.db).length} of ${sheet.length}\n`);
}
const slugByNotion = Object.fromEntries(
  sheet.map((r) => [String(r['Notion ID']), String(r['URL slug']).trim()]));

const want = process.argv.slice(2);
const all = want.includes('--all');
const targets = Object.entries(dbs).filter(
  ([nid, d]) => d.db && (all || want.includes(slugByNotion[nid])));
if (!targets.length) {
  console.error('no matching slugs. known slugs with a database:');
  Object.entries(dbs).filter(([, d]) => d.db).forEach(([nid]) => console.error('  ' + slugByNotion[nid]));
  process.exit(1);
}

const domain = await prisma.domain.findFirst({ where: { slug: DOMAIN }, select: { id: true } });

/*
  The root stands in for __main__, and its subtree is the only place a page may be found.
  `inRoot` is the guard that keeps a sibling root's identically-named page out of the result.
*/
const rootPage = await prisma.page.findFirst({
  where: { domainId: domain.id, slug: ROOT, parentId: null }, select: { id: true, title: true } });
if (!rootPage) { console.error(`no top-level page "${ROOT}" in /${DOMAIN}`); process.exit(1); }
const mainPageId = rootPage.id;

const allPages = await prisma.page.findMany({
  where: { domainId: domain.id }, select: { id: true, parentId: true } });
const kidsOf = new Map();
for (const pg of allPages) {
  if (!kidsOf.has(pg.parentId)) kidsOf.set(pg.parentId, []);
  kidsOf.get(pg.parentId).push(pg);
}
const inRoot = new Set();
(function walk(id) { for (const c of (kidsOf.get(id) ?? [])) { inRoot.add(c.id); walk(c.id); } })(rootPage.id);
console.log(`root /${ROOT} ("${rootPage.title}") — ${inRoot.size} pages in subtree, ${allPages.length - inRoot.size - 1} outside it
`);
const previews = {};

for (const [notionId, d] of targets) {
  const slug = slugByNotion[notionId];
  const meta = await (await fetch(`https://api.notion.com/v1/databases/${d.db}`, { headers: H })).json();
  await sleep(110);
  const rows = await queryAll(d.db);
  const propNames = Object.keys(meta.properties);

  const vals = {};
  propNames.forEach((n) => (vals[n] = rows.map((r) => plain(r.properties[n]))));

  const columns = [];
  const dropped = [];
  let geoCol = null;
  for (const n of propNames) {
    if (isGeo(n)) { geoCol = n; continue; }
    const filled = vals[n].filter((v) => String(v).trim()).length;
    if (filled === 0) { dropped.push({ name: n, why: 'every value empty' }); continue; }
    const t = meta.properties[n].type;
    const pick = pickType(t, vals[n], canon(n));
    columns.push({
      id: '', name: canon(n), notionName: n, notionType: t,
      type: pick.type, why: pick.why, filled, total: rows.length,
      align: 'left', required: false, sortable: true, filterable: true,
      searchable: true, validation: [],
    });
  }
  /*
    ⚠️ HEURISTIC COLUMN ORDER — name, link, badges, then long text.

    "Promote the title property" is not enough on its own: NONE of these 54 databases declares
    a real Notion `title`. Every name column comes back as `rich_text`, so there was nothing to
    promote and the order fell out as whatever Notion listed, e.g. ytube led with `Language`
    and freelanceplatforms with `Description`.

    The rank below reproduces the reading order every existing ATNO table already uses
    (Name, Link, …, Description) without needing a per-database mapping.
  */
  /*
    ⚠️ A name column is often named after the THING, not "Name" — blockchain/newsletters
    calls it "Newsletter", so it ranked as ordinary text and sorted BEHIND the link,
    giving "Url | Newsletter | Description". Singular entity nouns are name columns.
  */
  const NAME_RE = /(^|\s)(name|title|channel|platform|website|software|app|extension|equipment|page|newsletter|podcast|book|course|tool|company|product|project|repo|library|framework|server|group|community|account|event|conference)(\s|$)/i;
  const rank = (c) => {
    if (c.notionType === 'title') return 0;              // a real title always wins
    if (c.type === 'text' && NAME_RE.test(c.name)) return 1;  // "Channel Name", "Website name"
    if (c.type === 'link') return 2;
    if (c.type === 'badge') return 3;
    if (c.type === 'text') return 4;                     // short text that is not a name
    if (c.type === 'description') return 6;              // long prose goes last
    return 5;                                            // number/date/email/etc.
  };
  columns.sort((a, b) => rank(a) - rank(b));
  columns.forEach((c, k) => (c.id = `col_${k + 1}`));

  const dataRows = rows.map((r) => {
    const o = { id: r.id };
    columns.forEach((c) => {
      let v = plain(r.properties[c.notionName]);
      // ⚠️ Strip whitespace INSIDE a URL — "https:// dramatica.com/" is a real Notion typo.
      if (c.type === 'link' && /^https?:\/\//i.test(v)) v = v.replace(/\s+/g, '');
      /*
        ⚠️ Add the scheme to a bare domain. "camerasize.com" without https:// becomes a
        RELATIVE href in the browser — /photography/cropfactor/camerasize.com — so the
        link 404s on our own site instead of leaving it.
      */
      else if (c.type === 'link' && v && !/^(https?:|mailto:|tel:|\/)/i.test(v)) {
        v = `https://${v.replace(/\s+/g, '')}`;
      }
      o[c.id] = v;
    });
    o.targetCountries = geoCol
      ? (plain(r.properties[geoCol]).trim().toUpperCase() || 'ALL')
      : 'ALL';
    return o;
  });

  /*
    ⚠️ SLUGS ARE NOT UNIQUE WITHIN A DOMAIN, so `findFirst` picks an arbitrary one.
    contentwriting has two pages called "facebookgroups": a 9-row table at the top level and
    a 311-word rich_text page nested under `findingclients`. findFirst returned the NESTED
    one, so the preview targeted a rich_text page and the batch planner skipped the import
    entirely. A TOP-LEVEL page always wins — only a top-level page appears in a section.
  */
  const found = await prisma.page.findMany({
    where: { domainId: domain.id, slug },
    select: { id: true, title: true, contentType: true, parentId: true, table: { select: { data: true } } },
  });
  // Pages outside this root are not candidates at all — that is the whole point of the fork.
  const candidates = found.filter((p) => inRoot.has(p.id));
  const page = candidates.find((p) => p.parentId === mainPageId) ?? candidates[0] ?? null;
  if (found.length > candidates.length) {
    console.log(`  (ignored ${found.length - candidates.length} page(s) named "${slug}" outside /${ROOT})`);
  }
  if (candidates.length > 1) {
    console.log(`  ⚠️  ${candidates.length} pages share the slug "${slug}" — using the ${page.parentId === mainPageId ? 'TOP-LEVEL' : 'first'} one ("${page.title}", ${page.contentType})`);
  }
  const existing = page?.table ? (page.table.data?.rows?.length ?? 0) : null;

  previews[slug] = {
    slug, notionId, dbId: d.db, pageId: page?.id ?? null, pageTitle: page?.title ?? null,
    notionTitle: d.title, columns, dropped, geoColumn: geoCol, rows: dataRows,
    existingRows: existing,
  };

  console.log('\n' + '='.repeat(78));
  console.log(`/${DOMAIN}/${ROOT}/${slug}   ${page?.title ?? "(NO PAGE)"}`);
  console.log(
    `${rows.length} rows from Notion` +
    (existing != null
      ? `   ⚠️ page already has ${existing} rows — this would OVERWRITE them`
      : '   (page has no table yet)'));
  console.log('-'.repeat(78));
  for (const c of columns) {
    const alias = c.notionName !== c.name ? `  ⚠️ aliased from "${c.notionName}"` : '';
    console.log(`  ${c.name.padEnd(22)} ${c.type.padEnd(12)} ${(c.filled + '/' + c.total).padEnd(8)} ${c.why}${alias}`);
  }
  if (geoCol) {
    console.log(`  ${'targetCountries'.padEnd(22)} ${'system'.padEnd(12)} ${''.padEnd(8)} from "${geoCol}"` +
      (canon(geoCol) !== geoCol ? '  ⚠️ TYPO ALIASED' : ''));
  } else {
    console.log(`  ${'targetCountries'.padEnd(22)} ${'system'.padEnd(12)} ${''.padEnd(8)} absent in Notion — every row defaults to ALL`);
  }
  dropped.forEach((x) => console.log(`  ${x.name.padEnd(22)} ${'DROPPED'.padEnd(12)} ${''.padEnd(8)} ${x.why}`));
  const spread = {};
  dataRows.forEach((r) => (spread[r.targetCountries] = (spread[r.targetCountries] || 0) + 1));
  console.log(`  geo spread: ${JSON.stringify(spread)}`);
  console.log('\n  first 3 rows:');
  dataRows.slice(0, 3).forEach((r) => {
    console.log('   ' + columns.map((c) => `${c.name}="${String(r[c.id]).slice(0, 32)}"`).join('  ') +
      `  [${r.targetCountries}]`);
  });
}

fs.mkdirSync(PREVIEW_DIR, { recursive: true });
for (const [slug, p] of Object.entries(previews)) {
  fs.writeFileSync(`${PREVIEW_DIR}/${slug}.json`, JSON.stringify(p, null, 2));
}

/*
  A workbook alongside the JSON, because the JSON is the machine's copy and nobody can review
  7,000 rows in it. One sheet per table holding exactly what would be written, plus a Summary
  sheet listing every column decision and every overwrite.
*/
const wb = XLSX.utils.book_new();
const summary = [];
for (const [slug, p] of Object.entries(previews)) {
  summary.push({
    Slug: slug,
    Page: p.pageTitle ?? '(none)',
    'Notion rows': p.rows.length,
    'Existing rows': p.existingRows ?? '(no table)',
    Action: p.existingRows == null ? 'FILL' : 'OVERWRITE',
    Columns: p.columns.map((c) => `${c.name} (${c.type})`).join(', '),
    Dropped: p.dropped.map((d) => d.name).join(', ') || '-',
    'Geo column': p.geoColumn ?? 'none — all rows ALL',
  });
  const sheetRows = p.rows.map((r, i) => {
    const o = { '#': i + 1 };
    p.columns.forEach((c) => (o[c.name] = r[c.id]));
    o['Target Countries'] = r.targetCountries;
    return o;
  });
  const ws = XLSX.utils.json_to_sheet(sheetRows);
  ws['!cols'] = [{ wch: 4 }, ...p.columns.map((c) => ({ wch: c.type === 'description' ? 60 : 26 })), { wch: 16 }];
  ws['!autofilter'] = { ref: ws['!ref'] };
  XLSX.utils.book_append_sheet(wb, ws, slug.slice(0, 31));
}
const sws = XLSX.utils.json_to_sheet(summary);
sws['!cols'] = [18, 26, 12, 14, 11, 70, 20, 28].map((w) => ({ wch: w }));
XLSX.utils.book_append_sheet(wb, sws, 'Summary');
// Summary first, so it opens on the overview rather than on a table of rows.
wb.SheetNames.unshift(wb.SheetNames.pop());

const out = `${PREVIEW_DIR}/PREVIEW.xlsx`;
fs.writeFileSync(out, XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }));

console.log('\n' + '='.repeat(78));
console.log(`previews written: ${Object.keys(previews).length}`);
console.log(`  review this  ->  ${process.cwd()}\\${out.replace(/\//g, '\\')}`);
console.log(`  raw json     ->  ${PREVIEW_DIR}/*.json`);
await prisma.$disconnect();
