/**
 * scripts/notion/_gen-ie.mjs — generates importexport-descriptions.json.
 * READ ONLY against the database; writes one JSON file for 9-write-descriptions.mjs.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'On-page descriptions for the 54 pages in importexport navigation. 40-155 chars so each ' +
  'clears META_BORROW_FLOOR and is not truncated. ' +
  'NO ROW COUNTS, matching the fourteen domains before it. ' +
  '⚠️ MOST GEO-DENSE DOMAIN IN ATNO: 31 of 52 tables carry per-row country codes, usually ' +
  'an India/US split (embassies 26 US / 23 IN, importdocs 20 US / 16 IN). A visitor sees ' +
  'only their own country\'s rows. So no description may imply a single market — not ' +
  '"Indian customs brokers", not "US ports". Pages that ARE explicitly one market in ' +
  'Notion (indiatradedata, ustradedata, domesticsuppliers) say so; the rest stay neutral ' +
  'and let the geo filter do the work. ' +
  'Terminology is what traders type: CHA, Incoterms, EPC, 3PL, pre-shipment, LC — named ' +
  'directly, because the reader searching for them already knows the term.';

const rows = [
  // [1.1] Learning Resources
  ['ytube', 'YouTube channels on import-export, from first shipment to running a trade business.'],
  ['ytubeplaylists', 'Full-length playlists covering export procedure, documentation and logistics.'],
  ['podcasts', 'Podcasts and interviews with exporters, importers and trade professionals.'],
  ['glossary', 'Trade terms, abbreviations and jargon explained in plain language.'],
  ['productcategories', 'The product categories traded internationally, and what each covers.'],
  ['blogs', 'Publications and news platforms covering international trade and logistics.'],
  ['incoterms', 'Incoterms compared: who pays, who clears customs and where risk transfers.'],

  // [1.2] Trade Data | Insights | Statistics
  ['globaltradedata', 'Global trade data and statistics sources for researching flows between markets.'],
  ['indiatradedata', 'India import and export trade data, statistics and official DGFT sources.'],
  ['ustradedata', 'U.S. import and export trade statistics from official government sources.'],
  ['tradeintelligence', 'Commercial trade intelligence platforms with shipment-level customs data.'],

  // [1.3] Documentation | Certifications | Licenses | Approvals
  ['importdocs', 'The documents an import shipment needs, and which authority issues each.'],
  ['exportdocs', 'The documents an export shipment needs, from invoice to certificate of origin.'],
  ['sectorapprovals', 'Sector-specific approvals and licences required for regulated goods.'],
  ['certificationbodies', 'Certification bodies that issue the standards marks buyers ask for.'],

  // [2.1] Buyer Discovery, Export Leads & Sales Prospecting
  ['buyerdirectories', 'Buyer and importer directories for finding who is already buying your product.'],
  ['buyerverification', 'Buyer verification and background check services for vetting before you ship.'],
  ['buyercontacts', 'Contact and business email discovery tools for reaching decision makers.'],
  ['distributors', 'Distributor and agent discovery platforms for selling through a local partner.'],

  // [2.2] Supplier Discovery, Sourcing & Verification
  ['globalsuppliers', 'Global supplier and manufacturer directories for sourcing across borders.'],
  ['domesticsuppliers', 'Domestic manufacturer and supplier directories for sourcing in your own market.'],
  ['sourcing', 'Product sourcing and procurement platforms for finding and comparing suppliers.'],
  ['supplierverification', 'Supplier verification and background checks for confirming a company is real.'],
  ['factoryaudit', 'Factory and manufacturer verification services for auditing before you commit.'],

  // [2.3] B2B Marketplaces
  ['globalb2b', 'Global B2B wholesale marketplaces for buying and selling across borders.'],
  ['domesticb2b', 'Domestic B2B marketplaces for trade within your own market.'],

  // [3.1] Freight Forwarding, Shipping & Transportation
  ['freightforwarders', 'Freight forwarder discovery for finding who will move the shipment.'],
  ['oceanfreight', 'Ocean freight and container shipping services for sea cargo.'],
  ['airfreight', 'Air freight booking and rate comparison for time-sensitive shipments.'],
  ['courier', 'International courier and express services for samples and small parcels.'],
  ['domesticcargo', 'Domestic transport and cargo services for the leg before and after the port.'],
  ['containerbooking', 'Container booking platforms and shipping lines for reserving space directly.'],
  ['ports', 'Major export and import ports, with the commodities each one handles.'],

  // [3.2] Customs Brokers, Inspection, Testing
  ['customsbrokers', 'Customs house agents and brokers who clear shipments on your behalf.'],
  ['preshipment', 'Pre-shipment inspection services for checking goods before they leave.'],
  ['labtesting', 'Product testing and laboratory certification for meeting destination standards.'],
  ['qualityinspection', 'Quality inspection and supplier audit services for verifying what you ordered.'],

  // [3.3] Trade Finance, Payments, Foreign Exchange & Credit
  ['crossborderpayments', 'Cross-border payment platforms for receiving and sending international payments.'],
  ['tradefinancebanks', 'Banks offering trade finance, letters of credit and export credit facilities.'],
  ['paymentmethods', 'Payment methods compared by risk to each side, cost and when to use them.'],
  ['tradefinance', 'Trade finance platforms for funding a shipment between order and payment.'],

  // [4.1] Government Bodies & Associations
  ['embassies', 'Foreign embassies and high commissions, useful for trade enquiries and visas.'],
  ['govwebsites', 'Government websites covering import-export rules, tariffs and licensing.'],
  ['promotioncouncils', 'Export promotion councils that support exporters by sector.'],
  ['tradeassociations', 'Trade associations and chambers of commerce worth being a member of.'],

  // [4.2] Shipment Tracking, Inventory, Warehousing & Fulfilment
  ['shipmenttracking', 'Shipment and container tracking tools for knowing where cargo actually is.'],
  ['aircargotracking', 'Air cargo tracking tools for following airway bills to delivery.'],
  ['inventory', 'Inventory and stock management tools for goods in transit and in storage.'],
  ['warehousing', 'Warehouse management systems for running storage and fulfilment.'],

  // [4.3] Networking | Trade Exhibition | Events
  ['domestictradefairs', 'Domestic trade fairs, expos and exhibitions for meeting buyers in person.'],
  ['globaltradefairs', 'Major global trade exhibitions, by sector and region.'],
  ['subreddits', 'Subreddits for importers and exporters, covering logistics, customs and buyers.'],
  ['facebookgroups', 'Facebook groups for traders, covering sourcing, shipping and buyer leads.'],
  ['networking', 'Platforms for finding local trade meetups and business networking events.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/importexport-descriptions.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('pages:', ks.length);
const bad = ks.filter((k) => d[k].length < 40 || d[k].length > 155);
console.log('out of range:', bad.length ? bad.map((k) => `${k}(${d[k].length})`).join(', ') : 'none');
console.log('leading with a count:', ks.filter((k) => /^\d+\s/.test(d[k])).join(', ') || 'none');
const L = ks.map((k) => d[k].length);
console.log('len min', Math.min(...L), 'max', Math.max(...L), 'avg', Math.round(L.reduce((a, b) => a + b) / L.length));

/*
  ⚠️ GEO-NEUTRALITY CHECK. 31 of 52 tables are country-filtered, so a visitor sees only
  their own rows. A description that names one country on a mixed page is wrong for half
  the audience. Only the pages Notion itself scopes to one market may name it.
*/
const SCOPED = new Set(['indiatradedata', 'ustradedata', 'domesticsuppliers', 'domesticb2b', 'domesticcargo', 'domestictradefairs']);
const NAMES_COUNTRY = /\b(india|indian|u\.?s\.?|america|american|uk|britain|dgft)\b/i;
const leaks = ks.filter((k) => !SCOPED.has(k) && NAMES_COUNTRY.test(d[k]));
console.log('names a country on a mixed-geo page:', leaks.length ? leaks.join(', ') : 'none');

const dups = [];
for (const f of fs.readdirSync(BASE).filter((x) => x.endsWith('-descriptions.json') && x !== 'importexport-descriptions.json')) {
  const o = JSON.parse(fs.readFileSync(`${BASE}/${f}`, 'utf8'));
  for (const k of ks) if (o[k] === d[k]) dups.push(`${k} (${f.split('-')[0]})`);
}
console.log('identical to another domain:', dups.length ? dups.join(', ') : 'none');
const self = {};
for (const k of ks) {
  if (self[d[k]]) console.log('DUPLICATE WITHIN DOMAIN:', k, '==', self[d[k]]);
  self[d[k]] = k;
}
