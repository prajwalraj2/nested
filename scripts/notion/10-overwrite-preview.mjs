/**
 * scripts/notion/10-overwrite-preview.mjs
 *
 * Builds the review workbook for an OVERWRITE batch: for every table in the plan's `over`
 * list, lays the incoming Notion rows beside what is live and marks what changes.
 *
 *   node scripts/notion/10-overwrite-preview.mjs --domain uiux
 *
 * READ ONLY. Never calls Notion, never writes to the database.
 *
 * ⚠️ Rows are matched on link OR name, not on position. A resource whose URL changed in
 *    Notion would otherwise show up as one loss plus one gain, which reads like data
 *    being destroyed when nothing was lost. Matching either way keeps the LOST count
 *    honest — it only counts rows that are genuinely absent from Notion.
 */
import fs from 'node:fs';
import XLSX from 'xlsx';
import { PrismaClient } from '../../src/generated/prisma/index.js';

const argv = process.argv.slice(2);
const dIdx = argv.indexOf('--domain');
const DOMAIN = dIdx > -1 ? argv[dIdx + 1] : 'uiux';
const DIR = `scripts/notion/out/preview-${DOMAIN}`;
const plan = JSON.parse(fs.readFileSync(`scripts/notion/out/${DOMAIN}-batch-plan.json`, 'utf8'));
const over = plan.over || plan.overwrite || [];

const prisma = new PrismaClient();

// Normalise a URL for comparison: scheme, www., trailing slash and case are not real
// differences, and Notion and the admin disagree about them constantly.
/*
  ⚠️ Query strings are stripped. Notion's share links carry "?utm_source=item-share-cp" and
  the live rows do not; left in, the same Chrome extension looks like a removal plus an
  addition. Three rows in chromeextensions were miscounted as losses before this.
*/
const nUrl = (v) => {
  let u = String(v ?? '').trim().toLowerCase()
    .replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/#.*$/, '');
  /*
    ⚠️ THE QUERY STRING IS ONLY NOISE FOR *SOME* URLs. Stripping it wholesale turned 22
    distinct YouTube playlists into 2 buckets, because a playlist IS its query string:
      youtube.com/playlist?list=PLd9tD...  ->  youtube.com/playlist
    Keep the identifying parameters (list, v, id), drop tracking ones (utm_*, si, feature).
  */
  const KEEP = new Set(['list', 'v', 'id', 'q']);
  const qi = u.indexOf('?');
  if (qi > -1) {
    const base = u.slice(0, qi);
    const kept = u.slice(qi + 1).split('&')
      .filter((kv) => KEEP.has(kv.split('=')[0]))
      .sort();
    u = kept.length ? `${base}?${kept.join('&')}` : base;
  }
  return u.replace(/\/+$/, '');
};
const nTxt = (v) => String(v ?? '').trim().toLowerCase().replace(/\s+/g, ' ');

// Pull the one value from a row that is its link / its name, whatever the column is called.
const pick = (row, cols, type) => {
  const c = cols.find((c) => c.type === type) || cols.find((c) => c.id === type);
  return c ? row[c.id] : '';
};
/*
  ⚠️ The FIRST text column, not the one literally called "Name". In figma, Notion's leftover
  default property "Name" is a badge holding the CATEGORY ("Wireframing & User Flows"), while
  the real plugin name lives in "Plugin Name". Preferring the label matched every figma row
  against a category and reported Autoflow as deleted when it is still there.
*/
const nameOf = (row, cols) => {
  const c = cols.find((c) => c.type === 'text' && c.id !== 'targetCountries') ||
            cols.find((c) => /^(name|title)$/i.test(c.name)) || cols[0];
  return c ? row[c.id] : '';
};

const wb = XLSX.utils.book_new();
const summary = [];

