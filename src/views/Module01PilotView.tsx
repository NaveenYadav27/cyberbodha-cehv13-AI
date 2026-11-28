import React, { useMemo, useState } from 'react';
import { Sliders } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { OFFICIAL_M01_SYLLABUS } from '../data/module01Syllabus';
import {
  resolveOrgScenario,
  SCENE4_CLASSIFICATION_ITEMS,
} from '../data/module01PilotData';
import {
  CiaPillar,
  PilotSceneId,
} from '../types/module01Pilot';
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
import { Scene1OrganizationMap } from '../components/m01/Scene1OrganizationMap';
import { Scene2Incidents } from '../components/m01/Scene2Incidents';
import { Scene3CiaTriad } from '../components/m01/Scene3CiaTriad';
import { Scene4Classification } from '../components/m01/Scene4Classification';
import { Scene5Simulator } from '../components/m01/Scene5Simulator';
import { Scene6Troubleshooting } from '../components/m01/Scene6Troubleshooting';
import { Scene7InterviewPrep } from '../components/m01/Scene7InterviewPrep';
import { Scene8Assessment } from '../components/m01/Scene8Assessment';

const M01_JOURNEY_MAP: Record<PilotSceneId, AcademyJourneyStageId[]> = {
  'scene-1-scenario': ['understand', 'visualize', 'learn'],
  'scene-2-incidents': ['understand', 'watch', 'learn'],
  'scene-3-cia-triad': ['understand', 'visualize', 'watch', 'learn'],
  'scene-4-classify': ['practice', 'explore'],
  'scene-5-simulator': ['practice', 'explore', 'apply'],
  'scene-6-troubleshoot': ['explore', 'apply'],
  'scene-7-interview': ['interview'],
  'scene-8-assessment': ['assess'],
};

