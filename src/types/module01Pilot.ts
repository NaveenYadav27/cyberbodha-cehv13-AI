export type PilotLanguage = 'en' | 'te';

export type PilotLearningMode = 'guided' | 'explore';

export type SimulationTruthLevel = 'Conceptual' | 'Simulated' | 'Real execution';

export type OrgScenarioPresetId = 'university' | 'hospital' | 'bank' | 'company' | 'custom';

export type CiaPillar = 'confidentiality' | 'integrity' | 'availability';

export type PilotSceneId =
  | 'scene-1-scenario'
  | 'scene-2-incidents'
  | 'scene-3-cia-triad'
  | 'scene-4-classify'
  | 'scene-5-simulator'
  | 'scene-6-troubleshoot'
  | 'scene-7-interview'
  | 'scene-8-assessment';

export type AuthoringApproach =
  | 'storyboard'
  | 'script'
  | 'live_refine'
  | 'combined';

export interface BilingualText {
  en: string;
  te: string;
}

export interface OfficialM01Topic {
  id: string;
  title: string;
  status: 'active_pilot' | 'planned';
  children?: OfficialM01Topic[];
  supplementalActivities?: {
    id: string;
    title: string;
    truthLevel: SimulationTruthLevel;
    sceneId: PilotSceneId;
  }[];
}

export interface OfficialM01Section {
  id: string;
  code: string;
  title: string;
  topics: OfficialM01Topic[];
}

export interface OrgNodeDetail {
  id: string;
  label: string;
  roleLabel: string;
  x: number;
  y: number;
  category: 'users' | 'records' | 'apps' | 'access' | 'infra' | 'services' | 'controls';
  assetExample: BilingualText;
  whySecurityMatters: BilingualText;
  ciaRelevance: CiaPillar[];
}

export interface OrgScenarioConfig {
  id: OrgScenarioPresetId;
  name: string;
  tagline: BilingualText;
  introStory: BilingualText;
  usersLabel: string;
  recordsLabel: string;
  appLabel: string;
  criticalServiceLabel: string;
  nodes: OrgNodeDetail[];
  incidents: {
    confidentiality: IncidentScenarioData;
    integrity: IncidentScenarioData;
    availability: IncidentScenarioData;
  };
  triadExamples: Record<CiaPillar, BilingualText>;
}

export interface IncidentStage {
  id: string;
  stepNumber: number;
  title: string;
  actor: string;
  systemState: 'normal' | 'warning' | 'breach' | 'detect' | 'recover';
  summary: BilingualText;
  technicalDetail: string;
  visualDataBefore?: string;
  visualDataAfter?: string;
}

export interface IncidentScenarioData {
  id: string;
  code: 'A' | 'B' | 'C';
  pillar: CiaPillar;
  title: string;
  headline: BilingualText;
  impactSummary: BilingualText;
  stages: IncidentStage[];
}

export interface SceneAuthoringConfig {
  sceneId: PilotSceneId;
  title: BilingualText;
  shortLabel: string;
  truthLevel: SimulationTruthLevel;
  explanation: BilingualText;
  transcript: BilingualText;
  interactionInstruction: BilingualText;
  guidedPausePrompt: BilingualText;
}

export interface AudioAssetMetadata {
  id: string;
  sceneId: PilotSceneId;
  language: PilotLanguage;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  durationSec: number | null;
  uploadedAt: string;
  label: string;
}

export interface PilotQuizQuestion {
  id: string;
  type: 'mcq' | 'scenario' | 'classification' | 'decision';
  topic: 'Confidentiality' | 'Integrity' | 'Availability' | 'Security Controls & Response';
  prompt: BilingualText;
  scenarioContext?: string;
  options: string[];
  correctIndex: number;
  explanation: BilingualText;
  revisionSceneId: PilotSceneId;
  revisionNote: string;
}

export interface LessonVersionRecord {
  version: string;
  publishedAt: string;
  notes: string;
  authoringApproach: AuthoringApproach;
}

