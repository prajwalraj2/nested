/**
 * scripts/notion/14-build-pages-sheet.mjs — READ ONLY.
 *
 * Builds the Pages review workbook for ANY domain: Notion's entries matched against the live
 * pages, with the Action (CREATE / UPDATE) each one needs.
 *
 *   node scripts/notion/14-build-pages-sheet.mjs --domain copywriting
 *
 * Generalised from 13-contentwriting-pages.mjs, which hardcoded one domain's rename map.
 *
 * ⚠️ MANUAL_MATCH is the point of this file. These domains were built BEFORE the Notion pages
 *    were reorganised, so the same resource lives under two different names. Creating those as
 *    new pages would duplicate live content that already has rows and strand the old page.
 *    Every pairing below was confirmed by reading the live rows, not guessed from the words.
 */
import fs from 'node:fs';
import XLSX from 'xlsx';
import { PrismaClient } from '../../src/generated/prisma/index.js';

const argv = process.argv.slice(2);
const dIdx = argv.indexOf('--domain');
const DOMAIN = dIdx > -1 ? argv[dIdx + 1] : null;
if (!DOMAIN) { console.error('usage: --domain <slug> [--root <rootSlug>]'); process.exit(1); }

/*
  ⚠️ --root switches this to a HIERARCHICAL run (see the note by the page query below).
  KEY is what the per-domain maps, the Notion map file and the output workbook are all
  keyed on, so `webdev --root withcode` reads and writes `webdev-withcode-*` and uses the
  `'webdev-withcode'` entry in MANUAL_MATCH / SLUGIFY / NEVER_MATCH. Without --root, KEY is
  just the domain slug and nothing changes for the 29 direct domains.
*/
const rootArgIdx = argv.indexOf('--root');
const ROOT = rootArgIdx > -1 ? argv[rootArgIdx + 1] : null;
const KEY = ROOT ? `${DOMAIN}-${ROOT}` : DOMAIN;

/** Notion title (cleaned) -> the live slug it already exists as, per domain. */
const MANUAL_MATCH = {
  photography: {
    // Live "Case Studies | Blogs | Trends" (7r) -> Notion's blogs page.
    'blogs magazines publications': 'blogs',
    // Live "Mobile Apps" (8r: Snapseed, Lightroom mobile, Picsart, Lensa) are all phone
    // EDITING apps -> Notion's "Mobile photo editing applications".
    'mobile photo editing applications': 'apps',
    /*
      ⚠️ "Photo Editing Software" (11r: Photoshop, Lightroom, Capture One, Affinity,
      DxO, ON1) is DELIBERATELY NOT MAPPED. Notion has no desktop editing page at all —
      its closest is §3.1 "Mobile photo editing applications", which is phones only.
      Mapping the desktop suites there would be wrong, so the live page is
      kept-but-unlisted. This is a real gap: a photography directory with no Photoshop
      or Lightroom page is missing the two tools the field runs on.

      Live pages Notion drops, kept-but-unlisted:
        aitools (11r)        — Firefly, AfterShoot, Topaz, Imagen. No AI page in Notion.
        experts (10r)        — Notion dropped the follow-list section.
        instagrampages (10r) — Notion's community section has no Instagram page.
        editingsoftware (11r)— see above.
        personalbranding (574w) — no equivalent in Notion's map.
    */
  },
  dropshipping: {
    // Live "Blogs | Trends" (8r) -> Notion's blogs page.
    'blogs magazines publications': 'blogs',
    // Live "Drop shipping Website Builders" (9r: Shopify, BigCommerce, Wix, Squarespace,
    // WooCommerce) is exactly Notion's "Hosted Ecommerce Store Builder Platforms".
    'hosted ecommerce store builder platforms': 'webbilder',
    /*
      ⚠️ "Delivery Partners ( Indian )" (14r) was MAPPED to Notion's 3PL page and then
      UNMAPPED. Notion's replacement is US/international fulfilment warehouses (ShipBob,
      ShipMonk, Red Stag, Whitebox); the live page is Indian couriers (BlueDart, DTDC,
      XpressBees, Shadowfax, Gati, Aramex). Nine of fourteen would have been replaced by
      services that do not serve that audience. The live page is kept-but-unlisted and
      Notion's 3PL page comes in as a separate new page.
    */
    /*
      ⚠️ The live slug is "yutbe" — the same typo fixed in /youtuber. Left alone here
      because fixing it is a URL change the user should decide on, not a silent rename.

      Live pages Notion drops, kept-but-unlisted. Notion rebuilt this as a full ECOMMERCE
      OPERATIONS toolchain (research, suppliers, photography, ads, email/SMS, logistics,
      support, analytics), which leaves no home for the catch-all pages:
        aitools (12r)        — Dropy AI, PagePilot, Manifest AI. Notion HAS an "AI Tools
                               & Resources" section, but it is five specific pages
                               (ChatGPT plugins, MCP, image gen, video gen, workflow
                               automation), not a general directory. Mapping would misfile.
        otherwebsites (8r)   — Printify, Dropified, Importify, Inventory Source. A mix of
                               POD, automation and supplier tools spanning three Notion
                               sections.
        chromeextensions (8r)— DSers, AliScraper, Alitools. No extension page in Notion.
        mobileapps (7r)      — No mobile page in Notion.
        experts (6r)         — Notion dropped the follow-list section.
        niches (47w)         — Notion has no sub-fields page for this domain.
        directways (313w) and waysofmonetization — no equivalent in Notion's map.
    */
  },
  gamedev: {
    // Live "Blogs | Trends | Updates" (8r) -> Notion's blogs page.
    'blogs magazines publications': 'blogs',
    // Live "Niches & Roles" (92w prose) -> Notion's "Niches | Sub-fields".
    'niches sub fields': 'nichesubfields',
    // Live "Game Events | Conference | Expo" (8r) — exact subject match.
    'events meetups conferences summits expo': 'events',
    // Live "Online Forums" (5r) — exact subject match.
    'online forums discussions communities': 'forums',
    // Live "Game Jam & Hackathons" (9r) is Notion's hackathons page for this domain.
    'hackathons competitions challenges': 'gamejam',
    // Live "Game Assets" (10r: Unity Asset Store, TurboSquid, CGTrader, Kenney) is
    // exactly Notion's "Game Engine Asset Stores & Marketplaces".
    'game engine asset stores marketplaces': 'gameassets',
    // Live "Audio Editing Tools" (9r) -> Notion's DAW page.
    'digital audio workstations daws': 'audioediting',
    /*
      ⚠️ "gamejam" ALSO EXISTED TWICE live: the 9-row nav table above, and an unlisted
      nested 247-word page "Participate in Game Jam". The nested page was unreachable
      because the URL resolved to the table. Renamed to "participategamejam" before this
      import so the slug is unambiguous.

      Live pages Notion drops, kept-but-unlisted:
        stockmusic (21r), stockvideo (16r) — Notion's audio section is production tools
                               (DAWs, middleware, Foley), not stock libraries. No assets
                               section for media either.
        aitools (13r)        — Scenario, Ludo, Rosebud, Layer AI. Notion has no AI page
                               for this domain at all, which is a notable 2026 gap.
        experts (11r)        — Notion dropped the follow-list section.
        instagrampages (8r)  — no Instagram page in Notion's community section.
        references (8r)      — roadmaps and docs. Notion has "API Documentation & Code
                               Reference", but that is engine API docs, not learning paths.
        languages (6r)       — C++, C#, Python, Java. Notion's "Programming Language
                               Toolchains" is compilers and build tooling, not languages.
        gamepublishing (5r)  — Steam, itch.io, App Store, Play Store. Notion has no
                               publishing or distribution page, which is a real gap for a
                               game dev directory: shipping is the point.
        gamedesign (5r)      — UI reference galleries. Notion's design section is GDD and
                               systems-modelling tools, not visual reference.
        personalbranding (583w) and questionaries — no equivalent in Notion's map.
    */
  },
  cybersecurity: {
    // Live "Niches" (21w prose) -> Notion's "Niches | Sub-fields".
    'niches sub fields': 'nichesubfields',
    // Live "Practicing Hacking" (4r: HackThisSite, PortSwigger, HTB, HellBoundHackers)
    // is exactly Notion's "Vulnerable Applications & Practice Systems".
    'vulnerable applications practice systems': 'practicinghacking',
    /*
      ⚠️ An UNLISTED, EMPTY live page already owns the slug "events" (titled "Events |
      Conference"). Without this mapping the sheet says CREATE, and page creation fails
      validation on the duplicate. The auto-matcher missed it because unlisted pages score
      lower and the titles differ. Reuse the existing page rather than orphan it.
    */
    'events meetups conferences summits': 'events',
    /*
      Live pages Notion drops, kept-but-unlisted. Notion rebuilt this domain as an
      OFFENSIVE/DEFENSIVE TOOLCHAIN (recon, assessment, network, web, red team, SOC,
      DFIR, labs), which leaves no home for several live pages:
        experts (20r)        — Notion dropped the follow-list section.
        mobileapps (12r)     — Termux, Hackode, zANTI, cSploit. Android pentest apps; no
                               mobile page anywhere in Notion's eleven sections.
        documentaries (10r)  — Hacking documentaries. No media page in Notion.
        instagrampages (8r)  — Notion's community section has no Instagram page.
        tools (8r)           — Metasploit, Wireshark, Nikto, OpenVAS, Burp, Aircrack-ng.
                               These now belong to FIVE different Notion pages (pentest
                               frameworks, packet capture, web scanners, vuln scanners,
                               password auditing). Mapping it anywhere misfiles most rows.
        movies (7r)          — Films and series. No media page in Notion.
        hackingos (6r)       — Kali, Parrot, BlackArch, Pentoo. Closest is Notion's
                               "Virtual Machines & Security Lab Images", but that is lab
                               images rather than distributions; these are the OS itself.
        gitrepo (6r)         — Bug bounty writeups and awesome lists. No repo page.
        certifications (5r)  — CISSP, CEH, OSCP, GIAC. Notion has no certification page
                               for this domain, which is a real gap for security careers.
        references (4r)      — Roadmaps and docs. No references page in Notion.
        personalbranding (588w) and monetization — no equivalent in Notion's map.
    */
  },
  datascience: {
    // Live "Blogs | Trends | News" (8r) -> Notion's blogs page.
    'blogs magazines publications': 'blogs',
    // Live "Learning References | Roadmaps | Docs" (7r) -> Notion's references page.
    'learning references docs': 'references',
    // Live "Online Jupiter Notebooks" (11r: Colab, Kaggle, Deepnote, Paperspace) are all
    // HOSTED, which is Notion's "Cloud Notebooks", not the local "Notebook Platforms".
    'cloud notebooks': 'jupyternotebook',
    // Live "Data Source Websites" (17r: Kaggle, data.gov, World Bank) -> Notion's providers.
    'data sources providers': 'datasources',
    /*
      Live pages Notion drops, kept-but-unlisted:
        libraries (15r)      — Python, R, Pandas, NumPy, scikit-learn, Keras, TensorFlow in
                               one list. Notion now splits these across its programming,
                               ML, DL and visualisation sections. Mapping it anywhere
                               misfiles most of the 15 rows. Same call as aimldl/languages.
        aitools (13r)        — AskCSV, ChatCSV, Deepsheet, Row AI: AI-over-your-data tools.
                               Closest is Notion's "AI Spreadsheet Tools", but these are
                               broader than spreadsheets and would misrepresent that page.
        gitrepo (13r)        — Awesome lists and course repos. No repo page in Notion.
        experts (11r)        — Notion dropped the follow-list section.
        instagrampages (10r) — Notion's Community Building has no Instagram page.
        softwares (7r)       — Power BI, Tableau, Hadoop, Spyder, PyCharm, MATLAB. Spans
                               BI, big data and IDEs, which Notion now treats separately.
        extension (7r)       — Chrome extensions. No extension page in Notion.
        niches (26w)         — Notion has no sub-fields page for this domain.
        personalbranding (591w) and questionaries — no equivalent in Notion's map.
    */
  },
  aimldl: {
    // Live "Blogs | Updates | News | Trends" (11r) -> Notion's blogs page.
    'blogs magazine publications': 'blogs',
    // Live "Niches | Specializations" (empty) -> Notion's "Specializations | Sub-fields".
    'specializations sub fields': 'niches',
    // Live "Learning References | Roadmaps" (8r) -> Notion's "Learning References | Docs".
    'learning references docs': 'references',
    // Live "Events | Meeetups | Conference" (6r, note the typo) — exact subject match.
    'events meetups conferences expo': 'events',
    // Live "Online Forums | Communities" (9r) — exact subject match.
    'online forums discussions communities': 'forums',
    // Live "Jupiter Notebook Websites" (11r: Colab, Kaggle, Deepnote, Paperspace) are all
    // HOSTED notebooks, which is Notion's "Cloud-Based Notebook Environments", not the
    // local "Interactive Notebooks" page.
    'cloud based notebook environments': 'jupiternotebook',
    // Live "Job Boards" and "Freelance Platforms" (both empty) -> Notion's equivalents.
    'job boards remote hybrid on site': 'jobboards',
    /*
      ⚠️ DUPLICATE SLUG IN NOTION. Two different pages slugify identically:
         §2.2 "Automatic Differentiation"                -> autodiff
         §3.1 "Automatic Differentiation & Gradient Tools" -> autodiffgradient
      They are genuinely different pages (one is numerical computing, one is DL tooling),
      so both are kept with distinct slugs rather than one being dropped.

      Live pages Notion drops, kept-but-unlisted:
        languages (17r)      — TensorFlow, PyTorch, NumPy, Pandas, XGBoost all mixed into
                               one list. Notion now splits these across SIX library pages
                               (numerical, array/tensor, general ML, ensemble, DL
                               frameworks, high-level APIs). Mapping it anywhere misfiles
                               most of the 17 rows.
        tools (14r)          — OpenML, Kaggle, Hugging Face, PyCharm, ONNX, Kubeflow, W&B.
                               Spans platforms, IDEs, serving and experiment tracking.
        data (16r)           — Online dataset sources. No datasets page in Notion.
        researchpapers (12r) — arXiv and paper sites. No papers page in Notion.
        githubrepos (12r)    — Curated repos. No repo page in Notion.
        cheatsheets (11r)    — Quick references. No cheatsheet page in Notion.
        experts (9r)         — Notion dropped the follow-list section.
        extension (7r)       — Chrome extensions. No extension page in Notion.
        modeldeployments (6r)— Model serving. Notion's library sections do not cover MLOps.
        cloud (4r)           — SageMaker, Vertex AI, Azure ML. Notion's "Cloud-Based
                               Notebook Environments" is notebooks, not full ML platforms.
        freelance (empty)    — Notion's Career Pathways has no freelance page.
    */
  },
  blockchain: {
    // Live "Niches | Domains" (empty) is Notion's "Sub-Category".
    'sub category': 'niches',
    // Live "Blogs | News | Updates | Trends" (5r) -> Notion's blogs page.
    'blogs magazines publications': 'blogs',
    // Live "Events | Meeetups | Conference" (7r, note the typo) — exact subject match.
    'events meetups conferences summits': 'events',
    // Live "Online Forums" (5r) — exact subject match.
    'online forums discussions communities': 'forums',
    // Live "Freelance Platforms" and "Job Boards" (both empty) -> Notion's equivalents.
    'freelance platforms': 'freelance',
    'job boards remote hybrid on site': 'jobboards',
    /*
      Live pages Notion drops, kept-but-unlisted. This domain loses more than most because
      Notion restructured it from a general blockchain directory into a DEVELOPER TOOLCHAIN:
        tools (8r)      — Aave, Compound, Uniswap, Solana. These are PROTOCOLS and dApps,
                          not developer tools. Notion's 12 sections are all tooling, so
                          there is no home for a protocol list.
        languages (6r)  — Solidity, Rust, Vyper, Go. Notion has "Smart Contract Languages &
                          Compilers", but that is a compiler-tooling page; these rows are
                          bare language entries and would misrepresent it.
        gamified (7r)   — CryptoZombies, Ethernaut, Damn Vulnerable DeFi, Capture the Ether.
                          Learn-by-playing CTFs. No equivalent page in Notion.
        whitepaper (7r) — Bitcoin, Ethereum, Polkadot whitepapers. No papers page in Notion.
        ted (6r)        — TED talks. No talks page in Notion.
        gitrepo (7r)    — Solidity, OpenZeppelin, Bitcoin, Ethereum repos. Notion has no
                          curated-repo page; OpenZeppelin reappears under contract standards.
        apis (6r)       — Infura, Alchemy, Moralis, The Graph, Etherscan. These DO reappear
                          across Notion's RPC, indexing and data pages, so the rows are not
                          lost — but no single Notion page is an API directory.
        helper (5r)     — CryptoZombies, Remix plugins, MetaMask, Ganache. A grab-bag of
                          tutorial, IDE, wallet and local-node entries that Notion splits
                          across four sections.
        experts (6r)    — Notion dropped the follow-list section for this domain.
    */
  },
  arvr: {
    // Live "Niches" (empty) is Notion's "Sub-fields".
    'sub fields': 'niches',
    // Live "Blogs | News | Trends | Update" (6r) -> Notion's blogs page.
    'blogs magazines publications': 'blogs',
    // Live "Events | Meeetups | Conference" (3r, note the typo) — exact subject match.
    'events meetups conferences summits expo': 'events',
    // Live "Online Forums | Communities" (4r) — exact subject match.
    'online forums discussions communities': 'forums',
    // Live "3D Modeling Software" (3r: Blender, Maya, 3ds Max) -> Notion's sculpting page.
    '3d modeling sculpting software': 'modelingsoftwares',
    // Live "AR/VR development platforms" (5r: ARKit, ARCore, Vuforia, Spark, Aero) is
    // closest to Notion's ARKit & ARCore SDK page — three of the five rows are exactly that.
    'arkit arcore development sdks': 'devplatforms',
    // Live "Game Engine" (2r: Unity, Unreal) -> Notion's "Game Engines".
    'game engines': 'gameengine',
    // Live "Freelance Platforms" (empty) and "Job Boards" (empty) -> Notion's equivalents.
    'freelance platforms': 'freelance',
    'job boards remote hybrid on site': 'jobboards',
    /*
      Live pages Notion drops, kept-but-unlisted:
        ted (8r)        — TED talks on AR/VR. No talks page anywhere in Notion's map.
        languages (8r)  — C++, C#, Python, JS, WebXR, AR.js. No languages page in Notion.
        helptools (7r)  — Fologram, 8th Wall, ZapWorks, Reality Composer, SketchUp, Poly,
                          SteamVR. A grab-bag spanning WebAR, authoring and runtimes, which
                          Notion now splits across at least four pages. Mapping it anywhere
                          would misfile most rows.
        apis (5r)       — WebXR Device API, ARCore/ARKit APIs, OpenVR, Oculus SDK. Overlaps
                          Notion's OpenXR and ARKit/ARCore SDK pages, but those are tool
                          directories rather than API references, and devplatforms already
                          claims the ARKit/ARCore slot.
        gitrepos (4r)   — Awesome lists and MRTK. No curated-repo page in Notion.
        experts (5r)    — Notion dropped the follow-list section for this domain.
    */
  },
  devops: {
    'other ways of monetization': 'monetization',
    // Live "Blogs | Articles | Trends | News" (18r, but only 9 unique — every row is
    // duplicated) is Notion's "Blogs | Magazines | Publications". The overwrite dedupes it.
    'blogs magazines publications': 'blogs',
    // Live "Events | Meeetups | Conference" (9r, note the typo) — exact subject match.
    'events meetups conferences summit': 'events',
    // Live "Niches & Roles" (empty) is Notion's "Core Sub-fields".
    'core sub fields': 'nichesroles',
    // Live "Certifications" (7r) -> Notion's "Official Certifications".
    'official certifications': 'certifications',
    // Live "CI/CD Tools" (8r: Jenkins, GitHub Actions, CircleCI...) -> Notion's platforms page.
    'ci cd platforms': 'cicd',
    // Live "Containerization & Orchestration Tools" (9r) -> Notion's containerization page.
    // Its Kubernetes/Helm/Rancher rows also belong to Notion's orchestration and management
    // pages, but containerization is the closest single home and takes the Docker/Podman core.
    'containerization tools': 'containerization',
    // Live "Cloud Providers" (5r: AWS, Azure, GCP...) -> Notion's "Cloud Platforms".
    'cloud platforms': 'cloud',
    // Live "Monitoring & Observability Tools" (8r) -> Notion's "Observability Platforms".
    'observability platforms': 'monitoring',
    // Live "Infrastructure as Code (IaC) & Configuration" -> Notion's IaC page.
    'infrastructure as code': 'iac',
    // Live "Job Boards" (empty) -> Notion's job board page.
    'job board remote hybrid on site': 'jobboards',
    // Live "Freelance Platforms" (empty) -> Notion's freelance page.
    'freelance platforms': 'freelance',
    /*
      Live pages Notion drops, kept-but-unlisted:
        devsecops (5r)  — Snyk, Dependabot, Trivy, Aqua, Prisma Cloud. Notion has
                          "Container Image Security" and "Policy as Code", but neither is
                          a general DevSecOps bucket; mapping would misfile most rows.
        languages (7r)  — Bash, Python, YAML, Go, Node, JSON. No languages page in Notion.
        extension (23r) — Chrome extensions. No browser-extension page in Notion.
        gitrepo (8r)    — Awesome lists and roadmaps. Closest is "Git Hosting & Code
                          Repositories", but that is for hosting services (GitHub, GitLab),
                          not curated repo links, so these would be filed wrongly.
        experts (13r)   — Notion dropped the follow-list section for this domain.
    */
  },
  youtuber: {
    // Live "Blogs | Trends" (9r) is Notion's "Blogs | Magazines | Publications".
    'blogs magazines publications': 'blogs',
    // Live "Online Video Editors" (10r: Media.io, Veed, Runway...) — exact subject match.
    'online browser based video editors': 'onlineeditors',
    // Live "Thumbnail Design Tools" (16r: Canva, Photoshop, Snappa...) -> Notion's makers page.
    'youtube thumbnail makers': 'thumbnaildesigntools',
    // Live "Audio Editing Tools" (8r: Audition, Audacity, Pro Tools...) -> Notion's recording page.
    'audio recording editing': 'audioeditingtools',
    /*
      ⚠️ Live "Mobile Apps" (12r) is DELIBERATELY NOT MAPPED. Its rows mix YouTube Studio,
      Canva, TubeBuddy, vidIQ, Kinemaster, InShot, AZ Recorder and Open Camera — recording,
      editing, design and analytics in one bucket. Notion now splits that across "Mobile
      Video Recording & Camera Apps" (1.3) and "Mobile Video Editing Apps" (2.1). Mapping it
      to either would file most rows under the wrong heading, so it is kept-but-unlisted and
      Notion's two come in fresh. Same call as animation/software and vfx/software.

      Also unmapped, with nothing in Notion to map onto:
        aitools (30r)           — Notion spreads AI across scripting, editing, voice and image
        chromeextensions (9r)   — no browser-extension page in Notion's map
        ytubelinks (4r)         — YouTube's own official links; Notion has no equivalent
        experts (6r)            — Notion dropped the follow-list section entirely
        stockvideo / stockmusic / videotemplates — Notion has no assets section for this domain
        fromytube (196w) / monetization — superseded by Notion's creator-business section
    */
  },
  contentwriting: {
    'blogs magazines publications': 'learningreference',
    'plagiarism checker': 'plagiarismtools',
    'icons libraries': 'icons',
    'freelance services you can provide': 'definingservices',
    'finding acquiring client': 'findingclients',
  },
  videography: {
    // Live "Magazines | Blogs | Trends" (8 rows) is Notion's "Blogs | Magazines | Publications".
    'blogs magazines publications': 'magazines',
    // Live "Video Editing Tools" (12 rows) covers the pro NLEs Notion now calls out by name.
    'professional video editing software': 'videoeditingtools',
    // Live "Equipment & Gadgets" (5 rows) is camera bodies - Notion's camera resources page.
    'camera cinema camera resources': 'equipments',
    // Live "Miscellaneous Useful Resources" (9 rows) -> Notion's production docs/templates page.
    'production documents forms templates': 'miscellaneousresources',
    // Live "Audio Editing Tools" (9 rows) is Notion's DAW page.
    'audio editing digital audio workstations daws': 'audioeditingtools',
    /*
      ⚠️ The substring fallback let §4.2 "Sound Effects & Ambient Audio Libraries" and
      §4.3 "Stock Video & Footage Libraries" swallow the live soundeffects (12r) and
      stockvideo (15r) pages. Those live pages belong to the §6.1 shared-asset block —
      the same one every other domain in this cluster has. Pinned explicitly here; the
      §4.2/§4.3 videography-specific variants then come in as NEW pages.
    */
    'sound effects': 'soundeffects',
    'stock video footage': 'stockvideo',
    /*
      Live pages Notion drops, kept-but-unlisted: aitools (11r), experts (14r),
      instagrampages (12r), freelanceplatforms (15r), portfoliobuilding (158w),
      rentgears (305w), ytubecc (113w), monetization (0r).
      Notion's videography map is shooting/production-focused and has no career or
      social-following section at all, so there is nothing to map these onto.
    */
  },
  vfx: {
    // Live "Blogs | Trends | Reference" (8 rows) is Notion's "Blogs | Magazines | Publications".
    'blogs magazines publications': 'blogs',
    // Live "Audio Editing Tools" (8 rows) is Notion's "Audio Editors".
    'audio editors': 'audioeditingtools',
    // Notion's placeholder is empty; the live page carries children.
    'other ways to monetization': 'monetization',
    /*
      ⚠️ /software is DELIBERATELY NOT MAPPED. Its 22 rows span 3D suites (Maya, Blender,
      Houdini), compositing (Nuke, Fusion, Natron), sculpting (ZBrush, Mudbox) and rendering
      (Arnold, RenderMan, V-Ray) - which Notion now splits across NINE pages in two sections.
      Mapping it anywhere would file most rows under the wrong heading, so the live page is
      kept-but-unlisted and Notion's nine come in fresh. Same call as animation/software.
    */
  },
  animation: {
    // Live "Case Studies | Blogs | Trends" (10 rows) is Notion's "Blogs | Magazines | Publications".
    'blogs magazines publications': 'casestudies',
    // Live "Audio Editing Tools" (8 rows) is Notion's "Audio, Voiceover & Sound Design Tools".
    'audio voiceover sound design tools': 'audioeditingtools',
    // Notion's placeholder is empty; the live page carries children.
    'other ways to monetization': 'monetization',
    /*
      ⚠️ /software is DELIBERATELY NOT MAPPED. Its 21 rows mix 2D (Animate, Moho, OpenToonz,
      Pencil2D, Synfig) with 3D (3DS Max, Blender, Maya, Cinema4D), and Notion now splits
      those into two separate pages. Mapping it to either would put half the rows under the
      wrong heading, so the live page is kept-but-unlisted and Notion's two come in fresh.
    */
  },
  videoediting: {
    // Live "Video Editing Software" (18 rows) is Notion's "Desktop Video Editors".
    'desktop video editors': 'software',
    // Live "Online Video Editors" (10 rows) is Notion's "Browser-Based Video Editors".
    'browser based video editors online editors': 'videoeditors',
    // Live "Mobile Apps" (11 rows) is Notion's "Mobile Video Editing Apps".
    'mobile video editing apps': 'mobileapps',
    // Live "Audio Editing Tools" (8 rows) is Notion's "Audio Editors".
    'audio editors': 'audioeditingtools',
  },
  emailmarketing: {
    // Live "Case Studies | Blogs | Trends" (8 rows) is Notion's "Blogs | Magazines | Publications".
    'blogs magazines publications': 'blogs',
    // Live "Software & Tools" (13 rows: ActiveCampaign, Brevo, Mailchimp, SendGrid...) IS the
    // ESP list - Notion simply renamed it to what it actually is.
    'email service providers esps': 'software',
    // Live "AI Tools & Websites" (10 rows: AI Mailer, Mail Maestro, Writemail...) are all AI
    // email writers, which is Notion's "AI writing assistants".
    'ai writing assistants': 'aitools',
  },
  affiliatemarketing: {
    // Live "Blogs | Trends" (5 rows) is Notion's "Blogs | Magazines | Publications".
    'blogs magazines publications': 'blogs',
  },
  smm: {
    // Notion's placeholder is empty; the live page carries 3 children.
    'other ways to monetization': 'monetization',
  },
  socialmediamarketing: {
    // Live "YouTube Playlists" (11 rows) is Notion's "Specific YouTube Videos | Playlists".
    'specific youtube videos playlists': 'ytubeplaylists',
    // Live "Case Studies | Blogs | Trends" (6 rows) is Notion's "Blogs | Magazines | Publications".
    'blogs magazines publications': 'blogs',
    // Notion's placeholder is empty; the live page carries 3 children.
    'other ways to monetization': 'monetization',
  },
  digitalmarketing: {
    // Live "Niches | Roles | Specialization" (90 words) is Notion's "Niches | Specialization".
    'niches specialization': 'niches',
    // Live "Case Studies | Blogs | Trends" (12 rows) is Notion's "Blogs | Magazines | Publications".
    'blogs magazines publications': 'blogs',
  },
  copywriting: {
    // Live "Inspirations & Examples" (9 rows: Swipe-Worthy, Copyfolio, Verygood copy) is
    // exactly what Notion now calls Reverse-Engineered Marketing & Copywriting inspiration.
    'reverse engineered marketing copywriting inspiration': 'inspirations',
    // Live "Software & Tools" (15 rows: Cliche Finder, Ginger Writer, Read-Able, LanguageTool)
    // is a grammar/readability list — Notion's new name describes it better than the old one.
    'grammar readability tone parapharse': 'tools',
    // Notion's placeholder is empty; the live page carries 3 children.
    'other ways to monetization': 'waysofmonetization',
  },
  podcasting: {
    /*
      Live pages Notion drops, kept-but-unlisted:
        podcastingtools(9r), worldpodcast(17r), waysofmonetization(subcategory),
        chromeextensions(3r), indiapodcast(7r), facebookgroups(7r), niches(rich_text),
        experts(4r), subscription(rich_text), apps(7r), discord(table),
        roadmap(table), aitools(7r), content(rich_text), ytubecc(rich_text),
        consultation(rich_text), sellcourses(rich_text), stockvideo(16r), streaming(8r)
    */
    'specific youtube playlists videos': 'yutbeplaylist',
    'podcasts about podcasting': 'podcasts',
    'audio editing software': 'audiotools',
    'professional video editing software': 'editing',
    'royalty free music libraries': 'stockmusic',
    'podcast hosting platforms': 'hosting',
  },
  va: {
    /*
      ⚠️ DELIBERATELY NOT MAPPED — live catch-all pages that span several Notion pages.
      Mapping any one of them would strand the rest:
        writingtools(14r)   — Notion splits this across §5.1 (8 pages).
        researchtools(12r)  — Notion splits across §4.1 (8 pages).
        taskmanagement(9r)  — Notion splits across §3.1 (10 pages).
        calendar(6r)        — Notion splits across §2.3 (10 pages).
        payment(7r)         — Notion splits across §2.2 (10 pages).
        documenttools(6r)   — Notion splits across §3.2 (10 pages).
        filesharing(10r), videoconf(8r), remotedesktop(10r), timetracking(9r)
                            — no equivalent section in Notion at all.

      Other live pages Notion drops, kept-but-unlisted:
        questionaries, personalbranding, sellcourses, consultation,
        clientquestionnaire, contract, invoice
    */
    'specific youtube playlists videos': 'ytubeplaylist',
    'niches specilizations': 'niches',
    'social media management platforms': 'smmtools',
    'social media analytics tools': 'smanalytics',
    'hashtag and keyword research tools': 'keywordtools',
    'other ways to monetization comming soon': 'waysofmonetization',
  },
  gaming: {
    /*
      Live nav pages Notion drops, kept-but-unlisted. None has an equivalent in the
      new esports structure:
        ytube(25r), podcasts(3r), blogs(10r), instagrampages(7r), mobilegames(6r),
        downloadgames(10r), esportgames(9r), tournaments(18r), topindiangamers(8r),
        experts(8r), otherwebsites(5r), events(6r), facebookgroups(9r),
        niches / ytubecc / competition / streaming (rich_text)
    */
    'gaming livestreaming platforms': 'streamingplatform',
  },
  'webdev-withcode': {
    /*
      ⚠️ DELIBERATELY NOT MAPPED — live catch-all pages that Notion has split across
      whole sections. Mapping any one would strand the rest:
        languages(25r)    — Notion splits across 2.3 frontend and 3.1 backend.
        aitools(7r)       — Notion splits across 2.2 (5 AI pages).
        analytics(19r)    — Notion splits across 5.1 testing and 5.2 hosting.
        webdesign(30r)    — Notion splits across 3.3 UI/UX (5 pages).
        helpertools(10r), cheatsheets(33r), references(11r), chromeextensions(22r)
                          — no single equivalent in the new structure.

      General-purpose asset pages Notion drops entirely (they belong to /gdesign now):
        stockimages(40r), stockvideo(16r), fonts(21r), colors(25r),
        illustrations(39r), loaders(8r), cssanimations(12r)
    */
    'code editors': 'codeeditors',
    'specific youtube playlists videos': 'ytubeplaylist',
    'linkedin groups': 'linkedin',
    'facebook groups': 'facebook',
    'online forums discussions communities': 'forums',
  },
  'appdev-android': {
    /*
      ⚠️ THREE ROOTS SHARE 40 SLUGS. /android, /ios and /crossplatform each hold pages
      called ytube, courses, colors, stockimages and 36 others. Every lookup in this run
      is scoped to /android by --root; without it a write lands on an arbitrary root.

      ⚠️ DELIBERATELY NOT MAPPED — live catch-alls Notion splits across whole sections:
        languages(7r)   — Notion splits across 2.2 (Kotlin, Java, Compose, XML, NDK).
        appdesign(18r)  — Notion splits across 2.3 UI/UX (6 pages).
        cheatsheet(6r), gitreop(10r), instagram(9r), notiontemplates(0r)
                        — no equivalent in the new structure.

      General-purpose asset pages Notion drops (they belong to /gdesign):
        stockimages(40r), stockvideo(0r), fonts(20r), colors(25r)
    */
    'ide development environment code editors': 'ide',
    'specific youtube playlists videos': 'ytubeplaylists',
    'learning references docs': 'references',
    'freelance platforms': 'freelance',
    'blogs magazines publications': 'blogs',
    'other ways to monetization comming soon': 'monetization',
  },
  'appdev-ios': {
    /*
      ⚠️ DELIBERATELY NOT MAPPED — live catch-alls Notion splits across sections:
        libraries(3r)          — Notion splits across 2.3 and 3.1.
        designcollections(18r) — Notion splits across 2.2 UI Design (7 pages).
        cheatsheet(5r), gitrepo(10r), instagram-pages(7r), notiontemplates(0r)
                               — no equivalent in the new structure.

      General-purpose asset pages Notion drops (they belong to /gdesign):
        stockimages(40r), stockvideo(0r), fonts(20r), colors(25r)
    */
    'specific youtube playlists videos': 'ytubeplaylist',
    'learning references docs': 'references',
    'ides code editors': 'ide',
    'online forums discussions communities': 'onlineforums',
    'blogs magazines publications': 'blogs',
  },
  'appdev-crossplatform': {
    /*
      ⚠️ DELIBERATELY NOT MAPPED — live catch-alls Notion splits across sections:
        languages(8r)         — Notion splits across 2.1 (7 framework pages).
        designcollection(18r) — Notion splits across 2.3 UI/UX (6 pages).
        gitrepo(6r), notiontemplates(0r) — no equivalent in the new structure.

      General-purpose asset pages Notion drops (they belong to /gdesign):
        stockimages(40r), stockvideo(0r), fonts(20r), colors(25r)
    */
    'specific youtube playlists videos': 'ytubeplaylists',
    'learning references docs': 'references',
    'code editors ides': 'ide',
    'online forums discussions communities': 'onlineforums',
    'youtube channel': 'ytube',
  },
};
const RENAMES = MANUAL_MATCH[KEY] ?? {};

