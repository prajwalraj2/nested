/**
 * scripts/notion/h3-create-pages.mjs — the HIERARCHICAL twin of 3-create-pages.mjs.
 *
 * Creates/updates the Pages under ONE ROOT of a hierarchical domain, then rewrites that
 * ROOT's sections. A hierarchical domain has no __main__; instead it has several
 * section_based root pages (webdev has `withcode` and `nocode`), each behaving as its own
 * __main__ for the subtree beneath it.
 *
 *   node scripts/notion/h3-create-pages.mjs --domain webdev --root withcode
 *   node scripts/notion/h3-create-pages.mjs --domain webdev --root withcode --write
 *
 * ⚠️ WHY THIS IS A SEPARATE FILE AND NOT A FLAG ON 3-create-pages.mjs.
 *    29 completed domains depend on that script's exact behaviour, and it carries a long
 *    tail of bug fixes. Threading a --root concept through its slug resolution would put
 *    every one of those domains at risk for a structure only two domains use. The
 *    duplication is deliberate.
 *
 * ⚠️ THE BUG THIS FILE EXISTS TO PREVENT.
 *    In webdev, 37 slugs exist TWICE — once under `withcode`, once under `nocode`. Looking a
 *    page up by (domainId, slug), as every direct-domain script does, returns whichever row
 *    the database happens to hand back first. Running the direct scripts here would write
 *    `withcode` content into `nocode` pages. Every lookup below is therefore scoped to the
 *    chosen root's subtree, and pages outside it are not candidates at all.
 *
 * ⚠️ DRY RUN BY DEFAULT. Pass --write to touch the database.
 * ⚠️ It does NOT import table rows or rich text — that is h5-import-table.mjs.
 */
import fs from 'node:fs';
import XLSX from 'xlsx';
import { PrismaClient } from '../../src/generated/prisma/index.js';

const argv = process.argv.slice(2);
const WRITE = argv.includes('--write');
const dIdx = argv.indexOf('--domain');
const rIdx = argv.indexOf('--root');
const DOMAIN_SLUG = dIdx > -1 ? argv[dIdx + 1] : null;
const ROOT_SLUG = rIdx > -1 ? argv[rIdx + 1] : null;
if (!DOMAIN_SLUG || !ROOT_SLUG) {
  console.error('usage: --domain <slug> --root <rootSlug> [--write]');
  process.exit(1);
}
// The sheet is per ROOT, not per domain, so two roots never share one file.
const SHEET = `scripts/notion/out/${DOMAIN_SLUG}-${ROOT_SLUG}-pages.xlsx`;

const prisma = new PrismaClient();
const host = (process.env.DATABASE_URL || fs.readFileSync('.env', 'utf8')
  .split('\n').find((l) => /^\s*DATABASE_URL/.test(l)) || '').match(/@([^.]+)/)?.[1] ?? '(unknown)';

console.log(`\n${WRITE ? '*** WRITING ***' : '--- DRY RUN (no changes) ---'}`);
console.log(`database endpoint: ${host}`);
console.log(`domain /${DOMAIN_SLUG}  root /${ROOT_SLUG}\n`);

const rows = XLSX.utils.sheet_to_json(XLSX.readFile(SHEET).Sheets['Pages'], { defval: '' });

const domain = await prisma.domain.findFirst({
  where: { slug: DOMAIN_SLUG }, select: { id: true, name: true, pageType: true },
});
if (!domain) throw new Error(`domain "${DOMAIN_SLUG}" not found`);
if (domain.pageType !== 'hierarchical')
  throw new Error(`expected a hierarchical domain, got "${domain.pageType}" — use 3-create-pages.mjs`);

/*
  The root must be a TOP-LEVEL page (parentId null). Matching on slug alone could pick a
  nested page that happens to share the name.
*/
const root = await prisma.page.findFirst({
  where: { domainId: domain.id, slug: ROOT_SLUG, parentId: null },
  select: { id: true, title: true, contentType: true },
});
if (!root) throw new Error(`no top-level page "${ROOT_SLUG}" in /${DOMAIN_SLUG}`);
if (root.contentType !== 'section_based')
  throw new Error(`root "${ROOT_SLUG}" is ${root.contentType}, expected section_based`);
console.log(`root page: "${root.title}" (${root.id.slice(0, 8)})\n`);

/*
  SCOPE. Only pages inside this root's subtree are candidates. Everything under a sibling
  root is invisible to this run, which is what keeps `nocode` untouched.
*/
const all = await prisma.page.findMany({
  where: { domainId: domain.id },
  select: { id: true, slug: true, title: true, contentType: true, parentId: true },
});
const childrenOf = new Map();
for (const p of all) {
  if (!childrenOf.has(p.parentId)) childrenOf.set(p.parentId, []);
  childrenOf.get(p.parentId).push(p);
}
const subtree = [];
(function walk(id) {
  for (const c of (childrenOf.get(id) ?? [])) { subtree.push(c); walk(c.id); }
})(root.id);
console.log(`pages in this subtree: ${subtree.length} (domain has ${all.length})`);

const outsideCount = all.length - subtree.length - 1;
console.log(`pages OUTSIDE it, which this run will not touch: ${outsideCount}\n`);

