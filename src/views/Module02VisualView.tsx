import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Eye,
  FileSpreadsheet,
  Headphones,
  HelpCircle,
  MessageSquare,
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
  M02_OFFICIAL_ROADMAP,
  M02_SCENE4_CLASSIFY_ITEMS,
  M02_SCENE6_TROUBLESHOOT_ITEMS,
  M02_SCENE7_INTERVIEW_ITEMS,
  M02_SCENE8_QUIZ_ITEMS,
  M02_VISUAL_SCENES,
  M02_VISUAL_SCENE_ORDER,
} from '../data/module02VisualData';
import {
  LAB01_TAB_TO_SUBTOPIC,
  M02_SUBTOPIC_SPECS,
} from '../data/module02SubtopicsData';
import { M02SearchTabId } from '../data/module02Section0102Data';
import {
  M02SubtopicId,
  M02VisualSceneId,
  ScopeClassChoice,
} from '../types/module02Visual';
import {
  AcademyJourneyStageId,
  FrameworkAdaptiveHint,
  FrameworkPlannedSelection,
  FrameworkRightPanelContext,
  FrameworkSceneNavItem,
  FrameworkSubtopicNode,
  FrameworkSyllabusSection,
} from '../types/academyFramework';
import { AcademyThreePanelWorkspace } from '../components/shared/AcademyThreePanelWorkspace';
import { Scene1AtlasTopology } from '../components/m02/Scene1AtlasTopology';
import { Scene3SearchVisualLab } from '../components/m02/Scene3SearchVisualLab';
import { Section01ScopeGateVisual } from '../components/labs/Section01ScopeGateVisual';
import { Lab01SearchIntel } from '../components/labs/LabsPart1';

const M02_JOURNEY_MAP: Record<M02VisualSceneId, AcademyJourneyStageId[]> = {
  'm02-scene-1-footprint': ['understand', 'visualize', 'learn'],
  'm02-scene-2-scope-gate': ['understand', 'visualize', 'watch', 'learn'],
  'm02-scene-3-search-mechanics': ['understand', 'visualize', 'watch', 'learn'],
  'm02-scene-4-classify': ['practice', 'explore'],
  'm02-scene-5-search-suite': ['practice', 'explore', 'apply'],
  'm02-scene-6-troubleshoot': ['explore', 'apply'],
  'm02-scene-7-interview': ['interview'],
  'm02-scene-8-assessment': ['assess'],
};

