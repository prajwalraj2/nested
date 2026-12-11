// Inspect the roadmap parent page for datascience and any children under it,
// to confirm the URL shape the four role roadmaps will sit at.
import { PrismaClient } from '../src/generated/prisma/index.js'
const p = new PrismaClient()
const rm = await p.page.findFirst({
  where: { slug: 'roadmap', domain: { slug: 'datascience' } },
  select: { id:true, slug:true, title:true, status:true, contentType:true, parentId:true,
            subPages: { select: { slug:true, title:true, status:true, contentType:true } } }
})
console.log(JSON.stringify(rm, null, 2))

// For comparison: how an already-migrated domain lays its roadmap children out.
for (const dom of ['webdev','appdev','gamedev']) {
  const r = await p.page.findFirst({
    where: { slug: 'roadmap', domain: { slug: dom } },
    select: { slug:true, status:true, parent:{select:{slug:true}},
              subPages:{ select:{ slug:true, status:true } } }
  })
  console.log(dom, '→', JSON.stringify(r))
}
await p.$disconnect()
