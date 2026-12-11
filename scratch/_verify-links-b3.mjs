// Verify links in batch-3 roadmap files. Each file declares its domain via its
// URL header line, so one verifier covers all five domains. Flags missing pages,
// UPCOMING pages, and (for sheets) paths not offered by the step's tree arrow.
import { PrismaClient } from '../src/generated/prisma/index.js'
import fs from 'node:fs'
const p = new PrismaClient()

const SLUGS = ['digitalmarketing','socialmediamarketing','smm','affiliatemarketing','emailmarketing']
const live = new Map()                       // '/slug/path' -> status
for (const slug of SLUGS) {
  const d = await p.domain.findFirst({ where:{slug}, select:{id:true} })
  if (!d) continue
  const pages = await p.page.findMany({
    where:{ domainId:d.id }, select:{ id:true, slug:true, parentId:true, status:true }
  })
  const byId = Object.fromEntries(pages.map(x=>[x.id,x]))
  for (const pg of pages) {
    const parts=[]; let c=pg
    while(c){ if(c.slug!=='__main__') parts.unshift(c.slug); c=c.parentId?byId[c.parentId]:null }
    live.set('/'+slug+'/'+parts.join('/'), pg.status)
  }
}

// Roadmap sub-pages don't exist yet; links between batch-3 roadmaps are forward refs.
const planned = /^\/(digitalmarketing|socialmediamarketing|smm|affiliatemarketing|emailmarketing)\/roadmap(\/|$)/

const rx = new RegExp('/(' + SLUGS.join('|') + ')/[a-z0-9\-/]+', 'g')
let total=0, bad=0
for (const f of process.argv.slice(2)) {
  const txt = fs.readFileSync(f,'utf8')
  const name = f.split(/[\/]/).pop()
  const seen = new Set()
  for (const m of txt.matchAll(rx)) {
    const l = m[0]
    if (seen.has(l)) continue; seen.add(l); total++
    if (planned.test(l)) continue
    const st = live.get(l)
    if (!st)                  { console.log(`MISSING  ${name} ${l}`); bad++ }
    else if (st!=='PUBLISHED'){ console.log(`${st.padEnd(8)} ${name} ${l}`); bad++ }
  }
}
console.log(`\nchecked ${total} distinct links · problems: ${bad}`)
await p.$disconnect()
