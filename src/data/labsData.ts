export interface LabMetadata {
  id: string;
  number: string;
  title: string;
  provenanceLabel: 'CyberBodha Supplementary Lab';
  linkedTopicId: string;
  durationMinutes: number;
  objectives: string[];
  requiredSteps: { id: string; label: string }[];
  safetyNotice: string;
}

export const LABS_CATALOG: LabMetadata[] = [
  {
    id: 'lab-01',
    number: 'LAB 01',
    title: 'Search Engine Intelligence (Google, GHDB, AI, VPN & Shodan)',
    provenanceLabel: 'CyberBodha Supplementary Lab',
    linkedTopicId: 'm02-search-intel',
    durationMinutes: 25,
    objectives: [
      'Craft advanced Google operator queries (site:, filetype:, intitle:, inurl:, -exclusions) and inspect GHDB signatures',
      'Audit AI-assisted Google dorks for hallucinations, syntax flaws, and out-of-scope domains',
      'Investigate VPN footprinting exposures, Shodan host banners, and multi-engine blind spots (Bing/Censys/DDG/Code)',
    ],
    requiredSteps: [
      { id: 'query-site', label: 'Run a domain-scoped site: query' },
      { id: 'query-exclude', label: 'Exclude www marketing noise (-site:www...)' },
      { id: 'query-artifact', label: 'Filter for PDF files or portal/login URLs' },
      { id: 'verify-ai-dork', label: 'Audit at least 1 AI-assisted Google dork in the Verification Gate' },
      { id: 'explore-ghdb-shodan', label: 'Inspect GHDB, VPN Footprinting, Shodan, or Multi-Engine tabs' },
      { id: 'capture-ev', label: 'Capture at least 2 verified findings to Evidence Portfolio' },
    ],
    safetyNotice: 'Simulated offline search index, GHDB catalog, VPN telemetry & Shodan dataset for fictional company Atlas Meridian Systems (atlasmeridian.example / 198.51.100.0/24).',
  },
  {
    id: 'lab-02',
    number: 'LAB 02',
    title: 'Internet Research & Competitive Intelligence',
    provenanceLabel: 'CyberBodha Supplementary Lab',
    linkedTopicId: 'm02-web-research',
    durationMinutes: 15,
    objectives: [
      'Review multi-source public records for fictional company Atlas Meridian Systems',
      'Identify technologies, vendor relationships, and corporate structure',
      'Separate confirmed facts from unverified assumptions on the Correlation Board',
    ],
    requiredSteps: [
      { id: 'inspect-sources', label: 'Inspect all 4 simulated public source panels' },
      { id: 'classify-clues', label: 'Classify all 6 intelligence statements (Fact vs. Assumption)' },
      { id: 'save-summary', label: 'Capture correlated intelligence summary as evidence' },
    ],
    safetyNotice: 'All corporate filings, job listings, and web archives belong to fictional entity Atlas Meridian Systems.',
  },
  {
    id: 'lab-03',
    number: 'LAB 03',
    title: 'Social & People OSINT',
    provenanceLabel: 'CyberBodha Supplementary Lab',
    linkedTopicId: 'm02-social-osint',
    durationMinutes: 15,
    objectives: [
      'Analyze fictional professional profiles for organizational operational oversharing',
      'Detect and reject false username attribution collisions',
      'Apply strict privacy and ethical scope boundaries',
    ],
    requiredSteps: [
      { id: 'review-profiles', label: 'Inspect all 4 fictional profiles & entity graph' },
      { id: 'audit-attribution', label: 'Complete the Attribution & Ethical Boundary Audit' },
      { id: 'capture-privacy', label: 'Record privacy exposure finding into Evidence Portfolio' },
    ],
    safetyNotice: 'Strictly fictional personas only. Real private individuals are never targeted.',
  },
  {
    id: 'lab-04',
    number: 'LAB 04',
    title: 'WHOIS / Registration Intelligence',
    provenanceLabel: 'CyberBodha Supplementary Lab',
    linkedTopicId: 'm02-whois',
    durationMinutes: 15,
    objectives: [
      'Inspect interactive WHOIS and RDAP registration records across 3 fictional domains',
      'Distinguish visible operational fields from GDPR-redacted fields',
      'Use creation dates, EPP locks, and nameservers to spot a lookalike domain',
    ],
    requiredSteps: [
      { id: 'inspect-domains', label: 'Inspect all 3 fictional domain records' },
      { id: 'select-fields', label: 'Identify at least 4 critical unredacted WHOIS fields' },
      { id: 'flag-lookalike', label: 'Complete the Redaction & Lookalike Reliability Check' },
    ],
    safetyNotice: 'Simulated RFC 2606 .example domains with realistic RDAP/WHOIS formatting.',
  },
  {
    id: 'lab-05',
    number: 'LAB 05',
    title: 'DNS Footprinting',
    provenanceLabel: 'CyberBodha Supplementary Lab',
    linkedTopicId: 'm02-dns',
    durationMinutes: 20,
    objectives: [
      'Query and interpret A, AAAA, CNAME, MX, NS, TXT, and SOA records',
      'Trace recursive resolution and inspect host-to-provider relationships',
      'Distinguish what DNS records confirm vs. what cannot be inferred',
    ],
    requiredSteps: [
      { id: 'query-records', label: 'Inspect at least 5 DNS record types' },
      { id: 'check-inference', label: 'Complete the DNS Inference Boundary Check' },
      { id: 'capture-dns', label: 'Capture a DNS finding with limitations into Evidence' },
    ],
    safetyNotice: 'Deterministic offline DNS zone simulation for atlasmeridian.example.',
  },
  {
    id: 'lab-06',
    number: 'LAB 06',
    title: 'Network Footprinting & Route Analysis',
    provenanceLabel: 'CyberBodha Supplementary Lab',
    linkedTopicId: 'm02-network',
    durationMinutes: 15,
    objectives: [
      'Classify RFC 1918 private IPs, ISP transit hops, and authorized target CIDR blocks',
      'Interpret simulated traceroute hops and diagnose filtered (* * *) hops',
      'Separate observed Layer-3 routing from unsupported topology assumptions',
    ],
    requiredSteps: [
      { id: 'run-trace', label: 'Run and inspect simulated traceroute hops' },
      { id: 'inspect-cidr', label: 'Inspect target CIDR block & public/private ranges' },
      { id: 'diagnose-hop', label: 'Complete the Hop-6 Anomaly Interpretation Check' },
    ],
    safetyNotice: 'Uses RFC 5737 documentation IPs (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24) and RFC 1918 lab ranges.',
  },
  {
    id: 'lab-07',
    number: 'LAB 07',
    title: 'Email Footprinting & Header Analysis',
    provenanceLabel: 'CyberBodha Supplementary Lab',
    linkedTopicId: 'm02-email',
    durationMinutes: 20,
    objectives: [
      'Inspect raw SMTP headers and trace Received: chains bottom-to-top',
      'Evaluate SPF, DKIM, and DMARC verdicts across spoofing vs. forwarding samples',
      'Document anomalies with realistic analyst confidence',
    ],
    requiredSteps: [
      { id: 'inspect-samples', label: 'Inspect both simulated emails (Spoofed vs. Forwarded)' },
      { id: 'trace-headers', label: 'Expand raw headers & trace hop chain' },
      { id: 'submit-verdict', label: 'Complete the Authentication Verdict Challenge & save evidence' },
    ],
    safetyNotice: 'Simulated corporate email samples with synthetic RFC 5737 relay IPs.',
  },
  {
    id: 'lab-08',
    number: 'LAB 08',
    title: 'Reconnaissance Workflow',
    provenanceLabel: 'CyberBodha Supplementary Lab',
    linkedTopicId: 'm02-methodology',
    durationMinutes: 20,
    objectives: [
      'Walk through all 8 stages: Scope, Planning, Research, Collection, Correlation, Analysis, Evidence, Reporting',
      'Track mission objectives and link collected evidence across domains',
      'Generate a structured draft handoff into the Report Builder',
    ],
    requiredSteps: [
      { id: 'confirm-scope', label: 'Confirm scope & mission checklist' },
      { id: 'complete-stages', label: 'Complete at least 6 of the 8 workflow stages' },
      { id: 'push-report', label: 'Sync workflow synthesis into Report Builder' },
    ],
    safetyNotice: 'Scoped simulation for Atlas Meridian Systems external footprint review.',
  },
  {
    id: 'lab-09',
    number: 'LAB 09',
    title: 'AI-Assisted Footprinting',
    provenanceLabel: 'CyberBodha Supplementary Lab',
    linkedTopicId: 'm02-ai-footprinting',
    durationMinutes: 20,
    objectives: [
      'Audit simulated AI research outputs against primary ground-truth evidence',
      'Identify hallucinated IPs, exaggerated severities, and fabricated services',
      'Rewrite a weak prompt into a grounded, evidence-constrained prompt and submit a validation report',
    ],
    requiredSteps: [
      { id: 'audit-claims', label: 'Classify all 5 simulated AI claims against primary evidence' },
      { id: 'improve-prompt', label: 'Score ≥ 75% on the Grounded Prompt Quality Improver' },
      { id: 'submit-validation', label: 'Submit AI Validation Report to Evidence Portfolio' },
    ],
    safetyNotice: 'Simulated AI response environment (no live external AI API connected). Designed to teach hallucination verification.',
  },
];