/** Short, readable slugs for new pages — Notion titles would otherwise make 60-char URLs. */
const SLUGIFY = {
  'ecommercebusiness-sellingonmarketplaces': {
    'youtube channels': 'ytube',
    'specific youtube playlists videos': 'ytubeplaylists',
    'books e books on e com business marketing': 'books',
    'podcasts interviews': 'podcasts',
    'blogs magazines publications': 'blogs',
    'newsletter': 'newsletters',
    'all e commerce marketplaces': 'marketplaces',
    'product niche': 'niches',
    'google trends and search demand discovery': 'trenddiscovery',
    'price tracking historical price competitor price monitoring': 'pricetracking',
    'marketplace bestsellers and trending products': 'bestsellers',
    '3rd party trending product discovery tools': 'productdiscovery',
    'chrome extensions': 'chromeextensions',
    'keyword demand research tool': 'keywordresearch',
    'spy tools competitor analysis tools': 'spytools',
    'b2b wholesale purchasing platforms': 'b2bwholesale',
    'local wholesale markets domestic market': 'localwholesale',
    'supplier verification and business due diligence': 'supplierverification',
    'private label and white label sourcing': 'privatelabel',
    'international wholesale suppliers': 'intlsuppliers',
    'liquidation surplus and closeout inventory sourcing': 'liquidation',
    'background remover free paid': 'backgroundremover',
    'photo editing tools software': 'photoediting',
    'image upscaling sharpening enhancement': 'imageupscaling',
    'professional photo editing software': 'prophotoediting',
    'photo resizer': 'photoresizer',
    'marketplace listing creation and optimization': 'listingcreation',
    'product title and description tools': 'titletools',
    'marketplace keyword research': 'listingkeywords',
    'listing quality and seo analysis': 'listingseo',
    'marketplace fulfillment programs': 'fulfillmentprograms',
    'third party fulfilment providers 3pl': 'thirdpartylogistics',
    'logistics aggregators': 'logisticsaggregators',
    'direct courier partners': 'courierpartners',
    'international logistics': 'intllogistics',
    'inventory warehouse management platforms': 'inventoryplatforms',
    'multi channel inventory synchronization': 'inventorysync',
    'order management systems oms': 'ordermanagement',
    'low stock alerts and inventory reporting': 'stockalerts',
    'warehouse management systems wms': 'warehousesystems',
    'sponsored product and marketplace advertising tools': 'sponsoredads',
    'keyword bidding and campaign optimization': 'keywordbidding',
    'coupons deals and promotional campaign management': 'promotions',
    'affiliate and creator led marketplace promotion': 'creatorpromotion',
    'chatgpt plugins': 'chatgptplugins',
    'mcp servers': 'mcpservers',
    'image gen ai tools': 'imagegenai',
    'ai video gen tools': 'videogenai',
    'no code ai workflow automation tool marketing automation': 'aiautomation',
    'events meetups conferences expo summit': 'events',
    'subreddits': 'subreddits',
    'facebook groups': 'facebookgroups',
    'linkedin groups': 'linkedingroups',
    'discord servers': 'discordservers',
    'platform to discover local events networking': 'localevents',
    'x accounts communities': 'xaccounts',
    'online forums discussions communities': 'forums',
  },
  'gen-ai-genaiwithcode': {
    'youtube channels': 'ytube',
    'courses': 'courses',
    'specific youtube playlists videos': 'ytubeplaylists',
    'books e books': 'books',
    'podcast': 'podcasts',
    'blogs magazines publications': 'blogs',
    'newsletters': 'newsletters',
    'research papers websites': 'researchpapers',
    'job boards remote hybrid on site': 'jobboards',
    'internships entry jobs platforms': 'internships',
    'job roles positions': 'jobroles',
    'freelance platforms': 'freelanceplatforms',
    'resume cv builders scanner ats checker': 'resumebuilders',
    'portfolio building platforms': 'portfolioplatforms',
    'open source contribution programs helper websites': 'opensource',
    'hackathons competitions challenges': 'hackathons',
    'events meetups conferences summit': 'events',
    'subreddits': 'subreddits',
    'facebook groups': 'facebookgroups',
    'linkedin groups': 'linkedingroups',
    'discord servers': 'discordservers',
    'online forums discussions communities': 'forums',
    'slack communities groups': 'slackcommunities',
    'medium accounts publications': 'mediumpublications',
    'x accounts communities': 'xaccounts',
    'platform to discover local events networking': 'localevents',
    'llm model directories and discovery platforms': 'modeldirectories',
    'open weight and open source models': 'openweightmodels',
    'hosted and proprietary model catalogs': 'hostedmodels',
    'model leaderboards and capability comparisons': 'leaderboards',
    'commercial llm apis': 'commercialapis',
    'open model inference apis': 'inferenceapis',
    'multi provider ai gateways and aggregators': 'aigateways',
    'unified llm sdks and provider adapters': 'unifiedsdks',
    'api key and credential management': 'apikeys',
    'rate limits quotas and usage dashboards': 'ratelimits',
    'local model runners': 'localrunners',
    'local model management and downloads': 'modeldownloads',
    'desktop llm applications': 'desktopllms',
    'self hosted inference runtimes': 'selfhostedruntimes',
    'model quantization and compressed formats': 'quantization',
    'ai powered code editors and ides': 'aieditors',
    'coding agents and terminal assistants': 'codingagents',
    'ai pair programming tools': 'pairprogramming',
    'ai code review and debugging': 'aicodereview',
    'ai assisted testing and software development': 'aitesting',
    'prompt playgrounds and experimentation': 'promptplaygrounds',
    'prompt templates and version management': 'prompttemplates',
    'system prompt design and optimization': 'systemprompts',
    'structured outputs and schema generation': 'structuredoutputs',
    'prompt testing and comparison': 'prompttesting',
    'prompt libraries and reusable patterns': 'promptlibraries',
    'llm application frameworks': 'llmframeworks',
    'model abstraction chains': 'chains',
    'output parsing and structured generation': 'outputparsing',
    'application orchestration libraries': 'orchestration',
    'frameworks for production llm applications': 'productionframeworks',
    'single agent development frameworks': 'singleagent',
    'multi agent orchestration frameworks': 'multiagent',
    'role based agent teams': 'agentteams',
    'autonomous and goal oriented agents': 'autonomousagents',
    'agent planning and task decomposition': 'agentplanning',
    'agent collaboration and delegation': 'agentcollaboration',
    'model context protocol mcp servers and clients': 'mcp',
    'tool calling and function execution': 'toolcalling',
    'agent tool registries and marketplaces': 'toolregistries',
    'third party application integrations': 'integrations',
    'browser and computer use tools': 'computeruse',
    'api connectors and action execution': 'apiconnectors',
    'retrieval augmented generation frameworks': 'ragframeworks',
    'document ingestion and parsing': 'documentingestion',
    'pdf office document and web content extraction': 'contentextraction',
    'chunking and document transformation': 'chunking',
    'knowledge base construction management': 'knowledgebases',
    'hybrid retrieval and reranking pipelines': 'retrievalpipelines',
    'vector databases vector stores': 'vectordatabases',
    'embedding models embedding apis': 'embeddings',
    'semantic hybrid search': 'semanticsearch',
    'reranking models services': 'reranking',
    'full text neural search engines': 'searchengines',
    'knowledge graphs graph based retrieval': 'knowledgegraphs',
    'text to image and image generation models': 'texttoimage',
    'image editing and image to image generation': 'imageediting',
    'video generation tools and apis': 'videogeneration',
    'diffusion model libraries workflows': 'diffusionlibraries',
    'image video understanding': 'visionmodels',
    'visual model hosting and inference platforms': 'visualhosting',
    'speech to text and transcription': 'speechtotext',
    'text to speech voice synthesis': 'texttospeech',
    'real time voice agent resources': 'voiceagents',
    'audio understanding and classification': 'audiounderstanding',
    'voice cloning and speech customization': 'voicecloning',
    'audio generation and speech processing frameworks': 'audiogeneration',
  },
  'appdev-crossplatform': {
    'youtube channel': 'ytube',
    'courses': 'courses',
    'specific youtube playlists videos': 'ytubeplaylists',
    'podcasts': 'podcasts',
    'niches sub fields': 'nichesubfields',
    'newsletters': 'newsletters',
    'blogs magazines publications': 'blogs',
    'learning references docs': 'references',
    'books e books': 'books',
    'job boards remote hybrid on site': 'jobboards',
    'internships entry jobs platforms': 'internships',
    'resume cv builders scanner ats checker': 'resumebuilders',
    'portfolio building platforms': 'portfolioplatforms',
    'interview prep': 'interviewprep',
    'open source contribution programs helper websites': 'opensource',
    'hackathons competitions challenges': 'hackathons',
    'freelance platforms': 'freelanceplatforms',
    'other ways to monetization comming soon': 'waysofmonetization',
    'events meetups conferences summits expo': 'events',
    'facebook groups': 'facebookgroups',
    'linkedin groups': 'linkedingroups',
    'subreddits': 'subreddits',
    'discord servers': 'discordservers',
    'slack communities groups': 'slackcommunities',
    'online forums discussions communities': 'onlineforums',
    'x accounts communities': 'xaccounts',
    'platform to discover local events networking': 'localevents',
    'cross platform app development frameworks': 'crossplatformframeworks',
    'hybrid app development frameworks': 'hybridframeworks',
    'kotlin multiplatform development tools': 'kotlinmultiplatform',
    'cross platform ui libraries component frameworks': 'uilibraries',
    'cross platform desktop web app frameworks': 'desktopframeworks',
    'native bridge interoperability tools': 'nativebridge',
    'native plugin module libraries': 'nativeplugins',
    'code editors ides': 'ide',
    'cli project scaffolding tools': 'scaffolding',
    'package managers dependency management': 'packagemanagers',
    'code generation build time tools': 'codegeneration',
    'code quality linting formatting': 'codequality',
    'debugging runtime inspection': 'debugging',
    'ai coding assistants': 'aicoding',
    'api client http request tools': 'apiclients',
    'ui ux design prototyping': 'uiuxtools',
    'cross platform design systems ui kits': 'designsystems',
    'icon illustration asset libraries': 'iconlibraries',
    'animation microinteraction tools': 'animation',
    'responsive layout screen preview tools': 'responsivelayout',
    'accessibility testing design tools': 'accessibilitytools',
    'backend as a service baas': 'baas',
    'backend frameworks app servers': 'backendframeworks',
    'api development documentation': 'apidevelopment',
    'authentication identity management': 'auth',
    'database local storage': 'databases',
    'state management libraries': 'statemanagement',
    'data synchronization offline first tools': 'datasync',
    'push notifications messaging': 'pushnotifications',
    'file image media storage': 'filestorage',
    'unit testing frameworks': 'unittesting',
    'widget component testing': 'widgettesting',
    'integration end to end testing': 'e2etesting',
    'automated mobile testing': 'mobiletesting',
    'device os compatibility testing': 'compatibility',
    'cloud device farms real device testing': 'devicefarms',
    'ui automation visual regression testing': 'visualtesting',
    'performance memory battery profiling': 'profiling',
    'crash reporting error monitoring': 'crashreporting',
    'accessibility localization testing': 'accessibilitytesting',
    'app store play store management': 'storemanagement',
    'app performance production monitoring': 'monitoring',
    'feature flags remote configuration': 'featureflags',
    'a b testing experimentation': 'abtesting',
    'user feedback in app surveys': 'userfeedback',
    'deep linking app links': 'deeplinks',
    'attribution mobile marketing analytics': 'attribution',
    'app localization translation management': 'localization',
    'version control source code hosting': 'versioncontrol',
    'code review pull request management': 'codereview',
    'project issue tracking': 'issuetracking',
    'team communication collaboration': 'teamchat',
    'documentation knowledge management': 'documentation',
    'design handoff developer collaboration': 'designhandoff',
  },
  'appdev-ios': {
    'youtube channels': 'ytube',
    'courses': 'courses',
    'specific youtube playlists videos': 'ytubeplaylist',
    'podcasts': 'podcasts',
    'niches': 'nicheslist',
    'blogs magazines publications': 'blogs',
    'newsletters': 'newsletters',
    'learning references docs': 'references',
    'books e books': 'books',
    'job boards remote hybrid on site': 'jobboards',
    'internships entry jobs platforms': 'internships',
    'resume cv builders scanner ats checker': 'resumebuilders',
    'portfolio building platforms': 'portfolioplatforms',
    'interview prep': 'interviewprep',
    'open source contribution programs helper websites': 'opensource',
    'hackathons competitions challenges': 'hackathons',
    'freelance platforms': 'freelanceplatforms',
    'events meetups conferences summits expo': 'events',
    'linkedin groups': 'linkedingroups',
    'facebook groups': 'facebookgroups',
    'subreddits': 'subreddits',
    'discord servers': 'discordservers',
    'slack communities groups': 'slackcommunities',
    'online forums discussions communities': 'onlineforums',
    'x accounts communities': 'xaccounts',
    'platform to discover local events networking': 'localevents',
    'ides code editors': 'ide',
    'swift playgrounds online swift sandboxes': 'playgrounds',
    'ai coding assistants': 'aicoding',
    'package managers dependency management': 'packagemanagers',
    'project code generation tools': 'codegeneration',
    'build automation build systems': 'buildautomation',
    'ui ux design tools': 'uiuxtools',
    'wireframing interactive prototyping': 'wireframing',
    'design systems component libraries': 'designsystems',
    'icons illustrations asset libraries': 'iconlibraries',
    'color typography tools': 'colortypography',
    'app mockup screenshot generators': 'mockups',
    'design to code figma to swiftui tools': 'designtocode',
    'ui component libraries swiftui components': 'swiftuicomponents',
    'animation interaction libraries': 'animation',
    'camera photos media processing': 'cameramedia',
    'push notifications in app messaging': 'pushnotifications',
    'accessibility localization tools': 'accessibilitytools',
    'authentication social login sdks': 'authsdks',
    'backend as a service baas': 'baas',
    'backend frameworks server platforms': 'backendframeworks',
    'database cloud data storage': 'databases',
    'api development testing tools': 'apitesting',
    'api clients networking libraries': 'apiclients',
    'authentication authorization services': 'authservices',
    'file storage media delivery': 'filestorage',
    'real time data synchronization': 'realtimedata',
    'offline storage data persistence': 'offlinestorage',
    'unit testing ui testing frameworks': 'unittesting',
    'test automation tools': 'testautomation',
    'device farms cloud testing': 'devicefarms',
    'real device testing platforms': 'realdevicetesting',
    'beta testing tester distribution': 'betatesting',
    'accessibility testing': 'accessibilitytesting',
    'visual regression screenshot testing': 'visualtesting',
    'performance load testing': 'performancetesting',
    'debugging inspection tools': 'debugging',
    'memory cpu profiling': 'profiling',
    'crash reporting error monitoring': 'crashreporting',
    'static analysis linting': 'staticanalysis',
    'code formatting style enforcement': 'codeformatting',
    'code review quality analysis': 'codereview',
    'network traffic inspection': 'networkinspection',
    'app store connect publishing tools': 'appstoreconnect',
    'app store optimization aso': 'aso',
    'app store screenshot preview generators': 'screenshots',
    'app icon listing asset generators': 'appicons',
    'app review rating management': 'reviewmanagement',
    'app distribution alternative marketplaces': 'distribution',
    'ios simulators virtual devices': 'simulators',
    'device management device utilities': 'devicemanagement',
    'simulator control automation': 'simulatorcontrol',
    'screen recording demo capture': 'screenrecording',
    'log viewing system diagnostics': 'logviewing',
  },
  'appdev-android': {
    'youtube channels': 'ytube',
    'courses': 'courses',
    'specific youtube playlists videos': 'ytubeplaylists',
    'niches sub fields': 'nichesubfields',
    'podcasts': 'podcasts',
    'blogs magazines publications': 'blogs',
    'newsletters': 'newsletters',
    'learning references docs': 'references',
    'books e books': 'books',
    'job boards remote hybrid on site': 'jobboards',
    'internships entry jobs platforms': 'internships',
    'resume cv builders scanner ats checker': 'resumebuilders',
    'portfolio building platforms': 'portfolioplatforms',
    'open source contribution programs helper websites': 'opensource',
    'hackathons competitions challenges': 'hackathons',
    'interview prep': 'interviewprep',
    'freelance platforms': 'freelance',
    'other ways to monetization comming soon': 'monetization',
    'events meetups conferences': 'events',
    'facebook groups': 'facebookgroups',
    'linkedin groups': 'linkedingroups',
    'subreddits': 'subreddits',
    'discord servers': 'discordservers',
    'slack communities groups': 'slackcommunities',
    'online forums discussions communities': 'forums',
    'x accounts communities': 'xaccounts',
    'platform to discover local events networking': 'localevents',
    'ide development environment code editors': 'ide',
    'android sdk sdk manager command line tools': 'androidsdk',
    'android emulators virtual devices': 'emulators',
    'android device management adb utilities': 'adbtools',
    'gradle build tools build configuration': 'gradle',
    'kotlin java development tooling': 'kotlintooling',
    'kotlin libraries frameworks': 'kotlinlibraries',
    'java libraries frameworks for android': 'javalibraries',
    'jetpack compose declarative ui frameworks': 'compose',
    'android views xml ui development libraries': 'xmlui',
    'native c c development android ndk': 'ndk',
    'android app templates project scaffolding': 'apptemplates',
    'ui ux design software': 'uiuxtools',
    'wireframing interactive prototyping': 'wireframing',
    'mobile app design systems component libraries': 'designsystems',
    'material design android ui guidelines': 'materialdesign',
    'design to code figma to android tools': 'designtocode',
    'icon logo app branding design': 'appbranding',
    'jetpack compose ui component libraries': 'composecomponents',
    'android views xml widget libraries': 'xmlwidgets',
    'navigation routing libraries': 'navigation',
    'lists grids tables recyclerview utilities': 'listsgrids',
    'forms input fields validation libraries': 'forms',
    'image loading cropping transformation libraries': 'imageloading',
    'bottom sheets dialogs menus ui utilities': 'dialogs',
    'rich text markdown html rendering': 'richtext',
    'app architecture design pattern libraries': 'architecture',
    'dependency injection service locators': 'dependencyinjection',
    'state management ui state libraries': 'statemanagement',
    'reactive programming coroutines flow': 'coroutines',
    'lifecycle viewmodel utilities': 'lifecycle',
    'static analysis linting code quality': 'staticanalysis',
    'navigation architecture deep link routing': 'deeplinks',
    'local relational databases room sqlite alternatives': 'localdb',
    'key value storage preferences': 'keyvaluestorage',
    'datastore typed local settings': 'datastore',
    'file systems documents media storage': 'filestorage',
    'offline first data management': 'offlinefirst',
    'background work scheduled tasks': 'backgroundwork',
    'backend as a service baas': 'baas',
    'backend frameworks for mobile applications': 'backendframeworks',
    'rest api clients networking libraries': 'apiclients',
    'api testing request inspection': 'apitesting',
    'authentication oauth 2 0 openid connect': 'auth',
    'cloud storage file upload services': 'cloudstorage',
    'api design documentation mock servers': 'apidesign',
    'websocket real time communication': 'websockets',
    'unit testing frameworks': 'unittesting',
    'ui testing instrumentation testing': 'uitesting',
    'mocking fakes test data libraries': 'mocking',
    'api integration testing': 'integrationtesting',
    'android version device compatibility testing': 'compatibility',
    'beta testing tester distribution': 'betatesting',
    'jetpack compose testing tools': 'composetesting',
    'end to end automated app testing': 'e2etesting',
    'android debugging log inspection': 'debugging',
    'android studio profiler performance analysis': 'profiling',
    'database local storage inspection': 'dbinspection',
    'network traffic inspection debugging': 'networkinspection',
    'layout inspector ui debugging': 'layoutinspector',
    'memory leak detection heap analysis': 'memoryleaks',
    'developer menus in app debugging libraries': 'devmenus',
    'google play console publishing tools': 'playconsole',
    'alternative android app stores': 'altstores',
    'pre launch reports store quality checks': 'prelaunch',
    'app release tracking version availability': 'releasetracking',
    'localization store listing translation': 'localization',
    'apk aab hosting direct distribution': 'apkhosting',
    'app store screenshot promotional graphic generators': 'screenshots',
  },
  'webdev-withcode': {
    'youtube channels': 'ytube',
    'courses': 'courses',
    'specific youtube playlists videos': 'ytubeplaylist',
    'podcasts': 'podcasts',
    'niches sub fields': 'nichesubfields',
    'books e books': 'books',
    'newsletters': 'newsletters',
    'blogs magazines publications': 'blogs',
    'learn by playing games': 'learngames',
    'learning references docs': 'learningdocs',
    'job boards remote hybrid on site': 'jobboards',
    'internships entry jobs platforms': 'internships',
    'resume cv builders scanner ats checker': 'resumebuilders',
    'portfolio building platforms': 'portfolioplatforms',
    'interview prep': 'interviewprep',
    'open source contribution programs helper websites': 'opensource',
    'hackathons competitions challenges': 'hackathons',
    'freelance platforms': 'freelanceplatforms',
    'other ways of monetization coming soon': 'waysofmonetization',
    'events meetups conferences summits expo': 'events',
    'linkedin groups': 'linkedin',
    'facebook groups': 'facebook',
    'subreddits': 'subreddits',
    'discord servers': 'discordservers',
    'slack communities groups': 'slackcommunities',
    'online forums discussions communities': 'forums',
    'medium publications accounts': 'mediumpublications',
    'platform to discover local events networking': 'localevents',
    'x accounts communities': 'xaccounts',
    'code editors': 'codeeditors',
    'full ides': 'ides',
    'browser based ides cloud development environments': 'cloudides',
    'remote development environments': 'remotedev',
    'editor extensions essential plugins': 'editorextensions',
    'ai coding assistants': 'aicoding',
    'ai enabled code editors': 'aieditors',
    'ai app website builders': 'aibuilders',
    'ai code review refactoring': 'aicodereview',
    'ai documentation code explanation': 'aidocs',
    'frontend frameworks libraries': 'frontendframeworks',
    'meta frameworks full stack web frameworks': 'metaframeworks',
    'ui component libraries': 'uicomponents',
    'headless ui libraries': 'headlessui',
    'state management data fetching': 'statemanagement',
    'forms form validation': 'forms',
    'routing navigation': 'routing',
    'backend languages runtimes': 'backendlanguages',
    'backend frameworks': 'backendframeworks',
    'api frameworks development': 'apiframeworks',
    'authentication authorization libraries': 'authlibraries',
    'background jobs task queues': 'taskqueues',
    'real time communication websockets': 'websockets',
    'css frameworks': 'cssframeworks',
    'utility first css': 'utilitycss',
    'css preprocessors postprocessors': 'cssprocessors',
    'css in js styling libraries': 'cssinjs',
    'design tokens theme management': 'designtokens',
    'icon libraries web fonts': 'iconlibraries',
    'ui ux design tools': 'uiuxtools',
    'wireframing prototyping': 'wireframing',
    'design systems handoff': 'designsystems',
    'website mockup landing page builders': 'mockupbuilders',
    'user flow journey mapping': 'userflows',
    'relational databases': 'relationaldb',
    'nosql document databases': 'nosqldb',
    'database guis query clients': 'dbclients',
    'orms database abstraction': 'orms',
    'database schema migration tools': 'dbmigrations',
    'hosted databases backend as a service': 'hosteddb',
    'caching in memory data stores': 'caching',
    'version control systems': 'versioncontrol',
    'git hosting code repositories': 'githosting',
    'git gui clients': 'gitguis',
    'code review pull request workflows': 'codereview',
    'merge conflict resolution': 'mergeconflicts',
    'collaborative coding pair programming': 'paircoding',
    'api clients request testing': 'apiclients',
    'api design specification': 'apidesign',
    'api mocking simulation': 'apimocking',
    'api documentation portals': 'apidocs',
    'graphql development tools': 'graphql',
    'webhook testing inspection': 'webhooks',
    'unit integration testing': 'unittesting',
    'end to end testing': 'e2etesting',
    'component visual regression testing': 'visualtesting',
    'test coverage test data': 'testcoverage',
    'static analysis code quality': 'staticanalysis',
    'accessibility testing': 'accessibility',
    'cross device browser compatibility testing': 'browsertesting',
    'static website hosting': 'statichosting',
    'frontend full stack app hosting': 'apphosting',
    'cloud platforms infrastructure': 'cloudplatforms',
    'serverless edge computing': 'serverless',
    'containers local development environments': 'containers',
    'ci cd deployment automation': 'cicd',
    'domain dns ssl tls management': 'dnsssl',
    'json yaml xml data format utilities': 'dataformats',
    'regex encoding decoding tools': 'regextools',
    'timestamp uuid hash generators': 'generators',
    'color gradient shadow generators': 'colorgenerators',
    'placeholder content mock data generators': 'mockdata',
    'image icon illustration libraries': 'imagelibraries',
    'browser extensions for developers': 'devextensions',
  },
  gaming: {
    'esports game directories': 'esportsdirectories',
    'game specific competitive ecosystem directories': 'ecosystemdirectories',
    'professional esports league directories': 'leaguedirectories',
    'official game esports portals': 'officialportals',
    'amateur to professional pathway resources': 'propathway',
    'player statistics match history trackers': 'statstrackers',
    'global regional leaderboards': 'leaderboards',
    'competitive rankings rating trackers': 'ratingtrackers',
    'match performance analytics': 'matchanalytics',
    'game specific stat trackers': 'gamestattrackers',
    'aim trainers': 'aimtrainers',
    'mechanical skill practice tools': 'skillpractice',
    'game specific training applications': 'trainingapps',
    'crosshair sensitivity calculators': 'crosshaircalc',
    'replay analysis platforms': 'replayanalysis',
    'match demo replay viewers': 'replayviewers',
    'vod review annotation tools': 'vodreview',
    'tactical analysis map review': 'tacticalanalysis',
    'looking for group lfg platforms': 'lfgplatforms',
    'scrim practice match marketplaces': 'scrims',
    'team recruitment tryout listings': 'tryouts',
    'amateur team formation tools': 'teamformation',
    'roster management availability scheduling': 'rostermanagement',
    'online esports coaching platforms': 'coachingplatforms',
    'game specific coaching marketplaces': 'coachingmarketplaces',
    'training schedules goal tracking': 'trainingschedules',
    'player development feedback tools': 'playerdevelopment',
    'esports tournament directories': 'tournamentdirectories',
    'upcoming competition calendars': 'competitioncalendars',
    'online tournament discovery': 'tournamentdiscovery',
    'open qualifiers grassroots leagues': 'openqualifiers',
    'tournament registration platforms': 'tournamentregistration',
    'bracket generators tournament organizers': 'bracketgenerators',
    'round robin league management': 'roundrobin',
    'match scheduling score reporting': 'matchscheduling',
    'end to end tournament management systems': 'tournamentsystems',
    'league and season management': 'seasonmanagement',
    'team and player registration databases': 'registrationdatabases',
    'rulebooks eligibility and competition compliance': 'rulebooks',
    'team communication and task management': 'teamcommunication',
    'esports organization directories and databases': 'orgdirectories',
    'tournament databases and historical results': 'tournamentdatabases',
    'prize money and player achievement databases': 'prizemoney',
    'competitive rankings and team histories': 'teamhistories',
    'gaming livestreaming platforms': 'streamingplatform',
    'mobile game streaming platforms': 'mobilestreaming',
    'indian and international streaming ecosystems': 'streamingecosystems',
    'livestreaming and recording software': 'streamingsoftware',
    'screen and gameplay capture': 'gameplaycapture',
    'capture cards and broadcast hardware': 'capturecards',
    'stream scene management': 'scenemanagement',
    'stream overlays and layouts': 'streamoverlays',
    'stream graphics and scene assets': 'streamgraphics',
    'gameplay video editors': 'videoeditors',
    'automatic highlight and clip generators': 'clipgenerators',
    'long video to short video repurposing': 'repurposing',
    'vertical video and shorts reels editing': 'verticalvideo',
  },
  va: {
    'youtube channels': 'ytube',
    'courses': 'courses',
    'specific youtube playlists videos': 'ytubeplaylist',
    'podcasts': 'podcasts',
    'niches specilizations': 'niches',
    'experts to follow': 'experts',
    'job boards remote hybrid on site': 'jobboards',
    'internships entry jobs platforms': 'internships',
    'find recenlty funded startups launch directories': 'fundedstartups',
    'portfolio building platform': 'portfolioplatforms',
    'finding acquiring client comming soon': 'findingclients',
    'freelance platforms': 'freelanceplatforms',
    'other ways to monetization comming soon': 'waysofmonetization',
    'freelance services you can provide': 'freelanceservices',
    'facebook groups': 'facebookgroups',
    'linkedin groups': 'linkedingroups',
    'subreddits': 'subreddits',
    'x accounts communities': 'xaccounts',
    'discord servers': 'discordservers',
    'platform to discover local events networking': 'localevents',
    'administrative task management tools': 'admintasks',
    'executive assistant workflow tools': 'execworkflow',
    'travel planning and itinerary management tools': 'travelplanning',
    'expense and reimbursement tracking tools': 'reimbursement',
    'contact and address book management tools': 'contactbooks',
    'personal errands and concierge management tools': 'concierge',
    'document and records management tools': 'recordsmanagement',
    'executive briefing and meeting preparation tools': 'execbriefing',
    'travel booking and reservation resources': 'travelbooking',
    'delegation and personal task coordination tools': 'delegation',
    'invoice generation tools': 'invoicegeneration',
    'online payment collection platforms': 'paymentcollection',
    'expense tracking tools': 'expensetracking',
    'bookkeeping software': 'bookkeeping',
    'freelance income and expense management tools': 'freelanceincome',
    'recurring billing and retainer payment tools': 'recurringbilling',
    'financial reporting and cash flow tools': 'financialreporting',
    'payment reminder and overdue invoice tools': 'paymentreminders',
    'international payment platforms': 'intlpayments',
    'india focused invoicing payment and gst resources': 'indiagst',
    'calendar management tools': 'calendarmanagement',
    'appointment scheduling software': 'appointmentscheduling',
    'meeting booking pages': 'bookingpages',
    'availability and time slot management tools': 'availability',
    'international time zone converters': 'timezones',
    'meeting reminders and confirmation tools': 'meetingreminders',
    'calendar synchronization tools': 'calendarsync',
    'meeting agenda and preparation tools': 'meetingagenda',
    'meeting room and resource booking tools': 'roombooking',
    'executive calendar management resources': 'execcalendar',
    'project management platforms': 'projectmanagement',
    'task and to do list applications': 'todolists',
    'kanban boards': 'kanban',
    'project planning and scheduling tools': 'projectplanning',
    'workflow automation tools': 'workflowautomation',
    'recurring task management tools': 'recurringtasks',
    'team collaboration and task assignment tools': 'teamcollab',
    'project tracking and status reporting tools': 'projecttracking',
    'work request and task intake tools': 'taskintake',
    'multi client workload management tools': 'multiclient',
    'online office suites': 'officesuites',
    'word processors and document editors': 'wordprocessors',
    'spreadsheet applications': 'spreadsheets',
    'presentation creation tools': 'presentations',
    'pdf readers editors and converters': 'pdftools',
    'document formatting tools': 'docformatting',
    'spreadsheet templates and formula resources': 'spreadsheettemplates',
    'presentation templates': 'presentationtemplates',
    'document collaboration and version history tools': 'doccollab',
    'office productivity add ons': 'officeaddons',
    'note taking applications': 'notetaking',
    'digital notebooks': 'notebooks',
    'knowledge base platforms': 'knowledgebase',
    'wiki and documentation tools': 'wikitools',
    'sop documentation tools': 'sopdocs',
    'meeting notes and action item management': 'meetingnotes',
    'bookmark and web clipping tools': 'bookmarking',
    'research organization tools': 'researchorg',
    'personal knowledge management systems': 'pkm',
    'client specific knowledge repositories': 'clientrepos',
    'web research tools': 'webresearch',
    'online research databases': 'researchdatabases',
    'data entry and data collection tools': 'dataentry',
    'spreadsheet data cleaning tools': 'datacleaning',
    'web scraping tools': 'webscraping',
    'no code data extraction tools': 'nocodeextraction',
    'online form and survey tools': 'formstools',
    'database and record management platforms': 'databases',
    'customer support platforms': 'supportplatforms',
    'helpdesk ticketing software': 'helpdesk',
    'live chat tools': 'livechat',
    'chatbot builders': 'chatbots',
    'shared customer support inboxes': 'sharedinboxes',
    'customer service knowledge bases': 'supportkb',
    'faq and help center builders': 'helpcenters',
    'customer feedback and satisfaction surveys': 'feedbacksurveys',
    'general purpose ai assistants': 'aiassistants',
    'ai agents for administrative tasks': 'aiadminagents',
    'workflow automation platforms': 'automationplatforms',
    'no code and low code automation tools': 'nocodeautomation',
    'ai powered task automation': 'aitaskautomation',
    'ai email and calendar assistants': 'aiemailcalendar',
    'ai meeting assistants': 'aimeetings',
    'ai research assistants': 'airesearch',
    'ai writing assistants': 'aiwriting',
    'grammar and spelling checkers': 'grammarcheckers',
    'proofreading and editing tools': 'proofreading',
    'paraphrasing and rewriting tools': 'paraphrasing',
    'summarization tools': 'summarization',
    'translation tools': 'translation',
    'tone and readability checkers': 'readability',
    'content repurposing tools': 'repurposing',
    'social media management platforms': 'smmtools',
    'social media scheduling tools': 'smscheduling',
    'multi platform publishing tools': 'multipublishing',
    'social inbox and engagement management': 'socialinbox',
    'social media analytics tools': 'smanalytics',
    'content calendar tools': 'contentcalendar',
    'social media post planning tools': 'postplanning',
    'hashtag and keyword research tools': 'keywordtools',
    'graphic design tools': 'graphicdesign',
    'social media graphic creators': 'socialgraphics',
    'brand kit and visual identity tools': 'brandkits',
    'presentation design tools': 'presentationdesign',
    'infographic creators': 'infographics',
    'image editing tools': 'imageediting',
    'thumbnail and banner design tools': 'thumbnails',
    'real estate virtual assistant tools': 'realestateva',
    'e commerce virtual assistant tools': 'ecommerceva',
    'podcast virtual assistant tools': 'podcastva',
    'youtube and creator assistant tools': 'youtubeva',
    'pinterest virtual assistant tools': 'pinterestva',
    'social media virtual assistant tools': 'socialva',
    'executive and personal assistant toolkits': 'execva',
    'bookkeeping virtual assistant tools': 'bookkeepingva',
    'medical and healthcare administrative support tools': 'medicalva',
    'legal virtual assistant tools': 'legalva',
    'recruitment and hr assistant tools': 'hrva',
    'travel planning and concierge va tools': 'travelva',
    'online course and membership administration tools': 'courseadminva',
    'crm and sales support va tools': 'crmva',
    'property management assistant tools': 'propertyva',
  },
  podcasting: {
    'youtube channels': 'yutbe',
    'courses': 'courses',
    'specific youtube playlists videos': 'yutbeplaylist',
    'podcasts about podcasting': 'podcasts',
    'newsletters': 'newsletters',
    'microphones for podcasting': 'microphones',
    'usb and xlr microphones': 'usbxlr',
    'microphone arms stands and accessories': 'micaccessories',
    'acoustic treatment and soundproofing': 'acoustics',
    'audio recording software': 'audiorecording',
    'digital audio workstations daws': 'daws',
    'multitrack recording tools': 'multitrack',
    'voice recording applications': 'voicerecording',
    'remote audio interview recording': 'remoteaudio',
    'remote video interview recording': 'remotevideo',
    'separate track recording for guests': 'separatetrack',
    'browser based podcast recording': 'browserrecording',
    'video podcast recording software': 'videopodcast',
    'multicamera podcast recording': 'multicamera',
    'webcam and camera recording tools': 'webcamtools',
    'video podcast studio platforms': 'videostudio',
    'remote video production': 'remotevideoproduction',
    'audio editing software': 'audiotools',
    'noise reduction and cleanup': 'noisereduction',
    'voice enhancement and restoration': 'voiceenhancement',
    'equalization compression and limiting': 'eqcompression',
    'professional video editing software': 'editing',
    'browser based video editors': 'browsereditors',
    'audio video synchronization': 'avsync',
    'royalty free music libraries': 'stockmusic',
    'podcast intro and outro music': 'introoutro',
    'background music libraries': 'bgmusic',
    'sound effects libraries': 'soundeffects',
    'podcast hosting platforms': 'hosting',
    'rss feed creation and management': 'rssfeed',
    'podcast feed validation': 'feedvalidation',
    'episode publishing and scheduling': 'publishing',
    'apple podcasts distribution': 'applepodcasts',
    'spotify podcast distribution': 'spotify',
    'youtube and youtube music distribution': 'youtubemusic',
    'amazon music podcast distribution': 'amazonmusic',
    'podcast directory submission tools': 'directorysubmission',
    'podcast availability and listing management': 'listingmanagement',
    'podcast website builders': 'websitebuilders',
    'podcast specific website templates': 'websitetemplates',
    'embedded podcast players': 'embeddedplayers',
    'episode landing pages': 'landingpages',
    'automatic podcast clip generators': 'clipgenerators',
    'short form video creation': 'shortformvideo',
    'vertical video conversion': 'verticalvideo',
    'highlight and quote extraction': 'highlights',
    'automatic subtitle styling': 'subtitlestyling',
    'podcast guest discovery': 'guestdiscovery',
    'guest booking marketplaces': 'guestbooking',
    'interview scheduling': 'interviewscheduling',
    'guest application forms': 'guestforms',
  },
  photography: {
    'youtube channels': 'yutbe',
    'courses': 'courses',
    'specific youtube playlists videos': 'yurbeplaylist',
    'books e book': 'books',
    'podcasts interviews': 'podcasts',
    'niches specializations': 'niches',
    'newsletters': 'newsletters',
    'portfolio building platforms': 'portfoliobuilding',
    'job boards': 'jobboards',
    'employers of photographers': 'employers',
    'freelance platforms': 'freelance',
    'other ways of monetization': 'waysofmonetization',
    'events meetups conferences': 'events',
    'subreddits': 'subreddits',
    'facebook groups': 'facebookgroups',
    'linkedin groups': 'linkedingroups',
    'x accounts communities': 'xaccounts',
    'discord servers': 'discordservers',
    'online forums discussions communities': 'forums',
    'platform to discover local events networking': 'localevents',
    'camera and lens comparison tools': 'cameracompare',
    'camera and lens compatibility checkers': 'compatibility',
    'camera gear databases and specification tools': 'geardatabases',
    'lens comparison and field of view tools': 'lenscompare',
    'camera sensor and crop factor calculators': 'cropfactor',
    'lighting diagram and setup design tools': 'lightingdiagrams',
    'strobe and flash exposure calculators': 'flashcalculators',
    'inverse square law calculators': 'inversesquare',
    'light meter and exposure planning tools': 'lightmeters',
    'color temperature and white balance tools': 'whitebalance',
    'photo culling and selection software': 'culling',
    'photo catalog and library management': 'cataloging',
    'image backup and synchronization tools': 'backup',
    'photo storage and archive management': 'archiving',
    'manual camera and professional capture apps': 'cameraapps',
    'mobile raw photography apps': 'rawapps',
    'mobile photo organization and backup': 'mobilebackup',
    'photography location discovery databases': 'locationdatabases',
    'location scouting and bookmarking tools': 'locationscouting',
    'sun position and golden hour calculators': 'goldenhour',
    'weather forecasting for photography shoots': 'weather',
    'client proofing galleries': 'proofing',
    'online photo selection and favorites': 'photoselection',
    'high resolution photo delivery': 'photodelivery',
    'digital image delivery and file transfer tools': 'filetransfer',
  },
  importexport: {
    'youtube channel': 'ytube',
    'specific youtube playlists videos': 'ytubeplaylists',
    'podcasts interview': 'podcasts',
    'key terms abbreviations glossary': 'glossary',
    'product categories': 'productcategories',
    'blogs magazines publications news platforms': 'blogs',
    'incoterms': 'incoterms',
    'global import export trade data statistics': 'globaltradedata',
    'india import export trade data statistics': 'indiatradedata',
    'u s import export trade statistics': 'ustradedata',
    'paid commercial trade intelligence platforms': 'tradeintelligence',
    'import document required': 'importdocs',
    'export documents required': 'exportdocs',
    'sector specific approvals': 'sectorapprovals',
    'certification bodies': 'certificationbodies',
    'international buyer importer directories': 'buyerdirectories',
    'buyer verification background checks': 'buyerverification',
    'buyer contact business email discovery tools': 'buyercontacts',
    'international distributor agent discovery': 'distributors',
    'global supplier manufacturer directories': 'globalsuppliers',
    'domestic manufacturers supplier directories': 'domesticsuppliers',
    'product sourcing procurement platforms': 'sourcing',
    'supplier verification business background checks': 'supplierverification',
    'factory manufacturer verification': 'factoryaudit',
    'global b2b wholesale marketplaces': 'globalb2b',
    'domestic b2b marketplaces': 'domesticb2b',
    'international freight forwarder discovery': 'freightforwarders',
    'ocean freight container shipping': 'oceanfreight',
    'air freight booking rate comparison': 'airfreight',
    'international courier express shipping': 'courier',
    'domestic transportation cargo services': 'domesticcargo',
    'container booking shipping line platforms': 'containerbooking',
    'major export import ports': 'ports',
    'customs house agents cha customs brokers': 'customsbrokers',
    'pre shipment inspection services': 'preshipment',
    'product testing laboratory certification': 'labtesting',
    'quality inspection supplier audit services': 'qualityinspection',
    'cross border payment platforms international business payment platforms': 'crossborderpayments',
    'trade finance banks': 'tradefinancebanks',
    'payment method comparison matrix': 'paymentmethods',
    'trade finance platforms': 'tradefinance',
    'important foreign embassies high commissions': 'embassies',
    'important government websites import export related': 'govwebsites',
    'export promotion councils': 'promotioncouncils',
    'major trade associations': 'tradeassociations',
    'international shipment container tracking': 'shipmenttracking',
    'air cargo tracking international domestic': 'aircargotracking',
    'inventory stock management': 'inventory',
    'warehouse management systems': 'warehousing',
    'major domestic trade fairs expo exhibitions': 'domestictradefairs',
    'major global trade exhibitions': 'globaltradefairs',
    'subreddits': 'subreddits',
    'facebook groups': 'facebookgroups',
    'platform to discover local events networking': 'localevents',
  },
  trading: {
    'youtube channels': 'ytube',
    'courses': 'courses',
    'specific youtube playlists videos': 'ytubeplaylists',
    'books e books': 'books',
    'podcasts interviews': 'podcasts',
    'blogs magazines publications': 'blogs',
    'newsletters': 'newsletters',
    'all brokers discount full service': 'brokers',
    'charting platforms': 'charting',
    'screeners stock analysis': 'screeners',
    'options analytics tools strategy builders': 'optionstools',
    'algo trading platforms': 'algotrading',
    'paper trading platforms': 'papertrading',
    'mutual funds investment platforms': 'mutualfunds',
    'economic calendar': 'economiccalendar',
    'corporate earnings calendar': 'earningscalendar',
    'bulk block deal trackers': 'bulkdeals',
    'fii dii data trackers': 'fiidii',
    'ipo information resources': 'ipo',
    'dividend information resources': 'dividends',
    'fd opening platforms aggregators banks nbfc': 'fixeddeposits',
    'thematic and model based investing platforms': 'thematicinvesting',
    'wealth management platforms': 'wealthmanagement',
    'instruments to invest or trade': 'instruments',
    'key terms abbreviations glossary rich text page': 'glossary',
    'key terms abbreviations glossary': 'glossary',
    'chrome extensions': 'chromeextensions',
    'stock exchanges': 'stockexchanges',
    'ted talks': 'tedtalks',
    'movies documentaries series': 'movies',
    'events meetups conferences summits expo': 'events',
    'subreddits': 'subreddits',
    'facebook groups': 'facebookgroups',
    'linkedin groups': 'linkedingroups',
    'discord servers': 'discordservers',
    'platform to discover local events networking': 'localevents',
  },
  dropshipping: {
    'third party fulfilment providers 3pl': 'thirdpartylogistics',
    'youtube channels': 'yutbe',
    'courses': 'courses',
    'specific youtube playlists video': 'ytubeplaylist',
    'podcasts': 'podcasts',
    'books e books on e com business marketing': 'books',
    'newsletter': 'newsletters',
    'product discovery and trending product tools': 'productdiscovery',
    'best selling product competitor product research': 'competitorproducts',
    'google trends and search demand discovery': 'trenddiscovery',
    'keyword demand and customer problem research': 'keywordresearch',
    'product validation surveys and pre launch testing': 'productvalidation',
    'open source ecommerce platforms': 'opensourceecom',
    'ai ecommerce store builders': 'aistorebuilders',
    'domains dns and domain registration': 'domains',
    'website hosting cloud hosting and deployment': 'hosting',
    'payment gateway integration': 'paymentgateways',
    'online customizable logo makers': 'logomakers',
    'dropshipping suppliers supplier directories': 'suppliers',
    'b2b wholesale marketplaces': 'wholesale',
    'international dropshipping supplier networks': 'intlsuppliers',
    'supplier verification and business due diligence': 'supplierverification',
    'private label and white label sourcing': 'privatelabel',
    'print on demand suppliers product catalogs': 'printondemand',
    'background remover free paid': 'backgroundremover',
    'photo editing tools software': 'photoediting',
    'image upscaling sharpening enhancement': 'imageupscaling',
    'professional photo editing software': 'prophotoediting',
    'photo resizer': 'photoresizer',
    'ecommerce themes store templates': 'storethemes',
    'product page landing page builders': 'landingpages',
    'product description copywriting tools': 'productcopy',
    'store speed performance optimization': 'storespeed',
    'localization multilingual storefronts currency display': 'localization',
    'meta ads facebook instagram': 'metaads',
    'tiktok ads': 'tiktokads',
    'google ads shopping campaigns': 'googleads',
    'pinterest advertising': 'pinterestads',
    'youtube advertising': 'youtubeads',
    'other international social media ad platforms': 'intlads',
    'ad tracking pixels and conversion apis': 'adtracking',
    'advertising campaign management optimization': 'campaignmanagement',
    'keyword research demand tools': 'seokeywords',
    'all in one seo platforms': 'seoplatforms',
    'full seo audit tools seo checker seo analyzer': 'seoaudit',
    'technical seo tools': 'technicalseo',
    'ai search visibility aeo geo tools': 'aeotools',
    'serp tracking tools search engine rank tracking': 'serptracking',
    'social media scheduling publishing tools': 'socialscheduling',
    'social media competitor analysis tools': 'socialanalysis',
    'social listening monitoring tools': 'sociallistening',
    'social media analytics platforms': 'socialanalytics',
    'influencer discovery search platforms': 'influencers',
    'ugc user generated content collection management': 'ugctools',
    'email marketing campaigns platforms': 'emailplatforms',
    'email design builder tools no code drag drop': 'emailbuilders',
    'email design inspiration collection': 'emailinspiration',
    'email crm customer data tools': 'emailcrm',
    'sms marketing platforms': 'smsmarketing',
    'whatsapp business marketing and automation': 'whatsappmarketing',
    'abandoned cart checkout recovery': 'cartrecovery',
    'graphic design creative suites': 'graphicdesign',
    'social media design tools': 'socialdesign',
    'photo editing background removal tools': 'photobgremoval',
    'infographic data visualization design tools': 'infographics',
    'video editing tools lite': 'videoediting',
    'short form video reels creation tools': 'shortform',
    'animation motion graphics tools': 'motiongraphics',
    'thumbnail ad creative design tools': 'adcreatives',
    'chatgpt plugins': 'chatgptplugins',
    'mcp servers': 'mcpservers',
    'image gen ai tools': 'imagegen',
    'ai video gen tools': 'aivideo',
    'no code ai workflow automation tools': 'aiautomation',
    'logistics aggregators': 'logistics',
    'international logistics': 'intllogistics',
    'order management order processing': 'ordermanagement',
    'shipment tracking delivery notifications': 'shipmenttracking',
    'return shipping reverse logistics': 'returns',
    'helpdesk and customer support ticketing': 'helpdesk',
    'live chat and website chat widgets': 'livechat',
    'whatsapp customer support and shared inboxes': 'whatsappsupport',
    'ai chatbots and automated customer assistance': 'chatbots',
    'review monitoring and reputation management': 'reviews',
    'ecommerce analytics platforms': 'ecomanalytics',
    'website analytics and visitor behavior': 'webanalytics',
    'customer journey session recording and heatmaps': 'heatmaps',
    'advertising pixel conversion tracking': 'conversiontracking',
    'events meetups conferences summits expo': 'events',
    'facebook groups': 'facebookgroups',
    'linkedin groups': 'linkedingroups',
    'discord servers': 'discordservers',
    'subreddits': 'subreddits',
    'online forums discussions communities': 'forums',
    'x accounts communities': 'xaccounts',
    'platform to discover local events networking': 'localevents',
  },
  entrepreneurship: {
    'youtube channels': 'ytube',
    'courses': 'courses',
    'specific youtube playlists videos': 'ytubeplaylists',
    'books ebooks': 'books',
    'podcasts interviews video audio': 'podcasts',
    'blogs magazines publications': 'blogs',
    'newsletters': 'newsletters',
    'mentorship platforms find a mentor advisory': 'mentorship',
    'business idea generator': 'ideageneration',
    'search trend discovery tools': 'trenddiscovery',
    'business name generator': 'namegenerators',
    'form market survey tools': 'surveytools',
    'industry research report data platforms': 'industryresearch',
    'keyword demand research tool': 'keywordresearch',
    'competitor research spy benchmarking tools': 'competitorresearch',
    'problem discovery customer review pain points competitor weaknesses': 'problemdiscovery',
    'existing or recent startups business model discovery platforms': 'startupdiscovery',
    'failed closed business directories startup gravyards': 'failedstartups',
    'fellowship for entrepreneurs': 'fellowships',
    'incubators': 'incubators',
    'accelerators': 'accelerators',
    'vc firms': 'vcfirms',
    'individual angels founders investors': 'angels',
    'angel investors vc investors database platforms': 'investordatabases',
    'grants non dilutive funding': 'grants',
    'startup investment funding news': 'fundingnews',
    'online logo brand design tools': 'logodesign',
    'ux ui wireframing prototyping tools': 'wireframing',
    'product planning roadmapping features prioritization': 'productplanning',
    'competitor tech product analysis tools': 'techanalysis',
    'no code low code website mobile app builder': 'nocodebuilders',
    'landing page builders': 'landingpages',
    'ecommerce website builders': 'ecommercebuilders',
    'payment gateways payment processing': 'paymentgateways',
    'physical product design cad': 'cadtools',
    'waitlist tools': 'waitlists',
    'product launch platforms': 'launchplatforms',
    'submit to publications magazines': 'pubsubmissions',
    'affiliate partner launch programs': 'affiliateprograms',
    'referral ambassador programs': 'referralprograms',
    'pr distribution press release services': 'prdistribution',
    'beta testing early adopter recruitment': 'betatesting',
    'app launch app stores app store optimizations': 'appstores',
    'marketplace listing product distribution': 'marketplaces',
    'subreddit to launch your product': 'launchsubreddits',
    'seo aeo geo local seo technical seo tools': 'seotools',
    'publication to get featured in': 'getfeatured',
    'all social media platforms to create content': 'socialplatforms',
    'social media content scheduling publishing tools': 'socialscheduling',
    'social media competitor analysis tools': 'socialanalysis',
    'influencer discovery search outreach platforms': 'influencers',
    'email marketing campaigns platforms': 'emailmarketing',
    'lead capture lead generation tools': 'leadgeneration',
    'ugc user generated content tools': 'ugctools',
    'customer relationship management crm': 'crm',
    'graphic design visual content creation tools': 'graphicdesign',
    'project management platforms': 'projectmanagement',
    'team communication collaboration tools': 'teamcommunication',
    'mind mapping whiteboard brainstorm collaborate tools': 'whiteboards',
    'documentation knowledge sharing platforms': 'documentation',
    'file storage cloud collaboration tools': 'filestorage',
    'no code database table platforms': 'nocodedatabases',
    'workflow automation integration tools': 'automation',
    'customer support and helpdesk systems': 'helpdesk',
    'hiring platforms job boards remote hybrid on site': 'hiringplatforms',
    'internships platforms entry level jobs hiring platforms': 'internships',
    'freelancer hiring platforms': 'freelancerhiring',
    'co founder matching platform find a co founder': 'cofounders',
    'compensation benchmarking salary research': 'compensation',
    'global hr tools': 'hrtools',
    'applicant tracking hiring software': 'ats',
    'video interviewing platforms live remote interviews': 'videointerviews',
    'commercial co working spaces': 'coworking',
    'startup incubators innovation hubs with workspace facilities': 'innovationhubs',
    'co working space discovery booking platforms': 'coworkingbooking',
    'government backed state startup hubs': 'govhubs',
    'coworking cafes laptop friendly work locations': 'workcafes',
    'events meetups conferences summits expo': 'events',
    'subreddits': 'subreddits',
    'facebook groups': 'facebookgroups',
    'linkedin groups': 'linkedingroups',
    'discord servers': 'discordservers',
    'slack communities groups': 'slackcommunities',
    'platform to discover local events networking': 'localevents',
    'online offline communities': 'communities',
    'medium publications accounts to follow': 'medium',
    'x accounts communities': 'xaccounts',
    'instagram pages accounts to follow': 'instagram',
    'substack accounts publications': 'substack',
    'linkedin accounts pages to follow': 'linkedinaccounts',
  },
  gamedev: {
    'youtube channels': 'ytube',
    'courses': 'courses',
    'specific youtube playlists videos': 'ytubeplaylists',
    'podcast': 'podcasts',
    'books e books': 'books',
    'newsletters': 'newsletters',
    'job boards remote hybrid on site': 'jobboards',
    'internships entry jobs platforms': 'internships',
    'resume cv builders scanner ats checker': 'resumebuilders',
    'portfolio building platforms': 'portfoliobuilding',
    'interview prep': 'interviewprep',
    'freelance platforms': 'freelanceplatforms',
    'other ways of monetization': 'monetization',
    'facebook groups': 'facebookgroups',
    'linkedin groups': 'linkedingroups',
    'subreddits': 'subreddits',
    'discord servers': 'discordservers',
    'slack communities groups': 'slackcommunities',
    'x accounts communities': 'xaccounts',
    'platform to discover local events networking': 'localevents',
    '2d game engines': 'engines2d',
    '3d game engines': 'engines3d',
    'open source game engines': 'opensourceengines',
    'browser based game engines': 'browserengines',
    'visual scripting environments': 'visualscripting',
    'ides code editors': 'ides',
    'game development sdks frameworks': 'gamesdks',
    'programming language toolchains': 'toolchains',
    'debugging code inspection': 'debugging',
    'api documentation code reference': 'apidocs',
    'git clients gui tools': 'gitclients',
    'git hosting code repositories': 'githosting',
    'game design document gdd tools': 'gddtools',
    'game design systems modeling': 'systemsmodeling',
    'mechanics balance design': 'mechanicsdesign',
    'narrative design story planning': 'narrativedesign',
    'dialogue branching narrative editors': 'dialogueeditors',
    'quest mission design': 'questdesign',
    'rapid game prototyping': 'rapidprototyping',
    '2d game prototyping': 'prototyping2d',
    '3d game prototyping': 'prototyping3d',
    'visual scripting node based logic': 'nodelogic',
    'interactive prototypes': 'interactiveprototypes',
    'physics gameplay experimentation': 'physicsexperiments',
    '2d drawing digital painting': 'digitalpainting',
    'pixel art sprite creation': 'pixelart',
    'vector graphics ui illustration': 'vectorgraphics',
    '3d modeling sculpting': 'modeling3d',
    'texturing material authoring': 'texturing',
    '2d animation': 'animation2d',
    '3d character animation': 'animation3d',
    'rigging skinning': 'rigging',
    'motion capture retargeting': 'mocap',
    'procedural animation': 'proceduralanimation',
    'facial animation lip sync': 'lipsync',
    'character creation customization': 'charactercreation',
    '2d level editors': 'leveleditors2d',
    '3d level environment editors': 'leveleditors3d',
    'world building scene layout': 'worldbuilding',
    'terrain generation': 'terrain',
    'procedural content generation pcg': 'pcg',
    'dungeon map room generators': 'mapgenerators',
    'sound effects creation editing': 'soundeffects',
    'music composition production': 'musiccomposition',
    'audio middleware wwise fmod': 'audiomiddleware',
    'in engine audio implementation': 'engineaudio',
    'procedural adaptive music': 'adaptivemusic',
    'voice recording dialogue editing': 'voicerecording',
    'engine plugins extensions': 'engineplugins',
    'reusable code libraries components': 'codelibraries',
    'ui kits templates starter assets': 'uikits',
    'free open source game assets': 'freeassets',
    'game development utility tools': 'utilitytools',
  },
  cybersecurity: {
    'youtube channels': 'ytube',
    'courses': 'courses',
    'specific youtube playlists videos': 'ytubeplaylists',
    'books e books': 'books',
    'podcasts': 'podcasts',
    'newsletters': 'newsletters',
    'blogs magazines publications': 'blogs',
    'job boards remote hybrid on site': 'jobboards',
    'internships entry jobs platforms': 'internships',
    'resume cv builders scanner ats checker': 'resumebuilders',
    'portfolio building platforms': 'portfoliobuilding',
    'interview prep': 'interviewprep',
    'open source contribution programs helper websites': 'opensource',
    'hackathons competitions challenges': 'hackathons',
    'freelance platforms': 'freelanceplatforms',
    'events meetups conferences summits': 'events',
    'facebook groups': 'facebookgroups',
    'linkedin groups': 'linkedingroups',
    'subreddits': 'subreddits',
    'discord servers': 'discordservers',
    'slack communities groups': 'slackcommunities',
    'x accounts communities': 'xaccounts',
    'online forums discussions communities': 'forums',
    'platform to discover local events networking': 'localevents',
    'osint tools': 'osint',
    'domain dns reconnaissance': 'dnsrecon',
    'subdomain discovery': 'subdomains',
    'ip address network intelligence': 'ipintel',
    'internet exposed asset search': 'assetsearch',
    'website technology fingerprinting': 'fingerprinting',
    'vulnerability scanners': 'vulnscanners',
    'vulnerability databases lookup': 'vulndatabases',
    'security configuration assessment': 'configassessment',
    'patch vulnerability prioritization': 'patchprioritization',
    'security audit assessment tools': 'securityaudit',
    'network scanning discovery': 'networkscanning',
    'packet capture protocol analysis': 'packetcapture',
    'network traffic monitoring': 'trafficmonitoring',
    'network intrusion detection prevention': 'ids',
    'firewall testing management': 'firewalls',
    'web application security testing': 'webappsecurity',
    'api security testing': 'apisecurity',
    'web proxies request interception': 'webproxies',
    'web vulnerability scanners': 'webscanners',
    'authentication authorization testing': 'authtesting',
    'penetration testing frameworks': 'pentestframeworks',
    'password auditing recovery': 'passwordauditing',
    'active directory security assessment': 'adsecurity',
    'privilege escalation assessment': 'privesc',
    'red team operations': 'redteam',
    'siem platforms': 'siem',
    'edr xdr platforms': 'edr',
    'security log management analysis': 'logmanagement',
    'detection engineering rule management': 'detectionengineering',
    'threat hunting tools': 'threathunting',
    'threat intelligence platforms feeds': 'threatintel',
    'ioc reputation lookup': 'ioclookup',
    'digital forensics suites': 'forensicssuites',
    'disk imaging acquisition': 'diskimaging',
    'file system artifact analysis': 'artifactanalysis',
    'windows linux macos forensics': 'osforensics',
    'incident response live response': 'incidentresponse',
    'cybersecurity lab environments': 'labenvironments',
    'virtual machines security lab images': 'labimages',
    'cyber ranges ctf infrastructure': 'cyberranges',
    'network simulation labs': 'networklabs',
    'active directory practice labs': 'adlabs',
    'malware analysis lab environments': 'malwarelabs',
  },
  datascience: {
    'youtube channels': 'ytube',
    'courses bootcamps': 'courses',
    'specific youtube playlists videos': 'ytubeplaylists',
    'books e books': 'books',
    'podcasts': 'podcasts',
    'newsletters': 'newsletters',
    'job boards remote hybrid on site': 'jobboards',
    'internships entry jobs platforms': 'internships',
    'resume cv builders scanner ats checker': 'resumebuilders',
    'portfolio building platforms': 'portfoliobuilding',
    'interview prep': 'interviewprep',
    'open source contribution programs helper websites': 'opensource',
    'hackathons competitions challenges': 'hackathons',
    'freelance platforms': 'freelanceplatforms',
    'other ways of monetization': 'monetization',
    'events meetups conferences summits': 'events',
    'facebook groups': 'facebookgroups',
    'linkedin groups': 'linkedingroups',
    'subreddits': 'subreddits',
    'slack communities groups': 'slackcommunities',
    'discord servers': 'discordservers',
    'medium publications accounts': 'medium',
    'online forums discussions communities': 'forums',
    'platform to discover local events networking': 'localevents',
    'dataset platforms': 'datasetplatforms',
    'open data public data': 'opendata',
    'data apis': 'dataapis',
    'data collection': 'datacollection',
    'synthetic data generation': 'syntheticdata',
    'web scraping': 'webscraping',
    'programming languages': 'proglanguages',
    'ides code editors': 'ides',
    'python environments': 'pythonenvs',
    'package managers': 'packagemanagers',
    'testing debugging': 'testing',
    'version control git platforms': 'versioncontrol',
    'api development tools': 'apitools',
    'notebook platforms': 'notebookplatforms',
    'interactive computing': 'interactivecomputing',
    'collaborative notebooks': 'collabnotebooks',
    'notebook extensions': 'notebookextensions',
    'notebook management': 'notebookmanagement',
    'relational databases': 'relationaldb',
    'nosql databases': 'nosqldb',
    'vector databases': 'vectordb',
    'graph databases': 'graphdb',
    'time series databases': 'timeseriesdb',
    'cloud databases database services': 'clouddb',
    'database clients guis': 'dbclients',
    'cloud data warehouses': 'datawarehouses',
    'lakehouse platforms': 'lakehouse',
    'data lakes storage layers': 'datalakes',
    'warehouse modeling': 'warehousemodeling',
    'data marts': 'datamarts',
    'semantic metrics layers': 'semanticlayers',
    'etl tools': 'etl',
    'elt tools': 'elt',
    'data pipelines': 'datapipelines',
    'workflow orchestration': 'orchestration',
    'batch processing': 'batchprocessing',
    'stream processing': 'streamprocessing',
    'data transformation': 'datatransformation',
    'eda tools': 'eda',
    'automated eda': 'automatededa',
    'interactive dataset exploration': 'datasetexploration',
    'missing data analysis': 'missingdata',
    'outlier detection': 'outlierdetection',
    'data profiling': 'dataprofiling',
    'large dataset exploration': 'largedatasets',
    'python visualization libraries': 'pythonviz',
    'r visualization libraries': 'rviz',
    'javascript visualization libraries': 'jsviz',
    'interactive charts': 'interactivecharts',
    'statistical graphics': 'statgraphics',
    'geospatial visualization': 'geoviz',
    'data storytelling': 'datastorytelling',
    'bi platforms dashboard builders': 'biplatforms',
    'self service analytics': 'selfserviceanalytics',
    'sql analytics query interfaces': 'sqlanalytics',
    'product analytics': 'productanalytics',
    'web digital analytics': 'webanalytics',
    'classical ml libraries': 'mllibraries',
    'supervised learning': 'supervised',
    'unsupervised learning': 'unsupervised',
    'feature engineering': 'featureengineering',
    'feature selection': 'featureselection',
    'model selection hyperparameter tuning': 'hyperparameter',
    'ranking': 'ranking',
    'deep learning frameworks': 'dlframeworks',
    'neural network development': 'nndevelopment',
    'gpu accelerated training': 'gputraining',
    'distributed training': 'distributedtraining',
    'model architectures components': 'modelarchitectures',
    'transfer learning': 'transferlearning',
    'reinforcement learning': 'reinforcement',
    'deep learning research tools': 'dlresearch',
    'foundation models model hubs': 'foundationmodels',
    'llm apis providers': 'llmapis',
    'open source llms': 'opensourcellms',
    'llm application frameworks': 'llmframeworks',
    'retrieval augmented generation rag': 'rag',
    'vector search retrieval': 'vectorsearch',
    'ai agent frameworks': 'aiagents',
    'image processing': 'imageprocessing',
    'computer vision libraries': 'cvlibraries',
    'image classification': 'imageclassification',
    'object detection': 'objectdetection',
    'image segmentation': 'imagesegmentation',
    '6 ocr document vision': 'ocr',
    'ocr document vision': 'ocr',
    'image similarity embeddings': 'imageembeddings',
    'time series analysis libraries': 'timeseries',
    'forecasting frameworks': 'forecasting',
    'classical forecasting models': 'classicalforecasting',
    'machine learning forecasting': 'mlforecasting',
    'anomaly detection': 'anomalydetection',
    'change point detection': 'changepoint',
    'spreadsheet applications': 'spreadsheets',
    'spreadsheet analytics': 'spreadsheetanalytics',
    'spreadsheet automation': 'spreadsheetautomation',
    'ai spreadsheet tools': 'aispreadsheets',
    'python spreadsheets': 'pythonspreadsheets',
    'sql spreadsheets': 'sqlspreadsheets',
    'csv json xml utilities': 'fileutilities',
    'regex text processing': 'regex',
    'sql utilities': 'sqlutilities',
    'data format conversion': 'formatconversion',
    'date time utilities': 'datetimeutils',
    'unit measurement conversion': 'unitconversion',
    'uuid hash identifier generators': 'uuidhash',
  },
  aimldl: {
    'youtube channels': 'ytube',
    'courses': 'courses',
    'specific youtube playlists videos': 'ytubeplaylist',
    'books e books': 'books',
    'podcasts': 'podcasts',
    'newsletters': 'newsletters',
    'subreddits': 'subreddits',
    'linkedin groups': 'linkedingroups',
    'facebook groups': 'facebookgroups',
    'discord servers': 'discordservers',
    'slack communities groups': 'slackcommunities',
    'x accounts communities': 'xaccounts',
    'platform to discover local events networking': 'localevents',
    'medium publications accounts': 'medium',
    'job roles positions': 'jobroles',
    'internships entry jobs platforms': 'internships',
    'resume cv builders scanner ats checker': 'resumebuilders',
    'open source contribution programs helper websites': 'opensource',
    'hackathons competitions challenges': 'hackathons',
    'interview prep': 'interviewprep',
    'programming languages for ai ml': 'proglanguages',
    'ides code editors': 'ides',
    'interactive notebooks': 'notebooks',
    'online coding playgrounds': 'playgrounds',
    'numerical computing libraries': 'numerical',
    'scientific computing libraries': 'scientific',
    'array tensor computing': 'tensors',
    'linear algebra libraries': 'linearalgebra',
    'symbolic mathematics': 'symbolicmath',
    'automatic differentiation': 'autodiff',
    'general purpose machine learning libraries': 'mllibraries',
    'classical supervised learning': 'supervised',
    'unsupervised learning clustering': 'unsupervised',
    'ensemble learning gradient boosting': 'ensemble',
    'semi supervised self supervised learning': 'selfsupervised',
    'online incremental learning': 'incremental',
    'deep learning frameworks': 'dlframeworks',
    'high level neural network apis': 'nnapis',
    'neural network architecture libraries': 'nnarchitectures',
    'training utilities callback libraries': 'trainingutils',
    'neural network visualization': 'nnvisualization',
    'automatic differentiation gradient tools': 'autodiffgradient',
  },
  blockchain: {
    'youtube channel': 'ytube',
    'courses': 'courses',
    'specific youtube playlists videos': 'ytubeplaylists',
    'books e books': 'books',
    'podcasts': 'podcasts',
    'newsletters': 'newsletters',
    'internships entry jobs platforms': 'internships',
    'job roles positions': 'jobroles',
    'resume cv builders scanner ats checker': 'resumebuilders',
    'portfolio building platforms': 'portfoliobuilding',
    'open source contribution programs helper websites': 'opensource',
    'hackathons competitions challenges': 'hackathons',
    'subreddits': 'subreddits',
    'facebook groups': 'facebookgroups',
    'linkedin groups': 'linkedingroups',
    'discord servers': 'discordservers',
    'x accounts communities': 'xaccounts',
    'platform to discover local events networking': 'localevents',
    'smart contract ides online playgrounds': 'contractides',
    'smart contract languages compilers': 'contractlanguages',
    'smart contract development frameworks': 'contractframeworks',
    'smart contract libraries templates': 'contractlibraries',
    'contract standards implementation libraries': 'contractstandards',
    'formal specification verification': 'formalverification',
    'local blockchain simulators nodes': 'localnodes',
    'local testnet forking environments': 'testnets',
    'blockchain development containers sandboxes': 'devcontainers',
    'multi chain development environments': 'multichaindev',
    'blockchain sdks client libraries': 'blockchainsdks',
    'smart contract unit integration testing': 'contracttesting',
    'property based fuzz testing': 'fuzztesting',
    'transaction simulation debugging': 'txsimulation',
    'gas profiling optimization': 'gasprofiling',
    'test data mocking tools': 'testdata',
    'hosted rpc node providers': 'rpcproviders',
    'self hosted node software': 'selfhostednodes',
    'archive nodes historical state access': 'archivenodes',
    'multi chain apis rpc access network discovery': 'multichainapis',
    'rpc load balancing resilience': 'rpcbalancing',
    'websocket real time blockchain connections': 'websockets',
    'developer testing wallets': 'devwallets',
    'wallet integration sdks': 'walletsdks',
    'wallet connection session management': 'walletconnection',
    'smart wallets account abstraction': 'smartwallets',
    'multisignature wallets': 'multisig',
    'web3 frontend sdks libraries': 'web3frontend',
    'wallet connection ui components': 'walletui',
    'transaction contract interaction ui': 'txui',
    'web3 authentication sign in': 'web3auth',
    'blockchain application ui templates': 'uitemplates',
    'mobile dapp development': 'mobiledapp',
    'blockchain data apis explorers': 'dataapis',
    'subgraph indexing frameworks': 'subgraphs',
    'on chain sql analytics query engines': 'onchainsql',
    'event indexing data pipelines': 'eventindexing',
    'historical blockchain data providers': 'historicaldata',
    'real time event streaming webhooks': 'eventstreaming',
    'automated smart contract security scanners': 'securityscanners',
    'static analysis vulnerability detection': 'staticanalysis',
    'smart contract auditing platforms': 'auditing',
    'security testing exploit simulation': 'exploitsim',
    'invariant testing property verification': 'invarianttesting',
    'web3 backend sdks client libraries': 'web3backend',
    'blockchain event monitoring webhook automation': 'eventmonitoring',
    'transaction relaying gas sponsorship': 'txrelaying',
    'account abstraction bundlers paymasters': 'bundlers',
  },
  arvr: {
    'youtube channels': 'ytube',
    'courses': 'courses',
    'specific youtube playlists videos': 'ytubeplaylists',
    'books e books': 'books',
    'podcasts interviews': 'podcasts',
    'newsletters': 'newsletters',
    'internships entry jobs platforms': 'internships',
    'job roles positions': 'jobroles',
    'resume cv builders scanner ats checker': 'resumebuilders',
    'portfolio building platforms': 'portfoliobuilding',
    'other ways of monetization': 'monetization',
    'open source contribution programs helper websites': 'opensource',
    'subreddits': 'subreddits',
    'discord servers': 'discordservers',
    'slack communities groups': 'slackcommunities',
    'x accounts communities': 'xaccounts',
    'facebook groups': 'facebookgroups',
    'linkedin groups': 'linkedingroups',
    'platform to discover local events networking': 'localevents',
    'real time 3d engines': 'realtime3d',
    'cross platform xr development frameworks': 'xrframeworks',
    'visual scripting no code xr builders': 'nocodexr',
    'lightweight open source xr frameworks': 'openxrframeworks',
    'openxr sdks development tools': 'openxr',
    'meta quest horizon os sdks': 'questsdk',
    'apple visionos realitykit development': 'visionos',
    'windows hololens mixed reality sdks': 'hololens',
    'android xr development tools': 'androidxr',
    'xr plugin platform integration packages': 'xrplugins',
    'image marker based tracking': 'markertracking',
    'object recognition tracking': 'objecttracking',
    'plane detection surface tracking': 'planedetection',
    'face tracking facial effects': 'facetracking',
    'visual positioning geospatial ar': 'geospatialar',
    'computer vision libraries': 'cvlibraries',
    'segmentation occlusion tools': 'occlusion',
    'procedural 3d modeling': 'proceduralmodeling',
    'environment level creation': 'environments',
    'digital humans character creation': 'digitalhumans',
    '3d asset libraries marketplaces': 'assetlibraries',
    'ai powered 3d model generation': 'ai3dgen',
    'photogrammetry software': 'photogrammetry',
    'lidar 3d scanning applications': 'lidar',
    'reality capture reconstruction': 'realitycapture',
    'gaussian splatting nerf tools': 'gaussiansplatting',
    'point cloud processing': 'pointcloud',
    '3d scan cleanup retopology': 'retopology',
    'real world environment digitization': 'digitization',
    'xr interaction toolkits': 'interactiontoolkits',
    'hand tracking gesture recognition': 'handtracking',
    'eye tracking gaze interaction': 'eyetracking',
    'controller input mapping': 'inputmapping',
    'full body pose tracking': 'bodytracking',
    'haptic feedback interaction': 'haptics',
    'voice input speech commands': 'voiceinput',
    'spatial anchors persistent experiences': 'spatialanchors',
  },
  devops: {
    'youtube channels': 'ytube',
    'courses': 'courses',
    'specific youtube playlists videos': 'ytubeplaylists',
    'books e books': 'books',
    'podcasts': 'podcasts',
    'newsletters': 'newsletters',
    'learn devops by playing games': 'games',
    'internships entry jobs platforms': 'internships',
    'resume cv builders scanner ats checker': 'resumebuilders',
    'portfolio building platforms': 'portfoliobuilding',
    'open source contribution programs helper websites': 'opensource',
    'job roles': 'jobroles',
    'interview prep': 'interviewprep',
    'hackathons competitions challenges': 'hackathons',
    'facebook groups': 'facebook',
    'linkedin groups': 'linkedin',
    'online forums discussions communities': 'forums',
    'subreddits': 'subreddits',
    'x accounts communities': 'xaccounts',
    'platform to discover local events meetups': 'networking',
    'discord servers': 'discordservers',
    'slack communities groups': 'slackcommunities',
    'medium publications accounts': 'medium',
    'version control': 'versioncontrol',
    'git hosting code repositories': 'githosting',
    'git clients': 'gitclients',
    'build tools automation': 'buildtools',
    'release deployment automation release management': 'releaseautomation',
    'container runtimes': 'containerruntimes',
    'container image registries': 'imageregistries',
    'container orchestration tools': 'orchestration',
    'container image security': 'imagesecurity',
    'kubernetes management': 'kubernetes',
    'configuration management': 'configmanagement',
    'secrets management': 'secrets',
    'policy as code': 'policyascode',
    'runbook tools automation': 'runbooks',
    'tracing distributed tracing': 'tracing',
    'metrics monitoring': 'metrics',
    'incident management': 'incidentmanagement',
    'alerting': 'alerting',
    'sre reliability tools': 'sre',
    'log aggregation logging': 'logging',
    'multi cloud management': 'multicloud',
    'cloud resource management': 'cloudresources',
    'cloud migration tools': 'cloudmigration',
    'ssh client tools': 'ssh',
    'network operation tools': 'networkops',
    'dns management': 'dns',
    'load balancing': 'loadbalancing',
    'api gateways': 'apigateways',
    'service mesh': 'servicemesh',
    'network connectivity': 'connectivity',
  },
  youtuber: {
    'youtube channels': 'ytube',
    'courses': 'courses',
    'specific youtube playlists videos': 'ytubeplaylists',
    'books e books on content creation': 'books',
    'podcasts': 'podcasts',
    'niches': 'niches',
    'research tool keyword seo analytics': 'researchtool',
    'ai writing scriptwriting': 'scriptwriting',
    'research fact checking source management': 'factchecking',
    'outlining storyboarding narrative planning': 'outlining',
    'ai assistants for content creators': 'aiassistants',
    'screen recording screen capture': 'screenrecording',
    'webcam camera recording software': 'webcamrecording',
    'live streaming broadcast software': 'livestreaming',
    'remote recording guest interviews': 'remoterecording',
    'mobile video recording camera apps': 'mobilerecording',
    'camera lighting production planning tools': 'cameralighting',
    'professional video editing software': 'videosoftware',
    'mobile video editing apps': 'mobileediting',
    'ai video editing automated workflows': 'aivideoediting',
    'short form video clip repurposing': 'shortform',
    'audio cleanup noise reduction': 'audiocleanup',
    'ai voiceovers text to speech': 'aivoiceovers',
    'royalty free music music licensing': 'royaltyfreemusic',
    'sound effects audio libraries': 'soundeffects',
    'graphic design image editing': 'graphicdesign',
    'ai image generation editing': 'aiimagegen',
    'photo editing background removal': 'photoediting',
    'motion graphics animated titles': 'motiongraphics',
    'sponsorship brand deal management': 'sponsorships',
    'media kits creator portfolio builders': 'mediakits',
    'affiliate marketing link management': 'affiliatelinks',
  },
  videography: {
    'youtube channels': 'ytube',
    'courses': 'courses',
    'specific youtube playlists videos': 'ytubeplaylists',
    'books e books': 'books',
    'podcasts interviews': 'podcasts',
    'niches': 'niches',
    'newsletters': 'newsletters',
    'screenwriting software': 'screenwriting',
    'story structure beat sheet tools': 'storystructure',
    'story development outlining tools': 'storyoutlining',
    'script formatting industry standard tools': 'scriptformatting',
    'script breakdown continuity tools': 'scriptcontinuity',
    'pre production planning software': 'preproduction',
    'script breakdown scheduling': 'scriptbreakdown',
    'shooting schedule call sheet generators': 'callsheets',
    'production budgeting cost estimation': 'budgeting',
    'production management task tracking': 'productionmanagement',
    'storyboarding software': 'storyboarding',
    'shot list creation management': 'shotlists',
    'shot coverage continuity planning': 'shotcoverage',
    'shooting board camera setup planning': 'shootingboard',
    'camera comparison specification databases': 'cameracompare',
    'lens comparison lens database tools': 'lenses',
    'exposure shutter speed iso frame rate calculators': 'exposurecalc',
    'camera setup technical reference tools': 'camerasetup',
    'tripods monopods fluid heads': 'tripods',
    'gimbals camera stabilization': 'gimbals',
    'shoulder rigs cages camera rigs': 'camerarigs',
    'camera mounting rigging accessories': 'mounting',
    'film lighting equipment modifiers': 'lightingequipment',
    'lighting setup diagram tools': 'lightingdiagrams',
    'color temperature white balance tools': 'whitebalance',
    'lighting rental equipment hire': 'lightingrental',
    'field recorders production audio equipment': 'fieldrecorders',
    'shotgun lavalier wireless microphones': 'microphones',
    'audio monitoring headphone tools': 'audiomonitoring',
    'location sound recording software': 'locationsound',
    'audio sync timecode tools': 'timecode',
    'beginner lightweight video editors': 'beginnereditors',
    'nonlinear editing nle comparison tools': 'nlecompare',
    'editing keyboard shortcuts workflow resources': 'editingshortcuts',
    'professional color grading software': 'colorgrading',
    'color correction color matching tools': 'colorcorrection',
    'luts look up tables lut management': 'lutmanagement',
    'color charts camera matching resources': 'colorcharts',
    'audio editing digital audio workstations daws': 'audioeditingtools',
    'dialogue editing cleanup': 'dialoguecleanup',
    'noise reduction audio restoration': 'noisereduction',
    'royalty free music libraries': 'royaltyfreemusic',
    'sound effects ambient audio libraries': 'ambientaudio',
    'stock video footage libraries': 'stockfootagelibraries',
    'b roll establishing shot libraries': 'broll',
    'licensing usage rights resources': 'usagerights',
    'music licensing platforms': 'musiclicensing',
    'film copyright intellectual property resources': 'copyright',
    'production contracts agreements': 'contracts',
    'stock asset licensing usage verification': 'assetlicensing',
    'video storage media management': 'videostorage',
    'cloud storage for video production': 'cloudstorage',
    'backup disaster recovery tools': 'backup',
    'footage cataloging tagging search': 'footagecatalog',
    'stock video footage': 'stockvideo',
    'sound effects': 'soundeffects',
    'stock music audio': 'stockmusic',
    'video templates': 'videotemplates',
    'luts presets templates': 'lutspresets',
    'background clip libraries': 'backgroundclips',
    'stock photos for videos': 'stockphotos',
    'ai stock photos videos': 'aistock',
    'events meetups conferences': 'designevents',
    'facebook groups': 'facebookgroups',
    'linkedin groups': 'linkedingroups',
    'subreddits': 'subreddits',
    'discord servers': 'discordservers',
    'x accounts communities': 'xaccounts',
    'platform to discover local events networking': 'localevents',
  },
  vfx: {
    'online courses': 'courses',
    'specific youtube playlists videos': 'ytubeplaylists',
    'books e books': 'books',
    'podcasts interviews': 'podcasts',
    'job boards remote hybrid on site': 'jobboards',
    'internships entry jobs platforms': 'internships',
    'find recently funded startups launch directories': 'recentlyfundedstartups',
    'portfolio building platforms': 'portfoliobuilding',
    'freelance platforms': 'freelanceplatforms',
    'finding acquiring client': 'findingclients',
    'events meetups conferences': 'designevents',
    'facebook groups': 'facebookgroups',
    'linkedin groups': 'linkedingroups',
    'subreddits': 'subreddits',
    'discord servers': 'discordservers',
    'x accounts communities': 'xaccounts',
    'platform to discover local events networking': 'localevents',
    'online forums discussions communities': 'onlineforums',
    'moodboards reference organization': 'moodboards',
    'storyboarding shot planning': 'storyboarding',
    'concept art visual development': 'conceptart',
    'shot lists production planning': 'shotplanning',
    'script breakdown vfx planning': 'scriptbreakdown',
    'all in one 3d creation suites': 'creationsuites',
    'open source 3d software': 'opensource3d',
    'professional vfx animation software': 'vfxsoftware',
    'general purpose 3d modeling animation': 'modeling3d',
    'scene assembly layout tools': 'sceneassembly',
    'node based compositing software': 'nodecompositing',
    'layer based compositing motion graphics': 'layercompositing',
    '2d 3d integration compositing in 3d space': 'integration3d',
    'image warping morphing distortion': 'warping',
    'rotoscoping animated masking': 'rotoscoping',
    'chroma keying green screen removal': 'chromakey',
    'alpha matte extraction refinement': 'alphamatte',
    'hair fur motion blur fine edge extraction': 'hairfur',
    'background removal automatic cutouts': 'backgroundremoval',
    '3d lighting scene illuminatio': 'lighting3d',
    'offline physically based render engines': 'renderengines',
    'real time rendering gpu rendering': 'realtimerender',
    'lighting look development': 'lookdev',
    'hdri lighting image based illumination': 'hdri',
    'professional video editing non linear editing nle': 'nles',
    'editorial proxies dailies media preparation': 'dailies',
    'editorial conforming edls timeline interchange': 'conforming',
    'finishing online editing mastering': 'finishing',
    'video encoding transcoding format conversion': 'encoding',
    'noise reduction tools': 'noisereduction',
    'dialogue cleanup tools': 'dialoguecleanup',
    'speech enhancement tools': 'speechenhancement',
    'computers editing workstations': 'workstations',
    'editing monitors displays': 'monitors',
    'keyboards mice editing controllers': 'controllers',
    'storage drives external ssds': 'storage',
    'cpus gpus hardware upgrades': 'cpugpu',
    'usb hubs docking stations connectivity': 'docking',
    'chat gpt plugins for editors': 'chatgptplugins',
    'mcp servers for video editors': 'mcpservers',
    'text based ai video editors': 'textbasedediting',
    'image gen ai tools': 'imagegen',
    'ai video gen tools': 'aivideo',
    'third party pluginns': 'thirdpartyplugins',
    'effect suites': 'effectsuites',
    'openfx ofx plugins': 'openfx',
    'compositing extensions': 'compositingext',
    'frame accurate review tools': 'framereview',
    'timestamped commenting tools': 'timestampcomments',
    'client approval platforms': 'clientapproval',
    'large file transfer tools': 'filetransfer',
    'cloud storage tools': 'cloudstorage',
    'collaboration whiteboard tools': 'whiteboards',
    'video communication screen sharing': 'videocalls',
    'automatic transcription tools': 'transcription',
    'subtitle generation tools': 'subtitles',
    'srt vtt tools': 'srtvtt',
    'multilingual caption tools': 'captiontranslation',
    'stock video footage': 'stockvideo',
    'sound effects': 'soundeffects',
    'stock music audio': 'stockmusic',
    'video templates': 'videotemplates',
    'luts presets templates': 'lutspresets',
    'background clip libraries': 'backgroundclips',
    'stock photos for videos': 'stockphotos',
    'ai stock photos videos': 'aistock',
  },
  animation: {
    'specific youtube playlists videos': 'ytubeplaylists',
    'books e book': 'books',
    'podcasts interviews': 'podcasts',
    'job boards remote hybrid on site': 'jobboards',
    'internships entry jobs platforms': 'internships',
    'portfolio building platforms': 'portfoliobuilding',
    'freelance platforms': 'freelanceplatforms',
    'freelance services you can provide': 'freelanceservice',
    'find recently funded startups product launch directories': 'recentlyfundedstartups',
    'events meetups conferences': 'designevents',
    'facebook groups': 'facebookgroups',
    'linkedin groups': 'linkedingroups',
    'subreddits': 'subreddits',
    'discord servers': 'discordservers',
    'x accounts communities': 'xaccounts',
    'animation online forums discussions communities': 'onlineforums',
    'platform to discover local events networking': 'localevents',
    'storyboarding animatic tools': 'storyboarding',
    'drawing sketching concept art tools': 'conceptart',
    'character design tools': 'characterdesign',
    'scriptwriting screenwriting tools': 'scriptwriting',
    '3d previsualization previs tools': 'previs',
    'shot planning production management tools': 'shotplanning',
    'reference moodboard tools': 'moodboards',
    '2d animation tools software': 'animation2d',
    '3d animation tools software': 'animation3d',
    'animation mobile apps': 'mobileapps',
    'video editing timeline tools': 'videoediting',
    'professional compositing vfx software': 'compositing',
    'motion graphics procedural 2d animation': 'motiongraphics',
    'character rigging setup tools': 'rigging',
    'motion capture performance capture tools': 'mocap',
    'procedural animation physics simulation tools': 'simulation',
    'lip sync facial animation tools': 'lipsync',
    'real time game animation tools': 'gameanimation',
    'computers editing workstations': 'workstations',
    'editing monitors displays': 'monitors',
    'keyboards mice editing controllers': 'controllers',
    'storage drives external ssds': 'storage',
    'cpus gpus hardware upgrades': 'cpugpu',
    'usb hubs docking stations connectivity': 'docking',
    'chatgpt plugins for editors': 'chatgptplugins',
    'mcp servers for video editors': 'mcpservers',
    'image gen ai tools': 'imagegen',
    'ai video gen tools': 'aivideo',
    'text based ai video editors': 'textbasedediting',
    'frame accurate review tools': 'framereview',
    'timestamped commenting tools': 'timestampcomments',
    'client approval platforms': 'clientapproval',
    'large file transfer tools': 'filetransfer',
    'cloud storage tools': 'cloudstorage',
    'collaboration whiteboard tools': 'whiteboards',
    'video communication screen sharing': 'videocalls',
    'automatic transcription tools': 'transcription',
    'subtitle generation tools': 'subtitles',
    'srt vtt tools': 'srtvtt',
    'multilingual caption tools': 'captiontranslation',
    'stock video footage': 'stockvideo',
    'sound effects': 'soundeffects',
    'stock music audio': 'stockmusic',
    'video templates': 'videotemplates',
    'luts presets templates': 'lutspresets',
    'background clip libraries': 'backgroundclips',
    'stock photos for videos': 'stockphotos',
    'ai stock photos videos': 'aistock',
  },
  videoediting: {
    'specific youtube playlists videos': 'ytubeplaylists',
    'podcasts interviews': 'podcasts',
    'niches specializations': 'niches',
    'blogs magazines publications': 'blogs',
    'newsletters': 'newsletters',
    'job boards remote hybrid on site': 'jobboards',
    'internships entry jobs platforms': 'internships',
    'portfolio building platforms': 'portfoliobuilding',
    'freelance platforms': 'freelanceplatforms',
    'freelance services you can provide': 'freelanceservice',
    'find recent startups product launch directories': 'recentlyfundedstartups',
    'other ways to monetization': 'monetization',
    'events meetups conferences': 'designevents',
    'facebook groups': 'facebookgroups',
    'linkedin groups': 'linkedingroups',
    'subreddits': 'subreddits',
    'discord servers': 'discordservers',
    'x accounts communities': 'xaccounts',
    'platform to discover local events networking': 'localevents',
    'online forums discussions communities': 'onlineforums',
    'beginner friendly video editors': 'beginnereditors',
    'open source video editors free editors': 'opensourceeditors',
    'professional non linear editors nles': 'nles',
    'color grading software': 'colorgrading',
    'color matching tools': 'colormatching',
    'shot matching tools': 'shotmatching',
    'grading presets': 'gradingpresets',
    'lut management tools': 'lutmanagement',
    'video scopes': 'videoscopes',
    'transition packs': 'transitions',
    'video effects': 'videoeffects',
    'video overlays': 'overlays',
    'editing presets': 'editingpresets',
    'speed ramp presets': 'speedramp',
    'stylized filters': 'filters',
    'reusable effect libraries': 'effectlibraries',
    'noise reduction tools': 'noisereduction',
    'dialogue cleanup tools': 'dialoguecleanup',
    'speech enhancement tools': 'speechenhancement',
    'computers editing workstations': 'workstations',
    'editing monitors displays': 'monitors',
    'keyboards mice editing controllers': 'controllers',
    'storage drives external ssds': 'storage',
    'cpus gpus hardware upgrades': 'cpugpu',
    'usb hubs docking stations connectivity': 'docking',
    'chatgpt plugins for editors': 'chatgptplugins',
    'mcp servers for video editors': 'mcpservers',
    'text based ai video editors': 'textbasedediting',
    'image gen ai tools': 'imagegen',
    'ai video gen tools': 'aivideo',
    'ai video clipping tools': 'aiclipping',
    'third party plugins': 'thirdpartyplugins',
    'effect suites': 'effectsuites',
    'openfx ofx plugins': 'openfx',
    'compositing extensions': 'compositing',
    'frame accurate review tools': 'framereview',
    'timestamped commenting tools': 'timestampcomments',
    'client approval platforms': 'clientapproval',
    'large file transfer tools': 'filetransfer',
    'cloud storage tools': 'cloudstorage',
    'collaboration whiteboard tools': 'whiteboards',
    'video communication screen sharing platforms': 'videocalls',
    'automatic transcription tools': 'transcription',
    'subtitle generation tools': 'subtitles',
    'srt vtt tools': 'srtvtt',
    'multilingual caption tools': 'captiontranslation',
    'stock video footage': 'stockvideo',
    'sound effects': 'soundeffects',
    'stock music audio': 'stockmusic',
    'video templates': 'videotemplates',
    'luts presets templates': 'lutspresets',
    'background clip libraries': 'backgroundclips',
    'stock photos for videos': 'stockphotos',
    'ai stock photos videos': 'aistock',
  },
  emailmarketing: {
    'specific youtube playlists videos': 'ytubeplaylists',
    'chrome extensions': 'chromeextensions',
    'email finder tools': 'emailfindertool',
    'transactional email email apis': 'transactional',
    'email verification tools': 'emailverification',
    'lead capture email signup forms': 'leadcapture',
    'email crm customer data': 'emailcrm',
    'email copywriting tools': 'emailcopytools',
    'email design collections references inspiration': 'emaildesigncollection',
    'email design builder tools no code drag drop': 'emailbuilders',
    'job boards remote hybrid on site': 'jobboards',
    'internships entry jobs platforms': 'internships',
    'find recent startups product launch directories': 'recentlyfundedstartups',
    'portfolio building platform': 'portfoliobuilding',
    'finding acquiring client': 'findingclients',
    'freelance platforms': 'freelanceplatforms',
    'other ways of monetization': 'waysofmonetization',
    'chatgpt plugins for marketers': 'chatgptplugins',
    'mcp servers for email marketing': 'mcpservers',
    'image gen ai tools': 'imagegen',
    'ai video gen tools': 'aivideo',
    'no code ai workflow automation tool marketing automation': 'aiworkflow',
    'facebook groups': 'facebookgroups',
    'linkedin groups': 'linkedingroups',
    'subreddits': 'subreddits',
    'marketing events meetups conferences': 'designevents',
    'x accounts communities': 'xaccounts',
    'discord servers': 'discordservers',
    'slack communities groups': 'slackgroups',
    'platform to discover local events networking': 'localevents',
  },
  affiliatemarketing: {
    'specific youtube playlists videos': 'ytubeplaylists',
    'books e books': 'books',
    'affiliate websites vvi': 'affiliatewebsites',
    'newsletters': 'newsletters',
    'affiliate networks marketplaces': 'affiliatenetworks',
    'affiliate program directories discovery': 'programdirectories',
    'direct to advertiser affiliate programs': 'directprograms',
    'saas b2b affiliate programs': 'saasprograms',
    'influencer creator affiliate platforms': 'creatorplatforms',
    'partnership management platforms': 'partnershipplatforms',
    'affiliate program management software': 'programsoftware',
    'affiliate offer commission comparison': 'commissioncompare',
    'events meetups conferences': 'designevents',
    'facebook groups': 'facebookgroups',
    'linkedin groups': 'linkedingroups',
    'subreddits': 'subreddits',
    'discord servers': 'discordservers',
    'online forums discussions communities': 'onlineforums',
    'platform to discover local events networking': 'localevents',
    'affiliate link management cloaking': 'linkcloaking',
    'link shortening branded redirects': 'urlshorteners',
    'affiliate link localization geo routing': 'georouting',
    'product boxes comparison tables affiliate widgets': 'comparisonwidgets',
    'affiliate link health checks broken link monitoring': 'linkmonitoring',
    'affiliate disclosure compliance management': 'compliance',
    'search trend discovery tools': 'trenddiscovery',
    'keyword research tool': 'keywordresearchtools',
    'form market survey tools': 'surveytools',
    'product research product discovery': 'productresearch',
    'competitor affiliate website analysis': 'competitorresearch',
    'website builders cms platforms': 'websitebuilders',
    'wordpress themes page builders': 'wordpressthemes',
    'website hosting managed wordpress hosting': 'hosting',
    'domains dns management': 'domains',
    'website deployment infrastructure': 'deployment',
    'landing page microsite builders': 'landingpagebuilders',
    'no code website development': 'nocodeweb',
    'all in one seo platforms': 'seoplatforms',
    'full seo audit tools seo checker seo analyzer': 'seoaudit',
    'serp tracking tools search engine rank tracking': 'serptracking',
    'on page seo tools': 'onpageseo',
    'local seo tools': 'localseotools',
    'technical seo tools': 'technicalseo',
    'ai search visibility aeo geo tools': 'aeotools',
    'backlink analysis link building tools': 'backlinktools',
    'blog articles newsletter publishing platforms': 'publishing',
    'content repurposing tools': 'repurposing',
    'cms content management system': 'cms',
    'user generated content': 'ugctools',
    'content planning editorial calendar tools': 'editorialcalendar',
    'digital asset content library management': 'assetmanagement',
    'email marketing campaigns platforms': 'emailplatforms',
    'email finder tools': 'emailfinder',
    'email design inspiration collection': 'emailinspiration',
    'email design builder tools no code drag drop': 'emailbuilders',
    'email crm customer data tools': 'emailcrm',
    'social listening monitoring tools': 'sociallistening',
    'social media scheduling publishing tools': 'socialscheduling',
    'social media competitor analysis tools': 'socialcompetitor',
    'social media analytics platforms': 'socialanalytics',
    'bio link in bio tools': 'linkinbio',
    'content planning collaboration management tools': 'contentcollab',
    'social media visual post design tools lite': 'socialdesign',
    'all social media platforms to create content': 'socialplatforms',
    'community engagement inbox management': 'inboxmanagement',
    'graphic design creative suites': 'designsuites',
    'social media design tools': 'socialdesigntools',
    'photo editing background removal tools': 'photoediting',
    'infographic data visualization design tools': 'infographics',
    'video editing tools lite': 'videoediting',
    'short form video reels creation tools': 'reelstools',
    'animation motion graphics tools': 'animation',
    'thumbnail ad creative design tools': 'thumbnails',
  },
  smm: {
    'specific youtube playlists videos': 'ytubeplaylists',
    'books e books on marketing content creation': 'books',
    'newsletters marketing included': 'newsletters',
    'blogs magazines publications': 'blogs',
    'job boards remote hybrid on site': 'jobboards',
    'internships entry jobs platforms': 'internships',
    'find recently funded startups launch directories': 'recentlyfundedstartups',
    'portfolio building platforms': 'portfoliobuilding',
    'freelance platforms': 'freelanceplatforms',
    'freelacning services you can provide': 'freelanceservice',
    'finding acquiring client': 'findingclients',
    'facebook groups': 'facebookgroups',
    'linkedin groups': 'linkedingroups',
    'subreddits': 'subreddits',
    'discord servers': 'discordservers',
    'slack communities groups': 'slackgroups',
    'x accounts communities': 'xaccounts',
    'platform to discover local events networking': 'localevents',
    'all major social media platforms': 'socialplatforms',
    'social media scheduling publishing tools': 'socialscheduling',
    'social listening monitoring tools': 'sociallistening',
    'social media competitor analysis tools': 'socialcompetitor',
    'social media analytics platforms': 'socialanalytics',
    'content planning collaboration management tools': 'contentcollab',
    'platform native analytics and insights': 'nativeanalytics',
    'meta business suite': 'metabusiness',
    'instagram professional tools': 'instagramtools',
    'facebook page management tools': 'facebooktools',
    'linkedin page and professional tools': 'linkedintools',
    'tiktok business and creator tools': 'tiktoktools',
    'pinterest business tools': 'pinteresttools',
    'x professional and publishing tools': 'xtools',
    'search trend discovery tools': 'trenddiscovery',
    'keyword research tool': 'keywordresearchtools',
    'form market survey tools': 'surveytools',
    'general competitor research spy tools': 'competitorresearch',
    'link on bio tools': 'linkinbio',
    'graphic design creative suites': 'designsuites',
    'social media design tools': 'socialdesigntools',
    'photo editing background removal tools': 'photoediting',
    'infographic data visualization design tools': 'infographics',
    'video editing tools lite': 'videoediting',
    'short form video reels creation tools': 'reelstools',
    'animation motion graphics tools': 'animation',
    'thumbnail ad creative design tools': 'thumbnails',
    'content repurposing tools': 'repurposing',
    'social media caption writing': 'captionwriting',
    'hooks headlines and opening lines': 'hooks',
    'hashtag and keyword suggestions': 'hashtagtools',
    'grammar spelling and proofreading': 'grammar',
    'multilingual content and translation': 'translation',
    'chatgpt plugins for marketers': 'chatgptplugins',
    'mcp servers for marketers': 'mcpservers',
    'image gen ai tools': 'imagegen',
    'ai video gen tools': 'aivideo',
    'no code ai workflow automation tool marketing automation': 'aiworkflow',
    'ai writing assistants': 'aiwriting',
    'influencer discovery search': 'influencerdiscovery',
    'influencer audience authenticity analysis': 'influenceraudit',
    'influencer campaign management': 'influencercampaigns',
    'ugc user generated content collection management': 'ugccollection',
    'influencer campaign tracking reporting': 'influencertracking',
    'social media statistics and industry reports': 'statistics',
    'platform specification and image size guides': 'sizeguides',
    'hashtag utilities': 'hashtagutilities',
    'url shorteners branded link management': 'urlshorteners',
    'screenshot webpage capture tools': 'screenshots',
    'marketing calculators conversion utilities': 'calculators',
  },
  socialmediamarketing: {
    'books e book on marketing': 'books',
    'niches specialization': 'niches',
    'job boards remote hybrid on site': 'jobboards',
    'internships entry jobs platforms': 'internships',
    'resume cv builders scanner ats checker': 'resumebuilders',
    'portfolio building platforms': 'portfoliobuilding',
    'job roles positions': 'jobroles',
    'find recently funded startups launch directories': 'recentlyfundedstartups',
    'freelance platforms': 'freelanceplatforms',
    'freelance services you can provide': 'freelanceservice',
    'marketing events meetups conferences': 'designevents',
    'facebook groups': 'facebookgroups',
    'linkedin groups': 'linkedingroups',
    'subreddits': 'subreddits',
    'discord servers': 'discordservers',
    'slack communities groups': 'slackgroups',
    'platform to discover local events networking': 'localevents',
    'online forums discussions communities': 'onlineforums',
    'x accounts communities': 'xaccounts',
    'google search trend discovery tools': 'trenddiscovery',
    'keyword research tool': 'keywordresearchtools',
    'form market survey tools': 'surveytools',
    'general competitor research spy tools': 'competitorresearch',
    'marketing strategy planning tools': 'strategytools',
    'buyer persona customer journey mapping tools': 'personamapping',
    'ad library platforms': 'adslibraries',
    'spy competitor tools traffic ads etc intelligence tools': 'adspytools',
    'ad landing page builders': 'landingpagebuilders',
    'landing page teardown galleries inspiration collection': 'landingpageteardowns',
    'ad design tools': 'addesign',
    'ad copywriting tools': 'adcopytools',
    'cross platform paid social management': 'paidsocial',
    'social listening monitoring tools': 'sociallistening',
    'social media scheduling publishing tools': 'socialscheduling',
    'social media competitor analysis tools': 'socialcompetitor',
    'social media analytics platforms': 'socialanalytics',
    'link on bio tools': 'linkinbio',
    'content planning collaboration management tools': 'contentcollab',
    'social media visual post design tools lite': 'socialdesign',
    'all major social media platforms': 'socialplatforms',
    'community engagement inbox management': 'inboxmanagement',
    'customer relationship management crm': 'crm',
    'lead capture lead generation tools': 'leadgen',
    'lead enrichment data collection': 'leadenrichment',
    'sales funnel pipeline management': 'salesfunnel',
    'marketing automation platforms': 'automation',
    'graphic design creative suites': 'designsuites',
    'social media design tools': 'socialdesigntools',
    'image editing background removal tools': 'photoediting',
    'infographic data visualization design tools': 'infographics',
    'video editing tools lite': 'videoediting',
    'short form video reels creation tools': 'reelstools',
    'animation motion graphics tools': 'animation',
    'thumbnail ad creative design tools': 'thumbnails',
    'chatgpt plugins for marketers': 'chatgptplugins',
    'mcp servers for marketers': 'mcpservers',
    'image gen ai tools': 'imagegen',
    'ai video gen tools': 'aivideo',
    'no code ai workflow automation tool marketing automation': 'aiworkflow',
    'ai writing assistants': 'aiwriting',
    'url shorteners branded link management': 'urlshorteners',
    'qr code generators': 'qrcodes',
    'screenshot webpage capture tools': 'screenshots',
    'website technology lookup tools': 'techlookup',
    'marketing calculators conversion utilities': 'calculators',
    'influencer discovery search': 'influencerdiscovery',
    'influencer audience authenticity analysis': 'influenceraudit',
    'influencer campaign management': 'influencercampaigns',
    'ugc user generated content collection management': 'ugccollection',
    'influencer campaign tracking reporting': 'influencertracking',
  },
  digitalmarketing: {
    'specific youtube playlists videos': 'ytubeplaylists',
    'books e books': 'books',
    'job boards remote hybrid on site': 'jobboards',
    'internships entry jobs platforms': 'internships',
    'resume cv builders scanner ats checker': 'resumebuilders',
    'job roles positions': 'jobroles',
    'interview prep': 'interviewprep',
    'portfolio building platform': 'portfoliobuilding',
    'freelance platforms': 'freelanceplatforms',
    'freelance services you can provide': 'freelanceservice',
    'marketing events meetups conferences': 'designevents',
    'facebook groups': 'facebookgroups',
    'linkedin groups': 'linkedingroups',
    'discord server': 'discordservers',
    'subreddits': 'subreddits',
    'slack communities groups': 'slackgroups',
    'platform to discover local events networking': 'localevents',
    'online forums discussions communities': 'onlineforums',
    'search trend discovery tools': 'trenddiscovery',
    'keyword research tools': 'keywordresearchtools',
    'form market survey tools': 'surveytools',
    'general competitor research spy tools': 'competitorresearch',
    'marketing strategy planning tools': 'strategytools',
    'buyer persona customer journey mapping tools': 'personamapping',
    'all in one seo platforms': 'seoplatforms',
    'full seo audit tools seo checker seo analyzer': 'seoaudit',
    'serp tracking tools search engine rank tracking': 'serptracking',
    'on page seo tools': 'onpageseo',
    'local seo tools': 'localseotools',
    'technical seo tools': 'technicalseo',
    'ai search visibility aeo geo tools': 'aeotools',
    'backlink analysis link building tools': 'backlinktools',
    'ads library platforms competitor ads tools': 'adslibraries',
    'ad landing page builders': 'landingpagebuilders',
    'landing page teardown galleries inspiration collection': 'landingpageteardowns',
    'ad design tools': 'addesign',
    'ad copywriting tools': 'adcopytools',
    'campaign management bulk editing': 'campaignmanagement',
    'cross platform paid social management': 'paidsocial',
    'social listening monitoring tools': 'sociallistening',
    'social media scheduling publishing tools': 'socialscheduling',
    'social media competitor analysis tools': 'socialcompetitor',
    'social media analytics platforms': 'socialanalytics',
    'bio link in bio tools': 'linkinbio',
    'content planning collaboration management tools': 'contentcollab',
    'social media visual post design tools lite': 'socialdesign',
    'all major social media platforms': 'socialplatforms',
    'community engagement inbox management': 'inboxmanagement',
    'blog articles newsletter publishing platforms': 'publishing',
    'content repurposing tools': 'repurposing',
    'cms content management system': 'cms',
    'ugc user generated content tools': 'ugctools',
    'content planning editorial calendar tools': 'editorialcalendar',
    'content distribution syndication tools': 'distribution',
    'digital asset content library management': 'assetmanagement',
    'short form video creation platform': 'shortformvideo',
    'email marketing campaigns platforms': 'emailplatforms',
    'email finder tools': 'emailfinder',
    'email design inspiration collection': 'emailinspiration',
    'email design builder tools no code drag drop': 'emailbuilders',
    'email crm customer data tools': 'emailcrm',
    'newsletter creation publishing': 'newsletterpublishing',
    'influencer discovery search platforms': 'influencerdiscovery',
    'influencer audience authenticity analysis': 'influenceraudit',
    'influencer campaign management': 'influencercampaigns',
    'ugc user generated content collection management': 'ugccollection',
    'influencer campaign tracking reporting': 'influencertracking',
    'customer relationship management crm': 'crm',
    'lead capture lead generation tools': 'leadgen',
    'lead enrichment data collection': 'leadenrichment',
    'sales funnel pipeline management': 'salesfunnel',
    'marketing automation platforms': 'automation',
    'chatgpt plugins for marketers': 'chatgptplugins',
    'mcp servers for marketers': 'mcpservers',
    'image gen ai tools': 'imagegen',
    'ai video gen tools': 'aivideo',
    'no code ai workflow automation tool marketing automation': 'aiworkflow',
    'ai writing assistants': 'aiwriting',
    'graphic design creative suites': 'designsuites',
    'social media design tools': 'socialdesigntools',
    'photo editing background removal tools': 'photoediting',
    'infographic data visualization design tools': 'infographics',
    'video editing tools lite': 'videoediting',
    'short form video reels creation tools': 'reelstools',
    'animation motion graphics tools': 'animation',
    'thumbnail ad creative design tools': 'thumbnails',
    'url shorteners branded link management': 'urlshorteners',
    'qr code generators': 'qrcodes',
    'screenshot webpage capture tools': 'screenshots',
    'website technology lookup tools': 'techlookup',
    'marketing calculators conversion utilities': 'calculators',
  },
  copywriting: {
    'specific youtube playlists videos': 'ytubeplaylists',
    'blogs publications magazines': 'blogs',
    'ads libraries competitor ads research': 'adslibraries',
    'general competitor research spy tools': 'competitorresearch',
    'keyword research tools': 'keywordresearch',
    'search trend discovery tools': 'researchtools',
    'landing page teardown galleries inspiration collection': 'landingpageteardowns',
    'ad landing page builders': 'landingpagebuilders',
    'job boards remote hybrid on site': 'jobboards',
    'internships entry jobs platforms': 'internships',
    'find startups launch directories': 'recentlyfundedstartups',
    'freelance services you can provide': 'freelanceservice',
    'mcp servers for writers': 'mcpservers',
    'chatgpt plugins for writers': 'chatgptplugins',
    'core text gen ai llms': 'llms',
    'image gen ai tools': 'imagegen',
    'copy ad design tools': 'designtools',
    'all in one writer s toolkit': 'writerstoolkit',
    /*
      ⚠️ TWO DIFFERENT Chrome extension pages in this domain, and they are NOT duplicates:
      [1.2] "Chrome Extensions" is the live 15-row copywriting-specific list, while
      [2.2] "Chrome Extension" (singular) is a separate 23-row general writer's set. Giving
      them the same slug would make one silently overwrite the other.
    */
    'chrome extension': 'writerextensions',
    'all in one work management tool second brain': 'workmanagement',
    'collaboration whiteboard tools': 'whiteboards',
    'video communication screen sharing': 'videocalls',
    'screen recording tools': 'screenrecording',
    'ai stock photos videos': 'aistock',
    'fonts typography': 'fonts',
    'icons libraries': 'icons',
    'events meetups conferences': 'designevents',
    'subreddits': 'subreddits',
    'discord servers': 'discordservers',
    'slack communities groups': 'slackgroups',
    'online forums discussions communities': 'onlineforums',
    'x accounts communities': 'xaccounts',
  },
};
const SLUGS = SLUGIFY[KEY] ?? {};

