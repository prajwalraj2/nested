/**
 * scripts/notion/_gen-gd-meta.mjs — generates gamedev-meta.json.
 * These OVERRIDE the on-page description in <meta name="description">, og: and twitter:.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'Search snippets (Page.metaDescription) for the highest-traffic-potential pages in ' +
  'gamedev. Written for what a GAME DEVELOPER types into search — a tool category plus ' +
  '"tools", "engines" or "compared". ' +
  'Counts are KEPT here even though the page descriptions drop them. ' +
  'No ROW FLOOR exclusions needed: the smallest table in this domain has 6 rows. ' +
  '⚠️ Three pages were renamed in substance by the overwrite and the snippets must not ' +
  'promise the old content: gameengines is 2D ONLY (no Unity/Unreal — those are on ' +
  'engines3d), gamejam is generic hackathon platforms (the actual game jams were dropped), ' +
  'and soundeffects is creation/editing TOOLS, not libraries to download sounds from. ' +
  'EXCLUDED: generic career and community pages other domains already cover ' +
  '(resumebuilders, internships, facebookgroups, linkedingroups, networking, ' +
  'slackcommunities, portfoliobuilding), plus interviewprep and monetization (both empty).';

const rows = [
  // Engines — the highest-intent searches in this domain
  ['gameengines', '12 2D game engines compared — PICO-8, LÖVE, Phaser, GameMaker and Godot.'],
  ['engines3d', '12 3D game engines compared — Unity, Unreal and the alternatives.'],
  ['opensourceengines', '17 open-source game engines with no licence fee and no revenue share.'],
  ['browserengines', '8 browser-based game engines for games that run without an install.'],
  ['visualscripting', '10 visual scripting environments for building game logic without code.'],

  // Programming
  ['ides', '8 IDEs and code editors suited to game programming and engine work.'],
  ['gamesdks', '10 game development SDKs and frameworks for building without a full engine.'],
  ['toolchains', '10 compilers and build toolchains for the languages games are written in.'],
  ['debugging', '10 debugging and profiling tools for finding what broke at frame 400.'],
  ['apidocs', '12 API documentation and code reference sources for engines and platforms.'],
  ['gitclients', '13 Git clients and GUI tools, useful when a repo is full of binary assets.'],
  ['githosting', '8 Git hosting options for game projects and their large files.'],

  // Design
  ['gddtools', '8 game design document tools for writing a GDD the team will actually read.'],
  ['systemsmodeling', '10 systems modelling tools for designing how a game mechanic works.'],
  ['mechanicsdesign', '8 mechanics and balance design tools for tuning numbers before players do.'],
  ['narrativedesign', '7 narrative design and story planning tools for games with a plot.'],
  ['dialogueeditors', '8 dialogue and branching narrative editors for conversation trees.'],
  ['questdesign', '7 quest and mission design tools for structuring objectives and progression.'],

  // Prototyping
  ['rapidprototyping', '9 rapid prototyping tools for testing whether an idea is fun.'],
  ['prototyping2d', '9 2D prototyping tools for getting a playable mechanic on screen fast.'],
  ['prototyping3d', '7 3D prototyping tools for blocking out a space before art exists.'],
  ['nodelogic', '7 node-based logic tools for wiring up game behaviour visually.'],
  ['interactiveprototypes', '6 interactive prototyping tools for sharing something playable.'],
  ['physicsexperiments', '7 physics and gameplay experimentation tools for movement and collision.'],

  // Art — all written for real-time, game-ready output
  ['digitalpainting', '7 drawing and digital painting tools for concept art and 2D game assets.'],
  ['pixelart', '8 pixel art and sprite editors built for tile grids, palettes and frames.'],
  ['vectorgraphics', '7 vector graphics tools for game UI, icons and resolution-independent art.'],
  ['modeling3d', '8 3D modelling and sculpting tools for building game-ready meshes.'],
  ['texturing', '7 texturing and material authoring tools for surfaces that read in engine.'],

  // Animation & character — real-time, not film
  ['animation2d', '8 2D animation tools for sprite and skeletal animation that runs in a game.'],
  ['animation3d', '6 3D character animation tools for real-time rigs and in-game movement.'],
  ['rigging', '7 rigging and skinning tools for characters that deform at frame rate.'],
  ['mocap', '8 motion capture and retargeting tools for moving performance onto a game rig.'],
  ['proceduralanimation', '6 procedural animation tools for movement generated at runtime.'],
  ['lipsync', '8 facial animation and lip-sync tools for characters that speak in game.'],
  ['charactercreation', '8 character creation tools for generating and customising playable characters.'],

  // Level design & world building
  ['leveleditors2d', '7 2D level editors and tilemap tools for laying out a playable space.'],
  ['leveleditors3d', '7 3D level and environment editors for building and dressing a scene.'],
  ['worldbuilding', '7 world building and scene layout tools for game worlds at scale.'],
  ['terrain', '6 terrain generation tools for landscapes that are playable, not just pretty.'],
  ['pcg', '6 procedural content generation tools for building levels and content by rule.'],
  ['mapgenerators', '6 dungeon and map generators for roguelikes and replayable layouts.'],

  // Audio
  ['audioediting', '8 digital audio workstations for composing and producing a game soundtrack.'],
  ['soundeffects', '7 tools for creating and editing game sound effects, from field recording to synthesis.'],
  ['musiccomposition', '7 music composition and production tools for scoring a game.'],
  ['audiomiddleware', '6 audio middleware options — Wwise, FMOD and sound that reacts to gameplay.'],
  ['engineaudio', '7 in-engine audio implementation tools for wiring sound into the game.'],
  ['adaptivemusic', '6 procedural and adaptive music tools for scores that follow the player.'],
  ['voicerecording', '6 voice recording and dialogue editing tools for game performances.'],

  // Assets & utilities
  ['gameassets', '10 game asset stores and marketplaces for models, sprites and audio you can ship.'],
  ['engineplugins', '10 engine plugins and extensions that add capability without writing it.'],
  ['codelibraries', '10 reusable code libraries for the problems every game runs into.'],
  ['uikits', '10 UI kits, templates and starter assets for getting a game looking finished.'],
  ['freeassets', '10 sources of free and open-source game assets licensed for commercial release.'],
  ['utilitytools', '10 utility tools for the small jobs around game development that eat time.'],

  // Learning, career and community where the gamedev framing wins
  ['ytube', 'The best YouTube channels to learn game development — 44 channels on engines and design.'],
  ['courses', '16 game development courses compared, covering engines, code and design.'],
  ['ytubeplaylists', '20 full-length game development playlists, beginner to advanced.'],
  ['books', '12 best game development books, from engine programming to design theory.'],
  ['podcasts', '13 game development podcasts — developers on craft, studios and shipping.'],
  ['blogs', '18 publications covering game development, postmortems and industry news.'],
  ['newsletters', '15 newsletters for game developers — tools, releases and industry shifts.'],
  ['jobboards', '33 job boards for game development roles at studios and indie teams.'],
  ['subreddits', '20 subreddits for game developers, covering engines, design and feedback.'],
  ['discordservers', '21 Discord servers for game developers, with live help on engines and code.'],
  ['xaccounts', '27 X accounts posting game development work, engine tips and job leads.'],
  ['forums', '15 forums for game development discussion, engine help and design debate.'],
  ['events', '14 game development conferences and expos, including GDC and Gamescom.'],
  ['gamejam', '7 hackathon and competition platforms for building something under a deadline.'],
  ['freelanceplatforms', '13 freelance marketplaces for contract game development and asset work.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/gamedev-meta.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('meta pages:', ks.length);
const over = ks.filter((k) => d[k].length > 155);
console.log('over 155:', over.length ? over.map((k) => `${k}(${d[k].length})`).join(', ') : 'none');
const L = ks.map((k) => d[k].length);
console.log('len min', Math.min(...L), 'max', Math.max(...L), 'avg', Math.round(L.reduce((a, b) => a + b) / L.length));
const dups = [];
for (const f of fs.readdirSync(BASE).filter((x) => x.endsWith('-meta.json') && x !== 'gamedev-meta.json')) {
  const o = JSON.parse(fs.readFileSync(`${BASE}/${f}`, 'utf8'));
  for (const k of ks) if (o[k] === d[k]) dups.push(`${k} (${f.split('-')[0]})`);
}
console.log('identical snippets elsewhere:', dups.length ? dups.join(', ') : 'none');
const desc = JSON.parse(fs.readFileSync(`${BASE}/gamedev-descriptions.json`, 'utf8'));
console.log('meta key with no page:', ks.filter((k) => !desc[k]).join(', ') || 'none');
console.log('snippet on an empty page:',
  ks.filter((k) => ['interviewprep', 'monetization', 'niches'].includes(k)).join(', ') || 'none');