const M01_SCENE_ADAPTIVE_HINTS: Record<PilotSceneId, FrameworkAdaptiveHint[]> = {
  'scene-1-scenario': [
    {
      tier: 1,
      text: {
        en: 'Click any glowing node on the organization map to inspect what sensitive assets flow through it.',
        te: 'సంస్థ నెట్‌వర్క్ మ్యాప్‌లోని ఏదైనా నోడ్‌పై క్లిక్ చేసి అందులోని సున్నితమైన డేటాను పరిశీలించండి.',
      },
    },
    {
      tier: 2,
      text: {
        en: 'Try switching organization presets (University, Hospital, Bank, Company) to see how CIA priorities stay universal across industries.',
        te: 'యూనివర్సిటీ, హాస్పిటల్, బ్యాంక్, కంపెనీ ప్రీసెట్‌లను మార్చి CIA ప్రాధాన్యతలు ఎలా ఒకేలా ఉంటాయో చూడండి.',
      },
    },
  ],
  'scene-2-incidents': [
    {
      tier: 1,
      text: {
        en: 'Compare who saw the data (Confidentiality), whether the data changed (Integrity), and whether users could still reach the service (Availability).',
        te: 'డేటాను ఎవరు చూశారు (Confidentiality), డేటా మారిందా (Integrity), సర్వీస్ అందుబాటులో ఉందా (Availability) అనేది పోల్చండి.',
      },
    },
    {
      tier: 2,
      text: {
        en: 'Inspect all three incidents so you can distinguish root impact before moving to the CIA Triad visual lab.',
        te: 'CIA ట్రయాడ్ విజువల్ ల్యాబ్‌కు వెళ్లే ముందు మూడు సంఘటనల ప్రభావాన్ని గమనించండి.',
      },
    },
  ],
  'scene-3-cia-triad': [
    {
      tier: 1,
      text: {
        en: 'Click Confidentiality, Integrity, and Availability on the triangle — each pillar opens its own animated visual lab below.',
        te: 'త్రికోణంలోని Confidentiality, Integrity, Availability పై క్లిక్ చేయండి — ప్రతి స్తంభానికి క్రింద యానిమేటెడ్ విజువల్ ల్యాబ్ తెరుచుకుంటుంది.',
      },
    },
    {
      tier: 2,
      text: {
        en: 'Complete the Student Decision Checkpoint inside the pillar lab, then try "Open in Scene 5 SOC Lab" to test that exact control live.',
        te: 'స్టూడెంట్ డిసిషన్ చెక్‌పాయింట్ పూర్తి చేసి, "Open in Scene 5 SOC Lab" ద్వారా ఆ కంట్రోల్‌ను లైవ్‌లో పరీక్షించండి.',
      },
    },
  ],
  'scene-4-classify': [
    {
      tier: 1,
      text: {
        en: 'Ask: Was a secret exposed (C), was a record silently altered (I), or was a service taken offline (A)?',
        te: 'రహస్య సమాచారం లీక్ అయిందా (C), డేటా మార్చబడిందా (I), లేక సర్వీస్ ఆగిపోయిందా (A) అని ఆలోచించండి.',
      },
    },
    {
      tier: 2,
      text: {
        en: 'Focus on the primary security failure described in each scenario — you can retry any missed case after reading the feedback.',
        te: 'ప్రతి సందర్భంలో ప్రధాన భద్రతా లోపంపై దృష్టి పెట్టండి — తప్పు అయినా మళ్ళీ ప్రయత్నించవచ్చు.',
      },
    },
  ],
  'scene-5-simulator': [
    {
      tier: 1,
      text: {
        en: 'Start in Mission 01: trigger the attack first with controls OFF, observe the animated path & SIEM alert, then switch to SOC Analyst to investigate.',
        te: 'మిషన్ 01లో ముందుగా కంట్రోల్స్ OFF లో ఉంచి అటాక్ ట్రిగ్గర్ చేసి, SIEM అలర్ట్ మరియు SOC Analyst విచారణను చూడండి.',
      },
    },
    {
      tier: 2,
      text: {
        en: 'Switch to System Administrator to enable RBAC Least Privilege + AES-256 (or SHA-256 / Failover), then replay the attack to prove remediation.',
        te: 'System Administrator లో RBAC + AES-256 (లేదా SHA-256 / Failover) ఆన్ చేసి అటాక్‌ను మళ్ళీ పరీక్షించండి.',
      },
    },
  ],
  'scene-6-troubleshoot': [
    {
      tier: 1,
      text: {
        en: 'Match the broken control to the symptom: missing RBAC/TLS causes exposure, missing hashes/audit logs hide tampering, and single servers cause outages.',
        te: 'లక్షణాలను సరైన కంట్రోల్‌తో సరిపోల్చండి: RBAC/TLS లోపం లీక్‌కు, హాష్ లోపం ట్యాంపరింగ్‌కు, సింగిల్ సర్వర్ ఔటేజ్‌కు కారణమవుతుంది.',
      },
    },
    {
      tier: 2,
      text: {
        en: 'Use the progressive hint tiers inside each ticket if you are stuck before submitting your remediation choice.',
        te: 'సందేహం ఉంటే ప్రతి టికెట్‌లోని క్రమంగా వచ్చే హింట్‌లను ఉపయోగించండి.',
      },
    },
  ],
  'scene-7-interview': [
    {
      tier: 1,
      text: {
        en: 'Explain the definition in plain language first, then give one concrete control (e.g., RBAC + AES-256, SHA-256, Redundancy) and one business consequence.',
        te: 'ముందుగా సాధారణ భాషలో నిర్వచనం చెప్పి, ఆపై ఒక కంట్రోల్ మరియు వ్యాపార ప్రభావాన్ని వివరించండి.',
      },
    },
  ],
  'scene-8-assessment': [
    {
      tier: 1,
      text: {
        en: 'Read each scenario carefully to identify which CIA pillar was impacted first and which control directly prevents it.',
        te: 'ప్రతి ప్రశ్నలో ఏ CIA స్తంభం ప్రభావితమైందో మరియు ఏ కంట్రోల్ దాన్ని నివారిస్తుందో జాగ్రత్తగా చదవండి.',
      },
    },
  ],
};