const prisma = new PrismaClient();

/*
  ⚠️ --root makes this a HIERARCHICAL run. A hierarchical domain (webdev, appdev) has no
  __main__; it has several section_based root pages, each acting as its own __main__ for the
  subtree beneath it. The root is ALSO the scope: in webdev 37 slugs exist under both
  `withcode` and `nocode`, so a domain-wide lookup returns the wrong page about half the
  time. Everything below is therefore confined to the chosen root's subtree, and the Notion
  map and output workbook are named per root so two roots never overwrite each other.
  Without --root the behaviour is exactly as before, which is what the 29 direct domains use.
*/
const notion = JSON.parse(fs.readFileSync(`scripts/notion/out/${KEY}-notion.json`, 'utf8'));
const domain = await prisma.domain.findFirst({ where: { slug: DOMAIN }, select: { id: true, name: true, pageType: true } });

const main = ROOT
  ? await prisma.page.findFirst({ where: { domainId: domain.id, slug: ROOT, parentId: null }, select: { id: true, sections: true } })
  : await prisma.page.findFirst({ where: { domainId: domain.id, slug: '__main__' }, select: { id: true, sections: true } });
if (!main) throw new Error(ROOT ? `no top-level page "${ROOT}" in /${DOMAIN}` : `no __main__ in /${DOMAIN}`);

