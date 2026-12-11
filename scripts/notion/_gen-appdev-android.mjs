/**
 * scripts/notion/_gen-appdev-android.mjs — generates appdev-android-descriptions.json.
 * READ ONLY against the database; writes one JSON file for h9-write-descriptions.mjs.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'On-page descriptions for the 96 pages under /appdev/android. 40-155 chars so each clears ' +
  'META_BORROW_FLOOR and is not truncated. NO ROW COUNTS. NO EM DASHES. ' +
  'WARNING - THIS IS ONE OF THREE SIBLING ROOTS. /ios and /crossplatform hold 40 of the same ' +
  'slugs. Every line here is Android-specific on purpose: naming Kotlin, Compose, Gradle, ' +
  'Play Console and ADB is what will keep these pages distinguishable from the iOS and ' +
  'cross-platform copies when those are migrated. A generic line would read identically ' +
  'on all three. ' +
  'WARNING - 4.2 TESTING AND 4.3 DEBUGGING LOOK ALIKE. Testing pages are about proving code ' +
  'works BEFORE release; debugging pages are about finding out what a running app is doing. ' +
  'The opening verb carries that split. ' +
  'WARNING - 3.1 UI COMPONENTS AND 3.2 ARCHITECTURE both say "libraries". 3.1 is what the ' +
  'user sees on screen, 3.2 is how the app is wired behind it. ' +
  'nichesubfields and interviewprep have no rows; otherwaystomonetization is UPCOMING, so ' +
  'its copy says so rather than implying content exists.';

const rows = [
  // [1.1] Learning Resources
  ['ytube', 'YouTube channels teaching Android development, from first app to Play Store.'],
  ['courses', 'Courses covering Android development in Kotlin and Java.'],
  ['ytubeplaylists', 'Full-length playlists and video series working through Android development.'],
  ['nichesubfields', 'The sub-fields within Android development, and what each one involves.'],
  ['podcasts', 'Podcasts and interviews with working Android developers.'],
  ['blogs', 'Blogs and publications covering Android development and platform changes.'],
  ['newsletters', 'Newsletters tracking Android releases, libraries and tooling.'],
  ['references', 'Official documentation and reference material worth keeping open.'],
  ['books', 'Books on Android development, Kotlin and mobile architecture.'],

  // [1.2] Job | Career | Freelancing | Monetization
  ['jobboards', 'Job boards listing Android developer roles, remote and on-site.'],
  ['internships', 'Internship and entry-level platforms for a first Android role.'],
  ['resumebuilders', 'Resume builders and ATS checkers tuned for mobile engineering roles.'],
  ['portfolioplatforms', 'Platforms for showing the Android apps you have built and shipped.'],
  ['opensource', 'Programs and sites for finding Android projects that accept contributions.'],
  ['hackathons', 'Hackathons and coding competitions worth entering as a mobile developer.'],
  ['interviewprep', 'Interview preparation covering Android fundamentals and system design.'],
  ['freelance', 'Freelance marketplaces where Android developers find client work.'],
  ['otherwaystomonetization', 'Further ways to earn from Android development. This page is coming soon.'],

  // [1.3] Events | Communities | Groups | Networking
  ['events', 'Android and mobile development conferences, meetups and summits.'],
  ['facebookgroups', 'Facebook groups for Android developers, covering help and job leads.'],
  ['linkedingroups', 'LinkedIn groups for Android and mobile engineering professionals.'],
  ['subreddits', 'Subreddits for Android developers, covering tooling, Kotlin and careers.'],
  ['discordservers', 'Discord servers for Android developers, with live help and code review.'],
  ['slackcommunities', 'Slack communities for Android and Kotlin developers.'],
  ['forums', 'Forums for working through Android development problems.'],
  ['xaccounts', 'X accounts worth following for Android platform and library news.'],
  ['localevents', 'Platforms for finding local Android and mobile developer meetups.'],

  // [2.1] Development Environments & Coding Tools
  ['ide', 'IDEs and code editors for writing Android applications.'],
  ['androidsdk', 'The Android SDK, SDK Manager and command-line tools behind every build.'],
  ['emulators', 'Android emulators and virtual devices for testing without real hardware.'],
  ['adbtools', 'ADB utilities for driving a connected device from the command line.'],
  ['gradle', 'Gradle build tools and configuration for how an Android app is assembled.'],
  ['kotlintooling', 'Tooling for working with Kotlin and Java in an Android project.'],

  // [2.2] Programming Languages, Frameworks & App Development
  ['kotlinlibraries', 'Kotlin libraries and frameworks built for Android development.'],
  ['javalibraries', 'Java libraries still widely used in Android codebases.'],
  ['compose', 'Jetpack Compose and declarative UI frameworks for building screens in code.'],
  ['xmlui', 'The Android Views and XML layout system, for projects not on Compose.'],
  ['ndk', 'Native C and C++ development through the Android NDK.'],
  ['apptemplates', 'Android project templates and scaffolding for starting without boilerplate.'],

  // [2.3] UI/UX Design, Prototyping & Design Systems
  ['uiuxtools', 'Design software for drawing an Android app interface before it is built.'],
  ['wireframing', 'Wireframing and prototyping tools for testing an app flow early.'],
  ['designsystems', 'Mobile design systems and component libraries to design against.'],
  ['materialdesign', 'Material Design and the Android UI guidelines apps are expected to follow.'],
  ['designtocode', 'Tools that turn a Figma design into Android layout code.'],
  ['appbranding', 'Icon, logo and branding design for a Play Store listing and launcher.'],

  // [3.1] UI Components, Navigation & Visual Development
  ['composecomponents', 'Ready-made Compose components for building screens faster.'],
  ['xmlwidgets', 'Widget libraries for the Android Views and XML layout system.'],
  ['navigation', 'Navigation libraries for moving between Android screens and back stacks.'],
  ['listsgrids', 'Libraries for lists, grids and RecyclerView-style scrolling content.'],
  ['forms', 'Android libraries for input fields and validating what users type.'],
  ['imageloading', 'Android libraries for loading, caching, cropping and transforming images.'],
  ['dialogs', 'Bottom sheets, dialogs and menus from the Android UI toolkit.'],
  ['richtext', 'Rendering rich text, Markdown and HTML inside an Android app.'],

  // [3.2] App Architecture, State Management & Code Quality
  ['architecture', 'Architecture and design pattern libraries for structuring an Android app.'],
  ['dependencyinjection', 'Dependency injection frameworks used across Android codebases.'],
  ['statemanagement', 'Holding UI state and keeping Android screens in sync with it.'],
  ['coroutines', 'Kotlin coroutines, Flow and reactive libraries for asynchronous work.'],
  ['lifecycle', 'Lifecycle and ViewModel utilities for surviving configuration changes.'],
  ['staticanalysis', 'Linters and static analysis for Kotlin and Java before the app runs.'],
  ['deeplinks', 'Deep-link routing into a specific screen of an Android app.'],

  // [3.3] Data Storage, Databases & Synchronization
  ['localdb', 'Local relational databases including Room, SQLite and the alternatives.'],
  ['keyvaluestorage', 'Key-value storage and SharedPreferences for small pieces of app state.'],
  ['datastore', 'DataStore and typed local settings, the modern replacement for preferences.'],
  ['filestorage', 'Working with the Android file system, documents and media storage.'],
  ['offlinefirst', 'Offline-first patterns for Android apps that must work without a connection.'],
  ['backgroundwork', 'WorkManager and scheduling background work outside the active app.'],

  // [4.1] Backend, APIs & Cloud Integration
  ['baas', 'Backend-as-a-service platforms that mobile apps can talk to directly.'],
  ['backendframeworks', 'Backend frameworks for writing the server a mobile app talks to.'],
  ['apiclients', 'REST clients and networking libraries for calling an API from Android.'],
  ['apitesting', 'Sending requests to an API and inspecting what the app receives back.'],
  ['auth', 'Authentication, OAuth and OpenID Connect for signing users into an app.'],
  ['cloudstorage', 'Cloud storage and upload services for content created inside an app.'],
  ['apidesign', 'Designing the API a mobile client consumes, with docs and mock servers.'],
  ['websockets', 'WebSocket libraries for real-time updates pushed into a mobile app.'],

  // [4.2] Testing, Quality Assurance & Device Compatibility
  ['unittesting', 'Unit testing frameworks for Kotlin and Java logic before it ships.'],
  ['uitesting', 'Instrumentation tests that drive a real Android app on a device.'],
  ['mocking', 'Mocks, fakes and test data for isolating Android code under test.'],
  ['integrationtesting', 'Testing the API layer an Android app depends on.'],
  ['compatibility', 'Checking an app across Android versions, screen sizes and device makers.'],
  ['betatesting', 'Beta distribution for getting Android builds in front of real testers.'],
  ['composetesting', 'Testing tools built specifically for Jetpack Compose screens.'],
  ['e2etesting', 'End-to-end automation walking a whole journey through an Android app.'],

  // [4.3] Debugging, Profiling & Developer Productivity
  ['debugging', 'Inspecting logs and debugging what a running Android app is doing.'],
  ['profiling', 'Android Studio Profiler and tools for finding where performance goes.'],
  ['dbinspection', 'Inspecting the on-device database while an Android app is running.'],
  ['networkinspection', 'Watching the network traffic an Android app actually sends.'],
  ['layoutinspector', 'Android Layout Inspector and tools for why a screen renders wrong.'],
  ['memoryleaks', 'Detecting memory leaks and analysing heap dumps in Android apps.'],
  ['devmenus', 'In-app developer menus for debugging Android builds in the field.'],

  // [5.1] App Publishing, Distribution & Store Optimization
  ['playconsole', 'Google Play Console and the tools around publishing a release.'],
  ['altstores', 'Alternative Android app stores beyond Google Play.'],
  ['prelaunch', 'Pre-launch reports and Play Store quality checks before a release.'],
  ['releasetracking', 'Tracking an Android rollout and which version users actually have.'],
  ['localization', 'Localisation and Play Store listing translation for other markets.'],
  ['apkhosting', 'Hosting APK and AAB files for distribution outside a store.'],
  ['screenshots', 'Generators for Play Store screenshots and promotional graphics.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/appdev-android-descriptions.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('pages:', ks.length);
const bad = ks.filter((k) => d[k].length < 40 || d[k].length > 155);
console.log('out of range:', bad.length ? bad.map((k) => `${k}(${d[k].length})`).join(', ') : 'none');
console.log('leading with a count:', ks.filter((k) => /^\d+\s/.test(d[k])).join(', ') || 'none');
console.log('contains an em dash:', ks.filter((k) => d[k].includes('—')).join(', ') || 'none');
const L = ks.map((k) => d[k].length);
console.log('len min', Math.min(...L), 'max', Math.max(...L), 'avg', Math.round(L.reduce((a, b) => a + b) / L.length));

/*
  The sibling-root test. /ios and /crossplatform share 40 slugs with this root, so a line that
  never names anything Android-specific will read identically once those are migrated. This is
  a warning, not a failure — some pages (job boards, podcasts) are genuinely platform-neutral.
*/
const ANDROID_SPECIFIC = /\b(android|kotlin|java|compose|gradle|adb|play|apk|aab|material|ndk|room|datastore|recyclerview|viewmodel|jetpack|mobile)\b/i;
const generic = ks.filter((k) => !ANDROID_SPECIFIC.test(d[k]));
console.log(`lines with nothing Android-specific: ${generic.length} (${generic.join(', ') || 'none'})`);

const dups = [];
for (const f of fs.readdirSync(BASE).filter((x) => x.endsWith('-descriptions.json') && x !== 'appdev-android-descriptions.json')) {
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
