/**
 * scripts/notion/_gen-xr.mjs — generates arvr-descriptions.json.
 * READ ONLY against the database; writes one JSON file for 9-write-descriptions.mjs.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'On-page descriptions for the 65 pages in arvr navigation. 40-155 chars so each clears ' +
  'META_BORROW_FLOOR and is not truncated. ' +
  'NO ROW COUNTS, matching /animation, /vfx, /videography, /youtuber and /devops. The ' +
  'SEARCH SNIPPETS in arvr-meta.json still lead with counts: a number earns the click in ' +
  'a Google result and is never visible on the page. ' +
  'Counts were also the wrong call here specifically — several tables are genuinely small ' +
  '(gameengine 3 rows, realtime3d 2) and a leading number would advertise that. ' +
  '48 of the 65 pages are XR-specific and exist nowhere else in ATNO. The shared learning ' +
  'and career pages are written for a DEVELOPER audience building spatial applications, ' +
  'not a creative one. Terminology follows what practitioners type: OpenXR, SLAM, ' +
  'passthrough, retopology, NeRF, spatial anchors, 6DoF — named directly, not softened.';

const rows = [
  // [1.1] Learning Resources
  ['ytube', 'YouTube channels teaching AR and VR development, from first scene to shipped app.'],
  ['courses', 'XR development courses, free and paid, covering Unity, Unreal and native SDKs.'],
  ['ytubeplaylists', 'Full-length AR/VR development courses and playlists, beginner to advanced.'],
  ['books', 'Books on AR, VR and spatial computing, from interaction design to engine work.'],
  ['podcasts', 'Podcasts and interviews with XR developers on headsets, tooling and the industry.'],
  ['niches', 'The sub-fields within XR, from AR tracking and WebXR to enterprise and gaming.'],
  ['blogs', 'Publications covering AR, VR and spatial computing, with hardware and release news.'],
  ['newsletters', 'Newsletters for XR developers, covering devices, SDK releases and funding.'],

  // [1.2] Job | Career | Freelancing | Monetization
  ['jobboards', 'Job boards listing AR, VR and XR developer roles, remote and on-site.'],
  ['internships', 'Platforms listing XR internships and entry-level spatial computing roles.'],
  ['freelance', 'Freelance marketplaces for AR and VR contract work and prototype builds.'],
  ['jobroles', 'The roles XR work is hired under, and what each one is actually responsible for.'],
  // ⚠️ Must not match devops/resumebuilders word-for-word — both are engineer-facing.
  ['resumebuilders', 'Resume builders and ATS checkers for a CV that lists engines and SDKs, not tools.'],
  ['portfoliobuilding', 'Platforms for showing XR work: builds, demo reels and interactive prototypes.'],
  ['monetization', 'Ways to earn from XR skills beyond a salaried role.'],
  ['opensource', 'Open source contribution programs and tools for getting into XR codebases.'],

  // [1.3] Events | Networking | Communities | Groups
  ['events', 'AR, VR and spatial computing conferences, meetups, summits and expos worldwide.'],
  ['subreddits', 'Subreddits for XR developers and enthusiasts, by headset, engine and discipline.'],
  ['discordservers', 'Discord servers for XR developers, with live help on engines, SDKs and devices.'],
  ['slackcommunities', 'Slack communities for AR, VR and spatial computing practitioners.'],
  ['xaccounts', 'X accounts and communities posting XR demos, hardware news and job leads.'],
  ['facebookgroups', 'Facebook groups for XR developers, covering headsets, tooling and showcases.'],
  ['linkedingroups', 'LinkedIn groups for AR, VR and spatial computing professionals.'],
  ['forums', 'Forums for XR discussion, engine troubleshooting and hardware debate.'],
  ['networking', 'Platforms for finding local XR and immersive tech meetups near you.'],

  // [2.1] Development Engines & Frameworks
  ['gameengine', 'Game engines used to build AR and VR applications, led by Unity and Unreal.'],
  ['realtime3d', 'Real-time 3D engines for rendering interactive spatial scenes.'],
  ['xrframeworks', 'Cross-platform XR frameworks for shipping to several headsets from one codebase.'],
  ['nocodexr', 'Visual scripting and no-code builders for making XR experiences without writing code.'],
  ['openxrframeworks', 'Lightweight and open-source XR frameworks, including WebXR and A-Frame.'],

  // [2.2] SDKs, APIs & Platform Development
  ['openxr', 'OpenXR SDKs and tools for building against the cross-vendor XR standard.'],
  ['questsdk', 'Meta Quest and Horizon OS SDKs for building on the most widely owned headset.'],
  ['visionos', 'Apple visionOS and RealityKit tools for building spatial apps on Vision Pro.'],
  ['devplatforms', 'ARKit and ARCore SDKs for building mobile AR on iOS and Android.'],
  ['hololens', 'Windows Mixed Reality and HoloLens SDKs for enterprise headset development.'],
  ['androidxr', 'Android XR development tools for Google and Samsung spatial devices.'],
  ['xrplugins', 'XR plugins and integration packages for wiring a platform into your engine.'],

  // [2.3] AR Tracking, Computer Vision & Scene Understanding
  ['markertracking', 'Image and marker-based tracking tools for anchoring content to a printed target.'],
  ['objecttracking', 'Object recognition and tracking tools for attaching AR content to real things.'],
  ['planedetection', 'Plane detection and surface tracking tools for placing content on floors and walls.'],
  ['facetracking', 'Face tracking and facial effects tools for filters, avatars and expression capture.'],
  ['geospatialar', 'Visual positioning and geospatial AR tools for anchoring content to real locations.'],
  ['cvlibraries', 'Computer vision libraries that power tracking, SLAM and scene understanding.'],
  ['occlusion', 'Segmentation and occlusion tools so virtual objects hide behind real ones.'],

  // [3.1] 3D Modeling, Sculpting & Asset Creation
  ['modelingsoftwares', '3D modelling and sculpting software for building assets that run on a headset.'],
  ['proceduralmodeling', 'Procedural 3D modelling tools for generating geometry from rules, not by hand.'],
  ['environments', 'Environment and level creation tools for building the world a user stands in.'],
  ['digitalhumans', 'Digital human and character creation tools for avatars and photoreal people.'],
  ['assetlibraries', '3D asset libraries and marketplaces for models you do not need to build yourself.'],
  ['ai3dgen', 'AI-powered 3D model generators for turning text or images into usable geometry.'],

  // [3.2] 3D Scanning, Photogrammetry & Reality Capture
  ['photogrammetry', 'Photogrammetry software for turning photographs into textured 3D geometry.'],
  ['lidar', 'LiDAR and 3D scanning apps for capturing real spaces with depth sensors.'],
  ['realitycapture', 'Reality capture and reconstruction tools for digitising objects and locations.'],
  ['gaussiansplatting', 'Gaussian splatting and NeRF tools for photoreal scenes rebuilt from captures.'],
  ['pointcloud', 'Point cloud processing tools for cleaning, aligning and meshing scan data.'],
  ['retopology', 'Scan cleanup and retopology tools for turning dense captures into usable meshes.'],
  ['digitization', 'Tools for digitising real-world environments at building and site scale.'],

  // [3.3] XR Interaction, Input & Body Tracking
  ['interactiontoolkits', 'XR interaction toolkits providing grab, teleport and UI out of the box.'],
  ['handtracking', 'Hand tracking and gesture recognition tools for controller-free input.'],
  ['eyetracking', 'Eye tracking and gaze interaction tools, also used for foveated rendering.'],
  ['inputmapping', 'Controller and input mapping tools for handling every headset binding.'],
  ['bodytracking', 'Full-body and pose tracking tools for avatars that move like the person does.'],
  ['haptics', 'Haptic feedback tools and hardware for making virtual objects feel like something.'],
  ['voiceinput', 'Voice input and speech command tools for hands-free control inside a headset.'],
  ['spatialanchors', 'Spatial anchor tools for content that stays put across sessions and users.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/arvr-descriptions.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('pages:', ks.length);
const bad = ks.filter((k) => d[k].length < 40 || d[k].length > 155);
console.log('out of range:', bad.length ? bad.map((k) => `${k}(${d[k].length})`).join(', ') : 'none');
// A ROW COUNT is a number used as a quantity. "3D", "6DoF" and "2D" are not counts, so
// only flag a digit that is not immediately followed by a letter.
console.log('leading with a count:', ks.filter((k) => /\d(?![A-Za-z])/.test(d[k])).join(', ') || 'none');
const L = ks.map((k) => d[k].length);
console.log('len min', Math.min(...L), 'max', Math.max(...L), 'avg', Math.round(L.reduce((a, b) => a + b) / L.length));
const dups = [];
for (const f of fs.readdirSync(BASE).filter((x) => x.endsWith('-descriptions.json') && x !== 'arvr-descriptions.json')) {
  const o = JSON.parse(fs.readFileSync(`${BASE}/${f}`, 'utf8'));
  for (const k of ks) if (o[k] === d[k]) dups.push(`${k} (${f.split('-')[0]})`);
}
console.log('identical to another domain:', dups.length ? dups.join(', ') : 'none');
const self = {};
for (const k of ks) {
  if (self[d[k]]) console.log('DUPLICATE WITHIN DOMAIN:', k, '==', self[d[k]]);
  self[d[k]] = k;
}
