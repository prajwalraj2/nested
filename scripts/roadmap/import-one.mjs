/**
 * Import ONE drafted roadmap into the database.
 *
 *   node scripts/roadmap/import-one.mjs <key>            # dry run, writes nothing
 *   node scripts/roadmap/import-one.mjs <key> --commit   # writes
 *
 * <key> is the markdown filename without .md, e.g. "gdesign".
 *
 * WHY A SCRIPT RATHER THAN THE ADMIN API: POST /api/admin/roadmaps/[pageId]/nodes
 * accepts only { title, parentId } and every other field needs a follow-up PATCH,
 * so one roadmap is ~52 HTTP round-trips and all 37 would be ~2,100. This writes the
 * same columns the API writes, using the same helpers, in one transaction per roadmap.
 *
 * WHAT IT DELIBERATELY DOES NOT DO:
 *   - create or convert pages. If the page is missing or its contentType is not
 *     "roadmap" it stops and says so. (The API refuses the same case, for the same
 *     reason: a Roadmap on a non-roadmap page renders nowhere.)
 *   - change Page.status. The page stays UPCOMING; publishing is a separate human step.
 *   - touch any roadmap that already has nodes, without --force.
 */
import { PrismaClient } from '../../src/generated/prisma/index.js'
import fs from 'node:fs'
import path from 'node:path'

const prisma = new PrismaClient()
const key = process.argv[2]
const COMMIT = process.argv.includes('--commit')
const FORCE = process.argv.includes('--force')

if (!key) { console.error('usage: import-one.mjs <key> [--commit] [--force]'); process.exit(1) }

// ---- helpers copied in behaviour from src/lib (this is a .mjs script; those are TS) ----

/** Mirrors slugifyTopic in src/lib/roadmap-tree.ts exactly. */
const slugifyTopic = (t) => t
  .normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')
  .slice(0, 60)

/** Mirrors uniqueSlug: unique WITHIN one roadmap, by -2, -3 … */
const uniqueSlug = (base, taken) => {
  let s = base || 'topic'
  let i = 2
  while (taken.has(s)) s = `${base}-${i++}`
  taken.add(s)
  return s
}

