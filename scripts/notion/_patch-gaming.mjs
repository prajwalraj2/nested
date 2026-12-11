/** One-off: injects the gaming MANUAL_MATCH + SLUGIFY blocks into 14-build-pages-sheet.mjs. */
import fs from 'node:fs';
const P = 'scripts/notion/14-build-pages-sheet.mjs';
let s = fs.readFileSync(P, 'utf8');
const EOL = s.includes('\r\n') ? '\r\n' : '\n';

/*
  Gaming is a near-total replacement. The live domain is GENERAL GAMING CONTENT (YouTube
  channels, blogs, mobile games, Indian gamers to follow); the Notion page is a COMPETITIVE
  ESPORTS TOOLKIT (aim trainers, bracket generators, VOD review, roster management).
  Only one live page genuinely survives the move.
*/
const manualPairs = [
  // Live "📡 Streaming Platform" (4r: LOCO, Twitch, YouTube Streaming, Rooter) is exactly
  // Notion's gaming livestreaming platform list. Verified by reading the rows.
  ["'gaming livestreaming platforms'", "'streamingplatform'"],
];

const manualBody = manualPairs.map(([k, v]) => `    ${k}: ${v},`).join(EOL);

if (!/\bgaming:\s*\{/.test(s.split('const SLUGIFY')[0])) {
  const re = /^(\};\s*\nconst RENAMES)/m;
  s = s.replace(re, (m) =>
    `  gaming: {${EOL}` +
    `    /*${EOL}` +
    `      Live nav pages Notion drops, kept-but-unlisted. None has an equivalent in the${EOL}` +
    `      new esports structure:${EOL}` +
    `        ytube(25r), podcasts(3r), blogs(10r), instagrampages(7r), mobilegames(6r),${EOL}` +
    `        downloadgames(10r), esportgames(9r), tournaments(18r), topindiangamers(8r),${EOL}` +
    `        experts(8r), otherwebsites(5r), events(6r), facebookgroups(9r),${EOL}` +
    `        niches / ytubecc / competition / streaming (rich_text)${EOL}` +
    `    */${EOL}` +
    `${manualBody}${EOL}` +
    `  },${EOL}` +
    m
  );
  console.log('MANUAL_MATCH patched');
} else {
  console.log('MANUAL_MATCH already has gaming');
}

const slugPairs = [
  // [1.1] Competitive Gaming Platforms & Ecosystem Directories
  ['esports game directories', 'esportsdirectories'],
  ['game specific competitive ecosystem directories', 'ecosystemdirectories'],
  ['professional esports league directories', 'leaguedirectories'],
  ['official game esports portals', 'officialportals'],
  ['amateur to professional pathway resources', 'propathway'],
  // [1.2] Player Statistics, Rankings & Performance Tracking
  ['player statistics match history trackers', 'statstrackers'],
  ['global regional leaderboards', 'leaderboards'],
  ['competitive rankings rating trackers', 'ratingtrackers'],
  ['match performance analytics', 'matchanalytics'],
  ['game specific stat trackers', 'gamestattrackers'],
  // [1.3] Aim Trainers, Practice & Skill Improvement
  ['aim trainers', 'aimtrainers'],
  ['mechanical skill practice tools', 'skillpractice'],
  ['game specific training applications', 'trainingapps'],
  ['crosshair sensitivity calculators', 'crosshaircalc'],
  // [2.1] Gameplay Analysis, Replays & VOD Review
  ['replay analysis platforms', 'replayanalysis'],
  ['match demo replay viewers', 'replayviewers'],
  ['vod review annotation tools', 'vodreview'],
  ['tactical analysis map review', 'tacticalanalysis'],
  // [2.2] Scrims, Team Finding, LFG & Tryouts
  ['looking for group lfg platforms', 'lfgplatforms'],
  ['scrim practice match marketplaces', 'scrims'],
  ['team recruitment tryout listings', 'tryouts'],
  ['amateur team formation tools', 'teamformation'],
  ['roster management availability scheduling', 'rostermanagement'],
  // [2.3] Esports Coaching, Training & Team Performance
  ['online esports coaching platforms', 'coachingplatforms'],
  ['game specific coaching marketplaces', 'coachingmarketplaces'],
  ['training schedules goal tracking', 'trainingschedules'],
  ['player development feedback tools', 'playerdevelopment'],
  // [3.1] Tournament Discovery & Competitive Calendars
  ['esports tournament directories', 'tournamentdirectories'],
  ['upcoming competition calendars', 'competitioncalendars'],
  ['online tournament discovery', 'tournamentdiscovery'],
  ['open qualifiers grassroots leagues', 'openqualifiers'],
  // [3.2] Tournament Registration, Brackets & Match Management
  ['tournament registration platforms', 'tournamentregistration'],
  ['bracket generators tournament organizers', 'bracketgenerators'],
  ['round robin league management', 'roundrobin'],
  ['match scheduling score reporting', 'matchscheduling'],
  // [3.3] Esports Tournament Organizer & League Operations
  ['end to end tournament management systems', 'tournamentsystems'],
  ['league and season management', 'seasonmanagement'],
  ['team and player registration databases', 'registrationdatabases'],
  ['rulebooks eligibility and competition compliance', 'rulebooks'],
  // [4.1] Esports Organizations, Teams & Player Management
  ['team communication and task management', 'teamcommunication'],
  ['esports organization directories and databases', 'orgdirectories'],
  // [4.2] Esports Statistics, Tournament Data & Research
  ['tournament databases and historical results', 'tournamentdatabases'],
  ['prize money and player achievement databases', 'prizemoney'],
  ['competitive rankings and team histories', 'teamhistories'],
  // [4.3] Live Streaming Platforms
  ['gaming livestreaming platforms', 'streamingplatform'],
  ['mobile game streaming platforms', 'mobilestreaming'],
  ['indian and international streaming ecosystems', 'streamingecosystems'],
  // [5.1] Streaming Software, Capture & Broadcast Production
  ['livestreaming and recording software', 'streamingsoftware'],
  ['screen and gameplay capture', 'gameplaycapture'],
  ['capture cards and broadcast hardware', 'capturecards'],
  ['stream scene management', 'scenemanagement'],
  // [5.2] Stream Overlays, Alerts, Widgets & Interactive Features
  ['stream overlays and layouts', 'streamoverlays'],
  ['stream graphics and scene assets', 'streamgraphics'],
  // [5.3] Video Editing, Clips, Highlights & Repurposing
  ['gameplay video editors', 'videoeditors'],
  ['automatic highlight and clip generators', 'clipgenerators'],
  ['long video to short video repurposing', 'repurposing'],
  ['vertical video and shorts reels editing', 'verticalvideo'],
];

// A duplicate slug here becomes an unreachable page on the live site.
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
if (!/\bgaming:\s*\{/.test(s.split('const SLUGIFY')[1] || '')) {
  s = s.replace(slugRe, (m) => `${m}  gaming: {${EOL}${slugBody}${EOL}  },${EOL}`);
  console.log('SLUGIFY patched:', slugPairs.length, 'entries');
} else {
  console.log('SLUGIFY already has gaming');
}

fs.writeFileSync(P, s);
