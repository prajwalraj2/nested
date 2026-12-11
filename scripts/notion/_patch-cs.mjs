/** One-off: injects the cybersecurity SLUGIFY block into 14-build-pages-sheet.mjs. */
import fs from 'node:fs';
const P = 'scripts/notion/14-build-pages-sheet.mjs';
let s = fs.readFileSync(P, 'utf8');
const EOL = s.includes('\r\n') ? '\r\n' : '\n';
const pairs = [
  ['youtube channels', 'ytube'], ['courses', 'courses'],
  ['specific youtube playlists videos', 'ytubeplaylists'],
  ['books e books', 'books'], ['podcasts', 'podcasts'], ['newsletters', 'newsletters'],
  ['blogs magazines publications', 'blogs'],
  ['job boards remote hybrid on site', 'jobboards'],
  ['internships entry jobs platforms', 'internships'],
  ['resume cv builders scanner ats checker', 'resumebuilders'],
  ['portfolio building platforms', 'portfoliobuilding'],
  ['interview prep', 'interviewprep'],
  ['open source contribution programs helper websites', 'opensource'],
  ['hackathons competitions challenges', 'hackathons'],
  ['freelance platforms', 'freelanceplatforms'],
  ['events meetups conferences summits', 'events'],
  ['facebook groups', 'facebookgroups'], ['linkedin groups', 'linkedingroups'],
  ['subreddits', 'subreddits'], ['discord servers', 'discordservers'],
  ['slack communities groups', 'slackcommunities'],
  ['x accounts communities', 'xaccounts'],
  ['online forums discussions communities', 'forums'],
  ['platform to discover local events networking', 'networking'],
  // [2.1] Reconnaissance & OSINT
  ['osint tools', 'osint'], ['domain dns reconnaissance', 'dnsrecon'],
  ['subdomain discovery', 'subdomains'], ['ip address network intelligence', 'ipintel'],
  ['internet exposed asset search', 'assetsearch'],
  ['website technology fingerprinting', 'fingerprinting'],
  // [2.2] Security Assessment & Vulnerability Management
  ['vulnerability scanners', 'vulnscanners'], ['vulnerability databases lookup', 'vulndatabases'],
  ['security configuration assessment', 'configassessment'],
  ['patch vulnerability prioritization', 'patchprioritization'],
  ['security audit assessment tools', 'securityaudit'],
  // [2.3] Network Security & Analysis
  ['network scanning discovery', 'networkscanning'],
  ['packet capture protocol analysis', 'packetcapture'],
  ['network traffic monitoring', 'trafficmonitoring'],
  ['network intrusion detection prevention', 'ids'],
  ['firewall testing management', 'firewalls'],
  // [3.1] Web, API & Application Security
  ['web application security testing', 'webappsecurity'],
  ['api security testing', 'apisecurity'],
  ['web proxies request interception', 'webproxies'],
  ['web vulnerability scanners', 'webscanners'],
  ['authentication authorization testing', 'authtesting'],
  // [3.2] Penetration Testing & Red Teaming
  ['penetration testing frameworks', 'pentestframeworks'],
  ['password auditing recovery', 'passwordauditing'],
  ['active directory security assessment', 'adsecurity'],
  ['privilege escalation assessment', 'privesc'],
  ['red team operations', 'redteam'],
  // [3.3] SOC, Detection & Threat Intelligence
  ['siem platforms', 'siem'], ['edr xdr platforms', 'edr'],
  ['security log management analysis', 'logmanagement'],
  ['detection engineering rule management', 'detectionengineering'],
  ['threat hunting tools', 'threathunting'],
  ['threat intelligence platforms feeds', 'threatintel'],
  ['ioc reputation lookup', 'ioclookup'],
  // [4.1] DFIR
  ['digital forensics suites', 'forensicssuites'],
  ['disk imaging acquisition', 'diskimaging'],
  ['file system artifact analysis', 'artifactanalysis'],
  ['windows linux macos forensics', 'osforensics'],
  ['incident response live response', 'incidentresponse'],
  // [4.2] Security Labs & Testing Environments
  ['cybersecurity lab environments', 'labenvironments'],
  ['virtual machines security lab images', 'labimages'],
  ['cyber ranges ctf infrastructure', 'cyberranges'],
  ['network simulation labs', 'networklabs'],
  ['active directory practice labs', 'adlabs'],
  ['malware analysis lab environments', 'malwarelabs'],
];
const body = pairs.map(([k, v]) => `    '${k}': '${v}',`).join(EOL);
const re = /const SLUGIFY = \{\r?\n/;
if (!/ {2}cybersecurity: \{\r?\n {4}'youtube channels'/.test(s)) {
  s = s.replace(re, (m) => `${m}  cybersecurity: {${EOL}${body}${EOL}  },${EOL}`);
  fs.writeFileSync(P, s);
  console.log('SLUGIFY patched:', pairs.length);
} else {
  console.log('already patched');
}
