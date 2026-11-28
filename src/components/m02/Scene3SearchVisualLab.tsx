import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Play,
  RotateCcw,
  ShieldCheck,
  SkipForward,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { PilotLanguage } from '../../types/module01Pilot';
import { M02SubtopicId } from '../../types/module02Visual';
import {
  M02_SCENE3_DECISION_CHECKPOINTS,
  M02_SUBTOPIC_SPECS,
} from '../../data/module02SubtopicsData';
import { M02SearchTabId } from '../../data/module02Section0102Data';

const SECTION02_VISUAL_SUBTOPICS: M02SubtopicId[] = [
  'm02-sub-google',
  'm02-sub-ghdb',
  'm02-sub-ai-dorking',
  'm02-sub-vpn',
  'm02-sub-shodan',
  'm02-sub-other-engines',
];

interface Props {
  language: PilotLanguage;
  activeSubtopicId: M02SubtopicId;
  inspectedSubtopicIds: string[];
  completedCheckpoints: string[];
  onSelectSubtopic: (subId: M02SubtopicId) => void;
  onCompleteCheckpoint: (checkpointId: string) => void;
  onLaunchLivePractical: (subId: M02SubtopicId, tabId: M02SearchTabId) => void;
}

export const Scene3SearchVisualLab: React.FC<Props> = ({
  language,
  activeSubtopicId,
  inspectedSubtopicIds,
  completedCheckpoints,
  onSelectSubtopic,
  onCompleteCheckpoint,
  onLaunchLivePractical,
}) => {
  const effectiveSubId: M02SubtopicId = SECTION02_VISUAL_SUBTOPICS.includes(activeSubtopicId)
    ? activeSubtopicId
    : 'm02-sub-google';

  const spec = M02_SUBTOPIC_SPECS[effectiveSubId];
  const stages = spec.pipelineStages || [];

  // Animated walkthrough stage step
  const [stepIdx, setStepIdx] = useState(0);
  const [autoPlaying, setAutoPlaying] = useState(false);

  // Student Decision Checkpoint state
  const [activeDcIdx, setActiveDcIdx] = useState(0);
  const [pick1, setPick1] = useState<string | null>(null);
  const [pick2, setPick2] = useState<string | null>(null);
  const [dcSubmitted, setDcSubmitted] = useState(false);

  // Reset pipeline animation whenever subtopic changes
  useEffect(() => {
    setStepIdx(0);
    setAutoPlaying(false);
  }, [effectiveSubId]);

  useEffect(() => {
    if (!autoPlaying) return;
    if (stepIdx >= stages.length - 1) {
      setAutoPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIdx((prev) => Math.min(prev + 1, stages.length - 1));
    }, 1450);
    return () => window.clearTimeout(timer);
  }, [autoPlaying, stepIdx, stages.length]);

  const activeStage = stages[stepIdx] || stages[0];
  const activeDc = M02_SCENE3_DECISION_CHECKPOINTS[activeDcIdx] || M02_SCENE3_DECISION_CHECKPOINTS[0];

  const handleSelectDc = (idx: number) => {
    setActiveDcIdx(idx);
    setPick1(null);
    setPick2(null);
    setDcSubmitted(false);
  };

  const dcCorrect = Boolean(
    dcSubmitted && pick1 === activeDc.correct1 && pick2 === activeDc.correct2
  );

  const handleApplyDecision = () => {
    if (!pick1 || !pick2) return;
    setDcSubmitted(true);
    if (pick1 === activeDc.correct1 && pick2 === activeDc.correct2) {
      onCompleteCheckpoint(activeDc.id);
    }
  };

  const getStageColors = (boundary: 'passive' | 'gate' | 'active' | 'blocked') => {
    if (boundary === 'passive') return { stroke: '#059669', bg: '#ecfdf5', text: '#047857' };
    if (boundary === 'gate') return { stroke: '#2563eb', bg: '#eff6ff', text: '#1d4ed8' };
    if (boundary === 'blocked') return { stroke: '#dc2626', bg: '#fef2f2', text: '#b91c1c' };
    return { stroke: '#d97706', bg: '#fffbeb', text: '#b45309' };
  };

  return (
    <div className="cb-stack cb-m01-scene-enter">
      {/* PART 1: Subtopic Selector + Beginner-to-Technical Understanding */}
      <div className="cb-card cb-stack-sm">
        <div className="cb-between">
          <div>
            <strong style={{ fontSize: 14, color: 'var(--navy-950)' }}>
              Section 02 Subtopic Visual Explorer — Select any subtopic to synchronize all 3 panels
            </strong>
            <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
              Switching subtopics updates this visual lab AND the Right Panel Instructor narration, hints, and transcript
            </div>
          </div>
          <span className="cb-badge cb-badge-blue">
            {inspectedSubtopicIds.length}/6 Subtopics Explored
          </span>
        </div>

        <div className="cb-row" style={{ gap: 6, flexWrap: 'wrap' }}>
          {SECTION02_VISUAL_SUBTOPICS.map((sId) => {
            const item = M02_SUBTOPIC_SPECS[sId];
            const active = sId === effectiveSubId;
            const visited = inspectedSubtopicIds.includes(sId);
            return (
              <button
                key={sId}
                type="button"
                className={`cb-btn cb-btn-sm ${active ? 'cb-btn-primary' : ''}`}
                onClick={() => onSelectSubtopic(sId)}
              >
                {visited && <CheckCircle2 size={12} color={active ? '#ffffff' : '#059669'} />}
                {item.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Active Subtopic Deep Breakdown (Mirrors Module 01 Scene 3 Pillar Detail Card) */}
        <div
          style={{
            border: '1px solid #bfdbfe',
            borderRadius: 10,
            padding: 12,
            background: '#f8fbff',
          }}
          className="cb-stack-sm"
        >
          <div className="cb-between">
            <div>
              <span className="cb-badge cb-badge-official" style={{ marginBottom: 4 }}>
                {spec.sectionCode} • ACTIVE SUBTOPIC
              </span>
              <h3 style={{ margin: '4px 0 0', fontSize: 16, color: 'var(--navy-950)' }}>
                {spec.title}
              </h3>
            </div>
            {spec.lab01TabId && (
              <button
                type="button"
                className="cb-btn cb-btn-sm cb-btn-blue"
                onClick={() => onLaunchLivePractical(spec.id, spec.lab01TabId!)}
              >
                Open Live Practical in Scene 5 <ArrowUpRight size={13} />
              </button>
            )}
          </div>

          <div style={{ fontSize: 13, color: 'var(--text-primary)', lineHeight: 1.55 }}>
            {spec.explanation[language]}
          </div>

          <div className="cb-grid-2">
            <div style={{ background: '#ffffff', border: '1px solid var(--border-light)', borderRadius: 8, padding: 9 }}>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 3 }}>
                DAILY-LIFE ANALOGY
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--text-primary)', lineHeight: 1.5 }}>
                {spec.dailyLifeAnalogy[language]}
              </div>
            </div>
            <div style={{ background: '#ffffff', border: '1px solid var(--border-light)', borderRadius: 8, padding: 9 }}>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 3 }}>
                ATLAS MERIDIAN EXAMPLE &amp; COUNTERMEASURE
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--text-primary)', lineHeight: 1.5 }}>
                <strong>Mission:</strong> <span className="cb-mono">{spec.atlasExample}</span>
                <div style={{ marginTop: 4, color: '#047857' }}>
                  <strong>Defense:</strong> {spec.defensiveCountermeasure}
                </div>
              </div>
            </div>
          </div>

          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            <strong>Learning Objectives:</strong>{' '}
            {spec.objectives.join(' • ')}
          </div>
        </div>
      </div>

      {/* PART 2: WATCH — Animated Step-by-Step SVG Concept Walkthrough */}
      {stages.length > 0 && (
        <div className="cb-card cb-stack-sm">
          <div className="cb-between">
            <div>
              <span className="cb-badge cb-badge-blue" style={{ marginBottom: 4 }}>
                <Sparkles size={11} /> WATCH: ANIMATED WALKTHROUGH ({spec.pipelineTruthLabel || 'Conceptual'})
              </span>
              <div style={{ fontWeight: 800, fontSize: 14, color: 'var(--navy-950)' }}>
                {spec.pipelineTitle}
              </div>
            </div>
            <div className="cb-row" style={{ gap: 6 }}>
              <button
                type="button"
                className="cb-btn cb-btn-sm cb-btn-primary"
                onClick={() => {
                  if (stepIdx >= stages.length - 1) setStepIdx(0);
                  setAutoPlaying(true);
                }}
              >
                <Play size={12} /> {autoPlaying ? 'Playing...' : 'Play Flow'}
              </button>
              <button
                type="button"
                className="cb-btn cb-btn-sm"
                onClick={() => {
                  setAutoPlaying(false);
                  setStepIdx((s) => (s + 1) % stages.length);
                }}
              >
                <SkipForward size={12} /> Step ({stepIdx + 1}/{stages.length})
              </button>
              <button
                type="button"
                className="cb-btn cb-btn-sm cb-btn-ghost"
                onClick={() => {
                  setAutoPlaying(false);
                  setStepIdx(0);
                }}
              >
                <RotateCcw size={12} /> Replay
              </button>
            </div>
          </div>

          <div
            style={{
              background: '#f8fafc',
              border: '1px solid var(--border-light)',
              borderRadius: 10,
              padding: 8,
            }}
          >
            <svg
              viewBox="0 0 760 132"
              style={{ width: '100%', height: 'auto', display: 'block' }}
              role="img"
              aria-label={spec.pipelineTitle || 'Animated search mechanism flow'}
            >
              {stages.map((st, idx) => {
                const boxX = 16 + idx * 186;
                const colors = getStageColors(st.boundary);
                const isActive = idx === stepIdx;
                const isPassed = idx < stepIdx;

                return (
                  <g key={st.id}>
                    {/* Connector Arrow to Next Stage */}
                    {idx < stages.length - 1 && (
                      <g>
                        <line
                          x1={boxX + 162}
                          y1={64}
                          x2={boxX + 186}
                          y2={64}
                          stroke={isPassed || isActive ? '#2563eb' : '#cbd5e1'}
                          strokeWidth={isActive ? 2.6 : 1.8}
                          strokeDasharray={isActive ? '4 2' : undefined}
                        />
                        {isActive && (
                          <circle r="4" fill="#2563eb" cy="64">
                            <animate
                              attributeName="cx"
                              from={boxX + 162}
                              to={boxX + 184}
                              dur="1.1s"
                              repeatCount="indefinite"
                            />
                          </circle>
                        )}
                      </g>
                    )}

                    {/* Stage Box */}
                    <g
                      onClick={() => {
                        setAutoPlaying(false);
                        setStepIdx(idx);
                      }}
                      style={{ cursor: 'pointer' }}
                    >
                      <rect
                        x={boxX}
                        y={22}
                        width="162"
                        height="84"
                        rx="10"
                        fill={isActive ? '#ffffff' : isPassed ? colors.bg : '#ffffff'}
                        stroke={isActive ? colors.stroke : isPassed ? colors.stroke : '#cbd5e1'}
                        strokeWidth={isActive ? 2.8 : 1.5}
                      />
                      <text
                        x={boxX + 81}
                        y={52}
                        textAnchor="middle"
                        fontSize="11.5"
                        fontWeight="800"
                        fill="#0f172a"
                      >
                        {st.label}
                      </text>
                      <text
                        x={boxX + 81}
                        y={71}
                        textAnchor="middle"
                        fontSize="9.8"
                        fontWeight="600"
                        fill={colors.text}
                      >
                        {st.sublabel}
                      </text>
                      <text
                        x={boxX + 81}
                        y={92}
                        textAnchor="middle"
                        fontSize="9"
                        fontWeight="700"
                        fill={isActive ? '#1d4ed8' : '#64748b'}
                      >
                        {isActive ? '● ACTIVE STEP' : isPassed ? '✓ COMPLETED' : 'CLICK TO VIEW'}
                      </text>
                    </g>
                  </g>
                );
              })}
            </svg>
          </div>

          {activeStage && (
            <div
              style={{
                background: '#eff6ff',
                border: '1px solid #bfdbfe',
                borderRadius: 8,
                padding: '9px 12px',
                fontSize: 13,
                color: 'var(--navy-950)',
              }}
            >
              <strong>
                Step {stepIdx + 1} — {activeStage.label}:
              </strong>{' '}
              {activeStage.detail[language]}
            </div>
          )}
        </div>
      )}

      {/* PART 3: STUDENT DECISION CHECKPOINT (Mirrors Module 01 Scene 3) */}
      <div className="cb-card cb-stack-sm" style={{ borderLeft: '4px solid #1d4ed8' }}>
        <div className="cb-between">
          <div>
            <span className="cb-badge cb-badge-official">STUDENT DECISION CHECKPOINT</span>
            <h3 style={{ margin: '4px 0 0', fontSize: 15, color: 'var(--navy-950)' }}>
              You Decide: Enforce Scope &amp; Choose the Safe Recon Action
            </h3>
          </div>
          <span className="cb-badge cb-badge-green">
            {completedCheckpoints.length}/{M02_SCENE3_DECISION_CHECKPOINTS.length} Verified
          </span>
        </div>

        <div className="cb-row" style={{ gap: 6, flexWrap: 'wrap' }}>
          {M02_SCENE3_DECISION_CHECKPOINTS.map((dc, idx) => {
            const done = completedCheckpoints.includes(dc.id);
            return (
              <button
                key={dc.id}
                type="button"
                className={`cb-btn cb-btn-sm ${idx === activeDcIdx ? 'cb-btn-primary' : ''}`}
                onClick={() => handleSelectDc(idx)}
              >
                {done && <CheckCircle2 size={12} color={idx === activeDcIdx ? '#ffffff' : '#059669'} />}
                Scenario {idx + 1}
              </button>
            );
          })}
        </div>

        <div style={{ background: '#f8fafc', borderRadius: 8, padding: 10, fontSize: 13 }}>
          <strong>{activeDc.title}:</strong> {activeDc.scenario}
        </div>

        <div className="cb-grid-2">
          <div className="cb-stack-sm">
            <strong style={{ fontSize: 12.5, color: 'var(--navy-900)' }}>{activeDc.question1}</strong>
            {activeDc.options1.map((o) => (
              <button
                key={o.id}
                type="button"
                className={`cb-btn cb-btn-sm ${pick1 === o.id ? 'cb-btn-primary' : ''}`}
                style={{ justifyContent: 'flex-start', textAlign: 'left', whiteSpace: 'normal' }}
                onClick={() => {
                  setPick1(o.id);
                  setDcSubmitted(false);
                }}
              >
                {o.label}
              </button>
            ))}
          </div>

          <div className="cb-stack-sm">
            <strong style={{ fontSize: 12.5, color: 'var(--navy-900)' }}>{activeDc.question2}</strong>
            {activeDc.options2.map((o) => (
              <button
                key={o.id}
                type="button"
                className={`cb-btn cb-btn-sm ${pick2 === o.id ? 'cb-btn-primary' : ''}`}
                style={{ justifyContent: 'flex-start', textAlign: 'left', whiteSpace: 'normal' }}
                onClick={() => {
                  setPick2(o.id);
                  setDcSubmitted(false);
                }}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>

        <div className="cb-row" style={{ gap: 8 }}>
          <button
            type="button"
            className="cb-btn cb-btn-blue"
            disabled={!pick1 || !pick2}
            onClick={handleApplyDecision}
          >
            <ShieldCheck size={14} /> Apply Decision &amp; Observe Result
          </button>
          {dcSubmitted && !dcCorrect && (
            <button
              type="button"
              className="cb-btn cb-btn-sm"
              onClick={() => {
                setPick1(null);
                setPick2(null);
                setDcSubmitted(false);
              }}
            >
              <RotateCcw size={12} /> Try Again
            </button>
          )}
        </div>

        {dcSubmitted && (
          <div className={dcCorrect ? 'cb-card-green' : 'cb-card-amber'} style={{ padding: '10px 12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 13 }}>
              {dcCorrect ? (
                <>
                  <CheckCircle2 size={15} color="#059669" /> Decision Verified — Ethical Scope Enforced!
                </>
              ) : (
                <>
                  <XCircle size={15} color="#b45309" /> Re-check the Scope &amp; Phase Boundary
                </>
              )}
            </div>
            <div style={{ fontSize: 12.5, marginTop: 4, lineHeight: 1.5 }}>{activeDc.explanation}</div>
            {dcCorrect && spec.lab01TabId && (
              <div style={{ marginTop: 8 }}>
                <button
                  type="button"
                  className="cb-btn cb-btn-sm cb-btn-primary"
                  onClick={() => onLaunchLivePractical(spec.id, spec.lab01TabId!)}
                >
                  Apply Now in Scene 5 Live Lab <ArrowRight size={13} />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
