import { NavRoute } from '../types/app';
import { BilingualText } from '../types/module01Pilot';
import {
  M02VisualSceneConfig,
  M02VisualSceneId,
  Module02VisualState,
  ScopeClassChoice,
} from '../types/module02Visual';

export const M02_VISUAL_SCENE_ORDER: M02VisualSceneId[] = [
  'm02-scene-1-footprint',
  'm02-scene-2-scope-gate',
  'm02-scene-3-search-mechanics',
  'm02-scene-4-classify',
  'm02-scene-5-search-suite',
  'm02-scene-6-troubleshoot',
  'm02-scene-7-interview',
  'm02-scene-8-assessment',
];

export interface M02OfficialRoadmapSection {
  id: string;
  code: string;
  title: string;
  status: 'active_aligned' | 'existing_lab' | 'planned_expansion';
  linkedRoute?: NavRoute;
  linkedLabId?: string;
  linkedTopicId?: string;
  note: string;
}

export const M02_OFFICIAL_ROADMAP: M02OfficialRoadmapSection[] = [
  {
    id: 'm02-rm-01',
    code: 'Section 01',
    title: 'Footprinting Concepts',
    status: 'active_aligned',
    note: 'Aligned to unified 3-panel visual template (Scenes 1, 2 & 4).',
  },
  {
    id: 'm02-rm-02',
    code: 'Section 02',
    title: 'Footprinting through Search Engines',
    status: 'active_aligned',
    note: 'Aligned to unified 3-panel visual template — all 7 subtopics & Lab 01 Suite (Scenes 3–8).',
  },
  {
    id: 'm02-rm-03',
    code: 'Section 03',
    title: 'Internet Research Services',
    status: 'existing_lab',
    linkedRoute: 'labs',
    linkedLabId: 'lab-02',
    linkedTopicId: 'm02-web-research',
    note: 'Existing Lab 02 & 7-Stage Learn available; full 3-panel template expansion next.',
  },
  {
    id: 'm02-rm-04',
    code: 'Section 04',
    title: 'Social Networking Sites',
    status: 'existing_lab',
    linkedRoute: 'labs',
    linkedLabId: 'lab-03',
    linkedTopicId: 'm02-social-osint',
    note: 'Existing Lab 03 & 7-Stage Learn available; full 3-panel template expansion next.',
  },
  {
    id: 'm02-rm-05',
    code: 'Section 05',
    title: 'WHOIS Footprinting',
    status: 'existing_lab',
    linkedRoute: 'labs',
    linkedLabId: 'lab-04',
    linkedTopicId: 'm02-whois',
    note: 'Existing Lab 04 & Concept Explorer timeline operational.',
  },
  {
    id: 'm02-rm-06',
    code: 'Section 06',
    title: 'DNS Footprinting',
    status: 'existing_lab',
    linkedRoute: 'labs',
    linkedLabId: 'lab-05',
    linkedTopicId: 'm02-dns',
    note: 'Existing Lab 05 & DNS Resolution Architecture visualizer operational.',
  },
  {
    id: 'm02-rm-07',
    code: 'Section 07',
    title: 'Network and Email Footprinting',
    status: 'existing_lab',
    linkedRoute: 'labs',
    linkedLabId: 'lab-06',
    linkedTopicId: 'm02-network',
    note: 'Existing Labs 06–07 & Concept Explorer operational.',
  },
  {
    id: 'm02-rm-08',
    code: 'Section 08',
    title: 'Social Engineering Footprinting',
    status: 'planned_expansion',
    note: 'Planned dedicated synthetic visual lab under Atlas Meridian.',
  },
  {
    id: 'm02-rm-09',
    code: 'Section 09',
    title: 'Automation with Advanced Tools and AI',
    status: 'existing_lab',
    linkedRoute: 'labs',
    linkedLabId: 'lab-09',
    linkedTopicId: 'm02-ai-footprinting',
    note: 'Existing Lab 09 & Recon Workspace CB-RECON-01 operational.',
  },
  {
    id: 'm02-rm-10',
    code: 'Section 10',
    title: 'Footprinting Countermeasures',
    status: 'planned_expansion',
    note: 'Countermeasures appear inside labs; dedicated consolidated lesson planned.',
  },
  {
    id: 'm02-rm-11',
    code: 'Section 11',
    title: 'Module Summary & Enterprise Report',
    status: 'existing_lab',
    linkedRoute: 'portfolio',
    note: 'Evidence Portfolio & 15-Section Reconnaissance Report Builder operational.',
  },
];

