/**
 * scripts/notion/_gen-va.mjs — generates va-descriptions.json.
 * READ ONLY against the database; writes one JSON file for 9-write-descriptions.mjs.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'On-page descriptions for the 142 pages in va navigation. 40-155 chars so each clears ' +
  'META_BORROW_FLOOR and is not truncated. NO ROW COUNTS, matching the seventeen domains ' +
  'before it. NO EM DASHES. ' +
  'WARNING - THIS DOMAIN REPEATS ITSELF MORE THAN ANY OTHER. It holds eight AI pages, ten ' +
  'scheduling pages, ten document pages and fifteen specialist VA pages, many of which are ' +
  'one keyword apart. A reworded template would leave the visitor unable to tell two ' +
  'adjacent pages apart, so each line names the specific job the tool does, not the category. ' +
  'WARNING - OVERLAPS /smm AND /socialmediamarketing at 5.2, and /gdesign at 5.3. Here the ' +
  'reader is an ASSISTANT doing the work FOR a client, not a marketer or designer running ' +
  'their own brand. Wording stays on the delegated-work framing. ' +
  'WARNING - indiagst IS THE ONLY INDIA-SCOPED PAGE and carries no per-row geo codes, so the ' +
  'description must say India explicitly; the geo filter will not do it. No other ' +
  'description names a country. ' +
  'findingacquiringclient and otherwaystomonetization are UPCOMING placeholders with no ' +
  'rows; their copy describes what is coming, without implying content is already there.';

const rows = [
  // [1.1] Learning Resources
  ['ytube', 'YouTube channels teaching virtual assistant work, from first client to a full desk.'],
  ['courses', 'Courses covering virtual assistant skills, client work and running the business.'],
  ['ytubeplaylist', 'Full-length playlists and video walkthroughs of virtual assistant work.'],
  ['podcasts', 'Podcasts and interviews with working virtual assistants on clients and craft.'],
  ['niches', 'The specialisations within virtual assistant work, and what each one involves.'],
  ['experts', 'Virtual assistants worth following for industry insight and practical advice.'],

  // [1.2] Job | Career | Freelancing | Monetization
  ['jobboards', 'Job boards listing virtual assistant roles, remote, hybrid and on-site.'],
  ['internships', 'Internship and entry-level platforms for getting a first assistant role.'],
  ['fundedstartups', 'Launch directories and funding trackers for finding companies about to hire.'],
  ['portfolioplatforms', 'Platforms for hosting a virtual assistant portfolio clients will actually read.'],
  ['findingacquiringclient', 'Finding and acquiring clients as a virtual assistant. This page is coming soon.'],
  ['freelanceplatforms', 'Freelance marketplaces where virtual assistants find paid client work.'],
  ['otherwaystomonetization', 'Further ways to earn from virtual assistant skills. This page is coming soon.'],
  ['freelanceservices', 'The services a virtual assistant can offer, and what each one covers.'],

  // [1.3] Community Building | Networking
  ['facebookgroups', 'Facebook groups for virtual assistants, covering jobs, clients and daily practice.'],
  ['linkedingroups', 'LinkedIn groups for virtual assistants and remote administrative professionals.'],
  ['subreddits', 'Subreddits for virtual assistants, covering rates, clients and finding work.'],
  ['xaccounts', 'X accounts and communities posting virtual assistant work and remote job leads.'],
  ['discordservers', 'Discord servers for virtual assistants, with live chat on clients and tools.'],
  ['localevents', 'Platforms for finding local meetups and networking events worth attending.'],

  // [2.1] Administrative, Executive & Personal Assistant Tools
  ['admintasks', 'Tools for tracking the recurring admin work a client hands over.'],
  ['execworkflow', 'Workflow tools built around supporting an executive day to day.'],
  ['travelplanning', 'Itinerary tools for building a trip plan a client can follow.'],
  ['reimbursement', 'Tools for logging expenses and getting a client reimbursed on time.'],
  ['contactbooks', 'Contact and address book tools for keeping a client network organised.'],
  ['concierge', 'Tools for running personal errands and concierge requests for a client.'],
  ['recordsmanagement', 'Tools for filing and retrieving client documents and records.'],
  ['execbriefing', 'Tools for preparing briefings and background notes before a meeting.'],
  ['travelbooking', 'Booking and reservation resources for arranging client travel.'],
  ['delegation', 'Tools for coordinating delegated tasks and tracking what was handed off.'],

  // [2.2] Bookkeeping, Invoicing, Payments & Financial Management
  ['invoicegeneration', 'Tools for generating and sending client invoices.'],
  ['paymentcollection', 'Platforms for collecting client payments online.'],
  ['expensetracking', 'Tools for recording outgoings and keeping client spending visible.'],
  ['bookkeeping', 'Bookkeeping software for keeping client books in order.'],
  ['freelanceincome', 'Tools for tracking freelance income and expenses across clients.'],
  ['recurringbilling', 'Tools for billing retainers and recurring client work automatically.'],
  ['financialreporting', 'Reporting tools for showing a client where the money went.'],
  ['paymentreminders', 'Tools for chasing overdue invoices without writing each reminder.'],
  ['intlpayments', 'Platforms for getting paid by clients in other countries.'],
  // The only India-scoped page in the domain, and it carries no per-row geo codes.
  ['indiagst', 'Invoicing, payment and GST resources specific to working with clients in India.'],

  // [2.3] Scheduling, Calendars, Appointments & Meeting Management
  ['calendarmanagement', 'Tools for running a client calendar and keeping it from collapsing.'],
  ['appointmentscheduling', 'Software for booking appointments without the back and forth.'],
  ['bookingpages', 'Booking pages that let people pick a slot from a shared link.'],
  ['availability', 'Tools for controlling which time slots are offered and when.'],
  ['timezones', 'Time zone converters for scheduling across countries without errors.'],
  ['meetingreminders', 'Tools that send reminders and confirmations so meetings hold.'],
  ['calendarsync', 'Tools for keeping several calendars in sync and conflict free.'],
  ['meetingagenda', 'Tools for building an agenda and prep notes ahead of a meeting.'],
  ['roombooking', 'Tools for reserving meeting rooms and shared resources.'],
  ['execcalendar', 'Resources for managing a busy executive calendar and its priorities.'],

  // [3.1] Project Management, Task Management & Workflow Tools
  ['projectmanagement', 'Platforms for running client projects end to end.'],
  ['todolists', 'Task and to-do applications for keeping the day straight.'],
  ['kanban', 'Kanban boards for seeing what is in progress at a glance.'],
  ['projectplanning', 'Tools for planning and scheduling work before it starts.'],
  ['workflowautomation', 'Tools for automating the steps of a repeated workflow.'],
  ['recurringtasks', 'Tools for managing tasks that come back every week or month.'],
  ['teamcollab', 'Tools for assigning work and collaborating across a team.'],
  ['projecttracking', 'Tools for tracking progress and reporting status to a client.'],
  ['taskintake', 'Tools for taking in work requests so nothing arrives by scattered email.'],
  ['multiclient', 'Tools for managing workload across several clients at once.'],

  // [3.2] Documents, Spreadsheets, Presentations & Office Suites
  ['officesuites', 'Online office suites covering documents, sheets and slides in one place.'],
  ['wordprocessors', 'Word processors and document editors for client writing work.'],
  ['spreadsheets', 'Spreadsheet applications for client data, tracking and calculation.'],
  ['presentations', 'Tools for building client presentations and decks.'],
  ['pdftools', 'PDF readers, editors and converters for handling client files.'],
  ['docformatting', 'Formatting tools for making a document look finished.'],
  ['spreadsheettemplates', 'Spreadsheet templates and formula references for common tasks.'],
  ['presentationtemplates', 'Presentation templates for building a deck quickly.'],
  ['doccollab', 'Tools for collaborating on documents and tracking version history.'],
  ['officeaddons', 'Add-ons that extend office software with extra productivity features.'],

  // [3.3] Knowledge Management, Note-Taking & Documentation
  ['notetaking', 'Note-taking applications for capturing client detail as it arrives.'],
  ['notebooks', 'Digital notebooks for keeping longer-form notes organised.'],
  ['knowledgebase', 'Knowledge base platforms for storing what a team needs to look up.'],
  ['wikitools', 'Wiki and documentation tools for writing down how things work.'],
  ['sopdocs', 'Tools for documenting standard operating procedures a client can follow.'],
  ['meetingnotes', 'Tools for capturing meeting notes and the actions that came out of them.'],
  ['bookmarking', 'Bookmark and web clipping tools for saving sources worth keeping.'],
  ['researchorg', 'Tools for organising research so it can be found again later.'],
  ['pkm', 'Personal knowledge management systems for connecting what you have learned.'],
  ['clientrepos', 'Tools for keeping a separate knowledge store per client.'],

  // [4.1] Research, Data Entry, Web Scraping & Data Management
  ['webresearch', 'Tools for running web research and gathering sources quickly.'],
  ['researchdatabases', 'Online research databases for looking up reliable reference material.'],
  ['dataentry', 'Tools for data entry and structured data collection.'],
  ['datacleaning', 'Tools for cleaning up messy spreadsheet data before it is used.'],
  ['webscraping', 'Web scraping tools for pulling structured data off a page.'],
  ['nocodeextraction', 'No-code extraction tools for collecting data without writing scripts.'],
  ['formstools', 'Online form and survey tools for collecting responses.'],
  ['databases', 'Database and record management platforms for structured client data.'],

  // [4.2] Customer Support, Helpdesk, Live Chat & Client Service
  ['supportplatforms', 'Customer support platforms for handling enquiries on a client behalf.'],
  ['helpdesk', 'Helpdesk ticketing software for tracking support requests to resolution.'],
  ['livechat', 'Live chat tools for answering visitors in real time.'],
  ['chatbots', 'Chatbot builders for handling routine questions automatically.'],
  ['sharedinboxes', 'Shared inboxes so a team can answer support mail without collisions.'],
  ['supportkb', 'Knowledge bases that let customers find the answer themselves.'],
  ['helpcenters', 'FAQ and help centre builders for publishing support content.'],
  ['feedbacksurveys', 'Feedback and satisfaction surveys for measuring how support landed.'],

  // [4.3] AI Assistants, Automation & No-Code Productivity
  ['aiassistants', 'General-purpose AI assistants for drafting, summarising and thinking aloud.'],
  ['aiadminagents', 'AI agents that take on routine administrative tasks.'],
  ['automationplatforms', 'Automation platforms for connecting the apps a workflow runs through.'],
  ['nocodeautomation', 'No-code and low-code tools for automating work without a developer.'],
  ['aitaskautomation', 'AI tools that handle a task end to end rather than assisting with it.'],
  ['aiemailcalendar', 'AI assistants that triage email and manage a calendar.'],
  ['aimeetings', 'AI meeting assistants that record, transcribe and summarise calls.'],
  ['airesearch', 'AI research assistants for gathering and condensing source material.'],

  // [5.1] Writing, Editing, Proofreading & AI Writing Assistants
  ['aiwriting', 'AI writing assistants for drafting client copy faster.'],
  ['grammarcheckers', 'Grammar and spelling checkers for catching errors before a client does.'],
  ['proofreading', 'Proofreading and editing tools for tightening a draft.'],
  ['paraphrasing', 'Paraphrasing and rewriting tools for saying it a different way.'],
  ['summarization', 'Summarisation tools for cutting long material down to the point.'],
  ['translation', 'Translation tools for working with clients in another language.'],
  ['readability', 'Tone and readability checkers for matching how a client sounds.'],
  ['repurposing', 'Tools for turning one piece of content into several formats.'],

  // [5.2] Social Media Management & Content Scheduling
  ['smmtools', 'Platforms for managing client social accounts from one dashboard.'],
  ['smscheduling', 'Scheduling tools for queueing client posts ahead of time.'],
  ['multipublishing', 'Tools for publishing one post across several platforms at once.'],
  ['socialinbox', 'Social inbox tools for handling comments and messages in one place.'],
  ['smanalytics', 'Analytics tools for reporting social performance back to a client.'],
  ['contentcalendar', 'Content calendar tools for planning what goes out and when.'],
  ['postplanning', 'Tools for drafting and planning posts before they are scheduled.'],
  ['keywordtools', 'Hashtag and keyword research tools for getting client posts found.'],

  // [5.3] Graphic Design, Presentations & Visual Content Creation
  ['graphicdesign', 'Design tools for producing client visuals without a design background.'],
  ['socialgraphics', 'Tools for making social media graphics at the right size for each platform.'],
  ['brandkits', 'Brand kit tools for keeping client colours, fonts and logos consistent.'],
  ['presentationdesign', 'Design tools for making a client deck look professional.'],
  ['infographics', 'Infographic creators for turning information into something readable.'],
  ['imageediting', 'Image editing tools for cropping, retouching and preparing visuals.'],
  ['thumbnails', 'Tools for designing thumbnails and banners that get clicked.'],

  // [6.1] Specialist VA Services & Niche Toolkits
  ['realestateva', 'Tools for assistants supporting estate agents and property listings.'],
  ['ecommerceva', 'Tools for assistants running product listings, orders and store admin.'],
  ['podcastva', 'Tools for assistants handling podcast production and publishing.'],
  ['youtubeva', 'Tools for assistants supporting YouTubers and video creators.'],
  ['pinterestva', 'Tools for assistants managing Pinterest accounts and pin strategy.'],
  ['socialva', 'Tools for assistants running social media as a dedicated service.'],
  ['execva', 'Toolkits for executive and personal assistant work at senior level.'],
  ['bookkeepingva', 'Tools for assistants offering bookkeeping as a specialist service.'],
  ['medicalva', 'Tools for assistants supporting medical and healthcare administration.'],
  ['legalva', 'Tools for assistants supporting legal practices and case admin.'],
  ['hrva', 'Tools for assistants supporting recruitment and HR coordination.'],
  ['travelva', 'Tools for assistants specialising in travel planning and concierge work.'],
  ['courseadminva', 'Tools for assistants administering online courses and memberships.'],
  ['crmva', 'Tools for assistants supporting CRM upkeep and the sales pipeline.'],
  ['propertyva', 'Tools for assistants handling property management admin.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/va-descriptions.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('pages:', ks.length);
const bad = ks.filter((k) => d[k].length < 40 || d[k].length > 155);
console.log('out of range:', bad.length ? bad.map((k) => `${k}(${d[k].length})`).join(', ') : 'none');
console.log('leading with a count:', ks.filter((k) => /^\d+\s/.test(d[k])).join(', ') || 'none');
console.log('contains an em dash:', ks.filter((k) => d[k].includes('—')).join(', ') || 'none');
const L = ks.map((k) => d[k].length);
console.log('len min', Math.min(...L), 'max', Math.max(...L), 'avg', Math.round(L.reduce((a, b) => a + b) / L.length));

/*
  Only indiagst is scoped to one market, and it has no per-row geo codes, so it must say so
  in words. Any OTHER page naming a country would be wrong for most of its readers.
*/
const SCOPED = new Set(['indiagst']);
const NAMES_COUNTRY = /\b(india|indian|u\.?s\.?|america|american|uk|britain|gst)\b/i;
const leaks = ks.filter((k) => !SCOPED.has(k) && NAMES_COUNTRY.test(d[k]));
console.log('names a country outside indiagst:', leaks.length ? leaks.join(', ') : 'none');

const dups = [];
for (const f of fs.readdirSync(BASE).filter((x) => x.endsWith('-descriptions.json') && x !== 'va-descriptions.json')) {
  const o = JSON.parse(fs.readFileSync(`${BASE}/${f}`, 'utf8'));
  for (const k of ks) if (o[k] === d[k]) dups.push(`${k} (${f.split('-')[0]})`);
}
console.log('identical to another domain:', dups.length ? dups.join(', ') : 'none');

const self = {};
let selfDupes = 0;
for (const k of ks) {
  if (self[d[k]]) { console.log('DUPLICATE WITHIN DOMAIN:', k, '==', self[d[k]]); selfDupes++; }
  self[d[k]] = k;
}
console.log('duplicates within domain:', selfDupes);
