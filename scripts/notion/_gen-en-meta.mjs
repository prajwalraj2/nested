/**
 * scripts/notion/_gen-en-meta.mjs — generates entrepreneurship-meta.json.
 *
 * ⚠️ COUNTS ARE FILLED IN BY _fixcounts.mjs, NOT BY HAND. Every snippet below is written
 * with a leading "0" placeholder; running _fixcounts.mjs --write rewrites each one to the
 * table's real live row count. Guessing counts produced 20 wrong snippets in datascience
 * and 5 in gamedev, and this domain has 90 tables.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'Search snippets (Page.metaDescription) for entrepreneurship. Written for what a FOUNDER ' +
  'types into search. Counts are KEPT here even though the page descriptions drop them — ' +
  'and every count was written by _fixcounts.mjs from the live tables, never by hand. ' +
  'No ROW FLOOR exclusions needed: the smallest table in this domain has 6 rows. ' +
  'This is the densest domain in ATNO (1,910 rows, average 21 per table), so the numbers ' +
  'genuinely earn the click: 79 VC firms, 49 accelerators, 46 SEO tools. ' +
  'EXCLUDED: nothing on content grounds. Only the pages whose search intent clearly ' +
  'belongs to a dedicated ATNO domain are left out (emailmarketing, graphicdesign, crm), ' +
  'because a founder-angle snippet would lose to the specialist domain anyway.';

const rows = [
  // Funding — the strongest search intent in this domain
  ['vcfirms', '0 venture capital firms listed by stage, sector and geography.'],
  ['accelerators', '0 startup accelerators compared — funding, programme length and equity taken.'],
  ['incubators', '0 startup incubators that support a company from idea to first product.'],
  ['grants', '0 startup grants and non-dilutive funding sources you keep your equity through.'],
  ['investordatabases', '0 investor database platforms for finding and researching who to pitch.'],
  ['fundingnews', '0 startup funding news sources for tracking who raised what, and from whom.'],
  ['fellowships', '0 fellowships for entrepreneurs offering funding, mentorship and a cohort.'],
  ['angels', '0 individual angel investors and founders who write early cheques.'],

  // Research & validation
  ['industryresearch', '0 industry research and data platforms for sizing a market with real numbers.'],
  ['startupdiscovery', '0 startup directories for researching business models and finding gaps.'],
  ['trenddiscovery', '0 trend and search discovery tools for spotting demand before it is obvious.'],
  ['competitorresearch', '0 competitor research and benchmarking tools for tracking what rivals do.'],
  ['keywordresearch', '0 keyword and demand research tools for measuring what people actually search.'],
  ['problemdiscovery', '0 tools for mining reviews and complaints to find problems worth solving.'],
  ['failedstartups', '0 startup graveyards and closed-business directories, for learning what failed.'],
  ['surveytools', '0 form and survey tools for asking customers before you build anything.'],
  ['namegenerators', '0 business name generators with domain availability built in.'],
  ['ideageneration', '0 business idea generators and prompts for finding something worth starting.'],

  // Product & building
  ['wireframing', '0 wireframing and prototyping tools for designing a product before building it.'],
  ['nocodebuilders', '0 no-code and low-code builders for shipping a product without engineers.'],
  ['cadtools', '0 CAD and product design tools for hardware and manufactured goods.'],
  ['ecommercebuilders', '0 ecommerce platforms for selling a product without building a store.'],
  ['logodesign', '0 logo and brand design tools for an identity before you hire a designer.'],
  ['landingpages', '0 landing page builders for testing an offer before the product exists.'],
  ['paymentgateways', '0 payment gateways and processors for taking money from the first customer.'],
  ['techanalysis', '0 tools for inspecting what a competitor built their product with.'],
  ['productplanning', '0 product planning and roadmapping tools for deciding what to build next.'],

  // Launch & distribution
  ['launchplatforms', '0 product launch platforms for day-one visibility in front of an audience.'],
  ['getfeatured', '0 publications that feature early companies, and how to reach them.'],
  ['pubsubmissions', '0 publications and magazines that accept product submissions.'],
  ['prdistribution', '0 PR distribution and press release services for getting picked up.'],
  ['launchsubreddits', '0 subreddits that allow product launches, with the rules for each.'],
  ['marketplaces', '0 marketplaces for listing a product where buyers already are.'],
  ['betatesting', '0 beta testing platforms for finding early adopters who will actually use it.'],
  ['affiliateprograms', '0 affiliate and partner launch programmes for others selling on your behalf.'],
  ['referralprograms', '0 referral and ambassador tools for growth from your own users.'],
  ['appstores', '0 app store launch and optimisation resources for mobile products.'],
  ['waitlists', '0 waitlist tools for collecting demand before you have anything to sell.'],

  // Marketing — founder-doing-it-themselves angle
  ['seotools', '0 SEO tools for a founder running their own search strategy from scratch.'],
  ['socialplatforms', '0 social platforms worth building on, and what each is actually good for.'],
  ['leadgeneration', '0 lead capture and generation tools for filling a pipeline before sales exist.'],
  ['influencers', '0 influencer discovery and outreach platforms for early distribution.'],
  ['socialscheduling', '0 social scheduling tools for keeping posting going with no dedicated owner.'],
  ['socialanalysis', '0 competitor analysis tools for seeing what works on social for rivals.'],
  ['ugctools', '0 tools for collecting and reusing content your own customers create.'],

  // Operations & collaboration
  ['filestorage', '0 file storage and cloud collaboration options for everything a team shares.'],
  ['nocodedatabases', '0 no-code database platforms for running operations from a structured table.'],
  ['whiteboards', '0 whiteboard and mind mapping tools for thinking through a problem together.'],
  ['teamcommunication', '0 team communication tools for distributed and remote teams.'],
  ['documentation', '0 documentation and knowledge sharing platforms so context is not in one head.'],
  ['projectmanagement', '0 project management platforms for keeping a small team on one plan.'],
  ['automation', '0 workflow automation and integration tools for wiring your stack together.'],
  ['helpdesk', '0 customer support and helpdesk systems for the first wave of support.'],

  // Hiring & team
  ['hiringplatforms', '0 hiring platforms and job boards for making your first employee hires.'],
  ['freelancerhiring', '0 freelancer platforms for buying skills you do not need full time.'],
  ['hrtools', '0 global HR tools for employing and paying people across borders.'],
  ['cofounders', '0 co-founder matching platforms for finding the person to build it with.'],
  ['compensation', '0 compensation benchmarking tools for pricing a role and an equity grant.'],
  ['ats', '0 applicant tracking systems for running a hiring process without chaos.'],
  ['videointerviews', '0 video interviewing platforms for live and asynchronous screening.'],
  ['internships', '0 internship platforms for bringing on early-career help affordably.'],

  // Workspace
  ['govhubs', '0 government-backed and state startup hubs, often subsidised or free.'],
  ['innovationhubs', '0 incubators and innovation hubs that come with workspace attached.'],
  ['coworking', '0 commercial co-working spaces for teams that need a desk, not a lease.'],
  ['workcafes', '0 cafes and laptop-friendly places to work before you have an office.'],
  ['coworkingbooking', '0 platforms for finding and booking co-working space by day or month.'],

  // Learning & community
  ['ytube', '0 YouTube channels on building a business, from first idea to running company.'],
  ['podcasts', '0 startup podcasts — founders on building, failing and raising.'],
  ['books', '0 best entrepreneurship books, from startup method to the operator side.'],
  ['blogs', '0 publications covering startups, venture and the business of building.'],
  ['courses', '0 courses on starting and running a company, free and paid.'],
  ['newsletters', '0 newsletters for founders — funding rounds, tactics and teardowns.'],
  ['ytubeplaylists', '0 full-length startup playlists, from fundamentals to fundraising.'],
  ['mentorship', '0 platforms for finding a startup mentor or advisor who has done it before.'],
  ['events', '0 startup conferences, summits and expos where founders and investors meet.'],
  ['subreddits', '0 subreddits for founders, covering building, funding and hard lessons.'],
  ['facebookgroups', '0 Facebook groups for entrepreneurs — help, feedback and deal flow.'],
  ['linkedingroups', '0 LinkedIn groups for founders and startup professionals.'],
  ['xaccounts', '0 X accounts worth following for startup tactics, funding and candid takes.'],
  ['discordservers', '0 Discord servers for founders, with live discussion and peer feedback.'],
  ['slackcommunities', '0 Slack communities for founders and operators to compare notes.'],
  ['networking', '0 platforms for finding local startup meetups and founder events near you.'],
  ['communities', '0 online and offline founder communities worth actually joining.'],
  ['instagram', '0 Instagram accounts covering entrepreneurship and founder stories.'],
  ['substack', '0 Substack writers and publications on startups, venture and operating.'],
  ['linkedinaccounts', '0 LinkedIn accounts and pages worth following for startup insight.'],
  ['medium', '0 Medium publications and writers covering startups and company building.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/entrepreneurship-meta.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('meta pages:', ks.length);
console.log('⚠️ counts are placeholders — run _fixcounts.mjs entrepreneurship --write next');
const desc = JSON.parse(fs.readFileSync(`${BASE}/entrepreneurship-descriptions.json`, 'utf8'));
console.log('meta key with no page:', ks.filter((k) => !desc[k]).join(', ') || 'none');