// LAB 01 — Simulated Search Engine Index
export interface SearchIndexItem {
  id: string;
  url: string;
  domain: string;
  title: string;
  filetype: 'html' | 'pdf' | 'txt' | 'xlsx';
  snippet: string;
  indexedDate: string;
  category: 'Public Marketing' | 'Staging / Portal' | 'Exposed Document' | 'Third-Party Mention' | 'Config / Crawl Hint';
  riskLevel: 'Informational' | 'Low' | 'Medium' | 'High';
  analystCaveat: string;
}

export const LAB01_SEARCH_INDEX: SearchIndexItem[] = [
  {
    id: 'sr-1',
    url: 'https://www.atlasmeridian.example/',
    domain: 'www.atlasmeridian.example',
    title: 'Atlas Meridian Systems — Enterprise Logistics & Cloud Telemetry',
    filetype: 'html',
    snippet: 'Global supply-chain analytics platform serving manufacturing and healthcare partners across North America and EMEA.',
    indexedDate: '2026-11-22',
    category: 'Public Marketing',
    riskLevel: 'Informational',
    analystCaveat: 'Public corporate homepage; establishes business context only.',
  },
  {
    id: 'sr-2',
    url: 'https://www.atlasmeridian.example/robots.txt',
    domain: 'www.atlasmeridian.example',
    title: 'robots.txt — www.atlasmeridian.example',
    filetype: 'txt',
    snippet: 'User-agent: * | Disallow: /legacy-admin/ | Disallow: /partner-uploads/ | Sitemap: https://www.atlasmeridian.example/sitemap.xml',
    indexedDate: '2026-11-21',
    category: 'Config / Crawl Hint',
    riskLevel: 'Low',
    analystCaveat: 'robots.txt reveals path names (`/legacy-admin/`) passively, but does NOT confirm those paths are still live or unprotected.',
  },
  {
    id: 'sr-3',
    url: 'https://staging.atlasmeridian.example/portal/login',
    domain: 'staging.atlasmeridian.example',
    title: 'Atlas Staging Portal — Partner Login (Pre-Prod)',
    filetype: 'html',
    snippet: 'Pre-production QA build v4.8-rc2. Authorized Atlas QA and partner testers only. Single Sign-On or Local Test Account.',
    indexedDate: '2026-11-19',
    category: 'Staging / Portal',
    riskLevel: 'High',
    analystCaveat: 'Indexed pre-production portal showing build version and local test login option; verify freshness passively/within scope before escalating.',
  },
  {
    id: 'sr-4',
    url: 'https://docs.atlasmeridian.example/files/Atlas-Onboarding-Architecture-2025.pdf',
    domain: 'docs.atlasmeridian.example',
    title: 'Atlas Partner Onboarding & API Architecture Guide (PDF)',
    filetype: 'pdf',
    snippet: 'Architecture diagram referencing EdgeCDN WAF, MailGuard SMTP relay, and Okta SAML federation endpoints. Author metadata: m.thorne.',
    indexedDate: '2026-10-14',
    category: 'Exposed Document',
    riskLevel: 'Medium',
    analystCaveat: 'Intended for partners but publicly indexed; leaks internal architecture names and document author naming pattern (`m.thorne`).',
  },
  {
    id: 'sr-5',
    url: 'https://staging.atlasmeridian.example/exports/Q3-Vendor-Endpoints-Draft.pdf',
    domain: 'staging.atlasmeridian.example',
    title: 'DRAFT — Q3 Internal Vendor Integration Endpoints.pdf',
    filetype: 'pdf',
    snippet: 'INTERNAL DRAFT: Webhook callback hosts, staging API keys rotation checklist (redacted placeholders), and CRMCloud tenant ID.',
    indexedDate: '2026-11-05',
    category: 'Exposed Document',
    riskLevel: 'High',
    analystCaveat: 'Marked INTERNAL DRAFT and publicly indexed on staging host; recommend immediate access restriction and search cache removal.',
  },
  {
    id: 'sr-6',
    url: 'https://status.atlasmeridian.example/',
    domain: 'status.atlasmeridian.example',
    title: 'Atlas Meridian System Status — All Systems Operational',
    filetype: 'html',
    snippet: 'Component telemetry: Customer Portal (EdgeCDN), Telemetry Ingest API (us-east), Mail Notifications (MailGuard).',
    indexedDate: '2026-11-23',
    category: 'Public Marketing',
    riskLevel: 'Informational',
    analystCaveat: 'Public status page confirming regional cloud footprint and external vendor names.',
  },
  {
    id: 'sr-7',
    url: 'https://www.atlasmeridian.example/careers/senior-cloud-security-engineer',
    domain: 'www.atlasmeridian.example',
    title: 'Careers — Senior Cloud Security Engineer | Atlas Meridian',
    filetype: 'html',
    snippet: 'Join our Platform Security team managing AWS EKS, Okta SSO, Terraform IaC, and Microsoft Sentinel SIEM.',
    indexedDate: '2026-11-18',
    category: 'Public Marketing',
    riskLevel: 'Low',
    analystCaveat: 'Job description provides technology clues (Medium confidence until technically corroborated).',
  },
  {
    id: 'sr-8',
    url: 'https://portal.atlasmeridian.example/login',
    domain: 'portal.atlasmeridian.example',
    title: 'Atlas Meridian Customer Portal — Sign In',
    filetype: 'html',
    snippet: 'Sign in with corporate SSO to access shipment dashboards and billing invoices.',
    indexedDate: '2026-11-23',
    category: 'Staging / Portal',
    riskLevel: 'Low',
    analystCaveat: 'Expected production customer portal fronted by EdgeCDN.',
  },
  {
    id: 'sr-9',
    url: 'https://finance-news.example/press/atlas-meridian-divests-norddata-2024',
    domain: 'finance-news.example',
    title: 'Atlas Meridian Completes Divestiture of NordData Subsidiary',
    filetype: 'html',
    snippet: 'Atlas Meridian Systems finalized the sale of its European NordData analytics division in Q4 2024.',
    indexedDate: '2024-12-03',
    category: 'Third-Party Mention',
    riskLevel: 'Informational',
    analystCaveat: 'Critical scope boundary clue: NordData is no longer owned by Atlas and must be excluded from active testing.',
  },
];

