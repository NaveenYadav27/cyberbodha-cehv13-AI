export interface DnsComponentNode {
  id: 'client' | 'resolver' | 'root' | 'tld' | 'authoritative' | 'records';
  label: string;
  shortRole: string;
  ipExample: string;
  queryAction: string;
  responseAction: string;
  securityNote: string;
  x: number;
  y: number;
}

export interface DnsRecordSpec {
  type: 'A' | 'AAAA' | 'CNAME' | 'MX' | 'NS' | 'TXT' | 'SOA';
  fullName: string;
  purpose: string;
  sampleQuery: string;
  sampleValue: string;
  ttl: number;
  reveals: string[];
  cannotInfer: string[];
  commonErrors: string[];
  securityConsiderations: string[];
  analystInterpretation: string;
}

export const DNS_COMPONENTS: DnsComponentNode[] = [
  {
    id: 'client',
    label: 'Client / Stub Resolver',
    shortRole: 'Initiates lookup',
    ipExample: '10.14.2.45 (Local Workstation)',
    queryAction: 'Sends recursive query: "What is the record for atlasmeridian.example?" to configured DNS resolver.',
    responseAction: 'Receives final answer + TTL, caches briefly in local OS stub cache.',
    securityNote: 'Check local `/etc/hosts` or split-horizon corporate DNS when results differ from external public answers.',
    x: 65,
    y: 120,
  },
  {
    id: 'resolver',
    label: 'Recursive Resolver',
    shortRole: 'Caches & walks tree',
    ipExample: '192.0.2.53 (ISP / Corp Resolver)',
    queryAction: 'Checks cache first. On cache miss, performs iterative queries to Root → TLD → Authoritative.',
    responseAction: 'Assembles final RRset, caches for TTL seconds, and returns answer to client.',
    securityNote: 'Cached records can lag behind recent DNS changes by up to TTL seconds; query authoritative NS directly to confirm live state.',
    x: 240,
    y: 120,
  },
  {
    id: 'root',
    label: 'Root Nameserver (.)',
    shortRole: 'Refers to TLD',
    ipExample: '198.41.0.4 (a.root-servers.net)',
    queryAction: 'Receives iterative query for `.example` TLD delegation.',
    responseAction: 'Does NOT know Atlas IPs; returns referral to `.example` TLD nameservers.',
    securityNote: 'Root zone is DNSSEC-signed; referral integrity anchors the global chain of trust.',
    x: 425,
    y: 45,
  },
  {
    id: 'tld',
    label: 'TLD Server (.example)',
    shortRole: 'Refers to Auth NS',
    ipExample: '192.0.2.10 (tld-ns1.example)',
    queryAction: 'Looks up NS delegation registered via WHOIS/Registrar for `atlasmeridian.example`.',
    responseAction: 'Returns referral to `ns1.atlasmeridian.example` & `ns2.atlasmeridian.example`.',
    securityNote: 'Mismatch between TLD delegation (glue/NS) and zone NS records causes intermittent resolution failures ("lame delegation").',
    x: 425,
    y: 195,
  },
  {
    id: 'authoritative',
    label: 'Authoritative NS',
    shortRole: 'Owns zone truth',
    ipExample: '198.51.100.53 (ns1.atlasmeridian.example)',
    queryAction: 'Looks up requested QNAME + QTYPE inside the signed authoritative zone file.',
    responseAction: 'Returns authoritative (`aa` flag) RRset or `NXDOMAIN` / `NOERROR (empty)`.',
    securityNote: 'Restrict zone transfers (`AXFR`) strictly to authorized secondary nameservers; verify DNSSEC `RRSIG` where enabled.',
    x: 615,
    y: 120,
  },
  {
    id: 'records',
    label: 'Zone Records (RRsets)',
    shortRole: 'A, AAAA, CNAME, MX, NS, TXT, SOA',
    ipExample: 'Zone Serial: 2026112002',
    queryAction: 'Stores concrete mappings for hosts, CDN aliases, mail gateways, and security policies.',
    responseAction: 'Delivered to resolver with TTL and record-specific RDATA.',
    securityNote: 'Audit regularly for dangling CNAMEs (subdomain takeover risk) and overly permissive SPF (`+all` or `?all`).',
    x: 785,
    y: 120,
  },
];

