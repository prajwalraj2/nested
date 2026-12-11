// Resolve cross-domain links. These are forward references to roadmaps we have
// drafted but not yet imported, so UPCOMING is expected, not an error.
import { PrismaClient } from '../src/generated/prisma/index.js'
const p = new PrismaClient()
for (const url of ['/domain/logodesigning/roadmap','/domain/uiux/roadmap']) {
  const [,,domSlug,...rest] = url.split('/')
  const d = await p.domain.findFirst({ where:{slug:domSlug}, select:{id:true,pageType:true} })
  if (!d) { console.log(url, '→ NO DOMAIN'); continue }
  const pages = await p.page.findMany({ where:{domainId:d.id},
    select:{id:true,slug:true,parentId:true,status:true,contentType:true} })
  const byId = Object.fromEntries(pages.map(x=>[x.id,x]))
  const hit = pages.find(pg => {
    const s=[]; let c=pg
    while(c){ if(c.slug!=='__main__') s.unshift(c.slug); c=c.parentId?byId[c.parentId]:null }
    return s.join('/') === rest.join('/')
  })
  console.log(url, '→', hit ? `EXISTS [${hit.contentType}/${hit.status}]` : 'NOT FOUND')
}
await p.$disconnect()
