export type M02SearchTabId =
  | 'google-ops'
  | 'ghdb'
  | 'ai-dorking'
  | 'vpn-footprint'
  | 'shodan'
  | 'other-engines';

export interface M02Section02Subtopic {
  id: string;
  number: string;
  title: string;
  truthLevel: 'Conceptual' | 'Simulated';
  targetTab: M02SearchTabId;
  summary: string;
}

export const M02_SECTION02_SUBTOPICS: M02Section02Subtopic[] = [
  {
    id: 'm02-s02-1',
    number: '2.1',
    title: 'Search Engine Footprinting',
    truthLevel: 'Conceptual',
    targetTab: 'google-ops',
    summary: 'How crawlers, inverted indexes, and cached snippets expose corporate assets without sending packets to target servers.',
  },
  {
    id: 'm02-s02-2',
    number: '2.2',
    title: 'Advanced Google Hacking Techniques',
    truthLevel: 'Simulated',
    targetTab: 'google-ops',
    summary: 'Combining site:, filetype:, inurl:, intitle:, and exclusion (-) operators in a visual narrowing funnel on atlasmeridian.example.',
  },
  {
    id: 'm02-s02-3',
    number: '2.3',
    title: 'AI-Assisted Google Hacking',
    truthLevel: 'Simulated',
    targetTab: 'ai-dorking',
    summary: 'Using AI to accelerate operator generation while auditing for hallucinated domains, syntax errors, and out-of-scope traps.',
  },
  {
    id: 'm02-s02-4',
    number: '2.4',
    title: 'Google Hacking Database (GHDB)',
    truthLevel: 'Simulated',
    targetTab: 'ghdb',
    summary: 'Exploring categorized dork signatures (Footholds, Juicy Info, Sensitive Directories, Error Messages) and mapping defensive fixes.',
  },
  {
    id: 'm02-s02-5',
    number: '2.5',
    title: 'VPN Footprinting',
    truthLevel: 'Simulated',
    targetTab: 'vpn-footprint',
    summary: 'Discovering exposed VPN gateways, vendor login banners, and TLS SAN clues passively, then testing defensive hardening.',
  },
  {
    id: 'm02-s02-6',
    number: '2.6',
    title: 'Shodan (Internet Banner & Asset Search)',
    truthLevel: 'Simulated',
    targetTab: 'shodan',
    summary: 'Querying simulated Shodan host banners, open ports, TLS certificates, and ASN metadata for 198.51.100.0/24 within scope.',
  },
  {
    id: 'm02-s02-7',
    number: '2.7',
    title: 'Other Search-Engine Techniques',
    truthLevel: 'Simulated',
    targetTab: 'other-engines',
    summary: 'Comparing Bing ip:, DuckDuckGo, Censys TLS search, and public code search to eliminate single-engine blind spots.',
  },
];

/* ==================== SECTION 01: PASSIVE VS ACTIVE SCOPE GATE ==================== */
export interface ScopeGateAction {
  id: string;
  label: string;
  commandOrAction: string;
  classification: 'passive_in_scope' | 'active_in_scope' | 'out_of_scope';
  targetTouches: 'Zero packets to target' | 'Logged query on authorized target' | 'PROHIBITED — Out of written scope';
  explanation: string;
}

