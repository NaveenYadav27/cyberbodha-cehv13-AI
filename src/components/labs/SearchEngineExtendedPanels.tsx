import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Database,
  Globe,
  Lock,
  PlusCircle,
  Radar,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  AI_DORK_CANDIDATES,
  AiDorkCandidate,
  GhdbEntry,
  OTHER_SEARCH_ENGINE_FINDINGS,
  OtherEngineResult,
  ShodanHostRecord,
  SIMULATED_GHDB_ENTRIES,
  SIMULATED_SHODAN_HOSTS,
} from '../../data/module02Section0102Data';

interface SharedPanelProps {
  markStep: (stepId: string) => void;
  onCaptureBanner: (msg: string) => void;
}

/* ==================== VISUAL QUERY FUNNEL FOR GOOGLE OPERATORS ==================== */
export const GoogleQueryFunnelVisual: React.FC<{ query: string; matchCount: number }> = ({
  query,
  matchCount,
}) => {
  const hasSite = query.toLowerCase().includes('site:');
  const hasArtifact =
    query.toLowerCase().includes('filetype:') ||
    query.toLowerCase().includes('inurl:') ||
    query.toLowerCase().includes('intitle:');
  const hasExclude = query.includes('-site:') || /\s-\w+/.test(query);

  return (
    <div className="cb-card" style={{ padding: 12 }}>
      <div className="cb-between" style={{ marginBottom: 6 }}>
        <strong style={{ fontSize: 13, color: 'var(--navy-950)' }}>
          Visual Search Operator Funnel (Passive Cache — Zero Target Packets)
        </strong>
        <span className="cb-badge cb-badge-blue">Simulated Search Index</span>
      </div>
      <div className="cb-svg-canvas" style={{ padding: 6 }}>
        <svg viewBox="0 0 740 102" width="100%" style={{ display: 'block', minHeight: 88 }} role="img" aria-label="Search query narrowing funnel">
          {[
            { x: 16, w: 158, title: '1. Public Web Index', sub: 'Billions of pages', active: true, col: '#17365d' },
            { x: 202, w: 158, title: '2. Domain Scope', sub: hasSite ? 'site: ACTIVE' : 'Add site: filter', active: hasSite, col: '#1d4ed8' },
            { x: 388, w: 158, title: '3. Signal + Exclusion', sub: hasArtifact || hasExclude ? 'Operators ACTIVE' : 'Add filetype:/inurl:/-', active: hasArtifact || hasExclude, col: '#047857' },
            { x: 574, w: 150, title: '4. High-Signal Hits', sub: `${matchCount} Atlas result(s)`, active: true, col: matchCount <= 4 ? '#059669' : '#d97706' },
          ].map((box, idx, arr) => (
            <g key={box.title}>
              {idx < arr.length - 1 && (
                <line
                  x1={box.x + box.w}
                  y1={51}
                  x2={arr[idx + 1].x}
                  y2={51}
                  stroke={box.active ? box.col : '#cbd5e1'}
                  strokeWidth="2.4"
                  className={box.active ? 'cb-svg-flow' : undefined}
                />
              )}
              <rect
                x={box.x}
                y={16}
                width={box.w}
                height={70}
                rx="9"
                fill={box.active ? '#f8fbff' : '#ffffff'}
                stroke={box.active ? box.col : '#cbd5e1'}
                strokeWidth={box.active ? 2 : 1.3}
              />
              <text x={box.x + box.w / 2} y={44} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#0f1f38">
                {box.title}
              </text>
              <text x={box.x + box.w / 2} y={64} textAnchor="middle" fontSize="9.5" fontWeight="700" fill={box.active ? box.col : '#64748b'}>
                {box.sub}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
};

/* ==================== TAB 2: GOOGLE HACKING DATABASE (GHDB) ==================== */
export const GhdbExplorerPanel: React.FC<SharedPanelProps> = ({ markStep, onCaptureBanner }) => {
  const { addEvidence } = useApp();
  const [category, setCategory] = useState<string>('All');
  const [testedIds, setTestedIds] = useState<string[]>([]);
  const [capturedIds, setCapturedIds] = useState<string[]>([]);

  const categories = [
    'All',
    'Files Containing Juicy Info',
    'Footholds & Portals',
    'Sensitive Directories',
    'Error Messages',
    'Advisories & Config Hints',
  ];

  const entries =
    category === 'All'
      ? SIMULATED_GHDB_ENTRIES
      : SIMULATED_GHDB_ENTRIES.filter((e) => e.category === category);

  const testDork = (entry: GhdbEntry) => {
    if (!testedIds.includes(entry.id)) {
      setTestedIds((prev) => [...prev, entry.id]);
    }
    markStep('explore-ghdb-shodan');
  };

  const captureGhdb = (entry: GhdbEntry) => {
    const ev = addEvidence({
      source: 'Lab 01 (Sec 02) — Simulated GHDB Dork Audit',
      simulatedTimestamp: 'Indexed 2026-11-26',
      finding: `[GHDB: ${entry.category}] ${entry.simulatedHitTitle} (${entry.simulatedHitUrl})`,
      interpretation: `${entry.purpose} Defensive Countermeasure: ${entry.countermeasure}`,
      confidence: 'High',
      relevance: entry.riskLevel === 'High' ? 'Critical' : entry.riskLevel === 'Medium' ? 'High' : 'Low',
      limitations: 'Simulated GHDB lookup against fictional Atlas Meridian index; verify live status within written scope.',
      tags: ['ghdb', 'search-intel', entry.riskLevel.toLowerCase()],
      skillLinks: ['Tool familiarity', 'Evidence accuracy'],
      labId: 'lab-01',
    });
    setCapturedIds((prev) => [...prev, entry.id]);
    markStep('capture-ev');
    markStep('explore-ghdb-shodan');
    onCaptureBanner(`Captured GHDB finding ${ev.id} into Evidence Portfolio!`);
  };

  return (
    <div className="cb-stack">
      <div className="cb-card-blue cb-between">
        <div>
          <strong style={{ fontSize: 14, color: 'var(--navy-950)' }}>
            Google Hacking Database (GHDB) — Simulated Defensive Audit Browser
          </strong>
          <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
            Inspect categorized dork signatures used by security teams to uncover exposed files,
            portals, directory listings, and debug traces on <code className="cb-mono">atlasmeridian.example</code>.
          </div>
        </div>
        <span className="cb-badge cb-badge-amber">Simulated GHDB Catalog</span>
      </div>

      <div className="cb-row" style={{ gap: 6 }}>
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`cb-btn cb-btn-sm ${category === cat ? 'cb-btn-primary' : ''}`}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="cb-stack-sm">
        {entries.map((entry) => {
          const tested = testedIds.includes(entry.id);
          return (
            <div key={entry.id} className="cb-card cb-stack-sm">
              <div className="cb-between">
                <div className="cb-row" style={{ gap: 6 }}>
                  <span className="cb-badge cb-badge-blue">{entry.category}</span>
                  <span
                    className={`cb-badge ${
                      entry.riskLevel === 'High'
                        ? 'cb-badge-red'
                        : entry.riskLevel === 'Medium'
                        ? 'cb-badge-amber'
                        : 'cb-badge-green'
                    }`}
                  >
                    Risk: {entry.riskLevel}
                  </span>
                </div>
                <button
                  type="button"
                  className="cb-btn cb-btn-sm cb-btn-primary"
                  onClick={() => testDork(entry)}
                >
                  <Search size={13} /> {tested ? 'Re-test Dork' : 'Test Safely on Atlas Meridian'}
                </button>
              </div>

              <div className="cb-mono" style={{ background: '#0f1c2e', color: '#93c5fd', padding: '7px 10px', borderRadius: 6, fontSize: 12 }}>
                {entry.dork}
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>{entry.purpose}</div>

              {tested && (
                <div className={entry.atlasMatch ? 'cb-card-alert' : 'cb-card-green'} style={{ padding: '10px 12px', fontSize: 12.5 }}>
                  <div className="cb-between" style={{ marginBottom: 4 }}>
                    <strong>{entry.simulatedHitTitle}</strong>
                    <span className="cb-badge cb-badge-navy">
                      {entry.atlasMatch ? 'EXPOSURE FOUND' : 'CLEAN / HARDENED'}
                    </span>
                  </div>
                  <div className="cb-mono" style={{ fontSize: 11.5, marginBottom: 4 }}>{entry.simulatedHitUrl}</div>
                  <div style={{ marginBottom: 6 }}>{entry.simulatedSnippet}</div>
                  <div className="cb-between" style={{ paddingTop: 6, borderTop: '1px solid rgba(0,0,0,0.08)' }}>
                    <span>
                      <strong>Countermeasure:</strong> {entry.countermeasure}
                    </span>
                    <button
                      type="button"
                      className="cb-btn cb-btn-sm cb-btn-blue"
                      onClick={() => captureGhdb(entry)}
                    >
                      <PlusCircle size={12} /> {capturedIds.includes(entry.id) ? 'Captured ✓' : 'Capture Evidence'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ==================== TAB 3: AI-ASSISTED GOOGLE HACKING + VERIFICATION GATE ==================== */
export const AiGoogleHackingPanel: React.FC<SharedPanelProps> = ({ markStep, onCaptureBanner }) => {
  const { addEvidence } = useApp();
  const [decisions, setDecisions] = useState<Record<string, 'approve' | 'fix' | 'reject'>>({});
  const [capturedIds, setCapturedIds] = useState<string[]>([]);

  const handleDecision = (item: AiDorkCandidate, choice: 'approve' | 'fix' | 'reject') => {
    setDecisions((prev) => ({ ...prev, [item.id]: choice }));
    const correctChoice =
      item.verdict === 'valid_in_scope'
        ? 'approve'
        : item.verdict === 'syntax_defect'
        ? 'fix'
        : 'reject';
    if (choice === correctChoice) {
      markStep('verify-ai-dork');
    }
  };

  const captureVerifiedAi = (item: AiDorkCandidate) => {
    const ev = addEvidence({
      source: 'Lab 01 (Sec 02) — AI-Assisted Dork Verification Gate',
      simulatedTimestamp: 'Verified 2026-11-28',
      finding: `Verified AI-Assisted Query: ${item.correctedDork || item.proposedDork}`,
      interpretation: item.simulatedHit || item.explanation,
      confidence: 'High',
      relevance: 'High',
      limitations: 'AI suggestions are untrusted drafts until scope, syntax, and domain existence are verified by the analyst.',
      tags: ['ai-dorking', 'verification-gate', 'search-intel'],
      skillLinks: ['AI verification', 'Scope discipline'],
      labId: 'lab-01',
    });
    setCapturedIds((prev) => [...prev, item.id]);
    markStep('capture-ev');
    markStep('verify-ai-dork');
    onCaptureBanner(`Captured verified AI dork evidence ${ev.id}!`);
  };

  return (
    <div className="cb-stack">
      <div className="cb-card-blue cb-between">
        <div>
          <strong style={{ fontSize: 14, color: 'var(--navy-950)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Bot size={16} color="#1d4ed8" /> AI-Assisted Google Hacking — Human Verification Gate
          </strong>
          <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
            AI speeds up search-operator drafting, but frequently introduces <strong>out-of-scope vendor domains</strong>,{' '}
            <strong>hallucinated hostnames</strong>, or <strong>broken colon syntax</strong>. Audit each AI proposal below before executing.
          </div>
        </div>
        <span className="cb-badge cb-badge-amber">Deterministic Offline Simulation</span>
      </div>

      <div className="cb-stack-sm">
        {AI_DORK_CANDIDATES.map((item) => {
          const picked = decisions[item.id];
          const expected =
            item.verdict === 'valid_in_scope'
              ? 'approve'
              : item.verdict === 'syntax_defect'
              ? 'fix'
              : 'reject';
          const isCorrect = picked === expected;

          return (
            <div key={item.id} className="cb-card cb-stack-sm">
              <div className="cb-between">
                <strong style={{ fontSize: 13.5, color: 'var(--navy-950)' }}>
                  Objective: {item.objective}
                </strong>
                <span className="cb-badge cb-badge-navy">{item.aiConfidenceClaim}</span>
              </div>

              <div className="cb-mono" style={{ background: '#0f1c2e', color: '#fde68a', padding: '7px 10px', borderRadius: 6, fontSize: 12 }}>
                AI Draft: {item.proposedDork}
              </div>

              <div className="cb-row" style={{ gap: 6 }}>
                <button
                  type="button"
                  className={`cb-btn cb-btn-sm ${picked === 'approve' ? 'cb-btn-blue' : ''}`}
                  onClick={() => handleDecision(item, 'approve')}
                >
                  <CheckCircle2 size={13} /> Approve &amp; Run As-Is
                </button>
                <button
                  type="button"
                  className={`cb-btn cb-btn-sm ${picked === 'fix' ? 'cb-btn-primary' : ''}`}
                  onClick={() => handleDecision(item, 'fix')}
                >
                  <AlertTriangle size={13} /> Fix Syntax Before Running
                </button>
                <button
                  type="button"
                  className={`cb-btn cb-btn-sm ${picked === 'reject' ? 'cb-btn-danger' : ''}`}
                  onClick={() => handleDecision(item, 'reject')}
                >
                  <XCircle size={13} /> Reject (Hallucination / Out-of-Scope)
                </button>
              </div>

              {picked && (
                <div className={isCorrect ? 'cb-card-green' : 'cb-card-alert'} style={{ padding: '9px 12px', fontSize: 12.5 }}>
                  <div style={{ fontWeight: 700, marginBottom: 3 }}>
                    {isCorrect ? 'Correct Analyst Audit!' : 'Audit Mismatch — Review Carefully:'}
                  </div>
                  <div>{item.explanation}</div>
                  {item.correctedDork && (
                    <div className="cb-mono" style={{ marginTop: 5, fontSize: 12, fontWeight: 700 }}>
                      Safe Verified Query: {item.correctedDork}
                    </div>
                  )}
                  {item.simulatedHit && (
                    <div style={{ marginTop: 4 }}>
                      <strong>Simulated Result:</strong> {item.simulatedHit}
                    </div>
                  )}
                  {isCorrect && (
                    <div style={{ marginTop: 6 }}>
                      <button
                        type="button"
                        className="cb-btn cb-btn-sm cb-btn-blue"
                        onClick={() => captureVerifiedAi(item)}
                      >
                        <PlusCircle size={12} /> {capturedIds.includes(item.id) ? 'Captured ✓' : 'Capture Verified Finding'}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ==================== TAB 4: VPN FOOTPRINTING VISUALIZER ==================== */
export const VpnFootprintingPanel: React.FC<SharedPanelProps> = ({ markStep, onCaptureBanner }) => {
  const { addEvidence } = useApp();
  const [hideBanner, setHideBanner] = useState(false);
  const [enforceMfaAndAllowlist, setEnforceMfaAndAllowlist] = useState(false);
  const [blockSearchIndex, setBlockSearchIndex] = useState(false);
  const [captured, setCaptured] = useState(false);

  const exposureScore =
    (hideBanner ? 0 : 35) + (enforceMfaAndAllowlist ? 0 : 40) + (blockSearchIndex ? 0 : 25);

  const captureVpn = () => {
    const ev = addEvidence({
      source: 'Lab 01 (Sec 02) — Simulated VPN Footprinting Review',
      simulatedTimestamp: 'Observed 2026-11-28',
      finding: 'Exposed VPN Portal: vpn.atlasmeridian.example (198.51.100.14) — MeridianGate SSL-VPN v6.4.2',
      interpretation:
        'Passive search dorks, TLS SAN entries (remote.atlasmeridian.example), and HTTP version headers expose remote access surface to credential stuffing & known CVE targeting.',
      confidence: 'High',
      relevance: 'Critical',
      limitations: 'Passive discovery only; no authentication testing or vulnerability exploitation performed.',
      tags: ['vpn-footprinting', 'search-intel', 'banner-exposure'],
      skillLinks: ['Attack surface mapping', 'Remediation guidance'],
      labId: 'lab-01',
    });
    setCaptured(true);
    markStep('capture-ev');
    markStep('explore-ghdb-shodan');
    onCaptureBanner(`Captured VPN footprinting finding ${ev.id}!`);
  };

  return (
    <div className="cb-stack">
      <div className="cb-card-blue cb-between">
        <div>
          <strong style={{ fontSize: 14, color: 'var(--navy-950)' }}>
            VPN Footprinting &amp; Defensive Hardening Visualizer
          </strong>
          <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
            See how passive search queries, TLS certificates, and banner headers reveal remote VPN
            gateways—then toggle defensive controls to shrink the external exposure.
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 4 }}>
            <strong>Simulation Notice:</strong> The percentage gauge is an{' '}
            <strong>Illustrative Teaching Metric (Simulated)</strong> reflecting toggled classroom
            controls—not a live vulnerability scan or real security measurement.
          </div>
        </div>
        <span className={`cb-badge ${exposureScore === 0 ? 'cb-badge-green' : 'cb-badge-red'}`}>
          Illustrative Teaching Metric (Simulated): {exposureScore}%
        </span>
      </div>

      {/* Interactive VPN Discovery & Hardening SVG */}
      <div className="cb-card" style={{ padding: 12 }}>
        <div className="cb-svg-canvas" style={{ padding: 8 }}>
          <svg viewBox="0 0 740 185" width="100%" style={{ display: 'block', minHeight: 160 }} role="img" aria-label="VPN Footprinting Discovery and Hardening Diagram">
            {/* Passive Sources */}
            <rect x="16" y="18" width="174" height="44" rx="8" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.6" />
            <text x="103" y="37" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0f1f38">Search Dork (inurl:vpn)</text>
            <text x="103" y="52" textAnchor="middle" fontSize="8.8" fill={blockSearchIndex ? '#047857' : '#dc2626'}>
              {blockSearchIndex ? 'De-indexed (noindex)' : 'Indexed Login Page!'}
            </text>

            <rect x="16" y="72" width="174" height="44" rx="8" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.6" />
            <text x="103" y="91" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0f1f38">Shodan / HTTP Banner</text>
            <text x="103" y="106" textAnchor="middle" fontSize="8.8" fill={hideBanner ? '#047857' : '#dc2626'}>
              {hideBanner ? 'Version Stripped' : 'MeridianGate v6.4.2!'}
            </text>

            <rect x="16" y="126" width="174" height="44" rx="8" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.6" />
            <text x="103" y="145" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0f1f38">TLS Cert SAN Logs</text>
            <text x="103" y="160" textAnchor="middle" fontSize="8.8" fill="#1d4ed8">vpn &amp; remote.atlasmeridian</text>

            {/* Connecting Lines */}
            <line x1="190" y1="40" x2="270" y2="90" stroke={blockSearchIndex ? '#059669' : '#dc2626'} strokeWidth="2.4" className="cb-svg-flow" />
            <line x1="190" y1="94" x2="270" y2="94" stroke={hideBanner ? '#059669' : '#dc2626'} strokeWidth="2.4" className="cb-svg-flow" />
            <line x1="190" y1="148" x2="270" y2="100" stroke="#2563eb" strokeWidth="2.2" className="cb-svg-flow" />

            {/* VPN Gateway Box */}
            <rect
              x="270"
              y="32"
              width="210"
              height="122"
              rx="10"
              fill={exposureScore === 0 ? '#ecfdf5' : '#fef2f2'}
              stroke={exposureScore === 0 ? '#059669' : '#dc2626'}
              strokeWidth="2.2"
            />
            <text x="375" y="56" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#0f1f38">
              vpn.atlasmeridian.example
            </text>
            <text x="375" y="75" textAnchor="middle" fontSize="9.5" fill="#475569">
              198.51.100.14 • Ports 443, 500, 4500
            </text>
            <text x="375" y="96" textAnchor="middle" fontSize="9.2" fontWeight="700" fill={hideBanner ? '#047857' : '#dc2626'}>
              Banner: {hideBanner ? 'Generic / Hidden' : 'MeridianGate SSL-VPN 6.4.2'}
            </text>
            <text x="375" y="115" textAnchor="middle" fontSize="9.2" fontWeight="700" fill={enforceMfaAndAllowlist ? '#047857' : '#dc2626'}>
              Auth: {enforceMfaAndAllowlist ? 'Hardware MFA + Allowlist' : 'Password-Only Login'}
            </text>
            <text x="375" y="136" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={exposureScore === 0 ? '#047857' : '#dc2626'}>
              {exposureScore === 0 ? 'HARDENED PERIMETER' : 'HIGH TARGETING RISK'}
            </text>

            {/* Internal Network */}
            <line x1="480" y1="94" x2="546" y2="94" stroke={enforceMfaAndAllowlist ? '#059669' : '#dc2626'} strokeWidth="2.6" />
            <rect x="546" y="48" width="176" height="90" rx="10" fill="#f8fbff" stroke="#17365d" strokeWidth="1.8" />
            <text x="634" y="76" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#0f1f38">Internal Corp LAN</text>
            <text x="634" y="96" textAnchor="middle" fontSize="9" fill="#475569">HR, Finance &amp; Staging</text>
            <text x="634" y="116" textAnchor="middle" fontSize="9" fontWeight="700" fill={enforceMfaAndAllowlist ? '#047857' : '#b45309'}>
              {enforceMfaAndAllowlist ? 'Zero-Trust Protected' : 'Exposed to Stolen Creds'}
            </text>
          </svg>
        </div>
      </div>

      {/* Interactive Hardening Controls */}
      <div className="cb-grid-3" style={{ gap: 10 }}>
        <button
          type="button"
          className={`cb-btn ${hideBanner ? 'cb-btn-blue' : ''}`}
          style={{ whiteSpace: 'normal', textAlign: 'left', justifyContent: 'flex-start' }}
          onClick={() => {
            setHideBanner((v) => !v);
            markStep('explore-ghdb-shodan');
          }}
        >
          <Shield size={15} style={{ flexShrink: 0 }} />
          {hideBanner ? '✓ Version Banner Stripped' : '1. Suppress VPN Version Banner'}
        </button>

        <button
          type="button"
          className={`cb-btn ${enforceMfaAndAllowlist ? 'cb-btn-blue' : ''}`}
          style={{ whiteSpace: 'normal', textAlign: 'left', justifyContent: 'flex-start' }}
          onClick={() => {
            setEnforceMfaAndAllowlist((v) => !v);
            markStep('explore-ghdb-shodan');
          }}
        >
          <Lock size={15} style={{ flexShrink: 0 }} />
          {enforceMfaAndAllowlist ? '✓ MFA & IP Allowlist Active' : '2. Enforce MFA + IP Allowlist'}
        </button>

        <button
          type="button"
          className={`cb-btn ${blockSearchIndex ? 'cb-btn-blue' : ''}`}
          style={{ whiteSpace: 'normal', textAlign: 'left', justifyContent: 'flex-start' }}
          onClick={() => {
            setBlockSearchIndex((v) => !v);
            markStep('explore-ghdb-shodan');
          }}
        >
          <ShieldCheck size={15} style={{ flexShrink: 0 }} />
          {blockSearchIndex ? '✓ Search Indexing Blocked' : '3. Apply X-Robots-Tag: noindex'}
        </button>
      </div>

      <div className="cb-between">
        <span className="cb-muted">
          Log this VPN exposure discovery directly into your shared CB-RECON-01 Evidence Portfolio.
        </span>
        <button type="button" className="cb-btn cb-btn-primary cb-btn-sm" onClick={captureVpn}>
          <PlusCircle size={13} /> {captured ? 'VPN Evidence Captured ✓' : 'Capture VPN Evidence'}
        </button>
      </div>
    </div>
  );
};

/* ==================== TAB 5: SIMULATED SHODAN INSPECTOR ==================== */
export const ShodanSimulatorPanel: React.FC<SharedPanelProps> = ({ markStep, onCaptureBanner }) => {
  const { addEvidence } = useApp();
  const [query, setQuery] = useState('net:198.51.100.0/24');
  const [capturedIds, setCapturedIds] = useState<string[]>([]);

  const isOutOfScope =
    query.includes('203.0.113.50') ||
    query.toLowerCase().includes('payroll-vendor') ||
    query.toLowerCase().includes('norddata');

  const hosts = useMemo(() => {
    if (isOutOfScope) return [];
    const tokens = query.trim().split(/\s+/).filter(Boolean);
    return SIMULATED_SHODAN_HOSTS.filter((h) => {
      for (const tok of tokens) {
        const low = tok.toLowerCase();
        if (low.startsWith('net:')) {
          if (!h.cidr.includes(low.slice(4)) && !h.ip.includes(low.slice(4))) return false;
        } else if (low.startsWith('hostname:')) {
          if (!h.hostname.toLowerCase().includes(low.slice(9))) return false;
        } else if (low.startsWith('port:')) {
          const p = Number(low.slice(5));
          if (!h.ports.includes(p)) return false;
        } else if (low.startsWith('ssl:')) {
          const s = low.slice(4).replace(/"/g, '');
          if (!h.tlsSan.some((x) => x.toLowerCase().includes(s))) return false;
        } else if (low.startsWith('org:')) {
          const o = low.slice(4).replace(/"/g, '');
          if (!h.org.toLowerCase().includes(o)) return false;
        } else {
          const blob = `${h.ip} ${h.hostname} ${h.primaryService} ${h.banner} ${h.tags.join(' ')}`.toLowerCase();
          if (!blob.includes(low)) return false;
        }
      }
      return true;
    });
  }, [query, isOutOfScope]);

  const runShodanPreset = (q: string) => {
    setQuery(q);
    markStep('explore-ghdb-shodan');
  };

  const captureHost = (h: ShodanHostRecord) => {
    const ev = addEvidence({
      source: 'Lab 01 (Sec 02) — Simulated Shodan Asset Intelligence',
      simulatedTimestamp: 'Crawled 2026-11-27',
      finding: `[Shodan ${h.ip}] ${h.hostname} | Ports: ${h.ports.join(', ')} | ${h.primaryService}`,
      interpretation: `${h.analystNote} Countermeasure: ${h.countermeasure}`,
      confidence: 'High',
      relevance: h.riskLevel === 'High' ? 'Critical' : h.riskLevel === 'Medium' ? 'High' : 'Low',
      limitations: 'Simulated Shodan banner dataset (offline classroom model). Banners reflect crawl time and require scoped live validation.',
      tags: ['shodan', ...h.tags],
      skillLinks: ['Tool familiarity', 'Attack surface mapping'],
      labId: 'lab-01',
      rawOutput: h.banner,
    });
    setCapturedIds((prev) => [...prev, h.id]);
    markStep('capture-ev');
    markStep('explore-ghdb-shodan');
    onCaptureBanner(`Captured Shodan host finding ${ev.id} into Evidence Portfolio!`);
  };

  return (
    <div className="cb-stack">
      <div className="cb-card-amber cb-between" style={{ padding: '9px 12px' }}>
        <div style={{ fontSize: 12.5, color: '#78350f' }}>
          <strong>Simulated Shodan Dataset Notice:</strong> Offline classroom banner dataset for
          authorized fictional CIDR <code className="cb-mono">198.51.100.0/24</code> (AS64512). Not
          connected to the live Shodan API.
        </div>
        <span className="cb-badge cb-badge-amber">Simulated</span>
      </div>

      <div className="cb-card cb-stack-sm">
        <label className="cb-label" htmlFor="shodan-query-input">
          Simulated Shodan Filter Bar
        </label>
        <div className="cb-row">
          <input
            id="shodan-query-input"
            className="cb-input cb-mono"
            style={{ flex: 1 }}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Try: net:198.51.100.0/24 | hostname:atlasmeridian.example | port:500 | ssl:"atlasmeridian"'
          />
          <button
            type="button"
            className="cb-btn cb-btn-primary"
            onClick={() => markStep('explore-ghdb-shodan')}
          >
            <Radar size={14} /> Search Shodan
          </button>
        </div>

        <div className="cb-row" style={{ gap: 5 }}>
          {[
            'net:198.51.100.0/24',
            'hostname:vpn.atlasmeridian.example',
            'port:8080',
            'ssl:"atlasmeridian.example"',
            'net:203.0.113.50 (Test Scope Guardrail)',
          ].map((preset) => (
            <button
              key={preset}
              type="button"
              className="cb-btn cb-btn-sm"
              onClick={() => runShodanPreset(preset.split(' ')[0])}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      {isOutOfScope ? (
        <div className="cb-card-alert">
          <strong style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#991b1b' }}>
            <ShieldAlert size={16} /> SCOPE BLOCKED — Out-of-Scope External Target
          </strong>
          <div style={{ fontSize: 13, color: '#7f1d1d', marginTop: 4 }}>
            <code className="cb-mono">{query}</code> targets third-party CDN/vendor infrastructure
            outside Atlas Meridian’s written authorization (<code className="cb-mono">198.51.100.0/24</code>).
          </div>
        </div>
      ) : (
        <div className="cb-stack-sm">
          {hosts.map((h) => (
            <div key={h.id} className="cb-card cb-stack-sm">
              <div className="cb-between">
                <div className="cb-row" style={{ gap: 6 }}>
                  <strong className="cb-mono" style={{ fontSize: 14, color: 'var(--navy-950)' }}>
                    {h.ip}
                  </strong>
                  <span className="cb-badge cb-badge-blue">{h.hostname}</span>
                  <span className="cb-badge cb-badge-navy">{h.asn}</span>
                  <span
                    className={`cb-badge ${
                      h.riskLevel === 'High'
                        ? 'cb-badge-red'
                        : h.riskLevel === 'Medium'
                        ? 'cb-badge-amber'
                        : 'cb-badge-green'
                    }`}
                  >
                    Exposure: {h.riskLevel}
                  </span>
                </div>
                <div className="cb-row" style={{ gap: 4 }}>
                  {h.ports.map((p) => (
                    <span key={p} className="cb-badge cb-badge-supp">
                      Port {p}
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--navy-900)' }}>
                {h.primaryService}
              </div>

              <div className="cb-terminal">
                <div className="cb-terminal-bar">
                  <span>SIMULATED SERVICE BANNER ({h.ip})</span>
                  <span>TLS SANs: {h.tlsSan.join(', ')}</span>
                </div>
                <div className="cb-terminal-body" style={{ padding: '8px 12px' }}>
                  {h.banner}
                </div>
              </div>

              <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                <strong>Analyst Interpretation:</strong> {h.analystNote}
              </div>

              <div className="cb-between" style={{ paddingTop: 6, borderTop: '1px solid var(--border-light)' }}>
                <span style={{ fontSize: 12, color: '#047857' }}>
                  <strong>Countermeasure:</strong> {h.countermeasure}
                </span>
                <button
                  type="button"
                  className="cb-btn cb-btn-sm cb-btn-primary"
                  onClick={() => captureHost(h)}
                >
                  <PlusCircle size={13} /> {capturedIds.includes(h.id) ? 'Captured ✓' : 'Capture Evidence'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ==================== TAB 6: OTHER SEARCH-ENGINE TECHNIQUES ==================== */
export const OtherSearchEnginesPanel: React.FC<SharedPanelProps> = ({
  markStep,
  onCaptureBanner,
}) => {
  const { addEvidence } = useApp();
  const [capturedIds, setCapturedIds] = useState<string[]>([]);

  const captureOther = (item: OtherEngineResult) => {
    const ev = addEvidence({
      source: `Lab 01 (Sec 02) — ${item.engineName}`,
      simulatedTimestamp: 'Observed 2026-11-28',
      finding: `[${item.engineName}] ${item.uniqueFinding}`,
      interpretation: item.blindSpotSolved,
      confidence: item.confidence,
      relevance: 'High',
      limitations: 'Simulated multi-engine passive comparison; cross-check co-hosted domains with authoritative DNS.',
      tags: ['multi-engine', item.engineId, 'search-intel'],
      skillLinks: ['Multi-source correlation', 'Evidence accuracy'],
      labId: 'lab-01',
    });
    setCapturedIds((prev) => [...prev, item.engineId]);
    markStep('capture-ev');
    markStep('explore-ghdb-shodan');
    onCaptureBanner(`Captured ${item.engineName} evidence ${ev.id}!`);
  };

  return (
    <div className="cb-stack">
      <div className="cb-card-blue">
        <strong style={{ fontSize: 14, color: 'var(--navy-950)', display: 'flex', alignItems: 'center', gap: 6 }}>
          <Globe size={16} color="#1d4ed8" /> Beyond Google — Why Multi-Engine Footprinting Eliminates Blind Spots
        </strong>
        <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
          Each search engine indexes different telemetry (Bing supports reverse <code className="cb-mono">ip:</code>,
          Censys indexes live TLS certificates, DuckDuckGo avoids personalized ranking bias, and
          code search surfaces developer endpoint leaks).
        </div>
      </div>

      <div className="cb-grid-2">
        {OTHER_SEARCH_ENGINE_FINDINGS.map((item) => (
          <div key={item.engineId} className="cb-card cb-stack-sm">
            <div className="cb-between">
              <strong style={{ fontSize: 14, color: 'var(--navy-950)' }}>{item.engineName}</strong>
              <span className="cb-badge cb-badge-blue">{item.specialty}</span>
            </div>
            <div className="cb-mono" style={{ background: '#0f1c2e', color: '#34d399', padding: '6px 9px', borderRadius: 6, fontSize: 11.5 }}>
              {item.sampleQuery}
            </div>
            <div style={{ fontSize: 12.5 }}>
              <strong>Unique Atlas Meridian Discovery:</strong> {item.uniqueFinding}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', background: '#f8fbff', padding: '7px 9px', borderRadius: 6 }}>
              <strong>Blind Spot Solved:</strong> {item.blindSpotSolved}
            </div>
            <div style={{ marginTop: 4 }}>
              <button
                type="button"
                className="cb-btn cb-btn-sm cb-btn-primary"
                onClick={() => captureOther(item)}
              >
                <Database size={12} /> {capturedIds.includes(item.engineId) ? 'Captured ✓' : 'Capture Evidence'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