/** Mirrors htmlToPlainText in src/lib/html-text.ts, including &amp; decoded LAST. */
const htmlToPlainText = (html) => html
  .replace(/<\/(p|div|h[1-6]|li|tr|br|summary|details)>/gi, ' ')
  .replace(/<br\s*\/?>/gi, ' ')
  .replace(/<[^>]+>/g, '')
  .replace(/&nbsp;/gi, ' ')
  .replace(/&quot;/gi, '"')
  .replace(/&#39;|&apos;/gi, "'")
  .replace(/&lt;/gi, '<')
  .replace(/&gt;/gi, '>')
  .replace(/&amp;/gi, '&')
  .replace(/\s+/g, ' ')
  .trim()

// ---- load the drafted roadmap -------------------------------------------------
const DATA = JSON.parse(fs.readFileSync('scratch/roadmap-data.json', 'utf8'))
const v = DATA[key]
if (!v) { console.error(`no drafted roadmap "${key}" in scratch/roadmap-data.json`); process.exit(1) }

const md = fs.readFileSync(path.join('Roadmap/content', key + '.md'), 'utf8')
const urlMatch = md.match(/\*\*URL:\*\*\s*`\/domain\/([^`]+)`/)
if (!urlMatch) { console.error('no **URL:** header in the markdown'); process.exit(1) }
const segs = urlMatch[1].split('/').filter(Boolean)
const domainSlug = segs[0]
const pagePath = segs.slice(1)

// ---- resolve the target page --------------------------------------------------
const dom = await prisma.domain.findFirst({
  where: { slug: domainSlug },
  select: { id: true, name: true, slug: true, pageType: true },
})
if (!dom) { console.error(`domain "${domainSlug}" not found`); process.exit(1) }

const pages = await prisma.page.findMany({
  where: { domainId: dom.id },
  select: { id: true, slug: true, title: true, parentId: true, contentType: true, status: true },
})

/*
  ⚠️ A `direct` domain has one `__main__` root and the URL hangs beneath it.
  A `hierarchical` domain has SEVERAL section_based roots, and the first URL
  segment IS one of them. Assuming __main__ for both is wrong for webdev,
  appdev and gen-ai.
*/
let cur, rest
if (dom.pageType === 'hierarchical') {
  cur = pages.find(p => !p.parentId && p.slug === pagePath[0])
  rest = pagePath.slice(1)
} else {
  cur = pages.find(p => !p.parentId && p.slug === '__main__')
  rest = pagePath
}
if (!cur) { console.error(`could not find the root page for /${domainSlug}`); process.exit(1) }

for (const seg of rest) {
  const next = pages.find(p => p.parentId === cur.id && p.slug === seg)
  if (!next) {
    console.error(`STOP: no page "${seg}" under /${domainSlug}. Not creating it — your call.`)
    process.exit(1)
  }
  cur = next
}

if (cur.contentType !== 'roadmap') {
  console.error(`STOP: page contentType is "${cur.contentType}", must be "roadmap".`)
  console.error('      Change it in the admin (or tell me to) — this script will not convert pages.')
  process.exit(1)
}

const existing = await prisma.roadmap.findUnique({
  where: { pageId: cur.id },
  select: { id: true, _count: { select: { nodes: true } } },
})
if (existing && existing._count.nodes > 0 && !FORCE) {
  console.error(`STOP: this roadmap already has ${existing._count.nodes} nodes. Use --force to replace them.`)
  process.exit(1)
}

// ---- build the rows (no writes yet) -------------------------------------------
const taken = new Set()
const plan = []
v.nodes.forEach((n, i) => {
  const badges = n.badge ? [n.badge] : []
  plan.push({
    tmpId: `s${n.num}`, parentTmp: null,
    title: n.title, slug: uniqueSlug(slugifyTopic(n.title), taken),
    order: i, branchFrom: n.connector === 'right' ? 'right' : 'bottom',
    connector: n.connector === 'group' ? 'group' : 'branch',
    badges, html: n.sheet || null,
  })
  n.children.forEach((c, j) => {
    plan.push({
      tmpId: `s${n.num}c${j}`, parentTmp: `s${n.num}`,
      title: c.label, slug: uniqueSlug(slugifyTopic(c.label), taken),
      order: j, branchFrom: 'bottom', connector: 'branch',
      badges: [], html: c.sheet || null,
    })
  })
})

// ---- report -------------------------------------------------------------------
const steps = plan.filter(r => !r.parentTmp).length
const kids = plan.length - steps
const withSheet = plan.filter(r => r.html).length
console.log('\n' + '='.repeat(74))
console.log(`${COMMIT ? 'IMPORT' : 'DRY RUN'} — ${key}`)
console.log('='.repeat(74))
console.log(`domain      : ${dom.name} (${dom.slug}, ${dom.pageType})`)
console.log(`page        : ${cur.title}  [${cur.contentType}/${cur.status}]`)
console.log(`page id     : ${cur.id}`)
console.log(`roadmap row : ${existing ? 'exists, ' + existing._count.nodes + ' nodes' : 'will be created'}`)
console.log(`title       : ${v.title}`)
console.log(`nodes       : ${plan.length}  (${steps} steps + ${kids} children, ${withSheet} with sheets)`)
console.log(`page status : stays ${cur.status} — publishing is yours to do`)
console.log('-'.repeat(74))
for (const r of plan.filter(x => !x.parentTmp)) {
  const ch = plan.filter(x => x.parentTmp === r.tmpId)
  console.log(`${String(r.order + 1).padStart(2)}. ${r.title.padEnd(34)} ${r.connector}/${r.branchFrom}` +
              `${r.badges.length ? ' [' + r.badges.join(', ') + ']' : ''}${r.html ? '' : '  (no sheet)'}`)
  for (const c of ch) console.log(`      ${c.slug.padEnd(32)} ${c.html ? '' : '(no sheet)'}`)
}
console.log('-'.repeat(74))

if (!COMMIT) {
  console.log('Nothing written. Re-run with --commit to write.')
  await prisma.$disconnect()
  process.exit(0)
}

// ---- write, in one transaction ------------------------------------------------
const idMap = new Map()
await prisma.$transaction(async (tx) => {
  if (existing && FORCE) {
    // Children cascade via the self-relation, but deleting explicitly keeps the count honest.
    await tx.roadmapNode.deleteMany({ where: { roadmapId: existing.id } })
  }
  const roadmap = existing ?? await tx.roadmap.create({
    data: { pageId: cur.id, title: v.title },
    select: { id: true },
  })
  if (existing) await tx.roadmap.update({ where: { id: roadmap.id }, data: { title: v.title } })

  // Parents first: a child needs its parent's real id.
  for (const r of plan.filter(x => !x.parentTmp)) {
    const node = await tx.roadmapNode.create({
      data: {
        roadmapId: roadmap.id, parentId: null, title: r.title, slug: r.slug, order: r.order,
        branchFrom: r.branchFrom, connector: r.connector, badges: r.badges,
        htmlContent: r.html, plainText: r.html ? htmlToPlainText(r.html) : null,
      },
      select: { id: true },
    })
    idMap.set(r.tmpId, node.id)
  }
  for (const r of plan.filter(x => x.parentTmp)) {
    await tx.roadmapNode.create({
      data: {
        roadmapId: roadmap.id, parentId: idMap.get(r.parentTmp), title: r.title,
        slug: r.slug, order: r.order, branchFrom: r.branchFrom, connector: r.connector,
        badges: r.badges, htmlContent: r.html,
        plainText: r.html ? htmlToPlainText(r.html) : null,
      },
    })
  }
  // Mirrors touchRoadmap: the sitemap reads updatedAt for this URL.
  await tx.roadmap.update({ where: { id: roadmap.id }, data: { updatedAt: new Date() } })
}, { timeout: 60000 })

const after = await prisma.roadmapNode.count({
  where: { roadmap: { pageId: cur.id } },
})
console.log(`WRITTEN. nodes now in database: ${after}`)
console.log(`Page is still ${cur.status}. Publish it when you have checked it in dark mode.`)
await prisma.$disconnect()
