// Everything about gdesign's roadmap page, before touching anything. READ ONLY.
import { PrismaClient } from '../src/generated/prisma/index.js'
const p = new PrismaClient()
const d = await p.domain.findFirst({ where:{slug:'gdesign'},
  select:{id:true,name:true,slug:true,pageType:true,status:true} })
console.log('DOMAIN:', JSON.stringify(d, null, 2))

const pages = await p.page.findMany({ where:{domainId:d.id},
  select:{id:true,slug:true,title:true,parentId:true,contentType:true,status:true,order:true,description:true} })
const byId = Object.fromEntries(pages.map(x=>[x.id,x]))
const path = x => { const s=[]; let c=x; while(c){ s.unshift(c.slug); c=c.parentId?byId[c.parentId]:null } return s.join('/') }

const rm = pages.find(x=>x.slug==='roadmap')
console.log('\nROADMAP PAGE:')
console.log(JSON.stringify({ ...rm, fullPath: rm?path(rm):null }, null, 2))

if (rm) {
  const r = await p.roadmap.findUnique({ where:{pageId:rm.id},
    select:{id:true,title:true,_count:{select:{nodes:true}}} })
  console.log('\nROADMAP ROW:', r ? JSON.stringify(r) : 'NONE — would be created')
}
console.log('\nTotal pages in domain:', pages.length,
            '| published:', pages.filter(x=>x.status==='PUBLISHED').length)
await p.$disconnect()
