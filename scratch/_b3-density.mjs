// The real question: can each roadmap's ~23 steps each find 1-3 topic-specific pages?
// Proxy: count published pages that are NOT generic community/career furniture.
// Those generic ones serve 2-3 steps at most (getting hired, communities); the rest
// of the tree needs subject pages.
import { PrismaClient } from '../src/generated/prisma/index.js'
const p = new PrismaClient()
const GENERIC = /youtube|ytube|subreddit|discord|facebookgroup|linkedingroup|slackgroup|slackcommunities|podcast|newsletter|^blogs|courses|experts|networking|designevents|events|internship|jobboard|jobroles|resume|interview|freelanceplatform|xaccount|instagram|mobileapp|chromeext|books|forums|onlineforums|portfoliobuilding|personalbranding|questionaries|contract|invoice|clientquestionnaire|niches|opensource|hackathon/i

for (const [slug, roadmaps] of [['digitalmarketing',3],['socialmediamarketing',1],['smm',1],['affiliatemarketing',1],['emailmarketing',1]]) {
  const d = await p.domain.findFirst({ where:{slug}, select:{id:true} })
  const pages = await p.page.findMany({
    where:{ domainId:d.id, status:'PUBLISHED' }, select:{ slug:true }
  })
  const subject = pages.filter(x => !GENERIC.test(x.slug)).length
  const stepsNeeded = roadmaps * 23
  console.log(`${slug.padEnd(22)} roadmaps=${roadmaps}  subjectPages=${String(subject).padStart(3)}  stepsToFill=${String(stepsNeeded).padStart(3)}  ratio=${(subject/stepsNeeded).toFixed(2)} pages/step`)
}
console.log('\nFor comparison — domains already authored:')
for (const [slug, roadmaps] of [['datascience',4],['cybersecurity',2],['appdev',3]]) {
  const d = await p.domain.findFirst({ where:{slug}, select:{id:true} })
  const pages = await p.page.findMany({
    where:{ domainId:d.id, status:'PUBLISHED' }, select:{ slug:true }
  })
  const subject = pages.filter(x => !GENERIC.test(x.slug)).length
  console.log(`${slug.padEnd(22)} roadmaps=${roadmaps}  subjectPages=${String(subject).padStart(3)}  stepsToFill=${String(roadmaps*23).padStart(3)}  ratio=${(subject/(roadmaps*23)).toFixed(2)} pages/step`)
}
await p.$disconnect()
