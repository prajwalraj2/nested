/** One-off: injects the photography SLUGIFY block into 14-build-pages-sheet.mjs. */
import fs from 'node:fs';
const P = 'scripts/notion/14-build-pages-sheet.mjs';
let s = fs.readFileSync(P, 'utf8');
const EOL = s.includes('\r\n') ? '\r\n' : '\n';
const pairs = [
  // [1.1] Learning Resources — note the live typo slugs yutbe / yurbeplaylist are matched,
  // not renamed; changing them is a URL change for the user to decide.
  ['youtube channels', 'yutbe'], ['courses', 'courses'],
  ['specific youtube playlists videos', 'yurbeplaylist'],
  ['books e book', 'books'], ['podcasts interviews', 'podcasts'],
  ['niches specializations', 'niches'], ['newsletters', 'newsletters'],
  // [1.2] Job | Career | Freelancing | Monetization
  ['portfolio building platforms', 'portfoliobuilding'],
  ['job boards', 'jobboards'],
  ['employers of photographers', 'employers'],
  ['freelance platforms', 'freelance'],
  ['other ways of monetization', 'waysofmonetization'],
  // [1.3] Networking | Communities | Events | Groups
  ['events meetups conferences', 'events'],
  ['subreddits', 'subreddits'], ['facebook groups', 'facebookgroups'],
  ['linkedin groups', 'linkedingroups'], ['x accounts communities', 'xaccounts'],
  ['discord servers', 'discordservers'],
  ['online forums discussions communities', 'forums'],
  ['platform to discover local events networking', 'networking'],
  // [2.1] Camera & Lens Tools
  ['camera and lens comparison tools', 'cameracompare'],
  ['camera and lens compatibility checkers', 'compatibility'],
  ['camera gear databases and specification tools', 'geardatabases'],
  ['lens comparison and field of view tools', 'lenscompare'],
  ['camera sensor and crop factor calculators', 'cropfactor'],
  // [2.2] Lighting Tools
  ['lighting diagram and setup design tools', 'lightingdiagrams'],
  ['strobe and flash exposure calculators', 'flashcalculators'],
  ['inverse square law calculators', 'inversesquare'],
  ['light meter and exposure planning tools', 'lightmeters'],
  ['color temperature and white balance tools', 'whitebalance'],
  // [2.3] Photo Management & Culling
  ['photo culling and selection software', 'culling'],
  ['photo catalog and library management', 'cataloging'],
  ['image backup and synchronization tools', 'backup'],
  ['photo storage and archive management', 'archiving'],
  // [3.1] Mobile Photography Tools
  ['manual camera and professional capture apps', 'cameraapps'],
  ['mobile raw photography apps', 'rawapps'],
  ['mobile photo organization and backup', 'mobilebackup'],
  // [3.2] Location & Outdoor Planning
  ['photography location discovery databases', 'locationdatabases'],
  ['location scouting and bookmarking tools', 'locationscouting'],
  ['sun position and golden hour calculators', 'goldenhour'],
  ['weather forecasting for photography shoots', 'weather'],
  // [3.3] Client Review & Delivery
  ['client proofing galleries', 'proofing'],
  ['online photo selection and favorites', 'photoselection'],
  ['high resolution photo delivery', 'photodelivery'],
  ['digital image delivery and file transfer tools', 'filetransfer'],
];
const body = pairs.map(([k, v]) => `    '${k}': '${v}',`).join(EOL);
const re = /const SLUGIFY = \{\r?\n/;
if (!/ {2}photography: \{\r?\n {4}'youtube channels'/.test(s)) {
  s = s.replace(re, (m) => `${m}  photography: {${EOL}${body}${EOL}  },${EOL}`);
  fs.writeFileSync(P, s);
  console.log('SLUGIFY patched:', pairs.length);
} else {
  console.log('already patched');
}
