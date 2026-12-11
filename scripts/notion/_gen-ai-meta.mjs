/**
 * scripts/notion/_gen-ai-meta.mjs — generates aimldl-meta.json (Page.metaDescription).
 * These OVERRIDE the on-page description in <meta name="description">, og: and twitter:.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'Search snippets (Page.metaDescription) for the highest-traffic-potential pages in ' +
  'aimldl. These OVERRIDE the on-page description in description, og:description and ' +
  'twitter:description. Written for what an ML PRACTITIONER types into search — a library ' +
  'category plus "libraries" or "compared". ' +
  'Counts are KEPT here even though the page descriptions drop them. ' +
  'This domain is TRADITIONAL ML, not generative AI, so no snippet mentions LLMs or ' +
  'prompting — those searches belong to /gen-ai and would mislead the click. ' +
  'ROW FLOOR: 5. EXCLUDED: the generic career and community pages (resumebuilders, ' +
  'internships, facebookgroups, linkedingroups, networking, slackcommunities, medium, ' +
  'discordservers) that other domains already hold snippets for, and the three empty ' +
  'pages (niches, jobroles, interviewprep) — no snippet should promise absent content.';

const rows = [
  // Core ML libraries — the highest-intent searches for this domain
  ['mllibraries', '12 general-purpose machine learning libraries compared, starting with scikit-learn.'],
  ['supervised', '11 classical supervised learning libraries for regression and classification.'],
  ['unsupervised', '11 unsupervised learning and clustering libraries for finding structure in data.'],
  ['ensemble', '10 gradient boosting libraries compared — XGBoost, LightGBM and CatBoost.'],
  ['selfsupervised', '6 semi-supervised and self-supervised learning libraries for sparse labels.'],
  ['incremental', '7 online and incremental learning libraries for models that train on a stream.'],

  // Deep learning
  ['dlframeworks', '8 deep learning frameworks compared — PyTorch, TensorFlow, JAX and more.'],
  ['nnapis', '9 high-level neural network APIs for defining a model without the boilerplate.'],
  ['nnarchitectures', '9 neural network architecture libraries with reference implementations.'],
  ['trainingutils', '6 training utility and callback libraries for checkpoints, schedules and logging.'],
  ['nnvisualization', '8 neural network visualisation tools for seeing a model and how it trains.'],
  ['autodiffgradient', '14 gradient and backpropagation tools for debugging how a network learns.'],

  // Scientific & numerical computing
  ['numerical', '11 numerical computing libraries that underpin nearly every machine learning stack.'],
  ['scientific', '16 scientific computing libraries for statistics, optimisation and signal processing.'],
  ['tensors', '9 array and tensor computing libraries — the data structures models actually run on.'],
  ['linearalgebra', '12 linear algebra libraries, from BLAS and LAPACK to their modern wrappers.'],
  ['symbolicmath', '13 symbolic mathematics tools for algebra, calculus and exact computation.'],
  ['autodiff', '12 automatic differentiation libraries for scientific and numerical computing.'],

  // Environments
  ['proglanguages', '7 programming languages used in AI and ML work — Python, R, Julia and others.'],
  ['ides', '12 IDEs and code editors suited to machine learning and data work.'],
  ['notebooks', '12 interactive notebook tools for running ML experiments locally.'],
  ['jupiternotebook', '11 cloud notebook environments with GPUs you do not have to own.'],
  ['playgrounds', '13 online coding playgrounds for trying ML code without installing anything.'],

  // Learning, career and community where the ML framing wins
  ['ytube', 'The best YouTube channels to learn machine learning — 24 channels on ML and deep learning.'],
  ['courses', '18 machine learning courses compared — theory, maths and practice, free and paid.'],
  ['ytubeplaylist', '10 full-length ML and deep learning playlists, beginner to advanced.'],
  ['books', '14 best machine learning books, from the underlying maths to implementation.'],
  ['podcasts', '14 machine learning podcasts — researchers and practitioners on the field.'],
  ['blogs', '17 publications covering machine learning research, technique and industry news.'],
  ['newsletters', '14 newsletters for ML practitioners — papers, tooling and research roundups.'],
  ['references', '6 machine learning roadmaps and reference docs for working through the path.'],
  ['events', '15 machine learning conferences and meetups, including NeurIPS, ICML and CVPR.'],
  ['subreddits', '23 subreddits for ML practitioners, covering research, tooling and career.'],
  ['forums', '14 forums for machine learning discussion, debugging and research debate.'],
  ['xaccounts', '26 X accounts for ML practitioners — research, results and job leads.'],
  ['jobboards', '7 job boards listing machine learning and AI engineering roles.'],
  ['opensource', '16 open source programs for contributing to ML libraries and research code.'],
  ['hackathons', '15 ML competitions and hackathons, including Kaggle and research challenges.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/aimldl-meta.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('meta pages:', ks.length);
const over = ks.filter((k) => d[k].length > 155);
console.log('over 155:', over.length ? over.map((k) => `${k}(${d[k].length})`).join(', ') : 'none');
const L = ks.map((k) => d[k].length);
console.log('len min', Math.min(...L), 'max', Math.max(...L), 'avg', Math.round(L.reduce((a, b) => a + b) / L.length));
const GENAI = /\b(llm|prompt|prompting|generative|chatgpt|gpt|diffusion|midjourney)\b/i;
console.log('mentions generative AI:', ks.filter((k) => GENAI.test(d[k])).join(', ') || 'none');

const dups = [];
for (const f of fs.readdirSync(BASE).filter((x) => x.endsWith('-meta.json') && x !== 'aimldl-meta.json')) {
  const o = JSON.parse(fs.readFileSync(`${BASE}/${f}`, 'utf8'));
  for (const k of ks) if (o[k] === d[k]) dups.push(`${k} (${f.split('-')[0]})`);
}
console.log('identical snippets elsewhere:', dups.length ? dups.join(', ') : 'none');

const desc = JSON.parse(fs.readFileSync(`${BASE}/aimldl-descriptions.json`, 'utf8'));
console.log('meta key with no page:', ks.filter((k) => !desc[k]).join(', ') || 'none');
console.log('snippet on an empty page:',
  ks.filter((k) => ['niches', 'jobroles', 'interviewprep'].includes(k)).join(', ') || 'none');
