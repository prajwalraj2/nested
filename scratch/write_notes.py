import io, re

# roadmap file slug -> (branch lines, note)
B = {
'webdev-frontend': [("Framework (~12)","React · Vue · Svelte · Angular","group"),
                    ("Specialise (final)","Performance · A11y · Design Systems · PWA · WebGL","right")],
'webdev-backend': [("Language & runtime (~3)","Node/TS · Python · Go · Java/Kotlin · C#/.NET","group"),
                   ("Database (~10)","PostgreSQL · MySQL · MongoDB","group"),
                   ("Deploy target (~24)","AWS · GCP · Azure","group")],
'webdev-fullstack': [("Stack (~8)","Next.js · MERN · Django+React · Rails · Laravel · .NET","group"),
                     ("Where it runs (~26)","Vercel/Netlify · AWS · VPS+Docker","group")],
'appdev-android': [("Where next (final)","KMP/Flutter · Wear OS · TV/Auto · AOSP · Perf & Build","right")],
'appdev-ios': [("Where next (final)","visionOS · watchOS · Core ML · Metal/SceneKit · Platform Perf","right")],
'appdev-crossplatform': [("Framework (~4, early)","Flutter · React Native · KMP · .NET MAUI","group"),
                         ("Where next (final)","Desktop · Embedded/Native · At scale · Going native","right")],
'datascience-dataanalyst': [("BI tool (~14)","Power BI · Tableau · Looker","group"),
                            ("Specialisms (final)","Product · Marketing/Growth · Finance/Ops · Analytics Eng","right")],
'datascience-dataengineer': [("Cloud platform (~18)","AWS · GCP · Azure","group"),
                             ("Warehouse (~20)","Snowflake · Databricks · BigQuery","group")],
'datascience-datascientist': [("Specialise (final)","NLP/LLMs · CV · Causal Inference · Time Series · RecSys","right")],
'datascience-mlengineer': [("Serving platform (~22)","SageMaker · Vertex AI · Self-hosted K8s","group"),
                           ("Directions (final)","LLM/Inference · RecSys · Edge ML · ML Platform","right")],
'gamedev': [("Engine (~5, early)","Unity · Unreal · Godot","group"),
            ("Discipline (final)","Gameplay · Graphics · Tools/Engine · Tech Art · Design · Audio","right")],
'cybersecurity-redteam': [("Attack surface (~16)","Web App · Network/AD · Mobile · Cloud · Wireless/Physical","group"),
                          ("Directions (final)","Exploit Dev · Malware/C2 · SocEng · Adversary Emulation · Bug Bounty","right")],
'cybersecurity-blueteam': [("SIEM platform (~18)","Splunk · Sentinel · Elastic","group"),
                           ("Directions (final)","Detection Eng · DFIR · Threat Intel · Cloud Sec · Sec Eng · GRC","right")],
'videoediting': [("Pick Your NLE (~3)","Resolve · Premiere · Final Cut · CapCut","group"),
                 ("Specialise (final)","Short-form · YouTube · Wedding · Corporate · Narrative · MoGraph","right")],
'animation': [("2D or 3D (~5, after the 12 principles)","2D (Harmony/Animate) · MoGraph (AE) · 3D (Blender/Maya)","group"),
              ("Specialise (final)","Character · Rigging/TD · MoGraph · Storyboard · Game · Stop-motion","right")],
'vfx': [("Pick Your Compositor (~4)","Nuke · After Effects · Fusion · Blender","group"),
        ("Specialise (final)","Comp · FX/sim · Lighting · Matchmove · Roto/paint · Generalist","right")],
'videography': [("Camera System (~3)","Sony · Canon · Panasonic · Blackmagic · Phone","group"),
                ("Getting Paid (~13)","Freelance · Production co · In-house · Stock","group"),
                ("Specialise (final)","Weddings · Commercial · Doc · Music video · Real estate · Corporate","right")],
'youtuber': [("Format & Niche (~2)","Talking-head · Tutorial · Vlog · Faceless · Shorts-first","group"),
             ("Monetisation (~12)","AdSense · Sponsorships · Affiliate · Own products","group")],
'photography': [("Camera System (~2)","Sony E · Canon RF · Nikon Z · Fuji X · M4/3 · Phone","group"),
                ("Editing Workflow (~8)","Lightroom+PS · Capture One · DxO/ON1 · Darktable","group"),
                ("Specialise (final)","Wedding · Wildlife · Product · Street · Real estate · Sport","right")],
'podcasting': [("Audio-only or Video (~2)","Audio-only · Video-first · Audio + clips","group"),
               ("Recording/Editing SW (~5)","Audacity · Audition · Reaper · Descript · GarageBand","group"),
               ("Monetisation (~14)","Sponsorships · Listener support · Premium feed · Lead-gen","group")],
'devops': [("Pick a Cloud (~7)","AWS · Azure · GCP","group"),
           ("CI/CD Platform (~12)","GitHub Actions · GitLab CI · Jenkins · Argo CD","group"),
           ("Specialise (final)","SRE · Platform eng · Cloud architecture · DevSecOps · MLOps","right")],
'arvr': [("Pick Your Engine (~4)","Unity · Unreal · WebXR","group"),
         ("Target Platform (~6)","Quest · Vision Pro · SteamVR · Mobile AR · HoloLens","group"),
         ("Specialise (final)","VR games · Enterprise sims · AR retail · WebXR · Healthcare · Digital twins","right")],
'blockchain': [("Chain Ecosystem (~5)","Ethereum/EVM · Solana · Bitcoin+L2 · Cosmos/Polkadot","group"),
               ("Specialise (final)","DeFi · NFTs · Security audit · Infra/nodes · DAOs · Wallets","right")],
'contentwriting': [("Where You Write (~8)","Blog/SEO · Long-form · Technical docs · Scripts · Newsletters","group"),
                   ("Specialise (final)","B2B SaaS · Health/YMYL · Finance · Technical · Ecommerce","right")],
'copywriting': [("Pick Your Format (~7)","Landing pages · Email/sales · Ads · Direct response · UX microcopy","group"),
                ("Getting Paid (~12)","Freelance direct · Agency · In-house · Retainer/fractional","group")],
'digitalmarketing-seo': [("SEO by Site Type (~9)","Ecommerce · Local · International · Publisher · SaaS/programmatic","group"),
                         ("Specialise (final)","Technical · Content/editorial · Digital PR · In-house · Agency","right")],
'digitalmarketing-paidads': [("Pick Your Platform (~5)","Google · Meta · LinkedIn · TikTok · Amazon","group"),
                             ("Bidding Model (~8)","Manual CPC · Target CPA/ROAS · Max conv · Max conv value","group"),
                             ("Specialise (final)","Ecommerce/DTC · B2B demand gen · App install · Agency · In-house growth","right")],
'digitalmarketing-contentlifecycle': [("Primary Channel (~6)","Owned blog/SEO · Email · Organic social · Community · Partnerships","group"),
                                      ("Automation Platform (~10)","HubSpot · Marketo · Klaviyo · Braze · Customer.io","group")],
'socialmediamarketing': [("Pick Your Platform (~5)","Instagram · TikTok · LinkedIn · YouTube · X/Threads · Pinterest","group"),
                         ("Specialise (final)","Brand social · Creator · Social commerce · Influencer · Paid social","right")],
'smm': [("Scheduling Stack (~6)","Later · Buffer · Hootsuite · Sprout · Native","group"),
        ("Who You Work For (~12)","In-house · Agency · Freelance · Creator-side","group")],
'affiliatemarketing': [("Pick Your Niche (~3)","Software/SaaS · Finance · Health · Home/gear · Travel","group"),
                       ("Traffic Source (~6)","SEO blog · YouTube · Email · Paid media · Short-form","group"),
                       ("Programme Type (~9)","Networks · In-house/direct · Amazon Associates · Marketplaces","group")],
'emailmarketing': [("Pick Your ESP (~5)","Mailchimp · Klaviyo · Kit · Brevo · HubSpot · Customer.io","group"),
                   ("Specialise (final)","Ecommerce lifecycle · B2B nurture · Newsletter/media · Deliverability","right")],
'gen-ai': [("Model & Provider (~4)","Anthropic · OpenAI · Google · Open-weight local","group"),
           ("Orchestration Framework (~8)","LangGraph · Claude Agent SDK · OpenAI Agents SDK · CrewAI · LlamaIndex · raw loop","group"),
           ("Specialise (final)","RAG · Agentic/MCP · Multimodal · Evals · AI product eng","right")],
'aimldl': [("DL Framework (~9)","PyTorch · TensorFlow/Keras · JAX","group"),
           ("Specialise (final)","CV · NLP/LLMs · RL · Speech · Graph ML · Research vs applied","right")],
}

