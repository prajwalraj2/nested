// Verify every <a href> inside drafted batch-3 sheets points at a PUBLISHED page,
// and was actually offered by that step's tree arrow (catches invented paths).
// Covers all five batch-3 domains in one pass.
import { PrismaClient } from '../src/generated/prisma/index.js'
import fs from 'node:fs'
const p = new PrismaClient()

const SLUGS = ['digitalmarketing','socialmediamarketing','smm','affiliatemarketing','emailmarketing']
const live = new Map()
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
const planned = /^\/(digitalmarketing|socialmediamarketing|smm|affiliatemarketing|emailmarketing)\/roadmap(\/|$)/
const rx = new RegExp('/(' + SLUGS.join('|') + ')/[a-z0-9\-/]+', 'g')

let total=0, bad=0
for (const f of process.argv.slice(2)) {
  const txt = fs.readFileSync(f,'utf8')
  const i = txt.indexOf('## SHEET CONTENT')
  if (i < 0) { console.log('no sheet section: '+f); continue }
  const name = f.split(/[\/]/).pop()
  const treeLinks = new Set([...txt.slice(0,i).matchAll(rx)].map(m=>m[0]))

  for (const m of txt.slice(i).matchAll(/<a href="([^"]+)"/g)) {
    total++
    const href = m[1]
    const path = href.replace(/^\/domain/,'')
    if (planned.test(path)) continue
    const st = live.get(path)
    if (!st)                  { console.log(`MISSING   ${name} ${href}`); bad++ }
    else if (st!=='PUBLISHED'){ console.log(`${st.padEnd(9)} ${name} ${href}`); bad++ }
    else if (!treeLinks.has(path)) { console.log(`NOTINTREE ${name} ${href}`); bad++ }
  }
}
console.log(`\nsheet links checked: ${total} · problems: ${bad}`)
await p.$disconnect()
