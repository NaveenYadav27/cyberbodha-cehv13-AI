import React, { useState } from 'react';
import { CheckCircle2, Download, MessageSquare, Shield } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { downloadTextFile, toCsv } from '../utils/exportHelpers';
import { IS_PUBLIC_STUDENT_BUILD } from '../config/appMode';

const RATING_FIELDS = [
  ['conceptClarity', 'Concept clarity'],
  ['visualUsefulness', 'Visual usefulness'],
  ['labUsefulness', 'Lab usefulness'],
  ['difficulty', 'Difficulty appropriateness (1=too hard, 5=well-paced)'],
  ['mentorUsefulness', 'Mentor usefulness'],
  ['navigation', 'Navigation ease'],
  ['confidenceGained', 'Confidence gained'],
] as const;

export const FeedbackView: React.FC = () => {
  const { state, instructorModeUnlocked, addStudentFeedback, addInstructorObservation } = useApp();
  const [mode, setMode] = useState<'student' | 'instructor'>('student');
  const activeMode = !IS_PUBLIC_STUDENT_BUILD && instructorModeUnlocked ? mode : 'student';
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const [sessionLabel, setSessionLabel] = useState('Module 02 Classroom Pilot — Session 1');
  const [ratings, setRatings] = useState({
    conceptClarity: 4,
    visualUsefulness: 5,
    labUsefulness: 5,
    difficulty: 4,
    mentorUsefulness: 4,
    navigation: 4,
    confidenceGained: 4,
  });
  const [responses, setResponses] = useState({
    confusing: '',
    stuckWhere: '',
    helpedUnderstand: '',
    usefulVisualization: '',
    unrealisticActivity: '',
    improveNext: '',
    feltCapable: 'Yes, with guidance',
    learnNext: '',
  });

  // Instructor Observation State
  const [obsSession, setObsSession] = useState('Module 02 Classroom Pilot — Session 1');
  const [obsForm, setObsForm] = useState({
    commonConfusion: '',
    studentsNeedingAssistance: '',
    timeTakenMinutes: '',
    labFailurePoints: '',
    technicalIssues: '',
    conceptualGaps: '',
    suggestions: '',
  });

  const handleStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addStudentFeedback({ sessionLabel, ratings, responses });
    setSavedNotice('Student classroom feedback saved locally! You can export JSON or CSV below.');
    setResponses({
      confusing: '',
      stuckWhere: '',
      helpedUnderstand: '',
      usefulVisualization: '',
      unrealisticActivity: '',
      improveNext: '',
      feltCapable: 'Yes, with guidance',
      learnNext: '',
    });
  };

  const handleInstructorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addInstructorObservation({ sessionLabel: obsSession, ...obsForm });
    setSavedNotice('Instructor observation logged locally!');
    setObsForm({
      commonConfusion: '',
      studentsNeedingAssistance: '',
      timeTakenMinutes: '',
      labFailurePoints: '',
      technicalIssues: '',
      conceptualGaps: '',
      suggestions: '',
    });
  };

  const exportFeedbackJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      cohort: state.studentIdentity.cohort,
      studentFeedback: state.studentFeedback,
      instructorObservations: state.instructorObservations,
    };
    downloadTextFile(
      `cyberbodha-m02-feedback-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(payload, null, 2),
      'application/json'
    );
  };

  const exportFeedbackCsv = () => {
    const headers = [
      'Type',
      'Timestamp',
      'Session',
      'ConceptClarity',
      'VisualUsefulness',
      'LabUsefulness',
      'Difficulty',
      'MentorUsefulness',
      'Navigation',
      'ConfidenceGained',
      'Confusing/CommonConfusion',
      'StuckWhere/FailurePoints',
      'HelpedUnderstand/TechIssues',
      'UsefulViz/ConceptualGaps',
      'Unrealistic/AssistCount',
      'ImproveNext/Suggestions',
      'FeltCapable/TimeMins',
      'LearnNext',
    ];
    const rows = [
      ...state.studentFeedback.map((f) => [
        'Student',
        f.submittedAt,
        f.sessionLabel,
        f.ratings.conceptClarity,
        f.ratings.visualUsefulness,
        f.ratings.labUsefulness,
        f.ratings.difficulty,
        f.ratings.mentorUsefulness,
        f.ratings.navigation,
        f.ratings.confidenceGained,
        f.responses.confusing,
        f.responses.stuckWhere,
        f.responses.helpedUnderstand,
        f.responses.usefulVisualization,
        f.responses.unrealisticActivity,
        f.responses.improveNext,
        f.responses.feltCapable,
        f.responses.learnNext,
      ]),
      ...state.instructorObservations.map((o) => [
        'Instructor',
        o.recordedAt,
        o.sessionLabel,
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        o.commonConfusion,
        o.labFailurePoints,
        o.technicalIssues,
        o.conceptualGaps,
        o.studentsNeedingAssistance,
        o.suggestions,
        o.timeTakenMinutes,
        '',
      ]),
    ];
    downloadTextFile(
      `cyberbodha-m02-feedback-${new Date().toISOString().slice(0, 10)}.csv`,
      toCsv(headers, rows),
      'text/csv;charset=utf-8'
    );
  };

  return (
    <div className="cb-stack">
      <div className="cb-page-header">
        <div>
          <h1 className="cb-page-title">
            <MessageSquare size={22} color="#1d4ed8" /> Classroom Feedback &amp; Pilot Telemetry
          </h1>
          <p className="cb-page-subtitle">
            Capture structured student ratings, qualitative feedback, and instructor classroom observations. Exports locally to JSON &amp; CSV with zero backend required.
          </p>
        </div>

        <div className="cb-row">
          <button type="button" className="cb-btn cb-btn-sm" onClick={exportFeedbackJson}>
            <Download size={14} /> Export JSON ({state.studentFeedback.length + state.instructorObservations.length})
          </button>
          <button type="button" className="cb-btn cb-btn-blue cb-btn-sm" onClick={exportFeedbackCsv}>
            <Download size={14} /> Export CSV
          </button>
        </div>
      </div>

      <div className="cb-tabs">
        <button type="button" className={`cb-tab ${activeMode === 'student' ? 'active' : ''}`} onClick={() => setMode('student')}>
          Student Session Feedback ({state.studentFeedback.length})
        </button>
        {!IS_PUBLIC_STUDENT_BUILD && instructorModeUnlocked && (
          <button type="button" className={`cb-tab ${activeMode === 'instructor' ? 'active' : ''}`} onClick={() => setMode('instructor')}>
            <Shield size={13} /> Instructor-Only Observations ({state.instructorObservations.length})
          </button>
        )}
      </div>

      {savedNotice && (
        <div className="cb-card-green cb-row">
          <CheckCircle2 size={16} color="#059669" />
          <strong>{savedNotice}</strong>
        </div>
      )}

      {activeMode === 'student' ? (
        <form className="cb-card cb-stack" onSubmit={handleStudentSubmit}>
          <div>
            <label className="cb-label">Session / Lab Label</label>
            <input className="cb-input" value={sessionLabel} onChange={(e) => setSessionLabel(e.target.value)} />
          </div>

          <div>
            <div className="cb-label">Rate Your Experience (1 = Low, 5 = Excellent)</div>
            <div className="cb-grid-2">
              {RATING_FIELDS.map(([key, label]) => (
                <div key={key} className="cb-card-blue" style={{ padding: '10px 12px' }}>
                  <div className="cb-between">
                    <span style={{ fontWeight: 600, fontSize: 13 }}>{label}</span>
                    <strong className="cb-badge cb-badge-blue">{ratings[key]}/5</strong>
                  </div>
                  <div className="cb-row" style={{ marginTop: 6 }}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        className={`cb-btn cb-btn-sm ${ratings[key] === n ? 'cb-btn-primary' : ''}`}
                        onClick={() => setRatings((p) => ({ ...p, [key]: n }))}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="cb-grid-2">
            <div>
              <label className="cb-label">1. What was confusing?</label>
              <textarea className="cb-textarea" rows={2} value={responses.confusing} onChange={(e) => setResponses((p) => ({ ...p, confusing: e.target.value }))} />
            </div>
            <div>
              <label className="cb-label">2. Where did you get stuck?</label>
              <textarea className="cb-textarea" rows={2} value={responses.stuckWhere} onChange={(e) => setResponses((p) => ({ ...p, stuckWhere: e.target.value }))} />
            </div>
            <div>
              <label className="cb-label">3. What helped you understand?</label>
              <textarea className="cb-textarea" rows={2} value={responses.helpedUnderstand} onChange={(e) => setResponses((p) => ({ ...p, helpedUnderstand: e.target.value }))} />
            </div>
            <div>
              <label className="cb-label">4. Which visualization was most useful?</label>
              <input className="cb-input" value={responses.usefulVisualization} onChange={(e) => setResponses((p) => ({ ...p, usefulVisualization: e.target.value }))} placeholder="e.g., DNS Resolution Architecture, Mindmap, Hop Map..." />
            </div>
            <div>
              <label className="cb-label">5. Which activity felt unrealistic (if any)?</label>
              <input className="cb-input" value={responses.unrealisticActivity} onChange={(e) => setResponses((p) => ({ ...p, unrealisticActivity: e.target.value }))} />
            </div>
            <div>
              <label className="cb-label">6. What should CyberBodha improve next?</label>
              <input className="cb-input" value={responses.improveNext} onChange={(e) => setResponses((p) => ({ ...p, improveNext: e.target.value }))} />
            </div>
            <div>
              <label className="cb-label">7. Did you feel capable of performing the task?</label>
              <select className="cb-select" value={responses.feltCapable} onChange={(e) => setResponses((p) => ({ ...p, feltCapable: e.target.value }))}>
                <option value="Yes, independently">Yes, independently</option>
                <option value="Yes, with guidance">Yes, with guidance</option>
                <option value="Partially — need more practice">Partially — need more practice</option>
                <option value="No — still stuck">No — still stuck</option>
              </select>
            </div>
            <div>
              <label className="cb-label">8. What do you want to learn next?</label>
              <input className="cb-input" value={responses.learnNext} onChange={(e) => setResponses((p) => ({ ...p, learnNext: e.target.value }))} placeholder="e.g., Module 03 Scanning Networks, Nmap..." />
            </div>
          </div>

          <div>
            <button type="submit" className="cb-btn cb-btn-primary">
              Submit Student Classroom Feedback
            </button>
          </div>
        </form>
      ) : !IS_PUBLIC_STUDENT_BUILD ? (
        <form className="cb-card cb-stack" onSubmit={handleInstructorSubmit}>
          <div className="cb-card-amber" style={{ fontSize: 12.5 }}>
            <strong>Instructor Pilot Capture:</strong> Record live classroom friction points, timing, and conceptual gaps for curriculum iteration.
          </div>
          <div className="cb-grid-2">
            <div>
              <label className="cb-label">Classroom Session / Batch</label>
              <input className="cb-input" value={obsSession} onChange={(e) => setObsSession(e.target.value)} />
            </div>
            <div>
              <label className="cb-label">Average Time Taken (Minutes)</label>
              <input className="cb-input" value={obsForm.timeTakenMinutes} onChange={(e) => setObsForm((p) => ({ ...p, timeTakenMinutes: e.target.value }))} placeholder="e.g., 75 mins" />
            </div>
            <div>
              <label className="cb-label">Common Confusion Observed</label>
              <textarea className="cb-textarea" rows={2} value={obsForm.commonConfusion} onChange={(e) => setObsForm((p) => ({ ...p, commonConfusion: e.target.value }))} />
            </div>
            <div>
              <label className="cb-label">Students Needing Assistance (Count / Notes)</label>
              <textarea className="cb-textarea" rows={2} value={obsForm.studentsNeedingAssistance} onChange={(e) => setObsForm((p) => ({ ...p, studentsNeedingAssistance: e.target.value }))} />
            </div>
            <div>
              <label className="cb-label">Lab Failure Points</label>
              <textarea className="cb-textarea" rows={2} value={obsForm.labFailurePoints} onChange={(e) => setObsForm((p) => ({ ...p, labFailurePoints: e.target.value }))} />
            </div>
            <div>
              <label className="cb-label">Technical / Browser / Offline Issues</label>
              <textarea className="cb-textarea" rows={2} value={obsForm.technicalIssues} onChange={(e) => setObsForm((p) => ({ ...p, technicalIssues: e.target.value }))} />
            </div>
            <div>
              <label className="cb-label">Conceptual Gaps Noticed</label>
              <textarea className="cb-textarea" rows={2} value={obsForm.conceptualGaps} onChange={(e) => setObsForm((p) => ({ ...p, conceptualGaps: e.target.value }))} />
            </div>
            <div>
              <label className="cb-label">Suggestions for Next Release</label>
              <textarea className="cb-textarea" rows={2} value={obsForm.suggestions} onChange={(e) => setObsForm((p) => ({ ...p, suggestions: e.target.value }))} />
            </div>
          </div>
          <div>
            <button type="submit" className="cb-btn cb-btn-primary">
              Save Instructor Observation
            </button>
          </div>
        </form>
      ) : null}

      {/* Saved Feedback History */}
      {(state.studentFeedback.length > 0 || state.instructorObservations.length > 0) && (
        <div className="cb-card cb-stack-sm">
          <h3 className="cb-card-title" style={{ margin: 0 }}>
            Recorded Feedback Entries ({state.studentFeedback.length} Student • {state.instructorObservations.length} Instructor)
          </h3>
          {state.studentFeedback.map((fb) => (
            <div key={fb.id} style={{ border: '1px solid var(--border-light)', borderRadius: 8, padding: 10, fontSize: 12.5 }}>
              <div className="cb-between">
                <strong>Student • {fb.sessionLabel}</strong>
                <span className="cb-muted">{fb.submittedAt.slice(0, 19).replace('T', ' ')} UTC</span>
              </div>
              <div>
                Clarity: {fb.ratings.conceptClarity}/5 • Visuals: {fb.ratings.visualUsefulness}/5 • Labs: {fb.ratings.labUsefulness}/5 • Confidence: {fb.ratings.confidenceGained}/5 • Capable: {fb.responses.feltCapable}
              </div>
              {fb.responses.helpedUnderstand && <div><strong>Helped:</strong> {fb.responses.helpedUnderstand}</div>}
              {fb.responses.confusing && <div><strong>Confusing:</strong> {fb.responses.confusing}</div>}
            </div>
          ))}
          {state.instructorObservations.map((ob) => (
            <div key={ob.id} style={{ border: '1px solid #fde68a', background: '#fffbeb', borderRadius: 8, padding: 10, fontSize: 12.5 }}>
              <div className="cb-between">
                <strong>Instructor • {ob.sessionLabel}</strong>
                <span className="cb-muted">Time: {ob.timeTakenMinutes || 'N/A'}</span>
              </div>
              {ob.commonConfusion && <div><strong>Common Confusion:</strong> {ob.commonConfusion}</div>}
              {ob.suggestions && <div><strong>Suggestions:</strong> {ob.suggestions}</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
