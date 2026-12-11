/**
 * scripts/notion/_gen-xr-meta.mjs — generates arvr-meta.json (Page.metaDescription).
 * These OVERRIDE the on-page description in <meta name="description">, og: and twitter:.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'Search snippets (Page.metaDescription) for the highest-traffic-potential pages in arvr. ' +
  'These OVERRIDE the on-page description in description, og:description and ' +
  'twitter:description. Written for what an XR DEVELOPER types into search — a platform ' +
  'or capability plus "SDK", "tools" or "compared". ' +
  'Counts are KEPT here even though the page descriptions drop them — a number earns the ' +
  'click in a Google result and is never visible on the page. ' +
  'EXCLUSIONS: pages with FEWER THAN 5 ROWS get no snippet, because leading a Google result ' +
  'with "3 game engines" advertises a thin page (gameengine 3, realtime3d 2, xrframeworks 3). ' +
  'Also excluded: the generic career and community pages (resumebuilders, portfoliobuilding, ' +
  'internships, facebookgroups, linkedingroups, networking, slackcommunities) that other ' +
  'domains already hold snippets for, and the two empty pages (jobroles, monetization) — ' +
  'no snippet should promise content that is not there.';

const rows = [
  // SDKs & platforms — the highest-intent searches in XR
  ['openxr', '7 OpenXR SDKs and development tools for building against the cross-vendor standard.'],
  ['questsdk', '7 Meta Quest and Horizon OS SDKs for developing on the most widely owned headset.'],
  ['visionos', '7 Apple visionOS and RealityKit tools for building spatial apps on Vision Pro.'],
  ['devplatforms', '8 ARKit and ARCore SDKs compared for building mobile AR on iOS and Android.'],
  ['hololens', '6 Windows Mixed Reality and HoloLens SDKs for enterprise headset development.'],
  ['androidxr', '8 Android XR development tools for Google and Samsung spatial devices.'],
  ['xrplugins', '8 XR plugins and integration packages for wiring a platform into your engine.'],

  // Tracking & computer vision
  ['markertracking', '7 image and marker-based AR tracking tools for anchoring to a printed target.'],
  ['objecttracking', '6 object recognition and tracking tools for attaching AR content to real things.'],
  ['planedetection', '6 plane detection and surface tracking tools for placing content on real surfaces.'],
  ['facetracking', '7 face tracking and facial effects tools for filters, avatars and expression capture.'],
  ['geospatialar', '5 visual positioning and geospatial AR tools for anchoring content to a location.'],
  ['cvlibraries', '7 computer vision libraries that power XR tracking, SLAM and scene understanding.'],
  ['occlusion', '7 segmentation and occlusion tools so virtual objects hide behind real ones.'],

  // 3D asset creation
  ['modelingsoftwares', '8 3D modelling and sculpting tools for building assets that run on a headset.'],
  ['proceduralmodeling', '8 procedural 3D modelling tools for generating geometry from rules, not by hand.'],
  ['environments', '10 environment and level creation tools for building the world a user stands in.'],
  ['digitalhumans', '6 digital human and character creation tools for avatars and photoreal people.'],
  ['assetlibraries', '9 3D asset libraries and marketplaces for models you do not have to build.'],
  ['ai3dgen', '6 AI 3D model generators for turning text or images into usable geometry.'],

  // Scanning & reality capture — strong, uncontested search terms
  ['photogrammetry', '8 photogrammetry software options compared for turning photos into 3D geometry.'],
  ['lidar', '8 LiDAR and 3D scanning apps for capturing real spaces with depth sensors.'],
  ['realitycapture', '8 reality capture and reconstruction tools for digitising objects and locations.'],
  ['gaussiansplatting', '8 Gaussian splatting and NeRF tools for photoreal scenes rebuilt from captures.'],
  ['pointcloud', '8 point cloud processing tools for cleaning, aligning and meshing scan data.'],
  ['retopology', '8 scan cleanup and retopology tools for turning dense captures into usable meshes.'],
  ['digitization', '7 tools for digitising real-world environments at building and site scale.'],

  // Interaction & input
  ['interactiontoolkits', '8 XR interaction toolkits providing grab, teleport and spatial UI out of the box.'],
  ['handtracking', '8 hand tracking and gesture recognition tools for controller-free XR input.'],
  ['eyetracking', '7 eye tracking and gaze interaction tools, also used for foveated rendering.'],
  ['inputmapping', '7 controller and input mapping tools for handling every headset binding.'],
  ['bodytracking', '8 full-body and pose tracking tools for avatars that move like the person does.'],
  ['haptics', '6 haptic feedback tools and devices for making virtual objects feel like something.'],
  ['voiceinput', '7 voice input and speech command tools for hands-free control inside a headset.'],
  ['spatialanchors', '7 spatial anchor tools for AR content that persists across sessions and users.'],

  // Frameworks with enough rows to be worth a snippet
  ['nocodexr', '6 no-code and visual scripting XR builders for making experiences without code.'],
  ['openxrframeworks', '7 lightweight and open-source XR frameworks, including WebXR and A-Frame.'],

  // Learning and career pages where the XR framing wins
  ['ytube', 'The best YouTube channels to learn AR and VR development — 19 channels on Unity and XR.'],
  ['courses', '15 AR and VR development courses compared — Unity, Unreal and native SDKs.'],
  ['books', '7 best AR and VR books on spatial computing, interaction design and engine work.'],
  ['podcasts', '12 AR/VR podcasts — XR developers on headsets, tooling and where the industry is going.'],
  ['subreddits', '31 subreddits for XR developers and enthusiasts, by headset, engine and discipline.'],
  ['jobboards', '27 job boards for AR, VR and XR developer roles, remote and on-site.'],
  ['events', '18 AR, VR and spatial computing conferences, meetups and expos worldwide.'],
  ['forums', '15 forums for XR discussion, engine troubleshooting and hardware debate.'],
  ['opensource', '14 open source XR programs and codebases for making your first contribution.'],
  ['freelance', '13 freelance marketplaces for AR and VR contract work and prototype builds.'],
  ['discordservers', '15 Discord servers for XR developers, with live help on engines, SDKs and devices.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/arvr-meta.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('meta pages:', ks.length);
const over = ks.filter((k) => d[k].length > 155);
console.log('over 155:', over.length ? over.map((k) => `${k}(${d[k].length})`).join(', ') : 'none');
const L = ks.map((k) => d[k].length);
console.log('len min', Math.min(...L), 'max', Math.max(...L), 'avg', Math.round(L.reduce((a, b) => a + b) / L.length));

const dups = [];
for (const f of fs.readdirSync(BASE).filter((x) => x.endsWith('-meta.json') && x !== 'arvr-meta.json')) {
  const o = JSON.parse(fs.readFileSync(`${BASE}/${f}`, 'utf8'));
  for (const k of ks) if (o[k] === d[k]) dups.push(`${k} (${f.split('-')[0]})`);
}
console.log('identical snippets elsewhere:', dups.length ? dups.join(', ') : 'none');

const desc = JSON.parse(fs.readFileSync(`${BASE}/arvr-descriptions.json`, 'utf8'));
console.log('meta key with no page:', ks.filter((k) => !desc[k]).join(', ') || 'none');
const EMPTY = ['jobroles', 'monetization', 'niches'];
console.log('snippet on an empty page:', ks.filter((k) => EMPTY.includes(k)).join(', ') || 'none');
