// List published pages for one batch-3 domain, as real URLs.
import { PrismaClient } from '../src/generated/prisma/index.js'
const p = new PrismaClient()
const slug = process.argv[2]
const d = await p.domain.findFirst({ where:{slug}, select:{id:true,slug:true,name:true} })
console.log(`### ${d.name} (${d.slug})`)
const pages = await p.page.findMany({
  where:{ domainId: d.id },
  select:{ id:true, slug:true, title:true, parentId:true, status:true, contentType:true },
  orderBy:{ slug:'asc' }
})
const byId = Object.fromEntries(pages.map(x=>[x.id,x]))
const urlOf = (pg)=>{ const parts=[]; let c=pg
  while(c){ if(c.slug!=='__main__') parts.unshift(c.slug); c=c.parentId?byId[c.parentId]:null }
  return '/'+d.slug+'/'+parts.join('/') }
for (const pg of pages) console.log([pg.status.padEnd(9), urlOf(pg), '|', pg.title].join(' '))
await p.$disconnect()
