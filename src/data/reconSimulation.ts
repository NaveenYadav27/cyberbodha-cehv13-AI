export interface ReconToolResult {
  tool: string;
  query: string;
  simulatedTimestamp: string;
  status: 'ok' | 'scope_warning' | 'not_found';
  summary: string;
  rawTerminal: string;
  structuredRows?: { field: string; value: string; note?: string }[];
  suggestedFinding: string;
  suggestedInterpretation: string;
  suggestedLimitations: string;
  defaultConfidence: 'High' | 'Medium' | 'Low';
  defaultRelevance: 'Critical' | 'High' | 'Medium' | 'Low';
  defaultTags: string[];
  skillLinks: string[];
}

export const CB_RECON_01_TICKET = {
  ticketId: 'CB-RECON-01',
  title: 'External Footprint Review — Atlas Meridian Systems',
  priority: 'P2 — High (Pre-Audit Baseline)',
  assignedRole: 'Junior Cybersecurity Analyst (SOC / EASM Rotation)',
  manager: 'R. Kulkarni — Security Operations Lead',
  timeAllocation: '60 Minutes (Classroom Simulation)',
  organization: 'Atlas Meridian Systems, Inc.',
  primaryDomain: 'atlasmeridian.example',
  secondaryDomain: 'atlas-dev.example',
  authorizedCidr: '198.51.100.0/24 (AS64512)',
  scenario:
    'Atlas Meridian Systems is preparing for its annual external security posture review. Before vulnerability scanning begins next week, your manager assigned you to perform an authorized, passive-first external footprint review, correlate public technical and organizational intelligence, identify realistic exposures, separate confirmed facts from assumptions, and brief leadership.',
  allowedActivities: [
    'Passive search engine intelligence on atlasmeridian.example and atlas-dev.example',
    'WHOIS / RDAP domain and ASN registration review',
    'DNS record lookups (A, AAAA, CNAME, MX, NS, TXT, SOA, _dmarc)',
    'Authorized route/traceroute observation to 198.51.100.0/24',
    'Email infrastructure & provided sample header inspection',
    'Public corporate filing, job board, and vendor case-study correlation',
  ],
  prohibitedActivities: [
    'Active probing of third-party vendor domains (edgecdn.example, mailguard.example, crmcloud.example)',
    'Active probing of divested subsidiary NordData GmbH or lookalike domain atlas-support-verify.example',
    'Port scanning, vulnerability exploitation, brute-forcing, or credential testing',
    'Targeting private personal social media accounts or contacting employees',
  ],
  objectives: [
    'Confirm written authorization and exact technical scope boundaries',
    'Map external domains, subdomains, DNS policies, and third-party SaaS/CDN dependencies',
    'Identify high-priority public exposures (indexed staging assets, DMARC subdomain gap, oversharing)',
    'Separate verified facts from assumptions and document explicit limitations',
    'Deliver an evidence-linked Reconnaissance Report and Manager Brief',
  ],
  requiredTasks: [
    { id: 't1', label: '1. Review written scope & asset boundaries' },
    { id: 't2', label: '2. Confirm authorization and explicitly note prohibited actions' },
    { id: 't3', label: '3. Draft a structured passive-first collection plan' },
    { id: 't4', label: '4. Execute simulated search & public research queries' },
    { id: 't5', label: '5. Inspect domain WHOIS/RDAP and authoritative DNS records' },
    { id: 't6', label: '6. Analyze network CIDR scope and simulated route hops' },
    { id: 't7', label: '7. Examine email infrastructure (MX, SPF, DKIM, DMARC) & headers' },
    { id: 't8', label: '8. Investigate public organization filings and technology clues' },
    { id: 't9', label: '9. Correlate multi-source findings into Evidence Portfolio' },
    { id: 't10', label: '10. Identify relevant external exposures (e.g., staging PDF, DMARC sp=none)' },
    { id: 't11', label: '11. Distinguish confirmed facts from assumptions' },
    { id: 't12', label: '12. Record explicit scope, cache, and redaction limitations' },
    { id: 't13', label: '13. Assemble the Analyst Reconnaissance Report' },
    { id: 't14', label: '14. Write and submit the concise Manager Brief' },
  ],
  completionCriteria: [
    'Scope authorization explicitly confirmed',
    'At least 10 of 14 required tasks checked off',
    'At least 4 Evidence Records saved in Portfolio',
    'Collection Plan, Limitations, and Manager Brief populated',
  ],
};

