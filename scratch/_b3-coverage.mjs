// For each batch-3 domain, how many published pages are conceptual (rich_text /
// section_based) versus tool directories (table)? Roadmap sheets link out to pages;
// a domain that is all tool tables can still be linked, but every link lands on a
// tool list rather than an explanation. Report the shape so the risk is visible.
import { PrismaClient } from '../src/generated/prisma/index.js'
const p = new PrismaClient()
for (const slug of ['digitalmarketing','socialmediamarketing','smm','affiliatemarketing','emailmarketing']) {
  const d = await p.domain.findFirst({ where:{slug}, select:{id:true} })
  const pages = await p.page.findMany({
    where:{ domainId:d.id, status:'PUBLISHED' }, select:{ contentType:true }
  })
  const n = pages.length
  const tbl = pages.filter(x=>x.contentType==='table').length
  const rt  = pages.filter(x=>x.contentType==='rich_text').length
  console.log(`${slug.padEnd(22)} published=${String(n).padStart(3)}  table=${String(tbl).padStart(3)}  rich_text=${String(rt).padStart(2)}  (${Math.round(tbl/n*100)}% tool tables)`)
}
await p.$disconnect()
