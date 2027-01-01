export type QuestionType =
  | 'MCQ'
  | 'TRUE_FALSE'
  | 'SHORT_ANSWER'
  | 'FILL_BLANK'
  | 'MATCHING'
  | 'NUMERICAL'
  | 'ESSAY';

export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

export type AnswerProvenance =
  | 'VERIFIED_SOURCE'
  | 'MANUAL'
  | 'AI_GENERATED_UNVERIFIED'
  | 'AI_GENERATED_VERIFIED';

export type ExamMode = 'EXAM_SIMULATION' | 'LEARNING' | 'PRACTICE' | 'WEAKNESS';

export interface ExplanationMeta {
  whyCorrect?: string;
  whyOthersIncorrect?: Array<{ option: string; reason: string }>;
  conceptExplanation?: string;
  practicalExample?: string;
  commonMistakes?: string[];
  relatedConcepts?: string[];
  recommendedRevisionTopic?: string;
  calculation?: {
    given: string;
    required: string;
    formula: string;
    substitution: string;
    steps: string[];
    finalAnswer: string;
  };
  sourceGrounded?: boolean;
  provenanceNote?: string;
  examPaper?: string;
  paperTitle?: string;
  shortLabel?: string;
  subtitle?: string;
  paperOrder?: number;
  sectionLabel?: string;
  sourceImages?: string[];
  whatIf?: Record<string, string>;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'USER' | 'ADMIN';
  createdAt?: string;
  preferencesJson?: Record<string, unknown>;
  _count?: {
    courses: number;
    questions: number;
    exams: number;
    attempts: number;
    flashcards: number;
  };
}

export interface Topic {
  id: string;
  chapterId: string;
  title: string;
  description?: string | null;
  orderIndex: number;
  _count?: { questions: number };
}

export interface NoteFlowStep {
  label: string;
  sublabel?: string;
  detail?: string;
  badge?: string;
}

export interface NoteTable {
  caption?: string;
  headers: string[];
  rows: string[][];
  selfTest?: boolean;
}

export interface NoteSection {
  id: string;
  badge?: string;
  title: string;
  summary?: string;
  keyPoints?: string[];
  flow?: {
    title?: string;
    direction?: 'horizontal' | 'vertical';
    steps: NoteFlowStep[];
  };
  callout?: {
    tone: 'trap' | 'tip' | 'memory' | 'formula';
    title: string;
    content: string;
  };
  tables?: NoteTable[];
  splitCards?: Array<{
    title: string;
    subtitle?: string;
    points: string[];
    accent?: 'dark' | 'gold' | 'neutral';
  }>;
  checklist?: string[];
}

export interface StudyNote {
  id: string;
  title: string;
  subtitle?: string | null;
  estimatedMin: number;
  sectionsJson: NoteSection[];
  updatedAt?: string;
}

export interface Chapter {
  id: string;
  courseId: string;
  title: string;
  description?: string | null;
  orderIndex: number;
  topics: Topic[];
  notes?: StudyNote[];
  _count?: { questions: number; notes?: number; documents?: number };
}

export interface Course {
  id: string;
  year?: number;
  semester?: number;
  code?: string | null;
  title: string;
  description?: string | null;
  color: string;
  icon?: string | null;
  targetScore: number;
  chapters: Chapter[];
  _count?: { questions: number; exams: number; chapters: number; flashcards?: number };
  stats?: {
    totalQuestions: number;
    totalChapters: number;
    totalExams: number;
    totalAttemptsCompleted: number;
    averageScore: number | null;
    lastAttemptAt: string | null;
  };
  recentHistory?: Array<{
    id: string;
    attemptId: string;
    examId: string;
    examTitle: string;
    mode: ExamMode;
    percentage: number;
    finalScore: number;
    maxScore: number;
    passed: boolean;
    createdAt: string;
  }>;
}

export interface QuestionOption {
  id?: string;
  label: string;
  text: string;
  isCorrect?: boolean;
  explanation?: string | null;
  orderIndex?: number;
}

export interface QuestionHint {
  id?: string;
  level: number;
  content: string;
  isAiGenerated?: boolean;
}

export interface Question {
  id: string;
  courseId: string;
  chapterId?: string | null;
  topicId?: string | null;
  sourceDocumentId?: string | null;
  questionText: string;
  questionType: QuestionType;
  difficulty: Difficulty;
  marks: number;
  correctAnswer?: string | null;
  answerTolerance?: number | null;
  unit?: string | null;
  matchingPairsJson?: Array<{ left: string; right: string }> | null;
  rubricKeywordsJson?: string[] | null;
  explanation?: string | null;
  explanationMetaJson?: ExplanationMeta | null;
  answerProvenance: AnswerProvenance;
  sourceExcerpt?: string | null;
  tags: string[];
  isSavedDifficult: boolean;
  usageCount: number;
  createdAt: string;
  course: { id: string; title: string; color: string; code?: string | null };
  chapter?: { id: string; title: string } | null;
  topic?: { id: string; title: string } | null;
  sourceDocument?: { id: string; originalName: string } | null;
  options: QuestionOption[];
  hints: QuestionHint[];
}