export const DNS_RECORD_SPECS: Record<DnsRecordSpec['type'], DnsRecordSpec> = {
  A: {
    type: 'A',
    fullName: 'IPv4 Address Record',
    purpose: 'Maps a hostname directly to a 32-bit IPv4 address.',
    sampleQuery: 'nslookup -type=A www.atlasmeridian.example',
    sampleValue: 'www.atlasmeridian.example.  300  IN  A  198.51.100.14',
    ttl: 300,
    reveals: [
      'IPv4 endpoint currently answering for the hostname',
      'Hosting ASN/provider once cross-checked against RIR WHOIS',
      'Short TTL (300s) suggesting active load-balancing or failover readiness',
    ],
    cannotInfer: [
      'Which TCP/UDP ports or web apps are listening on that IP',
      'Whether the IP is dedicated solely to Atlas or shared across multiple tenants',
    ],
    commonErrors: [
      'Assuming the resolved IP belongs directly to the company without checking ASN/CDN ownership',
      'Querying an apex vs. `www` mismatch when only one has an `A` record',
    ],
    securityConsiderations: [
      'Verify whether origin IPs are accidentally exposed alongside CDN-fronted hostnames',
      'Watch for stale `A` records pointing to decommissioned cloud elastic IPs',
    ],
    analystInterpretation:
      'Correlate `198.51.100.14` against the authorized scope (`198.51.100.0/24`) and RIR ownership before classifying it as an Atlas-managed perimeter asset.',
  },
  AAAA: {
    type: 'AAAA',
    fullName: 'IPv6 Address Record',
    purpose: 'Maps a hostname to a 128-bit IPv6 address for dual-stack connectivity.',
    sampleQuery: 'nslookup -type=AAAA www.atlasmeridian.example',
    sampleValue: 'www.atlasmeridian.example.  300  IN  AAAA  2001:db8:4a10::14',
    ttl: 300,
    reveals: [
      'Confirms dual-stack (IPv4 + IPv6) external exposure',
      'IPv6 prefix block assigned to the hosting provider or organization',
    ],
    cannotInfer: [
      'Whether IPv6 firewall rules match IPv4 firewall rules (often a security gap!)',
    ],
    commonErrors: [
      'Forgetting to check `AAAA` records during external footprinting, leaving IPv6 attack surface unmapped',
    ],
    securityConsiderations: [
      'Dual-stack hosts sometimes apply WAF/ACL controls to IPv4 while overlooking equivalent IPv6 filtering',
    ],
    analystInterpretation:
      'Record `2001:db8:4a10::14` in your external inventory and confirm whether IPv6 is explicitly included in the written Rules of Engagement.',
  },
  CNAME: {
    type: 'CNAME',
    fullName: 'Canonical Name (Alias) Record',
    purpose: 'Aliases one hostname to another canonical hostname, delegating IP resolution to the target name.',
    sampleQuery: 'nslookup -type=CNAME portal.atlasmeridian.example',
    sampleValue: 'portal.atlasmeridian.example.  600  IN  CNAME  atlas-portal.edgecdn.example.',
    ttl: 600,
    reveals: [
      'Third-party CDN, cloud PaaS, helpdesk, or SaaS hosting dependencies',
      'Upstream provider domain structure (e.g., `edgecdn.example`)',
    ],
    cannotInfer: [
      'That `edgecdn.example` is in scope for active scanning (third-party infrastructure is usually out-of-scope!)',
    ],
    commonErrors: [
      'Attempting to place a CNAME at the zone apex (violates RFC 1034 alongside NS/SOA)',
      'Overlooking a CNAME whose target service was deleted (dangling CNAME)',
    ],
    securityConsiderations: [
      'Dangling CNAMEs pointing to unclaimed cloud/SaaS endpoints create Subdomain Takeover risk',
    ],
    analystInterpretation:
      'Document `portal.atlasmeridian.example` as CDN-fronted via `edgecdn.example`; flag third-party boundary so subsequent testing does not target shared CDN IPs improperly.',
  },
  MX: {
    type: 'MX',
    fullName: 'Mail Exchange Record',
    purpose: 'Specifies the mail servers responsible for accepting inbound SMTP email for a domain, ordered by lowest preference number first.',
    sampleQuery: 'nslookup -type=MX atlasmeridian.example',
    sampleValue:
      'atlasmeridian.example.  3600  IN  MX  10  mx1.mailguard.example.\natlasmeridian.example.  3600  IN  MX  20  mx2.mailguard.example.',
    ttl: 3600,
    reveals: [
      'Third-party secure email gateway or cloud mail provider (`mailguard.example`)',
      'Primary (10) and failover backup (20) inbound mail routing priority',
    ],
    cannotInfer: [
      'Outbound sending IPs (check `TXT` SPF records for outbound senders, not `MX`!)',
      'Valid individual employee email addresses',
    ],
    commonErrors: [
      'Assuming higher preference number means higher priority (lower number = higher priority!)',
      'Querying `mail.domain.example` for `A` instead of querying the apex domain for `MX`',
    ],
    securityConsiderations: [
      'Check if backup MX servers enforce weaker spam/TLS filtering than primary MX servers',
    ],
    analystInterpretation:
      'Inbound mail routes through managed gateway `mailguard.example` (priority 10 & 20). Pivot to `TXT` records next to evaluate outbound SPF and DMARC enforcement.',
  },
  NS: {
    type: 'NS',
    fullName: 'Authoritative Name Server Record',
    purpose: 'Identifies the authoritative DNS servers holding the master/secondary zone data for a domain.',
    sampleQuery: 'nslookup -type=NS atlasmeridian.example',
    sampleValue:
      'atlasmeridian.example.  86400  IN  NS  ns1.atlasmeridian.example.\natlasmeridian.example.  86400  IN  NS  ns2.cloudns-partner.example.',
    ttl: 86400,
    reveals: [
      'DNS hosting architecture (hybrid self-hosted primary + external secondary)',
      'Redundancy and vendor diversity for DNS availability',
    ],
    cannotInfer: [
      'Whether zone transfer (`AXFR`) is misconfigured without authorized testing (Module 04)',
    ],
    commonErrors: [
      'Confusing the recursive resolver (`8.8.8.8`) with the domain’s authoritative NS',
    ],
    securityConsiderations: [
      'Verify geographic/provider diversity to withstand DDoS against DNS',
      'Ensure registrar delegation matches live zone NS records',
    ],
    analystInterpretation:
      'Atlas uses a self-hosted primary (`ns1.atlasmeridian.example`) plus an external partner secondary (`ns2.cloudns-partner.example`), indicating mixed internal/external DNS management.',
  },
  TXT: {
    type: 'TXT',
    fullName: 'Text Record',
    purpose: 'Carries human- or machine-readable text strings—widely used for SPF, DMARC, DKIM, and SaaS domain ownership verification.',
    sampleQuery: 'nslookup -type=TXT atlasmeridian.example',
    sampleValue:
      '"v=spf1 include:_spf.mailguard.example ip4:198.51.100.25 -all"\n"crmcloud-domain-verify=am-98214"\n"statuspage-verify=sp-44109"',
    ttl: 1800,
    reveals: [
      'Authorized outbound email senders and strictness (`-all` hard fail vs. `~all` soft fail)',
      'Third-party SaaS platforms verified on the domain (CRM, status page, cloud tenants)',
      'Specific internal/outbound mail relay IP (`198.51.100.25`) inside Atlas CIDR',
    ],
    cannotInfer: [
      'That a verified SaaS vendor is still actively used today (stale verification TXT records often linger after offboarding)',
    ],
    commonErrors: [
      'Forgetting to query `_dmarc.atlasmeridian.example` separately (DMARC lives on the `_dmarc` subdomain, not apex)',
      'Exceeding the 10-DNS-lookup limit in SPF, causing `PermError`',
    ],
    securityConsiderations: [
      'Remove obsolete third-party verification TXT records to reduce SaaS footprint disclosure',
      'Ensure SPF ends with `-all` or `~all` paired with enforced DMARC (`p=quarantine` or `p=reject`)',
    ],
    analystInterpretation:
      'High-value passive intelligence: confirms strict SPF (`-all`), identifies outbound IP `198.51.100.25`, and reveals CRM and StatusPage SaaS integrations.',
  },
  SOA: {
    type: 'SOA',
    fullName: 'Start of Authority Record',
    purpose: 'Defines authoritative zone administration metadata: primary nameserver (`MNAME`), admin email (`RNAME`), zone serial number, and refresh/retry/expire timers.',
    sampleQuery: 'nslookup -type=SOA atlasmeridian.example',
    sampleValue:
      'primary name server = ns1.atlasmeridian.example\nresponsible mail addr = hostmaster.atlasmeridian.example\nserial = 2026112002\nrefresh = 3600  retry = 600  expire = 1209600  minimum = 300',
    ttl: 3600,
    reveals: [
      'Primary authoritative server (`MNAME`) and DNS admin contact format (`hostmaster@...`)',
      'Date-encoded serial (`2026112002` → 2nd change on 2026-11-20) showing recent zone activity',
      'Negative caching TTL (`minimum = 300s`)',
    ],
    cannotInfer: [
      'Exact changes made on that date without historical passive DNS comparison',
    ],
    commonErrors: [
      'Reading `hostmaster.atlasmeridian.example` as a website URL (the first dot represents `@` → `hostmaster@atlasmeridian.example`)',
    ],
    securityConsiderations: [
      'Use role-based `RNAME` (`hostmaster@`) rather than an individual employee’s personal email address',
    ],
    analystInterpretation:
      'Serial `2026112002` confirms active zone maintenance within the past few days and confirms `ns1.atlasmeridian.example` as primary zone authority.',
  },
};

