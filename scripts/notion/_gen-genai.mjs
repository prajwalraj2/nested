/**
 * scripts/notion/_gen-genai.mjs — generates gen-ai-genaiwithcode-descriptions.json.
 * READ ONLY; writes one JSON file for h9-write-descriptions.mjs.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'On-page descriptions for the 93 pages under /gen-ai/genaiwithcode. 40-155 chars so each ' +
  'clears META_BORROW_FLOOR and is not truncated. NO ROW COUNTS. NO EM DASHES. ' +
  'WARNING - 38 OF THESE OVERLAP /datascience 5.3, which already holds foundationmodels, ' +
  'llmapis, opensourcellms, llmframeworks, rag, vectorsearch and aiagents. The user chose ' +
  'to keep both: datascience gives one stop on a data-science path, this root gives the ' +
  'full breakdown. These lines are therefore written at a FINER grain than the datascience ' +
  'ones, and the cross-domain duplicate check at the bottom will catch any that collide. ' +
  'WARNING - 4.1 IS SIX AGENT PAGES that all say "agent". They are told apart by WHAT THE ' +
  'AGENT DOES: singleagent builds one, multiagent coordinates many, agentteams assigns ' +
  'roles, autonomousagents pursue a goal unattended, agentplanning breaks a goal into ' +
  'steps, agentcollaboration is how agents hand work to each other. ' +
  'WARNING - THREE SECTIONS SAY "FRAMEWORK": 3.3 builds LLM apps, 4.1 builds agents, 4.3 ' +
  'builds retrieval. The opening words must make the target obvious. ' +
  'jobroles has no rows (no Notion database).';

const rows = [
  // [1.1] Learning Resources
  ['ytube', 'YouTube channels teaching LLM and agent engineering with code.'],
  ['courses', 'Courses on building with LLMs, agents and generative AI.'],
  ['ytubeplaylists', 'Full-length playlists working through LLM and agent development.'],
  ['books', 'Books on large language models, prompting and agent systems.'],
  ['podcasts', 'Podcasts and interviews with people building AI products.'],
  ['blogs', 'Blogs and publications covering LLM engineering and model releases.'],
  ['newsletters', 'Newsletters tracking model launches, tooling and AI research.'],
  ['researchpapers', 'Sites for finding and reading AI research papers.'],

  // [1.2] Job | Career | Freelancing | Monetization
  ['jobboards', 'Job boards listing AI and machine learning engineering roles.'],
  ['internships', 'Internship and entry-level platforms for a first AI role.'],
  ['jobroles', 'The roles that exist in AI engineering, and what each one does.'],
  ['freelanceplatforms', 'Freelance marketplaces for AI and LLM development work.'],
  ['resumebuilders', 'Resume builders and ATS checkers for AI engineering applications.'],
  ['portfolioplatforms', 'Platforms for showing the AI projects you have actually shipped.'],
  ['opensource', 'Finding AI and LLM projects that accept outside contributions.'],
  ['hackathons', 'AI hackathons and competitions worth entering.'],

  // [1.3] Networking | Communities | Events | Groups
  ['events', 'AI conferences, meetups and summits worth attending.'],
  ['subreddits', 'Subreddits covering LLMs, agents and local model tinkering.'],
  ['facebookgroups', 'Facebook groups for AI builders and LLM developers.'],
  ['linkedingroups', 'LinkedIn groups for AI engineering professionals.'],
  ['discordservers', 'Discord servers where AI tools and models are discussed daily.'],
  ['forums', 'Forums for working through LLM and agent engineering problems.'],
  ['slackcommunities', 'Slack communities for AI engineers and researchers.'],
  ['mediumpublications', 'Medium publications writing seriously about AI engineering.'],
  ['xaccounts', 'X accounts worth following for model releases and AI research.'],
  ['localevents', 'Platforms for finding local AI meetups and events near you.'],

  // [2.1] AI Models & Model Hubs
  ['modeldirectories', 'Directories for discovering which language models exist and what they do.'],
  ['openweightmodels', 'Open-weight and open-source models you can download and run.'],
  ['hostedmodels', 'Catalogs of hosted proprietary models available through an API.'],
  ['leaderboards', 'Leaderboards comparing model capability on shared benchmarks.'],

  // [2.2] LLM APIs, Providers & SDKs
  ['commercialapis', 'Commercial LLM APIs from the major model providers.'],
  ['inferenceapis', 'Inference APIs that serve open models without self-hosting.'],
  ['aigateways', 'Gateways that route requests across several model providers.'],
  ['unifiedsdks', 'SDKs that wrap many providers behind one interface.'],
  ['apikeys', 'Managing API keys and credentials for model providers safely.'],
  ['ratelimits', 'Tracking rate limits, quotas and spend across model APIs.'],

  // [2.3] Local LLMs & Model Runtimes
  ['localrunners', 'Runners for executing language models on your own machine.'],
  ['modeldownloads', 'Managing and downloading model weights for local use.'],
  ['desktopllms', 'Desktop applications that put a local model behind a chat window.'],
  ['selfhostedruntimes', 'Inference runtimes for serving models on your own infrastructure.'],
  ['quantization', 'Quantisation and compressed formats for running models on less hardware.'],

  // [3.1] AI Coding Assistants & Developer Environments
  ['aieditors', 'Code editors and IDEs with a model built into the editing surface.'],
  ['codingagents', 'Coding agents and terminal assistants that carry out whole tasks.'],
  ['pairprogramming', 'AI pair-programming tools that work alongside you as you type.'],
  ['aicodereview', 'Tools that review code and find bugs before a human reviewer does.'],
  ['aitesting', 'AI-assisted testing and tools that generate test cases for you.'],

  // [3.2] Prompt Engineering & Prompt Management
  ['promptplaygrounds', 'Playgrounds for experimenting with prompts against live models.'],
  ['prompttemplates', 'Managing prompt templates and versioning them like code.'],
  ['systemprompts', 'Designing and optimising the system prompt that shapes behaviour.'],
  ['structuredoutputs', 'Forcing a model to return JSON or a schema you can parse.'],
  ['prompttesting', 'Testing prompts and comparing how different versions perform.'],
  ['promptlibraries', 'Libraries of reusable prompts and established patterns.'],

  // [3.3] LLM Frameworks & Application Development
  ['llmframeworks', 'Application frameworks that handle prompting, memory and model calls for you.'],
  ['chains', 'Model abstraction and chaining, for passing output between steps.'],
  ['outputparsing', 'Parsing model output into structured data an application can use.'],
  ['orchestration', 'Orchestration libraries for coordinating multi-step LLM workflows.'],
  ['productionframeworks', 'Frameworks aimed at LLM applications running in production.'],

  // [4.1] AI Agent Frameworks & Multi-Agent Systems
  ['singleagent', 'Frameworks for building one agent that uses tools to finish a task.'],
  ['multiagent', 'Orchestration frameworks for several agents working the same problem.'],
  ['agentteams', 'Assigning agents distinct roles so each handles part of the work.'],
  ['autonomousagents', 'Agents that pursue a goal over many steps without being prompted.'],
  ['agentplanning', 'Breaking a goal into an ordered plan the agent can execute.'],
  ['agentcollaboration', 'How agents delegate work and hand results to one another.'],

  // [4.2] Agent Tools, Integrations & MCP
  ['mcp', 'Model Context Protocol servers and clients for connecting tools to models.'],
  ['toolcalling', 'Tool calling and function execution, how a model triggers real code.'],
  ['toolregistries', 'Registries and marketplaces for finding ready-made agent tools.'],
  ['integrations', 'Connecting an agent to the third-party apps a workflow runs through.'],
  ['computeruse', 'Giving a model a browser or a computer it can operate directly.'],
  ['apiconnectors', 'Connectors that let an agent call APIs and carry out actions.'],

  // [4.3] RAG, Knowledge Bases & Document Processing
  ['ragframeworks', 'Frameworks for retrieval-augmented generation over your own content.'],
  ['documentingestion', 'Ingesting and parsing documents so a model can retrieve from them.'],
  ['contentextraction', 'Extracting text from PDFs, office files and web pages.'],
  ['chunking', 'Splitting and transforming documents into retrievable pieces.'],
  ['knowledgebases', 'Building and maintaining the knowledge base a model retrieves from.'],
  ['retrievalpipelines', 'Hybrid retrieval and reranking for getting the right passage back.'],

  // [5.1] Vector Databases, Embeddings & Search
  ['vectordatabases', 'Vector databases and stores for holding embeddings at scale.'],
  ['embeddings', 'Embedding models and APIs for turning text into vectors.'],
  ['semanticsearch', 'Semantic and hybrid search that matches meaning, not just keywords.'],
  ['reranking', 'Reranking models that reorder results before the model sees them.'],
  ['searchengines', 'Full-text and neural search engines behind a retrieval layer.'],
  ['knowledgegraphs', 'Knowledge graphs and graph-based retrieval over connected data.'],

  // [5.2] Image, Video & Visual Generative AI
  ['texttoimage', 'Text-to-image models for generating pictures from a description.'],
  ['imageediting', 'Image editing and image-to-image generation with models.'],
  ['videogeneration', 'Video generation tools and APIs for making footage from prompts.'],
  ['diffusionlibraries', 'Diffusion model libraries and the workflows built around them.'],
  ['visionmodels', 'Models that understand and describe existing images and video.'],
  ['visualhosting', 'Hosting and inference platforms for running visual models.'],

  // [5.3] Voice, Audio & Speech AI
  ['speechtotext', 'Speech-to-text and transcription models for turning audio into text.'],
  ['texttospeech', 'Text-to-speech and voice synthesis for generating spoken audio.'],
  ['voiceagents', 'Building real-time voice agents that hold a spoken conversation.'],
  ['audiounderstanding', 'Models that classify and interpret audio beyond speech.'],
  ['voicecloning', 'Voice cloning and customising how a synthesised voice sounds.'],
  ['audiogeneration', 'Generating audio and the frameworks for processing speech.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/gen-ai-genaiwithcode-descriptions.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('pages:', ks.length);
const bad = ks.filter((k) => d[k].length < 40 || d[k].length > 155);
console.log('out of range:', bad.length ? bad.map((k) => `${k}(${d[k].length})`).join(', ') : 'none');
console.log('leading with a count:', ks.filter((k) => /^\d+\s/.test(d[k])).join(', ') || 'none');
console.log('contains an em dash:', ks.filter((k) => d[k].includes('—')).join(', ') || 'none');
const L = ks.map((k) => d[k].length);
console.log('len min', Math.min(...L), 'max', Math.max(...L), 'avg', Math.round(L.reduce((a, b) => a + b) / L.length));

const dups = [];
for (const f of fs.readdirSync(BASE).filter((x) => x.endsWith('-descriptions.json') && x !== 'gen-ai-genaiwithcode-descriptions.json')) {
  const o = JSON.parse(fs.readFileSync(`${BASE}/${f}`, 'utf8'));
  for (const k of ks) if (o[k] === d[k]) dups.push(`${k} (${f.replace('-descriptions.json', '')})`);
}
console.log('identical to another domain:', dups.length ? dups.join(', ') : 'none');

const self = {};
let n = 0;
for (const k of ks) {
  if (self[d[k]]) { console.log('DUPLICATE WITHIN ROOT:', k, '==', self[d[k]]); n++; }
  self[d[k]] = k;
}
console.log('duplicates within root:', n);
