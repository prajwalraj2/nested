// What exists right now in the two tables this script touches, site-wide.
import { PrismaClient } from '../src/generated/prisma/index.js'
const p = new PrismaClient()
const roadmaps = await p.roadmap.count()
const nodes = await p.roadmapNode.count()
const pages = await p.page.count()
const domains = await p.domain.count()
console.log('SITE-WIDE, RIGHT NOW:')
console.log('  Domain rows      :', domains)
console.log('  Page rows        :', pages)
console.log('  Roadmap rows     :', roadmaps, roadmaps === 0 ? '  <- none exist anywhere yet' : '')
console.log('  RoadmapNode rows :', nodes, nodes === 0 ? '  <- none exist anywhere yet' : '')

// Any roadmap-type pages already live?
const rmPages = await p.page.findMany({
  where:{ contentType:'roadmap' },
  select:{ slug:true, status:true, domain:{select:{slug:true}}, roadmap:{select:{id:true}} }
})
console.log('\nPages with contentType="roadmap":', rmPages.length)
for (const x of rmPages) console.log(`  /${x.domain.slug}/${x.slug}  [${x.status}]  roadmapRow=${x.roadmap?'YES':'no'}`)
await p.$disconnect()
