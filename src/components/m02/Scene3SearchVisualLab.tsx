import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  ClipboardCopy,
  ExternalLink,
  FilePlus2,
  Globe,
  ShieldAlert,
  Terminal,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PilotLanguage } from '../../types/module01Pilot';
import { M02SubtopicId } from '../../types/module02Visual';
import { M02SearchTabId } from '../../data/module02Section0102Data';

interface TargetPreset {
  host: string;
  root: string;
  note: string;
  isCustom?: boolean;
}

const TARGET_PRESETS: TargetPreset[] = [
  {
    host: 'scanme.nmap.org',
    root: 'nmap.org',
    note: "Nmap project's public test host. Light scanning is explicitly welcome.",
  },
  {
    host: 'testphp.vulnweb.com',
    root: 'vulnweb.com',
    note: "Acunetix's intentionally vulnerable practice site.",
  },
  {
    host: 'demo.testfire.net',
    root: 'testfire.net',
    note: "IBM's AltoroMutual demo bank, built for security testing.",
  },
  {
    host: 'badssl.com',
    root: 'badssl.com',
    note: 'Purpose-built TLS test site (expired, wrong-host, weak-cipher subdomains).',
  },
  {
    host: 'custom',
    root: '',
    note: 'Use your own domain.',
    isCustom: true,
  },
];

const DORK_TEMPLATES: { template: string; desc: string }[] = [
  { template: 'site:{r}', desc: 'Everything Google has indexed for the domain. Your baseline.' },
  { template: 'site:{r} -site:www.{r}', desc: 'Removes the main website so only subdomains remain.' },
  { template: 'site:{r} filetype:pdf', desc: 'Indexed PDFs: brochures, drafts, manuals.' },
  { template: 'site:{r} inurl:login OR inurl:admin', desc: 'Login and admin portals that were indexed.' },
  { template: 'site:{r} intitle:"index of"', desc: 'Open directory listings.' },
  {
    template: 'site:{r} ext:php inurl:?id=',
    desc: 'Dynamic pages with parameters, a classic starting point for SQLi practice.',
  },
  {
    template: 'site:{r} filetype:log OR filetype:bak OR filetype:sql',
    desc: 'Stray logs, backups and dumps.',
  },
  {
    template: 'site:{r} "error" OR "warning" OR "stack trace"',
    desc: 'Pages leaking debug output.',
  },
];

const VPN_TLS_COMMANDS: { passive: boolean; cmd: string; desc: string }[] = [
  {
    passive: true,
    cmd: 'openssl s_client -connect {h}:443 -servername {h} </dev/null 2>/dev/null | openssl x509 -noout -subject -issuer -dates -ext subjectAltName',
    desc: 'Certificate subject, issuer, expiry and every hostname in the SAN list.',
  },
  {
    passive: true,
    cmd: 'curl -sI https://{h}/',
    desc: 'Response headers: server, cookies, HSTS, redirects.',
  },
  {
    passive: true,
    cmd: "curl -s 'https://crt.sh/?q=%25.{r}&output=json' | jq -r '.[].name_value' | sort -u",
    desc: 'Every subdomain that ever received a public certificate.',
  },
  {
    passive: true,
    cmd: 'dig +short {h} A AAAA; whois {r}',
    desc: 'Addresses and registration data.',
  },
  {
    passive: false,
    cmd: 'nmap -p443 --script ssl-cert,ssl-enum-ciphers {h}',
    desc: 'Enumerates TLS versions and ciphers. Sends probes to the target.',
  },
  {
    passive: false,
    cmd: 'testssl.sh --fast {h}',
    desc: 'Full TLS audit (github.com/testssl/testssl.sh). Active.',
  },
];

const SHODAN_COMMANDS: { passive: boolean; cmd: string; desc: string }[] = [
  {
    passive: true,
    cmd: 'curl -s https://internetdb.shodan.io/<IP>',
    desc: 'Keyless JSON: ports, CPEs, tags, CVEs.',
  },
  {
    passive: true,
    cmd: 'shodan host <IP>',
    desc: 'Full host profile with banners (needs API key).',
  },
  {
    passive: true,
    cmd: 'shodan search hostname:{r}',
    desc: 'Hosts whose reverse DNS or certificate mentions the domain.',
  },
  {
    passive: true,
    cmd: 'shodan search ssl.cert.subject.cn:{r}',
    desc: 'Pivot by certificate common name.',
  },
  {
    passive: true,
    cmd: 'censys view <IP>',
    desc: 'Second opinion from Censys (pip install censys).',
  },
];

