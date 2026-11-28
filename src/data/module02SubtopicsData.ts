import { BilingualText } from '../types/module01Pilot';
import { FrameworkAdaptiveHint } from '../types/academyFramework';
import { M02OrgPresetId, M02SubtopicId, M02VisualSceneId } from '../types/module02Visual';
import { M02SearchTabId } from './module02Section0102Data';

export interface M02OrgPreset {
  id: M02OrgPresetId;
  shortLabel: string;
  orgName: string;
  domain: string;
  authorizedIp: string;
  industry: string;
  missionBadge: string;
  summary: BilingualText;
  assetHighlights: Record<string, string>;
}

export const M02_ORG_PRESETS: M02OrgPreset[] = [
  {
    id: 'atlas-fintech',
    shortLabel: 'Atlas Meridian (Default)',
    orgName: 'Atlas Meridian Holdings',
    domain: 'atlasmeridian.example',
    authorizedIp: '203.0.113.50',
    industry: 'Enterprise Financial Services (CB-RECON-01)',
    missionBadge: 'Primary Authorized Mission: CB-RECON-01',
    summary: {
      en: 'Atlas Meridian Holdings operates public web portals, staging environments, investor document archives, and a remote-access edge VPN gateway. Every reconnaissance action must stay strictly inside atlasmeridian.example and 203.0.113.50.',
      te: 'అట్లాస్ మెరిడియన్ హోల్డింగ్స్ పబ్లిక్ వెబ్ పోర్టల్స్, స్టేజింగ్ ఎన్విరాన్‌మెంట్స్, డాక్యుమెంట్ ఆర్కైవ్స్ మరియు VPN గేట్‌వేను నడుపుతుంది. ప్రతి రికానసెన్స్ చర్య atlasmeridian.example మరియు 203.0.113.50 పరిధిలోనే ఉండాలి.',
    },
    assetHighlights: {
      'asset-search': 'Indexed investor PDFs, helpdesk notes, and forgotten staging.atlasmeridian.example URLs.',
      'asset-web': 'Primary corporate site (www.atlasmeridian.example) exposing CMS headers and robots.txt entries.',
      'asset-staging': 'Pre-production UAT subdomain (staging.atlasmeridian.example) inadvertently indexed by search crawlers.',
      'asset-vpn': 'Edge remote-access portal (vpn.atlasmeridian.example on 203.0.113.50) exposing vendor login metadata.',
      'asset-hiring': 'Public engineering job descriptions listing cloud stack, SIEM platform, and identity provider clues.',
      'asset-cdn': 'Shared third-party CDN edge & payment partner infrastructure — explicitly OUT OF SCOPE.',
    },
  },
  {
    id: 'meridian-hospital',
    shortLabel: 'Hospital',
    orgName: 'Meridian Care Hospital',
    domain: 'meridiancare.example',
    authorizedIp: '198.51.100.24',
    industry: 'Healthcare Network (Illustrative Preset)',
    missionBadge: 'Scenario Preset: Healthcare Perimeter',
    summary: {
      en: 'Healthcare organizations expose patient appointment portals, telehealth gateways, clinic PDFs, and remote clinician VPNs. Passive OSINT reveals exposed administrative PDFs without ever touching live medical systems.',
      te: 'ఆసుపత్రులు పేషెంట్ పోర్టల్స్, టెలిహెల్త్ గేట్‌వేలు మరియు డాక్టర్ VPNలను కలిగి ఉంటాయి. పాసివ్ OSINT ద్వారా లైవ్ మెడికల్ సిస్టమ్స్‌ను తాకకుండానే పబ్లిక్ ఎక్స్‌పోజర్‌లను గుర్తించవచ్చు.',
    },
    assetHighlights: {
      'asset-search': 'Public patient intake PDFs and clinic schedule sheets carrying author metadata.',
      'asset-web': 'Main hospital portal (www.meridiancare.example) and patient login redirect endpoints.',
      'asset-staging': 'Test lab-results portal (uat-portal.meridiancare.example) accidentally linked in an old PDF.',
      'asset-vpn': 'Clinician remote-access gateway (remote.meridiancare.example) visible in certificate transparency logs.',
      'asset-hiring': 'IT postings mentioning EHR software version and firewall vendor.',
      'asset-cdn': 'External insurance clearinghouse API — strictly OUT OF SCOPE.',
    },
  },
  {
    id: 'apex-bank',
    shortLabel: 'Bank',
    orgName: 'Apex Retail Bank',
    domain: 'apexretailbank.example',
    authorizedIp: '192.0.2.88',
    industry: 'Retail Banking (Illustrative Preset)',
    missionBadge: 'Scenario Preset: Banking Perimeter',
    summary: {
      en: 'Retail banks maintain high-trust online banking sites, ATM locator APIs, investor disclosures, and tightly controlled VPN gateways. Scope discipline prevents accidental interaction with payment networks.',
      te: 'బ్యాంకులు ఆన్‌లైన్ బ్యాంకింగ్ పోర్టల్స్, ఇన్వెస్టర్ రిపోర్టులు మరియు VPN గేట్‌వేలను నిర్వహిస్తాయి. స్కోప్ నియమాలు పేమెంట్ నెట్‌వర్క్‌లకు ఆటంకం కలగకుండా కాపాడతాయి.',
    },
    assetHighlights: {
      'asset-search': 'Quarterly PDF disclosures, branch notices, and archived developer documentation.',
      'asset-web': 'Retail portal (www.apexretailbank.example) with strict HSTS and WAF headers.',
      'asset-staging': 'Partner sandbox portal (sandbox.apexretailbank.example) discovered via passive subdomain dorking.',
      'asset-vpn': 'Branch operations VPN (gw.apexretailbank.example) revealing TLS certificate SANs.',
      'asset-hiring': 'Security engineer postings detailing SOC stack and cloud architecture.',
      'asset-cdn': 'National interbank card switch — strictly OUT OF SCOPE.',
    },
  },
  {
    id: 'cloudforge-saas',
    shortLabel: 'SaaS Company',
    orgName: 'CloudForge DevOps',
    domain: 'cloudforge.example',
    authorizedIp: '203.0.113.110',
    industry: 'B2B Cloud SaaS (Illustrative Preset)',
    missionBadge: 'Scenario Preset: Cloud SaaS Footprint',
    summary: {
      en: 'Fast-growing SaaS teams frequently leave public status pages, API docs, build artifacts, and developer sandboxes indexed across search engines and banner registries.',
      te: 'వేగంగా పెరుగుతున్న SaaS సంస్థల పబ్లిక్ API డాక్స్, స్టేటస్ పేజీలు మరియు డెవలపర్ శాండ్‌బాక్స్‌లు సెర్చ్ ఇంజిన్‌లలో ఇండెక్స్ అయ్యే అవకాశం ఉంటుంది.',
    },
    assetHighlights: {
      'asset-search': 'Public OpenAPI specs, customer onboarding PDFs, and cached changelog pages.',
      'asset-web': 'Marketing & docs hub (www.cloudforge.example) linking to status and support portals.',
      'asset-staging': 'Preview build subdomain (dev-api.cloudforge.example) left publicly discoverable.',
      'asset-vpn': 'Engineering WireGuard / SSL VPN gateway (vpn.cloudforge.example) on edge IP.',
      'asset-hiring': 'Public GitHub org & engineering blog revealing Kubernetes and CI/CD toolchain.',
      'asset-cdn': 'Multi-tenant cloud provider control plane — strictly OUT OF SCOPE.',
    },
  },
];

export interface M02PipelineStage {
  id: string;
  label: string;
  sublabel: string;
  boundary: 'passive' | 'gate' | 'active' | 'blocked';
  detail: BilingualText;
}

export interface M02SubtopicTeachingSpec {
  id: M02SubtopicId;
  sectionCode: 'Section 01' | 'Section 02';
  title: string;
  shortLabel: string;
  defaultSceneId: M02VisualSceneId;
  lab01TabId?: M02SearchTabId;
  prerequisite: string;
  objectives: string[];
  dailyLifeAnalogy: BilingualText;
  atlasExample: string;
  defensiveCountermeasure: string;
  explanation: BilingualText;
  transcript: BilingualText;
  interactionInstruction: BilingualText;
  guidedPausePrompt: BilingualText;
  adaptiveHints: FrameworkAdaptiveHint[];
  pipelineTitle?: string;
  pipelineTruthLabel?: 'Conceptual' | 'Simulated';
  pipelineStages?: M02PipelineStage[];
}