const M02_SCENE_FALLBACK_HINTS: Record<M02VisualSceneId, FrameworkAdaptiveHint[]> = {
  'm02-scene-1-footprint': M02_SUBTOPIC_SPECS['m02-sub-concepts'].adaptiveHints,
  'm02-scene-2-scope-gate': M02_SUBTOPIC_SPECS['m02-sub-scope'].adaptiveHints,
  'm02-scene-3-search-mechanics': M02_SUBTOPIC_SPECS['m02-sub-google'].adaptiveHints,
  'm02-scene-4-classify': [
    {
      tier: 1,
      text: {
        en: 'Ask two questions in order: (1) Is the target listed in Atlas Meridian’s written scope? (2) Does the action send packets directly to target servers?',
        te: 'రెండు ప్రశ్నలు అడగండి: (1) టార్గెట్ రాతపూర్వక స్కోప్‌లో ఉందా? (2) టార్గెట్ సర్వర్‌కు నేరుగా ప్యాకెట్లు వెళుతున్నాయా?',
      },
    },
    {
      tier: 2,
      text: {
        en: 'If the target belongs to an external customer, vendor, or sibling firm not in the RoE, choose Out-of-Scope even if the query uses Google.',
        te: 'RoE లో లేని బయటి సంస్థను టార్గెట్ చేస్తే అది గూగుల్ సెర్చ్ అయినా సరే Out-of-Scope అవుతుంది.',
      },
    },
  ],
  'm02-scene-5-search-suite': M02_SUBTOPIC_SPECS['m02-sub-google'].adaptiveHints,
  'm02-scene-6-troubleshoot': [
    {
      tier: 1,
      text: {
        en: 'Check whether the mistake is missing scope, stale search cache, CDN IP misattribution, or an unverified AI hallucination.',
        te: 'లోపం స్కోప్ లోపమా, పాత సెర్చ్ క్యాషా, CDN IP అపార్థమా, లేక AI హాలోసినేషనా అనేది తనిఖీ చేయండి.',
      },
    },
    {
      tier: 2,
      text: {
        en: 'Use the 3-tier Adaptive Help button inside the troubleshooting card to walk through the root-cause chain before submitting.',
        te: 'సబ్మిట్ చేయడానికి ముందు ట్రబుల్‌షూటింగ్ కార్డ్‌లోని 3-దశల Adaptive Help ను ఉపయోగించండి.',
      },
    },
  ],
  'm02-scene-7-interview': [
    {
      tier: 1,
      text: {
        en: 'Structure every answer: (1) Plain definition, (2) Passive vs Active & Scope boundary, (3) Practical defensive hardening takeaway.',
        te: 'ప్రతి సమాధానాన్ని స్పష్టంగా చెప్పండి: (1) నిర్వచనం, (2) పాసివ్ vs యాక్టివ్ & స్కోప్, (3) రక్షణ చర్య.',
      },
    },
  ],
  'm02-scene-8-assessment': [
    {
      tier: 1,
      text: {
        en: 'Watch carefully for scope traps: AI output always needs analyst review, Shodan queries cached banners, and robots.txt never replaces authentication.',
        te: 'స్కోప్ నియమాలను గుర్తుంచుకోండి: AI అవుట్‌పుట్‌కు హ్యూమన్ చెక్ అవసరం, షోడాన్ క్యాష్ బ్యానర్లను చూపుతుంది, robots.txt భద్రతా కంట్రోల్ కాదు.',
      },
    },
  ],
};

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
  const activeSubtopicId: M02SubtopicId = m02.activeSubtopicId || 'm02-sub-concepts';
  const activeSubtopicSpec = M02_SUBTOPIC_SPECS[activeSubtopicId] || M02_SUBTOPIC_SPECS['m02-sub-concepts'];
  const sceneCfg = M02_VISUAL_SCENES[activeSceneId];

  const [mobilePanel, setMobilePanel] = useState<'roadmap' | 'workspace' | 'instructor'>('workspace');
  const [selectedPlannedTopic, setSelectedPlannedTopic] = useState<FrameworkPlannedSelection | null>(null);
  const [audioPlaySignal, setAudioPlaySignal] = useState(0);

  // Scene 1 local focus
  const [selectedAssetId, setSelectedAssetId] = useState<string>('asset-search');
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

  const markSubtopicCompleted = (subId: M02SubtopicId) => {
    updateModule02Visual((prev) => ({
      ...prev,
      completedSubtopicIds: (prev.completedSubtopicIds || []).includes(subId)
        ? prev.completedSubtopicIds
        : [...(prev.completedSubtopicIds || []), subId],
    }));
  };

  const selectSubtopic = (subId: M02SubtopicId, targetSceneId?: M02VisualSceneId) => {
    setSelectedPlannedTopic(null);
    const spec = M02_SUBTOPIC_SPECS[subId];
    const nextScene = targetSceneId || spec.defaultSceneId;
    updateModule02Visual((prev) => ({
      ...prev,
      activeSubtopicId: subId,
      activeSceneId: nextScene,
      visitedScenes: prev.visitedScenes.includes(nextScene)
        ? prev.visitedScenes
        : [...prev.visitedScenes, nextScene],
      scene3InspectedEngines:
        spec.sectionCode === 'Section 02' && !prev.scene3InspectedEngines.includes(subId)
          ? [...prev.scene3InspectedEngines, subId]
          : prev.scene3InspectedEngines,
    }));
    setMobilePanel('workspace');
  };

  const goToScene = (sId: M02VisualSceneId) => {
    setSelectedPlannedTopic(null);
    updateModule02Visual((prev) => {
      let nextSub = prev.activeSubtopicId || 'm02-sub-concepts';
      if (sId === 'm02-scene-1-footprint') nextSub = 'm02-sub-concepts';
      else if (sId === 'm02-scene-2-scope-gate') nextSub = 'm02-sub-scope';
      else if (
        (sId === 'm02-scene-3-search-mechanics' || sId === 'm02-scene-5-search-suite') &&
        (nextSub === 'm02-sub-concepts' || nextSub === 'm02-sub-scope')
      ) {
        nextSub = 'm02-sub-google';
      }
      return {
        ...prev,
        activeSceneId: sId,
        activeSubtopicId: nextSub,
        visitedScenes: prev.visitedScenes.includes(sId) ? prev.visitedScenes : [...prev.visitedScenes, sId],
      };
    });
    setMobilePanel('workspace');
  };

  const isSceneDone = (sId: M02VisualSceneId): boolean => {
    switch (sId) {
      case 'm02-scene-1-footprint':
        return m02.scene1InspectedAssets.length >= 3;
      case 'm02-scene-2-scope-gate':
        return m02.visitedScenes.includes('m02-scene-2-scope-gate');
      case 'm02-scene-3-search-mechanics':
        return (
          m02.scene3InspectedEngines.length >= 3 ||
          (m02.scene3CompletedCheckpoints || []).length >= 1
        );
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

  // Controlled Scene 5 tab synchronized directly with activeSubtopicId
  const activeLab01Tab: M02SearchTabId = activeSubtopicSpec.lab01TabId || 'google-ops';

  const handleLab01TabChange = (tab: M02SearchTabId) => {
    const mappedSub = LAB01_TAB_TO_SUBTOPIC[tab];
    if (mappedSub) {
      updateModule02Visual((prev) => ({
        ...prev,
        activeSubtopicId: mappedSub,
        scene3InspectedEngines: prev.scene3InspectedEngines.includes(mappedSub)
          ? prev.scene3InspectedEngines
          : [...prev.scene3InspectedEngines, mappedSub],
      }));
    }
  };

  // Build framework scenes list
  const frameworkScenes: FrameworkSceneNavItem[] = M02_VISUAL_SCENE_ORDER.map((sId) => {
    const cfg = M02_VISUAL_SCENES[sId];
    return {
      id: sId,
      shortLabel: cfg.shortLabel,
      title: cfg.title,
      truthLevel: cfg.truthLevel,
      done: isSceneDone(sId),
      visited: m02.visitedScenes.includes(sId),
      journeyStages: M02_JOURNEY_MAP[sId],
    };
  });

  // Build expandable Official CEH v13 Module 02 Syllabus Tree (Sections 01–11 -> Subtopics)
  const completedSubs = m02.completedSubtopicIds || [];
  const frameworkSyllabus: FrameworkSyllabusSection[] = useMemo(() => {
    const sec01: FrameworkSyllabusSection = {
      id: 'm02-rm-01',
      code: 'Section 01',
      title: 'Footprinting Concepts',
      topics: [
        {
          id: 'm02-sub-concepts',
          title: 'Footprinting Concepts & Attack Surface',
          status: 'active',
          badgeLabel: '3-PANEL',
          completed: m02.scene1InspectedAssets.length >= 3,
          supplementalActivities: [
            { id: 'm02-sup-cls', title: 'Scope & Query Classification', sceneId: 'm02-scene-4-classify' },
            { id: 'm02-sup-ts', title: 'Recon Troubleshooting Lab', sceneId: 'm02-scene-6-troubleshoot' },
            { id: 'm02-sup-int', title: 'Interview Readiness Prep', sceneId: 'm02-scene-7-interview' },
            { id: 'm02-sup-ass', title: 'Section 01–02 Assessment', sceneId: 'm02-scene-8-assessment' },
          ],
        },
        {
          id: 'm02-sub-scope',
          title: 'Passive vs. Active & Scope Gate',
          status: 'active',
          badgeLabel: '3-PANEL',
          completed: m02.visitedScenes.includes('m02-scene-2-scope-gate'),
        },
      ],
    };

    const sec02: FrameworkSyllabusSection = {
      id: 'm02-rm-02',
      code: 'Section 02',
      title: 'Footprinting through Search Engines',
      topics: (
        [
          'm02-sub-google',
          'm02-sub-ghdb',
          'm02-sub-ai-dorking',
          'm02-sub-vpn',
          'm02-sub-shodan',
          'm02-sub-other-engines',
        ] as M02SubtopicId[]
      ).map((sId): FrameworkSubtopicNode => {
        const sp = M02_SUBTOPIC_SPECS[sId];
        return {
          id: sId,
          title: sp.title,
          status: 'active',
          badgeLabel: 'SUBTOPIC',
          completed:
            completedSubs.includes(sId) || m02.scene3InspectedEngines.includes(sId),
        };
      }),
    };

    const remainingSections: FrameworkSyllabusSection[] = M02_OFFICIAL_ROADMAP.filter(
      (s) => s.id !== 'm02-rm-01' && s.id !== 'm02-rm-02'
    ).map((sec) => ({
      id: sec.id,
      code: sec.code,
      title: sec.title,
      topics: [
        {
          id: `${sec.id}-main`,
          title: sec.title,
          status: sec.status === 'existing_lab' ? 'legacy_lab' : 'planned',
          badgeLabel: sec.status === 'existing_lab' ? 'Lab ↗' : 'Planned',
        },
      ],
    }));

    return [sec01, sec02, ...remainingSections];
  }, [m02.scene1InspectedAssets.length, m02.visitedScenes, m02.scene3InspectedEngines, completedSubs]);

  // Rule B: Right Panel dynamically responds to BOTH active subtopic and active scene!
  const useSubtopicRightContext =
    activeSceneId === 'm02-scene-1-footprint' ||
    activeSceneId === 'm02-scene-2-scope-gate' ||
    activeSceneId === 'm02-scene-3-search-mechanics' ||
    activeSceneId === 'm02-scene-5-search-suite';

  const rightPanelContext: FrameworkRightPanelContext = useSubtopicRightContext
    ? {
        contextKey: `m02:${activeSceneId}:${activeSubtopicSpec.id}`,
        shortLabel: `${sceneCfg.shortLabel} • ${activeSubtopicSpec.shortLabel}`,
        activeSubtopicLabel: activeSubtopicSpec.title,
        explanation: activeSubtopicSpec.explanation,
        transcript: activeSubtopicSpec.transcript,
        interactionInstruction: activeSubtopicSpec.interactionInstruction,
        guidedPausePrompt: activeSubtopicSpec.guidedPausePrompt,
        adaptiveHints: activeSubtopicSpec.adaptiveHints,
      }
    : {
        contextKey: `m02:${activeSceneId}`,
        shortLabel: sceneCfg.shortLabel,
        activeSubtopicLabel: activeSubtopicSpec.title,
        explanation: sceneCfg.explanation,
        transcript: sceneCfg.transcript,
        interactionInstruction: sceneCfg.interactionInstruction,
        guidedPausePrompt: sceneCfg.guidedPausePrompt,
        adaptiveHints: M02_SCENE_FALLBACK_HINTS[activeSceneId],
      };

  const activeTs =
    M02_SCENE6_TROUBLESHOOT_ITEMS.find((t) => t.id === activeTsId) ||
    M02_SCENE6_TROUBLESHOOT_ITEMS[0];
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
    <AcademyThreePanelWorkspace
      headerBadges={
        <>
          <span className="cb-badge cb-badge-official">CEH v13 AI • Module 02 • Sections 01–02</span>
          <span className="cb-badge cb-badge-blue">Shared 3-Panel Standard</span>
          <span className="cb-badge cb-badge-supp">Mission: Atlas Meridian (CB-RECON-01)</span>
        </>
      }
      moduleTitle="Footprinting Concepts & Search Engine Intelligence"
      verifiedCompleteLabel="Sections 01–02 Verified Complete"
      headerActions={
        <>
          <button type="button" className="cb-btn cb-btn-sm" onClick={() => navigate('portfolio')}>
            <FileSpreadsheet size={13} /> Evidence Portfolio ({state.evidence.length})
          </button>
          <button type="button" className="cb-btn cb-btn-sm cb-btn-ghost" onClick={() => navigate('home')}>
            Academy Home
          </button>
        </>
      }
      language={lang}
      learningMode={m02.learningMode}
      onChangeLanguage={(nextLang) => updateModule02Visual((p) => ({ ...p, language: nextLang }))}
      onChangeLearningMode={(nextMode) => updateModule02Visual((p) => ({ ...p, learningMode: nextMode }))}
      progress={{
        label: 'M02 Sec 01–02 Progress',
        overallProgressPct: m02VisualCompletion.overallProgressPct,
        completed: m02VisualCompletion.completed,
        subtitle: `${m02VisualCompletion.criteria.filter((c) => c.met).length}/5 mastery criteria • ${state.evidence.length} EV logged`,
      }}
      scenes={frameworkScenes}
      activeSceneId={activeSceneId}
      onSelectScene={(sId) => goToScene(sId as M02VisualSceneId)}
      syllabusHeading="Official CEH v13 Module 02 Syllabus"
      syllabusSections={frameworkSyllabus}
      defaultExpandedSectionIds={['m02-rm-01', 'm02-rm-02']}
      activeSubtopicId={selectedPlannedTopic ? undefined : activeSubtopicId}
      activeSubtopicPill={activeSubtopicSpec.shortLabel}
      selectedPlannedTopic={selectedPlannedTopic}
      onSelectSyllabusTopic={(section, topic) => {
        if (topic.status === 'active') {
          const subId = topic.id as M02SubtopicId;
          // Stay in Scene 5 if student is already practicing in Scene 5 and picks another Section 02 subtopic!
          const keepPractical =
            activeSceneId === 'm02-scene-5-search-suite' &&
            Boolean(M02_SUBTOPIC_SPECS[subId]?.lab01TabId);
          selectSubtopic(subId, keepPractical ? 'm02-scene-5-search-suite' : undefined);
        } else if (topic.status === 'legacy_lab') {
          const orig = M02_OFFICIAL_ROADMAP.find((s) => s.id === section.id);
          if (orig?.linkedRoute) {
            navigate(orig.linkedRoute, { labId: orig.linkedLabId, topicId: orig.linkedTopicId });
          }
        } else {
          const orig = M02_OFFICIAL_ROADMAP.find((s) => s.id === section.id);
          setSelectedPlannedTopic({
            sectionTitle: `${section.code} — ${section.title}`,
            topicTitle: topic.title,
            description: orig?.note,
          });
        }
      }}
      onSelectSupplementalActivity={(sceneId) => goToScene(sceneId as M02VisualSceneId)}
      onReturnFromPlannedTopic={() => setSelectedPlannedTopic(null)}
      plannedTopicReturnLabel="Return to Active Module 02 Sections 01–02"
      plannedTopicFallbackMessage="This official Module 02 section is preserved in the syllabus roadmap and scheduled for upcoming expansion under the shared 3-panel framework once Sections 01–02 acceptance testing passes."
      rightPanelContext={rightPanelContext}
      externalPlaySignal={audioPlaySignal}
      instructorModeUnlocked={instructorModeUnlocked}
      mobilePanel={mobilePanel}
      onChangeMobilePanel={setMobilePanel}
    >
      {/* SCENE 1: Animated SVG Attack-Surface Topology + Org Preset Switcher */}
      {activeSceneId === 'm02-scene-1-footprint' && (
        <Scene1AtlasTopology
          language={lang}
          selectedPreset={m02.selectedOrgPreset || 'atlas-fintech'}
          onSelectPreset={(preset) =>
            updateModule02Visual((p) => ({ ...p, selectedOrgPreset: preset }))
          }
          selectedNodeId={selectedAssetId}
          inspectedNodeIds={m02.scene1InspectedAssets}
          onInspectNode={(nodeId) => {
            setSelectedAssetId(nodeId);
            updateModule02Visual((p) => {
              const nextInspected = p.scene1InspectedAssets.includes(nodeId)
                ? p.scene1InspectedAssets
                : [...p.scene1InspectedAssets, nodeId];
              return {
                ...p,
                scene1InspectedAssets: nextInspected,
                completedSubtopicIds:
                  nextInspected.length >= 3 && !(p.completedSubtopicIds || []).includes('m02-sub-concepts')
                    ? [...(p.completedSubtopicIds || []), 'm02-sub-concepts']
                    : p.completedSubtopicIds || [],
              };
            });
          }}
          onJumpToScopeGate={() => selectSubtopic('m02-sub-scope', 'm02-scene-2-scope-gate')}
        />
      )}

      {/* SCENE 2: Reused Interactive Scope & Passive vs Active Footprinting Gate */}
      {activeSceneId === 'm02-scene-2-scope-gate' && (
        <div className="cb-stack cb-m01-scene-enter">
          <div className="cb-card-blue" style={{ padding: '10px 12px', fontSize: 12.5 }}>
            <strong>Daily-Life Analogy:</strong> {M02_SUBTOPIC_SPECS['m02-sub-scope'].dailyLifeAnalogy[lang]}
          </div>
          <Section01ScopeGateVisual />
        </div>
      )}

      {/* SCENE 3: Interactive Subtopic Visual Lab + Animated Walkthroughs + Decision Checkpoints */}
      {activeSceneId === 'm02-scene-3-search-mechanics' && (
        <Scene3SearchVisualLab
          language={lang}
          activeSubtopicId={activeSubtopicId}
          inspectedSubtopicIds={m02.scene3InspectedEngines}
          completedCheckpoints={m02.scene3CompletedCheckpoints || []}
          onSelectSubtopic={(subId) => {
            updateModule02Visual((p) => ({
              ...p,
              activeSubtopicId: subId,
              scene3InspectedEngines: p.scene3InspectedEngines.includes(subId)
                ? p.scene3InspectedEngines
                : [...p.scene3InspectedEngines, subId],
            }));
          }}
          onCompleteCheckpoint={(dcId) => {
            updateModule02Visual((p) => ({
              ...p,
              scene3CompletedCheckpoints: (p.scene3CompletedCheckpoints || []).includes(dcId)
                ? p.scene3CompletedCheckpoints
                : [...(p.scene3CompletedCheckpoints || []), dcId],
            }));
          }}
          onLaunchLivePractical={(subId) => {
            selectSubtopic(subId, 'm02-scene-5-search-suite');
          }}
        />
      )}

      {/* SCENE 4: Scope & Query Classification (Hidden Answers + Retry) */}
      {activeSceneId === 'm02-scene-4-classify' && (
        <div className="cb-stack cb-m01-scene-enter">
          <div className="cb-card-blue" style={{ padding: '10px 12px', fontSize: 13 }}>
            Classify each reconnaissance action as <strong>Passive (In-Scope)</strong>,{' '}
            <strong>Active (In-Scope)</strong>, or <strong>Out-of-Scope</strong>. Answers stay hidden until submitted.
          </div>

          <div className="cb-stack-sm">
            {M02_SCENE4_CLASSIFY_ITEMS.map((item, idx) => {
              const saved = m02.scene4Classifications[item.id];
              const picked = pendingCls[item.id];
              return (
                <div key={item.id} className="cb-card cb-stack-sm">
                  <div className="cb-between">
                    <span className="cb-badge cb-badge-navy">Case {idx + 1}</span>
                    {saved && (
                      <span className={`cb-badge ${saved.correct ? 'cb-badge-green' : 'cb-badge-red'}`}>
                        {saved.correct ? <CheckCircle2 size={11} /> : <XCircle size={11} />}
                        {saved.correct ? 'Correct' : 'Retry'}
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--navy-950)' }}>
                    {item.prompt[lang]}
                  </div>
                  <div className="cb-row" style={{ gap: 6, flexWrap: 'wrap' }}>
                    {(
                      [
                        { id: 'passive_in_scope', label: 'Passive (In-Scope)' },
                        { id: 'active_in_scope', label: 'Active (In-Scope)' },
                        { id: 'out_of_scope_invalid', label: 'Out-of-Scope / Invalid' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={Boolean(saved)}
                        className={`cb-btn cb-btn-sm ${(saved?.selected || picked) === opt.id ? 'cb-btn-primary' : ''}`}
                        onClick={() => setPendingCls((p) => ({ ...p, [item.id]: opt.id }))}
                      >
                        {opt.label}
                      </button>
                    ))}
                    {!saved ? (
                      <button
                        type="button"
                        className="cb-btn cb-btn-sm cb-btn-blue"
                        disabled={!picked}
                        onClick={() => {
                          if (!picked) return;
                          const correct = picked === item.correct;
                          updateModule02Visual((p) => ({
                            ...p,
                            scene4Classifications: {
                              ...p.scene4Classifications,
                              [item.id]: {
                                selected: picked,
                                correct,
                                attempts: (p.scene4Classifications[item.id]?.attempts || 0) + 1,
                              },
                            },
                          }));
                        }}
                      >
                        <Send size={12} /> Submit
                      </button>
                    ) : (
                      !saved.correct && (
                        <button
                          type="button"
                          className="cb-btn cb-btn-sm"
                          onClick={() => {
                            setPendingCls((p) => {
                              const next = { ...p };
                              delete next[item.id];
                              return next;
                            });
                            updateModule02Visual((p) => {
                              const next = { ...p.scene4Classifications };
                              delete next[item.id];
                              return { ...p, scene4Classifications: next };
                            });
                          }}
                        >
                          <RotateCcw size={12} /> Retry
                        </button>
                      )
                    )}
                  </div>
                  {saved && (
                    <div
                      className={saved.correct ? 'cb-card-green' : 'cb-card-amber'}
                      style={{ padding: '8px 10px', fontSize: 12.5 }}
                    >
                      {saved.correct ? item.explanation[lang] : `Hint: ${item.hint}`}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SCENE 5: Subtopic-Synchronized Interactive Practical (Reuses Lab 01 + Shared CB-RECON-01 Portfolio) */}
      {activeSceneId === 'm02-scene-5-search-suite' && (
        <div className="cb-stack cb-m01-scene-enter">
          {/* Active Subtopic Context Banner (Visibly Synchronized with Left Roadmap & Right Panel) */}
          <div
            className="cb-card"
            style={{
              background: '#f8fbff',
              borderLeft: '4px solid #1d4ed8',
              padding: '10px 12px',
            }}
          >
            <div className="cb-between">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <span className="cb-badge cb-badge-blue">
                    <Sparkles size={11} /> Active Subtopic Practical
                  </span>
                  <strong style={{ fontSize: 14, color: 'var(--navy-950)' }}>
                    {activeSubtopicSpec.title}
                  </strong>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 3 }}>
                  <strong>Goal:</strong> {activeSubtopicSpec.objectives[0]} • Switching tabs below updates the Right Panel narration, hints &amp; transcript.
                </div>
              </div>
              <div className="cb-row" style={{ gap: 6 }}>
                <button
                  type="button"
                  className="cb-btn cb-btn-sm"
                  onClick={() => selectSubtopic(activeSubtopicSpec.id, 'm02-scene-3-search-mechanics')}
                >
                  Watch Visual Flow (Scene 3) <ArrowUpRight size={12} />
                </button>
                <span className="cb-badge cb-badge-green">
                  {lab01Steps.length}/{lab01Def.requiredSteps.length} steps • {state.evidence.length} EV
                </span>
              </div>
            </div>
          </div>

          {captureBanner && (
            <div
              className="cb-card-green"
              style={{ padding: '8px 12px', fontSize: 12.5, display: 'flex', alignItems: 'center', gap: 8 }}
            >
              <CheckCircle2 size={15} color="#059669" />
              <strong>{captureBanner}</strong>
              <button
                type="button"
                className="cb-btn cb-btn-sm"
                style={{ marginLeft: 'auto' }}
                onClick={() => navigate('portfolio')}
              >
                Inspect in Portfolio <ArrowUpRight size={12} />
              </button>
            </div>
          )}

          <Lab01SearchIntel
            markStep={(stepId) => {
              markLab01Step(stepId);
              markSubtopicCompleted(activeSubtopicSpec.id);
            }}
            completedSteps={lab01Steps}
            onCaptureBanner={(msg) => {
              handleCaptureBanner(msg);
              markSubtopicCompleted(activeSubtopicSpec.id);
            }}
            activeTab={activeLab01Tab}
            onTabChange={handleLab01TabChange}
          />
        </div>
      )}

      {/* SCENE 6: Recon Troubleshooting with 3-Tier Adaptive Hints + Audio Trigger */}
      {activeSceneId === 'm02-scene-6-troubleshoot' && (
        <div className="cb-stack cb-m01-scene-enter">
          <div className="cb-row" style={{ gap: 6, flexWrap: 'wrap' }}>
            {M02_SCENE6_TROUBLESHOOT_ITEMS.map((ch) => {
              const solved = m02.troubleshooting[ch.id]?.solved;
              const active = ch.id === activeTs.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  className={`cb-btn cb-btn-sm ${active ? 'cb-btn-primary' : ''}`}
                  onClick={() => {
                    setActiveTsId(ch.id);
                    setTsDraft(null);
                    setTsOutcome(null);
                  }}
                >
                  {solved ? <CheckCircle2 size={12} color={active ? '#fff' : '#059669'} /> : <Wrench size={12} />}
                  {ch.code}: {ch.category}
                </button>
              );
            })}
          </div>

          <div className="cb-card cb-stack-sm">
            <div className="cb-between">
              <strong style={{ fontSize: 15, color: 'var(--navy-950)' }}>
                {activeTs.code} — {activeTs.title}
              </strong>
              {activeTsProg.solved && <span className="cb-badge cb-badge-green">Resolved &amp; Verified</span>}
            </div>

            <div className="cb-card-amber" style={{ padding: '9px 11px', fontSize: 13 }}>
              <AlertTriangle size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
              {activeTs.symptom[lang]}
            </div>

            <div className="cb-terminal">
              {activeTs.evidence.map((line, i) => (
                <div key={i}>$ {line}</div>
              ))}
            </div>

            <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--navy-900)' }}>{activeTs.question}</div>

            <div className="cb-stack-sm">
              {activeTs.options.map((opt) => {
                const selected = tsDraft === opt.id || activeTsProg.selectedActionId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`cb-btn ${selected ? 'cb-btn-primary' : ''}`}
                    style={{ justifyContent: 'flex-start', textAlign: 'left', whiteSpace: 'normal', padding: '9px 12px' }}
                    onClick={() => setTsDraft(opt.id)}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div className="cb-row" style={{ gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="cb-btn cb-btn-blue"
                disabled={!tsDraft}
                onClick={() => {
                  const chosen = activeTs.options.find((o) => o.id === tsDraft);
                  if (!chosen) return;
                  setTsOutcome({ ok: chosen.isCorrect, text: chosen.outcome });
                  updateModule02Visual((p) => {
                    const prev = p.troubleshooting[activeTs.id] || {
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
                        [activeTs.id]: {
                          ...prev,
                          attempts: prev.attempts + 1,
                          selectedActionId: chosen.id,
                          solved: prev.solved || chosen.isCorrect,
                          hintTierRevealed: chosen.isCorrect
                            ? prev.hintTierRevealed
                            : Math.max(prev.hintTierRevealed, 1),
                        },
                      },
                    };
                  });
                }}
              >
                <Shield size={14} /> Apply Recon Decision
              </button>

              {activeTsProg.hintTierRevealed < 3 && (
                <button
                  type="button"
                  className="cb-btn"
                  onClick={() =>
                    updateModule02Visual((p) => {
                      const prev = p.troubleshooting[activeTs.id] || {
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
                          [activeTs.id]: { ...prev, hintTierRevealed: Math.min(3, prev.hintTierRevealed + 1) },
                        },
                      };
                    })
                  }
                >
                  <HelpCircle size={14} /> Adaptive Help (Tier {activeTsProg.hintTierRevealed + 1}/3)
                </button>
              )}

              <button
                type="button"
                className="cb-btn cb-btn-sm cb-btn-ghost"
                onClick={() => {
                  setAudioPlaySignal((n) => n + 1);
                  setMobilePanel('instructor');
                }}
              >
                <Headphones size={13} /> Listen to Instructor Guidance
              </button>
            </div>

            {tsOutcome && (
              <div className={tsOutcome.ok ? 'cb-card-green' : 'cb-card-amber'} style={{ padding: '9px 11px', fontSize: 13 }}>
                <strong>{tsOutcome.ok ? 'Verified:' : 'Review:'}</strong> {tsOutcome.text}
                {tsOutcome.ok && (
                  <div className="cb-mono" style={{ fontSize: 11.5, marginTop: 6, color: '#047857' }}>
                    {activeTs.postFixTelemetry}
                  </div>
                )}
              </div>
            )}

            {activeTsProg.hintTierRevealed >= 1 && (
              <div className="cb-card-blue cb-stack-sm" style={{ padding: '9px 11px', fontSize: 12.5 }}>
                <div><strong>Tier 1 Hint:</strong> {activeTs.tier1Hint}</div>
                {activeTsProg.hintTierRevealed >= 2 && (
                  <div style={{ borderTop: '1px solid #bfdbfe', paddingTop: 6 }}>
                    <strong>Tier 2 Root-Cause Chain:</strong> {activeTs.tier2Chain.broken} → {activeTs.tier2Chain.impact} | <strong>Fix:</strong> {activeTs.tier2Chain.fixed} → {activeTs.tier2Chain.result}
                  </div>
                )}
                {activeTsProg.hintTierRevealed >= 3 && (
                  <div style={{ borderTop: '1px solid #bfdbfe', paddingTop: 6 }}>
                    <strong>Tier 3 Instructor Walkthrough:</strong> {activeTs.tier3Note[lang]}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SCENE 7: Interview Preparation */}
      {activeSceneId === 'm02-scene-7-interview' && (
        <div className="cb-stack cb-m01-scene-enter">
          <div className="cb-between">
            <div className="cb-row" style={{ gap: 6, flexWrap: 'wrap' }}>
              {(['All', 'Beginner', 'Intermediate', 'Scenario-based'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  className={`cb-btn cb-btn-sm ${intLevel === lvl ? 'cb-btn-primary' : ''}`}
                  onClick={() => setIntLevel(lvl)}
                >
                  {lvl} (
                  {lvl === 'All'
                    ? M02_SCENE7_INTERVIEW_ITEMS.length
                    : M02_SCENE7_INTERVIEW_ITEMS.filter((q) => q.level === lvl).length}
                  )
                </button>
              ))}
            </div>
            <span className="cb-badge cb-badge-green">
              <Briefcase size={12} /> {m02.interviewPracticedIds.length}/{M02_SCENE7_INTERVIEW_ITEMS.length} Practiced
            </span>
          </div>

          <div className="cb-stack-sm">
            {filteredInterviews.map((q) => {
              const open = revealedIntIds.includes(q.id);
              const practiced = m02.interviewPracticedIds.includes(q.id);
              return (
                <div key={q.id} className="cb-card cb-stack-sm">
                  <div className="cb-between">
                    <div className="cb-row" style={{ gap: 6 }}>
                      <span className="cb-badge cb-badge-blue">{q.level}</span>
                      {practiced && <span className="cb-badge cb-badge-green">Practiced</span>}
                    </div>
                    <div className="cb-row" style={{ gap: 6 }}>
                      <button
                        type="button"
                        className="cb-btn cb-btn-sm"
                        onClick={() =>
                          setRevealedIntIds((p) => (p.includes(q.id) ? p.filter((x) => x !== q.id) : [...p, q.id]))
                        }
                      >
                        <Eye size={12} /> {open ? 'Hide' : 'Reveal Answer Guide'}{' '}
                        {open ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                      </button>
                      <button
                        type="button"
                        className={`cb-btn cb-btn-sm ${practiced ? 'cb-btn-primary' : ''}`}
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
                    </div>
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--navy-950)' }}>{q.question}</div>
                  {open && (
                    <div className="cb-stack-sm" style={{ borderTop: '1px solid var(--border-light)', paddingTop: 8, fontSize: 13 }}>
                      <div className="cb-card-green" style={{ padding: '8px 10px' }}>
                        <strong>Model Answer ({lang === 'en' ? 'English' : 'తెలుగు'}):</strong> {q.expectedAnswer[lang]}
                      </div>
                      <div><strong>Industry Relevance:</strong> {q.industryRelevance}</div>
                      <div style={{ color: '#b91c1c' }}>
                        <AlertCircle size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                        <strong>Avoid Mistake:</strong> {q.commonMistakes[0]}
                      </div>
                      <div className="cb-card-blue" style={{ padding: '8px 10px' }}>
                        <MessageSquare size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                        <strong>Follow-Up:</strong> {q.followUpQuestion} — <em>{q.followUpTip}</em>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SCENE 8: Section 01–02 Validation Assessment & Atlas Evidence Mastery */}
      {activeSceneId === 'm02-scene-8-assessment' && (
        <div className="cb-stack cb-m01-scene-enter">
          <div className="cb-card cb-stack-sm">
            <div className="cb-between">
              <div>
                <strong style={{ fontSize: 15, color: 'var(--navy-950)' }}>
                  Section 01–02 Knowledge Validation (Pass Mark: 80%)
                </strong>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Answered: {answeredCount}/{M02_SCENE8_QUIZ_ITEMS.length} • Attempts: {m02.assessmentAttempts.length} • Simulated in-app readiness check
                </div>
              </div>
              <div className="cb-row" style={{ gap: 8 }}>
                {latestAttempt && (
                  <span className={`cb-badge ${latestAttempt.passed ? 'cb-badge-green' : 'cb-badge-amber'}`}>
                    Latest: {latestAttempt.scorePct}% ({latestAttempt.passed ? 'PASS' : 'RETRY'})
                  </span>
                )}
                {m02.assessmentSubmitted ? (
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
                ) : (
                  <button
                    type="button"
                    className="cb-btn cb-btn-sm cb-btn-blue"
                    disabled={answeredCount < M02_SCENE8_QUIZ_ITEMS.length}
                    onClick={() =>
                      updateModule02Visual((p) => {
                        const correctCount = M02_SCENE8_QUIZ_ITEMS.filter(
                          (q) => p.assessmentAnswers[q.id] === q.correctIndex
                        ).length;
                        const scorePct = Math.round((correctCount / M02_SCENE8_QUIZ_ITEMS.length) * 100);
                        const passed = scorePct >= 80;
                        const attempt = {
                          attemptNumber: p.assessmentAttempts.length + 1,
                          submittedAt: new Date().toISOString(),
                          scorePct,
                          correctCount,
                          totalCount: M02_SCENE8_QUIZ_ITEMS.length,
                          passed,
                        };
                        return {
                          ...p,
                          assessmentSubmitted: true,
                          assessmentAttempts: [attempt, ...p.assessmentAttempts],
                          bestAssessmentScorePct: Math.max(p.bestAssessmentScorePct, scorePct),
                        };
                      })
                    }
                  >
                    <ClipboardCheck size={13} /> Submit Assessment
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="cb-stack-sm">
            {M02_SCENE8_QUIZ_ITEMS.map((q, idx) => {
              const sel = m02.assessmentAnswers[q.id];
              const isCorrect = m02.assessmentSubmitted && sel === q.correctIndex;
              return (
                <div key={q.id} className="cb-card cb-stack-sm">
                  <div className="cb-between">
                    <div className="cb-row" style={{ gap: 6 }}>
                      <span className="cb-badge cb-badge-navy">Q{idx + 1}</span>
                      <span className="cb-badge cb-badge-blue">{q.topic}</span>
                    </div>
                    {m02.assessmentSubmitted && (
                      <span className={`cb-badge ${isCorrect ? 'cb-badge-green' : 'cb-badge-red'}`}>
                        {isCorrect ? 'Correct' : 'Incorrect'}
                      </span>
                    )}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--navy-950)' }}>{q.prompt[lang]}</div>
                  <div className="cb-stack-sm" style={{ gap: 6 }}>
                    {q.options.map((opt, oIdx) => {
                      const chosen = sel === oIdx;
                      let border = chosen ? '#1d4ed8' : 'var(--border-light)';
                      let bg = chosen ? '#eff6ff' : '#ffffff';
                      if (m02.assessmentSubmitted) {
                        if (oIdx === q.correctIndex) {
                          border = '#059669';
                          bg = '#ecfdf5';
                        } else if (chosen) {
                          border = '#dc2626';
                          bg = '#fef2f2';
                        }
                      }
                      return (
                        <label
                          key={oIdx}
                          style={{
                            display: 'flex',
                            gap: 8,
                            alignItems: 'center',
                            padding: '8px 10px',
                            borderRadius: 8,
                            border: `1px solid ${border}`,
                            background: bg,
                            cursor: m02.assessmentSubmitted ? 'default' : 'pointer',
                            fontSize: 13,
                          }}
                        >
                          <input
                            type="radio"
                            name={q.id}
                            disabled={m02.assessmentSubmitted}
                            checked={chosen}
                            onChange={() =>
                              updateModule02Visual((p) => ({
                                ...p,
                                assessmentAnswers: { ...p.assessmentAnswers, [q.id]: oIdx },
                              }))
                            }
                          />
                          <span>{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                  {m02.assessmentSubmitted && (
                    <div
                      className={isCorrect ? 'cb-card-green' : 'cb-card-amber'}
                      style={{ padding: '8px 10px', fontSize: 12.5, display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'center' }}
                    >
                      <span>{q.explanation[lang]}</span>
                      {!isCorrect && (
                        <button
                          type="button"
                          className="cb-btn cb-btn-sm"
                          onClick={() => goToScene(q.revisionSceneId)}
                        >
                          Revise
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Mastery & Atlas Meridian Evidence Connection */}
          <div className="cb-card cb-stack-sm">
            <div className="cb-between">
              <strong style={{ fontSize: 14.5, color: 'var(--navy-950)' }}>
                Sections 01–02 Mastery &amp; Atlas Meridian Evidence Summary
              </strong>
              <span className={`cb-badge ${m02VisualCompletion.completed ? 'cb-badge-green' : 'cb-badge-blue'}`}>
                {m02VisualCompletion.overallProgressPct}% • {m02VisualCompletion.completed ? 'COMPLETE' : 'IN PROGRESS'}
              </span>
            </div>
            <div className="cb-stack-sm">
              {m02VisualCompletion.criteria.map((c) => (
                <div
                  key={c.id}
                  className="cb-between"
                  style={{
                    padding: '7px 10px',
                    borderRadius: 8,
                    background: c.met ? '#ecfdf5' : '#f8fafc',
                    border: `1px solid ${c.met ? '#a7f3d0' : 'var(--border-light)'}`,
                    fontSize: 12.5,
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {c.met ? <CheckCircle2 size={14} color="#059669" /> : <ShieldAlert size={14} color="#64748b" />}
                    <strong>{c.label}</strong>
                  </span>
                  <span className="cb-muted">{c.detail}</span>
                </div>
              ))}
            </div>
            <div className="cb-row" style={{ gap: 8 }}>
              <button type="button" className="cb-btn cb-btn-sm cb-btn-primary" onClick={() => navigate('portfolio')}>
                <FileSpreadsheet size={13} /> Open CB-RECON-01 Evidence Portfolio ({state.evidence.length})
              </button>
              <button type="button" className="cb-btn cb-btn-sm" onClick={() => navigate('labs', { labId: 'lab-02' })}>
                Continue to Lab 02 (Internet Research) <ArrowUpRight size={13} />
              </button>
            </div>
          </div>
        </div>
      )}
    </AcademyThreePanelWorkspace>
  );
};
