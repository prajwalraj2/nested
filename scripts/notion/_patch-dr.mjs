/** One-off: injects the dropshipping SLUGIFY block into 14-build-pages-sheet.mjs. */
import fs from 'node:fs';
const P = 'scripts/notion/14-build-pages-sheet.mjs';
let s = fs.readFileSync(P, 'utf8');
const EOL = s.includes('\r\n') ? '\r\n' : '\n';
const pairs = [
  // [1.1] Learning Resources
  ['youtube channels', 'yutbe'], ['courses', 'courses'],
  ['specific youtube playlists video', 'ytubeplaylist'],
  ['podcasts', 'podcasts'],
  ['books e books on e com business marketing', 'books'],
  ['newsletter', 'newsletters'],
  // [1.2] Product Research & Validation
  ['product discovery and trending product tools', 'productdiscovery'],
  ['best selling product competitor product research', 'competitorproducts'],
  ['google trends and search demand discovery', 'trenddiscovery'],
  ['keyword demand and customer problem research', 'keywordresearch'],
  ['product validation surveys and pre launch testing', 'productvalidation'],
  // [1.3] Ecommerce Platforms & Hosting
  ['open source ecommerce platforms', 'opensourceecom'],
  ['ai ecommerce store builders', 'aistorebuilders'],
  ['domains dns and domain registration', 'domains'],
  ['website hosting cloud hosting and deployment', 'hosting'],
  ['payment gateway integration', 'paymentgateways'],
  ['online customizable logo makers', 'logomakers'],
  // [2.1] Suppliers & Sourcing
  ['dropshipping suppliers supplier directories', 'suppliers'],
  ['b2b wholesale marketplaces', 'wholesale'],
  ['international dropshipping supplier networks', 'intlsuppliers'],
  ['supplier verification and business due diligence', 'supplierverification'],
  ['private label and white label sourcing', 'privatelabel'],
  ['print on demand suppliers product catalogs', 'printondemand'],
  // [2.2] Product Photography
  ['background remover free paid', 'backgroundremover'],
  ['photo editing tools software', 'photoediting'],
  ['image upscaling sharpening enhancement', 'imageupscaling'],
  ['professional photo editing software', 'prophotoediting'],
  ['photo resizer', 'photoresizer'],
  // [2.3] Listings, Store Design & CRO
  ['ecommerce themes store templates', 'storethemes'],
  ['product page landing page builders', 'landingpages'],
  ['product description copywriting tools', 'productcopy'],
  ['store speed performance optimization', 'storespeed'],
  ['localization multilingual storefronts currency display', 'localization'],
  // [3.1] Paid Advertising
  ['meta ads facebook instagram', 'metaads'],
  ['tiktok ads', 'tiktokads'],
  ['google ads shopping campaigns', 'googleads'],
  ['pinterest advertising', 'pinterestads'],
  ['youtube advertising', 'youtubeads'],
  ['other international social media ad platforms', 'intlads'],
  ['ad tracking pixels and conversion apis', 'adtracking'],
  ['advertising campaign management optimization', 'campaignmanagement'],
  // [3.2] Organic Marketing | SEO
  ['keyword research demand tools', 'seokeywords'],
  ['all in one seo platforms', 'seoplatforms'],
  ['full seo audit tools seo checker seo analyzer', 'seoaudit'],
  ['technical seo tools', 'technicalseo'],
  ['ai search visibility aeo geo tools', 'aeotools'],
  ['serp tracking tools search engine rank tracking', 'serptracking'],
  // [3.3] Social Media Marketing
  ['social media scheduling publishing tools', 'socialscheduling'],
  ['social media competitor analysis tools', 'socialanalysis'],
  ['social listening monitoring tools', 'sociallistening'],
  ['social media analytics platforms', 'socialanalytics'],
  ['influencer discovery search platforms', 'influencers'],
  ['ugc user generated content collection management', 'ugctools'],
  // [4.1] Email, SMS & Retention
  ['email marketing campaigns platforms', 'emailplatforms'],
  ['email design builder tools no code drag drop', 'emailbuilders'],
  ['email design inspiration collection', 'emailinspiration'],
  ['email crm customer data tools', 'emailcrm'],
  ['sms marketing platforms', 'smsmarketing'],
  ['whatsapp business marketing and automation', 'whatsappmarketing'],
  ['abandoned cart checkout recovery', 'cartrecovery'],
  // [4.2] Content Creation
  ['graphic design creative suites', 'graphicdesign'],
  ['social media design tools', 'socialdesign'],
  ['photo editing background removal tools', 'photobgremoval'],
  ['infographic data visualization design tools', 'infographics'],
  ['video editing tools lite', 'videoediting'],
  ['short form video reels creation tools', 'shortform'],
  ['animation motion graphics tools', 'motiongraphics'],
  ['thumbnail ad creative design tools', 'adcreatives'],
  // [4.3] AI Tools
  ['chatgpt plugins', 'chatgptplugins'], ['mcp servers', 'mcpservers'],
  ['image gen ai tools', 'imagegen'], ['ai video gen tools', 'aivideo'],
  ['no code ai workflow automation tools', 'aiautomation'],
  // [5.1] Logistics
  ['logistics aggregators', 'logistics'],
  ['international logistics', 'intllogistics'],
  ['order management order processing', 'ordermanagement'],
  ['shipment tracking delivery notifications', 'shipmenttracking'],
  ['return shipping reverse logistics', 'returns'],
  // [5.2] Customer Support
  ['helpdesk and customer support ticketing', 'helpdesk'],
  ['live chat and website chat widgets', 'livechat'],
  ['whatsapp customer support and shared inboxes', 'whatsappsupport'],
  ['ai chatbots and automated customer assistance', 'chatbots'],
  ['review monitoring and reputation management', 'reviews'],
  // [5.3] Analytics
  ['ecommerce analytics platforms', 'ecomanalytics'],
  ['website analytics and visitor behavior', 'webanalytics'],
  ['customer journey session recording and heatmaps', 'heatmaps'],
  ['advertising pixel conversion tracking', 'conversiontracking'],
  // [6.1] Community
  ['events meetups conferences summits expo', 'events'],
  ['facebook groups', 'facebookgroups'], ['linkedin groups', 'linkedingroups'],
  ['discord servers', 'discordservers'], ['subreddits', 'subreddits'],
  ['online forums discussions communities', 'forums'],
  ['x accounts communities', 'xaccounts'],
  ['platform to discover local events networking', 'networking'],
];
const body = pairs.map(([k, v]) => `    '${k}': '${v}',`).join(EOL);
const re = /const SLUGIFY = \{\r?\n/;
if (!/ {2}dropshipping: \{\r?\n {4}'youtube channels'/.test(s)) {
  s = s.replace(re, (m) => `${m}  dropshipping: {${EOL}${body}${EOL}  },${EOL}`);
  fs.writeFileSync(P, s);
  console.log('SLUGIFY patched:', pairs.length);
} else {
  console.log('already patched');
}