export const M02_SUBTOPIC_SPECS: Record<M02SubtopicId, M02SubtopicTeachingSpec> = {
  'm02-sub-concepts': {
    id: 'm02-sub-concepts',
    sectionCode: 'Section 01',
    title: 'Footprinting Concepts & Attack Surface',
    shortLabel: 'Footprinting Concepts',
    defaultSceneId: 'm02-scene-1-footprint',
    prerequisite: 'Module 01: CIA Triad & Basic Networking',
    objectives: [
      'Define footprinting as structured, authorized pre-attack intelligence gathering.',
      'Identify the major external asset categories that form an organization’s attack surface.',
      'Explain why defenders perform footprinting to discover exposures before adversaries do.',
    ],
    dailyLifeAnalogy: {
      en: 'Before securing a campus, a safety auditor checks public maps, building directories, and visible entrances from the street — without trying any locked doors.',
      te: 'ఒక క్యాంపస్ భద్రతను తనిఖీ చేసే ముందు, బయటి నుండే పబ్లిక్ మ్యాప్స్ మరియు ప్రవేశ ద్వారాలను గమనించడం లాంటిది — తాళం వేసిన తలుపులను తాకకుండా.',
    },
    atlasExample: 'Mapping Atlas Meridian’s 6 external surface categories before running a single query.',
    defensiveCountermeasure: 'Maintain an external Attack Surface Management (ASM) inventory and decommission forgotten subdomains.',
    explanation: {
      en: 'Footprinting builds a verified blueprint of an organization’s public footprint — domains, subdomains, documents, portals, and perimeter gateways — before any technical testing begins.',
      te: 'ఫుట్‌ప్రింటింగ్ అంటే ఏ సాంకేతిక పరీక్ష ప్రారంభించే ముందు సంస్థ యొక్క పబ్లిక్ డొమైన్‌లు, సబ్‌డొమైన్‌లు, డాక్యుమెంట్లు మరియు గేట్‌వేల స్పష్టమైన చిత్రాన్ని రూపొందించడం.',
    },
    transcript: {
      en: 'Welcome to Module 02, Section 01: Footprinting Concepts. In ethical hacking, reconnaissance is never guesswork. Look at the live topology in the centre workspace: every modern organization leaves public breadcrumbs across search engines, job boards, staging portals, and VPN edges. Inspect at least three nodes to see what data leaks passively and which third-party systems stay strictly off-limits.',
      te: 'మాడ్యూల్ 02, సెక్షన్ 01: ఫుట్‌ప్రింటింగ్ కాన్సెప్ట్స్‌కు స్వాగతం. ఎథికల్ హ్యాకింగ్‌లో రికానసెన్స్ అనేది అంచనా కాదు — క్రమబద్ధమైన సమాచార సేకరణ. మధ్యలోని టోపాలజీ మ్యాప్‌లో కనీసం మూడు నోడ్స్‌పై క్లిక్ చేసి ఏ సమాచారం పబ్లిక్‌గా కనిపిస్తుందో మరియు ఏది స్కోప్ బయట ఉందో పరిశీలించండి.',
    },
    interactionInstruction: {
      en: 'Click at least 3 nodes on the animated Attack-Surface Topology Map and test switching organization presets.',
      te: 'యానిమేటెడ్ అటాక్-సర్ఫేస్ టోపాలజీ మ్యాప్‌లో కనీసం 3 నోడ్స్‌పై క్లిక్ చేసి, సంస్థ ప్రీసెట్‌లను మార్చి చూడండి.',
    },
    guidedPausePrompt: {
      en: 'Pause & Interact: Click at least 3 glowing nodes on the Atlas Meridian topology map to compare passive OSINT sources against out-of-scope boundaries.',
      te: 'ఆగి ప్రయత్నించండి: అట్లాస్ మెరిడియన్ టోపాలజీ మ్యాప్‌లో కనీసం 3 నోడ్స్‌పై క్లిక్ చేసి పాసివ్ OSINT మరియు స్కోప్ హద్దులను పోల్చండి.',
    },
    adaptiveHints: [
      {
        tier: 1,
        text: {
          en: 'Notice the line styles on the SVG map: green dashed lines represent passive collection (zero packets sent to target servers).',
          te: 'SVG మ్యాప్‌లోని లైన్ రంగులను గమనించండి: ఆకుపచ్చ డాష్ లైన్లు పాసివ్ సేకరణను సూచిస్తాయి.',
        },
      },
      {
        tier: 2,
        text: {
          en: 'Compare "Staging & Dev Subdomains" with "Third-Party Vendor CDN" — one is owned by Atlas Meridian, the other belongs to an external vendor.',
          te: 'Staging సబ్‌డొమైన్ మరియు Third-Party Vendor CDN మధ్య తేడాను గమనించండి — ఒకటి సంస్థది, మరొకటి బయటి వెండర్‌ది.',
        },
      },
      {
        tier: 3,
        text: {
          en: 'Switch the organization preset to Hospital or Bank to see how the exact same 6 footprinting categories apply across every industry.',
          te: 'హాస్పిటల్ లేదా బ్యాంక్ ప్రీసెట్‌కు మార్చి అదే 6 ఫుట్‌ప్రింటింగ్ వర్గాలు అన్ని రంగాల్లో ఎలా వర్తిస్తాయో చూడండి.',
        },
      },
    ],
  },

  'm02-sub-scope': {
    id: 'm02-sub-scope',
    sectionCode: 'Section 01',
    title: 'Passive vs. Active Footprinting & Scope Gate',
    shortLabel: 'Passive vs Active & Scope',
    defaultSceneId: 'm02-scene-2-scope-gate',
    prerequisite: 'Footprinting Concepts & Attack Surface',
    objectives: [
      'Distinguish passive footprinting (third-party caches/registries) from active footprinting (direct packets to target).',
      'Apply a Rules of Engagement (RoE) Scope Gate before executing any query or probe.',
      'Recognize why unauthorized active probing creates legal, operational, and detection risks.',
    ],
    dailyLifeAnalogy: {
      en: 'Reading a restaurant’s menu posted online is passive; walking inside and asking staff about their back-office safe is active — and visiting the neighbor’s shop is out of scope.',
      te: 'రెస్టారెంట్ మెనూను ఆన్‌లైన్‌లో చూడటం పాసివ్; లోపలికి వెళ్లి సిబ్బందిని ప్రశ్నించడం యాక్టివ్ — పక్క దుకాణాన్ని తనిఖీ చేయడం స్కోప్ బయట పని.',
    },
    atlasExample: 'Passing every Atlas Meridian action through the Written Scope Gate before opening search or banner tools.',
    defensiveCountermeasure: 'Define explicit written authorization boundaries and monitor perimeter logs for unauthorized active probes.',
    explanation: {
      en: 'Passive footprinting collects public intelligence from third-party indexes without sending packets to target infrastructure. Active footprinting interacts directly with authorized target hosts and leaves server/IDS logs.',
      te: 'పాసివ్ ఫుట్‌ప్రింటింగ్ థర్డ్-పార్టీ ఇండెక్స్‌ల నుండి టార్గెట్ సర్వర్లకు ప్యాకెట్లు పంపకుండా సమాచారం సేకరిస్తుంది. యాక్టివ్ ఫుట్‌ప్రింటింగ్ నేరుగా టార్గెట్‌తో సంభాషిస్తుంది మరియు లాగ్స్‌ను వదులుతుంది.',
    },
    transcript: {
      en: 'Before any tool runs, an ethical hacker enforces the Scope Gate. Test all three modes in the interactive Scope Gate SVG: Passive stays completely off target logs, Active touches authorized hosts and triggers telemetry, and Out-of-Scope is blocked immediately even if a host looks interesting.',
      te: 'ఏ టూల్ రన్ చేసే ముందైనా ఎథికల్ హ్యాకర్ స్కోప్ గేట్‌ను పాటించాలి. ఇంటరాక్టివ్ స్కోప్ గేట్‌లో Passive, Active మరియు Out-of-Scope మోడ్‌లను పరీక్షించి తేడాను గమనించండి.',
    },
    interactionInstruction: {
      en: 'Toggle Passive, Active, and Out-of-Scope modes in the Scope Gate diagram to observe packet flow and log impact.',
      te: 'స్కోప్ గేట్‌లో Passive, Active మరియు Out-of-Scope మోడ్‌లను మార్చి ప్యాకెట్ ప్రవాహం మరియు లాగ్ ప్రభావాన్ని చూడండి.',
    },
    guidedPausePrompt: {
      en: 'Pause & Interact: Test Passive, Active, and Out-of-Scope paths in the Scope Gate visual before advancing to Search Engine Mechanics.',
      te: 'ఆగి ప్రయత్నించండి: సెర్చ్ ఇంజిన్ మెకానిక్స్‌కు వెళ్లే ముందు స్కోప్ గేట్‌లో మూడు మార్గాలను పరీక్షించండి.',
    },
    adaptiveHints: [
      {
        tier: 1,
        text: {
          en: 'Ask one golden question: "Does my machine send a network packet directly to the target’s server?" If No → Passive; if Yes → Active.',
          te: '"నా కంప్యూటర్ నుండి నేరుగా టార్గెట్ సర్వర్‌కు నెట్‌వర్క్ ప్యాకెట్ వెళుతుందా?" అనే ప్రశ్న అడగండి. లేకపోతే పాసివ్; వెళితే యాక్టివ్.',
        },
      },
      {
        tier: 2,
        text: {
          en: 'Even a passive query becomes an ethical violation if it targets a customer, vendor, or sibling company not listed in the Rules of Engagement.',
          te: 'Rules of Engagement లో లేని వెండర్ లేదా ఇతర సంస్థను టార్గెట్ చేస్తే అది స్కోప్ ఉల్లంఘన అవుతుంది.',
        },
      },
    ],
  },

  'm02-sub-google': {
    id: 'm02-sub-google',
    sectionCode: 'Section 02',
    title: 'Search Engine Footprinting & Advanced Google Hacking',
    shortLabel: 'Google Operators & Dorks',
    defaultSceneId: 'm02-scene-3-search-mechanics',
    lab01TabId: 'google-ops',
    prerequisite: 'Passive vs. Active Footprinting',
    objectives: [
      'Understand how web crawlers build inverted indexes that expose forgotten pages and documents.',
      'Combine Google operators (site:, -site:, filetype:, inurl:, intitle:) to narrow thousands of results into high-signal exposures.',
      'Capture verified search artifacts into the CB-RECON-01 Evidence Portfolio.',
    ],
    dailyLifeAnalogy: {
      en: 'Using search operators is like asking a librarian not just for "books about Atlas," but specifically "PDF blueprints from the staging cabinet, excluding public brochures."',
      te: 'సెర్చ్ ఆపరేటర్లు అంటే లైబ్రేరియన్‌ను సాధారణ పుస్తకాలు కాకుండా, ఖచ్చితంగా పబ్లిక్ బ్రోచర్లు మినహాయించి స్టేజింగ్ PDF ఫైళ్లను మాత్రమే అడగడం లాంటిది.',
    },
    atlasExample: 'site:atlasmeridian.example -site:www.atlasmeridian.example filetype:pdf',
    defensiveCountermeasure: 'Remove unintended public files, enforce authentication on staging apps, and use X-Robots-Tag / noindex properly (never rely on robots.txt alone to hide secrets).',
    explanation: {
      en: 'Advanced Google Hacking (dorking) chains precision search operators to query a search engine’s cached index passively — discovering forgotten subdomains, exposed PDFs, and administrative login pages without scanning the target.',
      te: 'అడ్వాన్స్‌డ్ గూగుల్ హ్యాకింగ్ (డార్కింగ్) అంటే సెర్చ్ ఆపరేటర్లను కలిపి టార్గెట్‌ను స్కాన్ చేయకుండానే సెర్చ్ ఇంజిన్ క్యాష్ నుండి సబ్‌డొమైన్‌లు మరియు డాక్యుమెంట్లను గుర్తించడం.',
    },
    transcript: {
      en: 'Search engines crawl billions of public pages daily and store them in an inverted index. When an analyst types site:atlasmeridian.example -site:www.atlasmeridian.example filetype:pdf, the query runs strictly against the search engine’s index — zero packets hit Atlas Meridian servers. Watch the animated pipeline step by step, then launch Tab 1 in Scene 5 to run live operator queries and log evidence.',
      te: 'సెర్చ్ ఇంజిన్లు ప్రతిరోజూ కోట్లాది పబ్లిక్ పేజీలను క్రాల్ చేసి ఇండెక్స్‌లో నిల్వ చేస్తాయి. site:, -site:, filetype: వంటి ఆపరేటర్లను ఉపయోగించినప్పుడు అభ్యర్థన సెర్చ్ ఇంజిన్ ఇండెక్స్‌లోనే జరుగుతుంది — టార్గెట్ సర్వర్‌కు ప్యాకెట్లు వెళ్ళవు. యానిమేటెడ్ పైప్‌లైన్ చూసి, ఆపై సీన్ 5లో స్వయంగా ప్రాక్టీస్ చేయండి.',
    },
    interactionInstruction: {
      en: 'Step through the Search Index & Dork animated pipeline, then run combined operators in Scene 5 Tab 1 and capture evidence.',
      te: 'సెర్చ్ ఇండెక్స్ & డార్క్ యానిమేటెడ్ పైప్‌లైన్‌ను స్టెప్-బై-స్టెప్ చూసి, సీన్ 5 ట్యాబ్ 1లో ఆపరేటర్లను పరీక్షించండి.',
    },
    guidedPausePrompt: {
      en: 'Pause & Interact: Step through the animated Google Dork pipeline and complete the Student Decision Checkpoint before opening the live lab.',
      te: 'ఆగి ప్రయత్నించండి: యానిమేటెడ్ గూగుల్ డార్క్ పైప్‌లైన్ చూసి, డిసిషన్ చెక్‌పాయింట్ పూర్తి చేయండి.',
    },
    adaptiveHints: [
      {
        tier: 1,
        text: {
          en: 'Start broad with site:atlasmeridian.example, then subtract noise using -site:www.atlasmeridian.example.',
          te: 'ముందుగా site:atlasmeridian.example తో ప్రారంభించి, -site:www.atlasmeridian.example తో మెయిన్ సైట్ ఫలితాలను తొలగించండి.',
        },
      },
      {
        tier: 2,
        text: {
          en: 'Chain filetype:pdf or inurl:login alongside site: to isolate high-value documents or portals quickly.',
          te: 'ముఖ్యమైన ఫైళ్లను లేదా లాగిన్ పేజీలను గుర్తించడానికి filetype:pdf లేదా inurl:login ను జోడించండి.',
        },
      },
      {
        tier: 3,
        text: {
          en: 'Always note the Analyst Caveat when logging evidence: search cache entries may be stale until authorized live verification.',
          te: 'ఆధారాన్ని సేవ్ చేసేటప్పుడు సెర్చ్ క్యాష్ పాతది కావచ్చు అనే పరిమితిని (limitation) తప్పనిసరిగా నమోదు చేయండి.',
        },
      },
    ],
    pipelineTitle: 'Watch: Search Crawler → Inverted Index → Operator Funnel → Passive Discovery',
    pipelineTruthLabel: 'Conceptual',
    pipelineStages: [
      {
        id: 'g-1',
        label: '1. Public Crawl',
        sublabel: 'Search bot indexes public URLs',
        boundary: 'passive',
        detail: {
          en: 'Search engine crawlers automatically index public pages, PDFs, and accidentally unauthenticated staging URLs.',
          te: 'సెర్చ్ ఇంజిన్ క్రావలర్లు పబ్లిక్ పేజీలు, PDFలు మరియు ఆథెంటికేషన్ లేని స్టేజింగ్ URLలను ఇండెక్స్ చేస్తాయి.',
        },
      },
      {
        id: 'g-2',
        label: '2. Scope Anchor',
        sublabel: 'site:atlasmeridian.example',
        boundary: 'gate',
        detail: {
          en: 'The analyst anchors every query with site:atlasmeridian.example so results remain strictly inside authorized written scope.',
          te: 'site:atlasmeridian.example ఆపరేటర్ ఫలితాలను అధీకృత స్కోప్ పరిధిలోనే ఉంచుతుంది.',
        },
      },
      {
        id: 'g-3',
        label: '3. Operator Funnel',
        sublabel: '-site:www + filetype:pdf',
        boundary: 'passive',
        detail: {
          en: 'Exclusion (-site:www) and artifact filters (filetype:, inurl:, intitle:) cut marketing noise down to exposed portals and documents.',
          te: '-site:www మరియు filetype:/inurl: ఫిల్టర్లు సాధారణ పేజీలను తొలగించి సున్నితమైన ఫైళ్లను చూపుతాయి.',
        },
      },
      {
        id: 'g-4',
        label: '4. Passive Evidence',
        sublabel: '0 packets sent to target',
        boundary: 'passive',
        detail: {
          en: 'The analyst records the indexed URL and caveats in CB-RECON-01 Evidence Portfolio — zero packets hit target servers unless the link is clicked.',
          te: 'విశ్లేషకుడు ఆధారాన్ని CB-RECON-01 పోర్ట్‌ఫోలియోలో నమోదు చేస్తారు — లింక్ క్లిక్ చేయనంతవరకు టార్గెట్‌కు ప్యాకెట్లు వెళ్ళవు.',
        },
      },
    ],
  },

  'm02-sub-ghdb': {
    id: 'm02-sub-ghdb',
    sectionCode: 'Section 02',
    title: 'Google Hacking Database (GHDB)',
    shortLabel: 'GHDB Database',
    defaultSceneId: 'm02-scene-5-search-suite',
    lab01TabId: 'ghdb',
    prerequisite: 'Advanced Google Hacking Operators',
    objectives: [
      'Explain how the Exploit-DB Google Hacking Database (GHDB) categorizes reusable dork patterns.',
      'Adapt generic GHDB entries safely by scoping them to an authorized domain.',
      'Differentiate defensive self-auditing with GHDB from unauthorized mass dorking.',
    ],
    dailyLifeAnalogy: {
      en: 'GHDB is like a building inspector’s master checklist of common unlocked-window patterns — safe when applied to a property you are hired to inspect, illegal on strangers’ homes.',
      te: 'GHDB అనేది సాధారణ భద్రతా లోపాల చెక్‌లిస్ట్ లాంటిది — అనుమతి ఉన్న సంస్థను ఆడిట్ చేయడానికి సురక్షితం, అనుమతి లేకుండా వాడటం చట్టవిరుద్ధం.',
    },
    atlasExample: 'Adapting a simulated GHDB "Files Containing Juicy Info" pattern with site:atlasmeridian.example.',
    defensiveCountermeasure: 'Run scheduled authorized GHDB self-checks against your own domains to catch accidental public disclosures early.',
    explanation: {
      en: 'The Google Hacking Database (GHDB) is a community-curated catalog of search dorks organized into categories like Footholds, Files Containing Juicy Info, Sensitive Directories, and Vulnerable Servers. In this academy, GHDB entries run against a safe simulated dataset.',
      te: 'గూగుల్ హ్యాకింగ్ డేటాబేస్ (GHDB) అనేది సున్నితమైన ఫైళ్లు, డైరెక్టరీలు మరియు లాగిన్ పోర్టళ్లను గుర్తించే సెర్చ్ డార్క్‌ల సేకరణ. ఈ అకాడమీలో GHDB సురక్షితమైన సిమ్యులేటెడ్ డేటాసెట్‌పై నడుస్తుంది.',
    },
    transcript: {
      en: 'You are now focusing on the Google Hacking Database (GHDB). Never run a raw GHDB dork blindly across the open internet — always bind it to your authorized scope with site:atlasmeridian.example. Remember: our GHDB browser uses a curated simulated dataset for safe classroom practice.',
      te: 'ఇప్పుడు మీరు గూగుల్ హ్యాకింగ్ డేటాబేస్ (GHDB) పై దృష్టి సారిస్తున్నారు. రా GHDB డార్క్‌ను ఎప్పుడూ ఓపెన్ ఇంటర్నెట్‌లో రన్ చేయకండి — ఎల్లప్పుడూ site:atlasmeridian.example వంటి అధీకృత స్కోప్‌ను జోడించండి.',
    },
    interactionInstruction: {
      en: 'Filter the simulated GHDB catalog by category, apply an authorized domain scope, inspect safe matches, and capture an evidence record.',
      te: 'సిమ్యులేటెడ్ GHDB కేటలాగ్‌లో వర్గాన్ని ఎంచుకొని, స్కోప్ జోడించి ఆధారాన్ని సేవ్ చేయండి.',
    },
    guidedPausePrompt: {
      en: 'Pause & Interact: Inspect a simulated GHDB category in Tab 2 and verify how adding site:atlasmeridian.example restricts the blast radius.',
      te: 'ఆగి ప్రయత్నించండి: ట్యాబ్ 2లో GHDB కేటగిరీని పరిశీలించి site:atlasmeridian.example ఎలా స్కోప్‌ను పరిమితం చేస్తుందో చూడండి.',
    },
    adaptiveHints: [
      {
        tier: 1,
        text: {
          en: 'Notice how raw GHDB signatures search globally — without a site: scope anchor, they match unrelated organizations.',
          te: 'సాధారణ GHDB సిగ్నేచర్లు మొత్తం ఇంటర్నెట్‌లో శోధిస్తాయి — site: ఆపరేటర్ లేకుండా అవి అనధికార సంస్థలను కూడా చూపుతాయి.',
        },
      },
      {
        tier: 2,
        text: {
          en: 'Check categories like "Sensitive Directories" and "Files Containing Juicy Info" to see why index listings and backup files are top audit findings.',
          te: '"Sensitive Directories" మరియు "Files Containing Juicy Info" వర్గాలను పరిశీలించి బ్యాకప్ ఫైళ్ల ప్రమాదాన్ని తెలుసుకోండి.',
        },
      },
      {
        tier: 3,
        text: {
          en: 'Always record the remediation alongside the GHDB finding: disable directory listing (Options -Indexes) and remove backup files from web roots.',
          te: 'ప్రతి GHDB ఫైండింగ్‌తో పాటు డైరెక్టరీ లిస్టింగ్ ఆఫ్ చేయడం వంటి నివారణ చర్యను కూడా నమోదు చేయండి.',
        },
      },
    ],
    pipelineTitle: 'Watch: GHDB Catalog → Scope Binding → Simulated Audit Match → Hardening',
    pipelineTruthLabel: 'Simulated',
    pipelineStages: [
      {
        id: 'gh-1',
        label: '1. GHDB Category',
        sublabel: 'Curated dork signature',
        boundary: 'passive',
        detail: {
          en: 'Analyst selects a known exposure pattern (e.g., intitle:"index of" backup or exposed config/PDF templates).',
          te: 'విశ్లేషకుడు సున్నితమైన డైరెక్టరీ లేదా ఫైల్ నమూనాను ఎంచుకుంటారు.',
        },
      },
      {
        id: 'gh-2',
        label: '2. Scope Binding',
        sublabel: 'Prepend site:authorized',
        boundary: 'gate',
        detail: {
          en: 'Before executing, the analyst binds the generic dork with site:atlasmeridian.example so zero third-party targets are queried.',
          te: 'అమలు చేయడానికి ముందు site:atlasmeridian.example జోడించి థర్డ్-పార్టీ టార్గెట్‌లను నిరోధిస్తారు.',
        },
      },
      {
        id: 'gh-3',
        label: '3. Simulated Match',
        sublabel: 'Classroom dataset lookup',
        boundary: 'passive',
        detail: {
          en: 'The simulated GHDB dataset reveals indexed exposures (e.g., staging docs or directory listings) safely in the browser.',
          te: 'సిమ్యులేటెడ్ డేటాసెట్ సురక్షితంగా బ్రౌజర్‌లో ఎక్స్‌పోజ్ అయిన ఫైళ్లను చూపుతుంది.',
        },
      },
      {
        id: 'gh-4',
        label: '4. Audit & Remediate',
        sublabel: 'Log EV + Disable Indexes',
        boundary: 'passive',
        detail: {
          en: 'Evidence is logged to CB-RECON-01 paired with defensive remediation (disable autoindex, enforce auth, purge cache).',
          te: 'ఆధారాన్ని CB-RECON-01లో నమోదు చేసి, ఆటోఇండెక్స్ నిలిపివేయడం వంటి నివారణ సూచిస్తారు.',
        },
      },
    ],
  },

  'm02-sub-ai-dorking': {
    id: 'm02-sub-ai-dorking',
    sectionCode: 'Section 02',
    title: 'AI-Assisted Google Hacking',
    shortLabel: 'AI Google Hacking',
    defaultSceneId: 'm02-scene-3-search-mechanics',
    lab01TabId: 'ai-dorking',
    prerequisite: 'Google Operators & GHDB',
    objectives: [
      'Use AI assistants to brainstorm structured search-operator combinations faster.',
      'Enforce a mandatory Analyst Audit Gate to catch hallucinated operators, over-broad queries, or out-of-scope domains.',
      'Document why AI output is a draft hypothesis — never blind authority.',
    ],
    dailyLifeAnalogy: {
      en: 'An AI assistant is like a fast junior intern drafting search requests: helpful for speed, but the licensed senior auditor signs off every single line before it goes out.',
      te: 'AI అసిస్టెంట్ అనేది వేగంగా డ్రాఫ్ట్ రాసే జూనియర్ ఇంటర్న్ లాంటిది — వేగం కోసం ఉపయోగపడుతుంది కానీ సీనియర్ ఆడిటర్ ప్రతి లైన్‌ను తనిఖీ చేసిన తర్వాతే అమలు చేయాలి.',
    },
    atlasExample: 'Auditing an AI-drafted query that accidentally drops site:atlasmeridian.example or invents an invalid operator.',
    defensiveCountermeasure: 'Establish AI-use governance in security teams requiring scope validation and zero confidential data pasted into public LLMs.',
    explanation: {
      en: 'CEH v13 AI teaches analysts to accelerate operator drafting with LLMs while enforcing a strict Analyst Audit Gate: verify operator syntax, verify authorized domain scope, and reject unsafe or hallucinated suggestions.',
      te: 'CEH v13 AI లో LLM సహాయంతో సెర్చ్ ఆపరేటర్లను వేగంగా రూపొందించవచ్చు, కానీ తప్పనిసరిగా మానవ ధృవీకరణ (Analyst Audit Gate) ద్వారా సింటాక్స్ మరియు స్కోప్‌ను తనిఖీ చేయాలి.',
    },
    transcript: {
      en: 'AI-Assisted Google Hacking can save time when brainstorming dork combinations, but AI models frequently hallucinate non-existent operators or forget your scope anchor. Watch how the Analyst Audit Gate intercepts an unsafe draft before execution, then test the Verification Gate live in Scene 5 Tab 3.',
      te: 'AI-అసిస్టెడ్ గూగుల్ హ్యాకింగ్ సమయాన్ని ఆదా చేస్తుంది, కానీ AI కొన్నిసార్లు తప్పు ఆపరేటర్లను సృష్టించవచ్చు లేదా స్కోప్ ఆపరేటర్‌ను మర్చిపోవచ్చు. హ్యూమన్ వెరిఫికేషన్ గేట్ ఎలా రక్షణ ఇస్తుందో చూసి, సీన్ 5 ట్యాబ్ 3లో పరీక్షించండి.',
    },
    interactionInstruction: {
      en: 'Inspect the AI Draft → Analyst Audit Gate flow, then audit AI-generated dorks in Scene 5 Tab 3.',
      te: 'AI డ్రాఫ్ట్ → హ్యూమన్ వెరిఫికేషన్ గేట్ ప్రవాహాన్ని పరిశీలించి, సీన్ 5 ట్యాబ్ 3లో AI డార్క్‌లను ఆడిట్ చేయండి.',
    },
    guidedPausePrompt: {
      en: 'Pause & Interact: Watch how the Analyst Audit Gate blocks unsafe AI queries, then practice auditing drafts in Tab 3.',
      te: 'ఆగి ప్రయత్నించండి: హ్యూమన్ వెరిఫికేషన్ గేట్ అసురక్షిత AI క్వెరీలను ఎలా ఆపుతుందో చూడండి.',
    },
    adaptiveHints: [
      {
        tier: 1,
        text: {
          en: 'Check three things on every AI-drafted query: (1) valid Google operators, (2) explicit site: scope anchor, (3) zero exploitation intent.',
          te: 'ప్రతి AI క్వెరీలో మూడు అంశాలు తనిఖీ చేయండి: (1) సరైన ఆపరేటర్లు, (2) ఖచ్చితమైన site: స్కోప్, (3) ఎక్స్‌ప్లాయిట్ ఉద్దేశ్యం లేకపోవడం.',
        },
      },
      {
        tier: 2,
        text: {
          en: 'Beware of hallucinated operators like "password:" or "vuln:" — Google does not support them, and blindly running unverified queries wastes time or leaks scope.',
          te: '"password:" లేదా "vuln:" వంటి లేని ఆపరేటర్లను AI సృష్టించవచ్చు — వాటిని ఎప్పుడూ ధృవీకరించకుండా రన్ చేయకండి.',
        },
      },
      {
        tier: 3,
        text: {
          en: 'Never paste confidential client credentials, internal IP maps, or private RoE documents into an external unapproved LLM.',
          te: 'రహస్య క్లయింట్ వివరాలు లేదా ఇంటర్నల్ IP మ్యాప్స్‌ను అనుమతి లేని పబ్లిక్ LLMలలో ఎప్పుడూ పేస్ట్ చేయకండి.',
        },
      },
    ],
    pipelineTitle: 'Watch: Analyst Goal → AI Draft → Analyst Audit Gate → Safe Execution',
    pipelineTruthLabel: 'Simulated',
    pipelineStages: [
      {
        id: 'ai-1',
        label: '1. Recon Goal',
        sublabel: 'Find exposed Atlas PDFs',
        boundary: 'passive',
        detail: {
          en: 'Analyst defines a clear, authorized objective without leaking sensitive internal client secrets into the prompt.',
          te: 'విశ్లేషకుడు రహస్య సమాచారాన్ని వెల్లడించకుండా స్పష్టమైన లక్ష్యాన్ని నిర్వచిస్తారు.',
        },
      },
      {
        id: 'ai-2',
        label: '2. LLM Draft',
        sublabel: 'Candidate dorks generated',
        boundary: 'passive',
        detail: {
          en: 'AI proposes candidate operator strings — some useful, others missing site: scope or containing hallucinated syntax.',
          te: 'AI కొన్ని డార్క్ సూచనలను ఇస్తుంది — కొన్నింటిలో స్కోప్ లోపించవచ్చు లేదా తప్పు సింటాక్స్ ఉండవచ్చు.',
        },
      },
      {
        id: 'ai-3',
        label: '3. Human Audit Gate',
        sublabel: 'Reject invalid / out-of-scope',
        boundary: 'blocked',
        detail: {
          en: 'Mandatory Analyst Audit Gate blocks out-of-scope or hallucinated queries and approves only clean, scoped operators.',
          te: 'హ్యూమన్ వెరిఫికేషన్ గేట్ తప్పు లేదా స్కోప్ బయట క్వెరీలను ఆపివేసి సురక్షితమైన వాటిని మాత్రమే అనుమతిస్తుంది.',
        },
      },
      {
        id: 'ai-4',
        label: '4. Approved Query',
        sublabel: 'Verified passive search',
        boundary: 'gate',
        detail: {
          en: 'Only the human-verified query runs against the search index and feeds evidence into CB-RECON-01.',
          te: 'మానవ ధృవీకరణ పొందిన క్వెరీ మాత్రమే అమలై ఆధారాలను అందిస్తుంది.',
        },
      },
    ],
  },

  'm02-sub-vpn': {
    id: 'm02-sub-vpn',
    sectionCode: 'Section 02',
    title: 'VPN Footprinting',
    shortLabel: 'VPN Footprinting',
    defaultSceneId: 'm02-scene-3-search-mechanics',
    lab01TabId: 'vpn-footprint',
    prerequisite: 'Attack Surface Mapping & Passive Reconnaissance',
    objectives: [
      'Identify how external VPN portals reveal vendor fingerprints, login URLs, and TLS certificate metadata.',
      'Distinguish passive VPN discovery (search/DNS/CT logs) from prohibited credential stuffing or brute force.',
      'Connect exposed VPN findings to hardening controls (MFA, split-banner hygiene, patch management, IP allow-listing).',
    ],
    dailyLifeAnalogy: {
      en: 'Spotting a company’s branded employee entrance door and reading the lock manufacturer’s logo from the sidewalk is footprinting; trying keys on that lock is an attack.',
      te: 'బయటి నుండి ఉద్యోగుల ప్రవేశ ద్వారం మరియు తాళం బ్రాండ్ పేరును గమనించడం ఫుట్‌ప్రింటింగ్; తాళం చెవితో తెరవడానికి ప్రయత్నించడం దాడి.',
    },
    atlasExample: 'Discovering vpn.atlasmeridian.example metadata passively and evaluating simulated hardening toggles.',
    defensiveCountermeasure: 'Enforce phishing-resistant MFA, patch VPN appliances rapidly, suppress version banners, and apply rate-limiting/geo-controls.',
    explanation: {
      en: 'VPN Footprinting locates internet-facing remote-access portals (e.g., vpn.atlasmeridian.example) using search dorks, DNS names, and certificate metadata so defenders can harden high-value perimeter gateways. Note: the VPN risk gauge in our lab is an Illustrative Teaching Metric (Simulated).',
      te: 'VPN ఫుట్‌ప్రింటింగ్ ద్వారా ఇంటర్నెట్‌లో కనిపించే రిమోట్-యాక్సెస్ పోర్టళ్లను గుర్తించి, వాటికి MFA మరియు ప్యాచింగ్ వంటి రక్షణ చర్యలను బలోపేతం చేస్తారు. గమనిక: ల్యాబ్‌లోని రిస్క్ స్కోర్ ఒక సిమ్యులేటెడ్ టీచింగ్ మెట్రిక్ మాత్రమే.',
    },
    transcript: {
      en: 'Remote-access VPN gateways sit directly on an organization’s perimeter, making them prime targets for credential theft and zero-day exploits. In VPN Footprinting, we locate vpn.atlasmeridian.example passively via search metadata and certificates — never by guessing passwords. Test the hardening toggles in Scene 5 Tab 4 and observe the Illustrative Teaching Metric (Simulated).',
      te: 'VPN గేట్‌వేలు సంస్థ అంచున ఉంటాయి, కాబట్టి అవి దాడులకు ప్రధాన లక్ష్యంగా ఉంటాయి. VPN ఫుట్‌ప్రింటింగ్‌లో పాస్‌వర్డ్‌లను అంచనా వేయకుండా పాసివ్‌గా పోర్టల్ మెటాడేటాను మాత్రమే గుర్తిస్తాము. సీన్ 5 ట్యాబ్ 4లో హార్డెనింగ్ కంట్రోల్స్‌ను పరీక్షించండి.',
    },
    interactionInstruction: {
      en: 'Watch the VPN Perimeter Discovery pipeline, then test hardening controls in Scene 5 Tab 4 and capture a defensive recommendation.',
      te: 'VPN పెరిమీటర్ పైప్‌లైన్ చూసి, సీన్ 5 ట్యాబ్ 4లో హార్డెనింగ్ కంట్రోల్స్‌ను పరీక్షించండి.',
    },
    guidedPausePrompt: {
      en: 'Pause & Interact: Trace how passive VPN portal discovery stays distinct from brute-force attacks, then test hardening controls in Tab 4.',
      te: 'ఆగి ప్రయత్నించండి: పాసివ్ VPN గుర్తింపు మరియు బ్రూట్-ఫోర్స్ దాడి మధ్య తేడాను గమనించి, ట్యాబ్ 4లో హార్డెనింగ్ పరీక్షించండి.',
    },
    adaptiveHints: [
      {
        tier: 1,
        text: {
          en: 'Look at what passive search & TLS certificates reveal: hostname (vpn.atlasmeridian.example), vendor UI fingerprint, and certificate SANs.',
          te: 'పాసివ్ సెర్చ్ మరియు TLS సర్టిఫికెట్లు ఏమి చూపుతాయో గమనించండి: హోస్ట్‌నేమ్, వెండర్ ఫింగర్‌ప్రింట్ మరియు SAN వివరాలు.',
        },
      },
      {
        tier: 2,
        text: {
          en: 'Remember the rule: NEVER test credentials or exploit CVEs during Footprinting (Module 02). Document the exposure and hardening priority instead.',
          te: 'ఫుట్‌ప్రింటింగ్ దశలో ఎప్పుడూ పాస్‌వర్డ్‌లు పరీక్షించకండి లేదా CVEలను ఎక్స్‌ప్లాయిట్ చేయకండి — ఎక్స్‌పోజర్ మరియు నివారణను మాత్రమే నమోదు చేయండి.',
        },
      },
      {
        tier: 3,
        text: {
          en: 'Remember the VPN Risk Meter in Tab 4 is explicitly an Illustrative Teaching Metric (Simulated), not a live vulnerability scanner score.',
          te: 'ట్యాబ్ 4లోని VPN రిస్క్ మీటర్ లైవ్ స్కానర్ స్కోర్ కాదు — అది కేవలం అవగాహన కోసం రూపొందించిన సిమ్యులేటెడ్ మెట్రిక్.',
        },
      },
    ],
    pipelineTitle: 'Watch: Perimeter Discovery → Vendor Metadata → Risk Review (Simulated) → Hardening',
    pipelineTruthLabel: 'Simulated',
    pipelineStages: [
      {
        id: 'vpn-1',
        label: '1. Passive Discovery',
        sublabel: 'inurl:vpn + CT logs',
        boundary: 'passive',
        detail: {
          en: 'Search indexes and Certificate Transparency logs reveal vpn.atlasmeridian.example without sending auth traffic.',
          te: 'సెర్చ్ ఇండెక్స్ మరియు సర్టిఫికెట్ లాగ్స్ ద్వారా vpn.atlasmeridian.example పాసివ్‌గా కనిపిస్తుంది.',
        },
      },
      {
        id: 'vpn-2',
        label: '2. Banner Metadata',
        sublabel: 'Vendor & SSL/IKE clues',
        boundary: 'passive',
        detail: {
          en: 'Indexed login titles and cached service banners hint at VPN appliance vendor and exposed firmware era.',
          te: 'ఇండెక్స్ అయిన లాగిన్ పేజీలు మరియు బ్యానర్ల ద్వారా VPN వెండర్ మరియు వెర్షన్ సూచనలు తెలుస్తాయి.',
        },
      },
      {
        id: 'vpn-3',
        label: '3. Attack Boundary',
        sublabel: 'No brute-force / exploits',
        boundary: 'blocked',
        detail: {
          en: 'Ethical footprinting stops strictly at documentation — password spraying or exploit attempts are out of phase and blocked.',
          te: 'ఎథికల్ ఫుట్‌ప్రింటింగ్ డాక్యుమెంటేషన్ వద్దే ఆగిపోతుంది — పాస్‌వర్డ్ స్ప్రేయింగ్ అనుమతించబడదు.',
        },
      },
      {
        id: 'vpn-4',
        label: '4. Hardening Plan',
        sublabel: 'MFA + Patch + Banner Trim',
        boundary: 'gate',
        detail: {
          en: 'Analyst recommends phishing-resistant MFA, rapid CVE patching, and banner minimization in CB-RECON-01.',
          te: 'విశ్లేషకుడు MFA, తక్షణ ప్యాచింగ్ మరియు బ్యానర్ తగ్గింపును సిఫార్సు చేస్తారు.',
        },
      },
    ],
  },

  'm02-sub-shodan': {
    id: 'm02-sub-shodan',
    sectionCode: 'Section 02',
    title: 'Shodan — Internet-Connected Asset Intelligence',
    shortLabel: 'Shodan Banners',
    defaultSceneId: 'm02-scene-3-search-mechanics',
    lab01TabId: 'shodan',
    prerequisite: 'Ports, Service Banners & Scope Gate',
    objectives: [
      'Explain how Shodan differs from Google (indexing service banners, open ports, IPs, and TLS certificates instead of web pages).',
      'Query a simulated Shodan dataset strictly against authorized target IP 203.0.113.50.',
      'Verify why the Scope Guardrail blocks queries against unauthorized IP addresses.',
    ],
    dailyLifeAnalogy: {
      en: 'Google indexes the posters inside shop windows (web pages); Shodan indexes the street numbers, door types, and intercom model numbers on the outside of every building (ports & banners).',
      te: 'గూగుల్ వెబ్ పేజీలను (దుకాణం లోపలి పోస్టర్లు) ఇండెక్స్ చేస్తుంది; షోడాన్ పోర్ట్‌లు, IPలు మరియు సర్వీస్ బ్యానర్లను (భవనం బయటి నంబర్లు, తలుపు రకాలు) ఇండెక్స్ చేస్తుంది.',
    },
    atlasExample: 'Querying simulated Shodan banner records for authorized Atlas Meridian IP 203.0.113.50 while blocking unauthorized IPs.',
    defensiveCountermeasure: 'Close unnecessary internet-facing ports, restrict management interfaces behind VPN/Zero-Trust, and minimize verbose service banners.',
    explanation: {
      en: 'Shodan is a search engine for internet-connected devices and service banners (IPs, open ports, HTTP/SSH/TLS headers). Because queries run against Shodan’s cached database rather than directly scanning the host, querying an authorized IP is passive reconnaissance — provided strict IP scope guardrails are enforced.',
      te: 'షోడాన్ అనేది ఇంటర్నెట్‌కు కనెక్ట్ అయిన డివైస్‌లు, ఓపెన్ పోర్ట్‌లు మరియు సర్వీస్ బ్యానర్ల సెర్చ్ ఇంజిన్. ఇది షోడాన్ డేటాబేస్ నుండి సమాచారం ఇస్తుంది కాబట్టి అధీకృత IP (203.0.113.50) పై శోధించడం పాసివ్ రికానసెన్స్ అవుతుంది.',
    },
    transcript: {
      en: 'Unlike Google, which indexes web pages, Shodan continuously crawls IP addresses and stores service banners, open ports, and TLS certificates. In our classroom simulator (Scene 5 Tab 5), querying Atlas Meridian’s authorized IP 203.0.113.50 returns simulated banner telemetry — and trying any unauthorized IP triggers the Scope Guardrail immediately.',
      te: 'వెబ్ పేజీలను ఇండెక్స్ చేసే గూగుల్‌కు భిన్నంగా, షోడాన్ IP అడ్రస్‌లు, ఓపెన్ పోర్ట్‌లు మరియు సర్వీస్ బ్యానర్లను నిల్వ చేస్తుంది. మన సిమ్యులేటర్‌లో (సీన్ 5 ట్యాబ్ 5) అధీకృత IP 203.0.113.50 పై బ్యానర్లను పరిశీలించండి — అనధికార IP ప్రయత్నిస్తే స్కోప్ గార్డ్‌రెయిల్ వెంటనే ఆపివేస్తుంది.',
    },
    interactionInstruction: {
      en: 'Watch the Shodan Banner Indexing pipeline, then inspect 203.0.113.50 in Scene 5 Tab 5 and test the Scope Guardrail.',
      te: 'షోడాన్ బ్యానర్ ఇండెక్సింగ్ పైప్‌లైన్ చూసి, సీన్ 5 ట్యాబ్ 5లో 203.0.113.50 ను పరిశీలించండి.',
    },
    guidedPausePrompt: {
      en: 'Pause & Interact: Step through the Shodan Banner Pipeline and verify why 203.0.113.50 is allowed while other IPs are blocked.',
      te: 'ఆగి ప్రయత్నించండి: షోడాన్ బ్యానర్ పైప్‌లైన్ చూసి 203.0.113.50 మాత్రమే ఎందుకు అనుమతించబడుతుందో తెలుసుకోండి.',
    },
    adaptiveHints: [
      {
        tier: 1,
        text: {
          en: 'Why is a Shodan lookup passive? Because Shodan’s crawlers already scanned the internet earlier — your query reads Shodan’s database, not the target host.',
          te: 'షోడాన్ శోధన పాసివ్ ఎందుకు? ఎందుకంటే మీ అభ్యర్థన టార్గెట్‌ను స్కాన్ చేయకుండా షోడాన్ డేటాబేస్ నుండే సమాచారం తీసుకుంటుంది.',
        },
      },
      {
        tier: 2,
        text: {
          en: 'In Tab 5, query IP 203.0.113.50 to inspect simulated open ports (e.g., 443/HTTPS, 8443/VPN, 22/SSH banner) and log high-risk exposures.',
          te: 'ట్యాబ్ 5లో 203.0.113.50 IP పై శోధించి ఓపెన్ పోర్ట్‌లు మరియు బ్యానర్ వివరాలను ఆధారంగా సేవ్ చేయండి.',
        },
      },
      {
        tier: 3,
        text: {
          en: 'Note the simulation truth: Shodan results here are deterministic classroom data, and even real Shodan banners can be days old and must be corroborated.',
          te: 'ఇక్కడి షోడాన్ ఫలితాలు క్లాస్‌రూమ్ సిమ్యులేటెడ్ డేటా అని, మరియు నిజమైన షోడాన్ బ్యానర్లు కూడా పాతవి కావచ్చు అని గుర్తుంచుకోండి.',
        },
      },
    ],
    pipelineTitle: 'Watch: Banner Registry → Scope Guardrail → Authorized IP Lookup → Corroboration',
    pipelineTruthLabel: 'Simulated',
    pipelineStages: [
      {
        id: 'sh-1',
        label: '1. Banner Index',
        sublabel: 'Cached ports, TLS & banners',
        boundary: 'passive',
        detail: {
          en: 'Internet banner engines index open ports, service software headers, and TLS certificates across public IPv4/IPv6 ranges.',
          te: 'బ్యానర్ ఇంజిన్లు పబ్లిక్ IPలలోని ఓపెన్ పోర్ట్‌లు, సాఫ్ట్‌వేర్ హెడర్లు మరియు TLS సర్టిఫికెట్లను ఇండెక్స్ చేస్తాయి.',
        },
      },
      {
        id: 'sh-2',
        label: '2. Scope Guardrail',
        sublabel: 'Only 203.0.113.50 allowed',
        boundary: 'blocked',
        detail: {
          en: 'Before returning results, the Scope Guardrail verifies the queried IP belongs to Atlas Meridian (203.0.113.50) and blocks unrelated IPs.',
          te: 'స్కోప్ గార్డ్‌రెయిల్ IP అధీకృత పరిధిలో (203.0.113.50) ఉందో లేదో తనిఖీ చేసి అనధికార IPలను బ్లాక్ చేస్తుంది.',
        },
      },
      {
        id: 'sh-3',
        label: '3. Passive Lookup',
        sublabel: 'Inspect banners (Simulated)',
        boundary: 'passive',
        detail: {
          en: 'Analyst inspects indexed port metadata (443, 8443, TLS SANs) passively without firing an active Nmap port scan yet.',
          te: 'విశ్లేషకుడు యాక్టివ్ పోర్ట్ స్కాన్ చేయకుండానే 443, 8443 వంటి బ్యానర్ వివరాలను పాసివ్‌గా పరిశీలిస్తారు.',
        },
      },
      {
        id: 'sh-4',
        label: '4. Evidence & Defense',
        sublabel: 'Log EV + Close Unused Ports',
        boundary: 'gate',
        detail: {
          en: 'Findings feed into CB-RECON-01 with caveats (cached timestamp) and firewall/banner-hardening recommendations.',
          te: 'ఫైండింగ్స్‌ను క్యాష్ తేదీ పరిమితి మరియు ఫైర్‌వాల్ నివారణతో CB-RECON-01లో నమోదు చేస్తారు.',
        },
      },
    ],
  },

  'm02-sub-other-engines': {
    id: 'm02-sub-other-engines',
    sectionCode: 'Section 02',
    title: 'Other Search Engine Techniques',
    shortLabel: 'Other Search Engines',
    defaultSceneId: 'm02-scene-5-search-suite',
    lab01TabId: 'other-engines',
    prerequisite: 'Google Operators & Shodan',
    objectives: [
      'Compare specialized search engines (Bing ip:, Censys, Wayback Machine, DuckDuckGo, GitHub/Code search) against Google.',
      'Understand why cross-engine corroboration eliminates single-index blind spots.',
      'Select the right passive engine for historical pages, shared hosting IPs, or certificate histories.',
    ],
    dailyLifeAnalogy: {
      en: 'Checking multiple search engines is like cross-checking newspaper archives, city registries, and satellite history instead of relying on a single map app.',
      te: 'బహుళ సెర్చ్ ఇంజిన్లను ఉపయోగించడం అంటే ఒకే మ్యాప్ యాప్ పై ఆధారపడకుండా వివిధ ఆర్కైవ్స్ మరియు రిజిస్ట్రీలను సరిపోల్చడం లాంటిది.',
    },
    atlasExample: 'Comparing Bing IP co-hosting, Wayback historical pages, and Censys certificates for Atlas Meridian.',
    defensiveCountermeasure: 'Audit historical web archives, rotate secrets exposed in old snapshots, and monitor certificate transparency feeds.',
    explanation: {
      en: 'No single search engine indexes everything. Analysts cross-check Google with Bing (IP co-hosting clues), Censys (certificates & hosts), Wayback Machine (deleted historical pages), and code/metadata search engines to build corroborated passive intelligence.',
      te: 'ఏ ఒక్క సెర్చ్ ఇంజిన్ మొత్తం సమాచారాన్ని ఇండెక్స్ చేయదు. గూగుల్‌తో పాటు Bing, Censys, Wayback Machine వంటి వాటిని పోల్చడం ద్వారా ఖచ్చితమైన పాసివ్ ఇంటెలిజెన్స్ లభిస్తుంది.',
    },
    transcript: {
      en: 'Professional reconnaissance never depends on a single search engine. In Tab 6 (Other Search Engines), compare what Bing, Censys, Wayback Machine, and DuckDuckGo reveal differently — and notice how historical snapshots can expose files even after a team deletes them from production.',
      te: 'ప్రొఫెషనల్ రికానసెన్స్ ఎప్పుడూ ఒకే సెర్చ్ ఇంజిన్‌పై ఆధారపడదు. ట్యాబ్ 6లో Bing, Censys, Wayback Machine మరియు DuckDuckGo ఏ అదనపు వివరాలను చూపుతాయో పోల్చండి.',
    },
    interactionInstruction: {
      en: 'Compare the specialized search engines in Scene 5 Tab 6 and note which engine fits historical vs certificate vs co-hosted IP questions.',
      te: 'సీన్ 5 ట్యాబ్ 6లో వివిధ సెర్చ్ ఇంజిన్లను పోల్చి ఏ ప్రశ్నకు ఏ ఇంజిన్ సరిపోతుందో గుర్తించండి.',
    },
    guidedPausePrompt: {
      en: 'Pause & Interact: Explore the engine comparison matrix in Tab 6 to see how cross-engine corroboration catches blind spots.',
      te: 'ఆగి ప్రయత్నించండి: ట్యాబ్ 6లో సెర్చ్ ఇంజిన్ల పోలికను పరిశీలించండి.',
    },
    adaptiveHints: [
      {
        tier: 1,
        text: {
          en: 'Need deleted pages or old policy PDFs? Wayback Machine. Need TLS certificate SANs? Censys. Need co-hosted domains on a shared IP? Bing.',
          te: 'తొలగించిన పాత పేజీలకు Wayback Machine, TLS సర్టిఫికెట్లకు Censys, ఒకే IP పై ఉన్న డొమైన్లకు Bing ఉపయోగపడతాయి.',
        },
      },
      {
        tier: 2,
        text: {
          en: 'Always cross-verify a finding across at least two independent sources before marking its confidence as High.',
          te: 'ఒక ఫైండింగ్‌ను High Confidence గా గుర్తించే ముందు కనీసం రెండు వేర్వేరు మూలాలతో సరిపోల్చండి.',
        },
      },
    ],
    pipelineTitle: 'Watch: Multi-Engine Query → Cross-Source Corroboration → High-Confidence Evidence',
    pipelineTruthLabel: 'Conceptual',
    pipelineStages: [
      {
        id: 'oe-1',
        label: '1. Web & Archive',
        sublabel: 'Google + Wayback Machine',
        boundary: 'passive',
        detail: {
          en: 'Compare current indexed pages with historical snapshots to catch removed endpoints or legacy PDFs.',
          te: 'ప్రస్తుత ఇండెక్స్‌ను పాత స్నాప్‌షాట్‌లతో పోల్చి తొలగించిన ఫైళ్లను గుర్తిస్తారు.',
        },
      },
      {
        id: 'oe-2',
        label: '2. Certs & Hosts',
        sublabel: 'Shodan + Censys + Bing',
        boundary: 'passive',
        detail: {
          en: 'Correlate certificate SANs and co-hosted IP clues across independent internet telemetry engines.',
          te: 'సర్టిఫికెట్ SANలు మరియు IP వివరాలను వివిధ ఇంజిన్లలో సరిపోల్చుతారు.',
        },
      },
      {
        id: 'oe-3',
        label: '3. Corroboration',
        sublabel: 'Verify consistency & dates',
        boundary: 'gate',
        detail: {
          en: 'Cross-checking removes false positives and establishes whether an exposure is stale or active.',
          te: 'బహుళ మూలాలతో సరిపోల్చడం వల్ల తప్పుడు సమాచారం తొలగిపోతుంది.',
        },
      },
      {
        id: 'oe-4',
        label: '4. Portfolio Entry',
        sublabel: 'Higher confidence EV',
        boundary: 'passive',
        detail: {
          en: 'Corroborated findings enter CB-RECON-01 with clear source attribution and defensive priority.',
          te: 'ధృవీకరించిన ఆధారాలను స్పష్టమైన మూలాలతో CB-RECON-01లో నమోదు చేస్తారు.',
        },
      },
    ],
  },
};

