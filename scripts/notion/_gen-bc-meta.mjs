/**
 * scripts/notion/_gen-bc-meta.mjs — generates blockchain-meta.json (Page.metaDescription).
 * These OVERRIDE the on-page description in <meta name="description">, og: and twitter:.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'Search snippets (Page.metaDescription) for the highest-traffic-potential pages in ' +
  'blockchain. These OVERRIDE the on-page description in description, og:description and ' +
  'twitter:description. Written for what a WEB3 ENGINEER types into search. ' +
  'Counts are KEPT here even though the page descriptions drop them — a number earns the ' +
  'click in a Google result and is never visible on the page. ' +
  'ROW FLOOR: 5. This domain is unusual — 38 of its 70 tables hold fewer than 6 rows, ' +
  'because Notion split the toolchain very finely. A floor of 6 would have excluded every ' +
  'security, testing and wallet page, which is exactly where the search intent is, so the ' +
  'floor is 5 and the 3- and 4-row pages are excluded instead. ' +
  'ALSO EXCLUDED: the generic career and community pages (resumebuilders, portfoliobuilding, ' +
  'internships, facebookgroups, linkedingroups, networking, freelance) that other domains ' +
  'already hold snippets for, and jobroles, which is empty — no snippet should promise ' +
  'content that is not there.';

const rows = [
  // Smart contract development — the core search intent for this domain
  ['contractlanguages', '7 smart contract languages and compilers compared — Solidity, Vyper, Move and more.'],
  ['contractlibraries', '7 smart contract libraries and templates so you never write ERC-20 from scratch.'],
  ['contractstandards', '11 token and contract standards with audited reference implementations.'],

  // Testing & security — high intent, and what gets contracts exploited when skipped
  ['contracttesting', '5 unit and integration testing tools for smart contracts before they go on-chain.'],
  ['fuzztesting', '5 property-based and fuzz testing tools for the input you did not think of.'],
  ['txsimulation', '5 transaction simulation and debugging tools for seeing what a call really does.'],
  ['gasprofiling', '5 gas profiling and optimisation tools for making contract execution cheaper.'],

  // Infrastructure
  ['rpcproviders', '6 hosted RPC and node providers compared — Alchemy, Infura and the alternatives.'],
  ['selfhostednodes', '8 self-hosted node clients for running your own chain infrastructure.'],
  ['localnodes', '6 local blockchain simulators for developing without touching a testnet.'],
  ['testnets', '5 local testnet and mainnet-forking tools for testing against real chain state.'],
  ['archivenodes', '5 archive node and historical state providers for querying full chain history.'],
  ['multichainapis', '5 multi-chain APIs for reaching many networks through a single endpoint.'],
  ['rpcbalancing', '5 RPC load balancing and failover tools for when an endpoint goes down.'],
  ['websockets', '5 WebSocket tools for subscribing to on-chain events in real time.'],
  ['blockchainsdks', '7 blockchain SDKs and client libraries for talking to a chain from your code.'],
  ['devcontainers', '5 containers and sandboxes for a reproducible Web3 development environment.'],

  // Wallets
  ['devwallets', '5 developer and testing wallets for working against testnets and local chains.'],
  ['walletsdks', '6 wallet integration SDKs for connecting a wallet to your application.'],
  ['smartwallets', '5 smart wallet and account abstraction tools for programmable on-chain accounts.'],

  // dApp frontend
  ['web3frontend', '6 Web3 frontend SDKs compared — wagmi, viem, ethers and web3.js.'],
  ['walletui', '5 wallet connection UI kits so you are not building a connect button yourself.'],
  ['web3auth', '5 Web3 authentication tools for signing a user in with their wallet.'],
  ['mobiledapp', '5 mobile dApp development tools for building Web3 into iOS and Android.'],

  // Data & indexing
  ['dataapis', '6 blockchain data APIs and explorers for querying chain state without a node.'],
  ['historicaldata', '5 historical blockchain data providers for backfills, research and analytics.'],
  ['eventstreaming', '5 real-time event streaming and webhook tools for reacting on-chain instantly.'],

  // Backend & automation
  ['web3backend', '5 Web3 backend SDKs and client libraries for server-side chain interaction.'],
  ['bundlers', '5 ERC-4337 bundlers and paymasters for account abstraction user operations.'],

  // Learning, career and community where the Web3 framing wins the search
  ['ytube', 'The best YouTube channels to learn blockchain development — 33 Web3 and Solidity channels.'],
  ['courses', '25 Web3 development courses compared — Solidity, tooling, security, free and paid.'],
  ['ytubeplaylists', '17 full-length blockchain development playlists, beginner to advanced.'],
  ['books', '10 best blockchain and smart contract books, from protocol design to practice.'],
  ['podcasts', '18 Web3 podcasts — engineers on protocols, exploits and what they are building.'],
  ['blogs', '17 publications covering blockchain development, protocol research and security.'],
  ['newsletters', '12 newsletters for blockchain developers — tooling, exploits and releases.'],
  ['jobboards', '25 job boards for blockchain and Web3 developer roles, remote and on-site.'],
  ['hackathons', '14 Web3 hackathons and competitions — where most blockchain careers start.'],
  ['opensource', '14 open source Web3 programs for your first protocol or tooling contribution.'],
  ['events', '22 blockchain and Web3 conferences, meetups and summits worldwide.'],
  ['subreddits', '17 subreddits for blockchain developers, by chain, language and discipline.'],
  ['discordservers', '25 Discord servers for Web3 developers — where protocol support actually happens.'],
  ['xaccounts', '38 X accounts for Web3 engineers — protocol updates, exploits and job leads.'],
  ['forums', '17 forums for blockchain development, protocol debate and troubleshooting.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/blockchain-meta.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('meta pages:', ks.length);
const over = ks.filter((k) => d[k].length > 155);
console.log('over 155:', over.length ? over.map((k) => `${k}(${d[k].length})`).join(', ') : 'none');
const L = ks.map((k) => d[k].length);
console.log('len min', Math.min(...L), 'max', Math.max(...L), 'avg', Math.round(L.reduce((a, b) => a + b) / L.length));

const dups = [];
for (const f of fs.readdirSync(BASE).filter((x) => x.endsWith('-meta.json') && x !== 'blockchain-meta.json')) {
  const o = JSON.parse(fs.readFileSync(`${BASE}/${f}`, 'utf8'));
  for (const k of ks) if (o[k] === d[k]) dups.push(`${k} (${f.split('-')[0]})`);
}
console.log('identical snippets elsewhere:', dups.length ? dups.join(', ') : 'none');

const desc = JSON.parse(fs.readFileSync(`${BASE}/blockchain-descriptions.json`, 'utf8'));
console.log('meta key with no page:', ks.filter((k) => !desc[k]).join(', ') || 'none');
console.log('snippet on an empty page:', ks.filter((k) => ['jobroles', 'niches'].includes(k)).join(', ') || 'none');
