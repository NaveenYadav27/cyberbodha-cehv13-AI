import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, Send, XCircle } from 'lucide-react';
import { SCENE4_CLASSIFICATION_ITEMS } from '../../data/module01PilotData';
import {
  CiaPillar,
  ClassificationAttemptRecord,
  PilotLanguage,
} from '../../types/module01Pilot';

interface Props {
  language: PilotLanguage;
  results: Record<string, ClassificationAttemptRecord>;
  onSubmitClassification: (itemId: string, selected: CiaPillar, correct: boolean) => void;
  onRetryItem: (itemId: string) => void;
}

const PILLAR_CHOICES: { id: CiaPillar; label: string; color: string }[] = [
  { id: 'confidentiality', label: 'Confidentiality', color: '#1d4ed8' },
  { id: 'integrity', label: 'Integrity', color: '#047857' },
  { id: 'availability', label: 'Availability', color: '#b45309' },
];

export const Scene4Classification: React.FC<Props> = ({
  language,
  results,
  onSubmitClassification,
  onRetryItem,
}) => {
  const [pendingSelections, setPendingSelections] = useState<Record<string, CiaPillar>>({});
  const [lastHighlightedPillar, setLastHighlightedPillar] = useState<CiaPillar | null>(null);

  const submittedCount = Object.keys(results).length;
  const correctCount = Object.values(results).filter((r) => r.correct).length;

  const handleSubmit = (itemId: string, correctPillar: CiaPillar) => {
    const picked = pendingSelections[itemId];
    if (!picked) return;
    const isCorrect = picked === correctPillar;
    onSubmitClassification(itemId, picked, isCorrect);
    setLastHighlightedPillar(isCorrect ? correctPillar : picked);
  };

  return (
    <div className="cb-stack cb-m01-scene-enter">
      {/* Live Score & Mini Visual Reinforcement Triad */}
      <div className="cb-card-blue cb-between">
        <div>
          <strong style={{ fontSize: 14.5, color: 'var(--navy-950)' }}>
            Interactive Incident Classification Lab
          </strong>
          <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
            Select Confidentiality, Integrity, or Availability for each incident and click{' '}
            <strong>Submit Answer</strong>. Answers are evaluated only after submission.
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--navy-950)' }}>
              {correctCount}/{SCENE4_CLASSIFICATION_ITEMS.length} Correct
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
              {submittedCount} of {SCENE4_CLASSIFICATION_ITEMS.length} submitted
            </div>
          </div>

          {/* Mini SVG CIA Feedback Badge */}
          <svg
            width="78"
            height="66"
            viewBox="0 0 90 76"
            aria-label="Visual CIA highlight feedback"
          >
            <polygon
              points="45,10 14,62 76,62"
              fill="none"
              stroke="#93c5fd"
              strokeWidth="2"
            />
            <circle
              cx="45"
              cy="12"
              r="10"
              fill={lastHighlightedPillar === 'confidentiality' ? '#1d4ed8' : '#ffffff'}
              stroke="#1d4ed8"
              strokeWidth="2"
            />
            <text
              x="45"
              y="16"
              textAnchor="middle"
              fontSize="10"
              fontWeight="800"
              fill={lastHighlightedPillar === 'confidentiality' ? '#ffffff' : '#1d4ed8'}
            >
              C
            </text>
            <circle
              cx="16"
              cy="61"
              r="10"
              fill={lastHighlightedPillar === 'integrity' ? '#047857' : '#ffffff'}
              stroke="#047857"
              strokeWidth="2"
            />
            <text
              x="16"
              y="65"
              textAnchor="middle"
              fontSize="10"
              fontWeight="800"
              fill={lastHighlightedPillar === 'integrity' ? '#ffffff' : '#047857'}
            >
              I
            </text>
            <circle
              cx="74"
              cy="61"
              r="10"
              fill={lastHighlightedPillar === 'availability' ? '#b45309' : '#ffffff'}
              stroke="#b45309"
              strokeWidth="2"
            />
            <text
              x="74"
              y="65"
              textAnchor="middle"
              fontSize="10"
              fontWeight="800"
              fill={lastHighlightedPillar === 'availability' ? '#ffffff' : '#b45309'}
            >
              A
            </text>
          </svg>
        </div>
      </div>

      {/* Classification Cards */}
      <div className="cb-grid-2">
        {SCENE4_CLASSIFICATION_ITEMS.map((item) => {
          const submitted = results[item.id];
          const chosen = pendingSelections[item.id];

          return (
            <div
              key={item.id}
              className="cb-card cb-stack-sm"
              style={{
                borderColor: submitted
                  ? submitted.correct
                    ? '#6ee7b7'
                    : '#fca5a5'
                  : 'var(--border-light)',
              }}
            >
              <div className="cb-between">
                <strong style={{ fontSize: 13.5, color: 'var(--navy-950)' }}>{item.title}</strong>
                {submitted ? (
                  <span
                    className={`cb-badge ${
                      submitted.correct ? 'cb-badge-green' : 'cb-badge-red'
                    }`}
                  >
                    {submitted.correct ? (
                      <>
                        <CheckCircle2 size={12} /> Correct
                      </>
                    ) : (
                      <>
                        <XCircle size={12} /> Needs Retry
                      </>
                    )}
                  </span>
                ) : (
                  <span className="cb-badge cb-badge-navy">Pending</span>
                )}
              </div>

              <p style={{ margin: 0, fontSize: 13, color: 'var(--text-primary)' }}>
                {item.scenario[language]}
              </p>

              {/* Choice Buttons */}
              <div className="cb-row" style={{ gap: 6, marginTop: 4 }}>
                {PILLAR_CHOICES.map((p) => {
                  const isPicked = (submitted ? submitted.selected : chosen) === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      disabled={Boolean(submitted)}
                      className="cb-btn cb-btn-sm"
                      style={{
                        borderColor: isPicked ? p.color : undefined,
                        background: isPicked ? p.color : undefined,
                        color: isPicked ? '#ffffff' : undefined,
                        opacity: submitted && !isPicked ? 0.55 : 1,
                      }}
                      onClick={() =>
                        setPendingSelections((prev) => ({ ...prev, [item.id]: p.id }))
                      }
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>

              {/* Action / Feedback */}
              {!submitted ? (
                <div style={{ marginTop: 4 }}>
                  <button
                    type="button"
                    className="cb-btn cb-btn-sm cb-btn-primary"
                    disabled={!chosen}
                    onClick={() => handleSubmit(item.id, item.correctPillar)}
                  >
                    <Send size={12} /> Submit Answer
                  </button>
                </div>
              ) : (
                <div
                  className={submitted.correct ? 'cb-card-green' : 'cb-card-alert'}
                  style={{ padding: '9px 11px', fontSize: 12.5, marginTop: 4 }}
                >
                  {submitted.correct ? (
                    <div>
                      <strong>Well done!</strong> {item.explanation[language]}
                    </div>
                  ) : (
                    <div className="cb-stack-sm">
                      <div>
                        <strong>Not quite.</strong> You selected{' '}
                        <strong>{submitted.selected}</strong>. Hint: {item.hint}
                      </div>
                      <div>
                        <button
                          type="button"
                          className="cb-btn cb-btn-sm"
                          onClick={() => {
                            setPendingSelections((prev) => {
                              const next = { ...prev };
                              delete next[item.id];
                              return next;
                            });
                            onRetryItem(item.id);
                          }}
                        >
                          <RotateCcw size={12} /> Retry Classification
                        </button>
                      </div>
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
