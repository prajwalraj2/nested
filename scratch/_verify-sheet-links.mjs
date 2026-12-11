// Verify every <a href> inside drafted sheets points at a PUBLISHED page.
// Sheets use the /domain/datascience/... prefix; the DB paths have no /domain,
// so we strip it before looking up. Also confirms each sheet link was actually
// offered by that step's tree arrow (no invented paths).
import { PrismaClient } from '../src/generated/prisma/index.js'
import fs from 'node:fs'
const p = new PrismaClient()

const dom = await p.domain.findFirst({ where:{slug:'datascience'}, select:{id:true,slug:true} })
const pages = await p.page.findMany({
  where:{ domainId: dom.id }, select:{ id:true, slug:true, parentId:true, status:true }
})
const byId = Object.fromEntries(pages.map(x=>[x.id,x]))
const urlOf = (pg) => { const parts=[]; let c=pg
  while(c){ if(c.slug!=='__main__') parts.unshift(c.slug); c=c.parentId?byId[c.parentId]:null }
  return '/'+dom.slug+'/'+parts.join('/') }
const live = new Map(pages.map(pg=>[urlOf(pg), pg.status]))

const planned = new Set(['/datascience/roadmap/dataanalyst','/datascience/roadmap/dataengineer',
  '/datascience/roadmap/datascientist','/datascience/roadmap/mlengineer'])

let total=0, bad=0
for (const f of process.argv.slice(2)) {
  const txt = fs.readFileSync(f,'utf8')
  const i = txt.indexOf('## SHEET CONTENT')
  if (i < 0) { console.log('no sheet section: '+f); continue }
  const name = f.split(/[\/]/).pop()

  // Collect the paths the tree offers, so we can catch invented ones.
  const treeLinks = new Set([...txt.slice(0,i).matchAll(/\/datascience\/[a-z0-9\-\/]+/g)].map(m=>m[0]))

  for (const m of txt.slice(i).matchAll(/<a href="([^"]+)"/g)) {
    total++
    const href = m[1]
    const path = href.replace(/^\/domain/,'')
    if (planned.has(path)) continue
    const st = live.get(path)
    if (!st)                  { console.log(`MISSING   ${name} ${href}`); bad++ }
    else if (st!=='PUBLISHED'){ console.log(`${st.padEnd(9)} ${name} ${href}`); bad++ }
    else if (!treeLinks.has(path)) { console.log(`NOTINTREE ${name} ${href}`); bad++ }
  }
}
console.log(`\nsheet links checked: ${total} · problems: ${bad}`)
await p.$disconnect()
