export interface CareerRole {
  id: string;
  title: string;
  tier: string;
  module02Contribution: string;
  additionalSkillsRequired: string[];
  supportingEvidenceTags: string[];
  suggestedNextModules: string[];
  interviewQuestions: { q: string; tip: string }[];
  readinessNote: string;
}

export const CAREER_ROLES: CareerRole[] = [
  {
    id: 'soc-l1',
    title: 'SOC Analyst L1',
    tier: 'Entry-Level Operations',
    module02Contribution:
      'Directly powers daily phishing email header triage (SPF/DKIM/DMARC), WHOIS age/registrar enrichment on suspicious domains, and DNS/ASN alert investigation.',
    additionalSkillsRequired: [
      'SIEM query & alert triage (Sentinel / Splunk / Elastic)',
      'Windows & Linux event log analysis',
      'Incident escalation & ticket documentation',
      'Basic malware & EDR alert containment',
    ],
    supportingEvidenceTags: ['email', 'whois', 'dns', 'lookalike'],
    suggestedNextModules: ['Module 03: Scanning Networks', 'Module 07: Malware Threats', 'Module 08: Sniffing', 'Module 09: Social Engineering'],
    interviewQuestions: [
      {
        q: 'A user forwards a suspicious invoice email. Walk through how you inspect its headers.',
        tip: 'Check Authentication-Results from the trusted receiving gateway, compare From vs. Return-Path/Reply-To, read Received hops bottom-to-top, and check domain age via WHOIS.',
      },
      {
        q: 'Why might SPF fail on a completely legitimate email?',
        tip: 'Explain email forwarding / mailing lists changing the sending IP while aligned DKIM still passes DMARC.',
      },
    ],
    readinessNote: 'Module 02 builds core enrichment & triage skills; full SOC L1 readiness also requires SIEM, log analysis, and IR workflows.',
  },
  {
    id: 'sec-analyst',
    title: 'Junior Security Analyst',
    tier: 'Generalist Defense',
    module02Contribution:
      'Enables external attack surface tracking, vendor/SaaS shadow-IT discovery via DNS/TXT/CNAME records, and executive exposure reporting.',
    additionalSkillsRequired: [
      'Vulnerability management & CVSS prioritization',
      'Cloud IAM & configuration auditing',
      'Risk register & compliance basics (ISO 27001 / NIST CSF)',
    ],
    supportingEvidenceTags: ['attack-surface', 'dns', 'correlation', 'staging'],
    suggestedNextModules: ['Module 05: Vulnerability Analysis', 'Module 19: Cloud Computing'],
    interviewQuestions: [
      {
        q: 'How do you identify unknown third-party SaaS tools used by an organization externally?',
        tip: 'Inspect DNS TXT verification strings, CNAME aliases, MX gateways, and public status/careers pages—then verify freshness.',
      },
    ],
    readinessNote: 'Module 02 provides external visibility skills; pair with vulnerability analysis and governance competencies.',
  },
  {
    id: 'ti-trainee',
    title: 'Threat Intelligence Analyst Trainee',
    tier: 'CTI / OSINT Track',
    module02Contribution:
      'Builds structured OSINT correlation, source reliability grading, lookalike domain infrastructure pivoting, and Fact-vs-Assumption analytical rigor.',
    additionalSkillsRequired: [
      'MITRE ATT&CK & Diamond Model frameworks',
      'Malware/IOC pivoting & STIX/TAXII basics',
      'Adversary TTP tracking & intelligence lifecycle writing',
    ],
    supportingEvidenceTags: ['correlation', 'whois', 'search-intel', 'lookalike-domain'],
    suggestedNextModules: ['Module 07: Malware Threats', 'Module 09: Social Engineering'],
    interviewQuestions: [
      {
        q: 'How do you prevent confirmation bias and false attribution during OSINT investigations?',
        tip: 'Separate observations from assumptions, require multi-source corroboration, explicitly rate confidence, and document disconfirming evidence.',
      },
    ],
    readinessNote: 'Strong alignment with Module 02 analytical habits; requires deeper CTI frameworks and threat-actor research.',
  },
  {
    id: 'vuln-mgmt',
    title: 'Junior Vulnerability Management Analyst',
    tier: 'Exposure Management',
    module02Contribution:
      'Establishes accurate scope boundaries (CIDR, ASN, CDN exclusions) so vulnerability scanners target owned assets accurately without hitting third-party hosts.',
    additionalSkillsRequired: [
      'Authenticated & unauthenticated vulnerability scanning',
      'Asset criticality & exploitability prioritization (KEV / EPSS)',
      'Remediation SLA tracking with engineering teams',
    ],
    supportingEvidenceTags: ['cidr-verification', 'subdomains', 'dangling-cname', 'dns'],
    suggestedNextModules: ['Module 03: Scanning Networks', 'Module 04: Enumeration', 'Module 05: Vulnerability Analysis'],
    interviewQuestions: [
      {
        q: 'Why must you inspect CNAMEs and ASN WHOIS before launching an external vulnerability scan?',
        tip: 'Scanning a CNAME target may hit a shared third-party CDN or SaaS host outside authorization and generate misleading results.',
      },
    ],
    readinessNote: 'Module 02 solves the #1 VM challenge: knowing what external assets you actually own.',
  },
  {
    id: 'secops-intern',
    title: 'Security Operations Intern',
    tier: 'Guided Apprenticeship',
    module02Contribution:
      'Provides immediate hands-on capability for documenting external footprints, verifying scope sheets, checking email/DNS posture, and assisting senior analysts with clean evidence logs.',
    additionalSkillsRequired: [
      'Basic Linux & PowerShell CLI comfort',
      'Ticketing workflows & clear technical writing',
      'Networking fundamentals (TCP/IP, HTTP, TLS)',
    ],
    supportingEvidenceTags: ['scope-discipline', 'dns', 'network', 'email'],
    suggestedNextModules: ['Module 03: Scanning Networks', 'Module 04: Enumeration'],
    interviewQuestions: [
      {
        q: 'What does a professional analyst put in the "Limitations" section of an investigation ticket?',
        tip: 'Disclose redacted WHOIS data, search cache dates, filtered traceroute hops, and out-of-scope boundaries clearly.',
      },
    ],
    readinessNote: 'Module 02 evidence artifacts (Portfolio + CB-RECON-01 Report) serve as strong discussion samples for internship interviews.',
  },
  {
    id: 'jr-pentester',
    title: 'Junior Penetration Tester (Prerequisite Track)',
    tier: 'Offensive Security — Requires Broad Prerequisites',
    module02Contribution:
      'Forms Phase 1 (Reconnaissance) of every authorized penetration test: passive mapping, subdomain/DNS discovery, scope verification, and professional client reporting.',
    additionalSkillsRequired: [
      'Active scanning & enumeration (Modules 03–04)',
      'Web application & API testing (Modules 13–15)',
      'System exploitation, Active Directory & privilege escalation (Module 06)',
      'Scripting (Python/Bash) & safe exploit validation',
    ],
    supportingEvidenceTags: ['subdomains', 'dangling-cname', 'staging', 'scope-discipline'],
    suggestedNextModules: ['Module 03: Scanning Networks', 'Module 04: Enumeration', 'Module 14: Hacking Web Applications', 'Module 15: SQL Injection'],
    interviewQuestions: [
      {
        q: 'Why do experienced pentesters invest significant time in passive footprinting before running Nmap?',
        tip: 'Passive recon uncovers forgotten subdomains, staging environments, and third-party boundaries silently while keeping active testing sharply scoped.',
      },
    ],
    readinessNote: 'IMPORTANT: Module 02 alone does NOT qualify a learner as a Penetration Tester; it is the essential first prerequisite among many technical modules.',
  },
];

