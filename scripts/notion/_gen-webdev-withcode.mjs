/**
 * scripts/notion/_gen-webdev-withcode.mjs — generates webdev-withcode-descriptions.json.
 * READ ONLY against the database; writes one JSON file for h9-write-descriptions.mjs.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'On-page descriptions for the 103 pages under /webdev/withcode. 40-155 chars so each ' +
  'clears META_BORROW_FLOOR and is not truncated. NO ROW COUNTS. NO EM DASHES. ' +
  'WARNING - THE FRAMEWORK SECTIONS ARE THE HARD PART. 2.3 frontend, 3.1 backend and 3.2 ' +
  'CSS hold pages that are one keyword apart (frontendframeworks vs metaframeworks, ' +
  'cssframeworks vs utilitycss vs cssinjs). Each line names WHAT THE TOOL DECIDES FOR YOU, ' +
  'not just its category, so two adjacent pages can be told apart at a glance. ' +
  'WARNING - OVERLAPS /uiux at 3.3 and /gdesign at 5.3. Here the reader is a DEVELOPER ' +
  'reaching for a tool mid-build, not a designer running a design process. ' +
  'WARNING - THIS IS A HIERARCHICAL ROOT. Sibling root /nocode holds pages with 37 of the ' +
  'same slugs. These descriptions are for the withcode subtree only. ' +
  'nichesubfields, interviewprep and waysofmonetization have no rows (no Notion database); ' +
  'waysofmonetization is UPCOMING, so its copy says so rather than implying content exists.';

const rows = [
  // [1.1] Learning Resources
  ['ytube', 'YouTube channels teaching web development, from first page to production apps.'],
  ['courses', 'Courses covering web development, front end through back end.'],
  ['ytubeplaylist', 'Full-length playlists and video series working through web development.'],
  ['podcasts', 'Podcasts and interviews with working developers on craft and career.'],
  ['nichesubfields', 'The sub-fields within web development, and what each one actually involves.'],
  ['books', 'Books and e-books on web development, from fundamentals to architecture.'],
  ['newsletters', 'Newsletters covering web development tooling, releases and practice.'],
  ['blogs', 'Blogs, magazines and publications covering web development.'],
  ['learngames', 'Games that teach web development concepts through play rather than reading.'],
  ['learningdocs', 'Reference documentation and specifications worth keeping open while you work.'],

  // [1.2] Job | Career | Freelancing | Monetization
  ['jobboards', 'Job boards listing developer roles, remote, hybrid and on-site.'],
  ['internships', 'Internship and entry-level platforms for a first developer job.'],
  ['resumebuilders', 'Resume builders and ATS checkers for getting past automated screening.'],
  ['portfolioplatforms', 'Platforms for hosting a developer portfolio that shows working code.'],
  ['interviewprep', 'Interview preparation resources covering coding rounds and system design.'],
  ['opensource', 'Programs and sites for finding open source projects that accept contributions.'],
  ['hackathons', 'Hackathons, competitions and coding challenges worth entering.'],
  ['freelanceplatforms', 'Freelance marketplaces where developers find paid client work.'],
  ['waysofmonetization', 'Further ways to earn from web development skills. This page is coming soon.'],

  // [1.3] Networking | Communities | Events | Groups
  ['events', 'Developer conferences, meetups and summits worth attending.'],
  ['linkedin', 'LinkedIn groups for web developers and engineering professionals.'],
  ['facebook', 'Facebook groups for web developers, covering help, jobs and code review.'],
  ['subreddits', 'Subreddits for web developers, covering languages, tooling and careers.'],
  ['discordservers', 'Discord servers for developers, with live help and code discussion.'],
  ['slackcommunities', 'Slack communities for developers, organised around tools and languages.'],
  ['forums', 'Forums and discussion boards for working through development problems.'],
  ['mediumpublications', 'Medium publications and accounts writing seriously about development.'],
  ['localevents', 'Platforms for finding local developer meetups and events near you.'],
  ['xaccounts', 'X accounts and communities worth following for development news.'],

  // [2.1] Code Editors & Development Environments
  ['codeeditors', 'Lightweight code editors that start fast and stay out of the way.'],
  ['ides', 'Full IDEs with built-in debugging, refactoring and language intelligence.'],
  ['cloudides', 'Browser-based IDEs that run a dev environment without local setup.'],
  ['remotedev', 'Remote development environments for coding against a machine elsewhere.'],
  ['editorextensions', 'Editor extensions and plugins worth installing on day one.'],

  // [2.2] AI Coding & Developer Assistants
  ['aicoding', 'AI assistants that suggest and complete code as you type.'],
  ['aieditors', 'Editors with AI built into the editing surface rather than bolted on.'],
  ['aibuilders', 'AI tools that generate a working app or site from a description.'],
  ['aicodereview', 'AI tools that review diffs and suggest refactors before a human does.'],
  ['aidocs', 'AI tools that explain unfamiliar code and generate documentation for it.'],

  // [2.3] Frontend Frameworks, Libraries & UI Development
  ['frontendframeworks', 'Frameworks and libraries for building the browser side of an application.'],
  ['metaframeworks', 'Full-stack frameworks that add routing, rendering and a server layer on top.'],
  ['uicomponents', 'Component libraries that ship styled, ready-made interface elements.'],
  ['headlessui', 'Headless libraries that handle behaviour and accessibility, styling left to you.'],
  ['statemanagement', 'Libraries for holding application state and fetching server data.'],
  ['forms', 'Libraries for building forms and validating what people type into them.'],
  ['routing', 'Routing libraries for mapping URLs to views and handling navigation.'],

  // [3.1] Backend Development & API Frameworks
  ['backendlanguages', 'Languages and runtimes for writing the server side of an application.'],
  ['backendframeworks', 'Server frameworks that give an application its request-handling structure.'],
  ['apiframeworks', 'Frameworks aimed specifically at building and serving APIs.'],
  ['authlibraries', 'Libraries for signing users in and controlling what they may do.'],
  ['taskqueues', 'Queues and schedulers for work that should happen outside the request.'],
  ['websockets', 'Libraries for real-time connections that push updates to the browser.'],

  // [3.2] CSS, Styling & Visual UI Tools
  ['cssframeworks', 'CSS frameworks that provide a ready-made component and layout system.'],
  ['utilitycss', 'Utility-first CSS, where styling is composed from small single-purpose classes.'],
  ['cssprocessors', 'Preprocessors and postprocessors that extend and transform plain CSS.'],
  ['cssinjs', 'Libraries that write styles from inside component code rather than stylesheets.'],
  ['designtokens', 'Tools for defining design tokens and managing themes across an interface.'],
  ['iconlibraries', 'Icon sets and web fonts ready to drop into an interface.'],

  // [3.3] UI/UX Design, Wireframing & Prototyping
  ['uiuxtools', 'Design tools for drawing an interface before it is built.'],
  ['wireframing', 'Wireframing and prototyping tools for testing a layout while it is cheap to change.'],
  ['designsystems', 'Tools for running a design system and handing specs over to developers.'],
  ['mockupbuilders', 'Builders for putting together a mockup or landing page without writing it.'],
  ['userflows', 'Tools for mapping the path a user takes through a product.'],

  // [4.1] Databases, ORMs & Data Management
  ['relationaldb', 'Relational databases for data with a fixed shape and real relationships.'],
  ['nosqldb', 'Document and NoSQL databases for data whose shape varies between records.'],
  ['dbclients', 'GUI clients for browsing a database and running queries against it.'],
  ['orms', 'ORMs and query builders for reaching a database from application code.'],
  ['dbmigrations', 'Tools for versioning a database schema and migrating it safely.'],
  ['hosteddb', 'Hosted databases and backend services that remove the ops work.'],
  ['caching', 'Caches and in-memory stores for data too hot to fetch every time.'],

  // [4.2] Version Control & Code Collaboration
  ['versioncontrol', 'Version control systems for tracking how code changes over time.'],
  ['githosting', 'Hosts for storing repositories and collaborating around them.'],
  ['gitguis', 'Git GUI clients for seeing history and staging changes visually.'],
  ['codereview', 'Tools for reviewing pull requests and keeping the workflow moving.'],
  ['mergeconflicts', 'Tools for resolving merge conflicts without losing either side.'],
  ['paircoding', 'Tools for editing the same code together in real time.'],

  // [4.3] API Development, Testing & Documentation
  ['apiclients', 'Clients for sending requests to an API and inspecting what comes back.'],
  ['apidesign', 'Tools for designing an API and writing its specification first.'],
  ['apimocking', 'Mocking tools for standing in for an API that is not built yet.'],
  ['apidocs', 'Tools for generating API documentation and publishing a developer portal.'],
  ['graphql', 'Tools built specifically for developing and querying GraphQL APIs.'],
  ['webhooks', 'Tools for testing and inspecting webhooks arriving from elsewhere.'],

  // [5.1] Testing, Code Quality & Accessibility
  ['unittesting', 'Frameworks for unit and integration tests close to the code.'],
  ['e2etesting', 'End-to-end tools that drive a real browser through a whole user journey.'],
  ['visualtesting', 'Component and visual regression testing for catching unintended UI changes.'],
  ['testcoverage', 'Tools for measuring test coverage and generating realistic test data.'],
  ['staticanalysis', 'Linters and static analysis that catch problems without running the code.'],
  ['accessibility', 'Tools for testing whether an interface actually works for assistive technology.'],
  ['browsertesting', 'Tools for checking a site across browsers, devices and screen sizes.'],

  // [5.2] Hosting, Deployment & Cloud Platforms
  ['statichosting', 'Hosts for static sites, where there is no server to run.'],
  ['apphosting', 'Hosts for frontend and full-stack apps that need a running server.'],
  ['cloudplatforms', 'Cloud platforms for provisioning infrastructure yourself.'],
  ['serverless', 'Serverless and edge platforms that run functions without managed servers.'],
  ['containers', 'Containers and local environment tools for reproducible setups.'],
  ['cicd', 'Pipelines for testing and deploying automatically on every push.'],
  ['dnsssl', 'Tools for registering domains and managing DNS and certificates.'],

  // [5.3] Developer Utilities, Assets & Integration Tools
  ['dataformats', 'Utilities for viewing, converting and validating JSON, YAML and XML.'],
  ['regextools', 'Tools for building regular expressions and encoding or decoding text.'],
  ['generators', 'Generators for timestamps, UUIDs and hashes while debugging.'],
  ['colorgenerators', 'Generators for colours, gradients and shadows with CSS ready to copy.'],
  ['mockdata', 'Generators for placeholder content and realistic mock data.'],
  ['imagelibraries', 'Image, icon and illustration libraries for filling out an interface.'],
  ['devextensions', 'Browser extensions that make inspecting and debugging a page easier.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/webdev-withcode-descriptions.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('pages:', ks.length);
const bad = ks.filter((k) => d[k].length < 40 || d[k].length > 155);
console.log('out of range:', bad.length ? bad.map((k) => `${k}(${d[k].length})`).join(', ') : 'none');
console.log('leading with a count:', ks.filter((k) => /^\d+\s/.test(d[k])).join(', ') || 'none');
console.log('contains an em dash:', ks.filter((k) => d[k].includes('—')).join(', ') || 'none');
const L = ks.map((k) => d[k].length);
console.log('len min', Math.min(...L), 'max', Math.max(...L), 'avg', Math.round(L.reduce((a, b) => a + b) / L.length));

const NAMES_COUNTRY = /\b(india|indian|u\.?s\.?|america|american|uk|britain)\b/i;
console.log('names a country:', ks.filter((k) => NAMES_COUNTRY.test(d[k])).join(', ') || 'none');

const dups = [];
for (const f of fs.readdirSync(BASE).filter((x) => x.endsWith('-descriptions.json') && x !== 'webdev-withcode-descriptions.json')) {
  const o = JSON.parse(fs.readFileSync(`${BASE}/${f}`, 'utf8'));
  for (const k of ks) if (o[k] === d[k]) dups.push(`${k} (${f.replace('-descriptions.json', '')})`);
}
console.log('identical to another domain:', dups.length ? dups.join(', ') : 'none');

const self = {};
let n = 0;
for (const k of ks) {
  if (self[d[k]]) { console.log('DUPLICATE WITHIN ROOT:', k, '==', self[d[k]]); n++; }
  self[d[k]] = k;
}
console.log('duplicates within root:', n);
