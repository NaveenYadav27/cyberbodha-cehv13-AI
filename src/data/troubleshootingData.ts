export interface TroubleshootingScenario {
  id: string;
  code: string;
  title: string;
  category: string;
  symptom: string;
  evidenceLog: string;
  possibleCauses: { id: string; label: string; isPlausible: boolean }[];
  diagnosticTests: {
    id: string;
    label: string;
    resultOutput: string;
    isKeyTest: boolean;
  }[];
  resolutions: {
    id: string;
    label: string;
    isCorrect: boolean;
    feedback: string;
  }[];
  verificationOutput: string;
  progressiveHints: [string, string, string, string];
  lessonTakeaway: string;
}

export const TROUBLESHOOTING_SCENARIOS: TroubleshootingScenario[] = [
  {
    id: 'ts-01',
    code: 'TS-01',
    title: 'DNS Response Not Found (False "No Email" Conclusion)',
    category: 'DNS Footprinting',
    symptom:
      'A student runs `nslookup mail.atlasmeridian.example`, receives `NXDOMAIN`, and writes in their draft report: "Atlas Meridian has no email servers."',
    evidenceLog: `$ nslookup -type=A mail.atlasmeridian.example
Server:  192.0.2.53
** server can't find mail.atlasmeridian.example: NXDOMAIN`,
    possibleCauses: [
      { id: 'c1', label: 'Queried a guessed `mail.` A-record instead of the domain apex `MX` record', isPlausible: true },
      { id: 'c2', label: 'Organization uses a third-party cloud mail gateway referenced via MX', isPlausible: true },
      { id: 'c3', label: 'The entire internet DNS root zone is offline', isPlausible: false },
    ],
    diagnosticTests: [
      {
        id: 't1',
        label: 'Query apex domain MX records: `nslookup -type=MX atlasmeridian.example`',
        resultOutput: `atlasmeridian.example MX preference = 10, mail exchanger = mx1.mailguard.example\natlasmeridian.example MX preference = 20, mail exchanger = mx2.mailguard.example`,
        isKeyTest: true,
      },
      {
        id: 't2',
        label: 'Query apex TXT record for SPF policy',
        resultOutput: `"v=spf1 include:_spf.mailguard.example ip4:198.51.100.25 -all"`,
        isKeyTest: true,
      },
      {
        id: 't3',
        label: 'Ping localhost (127.0.0.1)',
        resultOutput: 'Reply from 127.0.0.1: bytes=32 time<1ms TTL=128 (Does not diagnose target MX routing)',
        isKeyTest: false,
      },
    ],
    resolutions: [
      {
        id: 'r1',
        label: 'Keep the "no email" finding because `mail.` returned NXDOMAIN.',
        isCorrect: false,
        feedback: 'Not quite—`mail.` is only a common naming convention, never required by SMTP/DNS standards.',
      },
      {
        id: 'r2',
        label: 'Update the finding using the authoritative apex `MX` & `TXT` records showing MailGuard managed gateways, and note that `mail.` has no A record.',
        isCorrect: true,
        feedback: 'Correct! Email delivery is governed by `MX` records on the apex domain, not a guessed `mail.` subdomain.',
      },
      {
        id: 'r3',
        label: 'Assume `mx1.mailguard.example` is owned exclusively by Atlas and add it to active port-scan scope.',
        isCorrect: false,
        feedback: 'Careful—`mailguard.example` is a shared third-party SaaS gateway outside Atlas active scope.',
      },
    ],
    verificationOutput: 'VERIFIED: Apex MX query confirmed 2 managed mail gateways; false "no email" claim corrected.',
    progressiveHints: [
      'Hint 1: Does DNS require an organization to name its mail server `mail.<domain>`?',
      'Hint 2: Which DNS record type specifically tells sending servers where to deliver email?',
      'Conceptual: `NXDOMAIN` on a guessed subdomain only proves that specific label does not exist—always query `MX` on the apex domain (`atlasmeridian.example`).',
      'Detailed Assist: Run Test 1 (`nslookup -type=MX atlasmeridian.example`), observe `mx1/mx2.mailguard.example`, then select the resolution that corrects the finding with apex MX & TXT evidence.',
    ],
    lessonTakeaway: 'Never conclude a service is absent from a single guessed hostname—query the canonical protocol record (`MX` for mail, `NS` for DNS).',
  },
  {
    id: 'ts-02',
    code: 'TS-02',
    title: 'Incorrect Interpretation of a DNS CNAME Record',
    category: 'DNS Footprinting',
    symptom:
      'An analyst resolves `portal.atlasmeridian.example` to `203.0.113.50` and schedules `203.0.113.50` for active scanning as an "Atlas on-prem web server."',
    evidenceLog: `portal.atlasmeridian.example. 600 IN CNAME atlas-portal.edgecdn.example.
atlas-portal.edgecdn.example. 60  IN A     203.0.113.50`,
    possibleCauses: [
      { id: 'c1', label: 'Analyst ignored the intermediate `CNAME` alias pointing to a third-party CDN', isPlausible: true },
      { id: 'c2', label: 'IP `203.0.113.50` belongs to EdgeCDN’s ASN, not Atlas Meridian’s CIDR', isPlausible: true },
      { id: 'c3', label: 'DNS TTL of 600 seconds corrupted the IP address', isPlausible: false },
    ],
    diagnosticTests: [
      {
        id: 't1',
        label: 'Run RIR IP WHOIS / ASN check on `203.0.113.50`',
        resultOutput: `CIDR: 203.0.113.0/24 | OriginAS: AS64520 | OrgName: EdgeCDN Global Corp (Shared Multi-Tenant CDN)`,
        isKeyTest: true,
      },
      {
        id: 't2',
        label: 'Compare against authorized CB-RECON-01 CIDR scope (`198.51.100.0/24`)',
        resultOutput: 'MISMATCH: 203.0.113.50 is OUTSIDE 198.51.100.0/24.',
        isKeyTest: true,
      },
    ],
    resolutions: [
      {
        id: 'r1',
        label: 'Remove `203.0.113.50` from direct Atlas infrastructure ownership, document `portal` as EdgeCDN-fronted via CNAME, and keep CDN IPs out of unauthorized scanning.',
        isCorrect: true,
        feedback: 'Exact analyst judgment! Recognizing CNAME delegation prevents scope violations against shared third-party CDNs.',
      },
      {
        id: 'r2',
        label: 'Keep `203.0.113.50` in the Atlas IP inventory because `portal.atlasmeridian.example` resolved to it.',
        isCorrect: false,
        feedback: 'Resolution alone does not prove IP ownership—always check CNAME chains and RIR ASN ownership.',
      },
    ],
    verificationOutput: 'VERIFIED: Third-party CDN IP excluded from Atlas-owned perimeter list; CNAME dependency accurately documented.',
    progressiveHints: [
      'Hint 1: Look at the first line of the DNS output—what record type appears before the `A` record?',
      'Hint 2: Who actually owns `203.0.113.50`? Run the ASN/WHOIS diagnostic test.',
      'Conceptual: A `CNAME` delegates resolution to another organization’s infrastructure (CDN/SaaS); always verify IP ownership via RIR WHOIS before adding an IP to target scope.',
      'Detailed Assist: Run both diagnostic tests to confirm AS64520 belongs to EdgeCDN (outside `198.51.100.0/24`), then choose the resolution excluding the CDN IP from Atlas ownership.',
    ],
    lessonTakeaway: 'Always trace CNAME chains and verify RIR ASN ownership before attributing an IP address to a client.',
  },
  {
    id: 'ts-03',
    code: 'TS-03',
    title: 'Inconsistent Source Information (Divested Subsidiary)',
    category: 'Internet Research',
    symptom:
      'A 2022 press release says Atlas Meridian acquired NordData GmbH, while a 2026 corporate filing says NordData was sold in late 2024. Another student wants to include `norddata.example` in today’s footprint scan.',
    evidenceLog: `Source A (Press Archive, 2022-05-11): "Atlas Meridian acquires NordData GmbH."
Source B (Annual Corporate Filing, 2026-04-15): "Divestiture of NordData GmbH completed Nov 30, 2024."`,
    possibleCauses: [
      { id: 'c1', label: 'Stale archival source (2022) contradicts newer authoritative filing (2026)', isPlausible: true },
      { id: 'c2', label: 'Failure to compare source dates and authority hierarchy', isPlausible: true },
      { id: 'c3', label: 'Both companies secretly merged back yesterday without telling regulators', isPlausible: false },
    ],
    diagnosticTests: [
      {
        id: 't1',
        label: 'Check current `norddata.example` WHOIS & NS records passively',
        resultOutput: `Domain: norddata.example | Registrar: EuroHost AG | NS: ns1.norddata-independent.example (No Atlas overlap)`,
        isKeyTest: true,
      },
      {
        id: 't2',
        label: 'Verify CB-RECON-01 Scope Authorization list',
        resultOutput: 'Authorized domains: atlasmeridian.example, atlas-dev.example ONLY. Divested subsidiaries explicitly prohibited.',
        isKeyTest: true,
      },
    ],
    resolutions: [
      {
        id: 'r1',
        label: 'Exclude `norddata.example` from scope, prioritize the 2026 corporate filing + current WHOIS, and document the historical divestiture note.',
        isCorrect: true,
        feedback: 'Well done! Resolving source conflicts by recency, authority, and scope rules prevents illegal testing of another company’s assets.',
      },
      {
        id: 'r2',
        label: 'Test `norddata.example` anyway so the report is more thorough.',
        isCorrect: false,
        feedback: 'Never test a divested third-party company—that is an unauthorized scope violation.',
      },
    ],
    verificationOutput: 'VERIFIED: Divested subsidiary excluded; source discrepancy transparently recorded in Evidence Limitations.',
    progressiveHints: [
      'Hint 1: Compare the dates AND source reliability of Source A vs. Source B.',
      'Hint 2: Check whether `norddata.example` appears in the authorized CB-RECON-01 scope list.',
      'Conceptual: Corporate M&A changes ownership quickly; always resolve conflicting OSINT using the most recent authoritative primary record and current passive infrastructure.',
      'Detailed Assist: Run both diagnostic tests, confirm NordData is independent and out-of-scope, then choose the exclusion resolution.',
    ],
    lessonTakeaway: 'When OSINT sources conflict, weigh publication date, source authority, technical corroboration, and written scope.',
  },
  {
    id: 'ts-04',
    code: 'TS-04',
    title: 'Missing Evidence Chain in Draft Finding',
    category: 'Evidence & Reporting',
    symptom:
      'Your peer’s draft report lists a "High Risk: Exposed Internal Admin Panel on staging" finding, but has no URL, no timestamp, no source, and no Evidence ID.',
    evidenceLog: `Draft Finding #3:
"Atlas Meridian has an exposed admin panel on staging that attackers can use."
Evidence Attached: NONE | Source: "I saw it earlier" | Confidence: 100%`,
    possibleCauses: [
      { id: 'c1', label: 'Raw observation was never captured with source, URL, and timestamp', isPlausible: true },
      { id: 'c2', label: 'Claim exaggerates "indexed staging login page" into "confirmed exploitable admin panel"', isPlausible: true },
      { id: 'c3', label: 'PDF export font was too small', isPlausible: false },
    ],
    diagnosticTests: [
      {
        id: 't1',
        label: 'Re-run passive search query `site:staging.atlasmeridian.example`',
        resultOutput: `Hit: https://staging.atlasmeridian.example/portal/login (Indexed 2026-11-19) — Partner QA Login Page`,
        isKeyTest: true,
      },
      {
        id: 't2',
        label: 'Check Evidence Portfolio for linked record',
        resultOutput: '0 linked Evidence IDs for Draft Finding #3.',
        isKeyTest: true,
      },
    ],
    resolutions: [
      {
        id: 'r1',
        label: 'Capture the verified search output as a timestamped Evidence ID, rewrite the claim accurately ("indexed pre-prod partner login"), and document cache-freshness limitations.',
        isCorrect: true,
        feedback: 'Spot on! Reproducible evidence + precise wording turns an unsubstantiated rumor into an actionable finding.',
      },
      {
        id: 'r2',
        label: 'Leave the finding as-is because the manager already knows what staging means.',
        isCorrect: false,
        feedback: 'Unverified findings without reproducible evidence fail audit review.',
      },
    ],
    verificationOutput: 'VERIFIED: Finding now cites exact URL, indexed date, Evidence ID, and calibrated scope limitation.',
    progressiveHints: [
      'Hint 1: If a manager asks "Where did you see this and when?", can the current draft answer?',
      'Hint 2: Compare the actual search result ("Partner QA Login") against the peer’s exaggerated phrasing.',
      'Conceptual: Every report claim must be reproducible—bound to an exact source, timestamp, Evidence ID, and measured wording.',
      'Detailed Assist: Run Test 1 to capture exact URL & index date, then choose the resolution that attaches Evidence ID and refines the wording.',
    ],
    lessonTakeaway: 'No evidence = no finding. Every claim must cite a reproducible source, timestamp, and calibrated confidence.',
  },
  {
    id: 'ts-05',
    code: 'TS-05',
    title: 'Invalid Search Query Syntax Returning Zero Results',
    category: 'Search Engine Intelligence',
    symptom:
      'Student searches `site: atlasmeridian.example filetype: pdf` expecting exposed PDFs, gets 0 relevant results, and assumes no PDFs are exposed.',
    evidenceLog: `Query: site: atlasmeridian.example filetype: pdf
Results returned: 0 exact domain matches`,
    possibleCauses: [
      { id: 'c1', label: 'Extra spaces after `site:` and `filetype:` broke search operator parsing', isPlausible: true },
      { id: 'c2', label: 'Zero results from a broken query were misread as proof of zero exposure', isPlausible: true },
      { id: 'c3', label: 'Search engines cannot index PDF files', isPlausible: false },
    ],
    diagnosticTests: [
      {
        id: 't1',
        label: 'Test corrected syntax without spaces: `site:atlasmeridian.example filetype:pdf`',
        resultOutput: `2 PDF matches found:\n1. docs.atlasmeridian.example/files/Atlas-Onboarding-Architecture-2025.pdf\n2. staging.atlasmeridian.example/exports/Q3-Vendor-Endpoints-Draft.pdf`,
        isKeyTest: true,
      },
      {
        id: 't2',
        label: 'Test broad baseline `site:atlasmeridian.example` to verify domain indexing',
        resultOutput: '8 indexed pages returned across www, docs, staging, portal, status.',
        isKeyTest: true,
      },
    ],
    resolutions: [
      {
        id: 'r1',
        label: 'Remove spaces after operator colons (`site:atlasmeridian.example filetype:pdf`), re-run the baseline check, and triage the 2 discovered PDFs.',
        isCorrect: true,
        feedback: 'Correct! Always sanity-check an unexpected "0 results" outcome with a baseline query.',
      },
      {
        id: 'r2',
        label: 'Report "Zero PDFs indexed" because the first query returned 0 results.',
        isCorrect: false,
        feedback: 'Absence of evidence from a malformed query is NOT evidence of absence.',
      },
    ],
    verificationOutput: 'VERIFIED: Corrected operator syntax surfaced 2 indexed PDFs including an internal draft.',
    progressiveHints: [
      'Hint 1: Inspect the characters right after `site:` and `filetype:` in the failing query.',
      'Hint 2: Run a broad baseline query (`site:atlasmeridian.example`) to confirm the domain is indexed at all.',
      'Conceptual: Search operators require immediate attachment (`operator:value` with no space). Always validate a zero-result query against a simpler baseline.',
      'Detailed Assist: Run Tests 1 & 2, verify 2 PDFs appear once spaces are removed, and select the syntax-correction resolution.',
    ],
    lessonTakeaway: 'When a query returns zero results, check syntax and run a known-good baseline before concluding nothing exists.',
  },
  {
    id: 'ts-06',
    code: 'TS-06',
    title: 'Route Output With Unexpected `* * *` Hops',
    category: 'Network Footprinting',
    symptom:
      'Traceroute to `198.51.100.14` displays `* * *` at Hop 6, and a student reports "Routing failure / packet loss at Hop 6; website unreachable."',
    evidenceLog: `5   19 ms  20 ms  19 ms  203.0.113.5   [AS64509 Upstream]
6     *      *      *    Request timed out
7   23 ms  22 ms  24 ms  198.51.100.14 [www.atlasmeridian.example]`,
    possibleCauses: [
      { id: 'c1', label: 'Hop 6 firewall/router drops or rate-limits ICMP Time Exceeded replies while forwarding traffic', isPlausible: true },
      { id: 'c2', label: 'Student stopped reading at Hop 6 and ignored healthy 23ms replies at Hop 7', isPlausible: true },
      { id: 'c3', label: 'A broken fiber cable at Hop 6 somehow teleported packets to Hop 7', isPlausible: false },
    ],
    diagnosticTests: [
      {
        id: 't1',
        label: 'Examine Hop 7 latency and packet loss',
        resultOutput: 'Hop 7 (198.51.100.14): 3/3 probes answered cleanly (23ms, 22ms, 24ms) — 0% destination loss.',
        isKeyTest: true,
      },
      {
        id: 't2',
        label: 'Check simulated TCP 443 reachability check to `www.atlasmeridian.example`',
        resultOutput: 'TLS handshake succeeded on TCP/443 (200 OK). Perimeter permits HTTPS while suppressing intermediate ICMP.',
        isKeyTest: true,
      },
    ],
    resolutions: [
      {
        id: 'r1',
        label: 'Correct the note: Hop 6 is an ICMP-filtering perimeter device forwarding traffic normally (verified by healthy Hop 7 replies).',
        isCorrect: true,
        feedback: 'Exactly right! Intermediate `* * *` followed by healthy downstream hops indicates ICMP suppression, not an outage.',
      },
      {
        id: 'r2',
        label: 'Escalate a P1 network outage at Hop 6.',
        isCorrect: false,
        feedback: 'Hop 7 responded in 23ms with 0% loss—there is no outage.',
      },
    ],
    verificationOutput: 'VERIFIED: Perimeter ICMP filtering accurately distinguished from network failure.',
    progressiveHints: [
      'Hint 1: Look at Hop 7 right below the asterisks—did packets reach the destination?',
      'Hint 2: Why would a perimeter security device forward traffic yet refuse to send `ICMP Time Exceeded` replies?',
      'Conceptual: Firewalls and hardened routers routinely suppress ICMP Time Exceeded to reduce topology disclosure; always inspect subsequent hops before diagnosing packet loss.',
      'Detailed Assist: Run Tests 1 & 2 to confirm 0% destination loss, then select the ICMP-filtering resolution.',
    ],
    lessonTakeaway: 'Intermediate `* * *` in traceroute means silent ICMP filtering—not packet loss—whenever subsequent hops reply cleanly.',
  },
  {
    id: 'ts-07',
    code: 'TS-07',
    title: 'Email Authentication Ambiguity (SPF Fail on Forwarded Mail)',
    category: 'Email Footprinting',
    symptom:
      'SOC trainee sees `spf=softfail` in an email header and immediately blocks `atlasmeridian.example` as a spoofed domain.',
    evidenceLog: `Authentication-Results: mx1.partner-client.example;
  spf=softfail (relay 192.0.2.77 alumni-forwarder.example)
  dkim=pass header.d=atlasmeridian.example header.s=mg2026
  dmarc=pass (p=QUARANTINE) header.from=atlasmeridian.example`,
    possibleCauses: [
      { id: 'c1', label: 'Benign email forwarding changed the connecting IP, breaking IP-based SPF while DKIM survived', isPlausible: true },
      { id: 'c2', label: 'Trainee looked only at `spf=` and ignored `dkim=pass` and `dmarc=pass`', isPlausible: true },
      { id: 'c3', label: 'DKIM signatures automatically fail whenever SPF softfails', isPlausible: false },
    ],
    diagnosticTests: [
      {
        id: 't1',
        label: 'Inspect `Received:` chain bottom-to-top for intermediate forwarders',
        resultOutput: 'Origin: 198.51.100.25 (Atlas authorized SPF IP) → Forwarded by: 192.0.2.77 (alumni-forwarder.example) → Delivered.',
        isKeyTest: true,
      },
      {
        id: 't2',
        label: 'Verify DKIM alignment against visible `From:` domain',
        resultOutput: 'DKIM `header.d=atlasmeridian.example` matches `From: notices@atlasmeridian.example` → Aligned PASS.',
        isKeyTest: true,
      },
    ],
    resolutions: [
      {
        id: 'r1',
        label: 'Classify as likely legitimate forwarded mail (SPF broken by forwarding relay, authenticated by aligned DKIM + DMARC pass) and do NOT block Atlas.',
        isCorrect: true,
        feedback: 'Great triage! Understanding why SPF breaks on forwarding—and how DKIM preserves trust—prevents costly false-positive blocks.',
      },
      {
        id: 'r2',
        label: 'Block `atlasmeridian.example` because any SPF non-pass is guaranteed phishing.',
        isCorrect: false,
        feedback: 'Blocking a legitimate partner domain over forwarding-induced SPF softfail causes business disruption.',
      },
    ],
    verificationOutput: 'VERIFIED: Benign forwarding pattern confirmed; false-positive domain block prevented.',
    progressiveHints: [
      'Hint 1: Check ALL three verdicts in `Authentication-Results`—not just SPF.',
      'Hint 2: What happens to SPF when an email is forwarded through a mailing list or alumni relay?',
      'Conceptual: SPF checks the immediate connecting IP, which breaks during forwarding; DKIM travels cryptographically with the message and satisfies DMARC when aligned.',
      'Detailed Assist: Run Tests 1 & 2 to see the legitimate origin IP `198.51.100.25` and aligned DKIM pass, then select the forwarded-mail resolution.',
    ],
    lessonTakeaway: 'Evaluate SPF, DKIM, DMARC, and the `Received:` chain together—never alert on SPF alone.',
  },
  {
    id: 'ts-08',
    code: 'TS-08',
    title: 'AI Research Output Contains Fabricated Findings',
    category: 'AI-Assisted Footprinting',
    symptom:
      'An AI assistant summarizes Atlas Meridian recon and adds: "Confirmed exposed FTP at `ftp.atlasmeridian.example` (198.51.100.99) and DMARC `p=reject`."',
    evidenceLog: `AI Assistant Draft:
"- Exposed FTP server: ftp.atlasmeridian.example (198.51.100.99)
 - Strong email policy: DMARC p=reject on all subdomains"`,
    possibleCauses: [
      { id: 'c1', label: 'Ungrounded LLM hallucinated plausible-sounding hostnames, IPs, and policies', isPlausible: true },
      { id: 'c2', label: 'Analyst skipped the Evidence-Diff Verification Gate before copying AI text', isPlausible: true },
      { id: 'c3', label: 'AI secretly ran an unauthorized live port scan in the background', isPlausible: false },
    ],
    diagnosticTests: [
      {
        id: 't1',
        label: 'Verify `ftp.atlasmeridian.example` in authoritative DNS',
        resultOutput: '** server can’t find ftp.atlasmeridian.example: NXDOMAIN',
        isKeyTest: true,
      },
      {
        id: 't2',
        label: 'Verify `_dmarc.atlasmeridian.example` TXT record',
        resultOutput: '"v=DMARC1; p=quarantine; sp=none; pct=100; rua=mailto:dmarc-agg@atlasmeridian.example"',
        isKeyTest: true,
      },
    ],
    resolutions: [
      {
        id: 'r1',
        label: 'Reject both fabricated AI claims, substitute verified primary DNS records (`NXDOMAIN` for FTP; `p=quarantine; sp=none` for DMARC), and constrain future prompts to supplied evidence.',
        isCorrect: true,
        feedback: 'Excellent verification discipline! Catching hallucinations protects both your credibility and your client’s security decisions.',
      },
      {
        id: 'r2',
        label: 'Keep the AI summary because it sounds professional and well-written.',
        isCorrect: false,
        feedback: 'Fluency is not accuracy—both statements directly contradict primary evidence.',
      },
    ],
    verificationOutput: 'VERIFIED: Hallucinated FTP host removed and actual DMARC sp=none exposure properly restored.',
    progressiveHints: [
      'Hint 1: Can you verify `ftp.atlasmeridian.example` and `_dmarc.atlasmeridian.example` directly with primary DNS tests?',
      'Hint 2: Compare what the AI claimed about DMARC (`p=reject`) against what `_dmarc` actually publishes.',
      'Conceptual: LLMs optimize for fluent text, not ground-truth network state. Every IP, hostname, and policy must pass a primary-evidence verification gate.',
      'Detailed Assist: Run Tests 1 & 2, observe both contradictions, and select the resolution rejecting both fabricated claims.',
    ],
    lessonTakeaway: 'Treat every AI output as an untrusted draft until verified line-by-line against primary tool evidence.',
  },
  {
    id: 'ts-09',
    code: 'TS-09',
    title: 'Unsupported Organizational Attribution (Lookalike & Username Trap)',
    category: 'People OSINT & WHOIS',
    symptom:
      'Student attributes `atlas-support-verify.example` and personal forum handle `mthorne91` to Atlas Meridian because the names look similar.',
    evidenceLog: `Item 1: atlas-support-verify.example (Created 4 days ago, QuickBudget Domains, unrelated NS)
Item 2: Forum handle "mthorne91" (Seattle photography forum, zero Atlas mentions)`,
    possibleCauses: [
      { id: 'c1', label: 'Name/keyword similarity mistaken for verified ownership or identity', isPlausible: true },
      { id: 'c2', label: 'Lack of multi-source corroboration before attribution', isPlausible: true },
      { id: 'c3', label: 'WHOIS privacy redaction forces analysts to guess ownership', isPlausible: false },
    ],
    diagnosticTests: [
      {
        id: 't1',
        label: 'Compare `atlas-support-verify.example` registrar, age & NS against `atlasmeridian.example`',
        resultOutput: 'ALL 3 MISMATCH: 4 days old vs. 8 years old; different registrar; unrelated fastpark NS.',
        isKeyTest: true,
      },
      {
        id: 't2',
        label: 'Check `mthorne91` for any corroborating corporate employer/location overlap',
        resultOutput: '0 corroborating signals found. Non-business personal hobby forum.',
        isKeyTest: true,
      },
    ],
    resolutions: [
      {
        id: 'r1',
        label: 'Reclassify `atlas-support-verify.example` as an external suspected lookalike/impersonation threat (NOT an Atlas asset), and exclude `mthorne91` completely as unverified & out-of-scope.',
        isCorrect: true,
        feedback: 'Textbook OSINT hygiene! Never confuse name similarity with proof of ownership or identity.',
      },
      {
        id: 'r2',
        label: 'Keep both attributed to Atlas with "Medium confidence" just in case.',
        isCorrect: false,
        feedback: 'Attributing unrelated private individuals or hostile lookalikes to the client degrades report integrity and ethics.',
      },
    ],
    verificationOutput: 'VERIFIED: False attributions eliminated; lookalike moved to Brand Protection threat category.',
    progressiveHints: [
      'Hint 1: Does containing the word "atlas" in a domain name prove Atlas Meridian owns it?',
      'Hint 2: What two independent checks disprove both attributions?',
      'Conceptual: Attribution requires independent corroborating infrastructure or verified corporate identifiers—never bare string similarity.',
      'Detailed Assist: Run Tests 1 & 2, confirm zero corroboration, then select the reclassification & exclusion resolution.',
    ],
    lessonTakeaway: 'String similarity is a lead, never proof. Corroborate ownership and respect ethical boundaries.',
  },
  {
    id: 'ts-10',
    code: 'TS-10',
    title: 'Tool Output Does Not Prove the Suspected Conclusion',
    category: 'Analytical Rigor',
    symptom:
      'Passive HTTP header check on `staging.atlasmeridian.example` shows `X-Powered-By: Express`. Student drafts: "Critical RCE Vulnerability Confirmed on Staging Server."',
    evidenceLog: `HTTP/1.1 200 OK
Host: staging.atlasmeridian.example
X-Powered-By: Express
Content-Type: text/html; charset=utf-8`,
    possibleCauses: [
      { id: 'c1', label: 'Over-extrapolating a technology banner into a confirmed Remote Code Execution claim', isPlausible: true },
      { id: 'c2', label: 'Confusing Reconnaissance/Footprinting evidence with Vulnerability Exploitation proof', isPlausible: true },
      { id: 'c3', label: 'Express framework headers always indicate active compromise', isPlausible: false },
    ],
    diagnosticTests: [
      {
        id: 't1',
        label: 'Check whether the header discloses a specific vulnerable version or CVE',
        resultOutput: 'Header displays "Express" with NO version number and NO proof of vulnerability.',
        isKeyTest: true,
      },
      {
        id: 't2',
        label: 'Review Module 02 Footprinting Scope Boundaries',
        resultOutput: 'Module 02 authorizes footprinting/exposure observation only—NOT exploitation.',
        isKeyTest: true,
      },
    ],
    resolutions: [
      {
        id: 'r1',
        label: 'Reframe finding accurately as "Low/Informational Technology Disclosure (`X-Powered-By: Express`) on publicly indexed staging host" and recommend header removal + restricting staging access.',
        isCorrect: true,
        feedback: 'Sharp analytical rigor! Report exactly what the evidence supports—never inflate banners into fake critical vulnerabilities.',
      },
      {
        id: 'r2',
        label: 'Keep "Critical RCE" so leadership takes the report seriously.',
        isCorrect: false,
        feedback: 'Inflating severity destroys analyst credibility during engineering review.',
      },
    ],
    verificationOutput: 'VERIFIED: Severity and wording calibrated strictly to observed header evidence.',
    progressiveHints: [
      'Hint 1: Does `X-Powered-By: Express` even tell you the version number, let alone prove RCE?',
      'Hint 2: What DOES that header actually prove?',
      'Conceptual: Footprinting identifies technology exposure and missing hardening—it does NOT prove exploitability.',
      'Detailed Assist: Run Tests 1 & 2, confirm no version/CVE was observed, then select the calibrated reframing resolution.',
    ],
    lessonTakeaway: 'Never claim more than your evidence proves. Calibrated, defensible findings build lasting trust.',
  },
];
