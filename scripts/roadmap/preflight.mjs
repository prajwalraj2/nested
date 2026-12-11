/**
 * Preflight for the roadmap DB import. READS ONLY — writes nothing, ever.
 *
 * For each drafted roadmap it answers: does the target Page exist, is it reachable
 * at the URL the plan promises, is its contentType already "roadmap", does a
 * Roadmap row exist, and does it already have nodes we would be duplicating.
 *
 * Why a separate script from the importer: the user asked to go one domain at a
 * time and to STOP rather than create missing parent pages. That decision needs the
 * whole picture up front, not a failure partway through domain nine.
 */
import { PrismaClient } from '../../src/generated/prisma/index.js'
import fs from 'node:fs'
import path from 'node:path'

const prisma = new PrismaClient()
const DATA = JSON.parse(fs.readFileSync('scratch/roadmap-data.json', 'utf8'))

// Map each drafted file to the URL its own markdown header promises.
const targets = []
for (const key of Object.keys(DATA)) {
  const md = fs.readFileSync(path.join('Roadmap/content', key + '.md'), 'utf8')
  const m = md.match(/\*\*URL:\*\*\s*`\/domain\/([^`]+)`/)
  if (!m) { targets.push({ key, error: 'no URL header' }); continue }
  const segs = m[1].split('/').filter(Boolean)      // e.g. webdev/withcode/roadmap/frontend
  targets.push({ key, domainSlug: segs[0], pagePath: segs.slice(1) })
}

const domains = await prisma.domain.findMany({
  select: { id: true, slug: true, name: true, pageType: true, status: true },
})
const domBySlug = new Map(domains.map(d => [d.slug, d]))

const rows = []
for (const t of targets) {
  const v = DATA[t.key]
  const steps = v.nodes.length
  const children = v.nodes.reduce((n, x) => n + x.children.length, 0)
  const sheets = v.nodes.filter(x => x.sheet).length +
                 v.nodes.reduce((n, x) => n + x.children.filter(c => c.sheet).length, 0)

  const base = { key: t.key, steps, children, total: steps + children, sheets }
  if (t.error) { rows.push({ ...base, status: 'NO-URL', detail: t.error }); continue }

  const dom = domBySlug.get(t.domainSlug)
  if (!dom) { rows.push({ ...base, status: 'NO-DOMAIN', detail: t.domainSlug }); continue }

  // Walk the page path from __main__ down, so a missing ancestor is named precisely.
  const pages = await prisma.page.findMany({
    where: { domainId: dom.id },
    select: { id: true, slug: true, parentId: true, title: true, contentType: true, status: true },
  })
  /*
    ⚠️ A `direct` domain has ONE `__main__` root and the URL path hangs under it, so
    /domain/devops/roadmap is __main__/roadmap. A `hierarchical` domain has SEVERAL
    section_based roots and the first URL segment IS one of them, so
    /domain/webdev/withcode/roadmap is the root `withcode` then its child `roadmap`.
    Assuming __main__ for both reported 22 false MISSING-PAGE results on the first run.
  */
  let cur, rest
  if (dom.pageType === 'hierarchical') {
    cur = pages.find(p => !p.parentId && p.slug === t.pagePath[0])
    rest = t.pagePath.slice(1)
    if (!cur) {
      rows.push({ ...base, status: 'MISSING-PAGE', domain: dom.slug,
                  detail: `no root section "${t.pagePath[0]}" in /${dom.slug}` })
      continue
    }
  } else {
    cur = pages.find(p => p.slug === '__main__' && !p.parentId)
    rest = t.pagePath
  }

  let missingAt = null
  const walked = []
  for (const seg of rest) {
    const next = pages.find(p => p.parentId === cur?.id && p.slug === seg)
    if (!next) { missingAt = seg; break }
    walked.push(seg)
    cur = next
  }

  if (missingAt) {
    rows.push({ ...base, status: 'MISSING-PAGE', domain: dom.slug,
                detail: `no "${missingAt}" under /${[dom.slug, ...(dom.pageType === 'hierarchical' ? [t.pagePath[0]] : []), ...walked].join('/')}` })
    continue
  }

  const roadmap = await prisma.roadmap.findUnique({
    where: { pageId: cur.id },
    select: { id: true, _count: { select: { nodes: true } } },
  })

  rows.push({
    ...base,
    domain: dom.slug,
    pageId: cur.id,
    pageTitle: cur.title,
    contentType: cur.contentType,
    pageStatus: cur.status,
    hasRoadmap: !!roadmap,
    existingNodes: roadmap?._count.nodes ?? 0,
    status: roadmap && roadmap._count.nodes > 0 ? 'HAS-NODES'
          : cur.contentType !== 'roadmap' ? 'NEEDS-CONVERT'
          : 'READY',
  })
}

// ---- report -------------------------------------------------------------
const order = { 'NO-DOMAIN': 0, 'NO-URL': 1, 'MISSING-PAGE': 2, 'HAS-NODES': 3, 'NEEDS-CONVERT': 4, READY: 5 }
rows.sort((a, b) => (order[a.status] - order[b.status]) || a.key.localeCompare(b.key))

console.log('\n' + '='.repeat(104))
console.log('ROADMAP IMPORT PREFLIGHT — read-only')
console.log('='.repeat(104))
console.log(
  'file'.padEnd(22) + 'domain'.padEnd(18) + 'contentType'.padEnd(18) +
  'pageStatus'.padEnd(12) + 'nodes'.padEnd(7) + 'toWrite'.padEnd(9) + 'verdict')
console.log('-'.repeat(104))
for (const r of rows) {
  console.log(
    r.key.padEnd(22) +
    String(r.domain ?? '—').padEnd(18) +
    String(r.contentType ?? '—').padEnd(18) +
    String(r.pageStatus ?? '—').padEnd(12) +
    String(r.existingNodes ?? '—').padEnd(7) +
    String(r.total).padEnd(9) +
    r.status + (r.detail ? '  ← ' + r.detail : ''))
}

const by = s => rows.filter(r => r.status === s).length
console.log('-'.repeat(104))
console.log(`READY ${by('READY')} · NEEDS-CONVERT ${by('NEEDS-CONVERT')} · HAS-NODES ${by('HAS-NODES')} · ` +
            `MISSING-PAGE ${by('MISSING-PAGE')} · NO-DOMAIN ${by('NO-DOMAIN')}`)
console.log(`total nodes to write: ${rows.reduce((n, r) => n + r.total, 0)} ` +
            `(${rows.reduce((n, r) => n + r.sheets, 0)} with sheets)`)

fs.writeFileSync('scratch/preflight.json', JSON.stringify(rows, null, 2))
console.log('\nfull detail: scratch/preflight.json')
await prisma.$disconnect()
