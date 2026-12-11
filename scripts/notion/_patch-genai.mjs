/**
 * One-off: injects the gen-ai-genaiwithcode SLUGIFY block into 14-build-pages-sheet.mjs.
 *
 * ⚠️ NO MANUAL_MATCH BLOCK. Both roots of /gen-ai are empty shells (0 sections, 0 child
 *    pages), so every entry is a CREATE and there is nothing live to match against. That
 *    also means no NEVER_MATCH guard is needed here.
 *
 * ⚠️ 38 OF THESE 93 PAGES OVERLAP /datascience §5.3, which already holds foundationmodels,
 *    llmapis, opensourcellms, llmframeworks, rag, vectorsearch and aiagents. The user chose
 *    to build all 93 and leave datascience untouched: the two serve different readers, one
 *    wanting a single stop on a data-science path and the other the full breakdown.
 */
import fs from 'node:fs';
const P = 'scripts/notion/14-build-pages-sheet.mjs';
let s = fs.readFileSync(P, 'utf8');
const EOL = s.includes('\r\n') ? '\r\n' : '\n';

const slugPairs = [
  // [1.1] Learning Resources
  ['youtube channels', 'ytube'],
  ['courses', 'courses'],
  ['specific youtube playlists videos', 'ytubeplaylists'],
  ['books e books', 'books'],
  ['podcast', 'podcasts'],
  ['blogs magazines publications', 'blogs'],
  ['newsletters', 'newsletters'],
  ['research papers websites', 'researchpapers'],
  // [1.2] Job | Career | Freelancing | Monetization
  ['job boards remote hybrid on site', 'jobboards'],
  ['internships entry jobs platforms', 'internships'],
  ['job roles positions', 'jobroles'],
  ['freelance platforms', 'freelanceplatforms'],
  ['resume cv builders scanner ats checker', 'resumebuilders'],
  ['portfolio building platforms', 'portfolioplatforms'],
  ['open source contribution programs helper websites', 'opensource'],
  ['hackathons competitions challenges', 'hackathons'],
  // [1.3] Networking | Communities | Events | Groups
  ['events meetups conferences summit', 'events'],
  ['subreddits', 'subreddits'],
  ['facebook groups', 'facebookgroups'],
  ['linkedin groups', 'linkedingroups'],
  ['discord servers', 'discordservers'],
  ['online forums discussions communities', 'forums'],
  ['slack communities groups', 'slackcommunities'],
  ['medium accounts publications', 'mediumpublications'],
  ['x accounts communities', 'xaccounts'],
  ['platform to discover local events networking', 'localevents'],
  // [2.1] AI Models & Model Hubs
  ['llm model directories and discovery platforms', 'modeldirectories'],
  ['open weight and open source models', 'openweightmodels'],
  ['hosted and proprietary model catalogs', 'hostedmodels'],
  ['model leaderboards and capability comparisons', 'leaderboards'],
  // [2.2] LLM APIs, Providers & SDKs
  ['commercial llm apis', 'commercialapis'],
  ['open model inference apis', 'inferenceapis'],
  ['multi provider ai gateways and aggregators', 'aigateways'],
  ['unified llm sdks and provider adapters', 'unifiedsdks'],
  ['api key and credential management', 'apikeys'],
  ['rate limits quotas and usage dashboards', 'ratelimits'],
  // [2.3] Local LLMs & Model Runtimes
  ['local model runners', 'localrunners'],
  ['local model management and downloads', 'modeldownloads'],
  ['desktop llm applications', 'desktopllms'],
  ['self hosted inference runtimes', 'selfhostedruntimes'],
  ['model quantization and compressed formats', 'quantization'],
  // [3.1] AI Coding Assistants & Developer Environments
  ['ai powered code editors and ides', 'aieditors'],
  ['coding agents and terminal assistants', 'codingagents'],
  ['ai pair programming tools', 'pairprogramming'],
  ['ai code review and debugging', 'aicodereview'],
  ['ai assisted testing and software development', 'aitesting'],
  // [3.2] Prompt Engineering & Prompt Management
  ['prompt playgrounds and experimentation', 'promptplaygrounds'],
  ['prompt templates and version management', 'prompttemplates'],
  ['system prompt design and optimization', 'systemprompts'],
  ['structured outputs and schema generation', 'structuredoutputs'],
  ['prompt testing and comparison', 'prompttesting'],
  ['prompt libraries and reusable patterns', 'promptlibraries'],
  // [3.3] LLM Frameworks & Application Development
  ['llm application frameworks', 'llmframeworks'],
  ['model abstraction chains', 'chains'],
  ['output parsing and structured generation', 'outputparsing'],
  ['application orchestration libraries', 'orchestration'],
  ['frameworks for production llm applications', 'productionframeworks'],
  // [4.1] AI Agent Frameworks & Multi-Agent Systems
  ['single agent development frameworks', 'singleagent'],
  ['multi agent orchestration frameworks', 'multiagent'],
  ['role based agent teams', 'agentteams'],
  ['autonomous and goal oriented agents', 'autonomousagents'],
  ['agent planning and task decomposition', 'agentplanning'],
  ['agent collaboration and delegation', 'agentcollaboration'],
  // [4.2] Agent Tools, Integrations & MCP
  ['model context protocol mcp servers and clients', 'mcp'],
  ['tool calling and function execution', 'toolcalling'],
  ['agent tool registries and marketplaces', 'toolregistries'],
  ['third party application integrations', 'integrations'],
  ['browser and computer use tools', 'computeruse'],
  ['api connectors and action execution', 'apiconnectors'],
  // [4.3] RAG, Knowledge Bases & Document Processing
  ['retrieval augmented generation frameworks', 'ragframeworks'],
  ['document ingestion and parsing', 'documentingestion'],
  ['pdf office document and web content extraction', 'contentextraction'],
  ['chunking and document transformation', 'chunking'],
  ['knowledge base construction management', 'knowledgebases'],
  ['hybrid retrieval and reranking pipelines', 'retrievalpipelines'],
  // [5.1] Vector Databases, Embeddings & Search
  ['vector databases vector stores', 'vectordatabases'],
  ['embedding models embedding apis', 'embeddings'],
  ['semantic hybrid search', 'semanticsearch'],
  ['reranking models services', 'reranking'],
  ['full text neural search engines', 'searchengines'],
  ['knowledge graphs graph based retrieval', 'knowledgegraphs'],
  // [5.2] Image, Video & Visual Generative AI
  ['text to image and image generation models', 'texttoimage'],
  ['image editing and image to image generation', 'imageediting'],
  ['video generation tools and apis', 'videogeneration'],
  ['diffusion model libraries workflows', 'diffusionlibraries'],
  ['image video understanding', 'visionmodels'],
  ['visual model hosting and inference platforms', 'visualhosting'],
  // [5.3] Voice, Audio & Speech AI
  ['speech to text and transcription', 'speechtotext'],
  ['text to speech voice synthesis', 'texttospeech'],
  ['real time voice agent resources', 'voiceagents'],
  ['audio understanding and classification', 'audiounderstanding'],
  ['voice cloning and speech customization', 'voicecloning'],
  ['audio generation and speech processing frameworks', 'audiogeneration'],
];

// A duplicate slug inside one root becomes an unreachable page.
const seen = new Map();
const dupes = [];
for (const [k, v] of slugPairs) {
  if (seen.has(v)) dupes.push(`${v} (${seen.get(v)} / ${k})`);
  seen.set(v, k);
}
if (dupes.length) {
  console.error('DUPLICATE SLUGS — refusing to patch:', dupes.join(', '));
  process.exit(1);
}

const slugBody = slugPairs.map(([k, v]) => `    '${k}': '${v}',`).join(EOL);
const slugRe = /const SLUGIFY = \{\r?\n/;
if (!/'gen-ai-genaiwithcode':\s*\{/.test(s.split('const SLUGIFY')[1] || '')) {
  s = s.replace(slugRe, (m) => `${m}  'gen-ai-genaiwithcode': {${EOL}${slugBody}${EOL}  },${EOL}`);
  console.log('SLUGIFY patched:', slugPairs.length, 'entries');
} else {
  console.log('SLUGIFY already has gen-ai-genaiwithcode');
}

fs.writeFileSync(P, s);
