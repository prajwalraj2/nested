/**
 * scripts/notion/3-create-pages.mjs
 *
 * Creates/updates the Pages for ONE domain from the reviewed spreadsheet, then rewrites
 * __main__.sections so the domain root shows them in Notion's layout.
 *
 * ⚠️ DRY RUN BY DEFAULT. Pass --write to actually touch the database.
 *
 *   node scripts/notion/3-create-pages.mjs            # preview
 *   node scripts/notion/3-create-pages.mjs --write    # apply
 *
 * ⚠️ It does NOT import table rows or rich text — that is the next stage. Pages created here
 * render a "Coming soon" placeholder until their content arrives.
 */
import fs from 'node:fs';
import XLSX from 'xlsx';
import { PrismaClient } from '../../src/generated/prisma/index.js';

const WRITE = process.argv.includes('--write');
const DOMAIN_SLUG = process.argv.find((a) => !a.startsWith('--') && !a.includes('node') && !a.endsWith('.mjs')) || 'gdesign';
const SHEET = `scripts/notion/out/${DOMAIN_SLUG}-pages.xlsx`;

const prisma = new PrismaClient();
const host = (process.env.DATABASE_URL || fs.readFileSync('.env','utf8')
  .split('\n').find(l=>/^\s*DATABASE_URL/.test(l)) || '').match(/@([^.]+)/)?.[1] ?? '(unknown)';

console.log(`\n${WRITE ? '*** WRITING ***' : '--- DRY RUN (no changes) ---'}`);
console.log(`database endpoint: ${host}\n`);

const rows = XLSX.utils.sheet_to_json(XLSX.readFile(SHEET).Sheets['Pages'], { defval:'' });
const domain = await prisma.domain.findFirst({
  where:{ slug: DOMAIN_SLUG }, select:{ id:true, name:true, pageType:true },
});
if (!domain) throw new Error(`domain "${DOMAIN_SLUG}" not found`);
if (domain.pageType !== 'direct') throw new Error(`expected a direct domain, got "${domain.pageType}"`);

const main = await prisma.page.findFirst({
  where:{ domainId: domain.id, slug:'__main__' }, select:{ id:true },
});
if (!main) throw new Error('no __main__ page — cannot place sections');

const existing = await prisma.page.findMany({
  where:{ domainId: domain.id }, select:{ id:true, slug:true, title:true, contentType:true, parentId:true },
});
/*
  ⚠️ SLUGS ARE NOT UNIQUE WITHIN A DOMAIN. contentwriting has two pages called
  "facebookgroups": a 9-row table at the top level, and a 311-word rich_text page nested
  under `findingclients`. `Object.fromEntries` keeps whichever came back LAST, so an UPDATE
  could silently rewrite the nested page and leave the one in the nav untouched — the same
  shape as the gdesign Facebook Groups bug.

  A TOP-LEVEL page (parentId === __main__) always wins, because only a top-level page can be
  placed in a section. Any genuine ambiguity is printed rather than resolved quietly.
*/
const bySlug = {};
const dupes = [];
for (const p of existing) {
  const prev = bySlug[p.slug];
  if (!prev) { bySlug[p.slug] = p; continue; }
  dupes.push(p.slug);
  const prevTop = prev.parentId === main.id;
  const thisTop = p.parentId === main.id;
  if (thisTop && !prevTop) bySlug[p.slug] = p;
}
if (dupes.length) {
  console.log(`⚠️  duplicate slug(s) in this domain: ${[...new Set(dupes)].join(', ')}`);
  for (const s of new Set(dupes)) {
    const picked = bySlug[s];
    console.log(`     "${s}" -> picked ${picked.parentId === main.id ? 'TOP-LEVEL' : 'NESTED'} "${picked.title}" (${picked.contentType})`);
  }
  console.log('');
}

// ---- validate before touching anything -------------------------------------------------
const errors = [];
const seen = new Set();
for (const r of rows) {
  const slug = String(r['URL slug']).trim();
  const where = `"${r['Title (proposed)']}"`;
  if (!/^[a-z0-9-]+$/.test(slug)) errors.push(`${where}: invalid slug "${slug}"`);
  if (seen.has(slug)) errors.push(`${where}: duplicate slug "${slug}" in the sheet`);
  seen.add(slug);
  if (r.Action === 'CREATE' && bySlug[slug])
    errors.push(`${where}: CREATE but slug "${slug}" already exists (${bySlug[slug].title})`);
  if (r.Action === 'UPDATE' && !bySlug[slug])
    errors.push(`${where}: UPDATE but no page has slug "${slug}"`);
  if (!['PUBLISHED','DRAFT','UPCOMING'].includes(String(r.Status).trim()))
    errors.push(`${where}: bad Status "${r.Status}"`);
  if (!['table','rich_text','subcategory_list','section_based','roadmap','mixed_content','narrative']
      .includes(String(r['Content type']).trim()))
    errors.push(`${where}: bad Content type "${r['Content type']}"`);
  for (const f of ['Description','Search description'])
    if (String(r[f]).length > 300) errors.push(`${where}: ${f} over 300 chars`);
}
if (errors.length) {
  console.error('VALIDATION FAILED:\n' + errors.map(e=>'  ✗ '+e).join('\n'));
  await prisma.$disconnect(); process.exit(1);
}
console.log(`validation passed — ${rows.length} rows\n`);

