/**
 * One-off: injects the ecommercebusiness-sellingonmarketplaces SLUGIFY block.
 *
 * ⚠️ NO MANUAL_MATCH OR NEVER_MATCH. Both roots of /ecommercebusiness are empty shells
 *    (0 sections, 0 child pages), so every entry is a CREATE. Nothing to match, nothing to
 *    overwrite, no prose to protect.
 *
 * ⚠️ The domain slug is `ecommercebusiness`, NOT `ecommerce`.
 *
 * ⚠️ OVERLAPS /dropshipping AND /importexport. Product sourcing, 3PL, supplier verification
 *    and liquidation all appear there too. The descriptions keep this root on MARKETPLACE
 *    selling (Amazon, listings, Buy Box, FBA), not on running a store or importing goods.
 */
import fs from 'node:fs';
const P = 'scripts/notion/14-build-pages-sheet.mjs';
let s = fs.readFileSync(P, 'utf8');
const EOL = s.includes('\r\n') ? '\r\n' : '\n';

const slugPairs = [
  // [1.1] Learning Resources
  ['youtube channels', 'ytube'],
  ['specific youtube playlists videos', 'ytubeplaylists'],
  ['books e books on e com business marketing', 'books'],
  ['podcasts interviews', 'podcasts'],
  ['blogs magazines publications', 'blogs'],
  ['newsletter', 'newsletters'],
  ['all e commerce marketplaces', 'marketplaces'],
  ['product niche', 'niches'],
  // [1.2] Product Research | Demand Analysis | Trends | Insights
  ['google trends and search demand discovery', 'trenddiscovery'],
  ['price tracking historical price competitor price monitoring', 'pricetracking'],
  ['marketplace bestsellers and trending products', 'bestsellers'],
  ['3rd party trending product discovery tools', 'productdiscovery'],
  ['chrome extensions', 'chromeextensions'],
  ['keyword demand research tool', 'keywordresearch'],
  ['spy tools competitor analysis tools', 'spytools'],
  // [1.3] Product procurement | Sourcing
  ['b2b wholesale purchasing platforms', 'b2bwholesale'],
  ['local wholesale markets domestic market', 'localwholesale'],
  ['supplier verification and business due diligence', 'supplierverification'],
  ['private label and white label sourcing', 'privatelabel'],
  ['international wholesale suppliers', 'intlsuppliers'],
  ['liquidation surplus and closeout inventory sourcing', 'liquidation'],
  // [2.1] Product Photography | Editing | Placement
  ['background remover free paid', 'backgroundremover'],
  ['photo editing tools software', 'photoediting'],
  ['image upscaling sharpening enhancement', 'imageupscaling'],
  ['professional photo editing software', 'prophotoediting'],
  ['photo resizer', 'photoresizer'],
  // [2.2] Product Listing, Catalog & SEO Optimization
  ['marketplace listing creation and optimization', 'listingcreation'],
  ['product title and description tools', 'titletools'],
  ['marketplace keyword research', 'listingkeywords'],
  ['listing quality and seo analysis', 'listingseo'],
  // [2.3] Logistics & Fullfillments | Packaging | Tools
  ['marketplace fulfillment programs', 'fulfillmentprograms'],
  ['third party fulfilment providers 3pl', 'thirdpartylogistics'],
  ['logistics aggregators', 'logisticsaggregators'],
  ['direct courier partners', 'courierpartners'],
  ['international logistics', 'intllogistics'],
  // [3.1] Operations | Management | Running Business
  ['inventory warehouse management platforms', 'inventoryplatforms'],
  ['multi channel inventory synchronization', 'inventorysync'],
  ['order management systems oms', 'ordermanagement'],
  ['low stock alerts and inventory reporting', 'stockalerts'],
  ['warehouse management systems wms', 'warehousesystems'],
  // [3.2] Marketing | Marketplace Advertising, Promotions & Sales Growth
  ['sponsored product and marketplace advertising tools', 'sponsoredads'],
  ['keyword bidding and campaign optimization', 'keywordbidding'],
  ['coupons deals and promotional campaign management', 'promotions'],
  ['affiliate and creator led marketplace promotion', 'creatorpromotion'],
  // [3.3] AI Resources for Ecommerce Business
  ['chatgpt plugins', 'chatgptplugins'],
  ['mcp servers', 'mcpservers'],
  ['image gen ai tools', 'imagegenai'],
  ['ai video gen tools', 'videogenai'],
  ['no code ai workflow automation tool marketing automation', 'aiautomation'],
  // [4.1] Networking | Communities | Events | Groups
  ['events meetups conferences expo summit', 'events'],
  ['subreddits', 'subreddits'],
  ['facebook groups', 'facebookgroups'],
  ['linkedin groups', 'linkedingroups'],
  ['discord servers', 'discordservers'],
  ['platform to discover local events networking', 'localevents'],
  ['x accounts communities', 'xaccounts'],
  ['online forums discussions communities', 'forums'],
];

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
const KEY = 'ecommercebusiness-sellingonmarketplaces';
if (!new RegExp(`'${KEY}':\\s*\\{`).test(s.split('const SLUGIFY')[1] || '')) {
  s = s.replace(slugRe, (m) => `${m}  '${KEY}': {${EOL}${slugBody}${EOL}  },${EOL}`);
  console.log('SLUGIFY patched:', slugPairs.length, 'entries');
} else {
  console.log('SLUGIFY already has', KEY);
}

fs.writeFileSync(P, s);
