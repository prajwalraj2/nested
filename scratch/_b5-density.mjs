// Batch 5 density check: subject pages per 23-step roadmap.
// Email Marketing failed this at 0.96; ~1.25 is the working floor established in batch 2.
import { PrismaClient } from '../src/generated/prisma/index.js'
const p = new PrismaClient()
const GENERIC = /youtube|ytube|subreddit|discord|facebookgroup|linkedingroup|slackgroup|slackcommunities|podcast|newsletter|^blogs|courses|experts|networking|designevents|events|internship|jobboard|jobroles|resume|interview|freelanceplatform|xaccount|instagram|mobileapp|chromeext|books|forums|onlineforums|portfoliobuilding|personalbranding|questionaries|contract|invoice|clientquestionnaire|niches|opensource|hackathon|monetization|findingclients|definingservices/i

const WANT = ['videoediting','animation','vfx','videography','youtuber']
const doms = await p.domain.findMany({ select:{ id:true, slug:true, name:true, pageType:true } })
for (const d of doms) {
  if (!WANT.some(w => d.slug.includes(w))) continue
  const pages = await p.page.findMany({
    where:{ domainId:d.id }, select:{ slug:true, status:true, parentId:true, contentType:true }
  })
  const pub = pages.filter(x=>x.status==='PUBLISHED')
  const subject = pub.filter(x => !GENERIC.test(x.slug)).length
  const rm = pages.find(x=>x.slug==='roadmap')
  console.log(`${d.slug.padEnd(16)} ${d.pageType.padEnd(13)} pages=${String(pages.length).padStart(3)} published=${String(pub.length).padStart(3)} subject=${String(subject).padStart(3)} ratio=${(subject/23).toFixed(2)} roadmapPage=${rm?rm.status:'NONE'}`)
}
await p.$disconnect()
