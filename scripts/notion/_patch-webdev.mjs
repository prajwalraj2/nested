/**
 * One-off: injects the webdev-withcode MANUAL_MATCH + SLUGIFY blocks into
 * 14-build-pages-sheet.mjs.
 *
 * ⚠️ The map is keyed `webdev-withcode`, matching the KEY the sheet builder uses when
 *    --root is passed. `nocode` will get its own block if it is ever migrated.
 */
import fs from 'node:fs';
const P = 'scripts/notion/14-build-pages-sheet.mjs';
let s = fs.readFileSync(P, 'utf8');
const EOL = s.includes('\r\n') ? '\r\n' : '\n';

const manualPairs = [
  // Live "👨‍💻 Code Editors | IDEs" (17r) is Notion's Code Editors list.
  ["'code editors'", "'codeeditors'"],
  // Live "🎞️ YouTube Playlists" (11r).
  ["'specific youtube playlists videos'", "'ytubeplaylist'"],
  // Live "🎗️ LinkedIn Groups" (9r) and "🐼 Facebook Groups" (8r) use short slugs.
  ["'linkedin groups'", "'linkedin'"],
  ["'facebook groups'", "'facebook'"],
  // Live "💬 Online Forums" (4r).
  ["'online forums discussions communities'", "'forums'"],
];

const manualBody = manualPairs.map(([k, v]) => `    ${k}: ${v},`).join(EOL);

if (!/'webdev-withcode':\s*\{/.test(s.split('const SLUGIFY')[0])) {
  const re = /^(\};\s*\nconst RENAMES)/m;
  s = s.replace(re, (m) =>
    `  'webdev-withcode': {${EOL}` +
    `    /*${EOL}` +
    `      ⚠️ DELIBERATELY NOT MAPPED — live catch-all pages that Notion has split across${EOL}` +
    `      whole sections. Mapping any one would strand the rest:${EOL}` +
    `        languages(25r)    — Notion splits across 2.3 frontend and 3.1 backend.${EOL}` +
    `        aitools(7r)       — Notion splits across 2.2 (5 AI pages).${EOL}` +
    `        analytics(19r)    — Notion splits across 5.1 testing and 5.2 hosting.${EOL}` +
    `        webdesign(30r)    — Notion splits across 3.3 UI/UX (5 pages).${EOL}` +
    `        helpertools(10r), cheatsheets(33r), references(11r), chromeextensions(22r)${EOL}` +
    `                          — no single equivalent in the new structure.${EOL}` +
    `${EOL}` +
    `      General-purpose asset pages Notion drops entirely (they belong to /gdesign now):${EOL}` +
    `        stockimages(40r), stockvideo(16r), fonts(21r), colors(25r),${EOL}` +
    `        illustrations(39r), loaders(8r), cssanimations(12r)${EOL}` +
    `    */${EOL}` +
    `${manualBody}${EOL}` +
    `  },${EOL}` +
    m
  );
  console.log('MANUAL_MATCH patched');
} else {
  console.log('MANUAL_MATCH already has webdev-withcode');
}

