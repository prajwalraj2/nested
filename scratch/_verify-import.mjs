// Read back what was written and check it against the source markdown.
// Independent of the importer: re-reads from the DB, re-reads the JSON, compares.
import { PrismaClient } from '../src/generated/prisma/index.js'
import fs from 'node:fs'
const p = new PrismaClient()
const key = process.argv[2]
const src = JSON.parse(fs.readFileSync('scratch/roadmap-data.json','utf8'))[key]

console.log('SITE-WIDE: Roadmap rows =', await p.roadmap.count(),
            '| RoadmapNode rows =', await p.roadmapNode.count())
console.log('Page rows =', await p.page.count(), '| Domain rows =', await p.domain.count(), '(unchanged: 3451 / 36)\n')

const rm = await p.roadmap.findFirst({
  where:{ page:{ domain:{ slug:'gdesign' }, slug:'roadmap' } },
  select:{ id:true, title:true, settings:true, updatedAt:true,
    page:{ select:{ title:true, status:true, contentType:true } },
    nodes:{ select:{ id:true,title:true,slug:true,parentId:true,order:true,
      branchFrom:true,connector:true,badges:true,htmlContent:true,plainText:true,
      recommended:true,icon:true } } }
})
console.log('Roadmap.title :', rm.title)
console.log('Page          :', rm.page.title, `[${rm.page.contentType}/${rm.page.status}]`)
console.log('nodes         :', rm.nodes.length)

const steps = rm.nodes.filter(n=>!n.parentId).sort((a,b)=>a.order-b.order)
const kids  = rm.nodes.filter(n=>n.parentId)
console.log(`steps=${steps.length} children=${kids.length}`)

// --- correctness checks ---
let bad = 0
const fail = (m) => { console.log('  FAIL:', m); bad++ }

if (steps.length !== src.nodes.length) fail(`step count ${steps.length} != source ${src.nodes.length}`)
steps.forEach((n,i) => {
  const s = src.nodes[i]
  if (n.title !== s.title) fail(`step ${i+1} title "${n.title}" != "${s.title}"`)
  if (n.order !== i) fail(`step ${i+1} order is ${n.order}`)
  const wantConn = s.connector==='group' ? 'group' : 'branch'
  const wantFrom = s.connector==='right' ? 'right' : 'bottom'
  if (n.connector !== wantConn) fail(`step ${i+1} connector ${n.connector} != ${wantConn}`)
  if (n.branchFrom !== wantFrom) fail(`step ${i+1} branchFrom ${n.branchFrom} != ${wantFrom}`)
  const wantBadges = s.badge ? [s.badge] : []
  if (JSON.stringify(n.badges) !== JSON.stringify(wantBadges)) fail(`step ${i+1} badges ${JSON.stringify(n.badges)}`)
  // sheet fidelity: stored verbatim
  if ((s.sheet||null) !== (n.htmlContent||null)) fail(`step ${i+1} htmlContent differs from source`)
  if (n.htmlContent && !n.plainText) fail(`step ${i+1} has html but NO plainText`)
  if (!n.htmlContent && n.plainText) fail(`step ${i+1} has plainText but no html`)
  const srcKids = s.children
  const dbKids = kids.filter(k=>k.parentId===n.id).sort((a,b)=>a.order-b.order)
  if (dbKids.length !== srcKids.length) fail(`step ${i+1} children ${dbKids.length} != ${srcKids.length}`)
  dbKids.forEach((k,j)=>{ if (k.title !== srcKids[j].label) fail(`child ${i+1}${String.fromCharCode(97+j)} title mismatch`) })
})
// slug uniqueness within the roadmap
const slugs = rm.nodes.map(n=>n.slug)
if (new Set(slugs).size !== slugs.length) fail('duplicate slugs within roadmap')
// no node orphaned
for (const k of kids) if (!rm.nodes.some(n=>n.id===k.parentId)) fail(`orphan: ${k.title}`)

console.log(bad ? `\n${bad} PROBLEM(S)` : '\nALL CHECKS PASSED')
console.log('\nsample plainText (step 1):', (steps[0].plainText||'').slice(0,120)+'...')
await p.$disconnect()
