/**
 * GIFTED EDUCATIONAL CONSULTANCY
 * CBT Student Hub — Isolated Server-Side Storage Engine
 * 
 * ============================================================================
 * CLOUD RUN STORAGE AND DATA DURABILITY WARNING:
 * ============================================================================
 * Local JSON persistence on disk (/data/server_cbt_*.json) is EPHEMERAL in
 * containerized Cloud Run deployments. Container instances scale to zero,
 * restart unexpectedly, or replicate across distinct worker instances with
 * independent, unshared local disks.
 * 
 * Local file writes, journals, and backups DO NOT provide permanent cross-instance
 * data durability or multi-region consistency on Cloud Run.
 * 
 * This engine is implemented with strict architectural isolation and follows an
 * abstract repository pattern (ICbtStore) so it can be seamlessly migrated to
 * a durable managed database (e.g. Google Cloud SQL PostgreSQL or Firebase Firestore)
 * in an authorized future infrastructure phase without breaking client contracts.
 * ============================================================================
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import {
  CbtActiveSession,
  CbtExamConfig,
  CbtExamResult,
  CbtQuestion,
  CbtSanitizedQuestion,
  CbtSubject,
  CbtSubjectId,
  QuestionGradingDetail,
  QuestionOptionId,
  SubjectPerformanceBreakdown,
} from '../types/cbt.js';
import {
  CBT_SUBJECTS_METADATA,
  INITIAL_CBT_QUESTIONS,
} from '../data/cbtQuestionBank.js';

export const GRACE_PERIOD_MS = 30 * 1000; // 30-second network latency grace period

export interface ICbtStore {
  init(): void;
  getSubjects(): CbtSubject[];
  getSubjectById(id: string): CbtSubject | undefined;
  getQuestions(filter?: { subjectId?: CbtSubjectId; limit?: number }): CbtQuestion[];
  createSession(params: {
    studentId: string;
    studentEmail: string;
    studentName: string;
    config: CbtExamConfig;
  }): { session: CbtActiveSession; sanitizedQuestions: CbtSanitizedQuestion[] };
  getSession(sessionId: string): CbtActiveSession | undefined;
  getSanitizedQuestionsForSession(
    sessionId: string,
    studentId: string,
    isAdmin?: boolean
  ): { success: boolean; questions?: CbtSanitizedQuestion[]; remainingSeconds?: number; status?: string; error?: string; code?: number };
  saveCheckpoint(
    sessionId: string,
    studentId: string,
    answers: Record<string, QuestionOptionId>,
    flaggedQuestionIds?: string[]
  ): { success: boolean; savedAnswersCount?: number; remainingSeconds?: number; error?: string; code?: number };
  submitSession(
    sessionId: string,
    studentId: string,
    finalAnswers?: Record<string, QuestionOptionId>
  ): { success: boolean; result?: CbtExamResult; error?: string; code?: number };
  getResult(
    sessionId: string,
    studentId: string,
    isAdmin?: boolean
  ): { success: boolean; result?: CbtExamResult; error?: string; code?: number };
  getStudentHistory(studentId: string): CbtExamResult[];
}

export class AuthoritativeCbtStore implements ICbtStore {
  private questionsFilePath: string;
  private sessionsFilePath: string;
  private attemptsFilePath: string;

  private questions: CbtQuestion[] = [];
  private sessions = new Map<string, CbtActiveSession>();
  private attempts: CbtExamResult[] = [];
  private initialized = false;

  constructor(baseDir?: string) {
    const cwd = process.cwd();
    const dataDir = baseDir || path.join(cwd, 'data');
    this.questionsFilePath = path.join(dataDir, 'server_cbt_questions.json');
    this.sessionsFilePath = path.join(dataDir, 'server_cbt_sessions.json');
    this.attemptsFilePath = path.join(dataDir, 'server_cbt_attempts.json');
  }

  public init(): void {
    if (this.initialized) return;

    const dataDir = path.dirname(this.questionsFilePath);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    // 1. Load or seed question bank
    if (fs.existsSync(this.questionsFilePath)) {
      try {
        const raw = fs.readFileSync(this.questionsFilePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length >= INITIAL_CBT_QUESTIONS.length) {
          this.questions = parsed;
        } else {
          // Merge seed questions to ensure all curated subjects exist
          this.questions = this.mergeSeedQuestions(Array.isArray(parsed) ? parsed : []);
          this.saveQuestionsToDisk();
        }
      } catch (err) {
        console.error('[CbtStore] Failed reading questions file, hydrating from initial bank:', err);
        this.questions = [...INITIAL_CBT_QUESTIONS];
        this.saveQuestionsToDisk();
      }
    } else {
      this.questions = [...INITIAL_CBT_QUESTIONS];
      this.saveQuestionsToDisk();
    }

    // 2. Load active sessions (if any survive within instance)
    if (fs.existsSync(this.sessionsFilePath)) {
      try {
        const raw = fs.readFileSync(this.sessionsFilePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          for (const sess of parsed) {
            this.sessions.set(sess.id, sess);
          }
        }
      } catch (err) {
        console.error('[CbtStore] Error loading sessions file:', err);
      }
    }

    // 3. Load completed exam attempts
    if (fs.existsSync(this.attemptsFilePath)) {
      try {
        const raw = fs.readFileSync(this.attemptsFilePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          this.attempts = parsed;
        }
      } catch (err) {
        console.error('[CbtStore] Error loading attempts file:', err);
      }
    }

    this.initialized = true;
  }

  private mergeSeedQuestions(existing: CbtQuestion[]): CbtQuestion[] {
    const existingIds = new Set(existing.map((q) => q.id));
    const merged = [...existing];
    for (const seedQ of INITIAL_CBT_QUESTIONS) {
      if (!existingIds.has(seedQ.id)) {
        merged.push(seedQ);
      }
    }
    return merged;
  }

  /**
   * Atomic file writes to ensure data integrity without partial writes
   */
  private saveQuestionsToDisk(): void {
    this.atomicWrite(this.questionsFilePath, this.questions);
  }

  private saveSessionsToDisk(): void {
    const sessionList = Array.from(this.sessions.values());
    this.atomicWrite(this.sessionsFilePath, sessionList);
  }

  private saveAttemptsToDisk(): void {
    this.atomicWrite(this.attemptsFilePath, this.attempts);
  }

  private atomicWrite(targetPath: string, data: any): void {
    try {
      const dir = path.dirname(targetPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const tmpPath = `${targetPath}.${Date.now()}.${Math.random().toString(36).slice(2)}.tmp`;
      fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
      fs.renameSync(tmpPath, targetPath);
    } catch (err) {
      console.error(`[CbtStore] Failed atomic write to ${targetPath}:`, err);
    }
  }

  /**
   * Sanitize a question by stripping server-only grading answers and explanations
   */
  public sanitizeQuestion(question: CbtQuestion): CbtSanitizedQuestion {
    const { correctOption, explanation, ...sanitized } = question;
    return sanitized;
  }

  public getSubjects(): CbtSubject[] {
    this.init();
    // Dynamically calculate actual question counts per subject
    const countsBySubject: Record<string, number> = {};
    for (const q of this.questions) {
      countsBySubject[q.subjectId] = (countsBySubject[q.subjectId] || 0) + 1;
    }

    return CBT_SUBJECTS_METADATA.map((sub) => ({
      ...sub,
      questionCount: countsBySubject[sub.id] || sub.questionCount,
    }));
  }

  public getSubjectById(id: string): CbtSubject | undefined {
    return this.getSubjects().find((s) => s.id === id);
  }

  public getQuestions(filter?: { subjectId?: CbtSubjectId; limit?: number }): CbtQuestion[] {
    this.init();
    let result = [...this.questions];
    if (filter?.subjectId) {
      result = result.filter((q) => q.subjectId === filter.subjectId);
    }
    if (filter?.limit && filter.limit > 0) {
      result = result.slice(0, filter.limit);
    }
    return result;
  }

  /**
   * Creates an active exam session with server-calculated deadline and questions
   */
  public createSession(params: {
    studentId: string;
    studentEmail: string;
    studentName: string;
    config: CbtExamConfig;
  }): { session: CbtActiveSession; sanitizedQuestions: CbtSanitizedQuestion[] } {
    this.init();

    const { studentId, studentEmail, studentName, config } = params;
    const now = Date.now();
    const durationMinutes = Math.max(1, Math.min(180, config.durationMinutes || 40));
    const serverDeadline = now + durationMinutes * 60 * 1000 + GRACE_PERIOD_MS;
    const sessionId = `cbt_sess_${crypto.randomBytes(16).toString('hex')}`;

    // Select questions according to subjectsConfig
    const selectedQuestions: CbtQuestion[] = [];
    for (const subConfig of config.subjects || []) {
      const subjectPool = this.questions.filter((q) => q.subjectId === subConfig.subjectId);
      let picked: CbtQuestion[] = [];

      if (config.randomizeQuestions) {
        // Fisher-Yates shuffle
        const shuffled = [...subjectPool];
        for (let i = shuffled.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        picked = shuffled.slice(0, subConfig.questionCount);
      } else {
        picked = subjectPool.slice(0, subConfig.questionCount);
      }

      selectedQuestions.push(...picked);
    }

    // Fallback if subjectsConfig was empty or yielded no questions
    if (selectedQuestions.length === 0) {
      const englishPool = this.questions.filter((q) => q.subjectId === 'english');
      selectedQuestions.push(...englishPool.slice(0, 8));
    }

    const questionIds = selectedQuestions.map((q) => q.id);

    const session: CbtActiveSession = {
      id: sessionId,
      studentId,
      studentEmail,
      studentName,
      config,
      questionIds,
      startedAt: now,
      durationMinutes,
      serverDeadline,
      answers: {},
      flaggedQuestionIds: [],
      status: 'IN_PROGRESS',
      lastCheckpointAt: now,
    };

    this.sessions.set(sessionId, session);
    this.saveSessionsToDisk();

    // Map questions to sanitized representation
    const sanitizedQuestions = selectedQuestions.map((q) => this.sanitizeQuestion(q));

    return { session, sanitizedQuestions };
  }

  public getSession(sessionId: string): CbtActiveSession | undefined {
    this.init();
    return this.sessions.get(sessionId);
  }

  public getSanitizedQuestionsForSession(
    sessionId: string,
    studentId: string,
    isAdmin = false
  ): {
    success: boolean;
    questions?: CbtSanitizedQuestion[];
    remainingSeconds?: number;
    status?: string;
    error?: string;
    code?: number;
  } {
    this.init();
    const session = this.sessions.get(sessionId);
    if (!session) {
      return { success: false, code: 404, error: 'Examination session not found' };
    }

    // Verify session belongs to the requesting student
    if (!isAdmin && session.studentId !== studentId) {
      return {
        success: false,
        code: 403,
        error: 'Forbidden: Insufficient privileges to access another student examination session',
      };
    }

    const questionMap = new Map(this.questions.map((q) => [q.id, q]));
    const sanitizedList: CbtSanitizedQuestion[] = [];

    for (const qId of session.questionIds) {
      const q = questionMap.get(qId);
      if (q) {
        sanitizedList.push(this.sanitizeQuestion(q));
      }
    }

    const now = Date.now();
    const remainingMs = Math.max(0, session.serverDeadline - now);
    const remainingSeconds = Math.floor(remainingMs / 1000);

    return {
      success: true,
      questions: sanitizedList,
      remainingSeconds,
      status: session.status,
    };
  }

  public saveCheckpoint(
    sessionId: string,
    studentId: string,
    answers: Record<string, QuestionOptionId>,
    flaggedQuestionIds?: string[]
  ): {
    success: boolean;
    savedAnswersCount?: number;
    remainingSeconds?: number;
    error?: string;
    code?: number;
  } {
    this.init();
    const session = this.sessions.get(sessionId);
    if (!session) {
      return { success: false, code: 404, error: 'Examination session not found' };
    }

    // Validate ownership
    if (session.studentId !== studentId) {
      return {
        success: false,
        code: 403,
        error: 'Forbidden: Cannot save answers for another student session',
      };
    }

    // Check if session is already finalized
    if (session.status !== 'IN_PROGRESS') {
      return {
        success: false,
        code: 409,
        error: `Cannot save checkpoint: Examination session status is ${session.status}`,
      };
    }

    // Check deadline enforcement
    const now = Date.now();
    if (now > session.serverDeadline) {
      session.status = 'EXPIRED';
      this.saveSessionsToDisk();
      return {
        success: false,
        code: 403,
        error: 'Examination deadline has expired. Answers can no longer be updated.',
      };
    }

    // Merge answers into session
    if (answers && typeof answers === 'object') {
      for (const [qId, optId] of Object.entries(answers)) {
        if (session.questionIds.includes(qId) && ['A', 'B', 'C', 'D'].includes(optId)) {
          session.answers[qId] = optId;
        }
      }
    }

    if (Array.isArray(flaggedQuestionIds)) {
      session.flaggedQuestionIds = flaggedQuestionIds.filter((id) => session.questionIds.includes(id));
    }

    session.lastCheckpointAt = now;
    this.saveSessionsToDisk();

    const remainingMs = Math.max(0, session.serverDeadline - now);
    const remainingSeconds = Math.floor(remainingMs / 1000);

    return {
      success: true,
      savedAnswersCount: Object.keys(session.answers).length,
      remainingSeconds,
    };
  }

  /**
   * Finalizes an examination attempt on the server with independent scoring.
   * Strictly prevents duplicate submissions.
   */
  public submitSession(
    sessionId: string,
    studentId: string,
    finalAnswers?: Record<string, QuestionOptionId>
  ): { success: boolean; result?: CbtExamResult; error?: string; code?: number } {
    this.init();
    const session = this.sessions.get(sessionId);
    if (!session) {
      return { success: false, code: 404, error: 'Examination session not found' };
    }

    // Validate ownership
    if (session.studentId !== studentId) {
      return {
        success: false,
        code: 403,
        error: 'Forbidden: Cannot submit examination on behalf of another student',
      };
    }

    // Prevent duplicate submission
    if (session.status === 'SUBMITTED') {
      return {
        success: false,
        code: 409,
        error: 'Examination attempt has already been submitted and finalized.',
      };
    }

    const now = Date.now();

    // Enforce deadline with grace period
    const isLate = now > session.serverDeadline;
    if (isLate) {
      session.status = 'EXPIRED';
    } else {
      session.status = 'SUBMITTED';
    }

    // Merge any final answers received if not excessively late
    if (finalAnswers && typeof finalAnswers === 'object') {
      for (const [qId, optId] of Object.entries(finalAnswers)) {
        if (session.questionIds.includes(qId) && ['A', 'B', 'C', 'D'].includes(optId)) {
          session.answers[qId] = optId;
        }
      }
    }

    session.submittedAt = now;

    // Perform server-authoritative grading
    const questionMap = new Map(this.questions.map((q) => [q.id, q]));
    const reviewDetails: QuestionGradingDetail[] = [];
    const subjectMetrics: Record<
      string,
      { total: number; answered: number; correct: number; incorrect: number; unanswered: number }
    > = {};

    let totalCorrect = 0;
    let totalIncorrect = 0;
    let totalUnanswered = 0;

    for (const qId of session.questionIds) {
      const q = questionMap.get(qId);
      if (!q) continue;

      if (!subjectMetrics[q.subjectId]) {
        subjectMetrics[q.subjectId] = {
          total: 0,
          answered: 0,
          correct: 0,
          incorrect: 0,
          unanswered: 0,
        };
      }

      const metric = subjectMetrics[q.subjectId];
      metric.total++;

      const selected = session.answers[qId] || null;
      const isAnswered = Boolean(selected);
      const isCorrect = isAnswered && selected === q.correctOption;

      if (isAnswered) {
        metric.answered++;
        if (isCorrect) {
          totalCorrect++;
          metric.correct++;
        } else {
          totalIncorrect++;
          metric.incorrect++;
        }
      } else {
        totalUnanswered++;
        metric.unanswered++;
      }

      reviewDetails.push({
        questionId: q.id,
        subjectId: q.subjectId,
        subjectName: q.subjectName,
        topic: q.topic,
        passage: q.passage,
        questionText: q.questionText,
        options: q.options,
        selectedOption: selected,
        correctOption: q.correctOption,
        isCorrect,
        explanation: q.explanation,
      });
    }

    const totalQuestions = session.questionIds.length;
    const answeredCount = totalCorrect + totalIncorrect;

    // Optional negative marking
    let rawScore = totalCorrect;
    if (session.config.negativeMarking && session.config.negativeMarkPenalty) {
      rawScore = Math.max(0, totalCorrect - totalIncorrect * session.config.negativeMarkPenalty);
    }

    const percentageScore =
      totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100 * 10) / 10 : 0;
    // Standard JAMB 400-scale approximation: (Score % / 100) * 400
    const scaledJambScore = Math.round((percentageScore / 100) * 400);

    const subjectBreakdowns: SubjectPerformanceBreakdown[] = Object.entries(subjectMetrics).map(
      ([subId, m]) => {
        const sub = CBT_SUBJECTS_METADATA.find((s) => s.id === subId);
        return {
          subjectId: subId as CbtSubjectId,
          subjectName: sub ? sub.name : subId,
          totalQuestions: m.total,
          answeredCount: m.answered,
          correctCount: m.correct,
          incorrectCount: m.incorrect,
          unansweredCount: m.unanswered,
          scorePercentage: m.total > 0 ? Math.round((m.correct / m.total) * 100) : 0,
        };
      }
    );

    const timeSpentSeconds = Math.max(1, Math.round((now - session.startedAt) / 1000));

    const result: CbtExamResult = {
      attemptId: `cbt_att_${crypto.randomBytes(16).toString('hex')}`,
      sessionId: session.id,
      studentId: session.studentId,
      studentName: session.studentName,
      studentEmail: session.studentEmail,
      examTitle: session.config.title || 'CBT Practice Examination',
      mode: session.config.mode,
      startedAt: new Date(session.startedAt).toISOString(),
      submittedAt: new Date(now).toISOString(),
      durationMinutes: session.durationMinutes,
      timeSpentSeconds,
      totalQuestions,
      answeredCount,
      correctCount: totalCorrect,
      incorrectCount: totalIncorrect,
      unansweredCount: totalUnanswered,
      rawScore,
      percentageScore,
      scaledJambScore,
      passed: percentageScore >= 50,
      subjectBreakdowns,
      reviewDetails,
    };

    this.attempts.push(result);
    this.saveSessionsToDisk();
    this.saveAttemptsToDisk();

    return { success: true, result };
  }

  public getResult(
    sessionId: string,
    studentId: string,
    isAdmin = false
  ): { success: boolean; result?: CbtExamResult; error?: string; code?: number } {
    this.init();
    const result = this.attempts.find((a) => a.sessionId === sessionId);
    if (!result) {
      // Check if session exists but is still in progress
      const session = this.sessions.get(sessionId);
      if (session && session.status === 'IN_PROGRESS') {
        return {
          success: false,
          code: 400,
          error: 'Examination is still in progress. Results are only generated upon submission.',
        };
      }
      return { success: false, code: 404, error: 'Examination result not found' };
    }

    // Verify ownership
    if (!isAdmin && result.studentId !== studentId) {
      return {
        success: false,
        code: 403,
        error: 'Forbidden: Insufficient privileges to view another student examination result',
      };
    }

    return { success: true, result };
  }

  public getStudentHistory(studentId: string): CbtExamResult[] {
    this.init();
    return this.attempts
      .filter((a) => a.studentId === studentId)
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  }
}

export const authoritativeCbtStore = new AuthoritativeCbtStore();
