import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Compass,
  Headphones,
  Layers,
  Lock,
  Play,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { OFFICIAL_M01_SYLLABUS } from '../data/module01Syllabus';
import {
  resolveOrgScenario,
  SCENE4_CLASSIFICATION_ITEMS,
} from '../data/module01PilotData';
import {
  CiaPillar,
  OfficialM01Topic,
  PilotSceneId,
} from '../types/module01Pilot';
import { Scene1OrganizationMap } from '../components/m01/Scene1OrganizationMap';
import { Scene2Incidents } from '../components/m01/Scene2Incidents';
import { Scene3CiaTriad } from '../components/m01/Scene3CiaTriad';
import { Scene4Classification } from '../components/m01/Scene4Classification';
import { Scene5Simulator } from '../components/m01/Scene5Simulator';
import { Scene6Troubleshooting } from '../components/m01/Scene6Troubleshooting';
import { Scene7InterviewPrep } from '../components/m01/Scene7InterviewPrep';
import { Scene8Assessment } from '../components/m01/Scene8Assessment';
import { InstructorAudioPanel } from '../components/m01/InstructorAudioPanel';

export const Module01PilotView: React.FC = () => {
  const { state, pilotCompletion, instructorModeUnlocked, updateModule01Pilot, navigate } = useApp();
  const pilot = state.module01Pilot;
  const studio = pilot.studio;
  const org = useMemo(() => resolveOrgScenario(studio), [studio]);

  const [expandedSections, setExpandedSections] = useState<string[]>(['m01-sec-01']);
  const [selectedPlannedTopic, setSelectedPlannedTopic] = useState<{
    sectionTitle: string;
    topic: OfficialM01Topic;
  } | null>(null);
  const [scene2FocusIncident, setScene2FocusIncident] = useState<CiaPillar | undefined>(undefined);
  const [scene5FocusMissionId, setScene5FocusMissionId] = useState<string | undefined>(undefined);
  const [mobilePanel, setMobilePanel] = useState<'roadmap' | 'workspace' | 'instructor'>(
    'workspace'
  );
  const [audioPlaySignal, setAudioPlaySignal] = useState(0);

  const orderedSceneIds = studio.sceneOrder;
  const activeSceneId = pilot.activeSceneId;
  const activeSceneIdx = orderedSceneIds.indexOf(activeSceneId);
  const activeSceneConfig = studio.scenes[activeSceneId];

  const isSceneInteractionMet = (sceneId: PilotSceneId): boolean => {
    switch (sceneId) {
      case 'scene-1-scenario':
        return pilot.scene1InspectedNodes.length >= 3;
      case 'scene-2-incidents':
        return pilot.scene2InspectedIncidents.length >= 3;
      case 'scene-3-cia-triad':
        return pilot.scene3InspectedPillars.length >= 3;
      case 'scene-4-classify':
        return Object.keys(pilot.scene4Classification).length >= SCENE4_CLASSIFICATION_ITEMS.length;
      case 'scene-5-simulator':
        return pilot.simulator.completedExperiments.length >= 3;
      case 'scene-6-troubleshoot':
        return Object.values(pilot.troubleshooting).filter((t) => t.solved).length >= 3;
      case 'scene-7-interview':
        return pilot.interviewPracticedIds.length >= 3;
      case 'scene-8-assessment':
        return pilot.bestAssessmentScorePct >= (studio.passMarkPct || 80);
      default:
        return false;
    }
  };

  const currentSceneDone = isSceneInteractionMet(activeSceneId);

  const goToScene = (sceneId: PilotSceneId) => {
    setSelectedPlannedTopic(null);
    updateModule01Pilot((prev) => ({
      ...prev,
      activeSceneId: sceneId,
      visitedScenes: prev.visitedScenes.includes(sceneId)
        ? prev.visitedScenes
        : [...prev.visitedScenes, sceneId],
    }));
    setMobilePanel('workspace');
  };

  const toggleSection = (secId: string) => {
    setExpandedSections((prev) =>
      prev.includes(secId) ? prev.filter((id) => id !== secId) : [...prev, secId]
    );
  };

  const activeAudioAsset = studio.audioAssets.find(
    (a) => a.sceneId === activeSceneId && a.language === pilot.language
  );

  const scene6AudioAsset = studio.audioAssets.find(
    (a) => a.sceneId === 'scene-6-troubleshoot' && a.language === pilot.language
  );

  const truthClass =
    activeSceneConfig.truthLevel === 'Conceptual'
      ? 'cb-truth-conceptual'
      : activeSceneConfig.truthLevel === 'Simulated'
      ? 'cb-truth-simulated'
      : 'cb-truth-real';

  return (
    <div>
      {/* Compact Pilot Header Strip */}
      <div
        className="cb-between"
        style={{
          marginBottom: 12,
          paddingBottom: 10,
          borderBottom: '1px solid var(--border-light)',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span className="cb-badge cb-badge-official">CEH v13 AI • Module 01 • Section 01</span>
            <span className="cb-badge cb-badge-blue">Pilot Lesson ({studio.currentVersion})</span>
            {pilotCompletion.lessonCompleted && (
              <span className="cb-badge cb-badge-green">
                <Award size={12} /> Lesson Verified Complete
              </span>
            )}
          </div>
          <h1 style={{ margin: '4px 0 0', fontSize: 19, fontWeight: 800, color: 'var(--navy-950)' }}>
            Elements of Information Security — Understanding the CIA Triad
          </h1>
        </div>

        <div className="cb-row" style={{ gap: 8 }}>
          {instructorModeUnlocked && (
            <button
              type="button"
              className="cb-btn cb-btn-sm"
              onClick={() => navigate('m01-studio')}
            >
              <Sliders size={13} /> Instructor Studio
            </button>
          )}
          <button
            type="button"
            className="cb-btn cb-btn-sm cb-btn-ghost"
            onClick={() => navigate('home')}
          >
            Back to Academy Home
          </button>
        </div>
      </div>

      {/* Tablet / Mobile Panel Switcher */}
      <div className="cb-m01-mobile-tabs">
        <button
          type="button"
          className={`cb-btn cb-btn-sm ${mobilePanel === 'roadmap' ? 'cb-btn-primary' : ''}`}
          onClick={() => setMobilePanel('roadmap')}
        >
          <Layers size={13} /> 1. Roadmap ({pilotCompletion.overallProgressPct}%)
        </button>
        <button
          type="button"
          className={`cb-btn cb-btn-sm ${mobilePanel === 'workspace' ? 'cb-btn-primary' : ''}`}
          onClick={() => setMobilePanel('workspace')}
        >
          <BookOpen size={13} /> 2. Learning Workspace
        </button>
        <button
          type="button"
          className={`cb-btn cb-btn-sm ${mobilePanel === 'instructor' ? 'cb-btn-primary' : ''}`}
          onClick={() => setMobilePanel('instructor')}
        >
          <Headphones size={13} /> 3. Instructor ({pilot.language.toUpperCase()})
        </button>
      </div>

      {/* THREE-PANEL LEARNING INTERFACE */}
      <div className="cb-m01-workspace">
        {/* LEFT PANEL — Learning Roadmap */}
        <aside
          className={`cb-m01-panel cb-m01-left ${
            mobilePanel !== 'roadmap' ? 'cb-m01-panel-hidden-mobile' : ''
          }`}
          aria-label="Learning roadmap"
        >
          <div className="cb-stack">
            {/* Guided Mode vs Explore Mode Selector */}
            <div>
              <div
                style={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: 'var(--text-muted)',
                  marginBottom: 5,
                }}
              >
                Learning Mode
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 5,
                  background: '#f1f5f9',
                  padding: 3,
                  borderRadius: 8,
                }}
              >
                <button
                  type="button"
                  className={`cb-btn cb-btn-sm ${
                    pilot.learningMode === 'guided' ? 'cb-btn-primary' : 'cb-btn-ghost'
                  }`}
                  onClick={() =>
                    updateModule01Pilot((prev) => ({ ...prev, learningMode: 'guided' }))
                  }
                >
                  <Play size={12} /> Guided
                </button>
                <button
                  type="button"
                  className={`cb-btn cb-btn-sm ${
                    pilot.learningMode === 'explore' ? 'cb-btn-primary' : 'cb-btn-ghost'
                  }`}
                  onClick={() =>
                    updateModule01Pilot((prev) => ({ ...prev, learningMode: 'explore' }))
                  }
                >
                  <Compass size={12} /> Explore
                </button>
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                {pilot.learningMode === 'guided'
                  ? 'Guided: Instructor leads scene-by-scene with pause-and-interact milestones.'
                  : 'Explore: Jump freely to any scene, inspect components, and repeat experiments.'}
              </div>
            </div>

            {/* Pilot Lesson Progress */}
            <div style={{ background: '#f8fbff', border: '1px solid var(--border-light)', borderRadius: 8, padding: 9 }}>
              <div className="cb-between" style={{ marginBottom: 4 }}>
                <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--navy-900)' }}>
                  Pilot Lesson Progress
                </span>
                <strong style={{ fontSize: 12, color: 'var(--blue-600)' }}>
                  {pilotCompletion.overallProgressPct}%
                </strong>
              </div>
              <div className="cb-progress-track">
                <div
                  className={`cb-progress-fill ${pilotCompletion.lessonCompleted ? 'green' : ''}`}
                  style={{ width: `${pilotCompletion.overallProgressPct}%` }}
                />
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                {pilotCompletion.criteria.filter((c) => c.met).length}/5 completion criteria met
              </div>
            </div>

            {/* 8-Scene Pilot Navigator */}
            <div>
              <div
                style={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: 'var(--text-muted)',
                  marginBottom: 5,
                }}
              >
                Lesson Scenes (1–8)
              </div>
              <div className="cb-stack-sm" style={{ gap: 3 }}>
                {orderedSceneIds.map((sId, idx) => {
                  const cfg = studio.scenes[sId];
                  const active = !selectedPlannedTopic && activeSceneId === sId;
                  const met = isSceneInteractionMet(sId);
                  const visited = pilot.visitedScenes.includes(sId);
                  return (
                    <button
                      key={sId}
                      type="button"
                      className={`cb-scene-step-btn ${active ? 'active' : ''}`}
                      onClick={() => goToScene(sId)}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                        {met ? (
                          <CheckCircle2 size={14} color="#059669" style={{ flexShrink: 0 }} />
                        ) : (
                          <span
                            style={{
                              width: 16,
                              height: 16,
                              borderRadius: '50%',
                              fontSize: 10,
                              fontWeight: 700,
                              display: 'grid',
                              placeItems: 'center',
                              flexShrink: 0,
                              background: active
                                ? '#1d4ed8'
                                : visited
                                ? '#dbeafe'
                                : '#e2e8f0',
                              color: active ? '#ffffff' : '#1e3a8a',
                            }}
                          >
                            {idx + 1}
                          </span>
                        )}
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {cfg.shortLabel.replace(/^\d+\.\s*/, '')}
                        </span>
                      </span>
                      <span
                        style={{
                          fontSize: 9.5,
                          fontWeight: 700,
                          color: met ? '#047857' : 'var(--text-muted)',
                        }}
                      >
                        {met ? 'Done' : visited ? 'Seen' : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Official Module 01 Syllabus Hierarchy (Sections 01–06) */}
            <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: 10 }}>
              <div
                style={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: 'var(--text-muted)',
                  marginBottom: 6,
                }}
              >
                Official CEH v13 Module 01 Syllabus
              </div>
              <div className="cb-stack-sm" style={{ gap: 5 }}>
                {OFFICIAL_M01_SYLLABUS.map((section) => {
                  const open = expandedSections.includes(section.id);
                  return (
                    <div key={section.id}>
                      <button
                        type="button"
                        className="cb-syllabus-section-btn"
                        onClick={() => toggleSection(section.id)}
                      >
                        <span>
                          {section.code} — {section.title}
                        </span>
                        {open ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                      </button>

                      {open && (
                        <div style={{ paddingLeft: 6, marginTop: 4 }} className="cb-stack-sm">
                          {section.topics.map((topic) => (
                            <div key={topic.id}>
                              <button
                                type="button"
                                className={`cb-syllabus-topic-btn ${
                                  topic.status === 'active_pilot' ? 'active-pilot' : ''
                                }`}
                                onClick={() => {
                                  if (topic.status === 'active_pilot') {
                                    setSelectedPlannedTopic(null);
                                  } else {
                                    setSelectedPlannedTopic({
                                      sectionTitle: `${section.code} — ${section.title}`,
                                      topic,
                                    });
                                    setMobilePanel('workspace');
                                  }
                                }}
                              >
                                <span style={{ lineHeight: 1.3 }}>{topic.title}</span>
                                {topic.status === 'active_pilot' ? (
                                  <span className="cb-badge cb-badge-blue" style={{ fontSize: 9.5 }}>
                                    PILOT
                                  </span>
                                ) : (
                                  <span
                                    className="cb-badge cb-badge-navy"
                                    style={{ fontSize: 9.5, opacity: 0.8 }}
                                  >
                                    <Lock size={9} /> Planned
                                  </span>
                                )}
                              </button>

                              {/* Official Child Sub-Topics */}
                              {topic.children && (
                                <div style={{ paddingLeft: 12, marginTop: 2 }}>
                                  {topic.children.map((ch) => (
                                    <button
                                      key={ch.id}
                                      type="button"
                                      className="cb-syllabus-topic-btn"
                                      style={{ fontSize: 11 }}
                                      onClick={() => {
                                        setSelectedPlannedTopic({
                                          sectionTitle: `${section.code} — ${section.title}`,
                                          topic: ch,
                                        });
                                        setMobilePanel('workspace');
                                      }}
                                    >
                                      <span>↳ {ch.title}</span>
                                      <span style={{ fontSize: 9.5, color: 'var(--text-muted)' }}>
                                        Planned
                                      </span>
                                    </button>
                                  ))}
                                </div>
                              )}

                              {/* Supplemental CyberBodha Activities clearly tagged */}
                              {topic.supplementalActivities && (
                                <div
                                  style={{
                                    paddingLeft: 10,
                                    marginTop: 4,
                                    borderLeft: '2px solid #bae6fd',
                                    marginLeft: 6,
                                  }}
                                >
                                  <div
                                    style={{
                                      fontSize: 9.5,
                                      fontWeight: 700,
                                      color: '#0369a1',
                                      marginBottom: 2,
                                    }}
                                  >
                                    SUPPLEMENTAL LEARNING CONTENT
                                  </div>
                                  {topic.supplementalActivities.map((act) => (
                                    <button
                                      key={act.id}
                                      type="button"
                                      className="cb-syllabus-topic-btn"
                                      style={{ fontSize: 11, color: '#0369a1' }}
                                      onClick={() => goToScene(act.sceneId)}
                                    >
                                      <span>• {act.title}</span>
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>

        {/* CENTRE PANEL — Main Learning Workspace (Largest Priority) */}
        <section
          className={`cb-m01-panel cb-m01-center ${
            mobilePanel !== 'workspace' ? 'cb-m01-panel-hidden-mobile' : ''
          }`}
          aria-label="Main learning workspace"
        >
          {selectedPlannedTopic ? (
            <div className="cb-stack cb-m01-scene-enter">
              <div className="cb-card-amber">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <Lock size={17} color="#b45309" />
                  <strong style={{ fontSize: 15, color: '#92400e' }}>
                    Planned Syllabus Topic — Not Yet Built
                  </strong>
                </div>
                <div style={{ fontSize: 13.5, color: '#78350f', marginBottom: 8 }}>
                  <strong>{selectedPlannedTopic.sectionTitle}</strong> →{' '}
                  <strong>{selectedPlannedTopic.topic.title}</strong>
                </div>
                <p style={{ margin: '0 0 12px', fontSize: 13, color: '#78350f' }}>
                  This official EC-Council CEH v13 Module 01 topic is preserved verbatim in the
                  syllabus hierarchy and scheduled for upcoming expansion once the{' '}
                  <strong>Elements of Information Security</strong> pilot is validated. It is
                  honestly marked <strong>Planned / Locked</strong> and never presented as complete.
                </p>
                <button
                  type="button"
                  className="cb-btn cb-btn-primary"
                  onClick={() => setSelectedPlannedTopic(null)}
                >
                  Return to Active Pilot: Elements of Information Security
                </button>
              </div>
            </div>
          ) : (
            <div className="cb-stack">
              {/* Scene Top Bar */}
              <div
                className="cb-between"
                style={{
                  paddingBottom: 10,
                  borderBottom: '1px solid var(--border-light)',
                }}
              >
                <div>
                  <div className="cb-row" style={{ gap: 6, marginBottom: 4 }}>
                    <span className="cb-badge cb-badge-navy">
                      Scene {activeSceneIdx + 1} of {orderedSceneIds.length}
                    </span>
                    <span className={`cb-truth-chip ${truthClass}`}>
                      <Sparkles size={11} /> Activity Type: {activeSceneConfig.truthLevel}
                    </span>
                    <span className="cb-badge cb-badge-blue">
                      Mode: {pilot.learningMode === 'guided' ? 'Guided' : 'Explore'}
                    </span>
                  </div>
                  <h2 style={{ margin: 0, fontSize: 18, color: 'var(--navy-950)' }}>
                    {activeSceneConfig.title[pilot.language]}
                  </h2>
                </div>
              </div>

              {/* Active Scene Body */}
              {activeSceneId === 'scene-1-scenario' && (
                <Scene1OrganizationMap
                  org={org}
                  selectedPreset={studio.selectedOrgPreset}
                  onSelectPreset={(preset) =>
                    updateModule01Pilot((prev) => ({
                      ...prev,
                      studio: { ...prev.studio, selectedOrgPreset: preset },
                    }))
                  }
                  language={pilot.language}
                  inspectedNodes={pilot.scene1InspectedNodes}
                  onInspectNode={(nodeId) =>
                    updateModule01Pilot((prev) => ({
                      ...prev,
                      scene1InspectedNodes: prev.scene1InspectedNodes.includes(nodeId)
                        ? prev.scene1InspectedNodes
                        : [...prev.scene1InspectedNodes, nodeId],
                    }))
                  }
                />
              )}

              {activeSceneId === 'scene-2-incidents' && (
                <Scene2Incidents
                  org={org}
                  language={pilot.language}
                  inspectedIncidents={pilot.scene2InspectedIncidents}
                  initialIncident={scene2FocusIncident}
                  onInspectIncident={(pillar) =>
                    updateModule01Pilot((prev) => ({
                      ...prev,
                      scene2InspectedIncidents: prev.scene2InspectedIncidents.includes(pillar)
                        ? prev.scene2InspectedIncidents
                        : [...prev.scene2InspectedIncidents, pillar],
                    }))
                  }
                />
              )}

              {activeSceneId === 'scene-3-cia-triad' && (
                <Scene3CiaTriad
                  org={org}
                  language={pilot.language}
                  inspectedPillars={pilot.scene3InspectedPillars}
                  onInspectPillar={(pillar) =>
                    updateModule01Pilot((prev) => ({
                      ...prev,
                      scene3InspectedPillars: prev.scene3InspectedPillars.includes(pillar)
                        ? prev.scene3InspectedPillars
                        : [...prev.scene3InspectedPillars, pillar],
                    }))
                  }
                  onJumpToIncident={(pillar) => {
                    setScene2FocusIncident(pillar);
                    goToScene('scene-2-incidents');
                  }}
                  onEscalateToSocLab={(pillar) => {
                    const missionMap: Record<CiaPillar, string> = {
                      confidentiality: 'mission-conf-guest',
                      integrity: 'mission-int-tamper',
                      availability: 'mission-avail-flood',
                    };
                    setScene5FocusMissionId(missionMap[pillar]);
                    goToScene('scene-5-simulator');
                  }}
                />
              )}

              {activeSceneId === 'scene-4-classify' && (
                <Scene4Classification
                  language={pilot.language}
                  results={pilot.scene4Classification}
                  onSubmitClassification={(itemId, selected, correct) =>
                    updateModule01Pilot((prev) => ({
                      ...prev,
                      scene4Classification: {
                        ...prev.scene4Classification,
                        [itemId]: {
                          selected,
                          correct,
                          attempts: (prev.scene4Classification[itemId]?.attempts || 0) + 1,
                        },
                      },
                    }))
                  }
                  onRetryItem={(itemId) =>
                    updateModule01Pilot((prev) => {
                      const next = { ...prev.scene4Classification };
                      delete next[itemId];
                      return { ...prev, scene4Classification: next };
                    })
                  }
                />
              )}

              {activeSceneId === 'scene-5-simulator' && (
                <Scene5Simulator
                  sim={pilot.simulator}
                  initialMissionId={scene5FocusMissionId}
                  onUpdateSim={(updater) =>
                    updateModule01Pilot((prev) => ({
                      ...prev,
                      simulator: updater(prev.simulator),
                    }))
                  }
                />
              )}

              {activeSceneId === 'scene-6-troubleshoot' && (
                <Scene6Troubleshooting
                  language={pilot.language}
                  progressMap={pilot.troubleshooting}
                  sceneAudioAsset={scene6AudioAsset}
                  onUpdateChallenge={(challengeId, updater) =>
                    updateModule01Pilot((prev) => {
                      const existing = prev.troubleshooting[challengeId] || {
                        challengeId,
                        solved: false,
                        attempts: 0,
                        selectedActionId: null,
                        hintTierRevealed: 0,
                      };
                      return {
                        ...prev,
                        troubleshooting: {
                          ...prev.troubleshooting,
                          [challengeId]: updater(existing),
                        },
                      };
                    })
                  }
                  onRequestInstructorAudio={() => {
                    setAudioPlaySignal((n) => n + 1);
                    setMobilePanel('instructor');
                  }}
                />
              )}

              {activeSceneId === 'scene-7-interview' && (
                <Scene7InterviewPrep
                  language={pilot.language}
                  practicedIds={pilot.interviewPracticedIds}
                  onTogglePracticed={(id) =>
                    updateModule01Pilot((prev) => ({
                      ...prev,
                      interviewPracticedIds: prev.interviewPracticedIds.includes(id)
                        ? prev.interviewPracticedIds.filter((x) => x !== id)
                        : [...prev.interviewPracticedIds, id],
                    }))
                  }
                />
              )}

              {activeSceneId === 'scene-8-assessment' && (
                <Scene8Assessment
                  questions={studio.quizQuestions}
                  passMarkPct={studio.passMarkPct || 80}
                  language={pilot.language}
                  answers={pilot.assessmentAnswers}
                  submitted={pilot.assessmentSubmitted}
                  attempts={pilot.assessmentAttempts}
                  completion={pilotCompletion}
                  onSelectAnswer={(qId, optIdx) =>
                    updateModule01Pilot((prev) => ({
                      ...prev,
                      assessmentAnswers: { ...prev.assessmentAnswers, [qId]: optIdx },
                    }))
                  }
                  onSubmitAssessment={() =>
                    updateModule01Pilot((prev) => {
                      const qs = prev.studio.quizQuestions;
                      const correctCount = qs.filter(
                        (q) => prev.assessmentAnswers[q.id] === q.correctIndex
                      ).length;
                      const scorePct =
                        qs.length > 0 ? Math.round((correctCount / qs.length) * 100) : 0;
                      const passed = scorePct >= (prev.studio.passMarkPct || 80);
                      const attempt = {
                        attemptNumber: prev.assessmentAttempts.length + 1,
                        submittedAt: new Date().toISOString(),
                        scorePct,
                        correctCount,
                        totalCount: qs.length,
                        passed,
                      };
                      return {
                        ...prev,
                        assessmentSubmitted: true,
                        assessmentAttempts: [attempt, ...prev.assessmentAttempts],
                        bestAssessmentScorePct: Math.max(prev.bestAssessmentScorePct, scorePct),
                      };
                    })
                  }
                  onRetryAssessment={() =>
                    updateModule01Pilot((prev) => ({
                      ...prev,
                      assessmentAnswers: {},
                      assessmentSubmitted: false,
                    }))
                  }
                  onJumpToScene={goToScene}
                />
              )}

              {/* Scene Navigation Footer */}
              <div
                className="cb-between"
                style={{
                  marginTop: 8,
                  paddingTop: 12,
                  borderTop: '1px solid var(--border-light)',
                }}
              >
                <button
                  type="button"
                  className="cb-btn"
                  disabled={activeSceneIdx <= 0}
                  onClick={() => goToScene(orderedSceneIds[activeSceneIdx - 1])}
                >
                  <ArrowLeft size={14} /> Previous Scene
                </button>

                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {pilot.learningMode === 'guided' && !currentSceneDone
                    ? 'Complete the interaction above (or switch to Explore Mode anytime).'
                    : currentSceneDone
                    ? 'Scene interaction milestone achieved!'
                    : 'Explore Mode active — navigate freely.'}
                </div>

                {activeSceneIdx < orderedSceneIds.length - 1 ? (
                  <button
                    type="button"
                    className={`cb-btn ${
                      currentSceneDone || pilot.learningMode === 'explore'
                        ? 'cb-btn-blue'
                        : 'cb-btn-primary'
                    }`}
                    onClick={() => goToScene(orderedSceneIds[activeSceneIdx + 1])}
                  >
                    Next Scene: {studio.scenes[orderedSceneIds[activeSceneIdx + 1]].shortLabel}{' '}
                    <ArrowRight size={14} />
                  </button>
                ) : (
                  <span className="cb-badge cb-badge-green">Final Scene Reached</span>
                )}
              </div>
            </div>
          )}
        </section>

        {/* RIGHT PANEL — Instructor Experience */}
        <aside
          className={`cb-m01-panel cb-m01-right ${
            mobilePanel !== 'instructor' ? 'cb-m01-panel-hidden-mobile' : ''
          }`}
          aria-label="Instructor experience"
        >
          <InstructorAudioPanel
            sceneConfig={activeSceneConfig}
            language={pilot.language}
            learningMode={pilot.learningMode}
            audioAsset={activeAudioAsset}
            sceneInteractionComplete={currentSceneDone}
            externalPlaySignal={audioPlaySignal}
            instructorModeUnlocked={instructorModeUnlocked}
            onChangeLanguage={(lang) =>
              updateModule01Pilot((prev) => ({ ...prev, language: lang }))
            }
            onOpenInstructorStudio={() => navigate('m01-studio')}
          />
        </aside>
      </div>
    </div>
  );
};
