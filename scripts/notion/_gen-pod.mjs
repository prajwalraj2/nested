/**
 * scripts/notion/_gen-pod.mjs — generates podcasting-descriptions.json.
 * READ ONLY against the database; writes one JSON file for 9-write-descriptions.mjs.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'On-page descriptions for the 56 pages in podcasting navigation. 40-155 chars so each ' +
  'clears META_BORROW_FLOOR and is not truncated. ' +
  'NO ROW COUNTS, matching the sixteen domains before it. ' +
  '⚠️ OVERLAPS /videography (video editing, multicamera, stock footage) AND /videoediting ' +
  '(timeline editors, colour grading). Here the output is a PODCAST — an episode, a feed, ' +
  'an audience — not a standalone video. That is the distinction. ' +
  '⚠️ NO GEO-FILTERED PAGES. Every table is ALL-only.';

const rows = [
  // [1.1] Learning Resources
  ['yutbe', 'YouTube channels teaching podcasting, from first episode to growing an audience.'],
  ['courses', 'Podcasting courses covering recording, editing, publishing and audience growth.'],
  ['yutbeplaylist', 'Full-length podcasting playlists and video courses, beginner to advanced.'],
  ['podcasts', 'Podcasts about podcasting, with hosts interviewing hosts on craft and business.'],
  ['newsletters', 'Newsletters covering podcasting tools, strategy and industry news.'],

  // [1.2] Podcast Recording Equipment & Studio Setup
  ['microphones', 'Microphones built or recommended for podcast recording.'],
  ['usbxlr', 'USB and XLR microphones compared for podcast and voice recording.'],
  ['micaccessories', 'Microphone arms, shock mounts, pop filters and desk accessories.'],
  ['acoustics', 'Acoustic treatment and soundproofing products for a recording space.'],

  // [1.3] Audio Recording & Production Software
  ['audiorecording', 'Audio recording software for capturing voice tracks and interviews.'],
  ['daws', 'Digital audio workstations for recording, editing and mixing podcast audio.'],
  ['multitrack', 'Multitrack recording tools for capturing each speaker on a separate track.'],
  ['voicerecording', 'Voice recording applications for capturing narration and solo episodes.'],

  // [2.1] Remote Podcast Recording & Interview Platforms
  ['remoteaudio', 'Remote audio recording platforms for interviewing guests over the internet.'],
  ['remotevideo', 'Remote video interview recording tools for podcast conversations on camera.'],
  ['separatetrack', 'Separate-track recording tools so each guest lands on their own file.'],
  ['browserrecording', 'Browser-based podcast recording tools that need no software install.'],

  // [2.2] Video Podcast Recording & Production
  ['videopodcast', 'Video podcast recording software for capturing a show on camera.'],
  ['multicamera', 'Multicamera podcast recording setups and switching tools.'],
  ['webcamtools', 'Webcam and camera recording tools for a video podcast setup.'],
  ['videostudio', 'Video podcast studio platforms for producing a show end to end.'],
  ['remotevideoproduction', 'Remote video production tools for recording a video podcast with distant guests.'],

  // [2.3] Audio Editing, Mixing & Mastering Tools
  ['audiotools', 'Audio editing software for cutting, mixing and mastering podcast episodes.'],
  ['noisereduction', 'Noise reduction and cleanup tools for removing hiss, hum and room noise.'],
  ['voiceenhancement', 'Voice enhancement and restoration tools for improving vocal clarity.'],
  ['eqcompression', 'Equalization, compression and limiting tools for a polished podcast mix.'],

  // [3.1] Video Editing & Post-Production Tools
  ['editing', 'Professional video editing software for cutting and grading podcast video.'],
  ['browsereditors', 'Browser-based video editors for trimming podcast footage without a desktop app.'],
  ['avsync', 'Audio-video synchronization tools for aligning separate audio and video tracks.'],

  // [3.2] Podcast Music, Sound Effects & Audio Assets
  ['stockmusic', 'Royalty-free music libraries for podcast intros, outros and background beds.'],
  ['introoutro', 'Podcast intro and outro music including jingles, stingers and branded audio.'],
  ['bgmusic', 'Background music libraries for adding atmosphere to podcast segments.'],
  ['soundeffects', 'Sound effects libraries for transitions, stings and episode production.'],

  // [3.3] Podcast Hosting, RSS Feeds & Distribution Infrastructure
  ['hosting', 'Podcast hosting platforms that store episodes and generate an RSS feed.'],
  ['rssfeed', 'RSS feed creation and management tools for controlling how a podcast distributes.'],
  ['feedvalidation', 'Podcast feed validation tools for checking an RSS feed before submission.'],
  ['publishing', 'Episode publishing and scheduling tools for timing when episodes go live.'],

  // [4.1] Podcast Directories & Listening Platform Distribution
  ['applepodcasts', 'Apple Podcasts distribution for submitting and managing a show on Apple.'],
  ['spotify', 'Spotify podcast distribution for getting a show listed and tracked on Spotify.'],
  ['youtubemusic', 'YouTube and YouTube Music distribution for reaching listeners on Google.'],
  ['amazonmusic', 'Amazon Music podcast distribution for listing a show on Alexa and Amazon.'],
  ['directorysubmission', 'Podcast directory submission tools for listing a show across platforms at once.'],
  ['listingmanagement', 'Podcast availability and listing management across directories.'],

  // [4.2] Podcast Websites, Players & Landing Pages
  ['websitebuilders', 'Podcast website builders for giving a show its own home on the web.'],
  ['websitetemplates', 'Podcast-specific website templates designed around episodes and show notes.'],
  ['embeddedplayers', 'Embedded podcast players for adding playback to a website or blog.'],
  ['landingpages', 'Episode landing pages for sharing a single episode with its own URL.'],

  // [4.3] Podcast Clips, Audiograms & Content Repurposing
  ['clipgenerators', 'Automatic podcast clip generators for pulling shareable moments from episodes.'],
  ['shortformvideo', 'Short-form video creation tools for turning podcast clips into social posts.'],
  ['verticalvideo', 'Vertical video conversion tools for reformatting podcast clips for mobile.'],
  ['highlights', 'Highlight and quote extraction tools for surfacing the best lines from an episode.'],
  ['subtitlestyling', 'Automatic subtitle styling tools for adding captions to podcast video clips.'],

  // [5.1] Podcast Guests, Booking & Interview Management
  ['guestdiscovery', 'Podcast guest discovery platforms for finding people worth interviewing.'],
  ['guestbooking', 'Guest booking marketplaces for connecting podcasters with potential guests.'],
  ['interviewscheduling', 'Interview scheduling tools for booking guest recording sessions.'],
  ['guestforms', 'Guest application forms for collecting guest details before the interview.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/podcasting-descriptions.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('pages:', ks.length);
const bad = ks.filter((k) => d[k].length < 40 || d[k].length > 155);
console.log('out of range:', bad.length ? bad.map((k) => `${k}(${d[k].length})`).join(', ') : 'none');
console.log('leading with a count:', ks.filter((k) => /^\d+\s/.test(d[k])).join(', ') || 'none');
const L = ks.map((k) => d[k].length);
console.log('len min', Math.min(...L), 'max', Math.max(...L), 'avg', Math.round(L.reduce((a, b) => a + b) / L.length));

const dups = [];
for (const f of fs.readdirSync(BASE).filter((x) => x.endsWith('-descriptions.json') && x !== 'podcasting-descriptions.json')) {
  const o = JSON.parse(fs.readFileSync(`${BASE}/${f}`, 'utf8'));
  for (const k of ks) if (o[k] === d[k]) dups.push(`${k} (${f.split('-')[0]})`);
}
console.log('identical to another domain:', dups.length ? dups.join(', ') : 'none');
const self = {};
for (const k of ks) {
  if (self[d[k]]) console.log('DUPLICATE WITHIN DOMAIN:', k, '==', self[d[k]]);
  self[d[k]] = k;
}
