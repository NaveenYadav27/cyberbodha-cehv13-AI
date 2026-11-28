import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Compass,
  Eye,
  FileSpreadsheet,
  Headphones,
  HelpCircle,
  Layers,
  Lock,
  MessageSquare,
  Play,
  RotateCcw,
  Send,
  Shield,
  ShieldAlert,
  Sparkles,
  Wrench,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LABS_CATALOG } from '../data/labsData';
import {
  ATLAS_SURFACE_NODES,
  M02_OFFICIAL_ROADMAP,
  M02_SCENE4_CLASSIFY_ITEMS,
  M02_SCENE6_TROUBLESHOOT_ITEMS,
  M02_SCENE7_INTERVIEW_ITEMS,
  M02_SCENE8_QUIZ_ITEMS,
  M02_VISUAL_SCENES,
  M02_VISUAL_SCENE_ORDER,
  M02OfficialRoadmapSection,
  SEARCH_ENGINE_MECHANISMS,
} from '../data/module02VisualData';
import { M02VisualSceneId, ScopeClassChoice } from '../types/module02Visual';
import { InstructorAudioPanel } from '../components/m01/InstructorAudioPanel';
import { Section01ScopeGateVisual } from '../components/labs/Section01ScopeGateVisual';
import { Lab01SearchIntel } from '../components/labs/LabsPart1';

