/**
 * scripts/notion/_gen-cs-meta.mjs — generates cybersecurity-meta.json.
 * These OVERRIDE the on-page description in <meta name="description">, og: and twitter:.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'Search snippets (Page.metaDescription) for the highest-traffic-potential pages in ' +
  'cybersecurity. Written for what a SECURITY PRACTITIONER types into search — a tool ' +
  'category plus "tools" or "compared". ' +
  'Counts are KEPT here even though the page descriptions drop them. ' +
  'Same dual-use framing as the descriptions: authorised assessment and defence, never ' +
  'unauthorised access. ' +
  'ROW FLOOR: 5. Two pages fall below it and get NO snippet: pentestframeworks (3 rows) ' +
  'and passwordauditing (4). pentestframeworks is the painful one — "penetration testing ' +
  'frameworks" is among the strongest queries in this domain, but a snippet promising ' +
  '"3 frameworks" undersells the page and invites a bounce. Revisit if Notion fills it out. ' +
  'ALSO EXCLUDED: generic career and community pages other domains already cover ' +
  '(resumebuilders, internships, facebookgroups, linkedingroups, networking, ' +
  'slackcommunities, portfoliobuilding), and interviewprep, which is empty.';

const rows = [
  // Recon & OSINT
  ['osint', '6 OSINT tools for gathering public information during an authorised engagement.'],
  ['dnsrecon', '7 domain and DNS reconnaissance tools for mapping an organisation from records.'],
  ['subdomains', '7 subdomain discovery tools for finding hosts an organisation forgot about.'],
  ['ipintel', '7 IP address and network intelligence tools for attributing and mapping ranges.'],
  ['assetsearch', '5 internet-exposed asset search engines for what is reachable from outside.'],
  ['fingerprinting', '6 technology fingerprinting tools for identifying the stack behind a site.'],

  // Vulnerability management
  ['vulnscanners', '5 vulnerability scanners compared for finding known weaknesses across an estate.'],
  ['vulndatabases', '7 vulnerability databases and CVE lookup sources for researching a flaw.'],
  ['configassessment', '5 security configuration assessment tools for checking against benchmarks.'],
  ['patchprioritization', '6 patch prioritisation tools for fixing what is actually exploitable first.'],
  ['securityaudit', '5 security audit and assessment tools for reviewing posture against a standard.'],

  // Network security
  ['networkscanning', '5 network scanning and discovery tools for mapping hosts, ports and services.'],
  ['packetcapture', '5 packet capture and protocol analysis tools for seeing what is on the wire.'],
  ['trafficmonitoring', '5 network traffic monitoring tools for spotting unusual flows as they happen.'],
  ['ids', '5 intrusion detection and prevention systems for catching attacks in traffic.'],
  ['firewalls', '5 firewall testing and management tools for verifying rules do what you think.'],

  // Web, API & app security
  ['webappsecurity', '5 web application security testing tools for assessing an app you may test.'],
  ['apisecurity', '5 API security testing tools for finding auth and logic flaws in endpoints.'],
  ['webproxies', '5 intercepting proxies for inspecting and modifying requests during testing.'],
  ['webscanners', '5 web vulnerability scanners for automating the first pass over an application.'],
  ['authtesting', '5 authentication and authorisation testing tools for access control that holds.'],

  // Red team (only the 5-row pages — pentestframeworks and passwordauditing excluded)
  ['adsecurity', '5 Active Directory assessment tools for finding privilege paths in a domain.'],
  ['privesc', '5 privilege escalation assessment tools for checking how far a foothold reaches.'],
  ['redteam', '5 red team operations tools for adversary simulation under an agreed scope.'],

  // SOC, detection & threat intel
  ['siem', '5 SIEM platforms compared for centralising security events and alerting.'],
  ['edr', '5 EDR and XDR platforms for detecting and responding to endpoint activity.'],
  ['logmanagement', '5 security log management tools for collecting and searching logs at scale.'],
  ['detectionengineering', '5 detection engineering tools for writing, testing and managing rules.'],
  ['threathunting', '5 threat hunting tools for finding intrusion that no alert has fired on.'],
  ['threatintel', '5 threat intelligence platforms and feeds for what is being used against you.'],
  ['ioclookup', '5 IOC and reputation lookup services for checking indicators against known-bad.'],

  // DFIR
  ['forensicssuites', '5 digital forensics suites for examining evidence in a defensible way.'],
  ['diskimaging', '5 disk imaging and acquisition tools for capturing evidence without altering it.'],
  ['artifactanalysis', '5 file system and artifact analysis tools for reconstructing what happened.'],
  ['osforensics', '5 Windows, Linux and macOS forensics tools for platform-specific artifacts.'],
  ['incidentresponse', '6 incident response and live response tools for triaging a system under attack.'],

  // Labs — strong queries, and the legal place to practise
  ['labenvironments', '8 cybersecurity lab environments for practising skills legally on your own systems.'],
  ['labimages', '8 virtual machines and prebuilt lab images for standing up a practice environment.'],
  ['practicinghacking', '8 deliberately vulnerable applications built to be attacked for practice.'],
  ['cyberranges', '9 cyber ranges and CTF platforms for running exercises and competitions.'],
  ['networklabs', '8 network simulation labs for practising against realistic topologies.'],
  ['adlabs', '5 Active Directory practice labs for learning domain attack paths safely.'],
  ['malwarelabs', '7 isolated lab environments for analysing malware without infecting anything.'],

  // Learning, career and community where the security framing wins
  ['ytube', 'The best YouTube channels to learn cybersecurity — 27 channels on offence and defence.'],
  ['courses', '13 cybersecurity courses compared, covering offence, defence and fundamentals.'],
  ['ytubeplaylists', '26 full-length security courses and playlists, beginner to specialist.'],
  ['books', '17 best cybersecurity books, from network fundamentals to exploit development.'],
  ['podcasts', '21 cybersecurity podcasts — practitioners on breaches, tooling and the industry.'],
  ['blogs', '13 publications covering security research, breach analysis and industry news.'],
  ['newsletters', '6 newsletters for security practitioners, covering vulnerabilities and incidents.'],
  ['jobboards', '30 job boards for security roles, from SOC analyst to penetration tester.'],
  ['subreddits', '34 subreddits for security practitioners, covering offence, defence and career.'],
  ['xaccounts', '28 X accounts posting vulnerability research, breach analysis and job leads.'],
  ['discordservers', '15 Discord servers for security practitioners, with live help and CTF teams.'],
  ['events', '16 security conferences and meetups, from DEF CON and Black Hat to local BSides.'],
  ['forums', '10 forums for security discussion, tooling questions and disclosure debate.'],
  ['opensource', '14 open source programs for contributing to security tooling codebases.'],
  ['hackathons', '8 security competitions and CTFs for sharpening practical skills.'],
  ['freelanceplatforms', '13 freelance marketplaces for security assessment and consulting work.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/cybersecurity-meta.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('meta pages:', ks.length);
const over = ks.filter((k) => d[k].length > 155);
console.log('over 155:', over.length ? over.map((k) => `${k}(${d[k].length})`).join(', ') : 'none');
const L = ks.map((k) => d[k].length);
console.log('len min', Math.min(...L), 'max', Math.max(...L), 'avg', Math.round(L.reduce((a, b) => a + b) / L.length));
const ATTACK = /\b(hack into|break into|crack someone|steal|bypass security|without permission|unauthorised access)\b/i;
console.log('attack-framed lines:', ks.filter((k) => ATTACK.test(d[k])).join(', ') || 'none');
const dups = [];
for (const f of fs.readdirSync(BASE).filter((x) => x.endsWith('-meta.json') && x !== 'cybersecurity-meta.json')) {
  const o = JSON.parse(fs.readFileSync(`${BASE}/${f}`, 'utf8'));
  for (const k of ks) if (o[k] === d[k]) dups.push(`${k} (${f.split('-')[0]})`);
}
console.log('identical snippets elsewhere:', dups.length ? dups.join(', ') : 'none');
const desc = JSON.parse(fs.readFileSync(`${BASE}/cybersecurity-descriptions.json`, 'utf8'));
console.log('meta key with no page:', ks.filter((k) => !desc[k]).join(', ') || 'none');
console.log('snippet on an empty page:', ks.filter((k) => k === 'interviewprep' || k === 'niches').join(', ') || 'none');