export interface ConceptCatalogItem {
  id: string;
  title: string;
  category: string;
  vizType:
    | 'dns-architecture'
    | 'org-relationship-map'
    | 'recon-workflow'
    | 'network-path'
    | 'email-header-flow'
    | 'whois-rdap'
    | 'search-operators'
    | 'ai-verification';
  summary: string;
  linkedTopicId: string;
  linkedLabId: string;
}

export const CONCEPT_CATALOG: ConceptCatalogItem[] = [
  {
    id: 'dns-architecture',
    title: 'DNS Resolution & Record Architecture',
    category: 'Infrastructure',
    vizType: 'dns-architecture',
    summary: 'Click every node from Client to Authoritative NS and inspect all 7 DNS record types (A, AAAA, CNAME, MX, NS, TXT, SOA).',
    linkedTopicId: 'm02-dns',
    linkedLabId: 'lab-05',
  },
  {
    id: 'org-relationship-map',
    title: 'Domain & Organization Relationship Map',
    category: 'Entity Correlation',
    vizType: 'org-relationship-map',
    summary: 'Interactive entity graph linking Atlas Meridian domains, CDN/SaaS vendors, subsidiaries, and out-of-scope boundaries.',
    linkedTopicId: 'm02-web-research',
    linkedLabId: 'lab-02',
  },
  {
    id: 'recon-workflow',
    title: '8-Stage Reconnaissance Workflow',
    category: 'Methodology',
    vizType: 'recon-workflow',
    summary: 'Interactive process pipeline from written scope authorization to correlated evidence and final reporting.',
    linkedTopicId: 'm02-methodology',
    linkedLabId: 'lab-08',
  },
  {
    id: 'network-path',
    title: 'Network Path & Traceroute Hop Topology',
    category: 'Network Footprinting',
    vizType: 'network-path',
    summary: 'Inspect TTL hop progression, RFC 1918 private hops, ISP transit, `* * *` ICMP filters, and target CIDR scope.',
    linkedTopicId: 'm02-network',
    linkedLabId: 'lab-06',
  },
  {
    id: 'email-header-flow',
    title: 'Email Header & Authentication Flow',
    category: 'Email Intelligence',
    vizType: 'email-header-flow',
    summary: 'Trace `Received:` hops bottom-to-top and toggle spoofing vs. legitimate forwarding scenarios for SPF/DKIM/DMARC.',
    linkedTopicId: 'm02-email',
    linkedLabId: 'lab-07',
  },
  {
    id: 'whois-rdap',
    title: 'WHOIS / RDAP Lifecycle & Redaction',
    category: 'Registration Intel',
    vizType: 'whois-rdap',
    summary: 'Compare legitimate aged domains vs. lookalike newly registered domains across registration timelines and EPP locks.',
    linkedTopicId: 'm02-whois',
    linkedLabId: 'lab-04',
  },
  {
    id: 'search-operators',
    title: 'Search Operator Decision Matrix',
    category: 'Search Intelligence',
    vizType: 'search-operators',
    summary: 'Interactive query builder comparing `site:`, `filetype:`, `intitle:`, `inurl:`, and negation exclusions.',
    linkedTopicId: 'm02-search-intel',
    linkedLabId: 'lab-01',
  },
  {
    id: 'ai-verification',
    title: 'AI Grounding & Hallucination Gate',
    category: 'AI-Assisted Recon',
    vizType: 'ai-verification',
    summary: 'Compare ungrounded vs. evidence-grounded prompts and trace how verification gates block fabricated findings.',
    linkedTopicId: 'm02-ai-footprinting',
    linkedLabId: 'lab-09',
  },
];
