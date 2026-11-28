import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Headphones,
  HelpCircle,
  RotateCcw,
  Wrench,
  XCircle,
} from 'lucide-react';
import { SCENE6_TROUBLESHOOTING_CHALLENGES } from '../../data/module01PilotData';
import {
  AudioAssetMetadata,
  PilotLanguage,
  TroubleshootChallengeProgress,
} from '../../types/module01Pilot';

interface Props {
  language: PilotLanguage;
  progressMap: Record<string, TroubleshootChallengeProgress>;
  sceneAudioAsset?: AudioAssetMetadata;
  onUpdateChallenge: (
    challengeId: string,
    updater: (prev: TroubleshootChallengeProgress) => TroubleshootChallengeProgress
  ) => void;
  onRequestInstructorAudio: () => void;
}

export const Scene6Troubleshooting: React.FC<Props> = ({
  language,
  progressMap,
  sceneAudioAsset,
  onUpdateChallenge,
  onRequestInstructorAudio,
}) => {
  const [activeId, setActiveId] = useState<string>(SCENE6_TROUBLESHOOTING_CHALLENGES[0].id);
  const [draftOptionId, setDraftOptionId] = useState<string | null>(null);
  const [lastOutcomeMsg, setLastOutcomeMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const challenge =
    SCENE6_TROUBLESHOOTING_CHALLENGES.find((c) => c.id === activeId) ||
    SCENE6_TROUBLESHOOTING_CHALLENGES[0];

  const progress: TroubleshootChallengeProgress = progressMap[challenge.id] || {
    challengeId: challenge.id,
    solved: false,
    attempts: 0,
    selectedActionId: null,
    hintTierRevealed: 0,
  };

  const solvedCount = SCENE6_TROUBLESHOOTING_CHALLENGES.filter(
    (c) => progressMap[c.id]?.solved
  ).length;

  const handleSelectChallenge = (id: string) => {
    setActiveId(id);
    setDraftOptionId(null);
    setLastOutcomeMsg(null);
  };

  const handleApplyFix = () => {
    if (!draftOptionId) return;
    const chosen = challenge.options.find((o) => o.id === draftOptionId);
    if (!chosen) return;

    setLastOutcomeMsg({ ok: chosen.isCorrect, text: chosen.outcomeExplanation });

    onUpdateChallenge(challenge.id, (prev) => {
      const nextAttempts = prev.attempts + 1;
      const nextHintTier = chosen.isCorrect
        ? prev.hintTierRevealed
        : Math.min(3, Math.max(prev.hintTierRevealed, nextAttempts));
      return {
        ...prev,
        attempts: nextAttempts,
        selectedActionId: draftOptionId,
        solved: prev.solved || chosen.isCorrect,
        hintTierRevealed: nextHintTier,
      };
    });
  };

  const revealNextHelpTier = () => {
    onUpdateChallenge(challenge.id, (prev) => ({
      ...prev,
      hintTierRevealed: Math.min(3, prev.hintTierRevealed + 1),
    }));
  };

  return (
    <div className="cb-stack cb-m01-scene-enter">
      {/* Header Summary */}
      <div className="cb-card-blue cb-between">
        <div>
          <strong style={{ fontSize: 14.5, color: 'var(--navy-950)' }}>
            Misconfiguration Troubleshooting Challenges
          </strong>
          <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
            Investigate each broken security configuration, apply the corrective control, and verify
            recovery. Adaptive 3-tier assistance activates if you need guidance.
          </div>
        </div>
        <span className={`cb-badge ${solvedCount >= 3 ? 'cb-badge-green' : 'cb-badge-blue'}`}>
          {solvedCount}/{SCENE6_TROUBLESHOOTING_CHALLENGES.length} Resolved (Goal: ≥ 3)
        </span>
      </div>

      {/* Challenge Selector Strip */}
      <div className="cb-row" style={{ gap: 6 }}>
        {SCENE6_TROUBLESHOOTING_CHALLENGES.map((item) => {
          const isSolved = Boolean(progressMap[item.id]?.solved);
          const isActive = item.id === challenge.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`cb-btn cb-btn-sm ${isActive ? 'cb-btn-primary' : ''}`}
              onClick={() => handleSelectChallenge(item.id)}
            >
              {isSolved ? <CheckCircle2 size={13} color={isActive ? '#86efac' : '#059669'} /> : <Wrench size={13} />}
              {item.code}: {item.category}
            </button>
          );
        })}
      </div>

      {/* Active Challenge Workspace */}
      <div className="cb-card cb-stack">
        <div className="cb-between">
          <div>
            <span className="cb-badge cb-badge-red" style={{ marginBottom: 4 }}>
              <AlertTriangle size={11} /> {challenge.code} • {challenge.affectedPillar.toUpperCase()}
            </span>
            <h3 style={{ margin: '4px 0 0', fontSize: 16, color: 'var(--navy-950)' }}>
              {challenge.title}
            </h3>
          </div>
          {progress.solved ? (
            <span className="cb-badge cb-badge-green">
              <CheckCircle2 size={12} /> Resolved &amp; Verified
            </span>
          ) : (
            <span className="cb-badge cb-badge-amber">Attempts: {progress.attempts}</span>
          )}
        </div>

        <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-primary)' }}>
          {challenge.symptom[language]}
        </p>

        {/* Configuration Evidence Box */}
        <div className="cb-terminal">
          <div className="cb-terminal-bar">
            <span>SYSTEM CONFIGURATION EVIDENCE ({challenge.code})</span>
            <span>SIMULATED DIAGNOSTIC SNAPSHOT</span>
          </div>
          <div className="cb-terminal-body" style={{ padding: '10px 14px' }}>
            {challenge.configEvidence.map((line, i) => (
              <div key={i} style={{ color: line.includes('OFF') || line.includes('DISABLED') || line.includes('NONE') || line.includes('NEVER') || line.includes('Everyone') || line.includes('Single') ? '#fca5a5' : '#e2ecf8' }}>
                &gt; {line}
              </div>
            ))}
          </div>
        </div>

        {/* Decision Prompt */}
        <div className="cb-stack-sm">
          <strong style={{ fontSize: 13.5, color: 'var(--navy-900)' }}>{challenge.question}</strong>
          {challenge.options.map((opt) => {
            const selected = draftOptionId === opt.id;
            return (
              <label
                key={opt.id}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 10,
                  padding: '10px 12px',
                  borderRadius: 8,
                  border: `1px solid ${selected ? '#2563eb' : 'var(--border-light)'}`,
                  background: selected ? '#eff6ff' : '#ffffff',
                  cursor: 'pointer',
                  fontSize: 13,
                }}
              >
                <input
                  type="radio"
                  name={`ts-opt-${challenge.id}`}
                  checked={selected}
                  onChange={() => setDraftOptionId(opt.id)}
                  style={{ marginTop: 3 }}
                />
                <span>{opt.label}</span>
              </label>
            );
          })}
        </div>

        <div className="cb-row">
          <button
            type="button"
            className="cb-btn cb-btn-primary"
            disabled={!draftOptionId}
            onClick={handleApplyFix}
          >
            <Wrench size={14} /> Apply Corrective Action &amp; Verify
          </button>

          {!progress.solved && progress.hintTierRevealed < 3 && (
            <button type="button" className="cb-btn" onClick={revealNextHelpTier}>
              <HelpCircle size={14} /> Request Adaptive Help (Tier {progress.hintTierRevealed + 1}/3)
            </button>
          )}

          {lastOutcomeMsg && !lastOutcomeMsg.ok && (
            <button
              type="button"
              className="cb-btn cb-btn-sm"
              onClick={() => {
                setDraftOptionId(null);
                setLastOutcomeMsg(null);
              }}
            >
              <RotateCcw size={13} /> Clear &amp; Retry
            </button>
          )}
        </div>

        {/* Immediate Evaluation Outcome */}
        {lastOutcomeMsg && (
          <div className={lastOutcomeMsg.ok ? 'cb-card-green' : 'cb-card-alert'}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 700, marginBottom: 4 }}>
              {lastOutcomeMsg.ok ? (
                <CheckCircle2 size={16} color="#059669" />
              ) : (
                <XCircle size={16} color="#dc2626" />
              )}
              {lastOutcomeMsg.ok ? 'Corrective Action Verified!' : 'Misconfiguration Still Present'}
            </div>
            <div style={{ fontSize: 13 }}>{lastOutcomeMsg.text}</div>
          </div>
        )}

        {/* After-Fix Telemetry when Solved */}
        {progress.solved && (
          <div
            style={{
              background: '#ecfdf5',
              border: '1px solid #6ee7b7',
              borderRadius: 8,
              padding: '9px 12px',
              fontFamily: 'var(--font-mono)',
              fontSize: 12,
              color: '#065f46',
            }}
          >
            <strong>VERIFIED POST-FIX TELEMETRY:</strong> {challenge.afterFixTelemetry}
          </div>
        )}

        {/* Adaptive 3-Tier Assistance Panel */}
        {progress.hintTierRevealed >= 1 && (
          <div className="cb-stack-sm" style={{ marginTop: 4 }}>
            {/* Tier 1: Contextual Hint */}
            <div className="cb-card-amber" style={{ fontSize: 12.5 }}>
              <strong>Adaptive Tier 1 — Contextual Hint:</strong> {challenge.tier1Hint}
            </div>

            {/* Tier 2: Visual Explanation */}
            {progress.hintTierRevealed >= 2 && (
              <div className="cb-card" style={{ background: '#f8fbff', padding: 12 }}>
                <div
                  style={{
                    fontWeight: 700,
                    fontSize: 12.5,
                    color: 'var(--navy-900)',
                    marginBottom: 8,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <Eye size={14} color="#1d4ed8" /> Adaptive Tier 2 — Visual Control Chain Explanation
                </div>
                <div className="cb-grid-2" style={{ gap: 10 }}>
                  <div
                    style={{
                      background: '#fef2f2',
                      border: '1px solid #fecaca',
                      borderRadius: 8,
                      padding: 10,
                      fontSize: 12,
                    }}
                  >
                    <div style={{ fontWeight: 700, color: '#b91c1c', marginBottom: 4 }}>
                      BROKEN STATE (NOW)
                    </div>
                    <div>{challenge.tier2VisualChain.brokenStep}</div>
                    <div style={{ margin: '4px 0', color: '#dc2626', fontWeight: 700 }}>↓</div>
                    <div style={{ color: '#7f1d1d' }}>{challenge.tier2VisualChain.consequence}</div>
                  </div>
                  <div
                    style={{
                      background: '#ecfdf5',
                      border: '1px solid #a7f3d0',
                      borderRadius: 8,
                      padding: 10,
                      fontSize: 12,
                    }}
                  >
                    <div style={{ fontWeight: 700, color: '#047857', marginBottom: 4 }}>
                      TARGET FIXED STATE
                    </div>
                    <div>{challenge.tier2VisualChain.fixedStep}</div>
                    <div style={{ margin: '4px 0', color: '#059669', fontWeight: 700 }}>↓</div>
                    <div style={{ color: '#065f46' }}>{challenge.tier2VisualChain.fixedOutcome}</div>
                  </div>
                </div>
              </div>
            )}

            {/* Tier 3: Instructor Narration / Walkthrough */}
            {progress.hintTierRevealed >= 3 && (
              <div className="cb-card-blue" style={{ fontSize: 12.5 }}>
                <div className="cb-between" style={{ marginBottom: 5 }}>
                  <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Headphones size={14} color="#1d4ed8" /> Adaptive Tier 3 — Instructor Guidance
                  </strong>
                  {sceneAudioAsset ? (
                    <button
                      type="button"
                      className="cb-btn cb-btn-sm cb-btn-blue"
                      onClick={onRequestInstructorAudio}
                    >
                      Play Instructor Narration ({sceneAudioAsset.language.toUpperCase()})
                    </button>
                  ) : (
                    <span className="cb-badge cb-badge-amber">
                      No Instructor Audio Uploaded for Scene 6 Yet
                    </span>
                  )}
                </div>
                <div>{challenge.tier3InstructorNote[language]}</div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