const allPages = await prisma.page.findMany({
  where: { domainId: domain.id, slug: { not: '__main__' } },
  select: {
    id: true, slug: true, title: true, parentId: true, contentType: true, status: true,
    description: true, metaDescription: true,
    table: { select: { data: true } }, richTextContent: { select: { wordCount: true } },
  },
});
/*
  Restrict to the root's subtree. Pages under a sibling root must not be matchable, or the
  sheet will propose UPDATEs that rewrite the wrong root's content.
*/
const kidsOf = new Map();
for (const pg of allPages) {
  if (!kidsOf.has(pg.parentId)) kidsOf.set(pg.parentId, []);
  kidsOf.get(pg.parentId).push(pg);
}
const pages = ROOT ? (() => {
  const out = [];
  (function walk(id) { for (const c of (kidsOf.get(id) ?? [])) { out.push(c); walk(c.id); } })(main.id);
  return out;
})() : allPages;
if (ROOT) console.log(`root /${ROOT}: ${pages.length} pages in subtree (domain has ${allPages.length})`);

const nav = new Set((main.sections || []).flatMap((s) => s.pageIds || []));

/*
  ⚠️ The version marker is spelled every possible way across these pages: [Final-2.0],
  [ Final- 2.0 ], [F - 2.0], [ F -1.0]. A pattern anchored on one spelling leaves the marker
  in the key and every match silently fails. "Commimg Soon" is likewise a real typo.
*/
const clean = (s) => String(s)
  // ⚠️ [Final-0. 0] in videography puts a SPACE inside the version number, and
  // [ Final-1.0 ] / [FInal-0.0] / [FInl-0.0] vary case and spelling. Allow whitespace
  // between every part — a marker left in the title leaks straight into the URL slug
  // (discordserversfinal00), which is only caught by eye.
  /*
    ⚠️ The version marker is not always "[Final-0.0]". importexport uses "[F- Only India ]"
    and "[F-Only India]" — a status note, not a number. The old pattern required digits
    after the dash, so "f only india" leaked into the match key and broke every SLUGIFY
    lookup for those pages. Accept any short bracketed note that starts with F.
  */
  .replace(/\[\s*f[a-z]*\s*-?[^\]]{0,24}\]/ig, '')
  .replace(/\(\s*\d+\s*\)/g, '')
  .replace(/\(?\s*com\w*\s+soon\s*\)?/ig, '')
  .replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}️]/gu, '')
  /*
    ⚠️ Fold accents BEFORE stripping non-ASCII, or the letter vanishes instead of
    degrading: "Coworking Cafés" became "coworking caf s", so the SLUGIFY key never
    matched and the slug shipped as a 24-char truncation.
  */
  .normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const live = pages.map((p) => ({ ...p, key: clean(p.title), top: p.parentId === main.id }));
