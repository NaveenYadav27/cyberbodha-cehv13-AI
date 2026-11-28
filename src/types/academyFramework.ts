import { AudioAssetMetadata, BilingualText, PilotLanguage, PilotLearningMode } from './module01Pilot';

export type FrameworkTruthLevel = 'Conceptual' | 'Simulated' | 'Real execution';

export type AcademyJourneyStageId =
  | 'understand'
  | 'visualize'
  | 'watch'
  | 'learn'
  | 'practice'
  | 'explore'
  | 'apply'
  | 'interview'
  | 'assess';

export const CYBERBODHA_LEARNING_JOURNEY: {
  id: AcademyJourneyStageId;
  order: number;
  label: string;
}[] = [
  { id: 'understand', order: 1, label: 'Understand' },
  { id: 'visualize', order: 2, label: 'Visualize' },
  { id: 'watch', order: 3, label: 'Watch' },
  { id: 'learn', order: 4, label: 'Learn' },
  { id: 'practice', order: 5, label: 'Practice' },
  { id: 'explore', order: 6, label: 'Explore' },
  { id: 'apply', order: 7, label: 'Apply' },
  { id: 'interview', order: 8, label: 'Interview' },
  { id: 'assess', order: 9, label: 'Assess' },
];

export interface FrameworkAdaptiveHint {
  tier: 1 | 2 | 3;
  text: BilingualText;
}

export interface FrameworkSceneNavItem {
  id: string;
  shortLabel: string;
  title: BilingualText;
  truthLevel: FrameworkTruthLevel;
  done: boolean;
  visited: boolean;
  journeyStages: AcademyJourneyStageId[];
}

export interface FrameworkSupplementalLink {
  id: string;
  title: string;
  sceneId: string;
  subtopicId?: string;
}

export interface FrameworkSubtopicNode {
  id: string;
  title: string;
  status: 'active' | 'legacy_lab' | 'planned';
  badgeLabel?: string;
  completed?: boolean;
  children?: FrameworkSubtopicNode[];
  supplementalActivities?: FrameworkSupplementalLink[];
}

export interface FrameworkSyllabusSection {
  id: string;
  code: string;
  title: string;
  topics: FrameworkSubtopicNode[];
}

export interface FrameworkRightPanelContext {
  contextKey: string;
  shortLabel: string;
  activeSubtopicLabel?: string;
  explanation: BilingualText;
  transcript: BilingualText;
  interactionInstruction: BilingualText;
  guidedPausePrompt: BilingualText;
  adaptiveHints?: FrameworkAdaptiveHint[];
  audioAsset?: AudioAssetMetadata;
}

export interface FrameworkProgressSummary {
  label: string;
  overallProgressPct: number;
  completed: boolean;
  subtitle: string;
}

export interface FrameworkPlannedSelection {
  sectionTitle: string;
  topicTitle: string;
  description?: string;
}

export type FrameworkLanguage = PilotLanguage;
export type FrameworkLearningMode = PilotLearningMode;
