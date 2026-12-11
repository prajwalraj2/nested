/**
 * scripts/notion/_gen-pod-meta.mjs — generates podcasting-meta.json (search snippets).
 * Uses 0 placeholders for row counts — run _fixcounts.mjs afterwards to fill from live data.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'Search snippets for podcasting. Row counts start as 0 placeholders — _fixcounts.mjs ' +
  'rewrites them from live table data. Keep under 155 chars after the count is filled.';

const rows = [
  // [1.1] Learning Resources
  ['yutbe', '0 YouTube channels to learn podcasting — recording, editing, publishing and audience growth.'],
  ['courses', '0 podcasting courses covering recording, editing, hosting and growing a show.'],
  ['yutbeplaylist', '0 podcasting playlists and video courses, from first episode to monetisation.'],
  ['podcasts', '0 podcasts about podcasting — hosts interviewing hosts on craft and business.'],
  ['newsletters', '0 newsletters covering podcasting tools, strategy and industry shifts.'],

  // [1.2] Equipment
  ['microphones', '0 microphones built or recommended for podcast recording.'],
  ['usbxlr', '0 USB and XLR microphones compared for podcast and voice recording.'],
  ['micaccessories', '0 microphone arms, shock mounts, pop filters and desk accessories for podcasters.'],
  ['acoustics', '0 acoustic treatment and soundproofing products for a podcast recording space.'],

  // [1.3] Audio Recording
  ['audiorecording', '0 audio recording tools for capturing voice tracks and interviews.'],
  ['daws', '0 digital audio workstations for recording, editing and mixing podcast audio.'],
  ['multitrack', '0 multitrack recording tools for capturing each speaker on a separate track.'],
  ['voicerecording', '0 voice recording apps for capturing narration and solo podcast episodes.'],

  // [2.1] Remote Recording
  ['remoteaudio', '0 remote audio recording platforms for interviewing guests over the internet.'],
  ['remotevideo', '0 remote video interview recording tools for podcast conversations on camera.'],
  ['separatetrack', '0 separate-track recording tools so each guest lands on their own audio file.'],
  ['browserrecording', '0 browser-based podcast recording tools — no software install required.'],

  // [2.2] Video Podcast
  ['videopodcast', '0 video podcast recording tools for capturing a show on camera.'],
  ['multicamera', '0 multicamera podcast recording setups and switching tools.'],
  ['webcamtools', '0 webcam and camera recording tools for a video podcast setup.'],
  ['videostudio', '0 video podcast studio platforms for producing a show end to end.'],
  ['remotevideoproduction', '0 remote video production tools for recording a video podcast with distant guests.'],

  // [2.3] Audio Editing
  ['audiotools', '0 audio editing tools for cutting, mixing and mastering podcast episodes.'],
  ['noisereduction', '0 noise reduction and cleanup tools for removing hiss, hum and room noise.'],
  ['voiceenhancement', '0 voice enhancement tools for improving vocal clarity in podcast audio.'],
  ['eqcompression', '0 equalization, compression and limiting tools for a polished podcast mix.'],

  // [3.1] Video Editing
  ['editing', '0 professional video editing tools for cutting and grading podcast video.'],
  ['browsereditors', '0 browser-based video editors for trimming podcast footage without a desktop app.'],
  ['avsync', '0 audio-video synchronization tools for aligning separate audio and video tracks.'],

  // [3.2] Music & Sound
  ['stockmusic', '0 royalty-free music libraries for podcast intros, outros and background beds.'],
  ['introoutro', '0 podcast intro and outro music sources — jingles, stingers and branded audio.'],
  ['bgmusic', '0 background music libraries for adding atmosphere to podcast segments.'],
  ['soundeffects', '0 sound effects libraries for transitions, stings and episode production.'],

  // [3.3] Hosting & RSS
  ['hosting', '0 podcast hosting platforms that store episodes and generate an RSS feed.'],
  ['rssfeed', '0 RSS feed creation and management tools for controlling podcast distribution.'],
  ['feedvalidation', '0 podcast feed validation tools for checking an RSS feed before directory submission.'],
  ['publishing', '0 episode publishing and scheduling tools for timing when episodes go live.'],

  // [4.1] Directories
  ['applepodcasts', '0 tools and guides for submitting and managing a podcast on Apple Podcasts.'],
  ['spotify', '0 tools and guides for getting a podcast listed and tracked on Spotify.'],
  ['youtubemusic', '0 tools for distributing a podcast on YouTube and YouTube Music.'],
  ['amazonmusic', '0 tools for listing a podcast on Amazon Music and Alexa.'],
  ['directorysubmission', '0 podcast directory submission tools for listing a show across platforms at once.'],
  ['listingmanagement', '0 podcast availability and listing management tools across directories.'],

  // [4.2] Websites & Players
  ['websitebuilders', '0 podcast website builders for giving a show its own home on the web.'],
  ['websitetemplates', '0 podcast-specific website templates designed around episodes and show notes.'],
  ['embeddedplayers', '0 embedded podcast players for adding playback to a website or blog.'],
  ['landingpages', '0 episode landing page tools for sharing a single episode with its own URL.'],

  // [4.3] Clips & Repurposing
  ['clipgenerators', '0 automatic podcast clip generators for pulling shareable moments from episodes.'],
  ['shortformvideo', '0 short-form video creation tools for turning podcast clips into social posts.'],
  ['verticalvideo', '0 vertical video conversion tools for reformatting podcast clips for mobile feeds.'],
  ['highlights', '0 highlight and quote extraction tools for surfacing the best lines from an episode.'],
  ['subtitlestyling', '0 automatic subtitle styling tools for adding captions to podcast video clips.'],

  // [5.1] Guests & Booking
  ['guestdiscovery', '0 podcast guest discovery platforms for finding people worth interviewing.'],
  ['guestbooking', '0 guest booking marketplaces for connecting podcasters with potential guests.'],
  ['interviewscheduling', '0 interview scheduling tools for booking guest recording sessions.'],
  ['guestforms', '0 guest application form tools for collecting guest details before the interview.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/podcasting-meta.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('snippets:', ks.length);
const bad = ks.filter((k) => d[k].length > 155);
console.log('over 155 chars:', bad.length ? bad.map((k) => `${k}(${d[k].length})`).join(', ') : 'none');
console.log('without 0 placeholder:', ks.filter((k) => !/^0\s/.test(d[k])).join(', ') || 'none');
