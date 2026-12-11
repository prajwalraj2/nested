/** One-off: injects the appdev-ios MANUAL_MATCH + SLUGIFY blocks into 14-build-pages-sheet.mjs. */
import fs from 'node:fs';
const P = 'scripts/notion/14-build-pages-sheet.mjs';
let s = fs.readFileSync(P, 'utf8');
const EOL = s.includes('\r\n') ? '\r\n' : '\n';

/*
  ⚠️ THE LIVE SLUGS UNDER /ios ARE NOT THE SAME AS UNDER /android, even where the page is the
  same idea. android has ytubeplaylists / freelance / forums; ios has ytubeplaylist /
  freelanceplatforms / onlineforums. Reusing the android map here would create duplicate
  pages instead of updating the live ones, so every pairing below was read off the live
  /ios subtree, not copied.
*/
const manualPairs = [
  // Live "🎞️ YouTube Playlists" (8r) — SINGULAR slug here, plural under /android.
  ["'specific youtube playlists videos'", "'ytubeplaylist'"],
  // Live "💁‍♂️ Learning References | Roadmaps | Docs" (12r).
  ["'learning references docs'", "'references'"],
  // Live "👨‍💻Code Editors | IDE" (5r).
  ["'ides code editors'", "'ide'"],
  // Live "💬 Online Forums" (3r) — `onlineforums` here, `forums` under /android.
  ["'online forums discussions communities'", "'onlineforums'"],
  // Live "📌 Blogs | Trends | News" (6r).
  ["'blogs magazines publications'", "'blogs'"],
];

const manualBody = manualPairs.map(([k, v]) => `    ${k}: ${v},`).join(EOL);

if (!/'appdev-ios':\s*\{/.test(s.split('const SLUGIFY')[0])) {
  const re = /^(\};\s*\nconst RENAMES)/m;
  s = s.replace(re, (m) =>
    `  'appdev-ios': {${EOL}` +
    `    /*${EOL}` +
    `      ⚠️ DELIBERATELY NOT MAPPED — live catch-alls Notion splits across sections:${EOL}` +
    `        libraries(3r)          — Notion splits across 2.3 and 3.1.${EOL}` +
    `        designcollections(18r) — Notion splits across 2.2 UI Design (7 pages).${EOL}` +
    `        cheatsheet(5r), gitrepo(10r), instagram-pages(7r), notiontemplates(0r)${EOL}` +
    `                               — no equivalent in the new structure.${EOL}` +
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
  console.log('MANUAL_MATCH already has appdev-ios');
}

const slugPairs = [
  // [1.1] Learning Resources
  ['youtube channels', 'ytube'],
  ['courses', 'courses'],
  ['specific youtube playlists videos', 'ytubeplaylist'],
  ['podcasts', 'podcasts'],
  ['niches', 'nicheslist'],
  ['blogs magazines publications', 'blogs'],
  ['newsletters', 'newsletters'],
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
  // [1.3] Community Building
  ['events meetups conferences summits expo', 'events'],
  ['linkedin groups', 'linkedingroups'],
  ['facebook groups', 'facebookgroups'],
  ['subreddits', 'subreddits'],
  ['discord servers', 'discordservers'],
  ['slack communities groups', 'slackcommunities'],
  ['online forums discussions communities', 'onlineforums'],
  ['x accounts communities', 'xaccounts'],
  ['platform to discover local events networking', 'localevents'],
  // [2.1] Development Environment & Coding
  ['ides code editors', 'ide'],
  ['swift playgrounds online swift sandboxes', 'playgrounds'],
  ['ai coding assistants', 'aicoding'],
  ['package managers dependency management', 'packagemanagers'],
  ['project code generation tools', 'codegeneration'],
  ['build automation build systems', 'buildautomation'],
  // [2.2] UI Design & Prototyping
  ['ui ux design tools', 'uiuxtools'],
  ['wireframing interactive prototyping', 'wireframing'],
  ['design systems component libraries', 'designsystems'],
  ['icons illustrations asset libraries', 'iconlibraries'],
  ['color typography tools', 'colortypography'],
  ['app mockup screenshot generators', 'mockups'],
  ['design to code figma to swiftui tools', 'designtocode'],
  // [2.3] UI Components & App Functionality
  ['ui component libraries swiftui components', 'swiftuicomponents'],
  ['animation interaction libraries', 'animation'],
  ['camera photos media processing', 'cameramedia'],
  ['push notifications in app messaging', 'pushnotifications'],
  ['accessibility localization tools', 'accessibilitytools'],
  ['authentication social login sdks', 'authsdks'],
  // [3.1] Backend, APIs & Data
  ['backend as a service baas', 'baas'],
  ['backend frameworks server platforms', 'backendframeworks'],
  ['database cloud data storage', 'databases'],
  ['api development testing tools', 'apitesting'],
  ['api clients networking libraries', 'apiclients'],
  ['authentication authorization services', 'authservices'],
  ['file storage media delivery', 'filestorage'],
  ['real time data synchronization', 'realtimedata'],
  ['offline storage data persistence', 'offlinestorage'],
  // [3.2] Testing & Quality Assurance
  ['unit testing ui testing frameworks', 'unittesting'],
  ['test automation tools', 'testautomation'],
  ['device farms cloud testing', 'devicefarms'],
  ['real device testing platforms', 'realdevicetesting'],
  ['beta testing tester distribution', 'betatesting'],
  ['accessibility testing', 'accessibilitytesting'],
  ['visual regression screenshot testing', 'visualtesting'],
  ['performance load testing', 'performancetesting'],
  // [3.3] Debugging, Profiling & Code Quality
  ['debugging inspection tools', 'debugging'],
  ['memory cpu profiling', 'profiling'],
  ['crash reporting error monitoring', 'crashreporting'],
  ['static analysis linting', 'staticanalysis'],
  ['code formatting style enforcement', 'codeformatting'],
  ['code review quality analysis', 'codereview'],
  ['network traffic inspection', 'networkinspection'],
  // [4.1] App Store Publishing & Optimization
  ['app store connect publishing tools', 'appstoreconnect'],
  ['app store optimization aso', 'aso'],
  ['app store screenshot preview generators', 'screenshots'],
  ['app icon listing asset generators', 'appicons'],
  ['app review rating management', 'reviewmanagement'],
  ['app distribution alternative marketplaces', 'distribution'],
  // [4.2] Device, Simulator & Developer Utilities
  ['ios simulators virtual devices', 'simulators'],
  ['device management device utilities', 'devicemanagement'],
  ['simulator control automation', 'simulatorcontrol'],
  ['screen recording demo capture', 'screenrecording'],
  ['log viewing system diagnostics', 'logviewing'],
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
if (!/'appdev-ios':\s*\{/.test(s.split('const SLUGIFY')[1] || '')) {
  s = s.replace(slugRe, (m) => `${m}  'appdev-ios': {${EOL}${slugBody}${EOL}  },${EOL}`);
  console.log('SLUGIFY patched:', slugPairs.length, 'entries');
} else {
  console.log('SLUGIFY already has appdev-ios');
}

fs.writeFileSync(P, s);
