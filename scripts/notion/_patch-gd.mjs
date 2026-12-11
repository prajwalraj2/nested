/** One-off: injects the gamedev SLUGIFY block into 14-build-pages-sheet.mjs. */
import fs from 'node:fs';
const P = 'scripts/notion/14-build-pages-sheet.mjs';
let s = fs.readFileSync(P, 'utf8');
const EOL = s.includes('\r\n') ? '\r\n' : '\n';
const pairs = [
  ['youtube channels', 'ytube'], ['courses', 'courses'],
  ['specific youtube playlists videos', 'ytubeplaylists'],
  ['podcast', 'podcasts'], ['books e books', 'books'], ['newsletters', 'newsletters'],
  ['job boards remote hybrid on site', 'jobboards'],
  ['internships entry jobs platforms', 'internships'],
  ['resume cv builders scanner ats checker', 'resumebuilders'],
  ['portfolio building platforms', 'portfoliobuilding'],
  ['interview prep', 'interviewprep'],
  ['freelance platforms', 'freelanceplatforms'],
  ['other ways of monetization', 'monetization'],
  ['facebook groups', 'facebookgroups'], ['linkedin groups', 'linkedingroups'],
  ['subreddits', 'subreddits'], ['discord servers', 'discordservers'],
  ['slack communities groups', 'slackcommunities'],
  ['x accounts communities', 'xaccounts'],
  ['platform to discover local events networking', 'networking'],
  // [2.1] Game Engines
  ['2d game engines', 'engines2d'], ['3d game engines', 'engines3d'],
  ['open source game engines', 'opensourceengines'],
  ['browser based game engines', 'browserengines'],
  ['visual scripting environments', 'visualscripting'],
  // [2.2] Programming & Software Development Tools
  ['ides code editors', 'ides'],
  ['game development sdks frameworks', 'gamesdks'],
  ['programming language toolchains', 'toolchains'],
  ['debugging code inspection', 'debugging'],
  ['api documentation code reference', 'apidocs'],
  // [2.3] Version Control
  ['git clients gui tools', 'gitclients'],
  ['git hosting code repositories', 'githosting'],
  // [3.1] Game Design, Planning & Documentation
  ['game design document gdd tools', 'gddtools'],
  ['game design systems modeling', 'systemsmodeling'],
  ['mechanics balance design', 'mechanicsdesign'],
  ['narrative design story planning', 'narrativedesign'],
  ['dialogue branching narrative editors', 'dialogueeditors'],
  ['quest mission design', 'questdesign'],
  // [3.2] Prototyping
  ['rapid game prototyping', 'rapidprototyping'],
  ['2d game prototyping', 'prototyping2d'],
  ['3d game prototyping', 'prototyping3d'],
  ['visual scripting node based logic', 'nodelogic'],
  ['interactive prototypes', 'interactiveprototypes'],
  ['physics gameplay experimentation', 'physicsexperiments'],
  // [3.3] Game Art
  ['2d drawing digital painting', 'digitalpainting'],
  ['pixel art sprite creation', 'pixelart'],
  ['vector graphics ui illustration', 'vectorgraphics'],
  ['3d modeling sculpting', 'modeling3d'],
  ['texturing material authoring', 'texturing'],
  // [4.1] Animation & Character
  ['2d animation', 'animation2d'], ['3d character animation', 'animation3d'],
  ['rigging skinning', 'rigging'], ['motion capture retargeting', 'mocap'],
  ['procedural animation', 'proceduralanimation'],
  ['facial animation lip sync', 'lipsync'],
  ['character creation customization', 'charactercreation'],
  // [4.2] Level Design & World Building
  ['2d level editors', 'leveleditors2d'],
  ['3d level environment editors', 'leveleditors3d'],
  ['world building scene layout', 'worldbuilding'],
  ['terrain generation', 'terrain'],
  ['procedural content generation pcg', 'pcg'],
  ['dungeon map room generators', 'mapgenerators'],
  // [4.3] Game Audio
  ['sound effects creation editing', 'soundeffects'],
  ['music composition production', 'musiccomposition'],
  ['audio middleware wwise fmod', 'audiomiddleware'],
  ['in engine audio implementation', 'engineaudio'],
  ['procedural adaptive music', 'adaptivemusic'],
  ['voice recording dialogue editing', 'voicerecording'],
  // [5.1] Asset Stores, Plugins & Utilities
  ['engine plugins extensions', 'engineplugins'],
  ['reusable code libraries components', 'codelibraries'],
  ['ui kits templates starter assets', 'uikits'],
  ['free open source game assets', 'freeassets'],
  ['game development utility tools', 'utilitytools'],
];
const body = pairs.map(([k, v]) => `    '${k}': '${v}',`).join(EOL);
const re = /const SLUGIFY = \{\r?\n/;
if (!/ {2}gamedev: \{\r?\n {4}'youtube channels'/.test(s)) {
  s = s.replace(re, (m) => `${m}  gamedev: {${EOL}${body}${EOL}  },${EOL}`);
  fs.writeFileSync(P, s);
  console.log('SLUGIFY patched:', pairs.length);
} else {
  console.log('already patched');
}
