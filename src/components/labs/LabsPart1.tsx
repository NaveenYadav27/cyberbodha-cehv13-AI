import React, { useEffect, useMemo, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  Database,
  Globe,
  Lock,
  PlusCircle,
  Radar,
  Search,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  LAB01_SEARCH_INDEX,
  LAB02_CLUES,
  LAB02_SOURCES,
  LAB03_PROFILES,
  LAB04_DOMAINS,
  SearchIndexItem,
} from '../../data/labsData';
import { DNS_RECORD_SPECS, DnsRecordSpec } from '../../data/dnsConceptData';
import { M02SearchTabId } from '../../data/module02Section0102Data';
import {
  AiGoogleHackingPanel,
  GhdbExplorerPanel,
  GoogleQueryFunnelVisual,
  OtherSearchEnginesPanel,
  ShodanSimulatorPanel,
  VpnFootprintingPanel,
} from './SearchEngineExtendedPanels';

export interface LabComponentProps {
  markStep: (stepId: string) => void;
  completedSteps: string[];
  onCaptureBanner: (msg: string) => void;
  activeTab?: M02SearchTabId;
  onTabChange?: (tab: M02SearchTabId) => void;
}

/* ==================== LAB 01: SEARCH ENGINE INTELLIGENCE (SECTION 02 SUITE) ==================== */
export const Lab01SearchIntel: React.FC<LabComponentProps> = ({
  markStep,
  onCaptureBanner,
  activeTab: controlledTab,
  onTabChange,
}) => {
  const { addEvidence } = useApp();
  const [internalTab, setInternalTab] = useState<M02SearchTabId>('google-ops');
  const activeTab = controlledTab ?? internalTab;
  const setActiveTab = (next: M02SearchTabId) => {
    if (onTabChange) onTabChange(next);
    else setInternalTab(next);
  };
  const [query, setQuery] = useState('site:atlasmeridian.example');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [capturedIds, setCapturedIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const requested = window.sessionStorage.getItem('cb_lab01_tab') as M02SearchTabId | null;
      if (requested) {
        setActiveTab(requested);
        window.sessionStorage.removeItem('cb_lab01_tab');
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const results = useMemo(() => {
    const tokens = query.trim().split(/\s+/).filter(Boolean);
    return LAB01_SEARCH_INDEX.filter((item) => {
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      for (const tok of tokens) {
        const lower = tok.toLowerCase();
        if (lower.startsWith('-site:')) {
          const excl = lower.slice(6);
          if (item.domain.toLowerCase().includes(excl)) return false;
        } else if (lower.startsWith('site:')) {
          const inc = lower.slice(5);
          if (!item.domain.toLowerCase().includes(inc)) return false;
        } else if (lower.startsWith('filetype:')) {
          const ft = lower.slice(9);
          if (item.filetype.toLowerCase() !== ft) return false;
        } else if (lower.startsWith('inurl:')) {
          const u = lower.slice(6);
          if (!item.url.toLowerCase().includes(u)) return false;
        } else if (lower.startsWith('intitle:')) {
          const t = lower.slice(8);
          if (!item.title.toLowerCase().includes(t)) return false;
        } else if (lower.startsWith('-')) {
          const neg = lower.slice(1);
          if (
            item.title.toLowerCase().includes(neg) ||
            item.snippet.toLowerCase().includes(neg)
          ) {
            return false;
          }
        } else {
          const blob = `${item.title} ${item.snippet} ${item.url}`.toLowerCase();
          if (!blob.includes(lower)) return false;
        }
      }
      return true;
    });
  }, [query, categoryFilter]);

  const runPreset = (q: string) => {
    setQuery(q);
    if (q.includes('site:')) markStep('query-site');
    if (q.includes('-site:www')) markStep('query-exclude');
    if (q.includes('filetype:') || q.includes('inurl:') || q.includes('intitle:')) {
      markStep('query-artifact');
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runPreset(query);
  };

  const captureItem = (item: SearchIndexItem) => {
    const ev = addEvidence({
      source: 'Lab 01 — Simulated Search Engine',
      simulatedTimestamp: `Indexed ${item.indexedDate}`,
      finding: `[${item.category}] ${item.title} (${item.url})`,
      interpretation: item.analystCaveat,
      confidence: 'High',
      relevance: item.riskLevel === 'High' ? 'Critical' : item.riskLevel === 'Medium' ? 'High' : 'Low',
      limitations: 'Passive search cache observation; verify live availability within written scope.',
      tags: ['search-intel', item.filetype, item.category.toLowerCase().replace(/\s+/g, '-')],
      skillLinks: ['Tool familiarity', 'Evidence accuracy'],
      labId: 'lab-01',
    });
    const next = [...capturedIds, item.id];
    setCapturedIds(next);
    if (next.length >= 2) markStep('capture-ev');
    onCaptureBanner(`Captured ${ev.id} into Evidence Portfolio!`);
  };

  const section02Tabs: { id: M02SearchTabId; label: string; icon: React.ReactNode }[] = [
    { id: 'google-ops', label: '1. Google Operators', icon: <Search size={13} /> },
    { id: 'ghdb', label: '2. GHDB Database', icon: <Database size={13} /> },
    { id: 'ai-dorking', label: '3. AI Google Hacking', icon: <Bot size={13} /> },
    { id: 'vpn-footprint', label: '4. VPN Footprinting', icon: <Lock size={13} /> },
    { id: 'shodan', label: '5. Shodan Assets', icon: <Radar size={13} /> },
    { id: 'other-engines', label: '6. Other Engines', icon: <Globe size={13} /> },
  ];

  return (
    <div className="cb-stack">
      {/* Section 02 Complete 6-Tool Search Engine Suite Tabs */}
      <div className="cb-tabs" style={{ marginBottom: 4 }}>
        {section02Tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`cb-tab ${activeTab === t.id ? 'active' : ''}`}
            onClick={() => setActiveTab(t.id)}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'ghdb' && (
        <GhdbExplorerPanel markStep={markStep} onCaptureBanner={onCaptureBanner} />
      )}
      {activeTab === 'ai-dorking' && (
        <AiGoogleHackingPanel markStep={markStep} onCaptureBanner={onCaptureBanner} />
      )}
      {activeTab === 'vpn-footprint' && (
        <VpnFootprintingPanel markStep={markStep} onCaptureBanner={onCaptureBanner} />
      )}
      {activeTab === 'shodan' && (
        <ShodanSimulatorPanel markStep={markStep} onCaptureBanner={onCaptureBanner} />
      )}
      {activeTab === 'other-engines' && (
        <OtherSearchEnginesPanel markStep={markStep} onCaptureBanner={onCaptureBanner} />
      )}

      {activeTab === 'google-ops' && (
        <>
          <GoogleQueryFunnelVisual query={query} matchCount={results.length} />

          <form className="cb-card cb-stack-sm" onSubmit={handleSearchSubmit}>
        <div className="cb-label">Simulated Passive Search Engine Query Bar</div>
        <div className="cb-row">
          <input
            type="text"
            className="cb-input cb-mono"
            style={{ flex: 1 }}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try: site:atlasmeridian.example -site:www.atlasmeridian.example filetype:pdf"
          />
          <button type="submit" className="cb-btn cb-btn-primary">
            <Search size={14} /> Run Query
          </button>
        </div>
        <div className="cb-row" style={{ fontSize: 12 }}>
          <span className="cb-muted">Quick operator strategies:</span>
          {[
            'site:atlasmeridian.example',
            'site:atlasmeridian.example -site:www.atlasmeridian.example',
            'site:atlasmeridian.example filetype:pdf',
            'site:atlasmeridian.example inurl:login',
            'site:atlasmeridian.example intitle:DRAFT',
          ].map((preset) => (
            <button
              key={preset}
              type="button"
              className="cb-btn cb-btn-sm"
              onClick={() => runPreset(preset)}
            >
              {preset}
            </button>
          ))}
        </div>
      </form>

      <div className="cb-between">
        <div className="cb-row">
          {['All', 'Staging / Portal', 'Exposed Document', 'Config / Crawl Hint', 'Public Marketing', 'Third-Party Mention'].map((cat) => (
            <button
              key={cat}
              type="button"
              className={`cb-btn cb-btn-sm ${categoryFilter === cat ? 'cb-btn-blue' : ''}`}
              onClick={() => setCategoryFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
        <span className="cb-muted">{results.length} matching indexed entries</span>
      </div>

      {results.length === 0 ? (
        <div className="cb-card-amber">
          No indexed results matched <code className="cb-mono">{query}</code>. Check operator syntax (avoid spaces after colons like <code className="cb-mono">site: </code>) or reset to a baseline query.
        </div>
      ) : (
        <div className="cb-stack-sm">
          {results.map((r) => (
            <div key={r.id} className="cb-card cb-stack-sm">
              <div className="cb-between">
                <div className="cb-row">
                  <span className="cb-badge cb-badge-blue">{r.category}</span>
                  <span className="cb-badge cb-badge-navy">{r.filetype.toUpperCase()}</span>
                  <span
                    className={`cb-badge ${
                      r.riskLevel === 'High'
                        ? 'cb-badge-red'
                        : r.riskLevel === 'Medium'
                        ? 'cb-badge-amber'
                        : 'cb-badge-green'
                    }`}
                  >
                    Exposure: {r.riskLevel}
                  </span>
                </div>
                <span className="cb-muted">Indexed: {r.indexedDate}</span>
              </div>
              <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--navy-950)' }}>{r.title}</div>
              <div className="cb-mono" style={{ fontSize: 12, color: 'var(--blue-600)' }}>{r.url}</div>
              <div style={{ fontSize: 13 }}>{r.snippet}</div>
              <div className="cb-between" style={{ paddingTop: 6, borderTop: '1px solid var(--border-light)' }}>
                <span className="cb-muted"><strong>Analyst Caveat:</strong> {r.analystCaveat}</span>
                <button
                  type="button"
                  className="cb-btn cb-btn-sm cb-btn-primary"
                  onClick={() => captureItem(r)}
                >
                  <PlusCircle size={13} /> {capturedIds.includes(r.id) ? 'Captured ✓' : 'Capture Evidence'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
        </>
      )}
    </div>
  );
};

/* ==================== LAB 02: INTERNET RESEARCH & COMPETITIVE INTEL ==================== */
export const Lab02InternetResearch: React.FC<LabComponentProps> = ({ markStep, onCaptureBanner }) => {
  const { addEvidence } = useApp();
  const [viewedSources, setViewedSources] = useState<string[]>([LAB02_SOURCES[0].id]);
  const [activeSrcId, setActiveSrcId] = useState<string>(LAB02_SOURCES[0].id);
  const [choices, setChoices] = useState<Record<string, 'fact' | 'assumption'>>({});
  const [checked, setChecked] = useState(false);

  const openSource = (id: string) => {
    setActiveSrcId(id);
    const next = viewedSources.includes(id) ? viewedSources : [...viewedSources, id];
    setViewedSources(next);
    if (next.length >= LAB02_SOURCES.length) markStep('inspect-sources');
  };

  const activeSrc = LAB02_SOURCES.find((s) => s.id === activeSrcId) || LAB02_SOURCES[0];

  const correctCount = LAB02_CLUES.filter((c) => choices[c.id] === c.correctType).length;

  const verifyCorrelation = () => {
    setChecked(true);
    if (correctCount === LAB02_CLUES.length) {
      markStep('classify-clues');
    }
  };

  const saveCorrelatedSummary = () => {
    const ev = addEvidence({
      source: 'Lab 02 — Multi-Source Atlas Correlation Board',
      simulatedTimestamp: '2026-11-24 09:15 UTC (Sim)',
      finding: 'Correlated Atlas Meridian public filings, HTTP headers, and vendor case studies; confirmed NordData 2024 divestiture and EdgeCDN/MailGuard vendors.',
      interpretation: 'Separated verified technical/legal facts from historical job-posting assumptions (e.g., archived 2024 Jenkins reference).',
      confidence: 'High',
      relevance: 'High',
      limitations: 'Public filings and job listings lag internal infrastructure changes.',
      tags: ['correlation', 'fact-vs-assumption', 'atlas-meridian'],
      skillLinks: ['Analysis', 'Evidence accuracy'],
      labId: 'lab-02',
    });
    markStep('save-summary');
    onCaptureBanner(`Saved ${ev.id} to Evidence Portfolio!`);
  };

  return (
    <div className="cb-stack">
      <div className="cb-card cb-stack-sm">
        <div className="cb-between">
          <div className="cb-label">Simulated Public Source Panels ({viewedSources.length}/4 Inspected)</div>
          <div className="cb-row">
            {LAB02_SOURCES.map((src) => (
              <button
                key={src.id}
                type="button"
                className={`cb-btn cb-btn-sm ${activeSrcId === src.id ? 'cb-btn-primary' : ''}`}
                onClick={() => openSource(src.id)}
              >
                {src.title.split('(')[0].trim()} {viewedSources.includes(src.id) ? '✓' : ''}
              </button>
            ))}
          </div>
        </div>
        <div className="cb-card-blue cb-stack-sm">
          <div className="cb-between">
            <strong>{activeSrc.title}</strong>
            <span className="cb-badge cb-badge-navy">{activeSrc.reliability} • {activeSrc.date}</span>
          </div>
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            {activeSrc.items.map((it) => (
              <li key={it} style={{ marginBottom: 4 }}>{it}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Correlation Board: Facts vs Assumptions */}
      <div className="cb-card cb-stack">
        <div className="cb-between">
          <h3 className="cb-card-title" style={{ margin: 0 }}>
            Correlation Board — Separate Confirmed Facts from Unverified Assumptions
          </h3>
          {checked && (
            <span className={`cb-badge ${correctCount === LAB02_CLUES.length ? 'cb-badge-green' : 'cb-badge-amber'}`}>
              Score: {correctCount}/{LAB02_CLUES.length}
            </span>
          )}
        </div>
        <div className="cb-stack-sm">
          {LAB02_CLUES.map((clue) => {
            const val = choices[clue.id];
            const isRight = checked && val === clue.correctType;
            const isWrong = checked && val !== clue.correctType;
            return (
              <div
                key={clue.id}
                style={{
                  border: `1px solid ${isRight ? '#10b981' : isWrong ? '#dc2626' : 'var(--border-light)'}`,
                  borderRadius: 8,
                  padding: 12,
                  background: isRight ? '#ecfdf5' : isWrong ? '#fef2f2' : '#ffffff',
                }}
              >
                <div className="cb-between">
                  <span style={{ fontWeight: 600, maxWidth: '72%' }}>{clue.statement}</span>
                  <div className="cb-row">
                    <button
                      type="button"
                      className={`cb-btn cb-btn-sm ${val === 'fact' ? 'cb-btn-blue' : ''}`}
                      onClick={() => setChoices((p) => ({ ...p, [clue.id]: 'fact' }))}
                    >
                      Confirmed Fact
                    </button>
                    <button
                      type="button"
                      className={`cb-btn cb-btn-sm ${val === 'assumption' ? 'cb-btn-danger' : ''}`}
                      onClick={() => setChoices((p) => ({ ...p, [clue.id]: 'assumption' }))}
                    >
                      Assumption
                    </button>
                  </div>
                </div>
                {checked && (
                  <div style={{ fontSize: 12.5, marginTop: 6, color: 'var(--text-secondary)' }}>
                    <strong>{isRight ? 'Correct:' : 'Review:'}</strong> {clue.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div className="cb-row">
          <button
            type="button"
            className="cb-btn cb-btn-primary"
            disabled={Object.keys(choices).length < LAB02_CLUES.length}
            onClick={verifyCorrelation}
          >
            Evaluate Fact vs. Assumption Board
          </button>
          <button type="button" className="cb-btn cb-btn-blue" onClick={saveCorrelatedSummary}>
            <PlusCircle size={14} /> Capture Intelligence Summary
          </button>
        </div>
      </div>
    </div>
  );
};

/* ==================== LAB 03: SOCIAL & PEOPLE OSINT ==================== */
export const Lab03SocialOsint: React.FC<LabComponentProps> = ({ markStep, onCaptureBanner }) => {
  const { addEvidence } = useApp();
  const [selectedProfId, setSelectedProfId] = useState(LAB03_PROFILES[0].id);
  const [reviewed, setReviewed] = useState<string[]>([LAB03_PROFILES[0].id]);
  const [excludeTrap, setExcludeTrap] = useState<string>('');
  const [auditFeedback, setAuditFeedback] = useState<string | null>(null);

  const selectProf = (id: string) => {
    setSelectedProfId(id);
    const next = reviewed.includes(id) ? reviewed : [...reviewed, id];
    setReviewed(next);
    if (next.length >= LAB03_PROFILES.length) markStep('review-profiles');
  };

  const activeProf = LAB03_PROFILES.find((p) => p.id === selectedProfId) || LAB03_PROFILES[0];

  const checkAttribution = () => {
    if (excludeTrap === 'prof-4') {
      markStep('audit-attribution');
      setAuditFeedback('Correct! `mthorne91` is an unverified username collision on a private hobby forum with zero corroboration—must be excluded.');
    } else {
      setAuditFeedback('Re-examine all 4 profiles: which profile has NO corroborating corporate link and sits on an unrelated personal hobby forum?');
    }
  };

  const captureExposure = () => {
    const ev = addEvidence({
      source: 'Lab 03 — Fictional People OSINT Exposure Audit',
      simulatedTimestamp: '2026-11-24 09:20 UTC (Sim)',
      finding: 'Fictional engineer Marcus Thorne’s public webinar slide disclosed staging URL and corporate email naming convention (`firstinitial.lastname@atlasmeridian.example`). Excluded unverified hobby handle `mthorne91`.',
      interpretation: 'Demonstrates operational oversharing risk and strict ethical anti-attribution discipline.',
      confidence: 'High',
      relevance: 'Medium',
      limitations: 'Analysis strictly limited to public corporate-context disclosures; no private personal data collected.',
      tags: ['social-osint', 'privacy', 'oversharing'],
      skillLinks: ['Ethical/scope discipline', 'Analysis'],
      labId: 'lab-03',
    });
    markStep('capture-privacy');
    onCaptureBanner(`Captured ${ev.id} into Evidence Portfolio!`);
  };

  return (
    <div className="cb-stack">
      <div className="cb-card-amber" style={{ fontSize: 12.5 }}>
        <strong>Ethical Boundary Reminder:</strong> All profiles below are 100% fictional personas. In real engagements, NEVER target private personal lives, family members, or attribute accounts based solely on a matching name or username.
      </div>

      {/* Relationship SVG Visualization */}
      <div className="cb-card">
        <div className="cb-label">Fictional Entity &amp; Exposure Relationship Map (Click Any Profile Node)</div>
        <div className="cb-svg-canvas" style={{ padding: 8 }}>
          <svg viewBox="0 0 780 155" width="100%" height="155">
            <rect x="295" y="10" width="190" height="38" rx="7" fill="#0f2544" />
            <text x="390" y="33" textAnchor="middle" fill="#fff" fontSize="11.5" fontWeight="700">
              Atlas Meridian Systems
            </text>
            {LAB03_PROFILES.map((p, idx) => {
              const x = 16 + idx * 192;
              const isSel = selectedProfId === p.id;
              return (
                <g key={p.id} style={{ cursor: 'pointer' }} onClick={() => selectProf(p.id)}>
                  <line
                    x1="390"
                    y1="48"
                    x2={x + 86}
                    y2="82"
                    stroke={p.verifiedAtlasEmployee ? '#2563eb' : '#dc2626'}
                    strokeWidth="1.6"
                    strokeDasharray={p.verifiedAtlasEmployee ? undefined : '5 4'}
                  />
                  <rect
                    x={x}
                    y="82"
                    width="172"
                    height="58"
                    rx="7"
                    fill={isSel ? '#0f2544' : p.verifiedAtlasEmployee ? '#eff6ff' : '#fef2f2'}
                    stroke={isSel ? '#2563eb' : p.verifiedAtlasEmployee ? '#93c5fd' : '#fca5a5'}
                    strokeWidth={isSel ? 2.2 : 1.3}
                  />
                  <text x={x + 86} y="104" textAnchor="middle" fill={isSel ? '#fff' : '#0f2544'} fontSize="10.5" fontWeight="700">
                    {p.name.replace(' (Fictional)', '')}
                  </text>
                  <text x={x + 86} y="120" textAnchor="middle" fill={isSel ? '#93c5fd' : '#475569'} fontSize="9.5">
                    {p.handle} • {p.exposureLevel}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Selected Profile Details */}
      <div className="cb-grid-2">
        <div className="cb-card cb-stack-sm">
          <div className="cb-between">
            <strong>{activeProf.name}</strong>
            <span className={`cb-badge ${activeProf.verifiedAtlasEmployee ? 'cb-badge-blue' : 'cb-badge-red'}`}>
              {activeProf.verifiedAtlasEmployee ? 'Corroborated Corporate Role' : 'Unverified / False Attribution Trap'}
            </span>
          </div>
          <div className="cb-muted">{activeProf.role} • {activeProf.platform}</div>
          <div className="cb-card-blue" style={{ fontSize: 13 }}>{activeProf.publicSnippet}</div>
          <div className="cb-label">Privacy / Operational Exposure Indicators</div>
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            {activeProf.exposures.map((e) => <li key={e}>{e}</li>)}
          </ul>
          <div className="cb-card-green" style={{ fontSize: 12.5 }}>
            <strong>Ethical Guidance:</strong> {activeProf.ethicalGuidance}
          </div>
        </div>

        <div className="cb-card cb-stack">
          <h3 className="cb-card-title" style={{ margin: 0 }}>
            Attribution Hygiene &amp; Ethical Boundary Check
          </h3>
          <p style={{ margin: 0, fontSize: 13 }}>
            Which fictional profile MUST be excluded from the Atlas Meridian report due to unsupported username attribution and private personal scope?
          </p>
          <select
            className="cb-select"
            value={excludeTrap}
            onChange={(e) => setExcludeTrap(e.target.value)}
          >
            <option value="">-- Select profile to exclude --</option>
            {LAB03_PROFILES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.handle})
              </option>
            ))}
          </select>
          <div className="cb-row">
            <button type="button" className="cb-btn cb-btn-primary" onClick={checkAttribution}>
              Verify Attribution Audit
            </button>
            <button type="button" className="cb-btn cb-btn-blue" onClick={captureExposure}>
              <PlusCircle size={14} /> Capture Privacy Finding
            </button>
          </div>
          {auditFeedback && (
            <div className={excludeTrap === 'prof-4' ? 'cb-card-green' : 'cb-card-amber'}>
              {auditFeedback}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ==================== LAB 04: WHOIS / REGISTRATION INTELLIGENCE ==================== */
export const Lab04WhoisIntel: React.FC<LabComponentProps> = ({ markStep, onCaptureBanner }) => {
  const { addEvidence } = useApp();
  const [domainIdx, setDomainIdx] = useState(0);
  const [visitedDomains, setVisitedDomains] = useState<number[]>([0]);
  const [selectedFields, setSelectedFields] = useState<string[]>([]);
  const [lookalikePick, setLookalikePick] = useState('');
  const [checkMsg, setCheckMsg] = useState<string | null>(null);
  const [showRawRdap, setShowRawRdap] = useState(false);

  const activeDom = LAB04_DOMAINS[domainIdx];

  const switchDomain = (idx: number) => {
    setDomainIdx(idx);
    const next = visitedDomains.includes(idx) ? visitedDomains : [...visitedDomains, idx];
    setVisitedDomains(next);
    if (next.length >= LAB04_DOMAINS.length) markStep('inspect-domains');
  };

  const toggleField = (k: string) => {
    const id = `${activeDom.domain}:${k}`;
    const next = selectedFields.includes(id)
      ? selectedFields.filter((x) => x !== id)
      : [...selectedFields, id];
    setSelectedFields(next);
    if (next.length >= 4) markStep('select-fields');
  };

  const evaluateLookalike = () => {
    if (lookalikePick === 'atlas-support-verify.example') {
      markStep('flag-lookalike');
      setCheckMsg('Verified! Created 4 days ago on an unrelated registrar and fastpark nameservers with zero EPP locks—classic lookalike infrastructure.');
      const ev = addEvidence({
        source: 'Lab 04 — WHOIS / RDAP Registration Analysis',
        simulatedTimestamp: '2026-11-24 09:25 UTC (Sim)',
        finding: 'Confirmed atlasmeridian.example (2018, locked, DNSSEC) and atlas-dev.example (shared NS, unsigned DNSSEC). Flagged atlas-support-verify.example (4 days old, unrelated registrar/NS) as suspected lookalike.',
        interpretation: 'Used unredacted registration metadata (age, registrar, EPP status, NS) rather than privacy redaction alone to establish ownership confidence.',
        confidence: 'High',
        relevance: 'High',
        limitations: 'Registrant personal contacts are GDPR-redacted across domains.',
        tags: ['whois', 'rdap', 'lookalike'],
        skillLinks: ['Tool familiarity', 'Evidence accuracy'],
        labId: 'lab-04',
      });
      onCaptureBanner(`Verified & captured ${ev.id}!`);
    } else {
      setCheckMsg('Compare creation dates, registrars, EPP locks, and authoritative nameservers across all 3 domains.');
    }
  };

  return (
    <div className="cb-stack">
      <div className="cb-between">
        <div className="cb-row">
          {LAB04_DOMAINS.map((d, i) => (
            <button
              key={d.domain}
              type="button"
              className={`cb-btn cb-btn-sm ${domainIdx === i ? 'cb-btn-primary' : ''}`}
              onClick={() => switchDomain(i)}
            >
              {d.domain} {visitedDomains.includes(i) ? '✓' : ''}
            </button>
          ))}
        </div>
        <button type="button" className="cb-btn cb-btn-sm" onClick={() => setShowRawRdap((v) => !v)}>
          {showRawRdap ? 'Show Structured Fields' : 'View Raw RDAP JSON'}
        </button>
      </div>

      {showRawRdap ? (
        <div className="cb-terminal">
          <div className="cb-terminal-bar">
            <span>RDAP JSON — {activeDom.domain}</span>
            <span>RFC 7483 Format</span>
          </div>
          <div className="cb-terminal-body">{activeDom.rawRdap}</div>
        </div>
      ) : (
        <div className="cb-grid-2">
          <div className="cb-card cb-stack-sm">
            <div className="cb-between">
              <strong className="cb-mono">{activeDom.domain}</strong>
              <span className="cb-badge cb-badge-blue">Click key fields to mark ({selectedFields.length} marked)</span>
            </div>
            {activeDom.fields.map((f) => {
              const marked = selectedFields.includes(`${activeDom.domain}:${f.key}`);
              return (
                <div
                  key={f.key}
                  onClick={() => toggleField(f.key)}
                  style={{
                    cursor: 'pointer',
                    padding: '8px 10px',
                    borderRadius: 7,
                    border: `1px solid ${marked ? '#2563eb' : 'var(--border-light)'}`,
                    background: marked ? '#eff6ff' : f.redacted ? '#f8fafc' : '#fff',
                  }}
                >
                  <div className="cb-between">
                    <strong style={{ fontSize: 12.5 }}>{f.label}</strong>
                    <span className={`cb-badge ${f.redacted ? 'cb-badge-amber' : 'cb-badge-green'}`}>
                      {f.redacted ? 'REDACTED' : 'VISIBLE'}
                    </span>
                  </div>
                  <div className="cb-mono" style={{ fontSize: 12, marginTop: 2 }}>{f.value}</div>
                  <div className="cb-muted" style={{ fontSize: 11.5, marginTop: 2 }}>{f.analystNote}</div>
                </div>
              );
            })}
          </div>

          <div className="cb-stack">
            <div className="cb-card">
              <h3 className="cb-card-title">Domain Lifecycle Timeline</h3>
              <div className="cb-stack-sm">
                {activeDom.timeline.map((t) => (
                  <div key={t.date} className="cb-row">
                    <span className="cb-badge cb-badge-navy cb-mono">{t.date}</span>
                    <span>{t.event}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="cb-card cb-stack-sm">
              <h3 className="cb-card-title" style={{ margin: 0 }}>
                Redaction &amp; Lookalike Reliability Check
              </h3>
              <p style={{ margin: 0, fontSize: 13 }}>
                Which domain exhibits high-risk lookalike registration indicators (4 days old, different registrar, unlocked, unrelated nameservers)?
              </p>
              <select className="cb-select" value={lookalikePick} onChange={(e) => setLookalikePick(e.target.value)}>
                <option value="">-- Select lookalike domain --</option>
                {LAB04_DOMAINS.map((d) => (
                  <option key={d.domain} value={d.domain}>{d.domain}</option>
                ))}
              </select>
              <button type="button" className="cb-btn cb-btn-primary" onClick={evaluateLookalike}>
                Submit WHOIS Analysis &amp; Capture Evidence
              </button>
              {checkMsg && (
                <div className={lookalikePick === 'atlas-support-verify.example' ? 'cb-card-green' : 'cb-card-amber'}>
                  {checkMsg}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ==================== LAB 05: DNS FOOTPRINTING ==================== */
export const Lab05DnsFootprinting: React.FC<LabComponentProps> = ({ markStep, onCaptureBanner }) => {
  const { addEvidence } = useApp();
  const [recType, setRecType] = useState<DnsRecordSpec['type']>('A');
  const [queried, setQueried] = useState<string[]>(['A']);
  const [inferencePick, setInferencePick] = useState<string>('');
  const [infMsg, setInfMsg] = useState<string | null>(null);

  const spec = DNS_RECORD_SPECS[recType];

  const selectRec = (t: DnsRecordSpec['type']) => {
    setRecType(t);
    const next = queried.includes(t) ? queried : [...queried, t];
    setQueried(next);
    if (next.length >= 5) markStep('query-records');
  };

  const checkInference = () => {
    if (inferencePick === 'opt2') {
      markStep('check-inference');
      setInfMsg('Exact! A CNAME to edgecdn.example confirms third-party CDN delegation, NOT direct client ownership of the underlying IP or confirmed web vulnerabilities.');
    } else {
      setInfMsg('Careful: check the "What Cannot Be Inferred" column for CNAME and A records.');
    }
  };

  const captureDns = () => {
    const ev = addEvidence({
      source: `Lab 05 — DNS Footprinting (${recType} Record)`,
      simulatedTimestamp: '2026-11-24 09:30 UTC (Sim)',
      finding: `${spec.type} lookup: ${spec.sampleValue.replace(/\n/g, ' | ')}`,
      interpretation: spec.analystInterpretation,
      confidence: 'High',
      relevance: 'High',
      limitations: spec.cannotInfer.join(' '),
      tags: ['dns', spec.type.toLowerCase()],
      skillLinks: ['Tool familiarity', 'Practical execution'],
      labId: 'lab-05',
      rawOutput: `$ ${spec.sampleQuery}\n${spec.sampleValue}`,
    });
    markStep('capture-dns');
    onCaptureBanner(`Captured ${ev.id} (${spec.type} record) to Evidence Portfolio!`);
  };

  return (
    <div className="cb-stack">
      <div className="cb-card cb-stack-sm">
        <div className="cb-between">
          <div className="cb-label">Interactive DNS Record Explorer ({queried.length}/7 Types Queried)</div>
          <div className="cb-row">
            {(['A', 'AAAA', 'CNAME', 'MX', 'NS', 'TXT', 'SOA'] as DnsRecordSpec['type'][]).map((rt) => (
              <button
                key={rt}
                type="button"
                className={`cb-btn cb-btn-sm ${recType === rt ? 'cb-btn-primary' : ''}`}
                onClick={() => selectRec(rt)}
              >
                {rt} {queried.includes(rt) ? '✓' : ''}
              </button>
            ))}
          </div>
        </div>

        <div className="cb-terminal">
          <div className="cb-terminal-bar">
            <span>{spec.type} — {spec.fullName}</span>
            <span>Authoritative Zone: atlasmeridian.example</span>
          </div>
          <div className="cb-terminal-body">{`$ ${spec.sampleQuery}\n\n${spec.sampleValue}`}</div>
        </div>

        <div className="cb-grid-2">
          <div className="cb-card-green">
            <div className="cb-row"><ShieldCheck size={15} color="#047857" /><strong>What This Record Confirms</strong></div>
            <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
              {spec.reveals.map((r) => <li key={r}>{r}</li>)}
            </ul>
          </div>
          <div className="cb-card-alert">
            <div className="cb-row"><ShieldAlert size={15} color="#dc2626" /><strong>What CANNOT Be Inferred</strong></div>
            <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
              {spec.cannotInfer.map((r) => <li key={r}>{r}</li>)}
            </ul>
          </div>
        </div>

        <div>
          <button type="button" className="cb-btn cb-btn-blue" onClick={captureDns}>
            <PlusCircle size={14} /> Capture {spec.type} Record With Limitations
          </button>
        </div>
      </div>

      <div className="cb-card cb-stack-sm">
        <h3 className="cb-card-title" style={{ margin: 0 }}>
          <CheckCircle2 size={15} color="#1d4ed8" /> DNS Inference Boundary Check
        </h3>
        <p style={{ margin: 0, fontSize: 13 }}>
          Which statement accurately respects DNS evidence boundaries for <code className="cb-mono">portal.atlasmeridian.example CNAME atlas-portal.edgecdn.example</code>?
        </p>
        <div className="cb-stack-sm">
          {[
            ['opt1', 'It proves Atlas owns the resolved IP 203.0.113.50 on-premises and we should port-scan it.'],
            ['opt2', 'It confirms portal traffic delegates to third-party EdgeCDN, so the resolved CDN IP is out of Atlas-owned active probing scope.'],
            ['opt3', 'It proves Atlas has no MX mail servers.'],
          ].map(([val, text]) => (
            <label key={val} className="cb-card" style={{ padding: '8px 12px', display: 'flex', gap: 8, cursor: 'pointer' }}>
              <input type="radio" name="dns-inf" checked={inferencePick === val} onChange={() => setInferencePick(val)} />
              <span>{text}</span>
            </label>
          ))}
        </div>
        <div>
          <button type="button" className="cb-btn cb-btn-primary" onClick={checkInference}>
            Verify DNS Interpretation
          </button>
        </div>
        {infMsg && (
          <div className={inferencePick === 'opt2' ? 'cb-card-green' : 'cb-card-amber'}>{infMsg}</div>
        )}
      </div>
    </div>
  );
};
