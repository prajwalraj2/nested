/** One-off: injects the appdev-android MANUAL_MATCH + SLUGIFY blocks into 14-build-pages-sheet.mjs. */
import fs from 'node:fs';
const P = 'scripts/notion/14-build-pages-sheet.mjs';
let s = fs.readFileSync(P, 'utf8');
const EOL = s.includes('\r\n') ? '\r\n' : '\n';

const manualPairs = [
  // Live "👨‍💻 Code Editors | IDE" (6r) is Notion's IDE page.
  ["'ide development environment code editors'", "'ide'"],
  // Live "🎞️ YouTube Playlists" (8r).
  ["'specific youtube playlists videos'", "'ytubeplaylists'"],
  // Live "💁‍♂️ Learning References | Roadmaps | Docs" (14r).
  ["'learning references docs'", "'references'"],
  // Live "✨ Freelance Platforms" (12r) uses the short slug `freelance`.
  ["'freelance platforms'", "'freelance'"],
  // Live "📌 Blogs | Trends | News" (9r).
  ["'blogs magazines publications'", "'blogs'"],
  // Live "🏀 Other Ways of Monetization" is a subcategory_list with 3 children.
  ["'other ways to monetization comming soon'", "'monetization'"],
];

const manualBody = manualPairs.map(([k, v]) => `    ${k}: ${v},`).join(EOL);

