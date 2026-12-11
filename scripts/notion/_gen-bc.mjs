/**
 * scripts/notion/_gen-bc.mjs — generates blockchain-descriptions.json.
 * READ ONLY against the database; writes one JSON file for 9-write-descriptions.mjs.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'On-page descriptions for the 72 pages in blockchain navigation. 40-155 chars so each ' +
  'clears META_BORROW_FLOOR and is not truncated. ' +
  'NO ROW COUNTS, matching the six domains before it. The SEARCH SNIPPETS in ' +
  'blockchain-meta.json still lead with counts: a number earns the click in a Google ' +
  'result and is never visible on the page. ' +
  'Notion restructured this domain from a general blockchain directory into a WEB3 ' +
  'DEVELOPER TOOLCHAIN — 55 of the 72 pages are tooling that exists nowhere else in ATNO. ' +
  'The shared learning and career pages are written for a smart contract / dApp engineer, ' +
  'not a crypto investor: nothing here is about trading, prices or holding assets. ' +
  'Terminology is what practitioners type — RPC, subgraph, fuzzing, invariants, account ' +
  'abstraction, paymaster, multisig, EIP — named directly rather than explained away.';

const rows = [
  // [1.1] Learning Resources
  ['ytube', 'YouTube channels teaching blockchain development, from first contract to full dApp.'],
  ['courses', 'Web3 development courses, free and paid, covering Solidity, tooling and security.'],
  ['ytubeplaylists', 'Full-length blockchain development courses and playlists, beginner to advanced.'],
  ['books', 'Books on blockchain and smart contract development, from protocol design to practice.'],
  ['podcasts', 'Podcasts and interviews with Web3 engineers on protocols, exploits and building.'],
  ['niches', 'The sub-fields within Web3 development, from smart contracts to infrastructure.'],
  ['newsletters', 'Newsletters for blockchain developers, covering tooling, exploits and releases.'],
  ['blogs', 'Publications covering blockchain development, protocol research and security.'],

  // [1.2] Job | Career | Freelancing | Monetization
  ['jobboards', 'Job boards listing blockchain and Web3 developer roles, remote and on-site.'],
  ['internships', 'Platforms listing Web3 internships and entry-level blockchain engineering roles.'],
  ['jobroles', 'The roles Web3 engineering is hired under, and what each one actually does.'],
  ['freelance', 'Freelance marketplaces for smart contract and dApp contract work.'],
  ['resumebuilders', 'Resume builders and ATS checkers for a CV built around shipped contracts.'],
  ['portfoliobuilding', 'Platforms for showing Web3 work: deployed contracts, dApps and audit reports.'],
  ['opensource', 'Open source contribution programs for getting into protocol and tooling codebases.'],
  ['hackathons', 'Web3 hackathons and competitions, where most blockchain careers actually start.'],

  // [1.3] Networking | Communities | Events | Groups
  ['events', 'Blockchain and Web3 conferences, meetups and summits worldwide.'],
  ['subreddits', 'Subreddits for blockchain developers, by chain, language and discipline.'],
  ['facebookgroups', 'Facebook groups for blockchain developers, covering tooling and job leads.'],
  ['linkedingroups', 'LinkedIn groups for Web3 engineers and blockchain professionals.'],
  ['discordservers', 'Discord servers for Web3 developers — where most protocol support actually happens.'],
  ['xaccounts', 'X accounts and communities posting protocol updates, exploits and job leads.'],
  ['forums', 'Forums for blockchain development, protocol debate and technical troubleshooting.'],
  ['networking', 'Platforms for finding local Web3 and blockchain meetups near you.'],

  // [2.1] Smart Contract Development
  ['contractides', 'Smart contract IDEs and online playgrounds for writing and deploying in a browser.'],
  ['contractlanguages', 'Smart contract languages and compilers, including Solidity, Vyper and Move.'],
  ['contractframeworks', 'Development frameworks for compiling, testing and deploying contracts.'],
  ['contractlibraries', 'Smart contract libraries and templates so you are not writing ERC-20 from scratch.'],
  ['contractstandards', 'Token and contract standards with audited reference implementations.'],
  ['formalverification', 'Formal specification and verification tools for proving a contract behaves correctly.'],

  // [2.2] Blockchain Development Environments
  ['localnodes', 'Local blockchain simulators and nodes for developing without touching a testnet.'],
  ['testnets', 'Local testnet and mainnet-forking environments for testing against real state.'],
  ['devcontainers', 'Containers and sandboxes for a reproducible blockchain development environment.'],
  ['multichaindev', 'Multi-chain development environments for building across several networks at once.'],
  ['blockchainsdks', 'Blockchain SDKs and client libraries for talking to a chain from your code.'],

  // [2.3] Testing, Debugging & Simulation
  ['contracttesting', 'Unit and integration testing tools for smart contracts before they go on-chain.'],
  ['fuzztesting', 'Property-based and fuzz testing tools for finding the input you did not think of.'],
  ['txsimulation', 'Transaction simulation and debugging tools for seeing what a call will actually do.'],
  ['gasprofiling', 'Gas profiling and optimisation tools for making execution cheaper.'],
  ['testdata', 'Test data and mocking tools for blockchain test suites.'],

  // [3.1] Blockchain Nodes & RPC Infrastructure
  ['rpcproviders', 'Hosted RPC and node providers so you do not have to run your own infrastructure.'],
  ['selfhostednodes', 'Self-hosted node software for running your own chain client.'],
  ['archivenodes', 'Archive nodes and historical state access for querying the full chain history.'],
  ['multichainapis', 'Multi-chain APIs and RPC access for reaching many networks through one endpoint.'],
  ['rpcbalancing', 'RPC load balancing and failover tools for when a single endpoint goes down.'],
  ['websockets', 'WebSocket and real-time connection tools for subscribing to on-chain events.'],

  // [3.2] Wallets & Key Management
  ['devwallets', 'Developer and testing wallets for working against testnets and local chains.'],
  ['walletsdks', 'Wallet integration SDKs for connecting a wallet to your application.'],
  ['walletconnection', 'Wallet connection and session management tools for handling a connected user.'],
  ['smartwallets', 'Smart wallets and account abstraction tools for programmable on-chain accounts.'],
  ['multisig', 'Multisignature wallets for treasuries and anything that needs more than one approver.'],

  // [3.3] dApp Frontend Development
  ['web3frontend', 'Web3 frontend SDKs and libraries for reading and writing chain state from the UI.'],
  ['walletui', 'Wallet connection UI components so you are not building a connect button yourself.'],
  ['txui', 'Transaction and contract interaction UI for showing users what they are signing.'],
  ['web3auth', 'Web3 authentication and sign-in tools for logging a user in with their wallet.'],
  ['uitemplates', 'Application UI templates and starter kits for getting a dApp on screen quickly.'],
  ['mobiledapp', 'Mobile dApp development tools for building Web3 into iOS and Android apps.'],

  // [4.1] Blockchain Data & Indexing
  ['dataapis', 'Blockchain data APIs and explorers for querying chain state without a node.'],
  ['subgraphs', 'Subgraph and indexing frameworks for making on-chain data queryable.'],
  ['onchainsql', 'On-chain SQL and analytics engines for querying blockchain data like a database.'],
  ['eventindexing', 'Event indexing and data pipeline tools for turning logs into usable records.'],
  ['historicaldata', 'Historical blockchain data providers for backfills, research and analytics.'],
  ['eventstreaming', 'Real-time event streaming and webhooks for reacting the moment something happens.'],

  // [4.2] Security, Auditing & Risk Analysis
  ['securityscanners', 'Automated security scanners for catching known contract vulnerabilities early.'],
  ['staticanalysis', 'Static analysis tools for finding bugs in contract code without running it.'],
  ['auditing', 'Smart contract auditing platforms and firms for a review before you deploy.'],
  ['exploitsim', 'Security testing and exploit simulation tools for attacking your own contracts.'],
  ['invarianttesting', 'Invariant testing tools for proving the properties that must never break.'],

  // [4.3] Backend, Automation & Developer APIs
  ['web3backend', 'Web3 backend SDKs and client libraries for server-side chain interaction.'],
  ['eventmonitoring', 'Event monitoring and webhook automation for reacting to on-chain activity.'],
  ['txrelaying', 'Transaction relaying and gas sponsorship so users can transact without holding gas.'],
  ['bundlers', 'Account abstraction bundlers and paymasters for ERC-4337 user operations.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/blockchain-descriptions.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('pages:', ks.length);
const bad = ks.filter((k) => d[k].length < 40 || d[k].length > 155);
console.log('out of range:', bad.length ? bad.map((k) => `${k}(${d[k].length})`).join(', ') : 'none');
/*
  A ROW COUNT is a number at the START of the line ("17 subreddits for..."), which is the
  thing this domain's descriptions must not have. "Web3", "ERC-20" and "ERC-4337" contain
  digits but are names, so a bare \d test flags 18 false positives.
*/
console.log('leading with a count:', ks.filter((k) => /^\d/.test(d[k])).join(', ') || 'none');
const midCount = ks.filter((k) => /(^|\s)\d{1,4}(\s|$)/.test(d[k]));
console.log('bare number mid-sentence:', midCount.length ? midCount.join(', ') : 'none');
const L = ks.map((k) => d[k].length);
console.log('len min', Math.min(...L), 'max', Math.max(...L), 'avg', Math.round(L.reduce((a, b) => a + b) / L.length));
const dups = [];
for (const f of fs.readdirSync(BASE).filter((x) => x.endsWith('-descriptions.json') && x !== 'blockchain-descriptions.json')) {
  const o = JSON.parse(fs.readFileSync(`${BASE}/${f}`, 'utf8'));
  for (const k of ks) if (o[k] === d[k]) dups.push(`${k} (${f.split('-')[0]})`);
}
console.log('identical to another domain:', dups.length ? dups.join(', ') : 'none');
const self = {};
for (const k of ks) {
  if (self[d[k]]) console.log('DUPLICATE WITHIN DOMAIN:', k, '==', self[d[k]]);
  self[d[k]] = k;
}
