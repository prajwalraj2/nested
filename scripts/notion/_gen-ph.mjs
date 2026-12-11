/**
 * scripts/notion/_gen-ph.mjs — generates photography-descriptions.json.
 * READ ONLY against the database; writes one JSON file for 9-write-descriptions.mjs.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'On-page descriptions for the 47 pages in photography navigation. 40-155 chars so each ' +
  'clears META_BORROW_FLOOR and is not truncated. ' +
  'NO ROW COUNTS, matching the fifteen domains before it. ' +
  '⚠️ IT OVERLAPS /videography AND /gdesign and the wording must keep them apart. Lighting, ' +
  'white balance, location scouting and client delivery exist in videography too. Here the ' +
  'output is a STILL FRAME — a shot, a frame, a gallery the client picks from — not a ' +
  'moving sequence. That is the whole distinction. ' +
  '⚠️ FOUR TABLES CARRY INDIA-SPECIFIC ROWS (yutbe 42 ALL / 7 IN, podcasts 16/2, ' +
  'yurbeplaylist 14/3, networking 4/1), so a visitor may see a subset. No description ' +
  'names a country. ' +
  '⚠️ NO DESKTOP EDITING PAGE: Notion has no Photoshop/Lightroom page, so editingsoftware ' +
  'is unlisted. Nothing here may imply the domain covers desktop retouching — the mobile ' +
  'editing page is explicitly mobile.';

const rows = [
  // [1.1] Learning Resources
  ['yutbe', 'YouTube channels teaching photography, from first manual exposure to paid work.'],
  ['courses', 'Photography courses covering exposure, composition, lighting and editing.'],
  ['yurbeplaylist', 'Full-length photography courses and playlists, beginner to professional.'],
  ['books', 'Books on photography, from technical craft to the seeing behind a good frame.'],
  ['podcasts', 'Podcasts and interviews with working photographers on craft and business.'],
  ['niches', 'The specialisations within photography, from weddings and portraits to product.'],
  ['blogs', 'Publications covering photography technique, gear and the people shooting.'],
  ['newsletters', 'Newsletters for photographers, covering gear, technique and industry shifts.'],

  // [1.2] Job | Career | Freelancing | Monetization
  ['portfoliobuilding', 'Platforms for hosting a photography portfolio clients will actually look at.'],
  ['jobboards', 'Job boards listing photography roles, staff and contract.'],
  ['employers', 'The kinds of organisations that hire photographers, and what each wants.'],
  ['freelance', 'Freelance marketplaces for photography commissions and client work.'],
  ['waysofmonetization', 'Ways to earn from photography beyond commissioned shoots.'],

  // [1.3] Networking | Communities | Events | Groups
  ['events', 'Photography conferences, meetups, workshops and exhibitions.'],
  ['subreddits', 'Subreddits for photographers, covering critique, gear and technique.'],
  ['facebookgroups', 'Facebook groups for photographers, covering critique, gear and client work.'],
  ['linkedingroups', 'LinkedIn groups for photographers and commercial imaging professionals.'],
  ['xaccounts', 'X accounts and communities posting photography work, gear news and critique.'],
  ['discordservers', 'Discord servers for photographers, with live critique and gear discussion.'],
  ['forums', 'Forums for photography discussion, equipment debate and image critique.'],
  ['networking', 'Platforms for finding local photography meetups and photowalks near you.'],

  // [2.1] Camera & Lens Tools
  ['cameracompare', 'Camera and lens comparison tools for weighing two bodies side by side.'],
  ['compatibility', 'Compatibility checkers for whether a lens actually fits and functions on a body.'],
  ['geardatabases', 'Gear databases and specification references for looking up any camera or lens.'],
  ['lenscompare', 'Lens comparison and field-of-view tools for seeing what a focal length gives you.'],
  ['cropfactor', 'Sensor and crop-factor calculators for equivalent focal length and depth of field.'],

  // [2.2] Lighting Tools
  ['lightingdiagrams', 'Lighting diagram tools for planning a setup before you unpack a single light.'],
  ['flashcalculators', 'Strobe and flash exposure calculators for getting power and distance right.'],
  ['inversesquare', 'Inverse-square law calculators for predicting falloff as a light moves.'],
  ['lightmeters', 'Light meter and exposure planning tools for metering a scene before the shot.'],
  ['whitebalance', 'Colour temperature and white balance tools for keeping sources matched.'],

  // [2.3] Photo Management & Culling
  ['culling', 'Culling software for getting from a thousand frames to the keepers quickly.'],
  ['cataloging', 'Catalog and library tools for finding a photo years after you took it.'],
  ['backup', 'Image backup and sync tools, because a card failure is a client call.'],
  ['archiving', 'Storage and archive management for a library that grows every shoot.'],

  // [3.1] Mobile Photography Tools
  ['cameraapps', 'Manual camera apps that give a phone real control over exposure and focus.'],
  ['rawapps', 'Mobile RAW apps for capturing files with room to edit later.'],
  // ⚠️ Explicitly mobile — the domain has no desktop editing page.
  ['apps', 'Mobile editing apps for processing photos on a phone rather than a desktop.'],
  ['mobilebackup', 'Mobile organisation and backup tools for photos that live on a phone.'],

  // [3.2] Location & Outdoor Planning
  ['locationdatabases', 'Location databases for finding places worth photographing before you travel.'],
  ['locationscouting', 'Scouting and bookmarking tools for planning and saving shoot locations.'],
  ['goldenhour', 'Sun position and golden-hour calculators for knowing when the light arrives.'],
  ['weather', 'Weather forecasting tools built around whether a shoot can go ahead.'],

  // [3.3] Client Review & Delivery
  ['proofing', 'Client proofing galleries for sharing a shoot and collecting selections.'],
  ['photoselection', 'Selection and favouriting tools so clients mark the frames they want.'],
  ['photodelivery', 'High-resolution delivery platforms for handing over the finished files.'],
  ['filetransfer', 'File transfer tools for sending image sets too large to email.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/photography-descriptions.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('pages:', ks.length);
const bad = ks.filter((k) => d[k].length < 40 || d[k].length > 155);
console.log('out of range:', bad.length ? bad.map((k) => `${k}(${d[k].length})`).join(', ') : 'none');
console.log('leading with a count:', ks.filter((k) => /^\d+\s/.test(d[k])).join(', ') || 'none');
const L = ks.map((k) => d[k].length);
console.log('len min', Math.min(...L), 'max', Math.max(...L), 'avg', Math.round(L.reduce((a, b) => a + b) / L.length));

// Four tables are country-filtered, so no description may name a market.
const NAMES_COUNTRY = /\b(india|indian|u\.?s\.?|america|american|uk|britain)\b/i;
console.log('names a country:', ks.filter((k) => NAMES_COUNTRY.test(d[k])).join(', ') || 'none');

const dups = [];
for (const f of fs.readdirSync(BASE).filter((x) => x.endsWith('-descriptions.json') && x !== 'photography-descriptions.json')) {
  const o = JSON.parse(fs.readFileSync(`${BASE}/${f}`, 'utf8'));
  for (const k of ks) if (o[k] === d[k]) dups.push(`${k} (${f.split('-')[0]})`);
}
console.log('identical to another domain:', dups.length ? dups.join(', ') : 'none');
const self = {};
for (const k of ks) {
  if (self[d[k]]) console.log('DUPLICATE WITHIN DOMAIN:', k, '==', self[d[k]]);
  self[d[k]] = k;
}
