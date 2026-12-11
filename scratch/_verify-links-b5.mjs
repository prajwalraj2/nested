// Verify links in batch-4 roadmap files against the live DB.
// Covers all five batch-4 domains, including gen-ai's hierarchical shape.
import { PrismaClient } from '../src/generated/prisma/index.js'
import fs from 'node:fs'
const p = new PrismaClient()

const SLUGS = ['videoediting','animation','vfx','videography','youtuber']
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
// Roadmap pages don't exist in any batch-4 domain yet — all are forward refs.
const planned = /\/roadmap(\/|$)/
const rx = new RegExp('/(' + SLUGS.join('|') + ')/[a-z0-9\-/]+', 'g')

// Second arg mode: 'sheets' restricts to the SHEET CONTENT section and checks the
// /domain prefix plus that each link was offered by the step's own tree arrow.
const sheetMode = process.argv.includes('--sheets')
let total=0, bad=0
for (const f of process.argv.slice(2).filter(x=>!x.startsWith('--'))) {
  const txt = fs.readFileSync(f,'utf8')
  const name = f.split(/[\/]/).pop()
  const i = txt.indexOf('## SHEET CONTENT')
  if (sheetMode) {
    if (i<0) { console.log('no sheet section: '+name); continue }
    const treeLinks = new Set([...txt.slice(0,i).matchAll(rx)].map(m=>m[0]))
    for (const m of txt.slice(i).matchAll(/<a href="([^"]+)"/g)) {
      total++
      const href=m[1], path=href.replace(/^\/domain/,'')
      if (planned.test(path)) continue
      const st = live.get(path)
      if (!st)                  { console.log(`MISSING   ${name} ${href}`); bad++ }
      else if (st!=='PUBLISHED'){ console.log(`${st.padEnd(9)} ${name} ${href}`); bad++ }
      else if (!treeLinks.has(path)) { console.log(`NOTINTREE ${name} ${href}`); bad++ }
    }
  } else {
    const scope = i<0 ? txt : txt.slice(0,i)
    const seen = new Set()
    for (const m of scope.matchAll(rx)) {
      const l=m[0]
      if (seen.has(l)) continue; seen.add(l); total++
      if (planned.test(l)) continue
      const st = live.get(l)
      if (!st)                  { console.log(`MISSING  ${name} ${l}`); bad++ }
      else if (st!=='PUBLISHED'){ console.log(`${st.padEnd(8)} ${name} ${l}`); bad++ }
    }
  }
}
console.log(`\n${sheetMode?'sheet':'tree'} links checked: ${total} · problems: ${bad}`)
await p.$disconnect()
