/**
 * scripts/notion/_gen-yt.mjs — generates youtuber-descriptions.json.
 * READ ONLY against the database; writes one JSON file for 9-write-descriptions.mjs.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'On-page descriptions for the 36 pages in youtuber navigation. 40-155 chars so each ' +
  'clears META_BORROW_FLOOR and is not truncated. ' +
  'NO ROW COUNTS, matching /animation, /vfx and /videography. The SEARCH SNIPPETS in ' +
  'youtuber-meta.json still lead with counts: a number earns the click in a Google result ' +
  'and is never visible on the page. ' +
  'This domain is CHANNEL GROWTH, not craft. Where a page also exists in /videoediting or ' +
  '/videography, the line here is written from the CREATOR side — uploads, retention, ' +
  'thumbnails, sponsors, the algorithm — rather than the edit suite or the film set. ' +
  'That is the whole reason the domain is separate: the same tool serves a different job.';

const rows = [
  // [1.1] Learning Resources
  ['ytube', 'YouTube channels teaching how to grow a channel, from first upload to full-time.'],
  ['courses', 'Courses on building a YouTube channel, covering content, retention and growth.'],
  ['ytubeplaylists', 'Full-length playlists on channel growth, scripting, editing and monetisation.'],
  ['books', 'Books on content creation and audience building for people making videos.'],
  ['podcasts', 'Podcasts and interviews with working creators on growth, burnout and business.'],
  ['niches', 'The niches a YouTube channel can be built in, and what each one demands.'],
  ['blogs', 'Publications covering YouTube, the algorithm and the creator economy.'],
  ['researchtool', 'Keyword, SEO and analytics tools for finding what your audience is searching for.'],

  // [1.2] Scripting, Research & Storytelling
  ['scriptwriting', 'AI writing and scriptwriting tools for drafting a video script that holds attention.'],
  ['factchecking', 'Research, fact-checking and source management tools for videos that stand up.'],
  ['outlining', 'Outlining and narrative planning tools for structuring a video before you film it.'],
  ['aiassistants', 'AI assistants built for creators — ideas, titles, descriptions and workflow.'],

  // [1.3] Video Recording & Production
  ['screenrecording', 'Screen recording and capture tools for tutorials, walkthroughs and gameplay.'],
  ['webcamrecording', 'Webcam and camera recording software for talking-head and piece-to-camera video.'],
  ['livestreaming', 'Live streaming and broadcast software for going live on YouTube and elsewhere.'],
  ['remoterecording', 'Remote recording tools for interviewing a guest without losing audio quality.'],
  ['mobilerecording', 'Mobile recording and camera apps for shooting a whole video on your phone.'],
  ['cameralighting', 'Camera, lighting and production planning tools for a setup that looks deliberate.'],

  // [2.1] Video Editing & Post-Production
  ['videosoftware', 'Professional video editing software for creators who have outgrown the basics.'],
  ['onlineeditors', 'Browser-based video editors that need no install and run on any machine.'],
  ['mobileediting', 'Mobile video editing apps for cutting and publishing without a desktop.'],
  ['aivideoediting', 'AI video editing tools that cut, caption and assemble a rough edit for you.'],
  ['shortform', 'Short-form and clip repurposing tools for turning one long video into many.'],

  // [2.2] Audio, Voice & Music
  ['audioeditingtools', 'Audio recording and editing tools for a voice track that sounds professional.'],
  ['audiocleanup', 'Audio cleanup and noise reduction tools for rescuing a bad recording.'],
  ['aivoiceovers', 'AI voiceover and text-to-speech tools for narration without a microphone.'],
  ['royaltyfreemusic', 'Royalty-free music and licensing sources that survive a YouTube copyright claim.'],
  ['soundeffects', 'Sound effect and audio libraries for transitions, stings and atmosphere.'],

  // [2.3] Thumbnails, Graphics & Visual Design
  ['thumbnaildesigntools', 'Thumbnail makers for the click-through rate a video lives or dies by.'],
  ['graphicdesign', 'Graphic design and image editing tools for channel art, overlays and end cards.'],
  ['aiimagegen', 'AI image generation and editing tools for thumbnails and visuals you cannot shoot.'],
  ['photoediting', 'Photo editing and background removal tools for cutting yourself out of a shot.'],
  ['motiongraphics', 'Motion graphics and animated title tools for intros, lower thirds and callouts.'],

  // [3.1] Monetization, Sponsorships & Creator Business
  ['sponsorships', 'Sponsorship and brand deal platforms for finding and managing paid partnerships.'],
  ['mediakits', 'Media kit and portfolio builders for pitching your channel to a brand.'],
  ['affiliatelinks', 'Affiliate marketing and link management tools for earning from what you recommend.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/youtuber-descriptions.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('pages:', ks.length);
const bad = ks.filter((k) => d[k].length < 40 || d[k].length > 155);
console.log('out of range:', bad.length ? bad.map((k) => `${k}(${d[k].length})`).join(', ') : 'none');
console.log('containing a digit:', ks.filter((k) => /\d/.test(d[k])).join(', ') || 'none');
const L = ks.map((k) => d[k].length);
console.log('len min', Math.min(...L), 'max', Math.max(...L), 'avg', Math.round(L.reduce((a, b) => a + b) / L.length));
const dups = [];
for (const f of fs.readdirSync(BASE).filter((x) => x.endsWith('-descriptions.json') && x !== 'youtuber-descriptions.json')) {
  const o = JSON.parse(fs.readFileSync(`${BASE}/${f}`, 'utf8'));
  for (const k of ks) if (o[k] === d[k]) dups.push(`${k} (${f.split('-')[0]})`);
}
console.log('identical to another domain:', dups.length ? dups.join(', ') : 'none');
const self = {};
for (const k of ks) {
  if (self[d[k]]) console.log('DUPLICATE WITHIN DOMAIN:', k, '==', self[d[k]]);
  self[d[k]] = k;
}
