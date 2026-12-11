// Find the cybersecurity domain (slug unknown) and list its published pages.
import { PrismaClient } from '../src/generated/prisma/index.js'
const p = new PrismaClient()
const doms = await p.domain.findMany({ select:{ id:true, slug:true, name:true, pageType:true } })
const hit = doms.filter(d => /cyber|hack|security/i.test(d.slug + d.name))
console.log('candidate domains:', JSON.stringify(hit))
for (const d of hit) {
  const pages = await p.page.findMany({
    where:{ domainId: d.id },
    select:{ id:true, slug:true, title:true, parentId:true, status:true, contentType:true },
    orderBy:{ slug:'asc' }
  })
  const byId = Object.fromEntries(pages.map(x=>[x.id,x]))
  const urlOf = (pg)=>{ const parts=[]; let c=pg
    while(c){ if(c.slug!=='__main__') parts.unshift(c.slug); c=c.parentId?byId[c.parentId]:null }
    return '/'+d.slug+'/'+parts.join('/') }
  console.log(`\n=== ${d.slug} (${d.pageType}) — ${pages.length} pages ===`)
  for (const pg of pages) console.log([pg.status.padEnd(9), pg.contentType.padEnd(16), urlOf(pg), '|', pg.title].join(' '))
}
await p.$disconnect()