// ---- plan ------------------------------------------------------------------------------
const creates = rows.filter(r=>r.Action==='CREATE');
const updates = rows.filter(r=>r.Action==='UPDATE');
const switches = updates.filter(r=>bySlug[String(r['URL slug']).trim()].contentType !== String(r['Content type']).trim());

console.log(`CREATE ${creates.length} | UPDATE ${updates.length}`);
if (switches.length) {
  console.log(`\n⚠️  ${switches.length} page(s) change content type — existing content stays in the`);
  console.log(`    database but STOPS RENDERING until you switch back:`);
  switches.forEach(r=>{
    const e = bySlug[String(r['URL slug']).trim()];
    console.log(`      ${e.title}: ${e.contentType} -> ${r['Content type']}`);
  });
}

if (!WRITE) {
  console.log('\n--- pages that would be CREATED ---');
  creates.forEach(r=>console.log(
    `  ${String(r['Content type']).padEnd(17)} /${DOMAIN_SLUG}/${String(r['URL slug']).padEnd(26)} ${r['Title (proposed)']}`));
  console.log('\nRe-run with --write to apply.');
  await prisma.$disconnect(); process.exit(0);
}

// ---- write -----------------------------------------------------------------------------
/*
  ⚠️ BUILT FROM `bySlug`, NOT FROM `existing` DIRECTLY. `Object.fromEntries(existing...)`
  keeps whichever duplicate came back last, which undoes the top-level preference resolved
  above — and this map is what `Page.sections` is built from. That is how a section came to
  point at the NESTED 311-word "Facebook Groups" while the 9-row table it should show
  dropped out of the nav entirely: the update went to the right page, the section did not.
*/
const idBySlug = Object.fromEntries(Object.entries(bySlug).map(([s,p])=>[s,p.id]));
let made = 0, edited = 0;

for (const r of rows) {
  const slug = String(r['URL slug']).trim();
  const data = {
    title: String(r['Title (proposed)']).trim(),
    contentType: String(r['Content type']).trim(),
    status: String(r.Status).trim(),
    icon: String(r.Icon).trim() || null,
    description: String(r.Description).trim() || null,
    metaDescription: String(r['Search description']).trim() || null,
    targetCountries: String(r['Target countries']).trim().toUpperCase().split(',').map(s=>s.trim()).filter(Boolean),
  };
  if (r.Action === 'CREATE') {
    const made_ = await prisma.page.create({
      data: { ...data, slug, domainId: domain.id, parentId: main.id, order: Number(r.Pos)||0 },
      select: { id:true },
    });
    idBySlug[slug] = made_.id; made++;
  } else {
    await prisma.page.update({
      where: { id: bySlug[slug].id },
      data: { ...data, order: Number(r.Pos)||0 },
    });
    edited++;
  }
}
console.log(`\ncreated ${made}, updated ${edited}`);

// ---- sections --------------------------------------------------------------------------
// ⚠️ Page.sections references pages BY ID, so this must run after every page exists.
const secs = XLSX.utils.sheet_to_json(XLSX.readFile(SHEET).Sheets['Sections'], { defval:'' });
const sections = secs.map(s => ({
  order: Number(s.SecOrder),
  column: Number(s.Col),
  title: String(s['Section title (final)'] || s['Section title (Notion)']).trim(),
  pageIds: rows
    .filter(r => Number(r.SecOrder)===Number(s.SecOrder) && Number(r.Col)===Number(s.Col))
    .sort((a,b)=>Number(a.Pos)-Number(b.Pos))
    .map(r => idBySlug[String(r['URL slug']).trim()])
    .filter(Boolean),
}));
await prisma.page.update({ where:{ id: main.id }, data:{ sections } });
console.log(`sections written: ${sections.length} (${sections.reduce((n,s)=>n+s.pageIds.length,0)} page refs)`);
console.log('\n⚠️ Orphaned pages were left untouched and are no longer in any section.');
await prisma.$disconnect();