if (!/'appdev-android':\s*\{/.test(s.split('const SLUGIFY')[0])) {
  const re = /^(\};\s*\nconst RENAMES)/m;
  s = s.replace(re, (m) =>
    `  'appdev-android': {${EOL}` +
    `    /*${EOL}` +
    `      ⚠️ THREE ROOTS SHARE 40 SLUGS. /android, /ios and /crossplatform each hold pages${EOL}` +
    `      called ytube, courses, colors, stockimages and 36 others. Every lookup in this run${EOL}` +
    `      is scoped to /android by --root; without it a write lands on an arbitrary root.${EOL}` +
    `${EOL}` +
    `      ⚠️ DELIBERATELY NOT MAPPED — live catch-alls Notion splits across whole sections:${EOL}` +
    `        languages(7r)   — Notion splits across 2.2 (Kotlin, Java, Compose, XML, NDK).${EOL}` +
    `        appdesign(18r)  — Notion splits across 2.3 UI/UX (6 pages).${EOL}` +
    `        cheatsheet(6r), gitreop(10r), instagram(9r), notiontemplates(0r)${EOL}` +
    `                        — no equivalent in the new structure.${EOL}` +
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
  console.log('MANUAL_MATCH already has appdev-android');
}

const slugPairs = [
  // [1.1] Learning Resources
  ['youtube channels', 'ytube'],
  ['courses', 'courses'],
  ['specific youtube playlists videos', 'ytubeplaylists'],
  ['niches sub fields', 'nichesubfields'],
  ['podcasts', 'podcasts'],
  ['blogs magazines publications', 'blogs'],
  ['newsletters', 'newsletters'],
  ['learning references docs', 'references'],
  ['books e books', 'books'],
  // [1.2] Job | Career | Freelancing | Monetization
  ['job boards remote hybrid on site', 'jobboards'],
  ['internships entry jobs platforms', 'internships'],
  ['resume cv builders scanner ats checker', 'resumebuilders'],
  ['portfolio building platforms', 'portfolioplatforms'],
  ['open source contribution programs helper websites', 'opensource'],
  ['hackathons competitions challenges', 'hackathons'],
  ['interview prep', 'interviewprep'],
  ['freelance platforms', 'freelance'],
  ['other ways to monetization comming soon', 'monetization'],
  // [1.3] Events | Communities | Groups | Networking
  ['events meetups conferences', 'events'],
  ['facebook groups', 'facebookgroups'],
  ['linkedin groups', 'linkedingroups'],
  ['subreddits', 'subreddits'],
  ['discord servers', 'discordservers'],
  ['slack communities groups', 'slackcommunities'],
  ['online forums discussions communities', 'forums'],
  ['x accounts communities', 'xaccounts'],
  ['platform to discover local events networking', 'localevents'],
  // [2.1] Development Environments & Coding Tools
  ['ide development environment code editors', 'ide'],
  ['android sdk sdk manager command line tools', 'androidsdk'],
  ['android emulators virtual devices', 'emulators'],
  ['android device management adb utilities', 'adbtools'],
  ['gradle build tools build configuration', 'gradle'],
  ['kotlin java development tooling', 'kotlintooling'],
  // [2.2] Programming Languages, Frameworks & App Development
  ['kotlin libraries frameworks', 'kotlinlibraries'],
  ['java libraries frameworks for android', 'javalibraries'],
  ['jetpack compose declarative ui frameworks', 'compose'],
  ['android views xml ui development libraries', 'xmlui'],
  ['native c c development android ndk', 'ndk'],
  ['android app templates project scaffolding', 'apptemplates'],
  // [2.3] UI/UX Design, Prototyping & Design Systems
  ['ui ux design software', 'uiuxtools'],
  ['wireframing interactive prototyping', 'wireframing'],
  ['mobile app design systems component libraries', 'designsystems'],
  ['material design android ui guidelines', 'materialdesign'],
  ['design to code figma to android tools', 'designtocode'],
  ['icon logo app branding design', 'appbranding'],
  // [3.1] UI Components, Navigation & Visual Development
  ['jetpack compose ui component libraries', 'composecomponents'],
  ['android views xml widget libraries', 'xmlwidgets'],
  ['navigation routing libraries', 'navigation'],
  ['lists grids tables recyclerview utilities', 'listsgrids'],
  ['forms input fields validation libraries', 'forms'],
  ['image loading cropping transformation libraries', 'imageloading'],
  ['bottom sheets dialogs menus ui utilities', 'dialogs'],
  ['rich text markdown html rendering', 'richtext'],
  // [3.2] App Architecture, State Management & Code Quality
  ['app architecture design pattern libraries', 'architecture'],
  ['dependency injection service locators', 'dependencyinjection'],
  ['state management ui state libraries', 'statemanagement'],
  ['reactive programming coroutines flow', 'coroutines'],
  ['lifecycle viewmodel utilities', 'lifecycle'],
  ['static analysis linting code quality', 'staticanalysis'],
  ['navigation architecture deep link routing', 'deeplinks'],
  // [3.3] Data Storage, Databases & Synchronization
  ['local relational databases room sqlite alternatives', 'localdb'],
  ['key value storage preferences', 'keyvaluestorage'],
  ['datastore typed local settings', 'datastore'],
  ['file systems documents media storage', 'filestorage'],
  ['offline first data management', 'offlinefirst'],
  ['background work scheduled tasks', 'backgroundwork'],
  // [4.1] Backend, APIs & Cloud Integration
  ['backend as a service baas', 'baas'],
  ['backend frameworks for mobile applications', 'backendframeworks'],
  ['rest api clients networking libraries', 'apiclients'],
  ['api testing request inspection', 'apitesting'],
  ['authentication oauth 2 0 openid connect', 'auth'],
  ['cloud storage file upload services', 'cloudstorage'],
  ['api design documentation mock servers', 'apidesign'],
  ['websocket real time communication', 'websockets'],
  // [4.2] Testing, Quality Assurance & Device Compatibility
  ['unit testing frameworks', 'unittesting'],
  ['ui testing instrumentation testing', 'uitesting'],
  ['mocking fakes test data libraries', 'mocking'],
  ['api integration testing', 'integrationtesting'],
  ['android version device compatibility testing', 'compatibility'],
  ['beta testing tester distribution', 'betatesting'],
  ['jetpack compose testing tools', 'composetesting'],
  ['end to end automated app testing', 'e2etesting'],
  // [4.3] Debugging, Profiling & Developer Productivity
  ['android debugging log inspection', 'debugging'],
  ['android studio profiler performance analysis', 'profiling'],
  ['database local storage inspection', 'dbinspection'],
  ['network traffic inspection debugging', 'networkinspection'],
  ['layout inspector ui debugging', 'layoutinspector'],
  ['memory leak detection heap analysis', 'memoryleaks'],
  ['developer menus in app debugging libraries', 'devmenus'],
  // [5.1] App Publishing, Distribution & Store Optimization
  ['google play console publishing tools', 'playconsole'],
  ['alternative android app stores', 'altstores'],
  ['pre launch reports store quality checks', 'prelaunch'],
  ['app release tracking version availability', 'releasetracking'],
  ['localization store listing translation', 'localization'],
  ['apk aab hosting direct distribution', 'apkhosting'],
  ['app store screenshot promotional graphic generators', 'screenshots'],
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
if (!/'appdev-android':\s*\{/.test(s.split('const SLUGIFY')[1] || '')) {
  s = s.replace(slugRe, (m) => `${m}  'appdev-android': {${EOL}${slugBody}${EOL}  },${EOL}`);
  console.log('SLUGIFY patched:', slugPairs.length, 'entries');
} else {
  console.log('SLUGIFY already has appdev-android');
}

fs.writeFileSync(P, s);
