/**
 * scripts/notion/_gen-ai.mjs — generates aimldl-descriptions.json.
 * READ ONLY against the database; writes one JSON file for 9-write-descriptions.mjs.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'On-page descriptions for the 49 pages in aimldl navigation. 40-155 chars so each clears ' +
  'META_BORROW_FLOOR and is not truncated. ' +
  'NO ROW COUNTS, matching the seven domains before it. The SEARCH SNIPPETS in ' +
  'aimldl-meta.json still lead with counts. ' +
  'This is TRADITIONAL AI/ML/DL — classical machine learning, numerical computing and ' +
  'neural networks. It is deliberately NOT generative AI: that is a separate domain ' +
  '(/gen-ai). Notion scoped this during the migration, dropping r/ChatGPT, r/Midjourney ' +
  'and the prompt-engineering roadmap from this domain. So no description here mentions ' +
  'LLMs, prompting or generative models — the audience is someone training a model, not ' +
  'someone calling an API. ' +
  '⚠️ autodiff (§2.2, numerical computing) and autodiffgradient (§3.1, deep learning) are ' +
  'TWO DIFFERENT PAGES whose Notion titles both slugify to the same thing. Their ' +
  'descriptions must make the distinction obvious or the pair reads as a duplicate.';

const rows = [
  // [1.1] Skill Development
  ['ytube', 'YouTube channels teaching machine learning, from first model to deep learning.'],
  ['courses', 'Machine learning courses, free and paid, covering theory, maths and practice.'],
  ['ytubeplaylist', 'Full-length ML and deep learning courses and playlists, beginner to advanced.'],
  ['books', 'Books on machine learning and deep learning, from the maths to the implementation.'],
  ['podcasts', 'Podcasts and interviews with ML researchers and practitioners on the field.'],
  ['blogs', 'Publications covering machine learning research, technique and industry news.'],
  ['niches', 'The specialisations within AI and ML, from computer vision to reinforcement learning.'],
  ['references', 'Roadmaps and reference documentation for working through the ML learning path.'],
  ['newsletters', 'Newsletters for ML practitioners, covering papers, tooling and research.'],

  // [1.2] Networking and Community
  ['events', 'Machine learning conferences and meetups, including NeurIPS, ICML and CVPR.'],
  ['subreddits', 'Subreddits for ML practitioners, covering research, tooling and career.'],
  ['linkedingroups', 'LinkedIn groups for machine learning and data science professionals.'],
  ['facebookgroups', 'Facebook groups for ML practitioners, covering help, papers and job leads.'],
  ['forums', 'Forums for machine learning discussion, debugging and research debate.'],
  ['discordservers', 'Discord servers for ML practitioners, with live help on models and training.'],
  ['slackcommunities', 'Slack communities for machine learning and data science practitioners.'],
  ['xaccounts', 'X accounts and communities posting ML research, results and job leads.'],
  ['networking', 'Platforms for finding local machine learning and data science meetups.'],
  ['medium', 'Medium publications and writers covering machine learning practice and theory.'],

  // [1.3] Career Pathways
  ['jobboards', 'Job boards listing machine learning and AI engineering roles.'],
  ['jobroles', 'The roles ML work is hired under, and what each one is actually responsible for.'],
  ['internships', 'Platforms listing machine learning internships and entry-level research roles.'],
  ['resumebuilders', 'Resume builders and ATS checkers for a CV built around models and papers.'],
  ['opensource', 'Open source contribution programs for getting into ML libraries and research code.'],
  ['hackathons', 'ML competitions and hackathons, including Kaggle and research challenges.'],
  ['interviewprep', 'Interview preparation for ML roles, from maths and theory to system design.'],

  // [2.1] Programming Languages & Development Environments
  ['proglanguages', 'Programming languages used in AI and ML work, led by Python, R and Julia.'],
  ['ides', 'IDEs and code editors suited to machine learning and data work.'],
  ['notebooks', 'Interactive notebook software for running experiments locally.'],
  ['jupiternotebook', 'Cloud-hosted notebook environments with GPUs you do not have to own.'],
  ['playgrounds', 'Online coding playgrounds for trying ML code without installing anything.'],

  // [2.2] Scientific Computing & Numerical Computing
  ['numerical', 'Numerical computing libraries that underpin nearly every ML stack.'],
  ['scientific', 'Scientific computing libraries for statistics, optimisation and signal processing.'],
  ['tensors', 'Array and tensor computing libraries for the data structures models run on.'],
  ['linearalgebra', 'Linear algebra libraries, from BLAS and LAPACK to their modern wrappers.'],
  ['symbolicmath', 'Symbolic mathematics tools for algebra, calculus and exact computation.'],
  // ⚠️ Must read clearly differently from autodiffgradient below.
  ['autodiff', 'General-purpose automatic differentiation libraries for scientific computing.'],

  // [2.3] Core Machine Learning Libraries
  ['mllibraries', 'General-purpose machine learning libraries covering the classical algorithms.'],
  ['supervised', 'Classical supervised learning libraries for regression and classification.'],
  ['unsupervised', 'Unsupervised learning and clustering libraries for finding structure in data.'],
  ['ensemble', 'Gradient boosting and ensemble libraries, including XGBoost, LightGBM and CatBoost.'],
  ['selfsupervised', 'Semi-supervised and self-supervised learning libraries for sparse labels.'],
  ['incremental', 'Online and incremental learning libraries for models that train on a stream.'],

  // [3.1] Deep Learning Frameworks & Neural Network Libraries
  ['dlframeworks', 'Deep learning frameworks, including PyTorch, TensorFlow and JAX.'],
  ['nnapis', 'High-level neural network APIs for defining a model without the boilerplate.'],
  ['nnarchitectures', 'Architecture libraries with reference implementations you can build on.'],
  ['trainingutils', 'Training utilities and callback libraries for checkpoints, schedules and logging.'],
  ['nnvisualization', 'Visualisation tools for seeing what a network looks like and how it trains.'],
  // ⚠️ Must read clearly differently from autodiff above.
  ['autodiffgradient', 'Gradient and backpropagation tooling for debugging how a network learns.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/aimldl-descriptions.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('pages:', ks.length);
const bad = ks.filter((k) => d[k].length < 40 || d[k].length > 155);
console.log('out of range:', bad.length ? bad.map((k) => `${k}(${d[k].length})`).join(', ') : 'none');
console.log('leading with a count:', ks.filter((k) => /^\d/.test(d[k])).join(', ') || 'none');
const L = ks.map((k) => d[k].length);
console.log('len min', Math.min(...L), 'max', Math.max(...L), 'avg', Math.round(L.reduce((a, b) => a + b) / L.length));
// This domain is traditional ML, not generative AI — those belong in /gen-ai.
const GENAI = /\b(llm|prompt|prompting|generative|chatgpt|gpt|diffusion|midjourney)\b/i;
console.log('mentions generative AI:', ks.filter((k) => GENAI.test(d[k])).join(', ') || 'none');
const dups = [];
for (const f of fs.readdirSync(BASE).filter((x) => x.endsWith('-descriptions.json') && x !== 'aimldl-descriptions.json')) {
  const o = JSON.parse(fs.readFileSync(`${BASE}/${f}`, 'utf8'));
  for (const k of ks) if (o[k] === d[k]) dups.push(`${k} (${f.split('-')[0]})`);
}
console.log('identical to another domain:', dups.length ? dups.join(', ') : 'none');
const self = {};
for (const k of ks) {
  if (self[d[k]]) console.log('DUPLICATE WITHIN DOMAIN:', k, '==', self[d[k]]);
  self[d[k]] = k;
}
