/** One-off: injects the appdev-crossplatform MANUAL_MATCH + SLUGIFY blocks. */
import fs from 'node:fs';
const P = 'scripts/notion/14-build-pages-sheet.mjs';
let s = fs.readFileSync(P, 'utf8');
const EOL = s.includes('\r\n') ? '\r\n' : '\n';

/*
  ⚠️ THIS ROOT MIXES THE OTHER TWO ROOTS' SLUG CONVENTIONS. It uses `ytubeplaylists`
  (plural, like /android) but `onlineforums` and `freelanceplatforms` (like /ios), and
  `designcollection` SINGULAR where /ios has `designcollections`. Each pairing below was
  read off the live /crossplatform subtree.
*/
const manualPairs = [
  ["'specific youtube playlists videos'", "'ytubeplaylists'"],
  ["'learning references docs'", "'references'"],
  ["'code editors ides'", "'ide'"],
  ["'online forums discussions communities'", "'onlineforums'"],
  ["'youtube channel'", "'ytube'"],
];

const manualBody = manualPairs.map(([k, v]) => `    ${k}: ${v},`).join(EOL);

if (!/'appdev-crossplatform':\s*\{/.test(s.split('const SLUGIFY')[0])) {
  const re = /^(\};\s*\nconst RENAMES)/m;
  s = s.replace(re, (m) =>
    `  'appdev-crossplatform': {${EOL}` +
    `    /*${EOL}` +
    `      ⚠️ DELIBERATELY NOT MAPPED — live catch-alls Notion splits across sections:${EOL}` +
    `        languages(8r)         — Notion splits across 2.1 (7 framework pages).${EOL}` +
    `        designcollection(18r) — Notion splits across 2.3 UI/UX (6 pages).${EOL}` +
    `        gitrepo(6r), notiontemplates(0r) — no equivalent in the new structure.${EOL}` +
    `${EOL}` +
    `      General-purpose asset pages Notion drops (they belong to /gdesign):${EOL}` +
    `        stockimages(40r), stockvideo(0r), fonts(20r), colors(25r)${EOL}` +
    `    */${EOL}` +
    `${manualBody}${EOL}` +
    `  },${EOL}` +
    m
  );
  console.log('MANUAL_MATCH patched');
} else {
  console.log('MANUAL_MATCH already has appdev-crossplatform');
}