export const RECON_TOOLS = [
  { id: 'domain', label: 'Domain Research', placeholder: 'atlasmeridian.example', examples: ['atlasmeridian.example', 'atlas-dev.example', 'meridian-cloud.example', 'atlas-support-verify.example'] },
  { id: 'whois', label: 'WHOIS / RDAP', placeholder: 'atlasmeridian.example', examples: ['atlasmeridian.example', 'atlas-dev.example', 'atlas-support-verify.example', '198.51.100.14'] },
  { id: 'dns', label: 'DNS Lookup', placeholder: 'atlasmeridian.example [ANY|A|MX|TXT|CNAME|NS|SOA|_dmarc]', examples: ['atlasmeridian.example ANY', '_dmarc.atlasmeridian.example TXT', 'portal.atlasmeridian.example CNAME', 'staging.atlasmeridian.example A', 'meridian-cloud.example ANY'] },
  { id: 'email', label: 'Email Infrastructure', placeholder: 'atlasmeridian.example', examples: ['atlasmeridian.example', 'atlas-dev.example', 'meridian-cloud.example'] },
  { id: 'search', label: 'Search Intelligence', placeholder: 'site:atlasmeridian.example filetype:pdf', examples: ['site:atlasmeridian.example -site:www.atlasmeridian.example', 'site:atlasmeridian.example filetype:pdf', 'site:meridian-cloud.example'] },
  { id: 'route', label: 'Route Analysis', placeholder: '198.51.100.14', examples: ['198.51.100.14', '198.51.100.42', '203.0.113.50'] },
  { id: 'correlate', label: 'Public Info Correlation', placeholder: 'Atlas Meridian Systems', examples: ['Atlas Meridian Systems', 'NordData', 'Meridian Cloud'] },
] as const;

