/**
 * scripts/notion/_gen-cs.mjs — generates cybersecurity-descriptions.json.
 * READ ONLY against the database; writes one JSON file for 9-write-descriptions.mjs.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'On-page descriptions for the 70 pages in cybersecurity navigation. 40-155 chars so each ' +
  'clears META_BORROW_FLOOR and is not truncated. ' +
  'NO ROW COUNTS, matching the nine domains before it. ' +
  'Notion rebuilt this domain as an OFFENSIVE AND DEFENSIVE TOOLCHAIN: recon, assessment, ' +
  'network, web/API, red team, SOC, DFIR and labs. 48 of the 70 pages are security tooling ' +
  'that exists nowhere else in ATNO. ' +
  '⚠️ FRAMING: these are DUAL-USE tools. Every line is written for the practitioner doing ' +
  'authorised work — a pentester with a scope, a SOC analyst, a forensics examiner — not ' +
  'for an attacker. Phrasing is about assessing, testing and defending systems you are ' +
  'responsible for, never about compromising someone else\'s. The labs section is ' +
  'explicitly the legal place to practise. ' +
  'vs /devops: firewalls, log management and network monitoring appear in both. Here the ' +
  'reader is finding weaknesses or detecting intrusions; there they are keeping a service up.';

const rows = [
  // [1.1] Learning Resources
  ['ytube', 'YouTube channels teaching security, from first lab to professional tradecraft.'],
  ['courses', 'Cybersecurity courses, free and paid, covering offence, defence and fundamentals.'],
  ['ytubeplaylists', 'Full-length security courses and playlists, beginner to specialist.'],
  ['books', 'Books on cybersecurity, from network fundamentals to exploit development.'],
  ['podcasts', 'Podcasts and interviews with working security practitioners on breaches and craft.'],
  ['niches', 'The specialisations within security, from pentesting and DFIR to SOC and AppSec.'],
  ['newsletters', 'Newsletters for security practitioners, covering vulnerabilities and incidents.'],
  ['blogs', 'Publications covering security research, breach analysis and industry news.'],

  // [1.2] Job | Career | Freelancing | Monetization
  ['jobboards', 'Job boards listing security roles, from SOC analyst to penetration tester.'],
  ['internships', 'Platforms listing security internships and entry-level analyst roles.'],
  ['resumebuilders', 'Resume builders and ATS checkers for a CV built around certs and engagements.'],
  ['portfoliobuilding', 'Platforms for showing security work: writeups, CTF results and disclosures.'],
  ['interviewprep', 'Interview preparation for security roles, from fundamentals to live scenarios.'],
  ['opensource', 'Open source contribution programs for getting into security tooling codebases.'],
  ['hackathons', 'Security competitions, CTFs and challenges for sharpening practical skills.'],
  ['freelanceplatforms', 'Freelance marketplaces for security assessment and consulting work.'],

  // [1.3] Networking | Communities | Events | Groups
  ['events', 'Security conferences and meetups, from DEF CON and Black Hat to local BSides.'],
  ['facebookgroups', 'Facebook groups for security practitioners, covering tooling and job leads.'],
  ['linkedingroups', 'LinkedIn groups for cybersecurity and information security professionals.'],
  ['subreddits', 'Subreddits for security practitioners, covering offence, defence and career.'],
  ['discordservers', 'Discord servers for security practitioners, with live help and CTF teams.'],
  ['slackcommunities', 'Slack communities for security professionals and incident responders.'],
  ['xaccounts', 'X accounts posting vulnerability research, breach analysis and job leads.'],
  ['forums', 'Forums for security discussion, tooling questions and disclosure debate.'],
  ['networking', 'Platforms for finding local security meetups and BSides events near you.'],

  // [2.1] Reconnaissance & OSINT
  ['osint', 'OSINT tools for gathering public information during an authorised engagement.'],
  ['dnsrecon', 'Domain and DNS reconnaissance tools for mapping an organisation from its records.'],
  ['subdomains', 'Subdomain discovery tools for finding the hosts an organisation forgot about.'],
  ['ipintel', 'IP address and network intelligence tools for attributing and mapping ranges.'],
  ['assetsearch', 'Internet-exposed asset search engines for finding what is reachable from outside.'],
  ['fingerprinting', 'Technology fingerprinting tools for identifying the stack behind a website.'],

  // [2.2] Security Assessment & Vulnerability Management
  ['vulnscanners', 'Vulnerability scanners for finding known weaknesses across your estate.'],
  ['vulndatabases', 'Vulnerability databases and CVE lookup for researching a specific flaw.'],
  ['configassessment', 'Security configuration assessment tools for checking systems against benchmarks.'],
  ['patchprioritization', 'Patch prioritisation tools for fixing what is actually exploitable first.'],
  ['securityaudit', 'Security audit and assessment tools for reviewing posture against a standard.'],

  // [2.3] Network Security & Analysis
  ['networkscanning', 'Network scanning and discovery tools for mapping hosts, ports and services.'],
  ['packetcapture', 'Packet capture and protocol analysis tools for seeing what is on the wire.'],
  ['trafficmonitoring', 'Network traffic monitoring tools for spotting unusual flows as they happen.'],
  ['ids', 'Intrusion detection and prevention systems for catching attacks in network traffic.'],
  ['firewalls', 'Firewall testing and management tools for verifying rules do what you think.'],

  // [3.1] Web, API & Application Security
  ['webappsecurity', 'Web application security testing tools for assessing an app you are authorised to test.'],
  ['apisecurity', 'API security testing tools for finding auth and logic flaws in endpoints.'],
  ['webproxies', 'Intercepting proxies for inspecting and modifying requests during testing.'],
  ['webscanners', 'Web vulnerability scanners for automating the first pass over an application.'],
  ['authtesting', 'Authentication and authorisation testing tools for access control that holds.'],

  // [3.2] Penetration Testing & Red Teaming
  ['pentestframeworks', 'Penetration testing frameworks for running a structured, authorised assessment.'],
  ['passwordauditing', 'Password auditing tools for testing credential strength against your own hashes.'],
  ['adsecurity', 'Active Directory assessment tools for finding privilege paths in a domain.'],
  ['privesc', 'Privilege escalation assessment tools for checking how far a foothold could reach.'],
  ['redteam', 'Red team operations tooling for adversary simulation under an agreed scope.'],

  // [3.3] SOC, Detection & Threat Intelligence
  ['siem', 'SIEM platforms for centralising security events and alerting on what matters.'],
  ['edr', 'EDR and XDR platforms for detecting and responding to activity on endpoints.'],
  ['logmanagement', 'Security log management tools for collecting and searching logs at scale.'],
  ['detectionengineering', 'Detection engineering tools for writing, testing and managing detection rules.'],
  ['threathunting', 'Threat hunting tools for looking for intrusion that no alert has fired on.'],
  ['threatintel', 'Threat intelligence platforms and feeds for knowing what is being used against you.'],
  ['ioclookup', 'IOC and reputation lookup services for checking an indicator against known-bad.'],

  // [4.1] Digital Forensics & Incident Response (DFIR)
  ['forensicssuites', 'Digital forensics suites for examining evidence in a defensible way.'],
  ['diskimaging', 'Disk imaging and acquisition tools for capturing evidence without altering it.'],
  ['artifactanalysis', 'File system and artifact analysis tools for reconstructing what happened.'],
  ['osforensics', 'Windows, Linux and macOS forensics tools for platform-specific artifacts.'],
  ['incidentresponse', 'Incident response and live response tools for triaging a system under attack.'],

  // [4.2] Security Labs & Testing Environments
  ['labenvironments', 'Lab environments for practising security skills legally, on systems you own.'],
  ['labimages', 'Virtual machines and prebuilt lab images for standing up a practice environment.'],
  ['practicinghacking', 'Deliberately vulnerable applications built to be attacked for practice.'],
  ['cyberranges', 'Cyber ranges and CTF infrastructure for running exercises and competitions.'],
  ['networklabs', 'Network simulation labs for practising against realistic topologies.'],
  ['adlabs', 'Active Directory practice labs for learning domain attack paths safely.'],
  ['malwarelabs', 'Isolated lab environments for analysing malware without infecting anything.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/cybersecurity-descriptions.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('pages:', ks.length);
const bad = ks.filter((k) => d[k].length < 40 || d[k].length > 155);
console.log('out of range:', bad.length ? bad.map((k) => `${k}(${d[k].length})`).join(', ') : 'none');
console.log('leading with a count:', ks.filter((k) => /^\d/.test(d[k])).join(', ') || 'none');
const L = ks.map((k) => d[k].length);
console.log('len min', Math.min(...L), 'max', Math.max(...L), 'avg', Math.round(L.reduce((a, b) => a + b) / L.length));
/*
  Dual-use check: nothing should read as instruction for unauthorised access. Flags
  attack-framed verbs that are not paired with an authorisation or defence context.
*/
const ATTACK = /\b(hack into|break into|crack someone|steal|bypass security|without permission|unauthorised access|exploit a target)\b/i;
console.log('attack-framed lines:', ks.filter((k) => ATTACK.test(d[k])).join(', ') || 'none');
const dups = [];
for (const f of fs.readdirSync(BASE).filter((x) => x.endsWith('-descriptions.json') && x !== 'cybersecurity-descriptions.json')) {
  const o = JSON.parse(fs.readFileSync(`${BASE}/${f}`, 'utf8'));
  for (const k of ks) if (o[k] === d[k]) dups.push(`${k} (${f.split('-')[0]})`);
}
console.log('identical to another domain:', dups.length ? dups.join(', ') : 'none');
const self = {};
for (const k of ks) {
  if (self[d[k]]) console.log('DUPLICATE WITHIN DOMAIN:', k, '==', self[d[k]]);
  self[d[k]] = k;
}