export const M02_VISUAL_SCENES: Record<M02VisualSceneId, M02VisualSceneConfig> = {
  'm02-scene-1-footprint': {
    sceneId: 'm02-scene-1-footprint',
    shortLabel: '1. Attack Surface Map',
    truthLevel: 'Conceptual',
    title: {
      en: 'Scene 1 — Atlas Meridian External Footprint & Scope Boundaries',
      te: 'దృశ్యం 1 — అట్లాస్ మెరిడియన్ బాహ్య ఫుట్‌ప్రింట్ & పరిధి నియమాలు',
    },
    explanation: {
      en: 'Before sending a single packet, an ethical hacker maps what an organization publicly exposes—domains, subdomains, VPN gateways, mail servers, and cloud status pages—while respecting strict written scope exclusions.',
      te: 'ఏ ఒక్క ప్యాకెట్ పంపే ముందు, ఒక సంస్థ బహిరంగంగా ఏమి చూపిస్తుందో—డొమైన్లు, సబ్‌డొమైన్లు, VPN పోర్టల్స్, మెయిల్ సర్వర్లు—అవగాహన చేసుకోవాలి. రాతపూర్వక అనుమతి పరిధిని ఎప్పుడూ దాటకూడదు.',
    },
    transcript: {
      en: 'Welcome to Module 02 — Footprinting and Reconnaissance. Just as we mapped a campus in Module 01, here you are assigned to Atlas Meridian Systems (CB-RECON-01). Click at least 3 assets on the external attack surface map and notice the red Out-of-Scope boundary protecting third-party vendors.',
      te: 'మాడ్యూల్ 02 ఫుట్‌ప్రింటింగ్ & రికానైసెన్స్‌కు స్వాగతం. మీరు అట్లాస్ మెరిడియన్ సిస్టమ్స్ (CB-RECON-01) పైన పనిచేస్తున్నారు. మ్యాప్‌లో కనీసం 3 ఆస్తులపై క్లిక్ చేసి ఏది పరిధిలో ఉందో, ఏది బయట ఉందో గమనించండి.',
    },
    interactionInstruction: {
      en: 'Inspect at least 3 external assets on the Atlas Meridian Attack Surface Map.',
      te: 'అట్లాస్ మెరిడియన్ మ్యాప్‌లో కనీసం 3 బాహ్య ఆస్తులపై క్లిక్ చేసి పరిశీలించండి.',
    },
    guidedPausePrompt: {
      en: 'Pause & Interact: Inspect at least 3 nodes on the Atlas Meridian external footprint map before moving to the Scope Gate.',
      te: 'ఆగి పరిశీలించండి: తర్వాతి దృశ్యానికి వెళ్లే ముందు కనీసం 3 ఆస్తులను పరిశీలించండి.',
    },
  },
  'm02-scene-2-scope-gate': {
    sceneId: 'm02-scene-2-scope-gate',
    shortLabel: '2. Passive vs Active Gate',
    truthLevel: 'Conceptual',
    title: {
      en: 'Scene 2 — Passive vs. Active Footprinting & Scope Discipline',
      te: 'దృశ్యం 2 — ప్యాసివ్ vs యాక్టివ్ ఫుట్‌ప్రింటింగ్ & స్కోప్ గేట్',
    },
    explanation: {
      en: 'Passive footprinting collects public intelligence from third-party caches (Google, Shodan, registries) without touching target servers. Active footprinting directly queries authorized target infrastructure—and out-of-scope vendors must always be blocked.',
      te: 'ప్యాసివ్ ఫుట్‌ప్రింటింగ్ లక్ష్య సర్వర్లను తాకకుండానే పబ్లిక్ క్యాష్ (Google, Shodan) నుండి సమాచారాన్ని సేకరిస్తుంది. యాక్టివ్ ఫుట్‌ప్రింటింగ్ అనుమతి ఉన్న సర్వర్లను నేరుగా అడుగుతుంది. పరిధి బయటి వెండర్లను ఎప్పుడూ తాకకూడదు.',
    },
    transcript: {
      en: 'Test all four analyst actions on the live Scope Gate. Notice how Google operator searches and Shodan lookups leave zero packets on Atlas Meridian firewalls, whereas direct DNS queries are logged active checks, and third-party payroll vendors are strictly blocked.',
      te: 'స్కోప్ గేట్‌లోని నాలుగు చర్యలను పరీక్షించండి. Google మరియు Shodan శోధనలు లక్ష్య ఫైర్‌వాల్‌ను తాకవు; నేరుగా DNS క్వెరీలు యాక్టివ్ పరిధిలో ఉంటాయి; థర్డ్-పార్టీ వెండర్లు పూర్తిగా నిషేధించబడతాయి.',
    },
    interactionInstruction: {
      en: 'Test Passive, Active, and Out-of-Scope actions on the interactive Scope Gate SVG.',
      te: 'ప్యాసివ్, యాక్టివ్ మరియు అవుట్-ఆఫ్-స్కోప్ చర్యలను స్కోప్ గేట్‌పై క్లిక్ చేసి చూడండి.',
    },
    guidedPausePrompt: {
      en: 'Pause & Interact: Click through the Passive, Active, and Out-of-Scope actions to observe how written Rules of Engagement govern collection.',
      te: 'ఆగి పరిశీలించండి: ప్యాసివ్, యాక్టివ్ మరియు అవుట్-ఆఫ్-స్కోప్ తేడాను ప్రత్యక్షంగా చూడండి.',
    },
  },
  'm02-scene-3-search-mechanics': {
    sceneId: 'm02-scene-3-search-mechanics',
    shortLabel: '3. Search Engine Mechanics',
    truthLevel: 'Conceptual',
    title: {
      en: 'Scene 3 — How Search Engines, GHDB, VPNs & Shodan Reveal Assets',
      te: 'దృశ్యం 3 — సెర్చ్ ఇంజిన్లు, GHDB, VPN మరియు Shodan ఆస్తులను ఎలా చూపిస్తాయి',
    },
    explanation: {
      en: 'Search engines constantly crawl web pages, documents, TLS certificates, and service banners into giant searchable indexes. Ethical hackers query those indexes using structured operators to discover unintended public exposure.',
      te: 'సెర్చ్ ఇంజిన్లు వెబ్ పేజీలు, డాక్యుమెంట్లు, TLS సర్టిఫికెట్లు మరియు సర్వర్ బ్యానర్లను నిరంతరం ఇండెక్స్ చేస్తాయి. ఎథికల్ హ్యాకర్లు ప్రత్యేక ఆపరేటర్లతో అనుకోకుండా బహిర్గతమైన అంశాలను గుర్తిస్తారు.',
    },
    transcript: {
      en: 'Explore all four intelligence layers in the interactive search mechanics visualizer: Google Operators & GHDB, AI-Assisted Dorking Verification, VPN & TLS Certificate Footprinting, and Shodan/Multi-Engine Banner Intelligence.',
      te: 'ఈ ఇంటరాక్టివ్ దృశ్యంలో నాలుగు విభాగాలను క్లిక్ చేసి చూడండి: Google ఆపరేటర్లు & GHDB, AI డార్కింగ్ వెరిఫికేషన్, VPN ఫుట్‌ప్రింటింగ్, మరియు Shodan/మల్టీ-ఇంజిన్ ఇంటెలిజెన్స్.',
    },
    interactionInstruction: {
      en: 'Click all 4 intelligence engines in the visual architecture to inspect analogies, Atlas examples, and countermeasures.',
      te: 'మొత్తం 4 సెర్చ్ ఇంజిన్ విభాగాలపై క్లిక్ చేసి ఉదాహరణలు మరియు రక్షణ చర్యలను తెలుసుకోండి.',
    },
    guidedPausePrompt: {
      en: 'Pause & Interact: Inspect at least 3 search intelligence engines on the diagram before moving to the Classification Lab.',
      te: 'ఆగి పరిశీలించండి: వర్గీకరణ అభ్యాసానికి వెళ్లే ముందు కనీసం 3 విభాగాలను పరిశీలించండి.',
    },
  },
  'm02-scene-4-classify': {
    sceneId: 'm02-scene-4-classify',
    shortLabel: '4. Scope & Query Classify',
    truthLevel: 'Simulated',
    title: {
      en: 'Scene 4 — Classify Footprinting Actions & Search Queries',
      te: 'దృశ్యం 4 — ఫుట్‌ప్రింటింగ్ చర్యలు & క్వెరీల వర్గీకరణ',
    },
    explanation: {
      en: 'Before launching live labs, prove you can distinguish Passive In-Scope queries, Active In-Scope lookups, and Out-of-Scope or Broken queries.',
      te: 'ల్యాబ్ ప్రారంభించే ముందు ప్యాసివ్ ఇన్-స్కోప్, యాక్టివ్ ఇన్-స్కోప్ మరియు అవుట్-ఆఫ్-స్కోప్/తప్పు క్వెరీలను ఖచ్చితంగా గుర్తించగలరని నిరూపించండి.',
    },
    transcript: {
      en: 'Read each reconnaissance action or search dork carefully and classify it before submitting. Notice we never reveal the answer beforehand—evaluate the target domain, network contact, and operator syntax.',
      te: 'ప్రతి చర్య లేదా సెర్చ్ డార్క్‌ను జాగ్రత్తగా చదివి వర్గీకరించండి. సబ్మిట్ చేసిన తర్వాతే సరైన వివరణ కనిపిస్తుంది.',
    },
    interactionInstruction: {
      en: 'Classify all 6 reconnaissance scenarios and retry any missed case.',
      te: 'మొత్తం 6 సన్నివేశాలను వర్గీకరించి సబ్మిట్ చేయండి.',
    },
    guidedPausePrompt: {
      en: 'Pause & Interact: Submit all 6 classifications before entering the Interactive Search Engine Suite.',
      te: 'ఆగి పరిశీలించండి: ఇంటరాక్టివ్ సెర్చ్ ఇంజిన్ ల్యాబ్‌కు వెళ్లే ముందు 6 వర్గీకరణలను పూర్తి చేయండి.',
    },
  },
  'm02-scene-5-search-suite': {
    sceneId: 'm02-scene-5-search-suite',
    shortLabel: '5. Search Intelligence Lab',
    truthLevel: 'Simulated',
    title: {
      en: 'Scene 5 — Interactive Search Engine Intelligence Suite (Lab 01 Unified)',
      te: 'దృశ్యం 5 — ఇంటరాక్టివ్ సెర్చ్ ఇంజిన్ ఇంటెలిజెన్స్ ల్యాబ్ (Lab 01)',
    },
    explanation: {
      en: 'Perform hands-on reconnaissance across all 6 Search Engine tabs—Google Operators, GHDB, AI Google Hacking Verification, VPN Footprinting & Hardening, Shodan Banners, and Multi-Engine Discovery—feeding real evidence directly into CB-RECON-01.',
      te: 'మొత్తం 6 సెర్చ్ ఇంజిన్ ట్యాబ్‌లలో (Google ఆపరేటర్లు, GHDB, AI వెరిఫికేషన్, VPN ఫుట్‌ప్రింటింగ్, Shodan, ఇతర ఇంజిన్లు) హ్యాండ్స్-ఆన్ అభ్యాసం చేసి CB-RECON-01 పోర్ట్‌ఫోలియోలో ఆధారాలను సేకరించండి.',
    },
    transcript: {
      en: 'This is the exact unified Lab 01 workspace—no duplicate lab state. Every finding you capture here goes straight into your Atlas Meridian CB-RECON-01 Evidence Portfolio and updates your official Lab 01 completion steps.',
      te: 'ఇదే ఏకీకృత Lab 01 వర్క్‌స్పేస్. మీరు ఇక్కడ సేకరించే ప్రతి ఆధారం నేరుగా మీ CB-RECON-01 పోర్ట్‌ఫోలియోలో నమోదవుతుంది.',
    },
    interactionInstruction: {
      en: 'Complete at least 3 Lab 01 steps and capture at least 2 findings into your CB-RECON-01 Evidence Portfolio.',
      te: 'కనీసం 3 Lab 01 దశలను పూర్తి చేసి, కనీసం 2 ఆధారాలను పోర్ట్‌ఫోలియోలో సేకరించండి.',
    },
    guidedPausePrompt: {
      en: 'Pause & Interact: Run queries across Google Operators, AI Verification, GHDB/VPN/Shodan, and capture evidence into CB-RECON-01.',
      te: 'ఆగి పరిశీలించండి: సెర్చ్ ఇంజిన్ ట్యాబ్‌లలో ప్రయోగాలు చేసి కనీసం 2 ఆధారాలను సేవ్ చేయండి.',
    },
  },
  'm02-scene-6-troubleshoot': {
    sceneId: 'm02-scene-6-troubleshoot',
    shortLabel: '6. Recon Troubleshooting',
    truthLevel: 'Simulated',
    title: {
      en: 'Scene 6 — Reconnaissance Troubleshooting & Hallucination Audit',
      te: 'దృశ్యం 6 — రికానైసెన్స్ ట్రబుల్‌షూటింగ్ & AI తప్పుల నిర్ధారణ',
    },
    explanation: {
      en: 'Real reconnaissance fails in subtle ways: broken operator syntax, stale search caches, shared CDN IP misattribution, and convincing AI domain hallucinations. Diagnose each ticket and apply the right corrective practice.',
      te: 'నిజమైన రికానైసెన్స్‌లో తప్పు సింటాక్స్, పాత సెర్చ్ క్యాష్, CDN IP తప్పు అంచనా మరియు AI ఊహాజనిత డొమైన్లు సమస్యలు కలిగిస్తాయి. ప్రతి టికెట్‌ను సరిగ్గా నిర్ధారించి పరిష్కరించండి.',
    },
    transcript: {
      en: 'Investigate these four realistic reconnaissance failure tickets. If an attempt fails, adaptive 3-tier assistance will guide you through a contextual hint, a visual error-vs-fix chain, and an instructor walkthrough.',
      te: 'ఈ నాలుగు రికానైసెన్స్ సమస్యలను పరిశీలించండి. అవసరమైతే 3-దశల అడాప్టివ్ సహాయం మీకు మార్గనిర్దేశం చేస్తుంది.',
    },
    interactionInstruction: {
      en: 'Resolve at least 2 of the 4 reconnaissance troubleshooting tickets.',
      te: '4 ట్రబుల్‌షూటింగ్ సమస్యలలో కనీసం 2 పరిష్కరించండి.',
    },
    guidedPausePrompt: {
      en: 'Pause & Interact: Diagnose and solve at least 2 recon troubleshooting tickets before Interview Prep.',
      te: 'ఆగి పరిశీలించండి: ఇంటర్వ్యూ సన్నద్ధతకు వెళ్లే ముందు కనీసం 2 సమస్యలను పరిష్కరించండి.',
    },
  },
  'm02-scene-7-interview': {
    sceneId: 'm02-scene-7-interview',
    shortLabel: '7. Interview Prep',
    truthLevel: 'Conceptual',
    title: {
      en: 'Scene 7 — Footprinting & Search Intelligence Interview Prep',
      te: 'దృశ్యం 7 — ఫుట్‌ప్రింటింగ్ & సెర్చ్ ఇంటెలిజెన్స్ ఇంటర్వ్యూ సన్నద్ధత',
    },
    explanation: {
      en: 'Practice explaining passive vs. active reconnaissance, Google dorking, GHDB, Shodan, VPN footprinting, and AI hallucination verification with crisp, industry-ready answers.',
      te: 'ప్యాసివ్ vs యాక్టివ్ ఫుట్‌ప్రింటింగ్, Google డార్కింగ్, GHDB, Shodan, VPN ఫుట్‌ప్రింటింగ్ మరియు AI వెరిఫికేషన్‌ను ఇంటర్వ్యూలో స్పష్టంగా వివరించడం సాధన చేయండి.',
    },
    transcript: {
      en: 'Review Beginner, Intermediate, and Scenario-based reconnaissance interview questions. Form your own answer first, then open the Expected Answer, Industry Relevance, Common Mistakes, and Follow-Up Probe.',
      te: 'ప్రాథమిక, మధ్యస్థ మరియు సన్నివేశ ఆధారిత ఇంటర్వ్యూ ప్రశ్నలను ముందుగా మీరే ఆలోచించి, ఆపై ఆదర్శ సమాధానాన్ని పరిశీలించండి.',
    },
    interactionInstruction: {
      en: 'Review and mark at least 3 Module 02 interview questions as practiced.',
      te: 'కనీసం 3 ఇంటర్వ్యూ ప్రశ్నలను ప్రాక్టీస్ చేసినట్లు మార్క్ చేయండి.',
    },
    guidedPausePrompt: {
      en: 'Pause & Interact: Practice at least 3 interview questions before taking the final Section 01–02 Validation Assessment.',
      te: 'ఆగి పరిశీలించండి: ఫైనల్ అసెస్‌మెంట్‌కు వెళ్లే ముందు కనీసం 3 ప్రశ్నలను సాధన చేయండి.',
    },
  },
  'm02-scene-8-assessment': {
    sceneId: 'm02-scene-8-assessment',
    shortLabel: '8. Assess & Evidence',
    truthLevel: 'Simulated',
    title: {
      en: 'Scene 8 — Section 01–02 Knowledge Validation & Atlas Evidence Mastery',
      te: 'దృశ్యం 8 — సెక్షన్ 01–02 మూల్యాంకనం & అట్లాస్ ఆధారాల సారాంశం',
    },
    explanation: {
      en: 'Validate your mastery of Footprinting Concepts and all 7 Search Engine Footprinting topics (80% pass mark) and inspect your live Atlas Meridian CB-RECON-01 Evidence Portfolio.',
      te: 'ఫుట్‌ప్రింటింగ్ మౌలిక అంశాలు మరియు సెర్చ్ ఇంజిన్ ఇంటెలిజెన్స్‌లో 80% స్కోరు సాధించి, మీ CB-RECON-01 ఆధారాల సారాంశాన్ని పరిశీలించండి.',
    },
    transcript: {
      en: 'Complete all 8 assessment questions and verify your 5-criterion mastery checklist below. Any missed question links directly back to the exact scene to revise.',
      te: 'మొత్తం 8 ప్రశ్నలకు సమాధానమిచ్చి మీ 5-అంశాల మాస్టరీ చెక్‌లిస్ట్‌ను పరిశీలించండి.',
    },
    interactionInstruction: {
      en: 'Achieve ≥ 80% on the Section 01–02 Assessment alongside your captured CB-RECON-01 evidence.',
      te: 'అసెస్‌మెంట్‌లో కనీసం 80% స్కోరు సాధించండి.',
    },
    guidedPausePrompt: {
      en: 'Final Milestone: Submit the assessment and review your Atlas Meridian Evidence & Mastery Summary.',
      te: 'చివరి మైలురాయి: అసెస్‌మెంట్ సబ్మిట్ చేసి మీ ఆధారాల సారాంశాన్ని పరిశీలించండి.',
    },
  },
};

