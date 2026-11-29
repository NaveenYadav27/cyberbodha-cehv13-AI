import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FileSpreadsheet,
  FlaskConical,
  Network,
  Play,
  Server,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  Terminal,
  Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { OFFICIAL_SYLLABUS_PENDING_NOTE, SUPPLEMENTARY_CURRICULUM_NODES } from '../data/curriculum';
import { IS_PUBLIC_STUDENT_BUILD } from '../config/appMode';

const JOURNEY_STEPS = [
  { label: 'Mission Control', route: 'home' as const },
  { label: 'Module Map', route: 'mindmap' as const },
  { label: 'Concept Explorer', route: 'concepts' as const },
  { label: 'Learn & Understand', route: 'learn' as const },
  { label: 'Guided Labs', route: 'labs' as const },
  { label: 'Recon Workspace', route: 'workspace' as const },
  { label: 'Troubleshoot', route: 'troubleshooting' as const },
  { label: 'Assess', route: 'assessment' as const },
  { label: 'Portfolio & Report', route: 'portfolio' as const },
  { label: 'Competency & Career', route: 'competency' as const },
  { label: 'Feedback', route: 'feedback' as const },
];

export const MissionControlView: React.FC = () => {
  const { state, metrics, pilotCompletion, instructorModeUnlocked, navigate } = useApp();
  const childTopics = SUPPLEMENTARY_CURRICULUM_NODES.filter((n) => n.parentId !== null);
  const currentTopic =
    SUPPLEMENTARY_CURRICULUM_NODES.find((n) => n.id === state.navigation.currentTopicId) ||
    childTopics[0];

  return (
    <div className="cb-stack">
      <div className="cb-page-header">
        <div>
          <h1 className="cb-page-title">
            Mission Control — Module 02: Footprinting &amp; Reconnaissance
            <span className="cb-badge cb-badge-blue">CEH v13 AI</span>
          </h1>
          <p className="cb-page-subtitle">
            VISUALIZE → LEARN → UNDERSTAND → PERFORM → TROUBLESHOOT → UPSKILL → PROVE → EMPLOY.
            Every percentage below is computed strictly from your real completed interactions.
          </p>
        </div>

        <div className="cb-row">
          <button
            type="button"
            className="cb-btn cb-btn-blue"
            onClick={() => navigate('m02-visual')}
          >
            <ShieldCheck size={15} /> M02 Visual Experience (3-Panel)
          </button>
          <button
            type="button"
            className="cb-btn cb-btn-primary"
            onClick={() =>
              navigate('learn', {
                topicId: currentTopic.id,
                stage: state.navigation.currentStage,
              })
            }
          >
            <Play size={15} /> Resume: {currentTopic.code}
          </button>
          <button type="button" className="cb-btn" onClick={() => navigate('mindmap')}>
            <Network size={15} /> Full Module Map
          </button>
          <button type="button" className="cb-btn" onClick={() => navigate('live-labs')}>
            <Server size={15} /> Live Lab Launch (PVE)
          </button>
        </div>
      </div>

      {/* NEW: Module 01 Visual Learning Pilot Launch Banner */}
      <div
        className="cb-card"
        style={{
          borderLeft: '4px solid var(--blue-600)',
          background: 'linear-gradient(90deg, #eff6ff 0%, #ffffff 62%)',
        }}
      >
        <div className="cb-between">
          <div style={{ maxWidth: 820 }}>
            <div className="cb-row" style={{ gap: 6, marginBottom: 4 }}>
              <span className="cb-badge cb-badge-official">CEH v13 AI • MODULE 01 PILOT</span>
              <span className="cb-badge cb-badge-blue">
                {pilotCompletion.lessonCompleted
                  ? 'Completed & Verified'
                  : `${pilotCompletion.overallProgressPct}% Progress`}
              </span>
              <span className="cb-badge cb-badge-navy">English / తెలుగు</span>
            </div>
            <h2 style={{ margin: '2px 0 4px', fontSize: 16.5, color: 'var(--navy-950)' }}>
              Elements of Information Security — Understanding the CIA Triad
            </h2>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
              Visual 8-scene learning experience with configurable real-world scenarios, animated
              security incidents, interactive CIA Triad, browser-based Information Security
              Simulator, troubleshooting challenges, interview prep, assessment, and Instructor
              Studio.
            </p>
          </div>
          <div className="cb-row">
            <button
              type="button"
              className="cb-btn cb-btn-blue"
              onClick={() => navigate('m01-pilot')}
            >
              <ShieldCheck size={15} /> Open Module 01 Visual Pilot
            </button>
            {instructorModeUnlocked && (
              <button
                type="button"
                className="cb-btn"
                onClick={() => navigate('m01-studio')}
              >
                <Sliders size={14} /> Instructor Studio
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Official Syllabus Integrity Notice */}
      {state.officialSyllabus.status === 'pending' && (
        <div className="cb-card-amber cb-between">
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', maxWidth: 880 }}>
            <ShieldAlert size={18} color="#b45309" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <div style={{ fontWeight: 700, color: '#92400e', fontSize: 13 }}>
                Official EC-Council Module 02 Syllabus Import — Pending Dependency
              </div>
              <div style={{ fontSize: 12.5, color: '#78350f', marginTop: 2 }}>
                {OFFICIAL_SYLLABUS_PENDING_NOTE}
              </div>
            </div>
          </div>
          {!IS_PUBLIC_STUDENT_BUILD && (
            <button type="button" className="cb-btn cb-btn-sm" onClick={() => navigate('mindmap')}>
              Import Official TOC
            </button>
          )}
        </div>
      )}

      {/* A. Learning Progress KPI Row */}
      <div className="cb-grid-6">
        <div className="cb-kpi">
          <span className="cb-kpi-label">Module Completion</span>
          <span className="cb-kpi-value">{metrics.overallCompletionPct}%</span>
          <div className="cb-progress-track" style={{ marginTop: 4 }}>
            <div className="cb-progress-fill" style={{ width: `${metrics.overallCompletionPct}%` }} />
          </div>
        </div>
        <div className="cb-kpi">
          <span className="cb-kpi-label">Concepts Explored</span>
          <span className="cb-kpi-value">
            {metrics.topicsExploredCount}/{metrics.totalTopicsCount}
          </span>
          <span className="cb-kpi-sub">{state.conceptsExplored.length}/8 visuals inspected</span>
        </div>
        <div className="cb-kpi">
          <span className="cb-kpi-label">Labs Completed</span>
          <span className="cb-kpi-value">
            {metrics.labsCompletedCount}/{metrics.totalLabsCount}
          </span>
          <span className="cb-kpi-sub">CyberBodha Supplementary</span>
        </div>
        <div className="cb-kpi">
          <span className="cb-kpi-label">Assessment Score</span>
          <span className="cb-kpi-value">
            {state.assessment.knowledgeSubmitted ? `${metrics.knowledgeScorePct}%` : '—'}
          </span>
          <span className="cb-kpi-sub">Practical: {metrics.practicalScorePct}%</span>
        </div>
        <div className="cb-kpi">
          <span className="cb-kpi-label">Evidence Produced</span>
          <span className="cb-kpi-value">{metrics.evidenceCount}</span>
          <span className="cb-kpi-sub">Report {metrics.reportCompletionPct}% complete</span>
        </div>
        <div className="cb-kpi">
          <span className="cb-kpi-label">Competency Status</span>
          <span className="cb-kpi-value">{metrics.verifiedCompetenciesCount}/9</span>
          <span className="cb-kpi-sub">Developing / Verified</span>
        </div>
      </div>

      {/* B. Continue Learning + D. Today's Mission */}
      <div className="cb-grid-2">
        <div className="cb-card-blue cb-stack-sm">
          <div className="cb-between">
            <span className="cb-badge cb-badge-blue">
              <Sparkles size={12} /> TODAY&apos;S RECOMMENDED MISSION
            </span>
            <span className="cb-muted">Adaptive to your live progress</span>
          </div>
          <h2 style={{ margin: '4px 0 0', fontSize: 18, color: 'var(--navy-950)' }}>
            {metrics.todaysMission.title}
          </h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 13.5 }}>
            {metrics.todaysMission.reason}
          </p>
          <div className="cb-row" style={{ marginTop: 6 }}>
            <button
              type="button"
              className="cb-btn cb-btn-blue"
              onClick={() =>
                navigate(metrics.todaysMission.route, {
                  topicId: metrics.todaysMission.topicId,
                  labId: metrics.todaysMission.labId,
                })
              }
            >
              {metrics.todaysMission.ctaLabel} <ArrowRight size={15} />
            </button>
          </div>
        </div>

        <div className="cb-card cb-stack-sm">
          <div className="cb-between">
            <span className="cb-badge cb-badge-navy">CONTINUE LEARNING</span>
            <span className="cb-muted">Stage: {state.navigation.currentStage.toUpperCase()}</span>
          </div>
          <h3 style={{ margin: '4px 0 0', fontSize: 16.5, color: 'var(--navy-900)' }}>
            {currentTopic.code} — {currentTopic.title}
          </h3>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
            {currentTopic.summary}
          </p>
          <div className="cb-row" style={{ marginTop: 6 }}>
            <button
              type="button"
              className="cb-btn cb-btn-primary"
              onClick={() =>
                navigate('learn', {
                  topicId: currentTopic.id,
                  stage: state.navigation.currentStage,
                })
              }
            >
              <BookOpen size={14} /> Resume Learning Cycle
            </button>
            <button
              type="button"
              className="cb-btn"
              onClick={() => navigate('workspace')}
            >
              <Terminal size={14} /> Open CB-RECON-01
            </button>
          </div>
        </div>
      </div>

      {/* C. Interactive Miniature Mindmap Preview + E. Skill Progression */}
      <div className="cb-split-main">
        <div className="cb-card">
          <div className="cb-between" style={{ marginBottom: 10 }}>
            <h3 className="cb-card-title" style={{ margin: 0 }}>
              <Network size={16} color="#1d4ed8" /> Interactive Module 02 Map Preview
              <span className="cb-badge cb-badge-supp">CyberBodha Supplementary</span>
            </h3>
            <button type="button" className="cb-btn cb-btn-sm" onClick={() => navigate('mindmap')}>
              Expand Full Map <ArrowRight size={13} />
            </button>
          </div>

          <div className="cb-svg-canvas" style={{ padding: 6 }}>
            <svg viewBox="0 0 760 270" width="100%" height="250" role="img" aria-label="Miniature interactive Module 02 mindmap">
              {/* Root Node */}
              <rect x="20" y="108" width="165" height="54" rx="8" fill="#0f2544" />
              <text x="102" y="131" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="700">
                M02: Footprinting
              </text>
              <text x="102" y="148" textAnchor="middle" fill="#93c5fd" fontSize="10">
                Click any node to learn
              </text>

              {childTopics.map((node, idx) => {
                const col = idx < 5 ? 0 : 1;
                const row = idx < 5 ? idx : idx - 5;
                const x = col === 0 ? 235 : 500;
                const y = 14 + row * 50;
                const rec = state.topicProgress[node.id];
                const isCurrent = state.navigation.currentTopicId === node.id;
                const status = rec?.status || 'not_started';
                const fill =
                  status === 'verified' || status === 'completed'
                    ? '#ecfdf5'
                    : status === 'practiced' || status === 'learning'
                    ? '#eff6ff'
                    : '#ffffff';
                const stroke = isCurrent
                  ? '#dc2626'
                  : status === 'verified' || status === 'completed'
                  ? '#059669'
                  : status === 'learning' || status === 'practiced'
                  ? '#2563eb'
                  : '#cbd5e1';

                return (
                  <g
                    key={node.id}
                    style={{ cursor: 'pointer' }}
                    onClick={() => navigate('learn', { topicId: node.id, stage: 'learn' })}
                  >
                    <path
                      d={
                        col === 0
                          ? `M 185 135 C 210 135, 210 ${y + 19}, ${x} ${y + 19}`
                          : `M 472 ${y + 19} L ${x} ${y + 19}`
                      }
                      fill="none"
                      stroke="#bfd0e6"
                      strokeWidth="1.5"
                    />
                    <rect
                      x={x}
                      y={y}
                      width="238"
                      height="38"
                      rx="6"
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={isCurrent ? 2.2 : 1.2}
                    />
                    <text x={x + 10} y={y + 16} fill="#0f2544" fontSize="10.5" fontWeight="700">
                      {node.code} {isCurrent ? '• YOU ARE HERE' : ''}
                    </text>
                    <text x={x + 10} y={y + 30} fill="#3b4f6b" fontSize="10">
                      {node.title.length > 34 ? node.title.slice(0, 33) + '…' : node.title}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* E. Skill Progression */}
        <div className="cb-card">
          <h3 className="cb-card-title">
            <Award size={16} color="#1d4ed8" /> 6-Stage Skill Progression
          </h3>
          <div className="cb-stack-sm">
            {metrics.stageProgression.map((sp) => (
              <div key={sp.stage}>
                <div className="cb-between" style={{ fontSize: 12.5, marginBottom: 4 }}>
                  <span style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{sp.stage}</span>
                  <span className="cb-muted">
                    {sp.detail} ({sp.pct}%)
                  </span>
                </div>
                <div className="cb-progress-track">
                  <div
                    className={`cb-progress-fill ${sp.pct >= 75 ? 'green' : sp.pct >= 30 ? '' : 'amber'}`}
                    style={{ width: `${sp.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* F. Portfolio Preview + G. Classroom Session Panel */}
      <div className="cb-grid-2">
        <div className="cb-card">
          <div className="cb-between" style={{ marginBottom: 10 }}>
            <h3 className="cb-card-title" style={{ margin: 0 }}>
              <FileSpreadsheet size={16} color="#1d4ed8" /> Evidence Portfolio &amp; Report Preview
            </h3>
            <button type="button" className="cb-btn cb-btn-sm" onClick={() => navigate('portfolio')}>
              Open Portfolio
            </button>
          </div>
          {state.evidence.length === 0 ? (
            <div className="cb-card-blue" style={{ fontSize: 13 }}>
              No fabricated evidence exists. Complete actions in <strong>Guided Labs</strong> or the{' '}
              <strong>Recon Workspace</strong> and click <em>Capture Evidence</em> to populate your real portfolio.
            </div>
          ) : (
            <div className="cb-stack-sm">
              {state.evidence.slice(0, 3).map((ev) => (
                <div
                  key={ev.id}
                  style={{
                    border: '1px solid var(--border-light)',
                    borderRadius: 8,
                    padding: '8px 10px',
                    background: '#fafcff',
                  }}
                >
                  <div className="cb-between">
                    <span className="cb-badge cb-badge-blue">{ev.id}</span>
                    <span className="cb-muted">{ev.source}</span>
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 600, marginTop: 4 }}>{ev.finding}</div>
                </div>
              ))}
            </div>
          )}
          <div className="cb-between" style={{ marginTop: 12, fontSize: 12.5 }}>
            <span>Reconnaissance Report Draft Completion</span>
            <strong>{metrics.reportCompletionPct}%</strong>
          </div>
          <div className="cb-progress-track" style={{ marginTop: 4 }}>
            <div className="cb-progress-fill green" style={{ width: `${metrics.reportCompletionPct}%` }} />
          </div>
        </div>

        <div className="cb-card">
          <h3 className="cb-card-title">
            <CheckCircle2 size={16} color="#059669" /> Classroom Session Panel &amp; Objectives
          </h3>
          <div className="cb-stack-sm" style={{ fontSize: 13 }}>
            <div>
              <strong>Active Target Environment:</strong> Atlas Meridian Systems (
              <code className="cb-mono">atlasmeridian.example</code>,{' '}
              <code className="cb-mono">198.51.100.0/24</code>) — Safe Offline Classroom Simulation.
            </div>
            <div>
              <strong>Workplace Ticket:</strong>{' '}
              <span className="cb-badge cb-badge-navy">{state.ticket.ticketId}</span> — Status:{' '}
              <strong>{state.ticket.status}</strong> ({state.ticket.completedTasks.length}/14 tasks)
            </div>
            <div className="cb-row" style={{ marginTop: 6 }}>
              <button type="button" className="cb-btn cb-btn-sm" onClick={() => navigate('concepts')}>
                <Compass size={13} /> Concept Explorer
              </button>
              <button type="button" className="cb-btn cb-btn-sm" onClick={() => navigate('labs')}>
                <FlaskConical size={13} /> 9 Guided Labs
              </button>
              <button type="button" className="cb-btn cb-btn-sm" onClick={() => navigate('troubleshooting')}>
                <Wrench size={13} /> Troubleshoot
              </button>
              <button type="button" className="cb-btn cb-btn-sm" onClick={() => navigate('assessment')}>
                <ClipboardCheck size={13} /> Assessment
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Pathway Visualization (#9 of required visualizations) */}
      <div className="cb-card">
        <h3 className="cb-card-title">Module 02 Interactive Learning Pathway (Click Any Stage to Jump)</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
          {JOURNEY_STEPS.map((st, idx) => (
            <React.Fragment key={st.route}>
              <button
                type="button"
                className={`cb-btn cb-btn-sm ${state.navigation.lastRoute === st.route ? 'cb-btn-primary' : ''}`}
                onClick={() => navigate(st.route)}
              >
                {idx + 1}. {st.label}
              </button>
              {idx < JOURNEY_STEPS.length - 1 && <ArrowRight size={13} color="#64748b" />}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};
