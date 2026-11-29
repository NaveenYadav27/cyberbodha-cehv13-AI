import { Module01PilotState } from './module01Pilot';
import { Module02VisualState } from './module02Visual';

export type NavRoute =
  | 'home'
  | 'm01-pilot'
  | 'm01-studio'
  | 'm02-visual'
  | 'mindmap'
  | 'learn'
  | 'concepts'
  | 'labs'
  | 'live-labs'
  | 'workspace'
  | 'troubleshooting'
  | 'mentor'
  | 'assessment'
  | 'portfolio'
  | 'competency'
  | 'feedback';

export type TopicStatus =
  | 'not_started'
  | 'learning'
  | 'practiced'
  | 'completed'
  | 'verified';

export type LearningStage =
  | 'learn'
  | 'understand'
  | 'perform'
  | 'troubleshoot'
  | 'upskill'
  | 'prove'
  | 'employ';

export type ConfidenceLevel = 'High' | 'Medium' | 'Low';

export type ContentProvenance =
  | 'official_imported'
  | 'cyberbodha_supplementary'
  | 'external_research';

export type CompetencyStatus =
  | 'Not assessed'
  | 'Learning'
  | 'Guided performance'
  | 'Developing independence'
  | 'Independently demonstrated';

export interface ExplanationModes {
  simple: string;
  technical: string;
  realWorldExample: string;
  diagramCaption: string;
  diagramNodes: { id: string; label: string; sub: string; detail: string }[];
  diagramEdges: { from: string; to: string; label: string }[];
  comparison: {
    relatedConcept: string;
    rows: { dimension: string; current: string; related: string }[];
  };
  alternativeTeaching: string;
  analogy: string;
  misconceptions: { myth: string; reality: string }[];
}

export interface TopicSevenStage {
  learn: {
    what: string;
    why: string;
    problemSolved: string;
    whereUsed: string;
    prerequisites: string[];
    terminology: { term: string; definition: string }[];
    objective: string;
  };
  understand: ExplanationModes;
  perform: {
    guidedActivity: string;
    steps: string[];
    linkedLabId?: string;
    miniChallenge: {
      prompt: string;
      options: string[];
      correctIndex: number;
      explanation: string;
    };
  };
  troubleshoot: {
    symptom: string;
    evidenceSnippet: string;
    linkedScenarioId: string;
    diagnosticQuestion: string;
    options: string[];
    correctIndex: number;
    hint: string;
  };
  upskill: {
    advancedConcept: string;
    additionalTools: string[];
    harderScenario: string;
    crossModuleDependency: string;
    industryApplication: string;
    advancedChallenge: string;
  };
  prove: {
    requiredArtifact: string;
    verificationPrompt: string;
    rubricPoints: string[];
  };
  employ: {
    roles: string[];
    workplaceTasks: string[];
    interviewQuestions: { question: string; strongAnswerTip: string }[];
    resumeEvidenceExample: string;
    jobSkills: string[];
    careerProgression: string;
  };
}

export interface CurriculumNode {
  id: string;
  code: string;
  title: string;
  parentId: string | null;
  order: number;
  provenance: ContentProvenance;
  summary: string;
  prerequisites: string[];
  relatedIds: string[];
  linkedLabId?: string;
  linkedConceptId?: string;
  sevenStage?: TopicSevenStage;
}

export interface OfficialSyllabusState {
  status: 'pending' | 'imported';
  sourceTitle: string;
  sourceVersion: string;
  importedAt: string | null;
  importedBy: string | null;
  nodes: CurriculumNode[];
}

export interface EvidenceRecord {
  id: string;
  source: string;
  simulatedTimestamp: string;
  finding: string;
  interpretation: string;
  confidence: ConfidenceLevel;
  relevance: 'Critical' | 'High' | 'Medium' | 'Low';
  limitations: string;
  tags: string[];
  skillLinks: string[];
  labId?: string;
  topicId?: string;
  createdAt: string;
  rawOutput?: string;
}

export interface LabProgress {
  started: boolean;
  completed: boolean;
  completedSteps: string[];
  actionsCount: number;
  notes: string;
  submittedAnswers: Record<string, string>;
  score: number;
  lastUpdated: string | null;
}

