/** One-off: injects the va MANUAL_MATCH + SLUGIFY blocks into 14-build-pages-sheet.mjs. */
import fs from 'node:fs';
const P = 'scripts/notion/14-build-pages-sheet.mjs';
let s = fs.readFileSync(P, 'utf8');
const EOL = s.includes('\r\n') ? '\r\n' : '\n';

/*
  MANUAL_MATCH — live pages whose Notion counterpart carries a different name.
  Each pairing was checked against the live row content, not guessed from the words.
*/
const manualPairs = [
  // Live "Specific YouTube Playlists / Videos" slug is ytubeplaylist.
  ["'specific youtube playlists videos'", "'ytubeplaylist'"],
  // Live "Niches | Specilizations" (Notion keeps the typo).
  ["'niches specilizations'", "'niches'"],
  // Live smmtools (17r) is the social media management platform list.
  ["'social media management platforms'", "'smmtools'"],
  // Live smanalytics (10r).
  ["'social media analytics tools'", "'smanalytics'"],
  // Live keywordtools (11r) is hashtag/keyword research.
  ["'hashtag and keyword research tools'", "'keywordtools'"],
  // Live waysofmonetization is a subcategory_list; Notion's page is a Comming Soon placeholder.
  ["'other ways to monetization comming soon'", "'waysofmonetization'"],
  // Live portfoliobuilding is rich_text.
  ["'portfolio building platform'", "'portfoliobuilding'"],
];

const manualBody = manualPairs.map(([k, v]) => `    ${k}: ${v},`).join(EOL);

if (!/\bva:\s*\{/.test(s.split('const SLUGIFY')[0])) {
  const re = /^(\};\s*\nconst RENAMES)/m;
  s = s.replace(re, (m) =>
    `  va: {${EOL}` +
    `    /*${EOL}` +
    `      ⚠️ DELIBERATELY NOT MAPPED — live catch-all pages that span several Notion pages.${EOL}` +
    `      Mapping any one of them would strand the rest:${EOL}` +
    `        writingtools(14r)   — Notion splits this across §5.1 (8 pages).${EOL}` +
    `        researchtools(12r)  — Notion splits across §4.1 (8 pages).${EOL}` +
    `        taskmanagement(9r)  — Notion splits across §3.1 (10 pages).${EOL}` +
    `        calendar(6r)        — Notion splits across §2.3 (10 pages).${EOL}` +
    `        payment(7r)         — Notion splits across §2.2 (10 pages).${EOL}` +
    `        documenttools(6r)   — Notion splits across §3.2 (10 pages).${EOL}` +
    `        filesharing(10r), videoconf(8r), remotedesktop(10r), timetracking(9r)${EOL}` +
    `                            — no equivalent section in Notion at all.${EOL}` +
    `${EOL}` +
    `      Other live pages Notion drops, kept-but-unlisted:${EOL}` +
    `        questionaries, personalbranding, sellcourses, consultation,${EOL}` +
    `        clientquestionnaire, contract, invoice${EOL}` +
    `    */${EOL}` +
    `${manualBody}${EOL}` +
    `  },${EOL}` +
    m
  );
  console.log('MANUAL_MATCH patched');
} else {
  console.log('MANUAL_MATCH already has va');
}