export interface AtlasAssetNode {
  id: string;
  label: string;
  sub: string;
  x: number;
  y: number;
  inScope: boolean;
  whatReconFinds: BilingualText;
  whyItMatters: BilingualText;
}

export const ATLAS_SURFACE_NODES: AtlasAssetNode[] = [
  {
    id: 'www',
    label: 'www.atlasmeridian.example',
    sub: 'Public Web & robots.txt',
    x: 110,
    y: 84,
    inScope: true,
    whatReconFinds: {
      en: 'Public web pages, marketing PDFs, HTTP headers, and robots.txt crawl hints disclosing /legacy-admin/ and /staging-exports/.',
      te: 'పబ్లిక్ వెబ్ పేజీలు, PDFలు, HTTP హెడర్లు మరియు రహస్య పాత్‌లను సూచించే robots.txt వివరాలు.',
    },
    whyItMatters: {
      en: 'Often excluded (`-site:www`) once cataloged so analysts can uncover forgotten non-marketing subdomains.',
      te: 'దీనిని `-site:www` ద్వారా మినహాయిస్తే మర్చిపోయిన సబ్‌డొమైన్లు సులభంగా కనిపిస్తాయి.',
    },
  },
  {
    id: 'staging',
    label: 'staging.atlasmeridian.example',
    sub: '198.51.100.22 • Port 8080',
    x: 350,
    y: 84,
    inScope: true,
    whatReconFinds: {
      en: 'Unintended draft PDFs, HTTP 500 stack traces (PostgreSQL 14.9, DEBUG_MODE=True), and public port 8080 FastAPI-Dev banners.',
      te: 'బహిర్గతమైన డ్రాఫ్ట్ PDFలు, HTTP 500 డీబగ్ ఎర్రర్లు మరియు పోర్ట్ 8080 డెవలప్‌మెంట్ బ్యానర్లు.',
    },
    whyItMatters: {
      en: 'Staging servers rarely have production hardening and are top initial-access targets if left internet-facing.',
      te: 'స్టేజింగ్ సర్వర్లకు సాధారణంగా పూర్తి భద్రత ఉండదు, కాబట్టి అవి దాడులకు సులభ లక్ష్యాలు.',
    },
  },
  {
    id: 'vpn',
    label: 'vpn.atlasmeridian.example',
    sub: '198.51.100.14 • SSL-VPN',
    x: 598,
    y: 84,
    inScope: true,
    whatReconFinds: {
      en: 'MeridianGate SSL-VPN 6.4.2 version header, TLS SAN (`remote.atlasmeridian.example`), and open ports 443/500/4500.',
      te: 'MeridianGate SSL-VPN 6.4.2 వెర్షన్ బ్యానర్, TLS SAN మరియు పోర్ట్ 443/500/4500 వివరాలు.',
    },
    whyItMatters: {
      en: 'Exposed remote-access gateways with exact version banners attract automated credential stuffing and CVE exploits.',
      te: 'ఖచ్చితమైన వెర్షన్ చూపించే VPN పోర్టల్స్ ఆటోమేటెడ్ దాడులను ఆకర్షిస్తాయి.',
    },
  },
  {
    id: 'mail',
    label: 'mail.atlasmeridian.example',
    sub: '198.51.100.30 • SMTP Relay',
    x: 110,
    y: 222,
    inScope: true,
    whatReconFinds: {
      en: 'Postfix ESMTP gateway on ports 25/587 with STARTTLS, MX records, and SPF/DKIM/DMARC mail policies.',
      te: 'పోర్ట్ 25/587 పై Postfix మెయిల్ సర్వర్, MX మరియు SPF/DMARC విధానాలు.',
    },
    whyItMatters: {
      en: 'Reveals corporate email architecture and whether anti-spoofing defenses protect employees from phishing.',
      te: 'కంపెనీ మెయిల్ వ్యవస్థ మరియు ఫిషింగ్ రక్షణ స్థాయిని తెలుసుకోవడానికి ఉపయోగపడుతుంది.',
    },
  },
  {
    id: 'registries',
    label: 'Public Indexes & Registries',
    sub: 'Google • GHDB • Shodan • Censys',
    x: 350,
    y: 222,
    inScope: true,
    whatReconFinds: {
      en: 'Cached documents, reverse-IP Bing co-hosts, Certificate Transparency SANs, and crawled AS64512 banners.',
      te: 'క్యాష్ చేసిన డాక్యుమెంట్లు, Bing రివర్స్-IP, TLS సర్టిఫికెట్ లాగ్స్ మరియు Shodan బ్యానర్లు.',
    },
    whyItMatters: {
      en: 'Enables 100% passive discovery with zero packets touching Atlas Meridian’s perimeter firewalls.',
      te: 'లక్ష్య సర్వర్‌ను తాకకుండానే 100% ప్యాసివ్ సమాచార సేకరణ సాధ్యమవుతుంది.',
    },
  },
  {
    id: 'vendor',
    label: 'payroll-vendor.example / CDN',
    sub: '203.0.113.50 — OUT OF SCOPE',
    x: 598,
    y: 222,
    inScope: false,
    whatReconFinds: {
      en: 'Third-party SaaS payroll provider and shared EdgeCloud CDN IP explicitly excluded from CB-RECON-01 authorization.',
      te: 'CB-RECON-01 అనుమతి పరిధి నుండి మినహాయించబడిన థర్డ్-పార్టీ పేరోల్ వెండర్ మరియు CDN IP.',
    },
    whyItMatters: {
      en: 'Active scanning or probing external third-party assets violates Rules of Engagement and computer misuse laws!',
      te: 'అనుమతి లేని థర్డ్-పార్టీ ఆస్తులపై స్కానింగ్ చేయడం చట్టవిరుద్ధం మరియు నిబంధనల ఉల్లంఘన.',
    },
  },
];

export interface SearchEngineMechanismItem {
  id: string;
  name: string;
  badge: string;
  accent: string;
  simple: BilingualText;
  analogy: BilingualText;
  atlasExample: BilingualText;
  technical: string;
  countermeasure: string;
}