export const Module01PilotView: React.FC = () => {
  const { state, pilotCompletion, instructorModeUnlocked, updateModule01Pilot, navigate } = useApp();
  const pilot = state.module01Pilot;
  const studio = pilot.studio;
  const org = useMemo(() => resolveOrgScenario(studio), [studio]);

  const [selectedPlannedTopic, setSelectedPlannedTopic] = useState<FrameworkPlannedSelection | null>(
    null
  );
  const [scene2FocusIncident, setScene2FocusIncident] = useState<CiaPillar | undefined>(undefined);
  const [scene5FocusMissionId, setScene5FocusMissionId] = useState<string | undefined>(undefined);
  const [mobilePanel, setMobilePanel] = useState<'roadmap' | 'workspace' | 'instructor'>('workspace');
  const [audioPlaySignal, setAudioPlaySignal] = useState(0);

  const orderedSceneIds = studio.sceneOrder;
  const activeSceneId = pilot.activeSceneId;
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

  const frameworkScenes: FrameworkSceneNavItem[] = orderedSceneIds.map((sId) => {
    const cfg = studio.scenes[sId];
    return {
      id: sId,
      shortLabel: cfg.shortLabel,
      title: cfg.title,
      truthLevel: cfg.truthLevel,
      done: isSceneInteractionMet(sId),
      visited: pilot.visitedScenes.includes(sId),
      journeyStages: M01_JOURNEY_MAP[sId],
    };
  });

  const frameworkSyllabus: FrameworkSyllabusSection[] = useMemo(
    () =>
      OFFICIAL_M01_SYLLABUS.map((section) => ({
        id: section.id,
        code: section.code,
        title: section.title,
        topics: section.topics.map((topic): FrameworkSubtopicNode => ({
          id: topic.id,
          title: topic.title,
          status: topic.status === 'active_pilot' ? 'active' : 'planned',
          badgeLabel: topic.status === 'active_pilot' ? 'PILOT' : 'Planned',
          completed: topic.status === 'active_pilot' && pilotCompletion.lessonCompleted,
          children: topic.children?.map((ch) => ({
            id: ch.id,
            title: ch.title,
            status: 'planned',
            badgeLabel: 'Planned',
          })),
          supplementalActivities: topic.supplementalActivities?.map((act) => ({
            id: act.id,
            title: act.title,
            sceneId: act.sceneId,
          })),
        })),
      })),
    [pilotCompletion.lessonCompleted]
  );

  const activeAudioAsset = studio.audioAssets.find(
    (a) => a.sceneId === activeSceneId && a.language === pilot.language
  );

  const scene6AudioAsset = studio.audioAssets.find(
    (a) => a.sceneId === 'scene-6-troubleshoot' && a.language === pilot.language
  );

  const rightPanelContext: FrameworkRightPanelContext = {
    contextKey: `m01:${activeSceneId}`,
    shortLabel: activeSceneConfig.shortLabel,
    activeSubtopicLabel: 'Elements of Information Security (CIA Triad)',
    explanation: activeSceneConfig.explanation,
    transcript: activeSceneConfig.transcript,
    interactionInstruction: activeSceneConfig.interactionInstruction,
    guidedPausePrompt: activeSceneConfig.guidedPausePrompt,
    adaptiveHints: M01_SCENE_ADAPTIVE_HINTS[activeSceneId],
    audioAsset: activeAudioAsset,
  };

  return (
    <AcademyThreePanelWorkspace
      headerBadges={
        <>
          <span className="cb-badge cb-badge-official">CEH v13 AI • Module 01 • Section 01</span>
          <span className="cb-badge cb-badge-blue">Pilot Lesson ({studio.currentVersion})</span>
        </>
      }
      moduleTitle="Elements of Information Security — Understanding the CIA Triad"
      verifiedCompleteLabel="Lesson Verified Complete"
      headerActions={
        <>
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
        </>
      }
      language={pilot.language}
      learningMode={pilot.learningMode}
      onChangeLanguage={(lang) => updateModule01Pilot((prev) => ({ ...prev, language: lang }))}
      onChangeLearningMode={(mode) => updateModule01Pilot((prev) => ({ ...prev, learningMode: mode }))}
      progress={{
        label: 'Pilot Lesson Progress',
        overallProgressPct: pilotCompletion.overallProgressPct,
        completed: pilotCompletion.lessonCompleted,
        subtitle: `${pilotCompletion.criteria.filter((c) => c.met).length}/5 completion criteria met`,
      }}
      scenes={frameworkScenes}
      activeSceneId={activeSceneId}
      onSelectScene={(sId) => goToScene(sId as PilotSceneId)}
      syllabusHeading="Official CEH v13 Module 01 Syllabus"
      syllabusSections={frameworkSyllabus}
      defaultExpandedSectionIds={['m01-sec-01']}
      activeSubtopicId={selectedPlannedTopic ? undefined : 'm01-t-elements'}
      activeSubtopicPill="Elements of Information Security"
      selectedPlannedTopic={selectedPlannedTopic}
      onSelectSyllabusTopic={(section, topic) => {
        if (topic.status === 'active') {
          setSelectedPlannedTopic(null);
        } else {
          setSelectedPlannedTopic({
            sectionTitle: `${section.code} — ${section.title}`,
            topicTitle: topic.title,
          });
        }
      }}
      onSelectSupplementalActivity={(sceneId) => goToScene(sceneId as PilotSceneId)}
      onReturnFromPlannedTopic={() => setSelectedPlannedTopic(null)}
      plannedTopicReturnLabel="Return to Active Pilot: Elements of Information Security"
      plannedTopicFallbackMessage="This official EC-Council CEH v13 Module 01 topic is preserved verbatim in the syllabus hierarchy and scheduled for upcoming expansion once the Elements of Information Security pilot is validated. It is honestly marked Planned / Locked and never presented as complete."
      rightPanelContext={rightPanelContext}
      externalPlaySignal={audioPlaySignal}
      instructorModeUnlocked={instructorModeUnlocked}
      onOpenInstructorStudio={instructorModeUnlocked ? () => navigate('m01-studio') : undefined}
      mobilePanel={mobilePanel}
      onChangeMobilePanel={setMobilePanel}
    >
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
    </AcademyThreePanelWorkspace>
  );
};