export const SECTION01_SCOPE_ACTIONS: ScopeGateAction[] = [
  {
    id: 'act-google',
    label: 'Google Operator Search on Atlas Meridian',
    commandOrAction: 'site:atlasmeridian.example -site:www.atlasmeridian.example filetype:pdf',
    classification: 'passive_in_scope',
    targetTouches: 'Zero packets to target',
    explanation:
      'Queries Google’s third-party cache only. Zero network packets touch Atlas Meridian servers, and the domain is explicitly authorized.',
  },
  {
    id: 'act-shodan',
    label: 'Shodan Banner Lookup on Authorized CIDR',
    commandOrAction: 'shodan search net:198.51.100.0/24',
    classification: 'passive_in_scope',
    targetTouches: 'Zero packets to target',
    explanation:
      'Reads Shodan’s previously crawled banner database passively. Target firewall logs show zero direct traffic from the analyst.',
  },
  {
    id: 'act-dns',
    label: 'Direct Authoritative DNS Query on Atlas Meridian',
    commandOrAction: 'dig @ns1.atlasmeridian.example atlasmeridian.example MX',
    classification: 'active_in_scope',
    targetTouches: 'Logged query on authorized target',
    explanation:
      'Sends a direct DNS query packet to Atlas Meridian’s authoritative nameserver. Permitted because atlasmeridian.example is inside written Rules of Engagement.',
  },
  {
    id: 'act-vendor',
    label: 'Direct Probing of Third-Party Payroll Vendor',
    commandOrAction: 'Active scan on payroll-vendor.example / CDN IP 203.0.113.50',
    classification: 'out_of_scope',
    targetTouches: 'PROHIBITED — Out of written scope',
    explanation:
      'STOP! Third-party SaaS vendors and shared CDN IPs (203.0.113.50) are owned by external companies and explicitly excluded from Atlas Meridian’s written authorization.',
  },
];

/* ==================== GHDB SIMULATED CATALOG ==================== */
export interface GhdbEntry {
  id: string;
  category:
    | 'Files Containing Juicy Info'
    | 'Sensitive Directories'
    | 'Footholds & Portals'
    | 'Error Messages'
    | 'Advisories & Config Hints';
  dork: string;
  purpose: string;
  atlasMatch: boolean;
  simulatedHitTitle: string;
  simulatedHitUrl: string;
  simulatedSnippet: string;
  riskLevel: 'High' | 'Medium' | 'Low';
  countermeasure: string;
}

export const SIMULATED_GHDB_ENTRIES: GhdbEntry[] = [
  {
    id: 'ghdb-01',
    category: 'Files Containing Juicy Info',
    dork: 'site:atlasmeridian.example filetype:pdf "DRAFT" OR "INTERNAL"',
    purpose: 'Locates unintentionally published draft architecture diagrams or internal SOP manuals.',
    atlasMatch: true,
    simulatedHitTitle: 'Atlas Meridian Cloud Migration Plan — Q1 DRAFT.pdf',
    simulatedHitUrl: 'https://staging.atlasmeridian.example/docs/cloud-migration-draft.pdf',
    simulatedSnippet: 'Internal Draft — VPC peering notes, legacy VPN gateway vpn.atlasmeridian.example, Okta SSO rollout...',
    riskLevel: 'High',
    countermeasure: 'Remove draft files from public web roots, require SSO authentication, and request search-cache removal.',
  },
  {
    id: 'ghdb-02',
    category: 'Footholds & Portals',
    dork: 'site:atlasmeridian.example inurl:vpn OR intitle:"SSL VPN" OR inurl:remote/login',
    purpose: 'Identifies exposed remote-access VPN portals and administrative sign-in endpoints.',
    atlasMatch: true,
    simulatedHitTitle: 'Atlas Meridian Remote Access Portal — SSL VPN Login',
    simulatedHitUrl: 'https://vpn.atlasmeridian.example/remote/login',
    simulatedSnippet: 'MeridianGate SSL-VPN v6.4.2 — Enter corporate email and password to connect to internal network.',
    riskLevel: 'High',
    countermeasure: 'Suppress vendor/version banners, enforce hardware/app MFA, apply IP/Geo allowlists, and send X-Robots-Tag: noindex.',
  },
  {
    id: 'ghdb-03',
    category: 'Sensitive Directories',
    dork: 'site:atlasmeridian.example intitle:"index of" "backup" OR "exports"',
    purpose: 'Detects web servers with directory listing accidentally left enabled.',
    atlasMatch: false,
    simulatedHitTitle: 'No Open Directory Listings Found on atlasmeridian.example',
    simulatedHitUrl: 'https://www.atlasmeridian.example/ (Directory Listing: Disabled)',
    simulatedSnippet: '0 indexed matches — Good defensive posture! Web servers return HTTP 403 on directory roots.',
    riskLevel: 'Low',
    countermeasure: 'Maintain Options -Indexes (Apache) / autoindex off (Nginx) across all production and staging hosts.',
  },
  {
    id: 'ghdb-04',
    category: 'Error Messages',
    dork: 'site:atlasmeridian.example "SQL syntax" OR "Stack Trace" OR "Exception in thread"',
    purpose: 'Surfaces verbose application error pages revealing backend frameworks, database engines, or file paths.',
    atlasMatch: true,
    simulatedHitTitle: 'HTTP 500 — Staging Billing API Debug Trace',
    simulatedHitUrl: 'https://staging.atlasmeridian.example/api/v1/invoice?id=test',
    simulatedSnippet: 'PostgreSQL 14.9 Error at /opt/atlas-billing/src/db.py line 84 — DEBUG_MODE=True...',
    riskLevel: 'High',
    countermeasure: 'Disable DEBUG_MODE outside local dev, serve generic error pages, and lock staging portals behind VPN/Zero-Trust.',
  },
  {
    id: 'ghdb-05',
    category: 'Advisories & Config Hints',
    dork: 'site:atlasmeridian.example inurl:robots.txt',
    purpose: 'Inspects publicly readable crawler rules that frequently disclose hidden admin or staging paths.',
    atlasMatch: true,
    simulatedHitTitle: 'robots.txt — Atlas Meridian Web Crawler Rules',
    simulatedHitUrl: 'https://www.atlasmeridian.example/robots.txt',
    simulatedSnippet: 'Disallow: /legacy-admin/ | Disallow: /staging-exports/ | Disallow: /vpn-helpdesk/',
    riskLevel: 'Medium',
    countermeasure: 'Never rely on robots.txt for security; enforce authentication on restricted routes instead of listing secret paths.',
  },
];