interface TabDef {
  idx: 0 | 1 | 2 | 3;
  tag: string;
  title: string;
  subtopicId: M02SubtopicId;
  lab01TabId: M02SearchTabId;
}

const TABS: TabDef[] = [
  {
    idx: 0,
    tag: 'Web Index & Dorks',
    title: 'Google Operators & GHDB',
    subtopicId: 'm02-sub-google',
    lab01TabId: 'google-ops',
  },
  {
    idx: 1,
    tag: 'Draft + Analyst Audit',
    title: 'AI-Assisted Google Hacking',
    subtopicId: 'm02-sub-ai-dorking',
    lab01TabId: 'ai-dorking',
  },
  {
    idx: 2,
    tag: 'Perimeter Portals',
    title: 'VPN & TLS Footprinting',
    subtopicId: 'm02-sub-vpn',
    lab01TabId: 'vpn-footprint',
  },
  {
    idx: 3,
    tag: 'Banners, IP & Certs',
    title: 'Shodan & Multi-Engine Intel',
    subtopicId: 'm02-sub-shodan',
    lab01TabId: 'shodan',
  },
];

const SUBTOPIC_TO_TAB: Partial<Record<M02SubtopicId, 0 | 1 | 2 | 3>> = {
  'm02-sub-google': 0,
  'm02-sub-ghdb': 0,
  'm02-sub-ai-dorking': 1,
  'm02-sub-vpn': 2,
  'm02-sub-shodan': 3,
  'm02-sub-other-engines': 3,
};

interface LintLineResult {
  line: string;
  issues: string[];
}

interface Props {
  language: PilotLanguage;
  activeSubtopicId: M02SubtopicId;
  inspectedSubtopicIds: string[];
  completedCheckpoints?: string[];
  onSelectSubtopic: (subId: M02SubtopicId) => void;
  onCompleteCheckpoint?: (checkpointId: string) => void;
  onLaunchLivePractical: (subId: M02SubtopicId, tabId: M02SearchTabId) => void;
}

async function dohResolve(name: string, type: string): Promise<string[]> {
  const res = await fetch(
    `https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${encodeURIComponent(type)}`
  );
  const json = (await res.json()) as { Answer?: { data: string }[] };
  return (json.Answer || []).map((a) => a.data);
}