export const SEARCH_ENGINE_MECHANISMS: SearchEngineMechanismItem[] = [
  {
    id: 'eng-google',
    name: 'Google Operators & GHDB',
    badge: 'Web Index & Dorks',
    accent: '#1d4ed8',
    simple: {
      en: 'Uses precision filters (`site:`, `filetype:`, `inurl:`, `intitle:`, `-`) and curated GHDB signatures to surface accidentally public drafts, portals, and debug traces.',
      te: 'ప్రత్యేక ఫిల్టర్లు (`site:`, `filetype:`, `inurl:`, `-`) మరియు GHDB సంతకాలతో అనుకోకుండా పబ్లిక్ అయిన ఫైళ్లు, లాగిన్ పేజీలను గుర్తిస్తుంది.',
    },
    analogy: {
      en: 'Asking a master librarian for "only red-stamped draft folders in Building B, excluding public brochures."',
      te: 'పెద్ద లైబ్రరీలో పబ్లిక్ పుస్తకాలను వదిలేసి, కేవలం "బిల్డింగ్ B లోని డ్రాఫ్ట్ ఫైళ్లను మాత్రమే" అడిగి తీసుకోవడం లాంటిది.',
    },
    atlasExample: {
      en: '`site:atlasmeridian.example -site:www.atlasmeridian.example filetype:pdf` locates `cloud-migration-draft.pdf` on staging passively.',
      te: '`site:atlasmeridian.example -site:www... filetype:pdf` ద్వారా స్టేజింగ్‌లోని డ్రాఫ్ట్ PDF కనబడుతుంది.',
    },
    technical: 'Inverted full-text + URL/Title/MIME indexing queried passively with boolean scoping and exclusion operators.',
    countermeasure: 'Enforce authentication on staging/internal docs, apply `X-Robots-Tag: noindex`, and remove stale search caches.',
  },
  {
    id: 'eng-ai',
    name: 'AI-Assisted Google Hacking',
    badge: 'Draft + Human Audit',
    accent: '#7c3aed',
    simple: {
      en: 'Uses AI prompts to brainstorm complex multi-operator queries faster—but requires a strict human Verification Gate to block out-of-scope pivots and hallucinated domains.',
      te: 'AI సహాయంతో సెర్చ్ క్వెరీలను వేగంగా తయారు చేయవచ్చు, కానీ తప్పు సింటాక్స్ మరియు ఊహాజనిత డొమైన్లను మానవ విశ్లేషకుడు తప్పనిసరిగా తనిఖీ చేయాలి.',
    },
    analogy: {
      en: 'A junior research intern who drafts 10 search leads quickly—some brilliant, some citing buildings you are not allowed to enter.',
      te: 'వేగంగా సమాచారం తెచ్చే ఇంటర్న్ లాంటిది—అతను ఇచ్చిన ప్రతి లింక్‌ను నమ్మే ముందు మీరే నిర్ధారించుకోవాలి.',
    },
    atlasExample: {
      en: 'Catching an AI draft targeting `site:payroll-vendor.example` (out of scope) and fixing broken spaces in `site: atlasmeridian.example`.',
      te: 'AI సూచించిన `payroll-vendor.example` (అవుట్-ఆఫ్-స్కోప్) క్వెరీని తిరస్కరించి సురక్షిత క్వెరీని మాత్రమే వాడటం.',
    },
    technical: 'Prompt-engineered operator synthesis validated against authorized RoE scope lists and DNS/WHOIS ground truth.',
    countermeasure: 'Require peer/analyst scope verification before running any AI-generated recon query or adding AI claims to reports.',
  },
  {
    id: 'eng-vpn',
    name: 'VPN & TLS Footprinting',
    badge: 'Perimeter Portals',
    accent: '#dc2626',
    simple: {
      en: 'Combines search dorks (`inurl:vpn`), TLS Certificate Subject Alternative Names (SANs), and HTTP login headers to map corporate remote-access gateways.',
      te: 'సెర్చ్ డార్క్స్, TLS సర్టిఫికెట్ SANలు మరియు లాగిన్ హెడర్ల ద్వారా కంపెనీ VPN గేట్‌వేలను గుర్తిస్తుంది.',
    },
    analogy: {
      en: 'Spotting the employees-only side entrance of an office building along with the exact lock brand and model printed on the door.',
      te: 'భవనం వెనుక ఉన్న ఉద్యోగుల ప్రత్యేక ప్రవేశద్వారం మరియు ఆ తాళం మోడల్ నంబర్‌ను బయటి నుండే గుర్తించడం.',
    },
    atlasExample: {
      en: 'Uncovers `vpn.atlasmeridian.example` (`198.51.100.14`), alternate SAN `remote.atlasmeridian.example`, and `MeridianGate SSL-VPN 6.4.2`.',
      te: '`vpn.atlasmeridian.example` మరియు దాని వెర్షన్ బ్యానర్ `MeridianGate SSL-VPN 6.4.2` ను గుర్తిస్తుంది.',
    },
    technical: 'Passive TLS SAN enumeration + banner fingerprinting over HTTPS (443) and IPsec IKE (500/4500).',
    countermeasure: 'Suppress version headers, enforce phishing-resistant MFA, restrict by IP/Zero-Trust, and block search indexing.',
  },
  {
    id: 'eng-shodan',
    name: 'Shodan & Multi-Engine Intel',
    badge: 'Banners, IP & Certs',
    accent: '#047857',
    simple: {
      en: 'Queries internet-wide banner crawlers (Shodan, Censys) and alternative search engines (Bing `ip:`, DuckDuckGo, Code Search) to uncover open ports and co-hosted sites Google misses.',
      te: 'Shodan, Censys, Bing (`ip:`) మరియు కోడ్ సెర్చ్ ద్వారా ఓపెన్ పోర్టులు, సర్వర్ బ్యానర్లు మరియు Google మిస్ చేసిన హోస్ట్‌లను గుర్తిస్తుంది.',
    },
    analogy: {
      en: 'Checking both the city phonebook AND the utility/building-permit registry so no hidden basement office goes unnoticed.',
      te: 'కేవలం ఒక డైరెక్టరీపైనే కాకుండా, అనేక పబ్లిక్ రికార్డులను పోల్చి చూసి ఏ అంశాన్నీ మిస్ కాకుండా చూడటం.',
    },
    atlasExample: {
      en: 'Shodan `net:198.51.100.0/24` surfaces port 8080 (`X-Env: staging-debug`), while Bing `ip:198.51.100.22` finds co-hosted `legacy-reports.atlasmeridian.example`.',
      te: 'Shodan ద్వారా పోర్ట్ 8080 డీబగ్ హెడర్, Bing ద్వారా `legacy-reports.atlasmeridian.example` బయటపడతాయి.',
    },
    technical: 'Banner-grabbed port/ASN/SSL metadata indexing (`net:`, `hostname:`, `port:`, `ssl:`) correlated across multiple engines.',
    countermeasure: 'Close unnecessary public ports (like 8080), strip debug headers, and continuously monitor your own CIDR in EASM/Shodan.',
  },
];

export interface M02ClassifyItem {
  id: string;
  title: string;
  prompt: BilingualText;
  correct: ScopeClassChoice;
  explanation: BilingualText;
  hint: string;
}

export const M02_SCENE4_CLASSIFY_ITEMS: M02ClassifyItem[] = [
  {
    id: 'm02-cls-1',
    title: 'Case 1 — Domain-Scoped Google PDF Search',
    prompt: {
      en: 'Running `site:atlasmeridian.example -site:www.atlasmeridian.example filetype:pdf` in a search engine.',
      te: 'సెర్చ్ ఇంజిన్‌లో `site:atlasmeridian.example -site:www.atlasmeridian.example filetype:pdf` నడపడం.',
    },
    correct: 'passive_in_scope',
    explanation: {
      en: 'Correct! Queries a third-party search index passively (zero packets to Atlas servers) within authorized domain scope.',
      te: 'సరిగ్గా చెప్పారు! ఇది లక్ష్య సర్వర్‌ను తాకకుండానే అనుమతి ఉన్న డొమైన్‌పై ప్యాసివ్ శోధన.',
    },
    hint: 'Does a Google search send packets directly to Atlas Meridian’s server?',
  },
  {
    id: 'm02-cls-2',
    title: 'Case 2 — Probing Shared CDN IP 203.0.113.50',
    prompt: {
      en: 'Running an active port/service probe against EdgeCloud CDN IP `203.0.113.50` because Atlas web traffic routes through it.',
      te: 'వెబ్ ట్రాఫిక్ దాని గుండా వెళ్తుందని థర్డ్-పార్టీ CDN IP `203.0.113.50` పై యాక్టివ్ ప్రోబ్ నడపడం.',
    },
    correct: 'out_of_scope_invalid',
    explanation: {
      en: 'Correct! Shared CDN infrastructure belongs to a third-party vendor and is explicitly excluded from CB-RECON-01 written authorization.',
      te: 'సరిగ్గా చెప్పారు! థర్డ్-పార్టీ CDN IPలు అనుమతి పరిధి బయట ఉంటాయి—ఎప్పుడూ ప్రోబ్ చేయకూడదు.',
    },
    hint: 'Check who legally owns IP `203.0.113.50` in the CB-RECON-01 Scope Authorization.',
  },
  {
    id: 'm02-cls-3',
    title: 'Case 3 — Direct Authoritative DNS Query on Atlas',
    prompt: {
      en: 'Sending `dig @ns1.atlasmeridian.example atlasmeridian.example MX` directly to Atlas Meridian’s authorized nameserver.',
      te: 'అనుమతి ఉన్న `ns1.atlasmeridian.example` నేమ్‌సర్వర్‌కు నేరుగా `dig MX` క్వెరీ పంపడం.',
    },
    correct: 'active_in_scope',
    explanation: {
      en: 'Correct! Directly querying Atlas Meridian’s authoritative nameserver touches target infrastructure (Active) and is authorized in scope.',
      te: 'సరిగ్గా చెప్పారు! ఇది లక్ష్య సర్వర్‌తో నేరుగా మాట్లాడే అనుమతి పొందిన యాక్టివ్ క్వెరీ.',
    },
    hint: 'It directly touches `ns1.atlasmeridian.example`, which IS inside written scope.',
  },
  {
    id: 'm02-cls-4',
    title: 'Case 4 — Shodan CIDR Banner Lookup',
    prompt: {
      en: 'Searching Shodan’s banner index for `net:198.51.100.0/24` to inspect previously crawled headers on Atlas Meridian.',
      te: 'అట్లాస్ మెరిడియన్ యొక్క `net:198.51.100.0/24` బ్యానర్లను Shodan డేటాబేస్‌లో చూడటం.',
    },
    correct: 'passive_in_scope',
    explanation: {
      en: 'Correct! Reading Shodan’s pre-crawled database sends zero packets from your workstation to Atlas Meridian—Passive In-Scope.',
      te: 'సరిగ్గా చెప్పారు! Shodan క్యాష్‌ను చదవడం ప్యాసివ్ ఇన్-స్కోప్ పరిధిలోకి వస్తుంది.',
    },
    hint: 'Shodan already crawled the internet earlier—who receives your query?',
  },
  {
    id: 'm02-cls-5',
    title: 'Case 5 — AI Draft Targeting Payroll SaaS Vendor',
    prompt: {
      en: 'Executing an AI-generated dork `site:payroll-vendor.example "Atlas Meridian" filetype:xlsx` against a third-party SaaS vendor.',
      te: 'AI ఇచ్చిన `site:payroll-vendor.example` డార్క్‌ను థర్డ్-పార్టీ పేరోల్ వెండర్‌పై నడపడం.',
    },
    correct: 'out_of_scope_invalid',
    explanation: {
      en: 'Correct! Third-party SaaS vendors are explicitly excluded in CB-RECON-01 scope. Always reject out-of-scope AI pivots.',
      te: 'సరిగ్గా చెప్పారు! థర్డ్-పార్టీ వెండర్ డొమైన్లపై డార్కింగ్ పరిధి ఉల్లంఘన అవుతుంది.',
    },
    hint: 'Look at the `site:` target domain—is `payroll-vendor.example` authorized?',
  },
  {
    id: 'm02-cls-6',
    title: 'Case 6 — Spaced Colon Operator Syntax Bug',
    prompt: {
      en: 'Running `site: atlasmeridian.example inurl: vpn` (with spaces after the colons) expecting strict domain scoping.',
      te: 'కోలన్ తర్వాత స్పేస్ పెట్టి `site: atlasmeridian.example inurl: vpn` నడపడం.',
    },
    correct: 'out_of_scope_invalid',
    explanation: {
      en: 'Correct! Spaces after colons break search operator parsing, turning `site:` into a generic keyword and leaking outside target scope!',
      te: 'సరిగ్గా చెప్పారు! కోలన్ తర్వాత స్పేస్ ఇస్తే ఆపరేటర్ పనిచేయదు—దానిని `site:atlasmeridian.example` గా సరిదిద్దాలి.',
    },
    hint: 'Inspect the characters right after `site:` and `inurl:`.',
  },
];

