// Print every emailmarketing page with its content type, so we can judge whether any
// existing page could serve as the link target for a conceptual roadmap step.
import { PrismaClient } from '../src/generated/prisma/index.js'
const p = new PrismaClient()
const d = await p.domain.findFirst({ where:{slug:'emailmarketing'}, select:{id:true} })
const pages = await p.page.findMany({
  where:{ domainId:d.id, status:'PUBLISHED' },
  select:{ slug:true, title:true, contentType:true }, orderBy:{ contentType:'asc' }
})
const by = {}
for (const x of pages) (by[x.contentType] ||= []).push(x.slug)
for (const k of Object.keys(by)) console.log(`${k} (${by[k].length}): ${by[k].join(' · ')}`)
await p.$disconnect()