const bySlug = {};
for (const p of live) {
  const prev = bySlug[p.slug];
  if (!prev || ((nav.has(p.id) ? 2 : 0) + (p.top ? 1 : 0)) > ((nav.has(prev.id) ? 2 : 0) + (prev.top ? 1 : 0))) bySlug[p.slug] = p;
}

/*
  ⚠️ Slugs claimed by MANUAL_MATCH are RESERVED. Without this, a Notion page earlier in
  the document can win a live page by loose substring match and leave the page that was
  explicitly pinned to it with nothing — videography's §4.2 "Sound Effects & Ambient
  Audio Libraries" ate the live soundeffects page out from under §6.1 "Sound Effects".
*/
/*
  ⚠️ NEVER_MATCH: live slugs the auto-matcher must not claim, even on a good title match.
  Removing a MANUAL_MATCH entry is NOT enough — the fuzzy matcher will re-claim the page
  by title similarity. dropshipping/deliverypartners is Indian couriers (BlueDart, DTDC,
  XpressBees); Notion's "Third-party Fulfilment providers (3PL)" is US/international
  warehouses. The titles match, the content does not, so the page is kept-but-unlisted
  and Notion's version comes in as a separate new page.
*/
const NEVER_MATCH = {
  dropshipping: ['deliverypartners'],
  /*
    va/invoice is 313 words of PROSE explaining what a freelance invoice is — a child of
    the `questionaries` subcategory_list, beside contract(347w) and clientquestionnaire(381w).
    Notion's "Invoice generation tools" is a 10-row tool directory. The titles match, the
    content does not; auto-matching would write a table over the prose and destroy it.
  */
  /*
    portfoliobuilding(153w) and networking(267w) are PROSE explaining what a portfolio is
    and why networking matters. Notion's pages of the same name are tool directories —
    platforms to host a portfolio, and apps to find local events. Same subject, different
    artefact. Auto-matching flips contentType rich_text -> table and the prose stops
    rendering, so Notion's versions come in as separate pages instead.
  */
  va: ['invoice', 'portfoliobuilding', 'networking'],
  /*
    gaming/tournaments(18r) and gaming/esportgames(9r) are lists of GAME TITLES
    (Valorant, CS:GO, Dota 2, Clash of Clans), not tool directories. Notion's
    "Esports Tournament Directories" and "Esports Game Directories" are PLATFORMS for
    finding tournaments and tracking ecosystems. The titles are near-identical and the
    fuzzy matcher claims them; the content is unrelated. Both stay kept-but-unlisted.
    experts(8r) and topindiangamers(8r) are PEOPLE to follow, and Notion has no
    follow-list section at all, so they are guarded for the same reason.
  */
  gaming: ['tournaments', 'esportgames', 'experts', 'topindiangamers'],
  /*
    webdev/withcode: three live rich_text pages whose Notion namesakes are TOOL TABLES.
    niches(68w) lists types of website; portfoliobuilding(153w) explains what a portfolio
    is; networking(268w) explains why networking matters. Notion's versions are lists of
    platforms. Option B was chosen for the same pages in /va: keep the prose, let the
    tables arrive as separate pages.
  */
  'webdev-withcode': ['niches', 'portfoliobuilding', 'networking'],
  /*
    appdev/android: the same prose-vs-tools trap. niches(29w), networking(267w),
    portfolio(153w), personalbranding(599w) and services(397w) are explanatory text;
    Notion's namesakes are tool tables. Option B throughout: keep the prose, let the
    tables arrive as separate pages.
  */
  'appdev-android': ['niches', 'networking', 'portfolio', 'personalbranding', 'services'],
  /*
    appdev/ios: the same prose pages, under this root's own slugs. niches(29w),
    networking(267w), portfoliobuilding(153w), personalbranding(599w) and
    definingservices(366w) are explanatory text; Notion's namesakes are tool tables.
    Note the slugs differ from /android (portfoliobuilding not portfolio,
    definingservices not services), so this list cannot be shared with it.
  */
  'appdev-ios': ['niches', 'networking', 'portfoliobuilding', 'personalbranding', 'definingservices'],
  /*
    appdev/crossplatform: the same prose pages again. definingservices is a
    subcategory_list here rather than rich_text, so only the four text pages are guarded.
  */
  'appdev-crossplatform': ['niches', 'networking', 'portfoliobuilding', 'personalbranding'],
};
const RESERVED = new Set([
  ...Object.values(RENAMES),
  ...(NEVER_MATCH[KEY] ?? []),
]);
const used = new Set();
const rows = [];
for (const s of notion.sections) {
  let pos = 0;
  for (const np of s.pages) {
    pos++;
    const k = clean(np.title);
    let match = null;
    if (RENAMES[k]) match = bySlug[RENAMES[k]] ?? null;
    else {
      const free = (x) => !used.has(x.id) && !RESERVED.has(x.slug);
      let c = live.filter((x) => x.key === k && free(x));
      if (!c.length) c = live.filter((x) => (x.key.includes(k) || k.includes(x.key)) && k.length > 6 && free(x));
      // ⚠️ Prefer a TOP-LEVEL page — a nested page winning the match is the Facebook Groups bug.
      c.sort((a, b) => (b.top ? 1 : 0) - (a.top ? 1 : 0));
      match = c[0] ?? null;
    }
    if (match) used.add(match.id);

    rows.push({
      SecOrder: s.order, Col: s.column,
      'Section title (Notion)': s.title,
      'Section title (final)': s.title,
      Pos: pos,
      'Title (proposed)': np.title.replace(/\[[^\]]*\]/g, '').replace(/\(\s*\d+\s*\)/g, '').replace(/\s{2,}/g, ' ').trim(),
      'URL slug': match ? match.slug : (SLUGS[k] ?? k.replace(/\s+/g, '').slice(0, 24)),
      Action: match ? 'UPDATE' : 'CREATE',
      'Content type': match ? match.contentType : 'table',
      Status: /com\w*\s+soon/i.test(np.title) ? 'UPCOMING' : 'PUBLISHED',
      Icon: '',
      Description: match?.description ?? '',
      'Search description': match?.metaDescription ?? '',
      'Target countries': 'ALL',
      'Live rows': match ? (match.table?.data?.rows?.length ?? 0) : 0,
      'Live words': match ? (match.richTextContent?.wordCount ?? 0) : 0,
      'In nav now': match ? (nav.has(match.id) ? 'yes' : 'NO') : '',
      'Top level': match ? (match.top ? 'yes' : 'NO — CHECK') : '',
      Matched: RENAMES[k] ? 'manual (renamed in Notion)' : (match ? 'auto' : ''),
      'Notion title': np.title,
      notionId: np.id,
      'Notion ID': np.id,
    });
  }
}