export interface WorkplaceTicketState {
  ticketId: string;
  status: 'Open' | 'In Progress' | 'Ready for Review' | 'Submitted';
  scopeConfirmed: boolean;
  completedTasks: string[];
  collectionPlan: string;
  confirmedFacts: string[];
  assumptionsFlagged: string[];
  limitationsNote: string;
  managerBrief: string;
  submittedAt: string | null;
}

export interface TroubleshootingProgress {
  scenarioId: string;
  currentStep: number;
  examinedEvidence: boolean;
  selectedCauses: string[];
  testsRun: string[];
  selectedResolution: string | null;
  verified: boolean;
  hintsUsed: number;
  attempts: number;
  solvedAt: string | null;
}

export interface AssessmentState {
  knowledgeAnswers: Record<string, string | Record<string, string>>;
  knowledgeSubmitted: boolean;
  knowledgeScore: number;
  knowledgeAttempts: number;
  practicalCompletedIds: string[];
  independentChallenge: {
    plan: string;
    executedQueries: string[];
    findings: string;
    limitations: string;
    submitted: boolean;
    score: number;
    hintsUsed: number;
  };
  lastAttemptAt: string | null;
}

export interface ReportFinding {
  id: string;
  category:
    | 'Domain & DNS'
    | 'Network'
    | 'Email Infrastructure'
    | 'Public / OSINT'
    | 'Correlated Exposure';
  title: string;
  observation: string;
  evidenceIds: string[];
  confidence: ConfidenceLevel;
  limitation: string;
  recommendation: string;
}

export interface ReportDraft {
  title: string;
  analystName: string;
  organizationTarget: string;
  reportDate: string;
  executiveSummary: string;
  scopeAndAuthorization: string;
  methodology: string;
  informationSources: string;
  domainDnsSummary: string;
  networkSummary: string;
  emailSummary: string;
  publicInfoSummary: string;
  correlatedSummary: string;
  riskExposureSummary: string;
  limitations: string;
  recommendations: string;
  conclusion: string;
  findings: ReportFinding[];
}

export interface MentorMessage {
  id: string;
  role: 'student' | 'mentor';
  mode: string;
  text: string;
  contextSnapshot: string;
  timestamp: string;
}

export interface StudentFeedbackEntry {
  id: string;
  submittedAt: string;
  sessionLabel: string;
  ratings: {
    conceptClarity: number;
    visualUsefulness: number;
    labUsefulness: number;
    difficulty: number;
    mentorUsefulness: number;
    navigation: number;
    confidenceGained: number;
  };
  responses: {
    confusing: string;
    stuckWhere: string;
    helpedUnderstand: string;
    usefulVisualization: string;
    unrealisticActivity: string;
    improveNext: string;
    feltCapable: string;
    learnNext: string;
  };
}

export interface InstructorObservation {
  id: string;
  recordedAt: string;
  sessionLabel: string;
  commonConfusion: string;
  studentsNeedingAssistance: string;
  timeTakenMinutes: string;
  labFailurePoints: string;
  technicalIssues: string;
  conceptualGaps: string;
  suggestions: string;
}

export interface TopicProgressRecord {
  status: TopicStatus;
  stagesVisited: LearningStage[];
  performPassed: boolean;
  troubleshootPassed: boolean;
  proveSubmission: string;
  lastVisitedAt: string | null;
}

export interface StudentState {
  schemaVersion: number;
  studentIdentity: {
    displayName: string;
    studentId: string;
    cohort: string;
  };
  navigation: {
    lastRoute: NavRoute;
    currentTopicId: string;
    currentStage: LearningStage;
    currentConceptId: string;
    currentLabId: string;
  };
  officialSyllabus: OfficialSyllabusState;
  topicProgress: Record<string, TopicProgressRecord>;
  conceptsExplored: string[];
  labProgress: Record<string, LabProgress>;
  workspaceQueriesRun: {
    id: string;
    tool: string;
    query: string;
    timestamp: string;
  }[];
  evidence: EvidenceRecord[];
  ticket: WorkplaceTicketState;
  troubleshooting: Record<string, TroubleshootingProgress>;
  assessment: AssessmentState;
  reportDraft: ReportDraft;
  mentorMessages: MentorMessage[];
  mentorHintsUsed: number;
  studentFeedback: StudentFeedbackEntry[];
  instructorObservations: InstructorObservation[];
  module01Pilot: Module01PilotState;
  module02Visual: Module02VisualState;
  updatedAt: string;
}
