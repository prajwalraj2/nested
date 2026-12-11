/**
 * scripts/notion/_gen-do-meta.mjs — generates devops-meta.json (Page.metaDescription).
 * These OVERRIDE the on-page description in <meta name="description">, og: and twitter:.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'Search snippets (Page.metaDescription) for the 34 highest-traffic-potential pages in ' +
  'devops. These OVERRIDE the on-page description in description, og:description and ' +
  'twitter:description. Written for what an ENGINEER types into search — almost always a ' +
  'tool category plus "tools" or "compared", not a phrase a marketer would use. ' +
  'Counts are KEPT here even though the page descriptions drop them — a number earns the ' +
  'click in a Google result and is never visible on the page. ' +
  'EXCLUSIONS: the generic career and community pages (resumebuilders, portfoliobuilding, ' +
  'internships, hackathons, facebook, linkedin, networking, medium, monetization) already ' +
  'hold snippets in other domains and carry no DevOps-specific search intent. The three ' +
  'empty pages (jobroles, interviewprep, monetization) are also excluded — no content to ' +
  'back the promise.';

const rows = [
  // Containers & Kubernetes — the highest-volume technical searches in the domain
  ['kubernetes', '13 Kubernetes management tools compared — operate a cluster without living in kubectl.'],
  ['containerization', '8 containerization tools compared — Docker, Podman and the alternatives.'],
  ['containerruntimes', '7 container runtimes compared — containerd, CRI-O and what actually runs your pods.'],
  ['imageregistries', '10 container image registries for storing, versioning and distributing images.'],
  ['orchestration', '7 container orchestration tools for scheduling workloads across a cluster.'],
  ['imagesecurity', '9 container image scanning tools for catching CVEs before they reach production.'],

  // Code & delivery
  ['cicd', '15 CI/CD platforms compared — build, test and ship on every commit.'],
  ['githosting', '9 Git hosting platforms compared — GitHub, GitLab, Bitbucket and self-hosted options.'],
  ['gitclientsgui', '11 GUI Git clients for resolving merges without a terminal.'],
  ['buildtools', '12 build tools and automation systems for reproducible artifacts.'],
  ['releaseautomation', '10 release and deployment automation tools for shipping without a manual runbook.'],
  ['versioncontrol', '6 version control systems compared — Git and the alternatives still in use.'],

  // Infrastructure & configuration
  ['iac', '11 infrastructure as code tools compared — Terraform, Pulumi, OpenTofu and more.'],
  ['configmanagement', '10 configuration management tools — Ansible, Chef, Puppet and Salt compared.'],
  ['secrets', '10 secrets management tools for keeping credentials out of your repository.'],
  ['policyascode', '10 policy as code tools for enforcing security and compliance automatically.'],
  ['runbooks', '5 runbook automation tools for turning tribal knowledge into repeatable actions.'],

  // Observability & reliability
  ['monitoring', '14 observability platforms compared — understand what production is actually doing.'],
  ['tracing', '11 distributed tracing tools for following a request across every service.'],
  ['metrics', '10 metrics and monitoring tools — Prometheus, Grafana and the time-series stack.'],
  ['logging', '11 log aggregation tools for searching every service from one place.'],
  ['incidentmanagement', '9 incident management tools for coordinating a response when production breaks.'],
  ['alerting', '10 alerting and on-call tools for waking the right person and nobody else.'],
  ['sre', '12 SRE and reliability tools for error budgets, SLOs and measuring uptime.'],

  // Cloud
  ['cloud', '13 cloud platforms and providers compared, from hyperscalers to smaller specialists.'],
  ['multicloud', '10 multi-cloud management tools for running across providers without doubling work.'],
  ['cloudresources', '12 cloud resource management tools for tracking what runs and what it costs.'],
  ['cloudmigration', '6 cloud migration tools for moving workloads without a weekend of downtime.'],
  ['ssh', '14 SSH clients and terminal tools for working on remote machines all day.'],

  // Networking
  ['networkops', '14 network operations tools for diagnosing and managing infrastructure connectivity.'],
  ['dns', '13 DNS management tools and providers for records, routing and resolution.'],
  ['loadbalancing', '12 load balancers for distributing traffic and surviving a deploy.'],
  ['apigateways', '14 API gateways compared — routing, auth and rate limiting for your services.'],
  ['servicemesh', '7 service mesh tools compared — traffic management and mTLS between services.'],
  ['connectivity', '15 network connectivity tools for VPNs, tunnels and linking private networks.'],

  // Learning pages where the DevOps framing wins the search
  ['ytube', 'The best YouTube channels to learn DevOps — 27 channels on CI/CD, Kubernetes and cloud.'],
  ['courses', '19 DevOps courses compared — CI/CD, containers, cloud and automation, free and paid.'],
  ['books', '18 best DevOps and SRE books — culture, practice and production engineering.'],
  ['games', '11 games and interactive labs that teach Kubernetes, Git and Linux by playing.'],
  ['certifications', '6 official DevOps and Kubernetes certifications — CKA, CKAD and cloud credentials.'],
  ['jobboards', '23 job boards for DevOps, SRE and platform engineering roles, remote and on-site.'],
  ['subreddits', '12 subreddits for DevOps engineers — tooling, career and production war stories.'],
  ['slackcommunities', '11 Slack communities for DevOps, Kubernetes and cloud-native practitioners.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/devops-meta.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('meta pages:', ks.length);
const over = ks.filter((k) => d[k].length > 155);
console.log('over 155:', over.length ? over.map((k) => `${k}(${d[k].length})`).join(', ') : 'none');
const L = ks.map((k) => d[k].length);
console.log('len min', Math.min(...L), 'max', Math.max(...L), 'avg', Math.round(L.reduce((a, b) => a + b) / L.length));

const dups = [];
for (const f of fs.readdirSync(BASE).filter((x) => x.endsWith('-meta.json') && x !== 'devops-meta.json')) {
  const o = JSON.parse(fs.readFileSync(`${BASE}/${f}`, 'utf8'));
  for (const k of ks) if (o[k] === d[k]) dups.push(`${k} (${f.split('-')[0]})`);
}
console.log('identical snippets elsewhere:', dups.length ? dups.join(', ') : 'none');

// Every meta key must be a real page in this domain, and must not be one of the empty ones.
const desc = JSON.parse(fs.readFileSync(`${BASE}/devops-descriptions.json`, 'utf8'));
const unknown = ks.filter((k) => !desc[k]);
console.log('meta key with no page:', unknown.length ? unknown.join(', ') : 'none');
const EMPTY = ['jobroles', 'interviewprep', 'monetization', 'nichesroles'];
console.log('snippet on an empty page:', ks.filter((k) => EMPTY.includes(k)).join(', ') || 'none');