/*
  Duplicate slugs inside ONE subtree are still possible (webdev/withcode has a nested
  `facebookgroups` under findingclients as well as a top-level `facebook`). A DIRECT CHILD
  of the root always wins, because only a direct child can be placed in a section.
*/
const bySlug = {};
const dupes = [];
for (const p of subtree) {
  const prev = bySlug[p.slug];
  if (!prev) { bySlug[p.slug] = p; continue; }
  dupes.push(p.slug);
  const prevTop = prev.parentId === root.id;
  const thisTop = p.parentId === root.id;
  if (thisTop && !prevTop) bySlug[p.slug] = p;
}
if (dupes.length) {
  console.log(`⚠️  duplicate slug(s) within this subtree: ${[...new Set(dupes)].join(', ')}`);
  for (const s of new Set(dupes)) {
    const picked = bySlug[s];
    console.log(`     "${s}" -> picked ${picked.parentId === root.id ? 'DIRECT CHILD' : 'NESTED'} "${picked.title}" (${picked.contentType})`);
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
    errors.push(`${where}: CREATE but slug "${slug}" already exists in this subtree (${bySlug[slug].title})`);
  if (r.Action === 'UPDATE' && !bySlug[slug])
    errors.push(`${where}: UPDATE but no page in this subtree has slug "${slug}"`);
  if (!['PUBLISHED', 'DRAFT', 'UPCOMING'].includes(String(r.Status).trim()))
    errors.push(`${where}: bad Status "${r.Status}"`);
  if (!['table', 'rich_text', 'subcategory_list', 'section_based', 'roadmap', 'mixed_content', 'narrative']
    .includes(String(r['Content type']).trim()))
    errors.push(`${where}: bad Content type "${r['Content type']}"`);
  for (const f of ['Description', 'Search description'])
    if (String(r[f]).length > 300) errors.push(`${where}: ${f} over 300 chars`);
}
if (errors.length) {
  console.error('VALIDATION FAILED:\n' + errors.map((e) => '  ✗ ' + e).join('\n'));
  await prisma.$disconnect(); process.exit(1);
}
console.log(`validation passed — ${rows.length} rows\n`);

// ---- plan ------------------------------------------------------------------------------
const creates = rows.filter((r) => r.Action === 'CREATE');
const updates = rows.filter((r) => r.Action === 'UPDATE');
const switches = updates.filter((r) => bySlug[String(r['URL slug']).trim()].contentType !== String(r['Content type']).trim());

console.log(`CREATE ${creates.length} | UPDATE ${updates.length}`);
if (switches.length) {
  console.log(`\n⚠️  ${switches.length} page(s) change content type — existing content stays in the`);
  console.log(`    database but STOPS RENDERING until you switch back:`);
  switches.forEach((r) => {
    const e = bySlug[String(r['URL slug']).trim()];
    console.log(`      ${e.title}: ${e.contentType} -> ${r['Content type']}`);
  });
}

if (!WRITE) {
  console.log('\n--- pages that would be CREATED ---');
  creates.forEach((r) => console.log(
    `  ${String(r['Content type']).padEnd(17)} /${DOMAIN_SLUG}/${ROOT_SLUG}/${String(r['URL slug']).padEnd(26)} ${r['Title (proposed)']}`));
  console.log('\nRe-run with --write to apply.');
  await prisma.$disconnect(); process.exit(0);
}

// ---- write -----------------------------------------------------------------------------
const idBySlug = Object.fromEntries(Object.entries(bySlug).map(([s, p]) => [s, p.id]));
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
    targetCountries: String(r['Target countries']).trim().toUpperCase().split(',').map((s) => s.trim()).filter(Boolean),
  };
  if (r.Action === 'CREATE') {
    // parentId is the ROOT, not __main__. Omitting it is the orphan bug that made every
    // new page 404 on podcasting.
    const made_ = await prisma.page.create({
      data: { ...data, slug, domainId: domain.id, parentId: root.id, order: Number(r.Pos) || 0 },
      select: { id: true },
    });
    idBySlug[slug] = made_.id; made++;
  } else {
    await prisma.page.update({
      where: { id: bySlug[slug].id },
      data: { ...data, order: Number(r.Pos) || 0 },
    });
    edited++;
  }
}
console.log(`\ncreated ${made}, updated ${edited}`);

// ---- sections --------------------------------------------------------------------------
// ⚠️ Page.sections references pages BY ID, so this must run after every page exists.
const secs = XLSX.utils.sheet_to_json(XLSX.readFile(SHEET).Sheets['Sections'], { defval: '' });
const sections = secs.map((s) => ({
  order: Number(s.SecOrder),
  column: Number(s.Col),
  title: String(s['Section title (final)'] || s['Section title (Notion)']).trim(),
  pageIds: rows
    .filter((r) => Number(r.SecOrder) === Number(s.SecOrder) && Number(r.Col) === Number(s.Col))
    .sort((a, b) => Number(a.Pos) - Number(b.Pos))
    .map((r) => idBySlug[String(r['URL slug']).trim()])
    .filter(Boolean),
}));
// Written to the ROOT page, not to __main__.
await prisma.page.update({ where: { id: root.id }, data: { sections } });
console.log(`sections written to /${ROOT_SLUG}: ${sections.length} (${sections.reduce((n, s) => n + s.pageIds.length, 0)} page refs)`);
console.log('\n⚠️ Pages left out of the sheet keep their content but are no longer in any section.');
await prisma.$disconnect();