export const Scene3SearchVisualLab: React.FC<Props> = ({
  activeSubtopicId,
  inspectedSubtopicIds,
  onSelectSubtopic,
  onLaunchLivePractical,
}) => {
  const { addEvidence } = useApp();

  const [activeTabIdx, setActiveTabIdx] = useState<0 | 1 | 2 | 3>(
    SUBTOPIC_TO_TAB[activeSubtopicId] ?? 0
  );
  const [targetIdx, setTargetIdx] = useState<number>(0);
  const [customDomain, setCustomDomain] = useState('');
  const [customAuthorized, setCustomAuthorized] = useState(false);

  // Copy feedback keyed by button ID
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Tab 1 (AI Dork Linter)
  const [aiDorksInput, setAiDorksInput] = useState('');
  const [lintResults, setLintResults] = useState<LintLineResult[] | null>(null);

  // Tab 2 (Live DNS + crt.sh)
  const [vpnOutput, setVpnOutput] = useState('Press a button to query the real service.');
  const [vpnBusy, setVpnBusy] = useState(false);
  const [vpnHasResult, setVpnHasResult] = useState(false);

  // Tab 3 (Live Shodan InternetDB)
  const [shodanOutput, setShodanOutput] = useState('Press the button to query the real service.');
  const [shodanBusy, setShodanBusy] = useState(false);
  const [shodanHasResult, setShodanHasResult] = useState(false);

  // Evidence capture toast
  const [capturedToast, setCapturedToast] = useState<string | null>(null);

  // Sync tab when user clicks a Section 02 subtopic in the Left Syllabus
  useEffect(() => {
    const mapped = SUBTOPIC_TO_TAB[activeSubtopicId];
    if (mapped !== undefined && mapped !== activeTabIdx) {
      setActiveTabIdx(mapped);
    }
  }, [activeSubtopicId, activeTabIdx]);

  const preset = TARGET_PRESETS[targetIdx] || TARGET_PRESETS[0];
  const cleanCustom = customDomain
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '');
  const currentHost = preset.isCustom ? cleanCustom : preset.host;
  const currentRoot = preset.isCustom
    ? cleanCustom
        .split('.')
        .filter(Boolean)
        .slice(-2)
        .join('.')
    : preset.root;
  const targetReady = preset.isCustom ? Boolean(cleanCustom && customAuthorized) : true;

  const activeTabDef = TABS[activeTabIdx];

  const handleSelectTab = (idx: 0 | 1 | 2 | 3) => {
    setActiveTabIdx(idx);
    onSelectSubtopic(TABS[idx].subtopicId);
  };

  const handleCopy = (text: string, key: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1200);
  };

  const aiPromptText = `You are helping with an authorized passive OSINT assessment of ${
    currentRoot || 'TARGET'
  } only.\nDraft 6 Google dorks that find accidentally exposed drafts, directory listings, login portals and debug output.\nUse only operators Google currently supports. Every dork must contain site:${
    currentRoot || 'TARGET'
  }.\nDo not target credentials or personal data. Explain what each dork should reveal.`;

  const handleAuditDorks = () => {
    const root = currentRoot;
    const retired = ['cache:', 'related:', 'info:', 'link:', 'inbody:', 'allinurl:'];
    const lines = aiDorksInput
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) {
      setLintResults([]);
      return;
    }
    const evaluated: LintLineResult[] = lines.map((line) => {
      const issues: string[] = [];
      const sites = [...line.matchAll(/site:([^\s)]+)/gi)].map((m) => m[1].toLowerCase());
      if (sites.length === 0) issues.push('no site: scope');
      if (!root) {
        issues.push('enter a target domain first');
      } else {
        sites.forEach((s) => {
          if (!(s === root || s.endsWith(`.${root}`))) {
            issues.push(`out of scope: ${s}`);
          }
        });
      }
      retired.forEach((op) => {
        if (line.toLowerCase().includes(op)) {
          issues.push(`"${op}" is retired or unsupported`);
        }
      });
      if (/password|passwd|secret|api[_-]?key|ssn/i.test(line)) {
        issues.push('targets credentials or personal data');
      }
      return { line, issues };
    });
    setLintResults(evaluated);
    onSelectSubtopic('m02-sub-ai-dorking');
  };

  const handleLiveDns = async () => {
    if (!targetReady) {
      setVpnOutput('Check the authorization box and enter a domain first.');
      setVpnHasResult(false);
      return;
    }
    setVpnBusy(true);
    setVpnHasResult(false);
    setVpnOutput(`Querying dns.google for ${currentHost} / ${currentRoot} ...`);
    try {
      let out = '';
      for (const recType of ['A', 'AAAA', 'MX', 'NS', 'TXT', 'CAA']) {
        const lookupName = recType === 'A' || recType === 'AAAA' ? currentHost : currentRoot;
        const answers = await dohResolve(lookupName, recType);
        out += `${recType} (${lookupName})\n${
          answers.length ? answers.map((x) => `  ${x}`).join('\n') : '  (none)'
        }\n`;
      }
      setVpnOutput(out.trimEnd());
      setVpnHasResult(true);
      onSelectSubtopic('m02-sub-vpn');
    } catch (err) {
      setVpnOutput(`DNS lookup failed: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setVpnBusy(false);
    }
  };

  const handleLiveCrtSh = async () => {
    if (!targetReady) {
      setVpnOutput('Check the authorization box and enter a domain first.');
      setVpnHasResult(false);
      return;
    }
    setVpnBusy(true);
    setVpnHasResult(false);
    setVpnOutput(`Querying crt.sh for *.${currentRoot} (can take 10–30 seconds) ...`);
    try {
      const res = await fetch(
        `https://crt.sh/?q=${encodeURIComponent(`%.${currentRoot}`)}&output=json`
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const rows = (await res.json()) as { name_value?: string }[];
      const names = [
        ...new Set(
          rows.flatMap((row) =>
            String(row.name_value || '')
              .split('\n')
              .map((s) => s.trim())
              .filter(Boolean)
          )
        ),
      ].sort();
      const preview = names.slice(0, 150).join('\n');
      const extra = names.length > 150 ? `\n... ${names.length - 150} more` : '';
      setVpnOutput(
        `${rows.length} certificates, ${names.length} unique names for *.${currentRoot}\n\n${preview}${extra}`
      );
      setVpnHasResult(true);
      onSelectSubtopic('m02-sub-vpn');
    } catch (err) {
      setVpnOutput(
        `Your browser could not reach crt.sh directly (${
          err instanceof Error ? err.message : String(err)
        }). Use the crt.sh button below or run the curl command in your terminal.`
      );
    } finally {
      setVpnBusy(false);
    }
  };

  const handleLiveShodanInternetDb = async () => {
    if (!targetReady) {
      setShodanOutput('Check the authorization box and enter a domain first.');
      setShodanHasResult(false);
      return;
    }
    setShodanBusy(true);
    setShodanHasResult(false);
    setShodanOutput(`Resolving ${currentHost} via dns.google ...`);
    try {
      const ips = await dohResolve(currentHost, 'A');
      if (ips.length === 0) {
        setShodanOutput(`No A record found for ${currentHost}.`);
        return;
      }
      let out = '';
      for (const ip of ips) {
        const res = await fetch(`https://internetdb.shodan.io/${encodeURIComponent(ip)}`);
        out += `${ip}\n`;
        if (res.ok) {
          out += `${JSON.stringify(await res.json(), null, 2)}\n\n`;
        } else {
          out += `  Shodan InternetDB has no data for this IP (HTTP ${res.status})\n\n`;
        }
      }
      setShodanOutput(out.trimEnd());
      setShodanHasResult(true);
      onSelectSubtopic('m02-sub-shodan');
    } catch (err) {
      setShodanOutput(
        `Lookup failed: ${
          err instanceof Error ? err.message : String(err)
        }. Run curl -s https://internetdb.shodan.io/<IP> in your terminal instead.`
      );
    } finally {
      setShodanBusy(false);
    }
  };

  const handleLogRealFinding = (sourceLabel: string, rawText: string, tags: string[]) => {
    const snippet = rawText.split('\n').slice(0, 6).join(' | ').slice(0, 260);
    const ev = addEvidence({
      source: `Scene 3 Live Passive Recon — ${sourceLabel}`,
      simulatedTimestamp: `${new Date().toISOString().slice(0, 19).replace('T', ' ')} UTC (Real Lookup)`,
      finding: `[${currentHost || currentRoot}] ${snippet}`,
      interpretation: `Observed via real passive public lookup (${sourceLabel}) on authorized test target ${currentHost || currentRoot}.`,
      confidence: 'High',
      relevance: 'High',
      limitations:
        'Public passive telemetry (DNS/CT/InternetDB cache); verify scope and current live exposure before remediation or active validation.',
      tags: ['live-passive-recon', ...tags],
      skillLinks: ['Tool familiarity', 'Evidence accuracy'],
      labId: 'lab-01',
    });
    setCapturedToast(`Logged live passive finding as ${ev.id} in Evidence Portfolio!`);
    window.setTimeout(() => setCapturedToast(null), 4500);
  };

  const formatCmd = (template: string) =>
    template.replace(/{h}/g, currentHost || 'target').replace(/{r}/g, currentRoot || 'target');

  return (
    <div className="cb-stack cb-m01-scene-enter">
      {/* Real Targets, Real Lookups Notice */}
      <div
        className="cb-card-amber"
        style={{ padding: '10px 12px', fontSize: 13, lineHeight: 1.5 }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
          <ShieldAlert size={16} color="#b45309" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Real targets, real lookups.</strong> Nothing here is simulated. Lookups run from
            your own browser against public services (<code>dns.google</code>, <code>crt.sh</code>,{' '}
            <code>internetdb.shodan.io</code>). Active commands (<code>nmap</code>,{' '}
            <code>testssl.sh</code>) send packets to the target, so run them only on assets you own
            or that publish permission for testing.
          </div>
        </div>
      </div>

      {/* Target Selector Bar + Bridge to Simulated Lab 01 */}
      <div className="cb-card cb-stack-sm" style={{ padding: 12 }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 8,
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', flex: 1 }}>
            <label htmlFor="m02-live-target" style={{ fontWeight: 700, fontSize: 13 }}>
              Target
            </label>
            <select
              id="m02-live-target"
              className="cb-select cb-mono"
              style={{ width: 'auto', minWidth: 210 }}
              value={targetIdx}
              onChange={(e) => setTargetIdx(Number(e.target.value))}
            >
              {TARGET_PRESETS.map((t, idx) => (
                <option key={t.host} value={idx}>
                  {t.isCustom ? 'My own domain (custom)' : t.host}
                </option>
              ))}
            </select>

            {preset.isCustom && (
              <>
                <input
                  type="text"
                  className="cb-input cb-mono"
                  style={{ flex: 1, minWidth: 190 }}
                  placeholder="your-own-domain.com"
                  aria-label="Custom domain"
                  value={customDomain}
                  onChange={(e) => setCustomDomain(e.target.value)}
                />
                <label
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 12.5,
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={customAuthorized}
                    onChange={(e) => setCustomAuthorized(e.target.checked)}
                  />
                  I own this or have written permission
                </label>
              </>
            )}
          </div>

          <div className="cb-row" style={{ gap: 6 }}>
            <span className="cb-badge cb-badge-blue">
              {Math.min(inspectedSubtopicIds.length, 4)}/4 Tracks Explored
            </span>
            <button
              type="button"
              className="cb-btn cb-btn-sm cb-btn-blue"
              onClick={() => onLaunchLivePractical(activeTabDef.subtopicId, activeTabDef.lab01TabId)}
            >
              Atlas Sim Lab (Scene 5) <ArrowUpRight size={12} />
            </button>
          </div>
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{preset.note}</div>
      </div>

      {capturedToast && (
        <div
          className="cb-card-green"
          style={{ padding: '8px 12px', fontSize: 12.5, display: 'flex', alignItems: 'center', gap: 6 }}
          role="status"
        >
          <CheckCircle2 size={15} color="#059669" />
          <strong>{capturedToast}</strong>
        </div>
      )}

      {/* 4 Live Passive Recon Mechanism Tabs (Balanced 2x2 Grid, Synchronized with Right Panel) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: 8,
        }}
      >
        {TABS.map((t) => {
          const on = activeTabIdx === t.idx;
          return (
            <button
              key={t.idx}
              type="button"
              onClick={() => handleSelectTab(t.idx)}
              style={{
                background: on ? '#eff6ff' : '#ffffff',
                border: on ? '1.5px solid #1d4ed8' : '1px solid var(--border-light)',
                borderRadius: 10,
                padding: '10px 11px',
                textAlign: 'left',
                cursor: 'pointer',
                font: 'inherit',
              }}
            >
              <span
                style={{
                  display: 'inline-block',
                  background: on ? '#dbeafe' : '#e8edf5',
                  color: on ? '#1e40af' : '#334155',
                  borderRadius: 99,
                  padding: '1px 8px',
                  fontSize: 10.5,
                  fontWeight: 700,
                }}
              >
                {t.tag}
              </span>
              <div style={{ fontWeight: 700, fontSize: 13, marginTop: 5, color: 'var(--navy-950)' }}>
                {t.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* TAB 0: Google Operators & GHDB */}
      {activeTabIdx === 0 && (
        <section
          className="cb-card cb-stack-sm"
          style={{ borderTop: '3px solid #1d4ed8' }}
        >
          <h3 style={{ margin: 0, fontSize: 17, color: 'var(--navy-950)' }}>
            Google Operators &amp; GHDB
          </h3>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
            Every row opens a real search. Edit the target above and the dorks follow. Each operator
            removes a class of results.
          </p>

          <div className="cb-stack-sm" style={{ gap: 6 }}>
            {DORK_TEMPLATES.map((d, i) => {
              const q = d.template.replace(/{r}/g, currentRoot || 'target');
              const enc = encodeURIComponent(q);
              const copyId = `dork-${i}`;
              return (
                <div
                  key={d.template}
                  style={{
                    borderBottom: '1px solid var(--border-light)',
                    padding: '8px 0',
                  }}
                >
                  <code
                    className="cb-mono"
                    style={{
                      display: 'block',
                      background: '#f1f5f9',
                      padding: '6px 8px',
                      borderRadius: 6,
                      wordBreak: 'break-all',
                      fontSize: 12,
                      marginBottom: 4,
                      color: '#0f172a',
                    }}
                  >
                    {q}
                  </code>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>
                    {d.desc}
                  </div>
                  <div className="cb-row" style={{ gap: 6, flexWrap: 'wrap' }}>
                    <a
                      className="cb-btn cb-btn-sm"
                      target="_blank"
                      rel="noopener noreferrer"
                      href={`https://www.google.com/search?q=${enc}`}
                    >
                      Google <ExternalLink size={11} />
                    </a>
                    <a
                      className="cb-btn cb-btn-sm"
                      target="_blank"
                      rel="noopener noreferrer"
                      href={`https://www.bing.com/search?q=${enc}`}
                    >
                      Bing <ExternalLink size={11} />
                    </a>
                    <a
                      className="cb-btn cb-btn-sm"
                      target="_blank"
                      rel="noopener noreferrer"
                      href={`https://duckduckgo.com/?q=${enc}`}
                    >
                      DuckDuckGo <ExternalLink size={11} />
                    </a>
                    <button
                      type="button"
                      className="cb-btn cb-btn-sm cb-btn-ghost"
                      onClick={() => handleCopy(q, copyId)}
                    >
                      <ClipboardCopy size={11} /> {copiedKey === copyId ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div
            className="cb-row"
            style={{ gap: 6, flexWrap: 'wrap', fontSize: 12, color: 'var(--text-muted)', paddingTop: 4 }}
          >
            <span>Full dork library:</span>
            <a
              className="cb-btn cb-btn-sm"
              target="_blank"
              rel="noopener noreferrer"
              href="https://www.exploit-db.com/google-hacking-database"
            >
              Exploit-DB GHDB <ExternalLink size={11} />
            </a>
            <a
              className="cb-btn cb-btn-sm"
              target="_blank"
              rel="noopener noreferrer"
              href="https://support.google.com/websearch/answer/2466433"
            >
              Google operator docs <ExternalLink size={11} />
            </a>
            <a
              className="cb-btn cb-btn-sm"
              target="_blank"
              rel="noopener noreferrer"
              href="https://search.google.com/search-console"
            >
              Search Console (remove exposed pages) <ExternalLink size={11} />
            </a>
          </div>
        </section>
      )}

      {/* TAB 1: AI-Assisted Google Hacking: Draft, Lint, Audit */}
      {activeTabIdx === 1 && (
        <section
          className="cb-card cb-stack-sm"
          style={{ borderTop: '3px solid #1d4ed8' }}
        >
          <h3 style={{ margin: 0, fontSize: 17, color: 'var(--navy-950)' }}>
            AI-assisted Google hacking: draft, lint, audit
          </h3>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
            1. Copy the prompt into any AI assistant. 2. Paste its dorks (one per line) below. 3.
            The linter checks scope and operator validity. 4. Open only the ones that pass.
          </p>

          <textarea
            className="cb-input cb-mono"
            style={{ minHeight: 112, fontSize: 12 }}
            readOnly
            value={aiPromptText}
            aria-label="AI dork drafting prompt"
          />

          <div className="cb-row" style={{ gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="cb-btn cb-btn-sm"
              onClick={() => handleCopy(aiPromptText, 'ai-prompt')}
            >
              <ClipboardCopy size={12} /> {copiedKey === 'ai-prompt' ? 'Copied' : 'Copy prompt'}
            </button>
            <a
              className="cb-btn cb-btn-sm"
              target="_blank"
              rel="noopener noreferrer"
              href="https://claude.ai/new"
            >
              Open Claude <ExternalLink size={11} />
            </a>
          </div>

          <textarea
            className="cb-input cb-mono"
            style={{ minHeight: 110, fontSize: 12 }}
            placeholder={`Paste the AI's dorks here, one per line\nExample: site:${currentRoot || 'nmap.org'} filetype:pdf`}
            value={aiDorksInput}
            onChange={(e) => setAiDorksInput(e.target.value)}
            aria-label="Paste AI dorks to audit"
          />

          <div className="cb-row" style={{ gap: 8 }}>
            <button type="button" className="cb-btn cb-btn-primary" onClick={handleAuditDorks}>
              Audit dorks
            </button>
          </div>

          {lintResults !== null && (
            <div className="cb-stack-sm" style={{ gap: 5 }}>
              {lintResults.length === 0 ? (
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  Paste some dorks first.
                </div>
              ) : (
                lintResults.map((res, idx) =>
                  res.issues.length > 0 ? (
                    <div
                      key={`${idx}-${res.line}`}
                      style={{
                        color: '#b91c1c',
                        background: '#fef2f2',
                        border: '1px solid #fecaca',
                        borderRadius: 8,
                        padding: '7px 10px',
                        fontSize: 12.5,
                      }}
                    >
                      <div className="cb-mono" style={{ fontWeight: 700 }}>
                        ✗ {res.line}
                      </div>
                      <div style={{ marginTop: 2 }}>{res.issues.join('; ')}</div>
                    </div>
                  ) : (
                    <div
                      key={`${idx}-${res.line}`}
                      style={{
                        color: '#047857',
                        background: '#ecfdf5',
                        border: '1px solid #a7f3d0',
                        borderRadius: 8,
                        padding: '7px 10px',
                        fontSize: 12.5,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                        flexWrap: 'wrap',
                      }}
                    >
                      <span className="cb-mono" style={{ fontWeight: 700 }}>
                        ✓ {res.line}
                      </span>
                      <a
                        className="cb-btn cb-btn-sm"
                        target="_blank"
                        rel="noopener noreferrer"
                        href={`https://www.google.com/search?q=${encodeURIComponent(res.line)}`}
                      >
                        Open in Google <ExternalLink size={11} />
                      </a>
                    </div>
                  )
                )
              )}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: VPN & TLS Footprinting */}
      {activeTabIdx === 2 && (
        <section
          className="cb-card cb-stack-sm"
          style={{ borderTop: '3px solid #1d4ed8' }}
        >
          <h3 style={{ margin: 0, fontSize: 17, color: 'var(--navy-950)' }}>
            VPN &amp; TLS footprinting
          </h3>
          <div style={{ fontSize: 13 }}>
            <strong>Live lookups</strong> (passive, run from your browser):
          </div>

          <div className="cb-row" style={{ gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="cb-btn cb-btn-primary"
              disabled={vpnBusy}
              onClick={handleLiveDns}
            >
              <Globe size={14} /> {vpnBusy ? 'Querying…' : 'DNS records'}
            </button>
            <button
              type="button"
              className="cb-btn cb-btn-blue"
              disabled={vpnBusy}
              onClick={handleLiveCrtSh}
            >
              Certificate Transparency (crt.sh)
            </button>
            {vpnHasResult && (
              <button
                type="button"
                className="cb-btn cb-btn-sm"
                onClick={() =>
                  handleLogRealFinding('DNS / Certificate Transparency', vpnOutput, ['dns', 'tls-ct'])
                }
              >
                <FilePlus2 size={13} /> Save to Evidence Portfolio
              </button>
            )}
          </div>

          <pre
            className="cb-terminal"
            style={{ maxHeight: 300, overflow: 'auto', whiteSpace: 'pre-wrap', margin: 0 }}
          >
            {vpnOutput}
          </pre>

          <div style={{ fontSize: 13, fontWeight: 700, marginTop: 4 }}>
            <Terminal size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />
            Terminal commands for your own machine:
          </div>
          <div className="cb-stack-sm" style={{ gap: 6 }}>
            {VPN_TLS_COMMANDS.map((c, i) => {
              const formatted = formatCmd(c.cmd);
              const copyId = `vpn-cmd-${i}`;
              return (
                <div
                  key={c.cmd}
                  style={{ borderBottom: '1px solid var(--border-light)', padding: '7px 0' }}
                >
                  <code
                    className="cb-mono"
                    style={{
                      display: 'block',
                      background: '#f1f5f9',
                      padding: '6px 8px',
                      borderRadius: 6,
                      wordBreak: 'break-all',
                      fontSize: 12,
                      marginBottom: 5,
                      color: '#0f172a',
                    }}
                  >
                    {formatted}
                  </code>
                  <div className="cb-row" style={{ gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                    <span className={`cb-badge ${c.passive ? 'cb-badge-green' : 'cb-badge-red'}`}>
                      {c.passive ? 'passive' : 'active'}
                    </span>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)', flex: 1 }}>
                      {c.desc}
                    </span>
                    <button
                      type="button"
                      className="cb-btn cb-btn-sm"
                      onClick={() => handleCopy(formatted, copyId)}
                    >
                      <ClipboardCopy size={11} /> {copiedKey === copyId ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="cb-row" style={{ gap: 6, flexWrap: 'wrap', fontSize: 12, color: 'var(--text-muted)' }}>
            <span>Open in browser:</span>
            <a
              className="cb-btn cb-btn-sm"
              target="_blank"
              rel="noopener noreferrer"
              href={`https://www.ssllabs.com/ssltest/analyze.html?d=${encodeURIComponent(currentHost)}`}
            >
              SSL Labs <ExternalLink size={11} />
            </a>
            <a
              className="cb-btn cb-btn-sm"
              target="_blank"
              rel="noopener noreferrer"
              href={`https://crt.sh/?q=%25.${encodeURIComponent(currentRoot)}`}
            >
              crt.sh <ExternalLink size={11} />
            </a>
            <a
              className="cb-btn cb-btn-sm"
              target="_blank"
              rel="noopener noreferrer"
              href={`https://www.hardenize.com/report/${encodeURIComponent(currentHost)}`}
            >
              Hardenize <ExternalLink size={11} />
            </a>
          </div>
        </section>
      )}

      {/* TAB 3: Shodan & Multi-Engine Intel */}
      {activeTabIdx === 3 && (
        <section
          className="cb-card cb-stack-sm"
          style={{ borderTop: '3px solid #1d4ed8' }}
        >
          <h3 style={{ margin: 0, fontSize: 17, color: 'var(--navy-950)' }}>
            Shodan &amp; multi-engine intel
          </h3>

          <div className="cb-row" style={{ gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              type="button"
              className="cb-btn cb-btn-primary"
              disabled={shodanBusy}
              onClick={handleLiveShodanInternetDb}
            >
              {shodanBusy ? 'Resolving & Querying…' : 'Resolve and query Shodan InternetDB'}
            </button>
            {shodanHasResult && (
              <button
                type="button"
                className="cb-btn cb-btn-sm"
                onClick={() =>
                  handleLogRealFinding('Shodan InternetDB', shodanOutput, ['shodan', 'internetdb'])
                }
              >
                <FilePlus2 size={13} /> Save to Evidence Portfolio
              </button>
            )}
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Free, no API key. Shows ports, CPEs, tags and known CVEs Shodan has seen on each IP.
            </span>
          </div>

          <pre
            className="cb-terminal"
            style={{ maxHeight: 300, overflow: 'auto', whiteSpace: 'pre-wrap', margin: 0 }}
          >
            {shodanOutput}
          </pre>

          <div style={{ fontSize: 13, fontWeight: 700, marginTop: 4 }}>
            <Terminal size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />
            Terminal commands (Shodan and Censys need free accounts for the CLI):
          </div>
          <div className="cb-stack-sm" style={{ gap: 6 }}>
            {SHODAN_COMMANDS.map((c, i) => {
              const formatted = formatCmd(c.cmd);
              const copyId = `shodan-cmd-${i}`;
              return (
                <div
                  key={c.cmd}
                  style={{ borderBottom: '1px solid var(--border-light)', padding: '7px 0' }}
                >
                  <code
                    className="cb-mono"
                    style={{
                      display: 'block',
                      background: '#f1f5f9',
                      padding: '6px 8px',
                      borderRadius: 6,
                      wordBreak: 'break-all',
                      fontSize: 12,
                      marginBottom: 5,
                      color: '#0f172a',
                    }}
                  >
                    {formatted}
                  </code>
                  <div className="cb-row" style={{ gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                    <span className="cb-badge cb-badge-green">passive</span>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)', flex: 1 }}>
                      {c.desc}
                    </span>
                    <button
                      type="button"
                      className="cb-btn cb-btn-sm"
                      onClick={() => handleCopy(formatted, copyId)}
                    >
                      <ClipboardCopy size={11} /> {copiedKey === copyId ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="cb-row" style={{ gap: 6, flexWrap: 'wrap', fontSize: 12, color: 'var(--text-muted)' }}>
            <span>Search engines:</span>
            {[
              ['Shodan', `https://www.shodan.io/search?query=hostname:${encodeURIComponent(currentRoot)}`],
              ['Censys', `https://search.censys.io/search?resource=hosts&q=${encodeURIComponent(currentRoot)}`],
              ['FOFA', 'https://en.fofa.info'],
              ['ZoomEye', 'https://www.zoomeye.ai'],
              ['GreyNoise', 'https://viz.greynoise.io'],
              ['Shodan Monitor', 'https://monitor.shodan.io'],
            ].map(([label, href]) => (
              <a
                key={label}
                className="cb-btn cb-btn-sm"
                target="_blank"
                rel="noopener noreferrer"
                href={href}
              >
                {label} <ExternalLink size={11} />
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
