/**
 * scripts/notion/_gen-tr.mjs — generates trading-descriptions.json.
 * READ ONLY against the database; writes one JSON file for 9-write-descriptions.mjs.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'On-page descriptions for the 35 pages in trading navigation. 40-155 chars so each ' +
  'clears META_BORROW_FLOOR and is not truncated. ' +
  'NO ROW COUNTS, matching the thirteen domains before it. ' +
  '⚠️ FRAMING — THIS IS A TOOL DIRECTORY, NOT FINANCIAL ADVICE. Every line describes what ' +
  'a tool or resource DOES. Nothing recommends an investment, predicts a return, implies ' +
  'a strategy works, or suggests the reader should buy anything. No "best returns", no ' +
  '"profitable", no "grow your wealth". An automated check below rejects that language. ' +
  'This matters more here than in any other domain: the same sentence that reads as ' +
  'helpful elsewhere reads as a recommendation when the subject is money. ' +
  '⚠️ INDIA-FOCUSED: FII/DII trackers, bulk/block deals, FD platforms via banks and NBFCs ' +
  'are Indian market structures. Named plainly rather than explained away, because the ' +
  'reader searching for them already knows what they are.';

const rows = [
  // [1.1] Learning Resources
  ['ytube', 'YouTube channels covering markets, trading and investing fundamentals.'],
  ['courses', 'Courses on trading and investing, from market basics to technical analysis.'],
  ['ytubeplaylists', 'Full-length playlists on markets, trading and portfolio construction.'],
  ['books', 'Books on investing, trading psychology and how markets actually work.'],
  ['podcasts', 'Podcasts and interviews with investors, traders and market analysts.'],
  ['blogs', 'Publications covering markets, company analysis and financial news.'],
  ['newsletters', 'Newsletters covering market moves, earnings and company research.'],

  // [1.2] Tools & Platforms
  ['brokers', 'Stockbrokers compared, from discount platforms to full-service firms.'],
  ['charting', 'Charting platforms for reading price action and technical indicators.'],
  ['screeners', 'Stock screeners and analysis tools for filtering companies by criteria.'],
  ['optionstools', 'Options analytics and strategy builders for modelling a position before entry.'],
  ['algotrading', 'Algorithmic trading platforms for building and backtesting systematic strategies.'],
  ['papertrading', 'Paper trading platforms for practising with simulated money, not real money.'],
  ['mutualfunds', 'Mutual fund platforms for researching schemes and tracking a portfolio.'],

  // [1.3] Key Information to Keep an Eye on
  ['economiccalendar', 'Economic calendars tracking the data releases that move markets.'],
  ['earningscalendar', 'Corporate earnings calendars for knowing when companies report.'],
  ['bulkdeals', 'Bulk and block deal trackers for seeing large transactions as they are disclosed.'],
  ['fiidii', 'FII and DII data trackers for following institutional flows in Indian markets.'],
  ['ipo', 'IPO information resources covering upcoming issues, dates and filings.'],
  ['dividends', 'Dividend information resources for tracking declarations, dates and history.'],

  // [2.1] Other Investment Platforms
  ['fixeddeposits', 'Fixed deposit platforms and aggregators comparing bank and NBFC rates.'],
  ['thematicinvesting', 'Thematic and model-based investing platforms built around curated baskets.'],
  ['wealthmanagement', 'Wealth management platforms for advisory, planning and portfolio services.'],
  ['instruments', 'A reference list of instruments you can invest in or trade, and what each is.'],
  ['glossary', 'Market terms, abbreviations and jargon explained in plain language.'],

  // [2.2] Additional Helper Resources
  ['chromeextensions', 'Browser extensions that add data and tooling to trading and research sites.'],
  ['stockexchanges', 'Stock exchanges worldwide, with their official data and filing portals.'],
  ['tedtalks', 'TED talks on markets, economics and the behaviour behind financial decisions.'],
  ['movies', 'Films, documentaries and series about markets, finance and famous collapses.'],

  // [2.3] Networking | Community | Meetups
  ['events', 'Investing and trading conferences, summits and meetups.'],
  ['subreddits', 'Subreddits for investors and traders, covering analysis, tools and discussion.'],
  ['facebookgroups', 'Facebook groups for investors and traders to discuss markets and tooling.'],
  ['linkedingroups', 'LinkedIn groups for finance, investing and capital markets professionals.'],
  ['discordservers', 'Discord servers for traders and investors, with live market discussion.'],
  ['networking', 'Platforms for finding local investing and trading meetups near you.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/trading-descriptions.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('pages:', ks.length);
const bad = ks.filter((k) => d[k].length < 40 || d[k].length > 155);
console.log('out of range:', bad.length ? bad.map((k) => `${k}(${d[k].length})`).join(', ') : 'none');
console.log('leading with a count:', ks.filter((k) => /^\d+\s/.test(d[k])).join(', ') || 'none');
const L = ks.map((k) => d[k].length);
console.log('len min', Math.min(...L), 'max', Math.max(...L), 'avg', Math.round(L.reduce((a, b) => a + b) / L.length));

/*
  ⚠️ FINANCIAL-ADVICE CHECK. A tool directory describes what tools do. It must not
  recommend an investment, promise a return, or tell the reader what to buy. This
  rejects the language that would turn a description into a recommendation.
*/
const ADVICE = /\b(best returns?|high returns?|guaranteed|profitable|make money|grow your (wealth|money)|get rich|beat the market|you should (buy|invest|sell)|safe investment|risk[- ]free|multibagger|sure[- ]shot|winning strateg)/i;
const flagged = ks.filter((k) => ADVICE.test(d[k]));
console.log('reads as financial advice:', flagged.length ? flagged.join(', ') : 'none');

const dups = [];
for (const f of fs.readdirSync(BASE).filter((x) => x.endsWith('-descriptions.json') && x !== 'trading-descriptions.json')) {
  const o = JSON.parse(fs.readFileSync(`${BASE}/${f}`, 'utf8'));
  for (const k of ks) if (o[k] === d[k]) dups.push(`${k} (${f.split('-')[0]})`);
}
console.log('identical to another domain:', dups.length ? dups.join(', ') : 'none');
const self = {};
for (const k of ks) {
  if (self[d[k]]) console.log('DUPLICATE WITHIN DOMAIN:', k, '==', self[d[k]]);
  self[d[k]] = k;
}