export interface SourceReferenceEntry {
  id: string;
  title: string;
  source: string;
  url: string;
  retrievalDate: string;
  category: 'Official Course Content' | 'CyberBodha Supplementary Learning' | 'External Research';
  validationStatus: 'Pending Import' | 'Verified Local Bundle' | 'Not Connected (Offline MVP)';
  notes: string;
}

export const KNOWLEDGE_SOURCES: SourceReferenceEntry[] = [
  {
    id: 'src-official-m02',
    title: 'Official EC-Council CEH v13 Module 02 Syllabus & Courseware TOC',
    source: 'EC-Council Official Courseware (Instructor Import Required)',
    url: 'N/A — Local Instructor Import Pending',
    retrievalDate: 'Pending',
    category: 'Official Course Content',
    validationStatus: 'Pending Import',
    notes:
      'Not included in workspace repository. Per CyberBodha syllabus integrity rules, no official EC-Council TOC has been fabricated. Use "Import Official TOC" in the Module Mindmap to load your authorized curriculum verbatim.',
  },
  {
    id: 'src-supp-labs',
    title: 'CyberBodha Module 02 Supplementary Lab Decomposition (Labs 01–09)',
    source: 'CyberBodha Curriculum Engineering (Aligned with third-party CEHv13---Hands-on-Labs Topic 02 themes)',
    url: 'Local Workspace: CEHv13---Hands-on-Labs/Topic 02 Foot Printing and Reconnaissance.zip',
    retrievalDate: '2026-11-24',
    category: 'CyberBodha Supplementary Learning',
    validationStatus: 'Verified Local Bundle',
    notes:
      'All 9 interactive labs, fictional Atlas Meridian Systems datasets, RFC 2606/5737 safe targets, troubleshooting scenarios, and CB-RECON-01 workplace ticket are CyberBodha Supplementary classroom materials—not official EC-Council labs.',
  },
  {
    id: 'src-supp-rfc',
    title: 'Protocol Standards Reference (DNS RFC 1034/1035, RDAP RFC 7480, SPF/DKIM/DMARC RFC 7208/6376/7489, RFC 5737)',
    source: 'CyberBodha Technical Accuracy Baseline',
    url: 'Offline Technical Reference Embedded in App',
    retrievalDate: '2026-11-24',
    category: 'CyberBodha Supplementary Learning',
    validationStatus: 'Verified Local Bundle',
    notes: 'Used to ensure simulated DNS, RDAP, CIDR, traceroute, and SMTP Authentication-Results outputs reflect real-world protocol behavior.',
  },
  {
    id: 'src-ext-live',
    title: 'Live External Web Research Connector',
    source: 'Offline Classroom MVP Mode',
    url: 'Disabled (No Live Web Scraping / API Connected)',
    retrievalDate: 'N/A',
    category: 'External Research',
    validationStatus: 'Not Connected (Offline MVP)',
    notes:
      'This classroom MVP intentionally operates 100% offline with zero paid API keys or fabricated external citations. External research entries will only populate if an authorized research backend is connected later.',
  },
];