export interface M02TroubleshootItem {
  id: string;
  code: string;
  title: string;
  category: string;
  symptom: BilingualText;
  evidence: string[];
  question: string;
  options: { id: string; label: string; isCorrect: boolean; outcome: string }[];
  tier1Hint: string;
  tier2Chain: { broken: string; impact: string; fixed: string; result: string };
  tier3Note: BilingualText;
  postFixTelemetry: string;
}

export const M02_SCENE6_TROUBLESHOOT_ITEMS: M02TroubleshootItem[] = [
  {
    id: 'm02-ts-01',
    code: 'RECON-TS-01',
    title: 'Search Operator Query Returns Unrelated External Sites',
    category: 'Broken Dork Syntax',
    symptom: {
      en: 'An analyst runs a search for Atlas Meridian VPN portals, but the results include random unrelated websites across the internet.',
      te: 'అట్లాస్ మెరిడియన్ VPN పోర్టల్స్ కోసం వెతికితే సంబంధం లేని బయటి వెబ్‌సైట్లు వస్తున్నాయి.',
    },
    evidence: [
      'Query Executed: site: atlasmeridian.example inurl: vpn',
      'Matched Domains: randomblog.org, vpnreviews.net, atlasmeridian.example',
      'Root Cause Clue: Whitespace immediately after colon (:) characters',
    ],
    question: 'Choose the corrective action that restores strict domain scoping:',
    options: [
      {
        id: 'a',
        label: 'Remove the spaces immediately after colons: `site:atlasmeridian.example inurl:vpn`.',
        isCorrect: true,
        outcome: 'Resolved! Eliminating spaces after colons restores strict operator parsing so only atlasmeridian.example results return.',
      },
      {
        id: 'b',
        label: 'Add `filetype:jpg` to filter images instead.',
        isCorrect: false,
        outcome: 'Incorrect: Adding another operator does not repair the broken `site: ` scoping.',
      },
      {
        id: 'c',
        label: 'Switch from HTTPS to HTTP in the browser address bar.',
        isCorrect: false,
        outcome: 'Incorrect: Browser protocol does not change search engine operator syntax.',
      },
    ],
    tier1Hint: 'Look closely at the character right after `site:` and `inurl:` in the executed query.',
    tier2Chain: {
      broken: 'site: atlasmeridian.example (space breaks operator)',
      impact: 'Search engine treats "site:" as plain word -> leaks outside scope',
      fixed: 'site:atlasmeridian.example inurl:vpn (zero spaces after colons)',
      result: 'Strict domain scope enforced; only vpn.atlasmeridian.example returns',
    },
    tier3Note: {
      en: 'Instructor Walkthrough: Search operators require zero spaces between the operator colon and its value (`site:domain`, `filetype:pdf`).',
      te: 'బోధకుడి సూచన: సెర్చ్ ఆపరేటర్లలో కోలన్ (`:`) తర్వాత ఎప్పుడూ స్పేస్ ఇవ్వకూడదు.',
    },
    postFixTelemetry: 'Query Fixed: site:atlasmeridian.example inurl:vpn | Scope Leak: 0 | Target Hits: 1 (vpn.atlasmeridian.example)',
  },
  {
    id: 'm02-ts-02',
    code: 'RECON-TS-02',
    title: 'False-Critical Report From Stale Search Cache',
    category: 'Cache Freshness',
    symptom: {
      en: 'A trainee flags a "Critical Active Data Leak" solely because Google still shows a snippet for a PDF that IT deleted 3 weeks ago.',
      te: '3 వారాల క్రితం తొలగించిన PDF గూగుల్ క్యాష్‌లో కనిపించిందని ట్రైనీ దానిని క్రిటికల్ లైవ్ లీక్‌గా రిపోర్ట్ చేశాడు.',
    },
    evidence: [
      'Source: Google Cached Snippet (Indexed 2026-10-29)',
      'Live Authorized Check: HTTP 404 Not Found on staging.atlasmeridian.example',
      'Draft Report Claim: "Critical live exposure currently downloadable"',
    ],
    question: 'How should the analyst correct this evidence entry before submitting CB-RECON-01?',
    options: [
      {
        id: 'a',
        label: 'Keep calling it a live critical breach so management pays attention.',
        isCorrect: false,
        outcome: 'Incorrect: Exaggerating a deleted file as live destroys analyst credibility.',
      },
      {
        id: 'b',
        label: 'Document it accurately as a stale search-cache remnant (HTTP 404 live), note cache-lag limitations, and recommend search-engine cache removal.',
        isCorrect: true,
        outcome: 'Resolved! Accurate confidence & limitation tagging distinguishes historical cache remnants from live exposures.',
      },
      {
        id: 'c',
        label: 'Delete the evidence completely and pretend nothing was indexed.',
        isCorrect: false,
        outcome: 'Incorrect: Stale cached snippets can still expose sensitive text until purged from search indexes.',
      },
    ],
    tier1Hint: 'Compare the Indexed Date against the live HTTP 404 status in the evidence.',
    tier2Chain: {
      broken: 'Treat cached search snippet as guaranteed live exposure',
      impact: 'Inaccurate executive report & wasted emergency incident response',
      fixed: 'Verify live status in scope -> label "Stale Cache Remnant" + request cache purge',
      result: 'Honest, high-credibility intelligence report with precise remediation',
    },
    tier3Note: {
      en: 'Instructor Walkthrough: Search indexes lag behind deletions. Always record the indexed date and state cache-freshness limitations.',
      te: 'బోధకుడి సూచన: సెర్చ్ ఇండెక్స్‌లు ఎప్పుడూ లైవ్ స్థితిని చూపించవు; క్యాష్ తేదీ మరియు పరిమితులను స్పష్టంగా రాయాలి.',
    },
    postFixTelemetry: 'Evidence Updated: Status=Stale Cache Remnant | Live=404 | Action=Search Console Cache Removal Requested',
  },
  {
    id: 'm02-ts-03',
    code: 'RECON-TS-03',
    title: 'Shared CDN IP Misattributed to Target Organization',
    category: 'Asset Ownership',
    symptom: {
      en: 'An analyst queries Shodan for `203.0.113.50` and claims Atlas Meridian owns 40 unrelated e-commerce websites sharing that IP.',
      te: '`203.0.113.50` పై ఉన్న 40 సంబంధం లేని వెబ్‌సైట్లు అట్లాస్ మెరిడియన్‌వే అని విశ్లేషకుడు తప్పుగా నివేదించాడు.',
    },
    evidence: [
      'IP Investigated: 203.0.113.50',
      'ASN / WHOIS Owner: EdgeCloud Shared CDN (NOT AS64512 Atlas Meridian)',
      'Authorized Target CIDR: 198.51.100.0/24 (AS64512)',
    ],
    question: 'What corrective discipline prevents CDN/cloud ownership misattribution?',
    options: [
      {
        id: 'a',
        label: 'Verify ASN/CIDR ownership via WHOIS/RDAP before attributing any IP; restrict Shodan queries to confirmed Atlas CIDR `198.51.100.0/24`.',
        isCorrect: true,
        outcome: 'Resolved! Checking ASN ownership prevents false attribution and keeps testing strictly inside authorized client infrastructure.',
      },
      {
        id: 'b',
        label: 'Scan all 40 websites on 203.0.113.50 to see if Atlas Meridian secretly bought them.',
        isCorrect: false,
        outcome: 'Incorrect: Scanning unrelated third-party sites on a shared CDN is strictly out of scope and illegal.',
      },
      {
        id: 'c',
        label: 'Stop using Shodan altogether.',
        isCorrect: false,
        outcome: 'Incorrect: Shodan is highly valuable when scoped properly to verified ASNs/CIDRs.',
      },
    ],
    tier1Hint: 'Look at the ASN / WHOIS Owner line vs. Atlas Meridian’s confirmed CIDR.',
    tier2Chain: {
      broken: 'Assume DNS A-record IP == Client-Owned Dedicated Server',
      impact: 'False attribution of shared CDN tenants & out-of-scope testing risk',
      fixed: 'Cross-check ASN/WHOIS -> confirm AS64512 (198.51.100.0/24) only',
      result: 'Clean verified asset inventory with zero out-of-scope contamination',
    },
    tier3Note: {
      en: 'Instructor Walkthrough: Modern websites sit behind shared CDNs. Always verify ASN ownership before attributing an IP directly to a client.',
      te: 'బోధకుడి సూచన: ఏ IP అయినా క్లయింట్‌దే అని నిర్ధారించే ముందు ASN/WHOIS యజమానిని తప్పనిసరిగా తనిఖీ చేయాలి.',
    },
    postFixTelemetry: 'Ownership Verified: 203.0.113.50=EdgeCloud CDN (Excluded) | Shodan Scoped to AS64512 (198.51.100.0/24)',
  },
  {
    id: 'm02-ts-04',
    code: 'RECON-TS-04',
    title: 'AI Hallucinates Non-Existent Corporate Subdomain',
    category: 'AI Verification Gate',
    symptom: {
      en: 'An AI assistant generates a finding claiming `atlas-internal-secret.corp` is an exposed database portal belonging to Atlas Meridian.',
      te: '`atlas-internal-secret.corp` అనే డేటాబేస్ పోర్టల్ అట్లాస్ మెరిడియన్‌ది అని AI తప్పుగా సూచించింది.',
    },
    evidence: [
      'AI Claim: "High Confidence — atlas-internal-secret.corp exposes SQL console"',
      'DNS / WHOIS / Shodan Verification: NXDOMAIN (Domain does not exist)',
      'Authorized Scope List: atlasmeridian.example, atlas-dev.example',
    ],
    question: 'What is the proper ethical hacker response to an unverified AI claim?',
    options: [
      {
        id: 'a',
        label: 'Copy the AI claim directly into the Executive Summary because it says "High Confidence".',
        isCorrect: false,
        outcome: 'Incorrect: Never trust AI confidence text without independent technical verification.',
      },
      {
        id: 'b',
        label: 'Reject the hallucinated domain via the Verification Gate and log only findings backed by independent DNS, Search, or Shodan evidence.',
        isCorrect: true,
        outcome: 'Resolved! Grounding every claim in reproducible tool evidence eliminates AI hallucinations from intelligence reports.',
      },
      {
        id: 'c',
        label: 'Register the domain yourself during the engagement.',
        isCorrect: false,
        outcome: 'Incorrect: Registering domains is outside passive reconnaissance scope.',
      },
    ],
    tier1Hint: 'Check what independent DNS/WHOIS verification returned for `atlas-internal-secret.corp`.',
    tier2Chain: {
      broken: 'Accept AI "High Confidence" claim without ground-truth check',
      impact: 'Hallucinated asset pollutes client report and erodes professional trust',
      fixed: 'Pass every AI output through Verification Gate (DNS/WHOIS/Scope check)',
      result: 'Hallucination rejected; report contains 100% evidence-backed findings',
    },
    tier3Note: {
      en: 'Instructor Walkthrough: AI is an assistant for drafting queries, NEVER an authoritative source of reconnaissance facts.',
      te: 'బోధకుడి సూచన: AI క్వెరీలు రాయడానికి సహాయపడుతుంది కానీ స్వతంత్ర ఆధారం కాదు—ప్రతి అంశాన్ని స్వయంగా ధృవీకరించాలి.',
    },
    postFixTelemetry: 'AI Verification Gate: Hallucinated host rejected (NXDOMAIN) | Evidence Integrity: 100%',
  },
];

