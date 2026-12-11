/**
 * scripts/notion/_gen-do.mjs — generates devops-descriptions.json.
 * READ ONLY against the database; writes one JSON file for 9-write-descriptions.mjs.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'On-page descriptions for the 65 pages in devops navigation. 40-155 chars so each clears ' +
  'META_BORROW_FLOOR and is not truncated. ' +
  'NO ROW COUNTS, matching /animation, /vfx, /videography and /youtuber. The SEARCH ' +
  'SNIPPETS in devops-meta.json still lead with counts: a number earns the click in a ' +
  'Google result and is never visible on the page. ' +
  'This is the first TECHNICAL domain in the migration — 46 of the 65 pages exist nowhere ' +
  'else. The 19 shared pages are the generic learning and career block (ytube, courses, ' +
  'jobboards, subreddits and so on); each is written for an ENGINEER audience rather than ' +
  'a creative one, so none duplicates the wording used in the design or video domains. ' +
  'Terminology follows what practitioners actually type: SLOs not "service goals", ' +
  'IaC not "infrastructure scripting", k8s concepts named directly.';

const rows = [
  // [1.1] Learning Resources
  ['ytube', 'YouTube channels teaching DevOps, from first pipeline to production platforms.'],
  ['courses', 'DevOps courses, free and paid, covering CI/CD, containers, cloud and automation.'],
  ['ytubeplaylists', 'Full-length DevOps courses and playlists, beginner to platform engineering.'],
  ['books', 'Books on DevOps, SRE and platform engineering, from culture to implementation.'],
  ['podcasts', 'Podcasts and interviews with engineers on incidents, tooling and platform work.'],
  ['nichesroles', 'The sub-fields within DevOps, from CI/CD and SRE to platform and cloud engineering.'],
  ['blogs', 'Publications covering DevOps, cloud-native tooling and production engineering.'],
  ['newsletters', 'Newsletters for DevOps engineers, covering tools, outages and industry shifts.'],
  ['games', 'Games and interactive labs that teach Kubernetes, Git and Linux by playing them.'],
  ['certifications', 'Official certifications in Kubernetes, cloud platforms and DevOps practice.'],

  // [1.2] Job | Career | Freelancing | Monetization
  ['jobboards', 'Job boards listing DevOps, SRE and platform engineering roles, remote and on-site.'],
  ['internships', 'Platforms listing DevOps internships and entry-level infrastructure roles.'],
  ['resumebuilders', 'Resume builders and ATS checkers for getting a technical CV past the filter.'],
  ['portfoliobuilding', 'Platforms for showing infrastructure work: repos, write-ups and homelab projects.'],
  ['opensource', 'Open source contribution programs and tools for getting your first merged PR.'],
  ['jobroles', 'The roles DevOps work is hired under, and what each one is actually responsible for.'],
  ['freelance', 'Freelance marketplaces for DevOps and cloud infrastructure contract work.'],
  ['interviewprep', 'Interview preparation for DevOps roles, from system design to live troubleshooting.'],
  ['hackathons', 'Hackathons, competitions and challenges for practising infrastructure skills.'],
  ['monetization', 'Ways to earn from DevOps skills beyond a salaried role.'],

  // [1.3] Events | Communities | Groups | Forums
  ['events', 'DevOps and cloud-native conferences, meetups and summits worldwide.'],
  ['facebook', 'Facebook groups for DevOps engineers, covering tooling, jobs and troubleshooting.'],
  ['linkedin', 'LinkedIn groups for DevOps, SRE and cloud infrastructure professionals.'],
  ['forums', 'Forums for DevOps discussion, architecture debate and technical troubleshooting.'],
  ['subreddits', 'Subreddits for DevOps engineers, covering tooling, career and production war stories.'],
  ['xaccounts', 'X accounts and communities posting DevOps tooling, incidents and job leads.'],
  ['networking', 'Platforms for finding local DevOps and cloud-native meetups near you.'],
  ['discordservers', 'Discord servers for DevOps engineers, with live help on pipelines and clusters.'],
  ['slackcommunities', 'Slack communities for DevOps, Kubernetes and cloud-native practitioners.'],
  ['medium', 'Medium publications and writers covering DevOps practice and postmortems.'],

  // [2.1] Code & Software Delivery
  ['versioncontrol', 'Version control systems for tracking every change to code and configuration.'],
  ['githosting', 'Git hosting and code repository platforms, including GitHub, GitLab and Bitbucket.'],
  ['gitclientsgui', 'Graphical Git clients for people who would rather not resolve conflicts in a terminal.'],
  ['cicd', 'CI/CD platforms for building, testing and shipping on every commit.'],
  ['buildtools', 'Build tools and automation for turning source into a reproducible artifact.'],
  ['releaseautomation', 'Release and deployment automation for shipping to production without a runbook.'],

  // [2.2] Containers & Kubernetes
  ['containerization', 'Containerization tools for packaging an application and everything it depends on.'],
  ['containerruntimes', 'Container runtimes that actually start and supervise containers on a host.'],
  ['imageregistries', 'Container image registries for storing, versioning and distributing images.'],
  ['orchestration', 'Container orchestration tools for scheduling workloads across a cluster.'],
  ['imagesecurity', 'Container image scanning tools for catching vulnerabilities before they deploy.'],
  ['kubernetes', 'Kubernetes management tools for operating a cluster without living in kubectl.'],

  // [2.3] Infrastructure & Configuration
  ['iac', 'Infrastructure as code tools for declaring your environment in a reviewable file.'],
  ['configmanagement', 'Configuration management tools for keeping fleets of machines in a known state.'],
  ['secrets', 'Secrets management tools for keeping credentials out of your repository.'],
  ['policyascode', 'Policy as code tools for enforcing security and compliance rules automatically.'],
  ['runbooks', 'Runbook and automation tools for turning tribal knowledge into a repeatable action.'],

  // [3.1] Monitoring | Observability | Reliability
  ['monitoring', 'Observability platforms for understanding what production is actually doing.'],
  ['tracing', 'Distributed tracing tools for following a request across every service it touches.'],
  ['metrics', 'Metrics and monitoring tools for time-series data and the dashboards built on it.'],
  ['incidentmanagement', 'Incident management tools for coordinating a response when things break.'],
  ['alerting', 'Alerting and on-call tools for waking the right person and nobody else.'],
  ['sre', 'SRE and reliability tools for error budgets, SLOs and measuring what uptime means.'],
  ['logging', 'Log aggregation tools for searching across every service from one place.'],

  // [3.2] Cloud Infrastructure
  ['cloud', 'Cloud platforms and providers, from the hyperscalers to smaller specialists.'],
  ['multicloud', 'Multi-cloud management tools for running across providers without doubling the work.'],
  ['cloudresources', 'Cloud resource management tools for tracking what is running and what it costs.'],
  ['cloudmigration', 'Cloud migration tools for moving workloads without a weekend of downtime.'],
  ['ssh', 'SSH clients and terminal tools for working on remote machines all day.'],

  // [3.3] Networking
  ['networkops', 'Network operations tools for diagnosing and managing infrastructure connectivity.'],
  ['dns', 'DNS management tools and providers for records, routing and resolution.'],
  ['loadbalancing', 'Load balancers for distributing traffic and keeping a service up during deploys.'],
  ['apigateways', 'API gateways for routing, authenticating and rate-limiting traffic to services.'],
  ['servicemesh', 'Service mesh tools for traffic management and mTLS between services.'],
  ['connectivity', 'Network connectivity tools for VPNs, tunnels and linking private networks.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/devops-descriptions.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('pages:', ks.length);
const bad = ks.filter((k) => d[k].length < 40 || d[k].length > 155);
console.log('out of range:', bad.length ? bad.map((k) => `${k}(${d[k].length})`).join(', ') : 'none');
console.log('containing a digit:', ks.filter((k) => /\d/.test(d[k])).join(', ') || 'none');
const L = ks.map((k) => d[k].length);
console.log('len min', Math.min(...L), 'max', Math.max(...L), 'avg', Math.round(L.reduce((a, b) => a + b) / L.length));
const dups = [];
for (const f of fs.readdirSync(BASE).filter((x) => x.endsWith('-descriptions.json') && x !== 'devops-descriptions.json')) {
  const o = JSON.parse(fs.readFileSync(`${BASE}/${f}`, 'utf8'));
  for (const k of ks) if (o[k] === d[k]) dups.push(`${k} (${f.split('-')[0]})`);
}
console.log('identical to another domain:', dups.length ? dups.join(', ') : 'none');
const self = {};
for (const k of ks) {
  if (self[d[k]]) console.log('DUPLICATE WITHIN DOMAIN:', k, '==', self[d[k]]);
  self[d[k]] = k;
}
