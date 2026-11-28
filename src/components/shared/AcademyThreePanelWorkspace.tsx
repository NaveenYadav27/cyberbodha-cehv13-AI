import React, { useState } from 'react';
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
  Sparkles,
} from 'lucide-react';
import {
  CYBERBODHA_LEARNING_JOURNEY,
  FrameworkLanguage,
  FrameworkLearningMode,
  FrameworkPlannedSelection,
  FrameworkProgressSummary,
  FrameworkRightPanelContext,
  FrameworkSceneNavItem,
  FrameworkSubtopicNode,
  FrameworkSyllabusSection,
} from '../../types/academyFramework';
import { InstructorAudioPanel } from '../m01/InstructorAudioPanel';

export interface AcademyThreePanelWorkspaceProps {
  /* Header */
  headerBadges: React.ReactNode;
  moduleTitle: string;
  verifiedCompleteLabel?: string;
  headerActions?: React.ReactNode;

  /* Mode & Language */
  language: FrameworkLanguage;
  learningMode: FrameworkLearningMode;
  onChangeLanguage: (lang: FrameworkLanguage) => void;
  onChangeLearningMode: (mode: FrameworkLearningMode) => void;

  /* Progress & Scenes */
  progress: FrameworkProgressSummary;
  scenes: FrameworkSceneNavItem[];
  activeSceneId: string;
  onSelectScene: (sceneId: string) => void;

  /* Syllabus Tree (Sections -> Subtopics) */
  syllabusHeading: string;
  syllabusSections: FrameworkSyllabusSection[];
  defaultExpandedSectionIds: string[];
  activeSubtopicId?: string;
  selectedPlannedTopic: FrameworkPlannedSelection | null;
  onSelectSyllabusTopic: (section: FrameworkSyllabusSection, topic: FrameworkSubtopicNode) => void;
  onSelectSupplementalActivity?: (sceneId: string, subtopicId?: string) => void;
  onReturnFromPlannedTopic: () => void;
  plannedTopicReturnLabel: string;
  plannedTopicFallbackMessage: string;

  /* Right Panel Context */
  rightPanelContext: FrameworkRightPanelContext;
  externalPlaySignal: number;
  instructorModeUnlocked: boolean;
  onOpenInstructorStudio?: () => void;

  /* Optional Active Subtopic Pill & Mobile Panel Control */
  activeSubtopicPill?: string;
  mobilePanel?: 'roadmap' | 'workspace' | 'instructor';
  onChangeMobilePanel?: (panel: 'roadmap' | 'workspace' | 'instructor') => void;

  /* Main Scene Canvas */
  children: React.ReactNode;
}

