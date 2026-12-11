/**
 * scripts/notion/_gen-ecom.mjs — generates
 * ecommercebusiness-sellingonmarketplaces-descriptions.json. READ ONLY; output feeds h9.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'On-page descriptions for the 57 pages under /ecommercebusiness/sellingonmarketplaces. ' +
  '40-155 chars so each clears META_BORROW_FLOOR and is not truncated. NO ROW COUNTS. ' +
  'NO EM DASHES. ' +
  'WARNING - OVERLAPS /dropshipping AND /importexport. Sourcing, 3PL, supplier verification ' +
  'and liquidation appear in all three. Every line here is anchored on MARKETPLACE selling: ' +
  'a listing, the Buy Box, FBA, a seller account. Not running your own store (that is the ' +
  'sibling root) and not importing goods (that is /importexport). ' +
  'WARNING - 2.1 IS FOUR PHOTO PAGES that nearly collide. backgroundremover cuts the ' +
  'product out, photoediting is quick browser touch-ups, prophotoediting is the desktop ' +
  'suites, imageupscaling raises resolution, photoresizer meets marketplace pixel rules. ' +
  'WARNING - 1.2 HAS THREE "FIND A PRODUCT" PAGES: trenddiscovery is search demand, ' +
  'bestsellers is what the marketplace itself ranks, productdiscovery is third-party ' +
  'software that proposes products. ' +
  'WARNING - localwholesale carries City and State columns and is India-oriented in Notion, ' +
  'but has no per-row geo codes, so its line says domestic rather than naming a country. ' +
  'niches has no rows (no Notion database).';

const rows = [
  // [1.1] Learning Resources
  ['ytube', 'YouTube channels teaching how to sell on marketplaces like Amazon.'],
  ['ytubeplaylists', 'Full-length playlists walking through marketplace selling end to end.'],
  ['books', 'Books on ecommerce, marketplace selling and the business behind it.'],
  ['podcasts', 'Podcasts and interviews with working marketplace sellers.'],
  ['blogs', 'Blogs and publications covering marketplace selling and policy changes.'],
  ['newsletters', 'Newsletters tracking marketplace fees, algorithm shifts and seller news.'],
  ['marketplaces', 'The ecommerce marketplaces you can list and sell on.'],
  ['niches', 'How to choose a product niche, and what makes one worth entering.'],

  // [1.2] Product Research | Demand Analysis | Trends | Insights
  ['trenddiscovery', 'Using search demand data to see what buyers are actually looking for.'],
  ['pricetracking', 'Tracking price history and watching what competitors charge over time.'],
  ['bestsellers', 'Marketplace bestseller lists and the products ranking right now.'],
  ['productdiscovery', 'Third-party tools that surface product ideas worth selling.'],
  ['chromeextensions', 'Browser extensions that show sales data while you browse a marketplace.'],
  ['keywordresearch', 'Finding the search terms buyers use before they reach a product page.'],
  ['spytools', 'Competitor analysis tools for seeing how rival sellers are performing.'],

  // [1.3] Product procurement | Sourcing
  ['b2bwholesale', 'B2B wholesale platforms for buying stock at trade prices.'],
  // India-oriented in Notion with City/State columns, but no per-row geo codes.
  ['localwholesale', 'Domestic wholesale markets for sourcing stock without importing.'],
  ['supplierverification', 'Vetting a supplier before committing to the stock volumes a listing needs.'],
  ['privatelabel', 'Sourcing unbranded stock to relabel and sell under your own marketplace brand.'],
  ['intlsuppliers', 'Overseas wholesale suppliers for sellers buying inventory in bulk.'],
  ['liquidation', 'Buying surplus and returned stock cheaply enough to resell at a margin.'],

  // [2.1] Product Photography | Editing | Placement
  ['backgroundremover', 'Cutting a product out of its background for a clean marketplace image.'],
  ['photoediting', 'Quick browser-based editing for tidying up product photographs.'],
  ['imageupscaling', 'Raising image resolution and sharpness on photos that are too small.'],
  ['prophotoediting', 'Desktop editing suites for serious product retouching work.'],
  ['photoresizer', 'Resizing images to the exact pixel rules each marketplace enforces.'],

  // [2.2] Product Listing, Catalog & SEO Optimization
  ['listingcreation', 'Creating and optimising a marketplace listing so it converts.'],
  ['titletools', 'Writing product titles and descriptions that rank and read well.'],
  ['listingkeywords', 'Keyword research aimed specifically at marketplace search.'],
  ['listingseo', 'Auditing listing quality and finding what is holding a product back.'],

  // [2.3] Logistics & Fullfillments | Packaging | Tools
  ['fulfillmentprograms', 'Marketplace fulfilment programmes that store and ship your stock for you.'],
  ['thirdpartylogistics', 'Third-party warehouses that pick, pack and ship your marketplace orders.'],
  ['logisticsaggregators', 'Aggregators that compare couriers and book the cheapest option.'],
  ['courierpartners', 'Courier companies you can contract with directly for delivery.'],
  ['intllogistics', 'Shipping orders across borders, with customs and duties handled.'],

  // [3.1] Operations | Management | Running Business
  ['inventoryplatforms', 'Platforms for tracking stock levels and warehouse movement.'],
  ['inventorysync', 'Keeping stock counts in step across several sales channels at once.'],
  ['ordermanagement', 'Order management systems for processing what customers have bought.'],
  ['stockalerts', 'Low-stock alerts and reporting so a bestseller never runs out quietly.'],
  ['warehousesystems', 'Warehouse management systems for running a fulfilment operation.'],

  // [3.2] Marketing | Marketplace Advertising, Promotions & Sales Growth
  ['sponsoredads', 'Sponsored product advertising inside the marketplace itself.'],
  ['keywordbidding', 'Managing keyword bids and optimising what each click costs.'],
  ['promotions', 'Running coupons, deals and promotional campaigns on a listing.'],
  ['creatorpromotion', 'Affiliate and creator-led promotion driving traffic to a product.'],

  // [3.3] AI Resources for Ecommerce Business
  ['chatgptplugins', 'ChatGPT plugins aimed at ecommerce and seller workflows.'],
  ['mcpservers', 'MCP servers that connect AI assistants to ecommerce tools and data.'],
  ['imagegenai', 'AI image generation for product visuals and lifestyle shots.'],
  ['videogenai', 'AI video generation for product clips and marketplace media.'],
  ['aiautomation', 'No-code AI automation for the repetitive parts of running a shop.'],

  // [4.1] Networking | Communities | Events | Groups
  ['events', 'Ecommerce and marketplace seller conferences, expos and summits.'],
  ['subreddits', 'Subreddits where marketplace sellers compare notes and problems.'],
  ['facebookgroups', 'Facebook groups for marketplace sellers, covering tactics and suppliers.'],
  ['linkedingroups', 'LinkedIn groups for ecommerce and marketplace professionals.'],
  ['discordservers', 'Discord servers with live discussion among active sellers.'],
  ['localevents', 'Platforms for finding local ecommerce meetups and seller events.'],
  ['xaccounts', 'X accounts worth following for marketplace news and seller tactics.'],
  ['forums', 'Forums for working through marketplace selling problems.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/ecommercebusiness-sellingonmarketplaces-descriptions.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('pages:', ks.length);
const bad = ks.filter((k) => d[k].length < 40 || d[k].length > 155);
console.log('out of range:', bad.length ? bad.map((k) => `${k}(${d[k].length})`).join(', ') : 'none');
console.log('leading with a count:', ks.filter((k) => /^\d+\s/.test(d[k])).join(', ') || 'none');
console.log('contains an em dash:', ks.filter((k) => d[k].includes('—')).join(', ') || 'none');
const L = ks.map((k) => d[k].length);
console.log('len min', Math.min(...L), 'max', Math.max(...L), 'avg', Math.round(L.reduce((a, b) => a + b) / L.length));

const NAMES_COUNTRY = /\b(india|indian|u\.?s\.?|america|american|uk|britain)\b/i;
console.log('names a country:', ks.filter((k) => NAMES_COUNTRY.test(d[k])).join(', ') || 'none');

const dups = [];
for (const f of fs.readdirSync(BASE).filter((x) => x.endsWith('-descriptions.json') && x !== 'ecommercebusiness-sellingonmarketplaces-descriptions.json')) {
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
