/**
 * scripts/notion/_gen-gd.mjs — generates gamedev-descriptions.json.
 * READ ONLY against the database; writes one JSON file for 9-write-descriptions.mjs.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'On-page descriptions for the 80 pages in gamedev navigation. 40-155 chars so each ' +
  'clears META_BORROW_FLOOR and is not truncated. ' +
  'NO ROW COUNTS, matching the ten domains before it. ' +
  '⚠️ THIS DOMAIN OVERLAPS /animation AND /vfx and the wording must keep them apart. ' +
  'Rigging, mocap, lip sync, 3D modelling, texturing and DAWs exist in all three. Here ' +
  'every line is written for REAL-TIME, INTERACTIVE work — assets that ship inside a ' +
  'game engine and run at frame rate — not for a rendered film shot. That distinction is ' +
  'the reason the pages are separate.\n' +
  '⚠️ NAMING AFTER THE OVERWRITE: three pages no longer mean what their slug suggests, ' +
  'and the descriptions must describe what is ACTUALLY on them:\n' +
  '  gameengines  — now 2D engines only (PICO-8, LÖVE, Phaser). Unity and Unreal are on ' +
  'engines3d.\n' +
  '  gamejam      — now generic hackathon platforms (Devpost, HackerEarth). The actual ' +
  'game jams were dropped by Notion.\n' +
  '  soundeffects — now SFX creation and editing tools (iZotope RX, Audacity), not ' +
  'libraries to download sounds from.';

const rows = [
  // [1.1] Learning Resources
  ['ytube', 'YouTube channels teaching game development, from first prototype to shipped game.'],
  ['courses', 'Game development courses, free and paid, covering engines, code and design.'],
  ['ytubeplaylists', 'Full-length game development courses and playlists, beginner to advanced.'],
  ['podcasts', 'Podcasts and interviews with working game developers on craft and shipping.'],
  ['books', 'Books on game development, from engine programming to design theory.'],
  ['blogs', 'Publications covering game development, postmortems and industry news.'],
  ['newsletters', 'Newsletters for game developers, covering tools, releases and industry shifts.'],
  ['niches', 'The specialisations within game development, from gameplay and engine to art and audio.'],

  // [1.2] Job | Career | Freelancing | Monetization
  ['jobboards', 'Job boards listing game development roles at studios and indie teams.'],
  ['internships', 'Platforms listing game development internships and junior studio roles.'],
  ['resumebuilders', 'Resume builders and ATS checkers for a CV built around shipped titles.'],
  ['portfoliobuilding', 'Platforms for hosting a game development portfolio and playable builds.'],
  ['interviewprep', 'Interview preparation for game roles, from gameplay programming to design tests.'],
  ['gamejam', 'Hackathon and competition platforms for building something under a deadline.'],
  ['freelanceplatforms', 'Freelance marketplaces for contract game development and asset work.'],
  ['monetization', 'Ways to earn from game development beyond a studio salary.'],

  // [1.3] Networking | Communities | Events | Groups
  ['events', 'Game development conferences and expos, including GDC, Gamescom and local meetups.'],
  ['facebookgroups', 'Facebook groups for game developers, covering engines, art and job leads.'],
  ['linkedingroups', 'LinkedIn groups for game developers and studio professionals.'],
  ['subreddits', 'Subreddits for game developers, covering engines, design and release feedback.'],
  ['discordservers', 'Discord servers for game developers, with live help on engines and code.'],
  ['slackcommunities', 'Slack communities for game developers and studio professionals.'],
  ['forums', 'Forums for game development discussion, engine help and design debate.'],
  ['xaccounts', 'X accounts posting game development work, engine tips and job leads.'],
  ['networking', 'Platforms for finding local game development meetups and jams near you.'],

  // [2.1] Game Engines & Development Environments
  // ⚠️ 2D only after the overwrite — Unity and Unreal live on engines3d.
  ['gameengines', 'Engines built for 2D games, from PICO-8 and LÖVE to GameMaker and Godot.'],
  ['engines3d', 'Engines for 3D games, including Unity, Unreal and the alternatives.'],
  ['opensourceengines', 'Open-source game engines with no licence fee and no revenue share.'],
  ['browserengines', 'Browser-based engines for games that run without an install.'],
  ['visualscripting', 'Visual scripting environments for building game logic without writing code.'],

  // [2.2] Programming & Software Development Tools
  ['ides', 'IDEs and code editors suited to game programming and engine work.'],
  ['gamesdks', 'Game development SDKs and frameworks for building without a full engine.'],
  ['toolchains', 'Compilers and build toolchains for the languages games are written in.'],
  ['debugging', 'Debugging and code inspection tools for finding what broke at frame 400.'],
  ['apidocs', 'API documentation and code reference for engines, frameworks and platforms.'],

  // [2.3] Version Control, Collaboration & Code Hosting
  ['gitclients', 'Git clients and GUI tools, useful when a repository is full of binary assets.'],
  ['githosting', 'Git hosting and code repositories for game projects and their large files.'],

  // [3.1] Game Design, Planning & Documentation
  ['gddtools', 'Tools for writing and maintaining a game design document the team will read.'],
  ['systemsmodeling', 'Systems modelling tools for designing how a game mechanic actually works.'],
  ['mechanicsdesign', 'Mechanics and balance design tools for tuning numbers before players find them.'],
  ['narrativedesign', 'Narrative design and story planning tools for games with a plot to track.'],
  ['dialogueeditors', 'Dialogue and branching narrative editors for conversation trees that hold up.'],
  ['questdesign', 'Quest and mission design tools for structuring objectives and progression.'],

  // [3.2] Prototyping, Visual Scripting & Game Jams
  ['rapidprototyping', 'Rapid prototyping tools for testing whether an idea is fun before you build it.'],
  ['prototyping2d', '2D prototyping tools for getting a playable mechanic on screen quickly.'],
  ['prototyping3d', '3D prototyping tools for blocking out a space before art exists.'],
  ['nodelogic', 'Node-based logic tools for wiring up behaviour visually.'],
  ['interactiveprototypes', 'Interactive prototyping tools for sharing something playable with a team.'],
  ['physicsexperiments', 'Physics and gameplay experimentation tools for feeling out movement and collision.'],

  // [3.3] Game Art, 2D/3D Modeling & Asset Creation
  ['digitalpainting', 'Drawing and digital painting tools for concept art and 2D game assets.'],
  ['pixelart', 'Pixel art and sprite editors built for tile grids, palettes and animation frames.'],
  ['vectorgraphics', 'Vector graphics tools for UI, icons and art that scales to any resolution.'],
  ['modeling3d', '3D modelling and sculpting tools for building game-ready meshes.'],
  ['texturing', 'Texturing and material authoring tools for surfaces that read well in engine.'],

  // [4.1] Animation, Rigging, Motion Capture & Character Tools
  ['animation2d', '2D animation tools for sprite and skeletal animation that runs in a game.'],
  ['animation3d', '3D character animation tools for real-time rigs and in-game movement.'],
  ['rigging', 'Rigging and skinning tools for characters that deform correctly at frame rate.'],
  ['mocap', 'Motion capture and retargeting tools for moving performance onto a game rig.'],
  ['proceduralanimation', 'Procedural animation tools for movement generated at runtime, not keyframed.'],
  ['lipsync', 'Facial animation and lip-sync tools for characters that speak in game.'],
  ['charactercreation', 'Character creation tools for generating and customising playable characters.'],

  // [4.2] Level Design, World Building & Procedural Generation
  ['leveleditors2d', '2D level editors and tilemap tools for laying out a playable space.'],
  ['leveleditors3d', '3D level and environment editors for building and dressing a scene.'],
  ['worldbuilding', 'World building and scene layout tools for assembling a game world at scale.'],
  ['terrain', 'Terrain generation tools for landscapes that are playable, not just pretty.'],
  ['pcg', 'Procedural content generation tools for building levels and content by rule.'],
  ['mapgenerators', 'Dungeon, map and room generators for roguelikes and replayable layouts.'],

  // [4.3] Game Audio, Music & Sound Design
  ['audioediting', 'Digital audio workstations for composing and producing a game soundtrack.'],
  // ⚠️ Creation and editing tools after the overwrite, NOT libraries to download from.
  ['soundeffects', 'Tools for creating and editing sound effects, from field recordings to synthesis.'],
  ['musiccomposition', 'Music composition and production tools for scoring a game.'],
  ['audiomiddleware', 'Audio middleware like Wwise and FMOD for sound that reacts to gameplay.'],
  ['engineaudio', 'In-engine audio implementation tools for wiring sound into the game itself.'],
  ['adaptivemusic', 'Procedural and adaptive music tools for scores that follow what the player does.'],
  ['voicerecording', 'Voice recording and dialogue editing tools for game performances.'],

  // [5.1] Asset Stores, Plugins & Developer Utilities
  ['gameassets', 'Asset stores and marketplaces for models, sprites and audio you can ship.'],
  ['engineplugins', 'Engine plugins and extensions that add capability without writing it yourself.'],
  ['codelibraries', 'Reusable code libraries and components for the problems every game hits.'],
  ['uikits', 'UI kits, templates and starter assets for getting a game looking finished.'],
  ['freeassets', 'Free and open-source game assets with licences that allow commercial release.'],
  ['utilitytools', 'Utility tools for the small jobs around game development that eat time.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/gamedev-descriptions.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('pages:', ks.length);
const bad = ks.filter((k) => d[k].length < 40 || d[k].length > 155);
console.log('out of range:', bad.length ? bad.map((k) => `${k}(${d[k].length})`).join(', ') : 'none');
/*
  A ROW COUNT is a bare number followed by a space ("12 engines for..."). "2D animation
  tools" and "3D modelling" start with a digit but are names, so require the digit NOT to
  be glued to a letter.
*/
console.log('leading with a count:', ks.filter((k) => /^\d+\s/.test(d[k])).join(', ') || 'none');
const L = ks.map((k) => d[k].length);
console.log('len min', Math.min(...L), 'max', Math.max(...L), 'avg', Math.round(L.reduce((a, b) => a + b) / L.length));
const dups = [];
for (const f of fs.readdirSync(BASE).filter((x) => x.endsWith('-descriptions.json') && x !== 'gamedev-descriptions.json')) {
  const o = JSON.parse(fs.readFileSync(`${BASE}/${f}`, 'utf8'));
  for (const k of ks) if (o[k] === d[k]) dups.push(`${k} (${f.split('-')[0]})`);
}
console.log('identical to another domain:', dups.length ? dups.join(', ') : 'none');
const self = {};
for (const k of ks) {
  if (self[d[k]]) console.log('DUPLICATE WITHIN DOMAIN:', k, '==', self[d[k]]);
  self[d[k]] = k;
}
