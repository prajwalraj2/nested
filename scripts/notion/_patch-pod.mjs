/** One-off: injects podcasting MANUAL_MATCH + SLUGIFY into 14-build-pages-sheet.mjs. */
import fs from 'node:fs';
const P = 'scripts/notion/14-build-pages-sheet.mjs';
let s = fs.readFileSync(P, 'utf8');
const EOL = s.includes('\r\n') ? '\r\n' : '\n';

// ── MANUAL_MATCH ──
const manualPairs = [
  ["'specific youtube playlists videos'", "'yutbeplaylist'"],
  ["'podcasts about podcasting'", "'podcasts'"],
  ["'audio editing software'", "'audiotools'"],
  ["'professional video editing software'", "'editing'"],
  ["'royalty free music libraries'", "'stockmusic'"],
  ["'podcast hosting platforms'", "'hosting'"],
];

const manualBody = manualPairs.map(([k, v]) => `    ${k}: ${v},`).join(EOL);

if (!/podcasting:\s*\{/.test(s.split('const SLUGIFY')[0])) {
  const re = /^(\};\s*\nconst RENAMES)/m;
  s = s.replace(re, (m) =>
    `  podcasting: {${EOL}` +
    `    /*${EOL}` +
    `      Live pages Notion drops, kept-but-unlisted:${EOL}` +
    `        podcastingtools(9r), worldpodcast(17r), waysofmonetization(subcategory),${EOL}` +
    `        chromeextensions(3r), indiapodcast(7r), facebookgroups(7r), niches(rich_text),${EOL}` +
    `        experts(4r), subscription(rich_text), apps(7r), discord(table),${EOL}` +
    `        roadmap(table), aitools(7r), content(rich_text), ytubecc(rich_text),${EOL}` +
    `        consultation(rich_text), sellcourses(rich_text), stockvideo(16r), streaming(8r)${EOL}` +
    `    */${EOL}` +
    `${manualBody}${EOL}` +
    `  },${EOL}` +
    m
  );
  console.log('MANUAL_MATCH patched');
} else {
  console.log('MANUAL_MATCH already has podcasting');
}

// ── SLUGIFY ──
const slugPairs = [
  ['youtube channels', 'yutbe'], ['courses', 'courses'],
  ['specific youtube playlists videos', 'yutbeplaylist'],
  ['podcasts about podcasting', 'podcasts'],
  ['newsletters', 'newsletters'],
  ['microphones for podcasting', 'microphones'],
  ['usb and xlr microphones', 'usbxlr'],
  ['microphone arms stands and accessories', 'micaccessories'],
  ['acoustic treatment and soundproofing', 'acoustics'],
  ['audio recording software', 'audiorecording'],
  ['digital audio workstations daws', 'daws'],
  ['multitrack recording tools', 'multitrack'],
  ['voice recording applications', 'voicerecording'],
  ['remote audio interview recording', 'remoteaudio'],
  ['remote video interview recording', 'remotevideo'],
  ['separate track recording for guests', 'separatetrack'],
  ['browser based podcast recording', 'browserrecording'],
  ['video podcast recording software', 'videopodcast'],
  ['multicamera podcast recording', 'multicamera'],
  ['webcam and camera recording tools', 'webcamtools'],
  ['video podcast studio platforms', 'videostudio'],
  ['remote video production', 'remotevideoproduction'],
  ['audio editing software', 'audiotools'],
  ['noise reduction and cleanup', 'noisereduction'],
  ['voice enhancement and restoration', 'voiceenhancement'],
  ['equalization compression and limiting', 'eqcompression'],
  ['professional video editing software', 'editing'],
  ['browser based video editors', 'browsereditors'],
  ['audio video synchronization', 'avsync'],
  ['royalty free music libraries', 'stockmusic'],
  ['podcast intro and outro music', 'introoutro'],
  ['background music libraries', 'bgmusic'],
  ['sound effects libraries', 'soundeffects'],
  ['podcast hosting platforms', 'hosting'],
  ['rss feed creation and management', 'rssfeed'],
  ['podcast feed validation', 'feedvalidation'],
  ['episode publishing and scheduling', 'publishing'],
  ['apple podcasts distribution', 'applepodcasts'],
  ['spotify podcast distribution', 'spotify'],
  ['youtube and youtube music distribution', 'youtubemusic'],
  ['amazon music podcast distribution', 'amazonmusic'],
  ['podcast directory submission tools', 'directorysubmission'],
  ['podcast availability and listing management', 'listingmanagement'],
  ['podcast website builders', 'websitebuilders'],
  ['podcast specific website templates', 'websitetemplates'],
  ['embedded podcast players', 'embeddedplayers'],
  ['episode landing pages', 'landingpages'],
  ['automatic podcast clip generators', 'clipgenerators'],
  ['short form video creation', 'shortformvideo'],
  ['vertical video conversion', 'verticalvideo'],
  ['highlight and quote extraction', 'highlights'],
  ['automatic subtitle styling', 'subtitlestyling'],
  ['podcast guest discovery', 'guestdiscovery'],
  ['guest booking marketplaces', 'guestbooking'],
  ['interview scheduling', 'interviewscheduling'],
  ['guest application forms', 'guestforms'],
];

const slugBody = slugPairs.map(([k, v]) => `    '${k}': '${v}',`).join(EOL);
const slugRe = /const SLUGIFY = \{\r?\n/;
if (!/podcasting:\s*\{/.test(s.split('const SLUGIFY')[1] || '')) {
  s = s.replace(slugRe, (m) => `${m}  podcasting: {${EOL}${slugBody}${EOL}  },${EOL}`);
  console.log('SLUGIFY patched:', slugPairs.length, 'entries');
} else {
  console.log('SLUGIFY already has podcasting');
}

fs.writeFileSync(P, s);
