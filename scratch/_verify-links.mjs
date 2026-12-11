// Verify every /datascience/... link found in the given markdown files against the live DB.
// Flags three failure modes: the page does not exist, it exists but is UPCOMING (would
// render as a link into a placeholder), or the path is not reachable at that URL.
import { PrismaClient } from '../src/generated/prisma/index.js'
import fs from 'node:fs'
const p = new PrismaClient()

const dom = await p.domain.findFirst({ where:{slug:'datascience'}, select:{id:true,slug:true} })
const pages = await p.page.findMany({
  where:{ domainId: dom.id }, select:{ id:true, slug:true, parentId:true, status:true }
})
const byId = Object.fromEntries(pages.map(x=>[x.id,x]))
const urlOf = (pg) => {
  const parts=[]; let cur=pg
  while(cur){ if(cur.slug!=='__main__') parts.unshift(cur.slug); cur=cur.parentId?byId[cur.parentId]:null }
  return '/'+dom.slug+'/'+parts.join('/')
}
const live = new Map()                       // url -> status
for (const pg of pages) live.set(urlOf(pg), pg.status)

// Roadmap sub-pages don't exist yet; links between the four roles are forward references.
const planned = new Set([
  '/datascience/roadmap/dataanalyst','/datascience/roadmap/dataengineer',
  '/datascience/roadmap/datascientist','/datascience/roadmap/mlengineer'
])

let total=0, bad=0
for (const f of process.argv.slice(2)) {
  const txt = fs.readFileSync(f,'utf8')
  const links = [...txt.matchAll(/\/datascience\/[a-z0-9\-\/]+/g)].map(m=>m[0])
  const seen = new Set()
  for (const l of links) {
    if (seen.has(l)) continue; seen.add(l); total++
    if (planned.has(l)) continue                       // forward ref, fine
    const st = live.get(l)
    if (!st)                 { console.log(`MISSING  ${f}  ${l}`); bad++ }
    else if (st!=='PUBLISHED'){ console.log(`${st.padEnd(8)} ${f}  ${l}`); bad++ }
  }
}
console.log(`\nchecked ${total} distinct links · problems: ${bad}`)
await p.$disconnect()