export const AcademyThreePanelWorkspace: React.FC<AcademyThreePanelWorkspaceProps> = ({
  headerBadges,
  moduleTitle,
  verifiedCompleteLabel,
  headerActions,
  language,
  learningMode,
  onChangeLanguage,
  onChangeLearningMode,
  progress,
  scenes,
  activeSceneId,
  onSelectScene,
  syllabusHeading,
  syllabusSections,
  defaultExpandedSectionIds,
  activeSubtopicId,
  selectedPlannedTopic,
  onSelectSyllabusTopic,
  onSelectSupplementalActivity,
  onReturnFromPlannedTopic,
  plannedTopicReturnLabel,
  plannedTopicFallbackMessage,
  rightPanelContext,
  externalPlaySignal,
  instructorModeUnlocked,
  onOpenInstructorStudio,
  activeSubtopicPill,
  mobilePanel: controlledMobilePanel,
  onChangeMobilePanel,
  children,
}) => {
  const [internalMobilePanel, setInternalMobilePanel] = useState<'roadmap' | 'workspace' | 'instructor'>('workspace');
  const [expandedSections, setExpandedSections] = useState<string[]>(defaultExpandedSectionIds);

  const mobilePanel = controlledMobilePanel ?? internalMobilePanel;
  const setMobilePanel = (next: 'roadmap' | 'workspace' | 'instructor') => {
    if (onChangeMobilePanel) onChangeMobilePanel(next);
    else setInternalMobilePanel(next);
  };

  const activeIdx = Math.max(0, scenes.findIndex((s) => s.id === activeSceneId));
  const activeScene = scenes[activeIdx] || scenes[0];

  const toggleSection = (secId: string) => {
    setExpandedSections((prev) =>
      prev.includes(secId) ? prev.filter((id) => id !== secId) : [...prev, secId]
    );
  };

  const truthClass =
    activeScene.truthLevel === 'Conceptual'
      ? 'cb-truth-conceptual'
      : activeScene.truthLevel === 'Simulated'
      ? 'cb-truth-simulated'
      : 'cb-truth-real';

  const handleSceneNav = (sceneId: string) => {
    onSelectScene(sceneId);
    setMobilePanel('workspace');
  };

  return (
    <div>
      {/* Unified Academy Header Strip */}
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
            {headerBadges}
            {progress.completed && verifiedCompleteLabel && (
              <span className="cb-badge cb-badge-green">
                <Award size={12} /> {verifiedCompleteLabel}
              </span>
            )}
          </div>
          <h1 style={{ margin: '4px 0 0', fontSize: 19, fontWeight: 800, color: 'var(--navy-950)' }}>
            {moduleTitle}
          </h1>
        </div>

        {headerActions && (
          <div className="cb-row" style={{ gap: 8 }}>
            {headerActions}
          </div>
        )}
      </div>

      {/* Tablet / Mobile Panel Switcher */}
      <div className="cb-m01-mobile-tabs">
        <button
          type="button"
          className={`cb-btn cb-btn-sm ${mobilePanel === 'roadmap' ? 'cb-btn-primary' : ''}`}
          onClick={() => setMobilePanel('roadmap')}
        >
          <Layers size={13} /> 1. Roadmap ({progress.overallProgressPct}%)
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
          <Headphones size={13} /> 3. Instructor ({language.toUpperCase()})
        </button>
      </div>

      {/* UNIFIED THREE-PANEL LEARNING INTERFACE */}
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
                    learningMode === 'guided' ? 'cb-btn-primary' : 'cb-btn-ghost'
                  }`}
                  onClick={() => onChangeLearningMode('guided')}
                >
                  <Play size={12} /> Guided
                </button>
                <button
                  type="button"
                  className={`cb-btn cb-btn-sm ${
                    learningMode === 'explore' ? 'cb-btn-primary' : 'cb-btn-ghost'
                  }`}
                  onClick={() => onChangeLearningMode('explore')}
                >
                  <Compass size={12} /> Explore
                </button>
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                {learningMode === 'guided'
                  ? 'Guided: Instructor leads scene-by-scene with pause-and-interact milestones.'
                  : 'Explore: Jump freely to any subtopic or scene and repeat practicals anytime.'}
              </div>
            </div>

            {/* Module / Topic Progress */}
            <div style={{ background: '#f8fbff', border: '1px solid var(--border-light)', borderRadius: 8, padding: 9 }}>
              <div className="cb-between" style={{ marginBottom: 4 }}>
                <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--navy-900)' }}>
                  {progress.label}
                </span>
                <strong style={{ fontSize: 12, color: 'var(--blue-600)' }}>
                  {progress.overallProgressPct}%
                </strong>
              </div>
              <div className="cb-progress-track">
                <div
                  className={`cb-progress-fill ${progress.completed ? 'green' : ''}`}
                  style={{ width: `${progress.overallProgressPct}%` }}
                />
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                {progress.subtitle}
              </div>
            </div>

            {/* 8-Scene Progression */}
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
                Lesson Scenes (1–{scenes.length})
              </div>
              <div className="cb-stack-sm" style={{ gap: 3 }}>
                {scenes.map((s, idx) => {
                  const active = !selectedPlannedTopic && activeSceneId === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      className={`cb-scene-step-btn ${active ? 'active' : ''}`}
                      onClick={() => handleSceneNav(s.id)}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                        {s.done ? (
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
                                : s.visited
                                ? '#dbeafe'
                                : '#e2e8f0',
                              color: active ? '#ffffff' : '#1e3a8a',
                            }}
                          >
                            {idx + 1}
                          </span>
                        )}
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {s.shortLabel.replace(/^\d+\.\s*/, '')}
                        </span>
                      </span>
                      <span
                        style={{
                          fontSize: 9.5,
                          fontWeight: 700,
                          color: s.done ? '#047857' : 'var(--text-muted)',
                        }}
                      >
                        {s.done ? 'Done' : s.visited ? 'Seen' : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Official Syllabus Hierarchy (Sections -> Subtopics) */}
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
                {syllabusHeading}
              </div>
              <div className="cb-stack-sm" style={{ gap: 5 }}>
                {syllabusSections.map((section) => {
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
                          {section.topics.map((topic) => {
                            const isCurrentSub = Boolean(activeSubtopicId && activeSubtopicId === topic.id);
                            return (
                              <div key={topic.id}>
                                <button
                                  type="button"
                                  className={`cb-syllabus-topic-btn ${
                                    isCurrentSub || topic.status === 'active' ? 'active-pilot' : ''
                                  }`}
                                  style={
                                    isCurrentSub
                                      ? {
                                          borderColor: '#1d4ed8',
                                          background: '#dbeafe',
                                          fontWeight: 700,
                                        }
                                      : undefined
                                  }
                                  onClick={() => {
                                    onSelectSyllabusTopic(section, topic);
                                    setMobilePanel('workspace');
                                  }}
                                >
                                  <span style={{ lineHeight: 1.3, display: 'flex', alignItems: 'center', gap: 5 }}>
                                    {topic.completed && (
                                      <CheckCircle2 size={12} color="#059669" style={{ flexShrink: 0 }} />
                                    )}
                                    <span>{topic.title}</span>
                                  </span>
                                  {topic.status === 'active' ? (
                                    <span className="cb-badge cb-badge-blue" style={{ fontSize: 9.5 }}>
                                      {topic.badgeLabel || 'ACTIVE'}
                                    </span>
                                  ) : topic.status === 'legacy_lab' ? (
                                    <span className="cb-badge cb-badge-supp" style={{ fontSize: 9.5 }}>
                                      {topic.badgeLabel || 'Lab ↗'}
                                    </span>
                                  ) : (
                                    <span
                                      className="cb-badge cb-badge-navy"
                                      style={{ fontSize: 9.5, opacity: 0.8 }}
                                    >
                                      <Lock size={9} /> {topic.badgeLabel || 'Planned'}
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
                                          onSelectSyllabusTopic(section, ch);
                                          setMobilePanel('workspace');
                                        }}
                                      >
                                        <span>↳ {ch.title}</span>
                                        <span style={{ fontSize: 9.5, color: 'var(--text-muted)' }}>
                                          {ch.badgeLabel || (ch.status === 'planned' ? 'Planned' : 'Active')}
                                        </span>
                                      </button>
                                    ))}
                                  </div>
                                )}

                                {/* Supplemental CyberBodha Activities */}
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
                                        onClick={() => {
                                          if (onSelectSupplementalActivity) {
                                            onSelectSupplementalActivity(act.sceneId, act.subtopicId);
                                          } else {
                                            handleSceneNav(act.sceneId);
                                          }
                                          setMobilePanel('workspace');
                                        }}
                                      >
                                        <span>• {act.title}</span>
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>

        {/* CENTRE PANEL — Main Learning Workspace */}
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
                  <strong>{selectedPlannedTopic.topicTitle}</strong>
                </div>
                <p style={{ margin: '0 0 12px', fontSize: 13, color: '#78350f' }}>
                  {selectedPlannedTopic.description || plannedTopicFallbackMessage}
                </p>
                <button
                  type="button"
                  className="cb-btn cb-btn-primary"
                  onClick={onReturnFromPlannedTopic}
                >
                  {plannedTopicReturnLabel}
                </button>
              </div>
            </div>
          ) : (
            <div className="cb-stack">
              {/* Scene Top Bar + 9-Stage Journey Strip */}
              <div
                style={{
                  paddingBottom: 10,
                  borderBottom: '1px solid var(--border-light)',
                }}
              >
                <div className="cb-row" style={{ gap: 6, marginBottom: 4 }}>
                  <span className="cb-badge cb-badge-navy">
                    Scene {activeIdx + 1} of {scenes.length}
                  </span>
                  <span className={`cb-truth-chip ${truthClass}`}>
                    <Sparkles size={11} /> Activity Type: {activeScene.truthLevel}
                  </span>
                  <span className="cb-badge cb-badge-blue">
                    Mode: {learningMode === 'guided' ? 'Guided' : 'Explore'}
                  </span>
                  {activeSubtopicPill && (
                    <span className="cb-badge cb-badge-green">
                      Subtopic: {activeSubtopicPill}
                    </span>
                  )}
                </div>
                <h2 style={{ margin: 0, fontSize: 18, color: 'var(--navy-950)' }}>
                  {activeScene.title[language]}
                </h2>

                {/* Compact CyberBodha 9-Stage Learning Journey Indicator */}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 4,
                    marginTop: 8,
                    alignItems: 'center',
                  }}
                  aria-label="CyberBodha 9-Stage Learning Journey"
                >
                  {CYBERBODHA_LEARNING_JOURNEY.map((st) => {
                    const isLit = activeScene.journeyStages.includes(st.id);
                    return (
                      <span
                        key={st.id}
                        style={{
                          fontSize: 10,
                          fontWeight: isLit ? 700 : 600,
                          padding: '2px 7px',
                          borderRadius: 999,
                          background: isLit ? '#dbeafe' : '#f8fafc',
                          color: isLit ? '#1e40af' : '#94a3b8',
                          border: isLit ? '1px solid #93c5fd' : '1px solid #e2e8f0',
                        }}
                      >
                        {st.order}. {st.label}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Active Scene Body */}
              {children}

              {/* Unified Scene Navigation Footer */}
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
                  disabled={activeIdx <= 0}
                  onClick={() => handleSceneNav(scenes[activeIdx - 1].id)}
                >
                  <ArrowLeft size={14} /> Previous Scene
                </button>

                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {learningMode === 'guided' && !activeScene.done
                    ? 'Complete the interaction above (or switch to Explore Mode anytime).'
                    : activeScene.done
                    ? 'Scene interaction milestone achieved!'
                    : 'Explore Mode active — navigate freely.'}
                </div>

                {activeIdx < scenes.length - 1 ? (
                  <button
                    type="button"
                    className={`cb-btn ${
                      activeScene.done || learningMode === 'explore'
                        ? 'cb-btn-blue'
                        : 'cb-btn-primary'
                    }`}
                    onClick={() => handleSceneNav(scenes[activeIdx + 1].id)}
                  >
                    Next Scene: {scenes[activeIdx + 1].shortLabel} <ArrowRight size={14} />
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
            sceneConfig={rightPanelContext}
            language={language}
            learningMode={learningMode}
            audioAsset={rightPanelContext.audioAsset}
            sceneInteractionComplete={activeScene.done}
            externalPlaySignal={externalPlaySignal}
            instructorModeUnlocked={instructorModeUnlocked}
            onChangeLanguage={onChangeLanguage}
            onOpenInstructorStudio={onOpenInstructorStudio}
          />
        </aside>
      </div>
    </div>
  );
};