export const TELUGU_EXPLANATIONS: Record<string, string> = {
  'm02-foundations':
    'ఫుట్‌ప్రింటింగ్ (Footprinting) అంటే ఒక సంస్థ యొక్క పబ్లిక్ సమాచారాన్ని రాతపూర్వక అనుమతి (Scope) లోపలే సేకరించి, వారి బాహ్య నెట్‌వర్క్ మరియు డొమైన్ రూపాన్ని అర్థం చేసుకోవడం. Passive footprinting లో టార్గెట్ సర్వర్‌ను నేరుగా తాకకుండా పబ్లిక్ రికార్డులను పరిశీలిస్తాము. Active footprinting లో అనుమతించిన పరిధిలోనే DNS లేదా route checks చేస్తాము.',
  'm02-search-intel':
    'Search Engine Intelligence లో `site:`, `filetype:`, `intitle:`, `inurl:` వంటి ప్రత్యేక ఆపరేటర్లను ఉపయోగించి పబ్లిక్‌గా ఇండెక్స్ అయిన staging పోర్టల్స్, PDF డాక్యుమెంట్లు మరియు తప్పుగా బహిర్గతమైన పేజీలను కనుగొంటాము. గుర్తుంచుకోండి: సెర్చ్ రిజల్ట్ పాత క్యాష్ (cache) కావచ్చు కాబట్టి దానిని నిర్ధారించాలి.',
  'm02-web-research':
    'Internet Research లో కంపెనీ వెబ్‌సైట్, ఉద్యోగ ప్రకటనలు (job postings), పబ్లిక్ ఫైలింగ్స్ మరియు HTTP హెడర్లను కలిపి విశ్లేషిస్తాము. ముఖ్య నియమం: నేరుగా నిరూపించబడిన నిజాలు (Facts) మరియు అంచనాలను (Assumptions) ఎప్పుడూ వేరుగా నమోదు చేయాలి.',
  'm02-social-osint':
    'Social & People OSINT లో పబ్లిక్ ప్రొఫెషనల్ ప్రొఫైల్స్ ద్వారా సంస్థకు కలిగే సమాచార లీకేజీని మాత్రమే పరిశీలిస్తాము. ఒకే పేరు లేదా యూజర్‌నేమ్ ఉన్నంత మాత్రాన ఇద్దరు ఒకే వ్యక్తి అని నిర్ధారించకూడదు (False Attribution), మరియు వ్యక్తిగత ప్రైవేట్ జీవితాన్ని ఎప్పుడూ టార్గెట్ చేయకూడదు.',
  'm02-whois':
    'WHOIS / RDAP ద్వారా ఒక డొమైన్ ఎప్పుడు రిజిస్టర్ అయింది (Creation Date), ఏ Registrar వద్ద ఉంది, transfer locks (EPP status) ఉన్నాయా, మరియు authoritative nameservers ఏమిటో తెలుస్తుంది. వ్యక్తిగత వివరాలు GDPR వల్ల redacted ఉన్నా కూడా ఈ టెక్నికల్ ఫీల్డ్స్ చాలా ఉపయోగపడతాయి.',
  'm02-dns':
    'DNS అనేది ఇంటర్నెట్ ఫోన్‌బుక్ లాంటిది. `A`/`AAAA` రికార్డులు IP చిరునామాలను, `CNAME` అలియాస్/CDN లను, `MX` మెయిల్ సర్వర్లను, `NS` అధికారిక నేమ్‌సర్వర్లను, `TXT` రికార్డులు SPF/DMARC మరియు SaaS వెరిఫికేషన్ వివరాలను చూపిస్తాయి.',
  'm02-network':
    'Network Footprinting లో పబ్లిక్ IP vs ప్రైవేట్ RFC 1918 IP, CIDR పరిధులు మరియు Traceroute హాప్‌లను అర్థం చేసుకుంటాము. Traceroute లో మధ్య హాప్‌లో `* * *` కనిపించి, తర్వాత హాప్ స్పందిస్తే అది నెట్‌వర్క్ ఫెయిల్యూర్ కాదు—ఆ ఫైర్‌వాల్ ICMP సమాధానాలను బ్లాక్ చేస్తోందని అర్థం.',
  'm02-email':
    'Email Header Analysis లో `Received:` లైన్లను కింది నుండి పైకి (bottom-to-top) చదవాలి. SPF (పంపే IP అనుమతి), DKIM (డిజిటల్ సంతకం), DMARC (అలైన్‌మెంట్ పాలసీ) మూడింటినీ కలిపి పరిశీలించాలి. ఫార్వర్డింగ్ వల్ల SPF ఫెయిల్ అయినా DKIM పాస్ కావచ్చు.',
  'm02-methodology':
    'Reconnaissance Workflow లో 8 దశలు ఉంటాయి: Scope → Planning → Research → Collection → Correlation → Analysis → Evidence → Reporting. ప్రతి ఫైండింగ్‌కు Evidence ID, Confidence స్థాయి మరియు Limitations స్పష్టంగా ఉండాలి.',
  'm02-ai-footprinting':
    'AI-Assisted Footprinting లో AI ని ప్రాంప్ట్/రిపోర్ట్ సహాయకుడిగా మాత్రమే వాడాలి. AI కొన్నిసార్లు లేని IP లు లేదా హోస్ట్‌లను ఊహించి చెప్పవచ్చు (Hallucination). అందుకే ప్రతి AI వాక్యాన్ని DNS/WHOIS వంటి అసలు ఆధారాలతో (Primary Evidence) తప్పనిసరిగా సరిచూడాలి.',
};