const slugPairs = [
  // [1.1] Learning Resources
  ['youtube channel', 'ytube'],
  ['courses', 'courses'],
  ['specific youtube playlists videos', 'ytubeplaylists'],
  ['podcasts', 'podcasts'],
  ['niches sub fields', 'nichesubfields'],
  ['newsletters', 'newsletters'],
  ['blogs magazines publications', 'blogs'],
  ['learning references docs', 'references'],
  ['books e books', 'books'],
  // [1.2] Job | Career | Freelancing | Monetization
  ['job boards remote hybrid on site', 'jobboards'],
  ['internships entry jobs platforms', 'internships'],
  ['resume cv builders scanner ats checker', 'resumebuilders'],
  ['portfolio building platforms', 'portfolioplatforms'],
  ['interview prep', 'interviewprep'],
  ['open source contribution programs helper websites', 'opensource'],
  ['hackathons competitions challenges', 'hackathons'],
  ['freelance platforms', 'freelanceplatforms'],
  ['other ways to monetization comming soon', 'waysofmonetization'],
  // [1.3] Networking | Communities | Events | Groups
  ['events meetups conferences summits expo', 'events'],
  ['facebook groups', 'facebookgroups'],
  ['linkedin groups', 'linkedingroups'],
  ['subreddits', 'subreddits'],
  ['discord servers', 'discordservers'],
  ['slack communities groups', 'slackcommunities'],
  ['online forums discussions communities', 'onlineforums'],
  ['x accounts communities', 'xaccounts'],
  ['platform to discover local events networking', 'localevents'],
  // [2.1] Development & Framework Tools
  ['cross platform app development frameworks', 'crossplatformframeworks'],
  ['hybrid app development frameworks', 'hybridframeworks'],
  ['kotlin multiplatform development tools', 'kotlinmultiplatform'],
  ['cross platform ui libraries component frameworks', 'uilibraries'],
  ['cross platform desktop web app frameworks', 'desktopframeworks'],
  ['native bridge interoperability tools', 'nativebridge'],
  ['native plugin module libraries', 'nativeplugins'],
  // [2.2] Coding & Developer Productivity Tools
  ['code editors ides', 'ide'],
  ['cli project scaffolding tools', 'scaffolding'],
  ['package managers dependency management', 'packagemanagers'],
  ['code generation build time tools', 'codegeneration'],
  ['code quality linting formatting', 'codequality'],
  ['debugging runtime inspection', 'debugging'],
  ['ai coding assistants', 'aicoding'],
  ['api client http request tools', 'apiclients'],
  // [2.3] UI/UX Design & Prototyping Tools
  ['ui ux design prototyping', 'uiuxtools'],
  ['cross platform design systems ui kits', 'designsystems'],
  ['icon illustration asset libraries', 'iconlibraries'],
  ['animation microinteraction tools', 'animation'],
  ['responsive layout screen preview tools', 'responsivelayout'],
  ['accessibility testing design tools', 'accessibilitytools'],
  // [3.1] Backend, APIs & Data Management
  ['backend as a service baas', 'baas'],
  ['backend frameworks app servers', 'backendframeworks'],
  ['api development documentation', 'apidevelopment'],
  ['authentication identity management', 'auth'],
  ['database local storage', 'databases'],
  ['state management libraries', 'statemanagement'],
  ['data synchronization offline first tools', 'datasync'],
  ['push notifications messaging', 'pushnotifications'],
  ['file image media storage', 'filestorage'],
  // [3.2] Testing & Quality Assurance Tools
  ['unit testing frameworks', 'unittesting'],
  ['widget component testing', 'widgettesting'],
  ['integration end to end testing', 'e2etesting'],
  ['automated mobile testing', 'mobiletesting'],
  ['device os compatibility testing', 'compatibility'],
  ['cloud device farms real device testing', 'devicefarms'],
  ['ui automation visual regression testing', 'visualtesting'],
  ['performance memory battery profiling', 'profiling'],
  ['crash reporting error monitoring', 'crashreporting'],
  ['accessibility localization testing', 'accessibilitytesting'],
  // [3.3] App Publishing, Operations & Growth
  ['app store play store management', 'storemanagement'],
  ['app performance production monitoring', 'monitoring'],
  ['feature flags remote configuration', 'featureflags'],
  ['a b testing experimentation', 'abtesting'],
  ['user feedback in app surveys', 'userfeedback'],
  ['deep linking app links', 'deeplinks'],
  ['attribution mobile marketing analytics', 'attribution'],
  ['app localization translation management', 'localization'],
  // [4.1] Collaboration & Project Management
  // ⚠️ This whole section sits OUTSIDE any column_list in Notion and was invisible to
  //    1-map.mjs until that script was fixed. Six pages were silently missing.
  ['version control source code hosting', 'versioncontrol'],
  ['code review pull request management', 'codereview'],
  ['project issue tracking', 'issuetracking'],
  ['team communication collaboration', 'teamchat'],
  ['documentation knowledge management', 'documentation'],
  ['design handoff developer collaboration', 'designhandoff'],
];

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
if (!/'appdev-crossplatform':\s*\{/.test(s.split('const SLUGIFY')[1] || '')) {
  s = s.replace(slugRe, (m) => `${m}  'appdev-crossplatform': {${EOL}${slugBody}${EOL}  },${EOL}`);
  console.log('SLUGIFY patched:', slugPairs.length, 'entries');
} else {
  console.log('SLUGIFY already has appdev-crossplatform');
}

fs.writeFileSync(P, s);
