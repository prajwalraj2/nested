/**
 * scripts/notion/_gen-yt-meta.mjs — generates youtuber-meta.json (Page.metaDescription).
 * These OVERRIDE the on-page description in <meta name="description">, og: and twitter:.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'Search snippets (Page.metaDescription) for the 20 highest-traffic-potential pages in ' +
  'youtuber. These OVERRIDE the on-page description in description, og:description and ' +
  'twitter:description. Written for what a person TYPES into search — and for this domain ' +
  'that is almost always "for YouTube" or "for YouTubers", which is the phrase that wins ' +
  'these against /videoediting and /videography. ' +
  'Counts are KEPT here even though the page descriptions drop them — a number earns the ' +
  'click in a Google result and is never visible on the page. ' +
  'EXCLUSIONS: the shared learning pages (ytubeplaylists, books, niches, blogs) and the ' +
  'generic craft pages (audioeditingtools, soundeffects, royaltyfreemusic, graphicdesign, ' +
  'photoediting, onlineeditors, videosoftware) where /videoediting or /videography already ' +
  'holds the snippet and would win the search anyway.';

const rows = [
  // Unique to this domain — the creator-business and channel-growth pages
  ['thumbnaildesigntools', '17 YouTube thumbnail makers compared — the click-through rate a video lives or dies by.'],
  ['researchtool', '9 YouTube keyword, SEO and analytics tools for finding what your audience searches.'],
  ['sponsorships', '15 sponsorship and brand deal platforms for creators — find and manage paid partnerships.'],
  ['mediakits', '17 media kit and creator portfolio builders for pitching your channel to a brand.'],
  ['affiliatelinks', '22 affiliate marketing and link management tools for earning from your recommendations.'],
  ['shortform', '18 short-form and clip repurposing tools — turn one long video into Shorts and Reels.'],
  ['aiassistants', '16 AI assistants built for creators — video ideas, titles, descriptions and workflow.'],

  // Recording — the capture side, which /videoediting does not cover
  ['screenrecording', '18 screen recording and capture tools for tutorials, walkthroughs and gameplay.'],
  ['webcamrecording', '16 webcam and camera recording apps for talking-head and piece-to-camera video.'],
  ['livestreaming', '16 live streaming and broadcast tools for going live on YouTube, Twitch and more.'],
  ['remoterecording', '14 remote recording tools for interviewing a guest without losing audio quality.'],
  ['mobilerecording', '15 mobile recording and camera apps for shooting a whole video on your phone.'],

  // Scripting — nothing else in the cluster covers this
  ['scriptwriting', '16 AI scriptwriting tools for YouTube — draft a video script that holds attention.'],
  ['outlining', '16 outlining and narrative planning tools for structuring a video before you film.'],
  ['factchecking', '19 research and fact-checking tools for videos that stand up to a comment section.'],

  // Post-production, framed for creators rather than editors
  ['aivideoediting', '15 AI video editing tools that cut, caption and assemble a rough edit for you.'],
  ['mobileediting', '16 mobile video editing apps for cutting and publishing without a desktop.'],
  ['aivoiceovers', '18 AI voiceover and text-to-speech tools for narration without a microphone.'],
  ['audiocleanup', '14 audio cleanup and noise reduction tools for rescuing a bad recording.'],
  ['motiongraphics', '18 motion graphics and animated title tools for intros, lower thirds and callouts.'],
  ['aiimagegen', '18 AI image generation tools for YouTube thumbnails and visuals you cannot shoot.'],

  // Shared pages where the CREATOR framing wins the search
  ['ytube', 'The best YouTube channels about growing a YouTube channel — 24 creators worth following.'],
  ['courses', '18 courses on building a YouTube channel — content, retention, SEO and monetisation.'],
  ['podcasts', '6 podcasts for YouTubers — working creators on growth, burnout and the business.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/youtuber-meta.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('meta pages:', ks.length);
const over = ks.filter((k) => d[k].length > 155);
console.log('over 155:', over.length ? over.map((k) => `${k}(${d[k].length})`).join(', ') : 'none');
const L = ks.map((k) => d[k].length);
console.log('len min', Math.min(...L), 'max', Math.max(...L), 'avg', Math.round(L.reduce((a, b) => a + b) / L.length));

const dups = [];
for (const f of fs.readdirSync(BASE).filter((x) => x.endsWith('-meta.json') && x !== 'youtuber-meta.json')) {
  const o = JSON.parse(fs.readFileSync(`${BASE}/${f}`, 'utf8'));
  for (const k of ks) if (o[k] === d[k]) dups.push(`${k} (${f.split('-')[0]})`);
}
console.log('identical snippets elsewhere:', dups.length ? dups.join(', ') : 'none');

// Every meta key must be a real page in this domain.
const desc = JSON.parse(fs.readFileSync(`${BASE}/youtuber-descriptions.json`, 'utf8'));
const unknown = ks.filter((k) => !desc[k]);
console.log('meta key with no page:', unknown.length ? unknown.join(', ') : 'none');
