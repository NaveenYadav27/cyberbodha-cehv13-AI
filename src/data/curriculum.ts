import { CurriculumNode, TopicSevenStage } from '../types/app';

/**
 * OFFICIAL SYLLABUS INTEGRITY NOTICE:
 * No official EC-Council CEH v13 Module 02 courseware TOC document was present
 * in the workspace at build time (only third-party IP-Specialist hands-on lab
 * documents were present in CEHv13---Hands-on-Labs/).
 *
 * Therefore, this default curriculum tree is explicitly marked as
 * `cyberbodha_supplementary` and does NOT claim to be the official EC-Council
 * Module 02 TOC. Instructors can import the canonical official TOC JSON or
 * Markdown hierarchy directly via the Mindmap / Source Panel importer.
 */

export const OFFICIAL_SYLLABUS_PENDING_NOTE =
  'Official EC-Council CEH v13 Module 02 source syllabus is not bundled in this workspace. All default curriculum nodes and labs below are CyberBodha Supplementary materials aligned to reconnaissance fundamentals. Use "Import Official TOC" to load your authorized EC-Council Module 02 syllabus verbatim.';

function buildSevenStage(cfg: {
  what: string;
  why: string;
  problemSolved: string;
  whereUsed: string;
  prerequisites: string[];
  terminology: { term: string; definition: string }[];
  objective: string;
  simple: string;
  technical: string;
  realWorldExample: string;
  analogy: string;
  diagramCaption: string;
  diagramNodes: { id: string; label: string; sub: string; detail: string }[];
  diagramEdges: { from: string; to: string; label: string }[];
  relatedConcept: string;
  comparisonRows: { dimension: string; current: string; related: string }[];
  alternativeTeaching: string;
  misconceptions: { myth: string; reality: string }[];
  guidedActivity: string;
  steps: string[];
  linkedLabId?: string;
  miniPrompt: string;
  miniOptions: string[];
  miniCorrect: number;
  miniExplain: string;
  troubleSymptom: string;
  troubleSnippet: string;
  troubleScenarioId: string;
  troubleQuestion: string;
  troubleOptions: string[];
  troubleCorrect: number;
  troubleHint: string;
  advancedConcept: string;
  additionalTools: string[];
  harderScenario: string;
  crossModuleDependency: string;
  industryApplication: string;
  advancedChallenge: string;
  requiredArtifact: string;
  verificationPrompt: string;
  rubricPoints: string[];
  roles: string[];
  workplaceTasks: string[];
  interviewQuestions: { question: string; strongAnswerTip: string }[];
  resumeEvidenceExample: string;
  jobSkills: string[];
  careerProgression: string;
}): TopicSevenStage {
  return {
    learn: {
      what: cfg.what,
      why: cfg.why,
      problemSolved: cfg.problemSolved,
      whereUsed: cfg.whereUsed,
      prerequisites: cfg.prerequisites,
      terminology: cfg.terminology,
      objective: cfg.objective,
    },
    understand: {
      simple: cfg.simple,
      technical: cfg.technical,
      realWorldExample: cfg.realWorldExample,
      analogy: cfg.analogy,
      diagramCaption: cfg.diagramCaption,
      diagramNodes: cfg.diagramNodes,
      diagramEdges: cfg.diagramEdges,
      comparison: {
        relatedConcept: cfg.relatedConcept,
        rows: cfg.comparisonRows,
      },
      alternativeTeaching: cfg.alternativeTeaching,
      misconceptions: cfg.misconceptions,
    },
    perform: {
      guidedActivity: cfg.guidedActivity,
      steps: cfg.steps,
      linkedLabId: cfg.linkedLabId,
      miniChallenge: {
        prompt: cfg.miniPrompt,
        options: cfg.miniOptions,
        correctIndex: cfg.miniCorrect,
        explanation: cfg.miniExplain,
      },
    },
    troubleshoot: {
      symptom: cfg.troubleSymptom,
      evidenceSnippet: cfg.troubleSnippet,
      linkedScenarioId: cfg.troubleScenarioId,
      diagnosticQuestion: cfg.troubleQuestion,
      options: cfg.troubleOptions,
      correctIndex: cfg.troubleCorrect,
      hint: cfg.troubleHint,
    },
    upskill: {
      advancedConcept: cfg.advancedConcept,
      additionalTools: cfg.additionalTools,
      harderScenario: cfg.harderScenario,
      crossModuleDependency: cfg.crossModuleDependency,
      industryApplication: cfg.industryApplication,
      advancedChallenge: cfg.advancedChallenge,
    },
    prove: {
      requiredArtifact: cfg.requiredArtifact,
      verificationPrompt: cfg.verificationPrompt,
      rubricPoints: cfg.rubricPoints,
    },
    employ: {
      roles: cfg.roles,
      workplaceTasks: cfg.workplaceTasks,
      interviewQuestions: cfg.interviewQuestions,
      resumeEvidenceExample: cfg.resumeEvidenceExample,
      jobSkills: cfg.jobSkills,
      careerProgression: cfg.careerProgression,
    },
  };
}