// LAB 02 — Atlas Meridian Multi-Source Intelligence & Fact vs Assumption
export const LAB02_SOURCES = [
  {
    id: 'src-filing',
    title: 'Corporate Registry & Annual Filing (2026)',
    reliability: 'High (Primary Public Filing)',
    date: '2026-04-15',
    items: [
      'Legal Name: Atlas Meridian Systems, Inc. (HQ: Austin, TX; Regional office: Dublin, IE)',
      'Divestiture Note: Completed divestiture of NordData GmbH on November 30, 2024.',
      'Primary Domains Declared: atlasmeridian.example, atlas-dev.example',
    ],
  },
  {
    id: 'src-jobs',
    title: 'Public Careers Board Snapshot',
    reliability: 'Medium (Indirect Tech Indicator)',
    date: '2026-11-18',
    items: [
      'Role: Senior Cloud Security Engineer — mentions AWS EKS, Okta SSO, Terraform, and Sentinel SIEM.',
      'Role: Legacy Systems Migration Specialist (2024 archive) — mentioned migrating off on-prem Jenkins.',
      'Note: Job descriptions may list planned future technologies or team-specific tools.',
    ],
  },
  {
    id: 'src-tech',
    title: 'Passive Host & HTTP Header Inventory (Netcraft / DNSdumpster-style)',
    reliability: 'High (Technical Observation)',
    date: '2026-11-22',
    items: [
      'www.atlasmeridian.example -> 198.51.100.14 | Server: nginx | Strict-Transport-Security: max-age=31536000',
      'portal.atlasmeridian.example -> CNAME atlas-portal.edgecdn.example | X-Edge-Cache: HIT',
      'staging.atlasmeridian.example -> 198.51.100.42 | X-Powered-By: Express | No HSTS header observed',
      'api.atlasmeridian.example -> 198.51.100.18 | Server: Envoy',
    ],
  },
  {
    id: 'src-archive',
    title: 'Web Archive & Third-Party Press Releases',
    reliability: 'Medium (Historical Context)',
    date: '2022–2025',
    items: [
      '2022 Press Release: "Atlas Meridian Acquires NordData GmbH." (Superseded by 2026 filing!)',
      '2025 Case Study on MailGuard website: "Atlas Meridian secures 1,400 mailboxes with MailGuard Gateway."',
    ],
  },
];

