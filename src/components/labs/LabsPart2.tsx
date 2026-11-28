import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Play, PlusCircle, ShieldAlert, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  LAB06_NETWORK_RANGES,
  LAB06_ROUTE_HOPS,
  LAB07_EMAILS,
  LAB09_AI_CLAIMS,
} from '../../data/labsData';
import { LabComponentProps } from './LabsPart1';

/* ==================== LAB 06: NETWORK FOOTPRINTING & ROUTE ANALYSIS ==================== */
export const Lab06NetworkRoute: React.FC<LabComponentProps> = ({ markStep, onCaptureBanner }) => {
  const { addEvidence } = useApp();
  const [traceRun, setTraceRun] = useState(false);
  const [selectedHop, setSelectedHop] = useState(6);
  const [hopPick, setHopPick] = useState('');
  const [hopFeedback, setHopFeedback] = useState<string | null>(null);

  const runTrace = () => {
    setTraceRun(true);
    markStep('run-trace');
  };

  const activeHop = LAB06_ROUTE_HOPS.find((h) => h.hop === selectedHop) || LAB06_ROUTE_HOPS[5];

  const checkHopAnomaly = () => {
    if (hopPick === 'filter') {
      markStep('diagnose-hop');
      setHopFeedback('Correct! Hop 7 responded cleanly in 23ms, proving Hop 6 forwarded traffic while suppressing ICMP Time Exceeded.');
      const ev = addEvidence({
        source: 'Lab 06 — Simulated Network Route Analysis',
        simulatedTimestamp: '2026-11-24 09:35 UTC (Sim)',
        finding: 'Simulated traceroute reached 198.51.100.14 (AS64512) in 7 hops; Hop 6 displayed * * * (perimeter ICMP filter) while Hop 7 responded at ~23ms.',
        interpretation: 'Separated RFC 1918 local hops (1–2) and ISP transit (3–5) from authorized target CIDR 198.51.100.0/24.',
        confidence: 'High',
        relevance: 'Medium',
        limitations: 'Traceroute reveals forward Layer-3 path only; return routing may be asymmetric.',
        tags: ['network', 'traceroute', 'cidr'],
        skillLinks: ['Tool familiarity', 'Troubleshooting'],
        labId: 'lab-06',
      });
      onCaptureBanner(`Verified & captured ${ev.id}!`);
    } else {
      setHopFeedback('Look at Hop 7 right after Hop 6: did packets actually fail to reach 198.51.100.14?');
    }
  };

  return (
    <div className="cb-stack">
      <div className="cb-card cb-stack-sm">
        <div className="cb-between">
          <div>
            <strong>Simulated Route Trace to Authorized Target</strong>
            <div className="cb-muted">Target: <code className="cb-mono">198.51.100.14 (www.atlasmeridian.example)</code></div>
          </div>
          <button type="button" className="cb-btn cb-btn-primary" onClick={runTrace}>
            <Play size={14} /> Run Simulated Traceroute
          </button>
        </div>

        {traceRun && (
          <>
            <div className="cb-svg-canvas" style={{ padding: 10 }}>
              <svg viewBox="0 0 880 125" width="100%" height="125">
                {LAB06_ROUTE_HOPS.map((h, idx) => {
                  const x = 14 + idx * 122;
                  const isSel = selectedHop === h.hop;
                  return (
                    <g key={h.hop} style={{ cursor: 'pointer' }} onClick={() => setSelectedHop(h.hop)}>
                      {idx < LAB06_ROUTE_HOPS.length - 1 && (
                        <line x1={x + 106} y1="60" x2={x + 122} y2="60" stroke="#64748b" strokeWidth="2" />
                      )}
                      <rect
                        x={x}
                        y="20"
                        width="106"
                        height="80"
                        rx="8"
                        fill={isSel ? '#0f2544' : h.zone === 'Perimeter Filter' ? '#fef3c7' : h.zone === 'Authorized Target' ? '#ecfdf5' : '#ffffff'}
                        stroke={isSel ? '#dc2626' : '#2563eb'}
                        strokeWidth={isSel ? 2.4 : 1.3}
                      />
                      <text x={x + 53} y="40" textAnchor="middle" fill={isSel ? '#93c5fd' : '#1d4ed8'} fontSize="10" fontWeight="700">HOP {h.hop}</text>
                      <text x={x + 53} y="60" textAnchor="middle" fill={isSel ? '#fff' : '#0f2544'} fontSize="10" fontWeight="700">{h.ip}</text>
                      <text x={x + 53} y="80" textAnchor="middle" fill={isSel ? '#cbd5e1' : '#475569'} fontSize="8.5">{h.zone}</text>
                    </g>
                  );
                })}
              </svg>
            </div>
            <div className="cb-card-blue">
              <strong>Hop {activeHop.hop} ({activeHop.ip} — {activeHop.hostname}):</strong> {activeHop.notes} <span className="cb-muted">({activeHop.asn} • RTT: {activeHop.rttMs})</span>
            </div>
          </>
        )}
      </div>

      <div className="cb-card cb-stack-sm">
        <div className="cb-between">
          <h3 className="cb-card-title" style={{ margin: 0 }}>Public vs. Private CIDR Range Explorer</h3>
          <button type="button" className="cb-btn cb-btn-sm" onClick={() => markStep('inspect-cidr')}>
            Confirm CIDR Scope Review
          </button>
        </div>
        <div className="cb-table-wrap">
          <table className="cb-table">
            <thead>
              <tr>
                <th>CIDR Block</th>
                <th>Classification</th>
                <th>Owner / ASN</th>
                <th>Authorized Scope?</th>
                <th>Analyst Note</th>
              </tr>
            </thead>
            <tbody>
              {LAB06_NETWORK_RANGES.map((r) => (
                <tr key={r.cidr}>
                  <td className="cb-mono"><strong>{r.cidr}</strong></td>
                  <td>{r.classification}</td>
                  <td>{r.owner}</td>
                  <td>
                    <span className={`cb-badge ${r.inScope ? 'cb-badge-green' : 'cb-badge-red'}`}>
                      {r.inScope ? 'IN SCOPE' : 'OUT OF SCOPE'}
                    </span>
                  </td>
                  <td>{r.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="cb-card cb-stack-sm">
        <h3 className="cb-card-title" style={{ margin: 0 }}>Hop-6 Anomaly Interpretation Check</h3>
        <p style={{ margin: 0, fontSize: 13 }}>
          Hop 6 shows <code className="cb-mono">* * *</code> while Hop 7 (<code className="cb-mono">198.51.100.14</code>) replies in 23ms. What is the valid analyst conclusion?
        </p>
        <select className="cb-select" value={hopPick} onChange={(e) => setHopPick(e.target.value)}>
          <option value="">-- Select interpretation --</option>
          <option value="down">Target server 198.51.100.14 is down due to Hop 6 failure.</option>
          <option value="filter">Hop 6 is filtering/rate-limiting ICMP Time Exceeded while forwarding packets cleanly to Hop 7.</option>
          <option value="private">Hop 6 proves the internal LAN subnet uses 192.168.1.0/24.</option>
        </select>
        <div>
          <button type="button" className="cb-btn cb-btn-primary" onClick={checkHopAnomaly}>
            Verify Hop Analysis &amp; Save Evidence
          </button>
        </div>
        {hopFeedback && (
          <div className={hopPick === 'filter' ? 'cb-card-green' : 'cb-card-amber'}>{hopFeedback}</div>
        )}
      </div>
    </div>
  );
};

/* ==================== LAB 07: EMAIL FOOTPRINTING & HEADER ANALYSIS ==================== */
export const Lab07EmailHeaders: React.FC<LabComponentProps> = ({ markStep, onCaptureBanner }) => {
  const { addEvidence } = useApp();
  const [sampleId, setSampleId] = useState<'spoofed' | 'forwarded'>('spoofed');
  const [viewedSamples, setViewedSamples] = useState<string[]>(['spoofed']);
  const [showRaw, setShowRaw] = useState(false);
  const [verdictA, setVerdictA] = useState('');
  const [verdictB, setVerdictB] = useState('');
  const [verdictMsg, setVerdictMsg] = useState<string | null>(null);

  const sample = LAB07_EMAILS.find((e) => e.id === sampleId) || LAB07_EMAILS[0];

  const switchSample = (id: 'spoofed' | 'forwarded') => {
    setSampleId(id);
    const next = viewedSamples.includes(id) ? viewedSamples : [...viewedSamples, id];
    setViewedSamples(next);
    if (next.length >= 2) markStep('inspect-samples');
  };

  const toggleRaw = () => {
    setShowRaw((v) => !v);
    markStep('trace-headers');
  };

  const submitVerdicts = () => {
    if (verdictA === 'spoof' && verdictB === 'forwarded') {
      markStep('submit-verdict');
      setVerdictMsg('Exact triage! Sample A is a high-confidence spoofing attempt; Sample B is legitimate forwarded mail authenticated by aligned DKIM + DMARC.');
      const ev = addEvidence({
        source: 'Lab 07 — Email Header & Authentication Analysis',
        simulatedTimestamp: '2026-11-24 09:40 UTC (Sim)',
        finding: 'Sample A (billing spoof) failed SPF/DKIM/DMARC with Reply-To pointing to lookalike atlas-support-verify.example. Sample B passed aligned DKIM/DMARC despite forwarding-induced SPF softfail.',
        interpretation: 'Demonstrates bottom-to-top Received hop tracing and avoiding false positives on forwarded messages.',
        confidence: 'High',
        relevance: 'Critical',
        limitations: 'Trust anchored at receiving gateway Authentication-Results; earlier untrusted hops can be forged.',
        tags: ['email', 'spf', 'dkim', 'dmarc', 'phishing'],
        skillLinks: ['Analysis', 'Troubleshooting'],
        labId: 'lab-07',
      });
      onCaptureBanner(`Verdicts verified & captured ${ev.id}!`);
    } else {
      setVerdictMsg('Review both samples carefully: check Return-Path, Reply-To, DKIM alignment, and DMARC verdict on each.');
    }
  };

  return (
    <div className="cb-stack">
      <div className="cb-between">
        <div className="cb-row">
          {LAB07_EMAILS.map((em) => (
            <button
              key={em.id}
              type="button"
              className={`cb-btn cb-btn-sm ${sampleId === em.id ? 'cb-btn-primary' : ''}`}
              onClick={() => switchSample(em.id)}
            >
              {em.label} {viewedSamples.includes(em.id) ? '✓' : ''}
            </button>
          ))}
        </div>
        <button type="button" className="cb-btn cb-btn-sm" onClick={toggleRaw}>
          {showRaw ? 'Hide Raw SMTP Headers' : 'Expand Raw SMTP Headers'}
        </button>
      </div>

      {/* Email Viewer */}
      <div className="cb-card cb-stack-sm">
        <div className="cb-between">
          <strong>{sample.subject}</strong>
          <div className="cb-row">
            <span className={`cb-badge ${sample.auth.spf === 'pass' ? 'cb-badge-green' : sample.auth.spf === 'softfail' ? 'cb-badge-amber' : 'cb-badge-red'}`}>
              SPF: {sample.auth.spf.toUpperCase()}
            </span>
            <span className={`cb-badge ${sample.auth.dkim === 'pass' ? 'cb-badge-green' : 'cb-badge-red'}`}>
              DKIM: {sample.auth.dkim.toUpperCase()}
            </span>
            <span className={`cb-badge ${sample.auth.dmarc === 'pass' ? 'cb-badge-green' : 'cb-badge-red'}`}>
              DMARC: {sample.auth.dmarc.toUpperCase()} ({sample.auth.dmarcPolicy})
            </span>
          </div>
        </div>
        <div className="cb-grid-2" style={{ fontSize: 12.5 }}>
          <div><strong>Visible From:</strong> <code className="cb-mono">{sample.visibleFrom}</code></div>
          <div><strong>Return-Path:</strong> <code className="cb-mono">{sample.returnPath}</code></div>
          <div><strong>Reply-To:</strong> <code className="cb-mono">{sample.replyTo}</code></div>
          <div><strong>Date:</strong> {sample.date}</div>
        </div>
        <div style={{ background: '#f8fafc', border: '1px solid var(--border-light)', borderRadius: 6, padding: 10, whiteSpace: 'pre-wrap', fontSize: 13 }}>
          {sample.body}
        </div>

        {/* Received Chain Bottom-to-Top */}
        <div className="cb-label" style={{ marginTop: 6 }}>Received: Hop Flow (Chronological Bottom → Top)</div>
        <div className="cb-grid-3">
          {sample.hopsBottomToTop.map((h) => (
            <div key={h.order} className="cb-card-blue" style={{ padding: 10 }}>
              <div className="cb-between">
                <span className="cb-badge cb-badge-navy">Hop {h.order}</span>
                <span className="cb-muted">{h.time}</span>
              </div>
              <div style={{ fontWeight: 700, fontSize: 12.5, marginTop: 4 }}>{h.fromHost} → {h.byHost}</div>
              <div className="cb-mono" style={{ fontSize: 11.5 }}>{h.ip}</div>
              <div style={{ fontSize: 11.5, marginTop: 4 }}>{h.note}</div>
            </div>
          ))}
        </div>

        {showRaw && (
          <div className="cb-terminal">
            <div className="cb-terminal-bar">
              <span>Raw SMTP Headers (Top = Newest / Receiving Boundary)</span>
              <span>Read Received: Bottom-to-Top</span>
            </div>
            <div className="cb-terminal-body">{sample.rawHeaders}</div>
          </div>
        )}
      </div>

      {/* Verdict Challenge */}
      <div className="cb-card cb-stack-sm">
        <h3 className="cb-card-title" style={{ margin: 0 }}>Authentication Verdict Challenge</h3>
        <div className="cb-grid-2">
          <div>
            <label className="cb-label">Sample A Verdict (Urgent Invoice Update)</label>
            <select className="cb-select" value={verdictA} onChange={(e) => setVerdictA(e.target.value)}>
              <option value="">-- Select verdict --</option>
              <option value="legit">Legitimate verified Atlas Billing email</option>
              <option value="spoof">High-confidence spoof / impersonation attempt</option>
              <option value="forwarded">Benign forwarded mail</option>
            </select>
          </div>
          <div>
            <label className="cb-label">Sample B Verdict (Maintenance Schedule)</label>
            <select className="cb-select" value={verdictB} onChange={(e) => setVerdictB(e.target.value)}>
              <option value="">-- Select verdict --</option>
              <option value="spoof">Spoofed phishing email (block domain immediately)</option>
              <option value="forwarded">Likely legitimate forwarded email (DKIM + DMARC passed)</option>
            </select>
          </div>
        </div>
        <div>
          <button type="button" className="cb-btn cb-btn-primary" onClick={submitVerdicts}>
            Submit Verdicts &amp; Capture Evidence
          </button>
        </div>
        {verdictMsg && (
          <div className={verdictA === 'spoof' && verdictB === 'forwarded' ? 'cb-card-green' : 'cb-card-amber'}>
            {verdictMsg}
          </div>
        )}
      </div>
    </div>
  );
};

/* ==================== LAB 08: RECONNAISSANCE WORKFLOW ==================== */
const WF_STAGES = [
  { id: 'w1', label: '1. Scope', detail: 'Confirm written RoE: atlasmeridian.example, atlas-dev.example, 198.51.100.0/24 ONLY. Exclude third-party CDN/SaaS & NordData.' },
  { id: 'w2', label: '2. Planning', detail: 'Sequence passive collection first (search, filings, WHOIS) before authorized DNS/route observations.' },
  { id: 'w3', label: '3. Research', detail: 'Review corporate filings, careers board, and vendor case studies for business context.' },
  { id: 'w4', label: '4. Collection', detail: 'Gather WHOIS/RDAP, DNS (A/AAAA/CNAME/MX/NS/TXT/SOA/_dmarc), route hops, and email headers.' },
  { id: 'w5', label: '5. Correlation', detail: 'Cross-verify across sources: confirm EdgeCDN, MailGuard, CRMCloud, and exclude divested NordData.' },
  { id: 'w6', label: '6. Analysis', detail: 'Prioritize exposures: indexed staging portal + draft PDF, DMARC sp=none gap, lookalike domain threat.' },
  { id: 'w7', label: '7. Evidence', detail: 'Attach Evidence IDs (EV-###) with confidence ratings and explicit limitations.' },
  { id: 'w8', label: '8. Reporting', detail: 'Push correlated synthesis into the Report Builder and brief the manager.' },
];

export const Lab08ReconWorkflow: React.FC<LabComponentProps> = ({ markStep, onCaptureBanner }) => {
  const { state, updateReportDraft, navigate } = useApp();
  const [checkedStages, setCheckedStages] = useState<string[]>([]);
  const [synthesisNote, setSynthesisNote] = useState(
    'Atlas Meridian external footprint review confirmed 6 subdomains across atlasmeridian.example, third-party EdgeCDN & MailGuard delegation, an indexed pre-production staging portal/draft PDF, a DMARC subdomain enforcement gap (sp=none), and an external lookalike domain (atlas-support-verify.example).'
  );

  const toggleStage = (id: string) => {
    const next = checkedStages.includes(id)
      ? checkedStages.filter((x) => x !== id)
      : [...checkedStages, id];
    setCheckedStages(next);
    if (next.includes('w1')) markStep('confirm-scope');
    if (next.length >= 6) markStep('complete-stages');
  };

  const syncToReport = () => {
    updateReportDraft({
      correlatedSummary: synthesisNote,
      executiveSummary:
        state.reportDraft.executiveSummary ||
        `${synthesisNote} Recommended priority actions: restrict staging.atlasmeridian.example from public indexing, enforce DMARC sp=quarantine/reject, and monitor lookalike domain atlas-support-verify.example.`,
      limitations:
        state.reportDraft.limitations ||
        'Passive-first external footprint review only. Registrant personal contacts were GDPR-redacted, search engine caches carry index dates, and third-party CDN/mail gateways were excluded from active probing.',
    });
    markStep('push-report');
    onCaptureBanner('Workflow synthesis synced directly into your Report Builder draft!');
  };

  return (
    <div className="cb-stack">
      <div className="cb-card cb-stack-sm">
        <div className="cb-between">
          <h3 className="cb-card-title" style={{ margin: 0 }}>
            8-Stage Mission Workflow Checklist ({checkedStages.length}/8 Completed)
          </h3>
          <span className="cb-badge cb-badge-blue">
            {state.evidence.length} Evidence Records Available
          </span>
        </div>
        <div className="cb-progress-track">
          <div className="cb-progress-fill green" style={{ width: `${Math.round((checkedStages.length / 8) * 100)}%` }} />
        </div>
        <div className="cb-grid-2" style={{ marginTop: 8 }}>
          {WF_STAGES.map((st) => {
            const done = checkedStages.includes(st.id);
            return (
              <label
                key={st.id}
                className="cb-card"
                style={{
                  display: 'flex',
                  gap: 10,
                  cursor: 'pointer',
                  background: done ? '#ecfdf5' : '#fff',
                  borderColor: done ? '#10b981' : 'var(--border-light)',
                  padding: 12,
                }}
              >
                <input type="checkbox" checked={done} onChange={() => toggleStage(st.id)} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13.5 }}>{st.label}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>{st.detail}</div>
                </div>
              </label>
            );
          })}
        </div>
      </div>

      <div className="cb-card cb-stack-sm">
        <div className="cb-label">Correlated Synthesis Handoff to Report Builder</div>
        <textarea
          className="cb-textarea"
          rows={3}
          value={synthesisNote}
          onChange={(e) => setSynthesisNote(e.target.value)}
        />
        <div className="cb-row">
          <button type="button" className="cb-btn cb-btn-primary" onClick={syncToReport}>
            <CheckCircle2 size={14} /> Sync Synthesis into Report Builder
          </button>
          <button type="button" className="cb-btn" onClick={() => navigate('portfolio')}>
            Open Report Builder <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

/* ==================== LAB 09: AI-ASSISTED FOOTPRINTING ==================== */
export const Lab09AiFootprinting: React.FC<LabComponentProps> = ({ markStep, onCaptureBanner }) => {
  const { addEvidence } = useApp();
  const [verdicts, setVerdicts] = useState<Record<string, 'verified' | 'partial' | 'hallucinated'>>({});
  const [checkedClaims, setCheckedClaims] = useState(false);
  const [improvedPrompt, setImprovedPrompt] = useState('');
  const [promptScore, setPromptScore] = useState<number | null>(null);
  const [promptFeedback, setPromptFeedback] = useState<string[]>([]);

  const correctClaims = LAB09_AI_CLAIMS.filter((c) => verdicts[c.id] === c.correctVerdict).length;

  const evaluateClaims = () => {
    setCheckedClaims(true);
    if (correctClaims === LAB09_AI_CLAIMS.length) {
      markStep('audit-claims');
    }
  };

  const evaluatePrompt = () => {
    const p = improvedPrompt.toLowerCase();
    let score = 0;
    const fb: string[] = [];
    if (p.includes('only') || p.includes('provided') || p.includes('attached') || p.includes('evidence')) {
      score += 25;
      fb.push('✓ Grounded constraint: restricts AI to supplied evidence.');
    } else {
      fb.push('✗ Add explicit grounding ("Use ONLY the provided DNS/WHOIS records").');
    }
    if (p.includes('do not invent') || p.includes('no hallucinat') || p.includes('not guess') || p.includes('do not assume') || p.includes('fabricat')) {
      score += 25;
      fb.push('✓ Hallucination guardrail: forbids inventing hosts/IPs/claims.');
    } else {
      fb.push('✗ Explicitly instruct the AI not to invent IPs, hosts, or unverified vulnerabilities.');
    }
    if (p.includes('limitation') || p.includes('confidence') || p.includes('uncertain') || p.includes('gap')) {
      score += 25;
      fb.push('✓ Analytical hygiene: requests confidence levels and limitations.');
    } else {
      fb.push('✗ Ask the AI to list explicit limitations and confidence ratings.');
    }
    if (p.includes('atlasmeridian') || p.includes('scope') || p.includes('dns') || p.includes('dmarc') || p.includes('whois')) {
      score += 25;
      fb.push('✓ Clear target/domain technical scope included.');
    } else {
      fb.push('✗ Specify the exact scope or record types (e.g., atlasmeridian.example DNS/DMARC/WHOIS).');
    }
    setPromptScore(score);
    setPromptFeedback(fb);
    if (score >= 75) markStep('improve-prompt');
  };

  const submitValidationReport = () => {
    const ev = addEvidence({
      source: 'Lab 09 — AI-Assisted Footprinting Verification Gate',
      simulatedTimestamp: '2026-11-24 09:50 UTC (Sim)',
      finding: `Audited 5 simulated AI recon claims (${correctClaims}/5 verified accurately). Caught hallucinated FTP host (198.51.100.99), misstated DMARC policy (p=reject vs actual p=quarantine; sp=none), and unsupported S3 claim.`,
      interpretation: `Enforced grounded prompting (Rubric score: ${promptScore ?? 0}%) and verified every factual assertion against primary DNS/search evidence.`,
      confidence: 'High',
      relevance: 'High',
      limitations: 'Simulated offline AI audit environment; no live external LLM API is connected.',
      tags: ['ai-verification', 'hallucination-detection', 'prompt-hygiene'],
      skillLinks: ['Analysis', 'Evidence accuracy'],
      labId: 'lab-09',
    });
    markStep('submit-validation');
    onCaptureBanner(`Submitted AI Validation Report as ${ev.id}!`);
  };

  return (
    <div className="cb-stack">
      <div className="cb-card-amber" style={{ fontSize: 12.5 }}>
        <div className="cb-row">
          <ShieldAlert size={16} color="#b45309" />
          <strong>Honest Simulation Notice:</strong> No live external AI API is connected. The outputs below are pre-authored simulated AI responses containing realistic hallucinations for you to detect against ground-truth Atlas evidence.
        </div>
      </div>

      {/* Claim-by-claim Evidence Diff */}
      <div className="cb-card cb-stack">
        <div className="cb-between">
          <h3 className="cb-card-title" style={{ margin: 0 }}>
            Part 1: Compare Simulated AI Claims Against Primary Evidence
          </h3>
          {checkedClaims && (
            <span className={`cb-badge ${correctClaims === LAB09_AI_CLAIMS.length ? 'cb-badge-green' : 'cb-badge-amber'}`}>
              Audit Accuracy: {correctClaims}/{LAB09_AI_CLAIMS.length}
            </span>
          )}
        </div>

        <div className="cb-stack-sm">
          {LAB09_AI_CLAIMS.map((c) => {
            const v = verdicts[c.id];
            const ok = checkedClaims && v === c.correctVerdict;
            const bad = checkedClaims && v !== c.correctVerdict;
            return (
              <div
                key={c.id}
                style={{
                  border: `1px solid ${ok ? '#10b981' : bad ? '#dc2626' : 'var(--border-light)'}`,
                  borderRadius: 8,
                  padding: 12,
                  background: ok ? '#ecfdf5' : bad ? '#fef2f2' : '#fff',
                }}
              >
                <div className="cb-grid-2">
                  <div>
                    <div className="cb-badge cb-badge-navy">SIMULATED AI CLAIM</div>
                    <div style={{ fontWeight: 600, marginTop: 4 }}>{c.aiStatement}</div>
                  </div>
                  <div>
                    <div className="cb-badge cb-badge-blue">PRIMARY GROUND-TRUTH EVIDENCE</div>
                    <div style={{ fontSize: 12.5, marginTop: 4, color: 'var(--text-secondary)' }}>{c.groundTruthEvidence}</div>
                  </div>
                </div>
                <div className="cb-row" style={{ marginTop: 10 }}>
                  {(
                    [
                      ['verified', 'Verified by Evidence'],
                      ['partial', 'Partially Supported (Exaggerated)'],
                      ['hallucinated', 'Hallucinated / Contradicts Evidence'],
                    ] as const
                  ).map(([val, lbl]) => (
                    <button
                      key={val}
                      type="button"
                      className={`cb-btn cb-btn-sm ${v === val ? 'cb-btn-primary' : ''}`}
                      onClick={() => setVerdicts((p) => ({ ...p, [c.id]: val }))}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
                {checkedClaims && (
                  <div style={{ fontSize: 12.5, marginTop: 6 }}>
                    <strong>{ok ? 'Verified:' : 'Correction:'}</strong> {c.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div>
          <button
            type="button"
            className="cb-btn cb-btn-primary"
            disabled={Object.keys(verdicts).length < LAB09_AI_CLAIMS.length}
            onClick={evaluateClaims}
          >
            Check Hallucination Audit
          </button>
        </div>
      </div>

      {/* Part 2: Improve Weak Prompt */}
      <div className="cb-card cb-stack-sm">
        <h3 className="cb-card-title" style={{ margin: 0 }}>
          <Sparkles size={15} color="#1d4ed8" /> Part 2: Upgrade the Weak Research Prompt
        </h3>
        <div className="cb-card-alert" style={{ fontSize: 12.5 }}>
          <strong>Weak Original Prompt:</strong> &ldquo;Tell me all vulnerabilities and exposed servers on atlasmeridian.example.&rdquo;
        </div>
        <label className="cb-label">Rewrite into a Grounded, Evidence-Constrained Analyst Prompt:</label>
        <textarea
          className="cb-textarea"
          rows={3}
          placeholder="Example: Using ONLY the provided DNS, WHOIS, and DMARC records for atlasmeridian.example, summarize observed exposures with confidence ratings and limitations. Do not invent IPs or hosts..."
          value={improvedPrompt}
          onChange={(e) => setImprovedPrompt(e.target.value)}
        />
        <div className="cb-row">
          <button type="button" className="cb-btn cb-btn-primary" onClick={evaluatePrompt}>
            Score Prompt Quality (Deterministic Rubric)
          </button>
          <button type="button" className="cb-btn cb-btn-blue" onClick={submitValidationReport}>
            <PlusCircle size={14} /> Submit Validation Report to Portfolio
          </button>
        </div>
        {promptScore !== null && (
          <div className={promptScore >= 75 ? 'cb-card-green' : 'cb-card-amber'}>
            <strong>Prompt Grounding Score: {promptScore}%</strong>
            <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 12.5 }}>
              {promptFeedback.map((f) => <li key={f}>{f}</li>)}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};
