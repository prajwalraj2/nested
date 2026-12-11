// Identify the five batch-3 domains and report size + roadmap page shape for each.
import { PrismaClient } from '../src/generated/prisma/index.js'
const p = new PrismaClient()
const doms = await p.domain.findMany({ select:{ id:true, slug:true, name:true, pageType:true } })
const want = /market|social|affiliate|email|seo|advertis/i
for (const d of doms.filter(x => want.test(x.slug + x.name))) {
  const pages = await p.page.findMany({
    where:{ domainId: d.id }, select:{ slug:true, status:true, parentId:true }
  })
  const pub = pages.filter(x => x.status === 'PUBLISHED').length
  const rm  = pages.find(x => x.slug === 'roadmap')
  console.log(`${d.slug.padEnd(22)} ${d.pageType.padEnd(13)} pages=${String(pages.length).padStart(3)} published=${String(pub).padStart(3)} roadmapPage=${rm ? rm.status : 'NONE'}`)
}
await p.$disconnect()
