/** One-off: injects the importexport SLUGIFY block into 14-build-pages-sheet.mjs. */
import fs from 'node:fs';
const P = 'scripts/notion/14-build-pages-sheet.mjs';
let s = fs.readFileSync(P, 'utf8');
const EOL = s.includes('\r\n') ? '\r\n' : '\n';
const pairs = [
  // [1.1] Learning Resources
  ['youtube channel', 'ytube'],
  ['specific youtube playlists videos', 'ytubeplaylists'],
  ['podcasts interview', 'podcasts'],
  ['key terms abbreviations glossary', 'glossary'],
  ['product categories', 'productcategories'],
  ['blogs magazines publications news platforms', 'blogs'],
  ['incoterms', 'incoterms'],
  // [1.2] Trade Data | Insights | Statistics
  ['global import export trade data statistics', 'globaltradedata'],
  ['india import export trade data statistics', 'indiatradedata'],
  ['u s import export trade statistics', 'ustradedata'],
  ['paid commercial trade intelligence platforms', 'tradeintelligence'],
  // [1.3] Documentation | Certifications | Licenses
  ['import document required', 'importdocs'],
  ['export documents required', 'exportdocs'],
  ['sector specific approvals', 'sectorapprovals'],
  ['certification bodies', 'certificationbodies'],
  // [2.1] Buyer Discovery & Export Leads
  ['international buyer importer directories', 'buyerdirectories'],
  ['buyer verification background checks', 'buyerverification'],
  ['buyer contact business email discovery tools', 'buyercontacts'],
  ['international distributor agent discovery', 'distributors'],
  // [2.2] Supplier Discovery & Verification
  ['global supplier manufacturer directories', 'globalsuppliers'],
  ['domestic manufacturers supplier directories', 'domesticsuppliers'],
  ['product sourcing procurement platforms', 'sourcing'],
  ['supplier verification business background checks', 'supplierverification'],
  ['factory manufacturer verification', 'factoryaudit'],
  // [2.3] B2B Marketplaces
  ['global b2b wholesale marketplaces', 'globalb2b'],
  ['domestic b2b marketplaces', 'domesticb2b'],
  // [3.1] Freight Forwarding & Shipping
  ['international freight forwarder discovery', 'freightforwarders'],
  ['ocean freight container shipping', 'oceanfreight'],
  ['air freight booking rate comparison', 'airfreight'],
  ['international courier express shipping', 'courier'],
  ['domestic transportation cargo services', 'domesticcargo'],
  ['container booking shipping line platforms', 'containerbooking'],
  ['major export import ports', 'ports'],
  // [3.2] Customs, Inspection, Testing
  ['customs house agents cha customs brokers', 'customsbrokers'],
  ['pre shipment inspection services', 'preshipment'],
  ['product testing laboratory certification', 'labtesting'],
  ['quality inspection supplier audit services', 'qualityinspection'],
  // [3.3] Trade Finance & Payments
  ['cross border payment platforms international business payment platforms', 'crossborderpayments'],
  ['trade finance banks', 'tradefinancebanks'],
  ['payment method comparison matrix', 'paymentmethods'],
  ['trade finance platforms', 'tradefinance'],
  // [4.1] Government Bodies & Associations
  ['important foreign embassies high commissions', 'embassies'],
  ['important government websites import export related', 'govwebsites'],
  ['export promotion councils', 'promotioncouncils'],
  ['major trade associations', 'tradeassociations'],
  // [4.2] Shipment Tracking, Inventory, Warehousing
  ['international shipment container tracking', 'shipmenttracking'],
  ['air cargo tracking international domestic', 'aircargotracking'],
  ['inventory stock management', 'inventory'],
  ['warehouse management systems', 'warehousing'],
  // [4.3] Networking | Trade Exhibition | Events
  ['major domestic trade fairs expo exhibitions', 'domestictradefairs'],
  ['major global trade exhibitions', 'globaltradefairs'],
  ['subreddits', 'subreddits'], ['facebook groups', 'facebookgroups'],
  ['platform to discover local events networking', 'networking'],
];
const body = pairs.map(([k, v]) => `    '${k}': '${v}',`).join(EOL);
const re = /const SLUGIFY = \{\r?\n/;
if (!/ {2}importexport: \{\r?\n {4}'youtube channel'/.test(s)) {
  s = s.replace(re, (m) => `${m}  importexport: {${EOL}${body}${EOL}  },${EOL}`);
  fs.writeFileSync(P, s);
  console.log('SLUGIFY patched:', pairs.length);
} else {
  console.log('already patched');
}
