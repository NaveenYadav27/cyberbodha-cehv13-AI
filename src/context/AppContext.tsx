import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  CompetencyStatus,
  CurriculumNode,
  EvidenceRecord,
  InstructorObservation,
  LearningStage,
  MentorMessage,
  NavRoute,
  ReportDraft,
  ReportFinding,
  StudentFeedbackEntry,
  StudentState,
  TopicStatus,
} from '../types/app';
import { clearStudentState, loadStudentState, saveStudentState } from '../storage/db';
import {
  OFFICIAL_SYLLABUS_PENDING_NOTE,
  SUPPLEMENTARY_CURRICULUM_NODES,
} from '../data/curriculum';
import { LABS_CATALOG } from '../data/labsData';
import { TROUBLESHOOTING_SCENARIOS } from '../data/troubleshootingData';
import { KNOWLEDGE_QUESTIONS, PRACTICAL_ASSESSMENT_CHECKS } from '../data/assessmentData';
import {
  computePilotCompletion,
  createInitialModule01PilotState,
  PilotCompletionSummary,
} from '../data/module01PilotData';
import { Module01PilotState } from '../types/module01Pilot';
import { Module02VisualState } from '../types/module02Visual';
import {
  computeM02VisualCompletion,
  createInitialModule02VisualState,
  M02VisualCompletionSummary,
} from '../data/module02VisualData';
import { IS_PUBLIC_STUDENT_BUILD } from '../config/appMode';

export interface CompetencyItem {
  id: string;
  name: string;
  score: number; // 0-100 derived strictly from real interactions
  status: CompetencyStatus;
  supportingEvidence: string[];
  gaps: string[];
  recommendedNext: { label: string; route: NavRoute; targetId?: string };
}

export interface DerivedMetrics {
  overallCompletionPct: number;
  topicsExploredCount: number;
  totalTopicsCount: number;
  labsCompletedCount: number;
  totalLabsCount: number;
  evidenceCount: number;
  troubleshootingSolvedCount: number;
  totalTroubleshootingCount: number;
  knowledgeScorePct: number;
  practicalScorePct: number;
  evidenceScorePct: number;
  troubleshootingScorePct: number;
  independenceScorePct: number;
  hintDependencyLabel: 'Low (Independent)' | 'Moderate' | 'High (Guided)' | 'Not assessed';
  competencies: CompetencyItem[];
  verifiedCompetenciesCount: number;
  reportCompletionPct: number;
  stageProgression: { stage: string; pct: number; detail: string }[];
  todaysMission: {
    title: string;
    reason: string;
    ctaLabel: string;
    route: NavRoute;
    topicId?: string;
    labId?: string;
  };
}

export function createInitialStudentState(): StudentState {
  const now = new Date().toISOString();
  return {
    schemaVersion: 1,
    studentIdentity: {
      displayName: '',
      studentId: 'CB-STU-' + Math.floor(1000 + Math.random() * 9000),
      cohort: 'CEH v13 AI — Classroom Pilot',
    },
    navigation: {
      lastRoute: 'home',
      currentTopicId: 'm02-foundations',
      currentStage: 'learn',
      currentConceptId: 'dns-architecture',
      currentLabId: 'lab-01',
    },
    officialSyllabus: {
      status: 'pending',
      sourceTitle: 'Pending Official EC-Council Module 02 Import',
      sourceVersion: 'Not imported yet',
      importedAt: null,
      importedBy: null,
      nodes: [],
    },
    topicProgress: {},
    conceptsExplored: [],
    labProgress: {},
    workspaceQueriesRun: [],
    evidence: [],
    ticket: {
      ticketId: 'CB-RECON-01',
      status: 'Open',
      scopeConfirmed: false,
      completedTasks: [],
      collectionPlan: '',
      confirmedFacts: [],
      assumptionsFlagged: [],
      limitationsNote: '',
      managerBrief: '',
      submittedAt: null,
    },
    troubleshooting: {},
    assessment: {
      knowledgeAnswers: {},
      knowledgeSubmitted: false,
      knowledgeScore: 0,
      knowledgeAttempts: 0,
      practicalCompletedIds: [],
      independentChallenge: {
        plan: '',
        executedQueries: [],
        findings: '',
        limitations: '',
        submitted: false,
        score: 0,
        hintsUsed: 0,
      },
      lastAttemptAt: null,
    },
    reportDraft: {
      title: 'External Footprint & Reconnaissance Review — Atlas Meridian Systems',
      analystName: '',
      organizationTarget: 'Atlas Meridian Systems, Inc. (atlasmeridian.example)',
      reportDate: now.slice(0, 10),
      executiveSummary: '',
      scopeAndAuthorization:
        'Authorized passive-first footprint review covering atlasmeridian.example, atlas-dev.example, and 198.51.100.0/24 (AS64512). Third-party CDN/SaaS vendors, divested entities (NordData), and active exploitation are strictly out of scope.',
      methodology:
        'Followed CyberBodha 8-stage workflow: Scope Verification → Collection Planning → Passive Search & Public Research → WHOIS/RDAP & DNS Analysis → Authorized Route Observation → Email Infrastructure Review → Correlation → Evidence-Backed Reporting.',
      informationSources: '',
      domainDnsSummary: '',
      networkSummary: '',
      emailSummary: '',
      publicInfoSummary: '',
      correlatedSummary: '',
      riskExposureSummary: '',
      limitations: '',
      recommendations: '',
      conclusion: '',
      findings: [],
    },
    mentorMessages: [
      {
        id: 'welcome-mentor',
        role: 'mentor',
        mode: 'Guided Mentor Prototype',
        text: 'Welcome to CyberBodha Module 02! I am a rule-based Guided Mentor Prototype (no live external LLM is connected). I track your current topic, lab, evidence, and troubleshooting attempts to give contextual explanations, progressive hints, and Telugu summaries.',
        contextSnapshot: 'Route: Mission Control | Module 02',
        timestamp: now,
      },
    ],
    mentorHintsUsed: 0,
    studentFeedback: [],
    instructorObservations: [],
    module01Pilot: createInitialModule01PilotState(),
    module02Visual: createInitialModule02VisualState(),
    updatedAt: now,
  };
}

