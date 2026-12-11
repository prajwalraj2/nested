// Show ONLY the root-level pages (parentId = null) of each blocked domain, plus
// whether any 'roadmap' page exists anywhere in the domain. My preflight assumed
// a single __main__ root; hierarchical domains have several section_based roots.
import { PrismaClient } from '../src/generated/prisma/index.js'
const p = new PrismaClient()
for (const slug of ['webdev','appdev','datascience','cybersecurity','digitalmarketing','uiux','gen-ai','devops','aimldl','arvr','blockchain']) {
  const d = await p.domain.findFirst({ where:{slug}, select:{id:true,pageType:true} })
  const pages = await p.page.findMany({ where:{domainId:d.id},
    select:{id:true,slug:true,title:true,parentId:true,contentType:true,status:true} })
  const roots = pages.filter(x=>!x.parentId)
  const rm = pages.filter(x=>/roadmap/i.test(x.slug))
  const byId = Object.fromEntries(pages.map(x=>[x.id,x]))
  const path = x => { const s=[]; let c=x; while(c){ s.unshift(c.slug); c=c.parentId?byId[c.parentId]:null } return s.join('/') }
  console.log(`\n== ${slug} (${d.pageType}) ==`)
  console.log('  ROOTS: ' + roots.map(r=>`${r.slug}[${r.contentType}]`).join('  '))
  console.log('  roadmap pages: ' + (rm.length ? rm.map(r=>`${path(r)}[${r.contentType}/${r.status}]`).join('  ') : 'NONE'))
}
await p.$disconnect()
