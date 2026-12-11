// Every <a href> inside gdesign's sheets must resolve to a PUBLISHED page.
// Checked against the live DB before import, not after.
import { PrismaClient } from '../src/generated/prisma/index.js'
import fs from 'node:fs'
const p = new PrismaClient()
const v = JSON.parse(fs.readFileSync('scratch/roadmap-data.json','utf8')).gdesign
const d = await p.domain.findFirst({ where:{slug:'gdesign'}, select:{id:true} })
const pages = await p.page.findMany({ where:{domainId:d.id},
  select:{id:true,slug:true,parentId:true,status:true} })
const byId = Object.fromEntries(pages.map(x=>[x.id,x]))
const live = new Map()
for (const pg of pages) {
  const s=[]; let c=pg
  while(c){ if(c.slug!=='__main__') s.unshift(c.slug); c=c.parentId?byId[c.parentId]:null }
  live.set('/domain/gdesign/'+s.join('/'), pg.status)
}
let n=0, bad=0
const all = [...v.nodes, ...v.nodes.flatMap(x=>x.children)]
for (const node of all) {
  for (const m of (node.sheet||'').matchAll(/<a href="([^"]+)"/g)) {
    n++
    const st = live.get(m[1])
    if (!st) { console.log('MISSING ', m[1], ' in', node.title||node.label); bad++ }
    else if (st!=='PUBLISHED') { console.log(st, m[1]); bad++ }
  }
}
console.log(`\nsheet links: ${n} · problems: ${bad}`)
await p.$disconnect()
