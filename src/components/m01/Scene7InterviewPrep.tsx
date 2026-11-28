import React, { useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  MessageSquare,
} from 'lucide-react';
import { SCENE7_INTERVIEW_QUESTIONS } from '../../data/module01PilotData';
import { PilotLanguage } from '../../types/module01Pilot';

interface Props {
  language: PilotLanguage;
  practicedIds: string[];
  onTogglePracticed: (id: string) => void;
}

type LevelFilter = 'All' | 'Beginner' | 'Intermediate' | 'Scenario-based';

export const Scene7InterviewPrep: React.FC<Props> = ({
  language,
  practicedIds,
  onTogglePracticed,
}) => {
  const [level, setLevel] = useState<LevelFilter>('All');
  const [revealedIds, setRevealedIds] = useState<string[]>([]);

  const filtered =
    level === 'All'
      ? SCENE7_INTERVIEW_QUESTIONS
      : SCENE7_INTERVIEW_QUESTIONS.filter((q) => q.level === level);

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="cb-stack cb-m01-scene-enter">
      {/* Header & Level Filter */}
      <div className="cb-card-blue cb-between">
        <div>
          <strong style={{ fontSize: 14.5, color: 'var(--navy-950)' }}>
            Industry Interview Preparation — Think First, Then Compare
          </strong>
          <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
            Practice answering each question aloud like a real cybersecurity candidate before
            revealing the model answer, common mistakes, and follow-up probe.
          </div>
        </div>
        <span className="cb-badge cb-badge-blue">
          {practicedIds.length}/{SCENE7_INTERVIEW_QUESTIONS.length} Practiced
        </span>
      </div>

      <div className="cb-row" style={{ gap: 6 }}>
        {(['All', 'Beginner', 'Intermediate', 'Scenario-based'] as LevelFilter[]).map((lv) => (
          <button
            key={lv}
            type="button"
            className={`cb-btn cb-btn-sm ${level === lv ? 'cb-btn-primary' : ''}`}
            onClick={() => setLevel(lv)}
          >
            {lv}
            {lv !== 'All' &&
              ` (${SCENE7_INTERVIEW_QUESTIONS.filter((q) => q.level === lv).length})`}
          </button>
        ))}
      </div>

      {/* Question Cards */}
      <div className="cb-stack">
        {filtered.map((q) => {
          const isOpen = revealedIds.includes(q.id);
          const practiced = practicedIds.includes(q.id);
          const badgeClass =
            q.level === 'Beginner'
              ? 'cb-badge-green'
              : q.level === 'Intermediate'
              ? 'cb-badge-blue'
              : 'cb-badge-amber';

          return (
            <div key={q.id} className="cb-card cb-stack-sm">
              <div className="cb-between">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span className={`cb-badge ${badgeClass}`}>{q.level}</span>
                  <strong style={{ fontSize: 14.5, color: 'var(--navy-950)' }}>
                    {q.question}
                  </strong>
                </div>
                <div className="cb-row" style={{ gap: 6 }}>
                  <button
                    type="button"
                    className={`cb-btn cb-btn-sm ${practiced ? 'cb-btn-blue' : ''}`}
                    onClick={() => onTogglePracticed(q.id)}
                  >
                    <CheckCircle2 size={13} />
                    {practiced ? 'Practiced' : 'Mark Practiced'}
                  </button>
                  <button
                    type="button"
                    className="cb-btn cb-btn-sm cb-btn-primary"
                    onClick={() => toggleReveal(q.id)}
                  >
                    {isOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                    {isOpen ? 'Hide Answer Guide' : 'Reveal Answer Guide'}
                  </button>
                </div>
              </div>

              {isOpen && (
                <div className="cb-stack-sm" style={{ marginTop: 6, paddingTop: 10, borderTop: '1px solid var(--border-light)' }}>
                  <div
                    style={{
                      background: '#eff6ff',
                      borderLeft: '4px solid var(--blue-600)',
                      borderRadius: 8,
                      padding: '10px 12px',
                    }}
                  >
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#1e40af', marginBottom: 4 }}>
                      EXPECTED INTERVIEW ANSWER ({language === 'te' ? 'TELUGU + ENGLISH' : 'ENGLISH'})
                    </div>
                    <div style={{ fontSize: 13.5, color: 'var(--navy-950)' }}>
                      {q.expectedAnswer[language]}
                    </div>
                    {language === 'te' && (
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 6 }}>
                        <strong>English wording:</strong> {q.expectedAnswer.en}
                      </div>
                    )}
                  </div>

                  <div className="cb-grid-2" style={{ gap: 10 }}>
                    <div style={{ background: '#f8fbff', padding: 10, borderRadius: 8, border: '1px solid var(--border-light)', fontSize: 12.5 }}>
                      <div style={{ fontWeight: 700, color: 'var(--navy-900)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 5 }}>
                        <MessageSquare size={13} color="#1d4ed8" /> Explanation &amp; Framing Tip
                      </div>
                      <div style={{ color: 'var(--text-secondary)' }}>{q.explanation}</div>
                    </div>

                    <div style={{ background: '#f8fbff', padding: 10, borderRadius: 8, border: '1px solid var(--border-light)', fontSize: 12.5 }}>
                      <div style={{ fontWeight: 700, color: 'var(--navy-900)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 5 }}>
                        <Briefcase size={13} color="#047857" /> Industry Relevance
                      </div>
                      <div style={{ color: 'var(--text-secondary)' }}>{q.industryRelevance}</div>
                    </div>
                  </div>

                  <div className="cb-grid-2" style={{ gap: 10 }}>
                    <div style={{ background: '#fef2f2', padding: 10, borderRadius: 8, border: '1px solid #fecaca', fontSize: 12.5 }}>
                      <div style={{ fontWeight: 700, color: '#b91c1c', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 5 }}>
                        <AlertCircle size={13} color="#dc2626" /> Common Candidate Mistakes
                      </div>
                      <ul style={{ margin: 0, paddingLeft: 16, color: '#7f1d1d' }}>
                        {q.commonMistakes.map((m, i) => (
                          <li key={i} style={{ marginBottom: 3 }}>
                            {m}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div style={{ background: '#fffbeb', padding: 10, borderRadius: 8, border: '1px solid #fde68a', fontSize: 12.5 }}>
                      <div style={{ fontWeight: 700, color: '#92400e', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 5 }}>
                        <HelpCircle size={13} color="#b45309" /> Likely Follow-Up Question
                      </div>
                      <div style={{ fontWeight: 600, color: '#78350f', marginBottom: 4 }}>
                        &ldquo;{q.followUpQuestion}&rdquo;
                      </div>
                      <div style={{ color: '#92400e' }}>
                        <strong>How to answer:</strong> {q.followUpTip}
                      </div>
                    </div>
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
