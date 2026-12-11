import { PrismaClient } from '../src/generated/prisma/index.js'
const p = new PrismaClient()
for (const slug of ['photography','podcasting']) {
  const d = await p.domain.findFirst({ where:{slug}, select:{id:true} })
  const pages = await p.page.findMany({ where:{domainId:d.id},
    select:{id:true,slug:true,parentId:true,status:true,title:true} })
  const byId = Object.fromEntries(pages.map(x=>[x.id,x]))
  const path = x => { const s=[]; let c=x; while(c){ if(c.slug!=='__main__') s.unshift(c.slug); c=c.parentId?byId[c.parentId]:null } return s.join('/') }
  console.log('=== '+slug+' ===')
  for (const x of pages) {
    if (/consultation|sellprints|sellstock|sellcourses|monetiz|monetis|prints|stock/i.test(x.slug))
      console.log('  /'+slug+'/'+path(x), '['+x.status+']', x.title)
  }
}
await p.$disconnect()
