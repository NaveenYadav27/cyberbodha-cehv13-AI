import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FlaskConical,
  HelpCircle,
  Play,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TROUBLESHOOTING_SCENARIOS } from '../data/troubleshootingData';

const HINT_TIERS = ['Hint 1', 'Hint 2', 'Conceptual Explanation', 'Detailed Assistance'];

export const TroubleshootingView: React.FC = () => {
  const { state, updateTroubleshooting } = useApp();
  const [activeId, setActiveId] = useState(TROUBLESHOOTING_SCENARIOS[0].id);
  const [resolutionFeedback, setResolutionFeedback] = useState<string | null>(null);

  const sc = TROUBLESHOOTING_SCENARIOS.find((s) => s.id === activeId) || TROUBLESHOOTING_SCENARIOS[0];
  const prog = state.troubleshooting[sc.id] ?? {
    scenarioId: sc.id,
    currentStep: 1,
    examinedEvidence: false,
    selectedCauses: [],
    testsRun: [],
    selectedResolution: null,
    verified: false,
    hintsUsed: 0,
    attempts: 0,
    solvedAt: null,
  };

  const selectScenario = (id: string) => {
    setActiveId(id);
    setResolutionFeedback(null);
  };

  const toggleCause = (cid: string) => {
    updateTroubleshooting(sc.id, (prev) => {
      const next = prev.selectedCauses.includes(cid)
        ? prev.selectedCauses.filter((x) => x !== cid)
        : [...prev.selectedCauses, cid];
      return { ...prev, examinedEvidence: true, selectedCauses: next, currentStep: Math.max(prev.currentStep, 3) };
    });
  };

  const runDiagnosticTest = (tid: string) => {
    updateTroubleshooting(sc.id, (prev) => {
      const next = prev.testsRun.includes(tid) ? prev.testsRun : [...prev.testsRun, tid];
      return { ...prev, examinedEvidence: true, testsRun: next, currentStep: Math.max(prev.currentStep, 5) };
    });
  };

  const attemptResolution = (resId: string) => {
    const resObj = sc.resolutions.find((r) => r.id === resId);
    if (!resObj) return;
    setResolutionFeedback(resObj.feedback);
    updateTroubleshooting(sc.id, (prev) => ({
      ...prev,
      selectedResolution: resId,
      attempts: prev.attempts + 1,
      verified: resObj.isCorrect || prev.verified,
      currentStep: resObj.isCorrect ? 8 : Math.max(prev.currentStep, 6),
      solvedAt: resObj.isCorrect ? new Date().toISOString() : prev.solvedAt,
    }));
  };

  const revealNextHint = () => {
    updateTroubleshooting(sc.id, (prev) => ({
      ...prev,
      hintsUsed: Math.min(4, prev.hintsUsed + 1),
    }));
  };

  const decisionStep = prog.verified
    ? 5
    : prog.testsRun.length > 0
    ? 4
    : prog.selectedCauses.length > 0
    ? 3
    : prog.examinedEvidence
    ? 2
    : 1;

  return (
    <div className="cb-stack">
      <div className="cb-page-header">
        <div>
          <h1 className="cb-page-title">
            Troubleshooting &amp; Error Recovery Engine
            <span className="cb-badge cb-badge-red">10 Realistic Recon Failure States</span>
          </h1>
          <p className="cb-page-subtitle">
            Diagnose broken queries, misread CNAME/MX records, filtered traceroute hops, forwarding SPF ambiguities, and AI hallucinations step-by-step. Solutions are never spoiled on the first error.
          </p>
        </div>
      </div>

      {/* Interactive Troubleshooting Decision Tree Visualization (#10) */}
      <div className="cb-card">
        <div className="cb-between" style={{ marginBottom: 8 }}>
          <div className="cb-label" style={{ margin: 0 }}>
            Live Diagnostic Decision Tree — {sc.code}: {sc.title}
          </div>
          <span className="cb-muted">Hints Used on This Scenario: {prog.hintsUsed}/4 • Attempts: {prog.attempts}</span>
        </div>
        <div className="cb-svg-canvas" style={{ padding: 8 }}>
          <svg viewBox="0 0 860 88" width="100%" height="88">
            {[
              { step: 1, label: '1. Observe Symptom' },
              { step: 2, label: '2. Examine Evidence' },
              { step: 3, label: '3. Form Hypotheses' },
              { step: 4, label: '4. Run Diagnostic Tests' },
              { step: 5, label: '5. Resolve & Verify' },
            ].map((node, idx) => {
              const x = 14 + idx * 170;
              const active = decisionStep >= node.step;
              const done = decisionStep > node.step || (node.step === 5 && prog.verified);
              return (
                <g key={node.step}>
                  {idx < 4 && (
                    <line
                      x1={x + 148}
                      y1="44"
                      x2={x + 170}
                      y2="44"
                      stroke={active ? '#2563eb' : '#cbd5e1'}
                      strokeWidth="2"
                    />
                  )}
                  <rect
                    x={x}
                    y="20"
                    width="148"
                    height="48"
                    rx="8"
                    fill={done ? '#ecfdf5' : active ? '#eff6ff' : '#ffffff'}
                    stroke={done ? '#059669' : active ? '#2563eb' : '#cbd5e1'}
                    strokeWidth={active ? 2 : 1.2}
                  />
                  <text
                    x={x + 74}
                    y="48"
                    textAnchor="middle"
                    fill={done ? '#047857' : active ? '#0f2544' : '#64748b'}
                    fontSize="11"
                    fontWeight="700"
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      <div className="cb-split-left">
        {/* Scenario Picker */}
        <div className="cb-card cb-stack-sm">
          <div className="cb-label">Failure Scenarios ({TROUBLESHOOTING_SCENARIOS.length})</div>
          {TROUBLESHOOTING_SCENARIOS.map((item) => {
            const p = state.troubleshooting[item.id];
            return (
              <button
                key={item.id}
                type="button"
                className={`cb-nav-item ${activeId === item.id ? 'active' : ''}`}
                onClick={() => selectScenario(item.id)}
              >
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  <strong>{item.code}</strong> {item.title}
                </span>
                <span className={`cb-nav-badge ${p?.verified ? 'done' : ''}`}>
                  {p?.verified ? 'Solved' : 'Open'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Diagnostic Workflow */}
        <div className="cb-stack">
          {/* Step 1 & 2: Symptom & Evidence */}
          <div className="cb-card cb-stack-sm">
            <div className="cb-between">
              <div className="cb-row">
                <Wrench size={16} color="#dc2626" />
                <h2 style={{ margin: 0, fontSize: 17 }}>{sc.code}: {sc.title}</h2>
                <span className="cb-badge cb-badge-navy">{sc.category}</span>
              </div>
              {prog.verified && (
                <span className="cb-badge cb-badge-green"><CheckCircle2 size={12} /> Verified Recovery</span>
              )}
            </div>

            <div className="cb-card-alert">
              <div className="cb-row"><AlertCircle size={15} color="#dc2626" /><strong>Step 1 — Symptom:</strong></div>
              <div style={{ marginTop: 4 }}>{sc.symptom}</div>
            </div>

            <div className="cb-terminal">
              <div className="cb-terminal-bar">
                <span>Step 2 — Raw Evidence Snapshot</span>
                <button
                  type="button"
                  className="cb-btn cb-btn-sm"
                  onClick={() =>
                    updateTroubleshooting(sc.id, (p) => ({
                      ...p,
                      examinedEvidence: true,
                      currentStep: Math.max(p.currentStep, 2),
                    }))
                  }
                >
                  {prog.examinedEvidence ? 'Evidence Examined ✓' : 'Mark Evidence Examined'}
                </button>
              </div>
              <div className="cb-terminal-body">{sc.evidenceLog}</div>
            </div>
          </div>

          {/* Step 3: Form Hypotheses */}
          <div className="cb-card cb-stack-sm">
            <h3 className="cb-card-title" style={{ margin: 0 }}>
              Step 3 — Identify Plausible Root Causes (Select All That Apply)
            </h3>
            {sc.possibleCauses.map((c) => (
              <label
                key={c.id}
                style={{
                  display: 'flex',
                  gap: 9,
                  padding: '8px 10px',
                  borderRadius: 7,
                  border: `1px solid ${prog.selectedCauses.includes(c.id) ? '#2563eb' : 'var(--border-light)'}`,
                  background: prog.selectedCauses.includes(c.id) ? '#eff6ff' : '#fff',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={prog.selectedCauses.includes(c.id)}
                  onChange={() => toggleCause(c.id)}
                />
                <span>{c.label}</span>
              </label>
            ))}
          </div>

          {/* Step 4 & 5: Run Diagnostic Tests */}
          <div className="cb-card cb-stack-sm">
            <h3 className="cb-card-title" style={{ margin: 0 }}>
              <FlaskConical size={15} color="#1d4ed8" /> Step 4 — Choose &amp; Execute Diagnostic Tests
            </h3>
            <div className="cb-stack-sm">
              {sc.diagnosticTests.map((t) => {
                const hasRun = prog.testsRun.includes(t.id);
                return (
                  <div key={t.id} style={{ border: '1px solid var(--border-light)', borderRadius: 8, padding: 10 }}>
                    <div className="cb-between">
                      <span style={{ fontWeight: 600 }}>{t.label}</span>
                      <button
                        type="button"
                        className={`cb-btn cb-btn-sm ${hasRun ? 'cb-btn-blue' : ''}`}
                        onClick={() => runDiagnosticTest(t.id)}
                      >
                        <Play size={12} /> {hasRun ? 'Re-Run Test' : 'Run Test'}
                      </button>
                    </div>
                    {hasRun && (
                      <div className="cb-terminal" style={{ marginTop: 8 }}>
                        <div className="cb-terminal-body" style={{ padding: 10 }}>{t.resultOutput}</div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step 6 & 7: Attempt Resolution + Progressive Hints */}
          <div className="cb-card cb-stack-sm">
            <div className="cb-between">
              <h3 className="cb-card-title" style={{ margin: 0 }}>
                <ShieldCheck size={16} color="#059669" /> Step 5 — Select Resolution &amp; Verify Recovery
              </h3>
              <button
                type="button"
                className="cb-btn cb-btn-sm"
                disabled={prog.hintsUsed >= 4}
                onClick={revealNextHint}
              >
                <HelpCircle size={13} />{' '}
                {prog.hintsUsed >= 4 ? 'All 4 Hints Revealed' : `Request ${HINT_TIERS[prog.hintsUsed]}`}
              </button>
            </div>

            {prog.hintsUsed > 0 && (
              <div className="cb-card-amber cb-stack-sm">
                {sc.progressiveHints.slice(0, prog.hintsUsed).map((h, i) => (
                  <div key={i} style={{ fontSize: 12.5 }}>
                    <strong>{HINT_TIERS[i]}:</strong> {h}
                  </div>
                ))}
              </div>
            )}

            <div className="cb-stack-sm">
              {sc.resolutions.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className="cb-card"
                  style={{
                    textAlign: 'left',
                    cursor: 'pointer',
                    borderColor:
                      prog.selectedResolution === r.id
                        ? r.isCorrect
                          ? '#059669'
                          : '#dc2626'
                        : 'var(--border-light)',
                    background:
                      prog.selectedResolution === r.id
                        ? r.isCorrect
                          ? '#ecfdf5'
                          : '#fef2f2'
                        : '#ffffff',
                  }}
                  onClick={() => attemptResolution(r.id)}
                >
                  {r.label}
                </button>
              ))}
            </div>

            {resolutionFeedback && (
              <div className={prog.verified ? 'cb-card-green' : 'cb-card-amber'}>
                <strong>{prog.verified ? 'Verified:' : 'Keep Refining Hypothesis:'}</strong> {resolutionFeedback}
              </div>
            )}

            {prog.verified && (
              <div className="cb-card-blue cb-stack-sm">
                <div className="cb-mono" style={{ fontSize: 12.5, color: '#047857', fontWeight: 700 }}>
                  {sc.verificationOutput}
                </div>
                <div style={{ fontSize: 13 }}>
                  <strong>Analyst Takeaway:</strong> {sc.lessonTakeaway}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