NOTE = {
 'youtuber': "⚠️ **No terminal `right` — deliberate.** The \"what kind of channel\" decision happens at step 2 (format & niche). A terminal fan-out would restate a choice the learner already made.",
 'podcasting': "⚠️ **No terminal `right` — deliberate.** The \"what kind of show\" decision happens at step 2 (audio-only vs video). A terminal fan-out would restate it.",
 'webdev-fullstack': "⚠️ **No terminal `right` — deliberate.** Full-stack's terminal direction *is* the Frontend and Backend roadmaps. Link out rather than fake a branch.",
 'webdev-backend': "⚠️ The only 3-branch roadmap in the sweep. If heavy on the page, **Database** is the weakest and collapses cleanly into one step with a sheet comparison.\n>\n> ⚠️ Cloud sheet: keep this **shallower than DevOps**, which owns cloud. Here it is only \"where does my API run and what does it cost\".",
 'datascience-dataengineer': "⚠️ Cloud sheet: keep **shallower than DevOps**, which owns cloud. Here it is \"which warehouse and pipeline services am I locked into\".",
 'devops': "⚠️ **This roadmap owns cloud.** Its cloud sheet is the deepest of the three (IAM, networking, cost, multi-account). Write this one first; WebDev Backend and Data Engineer are deliberately shallower.",
 'copywriting': "⚠️ **Re-test at authoring: Persuasion frameworks (AIDA/PAS/BAB/4Ps).** Rejected in the sweep as four phrasings of one funnel — but structurally identical to Product Design's Prioritisation, which was wrongly rejected first. Highest-risk call in the sweep.",
 'aimldl': "⚠️ **DL Framework passes at exactly 3 children.** If JAX or TF/Keras cannot be justified as a live choice, it drops to 2 and becomes a sheet sentence instead.",
 'gen-ai': "⚠️ **Vector stores (Pinecone/Weaviate/pgvector) were rejected** — interchangeable behind a thin interface, the choice carries little learning. Closest call in this roadmap; re-test if the drafted sheet says \"choose one\".",
 'blockchain': "⚠️ **Hardhat vs Foundry rejected** — only 2 children and most Solidity devs read both. Re-test if a third option emerges.",
}

done=0
for slug,branches in B.items():
    path=f'Roadmap/content/{slug}.md'
    t=io.open(path,encoding='utf-8').read()
    rows='\n'.join(f"| {s} | {k} | `{c}` |" for s,k,c in branches)
    blk=(f"\n**Branch plan — from the 2026-12-08 sweep. {len(branches)} branch"
         f"{'es' if len(branches)>1 else ''}.**\n\n"
         "| Step (approx) | Children | Connector |\n| --- | --- | --- |\n"+rows+"\n")
    if slug in NOTE: blk += f"\n> {NOTE[slug]}\n"
    blk += ("\n⚠️ Proposals, not decisions. Re-run the R2 test against the tree you actually\n"
            "draft — see `../ROADMAP-PLAN.md` → BRANCH SWEEP and R2.\n")
    anchor='## Topic tree\n'
    assert anchor in t, slug
    t=t.replace(anchor, anchor+blk, 1)
    io.open(path,'w',encoding='utf-8').write(t)
    done+=1
print('wrote branch plans into', done, 'files')