interface AppContextValue {
  state: StudentState;
  activeCurriculum: CurriculumNode[];
  saveStatus: 'saved' | 'saving' | 'error';
  storageEngine: 'indexeddb' | 'localstorage' | 'none';
  metrics: DerivedMetrics;
  pilotCompletion: PilotCompletionSummary;
  m02VisualCompletion: M02VisualCompletionSummary;
  instructorModeUnlocked: boolean;
  instructorModalOpen: boolean;
  setInstructorModalOpen: (open: boolean) => void;
  unlockInstructorMode: (pin: string) => { ok: boolean; error?: string };
  lockInstructorMode: () => void;
  mentorDrawerOpen: boolean;
  setMentorDrawerOpen: (open: boolean) => void;
  navigate: (route: NavRoute, opts?: { topicId?: string; stage?: LearningStage; conceptId?: string; labId?: string }) => void;
  updateModule01Pilot: (updater: (prev: Module01PilotState) => Module01PilotState) => void;
  updateModule02Visual: (updater: (prev: Module02VisualState) => Module02VisualState) => void;
  updateStudentIdentity: (patch: Partial<StudentState['studentIdentity']>) => void;
  visitTopicStage: (topicId: string, stage: LearningStage) => void;
  markTopicCheckpoint: (topicId: string, type: 'perform' | 'troubleshoot' | 'prove', value?: string) => void;
  markConceptExplored: (conceptId: string) => void;
  updateLabProgress: (labId: string, updater: (prev: StudentState['labProgress'][string]) => StudentState['labProgress'][string]) => void;
  recordWorkspaceQuery: (tool: string, query: string) => void;
  addEvidence: (record: Omit<EvidenceRecord, 'id' | 'createdAt'>) => EvidenceRecord;
  deleteEvidence: (id: string) => void;
  updateTicket: (updater: (prev: StudentState['ticket']) => StudentState['ticket']) => void;
  updateTroubleshooting: (
    scenarioId: string,
    updater: (prev: StudentState['troubleshooting'][string]) => StudentState['troubleshooting'][string]
  ) => void;
  updateAssessment: (updater: (prev: StudentState['assessment']) => StudentState['assessment']) => void;
  updateReportDraft: (patch: Partial<ReportDraft>) => void;
  addReportFinding: (finding: Omit<ReportFinding, 'id'>) => void;
  updateReportFinding: (id: string, patch: Partial<ReportFinding>) => void;
  deleteReportFinding: (id: string) => void;
  addMentorMessage: (msg: Omit<MentorMessage, 'id' | 'timestamp'>, countAsHint?: boolean) => void;
  importOfficialSyllabus: (sourceTitle: string, nodes: CurriculumNode[], importedBy: string) => void;
  clearOfficialSyllabus: () => void;
  addStudentFeedback: (entry: Omit<StudentFeedbackEntry, 'id' | 'submittedAt'>) => void;
  addInstructorObservation: (entry: Omit<InstructorObservation, 'id' | 'recordedAt'>) => void;
  exportAllDataJson: () => string;
  importAllDataJson: (raw: string) => { ok: boolean; error?: string };
  resetAllData: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

function computeTopicStatus(rec?: StudentState['topicProgress'][string]): TopicStatus {
  if (!rec) return 'not_started';
  if (rec.proveSubmission.trim().length >= 20 && rec.performPassed && rec.troubleshootPassed) {
    return 'verified';
  }
  if (rec.performPassed && rec.troubleshootPassed) return 'completed';
  if (rec.performPassed || rec.stagesVisited.includes('perform')) return 'practiced';
  if (rec.stagesVisited.length > 0) return 'learning';
  return 'not_started';
}

function scoreToCompetencyStatus(score: number, hasEvidence: boolean, independent: boolean): CompetencyStatus {
  if (score <= 0) return 'Not assessed';
  if (score < 35) return 'Learning';
  if (score < 65 || !hasEvidence) return 'Guided performance';
  if (score < 85 || !independent) return 'Developing independence';
  return 'Independently demonstrated';
}

const INSTRUCTOR_SESSION_KEY = 'cb_instructor_session_v1';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<StudentState>(() => createInitialStudentState());
  const [hydrated, setHydrated] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');
  const [storageEngine, setStorageEngine] = useState<'indexeddb' | 'localstorage' | 'none'>('none');
  const [mentorDrawerOpen, setMentorDrawerOpen] = useState(false);
  const [instructorModeUnlocked, setInstructorModeUnlocked] = useState<boolean>(() => {
    if (IS_PUBLIC_STUDENT_BUILD) return false;
    try {
      return window.sessionStorage.getItem(INSTRUCTOR_SESSION_KEY) === 'unlocked';
    } catch {
      return false;
    }
  });
  const [instructorModalOpen, setInstructorModalOpen] = useState(false);
  const saveTimer = useRef<number | null>(null);