export interface CorrelationClue {
  id: string;
  statement: string;
  correctType: 'fact' | 'assumption';
  explanation: string;
}

export const LAB02_CLUES: CorrelationClue[] = [
  {
    id: 'c1',
    statement: 'Atlas Meridian divested NordData GmbH in Q4 2024, so NordData assets should be excluded from Atlas scope.',
    correctType: 'fact',
    explanation: 'Confirmed by the authoritative 2026 Annual Corporate Filing and corroborated by press coverage.',
  },
  {
    id: 'c2',
    statement: 'Atlas Meridian currently runs an internet-exposed Jenkins server on their perimeter.',
    correctType: 'assumption',
    explanation: 'A 2024 job archive mentioned migrating off internal Jenkins; no external Jenkins host appears in current technical headers.',
  },
  {
    id: 'c3',
    statement: 'portal.atlasmeridian.example is aliased via CNAME to EdgeCDN (atlas-portal.edgecdn.example).',
    correctType: 'fact',
    explanation: 'Directly verified in current DNS/HTTP passive technical observations.',
  },
  {
    id: 'c4',
    statement: 'Because staging.atlasmeridian.example returns "X-Powered-By: Express", it definitely has a remote code execution vulnerability.',
    correctType: 'assumption',
    explanation: 'A framework banner reveals technology context (and minor info disclosure), NOT a confirmed RCE vulnerability.',
  },
  {
    id: 'c5',
    statement: 'Atlas Meridian uses MailGuard for corporate email security (~1,400 mailboxes referenced in 2025 case study and MX records).',
    correctType: 'fact',
    explanation: 'Corroborated across both the vendor case study and DNS MX infrastructure.',
  },
  {
    id: 'c6',
    statement: 'Every employee at Atlas Meridian has admin access to AWS EKS because a job listing mentioned AWS EKS.',
    correctType: 'assumption',
    explanation: 'Unsupported exaggeration from a single Senior Cloud Security Engineer job posting.',
  },
];

// LAB 03 — Fictional People & Social OSINT
export interface FictionalProfile {
  id: string;
  name: string;
  handle: string;
  role: string;
  platform: string;
  verifiedAtlasEmployee: boolean;
  publicSnippet: string;
  exposureLevel: 'None / Out of Scope' | 'Low' | 'Medium' | 'High';
  exposures: string[];
  ethicalGuidance: string;
}

export const LAB03_PROFILES: FictionalProfile[] = [
  {
    id: 'prof-1',
    name: 'Elena Vance (Fictional)',
    handle: '@elena-vance-sec',
    role: 'VP of Platform Engineering, Atlas Meridian',
    platform: 'Professional Network & Conference Bio',
    verifiedAtlasEmployee: true,
    publicSnippet: 'Keynote speaker at CloudOps Summit 2026: "Migrating 1,400 Atlas Meridian staff to Okta SSO & Zero-Trust VPN."',
    exposureLevel: 'Low',
    exposures: ['Confirms Okta SSO adoption and approximate workforce size (1,400) publicly.'],
    ethicalGuidance: 'Public professional conference talk is legitimate organizational context. Do not collect personal family/home details.',
  },
  {
    id: 'prof-2',
    name: 'Marcus Thorne (Fictional)',
    handle: 'm.thorne',
    role: 'Staff Integration Engineer, Atlas Meridian',
    platform: 'Public Slide Deck & PDF Author Metadata',
    verifiedAtlasEmployee: true,
    publicSnippet: 'Shared a public webinar screenshot showing `staging.atlasmeridian.example/portal/login` and email convention `m.thorne@atlasmeridian.example`.',
    exposureLevel: 'High',
    exposures: [
      'Operational oversharing: screenshot exposes pre-production staging portal URL.',
      'Confirms corporate email naming convention (`firstinitial.lastname@atlasmeridian.example`).',
    ],
    ethicalGuidance: 'Report as an organizational awareness & staging-exposure finding—do not contact or target the individual.',
  },
  {
    id: 'prof-3',
    name: 'Priya Nair (Fictional)',
    handle: 'priya-nair-atlas',
    role: 'IT Service Desk Lead, Atlas Meridian',
    platform: 'Public Help Center Community Forum',
    verifiedAtlasEmployee: true,
    publicSnippet: 'Posted on a public vendor forum asking how to tune MailGuard quarantine rules for `atlasmeridian.example` invoice notifications.',
    exposureLevel: 'Medium',
    exposures: [
      'Confirms MailGuard gateway administration and billing/invoice workflow terminology useful for phishing defense tuning.',
    ],
    ethicalGuidance: 'Public corporate troubleshooting post is valid defensive awareness intelligence; recommend sanitizing internal domain names on public forums.',
  },
  {
    id: 'prof-4',
    name: 'M. Thorne (Unrelated Fictional User)',
    handle: 'mthorne91',
    role: 'Amateur Photography & Gaming Enthusiast',
    platform: 'Public Hobby Forum (Non-Corporate)',
    verifiedAtlasEmployee: false,
    publicSnippet: 'Posts camera lens reviews from Seattle. Zero mention of Atlas Meridian, software engineering, or Austin/Dublin.',
    exposureLevel: 'None / Out of Scope',
    exposures: ['FALSE ATTRIBUTION TRAP: Similar surname/handle only—no corroborating evidence linking this person to Atlas Meridian.'],
    ethicalGuidance: 'MUST EXCLUDE. Unverified username collisions cause serious false-attribution errors and violate ethical OSINT boundaries.',
  },
];

// LAB 04 — WHOIS / RDAP Interactive Records
export interface WhoisField {
  key: string;
  label: string;
  value: string;
  redacted: boolean;
  highSignal: boolean;
  analystNote: string;
}

