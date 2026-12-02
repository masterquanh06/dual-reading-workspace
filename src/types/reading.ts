export type ExamType = 'JLPT_N3' | 'JLPT_N2' | 'JLPT_N1' | 'TOEIC';

export type StudySection = 'dokkai' | 'bunpou' | 'part5' | 'part6' | 'part7';

export type ExamFilter = 'ALL' | 'JLPT' | 'TOEIC';

export type FuriganaMode = 'show' | 'peek' | 'hide';

export type PaneKey = 'jlpt' | 'toeic';

export type ConflictStrategy = 'skip' | 'overwrite';

export interface QuestionItem {
  id: string;
  /** Supports 漢字[かんじ] notation for JLPT questions */
  prompt: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface PassageBlock {
  id: string;
  label: string;
  content: string;
}

export type StudyKeyPointCategory = 'grammar' | 'vocab' | 'trap';

export interface StudyKeyPoint {
  id: string;
  term: string;
  meaning: string;
  category: StudyKeyPointCategory;
  note?: string;
  questionId?: string;
}

export interface AutoNoteEntry {
  id: string;
  exam: ExamType;
  section: StudySection;
  readingSetId: string;
  readingSetTitle: string;
  questionId: string;
  term: string;
  meaning: string;
  category: StudyKeyPointCategory;
  note?: string;
  missCount: number;
  lastMissedAt: number;
}

export interface ReadingSet {
  id: string;
  exam: ExamType;
  section?: StudySection;
  title: string;
  passages: PassageBlock[];
  questions: QuestionItem[];
  targetTimeSec: number;
  keyPoints?: StudyKeyPoint[];
}

export interface HighlightRange {
  id: string;
  passageId: string;
  /** Inclusive start offset in rendered base-text (excluding <rt> readings) */
  start: number;
  /** Exclusive end offset in rendered base-text */
  end: number;
}

export interface PaneSessionState {
  answers: Record<string, number>;
  submitted: boolean;
  elapsedSec: number;
  highlights: HighlightRange[];
  activePassageId: string;
  eliminatedOptions?: Record<string, number[]>;
  uncertainQuestionIds?: string[];
}

export interface WorkspacePersistedStateV2 {
  version: 2;
  activePane: PaneKey;
  furiganaMode: FuriganaMode;
  selectedSetIds: Record<PaneKey, string>;
  sessionsBySetId: Record<string, PaneSessionState>;
}

export interface ReadingSetImportPayload {
  version?: 1;
  sets: ReadingSet[];
  mistakes?: MistakeBankEntry[];
  notes?: AutoNoteEntry[];
}

export interface WorkspaceBackupPayload {
  version: 1;
  exportedAt: number;
  sets: ReadingSet[];
  mistakes: MistakeBankEntry[];
  notes?: AutoNoteEntry[];
}

/** Deterministic SRS entry using Unix milliseconds for all timestamps */
export interface MistakeBankEntry {
  id: string;
  readingSetId: string;
  questionId: string;
  exam: ExamType;
  chosenIndex: number;
  correctIndex: number;
  capturedAt: number;
  lastReviewedAt?: number;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: number;
}
