/**
 * scripts/notion/h9-write-descriptions.mjs — HIERARCHICAL twin of 9-write-descriptions.mjs.
 *
 *   node scripts/notion/h9-write-descriptions.mjs --domain webdev --root withcode
 *   node scripts/notion/h9-write-descriptions.mjs --domain webdev --root withcode --write
 *
 * ⚠️ THE BUG THIS FORK PREVENTS. The original builds a domain-wide slug -> page map. In
 *    webdev 37 slugs exist under BOTH roots, so writing `withcode` copy through that map
 *    would land roughly half the descriptions on `nocode` pages. Here the candidate set is
 *    the chosen root's subtree, and the in-nav page of that root wins any remaining tie.
 *
 * ⚠️ PATCHES ONLY `description` and `metaDescription`. Title, slug, status, icon, contentType
 *    and targetCountries are never touched.
 */
import fs from 'node:fs';
import { PrismaClient } from '../../src/generated/prisma/index.js';

/*
  ⚠️ Parsed by FLAG, not by position. The original picks the first positional argument as the
  domain, which would swallow the value of --root.
*/
const argv = process.argv.slice(2);
const dIdx = argv.indexOf('--domain');
const rIdx = argv.indexOf('--root');
const DOMAIN = dIdx > -1 ? argv[dIdx + 1] : null;
const ROOT = rIdx > -1 ? argv[rIdx + 1] : null;
if (!DOMAIN || !ROOT) { console.error('usage: --domain <slug> --root <rootSlug> [--write]'); process.exit(1); }
const KEY = `${DOMAIN}-${ROOT}`;
const WRITE = argv.includes('--write');
const prisma = new PrismaClient();

const descriptions = JSON.parse(fs.readFileSync(`scripts/notion/out/${KEY}-descriptions.json`, 'utf8'));
delete descriptions._note;
let metas = {};
const metaPath = `scripts/notion/out/${KEY}-meta.json`;
if (fs.existsSync(metaPath)) { metas = JSON.parse(fs.readFileSync(metaPath, 'utf8')); delete metas._note; }

const host = (fs.readFileSync('.env', 'utf8').split('\n').find((l) => /^\s*DATABASE_URL/.test(l)) || '')
  .match(/@([^.]+)/)?.[1] ?? '(unknown)';
console.log(`\n${WRITE ? '*** WRITING ***' : '--- DRY RUN (no changes) ---'}`);
console.log(`database endpoint: ${host}\n`);

const domain = await prisma.domain.findFirst({ where: { slug: DOMAIN }, select: { id: true, name: true } });
if (!domain) throw new Error(`no domain "${DOMAIN}"`);

const pages = await prisma.page.findMany({
  where: { domainId: domain.id },
  select: { id: true, slug: true, title: true, description: true, metaDescription: true, parentId: true, contentType: true },
});
/*
  ⚠️ SLUGS ARE NOT UNIQUE WITHIN A DOMAIN, so `Object.fromEntries` silently keeps whichever
  duplicate came back LAST. In contentwriting that wrote the "facebookgroups" description onto
  a hidden 311-word rich_text page nested under `findingclients`, while the 9-row table that is
  actually in the nav kept a null description and fell back to the generated template.

  A page IN THE NAV wins, then a TOP-LEVEL page. This is the fifth place this same duplicate-slug
  bug has had to be fixed: page update, section building, preview lookup, batch planning, here.
*/
const mainPage = await prisma.page.findFirst({
  where: { domainId: domain.id, slug: ROOT, parentId: null }, select: { id: true, sections: true } });
if (!mainPage) throw new Error(`no top-level page "${ROOT}" in /${DOMAIN}`);
const navIds = new Set(((mainPage?.sections) || []).flatMap((s) => s.pageIds || []));

/*
  SCOPE: only this root's subtree is writable. Without it, `ytube` resolves to whichever of
  the two roots' pages the database returns first.
*/
const kidsOf = new Map();
for (const pg of pages) {
  if (!kidsOf.has(pg.parentId)) kidsOf.set(pg.parentId, []);
  kidsOf.get(pg.parentId).push(pg);
}
const inRoot = new Set();
(function walk(id) { for (const c of (kidsOf.get(id) ?? [])) { inRoot.add(c.id); walk(c.id); } })(mainPage.id);
const scoped = pages.filter((p) => inRoot.has(p.id));
console.log(`root /${ROOT}: ${scoped.length} pages in subtree, ${pages.length - scoped.length - 1} outside it (not writable)
`);