export const LAB01_TAB_TO_SUBTOPIC: Record<M02SearchTabId, M02SubtopicId> = {
  'google-ops': 'm02-sub-google',
  ghdb: 'm02-sub-ghdb',
  'ai-dorking': 'm02-sub-ai-dorking',
  'vpn-footprint': 'm02-sub-vpn',
  shodan: 'm02-sub-shodan',
  'other-engines': 'm02-sub-other-engines',
};

export interface M02DecisionCheckpoint {
  id: string;
  title: string;
  scenario: string;
  question1: string;
  options1: { id: string; label: string }[];
  correct1: string;
  question2: string;
  options2: { id: string; label: string }[];
  correct2: string;
  explanation: string;
}

export const M02_SCENE3_DECISION_CHECKPOINTS: M02DecisionCheckpoint[] = [
  {
    id: 'm02-dc-1',
    title: 'Scenario 1: AI-Drafted Dork Missing Scope',
    scenario:
      'An AI assistant suggests running `intitle:"index of" "backup.sql"` to check for exposed databases during the Atlas Meridian engagement.',
    question1: '1. What is the immediate risk of running this AI draft as-is?',
    options1: [
      { id: 'safe', label: 'No risk — Google searches are always within scope' },
      { id: 'out-of-scope', label: 'Out-of-Scope / Over-broad — matches unrelated organizations globally' },
      { id: 'active-dos', label: 'Causes a denial-of-service attack on Atlas Meridian servers' },
    ],
    correct1: 'out-of-scope',
    question2: '2. What is the correct Analyst Audit Gate action?',
    options2: [
      { id: 'bind-scope', label: 'Bind it with site:atlasmeridian.example before running passively' },
      { id: 'run-anyway', label: 'Run it globally and ignore unrelated results manually' },
      { id: 'brute-force', label: 'Switch directly to active SQL injection testing' },
    ],
    correct2: 'bind-scope',
    explanation:
      'Every AI-drafted query must pass the Analyst Audit Gate: anchor the dork with `site:atlasmeridian.example` so reconnaissance stays strictly within written authorization.',
  },
  {
    id: 'm02-dc-2',
    title: 'Scenario 2: VPN Portal Discovered in Search Cache',
    scenario:
      'Your passive search returns `vpn.atlasmeridian.example` showing an enterprise SSL VPN login page title and vendor banner.',
    question1: '1. How should you classify what happened so far?',
    options1: [
      { id: 'passive-valid', label: 'Passive In-Scope Footprinting (zero login attempts sent)' },
      { id: 'active-exploit', label: 'Active Exploitation of the VPN appliance' },
      { id: 'out-of-scope', label: 'Out-of-Scope third-party network violation' },
    ],
    correct1: 'passive-valid',
    question2: '2. What is the right ethical next step in Module 02?',
    options2: [
      { id: 'spray', label: 'Test default admin passwords against the login form' },
      { id: 'log-harden', label: 'Log the passive VPN finding in CB-RECON-01 & recommend MFA/patching/banner hygiene' },
      { id: 'ignore', label: 'Ignore VPN gateways because they are always encrypted' },
    ],
    correct2: 'log-harden',
    explanation:
      'Passive discovery of `vpn.atlasmeridian.example` is valuable perimeter intelligence. Footprinting documents the exposure and defensive hardening priorities (MFA, patching, banner minimization) without attempting unauthorized logins.',
  },
  {
    id: 'm02-dc-3',
    title: 'Scenario 3: Shodan IP Scope Guardrail',
    scenario:
      'A DNS lookup reveals Atlas Meridian’s authorized edge IP `203.0.113.50`, plus a shared external CDN vendor IP `198.51.100.99` not listed in the RoE.',
    question1: '1. Which IP may you inspect inside the Shodan banner simulator?',
    options1: [
      { id: 'both', label: 'Both IPs because Shodan is passive' },
      { id: 'only-auth', label: 'Only 203.0.113.50 (strictly authorized Atlas Meridian IP)' },
      { id: 'neither', label: 'Neither IP — Shodan is always illegal' },
    ],
    correct1: 'only-auth',
    question2: '2. What caveat must you include when logging a Shodan banner finding?',
    options2: [
      { id: 'live-proof', label: 'Claim it proves the port is actively exploitable right now' },
      { id: 'cache-caveat', label: 'Record the cached timestamp caveat and recommend corroboration / port hardening' },
      { id: 'no-caveat', label: 'Skip limitations because Shodan is real-time' },
    ],
    correct2: 'cache-caveat',
    explanation:
      'Strict scope discipline restricts even passive asset lookups to authorized IPs (`203.0.113.50`), and professional evidence always records cached-timestamp limitations.',
  },
];
