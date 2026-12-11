// Identify the five batch-4 domains and measure subject-page density per roadmap.
// Email Marketing failed this test at 0.96 pages/step; ~1.2 is the working floor.
import { PrismaClient } from '../src/generated/prisma/index.js'
const p = new PrismaClient()
const GENERIC = /youtube|ytube|subreddit|discord|facebookgroup|linkedingroup|slackgroup|slackcommunities|podcast|newsletter|^blogs|courses|experts|networking|designevents|events|internship|jobboard|jobroles|resume|interview|freelanceplatform|xaccount|instagram|mobileapp|chromeext|books|forums|onlineforums|portfoliobuilding|personalbranding|questionaries|contract|invoice|clientquestionnaire|niches|opensource|hackathon|monetization|findingclients|definingservices/i

const doms = await p.domain.findMany({ select:{ id:true, slug:true, name:true, pageType:true } })
const want = /genai|gen-ai|aimldl|ai-ml|devops|arvr|xr|blockchain|web3/i
for (const d of doms.filter(x => want.test(x.slug))) {
  const pages = await p.page.findMany({
    where:{ domainId:d.id }, select:{ slug:true, status:true, parentId:true }
  })
  const pub = pages.filter(x=>x.status==='PUBLISHED')
  const subject = pub.filter(x => !GENERIC.test(x.slug)).length
  const rm = pages.find(x=>x.slug==='roadmap')
  console.log(`${d.slug.padEnd(18)} ${d.pageType.padEnd(13)} pages=${String(pages.length).padStart(3)} published=${String(pub.length).padStart(3)} subject=${String(subject).padStart(3)} ratio=${(subject/23).toFixed(2)} roadmapPage=${rm?rm.status:'NONE'}`)
}
await p.$disconnect()
