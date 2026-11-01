/**
 * CBT (Computer-Based Test) Student Hub Type Definitions
 * Gifted Educational Consultancy
 * 
 * Strongly typed contracts for subjects, questions, examination sessions,
 * answer submissions, and server-authoritative grading results.
 */

export type CbtSubjectId =
  | 'english'
  | 'mathematics'
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'economics'
  | 'government';

export type QuestionOptionId = 'A' | 'B' | 'C' | 'D';

export interface QuestionOption {
  id: QuestionOptionId;
  text: string;
}

export type QuestionProvenance =
  | 'GIFTED_ORIGINAL_PRACTICE'
  | 'VERIFIED_PAST_QUESTION';

export type QuestionVerificationStatus =
  | 'verified'
  | 'curated'
  | 'under_review';

export type QuestionDifficulty = 'easy' | 'medium' | 'hard';

/**
 * Authoritative CBT question definition containing correct answer and pedagogical explanation.
 * Kept strictly on the server and never sent to clients during an active examination.
 */
export interface CbtQuestion {
  id: string;
  subjectId: CbtSubjectId;
  subjectName: string;
  topic: string;
  passage?: string; // Optional reading comprehension text or stimulus
  questionText: string;
  options: QuestionOption[];
  correctOption: QuestionOptionId; // Server-only: stripped for active exams
  explanation: string;             // Server-only: stripped for active exams
  difficulty: QuestionDifficulty;
  provenance: QuestionProvenance;
  examYear?: number | null;
  verificationStatus: QuestionVerificationStatus;
  verifiedBy?: string;
  tags?: string[];
}

/**
 * Sanitized question representation safe for client transmission during active examination.
 * Explicitly omits `correctOption` and `explanation`.
 */
export type CbtSanitizedQuestion = Omit<CbtQuestion, 'correctOption' | 'explanation'>;

export interface CbtSubject {
  id: CbtSubjectId;
  name: string;
  code: string;
  description: string;
  questionCount: number;
  icon?: string;
}

export interface CbtSubjectConfig {
  subjectId: CbtSubjectId;
  questionCount: number;
}

export type ExamMode = 'full_simulation' | 'subject_practice' | 'custom_drill';

export interface CbtExamConfig {
  title: string;
  mode: ExamMode;
  subjects: CbtSubjectConfig[];
  durationMinutes: number;
  randomizeQuestions?: boolean;
  randomizeOptions?: boolean;
  negativeMarking?: boolean;
  negativeMarkPenalty?: number; // e.g. 0.25
}

export type SessionStatus = 'IN_PROGRESS' | 'SUBMITTED' | 'EXPIRED' | 'CANCELLED';

/**
 * Server-authoritative active exam session tracking real-time status and deadlines.
 */
export interface CbtActiveSession {
  id: string;
  studentId: string;
  studentEmail: string;
  studentName: string;
  config: CbtExamConfig;
  questionIds: string[];
  startedAt: number;        // Epoch timestamp (ms)
  durationMinutes: number;
  serverDeadline: number;   // Epoch timestamp (ms) enforced by server
  answers: Record<string, QuestionOptionId>; // questionId -> optionId
  flaggedQuestionIds: string[];
  status: SessionStatus;
  lastCheckpointAt: number;
  submittedAt?: number;
}

export interface SubjectPerformanceBreakdown {
  subjectId: CbtSubjectId;
  subjectName: string;
  totalQuestions: number;
  answeredCount: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  scorePercentage: number;
}

export interface QuestionGradingDetail {
  questionId: string;
  subjectId: CbtSubjectId;
  subjectName: string;
  topic: string;
  passage?: string;
  questionText: string;
  options: QuestionOption[];
  selectedOption: QuestionOptionId | null;
  correctOption: QuestionOptionId;
  isCorrect: boolean;
  explanation: string;
}

export interface CbtExamResult {
  attemptId: string;
  sessionId: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  examTitle: string;
  mode: ExamMode;
  startedAt: string;        // ISO 8601 string
  submittedAt: string;      // ISO 8601 string
  durationMinutes: number;
  timeSpentSeconds: number;
  totalQuestions: number;
  answeredCount: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  rawScore: number;
  percentageScore: number;
  scaledJambScore: number;  // 0 - 400 scale benchmark
  passed: boolean;
  subjectBreakdowns: SubjectPerformanceBreakdown[];
  reviewDetails?: QuestionGradingDetail[]; // Included when student views post-exam diagnostic review
}
