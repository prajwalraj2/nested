/**
 * scripts/notion/_gen-dr.mjs — generates dropshipping-descriptions.json.
 * READ ONLY against the database; writes one JSON file for 9-write-descriptions.mjs.
 */
import fs from 'node:fs';
const BASE = 'scripts/notion/out';
const d = {};
d._note =
  'On-page descriptions for the 98 pages in dropshipping navigation. 40-155 chars so each ' +
  'clears META_BORROW_FLOOR and is not truncated. ' +
  'NO ROW COUNTS, matching the twelve domains before it. ' +
  '⚠️ THIS DOMAIN OVERLAPS SIX OTHERS AND THE WORDING MUST KEEP THEM APART. SEO, email, ' +
  'social, ads, graphic design and video editing all exist as their own ATNO domains. ' +
  'Here the reader is running a STORE: the question is always whether it sells a product, ' +
  'not whether it builds an audience. Every shared line is written from that angle — ' +
  'product pages, ad creative, cart recovery, store speed, conversion. ' +
  'vs /ecommerce (a separate ATNO domain): this one assumes NO INVENTORY. The supplier, ' +
  'logistics and fulfilment pages are about selling goods you never physically hold.';

const rows = [
  // [1.1] Learning Resources
  ['yutbe', 'YouTube channels teaching dropshipping, from first store to profitable.'],
  ['courses', 'Dropshipping courses covering product research, stores and paid ads.'],
  ['ytubeplaylist', 'Full-length dropshipping playlists, from setting up a store to scaling it.'],
  ['podcasts', 'Podcasts and interviews with ecommerce operators on what actually works.'],
  ['blogs', 'Publications covering dropshipping, ecommerce and the business of selling online.'],
  ['books', 'Books on ecommerce, marketing and the business thinking behind selling online.'],
  ['newsletters', 'Newsletters for ecommerce operators, covering products, ads and platform shifts.'],

  // [1.2] Product Research, Discovery & Demand Validation
  ['productdiscovery', 'Product discovery tools for finding what is trending before it saturates.'],
  ['competitorproducts', 'Tools for finding best sellers and seeing what competitors are shipping.'],
  ['trenddiscovery', 'Google Trends and search-demand tools for checking interest is real and rising.'],
  ['keywordresearch', 'Keyword and customer problem research for what buyers are actually typing.'],
  ['productvalidation', 'Validation, survey and pre-launch testing tools for proving demand before stocking.'],

  // [1.3] Ecommerce Platforms, Store Builders & Hosting
  ['webbilder', 'Hosted store builders that run the whole shop so you do not maintain servers.'],
  ['opensourceecom', 'Open-source ecommerce platforms you host and control yourself.'],
  ['aistorebuilders', 'AI store builders that generate a working storefront from a prompt.'],
  ['domains', 'Domain registration and DNS services for getting the store a name.'],
  ['hosting', 'Website and cloud hosting for self-hosted stores and the traffic they take.'],
  ['paymentgateways', 'Payment gateways for taking money, including options for high-risk categories.'],
  ['logomakers', 'Logo makers for a store identity before you can justify a designer.'],

  // [2.1] Suppliers, Sourcing & Product Catalogs
  ['suppliers', 'Dropshipping suppliers and directories for finding who actually ships the product.'],
  ['wholesale', 'B2B wholesale marketplaces for buying at trade prices in volume.'],
  ['intlsuppliers', 'International supplier networks for sourcing beyond your own market.'],
  ['supplierverification', 'Due diligence tools for checking a supplier is real before you send money.'],
  ['privatelabel', 'Private-label and white-label sourcing for selling under your own brand.'],
  ['printondemand', 'Print-on-demand suppliers that produce and ship only once an order comes in.'],

  // [2.2] Product Photography
  ['backgroundremover', 'Background removers for product shots that look right on a white listing.'],
  ['photoediting', 'Photo editing tools for cleaning up supplier images before you list them.'],
  ['imageupscaling', 'Upscaling and sharpening tools for rescuing low-resolution supplier photos.'],
  ['prophotoediting', 'Professional photo editing software for product imagery done properly.'],
  ['photoresizer', 'Resizing tools for hitting each marketplace and ad platform image spec.'],

  // [2.3] Listings, Store Design & Conversion
  ['storethemes', 'Ecommerce themes and store templates for a shop that looks trustworthy.'],
  ['landingpages', 'Product and landing page builders for pages designed to convert, not just exist.'],
  ['productcopy', 'Product description and copywriting tools for listings that sell the item.'],
  ['storespeed', 'Store speed and performance tools, because a slow store loses the sale.'],
  ['localization', 'Localisation and multi-currency tools for selling into more than one market.'],

  // [3.1] Paid Advertising & Customer Acquisition
  ['metaads', 'Meta Ads tools and resources for Facebook and Instagram product campaigns.'],
  ['tiktokads', 'TikTok Ads resources for the platform most dropshipping products break on.'],
  ['googleads', 'Google Ads and Shopping campaign tools for catching buyers already searching.'],
  ['pinterestads', 'Pinterest advertising resources, strong for visual and home product categories.'],
  ['youtubeads', 'YouTube advertising tools for video campaigns around a product.'],
  ['intlads', 'International social ad platforms for markets Meta and Google do not dominate.'],
  ['adtracking', 'Pixels, conversion APIs and tracking setup for knowing which ad made the sale.'],
  ['campaignmanagement', 'Campaign management and optimisation tools for running ads at scale.'],

  // [3.2] Organic Marketing | SEO
  ['seokeywords', 'Keyword and demand tools for the product terms buyers search for.'],
  ['seoplatforms', 'All-in-one SEO platforms for store owners running their own search strategy.'],
  ['seoaudit', 'SEO audit and checker tools for finding what is holding a store back.'],
  ['technicalseo', 'Technical SEO tools for crawlability, structured data and product schema.'],
  ['aeotools', 'AI search visibility tools for appearing in AI answers, not just blue links.'],
  ['serptracking', 'Rank tracking tools for watching product keywords move in search.'],

  // [3.3] Social Media Marketing & Management
  ['socialscheduling', 'Scheduling tools for keeping a store posting without a social manager.'],
  ['socialanalysis', 'Competitor analysis tools for seeing what is working on social for rival stores.'],
  ['sociallistening', 'Social listening tools for catching what people say about your products.'],
  ['socialanalytics', 'Social analytics platforms for measuring whether posts drive any sales.'],
  ['influencers', 'Influencer discovery platforms for finding creators to put a product in front of.'],
  ['ugctools', 'UGC collection tools for turning customer content into ad creative.'],

  // [4.1] Email, SMS & Retention
  ['emailplatforms', 'Email platforms for the flows that make a second sale, not just the first.'],
  ['emailbuilders', 'Drag-and-drop email builders for campaigns without touching HTML.'],
  ['emailinspiration', 'Email design galleries for seeing what other stores actually send.'],
  ['emailcrm', 'Email CRM and customer data tools for segmenting who buys what.'],
  ['smsmarketing', 'SMS marketing platforms, often the highest open rate a store has.'],
  ['whatsappmarketing', 'WhatsApp Business marketing and automation, essential in some markets.'],
  ['cartrecovery', 'Abandoned cart and checkout recovery tools for sales that nearly happened.'],

  // [4.2] Content Creation & Production
  ['graphicdesign', 'Design suites for store graphics, banners and brand assets.'],
  ['socialdesign', 'Social media design tools sized and templated for each platform.'],
  ['photobgremoval', 'Photo editing and background removal for product and ad imagery.'],
  ['infographics', 'Infographic tools for explaining a product in a single image.'],
  ['videoediting', 'Lightweight video editors for product videos and ad creative.'],
  ['shortform', 'Short-form and Reels tools for the format most product discovery happens in.'],
  ['motiongraphics', 'Animation and motion graphics tools for ads that move.'],
  ['adcreatives', 'Thumbnail and ad creative tools for the image the whole campaign rests on.'],

  // [4.3] AI Tools
  ['chatgptplugins', 'ChatGPT plugins useful for store research, listings and customer replies.'],
  ['mcpservers', 'MCP servers connecting AI assistants to store, supplier and ad data.'],
  ['imagegen', 'AI image generators for product imagery, lifestyle shots and ad creative.'],
  ['aivideo', 'AI video generators for product videos without filming anything.'],
  ['aiautomation', 'No-code AI workflow tools for automating the repetitive parts of running a store.'],

  // [5.1] Logistics, Shipping & Returns
  ['logistics', 'Logistics aggregators for comparing couriers and rates in one place.'],
  ['thirdpartylogistics', 'Third-party fulfilment providers who warehouse and ship on your behalf.'],
  ['intllogistics', 'International logistics and cross-border shipping for selling abroad.'],
  ['ordermanagement', 'Order management tools for processing orders without spreadsheets.'],
  ['shipmenttracking', 'Shipment tracking and delivery notification tools that cut support tickets.'],
  ['returns', 'Return shipping and reverse logistics for handling what comes back.'],

  // [5.2] Customer Support & Reputation
  ['helpdesk', 'Helpdesk and ticketing systems for support that does not live in one inbox.'],
  ['livechat', 'Live chat widgets for answering the question that blocks a purchase.'],
  ['whatsappsupport', 'WhatsApp support and shared inboxes, where many customers prefer to ask.'],
  ['chatbots', 'AI chatbots for handling routine questions before a human sees them.'],
  ['reviews', 'Review monitoring and reputation tools, since store trust decides the sale.'],

  // [5.3] Analytics
  ['ecomanalytics', 'Ecommerce analytics platforms for margin, repeat rate and what is profitable.'],
  ['webanalytics', 'Website analytics for understanding how visitors move through a store.'],
  ['heatmaps', 'Session recording and heatmap tools for watching where buyers give up.'],
  ['conversiontracking', 'Pixel and conversion tracking for attributing sales to the right campaign.'],

  // [6.1] Community Building | Networking
  ['events', 'Ecommerce conferences, meetups and expos for sellers and suppliers.'],
  ['facebookgroups', 'Facebook groups for dropshippers, covering suppliers, ads and warnings.'],
  ['linkedingroups', 'LinkedIn groups for ecommerce and dropshipping professionals.'],
  ['discordservers', 'Discord servers for dropshippers, with live discussion on products and ads.'],
  ['subreddits', 'Subreddits for dropshipping and ecommerce, including the honest failure posts.'],
  ['forums', 'Forums for dropshipping discussion, supplier vetting and platform problems.'],
  ['xaccounts', 'X accounts posting ecommerce tactics, product finds and ad teardowns.'],
  ['networking', 'Platforms for finding local ecommerce meetups and seller events.'],
];
for (const [k, v] of rows) d[k] = v;

