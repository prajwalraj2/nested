// List every published page under the Data Science domain so every link we author
// can be verified against something that actually exists and is live.
import { PrismaClient } from '../src/generated/prisma/index.js'
const p = new PrismaClient()
const d = await p.domain.findFirst({
  where: { slug: 'datascience' },
  select: { id:true, slug:true, name:true, pageType:true }
})
console.log('DOMAIN:', JSON.stringify(d))
if (d) {
  const pages = await p.page.findMany({
    where: { domainId: d.id },
    select: { id:true, slug:true, title:true, parentId:true, status:true, contentType:true },
    orderBy: { slug: 'asc' }
  })
  // Build slug paths by walking parentId up to the root, so we can print real URLs.
  const byId = Object.fromEntries(pages.map(x => [x.id, x]))
  const path = (pg) => {
    const parts = []
    let cur = pg
    while (cur) { if (cur.slug !== '__main__') parts.unshift(cur.slug); cur = cur.parentId ? byId[cur.parentId] : null }
    return '/' + d.slug + '/' + parts.join('/')
  }
  console.log('count:', pages.length)
  for (const pg of pages) {
    console.log([pg.status.padEnd(9), pg.contentType.padEnd(14), path(pg), '|', pg.title].join(' '))
  }
}
await p.$disconnect()