export const SUPPLEMENTARY_CURRICULUM_NODES: CurriculumNode[] = [
  {
    id: 'm02-root',
    code: 'M02',
    title: 'Footprinting & Reconnaissance (CyberBodha Map)',
    parentId: null,
    order: 0,
    provenance: 'cyberbodha_supplementary',
    summary:
      'Structured CyberBodha supplementary learning map for authorized external intelligence collection, analysis, verification, and reporting.',
    prerequisites: ['Basic TCP/IP & HTTP awareness', 'Written authorization & ethical scope rules'],
    relatedIds: ['m02-foundations', 'm02-methodology'],
    linkedConceptId: 'recon-workflow',
  },
  {
    id: 'm02-foundations',
    code: 'M02.1',
    title: 'Footprinting Foundations & Scope Discipline',
    parentId: 'm02-root',
    order: 1,
    provenance: 'cyberbodha_supplementary',
    summary:
      'Distinguish passive vs. active reconnaissance, define legal authorization boundaries, and map what external footprints reveal.',
    prerequisites: ['Basic networking concepts'],
    relatedIds: ['m02-methodology', 'm02-search-intel'],
    linkedLabId: 'lab-08',
    linkedConceptId: 'recon-workflow',
    sevenStage: buildSevenStage({
      what: 'Footprinting is the systematic collection of publicly accessible and authorized technical, organizational, and operational information about a target prior to deeper security testing.',
      why: 'Defenders cannot protect assets they do not know exist, and ethical testers cannot plan accurate assessments without mapping the external attack surface first.',
      problemSolved: 'Eliminates blind guessing during security assessments by building a verified inventory of domains, infrastructure, services, and public exposures.',
      whereUsed: 'External Attack Surface Management (EASM), pre-engagement penetration testing, SOC threat intelligence, and mergers/acquisitions security due diligence.',
      prerequisites: ['Basic internet addressing (IP/DNS)', 'Rules of Engagement (RoE) fundamentals'],
      terminology: [
        { term: 'Passive Footprinting', definition: 'Gathering information from public sources without directly interacting with the target infrastructure.' },
        { term: 'Active Footprinting', definition: 'Directly querying or interacting with target systems (e.g., direct DNS queries, HTTP requests, route probes) within authorized scope.' },
        { term: 'Attack Surface', definition: 'The sum of all externally reachable assets, services, domains, and exposed metadata.' },
        { term: 'Scope Boundary', definition: 'Written definition of which domains, IP ranges, and techniques are permitted or explicitly prohibited.' },
      ],
      objective: 'Differentiate passive vs. active reconnaissance, verify written scope before collection, and classify findings with confidence ratings.',
      simple: 'Think of footprinting like checking a building’s public directory, street map, and mailroom address before conducting an authorized fire-safety inspection—without opening locked doors.',
      technical: 'Footprinting correlates multi-source telemetry (search indexes, RDAP/WHOIS registries, authoritative DNS zones, BGP/AS routing, SMTP headers, and public corporate disclosures) into a verifiable asset graph while respecting Rules of Engagement.',
      realWorldExample: 'Before an authorized quarterly external review of Atlas Meridian Systems, an analyst confirms only `atlasmeridian.example` and `198.51.100.0/24` are in scope, avoiding third-party SaaS vendors hosted outside the client boundary.',
      analogy: 'A surveyor mapping property boundaries and public utility lines from county records before any construction begins.',
      diagramCaption: 'Authorized Footprinting Control Loop — Scope governs Passive/Active collection before Correlation.',
      diagramNodes: [
        { id: 'n1', label: '1. Written Scope', sub: 'RoE & Boundaries', detail: 'Verify permitted domains, IPs, and disallowed actions before sending a single query.' },
        { id: 'n2', label: '2. Passive Collection', sub: 'Third-party & Public', detail: 'Search engines, public registries, filings, job posts—no direct target touch.' },
        { id: 'n3', label: '3. Active Verification', sub: 'Authorized Queries', detail: 'Direct DNS queries, route traces, or header checks strictly inside scope.' },
        { id: 'n4', label: '4. Correlated Evidence', sub: 'Fact vs. Assumption', detail: 'Tag every observation with source, timestamp, confidence, and limitations.' },
      ],
      diagramEdges: [
        { from: 'n1', to: 'n2', label: 'Permits' },
        { from: 'n2', to: 'n3', label: 'Guides' },
        { from: 'n3', to: 'n4', label: 'Validates' },
      ],
      relatedConcept: 'Network Scanning (Module 03)',
      comparisonRows: [
        { dimension: 'Primary Goal', current: 'Discover external footprint, domains, context & asset inventory', related: 'Probe live hosts, open ports, and service versions directly' },
        { dimension: 'Target Interaction', current: 'Mostly passive; minimal authorized active lookups', related: 'Directly active packet probing against target hosts' },
        { dimension: 'Noise / Detectability', current: 'Very low (passive leaves zero logs on target)', related: 'Moderate to high (triggers IDS/firewall alerts)' },
      ],
      alternativeTeaching: 'Ask three analyst questions in order: (1) Am I legally allowed to look at this? (2) What is already public about this asset? (3) Can two independent sources confirm it before I write it in a report?',
      misconceptions: [
        { myth: 'Because data is public on Google, anything I do with it is unrestricted.', reality: 'Scope, privacy laws, terms of service, and employer RoE still restrict collection and prohibit targeting private individuals.' },
        { myth: 'More raw data means better reconnaissance.', reality: 'Unverified dumps create noise; high-value recon separates confirmed facts from assumptions.' },
      ],
      guidedActivity: 'Review the CB-RECON-01 Scope Authorization sheet and classify 4 actions as Passive In-Scope, Active In-Scope, or Out-of-Scope.',
      steps: [
        'Inspect the authorized target domain (`atlasmeridian.example`) and CIDR (`198.51.100.0/24`).',
        'Identify explicitly prohibited targets (e.g., personal employee accounts, exploitation).',
        'Log a scoped collection plan in the Recon Workspace.',
      ],
      linkedLabId: 'lab-08',
      miniPrompt: 'A client authorizes footprinting on `atlasmeridian.example` only. You discover a link to a third-party payroll SaaS domain (`payroll-vendor.example`). What should you do?',
      miniOptions: [
        'Immediately run active DNS and route probes against `payroll-vendor.example`.',
        'Note the third-party vendor relationship as a passive observation, but do NOT actively probe `payroll-vendor.example` without written authorization.',
        'Ignore it completely and delete it from your notes.',
        'Attempt to find employee login credentials on the payroll portal.',
      ],
      miniCorrect: 1,
      miniExplain: 'Third-party vendor domains are out-of-scope for active testing unless explicitly authorized, though noting the public vendor dependency passively is valid context.',
      troubleSymptom: 'Analyst report includes findings for a cloud CDN IP not owned by the client.',
      troubleSnippet: 'Finding: "Target owns 203.0.113.50 because web traffic resolves there." (ASN belongs to EdgeCloud CDN)',
      troubleScenarioId: 'ts-09',
      troubleQuestion: 'What core footprinting error caused this inaccurate report claim?',
      troubleOptions: [
        'Using HTTPS instead of HTTP',
        'Confusing shared CDN/hosting infrastructure ownership with direct client asset ownership',
        'Running a passive query before an active query',
        'Recording timestamps in UTC',
      ],
      troubleCorrect: 1,
      troubleHint: 'Check who actually owns the IP block (ASN / WHOIS) before attributing an IP directly to the target organization.',
      advancedConcept: 'Continuous External Attack Surface Management (EASM) & Asset Graph Governance',
      additionalTools: ['OWASP Amass (concept)', 'Certificate Transparency Logs (crt.sh)', 'BGP/ASN Registries'],
      harderScenario: 'A multinational enterprise operates 14 acquired subsidiaries with legacy domains not listed in their internal CMDB.',
      crossModuleDependency: 'Feeds verified target scopes directly into Module 03 (Scanning Networks) and Module 04 (Enumeration).',
      industryApplication: 'SOC and EASM teams continuously monitor newly exposed subdomains and expired certificates to prevent shadow-IT compromise.',
      advancedChallenge: 'Design a 5-point verification rubric that prevents false-positive subsidiary attribution during M&A recon.',
      requiredArtifact: 'A written Scope Verification & Collection Plan confirming boundaries for Atlas Meridian Systems.',
      verificationPrompt: 'Summarize in 2–4 sentences how you separate passive observations from active verification and why scope boundaries matter.',
      rubricPoints: [
        'Explicitly distinguishes passive vs. active methods',
        'States what is in-scope vs. prohibited',
        'Explains how assumptions are separated from verified facts',
      ],
      roles: ['SOC Analyst L1', 'Junior Security Analyst', 'Threat Intelligence Trainee'],
      workplaceTasks: ['Validating external asset inventories', 'Reviewing scope sheets before vulnerability scans', 'Triaging shadow-IT alerts'],
      interviewQuestions: [
        { question: 'What is the practical difference between passive and active footprinting?', strongAnswerTip: 'Explain target interaction, log visibility, concrete examples (WHOIS/search vs. direct DNS/traceroute), and scope requirements.' },
        { question: 'How do you handle discovering an out-of-scope third-party domain during recon?', strongAnswerTip: 'Stop active probing immediately, document the passive dependency, and escalate to the engagement lead if scope clarification is needed.' },
      ],
      resumeEvidenceExample: 'Executed scoped passive and active external footprinting review for simulated enterprise target, cataloging verified assets and scope boundaries.',
      jobSkills: ['Attack Surface Mapping', 'Rules of Engagement Compliance', 'Evidence Documentation', 'OSINT Triage'],
      careerProgression: 'Footprinting foundations lead into EASM Operations, Threat Intelligence Analysis, and Junior Penetration Testing (with additional scanning & exploitation competencies).',
    }),
  },
  {
    id: 'm02-search-intel',
    code: 'M02.2',
    title: 'Search Engine Intelligence & Advanced Operators',
    parentId: 'm02-root',
    order: 2,
    provenance: 'cyberbodha_supplementary',
    summary:
      'Use structured search operators to discover indexed pages, exposed documents, staging portals, and metadata without touching target servers.',
    prerequisites: ['m02-foundations'],
    relatedIds: ['m02-web-research', 'm02-ai-footprinting'],
    linkedLabId: 'lab-01',
    linkedConceptId: 'search-operators',
    sevenStage: buildSevenStage({
      what: 'Search Engine Intelligence uses specialized query syntax (operators like `site:`, `filetype:`, `intitle:`, `inurl:`, `-`) to filter public search indexes for high-signal security exposures.',
      why: 'Search engines routinely index misconfigured portals, forgotten PDFs, staging subdomains, and error pages that organizations did not realize were publicly accessible.',
      problemSolved: 'Turns billions of noisy web pages into targeted, reproducible queries that surface unintentional public exposure.',
      whereUsed: 'Defensive exposure audits, data-leak monitoring, bug bounty reconnaissance, and authorized external reviews.',
      prerequisites: ['URL anatomy (protocol, host, path, extension)', 'Boolean logic (AND, OR, NOT)'],
      terminology: [
        { term: 'site:', definition: 'Restricts results to a specific domain or subdomain (e.g., `site:atlasmeridian.example`).' },
        { term: 'filetype:', definition: 'Filters indexed files by extension such as `pdf`, `xlsx`, `docx`, or `txt`.' },
        { term: 'intitle: / inurl:', definition: 'Matches keywords inside the HTML page title or the URL path.' },
        { term: 'Exclusion (-)', definition: 'Removes noisy subdomains or terms (e.g., `-site:www.atlasmeridian.example`).' },
      ],
      objective: 'Construct multi-operator queries, filter noise, validate result authenticity, and classify exposed assets.',
      simple: 'Instead of walking through an entire library shelf by shelf, search operators let you ask the librarian: "Show me only PDF manuals published by Atlas that have the word login in the title."',
      technical: 'Search engines maintain inverted indexes over crawled HTML titles, URLs, MIME types, and text tokens. Combining `site:` scoping with `filetype:`, `inurl:`, and negation operators narrows recall to sensitive public assets passively.',
      realWorldExample: 'Running `site:atlasmeridian.example -site:www.atlasmeridian.example` reveals `staging.atlasmeridian.example` and `status.atlasmeridian.example` without sending a single packet to Atlas servers.',
      analogy: 'Using structured SQL `WHERE` filters on a giant public catalog instead of reading every row manually.',
      diagramCaption: 'Structured Search Query Pipeline — Scoping, Filtering, Noise Exclusion, and Evidence Validation.',
      diagramNodes: [
        { id: 's1', label: 'Scope Filter', sub: 'site:target.example', detail: 'Locks search results strictly to the authorized target domain.' },
        { id: 's2', label: 'Signal Operator', sub: 'filetype: / intitle:', detail: 'Targets high-value artifacts like portals, docs, or config exposures.' },
        { id: 's3', label: 'Noise Reduction', sub: '-site:www -blog', detail: 'Strips marketing pages to uncover forgotten subdomains and files.' },
        { id: 's4', label: 'Triage & Validate', sub: 'Classify Exposure', detail: 'Confirm whether the indexed page is live, stale cache, or genuinely sensitive.' },
      ],
      diagramEdges: [
        { from: 's1', to: 's2', label: 'Narrows' },
        { from: 's2', to: 's3', label: 'Refines' },
        { from: 's3', to: 's4', label: 'Produces' },
      ],
      relatedConcept: 'Direct Website Crawling / Spidering',
      comparisonRows: [
        { dimension: 'Target Contact', current: 'Passive — queries search engine cache only', related: 'Active — sends HTTP requests directly to target web server' },
        { dimension: 'Freshness', current: 'May include stale/deleted pages from cache', related: 'Shows current live server state' },
        { dimension: 'Coverage', current: 'Limited to publicly indexed pages', related: 'Can discover unindexed linked paths' },
      ],
      alternativeTeaching: 'Build queries like a funnel: start wide (`site:domain`), add one artifact filter (`filetype:pdf` or `inurl:admin`), then subtract noise (`-www`) until fewer than 20 high-value results remain.',
      misconceptions: [
        { myth: 'If a file appears in search results, it is definitely still live on the server.', reality: 'Search indexes lag behind deletions; cached snippets must be marked as "indexed" until validated within scope.' },
        { myth: 'Putting `robots.txt` hides sensitive files securely.', reality: '`robots.txt` is a public crawl hint—never an access control—and often reveals sensitive paths.' },
      ],
      guidedActivity: 'Execute structured operator queries in Lab 01 against the simulated Atlas Meridian search index.',
      steps: [
        'Run a domain-scoped query using `site:atlasmeridian.example`.',
        'Exclude the primary marketing host using `-site:www.atlasmeridian.example`.',
        'Search for exposed PDFs (`filetype:pdf`) and admin/portal URLs (`inurl:portal`).',
        'Capture verified findings with limitations into your Evidence Portfolio.',
      ],
      linkedLabId: 'lab-01',
      miniPrompt: 'Which query best isolates non-marketing subdomains of `atlasmeridian.example` that expose PDF documents?',
      miniOptions: [
        'atlasmeridian pdf',
        'site:atlasmeridian.example -site:www.atlasmeridian.example filetype:pdf',
        'inurl:pdf allintitle:www.atlasmeridian.example',
        'filetype:atlasmeridian site:pdf',
      ],
      miniCorrect: 1,
      miniExplain: 'Combining `site:`, `-site:www`, and `filetype:pdf` scopes strictly to target subdomains, strips main marketing pages, and filters to PDF artifacts.',
      troubleSymptom: 'Query returns zero results even though target documents exist.',
      troubleSnippet: 'Query entered: site: atlasmeridian.example filetype: pdf',
      troubleScenarioId: 'ts-05',
      troubleQuestion: 'Why did this query fail to match expected records?',
      troubleOptions: [
        'PDF files cannot be indexed by search engines',
        'Spaces after the colons (`site: ` and `filetype: `) break operator parsing',
        'Domains cannot contain hyphens or dots',
        'Too few operators were used',
      ],
      troubleCorrect: 1,
      troubleHint: 'Look closely at the character immediately following `site:` and `filetype:`.',
      advancedConcept: 'Automated Dork Monitoring, Code-Repository Leak Detection & Metadata Extraction',
      additionalTools: ['Google Hacking Database (GHDB) reference', 'ExifTool (document metadata)', 'Shodan / Censys search syntax'],
      harderScenario: 'Distinguishing a legitimate public investor PDF from an accidentally indexed internal architecture draft with author usernames in metadata.',
      crossModuleDependency: 'Exposed login portals discovered here become inputs for Module 14 (Web Application Security) authorization reviews.',
      industryApplication: 'Security teams run weekly defensive search-exposure checks to catch unintended S3/SharePoint/portal indexing before adversaries do.',
      advancedChallenge: 'Author a defensive remediation checklist (authentication, `X-Robots-Tag`, cache removal) for an exposed staging portal.',
      requiredArtifact: 'Captured evidence from at least 3 distinct search operator queries in Lab 01.',
      verificationPrompt: 'Explain why a search engine result alone requires freshness verification before reporting a critical exposure.',
      rubricPoints: ['Mentions index/cache lag', 'Notes need for scope-compliant validation', 'Distinguishes public marketing vs. sensitive artifacts'],
      roles: ['SOC Analyst L1', 'Threat Intelligence Trainee', 'Junior Security Analyst'],
      workplaceTasks: ['External leak triage', 'Monitoring public exposure of corporate documents', 'Validating takedown requests'],
      interviewQuestions: [
        { question: 'Why is `robots.txt` insufficient to protect sensitive administrative URLs?', strongAnswerTip: 'Explain that `robots.txt` is publicly readable, voluntary for crawlers, and provides zero authentication or authorization.' },
      ],
      resumeEvidenceExample: 'Conducted passive search-operator exposure analysis on simulated corporate web footprint, classifying staging portals and indexed documents.',
      jobSkills: ['OSINT Query Crafting', 'Exposure Triage', 'Defensive Remediation Guidance'],
      careerProgression: 'Advances into Threat Intelligence OSINT Analyst and Brand/Exposure Monitoring Specialist roles.',
    }),
  },
  {
    id: 'm02-web-research',
    code: 'M02.3',
    title: 'Internet Research & Competitive Intelligence',
    parentId: 'm02-root',
    order: 3,
    provenance: 'cyberbodha_supplementary',
    summary:
      'Correlate corporate websites, job postings, technology indicators, public filings, and web archives while separating facts from assumptions.',
    prerequisites: ['m02-foundations'],
    relatedIds: ['m02-search-intel', 'm02-social-osint', 'm02-dns'],
    linkedLabId: 'lab-02',
    linkedConceptId: 'org-relationship-map',
    sevenStage: buildSevenStage({
      what: 'Internet Research & Competitive Intelligence examines public organizational artifacts—websites, job boards, vendor press releases, HTTP headers, and subdomain catalogs—to understand business structure and technology stack.',
      why: 'Technical assets reflect business reality: acquisitions, cloud migrations, and hiring notices frequently reveal technologies and third-party dependencies.',
      problemSolved: 'Connects scattered business and technical clues into a coherent organizational footprint without making unsupported leaps.',
      whereUsed: 'Pre-engagement scoping, third-party vendor risk assessment, and threat-modeling workshops.',
      prerequisites: ['HTTP response headers basics', 'Understanding of SaaS & cloud hosting models'],
      terminology: [
        { term: 'Technology Fingerprinting', definition: 'Identifying web servers, CMS platforms, or frameworks from public headers, scripts, or job descriptions.' },
        { term: 'Source Reliability', definition: 'Rating how trustworthy and current a source is (official filing vs. rumor forum).' },
        { term: 'Correlation', definition: 'Cross-checking a clue from one source against a second independent source.' },
        { term: 'Assumption', definition: 'An inference not yet backed by direct evidence—must be labeled explicitly.' },
      ],
      objective: 'Gather multi-source organizational intelligence, evaluate source reliability, and separate confirmed facts from assumptions.',
      simple: 'Like piecing together how a bakery runs by reading their public menu, supplier delivery signs, and "Hiring: Oven Technician" poster—while remembering a job post doesn’t prove which exact oven model is turned on today.',
      technical: 'Multi-source OSINT correlates corporate registries, SEC/press disclosures, Netcraft/DNSdumpster-style host inventories, HTTP response metadata, and job requisitions using structured analytic techniques (Source Reliability × Information Confidence).',
      realWorldExample: 'A job posting at Atlas Meridian asks for "Okta SSO & AWS EKS experience" (Medium-confidence technology clue), while `sso.atlasmeridian.example` CNAME pointing to an identity provider confirms SSO deployment (High-confidence fact).',
      analogy: 'An investigative journalist requiring two independent primary sources before printing a claim as fact.',
      diagramCaption: 'Multi-Source Correlation Matrix — Turning Raw Public Sources into Verified Organizational Intelligence.',
      diagramNodes: [
        { id: 'w1', label: 'Corporate Filings', sub: 'High Reliability', detail: 'Subsidiaries, legal names, office regions, and M&A disclosures.' },
        { id: 'w2', label: 'Job Postings', sub: 'Medium Reliability', detail: 'Hints at internal tools, cloud stack, and security tooling—may reflect planned rather than live tech.' },
        { id: 'w3', label: 'Web/Subdomain Tech', sub: 'Technical Signal', detail: 'HTTP headers, TLS SANs, and subdomain inventories reveal active public services.' },
        { id: 'w4', label: 'Correlation Board', sub: 'Fact vs. Assumption', detail: 'Cross-checks signals so unverified guesses never enter executive conclusions.' },
      ],
      diagramEdges: [
        { from: 'w1', to: 'w4', label: 'Contextualizes' },
        { from: 'w2', to: 'w4', label: 'Suggests' },
        { from: 'w3', to: 'w4', label: 'Confirms' },
      ],
      relatedConcept: 'Social & People OSINT',
      comparisonRows: [
        { dimension: 'Focus', current: 'Organization entities, subsidiaries, tech stack, vendors', related: 'Public professional footprints, roles, and privacy exposure' },
        { dimension: 'Privacy Risk', current: 'Low when restricted to corporate records', related: 'High — requires strict ethical boundaries' },
        { dimension: 'Primary Artifacts', current: 'Filings, job posts, headers, web archives', related: 'Public biographies, conference talks, public repos' },
      ],
      alternativeTeaching: 'Draw two columns on paper: "What I directly observed" vs. "What I think it means." Never move an item to column 1 until a second technical or authoritative source confirms it.',
      misconceptions: [
        { myth: 'A job listing mentioning Kubernetes proves the company’s public website runs on Kubernetes.', reality: 'Job posts can reflect future initiatives, a single internal team, or outdated HR templates.' },
      ],
      guidedActivity: 'Investigate fictional company Atlas Meridian Systems in Lab 02 across 4 simulated source panels and sort clues on the Fact vs. Assumption Correlation Board.',
      steps: [
        'Inspect simulated corporate overview, job board, technology headers, and web archive snapshots.',
        'Classify each finding as Confirmed Fact or Unverified Assumption.',
        'Synthesize a concise intelligence summary citing specific sources.',
      ],
      linkedLabId: 'lab-02',
      miniPrompt: 'A 2023 job posting for Atlas Meridian mentions "legacy Jenkins CI." Today’s HTTP headers show no Jenkins exposure. How should you document this?',
      miniOptions: [
        'Report as a confirmed critical Jenkins vulnerability on the external perimeter.',
        'Record as a Low-confidence historical technology indicator from a 2023 job posting; note it is unconfirmed externally.',
        'Assume Jenkins was renamed to GitLab and report GitLab.',
        'Exclude the date so the finding looks current.',
      ],
      miniCorrect: 1,
      miniExplain: 'Historical job postings are indirect, time-sensitive indicators—not proof of current external exposure.',
      troubleSymptom: 'Two public sources disagree on whether Atlas Meridian still operates a European subsidiary.',
      troubleSnippet: '2022 Press Release: "Atlas acquires NordData GmbH." | 2026 Corporate Filing: "Divested NordData unit in Q4 2024."',
      troubleScenarioId: 'ts-03',
      troubleQuestion: 'How should the analyst resolve this conflicting source information?',
      troubleOptions: [
        'Include NordData domains in active testing anyway just to be safe.',
        'Prioritize the newer authoritative 2026 corporate filing, exclude divested assets from scope, and document the discrepancy.',
        'Average the two sources and guess.',
        'Delete both sources from the evidence log.',
      ],
      troubleCorrect: 1,
      troubleHint: 'Compare both publication dates and source authority (official corporate filing vs. older press release).',
      advancedConcept: 'Structured Analytic Techniques (Admiralty Scale A1–F6) & Supply-Chain Mapping',
      additionalTools: ['Wayback Machine (archives)', 'BuiltWith / Wappalyzer (tech indicators)', 'Certificate Transparency'],
      harderScenario: 'Mapping shadow SaaS integrations across an organization undergoing a corporate carve-out.',
      crossModuleDependency: 'Technology stack clues inform targeted vulnerability research in Module 05 (Vulnerability Analysis).',
      industryApplication: 'Third-party risk management (TPRM) teams evaluate vendor footprints before signing enterprise contracts.',
      advancedChallenge: 'Score 5 intelligence sources using the Admiralty System (Source Reliability A–F, Information Credibility 1–6).',
      requiredArtifact: 'Correlated Atlas Meridian Fact vs. Assumption matrix from Lab 02.',
      verificationPrompt: 'Give one concrete example of how you separated a confirmed fact from an assumption in Lab 02.',
      rubricPoints: ['Cites at least two sources', 'Explains why one item is an assumption', 'Assigns realistic confidence level'],
      roles: ['Threat Intelligence Analyst Trainee', 'Security Analyst', 'Vulnerability Management Analyst'],
      workplaceTasks: ['Vendor footprint reviews', 'Corporate asset discovery', 'Intelligence brief writing'],
      interviewQuestions: [
        { question: 'Why shouldn’t an analyst treat job postings as confirmed technical proof?', strongAnswerTip: 'Discuss time lag, planned vs. deployed tech, HR boilerplate, and the need for technical corroboration.' },
      ],
      resumeEvidenceExample: 'Correlated multi-source public corporate, technology, and archival intelligence for simulated enterprise target using Fact-vs-Assumption triage.',
      jobSkills: ['Source Validation', 'Intelligence Correlation', 'Attack Surface Context', 'Analytical Writing'],
      careerProgression: 'Supports progression into Cyber Threat Intelligence (CTI) and Third-Party Risk Assessment.',
    }),
  },
  {
    id: 'm02-social-osint',
    code: 'M02.4',
    title: 'Social & People OSINT (Ethical & Privacy-Aware)',
    parentId: 'm02-root',
    order: 4,
    provenance: 'cyberbodha_supplementary',
    summary:
      'Evaluate public professional exposure, username correlation pitfalls, privacy boundaries, and ethical constraints using strictly fictional personas.',
    prerequisites: ['m02-foundations'],
    relatedIds: ['m02-web-research', 'm02-email'],
    linkedLabId: 'lab-03',
    linkedConceptId: 'org-relationship-map',
    sevenStage: buildSevenStage({
      what: 'Social & People OSINT analyzes how publicly shared professional information (roles, conference talks, public code repositories, corporate directories) contributes to organizational security risk—within strict legal and ethical limits.',
      why: 'Attackers frequently use public employee details to craft targeted spear-phishing or impersonation pretexts; defenders assess exposure to improve awareness and reduce leakage.',
      problemSolved: 'Helps organizations recognize overshared operational details (email formats, badge photos, internal tool screenshots) while teaching analysts never to cross into harassment or unsupported identity attribution.',
      whereUsed: 'Security awareness programs, executive/brand exposure assessments, and authorized social-engineering readiness reviews.',
      prerequisites: ['Privacy principles & ethical scope boundaries'],
      terminology: [
        { term: 'Digital Footprint', definition: 'The trail of publicly visible professional posts, profiles, and metadata linked to an entity.' },
        { term: 'False Attribution', definition: 'Incorrectly assuming two accounts with the same name or handle belong to the same person.' },
        { term: 'Operational Oversharing', definition: 'Publicly posting internal software screenshots, badge IDs, or vendor schedules.' },
        { term: 'Ethical Boundary', definition: 'Prohibiting targeting private personal lives, family members, or unauthorized account access.' },
      ],
      objective: 'Identify organizational privacy exposures in fictional profiles, avoid false username attribution, and articulate ethical OSINT rules.',
      simple: 'Public profiles can accidentally leak workplace clues—like a photo showing a whiteboard or naming the exact IT helpdesk vendor—but an ethical analyst never stalks private personal life or guesses two people with the same name are identical.',
      technical: 'Ethical people-OSINT evaluates publicly available corporate-context exposure (naming conventions, role visibility, public repo commits) while applying strict identity-disambiguation thresholds and excluding private/non-business personal data.',
      realWorldExample: 'Fictional developer Marcus Thorne posts a public conference slide showing an internal staging URL—an organizational exposure—whereas another user with handle `mthorne91` on a gaming forum has zero verified connection and must not be attributed.',
      analogy: 'Checking whether an office reception desk accidentally leaves visitor logs visible to the lobby, without ever following employees home.',
      diagramCaption: 'Ethical People-OSINT Boundary Model — Separating Corporate Exposure from Prohibited Personal Intrusion.',
      diagramNodes: [
        { id: 'p1', label: 'Public Corporate Role', sub: 'Permitted Context', detail: 'Job title, official company bio, public conference talks.' },
        { id: 'p2', label: 'Exposure Signals', sub: 'Risk Review', detail: 'Email format leaks, tech-stack mentions, accidental internal screenshots.' },
        { id: 'p3', label: 'Attribution Check', sub: 'Avoid False Match', detail: 'Same name or username alone NEVER proves identity.' },
        { id: 'p4', label: 'Red Line Boundary', sub: 'Strictly Prohibited', detail: 'No private personal accounts, family data, doxxing, or pretexting without explicit RoE.' },
      ],
      diagramEdges: [
        { from: 'p1', to: 'p2', label: 'Reveals' },
        { from: 'p2', to: 'p3', label: 'Verify via' },
        { from: 'p3', to: 'p4', label: 'Stops Before' },
      ],
      relatedConcept: 'Email Footprinting',
      comparisonRows: [
        { dimension: 'Data Type', current: 'Human roles, public posts, professional networks', related: 'SMTP headers, MX/SPF/DKIM/DMARC technical records' },
        { dimension: 'Primary Pitfall', current: 'False identity attribution & privacy overreach', related: 'Misreading forged headers or forwarding hops' },
        { dimension: 'Defensive Control', current: 'Security awareness & oversharing policy', related: 'SPF/DKIM/DMARC enforcement & header scrubbing' },
      ],
      alternativeTeaching: 'Apply the "Three-Check Rule": (1) Is this strictly work-related and public? (2) Do at least two independent corroborating details link it? (3) Does documenting it help protect the organization rather than harm an individual?',
      misconceptions: [
        { myth: 'If a username-search tool finds `jsmith` on 25 sites, all 25 belong to the target employee.', reality: 'Common usernames collide constantly across unrelated people; automated matches require manual corroboration and are frequently false positives.' },
      ],
      guidedActivity: 'Audit the 4 fictional Atlas Meridian profiles in Lab 03, flag real organizational exposures, and reject the false username match.',
      steps: [
        'Inspect fictional profiles (Elena Vance, Marcus Thorne, Priya Nair, and an unrelated lookalike handle).',
        'Identify privacy/operational exposure indicators.',
        'Complete the ethical boundary & attribution confidence assessment.',
      ],
      linkedLabId: 'lab-03',
      miniPrompt: 'A username lookup script finds the handle `mthorne` on a public code repo and on an unrelated personal hobby forum with no overlapping company details. What is the correct analyst action?',
      miniOptions: [
        'Merge both profiles into the client report as high-confidence employee data.',
        'Exclude the personal hobby forum as both unverified (potential username collision) and outside ethical corporate scope.',
        'Contact the hobby forum owner to ask where they work.',
        'Try password reuse across both accounts.',
      ],
      miniCorrect: 1,
      miniExplain: 'Username matches without corroboration are classic false positives, and private personal forums are outside ethical corporate scope.',
      troubleSymptom: 'Junior analyst attributes an external GitHub commit to the wrong employee.',
      troubleSnippet: 'Match basis: Same display name "Priya N." on a public repo containing no Atlas Meridian references.',
      troubleScenarioId: 'ts-09',
      troubleQuestion: 'Why is this attribution invalid?',
      troubleOptions: [
        'GitHub commits are always fake',
        'Common display names without independent corroborating identifiers (verified corporate email, org membership) cannot establish identity',
        'People OSINT does not allow reading public repos',
        'The commit was older than 30 days',
      ],
      troubleCorrect: 1,
      troubleHint: 'Consider how many people share a common first name and last initial.',
      advancedConcept: 'Identity Disambiguation Frameworks & Executive Digital Risk Protection (DRP)',
      additionalTools: ['Public Git commit metadata review', 'Corporate Security Awareness Playbooks'],
      harderScenario: 'Assessing impersonation domains and fake executive LinkedIn accounts targeting finance staff during an acquisition.',
      crossModuleDependency: 'Connects directly to Module 09 (Social Engineering) defensive awareness and phishing resilience.',
      industryApplication: 'Digital Risk Protection teams monitor impersonation and accidental credential/config sharing on public platforms.',
      advancedChallenge: 'Draft a 1-page Employee Public Sharing Guideline that protects operational security without restricting normal professional networking.',
      requiredArtifact: 'Completed Lab 03 Fictional Profile Privacy & Attribution Assessment.',
      verificationPrompt: 'Explain why matching a username alone is insufficient evidence and list two ethical boundaries in People OSINT.',
      rubricPoints: ['Explains username collision risk', 'States privacy/scope boundary', 'Focuses on organizational risk reduction'],
      roles: ['SOC Analyst L1', 'Threat Intelligence Trainee', 'Security Awareness Specialist'],
      workplaceTasks: ['Reviewing impersonation alerts', 'Assessing public code/document leaks', 'Supporting phishing defense training'],
      interviewQuestions: [
        { question: 'How do you prevent false attribution during OSINT investigations?', strongAnswerTip: 'Require multiple independent corroborating signals, explicitly assign Low confidence when uncertain, and never speculate on identity.' },
      ],
      resumeEvidenceExample: 'Evaluated simulated corporate public profile exposures with documented privacy boundaries and false-attribution controls.',
      jobSkills: ['Ethical OSINT', 'Privacy Risk Assessment', 'Analytical Rigor', 'Attribution Hygiene'],
      careerProgression: 'Builds foundation for Digital Risk Protection (DRP) and Threat Intelligence roles.',
    }),
  },
  {
    id: 'm02-whois',
    code: 'M02.5',
    title: 'WHOIS & RDAP Registration Intelligence',
    parentId: 'm02-root',
    order: 5,
    provenance: 'cyberbodha_supplementary',
    summary:
      'Analyze domain registration records, registrars, lifecycle timestamps, EPP status codes, nameservers, and GDPR privacy redaction.',
    prerequisites: ['m02-foundations'],
    relatedIds: ['m02-dns', 'm02-web-research'],
    linkedLabId: 'lab-04',
    linkedConceptId: 'whois-rdap',
    sevenStage: buildSevenStage({
      what: 'WHOIS and its modern successor RDAP (Registration Data Access Protocol) expose domain and IP-block registration metadata: registrar, creation/update/expiration dates, authoritative nameservers, and transfer-lock status codes.',
      why: 'Registration data reveals domain age (critical for spotting lookalike phishing domains), operational infrastructure providers (nameservers), and domain hijacking protections.',
      problemSolved: 'Establishes ownership context, infrastructure lineage, and lifecycle hygiene for domains and IP allocations.',
      whereUsed: 'Phishing domain triage, brand protection, external asset scoping, and SOC incident enrichment.',
      prerequisites: ['Domain name structure (TLD, second-level domain)'],
      terminology: [
        { term: 'RDAP', definition: 'Structured JSON-based successor to legacy text WHOIS with standardized fields and access controls.' },
        { term: 'Registrar', definition: 'The accredited organization through which a domain name is registered and managed.' },
        { term: 'EPP Status Codes', definition: 'Domain lock flags like `clientTransferProhibited` that protect against unauthorized hijacking.' },
        { term: 'Privacy Redaction', definition: 'Replacing registrant personal contact details with privacy-proxy or "REDACTED FOR PRIVACY" fields (e.g., under GDPR).' },
      ],
      objective: 'Parse WHOIS/RDAP outputs, interpret lifecycle dates and status flags, handle redacted fields properly, and pivot to nameservers.',
      simple: 'WHOIS/RDAP is like a vehicle registration check: even when the owner’s home address is shielded for privacy, you can still see when it was registered, which dealership issued it, whether anti-theft locks are active, and when registration expires.',
      technical: 'RDAP (RFC 7480–7484) queries authoritative TLD and RIR endpoints over HTTPS/JSON, returning registrar IANA IDs, lifecycle events (`registration`, `last changed`, `expiration`), DNSSEC status, authoritative NS delegation, and redacted vCard placeholders.',
      realWorldExample: 'Comparing `atlasmeridian.example` (registered 2018, locked with `clientTransferProhibited`, DNSSEC signed) against `atlas-meridian-login.example` (registered 3 days ago, unlocked) immediately signals a likely lookalike/phishing domain.',
      analogy: 'Checking a property deed’s filing date and escrow lock status at the municipal registry.',
      diagramCaption: 'WHOIS / RDAP Record Anatomy — High-Signal Fields That Survive Privacy Redaction.',
      diagramNodes: [
        { id: 'r1', label: 'Registrar & IANA ID', sub: 'Management Control', detail: 'Identifies where domain management and abuse reporting reside.' },
        { id: 'r2', label: 'Lifecycle Dates', sub: 'Created / Updated / Exp', detail: 'Reveals domain age, recent changes, and renewal risk.' },
        { id: 'r3', label: 'EPP Status & DNSSEC', sub: 'Security Posture', detail: 'Shows transfer/delete locks and cryptographic delegation signing.' },
        { id: 'r4', label: 'Nameservers (NS)', sub: 'DNS Pivot Point', detail: 'Points directly to the authoritative DNS provider for the next recon step.' },
      ],
      diagramEdges: [
        { from: 'r1', to: 'r2', label: 'Tracks' },
        { from: 'r2', to: 'r3', label: 'Governs' },
        { from: 'r3', to: 'r4', label: 'Delegates to' },
      ],
      relatedConcept: 'DNS Footprinting',
      comparisonRows: [
        { dimension: 'What It Answers', current: 'Who registered the domain, when, via which registrar, and which NS are delegated', related: 'Where traffic, mail, and services actually route right now' },
        { dimension: 'Protocol', current: 'WHOIS (TCP 43) / RDAP (HTTPS JSON)', related: 'DNS (UDP/TCP 53, DoH/DoT)' },
        { dimension: 'Privacy Redaction', current: 'Common for registrant contact fields', related: 'Public DNS records must remain resolvable' },
      ],
      alternativeTeaching: 'When Registrant Name says "REDACTED FOR PRIVACY," don’t stop! Pivot to the four unredacted goldmines: Creation Date, Last Updated Date, EPP Lock Codes, and Authoritative Nameservers.',
      misconceptions: [
        { myth: 'Privacy redaction in WHOIS proves a domain is malicious.', reality: 'Most legitimate organizations use GDPR redaction or privacy proxies by default; judge risk using age, locks, infrastructure, and behavior together.' },
      ],
      guidedActivity: 'Inspect 3 fictional domain WHOIS/RDAP records in Lab 04, highlight visible vs. redacted fields, and analyze the domain timeline.',
      steps: [
        'Inspect `atlasmeridian.example`, `atlas-dev.example`, and `atlas-support-verify.example`.',
        'Select critical fields (Registrar, Creation Date, EPP Status, Nameservers).',
        'Flag which fields are redacted and assess ownership confidence.',
      ],
      linkedLabId: 'lab-04',
      miniPrompt: 'A WHOIS lookup on `atlas-dev.example` shows "Registrant Organization: REDACTED FOR PRIVACY", but the nameservers match `ns1.atlasmeridian.example`. What is the most accurate conclusion?',
      miniOptions: [
        'The domain definitely belongs to an attacker because it is redacted.',
        'Privacy redaction prevents direct registrant confirmation, though shared authoritative nameservers provide a corroborating infrastructure signal worth verifying.',
        'The domain is expired and unused.',
        'WHOIS failed and returned corrupt data.',
      ],
      miniCorrect: 1,
      miniExplain: 'Redaction is normal; shared authoritative nameservers are a strong clue that still merits confirmation against scope/DNS evidence.',
      troubleSymptom: 'Analyst concludes a domain is owned by Atlas Meridian solely because "atlas" appears in the domain name.',
      troubleSnippet: 'Domain: atlas-support-verify.example | Created: 2026-11-20 | Registrar: FastCheap Domains | NS: ns1.parking-host.example',
      troubleScenarioId: 'ts-09',
      troubleQuestion: 'Which WHOIS indicators contradict the assumption that this is an official Atlas Meridian asset?',
      troubleOptions: [
        'It uses a `.example` TLD',
        'Very recent creation date (4 days old), different registrar, and unrelated nameservers',
        'It has an expiration date in the future',
        'RDAP returned JSON format',
      ],
      troubleCorrect: 1,
      troubleHint: 'Compare creation date, registrar, and nameservers against the primary corporate domain.',
      advancedConcept: 'RIR IP/ASN WHOIS (ARIN/RIPE/APNIC) & Domain Hijacking Prevention',
      additionalTools: ['RDAP CLI / curl', 'RIR ASN lookup', 'Certificate Transparency comparison'],
      harderScenario: 'Tracking a newly registered typosquatting domain cluster sharing the same registrar and nameserver pattern.',
      crossModuleDependency: 'Authoritative NS records from WHOIS lead directly into DNS Footprinting (M02.6) and Network Range mapping (M02.7).',
      industryApplication: 'SOC analysts check domain creation age and registrar reputation on every phishing alert.',
      advancedChallenge: 'Explain how `clientTransferProhibited`, `serverDeleteProhibited`, and Registrar Lock defend against domain hijacking.',
      requiredArtifact: 'Lab 04 WHOIS/RDAP field extraction and redaction reliability assessment.',
      verificationPrompt: 'List three WHOIS/RDAP fields that remain useful even when registrant contact details are redacted.',
      rubricPoints: ['Names at least 3 valid fields (dates, registrar, NS, EPP status, DNSSEC)', 'Explains why redaction alone is not proof of malice'],
      roles: ['SOC Analyst L1', 'Threat Intelligence Trainee', 'Brand Protection Analyst'],
      workplaceTasks: ['Enriching suspicious domains in SIEM alerts', 'Verifying domain ownership before scans', 'Auditing expiring corporate domains'],
      interviewQuestions: [
        { question: 'Why is RDAP replacing traditional WHOIS?', strongAnswerTip: 'Structured JSON output, HTTPS transport, standardized internationalization, and tiered access control for privacy compliance.' },
      ],
      resumeEvidenceExample: 'Analyzed WHOIS/RDAP registration records, EPP lock states, and lifecycle timelines to distinguish authorized corporate domains from lookalike infrastructure.',
      jobSkills: ['WHOIS/RDAP Analysis', 'Phishing Triage', 'Asset Verification', 'DNSSEC Awareness'],
      careerProgression: 'Directly applied daily in SOC Tier-1 alert enrichment and Threat Intelligence.',
    }),
  },
  {
    id: 'm02-dns',
    code: 'M02.6',
    title: 'DNS Footprinting & Record Interpretation',
    parentId: 'm02-root',
    order: 6,
    provenance: 'cyberbodha_supplementary',
    summary:
      'Trace recursive DNS resolution from client to authoritative server and interpret A, AAAA, CNAME, MX, NS, TXT, and SOA records accurately.',
    prerequisites: ['m02-whois'],
    relatedIds: ['m02-network', 'm02-email'],
    linkedLabId: 'lab-05',
    linkedConceptId: 'dns-architecture',
    sevenStage: buildSevenStage({
      what: 'DNS Footprinting inspects Domain Name System records to map hostnames to IP addresses, identify mail and SaaS providers, discover authoritative nameservers, and inspect security policy records.',
      why: 'Almost every external enterprise service depends on DNS—making DNS records one of the richest, most reliable maps of an organization’s public architecture.',
      problemSolved: 'Translates human-readable domains into concrete IP endpoints, third-party SaaS integrations, mail gateways, and delegation boundaries.',
      whereUsed: 'External asset discovery, cloud/SaaS inventory, email authentication audits, and incident investigation.',
      prerequisites: ['IPv4/IPv6 addressing basics', 'Domain hierarchy (Root → TLD → Authoritative)'],
      terminology: [
        { term: 'A / AAAA', definition: 'Maps a hostname to an IPv4 (`A`) or IPv6 (`AAAA`) address.' },
        { term: 'CNAME', definition: 'Canonical Name alias pointing one hostname to another hostname (often revealing SaaS/CDN platforms).' },
        { term: 'MX', definition: 'Mail Exchange record specifying which mail servers receive email for the domain, ordered by priority.' },
        { term: 'NS / SOA', definition: '`NS` lists authoritative nameservers; `SOA` stores zone serial, primary server, admin contact, and refresh timers.' },
        { term: 'TXT', definition: 'Arbitrary text record commonly holding SPF, DMARC, and SaaS domain-verification tokens.' },
      ],
      objective: 'Trace DNS resolution end-to-end, interpret all 7 core record types, and state what a DNS record does and does not prove.',
      simple: 'DNS is the internet’s global phonebook—except it doesn’t just store phone numbers (`A`/`AAAA`); it also lists mailrooms (`MX`), forwarding nicknames (`CNAME`), reception desks (`NS`), and verification badges (`TXT`).',
      technical: 'When a stub resolver queries a recursive resolver, cache misses walk the delegation tree: Root (`.`) → TLD (`.example`) → Authoritative NS, returning RRsets with TTL values that reveal hosting, mail routing, and third-party SaaS trust relationships.',
      realWorldExample: 'Inspecting `TXT` records on `atlasmeridian.example` reveals `v=spf1 include:_spf.mailguard.example -all` and `saas-verify=crmcloud-9821`, confirming both its mail gateway and CRM vendor.',
      analogy: 'Asking a reception directory which floor handles deliveries (MX), which desk owns the building directory (NS), and which suites forward mail to an off-site partner (CNAME).',
      diagramCaption: 'Interactive DNS Resolution Flow — Client → Resolver → Root → TLD → Authoritative Server.',
      diagramNodes: [
        { id: 'd1', label: 'Client / Stub', sub: 'Asks for host', detail: 'Browser or `nslookup`/`dig` asks configured recursive resolver.' },
        { id: 'd2', label: 'Recursive Resolver', sub: 'Cache & Walk', detail: 'Checks cache; if absent, queries Root → TLD → Authoritative on client’s behalf.' },
        { id: 'd3', label: 'Root & TLD', sub: 'Delegation', detail: 'Root refers to TLD; TLD refers to domain’s authoritative NS.' },
        { id: 'd4', label: 'Authoritative NS', sub: 'Final Answer', detail: 'Returns canonical A, AAAA, CNAME, MX, NS, TXT, or SOA records with TTL.' },
      ],
      diagramEdges: [
        { from: 'd1', to: 'd2', label: 'Query' },
        { from: 'd2', to: 'd3', label: 'Referrals' },
        { from: 'd3', to: 'd4', label: 'Delegates' },
      ],
      relatedConcept: 'WHOIS / RDAP',
      comparisonRows: [
        { dimension: 'Data Scope', current: 'Live operational routing (IPs, mail, SaaS aliases, policies)', related: 'Administrative registration metadata & registrar locks' },
        { dimension: 'Change Velocity', current: 'Rapid (governed by record TTLs in seconds/hours)', related: 'Slow (updates on registrar or ownership changes)' },
        { dimension: 'Analyst Pivot', current: 'Pivots to IP ranges, mail security, and cloud providers', related: 'Pivots to authoritative NS and domain age' },
      ],
      alternativeTeaching: 'Memorize the 4 analyst lenses for DNS: **Where is it hosted?** (`A`/`AAAA`/`CNAME`), **Who runs DNS?** (`NS`/`SOA`), **Who handles mail?** (`MX`), and **What SaaS & security policies exist?** (`TXT`).',
      misconceptions: [
        { myth: 'An `A` record proves a web server is running on port 443 and belongs exclusively to the target.', reality: 'An `A` record only maps a name to an IPv4 address; it could be a shared CDN, load balancer, or host with no web service listening.' },
        { myth: 'NXDOMAIN always means the parent company does not exist.', reality: 'NXDOMAIN only means the specific queried label/hostname has no DNS record; check spelling, subdomain, and record type (`NOERROR` empty vs. `NXDOMAIN`).' },
      ],
      guidedActivity: 'Explore the interactive DNS Architecture in Concept Explorer and complete all record inspections in Lab 05.',
      steps: [
        'Query A, AAAA, CNAME, MX, NS, TXT, and SOA records for `atlasmeridian.example`.',
        'Trace the resolution path from client to authoritative nameserver.',
        'Document what each record proves AND what cannot be inferred from it.',
      ],
      linkedLabId: 'lab-05',
      miniPrompt: 'A query for `portal.atlasmeridian.example` returns `CNAME -> atlas-portal.edgecdn.example`. What does this tell an analyst?',
      miniOptions: [
        'The server is definitely vulnerable to SQL injection.',
        '`portal.atlasmeridian.example` is aliased to a CDN/hosting endpoint; its final IP belongs to `edgecdn.example` rather than an on-premises Atlas server.',
        'The domain has no mail servers.',
        'DNSSEC is broken.',
      ],
      miniCorrect: 1,
      miniExplain: 'A CNAME aliases a hostname to another domain—crucial for recognizing CDN/SaaS hosting and avoiding false ownership assumptions.',
      troubleSymptom: 'Analyst receives `NXDOMAIN` when querying `mail.atlasmeridian.example` and concludes the company has no email.',
      troubleSnippet: 'nslookup -type=A mail.atlasmeridian.example -> ** server can’t find mail.atlasmeridian.example: NXDOMAIN',
      troubleScenarioId: 'ts-01',
      troubleQuestion: 'What is the proper diagnostic step before concluding email does not exist?',
      troubleOptions: [
        'Conclude the company uses paper mail only.',
        'Query the apex domain (`atlasmeridian.example`) for `MX` records instead of guessing a `mail.` subdomain.',
        'Run a traceroute to 8.8.8.8.',
        'Disable DNS caching.',
      ],
      troubleCorrect: 1,
      troubleHint: 'Email routing is defined by `MX` records on the domain apex, not necessarily an `A` record named `mail.`.',
      advancedConcept: 'DNSSEC Chain of Trust, Split-Horizon DNS & Dangling CNAME (Subdomain Takeover) Risks',
      additionalTools: ['dig / nslookup', 'Passive DNS databases', 'DNSSEC Visualizer'],
      harderScenario: 'Identifying a dangling CNAME pointing to an unclaimed cloud storage bucket without exploiting it.',
      crossModuleDependency: 'Validated IPs and hosts feed into Network Footprinting (M02.7) and Module 03 (Scanning Networks); zone transfer concepts expand in Module 04 (Enumeration).',
      industryApplication: 'Cloud security and SOC teams monitor DNS changes to detect hijacking, dangling CNAMEs, and C2 beaconing.',
      advancedChallenge: 'Compare `NOERROR (0 answers)` vs. `NXDOMAIN` vs. `SERVFAIL` and explain what each implies during recon.',
      requiredArtifact: 'Lab 05 DNS Record Table + Inference Boundary Notes.',
      verificationPrompt: 'Pick any 3 DNS record types (e.g., CNAME, MX, TXT) and state one confirmed fact and one invalid over-inference for each.',
      rubricPoints: ['Accurately explains 3 record types', 'Identifies realistic over-inference/limitation', 'Links to security relevance'],
      roles: ['SOC Analyst L1', 'Junior Security Analyst', 'Vulnerability Management Analyst', 'Junior Penetration Tester (with broader skills)'],
      workplaceTasks: ['Investigating suspicious DNS lookups', 'Auditing dangling DNS records', 'Mapping external attack surfaces'],
      interviewQuestions: [
        { question: 'What can a `TXT` record reveal during reconnaissance?', strongAnswerTip: 'SPF mail senders, DMARC enforcement policy, and third-party SaaS verification tokens (e.g., CRM, cloud, marketing platforms).' },
      ],
      resumeEvidenceExample: 'Mapped authoritative DNS architecture (A, AAAA, CNAME, MX, NS, TXT, SOA) for simulated enterprise domain, identifying CDN delegation and mail policy.',
      jobSkills: ['DNS Analysis', 'nslookup/dig Interpretation', 'SaaS Dependency Mapping', 'Attack Surface Triage'],
      careerProgression: 'Core technical skill across SOC, Incident Response, Cloud Security, and Offensive Security.',
    }),
  },
  {
    id: 'm02-network',
    code: 'M02.7',
    title: 'Network Footprinting & Route Analysis',
    parentId: 'm02-root',
    order: 7,
    provenance: 'cyberbodha_supplementary',
    summary:
      'Analyze public vs. private IP addressing, CIDR ranges, Autonomous Systems, and traceroute hop paths without confusing filtered hops for failures.',
    prerequisites: ['m02-dns'],
    relatedIds: ['m02-dns', 'm02-methodology'],
    linkedLabId: 'lab-06',
    linkedConceptId: 'network-path',
    sevenStage: buildSevenStage({
      what: 'Network Footprinting maps IP address allocations, CIDR subnets, Autonomous System Numbers (ASNs), and network routing paths (`traceroute`/`tracert`) between an analyst and an authorized target perimeter.',
      why: 'Understanding network boundaries helps distinguish client-owned netblocks from ISP transit routers, cloud edges, and internal RFC 1918 networks.',
      problemSolved: 'Prevents misidentifying transit hops or shared cloud ranges as target servers, while revealing perimeter filtering and network topology.',
      whereUsed: 'Scope validation, network troubleshooting, perimeter architecture reviews, and DDoS/ISP path analysis.',
      prerequisites: ['IPv4/CIDR basics', 'ICMP / UDP / TCP fundamentals'],
      terminology: [
        { term: 'CIDR Block', definition: 'Classless Inter-Domain Routing notation (e.g., `198.51.100.0/24` = 256 addresses) defining a network range.' },
        { term: 'RFC 1918 Private IP', definition: 'Non-internet-routable internal ranges (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`).' },
        { term: 'TTL (Time To Live)', definition: 'Hop counter decremented by each router; `traceroute` increments TTL 1, 2, 3… to elicit `ICMP Time Exceeded` replies.' },
        { term: 'Filtered Hop (`* * *`)', definition: 'A router or firewall configured to drop probe packets or suppress ICMP replies—NOT necessarily a dead link.' },
      ],
      objective: 'Distinguish public vs. private IPs, interpret traceroute hop sequences, diagnose `* * *` anomalies, and avoid routing over-inferences.',
      simple: 'Traceroute is like mailing numbered postcards with instructions: "Stop after 1 post office and return," then "Stop after 2 post offices," revealing the route—even if one security checkpoint refuses to stamp postcards (`* * *`) while still passing mail through.',
      technical: 'Traceroute sends probes with incrementing IP TTL values (`1..N`). Each intermediate Layer-3 router decrements TTL to 0 and returns `ICMP Type 11 (Time Exceeded)` unless rate-limited or firewalled, exposing ISP transit hops and perimeter ingress points.',
      realWorldExample: 'Hops 1–2 show local RFC 1918 gateways (`10.0.0.1`), hops 3–5 show ISP transit, hop 6 returns `* * *` (perimeter firewall suppressing ICMP), and hop 7 responds at `198.51.100.14` (target web edge).',
      analogy: 'Tracking a package through regional distribution centers where one automated hub doesn’t scan barcodes publicly, yet the package still arrives at the next city.',
      diagramCaption: 'Layer-3 Route Path — Local Private Gateway → ISP Transit → Perimeter Filter (`* * *`) → Target Edge.',
      diagramNodes: [
        { id: 'net1', label: 'Local / RFC 1918', sub: '10.x / 192.168.x', detail: 'Private internal hops; never globally routable on the public internet.' },
        { id: 'net2', label: 'ISP & IXP Transit', sub: 'Carrier Routers', detail: 'Third-party transit networks—never in target scope.' },
        { id: 'net3', label: 'Perimeter Filter', sub: '* * * (No ICMP)', detail: 'Often drops ICMP Time Exceeded while still forwarding allowed traffic.' },
        { id: 'net4', label: 'Target Edge', sub: '198.51.100.14', detail: 'Authorized target perimeter endpoint inside client CIDR.' },
      ],
      diagramEdges: [
        { from: 'net1', to: 'net2', label: 'TTL 1-2' },
        { from: 'net2', to: 'net3', label: 'TTL 3-5' },
        { from: 'net3', to: 'net4', label: 'TTL 6-7' },
      ],
      relatedConcept: 'Active Port Scanning (Module 03)',
      comparisonRows: [
        { dimension: 'Layer & Focus', current: 'Layer 3 routing path, ASN ownership, CIDR boundaries', related: 'Layer 4 TCP/UDP port states and application banners' },
        { dimension: 'Interpretation Caution', current: '`* * *` often means ICMP filtering, not host downtime', related: '`filtered` port means firewall drops packets without RST' },
        { dimension: 'Scope Risk', current: 'Never mistake transit ISP hops for target systems', related: 'Must scan only verified target IPs' },
      ],
      alternativeTeaching: 'Read traceroute from bottom up AND top down: top hops are YOUR local network, middle hops are ISPs, and asterisks (`* * *`) before a replying destination simply mean a silent checkpoint—not a broken network.',
      misconceptions: [
        { myth: 'Three asterisks (`* * *`) at hop 6 mean the network is down or broken at hop 6.', reality: 'If hop 7 responds normally, traffic clearly passed through hop 6; hop 6 simply filters or rate-limits ICMP Time Exceeded.' },
        { myth: 'A single traceroute proves symmetric forward and return routing.', reality: 'Internet routing is frequently asymmetric; traceroute only reflects the forward path of probes.' },
      ],
      guidedActivity: 'Inspect the interactive network hop map and CIDR explorer in Lab 06 and diagnose the silent perimeter hop.',
      steps: [
        'Inspect each hop on the simulated route to `198.51.100.14`.',
        'Classify RFC 1918 private vs. ISP transit vs. target-owned CIDR ranges.',
        'Explain the hop-6 `* * *` observation without guessing internal topology.',
      ],
      linkedLabId: 'lab-06',
      miniPrompt: 'In a traceroute to `198.51.100.14`, hop 6 prints `* * *`, and hop 7 responds in 24ms from `198.51.100.14`. What is the best interpretation?',
      miniOptions: [
        'The target `198.51.100.14` is offline.',
        'Hop 6 is forwarding traffic normally but suppressing/filtering ICMP Time Exceeded replies (or rate-limiting them).',
        'Hop 6 has been hacked.',
        'DNS resolution failed.',
      ],
      miniCorrect: 1,
      miniExplain: 'Because hop 7 succeeded, hop 6 clearly forwarded the packet; `* * *` indicates ICMP suppression or rate-limiting at that router/firewall.',
      troubleSymptom: 'Traceroute terminates in endless `* * *` after hop 5 and never reaches the target web server, even though HTTPS loads in a browser.',
      troubleSnippet: '5  isp-core.transit.example (192.0.2.41) 14ms\n6  * * *\n7  * * *\n8  * * *',
      troubleScenarioId: 'ts-06',
      troubleQuestion: 'Why can HTTPS succeed while default ICMP/UDP traceroute shows only `* * *` at the perimeter?',
      troubleOptions: [
        'HTTPS does not use IP addresses',
        'The perimeter firewall drops ICMP/UDP traceroute probes while permitting TCP port 443',
        'The client computer has no internet connection',
        'IPv4 ran out of addresses',
      ],
      troubleCorrect: 1,
      troubleHint: 'Compare the protocol used by default traceroute (ICMP/UDP) vs. HTTPS (TCP 443).',
      advancedConcept: 'BGP Route Analysis, Anycast Cloud Routing & TCP Traceroute (`tcptraceroute`)',
      additionalTools: ['RIPEstat / BGP.he.net concepts', 'tcptraceroute (TCP 443)', 'mtr (My Traceroute)'],
      harderScenario: 'Analyzing why two analysts in different regions hit different Anycast edge IPs for the same hostname.',
      crossModuleDependency: 'Validated CIDR ranges establish exact scanning boundaries for Module 03 (Scanning Networks).',
      industryApplication: 'SOC and NetOps engineers use route/ASN intelligence to distinguish legitimate cloud egress from suspicious hosting providers.',
      advancedChallenge: 'Calculate usable host range for `198.51.100.0/26` and explain why `/24` vs `/26` scope precision matters.',
      requiredArtifact: 'Lab 06 Route Hop Classification & Anomaly Note.',
      verificationPrompt: 'Explain the difference between a private RFC 1918 IP, an ISP transit hop, and an authorized target CIDR block.',
      rubricPoints: ['Correctly defines RFC 1918', 'Explains why `* * *` is not automatically a failure', 'Separates transit hops from target ownership'],
      roles: ['SOC Analyst L1', 'Junior Security Analyst', 'Network Security Operations Intern'],
      workplaceTasks: ['Validating IP ownership via ASN/WHOIS', 'Diagnosing blocked perimeter paths', 'Scoping vulnerability scans'],
      interviewQuestions: [
        { question: 'Why do asterisks (`* * *`) appear in traceroute output even when the destination is reachable?', strongAnswerTip: 'Explain ICMP Time Exceeded filtering, firewall policies, or router ICMP rate-limiting.' },
      ],
      resumeEvidenceExample: 'Interpreted Layer-3 traceroute topologies, CIDR scopes, and ICMP-filtered perimeter hops to validate authorized external target boundaries.',
      jobSkills: ['CIDR & IP Classification', 'Route Analysis', 'Perimeter Filtering Diagnosis', 'ASN Scoping'],
      careerProgression: 'Bridges into Network Security Monitoring, Firewall Administration, and Vulnerability Management.',
    }),
  },
  {
    id: 'm02-email',
    code: 'M02.8',
    title: 'Email Footprinting & Header Analysis',
    parentId: 'm02-root',
    order: 8,
    provenance: 'cyberbodha_supplementary',
    summary:
      'Trace SMTP `Received:` chains bottom-to-top, verify SPF, DKIM, and DMARC alignment, and detect header spoofing or forwarding ambiguities.',
    prerequisites: ['m02-dns'],
    relatedIds: ['m02-dns', 'm02-social-osint'],
    linkedLabId: 'lab-07',
    linkedConceptId: 'email-header-flow',
    sevenStage: buildSevenStage({
      what: 'Email Footprinting examines mail infrastructure (`MX`, `SPF`, `DKIM`, `DMARC`) and raw SMTP message headers (`Received`, `Return-Path`, `Authentication-Results`) to understand how messages travel and whether sender claims are authentic.',
      why: 'Email remains the #1 initial access vector; analysts must distinguish legitimate corporate mail infrastructure from spoofed or forwarded messages.',
      problemSolved: 'Prevents being fooled by a forged `From:` display name by teaching structured bottom-to-top hop and cryptographic authentication analysis.',
      whereUsed: 'SOC phishing triage, email security engineering, incident response, and external footprinting of mail gateways.',
      prerequisites: ['DNS MX & TXT records'],
      terminology: [
        { term: 'Received Chain', definition: 'Ordered list of mail relays that handled a message—read BOTTOM-TO-TOP from earliest sender to recipient.' },
        { term: 'SPF', definition: 'Sender Policy Framework (`TXT` record) listing IP ranges authorized to send mail for the envelope domain.' },
        { term: 'DKIM', definition: 'DomainKeys Identified Mail cryptographic signature proving message integrity and signing domain.' },
        { term: 'DMARC', definition: 'Policy (`p=none|quarantine|reject`) enforcing alignment between visible `From:` domain and SPF/DKIM.' },
      ],
      objective: 'Trace `Received:` headers bottom-to-top, interpret SPF/DKIM/DMARC outcomes, and diagnose spoofing vs. benign forwarding failures.',
      simple: 'An envelope’s printed return address (`From:`) can be written by anyone, so analysts check the postal stamps added by each mail facility (`Received:`) from bottom to top, plus the wax seal (`DKIM`) and authorized courier list (`SPF`).',
      technical: 'SMTP relays prepend `Received:` headers at each hop; only hops added by trusted receiving infrastructure are tamper-resistant. `Authentication-Results` records SPF (RFC 7208), DKIM (RFC 6376), and DMARC alignment (RFC 7489) against the RFC 5322 `From:` domain.',
      realWorldExample: 'A message displays `From: billing@atlasmeridian.example`, but the trusted receiving gateway reports `spf=fail (sender IP 203.0.113.88 not in atlasmeridian.example SPF)`, `dkim=none`, `dmarc=fail (p=quarantine)`—identifying a spoofing attempt.',
      analogy: 'Checking passport entry stamps in chronological order and verifying the holographic security seal rather than trusting a handwritten name tag.',
      diagramCaption: 'Email Header Hop & Authentication Flow — Read `Received:` Headers Bottom-to-Top.',
      diagramNodes: [
        { id: 'e1', label: 'Originating Relay', sub: 'Bottom Received Hop', detail: 'First recorded relay (caution: early untrusted hops can be forged by spoofers).' },
        { id: 'e2', label: 'External Gateway', sub: 'Transit / Forwarder', detail: 'Intermediate SMTP relay; auto-forwarding can break SPF while keeping DKIM intact.' },
        { id: 'e3', label: 'Recipient Boundary', sub: 'Auth-Results Added', detail: 'Trusted receiving gateway evaluates SPF, DKIM, and DMARC alignment.' },
        { id: 'e4', label: 'Mailbox Verdict', sub: 'Pass / Quarantine', detail: 'Analyst correlates `From`, `Return-Path`, `Reply-To`, and auth verdicts.' },
      ],
      diagramEdges: [
        { from: 'e1', to: 'e2', label: 'SMTP' },
        { from: 'e2', to: 'e3', label: 'TLS Relay' },
        { from: 'e3', to: 'e4', label: 'DMARC Eval' },
      ],
      relatedConcept: 'DNS Footprinting',
      comparisonRows: [
        { dimension: 'Primary Evidence', current: 'Raw SMTP headers (`Received`, `Auth-Results`, `DKIM-Signature`)', related: 'Published DNS `MX` and `TXT` (`v=spf1`, `_dmarc`) records' },
        { dimension: 'Trust Model', current: 'Trust headers stamped by your own receiving gateway first', related: 'Trust authoritative DNS zone answers' },
        { dimension: 'Failure Ambiguity', current: 'SPF fail + DKIM pass often indicates benign mail forwarding', related: 'Missing `_dmarc` means no receiver enforcement guidance' },
      ],
      alternativeTeaching: 'Follow the 4-step Email Triage Ladder: (1) Find the trusted `Authentication-Results` header; (2) Compare `From:` vs. `Return-Path:` vs. `Reply-To:`; (3) Walk `Received:` bottom-to-top; (4) Check if SPF failed due to forwarding while DKIM still passed.',
      misconceptions: [
        { myth: 'SPF `fail` always means the email is a malicious spoof.', reality: 'Legitimate email forwarding changes the sending IP and breaks SPF, while a valid aligned `DKIM` signature can still satisfy DMARC.' },
        { myth: 'Every `Received:` line in an email header is trustworthy.', reality: 'An attacker can prepend fake `Received:` lines before handing mail to your server; trust starts at your own organization’s receiving boundary.' },
      ],
      guidedActivity: 'Analyze the simulated suspicious email in Lab 07 by expanding headers, tracing the hop diagram, and inspecting SPF/DKIM/DMARC verdicts.',
      steps: [
        'Inspect visible sender vs. `Return-Path` and `Reply-To`.',
        'Trace the `Received:` chain chronologically (bottom-to-top).',
        'Evaluate SPF, DKIM, and DMARC results and record confidence with caveats.',
      ],
      linkedLabId: 'lab-07',
      miniPrompt: 'An incoming email shows `spf=softfail`, `dkim=pass (d=atlasmeridian.example)`, and `dmarc=pass`, and passed through a university alumni forwarding relay. What is the best interpretation?',
      miniOptions: [
        'Definite attacker spoofing—block the domain immediately.',
        'Likely legitimate forwarded mail: forwarding changed the sending IP (breaking SPF), while the intact cryptographic DKIM signature maintained DMARC alignment.',
        'DKIM is weaker than SPF so ignore DKIM.',
        'The email was never sent over SMTP.',
      ],
      miniCorrect: 1,
      miniExplain: 'Mail forwarding breaks IP-based SPF checks, which is why DKIM survives forwarding and allows DMARC to pass when aligned.',
      troubleSymptom: 'Analyst flags a legitimate partner newsletter as spoofed because SPF failed.',
      troubleSnippet: 'Authentication-Results: spf=fail (forwarder IP 192.0.2.77) dkim=pass header.d=partner.example dmarc=pass',
      troubleScenarioId: 'ts-07',
      troubleQuestion: 'What key detail did the analyst miss in `Authentication-Results`?',
      troubleOptions: [
        'The email had a subject line',
        'Aligned DKIM passed (`d=partner.example`) and DMARC passed, explaining the forwarding-induced SPF fail',
        'MX records were deleted',
        'TLS encryption broke DKIM',
      ],
      troubleCorrect: 1,
      troubleHint: 'Look at BOTH `dkim=` and `dmarc=` alongside `spf=`.',
      advancedConcept: 'ARC (Authenticated Received Chain), BIMI, and Subdomain DMARC Policy (`sp=`)',
      additionalTools: ['Header analyzers (offline parsing)', 'SPF/DMARC syntax validators'],
      harderScenario: 'Detecting lookalike homoglyph domains (`at1asmeridian.example`) that pass their OWN SPF/DKIM/DMARC.',
      crossModuleDependency: 'Email header & infrastructure findings inform Module 09 (Social Engineering) detection and SOC phishing playbooks.',
      industryApplication: 'SOC Tier-1 analysts inspect email headers daily to triage user-reported phishing.',
      advancedChallenge: 'Explain why an attacker-owned lookalike domain can have `spf=pass dkim=pass dmarc=pass` and how analysts catch it anyway.',
      requiredArtifact: 'Lab 07 Annotated Email Header & Authentication Findings.',
      verificationPrompt: 'Explain why `Received:` headers are read bottom-to-top and how SPF, DKIM, and DMARC complement each other.',
      rubricPoints: ['Explains chronological bottom-to-top hop order', 'Accurately defines SPF, DKIM, DMARC', 'Notes forwarding caveat or trusted-boundary rule'],
      roles: ['SOC Analyst L1', 'Security Analyst', 'Email Security / Incident Response Trainee'],
      workplaceTasks: ['Phishing header triage', 'Auditing corporate SPF/DMARC posture', 'Tracing spoofed invoice campaigns'],
      interviewQuestions: [
        { question: 'How do SPF, DKIM, and DMARC work together?', strongAnswerTip: 'SPF validates sending IP, DKIM cryptographically signs content/domain, and DMARC ties alignment to the visible `From:` header plus defines policy (`none`/`quarantine`/`reject`).' },
      ],
      resumeEvidenceExample: 'Performed SMTP header hop analysis and SPF/DKIM/DMARC authentication triage on simulated phishing and forwarded messages.',
      jobSkills: ['Email Header Analysis', 'SPF/DKIM/DMARC Triage', 'Phishing Investigation', 'SMTP Fundamentals'],
      careerProgression: 'High-demand foundational skill for SOC L1, Phishing Response, and Threat Intelligence.',
    }),
  },
  {
    id: 'm02-methodology',
    code: 'M02.9',
    title: 'End-to-End Reconnaissance Workflow & Reporting',
    parentId: 'm02-root',
    order: 9,
    provenance: 'cyberbodha_supplementary',
    summary:
      'Execute a disciplined 8-stage reconnaissance workflow from scope and planning through correlation, evidence curation, and executive/technical reporting.',
    prerequisites: ['m02-foundations', 'm02-whois', 'm02-dns', 'm02-network', 'm02-email'],
    relatedIds: ['m02-ai-footprinting'],
    linkedLabId: 'lab-08',
    linkedConceptId: 'recon-workflow',
    sevenStage: buildSevenStage({
      what: 'A structured Reconnaissance Workflow turns isolated tool outputs into a repeatable, auditable intelligence cycle: Scope → Planning → Research → Collection → Correlation → Analysis → Evidence → Reporting.',
      why: 'Running random commands produces scattered screenshots; stakeholders need correlated, reproducible findings with clear confidence levels and actionable recommendations.',
      problemSolved: 'Bridges the gap between technical curiosity and professional cybersecurity consulting or SOC reporting.',
      whereUsed: 'Penetration testing pre-engagement, external exposure assessments, and workplace analyst tickets like `CB-RECON-01`.',
      prerequisites: ['All prior Module 02 technical domains'],
      terminology: [
        { term: 'Evidence Chain', definition: 'Traceable link from raw tool output + timestamp to analyst interpretation and final report claim.' },
        { term: 'Confidence Rating', definition: 'Explicit assessment (`High`, `Medium`, `Low`) of how strongly evidence supports a conclusion.' },
        { term: 'Limitations Section', definition: 'Honest disclosure of what was NOT tested, redacted, cached, or out of scope.' },
        { term: 'Executive Brief', definition: 'Decision-ready summary highlighting key exposures and priorities without raw command dumps.' },
      ],
      objective: 'Plan, execute, correlate, and report a complete authorized reconnaissance engagement without unsupported claims.',
      simple: 'A good recon report is like a doctor’s medical chart: it records what tests were run, what the lab numbers actually showed, what is certain vs. uncertain, and what steps to take next.',
      technical: 'Operational reconnaissance follows an intelligence lifecycle where every report claim binds to an Evidence ID (`EV-###`), provenance source, simulated/UTC timestamp, confidence score, and explicit analytical limitation.',
      realWorldExample: 'Correlating Lab 01 (indexed staging PDF), Lab 05 (`CNAME` to CDN), and Lab 07 (`p=none` DMARC on a subdomain) into a prioritized Atlas Meridian External Footprint Report.',
      analogy: 'Building a legal brief where every single factual statement cites a numbered exhibit.',
      diagramCaption: '8-Stage CyberBodha Reconnaissance Workflow — From Written Scope to Decision-Ready Report.',
      diagramNodes: [
        { id: 'm1', label: 'Scope & Plan', sub: 'Stages 1–2', detail: 'Confirm written authorization, boundaries, and collection objectives.' },
        { id: 'm2', label: 'Research & Collect', sub: 'Stages 3–4', detail: 'Execute passive first, then scoped active lookups across domains, DNS, network, email.' },
        { id: 'm3', label: 'Correlate & Analyze', sub: 'Stages 5–6', detail: 'Cross-verify across sources; eliminate false positives and label assumptions.' },
        { id: 'm4', label: 'Evidence & Report', sub: 'Stages 7–8', detail: 'Bind findings to Evidence IDs, document limitations, and brief stakeholders.' },
      ],
      diagramEdges: [
        { from: 'm1', to: 'm2', label: 'Authorizes' },
        { from: 'm2', to: 'm3', label: 'Feeds' },
        { from: 'm3', to: 'm4', label: 'Substantiates' },
      ],
      relatedConcept: 'AI-Assisted Footprinting',
      comparisonRows: [
        { dimension: 'Core Discipline', current: 'Human-led structured intelligence lifecycle & evidence chain', related: 'Using AI to accelerate synthesis while rigorously verifying outputs' },
        { dimension: 'Primary Risk', current: 'Skipping correlation or omitting limitations', related: 'Accepting hallucinated/unverified AI assertions' },
        { dimension: 'Final Output', current: 'Evidence-backed technical & executive report', related: 'Validated prompt + fact-checked analysis' },
      ],
      alternativeTeaching: 'Check every sentence in your report with the "Prove It" test: can you point to an Evidence ID (`EV-###`) that supports it? If not, either gather evidence, downgrade it to an assumption, or remove it.',
      misconceptions: [
        { myth: 'Adding limitations makes a report look weak.', reality: 'Senior managers and auditors trust reports MORE when scope boundaries, redactions, and caveats are transparently documented.' },
      ],
      guidedActivity: 'Complete the 8-stage mission workflow in Lab 08 and finalize workplace ticket `CB-RECON-01`.',
      steps: [
        'Confirm authorization & build a collection plan.',
        'Correlate findings from DNS, WHOIS, Network, Email, and Public Research.',
        'Assemble and export your Reconnaissance Report in the Portfolio.',
      ],
      linkedLabId: 'lab-08',
      miniPrompt: 'Which element makes a reconnaissance report credible to a security manager?',
      miniOptions: [
        'Pasting 40 pages of raw unedited terminal logs with no summary.',
        'Linking every finding to traceable Evidence IDs, explicit confidence ratings, scope limitations, and prioritized recommendations.',
        'Claiming 100% certainty even when WHOIS fields were redacted.',
        'Including unverified rumors to make the report longer.',
      ],
      miniCorrect: 1,
      miniExplain: 'Traceable evidence, honest confidence levels, and clear limitations separate professional analyst reporting from raw tool dumps.',
      troubleSymptom: 'Manager rejects a draft report because a "Critical Exposure" finding has no supporting evidence ID or timestamp.',
      troubleSnippet: 'Draft Claim: "Atlas Meridian has an unpatched VPN appliance." (No evidence linked; no source cited)',
      troubleScenarioId: 'ts-04',
      troubleQuestion: 'What must the analyst do before resubmitting the report?',
      troubleOptions: [
        'Change the severity from Critical to Medium without checking evidence.',
        'Either collect verifiable in-scope evidence supporting the claim or remove/downgrade the unsupported claim and document the limitation.',
        'Invent a screenshot timestamp.',
        'Cite a generic blog post about VPNs.',
      ],
      troubleCorrect: 1,
      troubleHint: 'Never ship an unsupported claim in a security report—verify it or remove it.',
      advancedConcept: 'MITRE ATT&CK Reconnaissance Mapping (TA0043) & Automated Evidence Pipelines',
      additionalTools: ['Recon-ng (concept)', 'Maltego (entity graphs)', 'MITRE ATT&CK TA0043 matrix'],
      harderScenario: 'Coordinating a multi-analyst recon engagement across 50 domains with unified deduplication and evidence tagging.',
      crossModuleDependency: 'Produces the authorized target list and risk context consumed by every subsequent CEH module.',
      industryApplication: 'Used in consulting engagements, internal red/blue purple-team exercises, and EASM reporting.',
      advancedChallenge: 'Map each of your `CB-RECON-01` findings to the corresponding MITRE ATT&CK Reconnaissance (TA0043) technique.',
      requiredArtifact: 'Completed Reconnaissance Report draft with linked Evidence IDs and Limitations.',
      verificationPrompt: 'Describe how you prioritized exposures in your report and what key limitation you disclosed.',
      rubricPoints: ['Cites specific Evidence IDs', 'Includes explicit limitations', 'Provides actionable remediation'],
      roles: ['Junior Security Analyst', 'Vulnerability Management Analyst', 'Junior Penetration Tester (with broader competencies)'],
      workplaceTasks: ['Writing client-ready exposure summaries', 'Maintaining evidence chains', 'Briefing engineering leads'],
      interviewQuestions: [
        { question: 'How do you structure a reconnaissance report for both executives and engineers?', strongAnswerTip: 'Lead with an executive summary and business risk/priorities, followed by scope/methodology, evidence-backed technical findings, limitations, and concrete remediation steps.' },
      ],
      resumeEvidenceExample: 'Delivered end-to-end External Footprint Review report (`CB-RECON-01`) with structured Evidence IDs, confidence ratings, limitations, and executive brief.',
      jobSkills: ['Security Reporting', 'Evidence Management', 'Risk Prioritization', 'Stakeholder Briefing'],
      careerProgression: 'Reporting clarity is one of the fastest differentiators for moving from L1/Intern to Mid-Level Security Analyst.',
    }),
  },
  {
    id: 'm02-ai-footprinting',
    code: 'M02.10',
    title: 'AI-Assisted Footprinting & Hallucination Verification',
    parentId: 'm02-root',
    order: 10,
    provenance: 'cyberbodha_supplementary',
    summary:
      'Use AI responsibly for query brainstorming, log summarization, and report structuring—while catching hallucinations, fabricated IPs/CVEs, and unsupported claims.',
    prerequisites: ['m02-methodology'],
    relatedIds: ['m02-search-intel', 'm02-methodology'],
    linkedLabId: 'lab-09',
    linkedConceptId: 'ai-verification',
    sevenStage: buildSevenStage({
      what: 'AI-Assisted Footprinting applies Large Language Models as workflow assistants—helping craft search queries, parse structured records, or organize checklists—while treating every factual claim from AI as UNTRUSTED until verified against primary evidence.',
      why: 'CEH v13 AI integrates AI workflows into ethical hacking, but LLMs confidently fabricate subdomains, IP addresses, WHOIS dates, and CVEs if analysts fail to verify outputs.',
      problemSolved: 'Teaches students to gain productivity from AI without introducing dangerous hallucinations or leaking sensitive client data into external AI tools.',
      whereUsed: 'Modern SOC triage, query generation, report editing, and structured OSINT summarization.',
      prerequisites: ['Reconnaissance evidence discipline', 'Data privacy & confidentiality rules'],
      terminology: [
        { term: 'Hallucination', definition: 'A fluent, confident-sounding AI statement (e.g., an invented subdomain or IP) with zero grounding in real evidence.' },
        { term: 'Grounding', definition: 'Supplying verified raw evidence directly in the prompt and constraining the AI to cite only provided inputs.' },
        { term: 'Prompt Hygiene', definition: 'Writing clear, scoped, evidence-bounded prompts while never pasting confidential client secrets into unauthorized public LLMs.' },
        { term: 'Verification Gate', definition: 'Mandatory human check comparing every AI-generated claim against primary tool output.' },
      ],
      objective: 'Audit simulated AI recon outputs, catch unsupported/fabricated claims, improve prompt specificity, and submit an evidence-verified report.',
      simple: 'An AI assistant is like a super-fast intern who writes great summaries—but sometimes invents phone numbers if you don’t hand them the actual directory and double-check every single number.',
      technical: 'Effective AI-assisted recon separates reasoning/formatting tasks (syntax generation, taxonomy grouping, executive rewrites) from ground-truth retrieval (which must come from deterministic tools like DNS/RDAP/headers) and enforces claim-by-claim evidence verification.',
      realWorldExample: 'A simulated AI output claims Atlas Meridian runs an exposed FTP server on `198.51.100.99` and has `DMARC p=reject`. Cross-checking Lab 05 & Lab 07 evidence proves `198.51.100.99` was never observed and DMARC is actually `p=quarantine`.',
      analogy: 'Using GPS routing software while still looking out the windshield at real road signs.',
      diagramCaption: 'AI Verification Gate — Grounded Prompt → AI Draft → Evidence Cross-Check → Verified Output.',
      diagramNodes: [
        { id: 'a1', label: 'Grounded Prompt', sub: 'Context + Constraints', detail: 'Provide verified records, define scope, forbid guessing outside supplied data.' },
        { id: 'a2', label: 'AI Draft Output', sub: 'Untrusted Hypothesis', detail: 'Treat every IP, domain, date, and severity claim as unverified.' },
        { id: 'a3', label: 'Evidence Diff', sub: 'Fact vs. Hallucination', detail: 'Compare each sentence against actual DNS, WHOIS, header, and search outputs.' },
        { id: 'a4', label: 'Human Sign-Off', sub: 'Accountable Analyst', detail: 'Only human-verified statements enter the final report.' },
      ],
      diagramEdges: [
        { from: 'a1', to: 'a2', label: 'Generates' },
        { from: 'a2', to: 'a3', label: 'Audited by' },
        { from: 'a3', to: 'a4', label: 'Approves' },
      ],
      relatedConcept: 'End-to-End Reconnaissance Workflow',
      comparisonRows: [
        { dimension: 'Best Use', current: 'Drafting queries, structuring notes, checking coverage gaps', related: 'Executing deterministic verification & owning final judgment' },
        { dimension: 'Source of Truth', current: 'NEVER a source of truth on its own', related: 'Primary logs, DNS/RDAP outputs, headers, and filings' },
        { dimension: 'Accountability', current: 'AI cannot sign off on security findings', related: 'Analyst holds 100% professional accountability' },
      ],
      alternativeTeaching: 'Use the **P-G-V Rule**: **P**rompt with constraints ("only use provided evidence"), **G**ate every factual claim against primary logs, and **V**eto anything you cannot prove.',
      misconceptions: [
        { myth: 'If an AI assistant lists specific IP addresses and CVEs, it must have scanned the target in real time.', reality: 'LLMs predict plausible-looking text—including realistic IP addresses and CVE IDs—even when completely disconnected from the target.' },
      ],
      guidedActivity: 'Audit the simulated AI recon summary in Lab 09, flag all hallucinated claims, rewrite the weak prompt, and submit a Validation Report.',
      steps: [
        'Compare each claim in the simulated AI summary against ground-truth Atlas evidence.',
        'Mark each claim as Verified, Partially Supported, or Hallucinated/Unsupported.',
        'Upgrade the vague prompt into a grounded, evidence-constrained prompt.',
      ],
      linkedLabId: 'lab-09',
      miniPrompt: 'An AI assistant summarizes your DNS output and adds: "Atlas Meridian also runs an unpatched Apache 2.4.49 server at `198.51.100.77`." That IP and version do not appear in any of your collected evidence. What is this?',
      miniOptions: [
        'A bonus finding you should include as High severity.',
        'An AI hallucination / unsupported claim that must be rejected and excluded unless independently verified within scope.',
        'Proof that the AI secretly ran Nmap.',
        'A valid DNS TXT record.',
      ],
      miniCorrect: 1,
      miniExplain: 'Claims absent from primary evidence are hallucinations and must never be copied into an analyst report.',
      troubleSymptom: 'Analyst pastes an AI-generated recon report straight into a client ticket, triggering a formal escalation over fabricated findings.',
      troubleSnippet: 'AI Output: "Confirmed exposed Jenkins at jenkins.atlasmeridian.example (198.51.100.200)." | Actual DNS: NXDOMAIN.',
      troubleScenarioId: 'ts-08',
      troubleQuestion: 'Which workflow safeguard would have prevented this mistake?',
      troubleOptions: [
        'Asking the AI "Are you sure?"',
        'Enforcing a mandatory Evidence-Diff Verification Gate linking every finding to a verified Evidence ID before reporting',
        'Making the prompt shorter',
        'Using a bigger font in the report',
      ],
      troubleCorrect: 1,
      troubleHint: 'Asking an AI if it is sure does not verify reality—primary tool evidence does.',
      advancedConcept: 'Prompt Engineering for SOC/OSINT Workflows & AI Data Leakage Governance',
      additionalTools: ['Local/Private LLM deployment (air-gapped concept)', 'Structured JSON output schemas'],
      harderScenario: 'Evaluating when confidential client scope documents must NOT be pasted into third-party public AI services.',
      crossModuleDependency: 'AI verification discipline applies across all CEH v13 AI modules (Scanning, Enumeration, Vulnerability Analysis, and Reporting).',
      industryApplication: 'Modern security teams adopt AI copilots with strict human-in-the-loop verification and DLP controls.',
      advancedChallenge: 'Design a 4-rule "Safe AI Usage Policy" for a junior SOC/recon analyst team.',
      requiredArtifact: 'Lab 09 AI Hallucination Audit & Grounded Prompt Upgrade.',
      verificationPrompt: 'Explain why an analyst must never treat an AI response as primary evidence, and give one technique for writing a grounded recon prompt.',
      rubricPoints: ['Explains hallucination risk', 'Describes grounding prompt with explicit constraints', 'Notes confidentiality/data-leakage hygiene'],
      roles: ['AI-Enabled SOC Analyst', 'Junior Security Analyst', 'Threat Intelligence Trainee'],
      workplaceTasks: ['Validating AI-assisted alert summaries', 'Building structured query templates', 'Auditing automated reports'],
      interviewQuestions: [
        { question: 'How do you safely use AI during reconnaissance or SOC analysis without risking hallucinations or data leaks?', strongAnswerTip: 'Never paste sensitive client data into unauthorized public LLMs, constrain prompts to supplied evidence, and verify every factual assertion against primary logs/records.' },
      ],
      resumeEvidenceExample: 'Audited simulated AI-assisted reconnaissance outputs for hallucinations, enforcing claim-level evidence grounding and prompt quality standards.',
      jobSkills: ['AI Output Verification', 'Prompt Engineering for Security', 'Critical Thinking', 'Data Privacy Governance'],
      careerProgression: 'Prepares learners for AI-augmented SOC, Threat Intelligence, and Security Engineering workflows.',
    }),
  },
];