fs.writeFileSync(`${BASE}/dropshipping-descriptions.json`, JSON.stringify(d, null, 2));

const ks = Object.keys(d).filter((k) => k !== '_note');
console.log('pages:', ks.length);
const bad = ks.filter((k) => d[k].length < 40 || d[k].length > 155);
console.log('out of range:', bad.length ? bad.map((k) => `${k}(${d[k].length})`).join(', ') : 'none');
console.log('leading with a count:', ks.filter((k) => /^\d+\s/.test(d[k])).join(', ') || 'none');
const L = ks.map((k) => d[k].length);
console.log('len min', Math.min(...L), 'max', Math.max(...L), 'avg', Math.round(L.reduce((a, b) => a + b) / L.length));
const dups = [];
for (const f of fs.readdirSync(BASE).filter((x) => x.endsWith('-descriptions.json') && x !== 'dropshipping-descriptions.json')) {
  const o = JSON.parse(fs.readFileSync(`${BASE}/${f}`, 'utf8'));
  for (const k of ks) if (o[k] === d[k]) dups.push(`${k} (${f.split('-')[0]})`);
}
console.log('identical to another domain:', dups.length ? dups.join(', ') : 'none');
const self = {};
for (const k of ks) {
  if (self[d[k]]) console.log('DUPLICATE WITHIN DOMAIN:', k, '==', self[d[k]]);
  self[d[k]] = k;
}
