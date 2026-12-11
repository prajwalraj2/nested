/**
 * scripts/notion/_gen-en.mjs — generates entrepreneurship-descriptions.json.
 * READ ONLY against the database; writes one JSON file for 9-write-descriptions.mjs.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'On-page descriptions for the 90 pages in entrepreneurship navigation. 40-155 chars so ' +
  'each clears META_BORROW_FLOOR and is not truncated. ' +
  'NO ROW COUNTS, matching the eleven domains before it. ' +
  'This domain was a GREENFIELD BUILD — the live domain was empty, so every page is new ' +
  'and nothing here was inherited. ' +
  '⚠️ IT OVERLAPS THE MARKETING DOMAINS AND THE WORDING MUST KEEP THEM APART. seotools, ' +
  'emailmarketing, crm, influencers, socialscheduling, leadgeneration and graphicdesign ' +
  'all exist as their own ATNO domains or as pages inside them. Here the reader is a ' +
  'FOUNDER doing it themselves with no team and no budget — not a marketer specialising ' +
  'in the channel. Every shared line is written from that angle: doing it yourself, early, ' +
  'to get the first customers.';

const rows = [
  // [1.1] Learning Resources
  ['ytube', 'YouTube channels on building a business, from first idea to running company.'],
  ['courses', 'Courses on starting and running a company, free and paid.'],
  ['ytubeplaylists', 'Full-length startup and business playlists, from fundamentals to fundraising.'],
  ['books', 'Books on entrepreneurship, from startup method to the operator side of business.'],
  ['podcasts', 'Podcasts and interviews with founders on building, failing and raising.'],
  ['blogs', 'Publications covering startups, venture and the business of building.'],
  ['newsletters', 'Newsletters for founders, covering funding rounds, tactics and teardowns.'],
  ['mentorship', 'Platforms for finding a mentor or advisor who has done it before.'],

  // [1.2] Ideation | Market Research | Opportunity Discovery | Validation
  ['ideageneration', 'Idea generators and prompts for finding a business worth starting.'],
  ['trenddiscovery', 'Trend and search discovery tools for spotting demand before it is obvious.'],
  ['namegenerators', 'Business name generators, with domain availability built in.'],
  ['surveytools', 'Form and survey tools for asking customers before you build anything.'],
  ['industryresearch', 'Industry research and data platforms for sizing a market with real numbers.'],
  ['keywordresearch', 'Keyword and demand research tools for measuring what people actually search.'],
  ['competitorresearch', 'Competitor research and benchmarking tools for seeing what rivals are doing.'],
  ['problemdiscovery', 'Tools for mining reviews and complaints to find problems worth solving.'],
  ['startupdiscovery', 'Directories of existing startups for researching business models and gaps.'],
  ['failedstartups', 'Startup graveyards and closed-business directories, for learning what failed.'],

  // [1.3] Funding | Fellowships | Investor Database | Incubators
  ['fellowships', 'Fellowships for entrepreneurs offering funding, mentorship and a cohort.'],
  ['incubators', 'Incubators that support a company from idea to first product.'],
  ['accelerators', 'Accelerators offering funding and a fixed programme in exchange for equity.'],
  ['vcfirms', 'Venture capital firms, by stage, sector and geography.'],
  ['angels', 'Individual angel investors and founders who write early cheques.'],
  ['investordatabases', 'Investor database platforms for finding and researching who to pitch.'],
  ['grants', 'Grants and non-dilutive funding you do not give up equity for.'],
  ['fundingnews', 'Funding news sources for tracking who raised what, and from whom.'],

  // [2.1] Product | Planning | Featuring | Prioritizing | Building
  ['logodesign', 'Logo and brand design tools for an identity before you can hire a designer.'],
  ['wireframing', 'Wireframing and prototyping tools for designing a product before building it.'],
  ['productplanning', 'Product planning and roadmapping tools for deciding what to build next.'],
  ['techanalysis', 'Tools for inspecting what a competitor built their product with.'],
  ['nocodebuilders', 'No-code and low-code builders for shipping a product without engineers.'],
  ['landingpages', 'Landing page builders for testing an offer before the product exists.'],
  ['ecommercebuilders', 'Ecommerce platforms for selling a product without building a store.'],
  ['paymentgateways', 'Payment gateways and processors for taking money from the first customer.'],
  ['cadtools', 'CAD and physical product design tools for hardware and manufactured goods.'],

  // [2.2] Launch & Distribution
  ['waitlists', 'Waitlist tools for collecting demand before you have anything to sell.'],
  ['launchplatforms', 'Launch platforms for putting a product in front of an audience on day one.'],
  ['pubsubmissions', 'Publications and magazines that accept product submissions.'],
  ['affiliateprograms', 'Affiliate and partner programmes for others selling on your behalf.'],
  ['referralprograms', 'Referral and ambassador tools for growth that comes from your own users.'],
  ['prdistribution', 'PR distribution and press release services for getting picked up.'],
  ['betatesting', 'Beta testing platforms for finding early adopters who will actually use it.'],
  ['appstores', 'App store launch and optimisation resources for mobile products.'],
  ['marketplaces', 'Marketplaces for listing and distributing a product where buyers already are.'],
  ['launchsubreddits', 'Subreddits that allow product launches, and the rules for each.'],

  // [2.3] Marketing & Branding  (founder-doing-it-themselves angle)
  ['seotools', 'SEO tools for a founder doing their own search strategy from scratch.'],
  ['getfeatured', 'Publications that feature early companies, and how to get in front of them.'],
  ['socialplatforms', 'The social platforms worth building on, and what each is actually good for.'],
  ['socialscheduling', 'Scheduling tools for keeping social going when nobody owns it full time.'],
  ['socialanalysis', 'Competitor analysis tools for seeing what is working on social for rivals.'],
  ['influencers', 'Influencer discovery and outreach platforms for early distribution.'],
  ['emailmarketing', 'Email platforms for a founder sending the first newsletters and sequences.'],
  ['leadgeneration', 'Lead capture and generation tools for filling a pipeline before you have sales.'],
  ['ugctools', 'Tools for collecting and reusing content your own customers create.'],
  ['crm', 'CRM tools for tracking customers and deals before a sales team exists.'],
  ['graphicdesign', 'Design tools for founders making their own visuals and marketing assets.'],

  // [3.1] Project Management | Business Operations | Collaboration
  ['projectmanagement', 'Project management platforms for keeping a small team on the same plan.'],
  ['teamcommunication', 'Team communication and collaboration tools for distributed teams.'],
  ['whiteboards', 'Whiteboard and mind mapping tools for thinking through a problem together.'],
  ['documentation', 'Documentation and knowledge sharing platforms so context is not in one head.'],
  ['filestorage', 'File storage and cloud collaboration for everything the team shares.'],
  ['nocodedatabases', 'No-code database platforms for running operations out of a structured table.'],
  ['automation', 'Workflow automation and integration tools for wiring your stack together.'],
  ['helpdesk', 'Customer support and helpdesk systems for handling the first support load.'],

  // [3.2] Outsourcing | Team Building
  ['hiringplatforms', 'Hiring platforms and job boards for making your first employee hires.'],
  ['internships', 'Internship platforms for bringing on early-career help affordably.'],
  ['freelancerhiring', 'Freelancer platforms for buying skills you do not need full time.'],
  ['cofounders', 'Co-founder matching platforms for finding the person to build it with.'],
  ['compensation', 'Compensation benchmarking tools for pricing a role and an equity grant.'],
  ['hrtools', 'Global HR tools for employing and paying people across borders.'],
  ['ats', 'Applicant tracking software for running a hiring process without chaos.'],
  ['videointerviews', 'Video interviewing platforms for live and asynchronous candidate screening.'],

  // [3.3] Infrastructure & Workspace
  ['coworking', 'Commercial co-working spaces for teams that need a desk, not a lease.'],
  ['innovationhubs', 'Incubators and innovation hubs that come with workspace attached.'],
  ['coworkingbooking', 'Platforms for finding and booking co-working space by the day or month.'],
  ['govhubs', 'Government-backed and state startup hubs, often subsidised or free.'],
  ['workcafes', 'Cafes and laptop-friendly spots for working before you have an office.'],

  // [4.1] Events | Conferences | Summits | Expo
  ['events', 'Startup conferences, summits and expos where founders and investors meet.'],
  ['subreddits', 'Subreddits for founders, covering building, funding and hard lessons.'],
  ['facebookgroups', 'Facebook groups for entrepreneurs, covering help, feedback and deals.'],
  ['linkedingroups', 'LinkedIn groups for founders and startup professionals.'],
  ['discordservers', 'Discord servers for founders, with live discussion and peer feedback.'],
  ['slackcommunities', 'Slack communities for founders and operators to compare notes.'],
  ['networking', 'Platforms for finding local startup meetups and founder events near you.'],
  ['communities', 'Online and offline founder communities worth actually joining.'],

  // [4.2] Accounts & People to Follow
  ['medium', 'Medium publications and writers covering startups and company building.'],
  ['xaccounts', 'X accounts worth following for startup tactics, funding and candid takes.'],
  ['instagram', 'Instagram accounts covering entrepreneurship and founder stories.'],
  ['substack', 'Substack writers and publications on startups, venture and operating.'],
  ['linkedinaccounts', 'LinkedIn accounts and pages worth following for startup insight.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/entrepreneurship-descriptions.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('pages:', ks.length);
const bad = ks.filter((k) => d[k].length < 40 || d[k].length > 155);
console.log('out of range:', bad.length ? bad.map((k) => `${k}(${d[k].length})`).join(', ') : 'none');
console.log('leading with a count:', ks.filter((k) => /^\d+\s/.test(d[k])).join(', ') || 'none');
const L = ks.map((k) => d[k].length);
console.log('len min', Math.min(...L), 'max', Math.max(...L), 'avg', Math.round(L.reduce((a, b) => a + b) / L.length));
const dups = [];
for (const f of fs.readdirSync(BASE).filter((x) => x.endsWith('-descriptions.json') && x !== 'entrepreneurship-descriptions.json')) {
  const o = JSON.parse(fs.readFileSync(`${BASE}/${f}`, 'utf8'));
  for (const k of ks) if (o[k] === d[k]) dups.push(`${k} (${f.split('-')[0]})`);
}
console.log('identical to another domain:', dups.length ? dups.join(', ') : 'none');
const self = {};
for (const k of ks) {
  if (self[d[k]]) console.log('DUPLICATE WITHIN DOMAIN:', k, '==', self[d[k]]);
  self[d[k]] = k;
}