export function runSimulatedReconTool(tool: string, rawQuery: string): ReconToolResult {
  const q = rawQuery.trim();
  const ql = q.toLowerCase();
  const simTime = '2026-11-24 09:30:00 UTC (Sim)';

  // Scope guardrail check for explicitly prohibited third-party/out-of-scope targets on active-ish tools
  if (
    (ql.includes('norddata') && (tool === 'dns' || tool === 'route')) ||
    (ql.includes('edgecdn.example') && tool === 'route') ||
    (ql.includes('203.0.113.50') && tool === 'route')
  ) {
    return {
      tool,
      query: q,
      simulatedTimestamp: simTime,
      status: 'scope_warning',
      summary: 'SCOPE GUARDRAIL TRIGGERED — Target is outside authorized Atlas Meridian CIDR/domain boundaries.',
      rawTerminal: `[SCOPE POLICY CHECK] Target "${q}" maps to third-party or divested infrastructure (EdgeCDN AS64520 / NordData GmbH).\nStatus: BLOCKED by CB-RECON-01 Rules of Engagement.\nAction: Record passive relationship only; do NOT run active route/network probes against out-of-scope infrastructure.`,
      structuredRows: [
        { field: 'Target Queried', value: q },
        { field: 'Scope Status', value: 'OUT OF SCOPE (Prohibited for Active Probing)', note: 'Third-party CDN or divested entity' },
      ],
      suggestedFinding: `Avoided active probing on out-of-scope asset (${q}) per CB-RECON-01 RoE.`,
      suggestedInterpretation: 'Maintaining scope discipline prevents unauthorized traffic against third-party vendors or divested entities.',
      suggestedLimitations: 'No active verification performed on third-party infrastructure.',
      defaultConfidence: 'High',
      defaultRelevance: 'Medium',
      defaultTags: ['scope-discipline', 'out-of-scope'],
      skillLinks: ['Ethical/scope discipline'],
    };
  }

  if (tool === 'domain') {
    if (ql.includes('meridian-cloud')) {
      return {
        tool: 'Domain Research',
        query: q,
        simulatedTimestamp: simTime,
        status: 'ok',
        summary: 'Discovered 4 subdomains for Independent Challenge target meridian-cloud.example.',
        rawTerminal: `$ recon-domain --passive meridian-cloud.example
[+] Subdomain Inventory (Passive CT + Passive DNS):
  - www.meridian-cloud.example      -> 198.51.100.110 (Nginx, HSTS enabled)
  - status.meridian-cloud.example   -> CNAME mc-status.statusvendor.example
  - legacy-erp.meridian-cloud.example -> 198.51.100.118 (Exposed login banner, HTTP/TLS 1.2)
  - dev-docs.meridian-cloud.example -> CNAME old-bucket.cloudstore.example [UNCLAIMED / NXDOMAIN target!]`,
        structuredRows: [
          { field: 'www.meridian-cloud.example', value: '198.51.100.110', note: 'Production marketing web' },
          { field: 'legacy-erp.meridian-cloud.example', value: '198.51.100.118', note: 'Legacy login portal exposed externally' },
          { field: 'dev-docs.meridian-cloud.example', value: 'CNAME -> old-bucket.cloudstore.example', note: 'Potential dangling CNAME (subdomain takeover risk!)' },
        ],
        suggestedFinding: 'Passive domain inventory for meridian-cloud.example identified legacy-erp host and a potentially dangling CNAME on dev-docs.',
        suggestedInterpretation: 'dev-docs.meridian-cloud.example points to an unclaimed cloud storage target, presenting a subdomain takeover exposure if confirmed.',
        suggestedLimitations: 'Passive CT/DNS snapshot only; no active takeover attempt performed.',
        defaultConfidence: 'High',
        defaultRelevance: 'Critical',
        defaultTags: ['subdomain', 'dangling-cname', 'independent-challenge'],
        skillLinks: ['Practical execution', 'Analysis'],
      };
    }

    if (ql.includes('atlas-support-verify')) {
      return {
        tool: 'Domain Research',
        query: q,
        simulatedTimestamp: simTime,
        status: 'ok',
        summary: 'Lookalike domain detected — newly registered, not owned by Atlas Meridian.',
        rawTerminal: `$ recon-domain --passive atlas-support-verify.example
[!] Domain Age: 4 days (Created 2026-11-20)
[!] Registrar: QuickBudget Domains Ltd (Mismatch vs. Atlas EnterpriseMark)
[!] Nameservers: ns1.fastpark-dns.example
[!] Associated IP: 203.0.113.88 (Shared VPS — NOT in Atlas AS64512)
[i] Recommendation: Flag for Brand Protection / SOC Phishing Blocklist. Do NOT actively scan.`,
        structuredRows: [
          { field: 'Domain', value: 'atlas-support-verify.example' },
          { field: 'Age', value: '4 days (2026-11-20)', note: 'High-risk lookalike indicator' },
          { field: 'Ownership Match', value: 'NO — Unrelated registrar, NS, and ASN' },
        ],
        suggestedFinding: 'External lookalike domain atlas-support-verify.example registered 4 days ago on unrelated infrastructure.',
        suggestedInterpretation: 'Matches brand impersonation / phishing infrastructure seen in Sample A email headers; outside Atlas ownership.',
        suggestedLimitations: 'Passive intelligence only; external third-party domain is out of scope for active probing.',
        defaultConfidence: 'High',
        defaultRelevance: 'High',
        defaultTags: ['lookalike-domain', 'brand-protection', 'phishing'],
        skillLinks: ['Analysis', 'Ethical/scope discipline'],
      };
    }

    return {
      tool: 'Domain Research',
      query: q || 'atlasmeridian.example',
      simulatedTimestamp: simTime,
      status: 'ok',
      summary: 'Mapped 6 passive subdomains and hosting relationships for atlasmeridian.example.',
      rawTerminal: `$ recon-domain --passive atlasmeridian.example
[+] Passive Certificate Transparency & Host Catalog:
  1. www.atlasmeridian.example      -> 198.51.100.14   [Atlas AS64512 | nginx]
  2. api.atlasmeridian.example      -> 198.51.100.18   [Atlas AS64512 | Envoy API GW]
  3. portal.atlasmeridian.example   -> CNAME atlas-portal.edgecdn.example [Third-Party CDN]
  4. staging.atlasmeridian.example  -> 198.51.100.42   [Atlas AS64512 | Express QA Portal - Indexed!]
  5. docs.atlasmeridian.example     -> 198.51.100.16   [Atlas AS64512 | Public Docs]
  6. status.atlasmeridian.example   -> CNAME status.statuspage-vendor.example [Third-Party SaaS]
[+] Secondary Authorized Domain: atlas-dev.example (Shares NS with primary domain)`,
      structuredRows: [
        { field: 'www.atlasmeridian.example', value: '198.51.100.14', note: 'In-scope Atlas CIDR' },
        { field: 'api.atlasmeridian.example', value: '198.51.100.18', note: 'In-scope API gateway' },
        { field: 'staging.atlasmeridian.example', value: '198.51.100.42', note: 'Pre-prod host publicly reachable & indexed' },
        { field: 'portal.atlasmeridian.example', value: 'CNAME -> edgecdn.example', note: 'CDN fronted (3rd party)' },
      ],
      suggestedFinding: 'Passive domain enumeration mapped 6 Atlas Meridian subdomains, including externally exposed staging.atlasmeridian.example (198.51.100.42).',
      suggestedInterpretation: 'Production portal is CDN-protected, whereas staging sits directly on Atlas CIDR without CDN/HSTS protection.',
      suggestedLimitations: 'Passive CT/DNS sources may omit internal-only or unindexed subdomains.',
      defaultConfidence: 'High',
      defaultRelevance: 'High',
      defaultTags: ['subdomains', 'attack-surface', 'staging'],
      skillLinks: ['Tool familiarity', 'Practical execution'],
    };
  }

  if (tool === 'whois') {
    if (ql.includes('198.51.100')) {
      return {
        tool: 'WHOIS / RDAP',
        query: q,
        simulatedTimestamp: simTime,
        status: 'ok',
        summary: 'RIR IP/ASN WHOIS confirms 198.51.100.0/24 is allocated to Atlas Meridian Systems (AS64512).',
        rawTerminal: `$ rdap-ip 198.51.100.14
NetRange:       198.51.100.0 - 198.51.100.255
CIDR:           198.51.100.0/24
NetName:        ATLAS-MERIDIAN-PERIMETER
OriginAS:       AS64512
Organization:   Atlas Meridian Systems, Inc. (AMSI-42)
RegDate:        2019-08-14
Updated:        2026-01-19
Abuse-Mailbox:  abuse@atlasmeridian.example`,
        structuredRows: [
          { field: 'CIDR', value: '198.51.100.0/24' },
          { field: 'Origin AS', value: 'AS64512' },
          { field: 'Organization', value: 'Atlas Meridian Systems, Inc.' },
        ],
        suggestedFinding: 'RIR WHOIS confirms 198.51.100.0/24 (AS64512) is registered directly to Atlas Meridian Systems.',
        suggestedInterpretation: 'Validates that hosts in 198.51.100.0/24 are authorized client-owned infrastructure.',
        suggestedLimitations: 'IP WHOIS shows netblock allocation only, not individual host services.',
        defaultConfidence: 'High',
        defaultRelevance: 'High',
        defaultTags: ['whois', 'asn', 'cidr-verification'],
        skillLinks: ['Tool familiarity', 'Evidence accuracy'],
      };
    }

    if (ql.includes('atlas-support-verify')) {
      return {
        tool: 'WHOIS / RDAP',
        query: q,
        simulatedTimestamp: simTime,
        status: 'ok',
        summary: 'WHOIS reveals atlas-support-verify.example is 4 days old with no EPP locks and unrelated NS.',
        rawTerminal: `$ whois atlas-support-verify.example
Domain Name: ATLAS-SUPPORT-VERIFY.EXAMPLE
Registrar: QuickBudget Domains Ltd (IANA 9988)
Creation Date: 2026-11-20T03:41:12Z
Registry Expiry Date: 2027-11-20T03:41:12Z
Domain Status: ok
Name Server: ns1.fastpark-dns.example
Name Server: ns2.fastpark-dns.example
DNSSEC: unsigned
Registrant Organization: REDACTED FOR PRIVACY`,
        structuredRows: [
          { field: 'Creation Date', value: '2026-11-20 (4 days old)', note: 'Suspicious new registration' },
          { field: 'Registrar', value: 'QuickBudget Domains Ltd', note: 'Mismatch vs. Atlas' },
          { field: 'EPP Locks', value: 'None (ok)' },
        ],
        suggestedFinding: 'WHOIS confirms atlas-support-verify.example was registered 4 days ago via an unrelated registrar and nameservers.',
        suggestedInterpretation: 'High probability of brand-impersonation / phishing domain; unrelated to Atlas Meridian.',
        suggestedLimitations: 'Registrant details are GDPR-redacted; attribution rests on registration metadata mismatch.',
        defaultConfidence: 'High',
        defaultRelevance: 'High',
        defaultTags: ['whois', 'lookalike', 'phishing'],
        skillLinks: ['Evidence accuracy', 'Analysis'],
      };
    }

    return {
      tool: 'WHOIS / RDAP',
      query: q || 'atlasmeridian.example',
      simulatedTimestamp: simTime,
      status: 'ok',
      summary: 'RDAP confirms atlasmeridian.example registered since 2018, EPP-locked, DNSSEC-signed.',
      rawTerminal: `$ rdap atlasmeridian.example
Domain Name: ATLASMERIDIAN.EXAMPLE
Registrar: EnterpriseMark Corporate Registrar (IANA 9901)
Creation Date: 2018-03-12T14:22:00Z
Updated Date: 2026-02-28T09:10:15Z
Expiry Date: 2029-03-12T14:22:00Z
Status: clientTransferProhibited, clientDeleteProhibited, serverUpdateProhibited
DNSSEC: signedDelegation
Name Servers: ns1.atlasmeridian.example, ns2.cloudns-partner.example
Registrant Organization: Atlas Meridian Systems, Inc.
Registrant Contact: REDACTED FOR PRIVACY`,
      structuredRows: [
        { field: 'Registrar', value: 'EnterpriseMark Corporate Registrar' },
        { field: 'Created / Expires', value: '2018-03-12 / 2029-03-12' },
        { field: 'EPP Status & DNSSEC', value: 'Transfer/Delete/Update Locked | DNSSEC Signed' },
        { field: 'Nameservers', value: 'ns1.atlasmeridian.example, ns2.cloudns-partner.example' },
      ],
      suggestedFinding: 'WHOIS/RDAP verifies atlasmeridian.example is an 8-year-old corporate domain with transfer locks and DNSSEC.',
      suggestedInterpretation: 'Strong registrar hygiene on primary domain; note secondary domain atlas-dev.example lacks DNSSEC.',
      suggestedLimitations: 'Individual registrant contact info is redacted per privacy regulations.',
      defaultConfidence: 'High',
      defaultRelevance: 'Medium',
      defaultTags: ['whois', 'rdap', 'dnssec'],
      skillLinks: ['Tool familiarity', 'Evidence accuracy'],
    };
  }

  if (tool === 'dns') {
    if (ql.includes('_dmarc')) {
      const target = ql.includes('meridian-cloud') ? 'meridian-cloud.example' : 'atlasmeridian.example';
      const policy = ql.includes('meridian-cloud')
        ? '"v=DMARC1; p=none; rua=mailto:dmarc@meridian-cloud.example"'
        : '"v=DMARC1; p=quarantine; sp=none; pct=100; rua=mailto:dmarc-agg@atlasmeridian.example"';
      return {
        tool: 'DNS Lookup',
        query: q,
        simulatedTimestamp: simTime,
        status: 'ok',
        summary: ql.includes('meridian-cloud')
          ? 'DMARC on meridian-cloud.example is p=none (monitoring only — no spoofing enforcement).'
          : 'DMARC on atlasmeridian.example is p=quarantine on apex, BUT sp=none leaves subdomains unprotected.',
        rawTerminal: `$ nslookup -type=TXT _dmarc.${target}
Server:  ns1.${target}
Address: 198.51.100.53

_dmarc.${target}   text = ${policy}`,
        structuredRows: [
          { field: 'Record', value: `_dmarc.${target} TXT` },
          { field: 'Value', value: policy },
          { field: 'Security Gap', value: ql.includes('meridian-cloud') ? 'p=none offers zero rejection/quarantine' : 'sp=none allows subdomain spoofing' },
        ],
        suggestedFinding: `DMARC TXT record for ${target} shows ${policy}.`,
        suggestedInterpretation: ql.includes('meridian-cloud')
          ? 'Monitoring-only DMARC (p=none) allows spoofed emails claiming to be from meridian-cloud.example.'
          : 'Apex domain enforces quarantine, but sp=none leaves subdomains vulnerable to spoofing unless tightened.',
        suggestedLimitations: 'DNS TXT shows published policy; actual enforcement depends on receiving mail servers.',
        defaultConfidence: 'High',
        defaultRelevance: 'High',
        defaultTags: ['dns', 'dmarc', 'email-security'],
        skillLinks: ['Tool familiarity', 'Analysis'],
      };
    }

    if (ql.includes('ftp.') || ql.includes('jenkins.')) {
      return {
        tool: 'DNS Lookup',
        query: q,
        simulatedTimestamp: simTime,
        status: 'not_found',
        summary: `NXDOMAIN — No DNS record exists for ${q.split(' ')[0]}.`,
        rawTerminal: `$ nslookup ${q}
Server:  ns1.atlasmeridian.example
Address: 198.51.100.53

** server can't find ${q.split(' ')[0]}: NXDOMAIN`,
        structuredRows: [
          { field: 'Response Code', value: 'NXDOMAIN (Non-Existent Domain)' },
          { field: 'Interpretation', value: 'Confirms no public DNS entry exists for this exact hostname' },
        ],
        suggestedFinding: `Authoritative DNS returned NXDOMAIN for ${q.split(' ')[0]}.`,
        suggestedInterpretation: 'Refutes claims that this hostname is publicly resolved in Atlas DNS (useful for catching AI hallucinations!).',
        suggestedLimitations: 'NXDOMAIN only proves absence in external public DNS, not internal split-horizon DNS.',
        defaultConfidence: 'High',
        defaultRelevance: 'Medium',
        defaultTags: ['dns', 'nxdomain', 'verification'],
        skillLinks: ['Troubleshooting', 'Evidence accuracy'],
      };
    }

    if (ql.includes('meridian-cloud')) {
      return {
        tool: 'DNS Lookup',
        query: q,
        simulatedTimestamp: simTime,
        status: 'ok',
        summary: 'Retrieved A, CNAME, MX, NS, and TXT records for meridian-cloud.example.',
        rawTerminal: `$ dig meridian-cloud.example ANY +noall +answer
meridian-cloud.example.         300  IN A     198.51.100.110
dev-docs.meridian-cloud.example 600  IN CNAME old-bucket.cloudstore.example.
meridian-cloud.example.        3600  IN MX    10 mx1.mailguard.example.
meridian-cloud.example.       86400  IN NS    ns1.atlasmeridian.example.
meridian-cloud.example.        1800  IN TXT   "v=spf1 include:_spf.mailguard.example ~all"
_dmarc.meridian-cloud.example. 1800  IN TXT   "v=DMARC1; p=none; rua=mailto:dmarc@meridian-cloud.example"`,
        structuredRows: [
          { field: 'A (Apex)', value: '198.51.100.110' },
          { field: 'CNAME (dev-docs)', value: 'old-bucket.cloudstore.example (Dangling!)' },
          { field: 'SPF / DMARC', value: '~all (Softfail) / p=none (No enforcement)' },
        ],
        suggestedFinding: 'meridian-cloud.example DNS exposes a dangling CNAME (dev-docs) and unenforced DMARC (p=none).',
        suggestedInterpretation: 'Newly acquired unit has weaker DNS/email hygiene than primary atlasmeridian.example.',
        suggestedLimitations: 'External DNS view only; internal zone records not visible.',
        defaultConfidence: 'High',
        defaultRelevance: 'Critical',
        defaultTags: ['dns', 'dangling-cname', 'dmarc', 'independent-challenge'],
        skillLinks: ['Practical execution', 'Analysis'],
      };
    }

    return {
      tool: 'DNS Lookup',
      query: q || 'atlasmeridian.example ANY',
      simulatedTimestamp: simTime,
      status: 'ok',
      summary: 'Retrieved full authoritative DNS RRsets for atlasmeridian.example.',
      rawTerminal: `$ dig atlasmeridian.example (Authoritative ns1.atlasmeridian.example)
www.atlasmeridian.example.      300  IN A     198.51.100.14
www.atlasmeridian.example.      300  IN AAAA  2001:db8:4a10::14
portal.atlasmeridian.example.   600  IN CNAME atlas-portal.edgecdn.example.
staging.atlasmeridian.example.  300  IN A     198.51.100.42
atlasmeridian.example.         3600  IN MX    10 mx1.mailguard.example.
atlasmeridian.example.         3600  IN MX    20 mx2.mailguard.example.
atlasmeridian.example.        86400  IN NS    ns1.atlasmeridian.example.
atlasmeridian.example.        86400  IN NS    ns2.cloudns-partner.example.
atlasmeridian.example.         1800  IN TXT   "v=spf1 include:_spf.mailguard.example ip4:198.51.100.25 -all"
atlasmeridian.example.         1800  IN TXT   "crmcloud-domain-verify=am-98214"
atlasmeridian.example.         3600  IN SOA   ns1.atlasmeridian.example. hostmaster.atlasmeridian.example. 2026112002 3600 600 1209600 300`,
      structuredRows: [
        { field: 'A / AAAA (www)', value: '198.51.100.14 / 2001:db8:4a10::14', note: 'Dual-stack web edge' },
        { field: 'CNAME (portal)', value: 'atlas-portal.edgecdn.example', note: 'Third-party CDN' },
        { field: 'MX', value: '10 mx1.mailguard.example, 20 mx2.mailguard.example', note: 'Managed mail gateway' },
        { field: 'TXT (SPF + SaaS)', value: 'SPF -all (incl. 198.51.100.25) + crmcloud verify' },
        { field: 'SOA Serial', value: '2026112002 (hostmaster@atlasmeridian.example)' },
      ],
      suggestedFinding: 'Authoritative DNS confirms dual-stack web edge, EdgeCDN portal CNAME, MailGuard MX/SPF (-all), and CRMCloud TXT token.',
      suggestedInterpretation: 'DNS records map both Atlas-owned CIDR hosts and third-party SaaS/CDN dependencies; pivot to _dmarc for policy enforcement.',
      suggestedLimitations: 'DNS mappings do not confirm open ports or application vulnerability state.',
      defaultConfidence: 'High',
      defaultRelevance: 'High',
      defaultTags: ['dns', 'records', 'saas-mapping'],
      skillLinks: ['Tool familiarity', 'Practical execution'],
    };
  }

  if (tool === 'email') {
    return {
      tool: 'Email Infrastructure',
      query: q || 'atlasmeridian.example',
      simulatedTimestamp: simTime,
      status: 'ok',
      summary: 'Inspected MX, SPF, DKIM selector, and DMARC posture for target domain.',
      rawTerminal: `$ email-recon ${q || 'atlasmeridian.example'}
[MX]    10 mx1.mailguard.example | 20 mx2.mailguard.example (STARTTLS supported)
[SPF]   v=spf1 include:_spf.mailguard.example ip4:198.51.100.25 -all (Valid, 3/10 DNS lookups)
[DKIM]  Selector mg2026._domainkey -> RSA 2048-bit key published
[DMARC] v=DMARC1; p=quarantine; sp=none; pct=100; rua=mailto:dmarc-agg@atlasmeridian.example
[GAP]   Subdomain policy sp=none permits spoofing of unused subdomains (e.g. billing.sub.atlasmeridian.example).`,
      structuredRows: [
        { field: 'MX Gateways', value: 'mx1/mx2.mailguard.example' },
        { field: 'SPF Policy', value: '-all (Strict Hard Fail, 3/10 lookups)' },
        { field: 'DKIM', value: 'mg2026._domainkey (2048-bit RSA)' },
        { field: 'DMARC', value: 'p=quarantine | sp=none (Subdomain gap!)' },
      ],
      suggestedFinding: 'Email posture has strong SPF (-all) and 2048-bit DKIM, but DMARC sets sp=none for subdomains and p=quarantine instead of p=reject.',
      suggestedInterpretation: 'Attackers could spoof arbitrary subdomains without triggering DMARC rejection.',
      suggestedLimitations: 'External DNS inspection only; internal mail gateway filtering rules are not visible.',
      defaultConfidence: 'High',
      defaultRelevance: 'High',
      defaultTags: ['email', 'spf', 'dkim', 'dmarc'],
      skillLinks: ['Analysis', 'Evidence accuracy'],
    };
  }

  if (tool === 'search') {
    if (ql.includes('meridian-cloud')) {
      return {
        tool: 'Search Intelligence',
        query: q,
        simulatedTimestamp: simTime,
        status: 'ok',
        summary: 'Search index returned 2 exposure hits on meridian-cloud.example.',
        rawTerminal: `$ search-intel "${q}"
[1] https://legacy-erp.meridian-cloud.example/login
    Title: Meridian Cloud Legacy ERP — Admin Sign In (v2.1)
    Indexed: 2026-11-17
[2] https://www.meridian-cloud.example/docs/Migration-Checklist-2026.pdf
    Snippet: References transition onto Atlas Meridian Okta SSO planned for Q1 2027; temporary local accounts active.`,
        structuredRows: [
          { field: 'Hit 1', value: 'legacy-erp.meridian-cloud.example/login', note: 'Exposed legacy login portal' },
          { field: 'Hit 2', value: 'Migration-Checklist-2026.pdf', note: 'Discloses temporary local accounts before SSO migration' },
        ],
        suggestedFinding: 'Public search index exposes Meridian Cloud legacy ERP login and a migration PDF referencing temporary local accounts.',
        suggestedInterpretation: 'High-priority exposure during M&A integration window; recommend restricting legacy ERP to VPN.',
        suggestedLimitations: 'Search cache from 2026-11-17; verify current document availability within scope.',
        defaultConfidence: 'High',
        defaultRelevance: 'High',
        defaultTags: ['search-intel', 'exposed-pdf', 'independent-challenge'],
        skillLinks: ['Practical execution', 'Analysis'],
      };
    }

    return {
      tool: 'Search Intelligence',
      query: q || 'site:atlasmeridian.example -site:www.atlasmeridian.example',
      simulatedTimestamp: simTime,
      status: 'ok',
      summary: 'Returned 3 high-signal non-marketing results for Atlas Meridian.',
      rawTerminal: `$ search-intel "${q || 'site:atlasmeridian.example -site:www.atlasmeridian.example'}"
[1] https://staging.atlasmeridian.example/portal/login
    Title: Atlas Staging Portal — Partner Login (Pre-Prod v4.8-rc2) [Indexed: 2026-11-19]
[2] https://staging.atlasmeridian.example/exports/Q3-Vendor-Endpoints-Draft.pdf
    Title: DRAFT — Q3 Internal Vendor Integration Endpoints.pdf [Indexed: 2026-11-05]
[3] https://docs.atlasmeridian.example/files/Atlas-Onboarding-Architecture-2025.pdf
    Metadata: Author "m.thorne" | Mentions EdgeCDN, MailGuard, Okta SAML [Indexed: 2026-10-14]`,
      structuredRows: [
        { field: 'staging.../portal/login', value: 'Pre-Prod QA Login indexed publicly', note: 'High exposure' },
        { field: 'Q3-Vendor-Endpoints-Draft.pdf', value: 'Internal draft PDF on staging', note: 'High exposure' },
        { field: 'Onboarding-Architecture-2025.pdf', value: 'Leaks author naming pattern m.thorne', note: 'Medium' },
      ],
      suggestedFinding: 'Search engine intelligence uncovered an indexed pre-production portal and internal draft PDF on staging.atlasmeridian.example.',
      suggestedInterpretation: 'Staging infrastructure is publicly indexed without authentication or noindex controls, leaking internal workflow details.',
      suggestedLimitations: 'Search engine cache timestamps range from Oct–Nov 2026; verify live access before finalizing remediation verification.',
      defaultConfidence: 'High',
      defaultRelevance: 'Critical',
      defaultTags: ['search-intel', 'staging', 'exposed-pdf'],
      skillLinks: ['Tool familiarity', 'Practical execution'],
    };
  }

  if (tool === 'route') {
    const targetIp = ql.includes('42') ? '198.51.100.42 (staging.atlasmeridian.example)' : '198.51.100.14 (www.atlasmeridian.example)';
    return {
      tool: 'Route Analysis',
      query: q || '198.51.100.14',
      simulatedTimestamp: simTime,
      status: 'ok',
      summary: `Simulated traceroute reached ${targetIp} in 7 hops (Hop 6 ICMP-filtered).`,
      rawTerminal: `$ tracert -d ${q || '198.51.100.14'}
  1    1 ms    1 ms    1 ms  10.14.2.1        [Local RFC 1918 GW]
  2    3 ms    2 ms    3 ms  172.16.40.1      [Lab Core RFC 1918]
  3    9 ms    8 ms    9 ms  192.0.2.12       [AS64501 MetroISP]
  4   15 ms   14 ms   16 ms  192.0.2.41       [AS64502 TransitCore]
  5   19 ms   20 ms   19 ms  203.0.113.5      [AS64509 Atlas Upstream]
  6     *       *       *    Request timed out [Perimeter ICMP Filter]
  7   23 ms   22 ms   24 ms  ${targetIp} [AS64512 Atlas Perimeter]`,
      structuredRows: [
        { field: 'Hops 1–2', value: '10.14.2.1 / 172.16.40.1', note: 'Local RFC 1918 (out of scope)' },
        { field: 'Hops 3–5', value: 'MetroISP → TransitCore → Upstream', note: 'ISP transit (out of scope)' },
        { field: 'Hop 6', value: '* * *', note: 'ICMP Time Exceeded filtered (NOT link failure)' },
        { field: 'Hop 7', value: targetIp, note: 'Authorized target reached (~23 ms)' },
      ],
      suggestedFinding: `Traceroute to ${targetIp} traverses 3 ISP transit hops and 1 ICMP-filtering perimeter hop (Hop 6) before reaching Atlas AS64512.`,
      suggestedInterpretation: 'Hop 6 indicates perimeter ICMP filtering while forwarding traffic normally; hops 1–5 are non-target transit infrastructure.',
      suggestedLimitations: 'Forward probe path only; routing may be asymmetric and does not reveal internal network segmentation.',
      defaultConfidence: 'High',
      defaultRelevance: 'Medium',
      defaultTags: ['network', 'traceroute', 'perimeter'],
      skillLinks: ['Tool familiarity', 'Troubleshooting'],
    };
  }

  // Public Info Correlation
  return {
    tool: 'Public Info Correlation',
    query: q || 'Atlas Meridian Systems',
    simulatedTimestamp: simTime,
    status: 'ok',
    summary: 'Cross-referenced corporate filings, vendor case studies, and scope exclusions.',
    rawTerminal: `$ correlate-public "${q || 'Atlas Meridian Systems'}"
[+] Confirmed Legal Entity: Atlas Meridian Systems, Inc. (HQ Austin, TX; Dublin, IE)
[+] Confirmed Domains: atlasmeridian.example, atlas-dev.example
[+] Confirmed Divestiture: NordData GmbH sold Nov 2024 -> EXCLUDE from scope!
[+] Confirmed Vendors (Corroborated): EdgeCDN (portal CNAME), MailGuard (MX/SPF + Case Study), CRMCloud (TXT verify)
[?] Medium-Confidence Tech Clues (Careers Board only): AWS EKS, Okta SSO, Terraform, Microsoft Sentinel
[!] Active Brand Threat: atlas-support-verify.example (4-day-old lookalike used in spoofed invoice sample)`,
    structuredRows: [
      { field: 'Confirmed Vendors', value: 'EdgeCDN, MailGuard, CRMCloud', note: 'Corroborated technically' },
      { field: 'Divested Entity', value: 'NordData GmbH (2024)', note: 'Exclude from scope' },
      { field: 'Unconfirmed Tech Clues', value: 'AWS EKS, Sentinel', note: 'Job posting only — Medium confidence' },
    ],
    suggestedFinding: 'Multi-source correlation confirmed Atlas legal entities, 3 technical SaaS/CDN vendors, and NordData divestiture scope exclusion.',
    suggestedInterpretation: 'Separates technically verified vendor dependencies from Medium-confidence job-board clues.',
    suggestedLimitations: 'Public records lag internal architectural changes.',
    defaultConfidence: 'High',
    defaultRelevance: 'High',
    defaultTags: ['correlation', 'fact-vs-assumption', 'scope'],
    skillLinks: ['Analysis', 'Evidence accuracy'],
  };
}
