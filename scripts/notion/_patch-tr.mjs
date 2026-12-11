/** One-off: injects the trading SLUGIFY block into 14-build-pages-sheet.mjs. */
import fs from 'node:fs';
const P = 'scripts/notion/14-build-pages-sheet.mjs';
let s = fs.readFileSync(P, 'utf8');
const EOL = s.includes('\r\n') ? '\r\n' : '\n';
const pairs = [
  // [1.1] Learning Resources
  ['youtube channels', 'ytube'], ['courses', 'courses'],
  ['specific youtube playlists videos', 'ytubeplaylists'],
  ['books e books', 'books'], ['podcasts interviews', 'podcasts'],
  ['blogs magazines publications', 'blogs'], ['newsletters', 'newsletters'],
  // [1.2] Tools & Platforms
  ['all brokers discount full service', 'brokers'],
  ['charting platforms', 'charting'],
  ['screeners stock analysis', 'screeners'],
  ['options analytics tools strategy builders', 'optionstools'],
  ['algo trading platforms', 'algotrading'],
  ['paper trading platforms', 'papertrading'],
  ['mutual funds investment platforms', 'mutualfunds'],
  // [1.3] Key Information to Keep an Eye on
  ['economic calendar', 'economiccalendar'],
  ['corporate earnings calendar', 'earningscalendar'],
  ['bulk block deal trackers', 'bulkdeals'],
  ['fii dii data trackers', 'fiidii'],
  ['ipo information resources', 'ipo'],
  ['dividend information resources', 'dividends'],
  // [2.1] Other Investment Platforms
  ['fd opening platforms aggregators banks nbfc', 'fixeddeposits'],
  ['thematic and model based investing platforms', 'thematicinvesting'],
  ['wealth management platforms', 'wealthmanagement'],
  ['instruments to invest or trade', 'instruments'],
  // ⚠️ Notion marks this one "( Rich Text Page )" in the title — it is prose, not a table.
  ['key terms abbreviations glossary rich text page', 'glossary'],
  ['key terms abbreviations glossary', 'glossary'],
  // [2.2] Additional Helper Resources
  ['chrome extensions', 'chromeextensions'],
  ['stock exchanges', 'stockexchanges'],
  ['ted talks', 'tedtalks'],
  ['movies documentaries series', 'movies'],
  // [2.3] Networking | Community | Meetups
  ['events meetups conferences summits expo', 'events'],
  ['subreddits', 'subreddits'], ['facebook groups', 'facebookgroups'],
  ['linkedin groups', 'linkedingroups'], ['discord servers', 'discordservers'],
  ['platform to discover local events networking', 'networking'],
];
const body = pairs.map(([k, v]) => `    '${k}': '${v}',`).join(EOL);
const re = /const SLUGIFY = \{\r?\n/;
if (!/ {2}trading: \{\r?\n {4}'youtube channels'/.test(s)) {
  s = s.replace(re, (m) => `${m}  trading: {${EOL}${body}${EOL}  },${EOL}`);
  fs.writeFileSync(P, s);
  console.log('SLUGIFY patched:', pairs.length);
} else {
  console.log('already patched');
}
