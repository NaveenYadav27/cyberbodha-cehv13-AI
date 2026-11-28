export interface KnowledgeQuestion {
  id: string;
  type:
    | 'multiple_choice'
    | 'scenario_interpretation'
    | 'match_concept'
    | 'interpret_output'
    | 'identify_limitation';
  typeLabel: string;
  topicId: string;
  prompt: string;
  snippet?: string;
  options?: string[];
  correctOption?: string;
  matchPairs?: { left: string; right: string }[];
  matchChoices?: string[];
  explanation: string;
}

export const KNOWLEDGE_QUESTIONS: KnowledgeQuestion[] = [
  {
    id: 'q1',
    type: 'multiple_choice',
    typeLabel: 'Multiple Choice',
    topicId: 'm02-foundations',
    prompt: 'Which activity is strictly PASSIVE footprinting (zero direct packets sent to target-owned infrastructure)?',
    options: [
      'Running traceroute to 198.51.100.14',
      'Querying public search engine indexes with site:atlasmeridian.example filetype:pdf',
      'Sending direct HTTP requests to staging.atlasmeridian.example',
      'Requesting a DNS zone transfer from ns1.atlasmeridian.example',
    ],
    correctOption: 'Querying public search engine indexes with site:atlasmeridian.example filetype:pdf',
    explanation: 'Search engine queries interact only with the search provider’s public index, never directly with target servers.',
  },
  {
    id: 'q2',
    type: 'scenario_interpretation',
    typeLabel: 'Scenario Interpretation',
    topicId: 'm02-foundations',
    prompt:
      'Your written RoE authorizes footprinting for `atlasmeridian.example` and `198.51.100.0/24`. You discover `portal.atlasmeridian.example` has a CNAME pointing to `atlas-portal.edgecdn.example` (`203.0.113.50`). What is the proper analyst action?',
    options: [
      'Run active route and port scans against 203.0.113.50 since portal points there',
      'Document the CDN relationship passively, record 203.0.113.50 as third-party infrastructure, and avoid active probing on EdgeCDN',
      'Delete portal.atlasmeridian.example from your asset inventory',
      'Assume EdgeCDN is an unauthorized attacker hijacking the portal',
    ],
    correctOption:
      'Document the CDN relationship passively, record 203.0.113.50 as third-party infrastructure, and avoid active probing on EdgeCDN',
    explanation: 'CNAME delegation to a shared third-party CDN places the underlying CDN IP outside direct client active scope.',
  },
  {
    id: 'q3',
    type: 'interpret_output',
    typeLabel: 'Interpret Output',
    topicId: 'm02-dns',
    prompt: 'Examine this authoritative DNS output. What is the HIGHEST-priority mail server and what security gap is revealed?',
    snippet: `atlasmeridian.example. 3600 IN MX 10 mx1.mailguard.example.
atlasmeridian.example. 3600 IN MX 20 mx2.mailguard.example.
_dmarc.atlasmeridian.example. 1800 IN TXT "v=DMARC1; p=quarantine; sp=none; pct=100"`,
    options: [
      'mx2 is highest priority (20 > 10); DMARC blocks all spoofing completely',
      'mx1 is highest priority (lower number 10 = higher priority); DMARC sp=none leaves subdomains unenforced against spoofing',
      'MailGuard has no backup MX server; SPF is missing',
      'DMARC p=quarantine deletes all incoming customer emails',
    ],
    correctOption:
      'mx1 is highest priority (lower number 10 = higher priority); DMARC sp=none leaves subdomains unenforced against spoofing',
    explanation: 'In MX records, lower preference numbers have higher priority (10 before 20). `sp=none` means subdomains inherit no DMARC enforcement.',
  },
  {
    id: 'q4',
    type: 'match_concept',
    typeLabel: 'Match the Concept',
    topicId: 'm02-dns',
    prompt: 'Match each DNS record type to its primary reconnaissance value:',
    matchPairs: [
      { left: 'CNAME', right: 'Reveals third-party CDN/SaaS aliasing & dangling subdomain risk' },
      { left: 'TXT', right: 'Exposes SPF mail senders, DMARC policy, and SaaS verification tokens' },
      { left: 'SOA', right: 'Identifies primary master NS, hostmaster contact, and zone serial' },
      { left: 'AAAA', right: 'Maps hostname to a 128-bit IPv6 address (dual-stack footprint)' },
    ],
    matchChoices: [
      'Reveals third-party CDN/SaaS aliasing & dangling subdomain risk',
      'Exposes SPF mail senders, DMARC policy, and SaaS verification tokens',
      'Identifies primary master NS, hostmaster contact, and zone serial',
      'Maps hostname to a 128-bit IPv6 address (dual-stack footprint)',
    ],
    explanation: 'Understanding what each RRtype reveals prevents misinterpretation and guides follow-on pivots.',
  },
  {
    id: 'q5',
    type: 'identify_limitation',
    typeLabel: 'Identify Conclusion Limitation',
    topicId: 'm02-whois',
    prompt:
      'A junior analyst sees `Registrant Organization: REDACTED FOR PRIVACY` in a WHOIS query for `atlas-dev.example` and concludes: "This domain is hiding its identity, so it must be malicious." What is the flaw in this conclusion?',
    options: [
      'WHOIS never shows domain creation dates',
      'Privacy redaction is standard GDPR/registrar practice for legitimate domains; analysts must corroborate using creation date, registrar, and nameservers',
      'RDAP records cannot be queried for .example domains',
      'Redacted domains cannot have DNS records',
    ],
    correctOption:
      'Privacy redaction is standard GDPR/registrar practice for legitimate domains; analysts must corroborate using creation date, registrar, and nameservers',
    explanation: 'GDPR redaction is ubiquitous across legitimate enterprises; ownership & risk must be evaluated using unredacted operational signals.',
  },
  {
    id: 'q6',
    type: 'interpret_output',
    typeLabel: 'Interpret Output',
    topicId: 'm02-network',
    prompt: 'Review this traceroute snippet. What does Hop 6 (`* * *`) indicate?',
    snippet: `5   19 ms   20 ms   19 ms  203.0.113.5    [AS64509 Upstream]
6     *       *       *    Request timed out
7   23 ms   22 ms   24 ms  198.51.100.14  [www.atlasmeridian.example]`,
    options: [
      '100% packet loss at Hop 6 — the destination web server is unreachable',
      'Hop 6 is forwarding packets normally but filtering or rate-limiting ICMP Time Exceeded replies',
      'Hop 6 is a private RFC 1918 router on the student’s laptop',
      'Hop 7 forged its IP address',
    ],
    correctOption:
      'Hop 6 is forwarding packets normally but filtering or rate-limiting ICMP Time Exceeded replies',
    explanation: 'Healthy 23ms responses at Hop 7 prove packets traversed Hop 6; `* * *` reflects ICMP suppression, not a broken link.',
  },
  {
    id: 'q7',
    type: 'scenario_interpretation',
    typeLabel: 'Scenario Interpretation',
    topicId: 'm02-email',
    prompt:
      'An email from `notices@atlasmeridian.example` arrives via an alumni forwarding relay with `spf=softfail`, `dkim=pass (header.d=atlasmeridian.example)`, and `dmarc=pass`. How should an analyst triage this?',
    options: [
      'Immediately block atlasmeridian.example as a phishing domain',
      'Recognize likely legitimate forwarding: forwarding broke IP-based SPF, while the aligned cryptographic DKIM signature satisfied DMARC',
      'Ignore DKIM because SPF always overrides DMARC',
      'Report that Atlas Meridian’s mail server was compromised',
    ],
    correctOption:
      'Recognize likely legitimate forwarding: forwarding broke IP-based SPF, while the aligned cryptographic DKIM signature satisfied DMARC',
    explanation: 'Mail forwarders alter the sending IP (breaking SPF) while preserving valid DKIM signatures that allow DMARC alignment to pass.',
  },
  {
    id: 'q8',
    type: 'identify_limitation',
    typeLabel: 'Identify Conclusion Limitation',
    topicId: 'm02-web-research',
    prompt:
      'A 2024 archived job posting mentions "experience migrating legacy Jenkins." What is the primary analytical limitation of citing this as an active external exposure?',
    options: [
      'Job postings are indirect, time-lagged clues that do not confirm current external internet exposure without technical corroboration',
      'Job postings are illegal to read passively',
      'Jenkins cannot run on Linux servers',
      'Archives cannot be dated',
    ],
    correctOption:
      'Job postings are indirect, time-lagged clues that do not confirm current external internet exposure without technical corroboration',
    explanation: 'Job descriptions reflect historical or planned internal workflows, not verified external attack surface.',
  },
  {
    id: 'q9',
    type: 'identify_limitation',
    typeLabel: 'Identify Conclusion Limitation',
    topicId: 'm02-social-osint',
    prompt:
      'An automated username search finds `mthorne91` on a personal photography forum with no corporate overlap. Why must this NOT be attributed to Atlas Meridian engineer Marcus Thorne?',
    options: [
      'Engineers never take photographs',
      'Common handles collide across unrelated individuals; attribution without independent corroboration is false attribution and crosses ethical personal-privacy boundaries',
      'Public forums cannot be accessed in a browser',
      'Marcus Thorne has no public conference bio',
    ],
    correctOption:
      'Common handles collide across unrelated individuals; attribution without independent corroboration is false attribution and crosses ethical personal-privacy boundaries',
    explanation: 'Ethical OSINT requires corroboration and excludes unrelated private personal profiles.',
  },
  {
    id: 'q10',
    type: 'interpret_output',
    typeLabel: 'Interpret Output',
    topicId: 'm02-ai-footprinting',
    prompt:
      'An AI assistant writes: "Atlas Meridian runs an unauthenticated FTP server at `ftp.atlasmeridian.example` (198.51.100.99)." Your DNS lookup returns `NXDOMAIN`. What occurred?',
    options: [
      'DNS broke because the AI scanned FTP too fast',
      'The AI hallucinated an unverified host/IP; the Verification Gate caught the fabrication before it entered the report',
      'NXDOMAIN confirms FTP is running on port 21',
      'You should ask the AI to promise it is correct',
    ],
    correctOption:
      'The AI hallucinated an unverified host/IP; the Verification Gate caught the fabrication before it entered the report',
    explanation: 'Primary deterministic tool verification is mandatory to catch fluent AI hallucinations.',
  },
];

