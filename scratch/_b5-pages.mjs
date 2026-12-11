// Dump every page of the five batch-5 domains with its parent path, so trees
// and sheet links reference slugs that actually exist and are PUBLISHED.
import { PrismaClient } from '../src/generated/prisma/index.js'
const p = new PrismaClient()
const WANT = ['videoediting','animation','vfx','videography','youtuber']
for (const slug of WANT) {
  const d = await p.domain.findFirst({ where:{ slug }, select:{ id:true, slug:true, name:true, pageType:true } })
  if (!d) { console.log('MISSING DOMAIN', slug); continue }
  const pages = await p.page.findMany({
    where:{ domainId:d.id },
    select:{ id:true, slug:true, title:true, status:true, parentId:true, contentType:true, order:true },
    orderBy:{ order:'asc' }
  })
  const byId = new Map(pages.map(x=>[x.id,x]))
  const path = x => { const seg=[]; let c=x; while(c){ seg.unshift(c.slug); c = c.parentId?byId.get(c.parentId):null } return seg.join('/') }
  console.log(`\n===== ${d.name} (${d.slug}) · ${d.pageType} · ${pages.length} pages =====`)
  for (const x of pages) {
    if (x.status !== 'PUBLISHED') continue
    console.log(`${path(x).padEnd(46)} ${x.contentType.padEnd(16)} ${x.title}`)
  }
  const un = pages.filter(x=>x.status!=='PUBLISHED')
  if (un.length) console.log(`  [not published: ${un.map(x=>x.slug+':'+x.status).join(', ')}]`)
}
await p.$disconnect()