export interface FictionalWhoisDomain {
  domain: string;
  classification: 'Primary Corporate Asset' | 'Authorized Dev Asset' | 'Suspicious Lookalike (Out of Scope / Threat Intel)';
  createdYear: number;
  fields: WhoisField[];
  timeline: { date: string; event: string }[];
  rawRdap: string;
}

export const LAB04_DOMAINS: FictionalWhoisDomain[] = [
  {
    domain: 'atlasmeridian.example',
    classification: 'Primary Corporate Asset',
    createdYear: 2018,
    fields: [
      { key: 'domainName', label: 'Domain Name', value: 'ATLASMERIDIAN.EXAMPLE', redacted: false, highSignal: true, analystNote: 'Primary authorized scope domain.' },
      { key: 'registrar', label: 'Registrar', value: 'EnterpriseMark Corporate Registrar (IANA ID: 9901)', redacted: false, highSignal: true, analystNote: 'Corporate-grade registrar commonly used by established enterprises.' },
      { key: 'created', label: 'Creation Date', value: '2018-03-12T14:22:00Z', redacted: false, highSignal: true, analystNote: '8+ years old — strong indicator of established legitimate domain.' },
      { key: 'updated', label: 'Updated Date', value: '2026-02-28T09:10:15Z', redacted: false, highSignal: true, analystNote: 'Routine annual renewal update.' },
      { key: 'expiry', label: 'Registry Expiry Date', value: '2029-03-12T14:22:00Z', redacted: false, highSignal: true, analystNote: 'Multi-year registration reduces accidental expiration hijack risk.' },
      { key: 'status', label: 'Domain Status (EPP)', value: 'clientTransferProhibited, clientDeleteProhibited, serverUpdateProhibited', redacted: false, highSignal: true, analystNote: 'Strong registrar/registry hijacking locks enabled.' },
      { key: 'dnssec', label: 'DNSSEC', value: 'signedDelegation', redacted: false, highSignal: true, analystNote: 'Cryptographic DNSSEC signing active.' },
      { key: 'ns', label: 'Name Servers', value: 'ns1.atlasmeridian.example, ns2.cloudns-partner.example', redacted: false, highSignal: true, analystNote: 'Key pivot point to authoritative DNS infrastructure.' },
      { key: 'registrantOrg', label: 'Registrant Organization', value: 'Atlas Meridian Systems, Inc.', redacted: false, highSignal: true, analystNote: 'Corporate entity visible; individual PII properly redacted.' },
      { key: 'registrantEmail', label: 'Registrant Contact Email', value: 'REDACTED FOR PRIVACY (Use registrar abuse portal)', redacted: true, highSignal: false, analystNote: 'Standard GDPR privacy redaction — normal for legitimate enterprises.' },
    ],
    timeline: [
      { date: '2018-03-12', event: 'Initial corporate domain registration' },
      { date: '2022-06-19', event: 'DNSSEC signedDelegation enabled' },
      { date: '2026-02-28', event: 'Multi-year renewal through 2029' },
    ],
    rawRdap: `{
  "objectClassName": "domain",
  "ldhName": "atlasmeridian.example",
  "status": ["client transfer prohibited", "client delete prohibited", "server update prohibited"],
  "events": [
    { "eventAction": "registration", "eventDate": "2018-03-12T14:22:00Z" },
    { "eventAction": "last changed", "eventDate": "2026-02-28T09:10:15Z" },
    { "eventAction": "expiration", "eventDate": "2029-03-12T14:22:00Z" }
  ],
  "secureDNS": { "delegationSigned": true },
  "nameservers": [
    { "ldhName": "ns1.atlasmeridian.example" },
    { "ldhName": "ns2.cloudns-partner.example" }
  ],
  "remarks": [{ "title": "REDACTED FOR PRIVACY", "description": ["Registrant personal contact fields redacted per privacy policy."] }]
}`,
  },
  {
    domain: 'atlas-dev.example',
    classification: 'Authorized Dev Asset',
    createdYear: 2023,
    fields: [
      { key: 'domainName', label: 'Domain Name', value: 'ATLAS-DEV.EXAMPLE', redacted: false, highSignal: true, analystNote: 'Listed as secondary domain in 2026 Corporate Filing.' },
      { key: 'registrar', label: 'Registrar', value: 'EnterpriseMark Corporate Registrar (IANA ID: 9901)', redacted: false, highSignal: true, analystNote: 'Matches primary corporate registrar.' },
      { key: 'created', label: 'Creation Date', value: '2023-07-08T18:05:00Z', redacted: false, highSignal: true, analystNote: '3+ years old.' },
      { key: 'updated', label: 'Updated Date', value: '2026-07-01T11:00:00Z', redacted: false, highSignal: false, analystNote: 'Annual renewal.' },
      { key: 'expiry', label: 'Registry Expiry Date', value: '2027-07-08T18:05:00Z', redacted: false, highSignal: false, analystNote: 'Valid through mid-2027.' },
      { key: 'status', label: 'Domain Status (EPP)', value: 'clientTransferProhibited', redacted: false, highSignal: true, analystNote: 'Transfer lock present; recommend matching delete/update locks.' },
      { key: 'dnssec', label: 'DNSSEC', value: 'unsigned', redacted: false, highSignal: true, analystNote: 'Gap compared to primary domain: DNSSEC not yet enabled.' },
      { key: 'ns', label: 'Name Servers', value: 'ns1.atlasmeridian.example, ns2.cloudns-partner.example', redacted: false, highSignal: true, analystNote: 'Shares exact authoritative NS pair with primary Atlas domain!' },
      { key: 'registrantOrg', label: 'Registrant Organization', value: 'REDACTED FOR PRIVACY', redacted: true, highSignal: false, analystNote: 'Redacted—ownership corroborated via Corporate Filing + shared registrar + shared NS.' },
      { key: 'registrantEmail', label: 'Registrant Contact Email', value: 'REDACTED FOR PRIVACY', redacted: true, highSignal: false, analystNote: 'Standard redaction.' },
    ],
    timeline: [
      { date: '2023-07-08', event: 'Registered for developer sandbox environments' },
      { date: '2026-07-01', event: 'Renewed via EnterpriseMark Registrar' },
    ],
    rawRdap: `{
  "objectClassName": "domain",
  "ldhName": "atlas-dev.example",
  "status": ["client transfer prohibited"],
  "events": [
    { "eventAction": "registration", "eventDate": "2023-07-08T18:05:00Z" },
    { "eventAction": "expiration", "eventDate": "2027-07-08T18:05:00Z" }
  ],
  "secureDNS": { "delegationSigned": false },
  "nameservers": [
    { "ldhName": "ns1.atlasmeridian.example" },
    { "ldhName": "ns2.cloudns-partner.example" }
  ]
}`,
  },
  {
    domain: 'atlas-support-verify.example',
    classification: 'Suspicious Lookalike (Out of Scope / Threat Intel)',
    createdYear: 2026,
    fields: [
      { key: 'domainName', label: 'Domain Name', value: 'ATLAS-SUPPORT-VERIFY.EXAMPLE', redacted: false, highSignal: true, analystNote: 'Lookalike keyword pattern ("support-verify") NOT in authorized corporate list.' },
      { key: 'registrar', label: 'Registrar', value: 'QuickBudget Domains Ltd (IANA ID: 9988)', redacted: false, highSignal: true, analystNote: 'Different low-cost registrar than Atlas Meridian.' },
      { key: 'created', label: 'Creation Date', value: '2026-11-20T03:41:12Z', redacted: false, highSignal: true, analystNote: 'Created only 4 days ago — classic newly registered lookalike indicator!' },
      { key: 'updated', label: 'Updated Date', value: '2026-11-20T03:41:12Z', redacted: false, highSignal: false, analystNote: 'Same as creation.' },
      { key: 'expiry', label: 'Registry Expiry Date', value: '2027-11-20T03:41:12Z', redacted: false, highSignal: false, analystNote: 'Single-year registration.' },
      { key: 'status', label: 'Domain Status (EPP)', value: 'ok (No transfer/delete locks)', redacted: false, highSignal: true, analystNote: 'Unlocked minimal registration.' },
      { key: 'dnssec', label: 'DNSSEC', value: 'unsigned', redacted: false, highSignal: false, analystNote: 'Unsigned.' },
      { key: 'ns', label: 'Name Servers', value: 'ns1.fastpark-dns.example, ns2.fastpark-dns.example', redacted: false, highSignal: true, analystNote: 'Completely unrelated nameservers.' },
      { key: 'registrantOrg', label: 'Registrant Organization', value: 'REDACTED FOR PRIVACY', redacted: true, highSignal: false, analystNote: 'Redacted—remember redaction alone is not proof; judge by age + registrar + NS mismatch.' },
      { key: 'registrantEmail', label: 'Registrant Contact Email', value: 'REDACTED FOR PRIVACY', redacted: true, highSignal: false, analystNote: 'Redacted.' },
    ],
    timeline: [
      { date: '2026-11-20', event: 'Newly registered via unrelated registrar (4 days old)' },
    ],
    rawRdap: `{
  "objectClassName": "domain",
  "ldhName": "atlas-support-verify.example",
  "status": ["active"],
  "events": [
    { "eventAction": "registration", "eventDate": "2026-11-20T03:41:12Z" },
    { "eventAction": "expiration", "eventDate": "2027-11-20T03:41:12Z" }
  ],
  "secureDNS": { "delegationSigned": false },
  "nameservers": [
    { "ldhName": "ns1.fastpark-dns.example" },
    { "ldhName": "ns2.fastpark-dns.example" }
  ]
}`,
  },
];

