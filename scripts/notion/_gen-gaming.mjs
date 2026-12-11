/**
 * scripts/notion/_gen-gaming.mjs — generates gaming-descriptions.json.
 * READ ONLY against the database; writes one JSON file for 9-write-descriptions.mjs.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'On-page descriptions for the 57 pages in gaming navigation. 40-155 chars so each clears ' +
  'META_BORROW_FLOOR and is not truncated. NO ROW COUNTS. NO EM DASHES. ' +
  'WARNING - FIVE SECTIONS ARE ABOUT TOURNAMENTS and read almost alike unless each is ' +
  'pinned to a different ROLE: 1.1 is finding the ecosystem, 3.1 is a PLAYER finding ' +
  'something to enter, 3.2 is running the bracket once people have entered, 3.3 is an ' +
  'ORGANISER running a whole league, 4.2 is RESEARCHING results that already happened. ' +
  'The verb at the front of each line carries that distinction. ' +
  'WARNING - OVERLAPS /youtuber AND /videoediting at 5.1 to 5.3, and /gamedev throughout. ' +
  'Here the reader is a COMPETITIVE PLAYER or STREAMER, never a developer building a game ' +
  'and never a general video editor. Wording stays on gameplay and broadcast. ' +
  'WARNING - streamingecosystems covers Indian AND international services but carries no ' +
  'per-row geo codes, so the description says both in words. No other line names a country.';

const rows = [
  // [1.1] Competitive Gaming Platforms & Ecosystem Directories
  ['esportsdirectories', 'Directories of games with an established competitive esports scene.'],
  ['ecosystemdirectories', 'Per-game guides to how each title organises its competitive ecosystem.'],
  ['leaguedirectories', 'Directories of professional esports leagues and their structures.'],
  ['officialportals', 'Official esports portals run by the game publishers themselves.'],
  ['propathway', 'Resources mapping the route from amateur play to a professional roster.'],

  // [1.2] Player Statistics, Rankings & Performance Tracking
  ['statstrackers', 'Trackers for reviewing your own match history and performance over time.'],
  ['leaderboards', 'Global and regional leaderboards for seeing where you place.'],
  ['ratingtrackers', 'Rating and ranking trackers for following competitive progression.'],
  ['matchanalytics', 'Analytics tools that break down what actually happened in a match.'],
  ['gamestattrackers', 'Stat trackers built for one specific title rather than many.'],

  // [1.3] Aim Trainers, Practice & Skill Improvement
  ['aimtrainers', 'Aim trainers for drilling accuracy and reaction speed outside a match.'],
  ['skillpractice', 'Practice tools for building the mechanical skills a game demands.'],
  ['trainingapps', 'Training applications built around one game and its mechanics.'],
  ['crosshaircalc', 'Crosshair and sensitivity calculators for dialling in your settings.'],

  // [2.1] Gameplay Analysis, Replays & VOD Review
  ['replayanalysis', 'Platforms for analysing replays and finding where a round was lost.'],
  ['replayviewers', 'Viewers for opening match demos and stepping through them.'],
  ['vodreview', 'VOD review and annotation tools for marking up footage with notes.'],
  ['tacticalanalysis', 'Tools for reviewing map control, positioning and tactical decisions.'],

  // [2.2] Scrims, Team Finding, LFG & Tryouts
  ['lfgplatforms', 'Looking-for-group platforms for finding people to queue with.'],
  ['scrims', 'Marketplaces for arranging scrims and practice matches against other teams.'],
  ['tryouts', 'Listings for team recruitment and open tryouts.'],
  ['teamformation', 'Tools for putting an amateur team together from scratch.'],
  ['rostermanagement', 'Tools for managing a roster and tracking who is available to play.'],

  // [2.3] Esports Coaching, Training & Team Performance
  ['coachingplatforms', 'Platforms for booking esports coaching sessions online.'],
  ['coachingmarketplaces', 'Coaching marketplaces organised around one specific game.'],
  ['trainingschedules', 'Tools for setting a training schedule and tracking goals against it.'],
  ['playerdevelopment', 'Tools for giving players structured feedback and tracking development.'],

  // [3.1] Tournament Discovery & Competitive Calendars
  ['tournamentdirectories', 'Directories for finding esports tournaments you can enter.'],
  ['competitioncalendars', 'Calendars of upcoming competitions and when registration opens.'],
  ['tournamentdiscovery', 'Discovery tools for finding online tournaments across games.'],
  ['openqualifiers', 'Open qualifiers and grassroots leagues anyone can sign up for.'],

  // [3.2] Tournament Registration, Brackets & Match Management
  ['tournamentregistration', 'Platforms for taking tournament sign-ups and managing entries.'],
  ['bracketgenerators', 'Bracket generators for building a tournament draw.'],
  ['roundrobin', 'Tools for running round-robin formats and league tables.'],
  ['matchscheduling', 'Tools for scheduling matches and collecting score reports.'],

  // [3.3] Esports Tournament Organizer & League Operations
  ['tournamentsystems', 'End-to-end systems for running a tournament from entry to final.'],
  ['seasonmanagement', 'Tools for operating a league across a full competitive season.'],
  ['registrationdatabases', 'Databases for keeping team and player registrations in order.'],
  ['rulebooks', 'Rulebooks and compliance resources covering eligibility and conduct.'],

  // [4.1] Esports Organizations, Teams & Player Management
  ['teamcommunication', 'Communication and task tools for keeping a team organised day to day.'],
  ['orgdirectories', 'Directories and databases of esports organisations.'],

  // [4.2] Esports Statistics, Tournament Data & Research
  ['tournamentdatabases', 'Databases of past tournaments and their historical results.'],
  ['prizemoney', 'Databases of prize money won and individual player achievements.'],
  ['teamhistories', 'Records of competitive rankings and how teams have placed over time.'],

  // [4.3] Live Streaming Platforms
  ['streamingplatform', 'Platforms for livestreaming gameplay to an audience.'],
  ['mobilestreaming', 'Streaming platforms built around mobile games and phone broadcasts.'],
  // Covers both markets and has no per-row geo codes, so it says so in words.
  ['streamingecosystems', 'Streaming services across the Indian and international gaming markets.'],

  // [5.1] Streaming Software, Capture & Broadcast Production
  ['streamingsoftware', 'Software for broadcasting and recording a gameplay stream.'],
  ['gameplaycapture', 'Tools for capturing screen and gameplay footage cleanly.'],
  ['capturecards', 'Capture cards and broadcast hardware for a console or dual-PC setup.'],
  ['scenemanagement', 'Tools for building and switching stream scenes during a broadcast.'],

  // [5.2] Stream Overlays, Alerts, Widgets & Interactive Features
  ['streamoverlays', 'Overlays and layouts for giving a stream its on-screen furniture.'],
  ['streamgraphics', 'Graphics and scene assets for dressing up a stream.'],

  // [5.3] Video Editing, Clips, Highlights & Repurposing
  ['videoeditors', 'Editors for cutting gameplay footage into a finished video.'],
  ['clipgenerators', 'Tools that find and cut highlight clips out of a long session automatically.'],
  ['repurposing', 'Tools for turning a long video into short clips for other platforms.'],
  ['verticalvideo', 'Editors for cutting vertical shorts and reels from gameplay.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/gaming-descriptions.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('pages:', ks.length);
const bad = ks.filter((k) => d[k].length < 40 || d[k].length > 155);
console.log('out of range:', bad.length ? bad.map((k) => `${k}(${d[k].length})`).join(', ') : 'none');
console.log('leading with a count:', ks.filter((k) => /^\d+\s/.test(d[k])).join(', ') || 'none');
console.log('contains an em dash:', ks.filter((k) => d[k].includes('—')).join(', ') || 'none');
const L = ks.map((k) => d[k].length);
console.log('len min', Math.min(...L), 'max', Math.max(...L), 'avg', Math.round(L.reduce((a, b) => a + b) / L.length));

const SCOPED = new Set(['streamingecosystems']);
const NAMES_COUNTRY = /\b(india|indian|u\.?s\.?|america|american|uk|britain)\b/i;
const leaks = ks.filter((k) => !SCOPED.has(k) && NAMES_COUNTRY.test(d[k]));
console.log('names a country outside streamingecosystems:', leaks.length ? leaks.join(', ') : 'none');

const dups = [];
for (const f of fs.readdirSync(BASE).filter((x) => x.endsWith('-descriptions.json') && x !== 'gaming-descriptions.json')) {
  const o = JSON.parse(fs.readFileSync(`${BASE}/${f}`, 'utf8'));
  for (const k of ks) if (o[k] === d[k]) dups.push(`${k} (${f.split('-')[0]})`);
}
console.log('identical to another domain:', dups.length ? dups.join(', ') : 'none');

const self = {};
let n = 0;
for (const k of ks) {
  if (self[d[k]]) { console.log('DUPLICATE WITHIN DOMAIN:', k, '==', self[d[k]]); n++; }
  self[d[k]] = k;
}
console.log('duplicates within domain:', n);