  // URL shortcut (?mode=instructor or ?instructor=1) ONLY opens the PIN challenge modal in classroom builds; completely disabled in public student builds.
  useEffect(() => {
    if (IS_PUBLIC_STUDENT_BUILD) return;
    try {
      const params = new URLSearchParams(window.location.search);
      if (
        (params.get('mode') === 'instructor' || params.get('instructor') === '1') &&
        !instructorModeUnlocked
      ) {
        setInstructorModalOpen(true);
      }
    } catch {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let active = true;
    loadStudentState().then(({ state: loaded, engine }) => {
      if (!active) return;
      setStorageEngine(engine);
      if (loaded && loaded.schemaVersion === 1) {
        setState((prev) => {
          const mergedNav = { ...prev.navigation, ...(loaded.navigation || {}) };
          if (IS_PUBLIC_STUDENT_BUILD && mergedNav.lastRoute === 'm01-studio') {
            mergedNav.lastRoute = 'm01-pilot';
          }
          return {
          ...prev,
          ...loaded,
          navigation: mergedNav,
          ticket: { ...prev.ticket, ...(loaded.ticket || {}) },
          assessment: {
            ...prev.assessment,
            ...(loaded.assessment || {}),
            independentChallenge: {
              ...prev.assessment.independentChallenge,
              ...(loaded.assessment?.independentChallenge || {}),
            },
          },
          reportDraft: { ...prev.reportDraft, ...(loaded.reportDraft || {}) },
          officialSyllabus: { ...prev.officialSyllabus, ...(loaded.officialSyllabus || {}) },
          module01Pilot: loaded.module01Pilot
            ? {
                ...prev.module01Pilot,
                ...loaded.module01Pilot,
                simulator: {
                  ...prev.module01Pilot.simulator,
                  ...(loaded.module01Pilot.simulator || {}),
                  controls: {
                    ...prev.module01Pilot.simulator.controls,
                    ...(loaded.module01Pilot.simulator?.controls || {}),
                  },
                },
                studio: {
                  ...prev.module01Pilot.studio,
                  ...(loaded.module01Pilot.studio || {}),
                  scenes: {
                    ...prev.module01Pilot.studio.scenes,
                    ...(loaded.module01Pilot.studio?.scenes || {}),
                  },
                },
              }
            : prev.module01Pilot,
          module02Visual: loaded.module02Visual
            ? { ...prev.module02Visual, ...loaded.module02Visual }
            : prev.module02Visual,
        };
        });
      }
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    setSaveStatus('saving');
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      saveStudentState(state).then((res) => {
        if (res.ok) {
          setSaveStatus('saved');
          if (res.engine === 'indexeddb' || res.engine === 'localstorage') {
            setStorageEngine(res.engine);
          }
        } else {
          setSaveStatus('error');
        }
      });
    }, 280);
    return () => {
      if (saveTimer.current) window.clearTimeout(saveTimer.current);
    };
  }, [state, hydrated]);

  const activeCurriculum = useMemo<CurriculumNode[]>(() => {
    if (state.officialSyllabus.status === 'imported' && state.officialSyllabus.nodes.length > 0) {
      return state.officialSyllabus.nodes;
    }
    return SUPPLEMENTARY_CURRICULUM_NODES;
  }, [state.officialSyllabus]);

  const metrics = useMemo<DerivedMetrics>(() => {
    const learnableTopics = SUPPLEMENTARY_CURRICULUM_NODES.filter((n) => n.parentId !== null);
    const totalTopicsCount = learnableTopics.length;
    const topicsExploredCount = learnableTopics.filter((n) => {
      const rec = state.topicProgress[n.id];
      return rec && rec.stagesVisited.length > 0;
    }).length;
    const topicsCompletedCount = learnableTopics.filter((n) => {
      const st = computeTopicStatus(state.topicProgress[n.id]);
      return st === 'completed' || st === 'verified';
    }).length;

    const totalLabsCount = LABS_CATALOG.length;
    const labsCompletedCount = LABS_CATALOG.filter((l) => state.labProgress[l.id]?.completed).length;

    const evidenceCount = state.evidence.length;
    const qualityEvidenceCount = state.evidence.filter(
      (e) => e.finding.trim().length > 10 && e.interpretation.trim().length > 10 && e.limitations.trim().length > 5
    ).length;

    const totalTroubleshootingCount = TROUBLESHOOTING_SCENARIOS.length;
    const troubleshootingSolvedCount = TROUBLESHOOTING_SCENARIOS.filter(
      (s) => state.troubleshooting[s.id]?.verified
    ).length;

    const totalHints =
      state.mentorHintsUsed +
      Object.values(state.troubleshooting).reduce((acc, t) => acc + (t.hintsUsed || 0), 0) +
      (state.assessment.independentChallenge.hintsUsed || 0);

    // Practical auto-checks
    const distinctTools = new Set(state.workspaceQueriesRun.map((q) => q.tool)).size;
    const practicalPassMap: Record<string, boolean> = {
      'prac-scope': state.ticket.scopeConfirmed,
      'prac-tools': distinctTools >= 4,
      'prac-evidence': qualityEvidenceCount >= 4,
      'prac-labs': labsCompletedCount >= 5,
      'prac-trouble': troubleshootingSolvedCount >= 3,
      'prac-report':
        state.reportDraft.executiveSummary.trim().length >= 30 &&
        state.reportDraft.limitations.trim().length >= 20 &&
        state.reportDraft.findings.length >= 2,
    };
    const practicalPassedCount = PRACTICAL_ASSESSMENT_CHECKS.filter((p) => practicalPassMap[p.id]).length;
    const practicalScorePct = Math.round((practicalPassedCount / PRACTICAL_ASSESSMENT_CHECKS.length) * 100);

    const knowledgeScorePct = state.assessment.knowledgeSubmitted
      ? Math.round((state.assessment.knowledgeScore / KNOWLEDGE_QUESTIONS.length) * 100)
      : 0;

    const evidenceScorePct = Math.min(100, Math.round((qualityEvidenceCount / 6) * 100));
    const troubleshootingScorePct = Math.round(
      (troubleshootingSolvedCount / totalTroubleshootingCount) * 100
    );

    const indSubmitted = state.assessment.independentChallenge.submitted;
    const indRaw = indSubmitted ? state.assessment.independentChallenge.score : 0;
    const hintPenalty = Math.min(30, totalHints * 3);
    const independenceScorePct =
      indSubmitted || troubleshootingSolvedCount > 0 || labsCompletedCount > 0
        ? Math.max(
            0,
            Math.min(
              100,
              Math.round(
                (indRaw * 0.5 + practicalScorePct * 0.3 + troubleshootingScorePct * 0.2) - hintPenalty * 0.4
              )
            )
          )
        : 0;

    const hintDependencyLabel: DerivedMetrics['hintDependencyLabel'] =
      troubleshootingSolvedCount === 0 && !indSubmitted && totalHints === 0
        ? 'Not assessed'
        : totalHints <= 2
        ? 'Low (Independent)'
        : totalHints <= 6
        ? 'Moderate'
        : 'High (Guided)';

    // Report completion calculation across student-authored sections (excludes pre-filled scope/methodology boilerplate)
    const reportFields = [
      state.reportDraft.executiveSummary,
      state.reportDraft.informationSources,
      state.reportDraft.domainDnsSummary,
      state.reportDraft.networkSummary,
      state.reportDraft.emailSummary,
      state.reportDraft.publicInfoSummary,
      state.reportDraft.correlatedSummary,
      state.reportDraft.riskExposureSummary,
      state.reportDraft.limitations,
      state.reportDraft.recommendations,
      state.reportDraft.conclusion,
    ];
    const filledReportFields = reportFields.filter((f) => f.trim().length >= 15).length;
    const reportCompletionPct = Math.round(
      ((filledReportFields + Math.min(2, state.reportDraft.findings.length)) / (reportFields.length + 2)) * 100
    );

    // Overall weighted completion (strictly from real actions!)
    const overallCompletionPct = Math.round(
      (topicsExploredCount / totalTopicsCount) * 20 +
        (labsCompletedCount / totalLabsCount) * 30 +
        (troubleshootingSolvedCount / totalTroubleshootingCount) * 15 +
        (Math.min(6, qualityEvidenceCount) / 6) * 15 +
        (knowledgeScorePct / 100) * 10 +
        (reportCompletionPct / 100) * 10
    );

    // 9 Competencies (Section 15) — never based solely on viewing pages
    const competencies: CompetencyItem[] = [
      {
        id: 'comp-concept',
        name: 'Concept understanding',
        score: Math.round((topicsCompletedCount / totalTopicsCount) * 50 + knowledgeScorePct * 0.5),
        status: scoreToCompetencyStatus(
          Math.round((topicsCompletedCount / totalTopicsCount) * 50 + knowledgeScorePct * 0.5),
          state.assessment.knowledgeSubmitted || topicsCompletedCount > 0,
          knowledgeScorePct >= 80 && topicsCompletedCount >= 5
        ),
        supportingEvidence: [
          `${topicsCompletedCount}/${totalTopicsCount} topics with completed Perform/Troubleshoot checkpoints`,
          state.assessment.knowledgeSubmitted
            ? `Knowledge Assessment: ${knowledgeScorePct}%`
            : 'Knowledge Assessment not yet submitted',
        ],
        gaps:
          knowledgeScorePct < 80
            ? ['Complete Knowledge Assessment with ≥ 80% accuracy', 'Finish interactive checkpoints in Learn']
            : [],
        recommendedNext: { label: 'Take Knowledge Assessment', route: 'assessment' },
      },
      {
        id: 'comp-tools',
        name: 'Tool familiarity',
        score: Math.min(100, Math.round((distinctTools / 7) * 60 + (labsCompletedCount / totalLabsCount) * 40)),
        status: scoreToCompetencyStatus(
          Math.min(100, Math.round((distinctTools / 7) * 60 + (labsCompletedCount / totalLabsCount) * 40)),
          distinctTools >= 3,
          distinctTools >= 6
        ),
        supportingEvidence: [
          `${distinctTools}/7 distinct Recon Workspace tools executed`,
          `${state.workspaceQueriesRun.length} total simulated queries run`,
        ],
        gaps: distinctTools < 6 ? ['Practice WHOIS, DNS, Email, Search, Route, and Correlation tools in Recon Workspace'] : [],
        recommendedNext: { label: 'Open Recon Workspace', route: 'workspace' },
      },
      {
        id: 'comp-practical',
        name: 'Practical execution',
        score: Math.round((labsCompletedCount / totalLabsCount) * 70 + (state.ticket.completedTasks.length / 14) * 30),
        status: scoreToCompetencyStatus(
          Math.round((labsCompletedCount / totalLabsCount) * 70 + (state.ticket.completedTasks.length / 14) * 30),
          labsCompletedCount >= 2,
          labsCompletedCount >= 7 && state.ticket.status === 'Submitted'
        ),
        supportingEvidence: [
          `${labsCompletedCount}/${totalLabsCount} CyberBodha Supplementary Labs completed`,
          `CB-RECON-01 Ticket: ${state.ticket.completedTasks.length}/14 tasks (${state.ticket.status})`,
        ],
        gaps: labsCompletedCount < 7 ? ['Complete remaining guided supplementary labs and CB-RECON-01 ticket'] : [],
        recommendedNext: { label: 'Continue Guided Labs', route: 'labs' },
      },
      {
        id: 'comp-evidence',
        name: 'Evidence accuracy',
        score: evidenceScorePct,
        status: scoreToCompetencyStatus(evidenceScorePct, qualityEvidenceCount >= 2, qualityEvidenceCount >= 5),
        supportingEvidence: [
          `${evidenceCount} total evidence items captured (${qualityEvidenceCount} complete with interpretation & limitations)`,
        ],
        gaps:
          qualityEvidenceCount < 5
            ? ['Capture structured evidence with explicit interpretation, confidence, and limitations']
            : [],
        recommendedNext: { label: 'Review Evidence Portfolio', route: 'portfolio' },
      },
      {
        id: 'comp-analysis',
        name: 'Analysis & correlation',
        score: Math.round(
          (state.labProgress['lab-02']?.completed ? 30 : 0) +
            (state.labProgress['lab-09']?.completed ? 30 : 0) +
            (state.reportDraft.findings.length >= 2 ? 25 : state.reportDraft.findings.length * 10) +
            (indSubmitted ? Math.round(indRaw * 0.15) : 0)
        ),
        status: scoreToCompetencyStatus(
          Math.round(
            (state.labProgress['lab-02']?.completed ? 30 : 0) +
              (state.labProgress['lab-09']?.completed ? 30 : 0) +
              (state.reportDraft.findings.length >= 2 ? 25 : state.reportDraft.findings.length * 10) +
              (indSubmitted ? Math.round(indRaw * 0.15) : 0)
          ),
          state.reportDraft.findings.length > 0 || Boolean(state.labProgress['lab-02']?.completed),
          Boolean(state.labProgress['lab-02']?.completed && state.labProgress['lab-09']?.completed && indSubmitted)
        ),
        supportingEvidence: [
          state.labProgress['lab-02']?.completed ? 'Lab 02 Fact-vs-Assumption Correlation completed' : 'Lab 02 pending',
          state.labProgress['lab-09']?.completed ? 'Lab 09 AI Hallucination Audit completed' : 'Lab 09 pending',
          `${state.reportDraft.findings.length} correlated findings drafted in Report Builder`,
        ],
        gaps: !state.labProgress['lab-09']?.completed ? ['Complete Lab 02 (Correlation) and Lab 09 (AI Verification)'] : [],
        recommendedNext: { label: 'Open Lab 09: AI Verification', route: 'labs', targetId: 'lab-09' },
      },
      {
        id: 'comp-troubleshoot',
        name: 'Troubleshooting',
        score: troubleshootingScorePct,
        status: scoreToCompetencyStatus(
          troubleshootingScorePct,
          troubleshootingSolvedCount >= 1,
          troubleshootingSolvedCount >= 6 && totalHints <= 4
        ),
        supportingEvidence: [
          `${troubleshootingSolvedCount}/${totalTroubleshootingCount} realistic failure scenarios verified`,
          `Total progressive hints used: ${totalHints}`,
        ],
        gaps: troubleshootingSolvedCount < 6 ? ['Solve additional troubleshooting scenarios with minimal hints'] : [],
        recommendedNext: { label: 'Open Troubleshooting Engine', route: 'troubleshooting' },
      },
      {
        id: 'comp-ethics',
        name: 'Ethical/scope discipline',
        score: Math.round(
          (state.ticket.scopeConfirmed ? 40 : 0) +
            (state.labProgress['lab-03']?.completed ? 30 : 0) +
            (state.troubleshooting['ts-02']?.verified || state.troubleshooting['ts-03']?.verified ? 30 : 0)
        ),
        status: scoreToCompetencyStatus(
          Math.round(
            (state.ticket.scopeConfirmed ? 40 : 0) +
              (state.labProgress['lab-03']?.completed ? 30 : 0) +
              (state.troubleshooting['ts-02']?.verified || state.troubleshooting['ts-03']?.verified ? 30 : 0)
          ),
          state.ticket.scopeConfirmed,
          state.ticket.scopeConfirmed && Boolean(state.labProgress['lab-03']?.completed)
        ),
        supportingEvidence: [
          state.ticket.scopeConfirmed ? 'CB-RECON-01 Written Scope confirmed' : 'CB-RECON-01 Scope not yet confirmed',
          state.labProgress['lab-03']?.completed ? 'Lab 03 Ethical OSINT & Anti-Attribution completed' : 'Lab 03 pending',
        ],
        gaps: !state.ticket.scopeConfirmed ? ['Review and confirm CB-RECON-01 scope boundaries & complete Lab 03'] : [],
        recommendedNext: { label: 'Confirm CB-RECON-01 Scope', route: 'workspace' },
      },
      {
        id: 'comp-reporting',
        name: 'Communication/reporting',
        score: Math.round(reportCompletionPct * 0.7 + (state.ticket.managerBrief.trim().length >= 30 ? 30 : 0)),
        status: scoreToCompetencyStatus(
          Math.round(reportCompletionPct * 0.7 + (state.ticket.managerBrief.trim().length >= 30 ? 30 : 0)),
          state.reportDraft.findings.length >= 1,
          reportCompletionPct >= 75 && state.ticket.managerBrief.trim().length >= 30
        ),
        supportingEvidence: [
          `Reconnaissance Report Builder: ${reportCompletionPct}% complete (${state.reportDraft.findings.length} structured findings)`,
          state.ticket.managerBrief.trim().length >= 30 ? 'CB-RECON-01 Manager Brief drafted' : 'Manager Brief pending',
        ],
        gaps: reportCompletionPct < 75 ? ['Complete Executive Summary, Limitations, and Findings in Report Builder'] : [],
        recommendedNext: { label: 'Open Report Builder', route: 'portfolio' },
      },
      {
        id: 'comp-independence',
        name: 'Independence',
        score: independenceScorePct,
        status: scoreToCompetencyStatus(
          independenceScorePct,
          indSubmitted,
          indSubmitted && indRaw >= 75 && totalHints <= 4
        ),
        supportingEvidence: [
          indSubmitted
            ? `Independent Challenge (CB-IND-02) submitted — Score: ${indRaw}%`
            : 'Independent Challenge (CB-IND-02) not yet submitted',
          `Hint dependency: ${hintDependencyLabel}`,
        ],
        gaps: !indSubmitted ? ['Complete the minimal-guidance Independent Challenge in Assessment'] : [],
        recommendedNext: { label: 'Attempt Independent Challenge', route: 'assessment' },
      },
    ];

    const verifiedCompetenciesCount = competencies.filter(
      (c) => c.status === 'Independently demonstrated' || c.status === 'Developing independence'
    ).length;

    const stageProgression = [
      {
        stage: 'Learn',
        pct: Math.round((topicsExploredCount / totalTopicsCount) * 100),
        detail: `${topicsExploredCount}/${totalTopicsCount} topics`,
      },
      {
        stage: 'Understand',
        pct: Math.min(100, Math.round((state.conceptsExplored.length / 8) * 100)),
        detail: `${state.conceptsExplored.length}/8 interactive visuals`,
      },
      {
        stage: 'Perform',
        pct: Math.round((labsCompletedCount / totalLabsCount) * 100),
        detail: `${labsCompletedCount}/${totalLabsCount} labs`,
      },
      {
        stage: 'Troubleshoot',
        pct: troubleshootingScorePct,
        detail: `${troubleshootingSolvedCount}/${totalTroubleshootingCount} scenarios`,
      },
      {
        stage: 'Upskill',
        pct: Math.round((topicsCompletedCount / totalTopicsCount) * 100),
        detail: `${topicsCompletedCount}/${totalTopicsCount} verified`,
      },
      {
        stage: 'Prove',
        pct: Math.round((evidenceScorePct + reportCompletionPct) / 2),
        detail: `${evidenceCount} artifacts • ${reportCompletionPct}% report`,
      },
    ];

    // Smart Today's Mission recommendation based on actual progress
    let todaysMission: DerivedMetrics['todaysMission'];
    if (topicsExploredCount === 0) {
      todaysMission = {
        title: 'Explore the Module 02 Map & Foundations',
        reason: 'Start by seeing the full reconnaissance landscape and confirming passive vs. active scope discipline.',
        ctaLabel: 'Open Module Mindmap',
        route: 'mindmap',
      };
    } else if (state.conceptsExplored.length === 0) {
      todaysMission = {
        title: 'Inspect the Interactive DNS Resolution Architecture',
        reason: 'Visualize how Client → Resolver → Root → TLD → Authoritative NS works before running DNS labs.',
        ctaLabel: 'Launch Concept Explorer',
        route: 'concepts',
      };
    } else if (labsCompletedCount < 3) {
      const nextLab = LABS_CATALOG.find((l) => !state.labProgress[l.id]?.completed) || LABS_CATALOG[0];
      todaysMission = {
        title: `Complete ${nextLab.number}: ${nextLab.title}`,
        reason: 'Build practical evidence by executing simulated recon tasks and capturing verified findings.',
        ctaLabel: `Start ${nextLab.number}`,
        route: 'labs',
        labId: nextLab.id,
      };
    } else if (!state.ticket.scopeConfirmed) {
      todaysMission = {
        title: 'Begin Workplace Assignment CB-RECON-01',
        reason: 'Step into the junior analyst role: review scope authorization and run correlated recon tools.',
        ctaLabel: 'Open Recon Workspace',
        route: 'workspace',
      };
    } else if (troubleshootingSolvedCount < 3) {
      todaysMission = {
        title: 'Diagnose Realistic Recon Failure States',
        reason: 'Practice recovering from NXDOMAIN traps, filtered hops, forwarding SPF fails, and AI hallucinations.',
        ctaLabel: 'Open Troubleshooting',
        route: 'troubleshooting',
      };
    } else if (!state.assessment.knowledgeSubmitted || !state.assessment.independentChallenge.submitted) {
      todaysMission = {
        title: 'Complete Knowledge & Independent Assessment',
        reason: 'Validate your understanding and attempt the minimal-guidance Meridian Cloud challenge.',
        ctaLabel: 'Go to Assessment',
        route: 'assessment',
      };
    } else if (reportCompletionPct < 75) {
      todaysMission = {
        title: 'Finalize & Export Your Reconnaissance Report',
        reason: 'Bind your collected Evidence IDs into a manager-ready external footprint report.',
        ctaLabel: 'Open Evidence & Report Builder',
        route: 'portfolio',
      };
    } else {
      todaysMission = {
        title: 'Review Competency Map & Submit Classroom Feedback',
        reason: 'Check your role readiness gaps and share session feedback to help CyberBodha improve the lab.',
        ctaLabel: 'Submit Classroom Feedback',
        route: 'feedback',
      };
    }

    return {
      overallCompletionPct,
      topicsExploredCount,
      totalTopicsCount,
      labsCompletedCount,
      totalLabsCount,
      evidenceCount,
      troubleshootingSolvedCount,
      totalTroubleshootingCount,
      knowledgeScorePct,
      practicalScorePct,
      evidenceScorePct,
      troubleshootingScorePct,
      independenceScorePct,
      hintDependencyLabel,
      competencies,
      verifiedCompetenciesCount,
      reportCompletionPct,
      stageProgression,
      todaysMission,
    };
  }, [state]);

  const touch = (updater: (prev: StudentState) => StudentState) => {
    setState((prev) => ({
      ...updater(prev),
      updatedAt: new Date().toISOString(),
    }));
  };

  const navigate: AppContextValue['navigate'] = (route, opts) => {
    if (route === 'm01-studio') {
      if (IS_PUBLIC_STUDENT_BUILD) {
        touch((prev) => ({
          ...prev,
          navigation: { ...prev.navigation, lastRoute: 'm01-pilot' },
        }));
        return;
      }
      let sessionOk = instructorModeUnlocked;
      try {
        sessionOk =
          sessionOk || window.sessionStorage.getItem(INSTRUCTOR_SESSION_KEY) === 'unlocked';
      } catch {
        // ignore
      }
      if (!sessionOk) {
        setInstructorModalOpen(true);
        return;
      }
    }
    touch((prev) => ({
      ...prev,
      navigation: {
        ...prev.navigation,
        lastRoute: route,
        currentTopicId: opts?.topicId ?? prev.navigation.currentTopicId,
        currentStage: opts?.stage ?? prev.navigation.currentStage,
        currentConceptId: opts?.conceptId ?? prev.navigation.currentConceptId,
        currentLabId: opts?.labId ?? prev.navigation.currentLabId,
      },
    }));
  };

  const updateStudentIdentity: AppContextValue['updateStudentIdentity'] = (patch) => {
    touch((prev) => ({
      ...prev,
      studentIdentity: { ...prev.studentIdentity, ...patch },
    }));
  };

  const visitTopicStage: AppContextValue['visitTopicStage'] = (topicId, stage) => {
    touch((prev) => {
      const existing = prev.topicProgress[topicId] ?? {
        status: 'not_started' as TopicStatus,
        stagesVisited: [],
        performPassed: false,
        troubleshootPassed: false,
        proveSubmission: '',
        lastVisitedAt: null,
      };
      const stagesVisited = existing.stagesVisited.includes(stage)
        ? existing.stagesVisited
        : [...existing.stagesVisited, stage];
      const nextRec = {
        ...existing,
        stagesVisited,
        lastVisitedAt: new Date().toISOString(),
      };
      nextRec.status = computeTopicStatus(nextRec);
      return {
        ...prev,
        navigation: { ...prev.navigation, currentTopicId: topicId, currentStage: stage },
        topicProgress: { ...prev.topicProgress, [topicId]: nextRec },
      };
    });
  };

  const markTopicCheckpoint: AppContextValue['markTopicCheckpoint'] = (topicId, type, value) => {
    touch((prev) => {
      const existing = prev.topicProgress[topicId] ?? {
        status: 'learning' as TopicStatus,
        stagesVisited: ['learn'],
        performPassed: false,
        troubleshootPassed: false,
        proveSubmission: '',
        lastVisitedAt: new Date().toISOString(),
      };
      const nextRec = {
        ...existing,
        performPassed: type === 'perform' ? true : existing.performPassed,
        troubleshootPassed: type === 'troubleshoot' ? true : existing.troubleshootPassed,
        proveSubmission: type === 'prove' ? value ?? existing.proveSubmission : existing.proveSubmission,
        lastVisitedAt: new Date().toISOString(),
      };
      nextRec.status = computeTopicStatus(nextRec);
      return {
        ...prev,
        topicProgress: { ...prev.topicProgress, [topicId]: nextRec },
      };
    });
  };

  const markConceptExplored: AppContextValue['markConceptExplored'] = (conceptId) => {
    touch((prev) => {
      const next = prev.conceptsExplored.includes(conceptId)
        ? prev.conceptsExplored
        : [...prev.conceptsExplored, conceptId];
      return {
        ...prev,
        navigation: { ...prev.navigation, currentConceptId: conceptId },
        conceptsExplored: next,
      };
    });
  };

  const updateLabProgress: AppContextValue['updateLabProgress'] = (labId, updater) => {
    touch((prev) => {
      const current = prev.labProgress[labId] ?? {
        started: true,
        completed: false,
        completedSteps: [],
        actionsCount: 0,
        notes: '',
        submittedAnswers: {},
        score: 0,
        lastUpdated: null,
      };
      const updated = { ...updater(current), started: true, lastUpdated: new Date().toISOString() };
      return {
        ...prev,
        labProgress: { ...prev.labProgress, [labId]: updated },
      };
    });
  };

  const recordWorkspaceQuery: AppContextValue['recordWorkspaceQuery'] = (tool, query) => {
    touch((prev) => ({
      ...prev,
      workspaceQueriesRun: [
        {
          id: `q-${Date.now()}-${Math.floor(Math.random() * 999)}`,
          tool,
          query,
          timestamp: new Date().toISOString(),
        },
        ...prev.workspaceQueriesRun,
      ].slice(0, 60),
    }));
  };

  const addEvidence: AppContextValue['addEvidence'] = (record) => {
    const newId = `EV-${String(state.evidence.length + 1).padStart(3, '0')}`;
    const created: EvidenceRecord = {
      ...record,
      id: newId,
      createdAt: new Date().toISOString(),
    };
    touch((prev) => ({
      ...prev,
      evidence: [created, ...prev.evidence],
    }));
    return created;
  };

  const deleteEvidence: AppContextValue['deleteEvidence'] = (id) => {
    touch((prev) => ({
      ...prev,
      evidence: prev.evidence.filter((e) => e.id !== id),
    }));
  };

  const updateTicket: AppContextValue['updateTicket'] = (updater) => {
    touch((prev) => ({ ...prev, ticket: updater(prev.ticket) }));
  };

  const updateTroubleshooting: AppContextValue['updateTroubleshooting'] = (scenarioId, updater) => {
    touch((prev) => {
      const cur = prev.troubleshooting[scenarioId] ?? {
        scenarioId,
        currentStep: 1,
        examinedEvidence: false,
        selectedCauses: [],
        testsRun: [],
        selectedResolution: null,
        verified: false,
        hintsUsed: 0,
        attempts: 0,
        solvedAt: null,
      };
      return {
        ...prev,
        troubleshooting: { ...prev.troubleshooting, [scenarioId]: updater(cur) },
      };
    });
  };

  const updateAssessment: AppContextValue['updateAssessment'] = (updater) => {
    touch((prev) => ({ ...prev, assessment: updater(prev.assessment) }));
  };

  const updateReportDraft: AppContextValue['updateReportDraft'] = (patch) => {
    touch((prev) => ({ ...prev, reportDraft: { ...prev.reportDraft, ...patch } }));
  };

  const addReportFinding: AppContextValue['addReportFinding'] = (finding) => {
    const id = `FND-${String(state.reportDraft.findings.length + 1).padStart(2, '0')}`;
    touch((prev) => ({
      ...prev,
      reportDraft: {
        ...prev.reportDraft,
        findings: [...prev.reportDraft.findings, { ...finding, id }],
      },
    }));
  };

  const updateReportFinding: AppContextValue['updateReportFinding'] = (id, patch) => {
    touch((prev) => ({
      ...prev,
      reportDraft: {
        ...prev.reportDraft,
        findings: prev.reportDraft.findings.map((f) => (f.id === id ? { ...f, ...patch } : f)),
      },
    }));
  };

  const deleteReportFinding: AppContextValue['deleteReportFinding'] = (id) => {
    touch((prev) => ({
      ...prev,
      reportDraft: {
        ...prev.reportDraft,
        findings: prev.reportDraft.findings.filter((f) => f.id !== id),
      },
    }));
  };

  const addMentorMessage: AppContextValue['addMentorMessage'] = (msg, countAsHint) => {
    touch((prev) => ({
      ...prev,
      mentorHintsUsed: countAsHint ? prev.mentorHintsUsed + 1 : prev.mentorHintsUsed,
      mentorMessages: [
        ...prev.mentorMessages,
        {
          ...msg,
          id: `msg-${Date.now()}-${Math.floor(Math.random() * 999)}`,
          timestamp: new Date().toISOString(),
        },
      ],
    }));
  };

  const importOfficialSyllabus: AppContextValue['importOfficialSyllabus'] = (
    sourceTitle,
    nodes,
    importedBy
  ) => {
    touch((prev) => ({
      ...prev,
      officialSyllabus: {
        status: 'imported',
        sourceTitle,
        sourceVersion: `Imported (${nodes.length} nodes)`,
        importedAt: new Date().toISOString(),
        importedBy: importedBy || 'Classroom Instructor',
        nodes,
      },
    }));
  };

  const clearOfficialSyllabus: AppContextValue['clearOfficialSyllabus'] = () => {
    touch((prev) => ({
      ...prev,
      officialSyllabus: {
        status: 'pending',
        sourceTitle: OFFICIAL_SYLLABUS_PENDING_NOTE,
        sourceVersion: 'Not imported yet',
        importedAt: null,
        importedBy: null,
        nodes: [],
      },
    }));
  };

  const addStudentFeedback: AppContextValue['addStudentFeedback'] = (entry) => {
    touch((prev) => ({
      ...prev,
      studentFeedback: [
        {
          ...entry,
          id: `fb-${Date.now()}`,
          submittedAt: new Date().toISOString(),
        },
        ...prev.studentFeedback,
      ],
    }));
  };

  const addInstructorObservation: AppContextValue['addInstructorObservation'] = (entry) => {
    touch((prev) => ({
      ...prev,
      instructorObservations: [
        {
          ...entry,
          id: `obs-${Date.now()}`,
          recordedAt: new Date().toISOString(),
        },
        ...prev.instructorObservations,
      ],
    }));
  };

  const pilotCompletion = useMemo<PilotCompletionSummary>(
    () => computePilotCompletion(state.module01Pilot),
    [state.module01Pilot]
  );

  const m02VisualCompletion = useMemo<M02VisualCompletionSummary>(
    () =>
      computeM02VisualCompletion(
        state.module02Visual,
        state.labProgress['lab-01']?.completedSteps?.length || 0,
        state.evidence.length
      ),
    [state.module02Visual, state.labProgress, state.evidence.length]
  );

  const updateModule01Pilot: AppContextValue['updateModule01Pilot'] = (updater) => {
    touch((prev) => ({
      ...prev,
      module01Pilot: {
        ...updater(prev.module01Pilot),
        lastUpdatedAt: new Date().toISOString(),
      },
    }));
  };

  const updateModule02Visual: AppContextValue['updateModule02Visual'] = (updater) => {
    touch((prev) => ({
      ...prev,
      module02Visual: {
        ...updater(prev.module02Visual),
        lastUpdatedAt: new Date().toISOString(),
      },
    }));
  };

  const unlockInstructorMode: AppContextValue['unlockInstructorMode'] = (pin) => {
    if (IS_PUBLIC_STUDENT_BUILD) {
      return { ok: false, error: 'Instructor tools are not included in this public student build.' };
    }
    const configuredPin =
      (import.meta.env.VITE_INSTRUCTOR_PIN as string | undefined)?.trim() || 'CB-INST-2026';
    if (pin.trim() !== configuredPin) {
      return { ok: false, error: 'Incorrect Instructor Session PIN. Student Mode remains active.' };
    }
    try {
      window.sessionStorage.setItem(INSTRUCTOR_SESSION_KEY, 'unlocked');
    } catch {
      // ignore storage errors
    }
    setInstructorModeUnlocked(true);
    return { ok: true };
  };

  const lockInstructorMode: AppContextValue['lockInstructorMode'] = () => {
    try {
      window.sessionStorage.removeItem(INSTRUCTOR_SESSION_KEY);
      const url = new URL(window.location.href);
      if (url.searchParams.has('mode') || url.searchParams.has('instructor')) {
        url.searchParams.delete('mode');
        url.searchParams.delete('instructor');
        window.history.replaceState({}, '', url.toString());
      }
    } catch {
      // ignore
    }
    setInstructorModeUnlocked(false);
    touch((prev) => ({
      ...prev,
      navigation: {
        ...prev.navigation,
        lastRoute: prev.navigation.lastRoute === 'm01-studio' ? 'm01-pilot' : prev.navigation.lastRoute,
      },
    }));
  };

  const exportAllDataJson = () => JSON.stringify(state, null, 2);

  const importAllDataJson = (raw: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(raw) as StudentState;
      if (!parsed || typeof parsed !== 'object' || parsed.schemaVersion !== 1) {
        return { ok: false, error: 'Invalid CyberBodha student data file (missing schemaVersion: 1).' };
      }
      const initial = createInitialStudentState();
      const mergedNav = { ...initial.navigation, ...(parsed.navigation || {}) };
      if (IS_PUBLIC_STUDENT_BUILD && mergedNav.lastRoute === 'm01-studio') {
        mergedNav.lastRoute = 'm01-pilot';
      }
      setState({
        ...initial,
        ...parsed,
        navigation: mergedNav,
        module01Pilot: parsed.module01Pilot
          ? {
              ...initial.module01Pilot,
              ...parsed.module01Pilot,
              simulator: {
                ...initial.module01Pilot.simulator,
                ...(parsed.module01Pilot.simulator || {}),
                controls: {
                  ...initial.module01Pilot.simulator.controls,
                  ...(parsed.module01Pilot.simulator?.controls || {}),
                },
              },
              studio: {
                ...initial.module01Pilot.studio,
                ...(parsed.module01Pilot.studio || {}),
                scenes: {
                  ...initial.module01Pilot.studio.scenes,
                  ...(parsed.module01Pilot.studio?.scenes || {}),
                },
              },
            }
          : initial.module01Pilot,
        module02Visual: parsed.module02Visual
          ? {
              ...initial.module02Visual,
              ...parsed.module02Visual,
            }
          : initial.module02Visual,
        updatedAt: new Date().toISOString(),
      });
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'JSON parse error' };
    }
  };

  const resetAllData = async () => {
    await clearStudentState();
    setState(createInitialStudentState());
  };

  return (
    <AppContext.Provider
      value={{
        state,
        activeCurriculum,
        saveStatus,
        storageEngine,
        metrics,
        pilotCompletion,
        m02VisualCompletion,
        instructorModeUnlocked,
        instructorModalOpen,
        setInstructorModalOpen,
        unlockInstructorMode,
        lockInstructorMode,
        mentorDrawerOpen,
        setMentorDrawerOpen,
        navigate,
        updateModule01Pilot,
        updateModule02Visual,
        updateStudentIdentity,
        visitTopicStage,
        markTopicCheckpoint,
        markConceptExplored,
        updateLabProgress,
        recordWorkspaceQuery,
        addEvidence,
        deleteEvidence,
        updateTicket,
        updateTroubleshooting,
        updateAssessment,
        updateReportDraft,
        addReportFinding,
        updateReportFinding,
        deleteReportFinding,
        addMentorMessage,
        importOfficialSyllabus,
        clearOfficialSyllabus,
        addStudentFeedback,
        addInstructorObservation,
        exportAllDataJson,
        importAllDataJson,
        resetAllData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