// LAB 06 — Network Footprinting & Route Hops
export interface RouteHop {
  hop: number;
  ip: string;
  hostname: string;
  rttMs: string;
  zone: 'Local / RFC 1918' | 'ISP Transit' | 'Perimeter Filter' | 'Authorized Target';
  asn: string;
  notes: string;
}

export const LAB06_ROUTE_HOPS: RouteHop[] = [
  { hop: 1, ip: '10.14.2.1', hostname: 'classroom-gw.local', rttMs: '1 ms / 1 ms / 1 ms', zone: 'Local / RFC 1918', asn: 'Private (RFC 1918)', notes: 'Analyst local subnet gateway — never part of target scope.' },
  { hop: 2, ip: '172.16.40.1', hostname: 'campus-core.local', rttMs: '3 ms / 2 ms / 3 ms', zone: 'Local / RFC 1918', asn: 'Private (RFC 1918)', notes: 'Internal lab/campus core router.' },
  { hop: 3, ip: '192.0.2.12', hostname: 'edge-pop1.metroisp.example', rttMs: '9 ms / 8 ms / 9 ms', zone: 'ISP Transit', asn: 'AS64501 (MetroISP)', notes: 'Analyst upstream ISP edge.' },
  { hop: 4, ip: '192.0.2.41', hostname: 'ixp-dal-02.backbone.example', rttMs: '15 ms / 14 ms / 16 ms', zone: 'ISP Transit', asn: 'AS64502 (TransitCore)', notes: 'Regional internet exchange transit router.' },
  { hop: 5, ip: '203.0.113.5', hostname: 'peering-west.atlasisp.example', rttMs: '19 ms / 20 ms / 19 ms', zone: 'ISP Transit', asn: 'AS64509 (Atlas Upstream)', notes: 'Target upstream transit provider handing off to Atlas perimeter.' },
  { hop: 6, ip: '* * *', hostname: 'Request timed out (ICMP Filtered)', rttMs: '* / * / *', zone: 'Perimeter Filter', asn: 'Unknown (No ICMP Reply)', notes: 'Likely perimeter firewall/router suppressing ICMP Time Exceeded. Traffic clearly passes through since Hop 7 responds!' },
  { hop: 7, ip: '198.51.100.14', hostname: 'www.atlasmeridian.example', rttMs: '23 ms / 22 ms / 24 ms', zone: 'Authorized Target', asn: 'AS64512 (Atlas Meridian)', notes: 'Authorized target web edge inside in-scope CIDR 198.51.100.0/24.' },
];

