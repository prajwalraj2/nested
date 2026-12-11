/**
 * scripts/notion/_gen-appdev-crossplatform.mjs — generates
 * appdev-crossplatform-descriptions.json. READ ONLY; writes one JSON file for h9.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'On-page descriptions for the 81 pages under /appdev/crossplatform. 40-155 chars so each ' +
  'clears META_BORROW_FLOOR and is not truncated. NO ROW COUNTS. NO EM DASHES. ' +
  'WARNING - SIBLING ROOTS. /android and /ios are both migrated and share many slugs with ' +
  'this root. The duplicate check at the bottom compares against them, so any line that ' +
  'drifted into an Android or iOS phrasing will be caught. Lines here say cross-platform, ' +
  'Flutter, React Native, or "one codebase" wherever the subject allows. ' +
  'WARNING - 2.1 IS SEVEN PAGES THAT ALL SAY "FRAMEWORKS". They are told apart by WHAT KIND ' +
  'OF OUTPUT each produces: crossplatformframeworks compile to native, hybridframeworks wrap ' +
  'a web view, kotlinmultiplatform shares logic but not UI, uilibraries are widget sets, ' +
  'desktopframeworks target desktop and web, nativebridge connects to platform code, ' +
  'nativeplugins are prebuilt device-feature modules. ' +
  'WARNING - TWO ACCESSIBILITY PAGES. 2.3 accessibilitytools BUILDS accessible UI; 3.2 ' +
  'accessibilitytesting CHECKS it. ' +
  'WARNING - 2.2 debugging vs 3.2 testing: debugging inspects a running app, testing proves ' +
  'code before release. ' +
  'nichesubfields and interviewprep have no rows; otherwaystomonetization is UPCOMING.';

const rows = [
  // [1.1] Learning Resources
  ['ytube', 'YouTube channels teaching cross-platform app development.'],
  ['courses', 'Courses covering Flutter, React Native and cross-platform development.'],
  ['ytubeplaylists', 'Full-length playlists working through cross-platform app builds.'],
  ['podcasts', 'Podcasts and interviews with developers shipping from one codebase.'],
  ['nichesubfields', 'The sub-fields within cross-platform development, and what each involves.'],
  ['newsletters', 'Newsletters tracking Flutter, React Native and multiplatform releases.'],
  ['blogs', 'Blogs and publications covering cross-platform frameworks and tooling.'],
  ['references', 'Framework docs for Flutter, React Native and the other shared toolchains.'],
  ['books', 'Books on cross-platform development, Flutter and React Native.'],

  // [1.2] Job | Career | Freelancing | Monetization
  ['jobboards', 'Job boards listing cross-platform and mobile developer roles.'],
  ['internships', 'Internship and entry-level platforms for a first cross-platform role.'],
  ['resumebuilders', 'Resume builders and ATS checkers for cross-platform developer applications.'],
  ['portfolioplatforms', 'Platforms for showing apps you shipped to several stores from one codebase.'],
  ['interviewprep', 'Interview preparation covering Flutter, React Native and mobile architecture.'],
  ['opensource', 'Finding cross-platform projects that accept outside contributions.'],
  ['hackathons', 'Hackathons and competitions worth entering with a cross-platform build.'],
  ['freelanceplatforms', 'Freelance marketplaces where cross-platform developers find client work.'],
  ['otherwaystomonetization', 'Further ways to earn from cross-platform development. Coming soon.'],

  // [1.3] Networking | Communities | Events | Groups
  ['events', 'Conferences and meetups for Flutter, React Native and multiplatform work.'],
  ['facebookgroups', 'Facebook groups for cross-platform developers, covering help and jobs.'],
  ['linkedingroups', 'LinkedIn groups for cross-platform and mobile engineering professionals.'],
  ['subreddits', 'Subreddits for Flutter, React Native and cross-platform developers.'],
  ['discordservers', 'Discord servers with live help on cross-platform frameworks.'],
  ['slackcommunities', 'Slack communities for cross-platform framework developers.'],
  ['onlineforums', 'Forums for working through cross-platform development problems.'],
  ['xaccounts', 'X accounts worth following for cross-platform framework news.'],
  ['localevents', 'Platforms for finding local mobile and cross-platform developer meetups.'],

  // [2.1] Development & Framework Tools
  // Told apart by what each produces, not by the word "framework".
  ['crossplatformframeworks', 'Frameworks that compile one codebase to genuinely native apps.'],
  ['hybridframeworks', 'Hybrid frameworks that wrap a web app inside a native shell.'],
  ['kotlinmultiplatform', 'Kotlin Multiplatform, which shares business logic while UI stays native.'],
  ['uilibraries', 'Widget and component libraries for building cross-platform interfaces.'],
  ['desktopframeworks', 'Frameworks that target desktop and web from the same mobile codebase.'],
  ['nativebridge', 'Bridges and interop tools for calling platform code from shared code.'],
  ['nativeplugins', 'Prebuilt plugins exposing device features to a cross-platform app.'],

  // [2.2] Coding & Developer Productivity Tools
  ['ide', 'Editors and IDEs set up for cross-platform framework development.'],
  ['scaffolding', 'CLI tools that scaffold a new cross-platform project and its structure.'],
  ['packagemanagers', 'Package managers and dependency tooling for shared codebases.'],
  ['codegeneration', 'Code generation that removes boilerplate from a shared codebase.'],
  ['codequality', 'Linting and formatting that keep a shared codebase consistent.'],
  ['debugging', 'Inspecting a running cross-platform app and its runtime state.'],
  ['aicoding', 'AI assistants that suggest and complete cross-platform code.'],
  ['apiclients', 'HTTP clients and request tools for calling APIs from shared code.'],

  // [2.3] UI/UX Design & Prototyping Tools
  ['uiuxtools', 'Design and prototyping tools for apps that ship to several platforms at once.'],
  ['designsystems', 'Design systems and UI kits built for cross-platform consistency.'],
  ['iconlibraries', 'Icon, illustration and asset libraries for cross-platform interfaces.'],
  ['animation', 'Animation and microinteraction tools for motion in a shared UI.'],
  ['responsivelayout', 'Tools for previewing a layout across phone, tablet and desktop sizes.'],
  // BUILDS accessible UI. Compare accessibilitytesting, which checks it.
  ['accessibilitytools', 'Building accessible UI that works across every platform you target.'],

  // [3.1] Backend, APIs & Data Management
  ['baas', 'Backend-as-a-service platforms a cross-platform app can use directly.'],
  ['backendframeworks', 'Backend frameworks and app servers behind a cross-platform client.'],
  ['apidevelopment', 'Designing and documenting the API a shared codebase consumes.'],
  ['auth', 'Authentication and identity management across every platform you ship to.'],
  ['databases', 'Databases and local storage for cross-platform applications.'],
  ['statemanagement', 'State management libraries for Flutter, React Native and friends.'],
  ['datasync', 'Data sync and offline-first tools for apps that lose connection.'],
  ['pushnotifications', 'Push notification services that reach both iOS and Android users.'],
  ['filestorage', 'File, image and media storage for content a shared app handles.'],

  // [3.2] Testing & Quality Assurance Tools
  ['unittesting', 'Unit testing frameworks for logic in a shared codebase.'],
  ['widgettesting', 'Widget and component testing for cross-platform UI pieces.'],
  ['e2etesting', 'End-to-end tests covering a user journey on every platform you ship to.'],
  ['mobiletesting', 'Automated mobile testing that runs a build without a person driving.'],
  ['compatibility', 'Checking a shared build across devices and operating system versions.'],
  ['devicefarms', 'Cloud device farms for testing a shared build on real hardware.'],
  ['visualtesting', 'UI automation and visual regression testing for shared interfaces.'],
  ['profiling', 'Profiling performance, memory and battery across platforms from one build.'],
  ['crashreporting', 'Crash reporting that aggregates errors from every platform in one place.'],
  // CHECKS accessibility. Compare accessibilitytools, which builds it.
  ['accessibilitytesting', 'Auditing a cross-platform app for accessibility and localisation.'],

  // [3.3] App Publishing, Operations & Growth
  ['storemanagement', 'Managing releases across both the App Store and Play Store.'],
  ['monitoring', 'Monitoring app performance and health in production.'],
  ['featureflags', 'Feature flags and remote config for changing behaviour without a release.'],
  ['abtesting', 'A/B testing and experimentation for decisions backed by real usage.'],
  ['userfeedback', 'In-app surveys and feedback tools for hearing from actual users.'],
  ['deeplinks', 'Deep linking and app links that route users consistently on each platform.'],
  ['attribution', 'Attribution and mobile marketing analytics for where installs come from.'],
  ['localization', 'Translation management for shipping one codebase in many languages.'],

  // [4.1] Collaboration & Project Management
  // ⚠️ This section was invisible to 1-map.mjs until that script was fixed; it sits outside
  //    any column_list in Notion. Six pages were silently missing from the first sheet.
  ['versioncontrol', 'Version control and source code hosting for a shared repository.'],
  ['codereview', 'Code review and pull request workflows for a team on one codebase.'],
  ['issuetracking', 'Project and issue tracking for planning what gets built next.'],
  ['teamchat', 'Team communication tools for keeping a development team in sync.'],
  ['documentation', 'Documentation and knowledge management for how a project works.'],
  ['designhandoff', 'Design handoff tools for passing specs from designer to developer.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/appdev-crossplatform-descriptions.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('pages:', ks.length);
const bad = ks.filter((k) => d[k].length < 40 || d[k].length > 155);
console.log('out of range:', bad.length ? bad.map((k) => `${k}(${d[k].length})`).join(', ') : 'none');
console.log('leading with a count:', ks.filter((k) => /^\d+\s/.test(d[k])).join(', ') || 'none');
console.log('contains an em dash:', ks.filter((k) => d[k].includes('—')).join(', ') || 'none');
const L = ks.map((k) => d[k].length);
console.log('len min', Math.min(...L), 'max', Math.max(...L), 'avg', Math.round(L.reduce((a, b) => a + b) / L.length));

const XPLAT = /\b(cross-platform|crossplatform|flutter|react native|kotlin multiplatform|multiplatform|shared|one codebase|both ios and android|app store and play store|platform)\b/i;
const generic = ks.filter((k) => !XPLAT.test(d[k]));
console.log(`lines with nothing cross-platform-specific: ${generic.length} (${generic.join(', ') || 'none'})`);

const dups = [];
for (const f of fs.readdirSync(BASE).filter((x) => x.endsWith('-descriptions.json') && x !== 'appdev-crossplatform-descriptions.json')) {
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