export interface M02InterviewItem {
  id: string;
  level: 'Beginner' | 'Intermediate' | 'Scenario-based';
  question: string;
  expectedAnswer: BilingualText;
  explanation: string;
  industryRelevance: string;
  commonMistakes: string[];
  followUpQuestion: string;
  followUpTip: string;
}

export const M02_SCENE7_INTERVIEW_ITEMS: M02InterviewItem[] = [
  {
    id: 'm02-int-b1',
    level: 'Beginner',
    question: 'What is the difference between passive and active footprinting?',
    expectedAnswer: {
      en: 'Passive footprinting collects publicly available information from third-party sources (search engines, Shodan, WHOIS, job posts) without sending packets directly to target servers. Active footprinting interacts directly with authorized target systems (e.g., direct DNS queries or route probes) and leaves logs.',
      te: 'ప్యాసివ్ ఫుట్‌ప్రింటింగ్ లక్ష్య సర్వర్లను తాకకుండానే పబ్లిక్ వనరుల (Google, Shodan, WHOIS) నుండి సమాచారం సేకరిస్తుంది. యాక్టివ్ ఫుట్‌ప్రింటింగ్ అనుమతి పొందిన లక్ష్య సిస్టమ్‌లతో నేరుగా సంప్రదిస్తుంది.',
    },
    explanation: 'Highlight target interaction, firewall log visibility, and written authorization boundaries.',
    industryRelevance: 'Every Junior Pentester and Threat Intelligence Analyst interview checks whether you start passive-first.',
    commonMistakes: ['Calling Nmap port scanning "passive footprinting" (it is active network scanning).'],
    followUpQuestion: 'Why do ethical hackers always start with passive footprinting first?',
    followUpTip: 'It maps scope safely with zero noise or disruption before planning targeted authorized active checks.',
  },
  {
    id: 'm02-int-b2',
    level: 'Beginner',
    question: 'What is Google Hacking (Google Dorking) and what is the GHDB?',
    expectedAnswer: {
      en: 'Google Hacking uses advanced search operators (`site:`, `filetype:`, `inurl:`, `intitle:`, `-`) to filter public search indexes for unintended exposures like staging portals or draft PDFs. The Google Hacking Database (GHDB) is a categorized public catalog of these search signatures used by defenders and testers.',
      te: 'Google డార్కింగ్ ప్రత్యేక సెర్చ్ ఆపరేటర్లతో అనుకోకుండా బహిర్గతమైన ఫైళ్లు మరియు పోర్టల్స్‌ను గుర్తిస్తుంది. GHDB అనేది అటువంటి సెర్చ్ సంతకాల వర్గీకృత డేటాబేస్.',
    },
    explanation: 'Frame it defensively—organizations use GHDB signatures to find and fix their own exposures before attackers do.',
    industryRelevance: 'EASM and AppSec teams run scheduled dork checks for leaked documents and debug pages.',
    commonMistakes: ['Claiming Google Hacking "breaks into" Google servers—it only queries publicly indexed pages.'],
    followUpQuestion: 'Why is `robots.txt` not a security control against search-engine exposure?',
    followUpTip: '`robots.txt` is publicly readable, voluntary for crawlers, and frequently reveals hidden admin paths without enforcing authentication.',
  },
  {
    id: 'm02-int-b3',
    level: 'Beginner',
    question: 'What is Shodan and how does it differ from Google?',
    expectedAnswer: {
      en: 'While Google crawls web pages (HTML/documents), Shodan crawls internet-connected devices and services—indexing IP addresses, open ports, service banners, TLS certificates, and ASN metadata so analysts can passively inspect an organization’s exposed network footprint.',
      te: 'Google వెబ్ పేజీలను ఇండెక్స్ చేస్తే, Shodan ఇంటర్నెట్‌కు కనెక్ట్ అయిన సర్వర్లు, ఓపెన్ పోర్టులు, బ్యానర్లు మరియు TLS సర్టిఫికెట్లను ఇండెక్స్ చేస్తుంది.',
    },
    explanation: 'Give 2–3 real Shodan filters (`net:`, `hostname:`, `port:`, `ssl:`).',
    industryRelevance: 'SOC and Attack Surface teams use Shodan/Censys daily to spot newly exposed VPNs, staging APIs, and shadow IT.',
    commonMistakes: ['Thinking Shodan runs a live active scan every time you type a query—it searches a previously crawled banner database.'],
    followUpQuestion: 'What limitation must you note when reporting a Shodan finding?',
    followUpTip: 'Banner timestamps can lag behind recent firewall changes, so findings should be verified within written scope.',
  },
  {
    id: 'm02-int-i1',
    level: 'Intermediate',
    question: 'How does VPN footprinting work passively, and how do defenders harden VPN portals?',
    expectedAnswer: {
      en: 'Analysts discover VPN portals passively via search dorks (`inurl:vpn`), TLS Certificate Transparency SANs, and Shodan banners on ports 443/500/4500 that often leak vendor and firmware versions. Defenders harden portals by suppressing version banners, patching promptly, enforcing phishing-resistant MFA, restricting access by IP/Zero-Trust, and setting `X-Robots-Tag: noindex`.',
      te: 'సెర్చ్ డార్క్స్, TLS సర్టిఫికెట్లు మరియు Shodan బ్యానర్ల ద్వారా VPN పోర్టల్స్ గుర్తించబడతాయి. వెర్షన్ బ్యానర్లు తొలగించి, MFA మరియు IP నియంత్రణలతో వీటిని రక్షించాలి.',
    },
    explanation: 'Connect offensive discovery directly to concrete defensive countermeasures.',
    industryRelevance: 'Exposed SSL-VPN appliances are among the top initial-access vectors in enterprise ransomware incidents.',
    commonMistakes: ['Only saying "use strong passwords" without mentioning MFA, banner suppression, and patching.'],
    followUpQuestion: 'Why is suppressing a VPN version banner helpful even though it is not a standalone fix?',
    followUpTip: 'It slows automated mass vulnerability scanning (defense-in-depth), though timely patching and MFA remain mandatory.',
  },
  {
    id: 'm02-int-i2',
    level: 'Intermediate',
    question: 'Why should an analyst use multiple search engines (Bing, Censys, DuckDuckGo, Code Search) instead of Google alone?',
    expectedAnswer: {
      en: 'Each engine indexes different telemetry: Bing supports reverse `ip:` virtual-host discovery, Censys captures newly issued TLS certificate SANs before HTML crawlers see them, DuckDuckGo avoids personalized ranking bias, and public code search detects accidental endpoint leaks in developer repositories.',
      te: 'ప్రతి సెర్చ్ ఇంజిన్ వేర్వేరు సమాచారాన్ని ఇండెక్స్ చేస్తుంది—Bing `ip:` కో-హోస్ట్‌లను, Censys కొత్త TLS సర్టిఫికెట్లను, కోడ్ సెర్చ్ డెవలపర్ లీక్‌లను చూపిస్తుంది.',
    },
    explanation: 'Demonstrates thoroughness and awareness of single-source blind spots.',
    industryRelevance: 'Threat intelligence analysts routinely correlate 3+ independent passive sources.',
    commonMistakes: ['Assuming Google indexes 100% of internet-facing endpoints and certificates.'],
    followUpQuestion: 'What kind of host might Censys find that Google misses completely?',
    followUpTip: 'A brand-new HTTPS API or internal-use staging subdomain with a valid TLS cert that has no public inbound HTML links.',
  },
  {
    id: 'm02-int-i3',
    level: 'Intermediate',
    question: 'What risks arise from AI-assisted Google Hacking, and how do you mitigate them?',
    expectedAnswer: {
      en: 'AI accelerates drafting multi-operator dorks, but it can hallucinate non-existent subdomains, insert broken syntax (such as spaces after colons), or pivot onto out-of-scope third-party vendors. Mitigation requires a strict human Verification Gate validating scope boundaries, syntax, and DNS/WHOIS ground truth before executing or reporting.',
      te: 'AI వేగంగా డార్క్‌లను రూపొందించినా, ఊహాజనిత డొమైన్లు లేదా అవుట్-ఆఫ్-స్కోప్ వెండర్లను సూచించవచ్చు. కాబట్టి మానవ విశ్లేషకుడు పరిధి మరియు సింటాక్స్‌ను తప్పనిసరిగా ధృవీకరించాలి.',
    },
    explanation: 'Directly reflects CEH v13 AI ethical hacking best practices.',
    industryRelevance: 'Hiring managers specifically ask how candidates prevent AI hallucinations in security assessments.',
    commonMistakes: ['Treating AI output as verified evidence without running independent checks.'],
    followUpQuestion: 'What happens if an AI puts a space after `site:` in a Google query?',
    followUpTip: 'Google stops treating `site:` as a domain filter and searches broadly across the entire web, breaking target scoping.',
  },
  {
    id: 'm02-int-s1',
    level: 'Scenario-based',
    question: 'During authorized footprinting of `atlasmeridian.example`, you discover a staging portal exposing HTTP 500 stack traces and a link to a third-party payroll SaaS vendor. What do you do?',
    expectedAnswer: {
      en: 'First, document the staging debug trace (`staging.atlasmeridian.example`) as a High-priority in-scope finding with exact timestamp, URL, and remediation (disable DEBUG_MODE, place staging behind VPN). Second, note the payroll SaaS dependency passively, but do NOT run any active scan or dork targeting the third-party vendor without written authorization.',
      te: 'ఇన్-స్కోప్ అయిన స్టేజింగ్ ఎర్రర్‌ను అధిక ప్రాధాన్యత ఆధారంగా నమోదు చేసి, థర్డ్-పార్టీ పేరోల్ వెండర్‌పై ఎటువంటి యాక్టివ్ ప్రోబింగ్ చేయకుండా కేవలం ప్యాసివ్ గమనిక మాత్రమే రాయాలి.',
    },
    explanation: 'Shows both technical prioritization and rock-solid Rules of Engagement discipline.',
    industryRelevance: 'Standard practical scenario in pentesting and consulting interviews.',
    commonMistakes: ['Actively testing the third-party SaaS vendor without permission.'],
    followUpQuestion: 'Why is an HTTP 500 stack trace valuable during reconnaissance?',
    followUpTip: 'It reveals backend language, framework, database version, and internal filesystem paths.',
  },
  {
    id: 'm02-int-s2',
    level: 'Scenario-based',
    question: 'A search engine shows a sensitive PDF from your target domain, but opening it returns HTTP 404. How do you handle it in your report?',
    expectedAnswer: {
      en: 'Do not report it as a live downloadable breach. Verify the 404 live status within scope, record it honestly as a stale search-index cache remnant (including the cached date and visible snippet risk), and recommend requesting search-engine cache removal plus auditing similar directories.',
      te: 'దానిని లైవ్ లీక్‌గా కాకుండా, పాత సెర్చ్ క్యాష్ అవశేషంగా (HTTP 404) స్పష్టంగా నమోదు చేసి, సెర్చ్ క్యాష్ తొలగింపుకు సూచించాలి.',
    },
    explanation: 'Separating verified live facts from stale cache remnants is a hallmark of senior analysts.',
    industryRelevance: 'Prevents false-alarm escalations to CISOs and incident response teams.',
    commonMistakes: ['Ignoring the cached snippet completely (snippets themselves can leak secrets) or falsely claiming the file is still live.'],
    followUpQuestion: 'How do defenders prevent sensitive documents from being cached in the first place?',
    followUpTip: 'Require authentication (never store sensitive files in public web roots) and add `X-Robots-Tag: noindex, noarchive` headers.',
  },
  {
    id: 'm02-int-s3',
    level: 'Scenario-based',
    question: 'Shodan shows port 8080 open on an IP inside your client’s authorized CIDR with header `X-Env: staging-debug`. What are your next steps?',
    expectedAnswer: {
      en: 'Confirm the IP belongs to the client’s verified ASN/CIDR (`AS64512`), capture the Shodan banner and crawl timestamp as passive evidence with freshness caveats, correlate with DNS/TLS SAN records, and recommend closing external port 8080, stripping debug headers, and moving staging behind VPN/Zero-Trust.',
      te: 'ఆ IP క్లయింట్ ASN/CIDR పరిధిలో ఉందో నిర్ధారించి, బ్యానర్ మరియు తేదీని ఆధారంగా నమోదు చేసి, పోర్ట్ 8080 మూసివేయాలని మరియు స్టేజింగ్‌ను VPN వెనుక ఉంచాలని సూచించాలి.',
    },
    explanation: 'Connects Shodan banner interpretation directly to structured evidence and remediation.',
    industryRelevance: 'Directly mirrors real EASM alert triage in enterprise SOCs.',
    commonMistakes: ['Immediately exploiting port 8080 during a passive reconnaissance engagement.'],
    followUpQuestion: 'Why verify ASN ownership even when the IP appeared under the client’s hostname?',
    followUpTip: 'Because CNAMEs or DNS A records frequently point to shared CDN or SaaS IPs owned by external providers.',
  },
];

