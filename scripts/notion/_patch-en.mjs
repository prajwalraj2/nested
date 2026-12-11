/**
 * One-off: injects the entrepreneurship SLUGIFY block into 14-build-pages-sheet.mjs.
 *
 * ⚠️ This domain was EMPTY — no live pages at all, so nothing was matched and all 90
 * slugs come from here. Without the map, 75 of them were 24-char truncations like
 * "problemdiscoverycustomer" and "existingorrecentstartups".
 */
import fs from 'node:fs';
const P = 'scripts/notion/14-build-pages-sheet.mjs';
let s = fs.readFileSync(P, 'utf8');
const EOL = s.includes('\r\n') ? '\r\n' : '\n';
const pairs = [
  // [1.1] Learning Resources
  ['youtube channels', 'ytube'], ['courses', 'courses'],
  ['specific youtube playlists videos', 'ytubeplaylists'],
  ['books ebooks', 'books'],
  ['podcasts interviews video audio', 'podcasts'],
  ['blogs magazines publications', 'blogs'], ['newsletters', 'newsletters'],
  ['mentorship platforms find a mentor advisory', 'mentorship'],
  // [1.2] Ideation | Market Research | Validation
  ['business idea generator', 'ideageneration'],
  ['search trend discovery tools', 'trenddiscovery'],
  ['business name generator', 'namegenerators'],
  ['form market survey tools', 'surveytools'],
  ['industry research report data platforms', 'industryresearch'],
  ['keyword demand research tool', 'keywordresearch'],
  ['competitor research spy benchmarking tools', 'competitorresearch'],
  ['problem discovery customer review pain points competitor weaknesses', 'problemdiscovery'],
  ['existing or recent startups business model discovery platforms', 'startupdiscovery'],
  ['failed closed business directories startup gravyards', 'failedstartups'],
  // [1.3] Funding | Fellowships | Investors | Incubators
  ['fellowship for entrepreneurs', 'fellowships'],
  ['incubators', 'incubators'], ['accelerators', 'accelerators'],
  ['vc firms', 'vcfirms'],
  ['individual angels founders investors', 'angels'],
  ['angel investors vc investors database platforms', 'investordatabases'],
  ['grants non dilutive funding', 'grants'],
  ['startup investment funding news', 'fundingnews'],
  // [2.1] Product | Planning | Building
  ['online logo brand design tools', 'logodesign'],
  ['ux ui wireframing prototyping tools', 'wireframing'],
  ['product planning roadmapping features prioritization', 'productplanning'],
  ['competitor tech product analysis tools', 'techanalysis'],
  ['no code low code website mobile app builder', 'nocodebuilders'],
  ['landing page builders', 'landingpages'],
  ['ecommerce website builders', 'ecommercebuilders'],
  ['payment gateways payment processing', 'paymentgateways'],
  ['physical product design cad', 'cadtools'],
  // [2.2] Launch & Distribution
  ['waitlist tools', 'waitlists'],
  ['product launch platforms', 'launchplatforms'],
  ['submit to publications magazines', 'pubsubmissions'],
  ['affiliate partner launch programs', 'affiliateprograms'],
  ['referral ambassador programs', 'referralprograms'],
  ['pr distribution press release services', 'prdistribution'],
  ['beta testing early adopter recruitment', 'betatesting'],
  ['app launch app stores app store optimizations', 'appstores'],
  ['marketplace listing product distribution', 'marketplaces'],
  ['subreddit to launch your product', 'launchsubreddits'],
  // [2.3] Marketing & Branding
  ['seo aeo geo local seo technical seo tools', 'seotools'],
  ['publication to get featured in', 'getfeatured'],
  ['all social media platforms to create content', 'socialplatforms'],
  ['social media content scheduling publishing tools', 'socialscheduling'],
  ['social media competitor analysis tools', 'socialanalysis'],
  ['influencer discovery search outreach platforms', 'influencers'],
  ['email marketing campaigns platforms', 'emailmarketing'],
  ['lead capture lead generation tools', 'leadgeneration'],
  ['ugc user generated content tools', 'ugctools'],
  ['customer relationship management crm', 'crm'],
  ['graphic design visual content creation tools', 'graphicdesign'],
  // [3.1] Project Management | Operations | Collaboration
  ['project management platforms', 'projectmanagement'],
  ['team communication collaboration tools', 'teamcommunication'],
  ['mind mapping whiteboard brainstorm collaborate tools', 'whiteboards'],
  ['documentation knowledge sharing platforms', 'documentation'],
  ['file storage cloud collaboration tools', 'filestorage'],
  ['no code database table platforms', 'nocodedatabases'],
  ['workflow automation integration tools', 'automation'],
  ['customer support and helpdesk systems', 'helpdesk'],
  // [3.2] Outsourcing | Team Building
  ['hiring platforms job boards remote hybrid on site', 'hiringplatforms'],
  ['internships platforms entry level jobs hiring platforms', 'internships'],
  ['freelancer hiring platforms', 'freelancerhiring'],
  ['co founder matching platform find a co founder', 'cofounders'],
  ['compensation benchmarking salary research', 'compensation'],
  ['global hr tools', 'hrtools'],
  ['applicant tracking hiring software', 'ats'],
  ['video interviewing platforms live remote interviews', 'videointerviews'],
  // [3.3] Infrastructure & Workspace
  ['commercial co working spaces', 'coworking'],
  ['startup incubators innovation hubs with workspace facilities', 'innovationhubs'],
  ['co working space discovery booking platforms', 'coworkingbooking'],
  ['government backed state startup hubs', 'govhubs'],
  ['coworking cafes laptop friendly work locations', 'workcafes'],
  // [4.1] Events | Communities
  ['events meetups conferences summits expo', 'events'],
  ['subreddits', 'subreddits'], ['facebook groups', 'facebookgroups'],
  ['linkedin groups', 'linkedingroups'], ['discord servers', 'discordservers'],
  ['slack communities groups', 'slackcommunities'],
  ['platform to discover local events networking', 'networking'],
  ['online offline communities', 'communities'],
  // [4.2] Accounts & People to Follow
  ['medium publications accounts to follow', 'medium'],
  ['x accounts communities', 'xaccounts'],
  ['instagram pages accounts to follow', 'instagram'],
  ['substack accounts publications', 'substack'],
  ['linkedin accounts pages to follow', 'linkedinaccounts'],
];
const body = pairs.map(([k, v]) => `    '${k}': '${v}',`).join(EOL);
const re = /const SLUGIFY = \{\r?\n/;
if (!/ {2}entrepreneurship: \{\r?\n {4}'youtube channels'/.test(s)) {
  s = s.replace(re, (m) => `${m}  entrepreneurship: {${EOL}${body}${EOL}  },${EOL}`);
  fs.writeFileSync(P, s);
  console.log('SLUGIFY patched:', pairs.length);
} else {
  console.log('already patched');
}
