import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Compass,
  FileCheck,
  FlaskConical,
  HelpCircle,
  Lightbulb,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUPPLEMENTARY_CURRICULUM_NODES } from '../data/curriculum';
import { LearningStage } from '../types/app';
import { Section01ScopeGateVisual } from '../components/labs/Section01ScopeGateVisual';
import { M02_SECTION02_SUBTOPICS, M02SearchTabId } from '../data/module02Section0102Data';

const STAGES: { id: LearningStage; num: string; label: string }[] = [
  { id: 'learn', num: '1', label: 'LEARN' },
  { id: 'understand', num: '2', label: 'UNDERSTAND' },
  { id: 'perform', num: '3', label: 'PERFORM' },
  { id: 'troubleshoot', num: '4', label: 'TROUBLESHOOT' },
  { id: 'upskill', num: '5', label: 'UPSKILL' },
  { id: 'prove', num: '6', label: 'PROVE' },
  { id: 'employ', num: '7', label: 'EMPLOY' },
];

type ExplainStyle = 'simple' | 'technical' | 'example' | 'diagram' | 'compare' | 'different';

export const LearnView: React.FC = () => {
  const { state, navigate, visitTopicStage, markTopicCheckpoint, addEvidence } = useApp();
  const learnableTopics = SUPPLEMENTARY_CURRICULUM_NODES.filter((n) => n.sevenStage);

  const activeTopic =
    learnableTopics.find((t) => t.id === state.navigation.currentTopicId) || learnableTopics[0];
  const stage: LearningStage = state.navigation.currentStage || 'learn';
  const prog = state.topicProgress[activeTopic.id];
  const s = activeTopic.sevenStage!;

  const [explainStyle, setExplainStyle] = useState<ExplainStyle>('diagram');
  const [selectedDiagNode, setSelectedDiagNode] = useState<string>(s.understand.diagramNodes[0]?.id || '');
  const [performChoice, setPerformChoice] = useState<number | null>(null);
  const [performFeedback, setPerformFeedback] = useState<string | null>(null);
  const [troubleChoice, setTroubleChoice] = useState<number | null>(null);
  const [showTroubleHint, setShowTroubleHint] = useState(false);
  const [troubleFeedback, setTroubleFeedback] = useState<string | null>(null);
  const [proveText, setProveText] = useState(prog?.proveSubmission || '');
  const [proveSavedMsg, setProveSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    visitTopicStage(activeTopic.id, stage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTopic.id, stage]);

  useEffect(() => {
    setSelectedDiagNode(s.understand.diagramNodes[0]?.id || '');
    setPerformChoice(null);
    setPerformFeedback(null);
    setTroubleChoice(null);
    setShowTroubleHint(false);
    setTroubleFeedback(null);
    setProveText(state.topicProgress[activeTopic.id]?.proveSubmission || '');
    setProveSavedMsg(null);
  }, [activeTopic.id]);

  const currentStageIdx = STAGES.findIndex((st) => st.id === stage);
  const nextStage = STAGES[currentStageIdx + 1];

  const handlePerformCheck = () => {
    if (performChoice === null) return;
    if (performChoice === s.perform.miniChallenge.correctIndex) {
      markTopicCheckpoint(activeTopic.id, 'perform');
      setPerformFeedback(`Correct! ${s.perform.miniChallenge.explanation}`);
    } else {
      setPerformFeedback('Not quite—re-read the scenario and check the scope/protocol rule before trying again.');
    }
  };

  const handleTroubleCheck = () => {
    if (troubleChoice === null) return;
    if (troubleChoice === s.troubleshoot.correctIndex) {
      markTopicCheckpoint(activeTopic.id, 'troubleshoot');
      setTroubleFeedback('Verified! You accurately diagnosed the root cause.');
    } else {
      setTroubleFeedback('That does not explain the evidence snippet. Try revealing the progressive hint if needed.');
    }
  };

  const handleProveSubmit = () => {
    if (proveText.trim().length < 20) {
      setProveSavedMsg('Please write at least 20 characters explaining your evidence and verification.');
      return;
    }
    markTopicCheckpoint(activeTopic.id, 'prove', proveText.trim());
    addEvidence({
      source: `Learn Cycle — ${activeTopic.code}`,
      simulatedTimestamp: new Date().toISOString().slice(0, 19).replace('T', ' ') + ' UTC',
      finding: `${activeTopic.code} Verification Artifact: ${s.prove.requiredArtifact}`,
      interpretation: proveText.trim(),
      confidence: 'High',
      relevance: 'Medium',
      limitations: 'Conceptual verification note; pair with practical lab output for full operational evidence.',
      tags: ['learn-proof', activeTopic.code.toLowerCase()],
      skillLinks: ['Concept understanding'],
      topicId: activeTopic.id,
    });
    setProveSavedMsg('Proof saved and logged as a verifiable Evidence Record in your Portfolio!');
  };

  const diagNodeObj =
    s.understand.diagramNodes.find((n) => n.id === selectedDiagNode) || s.understand.diagramNodes[0];

  return (
    <div className="cb-stack">
      <div className="cb-page-header">
        <div>
          <h1 className="cb-page-title">
            7-Stage Learning System
            <span className="cb-badge cb-badge-supp">CyberBodha Supplementary</span>
          </h1>
          <p className="cb-page-subtitle">
            Navigate every Module 02 topic through LEARN → UNDERSTAND → PERFORM → TROUBLESHOOT → UPSKILL → PROVE → EMPLOY.
          </p>
        </div>
        <div className="cb-row">
          {activeTopic.linkedConceptId && (
            <button
              type="button"
              className="cb-btn cb-btn-sm"
              onClick={() => navigate('concepts', { conceptId: activeTopic.linkedConceptId })}
            >
              <Compass size={14} /> Open Visual Explorer
            </button>
          )}
          {activeTopic.linkedLabId && (
            <button
              type="button"
              className="cb-btn cb-btn-blue cb-btn-sm"
              onClick={() => navigate('labs', { labId: activeTopic.linkedLabId })}
            >
              <FlaskConical size={14} /> Launch Linked Lab
            </button>
          )}
        </div>
      </div>

      <div className="cb-split-left">
        {/* Left Topic Selector */}
        <div className="cb-card cb-stack-sm">
          <div className="cb-label">Module 02 Topics ({learnableTopics.length})</div>
          {learnableTopics.map((topic) => {
            const p = state.topicProgress[topic.id];
            const isActive = topic.id === activeTopic.id;
            return (
              <button
                key={topic.id}
                type="button"
                className={`cb-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => visitTopicStage(topic.id, 'learn')}
              >
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  <strong>{topic.code}</strong> {topic.title}
                </span>
                <span
                  className={`cb-nav-badge ${
                    p?.status === 'verified' || p?.status === 'completed' ? 'done' : ''
                  }`}
                >
                  {p?.stagesVisited?.length || 0}/7
                </span>
              </button>
            );
          })}
        </div>

        {/* Right 7-Stage Workspace */}
        <div className="cb-stack">
          {/* Topic Banner + 7-Stage Stepper */}
          <div className="cb-card cb-stack-sm">
            <div className="cb-between">
              <div>
                <span className="cb-badge cb-badge-blue">{activeTopic.code}</span>{' '}
                <strong style={{ fontSize: 17, color: 'var(--navy-950)' }}>{activeTopic.title}</strong>
              </div>
              <span className="cb-badge cb-badge-navy">
                Status: {(prog?.status || 'learning').replace('_', ' ')}
              </span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
              {STAGES.map((st) => {
                const visited = prog?.stagesVisited?.includes(st.id);
                const isCur = stage === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    className={`cb-tab ${isCur ? 'active' : ''}`}
                    onClick={() => visitTopicStage(activeTopic.id, st.id)}
                  >
                    <span>
                      {st.num}. {st.label}
                    </span>
                    {visited && !isCur && <CheckCircle2 size={12} color="#059669" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* STAGE 1 — LEARN */}
          {stage === 'learn' && (
            <div className="cb-stack">
              <div className="cb-card-blue">
                <div className="cb-label">Learning Objective</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--navy-950)' }}>
                  {s.learn.objective}
                </div>
              </div>

              <div className="cb-grid-2">
                <div className="cb-card">
                  <h3 className="cb-card-title"><BookOpen size={15} color="#1d4ed8" /> What Is This Concept?</h3>
                  <p style={{ margin: 0 }}>{s.learn.what}</p>
                </div>
                <div className="cb-card">
                  <h3 className="cb-card-title"><Lightbulb size={15} color="#d97706" /> Why Does It Exist?</h3>
                  <p style={{ margin: 0 }}>{s.learn.why}</p>
                </div>
                <div className="cb-card">
                  <h3 className="cb-card-title">What Problem Does It Solve?</h3>
                  <p style={{ margin: 0 }}>{s.learn.problemSolved}</p>
                </div>
                <div className="cb-card">
                  <h3 className="cb-card-title">Where Is It Used?</h3>
                  <p style={{ margin: 0 }}>{s.learn.whereUsed}</p>
                </div>
              </div>

              <div className="cb-card">
                <h3 className="cb-card-title">Core Terminology &amp; Prerequisites</h3>
                <div className="cb-row" style={{ marginBottom: 12 }}>
                  <span className="cb-muted">Prerequisites:</span>
                  {s.learn.prerequisites.map((pr) => (
                    <span key={pr} className="cb-badge cb-badge-navy">{pr}</span>
                  ))}
                </div>
                <div className="cb-table-wrap">
                  <table className="cb-table">
                    <thead>
                      <tr>
                        <th style={{ width: '28%' }}>Term</th>
                        <th>Operational Definition</th>
                      </tr>
                    </thead>
                    <tbody>
                      {s.learn.terminology.map((t) => (
                        <tr key={t.term}>
                          <td><strong>{t.term}</strong></td>
                          <td>{t.definition}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 2 — UNDERSTAND */}
          {stage === 'understand' && (
            <div className="cb-stack">
              {activeTopic.id === 'm02-foundations' && <Section01ScopeGateVisual />}

              {activeTopic.id === 'm02-search-intel' && (
                <div className="cb-card cb-stack-sm" style={{ borderLeft: '4px solid var(--blue-600)' }}>
                  <div className="cb-between">
                    <div>
                      <span className="cb-badge cb-badge-blue">
                        SECTION 02 — COMPLETE 7-SUBTOPIC SEARCH INTELLIGENCE JOURNEY
                      </span>
                      <h3 style={{ margin: '4px 0 0', fontSize: 15.5, color: 'var(--navy-950)' }}>
                        Footprinting through Search Engines — Interactive Labs on Atlas Meridian
                      </h3>
                    </div>
                  </div>
                  <div className="cb-grid-2" style={{ gap: 10 }}>
                    {M02_SECTION02_SUBTOPICS.map((sub) => (
                      <div
                        key={sub.id}
                        style={{
                          background: '#f8fbff',
                          border: '1px solid var(--border-light)',
                          borderRadius: 8,
                          padding: '9px 11px',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          gap: 6,
                        }}
                      >
                        <div>
                          <div className="cb-between" style={{ marginBottom: 3 }}>
                            <strong style={{ fontSize: 13, color: 'var(--navy-950)' }}>
                              {sub.number} {sub.title}
                            </strong>
                            <span
                              className={`cb-badge ${
                                sub.truthLevel === 'Conceptual' ? 'cb-badge-blue' : 'cb-badge-amber'
                              }`}
                            >
                              {sub.truthLevel}
                            </span>
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                            {sub.summary}
                          </div>
                        </div>
                        <div>
                          <button
                            type="button"
                            className="cb-btn cb-btn-sm cb-btn-primary"
                            onClick={() => {
                              try {
                                window.sessionStorage.setItem(
                                  'cb_lab01_tab',
                                  sub.targetTab as M02SearchTabId
                                );
                              } catch {
                                // ignore
                              }
                              navigate('labs', { labId: 'lab-01' });
                            }}
                          >
                            Launch Interactive Lab <ArrowRight size={12} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="cb-card cb-stack-sm">
                <div className="cb-label">Choose How You Want to Understand This Concept</div>
                <div className="cb-row">
                  {(
                    [
                      ['simple', 'Explain simply'],
                      ['technical', 'Explain technically'],
                      ['example', 'Show real-world example'],
                      ['diagram', 'Show diagram'],
                      ['compare', 'Compare with related concept'],
                      ['different', 'Teach me again differently'],
                    ] as [ExplainStyle, string][]
                  ).map(([id, lbl]) => (
                    <button
                      key={id}
                      type="button"
                      className={`cb-btn cb-btn-sm ${explainStyle === id ? 'cb-btn-blue' : ''}`}
                      onClick={() => setExplainStyle(id)}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>

                <div className="cb-card-blue" style={{ marginTop: 8 }}>
                  {explainStyle === 'simple' && (
                    <div className="cb-stack-sm">
                      <strong>Plain-Language Explanation</strong>
                      <p style={{ margin: 0 }}>{s.understand.simple}</p>
                      <div className="cb-muted">
                        <strong>Real-World Analogy:</strong> {s.understand.analogy}
                      </div>
                    </div>
                  )}

                  {explainStyle === 'technical' && (
                    <div className="cb-stack-sm">
                      <strong>Technical Architecture &amp; Protocol View</strong>
                      <p style={{ margin: 0 }}>{s.understand.technical}</p>
                    </div>
                  )}

                  {explainStyle === 'example' && (
                    <div className="cb-stack-sm">
                      <strong>Realistic Atlas Meridian Workplace Example</strong>
                      <p style={{ margin: 0 }}>{s.understand.realWorldExample}</p>
                    </div>
                  )}

                  {explainStyle === 'different' && (
                    <div className="cb-stack-sm">
                      <strong>Alternative Mental Model (Taught Differently)</strong>
                      <p style={{ margin: 0 }}>{s.understand.alternativeTeaching}</p>
                    </div>
                  )}

                  {explainStyle === 'compare' && (
                    <div className="cb-stack-sm">
                      <strong>
                        Comparison: {activeTopic.title} vs. {s.understand.comparison.relatedConcept}
                      </strong>
                      <div className="cb-table-wrap" style={{ background: '#fff' }}>
                        <table className="cb-table">
                          <thead>
                            <tr>
                              <th>Dimension</th>
                              <th>{activeTopic.code} (Current)</th>
                              <th>{s.understand.comparison.relatedConcept}</th>
                            </tr>
                          </thead>
                          <tbody>
                            {s.understand.comparison.rows.map((r) => (
                              <tr key={r.dimension}>
                                <td><strong>{r.dimension}</strong></td>
                                <td>{r.current}</td>
                                <td>{r.related}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {explainStyle === 'diagram' && (
                    <div className="cb-stack-sm">
                      <strong>{s.understand.diagramCaption}</strong>
                      <div className="cb-svg-canvas" style={{ background: '#fff', padding: 8 }}>
                        <svg viewBox="0 0 760 120" width="100%" height="120">
                          {s.understand.diagramNodes.map((dn, idx) => {
                            const x = 18 + idx * 188;
                            const isSel = diagNodeObj?.id === dn.id;
                            return (
                              <g
                                key={dn.id}
                                style={{ cursor: 'pointer' }}
                                onClick={() => setSelectedDiagNode(dn.id)}
                              >
                                {idx < s.understand.diagramNodes.length - 1 && (
                                  <>
                                    <line
                                      x1={x + 158}
                                      y1="56"
                                      x2={x + 188}
                                      y2="56"
                                      stroke="#2563eb"
                                      strokeWidth="2"
                                    />
                                    <text
                                      x={x + 173}
                                      y="46"
                                      textAnchor="middle"
                                      fontSize="9.5"
                                      fill="#1e40af"
                                      fontWeight="600"
                                    >
                                      {s.understand.diagramEdges[idx]?.label || '→'}
                                    </text>
                                  </>
                                )}
                                <rect
                                  x={x}
                                  y="22"
                                  width="158"
                                  height="68"
                                  rx="8"
                                  fill={isSel ? '#0f2544' : '#eff6ff'}
                                  stroke={isSel ? '#dc2626' : '#2563eb'}
                                  strokeWidth={isSel ? 2.4 : 1.3}
                                />
                                <text
                                  x={x + 79}
                                  y="48"
                                  textAnchor="middle"
                                  fill={isSel ? '#ffffff' : '#0f2544'}
                                  fontSize="11.5"
                                  fontWeight="700"
                                >
                                  {dn.label}
                                </text>
                                <text
                                  x={x + 79}
                                  y="68"
                                  textAnchor="middle"
                                  fill={isSel ? '#93c5fd' : '#3b4f6b'}
                                  fontSize="10"
                                >
                                  {dn.sub}
                                </text>
                              </g>
                            );
                          })}
                        </svg>
                      </div>
                      {diagNodeObj && (
                        <div className="cb-card" style={{ padding: '10px 12px' }}>
                          <strong>Selected Component — {diagNodeObj.label}:</strong> {diagNodeObj.detail}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Common Misconceptions */}
              <div className="cb-card">
                <h3 className="cb-card-title">Common Misconceptions to Avoid</h3>
                <div className="cb-stack-sm">
                  {s.understand.misconceptions.map((m, idx) => (
                    <div key={idx} className="cb-grid-2">
                      <div className="cb-card-alert" style={{ padding: '10px 12px' }}>
                        <div className="cb-badge cb-badge-red">MYTH</div>
                        <div style={{ marginTop: 4, fontSize: 13 }}>{m.myth}</div>
                      </div>
                      <div className="cb-card-green" style={{ padding: '10px 12px' }}>
                        <div className="cb-badge cb-badge-green">REALITY</div>
                        <div style={{ marginTop: 4, fontSize: 13 }}>{m.reality}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STAGE 3 — PERFORM */}
          {stage === 'perform' && (
            <div className="cb-stack">
              <div className="cb-card cb-stack-sm">
                <h3 className="cb-card-title">
                  <FlaskConical size={16} color="#1d4ed8" /> Guided Practical Activity
                </h3>
                <p style={{ margin: 0 }}>{s.perform.guidedActivity}</p>
                <ol style={{ margin: '4px 0', paddingLeft: 20 }}>
                  {s.perform.steps.map((step, i) => (
                    <li key={i} style={{ marginBottom: 4 }}>{step}</li>
                  ))}
                </ol>
                <div className="cb-row">
                  {s.perform.linkedLabId && (
                    <button
                      type="button"
                      className="cb-btn cb-btn-blue"
                      onClick={() => navigate('labs', { labId: s.perform.linkedLabId })}
                    >
                      <FlaskConical size={14} /> Launch Interactive Lab ({s.perform.linkedLabId.toUpperCase()})
                    </button>
                  )}
                  <button type="button" className="cb-btn" onClick={() => navigate('workspace')}>
                    Open Recon Workspace
                  </button>
                </div>
              </div>

              <div className="cb-card cb-stack-sm">
                <div className="cb-between">
                  <h3 className="cb-card-title" style={{ margin: 0 }}>
                    Practical Decision Checkpoint
                  </h3>
                  {prog?.performPassed && (
                    <span className="cb-badge cb-badge-green">Checkpoint Passed</span>
                  )}
                </div>
                <p style={{ margin: 0, fontWeight: 600 }}>{s.perform.miniChallenge.prompt}</p>
                <div className="cb-stack-sm">
                  {s.perform.miniChallenge.options.map((opt, idx) => (
                    <label
                      key={idx}
                      style={{
                        display: 'flex',
                        gap: 10,
                        alignItems: 'flex-start',
                        padding: '9px 12px',
                        borderRadius: 8,
                        border: `1px solid ${performChoice === idx ? '#2563eb' : 'var(--border-light)'}`,
                        background: performChoice === idx ? '#eff6ff' : '#fff',
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="radio"
                        name="perform-q"
                        checked={performChoice === idx}
                        onChange={() => setPerformChoice(idx)}
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
                <div>
                  <button
                    type="button"
                    className="cb-btn cb-btn-primary"
                    disabled={performChoice === null}
                    onClick={handlePerformCheck}
                  >
                    Verify Decision
                  </button>
                </div>
                {performFeedback && (
                  <div className={prog?.performPassed ? 'cb-card-green' : 'cb-card-amber'}>
                    {performFeedback}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STAGE 4 — TROUBLESHOOT */}
          {stage === 'troubleshoot' && (
            <div className="cb-card cb-stack">
              <div className="cb-between">
                <h3 className="cb-card-title" style={{ margin: 0 }}>
                  <Wrench size={16} color="#dc2626" /> Realistic Failure Diagnostic
                </h3>
                {prog?.troubleshootPassed && (
                  <span className="cb-badge cb-badge-green">Diagnosed &amp; Verified</span>
                )}
              </div>

              <div className="cb-card-alert">
                <strong>Symptom:</strong> {s.troubleshoot.symptom}
              </div>

              <div className="cb-terminal">
                <div className="cb-terminal-bar">
                  <span>Observed Evidence Snippet</span>
                  <span>Do not jump to conclusions</span>
                </div>
                <div className="cb-terminal-body">{s.troubleshoot.evidenceSnippet}</div>
              </div>

              <div style={{ fontWeight: 600 }}>{s.troubleshoot.diagnosticQuestion}</div>
              <div className="cb-stack-sm">
                {s.troubleshoot.options.map((opt, idx) => (
                  <label
                    key={idx}
                    style={{
                      display: 'flex',
                      gap: 10,
                      padding: '9px 12px',
                      borderRadius: 8,
                      border: `1px solid ${troubleChoice === idx ? '#2563eb' : 'var(--border-light)'}`,
                      background: troubleChoice === idx ? '#eff6ff' : '#fff',
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="radio"
                      name="trouble-q"
                      checked={troubleChoice === idx}
                      onChange={() => setTroubleChoice(idx)}
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>

              <div className="cb-row">
                <button
                  type="button"
                  className="cb-btn cb-btn-primary"
                  disabled={troubleChoice === null}
                  onClick={handleTroubleCheck}
                >
                  Test Hypothesis
                </button>
                <button
                  type="button"
                  className="cb-btn"
                  onClick={() => setShowTroubleHint(true)}
                >
                  <HelpCircle size={14} /> Progressive Hint
                </button>
                <button
                  type="button"
                  className="cb-btn cb-btn-sm"
                  onClick={() => navigate('troubleshooting')}
                >
                  Open Full Troubleshooting Engine <ArrowRight size={13} />
                </button>
              </div>

              {showTroubleHint && (
                <div className="cb-card-amber">
                  <strong>Hint:</strong> {s.troubleshoot.hint}
                </div>
              )}
              {troubleFeedback && (
                <div className={prog?.troubleshootPassed ? 'cb-card-green' : 'cb-card-amber'}>
                  {troubleFeedback}
                </div>
              )}
            </div>
          )}

          {/* STAGE 5 — UPSKILL */}
          {stage === 'upskill' && (
            <div className="cb-grid-2">
              <div className="cb-card">
                <h3 className="cb-card-title"><Sparkles size={15} color="#1d4ed8" /> Next-Level Concept</h3>
                <p style={{ margin: 0, fontWeight: 600 }}>{s.upskill.advancedConcept}</p>
                <div style={{ marginTop: 10 }}>
                  <div className="cb-label">Additional Industry Tools</div>
                  <div className="cb-row">
                    {s.upskill.additionalTools.map((t) => (
                      <span key={t} className="cb-badge cb-badge-blue">{t}</span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="cb-card">
                <h3 className="cb-card-title">Harder Enterprise Scenario</h3>
                <p style={{ margin: 0 }}>{s.upskill.harderScenario}</p>
              </div>
              <div className="cb-card">
                <h3 className="cb-card-title">Cross-Module Dependency</h3>
                <p style={{ margin: 0 }}>{s.upskill.crossModuleDependency}</p>
              </div>
              <div className="cb-card">
                <h3 className="cb-card-title">Industry Application &amp; Advanced Challenge</h3>
                <p style={{ margin: '0 0 8px' }}>{s.upskill.industryApplication}</p>
                <div className="cb-card-blue" style={{ padding: '8px 10px', fontSize: 12.5 }}>
                  <strong>Stretch Challenge:</strong> {s.upskill.advancedChallenge}
                </div>
              </div>
            </div>
          )}

          {/* STAGE 6 — PROVE */}
          {stage === 'prove' && (
            <div className="cb-card cb-stack">
              <h3 className="cb-card-title">
                <FileCheck size={16} color="#059669" /> Prove Your Competence With Evidence
              </h3>
              <div className="cb-card-blue">
                <strong>Required Evidence Artifact:</strong> {s.prove.requiredArtifact}
              </div>
              <div>
                <div className="cb-label">Verification Prompt</div>
                <p style={{ margin: '0 0 8px' }}>{s.prove.verificationPrompt}</p>
                <textarea
                  className="cb-textarea"
                  rows={4}
                  placeholder="Write your concise, evidence-grounded explanation here..."
                  value={proveText}
                  onChange={(e) => setProveText(e.target.value)}
                />
              </div>
              <div>
                <div className="cb-label">Evaluation Rubric Checklist</div>
                <ul style={{ margin: 0, paddingLeft: 18 }}>
                  {s.prove.rubricPoints.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </div>
              <div className="cb-row">
                <button type="button" className="cb-btn cb-btn-primary" onClick={handleProveSubmit}>
                  Save Proof to Evidence Portfolio
                </button>
                <button type="button" className="cb-btn" onClick={() => navigate('portfolio')}>
                  View Portfolio
                </button>
              </div>
              {proveSavedMsg && <div className="cb-card-green">{proveSavedMsg}</div>}
            </div>
          )}

          {/* STAGE 7 — EMPLOY */}
          {stage === 'employ' && (
            <div className="cb-stack">
              <div className="cb-grid-2">
                <div className="cb-card">
                  <h3 className="cb-card-title"><Briefcase size={15} color="#1d4ed8" /> Roles Using This Skill</h3>
                  <div className="cb-row" style={{ marginBottom: 10 }}>
                    {s.employ.roles.map((r) => (
                      <span key={r} className="cb-badge cb-badge-blue">{r}</span>
                    ))}
                  </div>
                  <div className="cb-label">Real Workplace Tasks</div>
                  <ul style={{ margin: 0, paddingLeft: 18 }}>
                    {s.employ.workplaceTasks.map((t) => <li key={t}>{t}</li>)}
                  </ul>
                </div>

                <div className="cb-card">
                  <h3 className="cb-card-title">Resume Evidence &amp; Job Skills</h3>
                  <div className="cb-card-blue" style={{ padding: '10px 12px', fontSize: 13 }}>
                    <strong>Sample Resume Bullet (When Backed by Completed Labs):</strong>
                    <div style={{ marginTop: 4 }}>{s.employ.resumeEvidenceExample}</div>
                  </div>
                  <div className="cb-row" style={{ marginTop: 10 }}>
                    {s.employ.jobSkills.map((sk) => (
                      <span key={sk} className="cb-badge cb-badge-navy">{sk}</span>
                    ))}
                  </div>
                  <p className="cb-muted" style={{ marginTop: 10, marginBottom: 0 }}>
                    <strong>Career Progression:</strong> {s.employ.careerProgression}
                  </p>
                </div>
              </div>

              <div className="cb-card">
                <h3 className="cb-card-title">Interview Questions &amp; Answer Frameworks</h3>
                <div className="cb-stack-sm">
                  {s.employ.interviewQuestions.map((iq, idx) => (
                    <div key={idx} style={{ border: '1px solid var(--border-light)', borderRadius: 8, padding: 12 }}>
                      <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>Q: {iq.question}</div>
                      <div style={{ marginTop: 4, fontSize: 13, color: 'var(--text-secondary)' }}>
                        <strong>Strong Answer Focus:</strong> {iq.strongAnswerTip}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Stage Footer Navigation */}
          <div className="cb-card cb-between">
            <span className="cb-muted">
              Stage {currentStageIdx + 1} of 7 • {activeTopic.code}
            </span>
            <div className="cb-row">
              {currentStageIdx > 0 && (
                <button
                  type="button"
                  className="cb-btn cb-btn-sm"
                  onClick={() => visitTopicStage(activeTopic.id, STAGES[currentStageIdx - 1].id)}
                >
                  Previous Stage
                </button>
              )}
              {nextStage ? (
                <button
                  type="button"
                  className="cb-btn cb-btn-primary cb-btn-sm"
                  onClick={() => visitTopicStage(activeTopic.id, nextStage.id)}
                >
                  Next: {nextStage.num}. {nextStage.label} <ArrowRight size={14} />
                </button>
              ) : (
                <button
                  type="button"
                  className="cb-btn cb-btn-blue cb-btn-sm"
                  onClick={() => navigate('labs', { labId: activeTopic.linkedLabId || 'lab-01' })}
                >
                  Practice in Guided Lab <ArrowRight size={14} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
