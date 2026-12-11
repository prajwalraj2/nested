/**
 * scripts/notion/_gen-appdev-ios.mjs — generates appdev-ios-descriptions.json.
 * READ ONLY against the database; writes one JSON file for h9-write-descriptions.mjs.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'On-page descriptions for the 80 pages under /appdev/ios. 40-155 chars so each clears ' +
  'META_BORROW_FLOOR and is not truncated. NO ROW COUNTS. NO EM DASHES. ' +
  'WARNING - SIBLING ROOTS. /android is already migrated and /crossplatform is not; all ' +
  'three share many slugs. Every line here names something iOS-specific (Swift, SwiftUI, ' +
  'Xcode, App Store, TestFlight, Simulator) wherever the subject allows, so these pages ' +
  'stay distinguishable from their Android counterparts. The android file was written the ' +
  'same way, so cross-domain duplicate checking will catch any line that drifted. ' +
  'WARNING - TWO AUTH PAGES. 2.3 authsdks is the CLIENT SDK you drop into the app; 3.1 ' +
  'authservices is the SERVICE that verifies the user. Their lines must not be swappable. ' +
  'WARNING - TWO ACCESSIBILITY PAGES. 2.3 accessibilitytools is for BUILDING accessible ' +
  'UI; 3.2 accessibilitytesting is for CHECKING it afterwards. ' +
  'WARNING - 3.3 debugging and 3.2 testing overlap. Testing proves code works before ' +
  'release; debugging finds out what a running app is doing. ' +
  'nicheslist, interviewprep and devicefarms have no rows (no Notion database).';

const rows = [
  // [1.1] Learning Resources
  ['ytube', 'YouTube channels teaching iOS development, from first app to App Store.'],
  ['courses', 'Courses covering iOS development in Swift and SwiftUI.'],
  ['ytubeplaylist', 'Full-length playlists and video series working through iOS development.'],
  ['podcasts', 'Podcasts and interviews with working iOS and Apple platform developers.'],
  ['nicheslist', 'The sub-fields within iOS development, and what each one involves.'],
  ['blogs', 'Blogs and publications covering Swift, SwiftUI and Apple platform changes.'],
  ['newsletters', 'Newsletters tracking Swift releases, iOS libraries and WWDC news.'],
  ['references', 'Apple documentation and reference material worth keeping open.'],
  ['books', 'Books on iOS development, Swift and Apple platform architecture.'],

  // [1.2] Job | Career | Freelancing | Monetization
  ['jobboards', 'Job boards listing iOS developer roles, remote and on-site.'],
  ['internships', 'Internship and entry-level platforms for a first iOS role.'],
  ['resumebuilders', 'Resume builders and ATS checkers for iOS engineering applications.'],
  ['portfolioplatforms', 'Platforms for showing the iOS apps you have built and shipped.'],
  ['interviewprep', 'Interview preparation covering Swift, UIKit and iOS system design.'],
  ['opensource', 'Programs and sites for finding Swift projects that accept contributions.'],
  ['hackathons', 'Hackathons and coding competitions worth entering as an iOS developer.'],
  ['freelanceplatforms', 'Freelance marketplaces where iOS developers find client work.'],

  // [1.3] Community Building
  ['events', 'iOS and Apple platform conferences, meetups and summits.'],
  ['linkedingroups', 'LinkedIn groups for iOS and Apple platform engineers.'],
  ['facebookgroups', 'Facebook groups for iOS developers, covering help and job leads.'],
  ['subreddits', 'Subreddits for iOS developers, covering Swift, tooling and careers.'],
  ['discordservers', 'Discord servers for iOS developers, with live help and code review.'],
  ['slackcommunities', 'Slack communities for Swift and iOS developers.'],
  ['onlineforums', 'Forums for working through iOS and Swift development problems.'],
  ['xaccounts', 'X accounts worth following for Swift and Apple platform news.'],
  ['localevents', 'Platforms for finding local iOS and Apple developer meetups.'],

  // [2.1] Development Environment & Coding
  ['ide', 'Xcode and the other editors used to write iOS applications.'],
  ['playgrounds', 'Swift Playgrounds and online sandboxes for trying Swift without a project.'],
  ['aicoding', 'AI coding assistants that suggest and complete Swift as you type.'],
  ['packagemanagers', 'Swift Package Manager, CocoaPods and dependency management.'],
  ['codegeneration', 'Tools that generate Swift boilerplate and scaffold a new project.'],
  ['buildautomation', 'Build automation and CI systems for producing iOS builds repeatedly.'],

  // [2.2] UI Design & Prototyping
  ['uiuxtools', 'Design software for drawing an iOS app interface before it is built.'],
  ['wireframing', 'Wireframing and prototyping tools for testing an iOS flow before building it.'],
  ['designsystems', 'Design systems and component libraries to design iOS screens against.'],
  ['iconlibraries', 'Icon and asset libraries sized for iOS, including SF Symbols alternatives.'],
  ['colortypography', 'Colour and typography tools for an app that follows Apple conventions.'],
  ['mockups', 'Mockup generators for showing an app on an iPhone or iPad frame.'],
  ['designtocode', 'Tools that turn a Figma design into SwiftUI layout code.'],

  // [2.3] UI Components & App Functionality
  ['swiftuicomponents', 'Ready-made SwiftUI and UIKit components for building screens faster.'],
  ['animation', 'Animation and interaction libraries for motion inside an iOS app.'],
  ['cameramedia', 'AVFoundation and libraries for camera, photo library and media on iOS.'],
  ['pushnotifications', 'APNs and push notification services for reaching iPhone users.'],
  // BUILDING accessible UI. Compare accessibilitytesting, which checks it.
  ['accessibilitytools', 'Tools for building iOS interfaces that work with VoiceOver and Dynamic Type.'],
  // The CLIENT SDK. Compare authservices, which is the backend that verifies the user.
  ['authsdks', 'Sign in with Apple and social login SDKs you add to the app itself.'],

  // [3.1] Backend, APIs & Data
  ['baas', 'Backend-as-a-service platforms an iOS app can talk to without a server.'],
  ['backendframeworks', 'Server frameworks for writing the backend an iOS app depends on.'],
  ['databases', 'Databases and cloud data storage behind an iOS application.'],
  ['apitesting', 'Developing an API and testing what the iOS client receives back.'],
  ['apiclients', 'Networking libraries for calling an API from Swift.'],
  // The SERVICE that verifies the user. Compare authsdks, the in-app client.
  ['authservices', 'Services that verify who a user is behind an iOS app sign-in.'],
  ['filestorage', 'File storage and media delivery for content an iOS app serves or uploads.'],
  ['realtimedata', 'Real-time sync services for keeping iPhone and iPad clients in step.'],
  ['offlinestorage', 'Core Data, SwiftData and local persistence for working offline.'],

  // [3.2] Testing & Quality Assurance
  ['unittesting', 'XCTest and unit testing frameworks for proving Swift logic works.'],
  ['testautomation', 'Automation tools for running iOS test suites without a person driving.'],
  ['devicefarms', 'Cloud device farms for running iOS tests on hardware you do not own.'],
  ['realdevicetesting', 'Platforms for testing a build on real iPhone and iPad hardware.'],
  ['betatesting', 'TestFlight and beta distribution for getting builds to real testers.'],
  // CHECKING accessibility. Compare accessibilitytools, which builds it.
  ['accessibilitytesting', 'Auditing an iOS app against accessibility requirements before release.'],
  ['visualtesting', 'Screenshot and visual regression testing for iOS interface changes.'],
  ['performancetesting', 'Load and performance testing for how an iOS app behaves under pressure.'],

  // [3.3] Debugging, Profiling & Code Quality
  ['debugging', 'Debugging and inspection tools for what a running iOS app is doing.'],
  ['profiling', 'Instruments and profilers for finding where memory and CPU go.'],
  ['crashreporting', 'Crash reporting and error monitoring for iOS builds already in the field.'],
  ['staticanalysis', 'SwiftLint and static analysis that catch problems before the app runs.'],
  ['codeformatting', 'Formatters and style enforcement for keeping Swift consistent.'],
  ['codereview', 'Code review and quality analysis tools for an iOS codebase.'],
  ['networkinspection', 'Watching the network traffic an iOS app actually sends.'],

  // [4.1] App Store Publishing & Optimization
  ['appstoreconnect', 'App Store Connect and the tools around submitting a release.'],
  ['aso', 'App Store Optimization for how an app ranks and converts on the store.'],
  ['screenshots', 'Generators for App Store screenshots and preview videos.'],
  ['appicons', 'App icon and listing asset generators at every size Apple requires.'],
  ['reviewmanagement', 'Managing App Store reviews and ratings after release.'],
  ['distribution', 'Enterprise distribution and alternative marketplaces beyond the App Store.'],

  // [4.2] Device, Simulator & Developer Utilities
  ['simulators', 'iOS Simulator and virtual devices for testing without hardware.'],
  ['devicemanagement', 'Utilities for managing connected iPhones and iPads from a Mac.'],
  ['simulatorcontrol', 'Driving and automating the iOS Simulator from the command line.'],
  ['screenrecording', 'Screen recording and demo capture from an iPhone, iPad or Simulator.'],
  ['logviewing', 'Viewing device logs and system diagnostics from a running iPhone.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/appdev-ios-descriptions.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('pages:', ks.length);
const bad = ks.filter((k) => d[k].length < 40 || d[k].length > 155);
console.log('out of range:', bad.length ? bad.map((k) => `${k}(${d[k].length})`).join(', ') : 'none');
console.log('leading with a count:', ks.filter((k) => /^\d+\s/.test(d[k])).join(', ') || 'none');
console.log('contains an em dash:', ks.filter((k) => d[k].includes('—')).join(', ') || 'none');
const L = ks.map((k) => d[k].length);
console.log('len min', Math.min(...L), 'max', Math.max(...L), 'avg', Math.round(L.reduce((a, b) => a + b) / L.length));

/*
  The sibling-root test, as used for /android. A line with nothing iOS-specific will read
  identically to the Android or cross-platform page of the same name. Some subjects are
  genuinely platform-neutral, so this is a warning to review rather than a failure.
*/
const IOS_SPECIFIC = /\b(ios|swift|swiftui|uikit|xcode|apple|app store|testflight|simulator|iphone|ipad|voiceover|instruments|cocoapods|core data|swiftdata|wwdc|mac)\b/i;
const generic = ks.filter((k) => !IOS_SPECIFIC.test(d[k]));
console.log(`lines with nothing iOS-specific: ${generic.length} (${generic.join(', ') || 'none'})`);

const dups = [];
for (const f of fs.readdirSync(BASE).filter((x) => x.endsWith('-descriptions.json') && x !== 'appdev-ios-descriptions.json')) {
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
