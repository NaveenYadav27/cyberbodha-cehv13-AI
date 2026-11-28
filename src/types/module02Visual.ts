import { BilingualText, PilotLanguage, PilotLearningMode } from './module01Pilot';

export type M02VisualSceneId =
  | 'm02-scene-1-footprint'
  | 'm02-scene-2-scope-gate'
  | 'm02-scene-3-search-mechanics'
  | 'm02-scene-4-classify'
  | 'm02-scene-5-search-suite'
  | 'm02-scene-6-troubleshoot'
  | 'm02-scene-7-interview'
  | 'm02-scene-8-assessment';

export interface M02VisualSceneConfig {
  sceneId: M02VisualSceneId;
  shortLabel: string;
  title: BilingualText;
  truthLevel: 'Conceptual' | 'Simulated' | 'Real execution';
  explanation: BilingualText;
  transcript: BilingualText;
  interactionInstruction: BilingualText;
  guidedPausePrompt: BilingualText;
}

export type M02SubtopicId =
  | 'm02-sub-concepts'
  | 'm02-sub-scope'
  | 'm02-sub-google'
  | 'm02-sub-ghdb'
  | 'm02-sub-ai-dorking'
  | 'm02-sub-vpn'
  | 'm02-sub-shodan'
  | 'm02-sub-other-engines';

export type M02OrgPresetId =
  | 'atlas-fintech'
  | 'meridian-hospital'
  | 'apex-bank'
  | 'cloudforge-saas';

export type ScopeClassChoice = 'passive_in_scope' | 'active_in_scope' | 'out_of_scope_invalid';

export interface M02ClassificationResult {
  selected: ScopeClassChoice;
  correct: boolean;
  attempts: number;
}

export interface M02TroubleshootProgress {
  challengeId: string;
  solved: boolean;
  attempts: number;
  selectedActionId: string | null;
  hintTierRevealed: number;
}

export interface M02AssessmentAttempt {
  attemptNumber: number;
  submittedAt: string;
  scorePct: number;
  correctCount: number;
  totalCount: number;
  passed: boolean;
}

export interface Module02VisualState {
  activeSceneId: M02VisualSceneId;
  activeSubtopicId: M02SubtopicId;
  completedSubtopicIds: M02SubtopicId[];
  selectedOrgPreset: M02OrgPresetId;
  learningMode: PilotLearningMode;
  language: PilotLanguage;
  visitedScenes: M02VisualSceneId[];
  scene1InspectedAssets: string[];
  scene3InspectedEngines: string[];
  scene3CompletedCheckpoints: string[];
  scene4Classifications: Record<string, M02ClassificationResult>;
  troubleshooting: Record<string, M02TroubleshootProgress>;
  interviewPracticedIds: string[];
  assessmentAnswers: Record<string, number>;
  assessmentSubmitted: boolean;
  assessmentAttempts: M02AssessmentAttempt[];
  bestAssessmentScorePct: number;
  lastUpdatedAt: string;
}
