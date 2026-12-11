/**
 * scripts/notion/_gen-vg.mjs — generates videography-descriptions.json.
 * READ ONLY against the database; writes one JSON file for 9-write-descriptions.mjs.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'On-page descriptions for the 80 pages in videography navigation. 40-155 chars so each ' +
  'clears META_BORROW_FLOOR and is not truncated. ' +
  'NO ROW COUNTS, matching /animation and /vfx — videography is the fourth domain in the ' +
  'video cluster and the four should read consistently. The SEARCH SNIPPETS in ' +
  'videography-meta.json still lead with counts: a number earns the click in a Google ' +
  'result and is never visible on the page. ' +
  'Videography is the SHOOTING domain. Where a page also exists in /videoediting, /vfx or ' +
  '/animation, the line here is written from the CAMERA side — the set, the shoot, the ' +
  'footage being captured — rather than the edit suite. The 60 pages unique to this domain ' +
  '(screenwriting, cameras, lenses, grip, lighting, production sound, licensing, archiving) ' +
  'are what the domain is actually for.';

const rows = [
  // [1.1] Learning Resources
  ['ytube', 'YouTube channels teaching videography, from first shoot to finished film.'],
  ['courses', 'Videography courses, free and paid, covering camera, lighting, sound and story.'],
  ['ytubeplaylists', 'Full-length videography courses and playlists, beginner to professional work.'],
  ['books', 'Books on filmmaking and cinematography, covering craft, lighting and story.'],
  ['podcasts', 'Podcasts and interviews with working filmmakers on craft, sets and career.'],
  ['niches', 'The specialisations within videography, from weddings and events to commercial film.'],
  ['newsletters', 'Newsletters for filmmakers, covering gear, technique and industry shifts.'],
  ['magazines', 'Publications covering filmmaking, cinematography and the business of production.'],

  // [1.2] Screenwriting, Storytelling & Script Development
  ['screenwriting', 'Screenwriting software for drafting a script in proper format from page one.'],
  ['storystructure', 'Story structure and beat sheet tools for shaping a narrative before you write it.'],
  ['storyoutlining', 'Story development and outlining tools for building characters, scenes and arcs.'],
  ['scriptformatting', 'Script formatting tools that hold to the industry standard readers expect.'],
  ['scriptcontinuity', 'Script breakdown and continuity tools for tracking detail across every scene.'],

  // [1.3] Pre-Production & Production Planning
  ['preproduction', 'Pre-production planning software for taking a script through to a shoot-ready plan.'],
  ['scriptbreakdown', 'Script breakdown and scheduling tools for turning pages into a shooting schedule.'],
  ['callsheets', 'Shooting schedule and call sheet generators for getting the crew to the right place.'],
  ['budgeting', 'Production budgeting and cost estimation tools for costing a shoot before you book it.'],
  ['productionmanagement', 'Production management and task tracking tools for running a shoot day to day.'],
  ['miscellaneousresources', 'Production documents, release forms and templates you need on every shoot.'],

  // [2.1] Storyboarding, Shot Lists & Visual Planning
  ['storyboarding', 'Storyboarding software for drawing a sequence before you put a camera on it.'],
  ['shotlists', 'Shot list tools for planning every setup and tracking what you have in the can.'],
  ['shotcoverage', 'Shot coverage and continuity planning tools so the scene actually cuts together.'],
  ['shootingboard', 'Shooting board and camera setup planning tools for blocking the day on paper.'],

  // [2.2] Cameras, Lenses & Cinematography Tools
  ['equipments', 'Camera and cinema camera resources for choosing the body a project actually needs.'],
  ['cameracompare', 'Camera comparison and specification databases for weighing two bodies side by side.'],
  ['lenses', 'Lens comparison and database tools for matching glass to the look you want.'],
  ['exposurecalc', 'Exposure, shutter, ISO and frame rate calculators for getting it right on set.'],
  ['camerasetup', 'Camera setup and technical reference tools for dialling in settings before rolling.'],

  // [2.3] Camera Support, Grip & Rigging
  ['tripods', 'Tripods, monopods and fluid heads for stable, repeatable camera moves.'],
  ['gimbals', 'Gimbals and stabilisers for smooth handheld movement while the camera walks.'],
  ['camerarigs', 'Shoulder rigs, cages and camera rigs for building a body out into a working setup.'],
  ['mounting', 'Camera mounting and rigging accessories for putting a camera where it needs to be.'],

  // [3.1] Lighting, Grip & Cinematic Lighting Design
  ['lightingequipment', 'Film lighting equipment and modifiers for shaping light the way the scene needs.'],
  ['lightingdiagrams', 'Lighting setup and diagram tools for planning a look before the trucks arrive.'],
  ['whitebalance', 'Colour temperature and white balance tools for keeping sources matched on set.'],
  ['lightingrental', 'Lighting and equipment rental houses for the gear you do not need to own.'],

  // [3.2] Audio Recording, Sound Design & Production Sound
  ['fieldrecorders', 'Field recorders and production audio equipment for capturing sound on location.'],
  ['microphones', 'Shotgun, lavalier and wireless microphones for clean dialogue on set.'],
  ['audiomonitoring', 'Audio monitoring and headphone tools for catching problems while you can still fix them.'],
  ['locationsound', 'Location sound recording software for running and logging audio on a shoot.'],
  ['timecode', 'Audio sync and timecode tools for keeping sound and picture locked together.'],

  // [3.3] Video Editing Software & Post-Production Workflows
  ['videoeditingtools', 'Professional video editing software used to cut feature and commercial work.'],
  ['beginnereditors', 'Beginner and lightweight video editors with a gentle learning curve.'],
  ['nlecompare', 'NLE comparison tools for choosing between Premiere, Resolve, Final Cut and the rest.'],
  ['editingshortcuts', 'Keyboard shortcut and workflow references for cutting faster in your NLE.'],

  // [4.1] Color Grading, Color Management & Look Development
  ['colorgrading', 'Professional colour grading software for building a look after the shoot.'],
  ['colorcorrection', 'Colour correction and matching tools for making every shot in a scene agree.'],
  ['lutmanagement', 'LUT management tools for organising, previewing and applying look-up tables.'],
  ['colorcharts', 'Colour charts and camera matching resources for grading two cameras to one look.'],

  // [4.2] Audio Post-Production, Music & Sound Libraries
  ['audioeditingtools', 'Audio editors and DAWs for mixing dialogue, music and effects after the shoot.'],
  ['dialoguecleanup', 'Dialogue editing and cleanup tools for rescuing audio recorded on a difficult set.'],
  ['noisereduction', 'Noise reduction and restoration tools for removing hum, hiss and location noise.'],
  ['royaltyfreemusic', 'Royalty-free music libraries with licences that survive a copyright claim.'],
  ['ambientaudio', 'Sound effect and ambience libraries for building a location you did not record.'],

  // [4.3] Stock Footage, B-Roll & Production Assets
  ['stockfootagelibraries', 'Stock video and footage libraries for the shots you cannot go out and film.'],
  ['broll', 'B-roll and establishing shot libraries for setting a scene without a second unit.'],
  ['usagerights', 'Licensing and usage rights resources for knowing what you may actually publish.'],

  // [5.1] Music Licensing, Copyright & Legal Resources
  ['musiclicensing', 'Music licensing platforms for clearing a track before it reaches your edit.'],
  ['copyright', 'Film copyright and intellectual property resources for protecting your own work.'],
  ['contracts', 'Production contracts and agreements for crew, cast, clients and locations.'],
  ['assetlicensing', 'Stock asset licensing and verification tools for proving you had the right to use it.'],

  // [5.2] Storage, Backup, Media Libraries & Archiving
  ['videostorage', 'Video storage and media management tools for handling footage at scale.'],
  ['cloudstorage', 'Cloud storage options sized for raw footage and rushes, not documents.'],
  ['backup', 'Backup and disaster recovery tools so a dead card never costs you a shoot day.'],
  ['footagecatalog', 'Footage cataloguing, tagging and search tools for finding a clip two years later.'],

  // [6.1] Assets & Libraries
  ['stockvideo', 'Stock video and footage, free and paid, for filling gaps in your own coverage.'],
  ['soundeffects', 'Sound effect libraries for foley, transitions and atmosphere in the cut.'],
  ['stockmusic', 'Stock music and audio libraries licensed for client and commercial work.'],
  ['videotemplates', 'Editable video templates for intros, lower thirds and title cards.'],
  ['lutspresets', 'Collections of LUTs, presets and project templates to speed up a grade.'],
  ['backgroundclips', 'Background clip libraries for loops, textures and motion backdrops.'],
  ['stockphotos', 'Free stock photos, useful for stills, pitch decks and title cards.'],
  ['aistock', 'AI-generated stock sources for footage and imagery you cannot licence elsewhere.'],

  // [6.2] Community Building
  ['designevents', 'Film festivals, production conferences and meetups worldwide.'],
  ['facebookgroups', 'Facebook groups for filmmakers, covering gear, critique and crew calls.'],
  ['linkedingroups', 'LinkedIn groups for filmmakers and production professionals.'],
  ['subreddits', 'Subreddits for filmmakers, covering cameras, lighting, sound and set life.'],
  ['discordservers', 'Discord servers for filmmakers, with live help on gear, shoots and post.'],
  ['xaccounts', 'X accounts and communities posting filmmaking work, gear news and job leads.'],
  ['networking', 'Platforms for finding local film festivals, meetups and crew near you.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/videography-descriptions.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('pages:', ks.length);
const bad = ks.filter((k) => d[k].length < 40 || d[k].length > 155);
console.log('out of range:', bad.length ? bad.map((k) => `${k}(${d[k].length})`).join(', ') : 'none');
console.log('containing a digit:', ks.filter((k) => /\d/.test(d[k])).join(', ') || 'none');
const L = ks.map((k) => d[k].length);
console.log('len min', Math.min(...L), 'max', Math.max(...L), 'avg', Math.round(L.reduce((a, b) => a + b) / L.length));
const dups = [];
for (const f of fs.readdirSync(BASE).filter((x) => x.endsWith('-descriptions.json') && x !== 'videography-descriptions.json')) {
  const o = JSON.parse(fs.readFileSync(`${BASE}/${f}`, 'utf8'));
  for (const k of ks) if (o[k] === d[k]) dups.push(`${k} (${f.split('-')[0]})`);
}
console.log('identical to another domain:', dups.length ? dups.join(', ') : 'none');
const self = {};
for (const k of ks) {
  if (self[d[k]]) console.log('DUPLICATE WITHIN DOMAIN:', k, '==', self[d[k]]);
  self[d[k]] = k;
}
