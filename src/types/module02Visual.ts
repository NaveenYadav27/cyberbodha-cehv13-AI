import {
  BilingualText,
  PilotAssessmentAttempt,
  PilotLanguage,
  PilotLearningMode,
  SimulationTruthLevel,
} from './module01Pilot';

export type M02VisualSceneId =
  | 'm02-scene-1-footprint'
  | 'm02-scene-2-scope-gate'
  | 'm02-scene-3-search-mechanics'
  | 'm02-scene-4-classify'
  | 'm02-scene-5-search-suite'
  | 'm02-scene-6-troubleshoot'
  | 'm02-scene-7-interview'
  | 'm02-scene-8-assessment';

export type ScopeClassChoice = 'passive_in_scope' | 'active_in_scope' | 'out_of_scope_invalid';

export interface M02VisualSceneConfig {
  sceneId: M02VisualSceneId;
  shortLabel: string;
  truthLevel: SimulationTruthLevel;
  title: BilingualText;
  explanation: BilingualText;
  transcript: BilingualText;
  interactionInstruction: BilingualText;
  guidedPausePrompt: BilingualText;
}

export interface M02ClassifyAttempt {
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

export interface Module02VisualState {
  activeSceneId: M02VisualSceneId;
  learningMode: PilotLearningMode;
  language: PilotLanguage;
  visitedScenes: M02VisualSceneId[];
  scene1InspectedAssets: string[];
  scene3InspectedEngines: string[];
  scene4Classifications: Record<string, M02ClassifyAttempt>;
  troubleshooting: Record<string, M02TroubleshootProgress>;
  interviewPracticedIds: string[];
  assessmentAnswers: Record<string, number>;
  assessmentSubmitted: boolean;
  assessmentAttempts: PilotAssessmentAttempt[];
  bestAssessmentScorePct: number;
  lastUpdatedAt: string;
}
