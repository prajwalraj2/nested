// Verify every /cybersecurity/... link in the given markdown files against the live DB.
// Flags: page missing, page present but UPCOMING (would link into a placeholder).
import { PrismaClient } from '../src/generated/prisma/index.js'
import fs from 'node:fs'
const p = new PrismaClient()

const dom = await p.domain.findFirst({ where:{slug:'cybersecurity'}, select:{id:true,slug:true} })
const pages = await p.page.findMany({
  where:{ domainId: dom.id }, select:{ id:true, slug:true, parentId:true, status:true }
})
const byId = Object.fromEntries(pages.map(x=>[x.id,x]))
const urlOf = (pg)=>{ const parts=[]; let c=pg
  while(c){ if(c.slug!=='__main__') parts.unshift(c.slug); c=c.parentId?byId[c.parentId]:null }
  return '/'+dom.slug+'/'+parts.join('/') }
const live = new Map(pages.map(pg=>[urlOf(pg), pg.status]))

// The two role roadmaps don't exist yet; links between them are forward references.
const planned = new Set(['/cybersecurity/roadmap/redteam','/cybersecurity/roadmap/blueteam'])

let total=0, bad=0
for (const f of process.argv.slice(2)) {
  const txt = fs.readFileSync(f,'utf8')
  const name = f.split(/[\/]/).pop()
  const seen = new Set()
  for (const m of txt.matchAll(/\/cybersecurity\/[a-z0-9\-\/]+/g)) {
    const l = m[0]
    if (seen.has(l)) continue; seen.add(l); total++
    if (planned.has(l)) continue
    const st = live.get(l)
    if (!st)                  { console.log(`MISSING  ${name} ${l}`); bad++ }
    else if (st!=='PUBLISHED'){ console.log(`${st.padEnd(8)} ${name} ${l}`); bad++ }
  }
}
console.log(`\nchecked ${total} distinct links · problems: ${bad}`)
await p.$disconnect()