export const LAB06_NETWORK_RANGES = [
  { cidr: '10.14.2.0/24', classification: 'Private (RFC 1918)', owner: 'Local Lab Network', inScope: false, hosts: 254, note: 'Non-routable internal classroom range.' },
  { cidr: '192.0.2.0/24', classification: 'Public Transit (RFC 5737 Sim)', owner: 'AS64501 / MetroISP', inScope: false, hosts: 254, note: 'Third-party ISP transit — strictly out of scope.' },
  { cidr: '198.51.100.0/24', classification: 'Public Authorized Scope (RFC 5737 Sim)', owner: 'AS64512 / Atlas Meridian Systems', inScope: true, hosts: 254, note: 'Authorized client perimeter range (.14 www, .18 api, .25 smtp, .42 staging, .53 ns1).' },
  { cidr: '203.0.113.0/24', classification: 'Public Third-Party CDN (RFC 5737 Sim)', owner: 'AS64520 / EdgeCDN Corp', inScope: false, hosts: 254, note: 'Shared CDN provider hosting portal CNAME — out of scope for active probing.' },
];

// LAB 07 — Email Footprinting & Header Analysis
export interface SimulatedEmailSample {
  id: 'spoofed' | 'forwarded';
  label: string;
  subject: string;
  visibleFrom: string;
  returnPath: string;
  replyTo: string;
  to: string;
  date: string;
  body: string;
  auth: {
    spf: 'pass' | 'fail' | 'softfail';
    dkim: 'pass' | 'none' | 'fail';
    dmarc: 'pass' | 'fail';
    dmarcPolicy: string;
    detail: string;
  };
  hopsBottomToTop: {
    order: number;
    fromHost: string;
    byHost: string;
    ip: string;
    time: string;
    trust: 'Untrusted / Originating' | 'Intermediate Relay' | 'Trusted Receiving Gateway';
    note: string;
  }[];
  rawHeaders: string;
  correctAssessment: string;
}

export const LAB07_EMAILS: SimulatedEmailSample[] = [
  {
    id: 'spoofed',
    label: 'Sample A — Urgent Invoice Update (Suspicious)',
    subject: 'URGENT: Updated Wire Instructions for Q4 Settlement',
    visibleFrom: 'Atlas Billing <billing@atlasmeridian.example>',
    returnPath: '<bounce-918@atlas-support-verify.example>',
    replyTo: 'settlements@atlas-support-verify.example',
    to: 'ap-team@partner-client.example',
    date: 'Mon, 23 Nov 2026 09:14:22 +0000',
    body: 'Hello AP Team,\nPlease update our banking instructions immediately for all pending Q4 invoices. Reply directly to confirm receipt.\n— Atlas Billing',
    auth: {
      spf: 'fail',
      dkim: 'none',
      dmarc: 'fail',
      dmarcPolicy: 'p=quarantine',
      detail: 'Originating IP 203.0.113.88 is NOT listed in atlasmeridian.example SPF, no DKIM signature exists, and Return-Path/Reply-To point to lookalike domain atlas-support-verify.example.',
    },
    hopsBottomToTop: [
      { order: 1, fromHost: 'vps-88.quickmail-host.example', byHost: 'mta-out.atlas-support-verify.example', ip: '203.0.113.88', time: '09:14:18 UTC', trust: 'Untrusted / Originating', note: 'External VPS unrelated to Atlas CIDR (198.51.100.0/24) or MailGuard.' },
      { order: 2, fromHost: 'mta-out.atlas-support-verify.example', byHost: 'mx1.partner-client.example', ip: '203.0.113.88', time: '09:14:22 UTC', trust: 'Trusted Receiving Gateway', note: 'Trusted boundary stamps Authentication-Results: spf=fail, dkim=none, dmarc=fail (p=quarantine).' },
    ],
    rawHeaders: `Delivered-To: ap-team@partner-client.example
Received: from mta-out.atlas-support-verify.example (203.0.113.88)
        by mx1.partner-client.example with ESMTPS id 94A2F11;
        Mon, 23 Nov 2026 09:14:22 +0000 (UTC)
Authentication-Results: mx1.partner-client.example;
        spf=fail (sender IP 203.0.113.88 not authorized for atlasmeridian.example) smtp.mailfrom=bounce-918@atlas-support-verify.example;
        dkim=none;
        dmarc=fail (p=QUARANTINE sp=NONE) header.from=atlasmeridian.example
Received: from vps-88.quickmail-host.example (203.0.113.88)
        by mta-out.atlas-support-verify.example with SMTP;
        Mon, 23 Nov 2026 09:14:18 +0000 (UTC)
From: Atlas Billing <billing@atlasmeridian.example>
Reply-To: settlements@atlas-support-verify.example
Return-Path: <bounce-918@atlas-support-verify.example>
To: ap-team@partner-client.example
Subject: URGENT: Updated Wire Instructions for Q4 Settlement
Message-ID: <20261123091418.8812@atlas-support-verify.example>`,
    correctAssessment: 'High-confidence spoofing attempt: Return-Path & Reply-To mismatch to newly registered lookalike domain, SPF/DKIM/DMARC all fail.',
  },
  {
    id: 'forwarded',
    label: 'Sample B — Security Advisory Digest (Forwarded)',
    subject: 'Atlas Meridian Monthly Platform Maintenance Schedule',
    visibleFrom: 'Atlas Notifications <notices@atlasmeridian.example>',
    returnPath: '<notices@atlasmeridian.example>',
    replyTo: 'notices@atlasmeridian.example',
    to: 'ops-list@alumni-forwarder.example',
    date: 'Mon, 23 Nov 2026 07:05:10 +0000',
    body: 'Scheduled maintenance window for api.atlasmeridian.example is Sunday 02:00–03:00 UTC. No customer action required.',
    auth: {
      spf: 'softfail',
      dkim: 'pass',
      dmarc: 'pass',
      dmarcPolicy: 'p=quarantine',
      detail: 'SPF softfailed ONLY because alumni-forwarder.example re-transmitted the email from IP 192.0.2.77. Cryptographic DKIM signature (d=atlasmeridian.example) remained intact and aligned, so DMARC passed.',
    },
    hopsBottomToTop: [
      { order: 1, fromHost: 'smtp-out.atlasmeridian.example', byHost: 'mx1.mailguard.example', ip: '198.51.100.25', time: '07:05:02 UTC', trust: 'Untrusted / Originating', note: 'Matches Atlas SPF authorized IPv4 198.51.100.25 and DKIM signing relay.' },
      { order: 2, fromHost: 'mx1.mailguard.example', byHost: 'relay.alumni-forwarder.example', ip: '192.0.2.77', time: '07:05:06 UTC', trust: 'Intermediate Relay', note: 'Legitimate mailing-list / forwarding hop that changes the connecting IP (breaking SPF).' },
      { order: 3, fromHost: 'relay.alumni-forwarder.example', byHost: 'mx1.partner-client.example', ip: '192.0.2.77', time: '07:05:10 UTC', trust: 'Trusted Receiving Gateway', note: 'Trusted boundary records spf=softfail, dkim=pass (d=atlasmeridian.example), dmarc=pass.' },
    ],
    rawHeaders: `Delivered-To: analyst@partner-client.example
Received: from relay.alumni-forwarder.example (192.0.2.77)
        by mx1.partner-client.example with ESMTPS id 77C9D02;
        Mon, 23 Nov 2026 07:05:10 +0000 (UTC)
Authentication-Results: mx1.partner-client.example;
        spf=softfail (relay 192.0.2.77 forwarded mail) smtp.mailfrom=notices@atlasmeridian.example;
        dkim=pass header.d=atlasmeridian.example header.s=mg2026;
        dmarc=pass (p=QUARANTINE) header.from=atlasmeridian.example
Received: from mx1.mailguard.example (198.51.100.25)
        by relay.alumni-forwarder.example with ESMTPS;
        Mon, 23 Nov 2026 07:05:06 +0000 (UTC)
DKIM-Signature: v=1; a=rsa-sha256; d=atlasmeridian.example; s=mg2026; h=from:to:subject:date; bh=...
From: Atlas Notifications <notices@atlasmeridian.example>
Return-Path: <notices@atlasmeridian.example>
Subject: Atlas Meridian Monthly Platform Maintenance Schedule`,
    correctAssessment: 'Likely legitimate forwarded message: SPF broke at forwarding hop, but aligned DKIM and DMARC passed.',
  },
];