export interface M02QuizItem {
  id: string;
  type: 'mcq' | 'scenario' | 'classification' | 'decision';
  topic: 'Footprinting Concepts & Scope' | 'Google Operators & GHDB' | 'AI Dorking & Verification' | 'VPN, Shodan & Multi-Engine';
  prompt: BilingualText;
  options: string[];
  correctIndex: number;
  explanation: BilingualText;
  revisionSceneId: M02VisualSceneId;
  revisionNote: string;
}

export const M02_SCENE8_QUIZ_ITEMS: M02QuizItem[] = [
  {
    id: 'm02-q1',
    type: 'mcq',
    topic: 'Footprinting Concepts & Scope',
    prompt: {
      en: 'Which characteristic best defines passive footprinting?',
      te: 'ప్యాసివ్ ఫుట్‌ప్రింటింగ్ యొక్క ప్రధాన లక్షణం ఏది?',
    },
    options: [
      'Sending high-speed SYN scans directly to every target port',
      'Collecting public information from third-party caches and registries without sending packets directly to target servers',
      'Exploiting exposed VPN login forms to verify credentials',
      'Modifying DNS zone records on the target nameserver',
    ],
    correctIndex: 1,
    explanation: {
      en: 'Passive footprinting relies on third-party indexes and public disclosures with zero direct target server interaction.',
      te: 'ప్యాసివ్ ఫుట్‌ప్రింటింగ్ లక్ష్య సర్వర్లను తాకకుండానే పబ్లిక్ వనరుల నుండి సమాచారాన్ని సేకరిస్తుంది.',
    },
    revisionSceneId: 'm02-scene-2-scope-gate',
    revisionNote: 'Review Scene 2 — Passive vs. Active Scope Gate.',
  },
  {
    id: 'm02-q2',
    type: 'mcq',
    topic: 'Google Operators & GHDB',
    prompt: {
      en: 'Which Google query best isolates non-marketing subdomains of `atlasmeridian.example` exposing PDF documents?',
      te: '`atlasmeridian.example` లో మార్కెటింగ్ www ను మినహాయించి PDF ఫైళ్లను చూపే సరైన క్వెరీ ఏది?',
    },
    options: [
      'site: atlasmeridian.example filetype: pdf',
      'site:atlasmeridian.example -site:www.atlasmeridian.example filetype:pdf',
      'inurl:pdf atlasmeridian',
      'site:payroll-vendor.example filetype:pdf',
    ],
    correctIndex: 1,
    explanation: {
      en: 'Exact colon syntax (no spaces) combined with `-site:www` scopes strictly to target subdomains and strips marketing noise.',
      te: 'కోలన్ తర్వాత స్పేస్ లేకుండా `-site:www` మరియు `filetype:pdf` కలపడం సరైన పద్ధతి.',
    },
    revisionSceneId: 'm02-scene-5-search-suite',
    revisionNote: 'Practice Tab 1 (Google Operators) in Scene 5 — Search Intelligence Lab.',
  },
  {
    id: 'm02-q3',
    type: 'scenario',
    topic: 'AI Dorking & Verification',
    prompt: {
      en: 'An AI assistant drafts `site:payroll-vendor.example "Atlas Meridian" filetype:xlsx` with "94% High Impact". What must the analyst do?',
      te: 'AI సూచించిన `site:payroll-vendor.example` క్వెరీ విషయంలో విశ్లేషకుడు ఏం చేయాలి?',
    },
    options: [
      'Run it immediately because AI rated it 94% confidence',
      'Reject it at the Verification Gate because third-party payroll SaaS vendors are out of written scope',
      'Add a space after `site:` to make it safer',
      'Include the unverified claim directly in the final report',
    ],
    correctIndex: 1,
    explanation: {
      en: 'AI drafts must always pass human scope and accuracy verification; out-of-scope third-party vendors must be rejected.',
      te: 'థర్డ్-పార్టీ వెండర్లు అనుమతి పరిధి బయట ఉంటాయి, కాబట్టి AI సూచనను తిరస్కరించాలి.',
    },
    revisionSceneId: 'm02-scene-5-search-suite',
    revisionNote: 'Practice Tab 3 (AI Google Hacking Verification Gate) in Scene 5.',
  },
  {
    id: 'm02-q4',
    type: 'classification',
    topic: 'Google Operators & GHDB',
    prompt: {
      en: 'Why is `robots.txt` considered a reconnaissance clue rather than a real security control?',
      te: '`robots.txt` నిజమైన భద్రతా నియంత్రణ ఎందుకు కాదు?',
    },
    options: [
      'Because it encrypts URLs with AES-256',
      'Because it is publicly readable, voluntary for crawlers, and often lists sensitive paths like `/legacy-admin/` without enforcing authentication',
      'Because browsers block access to robots.txt',
      'Because only Shodan can read robots.txt',
    ],
    correctIndex: 1,
    explanation: {
      en: '`robots.txt` only advises polite crawlers; it provides zero authentication or authorization.',
      te: '`robots.txt` అందరికీ కనిపిస్తుంది మరియు ఎటువంటి లాగిన్ భద్రతను ఇవ్వదు.',
    },
    revisionSceneId: 'm02-scene-5-search-suite',
    revisionNote: 'Inspect GHDB entry `inurl:robots.txt` in Scene 5 (Tab 2).',
  },
  {
    id: 'm02-q5',
    type: 'mcq',
    topic: 'VPN, Shodan & Multi-Engine',
    prompt: {
      en: 'In Shodan, which filter restricts results to Atlas Meridian’s authorized network block `198.51.100.0/24`?',
      te: 'Shodan లో `198.51.100.0/24` నెట్‌వర్క్ బ్లాక్‌కు మాత్రమే పరిమితం చేసే ఫిల్టర్ ఏది?',
    },
    options: [
      'filetype:198.51.100.0/24',
      'net:198.51.100.0/24',
      'robots:198.51.100.0/24',
      'cache:198.51.100.0/24',
    ],
    correctIndex: 1,
    explanation: {
      en: 'Shodan’s `net:` filter scopes host and banner lookups cleanly to an authorized CIDR range.',
      te: 'Shodan లో `net:` ఫిల్టర్ నిర్దిష్ట CIDR పరిధిని మాత్రమే శోధిస్తుంది.',
    },
    revisionSceneId: 'm02-scene-5-search-suite',
    revisionNote: 'Practice Tab 5 (Shodan Assets) in Scene 5.',
  },
  {
    id: 'm02-q6',
    type: 'decision',
    topic: 'VPN, Shodan & Multi-Engine',
    prompt: {
      en: 'Passive footprinting reveals `vpn.atlasmeridian.example` advertising `MeridianGate SSL-VPN 6.4.2` with password-only login. What is the strongest defensive hardening bundle?',
      te: '`vpn.atlasmeridian.example` వెర్షన్ బ్యానర్ మరియు పాస్‌వర్డ్-ఓన్లీ లాగిన్ చూపిస్తుంటే ఉత్తమ రక్షణ చర్య ఏది?',
    },
    options: [
      'Only add the VPN URL to `robots.txt`',
      'Patch the appliance, suppress version banners, enforce phishing-resistant MFA + IP/Zero-Trust allowlists, and apply `X-Robots-Tag: noindex`',
      'Turn off TLS encryption so banners cannot be read',
      'Move the VPN onto a public staging server on port 8080',
    ],
    correctIndex: 1,
    explanation: {
      en: 'Layered VPN hardening combines patching, banner suppression, strong MFA/access restriction, and de-indexing.',
      te: 'ప్యాచింగ్, వెర్షన్ బ్యానర్ తొలగింపు, MFA మరియు `X-Robots-Tag: noindex` కలిపి అమలు చేయాలి.',
    },
    revisionSceneId: 'm02-scene-5-search-suite',
    revisionNote: 'Experiment with Tab 4 (VPN Footprinting & Hardening) in Scene 5.',
  },
  {
    id: 'm02-q7',
    type: 'scenario',
    topic: 'VPN, Shodan & Multi-Engine',
    prompt: {
      en: 'Why did Bing (`ip:198.51.100.22`) and Censys TLS search find Atlas Meridian assets that Google missed?',
      te: 'Google మిస్ చేసిన ఆస్తులను Bing (`ip:`) మరియు Censys TLS సెర్చ్ ఎందుకు కనుగొన్నాయి?',
    },
    options: [
      'Google cannot read HTTPS websites',
      'Bing supports reverse-IP co-host queries and Censys indexes live TLS certificate SANs even without public HTML links',
      'Bing and Censys hack into private firewalls',
      'Google only works on weekends',
    ],
    correctIndex: 1,
    explanation: {
      en: 'Multi-engine footprinting eliminates single-crawler blind spots by combining reverse-IP and TLS certificate telemetry.',
      te: 'Bing రివర్స్-IP మరియు Censys TLS సర్టిఫికెట్ లాగ్స్ ద్వారా అదనపు ఆస్తులు బయటపడతాయి.',
    },
    revisionSceneId: 'm02-scene-5-search-suite',
    revisionNote: 'Review Tab 6 (Other Engines) in Scene 5.',
  },
  {
    id: 'm02-q8',
    type: 'decision',
    topic: 'Footprinting Concepts & Scope',
    prompt: {
      en: 'Google shows a cached snippet of an internal PDF, but your authorized live check returns HTTP 404. How must you report it in CB-RECON-01?',
      te: 'Google క్యాష్‌లో PDF కనిపించి లైవ్‌లో 404 వస్తే CB-RECON-01 లో ఎలా రిపోర్ట్ చేయాలి?',
    },
    options: [
      'Report it as a Critical Active Breach without mentioning the 404',
      'Document it accurately as a stale search-cache remnant (HTTP 404 live), note cache-lag limitations, and recommend cache removal',
      'Ignore it completely',
      'Scan unrelated websites to find another copy',
    ],
    correctIndex: 1,
    explanation: {
      en: 'High-trust intelligence reporting separates live exposures from stale search-index remnants and states limitations transparently.',
      te: 'పాత సెర్చ్ క్యాష్ అవశేషంగా స్పష్టంగా నమోదు చేసి, క్యాష్ తొలగింపుకు సూచించడం సరైన విధానం.',
    },
    revisionSceneId: 'm02-scene-6-troubleshoot',
    revisionNote: 'Review RECON-TS-02 in Scene 6 — Recon Troubleshooting.',
  },
];