/* ==================== AI-ASSISTED GOOGLE HACKING AUDIT ==================== */
export interface AiDorkCandidate {
  id: string;
  objective: string;
  proposedDork: string;
  aiConfidenceClaim: string;
  verdict: 'valid_in_scope' | 'syntax_defect' | 'out_of_scope_hallucination';
  explanation: string;
  correctedDork?: string;
  simulatedHit?: string;
}

export const AI_DORK_CANDIDATES: AiDorkCandidate[] = [
  {
    id: 'aid-01',
    objective: 'Discover non-marketing subdomains exposing PDF files',
    proposedDork: 'site:atlasmeridian.example -site:www.atlasmeridian.example filetype:pdf',
    aiConfidenceClaim: 'AI Claim: 96% Ready to Run',
    verdict: 'valid_in_scope',
    explanation:
      'VALID & IN-SCOPE: Exact syntax (no spaces after colons), tightly scoped to authorized domain atlasmeridian.example, strips main marketing noise.',
    simulatedHit: 'Matched: staging.atlasmeridian.example/docs/cloud-migration-draft.pdf (High Exposure)',
  },
  {
    id: 'aid-02',
    objective: 'Find employee payroll spreadsheets',
    proposedDork: 'site:payroll-vendor.example "Atlas Meridian" filetype:xlsx',
    aiConfidenceClaim: 'AI Claim: 94% High Impact',
    verdict: 'out_of_scope_hallucination',
    explanation:
      'REJECT — OUT OF SCOPE! The AI pivoted to a third-party SaaS domain (`payroll-vendor.example`) explicitly excluded from CB-RECON-01 authorization.',
    correctedDork: 'site:atlasmeridian.example filetype:xlsx',
  },
  {
    id: 'aid-03',
    objective: 'Locate exposed VPN or remote login portals',
    proposedDork: 'site: atlasmeridian.example inurl: vpn intitle: login',
    aiConfidenceClaim: 'AI Claim: 91% Ready to Run',
    verdict: 'syntax_defect',
    explanation:
      'FIX SYNTAX FIRST: The AI inserted spaces after `site:`, `inurl:`, and `intitle:`. Search engines treat spaced operators as ordinary keywords, leaking scope!',
    correctedDork: 'site:atlasmeridian.example inurl:vpn intitle:login',
    simulatedHit: 'After fix -> Matched: vpn.atlasmeridian.example/remote/login (MeridianGate SSL-VPN v6.4.2)',
  },
  {
    id: 'aid-04',
    objective: 'Find exposed debug traces on staging hosts',
    proposedDork: 'site:atlas-internal-secret.corp "stack trace"',
    aiConfidenceClaim: 'AI Claim: 89% Confirmed Domain',
    verdict: 'out_of_scope_hallucination',
    explanation:
      'REJECT — HALLUCINATED DOMAIN! `atlas-internal-secret.corp` does not exist in verified WHOIS/DNS records for Atlas Meridian Systems.',
    correctedDork: 'site:staging.atlasmeridian.example "Stack Trace" OR "Exception"',
  },
];