const slugPairs = [
  // [1.1] Learning Resources
  ['youtube channels', 'ytube'],
  ['courses', 'courses'],
  ['specific youtube playlists videos', 'ytubeplaylist'],
  ['podcasts', 'podcasts'],
  ['niches sub fields', 'nichesubfields'],
  ['books e books', 'books'],
  ['newsletters', 'newsletters'],
  ['blogs magazines publications', 'blogs'],
  ['learn by playing games', 'learngames'],
  ['learning references docs', 'learningdocs'],
  // [1.2] Job | Career | Freelancing | Monetization
  ['job boards remote hybrid on site', 'jobboards'],
  ['internships entry jobs platforms', 'internships'],
  ['resume cv builders scanner ats checker', 'resumebuilders'],
  ['portfolio building platforms', 'portfolioplatforms'],
  ['interview prep', 'interviewprep'],
  ['open source contribution programs helper websites', 'opensource'],
  ['hackathons competitions challenges', 'hackathons'],
  ['freelance platforms', 'freelanceplatforms'],
  ['other ways of monetization coming soon', 'waysofmonetization'],
  // [1.3] Networking | Communities | Events | Groups
  ['events meetups conferences summits expo', 'events'],
  ['linkedin groups', 'linkedin'],
  ['facebook groups', 'facebook'],
  ['subreddits', 'subreddits'],
  ['discord servers', 'discordservers'],
  ['slack communities groups', 'slackcommunities'],
  ['online forums discussions communities', 'forums'],
  ['medium publications accounts', 'mediumpublications'],
  ['platform to discover local events networking', 'localevents'],
  ['x accounts communities', 'xaccounts'],
  // [2.1] Code Editors & Development Environments
  ['code editors', 'codeeditors'],
  ['full ides', 'ides'],
  ['browser based ides cloud development environments', 'cloudides'],
  ['remote development environments', 'remotedev'],
  ['editor extensions essential plugins', 'editorextensions'],
  // [2.2] AI Coding & Developer Assistants
  ['ai coding assistants', 'aicoding'],
  ['ai enabled code editors', 'aieditors'],
  ['ai app website builders', 'aibuilders'],
  ['ai code review refactoring', 'aicodereview'],
  ['ai documentation code explanation', 'aidocs'],
  // [2.3] Frontend Frameworks, Libraries & UI Development
  ['frontend frameworks libraries', 'frontendframeworks'],
  ['meta frameworks full stack web frameworks', 'metaframeworks'],
  ['ui component libraries', 'uicomponents'],
  ['headless ui libraries', 'headlessui'],
  ['state management data fetching', 'statemanagement'],
  ['forms form validation', 'forms'],
  ['routing navigation', 'routing'],
  // [3.1] Backend Development & API Frameworks
  ['backend languages runtimes', 'backendlanguages'],
  ['backend frameworks', 'backendframeworks'],
  ['api frameworks development', 'apiframeworks'],
  ['authentication authorization libraries', 'authlibraries'],
  ['background jobs task queues', 'taskqueues'],
  ['real time communication websockets', 'websockets'],
  // [3.2] CSS, Styling & Visual UI Tools
  ['css frameworks', 'cssframeworks'],
  ['utility first css', 'utilitycss'],
  ['css preprocessors postprocessors', 'cssprocessors'],
  ['css in js styling libraries', 'cssinjs'],
  ['design tokens theme management', 'designtokens'],
  ['icon libraries web fonts', 'iconlibraries'],
  // [3.3] UI/UX Design, Wireframing & Prototyping
  ['ui ux design tools', 'uiuxtools'],
  ['wireframing prototyping', 'wireframing'],
  ['design systems handoff', 'designsystems'],
  ['website mockup landing page builders', 'mockupbuilders'],
  ['user flow journey mapping', 'userflows'],
  // [4.1] Databases, ORMs & Data Management
  ['relational databases', 'relationaldb'],
  ['nosql document databases', 'nosqldb'],
  ['database guis query clients', 'dbclients'],
  ['orms database abstraction', 'orms'],
  ['database schema migration tools', 'dbmigrations'],
  ['hosted databases backend as a service', 'hosteddb'],
  ['caching in memory data stores', 'caching'],
  // [4.2] Version Control & Code Collaboration
  ['version control systems', 'versioncontrol'],
  ['git hosting code repositories', 'githosting'],
  ['git gui clients', 'gitguis'],
  ['code review pull request workflows', 'codereview'],
  ['merge conflict resolution', 'mergeconflicts'],
  ['collaborative coding pair programming', 'paircoding'],
  // [4.3] API Development, Testing & Documentation
  ['api clients request testing', 'apiclients'],
  ['api design specification', 'apidesign'],
  ['api mocking simulation', 'apimocking'],
  ['api documentation portals', 'apidocs'],
  ['graphql development tools', 'graphql'],
  ['webhook testing inspection', 'webhooks'],
  // [5.1] Testing, Code Quality & Accessibility
  ['unit integration testing', 'unittesting'],
  ['end to end testing', 'e2etesting'],
  ['component visual regression testing', 'visualtesting'],
  ['test coverage test data', 'testcoverage'],
  ['static analysis code quality', 'staticanalysis'],
  ['accessibility testing', 'accessibility'],
  ['cross device browser compatibility testing', 'browsertesting'],
  // [5.2] Hosting, Deployment & Cloud Platforms
  ['static website hosting', 'statichosting'],
  ['frontend full stack app hosting', 'apphosting'],
  ['cloud platforms infrastructure', 'cloudplatforms'],
  ['serverless edge computing', 'serverless'],
  ['containers local development environments', 'containers'],
  ['ci cd deployment automation', 'cicd'],
  ['domain dns ssl tls management', 'dnsssl'],
  // [5.3] Developer Utilities, Assets & Integration Tools
  ['json yaml xml data format utilities', 'dataformats'],
  ['regex encoding decoding tools', 'regextools'],
  ['timestamp uuid hash generators', 'generators'],
  ['color gradient shadow generators', 'colorgenerators'],
  ['placeholder content mock data generators', 'mockdata'],
  ['image icon illustration libraries', 'imagelibraries'],
  ['browser extensions for developers', 'devextensions'],
];

// A duplicate slug inside one root becomes an unreachable page.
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
if (!/'webdev-withcode':\s*\{/.test(s.split('const SLUGIFY')[1] || '')) {
  s = s.replace(slugRe, (m) => `${m}  'webdev-withcode': {${EOL}${slugBody}${EOL}  },${EOL}`);
  console.log('SLUGIFY patched:', slugPairs.length, 'entries');
} else {
  console.log('SLUGIFY already has webdev-withcode');
}

fs.writeFileSync(P, s);
