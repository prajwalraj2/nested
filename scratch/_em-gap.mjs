// Email Marketing is the smallest batch-3 domain. Check whether the core operational
// topics an email roadmap needs have ANY page to link to — in emailmarketing, or in
// digitalmarketing (which also carries email tooling).
import { PrismaClient } from '../src/generated/prisma/index.js'
const p = new PrismaClient()
const need = ['deliverab','segment','automation','listbuild','list-build','testing','abtest',
              'analytics','template','subject','copywrit','compliance','gdpr','spam','warmup']
for (const slug of ['emailmarketing','digitalmarketing']) {
  const d = await p.domain.findFirst({ where:{slug}, select:{id:true} })
  const pages = await p.page.findMany({
    where:{ domainId:d.id, status:'PUBLISHED' }, select:{ slug:true, title:true }
  })
  console.log(`\n=== ${slug}: ${pages.length} published ===`)
  for (const n of need) {
    const hit = pages.filter(x => (x.slug+x.title).toLowerCase().includes(n))
    console.log(`  ${n.padEnd(12)} ${hit.length ? hit.map(h=>h.slug).join(', ') : '— none —'}`)
  }
}
await p.$disconnect()