export const Module02VisualView: React.FC = () => {
  const {
    state,
    m02VisualCompletion,
    instructorModeUnlocked,
    updateModule02Visual,
    updateLabProgress,
    navigate,
  } = useApp();

  const m02 = state.module02Visual;
  const lang = m02.language;
  const activeSceneId = m02.activeSceneId;
  const activeIdx = M02_VISUAL_SCENE_ORDER.indexOf(activeSceneId);
  const sceneCfg = M02_VISUAL_SCENES[activeSceneId];

  const [mobilePanel, setMobilePanel] = useState<'roadmap' | 'workspace' | 'instructor'>('workspace');
  const [selectedPlannedSec, setSelectedPlannedSec] = useState<M02OfficialRoadmapSection | null>(null);

  // Scene 1 local focus
  const [selectedAssetId, setSelectedAssetId] = useState<string>(ATLAS_SURFACE_NODES[0].id);
  // Scene 3 local focus
  const [selectedEngineId, setSelectedEngineId] = useState<string>(SEARCH_ENGINE_MECHANISMS[0].id);
  // Scene 4 pending picks
  const [pendingCls, setPendingCls] = useState<Record<string, ScopeClassChoice>>({});
  // Scene 5 capture toast
  const [captureBanner, setCaptureBanner] = useState<string | null>(null);
  // Scene 6 local focus
  const [activeTsId, setActiveTsId] = useState<string>(M02_SCENE6_TROUBLESHOOT_ITEMS[0].id);
  const [tsDraft, setTsDraft] = useState<string | null>(null);
  const [tsOutcome, setTsOutcome] = useState<{ ok: boolean; text: string } | null>(null);
  // Scene 7 interview filter
  const [intLevel, setIntLevel] = useState<'All' | 'Beginner' | 'Intermediate' | 'Scenario-based'>('All');
  const [revealedIntIds, setRevealedIntIds] = useState<string[]>([]);

  const lab01Def = LABS_CATALOG[0];
  const lab01Prog = state.labProgress['lab-01'];
  const lab01Steps = lab01Prog?.completedSteps || [];

  const markLab01Step = (stepId: string) => {
    updateLabProgress('lab-01', (prev) => {
      const nextSteps = prev.completedSteps.includes(stepId)
        ? prev.completedSteps
        : [...prev.completedSteps, stepId];
      const allDone = lab01Def.requiredSteps.every((rs) => nextSteps.includes(rs.id));
      const score = Math.round((nextSteps.length / lab01Def.requiredSteps.length) * 100);
      return {
        ...prev,
        completedSteps: nextSteps,
        actionsCount: prev.actionsCount + 1,
        score,
        completed: allDone || prev.completed,
      };
    });
  };

  const handleCaptureBanner = (msg: string) => {
    setCaptureBanner(msg);
    window.setTimeout(() => setCaptureBanner(null), 5000);
  };

  const isSceneDone = (sId: M02VisualSceneId): boolean => {
    switch (sId) {
      case 'm02-scene-1-footprint':
        return m02.scene1InspectedAssets.length >= 3;
      case 'm02-scene-2-scope-gate':
        return m02.visitedScenes.includes('m02-scene-2-scope-gate');
      case 'm02-scene-3-search-mechanics':
        return m02.scene3InspectedEngines.length >= 3;
      case 'm02-scene-4-classify':
        return Object.keys(m02.scene4Classifications).length >= M02_SCENE4_CLASSIFY_ITEMS.length;
      case 'm02-scene-5-search-suite':
        return lab01Steps.length >= 3 && state.evidence.length >= 2;
      case 'm02-scene-6-troubleshoot':
        return Object.values(m02.troubleshooting).filter((t) => t.solved).length >= 2;
      case 'm02-scene-7-interview':
        return m02.interviewPracticedIds.length >= 3;
      case 'm02-scene-8-assessment':
        return m02.bestAssessmentScorePct >= 80;
    }
  };

  const goToScene = (sId: M02VisualSceneId) => {
    setSelectedPlannedSec(null);
    updateModule02Visual((prev) => ({
      ...prev,
      activeSceneId: sId,
      visitedScenes: prev.visitedScenes.includes(sId) ? prev.visitedScenes : [...prev.visitedScenes, sId],
    }));
    setMobilePanel('workspace');
  };

  const truthClass =
    sceneCfg.truthLevel === 'Conceptual'
      ? 'cb-truth-conceptual'
      : sceneCfg.truthLevel === 'Simulated'
      ? 'cb-truth-simulated'
      : 'cb-truth-real';

  const activeAsset = ATLAS_SURFACE_NODES.find((a) => a.id === selectedAssetId) || ATLAS_SURFACE_NODES[0];
  const activeEngine = SEARCH_ENGINE_MECHANISMS.find((e) => e.id === selectedEngineId) || SEARCH_ENGINE_MECHANISMS[0];
  const activeTs = M02_SCENE6_TROUBLESHOOT_ITEMS.find((t) => t.id === activeTsId) || M02_SCENE6_TROUBLESHOOT_ITEMS[0];
  const activeTsProg = m02.troubleshooting[activeTs.id] || {
    challengeId: activeTs.id,
    solved: false,
    attempts: 0,
    selectedActionId: null,
    hintTierRevealed: 0,
  };

  const filteredInterviews =
    intLevel === 'All'
      ? M02_SCENE7_INTERVIEW_ITEMS
      : M02_SCENE7_INTERVIEW_ITEMS.filter((q) => q.level === intLevel);

  const answeredCount = M02_SCENE8_QUIZ_ITEMS.filter((q) => m02.assessmentAnswers[q.id] !== undefined).length;
  const latestAttempt = m02.assessmentAttempts[0];

  return (
    <div>
      {/* Unified Header Strip (Identical Visual Standard to Module 01) */}
      <div
        className="cb-between"
        style={{ marginBottom: 12, paddingBottom: 10, borderBottom: '1px solid var(--border-light)' }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span className="cb-badge cb-badge-official">CEH v13 AI • Module 02 • Sections 01–02</span>
            <span className="cb-badge cb-badge-blue">Unified 3-Panel Standard</span>
            <span className="cb-badge cb-badge-supp">Mission: Atlas Meridian (CB-RECON-01)</span>
            {m02VisualCompletion.completed && (
              <span className="cb-badge cb-badge-green">
                <Award size={12} /> Sections 01–02 Verified Complete
              </span>
            )}
          </div>
          <h1 style={{ margin: '4px 0 0', fontSize: 19, fontWeight: 800, color: 'var(--navy-950)' }}>
            Footprinting Concepts &amp; Search Engine Intelligence
          </h1>
        </div>

        <div className="cb-row" style={{ gap: 8 }}>
          <button type="button" className="cb-btn cb-btn-sm" onClick={() => navigate('portfolio')}>
            <FileSpreadsheet size={13} /> Evidence Portfolio ({state.evidence.length})
          </button>
          <button type="button" className="cb-btn cb-btn-sm cb-btn-ghost" onClick={() => navigate('home')}>
            Academy Home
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
          <Layers size={13} /> 1. Roadmap ({m02VisualCompletion.overallProgressPct}%)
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
          <Headphones size={13} /> 3. Instructor ({lang.toUpperCase()})
        </button>
      </div>

      {/* THREE-PANEL LEARNING INTERFACE (Exact Module 01 Architecture) */}
      <div className="cb-m01-workspace">
        {/* LEFT PANEL — Learning Roadmap */}
        <aside
          className={`cb-m01-panel cb-m01-left ${mobilePanel !== 'roadmap' ? 'cb-m01-panel-hidden-mobile' : ''}`}
          aria-label="Module 02 learning roadmap"
        >
          <div className="cb-stack">
            {/* Guided vs Explore Mode Toggle */}
            <div>
              <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 5 }}>
                Learning Mode
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, background: '#f1f5f9', padding: 3, borderRadius: 8 }}>
                <button
                  type="button"
                  className={`cb-btn cb-btn-sm ${m02.learningMode === 'guided' ? 'cb-btn-primary' : 'cb-btn-ghost'}`}
                  onClick={() => updateModule02Visual((p) => ({ ...p, learningMode: 'guided' }))}
                >
                  <Play size={12} /> Guided
                </button>
                <button
                  type="button"
                  className={`cb-btn cb-btn-sm ${m02.learningMode === 'explore' ? 'cb-btn-primary' : 'cb-btn-ghost'}`}
                  onClick={() => updateModule02Visual((p) => ({ ...p, learningMode: 'explore' }))}
                >
                  <Compass size={12} /> Explore
                </button>
              </div>
            </div>

            {/* Section 01-02 Visual Mastery Progress */}
            <div style={{ background: '#f8fbff', border: '1px solid var(--border-light)', borderRadius: 8, padding: 9 }}>
              <div className="cb-between" style={{ marginBottom: 4 }}>
                <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--navy-900)' }}>
                  M02 Sec 01–02 Progress
                </span>
                <strong style={{ fontSize: 12, color: 'var(--blue-600)' }}>
                  {m02VisualCompletion.overallProgressPct}%
                </strong>
              </div>
              <div className="cb-progress-track">
                <div
                  className={`cb-progress-fill ${m02VisualCompletion.completed ? 'green' : ''}`}
                  style={{ width: `${m02VisualCompletion.overallProgressPct}%` }}
                />
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                {m02VisualCompletion.criteria.filter((c) => c.met).length}/5 mastery criteria • {state.evidence.length} EV logged
              </div>
            </div>

            {/* 8-Scene Progression */}
            <div>
              <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 5 }}>
                Lesson Scenes (1–8)
              </div>
              <div className="cb-stack-sm" style={{ gap: 3 }}>
                {M02_VISUAL_SCENE_ORDER.map((sId, idx) => {
                  const cfg = M02_VISUAL_SCENES[sId];
                  const active = !selectedPlannedSec && activeSceneId === sId;
                  const met = isSceneDone(sId);
                  const visited = m02.visitedScenes.includes(sId);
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
                              background: active ? '#1d4ed8' : visited ? '#dbeafe' : '#e2e8f0',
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
                      <span style={{ fontSize: 9.5, fontWeight: 700, color: met ? '#047857' : 'var(--text-muted)' }}>
                        {met ? 'Done' : visited ? 'Seen' : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Official Module 02 Section 01–11 Roadmap */}
            <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: 10 }}>
              <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 6 }}>
                Module 02 Section Roadmap (01–11)
              </div>
              <div className="cb-stack-sm" style={{ gap: 4 }}>
                {M02_OFFICIAL_ROADMAP.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    className={`cb-syllabus-topic-btn ${sec.status === 'active_aligned' ? 'active-pilot' : ''}`}
                    onClick={() => {
                      if (sec.status === 'active_aligned') {
                        setSelectedPlannedSec(null);
                        goToScene(sec.id === 'm02-rm-01' ? 'm02-scene-1-footprint' : 'm02-scene-3-search-mechanics');
                      } else if (sec.status === 'existing_lab' && sec.linkedRoute) {
                        navigate(sec.linkedRoute, { labId: sec.linkedLabId, topicId: sec.linkedTopicId });
                      } else {
                        setSelectedPlannedSec(sec);
                        setMobilePanel('workspace');
                      }
                    }}
                  >
                    <span style={{ lineHeight: 1.25 }}>
                      <strong>{sec.code}:</strong> {sec.title}
                    </span>
                    {sec.status === 'active_aligned' ? (
                      <span className="cb-badge cb-badge-blue" style={{ fontSize: 9 }}>3-PANEL</span>
                    ) : sec.status === 'existing_lab' ? (
                      <span className="cb-badge cb-badge-supp" style={{ fontSize: 9 }}>Lab ↗</span>
                    ) : (
                      <span className="cb-badge cb-badge-navy" style={{ fontSize: 9 }}>
                        <Lock size={8} /> Planned
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* CENTRE PANEL — Main Learning Workspace */}
        <section
          className={`cb-m01-panel cb-m01-center ${mobilePanel !== 'workspace' ? 'cb-m01-panel-hidden-mobile' : ''}`}
          aria-label="Module 02 main learning workspace"
        >
          {selectedPlannedSec ? (
            <div className="cb-card-amber cb-stack-sm cb-m01-scene-enter">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Lock size={17} color="#b45309" />
                <strong style={{ fontSize: 15, color: '#92400e' }}>
                  {selectedPlannedSec.code} — {selectedPlannedSec.title} (Planned Expansion)
                </strong>
              </div>
              <p style={{ margin: 0, fontSize: 13, color: '#78350f' }}>{selectedPlannedSec.note}</p>
              <div>
                <button type="button" className="cb-btn cb-btn-primary" onClick={() => setSelectedPlannedSec(null)}>
                  Return to Active Sections 01–02 Experience
                </button>
              </div>
            </div>
          ) : (
            <div className="cb-stack">
              {/* Scene Top Bar */}
              <div className="cb-between" style={{ paddingBottom: 10, borderBottom: '1px solid var(--border-light)' }}>
                <div>
                  <div className="cb-row" style={{ gap: 6, marginBottom: 4 }}>
                    <span className="cb-badge cb-badge-navy">
                      Scene {activeIdx + 1} of {M02_VISUAL_SCENE_ORDER.length}
                    </span>
                    <span className={`cb-truth-chip ${truthClass}`}>
                      <Sparkles size={11} /> Activity Type: {sceneCfg.truthLevel}
                    </span>
                    <span className="cb-badge cb-badge-blue">
                      Mode: {m02.learningMode === 'guided' ? 'Guided' : 'Explore'}
                    </span>
                  </div>
                  <h2 style={{ margin: 0, fontSize: 18, color: 'var(--navy-950)' }}>
                    {sceneCfg.title[lang]}
                  </h2>
                </div>
              </div>

              {/* SCENE 1 — ATLAS MERIDIAN EXTERNAL ATTACK SURFACE MAP */}
              {activeSceneId === 'm02-scene-1-footprint' && (
                <div className="cb-stack cb-m01-scene-enter">
                  <div className="cb-card-blue cb-between">
                    <div>
                      <strong style={{ fontSize: 14, color: 'var(--navy-950)' }}>
                        Enterprise Mission: Atlas Meridian Systems (CB-RECON-01)
                      </strong>
                      <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                        Authorized scope: <code className="cb-mono">atlasmeridian.example</code> &amp;{' '}
                        <code className="cb-mono">198.51.100.0/24</code> (AS64512). Click at least 3 assets to inspect what external footprinting discovers.
                      </div>
                    </div>
                    <span className="cb-badge cb-badge-blue">
                      {m02.scene1InspectedAssets.length}/{ATLAS_SURFACE_NODES.length} Inspected
                    </span>
                  </div>

                  <div className="cb-card" style={{ padding: 12 }}>
                    <div className="cb-svg-canvas" style={{ padding: 8 }}>
                      <svg viewBox="0 0 720 295" width="100%" style={{ display: 'block', minHeight: 240 }} role="img" aria-label="Atlas Meridian external attack surface map">
                        <rect x="14" y="14" width="692" height="266" rx="12" fill="#ffffff" stroke="#dbe4f0" strokeWidth="1.2" />
                        <text x="28" y="34" fontSize="10.5" fontWeight="800" fill="#5c708a">
                          ATLAS MERIDIAN SYSTEMS — EXTERNAL FOOTPRINT &amp; SCOPE BOUNDARY
                        </text>

                        {/* Connecting Flows from Registries */}
                        {ATLAS_SURFACE_NODES.filter((n) => n.id !== 'registries').map((node) => (
                          <line
                            key={node.id + '-line'}
                            x1={350}
                            y1={222}
                            x2={node.x}
                            y2={node.y}
                            stroke={!node.inScope ? '#dc2626' : selectedAssetId === node.id ? '#2563eb' : '#cbd5e1'}
                            strokeWidth={selectedAssetId === node.id ? 2.6 : 1.5}
                            strokeDasharray={!node.inScope ? '4 4' : undefined}
                            className={node.inScope && selectedAssetId === node.id ? 'cb-svg-flow' : undefined}
                          />
                        ))}

                        {ATLAS_SURFACE_NODES.map((node) => {
                          const isSel = selectedAssetId === node.id;
                          const seen = m02.scene1InspectedAssets.includes(node.id);
                          const bw = 188;
                          const bh = 62;
                          return (
                            <g
                              key={node.id}
                              style={{ cursor: 'pointer' }}
                              onClick={() => {
                                setSelectedAssetId(node.id);
                                updateModule02Visual((p) => ({
                                  ...p,
                                  scene1InspectedAssets: p.scene1InspectedAssets.includes(node.id)
                                    ? p.scene1InspectedAssets
                                    : [...p.scene1InspectedAssets, node.id],
                                }));
                              }}
                            >
                              <rect
                                x={node.x - bw / 2}
                                y={node.y - bh / 2}
                                width={bw}
                                height={bh}
                                rx="10"
                                fill={isSel ? (node.inScope ? '#0f2544' : '#b91c1c') : node.inScope ? '#f8fbff' : '#fef2f2'}
                                stroke={node.inScope ? (isSel ? '#1d4ed8' : '#93c5fd') : '#dc2626'}
                                strokeWidth={isSel ? 2.4 : 1.5}
                              />
                              <text x={node.x} y={node.y - 6} textAnchor="middle" fontSize="10.2" fontWeight="800" fill={isSel ? '#ffffff' : node.inScope ? '#0f1f38' : '#991b1b'}>
                                {node.label}
                              </text>
                              <text x={node.x} y={node.y + 12} textAnchor="middle" fontSize="8.8" fill={isSel ? '#bfdbfe' : node.inScope ? '#475569' : '#dc2626'}>
                                {node.sub}
                              </text>
                              {seen && <circle cx={node.x + bw / 2 - 11} cy={node.y - bh / 2 + 11} r="5.5" fill="#10b981" />}
                            </g>
                          );
                        })}
                      </svg>
                    </div>
                  </div>

                  <div className="cb-card" style={{ borderLeft: `4px solid ${activeAsset.inScope ? 'var(--blue-600)' : '#dc2626'}` }}>
                    <div className="cb-between" style={{ marginBottom: 6 }}>
                      <strong style={{ fontSize: 15, color: 'var(--navy-950)' }}>{activeAsset.label}</strong>
                      <span className={`cb-badge ${activeAsset.inScope ? 'cb-badge-green' : 'cb-badge-red'}`}>
                        {activeAsset.inScope ? 'AUTHORIZED IN SCOPE' : 'PROHIBITED — OUT OF SCOPE'}
                      </span>
                    </div>
                    <div className="cb-grid-2" style={{ gap: 10, fontSize: 13 }}>
                      <div style={{ background: '#f8fbff', padding: 10, borderRadius: 8, border: '1px solid var(--border-light)' }}>
                        <strong>What Reconnaissance Uncovers:</strong>
                        <div style={{ marginTop: 3, color: 'var(--text-secondary)' }}>{activeAsset.whatReconFinds[lang]}</div>
                      </div>
                      <div style={{ background: '#f8fbff', padding: 10, borderRadius: 8, border: '1px solid var(--border-light)' }}>
                        <strong>Why It Matters to Analysts:</strong>
                        <div style={{ marginTop: 3, color: 'var(--text-secondary)' }}>{activeAsset.whyItMatters[lang]}</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SCENE 2 — REUSED SECTION 01 PASSIVE VS ACTIVE SCOPE GATE */}
              {activeSceneId === 'm02-scene-2-scope-gate' && (
                <div className="cb-stack cb-m01-scene-enter">
                  <Section01ScopeGateVisual />
                </div>
              )}

              {/* SCENE 3 — INTERACTIVE SEARCH ENGINE MECHANICS */}
              {activeSceneId === 'm02-scene-3-search-mechanics' && (
                <div className="cb-stack cb-m01-scene-enter">
                  <div className="cb-grid-4" style={{ gap: 8 }}>
                    {SEARCH_ENGINE_MECHANISMS.map((eng) => {
                      const active = eng.id === selectedEngineId;
                      const seen = m02.scene3InspectedEngines.includes(eng.id);
                      return (
                        <button
                          key={eng.id}
                          type="button"
                          className="cb-card"
                          style={{
                            cursor: 'pointer',
                            textAlign: 'left',
                            padding: '10px 12px',
                            borderColor: active ? eng.accent : 'var(--border-light)',
                            background: active ? '#eff6ff' : '#ffffff',
                          }}
                          onClick={() => {
                            setSelectedEngineId(eng.id);
                            updateModule02Visual((p) => ({
                              ...p,
                              scene3InspectedEngines: p.scene3InspectedEngines.includes(eng.id)
                                ? p.scene3InspectedEngines
                                : [...p.scene3InspectedEngines, eng.id],
                            }));
                          }}
                        >
                          <div className="cb-between" style={{ marginBottom: 4 }}>
                            <span className="cb-badge cb-badge-navy" style={{ fontSize: 10 }}>{eng.badge}</span>
                            {seen && <CheckCircle2 size={13} color="#059669" />}
                          </div>
                          <strong style={{ fontSize: 13, color: 'var(--navy-950)' }}>{eng.name}</strong>
                        </button>
                      );
                    })}
                  </div>

                  <div className="cb-card cb-stack-sm" style={{ borderTop: `4px solid ${activeEngine.accent}` }}>
                    <div className="cb-between">
                      <h3 style={{ margin: 0, fontSize: 17, color: 'var(--navy-950)' }}>{activeEngine.name}</h3>
                      <button type="button" className="cb-btn cb-btn-sm cb-btn-blue" onClick={() => goToScene('m02-scene-5-search-suite')}>
                        Try Live in Scene 5 Suite <ArrowUpRight size={13} />
                      </button>
                    </div>
                    <div style={{ fontSize: 13.5, color: 'var(--navy-950)', background: '#f8fbff', padding: '9px 12px', borderRadius: 8 }}>
                      {activeEngine.simple[lang]}
                    </div>
                    <div className="cb-grid-2" style={{ gap: 10, fontSize: 12.8 }}>
                      <div style={{ background: '#ffffff', border: '1px solid var(--border-light)', padding: 10, borderRadius: 8 }}>
                        <strong>Daily-Life Analogy:</strong>
                        <div style={{ color: 'var(--text-secondary)', marginTop: 3 }}>{activeEngine.analogy[lang]}</div>
                      </div>
                      <div style={{ background: '#ffffff', border: '1px solid var(--border-light)', padding: 10, borderRadius: 8 }}>
                        <strong>Atlas Meridian Example:</strong>
                        <div style={{ color: 'var(--text-secondary)', marginTop: 3 }}>{activeEngine.atlasExample[lang]}</div>
                      </div>
                    </div>
                    <div className="cb-grid-2" style={{ gap: 10, fontSize: 12.5 }}>
                      <div style={{ background: '#eff6ff', padding: 10, borderRadius: 8 }}>
                        <strong style={{ color: '#1e40af' }}>Technical Mechanism:</strong> {activeEngine.technical}
                      </div>
                      <div style={{ background: '#ecfdf5', padding: 10, borderRadius: 8 }}>
                        <strong style={{ color: '#047857' }}>Defensive Countermeasure:</strong> {activeEngine.countermeasure}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SCENE 4 — SCOPE & QUERY CLASSIFICATION LAB */}
              {activeSceneId === 'm02-scene-4-classify' && (
                <div className="cb-stack cb-m01-scene-enter">
                  <div className="cb-card-blue cb-between">
                    <div>
                      <strong style={{ fontSize: 14, color: 'var(--navy-950)' }}>Scope &amp; Search Query Classification</strong>
                      <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                        Classify each action as Passive In-Scope, Active In-Scope, or Out-of-Scope / Invalid before submitting.
                      </div>
                    </div>
                    <span className="cb-badge cb-badge-blue">
                      {Object.values(m02.scene4Classifications).filter((c) => c.correct).length}/{M02_SCENE4_CLASSIFY_ITEMS.length} Correct
                    </span>
                  </div>

                  <div className="cb-grid-2">
                    {M02_SCENE4_CLASSIFY_ITEMS.map((item) => {
                      const sub = m02.scene4Classifications[item.id];
                      const chosen = pendingCls[item.id];
                      return (
                        <div key={item.id} className="cb-card cb-stack-sm">
                          <div className="cb-between">
                            <strong style={{ fontSize: 13 }}>{item.title}</strong>
                            {sub ? (
                              <span className={`cb-badge ${sub.correct ? 'cb-badge-green' : 'cb-badge-red'}`}>
                                {sub.correct ? 'Correct' : 'Retry'}
                              </span>
                            ) : (
                              <span className="cb-badge cb-badge-navy">Pending</span>
                            )}
                          </div>
                          <div style={{ fontSize: 12.8 }}>{item.prompt[lang]}</div>
                          <div className="cb-row" style={{ gap: 5 }}>
                            {(
                              [
                                ['passive_in_scope', 'Passive In-Scope'],
                                ['active_in_scope', 'Active In-Scope'],
                                ['out_of_scope_invalid', 'Out-of-Scope / Invalid'],
                              ] as [ScopeClassChoice, string][]
                            ).map(([cid, clbl]) => {
                              const picked = (sub ? sub.selected : chosen) === cid;
                              return (
                                <button
                                  key={cid}
                                  type="button"
                                  disabled={Boolean(sub)}
                                  className={`cb-btn cb-btn-sm ${picked ? 'cb-btn-primary' : ''}`}
                                  onClick={() => setPendingCls((p) => ({ ...p, [item.id]: cid }))}
                                >
                                  {clbl}
                                </button>
                              );
                            })}
                          </div>
                          {!sub ? (
                            <div>
                              <button
                                type="button"
                                className="cb-btn cb-btn-sm cb-btn-blue"
                                disabled={!chosen}
                                onClick={() => {
                                  if (!chosen) return;
                                  updateModule02Visual((p) => ({
                                    ...p,
                                    scene4Classifications: {
                                      ...p.scene4Classifications,
                                      [item.id]: {
                                        selected: chosen,
                                        correct: chosen === item.correct,
                                        attempts: (p.scene4Classifications[item.id]?.attempts || 0) + 1,
                                      },
                                    },
                                  }));
                                }}
                              >
                                <Send size={12} /> Submit Answer
                              </button>
                            </div>
                          ) : (
                            <div className={sub.correct ? 'cb-card-green' : 'cb-card-alert'} style={{ padding: '8px 10px', fontSize: 12 }}>
                              {sub.correct ? (
                                item.explanation[lang]
                              ) : (
                                <div className="cb-stack-sm">
                                  <div><strong>Hint:</strong> {item.hint}</div>
                                  <button
                                    type="button"
                                    className="cb-btn cb-btn-sm"
                                    onClick={() => {
                                      setPendingCls((p) => {
                                        const n = { ...p };
                                        delete n[item.id];
                                        return n;
                                      });
                                      updateModule02Visual((p) => {
                                        const n = { ...p.scene4Classifications };
                                        delete n[item.id];
                                        return { ...p, scene4Classifications: n };
                                      });
                                    }}
                                  >
                                    <RotateCcw size={12} /> Retry
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* SCENE 5 — EMBEDDED UNIFIED LAB 01 SEARCH ENGINE SUITE (NO DUPLICATION) */}
              {activeSceneId === 'm02-scene-5-search-suite' && (
                <div className="cb-stack cb-m01-scene-enter">
                  <div className="cb-card-blue cb-between" style={{ padding: '10px 12px' }}>
                    <div style={{ fontSize: 12.5 }}>
                      <strong>Unified Lab 01 Workspace (CB-RECON-01):</strong> All 6 Search Engine Intelligence tools below write directly to your shared{' '}
                      <strong>Evidence Portfolio ({state.evidence.length} records)</strong> and auto-track{' '}
                      <strong>Lab 01 ({lab01Steps.length}/{lab01Def.requiredSteps.length} steps)</strong>.
                    </div>
                    <button type="button" className="cb-btn cb-btn-sm" onClick={() => navigate('workspace')}>
                      Open Full Recon Workspace <ArrowUpRight size={12} />
                    </button>
                  </div>

                  {captureBanner && (
                    <div className="cb-card-green cb-between">
                      <strong>{captureBanner}</strong>
                      <button type="button" className="cb-btn cb-btn-sm" onClick={() => navigate('portfolio')}>
                        View Evidence Portfolio
                      </button>
                    </div>
                  )}

                  <Lab01SearchIntel
                    markStep={markLab01Step}
                    completedSteps={lab01Steps}
                    onCaptureBanner={handleCaptureBanner}
                  />
                </div>
              )}

              {/* SCENE 6 — RECON TROUBLESHOOTING & HALLUCINATION AUDIT */}
              {activeSceneId === 'm02-scene-6-troubleshoot' && (
                <div className="cb-stack cb-m01-scene-enter">
                  <div className="cb-row" style={{ gap: 6 }}>
                    {M02_SCENE6_TROUBLESHOOT_ITEMS.map((t) => {
                      const solved = Boolean(m02.troubleshooting[t.id]?.solved);
                      return (
                        <button
                          key={t.id}
                          type="button"
                          className={`cb-btn cb-btn-sm ${activeTs.id === t.id ? 'cb-btn-primary' : ''}`}
                          onClick={() => {
                            setActiveTsId(t.id);
                            setTsDraft(null);
                            setTsOutcome(null);
                          }}
                        >
                          {solved ? <CheckCircle2 size={13} color="#10b981" /> : <Wrench size={13} />}
                          {t.code}: {t.category}
                        </button>
                      );
                    })}
                  </div>

                  <div className="cb-card cb-stack">
                    <div className="cb-between">
                      <div>
                        <span className="cb-badge cb-badge-red"><AlertTriangle size={11} /> {activeTs.code}</span>
                        <h3 style={{ margin: '4px 0 0', fontSize: 16 }}>{activeTs.title}</h3>
                      </div>
                      {activeTsProg.solved && <span className="cb-badge cb-badge-green">Resolved &amp; Verified</span>}
                    </div>
                    <p style={{ margin: 0, fontSize: 13.5 }}>{activeTs.symptom[lang]}</p>

                    <div className="cb-terminal">
                      <div className="cb-terminal-bar">
                        <span>SIMULATED RECON EVIDENCE ({activeTs.code})</span>
                        <span>OFFLINE DIAGNOSTIC</span>
                      </div>
                      <div className="cb-terminal-body" style={{ padding: '10px 12px' }}>
                        {activeTs.evidence.map((e, i) => (
                          <div key={i}>&gt; {e}</div>
                        ))}
                      </div>
                    </div>

                    <div className="cb-stack-sm">
                      <strong style={{ fontSize: 13.5 }}>{activeTs.question}</strong>
                      {activeTs.options.map((o) => (
                        <label
                          key={o.id}
                          style={{
                            display: 'flex',
                            gap: 9,
                            padding: '9px 11px',
                            borderRadius: 8,
                            border: `1px solid ${tsDraft === o.id ? '#2563eb' : 'var(--border-light)'}`,
                            background: tsDraft === o.id ? '#eff6ff' : '#ffffff',
                            cursor: 'pointer',
                            fontSize: 13,
                          }}
                        >
                          <input type="radio" name="m02-ts" checked={tsDraft === o.id} onChange={() => setTsDraft(o.id)} />
                          <span>{o.label}</span>
                        </label>
                      ))}
                    </div>

                    <div className="cb-row">
                      <button
                        type="button"
                        className="cb-btn cb-btn-primary"
                        disabled={!tsDraft}
                        onClick={() => {
                          const opt = activeTs.options.find((o) => o.id === tsDraft);
                          if (!opt) return;
                          setTsOutcome({ ok: opt.isCorrect, text: opt.outcome });
                          updateModule02Visual((p) => {
                            const ex = p.troubleshooting[activeTs.id] || {
                              challengeId: activeTs.id,
                              solved: false,
                              attempts: 0,
                              selectedActionId: null,
                              hintTierRevealed: 0,
                            };
                            const nextAtt = ex.attempts + 1;
                            return {
                              ...p,
                              troubleshooting: {
                                ...p.troubleshooting,
                                [activeTs.id]: {
                                  ...ex,
                                  attempts: nextAtt,
                                  selectedActionId: tsDraft,
                                  solved: ex.solved || opt.isCorrect,
                                  hintTierRevealed: opt.isCorrect ? ex.hintTierRevealed : Math.min(3, Math.max(ex.hintTierRevealed, nextAtt)),
                                },
                              },
                            };
                          });
                        }}
                      >
                        <Wrench size={14} /> Apply Corrective Decision
                      </button>

                      {!activeTsProg.solved && activeTsProg.hintTierRevealed < 3 && (
                        <button
                          type="button"
                          className="cb-btn"
                          onClick={() =>
                            updateModule02Visual((p) => {
                              const ex = p.troubleshooting[activeTs.id] || {
                                challengeId: activeTs.id,
                                solved: false,
                                attempts: 0,
                                selectedActionId: null,
                                hintTierRevealed: 0,
                              };
                              return {
                                ...p,
                                troubleshooting: {
                                  ...p.troubleshooting,
                                  [activeTs.id]: { ...ex, hintTierRevealed: Math.min(3, ex.hintTierRevealed + 1) },
                                },
                              };
                            })
                          }
                        >
                          <HelpCircle size={14} /> Adaptive Help (Tier {activeTsProg.hintTierRevealed + 1}/3)
                        </button>
                      )}
                    </div>

                    {tsOutcome && (
                      <div className={tsOutcome.ok ? 'cb-card-green' : 'cb-card-alert'} style={{ fontSize: 13 }}>
                        <strong>{tsOutcome.ok ? 'Verified!' : 'Re-check Evidence:'}</strong> {tsOutcome.text}
                      </div>
                    )}

                    {activeTsProg.solved && (
                      <div style={{ background: '#ecfdf5', border: '1px solid #6ee7b7', borderRadius: 8, padding: '8px 12px', fontFamily: 'var(--font-mono)', fontSize: 12, color: '#065f46' }}>
                        <strong>POST-FIX TELEMETRY:</strong> {activeTs.postFixTelemetry}
                      </div>
                    )}

                    {activeTsProg.hintTierRevealed >= 1 && (
                      <div className="cb-stack-sm">
                        <div className="cb-card-amber" style={{ fontSize: 12.5 }}>
                          <strong>Tier 1 Hint:</strong> {activeTs.tier1Hint}
                        </div>
                        {activeTsProg.hintTierRevealed >= 2 && (
                          <div className="cb-grid-2" style={{ gap: 8, fontSize: 12 }}>
                            <div style={{ background: '#fef2f2', padding: 9, borderRadius: 8, border: '1px solid #fecaca' }}>
                              <strong style={{ color: '#b91c1c' }}><Eye size={12} /> Broken:</strong> {activeTs.tier2Chain.broken} → {activeTs.tier2Chain.impact}
                            </div>
                            <div style={{ background: '#ecfdf5', padding: 9, borderRadius: 8, border: '1px solid #a7f3d0' }}>
                              <strong style={{ color: '#047857' }}>Fixed:</strong> {activeTs.tier2Chain.fixed} → {activeTs.tier2Chain.result}
                            </div>
                          </div>
                        )}
                        {activeTsProg.hintTierRevealed >= 3 && (
                          <div className="cb-card-blue" style={{ fontSize: 12.5 }}>
                            <strong>Tier 3 Instructor Note:</strong> {activeTs.tier3Note[lang]}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* SCENE 7 — INTERVIEW PREPARATION */}
              {activeSceneId === 'm02-scene-7-interview' && (
                <div className="cb-stack cb-m01-scene-enter">
                  <div className="cb-row" style={{ gap: 6 }}>
                    {(['All', 'Beginner', 'Intermediate', 'Scenario-based'] as const).map((lv) => (
                      <button
                        key={lv}
                        type="button"
                        className={`cb-btn cb-btn-sm ${intLevel === lv ? 'cb-btn-primary' : ''}`}
                        onClick={() => setIntLevel(lv)}
                      >
                        {lv}
                      </button>
                    ))}
                    <span className="cb-badge cb-badge-blue" style={{ marginLeft: 'auto' }}>
                      {m02.interviewPracticedIds.length}/{M02_SCENE7_INTERVIEW_ITEMS.length} Practiced
                    </span>
                  </div>

                  {filteredInterviews.map((q) => {
                    const open = revealedIntIds.includes(q.id);
                    const practiced = m02.interviewPracticedIds.includes(q.id);
                    return (
                      <div key={q.id} className="cb-card cb-stack-sm">
                        <div className="cb-between">
                          <div className="cb-row" style={{ gap: 6 }}>
                            <span className="cb-badge cb-badge-blue">{q.level}</span>
                            <strong style={{ fontSize: 14 }}>{q.question}</strong>
                          </div>
                          <div className="cb-row" style={{ gap: 6 }}>
                            <button
                              type="button"
                              className={`cb-btn cb-btn-sm ${practiced ? 'cb-btn-blue' : ''}`}
                              onClick={() =>
                                updateModule02Visual((p) => ({
                                  ...p,
                                  interviewPracticedIds: p.interviewPracticedIds.includes(q.id)
                                    ? p.interviewPracticedIds.filter((x) => x !== q.id)
                                    : [...p.interviewPracticedIds, q.id],
                                }))
                              }
                            >
                              <CheckCircle2 size={12} /> {practiced ? 'Practiced' : 'Mark Practiced'}
                            </button>
                            <button
                              type="button"
                              className="cb-btn cb-btn-sm cb-btn-primary"
                              onClick={() =>
                                setRevealedIntIds((p) => (p.includes(q.id) ? p.filter((x) => x !== q.id) : [...p, q.id]))
                              }
                            >
                              {open ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                              {open ? 'Hide Guide' : 'Reveal Answer Guide'}
                            </button>
                          </div>
                        </div>

                        {open && (
                          <div className="cb-stack-sm" style={{ paddingTop: 8, borderTop: '1px solid var(--border-light)', fontSize: 12.8 }}>
                            <div style={{ background: '#eff6ff', borderLeft: '4px solid var(--blue-600)', padding: '9px 11px', borderRadius: 7 }}>
                              <strong>Expected Answer:</strong> {q.expectedAnswer[lang]}
                            </div>
                            <div className="cb-grid-2" style={{ gap: 8 }}>
                              <div style={{ background: '#f8fbff', padding: 9, borderRadius: 7 }}>
                                <strong><MessageSquare size={12} /> Tip:</strong> {q.explanation}
                              </div>
                              <div style={{ background: '#f8fbff', padding: 9, borderRadius: 7 }}>
                                <strong><Briefcase size={12} /> Industry Relevance:</strong> {q.industryRelevance}
                              </div>
                            </div>
                            <div className="cb-grid-2" style={{ gap: 8 }}>
                              <div style={{ background: '#fef2f2', padding: 9, borderRadius: 7, color: '#7f1d1d' }}>
                                <strong><AlertCircle size={12} /> Common Mistake:</strong> {q.commonMistakes.join(' ')}
                              </div>
                              <div style={{ background: '#fffbeb', padding: 9, borderRadius: 7, color: '#78350f' }}>
                                <strong>Follow-Up:</strong> &ldquo;{q.followUpQuestion}&rdquo; — {q.followUpTip}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* SCENE 8 — VALIDATION ASSESSMENT & EVIDENCE SUMMARY */}
              {activeSceneId === 'm02-scene-8-assessment' && (
                <div className="cb-stack cb-m01-scene-enter">
                  <div className="cb-card-blue cb-between">
                    <div>
                      <strong style={{ fontSize: 15 }}>Section 01–02 Knowledge Validation (Pass Mark: 80%)</strong>
                      <div className="cb-muted">Answered: {answeredCount}/{M02_SCENE8_QUIZ_ITEMS.length} • Attempts: {m02.assessmentAttempts.length}</div>
                    </div>
                    {latestAttempt && (
                      <div className="cb-row">
                        <span className={`cb-badge ${latestAttempt.passed ? 'cb-badge-green' : 'cb-badge-red'}`}>
                          Latest: {latestAttempt.scorePct}% ({latestAttempt.passed ? 'PASS' : 'RETRY'})
                        </span>
                        <button
                          type="button"
                          className="cb-btn cb-btn-sm cb-btn-primary"
                          onClick={() =>
                            updateModule02Visual((p) => ({
                              ...p,
                              assessmentAnswers: {},
                              assessmentSubmitted: false,
                            }))
                          }
                        >
                          <RotateCcw size={13} /> Retry Assessment
                        </button>
                      </div>
                    )}
                  </div>

                  {M02_SCENE8_QUIZ_ITEMS.map((q, idx) => {
                    const picked = m02.assessmentAnswers[q.id];
                    const correct = m02.assessmentSubmitted && picked === q.correctIndex;
                    return (
                      <div key={q.id} className="cb-card cb-stack-sm">
                        <div className="cb-between">
                          <div className="cb-row" style={{ gap: 6 }}>
                            <span className="cb-badge cb-badge-navy">Q{idx + 1}</span>
                            <span className="cb-badge cb-badge-blue">{q.topic}</span>
                          </div>
                          {m02.assessmentSubmitted && (
                            <span className={`cb-badge ${correct ? 'cb-badge-green' : 'cb-badge-red'}`}>
                              {correct ? 'Correct' : 'Incorrect'}
                            </span>
                          )}
                        </div>
                        <strong style={{ fontSize: 13.8 }}>{q.prompt[lang]}</strong>
                        {q.options.map((opt, oi) => (
                          <label
                            key={oi}
                            style={{
                              display: 'flex',
                              gap: 8,
                              padding: '7px 10px',
                              borderRadius: 7,
                              border: `1px solid ${
                                m02.assessmentSubmitted && oi === q.correctIndex
                                  ? '#059669'
                                  : m02.assessmentSubmitted && picked === oi && oi !== q.correctIndex
                                  ? '#dc2626'
                                  : picked === oi
                                  ? '#2563eb'
                                  : 'var(--border-light)'
                              }`,
                              background: picked === oi ? '#eff6ff' : '#ffffff',
                              fontSize: 13,
                              cursor: m02.assessmentSubmitted ? 'default' : 'pointer',
                            }}
                          >
                            <input
                              type="radio"
                              name={`m02-q-${q.id}`}
                              disabled={m02.assessmentSubmitted}
                              checked={picked === oi}
                              onChange={() =>
                                updateModule02Visual((p) => ({
                                  ...p,
                                  assessmentAnswers: { ...p.assessmentAnswers, [q.id]: oi },
                                }))
                              }
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                        {m02.assessmentSubmitted && (
                          <div className={correct ? 'cb-card-green' : 'cb-card-alert'} style={{ fontSize: 12.5, padding: '8px 11px' }}>
                            <div className="cb-between">
                              <span><strong>Explanation:</strong> {q.explanation[lang]}</span>
                              {!correct && (
                                <button type="button" className="cb-btn cb-btn-sm" onClick={() => goToScene(q.revisionSceneId)}>
                                  Revise <ArrowRight size={12} />
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {!m02.assessmentSubmitted && (
                    <div className="cb-card cb-between">
                      <span className="cb-muted">Answer all {M02_SCENE8_QUIZ_ITEMS.length} questions to grade.</span>
                      <button
                        type="button"
                        className="cb-btn cb-btn-primary"
                        disabled={answeredCount < M02_SCENE8_QUIZ_ITEMS.length}
                        onClick={() =>
                          updateModule02Visual((p) => {
                            const correctCount = M02_SCENE8_QUIZ_ITEMS.filter(
                              (q) => p.assessmentAnswers[q.id] === q.correctIndex
                            ).length;
                            const scorePct = Math.round((correctCount / M02_SCENE8_QUIZ_ITEMS.length) * 100);
                            const att = {
                              attemptNumber: p.assessmentAttempts.length + 1,
                              submittedAt: new Date().toISOString(),
                              scorePct,
                              correctCount,
                              totalCount: M02_SCENE8_QUIZ_ITEMS.length,
                              passed: scorePct >= 80,
                            };
                            return {
                              ...p,
                              assessmentSubmitted: true,
                              assessmentAttempts: [att, ...p.assessmentAttempts],
                              bestAssessmentScorePct: Math.max(p.bestAssessmentScorePct, scorePct),
                            };
                          })
                        }
                      >
                        <ClipboardCheck size={14} /> Submit Assessment &amp; Grade
                      </button>
                    </div>
                  )}

                  {/* Strict 5-Criterion Mastery & Shared Atlas Evidence Proof */}
                  <div className="cb-card cb-stack-sm" style={{ borderTop: '4px solid var(--navy-800)' }}>
                    <div className="cb-between">
                      <h3 className="cb-card-title" style={{ margin: 0 }}>
                        <Award size={16} color="#1d4ed8" /> Section 01–02 Mastery &amp; Atlas Meridian Evidence Summary
                      </h3>
                      <span className={`cb-badge ${m02VisualCompletion.completed ? 'cb-badge-green' : 'cb-badge-amber'}`}>
                        {m02VisualCompletion.completed ? 'VERIFIED COMPLETE' : `${m02VisualCompletion.overallProgressPct}% IN PROGRESS`}
                      </span>
                    </div>
                    {m02VisualCompletion.criteria.map((c) => (
                      <div key={c.id} className="cb-between" style={{ padding: '7px 10px', borderRadius: 7, background: c.met ? '#ecfdf5' : '#f8fbff', border: '1px solid var(--border-light)', fontSize: 12.5 }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                          {c.met ? <CheckCircle2 size={15} color="#059669" /> : <XCircle size={15} color="#94a3b8" />}
                          <strong>{c.label}</strong>
                        </span>
                        <span className="cb-muted">{c.detail}</span>
                      </div>
                    ))}
                    <div className="cb-row" style={{ marginTop: 4 }}>
                      <button type="button" className="cb-btn cb-btn-blue cb-btn-sm" onClick={() => navigate('portfolio')}>
                        <Shield size={13} /> Open CB-RECON-01 Evidence Portfolio ({state.evidence.length})
                      </button>
                      <button type="button" className="cb-btn cb-btn-sm" onClick={() => navigate('labs', { labId: 'lab-02' })}>
                        Continue to Lab 02 (Internet Research) <ArrowRight size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Scene Navigation Footer */}
              <div className="cb-between" style={{ marginTop: 8, paddingTop: 12, borderTop: '1px solid var(--border-light)' }}>
                <button
                  type="button"
                  className="cb-btn"
                  disabled={activeIdx <= 0}
                  onClick={() => goToScene(M02_VISUAL_SCENE_ORDER[activeIdx - 1])}
                >
                  <ArrowLeft size={14} /> Previous Scene
                </button>
                <span className="cb-muted">
                  {isSceneDone(activeSceneId) ? 'Scene interaction milestone achieved!' : 'Complete the activity above or switch to Explore Mode.'}
                </span>
                {activeIdx < M02_VISUAL_SCENE_ORDER.length - 1 ? (
                  <button
                    type="button"
                    className="cb-btn cb-btn-blue"
                    onClick={() => goToScene(M02_VISUAL_SCENE_ORDER[activeIdx + 1])}
                  >
                    Next: {M02_VISUAL_SCENES[M02_VISUAL_SCENE_ORDER[activeIdx + 1]].shortLabel} <ArrowRight size={14} />
                  </button>
                ) : (
                  <span className="cb-badge cb-badge-green">Final Scene Reached</span>
                )}
              </div>
            </div>
          )}
        </section>

        {/* RIGHT PANEL — Shared Reusable Instructor Experience */}
        <aside
          className={`cb-m01-panel cb-m01-right ${mobilePanel !== 'instructor' ? 'cb-m01-panel-hidden-mobile' : ''}`}
          aria-label="Module 02 instructor experience"
        >
          <InstructorAudioPanel
            sceneConfig={sceneCfg}
            language={lang}
            learningMode={m02.learningMode}
            sceneInteractionComplete={isSceneDone(activeSceneId)}
            externalPlaySignal={0}
            instructorModeUnlocked={instructorModeUnlocked}
            onChangeLanguage={(newLang) => updateModule02Visual((p) => ({ ...p, language: newLang }))}
          />
          <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--border-light)', fontSize: 11.5, color: 'var(--text-muted)' }}>
            <ShieldAlert size={12} style={{ verticalAlign: 'middle', marginRight: 4, color: '#b45309' }} />
            Authorized fictional target: <code className="cb-mono">atlasmeridian.example</code> &amp;{' '}
            <code className="cb-mono">198.51.100.0/24</code>.
          </div>
        </aside>
      </div>
    </div>
  );
};
