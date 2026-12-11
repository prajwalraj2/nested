/**
 * scripts/notion/12-domain-descriptions.mjs
 *
 * Writes Domain.description and Domain.metaDescription from the reviewed JSON.
 *
 *   node scripts/notion/12-domain-descriptions.mjs            # dry run
 *   node scripts/notion/12-domain-descriptions.mjs --write
 *
 * ⚠️ DOMAIN fields, NOT the `__main__` page's. Setting a description on `__main__` changes
 *    neither the heading nor the meta tag on a domain root — the comment in
 *    src/app/domain/[...slug]/page.tsx calls that "surprising exactly once".
 *
 * ⚠️ `prisma.domain.update` with ONLY these two fields. Not a rebuilt object: that is the
 *    rebuild-by-explicit-field-list bug NEW-IMPROVEMENTS.md records seven times. name, slug,
 *    icon, status, pageType, categoryId and targetCountries are never touched here.
 */
import fs from 'node:fs';
import { PrismaClient } from '../../src/generated/prisma/index.js';

const WRITE = process.argv.includes('--write');
const META_BORROW_FLOOR = 40;   // src/lib/descriptions.ts
const TRUNCATE_AT = 155;

const data = JSON.parse(fs.readFileSync('scripts/notion/out/domain-descriptions.json', 'utf8'));
delete data._note;

const prisma = new PrismaClient();
const host = (fs.readFileSync('.env', 'utf8').split('\n').find((l) => /^\s*DATABASE_URL/.test(l)) || '')
  .match(/@([^.]+)/)?.[1] ?? '(unknown)';

console.log(`\n${WRITE ? '*** WRITING ***' : '--- DRY RUN (no changes) ---'}`);
console.log(`database endpoint: ${host}\n`);

const stripEmoji = (s) => String(s || '')
  .replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}️]/gu, '').replace(/\s{2,}/g, ' ').trim();

// What the <meta name="description"> actually ends up as, per the chain in
// src/app/domain/[...slug]/page.tsx. Mirrored so the preview cannot disagree with the site.
const resolve = (domainName, description, metaDescription) => {
  const m = metaDescription?.trim();
  const d = description?.trim();
  if (m) return { text: m.slice(0, TRUNCATE_AT), from: 'Search description' };
  if (d && d.length >= META_BORROW_FLOOR) return { text: d.slice(0, TRUNCATE_AT), from: 'Description (borrowed)' };
  return {
    text: `Curated tools, resources and channels for ${domainName}. Hand-picked and organised on ATNO.`.slice(0, TRUNCATE_AT),
    from: 'TEMPLATE (generated)',
  };
};

const errors = [];
const plan = [];

for (const [slug, v] of Object.entries(data)) {
  const domain = await prisma.domain.findFirst({
    where: { slug },
    select: { id: true, name: true, slug: true, description: true, metaDescription: true },
  });
  if (!domain) { errors.push(`no domain "${slug}"`); continue; }

  if (v.description.length > 300) errors.push(`${slug}: description over 300 chars`);
  if (v.metaDescription.length > 300) errors.push(`${slug}: metaDescription over 300 chars`);
  // Not fatal — a short description just means the template wins for search. Worth saying aloud.
  if (v.description.length < META_BORROW_FLOOR)
    errors.push(`${slug}: description under ${META_BORROW_FLOOR} chars — it would NOT be borrowed for search`);

  plan.push({ domain, v });
}

if (errors.length) {
  console.error('VALIDATION FAILED:\n' + errors.map((e) => '  x ' + e).join('\n'));
  await prisma.$disconnect(); process.exit(1);
}

for (const { domain, v } of plan) {
  const name = stripEmoji(domain.name);
  const before = resolve(name, domain.description, domain.metaDescription);
  const after = resolve(name, v.description, v.metaDescription);
  const changed = domain.description !== v.description || domain.metaDescription !== v.metaDescription;

  console.log(`=== /domain/${domain.slug}   ${name}   ${changed ? '' : '(no change)'}`);
  console.log(`  Description`);
  console.log(`     now : ${domain.description === null ? '(empty)' : JSON.stringify(domain.description)}`);
  console.log(`     new : ${JSON.stringify(v.description)}  [${v.description.length}]`);
  console.log(`  Search description`);
  console.log(`     now : ${domain.metaDescription === null ? '(empty)' : JSON.stringify(domain.metaDescription)}`);
  console.log(`     new : ${JSON.stringify(v.metaDescription)}  [${v.metaDescription.length}]`);
  console.log(`  What Google gets`);
  console.log(`     now : [${before.from}] ${before.text}`);
  console.log(`     new : [${after.from}] ${after.text}`);
  console.log(`  Under the heading on the page: ${v.description}\n`);
}

if (!WRITE) { console.log('Re-run with --write to apply.'); await prisma.$disconnect(); process.exit(0); }

let n = 0;
for (const { domain, v } of plan) {
  await prisma.domain.update({
    where: { id: domain.id },
    data: { description: v.description, metaDescription: v.metaDescription },
  });
  console.log(`  ok  /domain/${domain.slug}`);
  n++;
}
console.log(`\nwrote ${n} domain(s)`);
console.log('⚠️ The public site caches for up to 60s (ISR) — check meta tags with view-source.');
await prisma.$disconnect();