/** Short, readable slugs for the new pages. */
const slugPairs = [
  // [1.1] Learning Resources
  ['youtube channels', 'ytube'],
  ['courses', 'courses'],
  ['specific youtube playlists videos', 'ytubeplaylist'],
  ['podcasts', 'podcasts'],
  ['niches specilizations', 'niches'],
  ['experts to follow', 'experts'],
  // [1.2] Job | Career | Freelancing | Monetization
  ['job boards remote hybrid on site', 'jobboards'],
  ['internships entry jobs platforms', 'internships'],
  ['find recenlty funded startups launch directories', 'fundedstartups'],
  ['portfolio building platform', 'portfoliobuilding'],
  ['finding acquiring client comming soon', 'findingclients'],
  ['freelance platforms', 'freelanceplatforms'],
  ['other ways to monetization comming soon', 'waysofmonetization'],
  ['freelance services you can provide', 'freelanceservices'],
  // [1.3] Community Building | Networking
  ['facebook groups', 'facebookgroups'],
  ['linkedin groups', 'linkedingroups'],
  ['subreddits', 'subreddits'],
  ['x accounts communities', 'xaccounts'],
  ['discord servers', 'discordservers'],
  ['platform to discover local events networking', 'networking'],
  // [2.1] Administrative, Executive & Personal Assistant Tools
  ['administrative task management tools', 'admintasks'],
  ['executive assistant workflow tools', 'execworkflow'],
  ['travel planning and itinerary management tools', 'travelplanning'],
  ['expense and reimbursement tracking tools', 'reimbursement'],
  ['contact and address book management tools', 'contactbooks'],
  ['personal errands and concierge management tools', 'concierge'],
  ['document and records management tools', 'recordsmanagement'],
  ['executive briefing and meeting preparation tools', 'execbriefing'],
  ['travel booking and reservation resources', 'travelbooking'],
  ['delegation and personal task coordination tools', 'delegation'],
  // [2.2] Bookkeeping, Invoicing, Payments & Financial Management
  ['invoice generation tools', 'invoicegeneration'],
  ['online payment collection platforms', 'paymentcollection'],
  ['expense tracking tools', 'expensetracking'],
  ['bookkeeping software', 'bookkeeping'],
  ['freelance income and expense management tools', 'freelanceincome'],
  ['recurring billing and retainer payment tools', 'recurringbilling'],
  ['financial reporting and cash flow tools', 'financialreporting'],
  ['payment reminder and overdue invoice tools', 'paymentreminders'],
  ['international payment platforms', 'intlpayments'],
  ['india focused invoicing payment and gst resources', 'indiagst'],
  // [2.3] Scheduling, Calendars, Appointments & Meeting Management
  ['calendar management tools', 'calendarmanagement'],
  ['appointment scheduling software', 'appointmentscheduling'],
  ['meeting booking pages', 'bookingpages'],
  ['availability and time slot management tools', 'availability'],
  ['international time zone converters', 'timezones'],
  ['meeting reminders and confirmation tools', 'meetingreminders'],
  ['calendar synchronization tools', 'calendarsync'],
  ['meeting agenda and preparation tools', 'meetingagenda'],
  ['meeting room and resource booking tools', 'roombooking'],
  ['executive calendar management resources', 'execcalendar'],
  // [3.1] Project Management, Task Management & Workflow Tools
  ['project management platforms', 'projectmanagement'],
  ['task and to do list applications', 'todolists'],
  ['kanban boards', 'kanban'],
  ['project planning and scheduling tools', 'projectplanning'],
  ['workflow automation tools', 'workflowautomation'],
  ['recurring task management tools', 'recurringtasks'],
  ['team collaboration and task assignment tools', 'teamcollab'],
  ['project tracking and status reporting tools', 'projecttracking'],
  ['work request and task intake tools', 'taskintake'],
  ['multi client workload management tools', 'multiclient'],
  // [3.2] Documents, Spreadsheets, Presentations & Office Suites
  ['online office suites', 'officesuites'],
  ['word processors and document editors', 'wordprocessors'],
  ['spreadsheet applications', 'spreadsheets'],
  ['presentation creation tools', 'presentations'],
  ['pdf readers editors and converters', 'pdftools'],
  ['document formatting tools', 'docformatting'],
  ['spreadsheet templates and formula resources', 'spreadsheettemplates'],
  ['presentation templates', 'presentationtemplates'],
  ['document collaboration and version history tools', 'doccollab'],
  ['office productivity add ons', 'officeaddons'],
  // [3.3] Knowledge Management, Note-Taking & Documentation
  ['note taking applications', 'notetaking'],
  ['digital notebooks', 'notebooks'],
  ['knowledge base platforms', 'knowledgebase'],
  ['wiki and documentation tools', 'wikitools'],
  ['sop documentation tools', 'sopdocs'],
  ['meeting notes and action item management', 'meetingnotes'],
  ['bookmark and web clipping tools', 'bookmarking'],
  ['research organization tools', 'researchorg'],
  ['personal knowledge management systems', 'pkm'],
  ['client specific knowledge repositories', 'clientrepos'],
  // [4.1] Research, Data Entry, Web Scraping & Data Management
  ['web research tools', 'webresearch'],
  ['online research databases', 'researchdatabases'],
  ['data entry and data collection tools', 'dataentry'],
  ['spreadsheet data cleaning tools', 'datacleaning'],
  ['web scraping tools', 'webscraping'],
  ['no code data extraction tools', 'nocodeextraction'],
  ['online form and survey tools', 'formstools'],
  ['database and record management platforms', 'databases'],
  // [4.2] Customer Support, Helpdesk, Live Chat & Client Service
  ['customer support platforms', 'supportplatforms'],
  ['helpdesk ticketing software', 'helpdesk'],
  ['live chat tools', 'livechat'],
  ['chatbot builders', 'chatbots'],
  ['shared customer support inboxes', 'sharedinboxes'],
  ['customer service knowledge bases', 'supportkb'],
  ['faq and help center builders', 'helpcenters'],
  ['customer feedback and satisfaction surveys', 'feedbacksurveys'],
  // [4.3] AI Assistants, Automation & No-Code Productivity
  ['general purpose ai assistants', 'aiassistants'],
  ['ai agents for administrative tasks', 'aiadminagents'],
  ['workflow automation platforms', 'automationplatforms'],
  ['no code and low code automation tools', 'nocodeautomation'],
  ['ai powered task automation', 'aitaskautomation'],
  ['ai email and calendar assistants', 'aiemailcalendar'],
  ['ai meeting assistants', 'aimeetings'],
  ['ai research assistants', 'airesearch'],
  // [5.1] Writing, Editing, Proofreading & AI Writing Assistants
  ['ai writing assistants', 'aiwriting'],
  ['grammar and spelling checkers', 'grammarcheckers'],
  ['proofreading and editing tools', 'proofreading'],
  ['paraphrasing and rewriting tools', 'paraphrasing'],
  ['summarization tools', 'summarization'],
  ['translation tools', 'translation'],
  ['tone and readability checkers', 'readability'],
  ['content repurposing tools', 'repurposing'],
  // [5.2] Social Media Management & Content Scheduling
  ['social media management platforms', 'smmtools'],
  ['social media scheduling tools', 'smscheduling'],
  ['multi platform publishing tools', 'multipublishing'],
  ['social inbox and engagement management', 'socialinbox'],
  ['social media analytics tools', 'smanalytics'],
  ['content calendar tools', 'contentcalendar'],
  ['social media post planning tools', 'postplanning'],
  ['hashtag and keyword research tools', 'keywordtools'],
  // [5.3] Graphic Design, Presentations & Visual Content Creation
  ['graphic design tools', 'graphicdesign'],
  ['social media graphic creators', 'socialgraphics'],
  ['brand kit and visual identity tools', 'brandkits'],
  ['presentation design tools', 'presentationdesign'],
  ['infographic creators', 'infographics'],
  ['image editing tools', 'imageediting'],
  ['thumbnail and banner design tools', 'thumbnails'],
  // [6.1] Specialist VA Services & Niche Toolkits
  ['real estate virtual assistant tools', 'realestateva'],
  ['e commerce virtual assistant tools', 'ecommerceva'],
  ['podcast virtual assistant tools', 'podcastva'],
  ['youtube and creator assistant tools', 'youtubeva'],
  ['pinterest virtual assistant tools', 'pinterestva'],
  ['social media virtual assistant tools', 'socialva'],
  ['executive and personal assistant toolkits', 'execva'],
  ['bookkeeping virtual assistant tools', 'bookkeepingva'],
  ['medical and healthcare administrative support tools', 'medicalva'],
  ['legal virtual assistant tools', 'legalva'],
  ['recruitment and hr assistant tools', 'hrva'],
  ['travel planning and concierge va tools', 'travelva'],
  ['online course and membership administration tools', 'courseadminva'],
  ['crm and sales support va tools', 'crmva'],
  ['property management assistant tools', 'propertyva'],
];

// Guard: a duplicate slug here becomes an unreachable page on the live site.
const seen = new Map();
const dupes = [];
for (const [k, v] of slugPairs) {
  if (seen.has(v)) dupes.push(`${v} (${seen.get(v)} / ${k})`);
  seen.set(v, k);
}
if (dupes.length) {
  console.error('DUPLICATE SLUGS — refusing to patch:', dupes.join(', '));
  process.exit(1);
}

const slugBody = slugPairs.map(([k, v]) => `    '${k}': '${v}',`).join(EOL);
const slugRe = /const SLUGIFY = \{\r?\n/;
if (!/\bva:\s*\{/.test(s.split('const SLUGIFY')[1] || '')) {
  s = s.replace(slugRe, (m) => `${m}  va: {${EOL}${slugBody}${EOL}  },${EOL}`);
  console.log('SLUGIFY patched:', slugPairs.length, 'entries');
} else {
  console.log('SLUGIFY already has va');
}

fs.writeFileSync(P, s);
