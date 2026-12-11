// What do the blocked domains ACTUALLY look like? The plan's URLs were written
// before these pages existed; this shows the real tree so the user decides
// against reality, not against an assumption.
import { PrismaClient } from '../src/generated/prisma/index.js'
const p = new PrismaClient()
for (const slug of ['webdev','appdev','datascience','cybersecurity','digitalmarketing','uiux','gen-ai','devops','aimldl','arvr','blockchain']) {
  const d = await p.domain.findFirst({ where:{slug}, select:{id:true,name:true,pageType:true} })
  if (!d) { console.log('MISSING DOMAIN', slug); continue }
  const pages = await p.page.findMany({ where:{domainId:d.id},
    select:{id:true,slug:true,title:true,parentId:true,contentType:true,status:true,order:true},
    orderBy:{order:'asc'} })
  const byId = Object.fromEntries(pages.map(x=>[x.id,x]))
  const depth = x => { let n=0,c=x; while(c.parentId){ n++; c=byId[c.parentId] } return n }
  console.log(`\n===== ${slug} (${d.pageType}) — ${pages.length} pages =====`)
  // Show only the top 2 levels: that's where roadmap structure lives.
  for (const x of pages) {
    const dep = depth(x)
    if (dep > 2) continue
    if (dep === 2 && !/roadmap|withcode|android|ios|cross|code|nocode/i.test(x.slug)) continue
    console.log('  '.repeat(dep) + `${x.slug}  [${x.contentType}/${x.status}]  ${x.title}`)
  }
}
await p.$disconnect()