export interface PilotStudioConfig {
  selectedOrgPreset: OrgScenarioPresetId;
  customOrgName: string;
  customOrgTaglineEn: string;
  customOrgIntroEn: string;
  sceneOrder: PilotSceneId[];
  scenes: Record<PilotSceneId, SceneAuthoringConfig>;
  passMarkPct: number;
  quizQuestions: PilotQuizQuestion[];
  authoringApproach: AuthoringApproach;
  liveTeachingNotes: string;
  currentVersion: string;
  publishedVersions: LessonVersionRecord[];
  audioAssets: AudioAssetMetadata[];
}

export interface ClassificationAttemptRecord {
  selected: CiaPillar;
  correct: boolean;
  attempts: number;
}

export interface SimProtectedRecord {
  id: string;
  owner: string;
  fieldLabel: string;
  value: string;
  originalValue: string;
  classification: 'Confidential' | 'Restricted' | 'Internal';
  checksum: string;
  tampered: boolean;
  tamperDetected: boolean;
  disclosed: boolean;
}

export interface SimEventLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  pillar: CiaPillar | 'system';
  outcome: 'blocked' | 'breached' | 'detected' | 'restored' | 'info';
  detail: string;
}

export interface SimControlsState {
  rbacLeastPrivilege: boolean;
  encryptionAtRest: boolean;
  integrityVerification: boolean;
  serviceRedundancyAndRateLimit: boolean;
  verifiedBackups: boolean;
}

export type SocLifecycleStage = 'idle' | 'attack' | 'detection' | 'alert' | 'response';

export interface SimSiemAlert {
  id: string;
  timestamp: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Info';
  title: string;
  pillar: CiaPillar;
  actor: string;
  targetAsset: string;
  failedControl: string;
  evidenceSnippet: string;
  recommendedRemediation: string;
  status: 'Open' | 'Investigated' | 'Remediated & Verified';
  attackType: 'access' | 'edit' | 'disruption';
}

export interface SimSnapshot {
  label: string;
  capturedAt: string;
  confidentialityHealth: number;
  integrityHealth: number;
  availabilityHealth: number;
  controls: SimControlsState;
  breachCount: number;
  affectedRecordSummary?: string;
  accessDecisionSummary?: string;
  serviceStateSummary?: string;
  latestEventSummary?: string;
}

export interface SimulatorPersistedState {
  controls: SimControlsState;
  records: SimProtectedRecord[];
  serviceOnline: boolean;
  serviceLoadPct: number;
  eventLog: SimEventLogEntry[];
  completedExperiments: string[];
  beforeSnapshot: SimSnapshot | null;
  duringSnapshot?: SimSnapshot | null;
  afterSnapshot: SimSnapshot | null;
  siemAlerts?: SimSiemAlert[];
  lifecycleStage?: SocLifecycleStage;
  socInvestigatedAlertIds?: string[];
  activeMissionId?: string;
  completedMissionIds?: string[];
}

export interface TroubleshootChallengeProgress {
  challengeId: string;
  solved: boolean;
  attempts: number;
  selectedActionId: string | null;
  hintTierRevealed: number; // 0, 1 (hint), 2 (visual), 3 (instructor narration)
}

export interface PilotAssessmentAttempt {
  attemptNumber: number;
  submittedAt: string;
  scorePct: number;
  correctCount: number;
  totalCount: number;
  passed: boolean;
}

export interface Module01PilotState {
  activeSceneId: PilotSceneId;
  learningMode: PilotLearningMode;
  language: PilotLanguage;
  visitedScenes: PilotSceneId[];
  scene1InspectedNodes: string[];
  scene2InspectedIncidents: CiaPillar[];
  scene3InspectedPillars: CiaPillar[];
  scene4Classification: Record<string, ClassificationAttemptRecord>;
  simulator: SimulatorPersistedState;
  troubleshooting: Record<string, TroubleshootChallengeProgress>;
  interviewPracticedIds: string[];
  assessmentAnswers: Record<string, number>;
  assessmentSubmitted: boolean;
  assessmentAttempts: PilotAssessmentAttempt[];
  bestAssessmentScorePct: number;
  studio: PilotStudioConfig;
  lastUpdatedAt: string;
}