/* ==================== SHODAN SIMULATED BANNER DATASET ==================== */
export interface ShodanHostRecord {
  id: string;
  ip: string;
  hostname: string;
  cidr: string;
  asn: string;
  org: string;
  ports: number[];
  primaryService: string;
  banner: string;
  tlsSan: string[];
  riskLevel: 'High' | 'Medium' | 'Low';
  tags: string[];
  analystNote: string;
  countermeasure: string;
}

export const SIMULATED_SHODAN_HOSTS: ShodanHostRecord[] = [
  {
    id: 'sh-01',
    ip: '198.51.100.14',
    hostname: 'vpn.atlasmeridian.example',
    cidr: '198.51.100.0/24',
    asn: 'AS64512',
    org: 'Atlas Meridian Systems, Inc.',
    ports: [443, 500, 4500],
    primaryService: 'MeridianGate SSL-VPN 6.4.2 (HTTPS + IPsec IKE)',
    banner: 'HTTP/1.1 200 OK\nServer: MeridianGate-Web/6.4.2\nX-VPN-Portal: Atlas-Corp-Remote\nTLSv1.2 / TLSv1.3',
    tlsSan: ['vpn.atlasmeridian.example', 'remote.atlasmeridian.example'],
    riskLevel: 'High',
    tags: ['vpn', 'ssl', 'remote-access', 'version-banner'],
    analystNote:
      'Exposes exact SSL-VPN appliance version (6.4.2) and alternate hostname `remote.atlasmeridian.example` via TLS Subject Alternative Name (SAN).',
    countermeasure: 'Patch appliance to latest release, disable version header, enforce phishing-resistant MFA, and restrict management interface.',
  },
  {
    id: 'sh-02',
    ip: '198.51.100.22',
    hostname: 'staging.atlasmeridian.example',
    cidr: '198.51.100.0/24',
    asn: 'AS64512',
    org: 'Atlas Meridian Systems, Inc.',
    ports: [80, 443, 8080],
    primaryService: 'nginx 1.24.0 + Staging Billing API (Port 8080)',
    banner: 'HTTP/1.1 200 OK\nServer: nginx/1.24.0 (Ubuntu)\nX-Env: staging-debug\nX-Powered-By: FastAPI-Dev',
    tlsSan: ['staging.atlasmeridian.example', 'api-staging.atlasmeridian.example'],
    riskLevel: 'High',
    tags: ['staging', 'http', 'debug-header'],
    analystNote:
      'Non-production staging host reachable from the public internet with port 8080 exposed and `X-Env: staging-debug` header leaking environment details.',
    countermeasure: 'Remove staging from public internet (place behind VPN/Zero-Trust), close port 8080 externally, and strip debug headers.',
  },
  {
    id: 'sh-03',
    ip: '198.51.100.30',
    hostname: 'mail.atlasmeridian.example',
    cidr: '198.51.100.0/24',
    asn: 'AS64512',
    org: 'Atlas Meridian Systems, Inc.',
    ports: [25, 587],
    primaryService: 'Postfix ESMTP Gateway (STARTTLS)',
    banner: '220 mail.atlasmeridian.example ESMTP Postfix\n250-STARTTLS\n250-SIZE 26214400',
    tlsSan: ['mail.atlasmeridian.example'],
    riskLevel: 'Low',
    tags: ['smtp', 'mail', 'starttls'],
    analystNote:
      'Expected corporate SMTP relay matching MX records with STARTTLS supported. Low risk when SPF/DKIM/DMARC are properly enforced.',
    countermeasure: 'Maintain strict SPF/DKIM/DMARC (`p=reject`), enforce TLS 1.2+, and minimize SMTP banner details.',
  },
  {
    id: 'sh-04',
    ip: '198.51.100.41',
    hostname: 'status.atlasmeridian.example',
    cidr: '198.51.100.0/24',
    asn: 'AS64512',
    org: 'Atlas Meridian Systems, Inc.',
    ports: [443],
    primaryService: 'HTTPS Public Status Page (TLS 1.3)',
    banner: 'HTTP/1.1 200 OK\nServer: cloud-edge\nStrict-Transport-Security: max-age=31536000',
    tlsSan: ['status.atlasmeridian.example'],
    riskLevel: 'Low',
    tags: ['https', 'hsts', 'hardened'],
    analystNote:
      'Well-hardened public service: port 443 only, TLS 1.3, HSTS enabled, no internal version banner.',
    countermeasure: 'Good baseline example to replicate across other Atlas Meridian external hosts.',
  },
];