export interface DocumentQuestionDraft {
  id: string;
  documentId: string;
  questionText: string;
  questionType: QuestionType;
  suggestedChapter?: string | null;
  suggestedTopic?: string | null;
  difficulty: Difficulty;
  marks: number;
  optionsJson?: Array<{ label: string; text: string; isCorrect?: boolean; explanation?: string }>;
  correctAnswer?: string | null;
  answerTolerance?: number | null;
  unit?: string | null;
  matchingPairsJson?: Array<{ left: string; right: string }>;
  rubricKeywordsJson?: string[];
  explanation?: string | null;
  explanationMetaJson?: ExplanationMeta | null;
  hintsJson?: Array<{ level: number; content: string }>;
  tags: string[];
  sourceExcerpt?: string | null;
  answerProvenance: AnswerProvenance;
  confidenceScore?: number | null;
  needsVerification: boolean;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  importedQuestionId?: string | null;
  reviewNotes?: string | null;
}

export interface UploadedDocument {
  id: string;
  courseId?: string | null;
  chapterId?: string | null;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  status: 'PENDING' | 'PROCESSING' | 'READY_FOR_REVIEW' | 'COMPLETED' | 'FAILED';
  extractedText?: string | null;
  pageCount?: number | null;
  aiProviderUsed?: string | null;
  summaryNotes?: string | null;
  errorMessage?: string | null;
  createdAt: string;
  course?: { id: string; title: string; color: string; chapters?: Chapter[] } | null;
  chapter?: { id: string; title: string } | null;
  drafts?: DocumentQuestionDraft[];
  _count?: { drafts: number; questions: number };
}

export interface ExamSummary {
  id: string;
  title: string;
  description?: string | null;
  mode: ExamMode;
  courseId?: string | null;
  course?: { id: string; title: string; color: string; code?: string | null } | null;
  totalMarks: number;
  durationMinutes: number;
  passingScorePercent: number;
  negativeMarkingEnabled: boolean;
  negativeMarkPenalty: number;
  createdAt: string;
  _count: { examQuestions: number; attempts: number };
  attempts?: Array<{
    id: string;
    status: string;
    result?: {
      percentage: number;
      finalScore: number;
      maxScore: number;
      passed: boolean;
      createdAt: string;
    } | null;
  }>;
}

export interface WorkspaceQuestion {
  orderIndex: number;
  examQuestionId: string;
  questionId: string;
  marks: number;
  questionText: string;
  questionType: QuestionType;
  difficulty: Difficulty;
  unit?: string | null;
  chapter?: { id: string; title: string } | null;
  topic?: { id: string; title: string } | null;
  tags: string[];
  isSavedDifficult: boolean;
  answerProvenance: AnswerProvenance;
  sourceDocument?: { id: string; originalName: string } | null;
  options: Array<{ id: string; label: string; text: string; isCorrect?: boolean; explanation?: string | null }>;
  matchingPrompts: string[];
  matchingChoices: string[];
  hintsAllowed: boolean;
  hintsUsedLevel: number;
  unlockedHints: Array<{ level: number; content: string; isAiGenerated?: boolean }>;
  totalHintsAvailable: number;
  correctAnswer?: string | null;
  answerTolerance?: number | null;
  matchingPairs?: Array<{ left: string; right: string }>;
  explanation?: string | null;
  explanationMetaJson?: {
    examPaper?: string;
    paperTitle?: string;
    shortLabel?: string;
    subtitle?: string;
    paperOrder?: number;
    sectionLabel?: string;
    sourceImages?: string[];
    whatIf?: Record<string, string>;
    [key: string]: unknown;
  } | null;
  explanationMeta?: ExplanationMeta | null;
  sourceExcerpt?: string | null;
  answer: {
    selectedOptionId?: string | null;
    answerText?: string | null;
    matchingResponseJson?: Record<string, string> | null;
    isMarkedForReview: boolean;
    isCheckedInLearning: boolean;
    answeredAt?: string | null;
    isCorrect?: boolean | null;
    scoreAwarded?: number | null;
    gradingFeedback?: string | null;
    aiGraded?: boolean;
  } | null;
}

export interface Flashcard {
  id: string;
  courseId?: string | null;
  chapterId?: string | null;
  topicId?: string | null;
  questionId?: string | null;
  front: string;
  back: string;
  hint?: string | null;
  tags: string[];
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: string;
  lastReviewedAt?: string | null;
  lapses: number;
  course?: { id: string; title: string; color: string } | null;
  chapter?: { id: string; title: string } | null;
  topic?: { id: string; title: string } | null;
}
