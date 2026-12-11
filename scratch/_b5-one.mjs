import { PrismaClient } from '../src/generated/prisma/index.js'
const p = new PrismaClient()
const d = await p.domain.findFirst({ where:{slug:process.argv[2]}, select:{id:true} })
const pages = await p.page.findMany({ where:{domainId:d.id}, select:{slug:true,title:true,status:true} , orderBy:{slug:'asc'}})
for (const x of pages) if (x.status==='PUBLISHED') console.log(x.slug)
await p.$disconnect()