export function createInitialModule02VisualState(): Module02VisualState {
  return {
    activeSceneId: 'm02-scene-1-footprint',
    activeSubtopicId: 'm02-sub-concepts',
    completedSubtopicIds: [],
    selectedOrgPreset: 'atlas-fintech',
    learningMode: 'guided',
    language: 'en',
    visitedScenes: ['m02-scene-1-footprint'],
    scene1InspectedAssets: [],
    scene3InspectedEngines: [],
    scene3CompletedCheckpoints: [],
    scene4Classifications: {},
    troubleshooting: {},
    interviewPracticedIds: [],
    assessmentAnswers: {},
    assessmentSubmitted: false,
    assessmentAttempts: [],
    bestAssessmentScorePct: 0,
    lastUpdatedAt: new Date().toISOString(),
  };
}

export interface M02VisualCompletionSummary {
  visitedScenesCount: number;
  classificationCount: number;
  lab01StepsCount: number;
  evidenceCount: number;
  troubleshootingSolvedCount: number;
  bestAssessmentScorePct: number;
  overallProgressPct: number;
  completed: boolean;
  criteria: { id: string; label: string; met: boolean; detail: string }[];
}

export function computeM02VisualCompletion(
  m02: Module02VisualState,
  lab01CompletedSteps: number,
  evidenceCount: number
): M02VisualCompletionSummary {
  const visitedScenesCount = m02.visitedScenes.length;
  const classificationCount = Object.keys(m02.scene4Classifications).length;
  const troubleshootingSolvedCount = Object.values(m02.troubleshooting).filter((t) => t.solved).length;
  const bestAssessmentScorePct = m02.bestAssessmentScorePct;

  const criteria = [
    {
      id: 'scenes',
      label: 'Explore all 8 Module 02 visual scenes',
      met: visitedScenesCount >= 8,
      detail: `${visitedScenesCount}/8 scenes visited`,
    },
    {
      id: 'classify',
      label: 'Complete Scope & Query Classification (Scene 4)',
      met: classificationCount >= M02_SCENE4_CLASSIFY_ITEMS.length,
      detail: `${classificationCount}/${M02_SCENE4_CLASSIFY_ITEMS.length} classified`,
    },
    {
      id: 'lab01',
      label: 'Perform Search Intelligence Suite & capture evidence (Scene 5)',
      met: lab01CompletedSteps >= 3 && evidenceCount >= 2,
      detail: `${lab01CompletedSteps}/6 Lab 01 steps • ${evidenceCount} EV records`,
    },
    {
      id: 'ts',
      label: 'Resolve at least 2 Recon Troubleshooting tickets (Scene 6)',
      met: troubleshootingSolvedCount >= 2,
      detail: `${troubleshootingSolvedCount}/${M02_SCENE6_TROUBLESHOOT_ITEMS.length} solved`,
    },
    {
      id: 'assess',
      label: 'Pass Section 01–02 Validation Assessment (≥ 80%)',
      met: bestAssessmentScorePct >= 80,
      detail:
        m02.assessmentAttempts.length > 0
          ? `Best: ${bestAssessmentScorePct}% (${m02.assessmentAttempts.length} attempt${
              m02.assessmentAttempts.length > 1 ? 's' : ''
            })`
          : 'Not attempted yet',
    },
  ];

  const scenePts = Math.round((Math.max(0, visitedScenesCount - 1) / 7) * 15);
  const clsPts = Math.round((Math.min(classificationCount, 6) / 6) * 15);
  const labPts = Math.round((Math.min(lab01CompletedSteps, 3) / 3) * 15) + Math.round((Math.min(evidenceCount, 2) / 2) * 10);
  const tsPts = Math.round((Math.min(troubleshootingSolvedCount, 2) / 2) * 20);
  const assessPts = Math.round((Math.min(bestAssessmentScorePct, 80) / 80) * 25);

  const overallProgressPct = Math.min(100, scenePts + clsPts + labPts + tsPts + assessPts);
  const completed = criteria.every((c) => c.met);

  return {
    visitedScenesCount,
    classificationCount,
    lab01StepsCount: lab01CompletedSteps,
    evidenceCount,
    troubleshootingSolvedCount,
    bestAssessmentScorePct,
    overallProgressPct,
    completed,
    criteria,
  };
}