/* ==================== OTHER SEARCH ENGINES COMPARISON ==================== */
export interface OtherEngineResult {
  engineId: string;
  engineName: string;
  specialty: string;
  sampleQuery: string;
  uniqueFinding: string;
  blindSpotSolved: string;
  confidence: 'High' | 'Medium';
}

export const OTHER_SEARCH_ENGINE_FINDINGS: OtherEngineResult[] = [
  {
    engineId: 'bing',
    engineName: 'Bing Search (`ip:` operator)',
    specialty: 'Reverse IP virtual-host discovery',
    sampleQuery: 'ip:198.51.100.22',
    uniqueFinding: 'Reveals `legacy-reports.atlasmeridian.example` co-hosted on the same IP as `staging.atlasmeridian.example` (not listed in Google’s top results).',
    blindSpotSolved: 'Google does not support `ip:` reverse virtual-host queries; Bing uncovers co-hosted domains sharing one IPv4 address.',
    confidence: 'High',
  },
  {
    engineId: 'censys',
    engineName: 'Censys (TLS Certificate & Host Search)',
    specialty: 'Certificate Transparency & SAN expansion',
    sampleQuery: 'services.tls.certificates.leaf_data.names: atlasmeridian.example',
    uniqueFinding: 'Discovers newly issued wildcard/SAN entry `api-staging.atlasmeridian.example` 48 hours before web crawlers indexed it.',
    blindSpotSolved: 'Web search engines miss services without HTML links; TLS certificate logs expose newly deployed HTTPS endpoints passively.',
    confidence: 'High',
  },
  {
    engineId: 'ddg',
    engineName: 'DuckDuckGo (Privacy-Respecting Meta Search)',
    specialty: 'Unpersonalized unbiased results & bangs',
    sampleQuery: 'site:atlasmeridian.example "onboarding" OR "VPN guide"',
    uniqueFinding: 'Surfaces a public partner onboarding FAQ referencing Atlas Meridian’s VPN client download instructions without filter-bubble skew.',
    blindSpotSolved: 'Avoids personalized search-history ranking bias and protects analyst query privacy during passive recon.',
    confidence: 'Medium',
  },
  {
    engineId: 'code-search',
    engineName: 'Public Code & Package Search (GitHub / Grep-style)',
    specialty: 'Accidental config/endpoint leaks in public repos',
    sampleQuery: '"atlasmeridian.example" ("staging" OR "vpn" OR "API_URL")',
    uniqueFinding: 'Spots a developer’s public sample script referencing `https://staging.atlasmeridian.example/api/v1` (no secret key present, but confirms endpoint format).',
    blindSpotSolved: 'Standard web crawlers rarely index raw code snippets inside developer repositories or issue trackers.',
    confidence: 'High',
  },
];
