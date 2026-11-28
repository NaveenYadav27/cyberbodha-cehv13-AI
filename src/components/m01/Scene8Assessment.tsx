import React from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { PilotCompletionSummary } from '../../data/module01PilotData';
import {
  PilotAssessmentAttempt,
  PilotLanguage,
  PilotQuizQuestion,
  PilotSceneId,
} from '../../types/module01Pilot';

interface Props {
  questions: PilotQuizQuestion[];
  passMarkPct: number;
  language: PilotLanguage;
  answers: Record<string, number>;
  submitted: boolean;
  attempts: PilotAssessmentAttempt[];
  completion: PilotCompletionSummary;
  onSelectAnswer: (questionId: string, optionIndex: number) => void;
  onSubmitAssessment: () => void;
  onRetryAssessment: () => void;
  onJumpToScene: (sceneId: PilotSceneId) => void;
}

const QUESTION_TYPE_LABELS: Record<PilotQuizQuestion['type'], string> = {
  mcq: 'Multiple Choice',
  scenario: 'Scenario-Based',
  classification: 'Incident Classification',
  decision: 'Decision Making',
};

export const Scene8Assessment: React.FC<Props> = ({
  questions,
  passMarkPct,
  language,
  answers,
  submitted,
  attempts,
  completion,
  onSelectAnswer,
  onSubmitAssessment,
  onRetryAssessment,
  onJumpToScene,
}) => {
  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;
  const latestAttempt = attempts[0];

  // Topic-level breakdown after submission
  const topics = Array.from(new Set(questions.map((q) => q.topic)));
  const topicBreakdown = topics.map((topic) => {
    const tqs = questions.filter((q) => q.topic === topic);
    const correct = tqs.filter((q) => answers[q.id] === q.correctIndex).length;
    const pct = tqs.length > 0 ? Math.round((correct / tqs.length) * 100) : 0;
    return { topic, correct, total: tqs.length, pct };
  });

  const missedQuestions = submitted
    ? questions.filter((q) => answers[q.id] !== q.correctIndex)
    : [];

  return (
    <div className="cb-stack cb-m01-scene-enter">
      {/* Assessment Status Header */}
      <div className="cb-card-blue cb-between">
        <div>
          <strong style={{ fontSize: 15, color: 'var(--navy-950)' }}>
            Lesson Knowledge Assessment (Pass Mark: {passMarkPct}%)
          </strong>
          <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
            Covers Multiple-Choice, Scenario-Based, Incident Classification, and Decision-Making
            questions. Retries are allowed; answers and revision advice unlock after submission.
          </div>
        </div>
        <div className="cb-row" style={{ gap: 8 }}>
          <span className="cb-badge cb-badge-navy">
            Answered: {answeredCount}/{questions.length}
          </span>
          <span className="cb-badge cb-badge-blue">Attempts: {attempts.length}</span>
          {latestAttempt && (
            <span
              className={`cb-badge ${latestAttempt.passed ? 'cb-badge-green' : 'cb-badge-red'}`}
            >
              Latest: {latestAttempt.scorePct}% ({latestAttempt.passed ? 'PASS' : 'RETRY'})
            </span>
          )}
        </div>
      </div>

      {/* Post-Submission Score & Topic Mastery Summary */}
      {submitted && latestAttempt && (
        <div className="cb-card cb-stack">
          <div className="cb-between">
            <div>
              <h3 style={{ margin: 0, fontSize: 17, color: 'var(--navy-950)' }}>
                {latestAttempt.passed
                  ? `Assessment Passed — ${latestAttempt.scorePct}% (${latestAttempt.correctCount}/${latestAttempt.totalCount})`
                  : `Score: ${latestAttempt.scorePct}% (${latestAttempt.correctCount}/${latestAttempt.totalCount}) — ${passMarkPct}% Required to Pass`}
              </h3>
              <div className="cb-muted" style={{ marginTop: 2 }}>
                Best recorded score: {completion.bestAssessmentScorePct}% across {attempts.length}{' '}
                attempt{attempts.length === 1 ? '' : 's'}.
              </div>
            </div>
            <button type="button" className="cb-btn cb-btn-primary" onClick={onRetryAssessment}>
              <RotateCcw size={14} /> Retry Assessment
            </button>
          </div>

          {/* Topic-Level Understanding */}
          <div className="cb-grid-4" style={{ gap: 10 }}>
            {topicBreakdown.map((tb) => (
              <div
                key={tb.topic}
                style={{
                  background: '#f8fbff',
                  border: '1px solid var(--border-light)',
                  borderRadius: 8,
                  padding: 10,
                }}
              >
                <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--navy-900)' }}>
                  {tb.topic}
                </div>
                <div style={{ fontSize: 18, fontWeight: 800, color: tb.pct >= passMarkPct ? '#047857' : '#b45309' }}>
                  {tb.pct}%
                </div>
                <div className="cb-progress-track" style={{ marginTop: 4 }}>
                  <div
                    className={`cb-progress-fill ${tb.pct >= passMarkPct ? 'green' : 'amber'}`}
                    style={{ width: `${tb.pct}%` }}
                  />
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>
                  {tb.correct}/{tb.total} correct
                </div>
              </div>
            ))}
          </div>

          {/* Targeted Revision Recommendations */}
          {missedQuestions.length > 0 && (
            <div className="cb-card-amber cb-stack-sm">
              <strong style={{ fontSize: 13, color: '#92400e' }}>
                Personalized Revision Recommendations ({missedQuestions.length} missed)
              </strong>
              {missedQuestions.map((mq) => (
                <div key={mq.id} className="cb-between" style={{ fontSize: 12.5, color: '#78350f' }}>
                  <span>
                    • <strong>{mq.topic}:</strong> {mq.revisionNote}
                  </span>
                  <button
                    type="button"
                    className="cb-btn cb-btn-sm"
                    onClick={() => onJumpToScene(mq.revisionSceneId)}
                  >
                    Revise Now <ArrowRight size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Question List */}
      <div className="cb-stack">
        {questions.map((q, qIdx) => {
          const picked = answers[q.id];
          const isCorrect = submitted && picked === q.correctIndex;

          return (
            <div
              key={q.id}
              className="cb-card cb-stack-sm"
              style={{
                borderColor: submitted
                  ? isCorrect
                    ? '#6ee7b7'
                    : '#fca5a5'
                  : 'var(--border-light)',
              }}
            >
              <div className="cb-between">
                <div className="cb-row" style={{ gap: 6 }}>
                  <span className="cb-badge cb-badge-navy">Q{qIdx + 1}</span>
                  <span className="cb-badge cb-badge-blue">{QUESTION_TYPE_LABELS[q.type]}</span>
                  <span className="cb-badge cb-badge-supp">{q.topic}</span>
                </div>
                {submitted && (
                  <span className={`cb-badge ${isCorrect ? 'cb-badge-green' : 'cb-badge-red'}`}>
                    {isCorrect ? (
                      <>
                        <CheckCircle2 size={12} /> Correct
                      </>
                    ) : (
                      <>
                        <XCircle size={12} /> Incorrect
                      </>
                    )}
                  </span>
                )}
              </div>

              <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--navy-950)' }}>
                {q.prompt[language]}
              </div>
              {q.scenarioContext && (
                <div
                  style={{
                    fontSize: 12.5,
                    color: 'var(--text-secondary)',
                    background: '#f8fbff',
                    padding: '6px 10px',
                    borderRadius: 6,
                    borderLeft: '3px solid #93c5fd',
                  }}
                >
                  {q.scenarioContext}
                </div>
              )}

              <div className="cb-stack-sm">
                {q.options.map((opt, idx) => {
                  const chosen = picked === idx;
                  const showRight = submitted && idx === q.correctIndex;
                  const showWrong = submitted && chosen && idx !== q.correctIndex;

                  return (
                    <label
                      key={idx}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 9,
                        padding: '8px 11px',
                        borderRadius: 7,
                        border: `1px solid ${
                          showRight
                            ? '#059669'
                            : showWrong
                            ? '#dc2626'
                            : chosen
                            ? '#2563eb'
                            : 'var(--border-light)'
                        }`,
                        background: showRight
                          ? '#ecfdf5'
                          : showWrong
                          ? '#fef2f2'
                          : chosen
                          ? '#eff6ff'
                          : '#ffffff',
                        cursor: submitted ? 'default' : 'pointer',
                        fontSize: 13,
                      }}
                    >
                      <input
                        type="radio"
                        name={`pilot-assess-${q.id}`}
                        checked={chosen}
                        disabled={submitted}
                        onChange={() => onSelectAnswer(q.id, idx)}
                        style={{ marginTop: 3 }}
                      />
                      <span>{opt}</span>
                    </label>
                  );
                })}
              </div>

              {submitted && (
                <div
                  className={isCorrect ? 'cb-card-green' : 'cb-card-alert'}
                  style={{ fontSize: 12.5, padding: '9px 12px', marginTop: 4 }}
                >
                  <strong>Explanation:</strong> {q.explanation[language]}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Submit Action Bar */}
      {!submitted && (
        <div className="cb-card cb-between">
          <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            {answeredCount < questions.length
              ? `Answer all ${questions.length} questions to submit (${questions.length - answeredCount} remaining).`
              : 'All questions answered! Ready to grade and record your attempt.'}
          </div>
          <button
            type="button"
            className="cb-btn cb-btn-primary"
            disabled={answeredCount < questions.length}
            onClick={onSubmitAssessment}
          >
            <ClipboardCheck size={15} /> Submit Assessment &amp; Grade
          </button>
        </div>
      )}

      {/* Strict Student Learning Summary & Completion Proof */}
      <div className="cb-card" style={{ borderTop: '4px solid var(--navy-800)' }}>
        <div className="cb-between" style={{ marginBottom: 10 }}>
          <h3 className="cb-card-title" style={{ margin: 0 }}>
            <Award size={17} color="#1d4ed8" /> Student Learning Summary &amp; Lesson Completion
            Criteria
          </h3>
          <span
            className={`cb-badge ${
              completion.lessonCompleted ? 'cb-badge-green' : 'cb-badge-amber'
            }`}
          >
            {completion.lessonCompleted
              ? 'LESSON COMPLETED & VERIFIED'
              : `IN PROGRESS (${completion.overallProgressPct}%)`}
          </span>
        </div>

        <p style={{ margin: '0 0 10px', fontSize: 12.5, color: 'var(--text-secondary)' }}>
          Opening a lesson never marks it complete. All 5 evidence-backed criteria below must be
          satisfied:
        </p>

        <div className="cb-stack-sm">
          {completion.criteria.map((c) => (
            <div
              key={c.id}
              className="cb-between"
              style={{
                padding: '8px 12px',
                borderRadius: 8,
                background: c.met ? '#ecfdf5' : '#f8fbff',
                border: `1px solid ${c.met ? '#a7f3d0' : 'var(--border-light)'}`,
                fontSize: 13,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {c.met ? (
                  <CheckCircle2 size={16} color="#059669" />
                ) : (
                  <XCircle size={16} color="#94a3b8" />
                )}
                <strong style={{ color: 'var(--navy-950)' }}>{c.label}</strong>
              </div>
              <span className="cb-muted">{c.detail}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
