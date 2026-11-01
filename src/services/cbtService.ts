/**
 * GIFTED EDUCATIONAL CONSULTANCY
 * CBT Student Hub — Client API Service
 * 
 * Manages communication with the authoritative backend endpoints (/api/cbt/*).
 * Enforces authenticated session tokens, automatic answer checkpoint saving,
 * server-synchronized deadlines, and non-blocking state recovery.
 */

import {
  CbtActiveSession,
  CbtExamConfig,
  CbtExamResult,
  CbtSanitizedQuestion,
  CbtSubject,
  QuestionOptionId,
} from '../types/cbt.js';

export interface StartSessionResponse {
  success: boolean;
  session?: {
    id: string;
    startedAt: number;
    durationMinutes: number;
    serverDeadline: number;
    totalQuestions: number;
    status: string;
  };
  questions?: CbtSanitizedQuestion[];
  message?: string;
}

export interface CheckpointResponse {
  success: boolean;
  savedAnswersCount?: number;
  remainingSeconds?: number;
  message?: string;
}

export interface SubmitExamResponse {
  success: boolean;
  result?: CbtExamResult;
  message?: string;
}

export interface SessionQuestionsResponse {
  success: boolean;
  questions?: CbtSanitizedQuestion[];
  remainingSeconds?: number;
  status?: string;
  message?: string;
}

const ACTIVE_SESSION_STORAGE_KEY = 'gec_cbt_active_session_id';

class CbtService {
  /**
   * Retrieves the current authenticated token (student or admin)
   */
  public getAuthToken(): string | null {
    if (typeof window === 'undefined') return null;
    return (
      localStorage.getItem('gec_student_token_v1') ||
      localStorage.getItem('gec_admin_auth_token_v1') ||
      null
    );
  }

  private getAuthHeaders(): HeadersInit {
    const token = this.getAuthToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  /**
   * Fetches the 7-subject catalog with real-time question counts
   */
  public async getSubjects(): Promise<CbtSubject[]> {
    try {
      const res = await fetch('/api/cbt/subjects');
      if (!res.ok) throw new Error('Failed to load CBT subjects');
      const data = await res.json();
      return Array.isArray(data.subjects) ? data.subjects : [];
    } catch (err) {
      console.error('[CbtService] getSubjects error:', err);
      return [];
    }
  }

  /**
   * Initiates an examination session on the server
   */
  public async startSession(config: CbtExamConfig): Promise<StartSessionResponse> {
    try {
      const res = await fetch('/api/cbt/sessions/start', {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ config }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        return {
          success: false,
          message: data.message || `Failed to start examination session (${res.status})`,
        };
      }

      // Store active session ID for accidental refresh recovery
      if (data.session?.id) {
        try {
          localStorage.setItem(ACTIVE_SESSION_STORAGE_KEY, data.session.id);
        } catch {}
      }

      return {
        success: true,
        session: data.session,
        questions: data.questions,
      };
    } catch (err) {
      console.error('[CbtService] startSession network error:', err);
      return {
        success: false,
        message: 'Network connection issue. Unable to connect to the examination server.',
      };
    }
  }

  /**
   * Fetches active sanitized questions for an active session
   */
  public async getSessionQuestions(sessionId: string): Promise<SessionQuestionsResponse> {
    try {
      const res = await fetch(`/api/cbt/sessions/${sessionId}/questions`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        return {
          success: false,
          message: data.message || 'Failed to retrieve session questions',
        };
      }

      return {
        success: true,
        questions: data.questions,
        remainingSeconds: data.remainingSeconds,
        status: data.status,
      };
    } catch (err) {
      console.error('[CbtService] getSessionQuestions network error:', err);
      return {
        success: false,
        message: 'Network issue while loading questions.',
      };
    }
  }

  /**
   * Saves student answer choices and flagged question IDs to the server checkpoint
   */
  public async saveCheckpoint(
    sessionId: string,
    answers: Record<string, QuestionOptionId>,
    flaggedQuestionIds: string[] = []
  ): Promise<CheckpointResponse> {
    try {
      const res = await fetch(`/api/cbt/sessions/${sessionId}/checkpoint`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ answers, flaggedQuestionIds }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        return {
          success: false,
          message: data.message || 'Failed to save answer checkpoint',
        };
      }

      return {
        success: true,
        savedAnswersCount: data.savedAnswersCount,
        remainingSeconds: data.remainingSeconds,
      };
    } catch (err) {
      console.error('[CbtService] saveCheckpoint error:', err);
      return {
        success: false,
        message: 'Network connection interrupted during auto-save.',
      };
    }
  }

  /**
   * Finalizes and submits the examination to the server for authoritative grading
   */
  public async submitExam(
    sessionId: string,
    finalAnswers?: Record<string, QuestionOptionId>
  ): Promise<SubmitExamResponse> {
    try {
      const res = await fetch(`/api/cbt/sessions/${sessionId}/submit`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ answers: finalAnswers }),
      });

      const data = await res.json().catch(() => ({}));

      // Clear active session pointer from localStorage
      try {
        localStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
      } catch {}

      if (!res.ok || !data.success) {
        return {
          success: false,
          message: data.message || `Failed to submit examination (${res.status})`,
        };
      }

      return {
        success: true,
        result: data.result,
        message: data.message,
      };
    } catch (err) {
      console.error('[CbtService] submitExam network error:', err);
      return {
        success: false,
        message: 'Network issue while submitting examination. Please try again.',
      };
    }
  }

  /**
   * Retrieves official post-examination diagnostic results
   */
  public async getResults(sessionId: string): Promise<{ success: boolean; result?: CbtExamResult; message?: string }> {
    try {
      const res = await fetch(`/api/cbt/sessions/${sessionId}/results`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        return {
          success: false,
          message: data.message || 'Failed to retrieve examination results',
        };
      }

      return {
        success: true,
        result: data.result,
      };
    } catch (err) {
      console.error('[CbtService] getResults error:', err);
      return {
        success: false,
        message: 'Network issue while retrieving results.',
      };
    }
  }

  /**
   * Fetches authenticated student examination history
   */
  public async getStudentHistory(): Promise<CbtExamResult[]> {
    try {
      const res = await fetch('/api/cbt/attempts/history', {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data.history) ? data.history : [];
    } catch (err) {
      console.error('[CbtService] getStudentHistory error:', err);
      return [];
    }
  }

  /**
   * Returns the stored active session ID if one is active in localStorage
   */
  public getStoredActiveSessionId(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(ACTIVE_SESSION_STORAGE_KEY);
  }

  public clearStoredActiveSession(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
  }
}

export const cbtService = new CbtService();