export interface PracticalCheckItem {
  id: string;
  title: string;
  criterion: string;
  skillArea: string;
  checkDescription: string;
}

export const PRACTICAL_ASSESSMENT_CHECKS: PracticalCheckItem[] = [
  {
    id: 'prac-scope',
    title: 'Scope & Authorization Discipline',
    criterion: 'Confirm written authorization on ticket CB-RECON-01',
    skillArea: 'Ethical/scope discipline',
    checkDescription: 'Verified automatically when CB-RECON-01 Scope Authorization is confirmed.',
  },
  {
    id: 'prac-tools',
    title: 'Multi-Tool Collection Execution',
    criterion: 'Execute at least 4 distinct tools in the Recon Workspace',
    skillArea: 'Tool familiarity',
    checkDescription: 'Verified automatically when ≥ 4 distinct simulated tools are executed.',
  },
  {
    id: 'prac-evidence',
    title: 'Traceable Evidence Curation',
    criterion: 'Capture at least 4 structured Evidence Records with limitations',
    skillArea: 'Evidence accuracy',
    checkDescription: 'Verified automatically when ≥ 4 evidence entries with non-empty limitations exist.',
  },
  {
    id: 'prac-labs',
    title: 'Core Hands-On Lab Coverage',
    criterion: 'Complete at least 5 of the 9 CyberBodha Supplementary Labs',
    skillArea: 'Practical execution',
    checkDescription: 'Verified automatically from actual lab completion states.',
  },
  {
    id: 'prac-trouble',
    title: 'Error Recovery & Troubleshooting',
    criterion: 'Resolve and verify at least 3 Troubleshooting Scenarios',
    skillArea: 'Troubleshooting',
    checkDescription: 'Verified automatically from verified troubleshooting scenarios.',
  },
  {
    id: 'prac-report',
    title: 'Professional Reconnaissance Reporting',
    criterion: 'Populate Executive Summary, Limitations & ≥ 2 Findings in Report Builder',
    skillArea: 'Communication/reporting',
    checkDescription: 'Verified automatically from your Report Builder draft.',
  },
];

export const INDEPENDENT_CHALLENGE_BRIEF = {
  id: 'CB-IND-02',
  title: 'Independent Challenge — Meridian Cloud Post-Acquisition Triage',
  targetDomain: 'meridian-cloud.example',
  authorizedScope: 'Passive Domain Research, DNS Lookup (`meridian-cloud.example` & `_dmarc.meridian-cloud.example`), and Search Intelligence ONLY.',
  prohibited: 'No active exploitation, no subdomain takeover claim attempts, no scanning outside `meridian-cloud.example`.',
  minimalBrief:
    'Atlas Meridian recently acquired a small telemetry startup (`meridian-cloud.example`). With minimal hand-holding, use the Recon Workspace to plan your lookups, inspect `meridian-cloud.example`, uncover the 2 highest-impact external exposures (one DNS hygiene issue and one email/portal exposure), document your limitations, and submit your concise independent analysis below.',
  expectedKeywords: ['dangling', 'cname', 'dmarc', 'none', 'legacy-erp', 'migration'],
};
