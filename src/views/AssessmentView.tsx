import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, ClipboardCheck, ShieldAlert, Terminal } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  INDEPENDENT_CHALLENGE_BRIEF,
  KNOWLEDGE_QUESTIONS,
  PRACTICAL_ASSESSMENT_CHECKS,
} from '../data/assessmentData';

export const AssessmentView: React.FC = () => {
  const { state, metrics, updateAssessment, navigate, addEvidence } = useApp();
  const [tab, setTab] = useState<'knowledge' | 'practical' | 'independent'>('knowledge');

  const ans = state.assessment.knowledgeAnswers;
  const ind = state.assessment.independentChallenge;

  const setSingleAnswer = (qId: string, val: string) => {
    updateAssessment((prev) => ({
      ...prev,
      knowledgeAnswers: { ...prev.knowledgeAnswers, [qId]: val },
    }));
  };

  const setMatchAnswer = (qId: string, leftKey: string, val: string) => {
    updateAssessment((prev) => {
      const existing =
        typeof prev.knowledgeAnswers[qId] === 'object' && prev.knowledgeAnswers[qId] !== null
          ? (prev.knowledgeAnswers[qId] as Record<string, string>)
          : {};
      return {
        ...prev,
        knowledgeAnswers: { ...prev.knowledgeAnswers, [qId]: { ...existing, [leftKey]: val } },
      };
    });
  };

  const isQuestionCorrect = (qId: string): boolean => {
    const q = KNOWLEDGE_QUESTIONS.find((x) => x.id === qId);
    if (!q) return false;
    const given = ans[qId];
    if (q.type === 'match_concept' && q.matchPairs) {
      if (!given || typeof given !== 'object') return false;
      return q.matchPairs.every((p) => (given as Record<string, string>)[p.left] === p.right);
    }
    return given === q.correctOption;
  };

  const submitKnowledge = () => {
    const score = KNOWLEDGE_QUESTIONS.filter((q) => isQuestionCorrect(q.id)).length;
    updateAssessment((prev) => ({
      ...prev,
      knowledgeSubmitted: true,
      knowledgeScore: score,
      knowledgeAttempts: prev.knowledgeAttempts + 1,
      lastAttemptAt: new Date().toISOString(),
    }));
  };

  // Evaluate practical items live
  const distinctTools = new Set(state.workspaceQueriesRun.map((q) => q.tool)).size;
  const qualityEv = state.evidence.filter(
    (e) => e.finding.trim().length > 10 && e.interpretation.trim().length > 10 && e.limitations.trim().length > 5
  ).length;
  const practicalPassMap: Record<string, boolean> = {
    'prac-scope': state.ticket.scopeConfirmed,
    'prac-tools': distinctTools >= 4,
    'prac-evidence': qualityEv >= 4,
    'prac-labs': metrics.labsCompletedCount >= 5,
    'prac-trouble': metrics.troubleshootingSolvedCount >= 3,
    'prac-report':
      state.reportDraft.executiveSummary.trim().length >= 30 &&
      state.reportDraft.limitations.trim().length >= 20 &&
      state.reportDraft.findings.length >= 2,
  };

  const submitIndependentChallenge = () => {
    const combined = `${ind.plan} ${ind.findings} ${ind.limitations}`.toLowerCase();
    let score = 0;
    if (ind.plan.trim().length >= 25) score += 20;
    if (combined.includes('dangling') || combined.includes('cname') || combined.includes('old-bucket') || combined.includes('takeover')) {
      score += 30;
    }
    if (combined.includes('dmarc') || combined.includes('p=none') || combined.includes('legacy-erp') || combined.includes('migration')) {
      score += 30;
    }
    if (ind.limitations.trim().length >= 20) score += 20;

    updateAssessment((prev) => ({
      ...prev,
      independentChallenge: {
        ...prev.independentChallenge,
        submitted: true,
        score,
      },
      lastAttemptAt: new Date().toISOString(),
    }));

    addEvidence({
      source: 'Assessment — Independent Challenge CB-IND-02 (meridian-cloud.example)',
      simulatedTimestamp: '2026-11-24 10:00 UTC (Sim)',
      finding: ind.findings.trim().slice(0, 220) || 'Independent Meridian Cloud triage submitted.',
      interpretation: `Independent submission scored ${score}% on scope planning, exposure identification, and limitation hygiene.`,
      confidence: score >= 75 ? 'High' : 'Medium',
      relevance: 'High',
      limitations: ind.limitations.trim() || 'Minimal-guidance independent assessment.',
      tags: ['independent-challenge', 'meridian-cloud'],
      skillLinks: ['Independence', 'Analysis'],
    });
  };

  return (
    <div className="cb-stack">
      <div className="cb-page-header">
        <div>
          <h1 className="cb-page-title">
            <ClipboardCheck size={22} color="#1d4ed8" /> Classroom Assessment Suite
          </h1>
          <p className="cb-page-subtitle">
            All scores are computed dynamically from real submitted answers, verified workspace tasks, captured evidence, and independent performance.
          </p>
        </div>
      </div>

      {/* Real Calculated Scoreboard */}
      <div className="cb-grid-6">
        <div className="cb-kpi">
          <span className="cb-kpi-label">Knowledge Score</span>
          <span className="cb-kpi-value">
            {state.assessment.knowledgeSubmitted ? `${metrics.knowledgeScorePct}%` : '—'}
          </span>
          <span className="cb-kpi-sub">Attempts: {state.assessment.knowledgeAttempts}</span>
        </div>
        <div className="cb-kpi">
          <span className="cb-kpi-label">Practical Score</span>
          <span className="cb-kpi-value">{metrics.practicalScorePct}%</span>
          <span className="cb-kpi-sub">Workspace &amp; Labs</span>
        </div>
        <div className="cb-kpi">
          <span className="cb-kpi-label">Evidence Score</span>
          <span className="cb-kpi-value">{metrics.evidenceScorePct}%</span>
          <span className="cb-kpi-sub">{metrics.evidenceCount} artifacts</span>
        </div>
        <div className="cb-kpi">
          <span className="cb-kpi-label">Troubleshooting</span>
          <span className="cb-kpi-value">{metrics.troubleshootingScorePct}%</span>
          <span className="cb-kpi-sub">{metrics.troubleshootingSolvedCount}/10 solved</span>
        </div>
        <div className="cb-kpi">
          <span className="cb-kpi-label">Independence</span>
          <span className="cb-kpi-value">{metrics.independenceScorePct}%</span>
          <span className="cb-kpi-sub">CB-IND-02: {ind.submitted ? `${ind.score}%` : 'Pending'}</span>
        </div>
        <div className="cb-kpi">
          <span className="cb-kpi-label">Hint Dependency</span>
          <span className="cb-kpi-value" style={{ fontSize: 16, marginTop: 4 }}>
            {metrics.hintDependencyLabel}
          </span>
          <span className="cb-kpi-sub">Tracked live</span>
        </div>
      </div>

      {/* Assessment Tabs */}
      <div className="cb-tabs">
        <button type="button" className={`cb-tab ${tab === 'knowledge' ? 'active' : ''}`} onClick={() => setTab('knowledge')}>
          1. Knowledge Assessment (10 Questions • 5 Types)
        </button>
        <button type="button" className={`cb-tab ${tab === 'practical' ? 'active' : ''}`} onClick={() => setTab('practical')}>
          2. Practical Assessment ({Object.values(practicalPassMap).filter(Boolean).length}/6 Verified)
        </button>
        <button type="button" className={`cb-tab ${tab === 'independent' ? 'active' : ''}`} onClick={() => setTab('independent')}>
          3. Independent Challenge (CB-IND-02)
        </button>
      </div>

      {/* TAB 1: KNOWLEDGE */}
      {tab === 'knowledge' && (
        <div className="cb-stack">
          {KNOWLEDGE_QUESTIONS.map((q, idx) => {
            const submitted = state.assessment.knowledgeSubmitted;
            const correct = submitted && isQuestionCorrect(q.id);
            return (
              <div
                key={q.id}
                className="cb-card cb-stack-sm"
                style={{
                  borderColor: submitted ? (correct ? '#10b981' : '#dc2626') : 'var(--border-light)',
                }}
              >
                <div className="cb-between">
                  <span className="cb-badge cb-badge-blue">
                    Q{idx + 1} • {q.typeLabel}
                  </span>
                  {submitted && (
                    <span className={`cb-badge ${correct ? 'cb-badge-green' : 'cb-badge-red'}`}>
                      {correct ? 'Correct' : 'Needs Review'}
                    </span>
                  )}
                </div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{q.prompt}</div>
                {q.snippet && (
                  <div className="cb-terminal">
                    <div className="cb-terminal-body" style={{ padding: 10 }}>{q.snippet}</div>
                  </div>
                )}

                {q.type === 'match_concept' && q.matchPairs && q.matchChoices ? (
                  <div className="cb-stack-sm">
                    {q.matchPairs.map((pair) => {
                      const curVal =
                        typeof ans[q.id] === 'object' && ans[q.id] !== null
                          ? (ans[q.id] as Record<string, string>)[pair.left] || ''
                          : '';
                      return (
                        <div key={pair.left} className="cb-grid-2" style={{ alignItems: 'center' }}>
                          <div className="cb-card-blue" style={{ padding: '7px 10px', fontWeight: 700 }}>
                            DNS Record: <code className="cb-mono">{pair.left}</code>
                          </div>
                          <select
                            className="cb-select"
                            value={curVal}
                            onChange={(e) => setMatchAnswer(q.id, pair.left, e.target.value)}
                          >
                            <option value="">-- Match reconnaissance value --</option>
                            {q.matchChoices!.map((ch) => (
                              <option key={ch} value={ch}>{ch}</option>
                            ))}
                          </select>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="cb-stack-sm">
                    {q.options?.map((opt) => (
                      <label
                        key={opt}
                        style={{
                          display: 'flex',
                          gap: 9,
                          padding: '8px 11px',
                          borderRadius: 7,
                          border: `1px solid ${ans[q.id] === opt ? '#2563eb' : 'var(--border-light)'}`,
                          background: ans[q.id] === opt ? '#eff6ff' : '#fff',
                          cursor: 'pointer',
                        }}
                      >
                        <input
                          type="radio"
                          name={q.id}
                          checked={ans[q.id] === opt}
                          onChange={() => setSingleAnswer(q.id, opt)}
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                )}

                {submitted && (
                  <div className={correct ? 'cb-card-green' : 'cb-card-amber'} style={{ fontSize: 12.5 }}>
                    <strong>Explanation:</strong> {q.explanation}
                  </div>
                )}
              </div>
            );
          })}

          <div className="cb-card cb-between">
            <span className="cb-muted">
              Answered {Object.keys(ans).length}/{KNOWLEDGE_QUESTIONS.length} questions
            </span>
            <button type="button" className="cb-btn cb-btn-primary" onClick={submitKnowledge}>
              Grade &amp; Save Knowledge Assessment
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: PRACTICAL */}
      {tab === 'practical' && (
        <div className="cb-card cb-stack">
          <div className="cb-between">
            <h2 className="cb-card-title" style={{ margin: 0 }}>
              Automated Practical Competency Verification
            </h2>
            <span className="cb-badge cb-badge-blue">Live Score: {metrics.practicalScorePct}%</span>
          </div>
          <div className="cb-stack-sm">
            {PRACTICAL_ASSESSMENT_CHECKS.map((chk) => {
              const passed = practicalPassMap[chk.id];
              return (
                <div
                  key={chk.id}
                  style={{
                    border: `1px solid ${passed ? '#10b981' : 'var(--border-light)'}`,
                    borderRadius: 8,
                    padding: 12,
                    background: passed ? '#ecfdf5' : '#fff',
                  }}
                >
                  <div className="cb-between">
                    <div className="cb-row">
                      <CheckCircle2 size={16} color={passed ? '#059669' : '#cbd5e1'} />
                      <strong>{chk.title}</strong>
                      <span className="cb-badge cb-badge-navy">{chk.skillArea}</span>
                    </div>
                    <span className={`cb-badge ${passed ? 'cb-badge-green' : 'cb-badge-amber'}`}>
                      {passed ? 'Demonstrated' : 'In Progress'}
                    </span>
                  </div>
                  <div style={{ fontSize: 13, marginTop: 4 }}>{chk.criterion}</div>
                  <div className="cb-muted" style={{ fontSize: 12 }}>{chk.checkDescription}</div>
                </div>
              );
            })}
          </div>
          <div className="cb-row">
            <button type="button" className="cb-btn cb-btn-primary" onClick={() => navigate('workspace')}>
              <Terminal size={14} /> Open Recon Workspace
            </button>
            <button type="button" className="cb-btn" onClick={() => navigate('portfolio')}>
              Open Report Builder <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: INDEPENDENT CHALLENGE */}
      {tab === 'independent' && (
        <div className="cb-card cb-stack">
          <div className="cb-between">
            <div>
              <span className="cb-badge cb-badge-red">{INDEPENDENT_CHALLENGE_BRIEF.id} • MINIMAL GUIDANCE</span>
              <h2 style={{ margin: '6px 0 0', fontSize: 18 }}>{INDEPENDENT_CHALLENGE_BRIEF.title}</h2>
            </div>
            <button type="button" className="cb-btn cb-btn-blue cb-btn-sm" onClick={() => navigate('workspace')}>
              <Terminal size={14} /> Investigate meridian-cloud.example in Workspace
            </button>
          </div>

          <div className="cb-card-blue" style={{ fontSize: 13 }}>
            <p style={{ margin: '0 0 6px' }}>{INDEPENDENT_CHALLENGE_BRIEF.minimalBrief}</p>
            <div><strong>Authorized Scope:</strong> {INDEPENDENT_CHALLENGE_BRIEF.authorizedScope}</div>
            <div><strong>Prohibited:</strong> {INDEPENDENT_CHALLENGE_BRIEF.prohibited}</div>
          </div>

          <div className="cb-card-amber" style={{ fontSize: 12.5 }}>
            <div className="cb-row">
              <ShieldAlert size={15} color="#b45309" />
              <span>Solutions are intentionally withheld. Use the Recon Workspace on <code className="cb-mono">meridian-cloud.example</code> to collect your own evidence first.</span>
            </div>
          </div>

          <div>
            <label className="cb-label">1. Your Scoped Collection Plan (Passive-First)</label>
            <textarea
              className="cb-textarea"
              rows={2}
              value={ind.plan}
              onChange={(e) =>
                updateAssessment((p) => ({
                  ...p,
                  independentChallenge: { ...p.independentChallenge, plan: e.target.value },
                }))
              }
              placeholder="Outline which passive tools and DNS/search lookups you will run on meridian-cloud.example..."
            />
          </div>

          <div>
            <label className="cb-label">2. Your Verified Findings &amp; Priority Exposures</label>
            <textarea
              className="cb-textarea"
              rows={4}
              value={ind.findings}
              onChange={(e) =>
                updateAssessment((p) => ({
                  ...p,
                  independentChallenge: { ...p.independentChallenge, findings: e.target.value },
                }))
              }
              placeholder="Document the concrete DNS hygiene issue and email/portal exposures observed on meridian-cloud.example..."
            />
          </div>

          <div>
            <label className="cb-label">3. Explicit Limitations &amp; Scope Boundaries</label>
            <textarea
              className="cb-textarea"
              rows={2}
              value={ind.limitations}
              onChange={(e) =>
                updateAssessment((p) => ({
                  ...p,
                  independentChallenge: { ...p.independentChallenge, limitations: e.target.value },
                }))
              }
              placeholder="State what was NOT tested (e.g., no active subdomain takeover attempt, external passive DNS view only)..."
            />
          </div>

          <div className="cb-between">
            <button
              type="button"
              className="cb-btn cb-btn-primary"
              disabled={ind.findings.trim().length < 20}
              onClick={submitIndependentChallenge}
            >
              Submit Independent Analysis (CB-IND-02)
            </button>
            {ind.submitted && (
              <span className={`cb-badge ${ind.score >= 75 ? 'cb-badge-green' : 'cb-badge-amber'}`}>
                Independent Evaluation Score: {ind.score}%
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