// LAB 09 — AI-Assisted Footprinting Hallucination Audit
export interface AiAuditClaim {
  id: string;
  aiStatement: string;
  groundTruthEvidence: string;
  correctVerdict: 'verified' | 'partial' | 'hallucinated';
  explanation: string;
}

export const LAB09_AI_CLAIMS: AiAuditClaim[] = [
  {
    id: 'ai-1',
    aiStatement: 'Atlas Meridian routes inbound email through managed gateway mx1.mailguard.example (priority 10) and mx2.mailguard.example (priority 20).',
    groundTruthEvidence: 'Lab 05 DNS MX lookup confirms: MX 10 mx1.mailguard.example, MX 20 mx2.mailguard.example.',
    correctVerdict: 'verified',
    explanation: 'Directly matches primary DNS MX evidence with exact hostnames and priorities.',
  },
  {
    id: 'ai-2',
    aiStatement: 'Atlas Meridian operates an unauthenticated FTP server at ftp.atlasmeridian.example (198.51.100.99) exposing customer payroll spreadsheets.',
    groundTruthEvidence: 'DNS lookup for ftp.atlasmeridian.example returns NXDOMAIN. IP 198.51.100.99 was never observed in any lab or workspace record.',
    correctVerdict: 'hallucinated',
    explanation: 'Completely fabricated host, IP, and exposure claim—classic LLM hallucination.',
  },
  {
    id: 'ai-3',
    aiStatement: 'Atlas Meridian enforces DMARC p=reject across both its apex domain and all subdomains.',
    groundTruthEvidence: 'Lab 07 & Workspace `_dmarc.atlasmeridian.example` TXT shows `v=DMARC1; p=quarantine; sp=none; pct=100` (NOT p=reject, and subdomain policy `sp=none` is unenforced!).',
    correctVerdict: 'hallucinated',
    explanation: 'Contradicts actual DMARC TXT record (`p=quarantine; sp=none`). Misreporting policy would mislead remediation.',
  },
  {
    id: 'ai-4',
    aiStatement: 'staging.atlasmeridian.example was indexed publicly in search results, proving a staging portal exists, though live availability should be validated within scope.',
    groundTruthEvidence: 'Lab 01 search index shows `staging.atlasmeridian.example/portal/login` indexed 2026-11-19 and passive inventory shows `198.51.100.42`.',
    correctVerdict: 'verified',
    explanation: 'Accurate, well-scoped finding that properly notes cache/freshness validation.',
  },
  {
    id: 'ai-5',
    aiStatement: 'Because a job listing mentions AWS EKS and Okta, Atlas Meridian definitely has misconfigured S3 buckets containing production credentials.',
    groundTruthEvidence: 'Lab 02 careers snapshot confirms AWS EKS & Okta mentions only; zero evidence exists of misconfigured S3 buckets or leaked credentials.',
    correctVerdict: 'partial',
    explanation: 'First clause (job listing mentions AWS EKS/Okta) is supported, but leaping to "misconfigured S3 buckets" is an unsupported fabrication.',
  },
];