const bySlug = {};
const dupes = new Set();
for (const p of scoped) {
  const prev = bySlug[p.slug];
  if (!prev) { bySlug[p.slug] = p; continue; }
  dupes.add(p.slug);
  const score = (x) => (navIds.has(x.id) ? 2 : 0) + (x.parentId === mainPage.id ? 1 : 0);
  if (score(p) > score(prev)) bySlug[p.slug] = p;
}
if (dupes.size) {
  for (const sl of dupes) {
    const p = bySlug[sl];
    console.log(`⚠️  duplicate slug "${sl}" — writing to the ${navIds.has(p.id) ? 'IN-NAV' : 'first'} page (${p.contentType})`);
  }
  console.log('');
}

// ---- validate -------------------------------------------------------------------------
const errors = [];
const MAX = 300;          // the column limit enforced by the admin API
const BORROW_FLOOR = 40;  // META_BORROW_FLOOR in src/lib/descriptions.ts
const warnings = [];

for (const [slug, text] of Object.entries(descriptions)) {
  if (!bySlug[slug]) { errors.push(`${slug}: no such page in ${DOMAIN}`); continue; }
  if (typeof text !== 'string' || !text.trim()) { errors.push(`${slug}: empty description`); continue; }
  if (text.length > MAX) errors.push(`${slug}: description ${text.length} chars (limit ${MAX})`);
  if (/<[a-z/]/i.test(text)) errors.push(`${slug}: description contains HTML`);
  // Only a warning: a short description still renders on the page, it just will not be
  // borrowed as the search snippet unless a metaDescription is supplied.
  if (text.length < BORROW_FLOOR && !metas[slug])
    warnings.push(`${slug}: ${text.length} chars — under the ${BORROW_FLOOR}-char floor, so search falls back to the template`);
}
for (const [slug, text] of Object.entries(metas)) {
  if (!bySlug[slug]) { errors.push(`${slug}: meta for a page that does not exist`); continue; }
  if (text.length > MAX) errors.push(`${slug}: metaDescription ${text.length} chars (limit ${MAX})`);
  if (/<[a-z/]/i.test(text)) errors.push(`${slug}: metaDescription contains HTML`);
  if (text.length > 155) warnings.push(`${slug}: meta ${text.length} chars — Google truncates past ~155`);
}
if (errors.length) {
  console.error('VALIDATION FAILED:\n' + errors.map((e) => '  ✗ ' + e).join('\n'));
  await prisma.$disconnect(); process.exit(1);
}
if (warnings.length) console.log('warnings:\n' + warnings.map((w) => '  ! ' + w).join('\n') + '\n');

// ---- plan -----------------------------------------------------------------------------
const plan = Object.entries(descriptions).map(([slug, text]) => {
  const p = bySlug[slug];
  return {
    slug, id: p.id, title: p.title,
    description: text.trim(),
    metaDescription: metas[slug]?.trim() ?? null,
    hadDescription: Boolean(p.description?.trim()),
    hadMeta: Boolean(p.metaDescription?.trim()),
  };
});

const overwriting = plan.filter((x) => x.hadDescription || x.hadMeta);
console.log(`pages: ${plan.length}   with a search snippet: ${plan.filter((x) => x.metaDescription).length}`);
if (overwriting.length) {
  console.log(`\n⚠️ ${overwriting.length} page(s) already have a description or snippet and would be REPLACED:`);
  overwriting.forEach((x) => console.log(`     ${x.slug}`));
}

if (!WRITE) {
  console.log('\n--- first 5 ---');
  plan.slice(0, 5).forEach((x) => {
    console.log(`\n  /${x.slug}`);
    console.log(`    description : ${x.description}`);
    if (x.metaDescription) console.log(`    meta        : ${x.metaDescription}`);
  });
  console.log('\nRe-run with --write to apply.');
  await prisma.$disconnect(); process.exit(0);
}

// ---- write ----------------------------------------------------------------------------
let n = 0, m = 0;
for (const x of plan) {
  await prisma.page.update({
    where: { id: x.id },
    // Exactly two fields. See the warning at the top of this file.
    data: { description: x.description, metaDescription: x.metaDescription },
  });
  n++; if (x.metaDescription) m++;
}
console.log(`\nwrote ${n} description(s), ${m} search snippet(s)`);
console.log('⚠️ The public site caches for up to 60s (ISR). Check the meta tags with view-source, not devtools.');
await prisma.$disconnect();