for (const t of over) {
  const p = JSON.parse(fs.readFileSync(`${DIR}/${t.slug}.json`, 'utf8'));
  const page = await prisma.page.findUnique({
    where: { id: p.pageId },
    select: { title: true, slug: true, table: { select: { schema: true, data: true } } },
  });
  const liveRows = page?.table?.data?.rows ?? [];
  const liveCols = page?.table?.schema?.columns ?? [];

  const key = (r, cols) => ({ u: nUrl(pick(r, cols, 'link')), n: nTxt(nameOf(r, cols)) });
  const liveKeys = liveRows.map((r) => key(r, liveCols));
  const newKeys = p.rows.map((r) => key(r, p.columns));

  /*
  A row matches if its URL matches, OR its name matches, OR the URL's own slug carries the
  other's name. Notion stores "GoFullPage - Full Page Screen Capture" under the publisher
  name "WebPixly" at .../gofullpage-full-page-scre/..., and a name-and-URL-only test calls
  that a deletion plus an addition. Also tolerates newlines inside a Notion title
  ("The Futur
Podcast") and a renamed "Font Ninja" -> "Fonts Ninja".
*/
const loose = (a, b) => {
  if (!a || !b) return false;
  const A = a.replace(/[^a-z0-9]/g, ''), B = b.replace(/[^a-z0-9]/g, '');
  return A.length > 4 && B.length > 4 && (A.includes(B) || B.includes(A));
};
const hit = (k, list) => list.some((x) =>
  (k.u && x.u === k.u) ||
  (k.n && x.n === k.n) ||
  loose(k.n, x.n) ||
  loose(k.u, x.n) || loose(k.n, x.u));

  const sheet = [];
  // header: the incoming schema, plus the verdict column
  sheet.push(['STATUS', ...p.columns.map((c) => `${c.name} (${c.type})`)]);

  p.rows.forEach((r, i) => {
    const status = hit(newKeys[i], liveKeys) ? '' : 'NEW';
    sheet.push([status, ...p.columns.map((c) => String(r[c.id] ?? ''))]);
  });

  const lost = [];
  liveRows.forEach((r, i) => {
    // A row with neither a name nor a link is empty padding, not content. Counting it as a
    // loss inflates the number and hides the real ones.
    if (!liveKeys[i].u && !liveKeys[i].n) return;
    if (!hit(liveKeys[i], newKeys)) {
      lost.push(r);
      sheet.push(['WILL BE REMOVED', nameOf(r, liveCols), pick(r, liveCols, 'link'),
        ...liveCols.filter((c) => c.type !== 'link' && !/^(name|title)$/i.test(c.name) && c.id !== 'targetCountries')
          .map((c) => String(r[c.id] ?? ''))]);
    }
  });

  const added = sheet.slice(1).filter((r) => r[0] === 'NEW').length;
  summary.push({
    Page: `/${DOMAIN}/${t.slug}`,
    Title: page?.title ?? '(missing)',
    Live: liveRows.length,
    Notion: p.rows.length,
    New: added,
    Removed: lost.length,
    Kept: p.rows.length - added,
    Columns: p.columns.map((c) => `${c.name}(${c.type})`).join(' | '),
  });

  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(sheet), t.slug.slice(0, 31));
  console.log(`${t.slug.padEnd(20)} live ${String(liveRows.length).padStart(3)} -> ${String(p.rows.length).padStart(3)}   +${added} new, -${lost.length} removed`);
}

// Summary first
const sws = XLSX.utils.json_to_sheet(summary);
XLSX.utils.book_append_sheet(wb, sws, 'SUMMARY');
wb.SheetNames.unshift(wb.SheetNames.pop());

const OUT = `scripts/notion/out/${DOMAIN}-OVERWRITE-PREVIEW.xlsx`;
XLSX.writeFile(wb, OUT);   // ⚠️ throws EBUSY if the file is open in Excel — that is the point: never import on a failed preview.
console.log(`\nwrote ${OUT}`);
console.log(`totals: live ${summary.reduce((n, s) => n + s.Live, 0)} -> notion ${summary.reduce((n, s) => n + s.Notion, 0)} | +${summary.reduce((n, s) => n + s.New, 0)} new, -${summary.reduce((n, s) => n + s.Removed, 0)} removed`);
await prisma.$disconnect();
