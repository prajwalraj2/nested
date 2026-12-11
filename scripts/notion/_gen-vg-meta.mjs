/**
 * scripts/notion/_gen-vg-meta.mjs — generates videography-meta.json (Page.metaDescription).
 * These OVERRIDE the on-page description in <meta name="description">, og: and twitter:.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'Search snippets (Page.metaDescription) for the 26 highest-traffic-potential pages in ' +
  'videography. These OVERRIDE the on-page description in description, og:description and ' +
  'twitter:description. Written for what a person TYPES into search. ' +
  'Counts are KEPT here even though the page descriptions drop them — a number earns the ' +
  'click in a Google result and is never visible on the page. ' +
  'EXCLUSIONS: the generic learning and community pages (ytubeplaylists, newsletters, ' +
  'facebookgroups, linkedingroups, discordservers, xaccounts, networking, designevents) and ' +
  'the shared post-production and asset pages (colorgrading, lutmanagement, audioeditingtools, ' +
  'dialoguecleanup, noisereduction, cloudstorage, stockvideo, soundeffects, stockmusic, ' +
  'videotemplates, lutspresets, backgroundclips, stockphotos, aistock, beginnereditors) already ' +
  'hold snippets in /videoediting, /vfx or /animation. Every snippet here is on a page unique ' +
  'to videography, or on one where the SHOOTING intent clearly wins the search.';

const rows = [
  // Unique to videography — the camera, grip and lighting pages nothing else covers
  ['equipments', '12 cinema and video camera resources — pick the body a project actually needs.'],
  ['cameracompare', '9 camera comparison and spec database tools for weighing two bodies side by side.'],
  ['lenses', '10 lens comparison and database tools for matching glass to the look you want.'],
  ['exposurecalc', '8 exposure, shutter speed, ISO and frame rate calculators for getting it right on set.'],
  ['camerasetup', '12 camera setup and technical reference tools for dialling in settings before you roll.'],
  ['tripods', '12 tripods, monopods and fluid heads compared for stable, repeatable camera moves.'],
  ['gimbals', '11 gimbals and camera stabilisers for smooth handheld movement on the move.'],
  ['camerarigs', '12 shoulder rigs, cages and camera rigs for building a body into a working setup.'],
  ['mounting', '12 camera mounting and rigging accessories for putting a camera where it has to be.'],
  ['lightingequipment', '15 film lighting kits and modifiers for shaping light the way a scene needs.'],
  ['lightingdiagrams', '10 lighting setup and diagram tools for planning a look before the trucks arrive.'],
  ['lightingrental', '11 lighting and camera rental houses for the gear you do not need to own.'],
  ['whitebalance', '9 colour temperature and white balance tools for keeping sources matched on set.'],

  // Production sound — the capture side, not the edit suite
  ['fieldrecorders', '10 field recorders and production audio kits for capturing sound on location.'],
  ['microphones', '12 shotgun, lavalier and wireless microphones compared for clean dialogue on set.'],
  ['timecode', '10 audio sync and timecode tools for keeping sound and picture locked together.'],

  // Pre-production and scheduling — uncontested
  ['screenwriting', '10 screenwriting software options compared — draft in proper format from page one.'],
  ['callsheets', '10 shooting schedule and call sheet generators for getting crew to the right place.'],
  ['budgeting', '10 film production budgeting and cost estimation tools for costing a shoot.'],
  ['scriptbreakdown', '9 script breakdown and scheduling tools for turning pages into a shooting schedule.'],
  ['shotlists', '12 shot list tools for planning every setup and tracking what you have in the can.'],
  ['storyboarding', '12 storyboarding software options for drawing a sequence before you shoot it.'],

  // Legal and archiving — nothing else in the cluster covers these
  ['musiclicensing', '12 music licensing platforms for clearing a track before it reaches your edit.'],
  ['copyright', '12 film copyright and intellectual property resources for protecting your work.'],
  ['contracts', '10 production contract and release form sources for crew, cast and locations.'],
  ['footagecatalog', '15 footage cataloguing and tagging tools for finding a clip two years later.'],

  // Shared pages where the SHOOTING framing wins the search
  ['ytube', 'The best YouTube channels to learn videography — 42 channels on camera, lighting and sound.'],
  ['courses', '20 videography and filmmaking courses compared — camera, lighting, sound and story.'],
  ['books', '19 best filmmaking and cinematography books — craft, lighting and visual storytelling.'],
  ['podcasts', '23 best filmmaking podcasts — interviews with working directors and cinematographers.'],
  ['subreddits', '23 subreddits for filmmakers — cameras, lighting, production sound and set life.'],
  ['magazines', '23 filmmaking and cinematography publications covering craft, gear and the industry.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/videography-meta.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('meta pages:', ks.length);
const over = ks.filter((k) => d[k].length > 155);
console.log('over 155:', over.length ? over.map((k) => `${k}(${d[k].length})`).join(', ') : 'none');
const L = ks.map((k) => d[k].length);
console.log('len min', Math.min(...L), 'max', Math.max(...L), 'avg', Math.round(L.reduce((a, b) => a + b) / L.length));

const dups = [];
for (const f of fs.readdirSync(BASE).filter((x) => x.endsWith('-meta.json') && x !== 'videography-meta.json')) {
  const o = JSON.parse(fs.readFileSync(`${BASE}/${f}`, 'utf8'));
  for (const k of ks) if (o[k] === d[k]) dups.push(`${k} (${f.split('-')[0]})`);
}
console.log('identical snippets elsewhere:', dups.length ? dups.join(', ') : 'none');

for (const other of ['videoediting', 'vfx', 'animation']) {
  const o = JSON.parse(fs.readFileSync(`${BASE}/${other}-meta.json`, 'utf8'));
  const clash = ks.filter((k) => o[k]);
  console.log(`also has a snippet in ${other}:`, clash.length ? clash.join(', ') : 'none');
}

// Every meta key must be a real page in this domain.
const desc = JSON.parse(fs.readFileSync(`${BASE}/videography-descriptions.json`, 'utf8'));
const unknown = ks.filter((k) => !desc[k]);
console.log('meta key with no page:', unknown.length ? unknown.join(', ') : 'none');