export function parseOfficialSyllabusImport(rawText: string): {
  ok: boolean;
  nodes?: CurriculumNode[];
  sourceTitle?: string;
  error?: string;
} {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { ok: false, error: 'Input is empty. Paste a valid JSON array or indented Markdown TOC.' };
  }

  // Try JSON format first
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      const list = Array.isArray(parsed) ? parsed : parsed.nodes || parsed.topics;
      if (!Array.isArray(list) || list.length === 0) {
        return {
          ok: false,
          error: 'JSON must be an array of topic objects or { sourceTitle, nodes: [...] }.',
        };
      }
      const nodes: CurriculumNode[] = list.map((item: Record<string, unknown>, idx: number) => ({
        id: String(item.id || `official-${idx + 1}`),
        code: String(item.code || `2.${idx + 1}`),
        title: String(item.title || `Untitled Topic ${idx + 1}`),
        parentId: item.parentId ? String(item.parentId) : idx === 0 ? null : String(list[0].id || 'official-1'),
        order: typeof item.order === 'number' ? item.order : idx,
        provenance: 'official_imported',
        summary: String(
          item.summary || 'Imported verbatim from authorized official CEH v13 Module 02 syllabus.'
        ),
        prerequisites: Array.isArray(item.prerequisites)
          ? item.prerequisites.map(String)
          : [],
        relatedIds: Array.isArray(item.relatedIds) ? item.relatedIds.map(String) : [],
      }));
      return {
        ok: true,
        nodes,
        sourceTitle:
          typeof parsed.sourceTitle === 'string'
            ? parsed.sourceTitle
            : 'Imported Official CEH v13 Module 02 Syllabus',
      };
    } catch (err) {
      return {
        ok: false,
        error: `Invalid JSON: ${err instanceof Error ? err.message : 'parse error'}`,
      };
    }
  }

  // Parse indented Markdown / plain text TOC lines verbatim (preserving order & exact wording)
  const lines = trimmed
    .split(/\r?\n/)
    .map((l) => l.replace(/\t/g, '  '))
    .filter((l) => l.trim().length > 0);

  if (lines.length === 0) {
    return { ok: false, error: 'No topic lines detected.' };
  }

  const rootId = 'official-root';
  const nodes: CurriculumNode[] = [
    {
      id: rootId,
      code: 'M02',
      title: 'Official Module 02 — Imported Syllabus Root',
      parentId: null,
      order: 0,
      provenance: 'official_imported',
      summary: 'Canonical hierarchy imported verbatim from instructor-provided official Module 02 TOC.',
      prerequisites: [],
      relatedIds: [],
    },
  ];

  const stack: { indent: number; id: string }[] = [{ indent: -1, id: rootId }];
  lines.forEach((rawLine, index) => {
    const indent = rawLine.length - rawLine.trimStart().length;
    const cleanTitle = rawLine.trim().replace(/^[-*+]\s+/, '').replace(/^#+\s+/, '');
    while (stack.length > 1 && stack[stack.length - 1].indent >= indent) {
      stack.pop();
    }
    const parentId = stack[stack.length - 1].id;
    const id = `official-${index + 1}`;
    nodes.push({
      id,
      code: `OFF.${index + 1}`,
      title: cleanTitle,
      parentId,
      order: index + 1,
      provenance: 'official_imported',
      summary: 'Official syllabus topic imported verbatim. Link supplementary labs or notes as needed.',
      prerequisites: [],
      relatedIds: [],
    });
    stack.push({ indent, id });
  });

  return {
    ok: true,
    nodes,
    sourceTitle: 'Instructor-Imported Official CEH v13 Module 02 TOC',
  };
}