const dropped = live.filter((p) => !used.has(p.id) && nav.has(p.id)).map((p) => ({
  Slug: p.slug, Title: p.title, Type: p.contentType,
  Rows: p.table?.data?.rows?.length ?? 0,
  Words: p.richTextContent?.wordCount ?? 0,
  Note: 'in the live nav, NOT in Notion — decide: keep, merge, or retire',
  Decision: 'KEEP BUT UNLIST — stays in the database, drops out of the nav sections',
}));

const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), 'Pages');
XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(
  notion.sections.map((s) => ({ SecOrder: s.order, Col: s.column, 'Section title (Notion)': s.title, 'Section title (final)': s.title, Pages: s.pages.length }))), 'Sections');
XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(dropped), 'Not in Notion');

const OUT = `scripts/notion/out/${KEY}-pages.xlsx`;
XLSX.writeFile(wb, OUT);   // ⚠️ EBUSY if open in Excel — close it and re-run rather than skipping the review.

console.log(`\nnotion entries : ${rows.length}`);
console.log(`  UPDATE : ${rows.filter((r) => r.Action === 'UPDATE').length}`);
console.log(`  CREATE : ${rows.filter((r) => r.Action === 'CREATE').length}`);
console.log(`  manual : ${rows.filter((r) => String(r.Matched).startsWith('manual')).length}`);
const dupe = [...new Set(rows.map((r) => r['URL slug']).filter((s, i, a) => a.indexOf(s) !== i))];
console.log(`duplicate slugs in the sheet: ${dupe.length ? dupe.join(', ') : 'none'}`);
console.log(`\nlive nav pages Notion drops: ${dropped.length}`);
dropped.forEach((x) => console.log(`  ${x.Slug.padEnd(20)} ${String(x.Rows).padStart(3)}r ${String(x.Words).padStart(5)}w  ${x.Title.slice(0, 38)}`));
console.log(`\n${OUT}`);
await prisma.$disconnect();
