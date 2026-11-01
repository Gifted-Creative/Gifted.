/**
 * GIFTED EDUCATIONAL CONSULTANCY
 * CBT Student Hub — Main Page Controller (Phase 3)
 * 
 * Orchestrates the CBT Student Dashboard, Active Examination Room,
 * and Post-Examination Diagnostic Results Summary.
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useAdmin } from '../context/AdminContext.js';
import { useToast } from '../context/ToastContext.js';
import { PageRoute } from '../types.js';
import {
  CbtExamConfig,
  CbtExamResult,
  CbtSanitizedQuestion,
  CbtSubject,
  CbtSubjectId,
  ExamMode,
} from '../types/cbt.js';
import { cbtService } from '../services/cbtService.js';
import { CbtDashboard } from '../components/cbt/CbtDashboard.js';
import { CbtExamModal } from '../components/cbt/CbtExamModal.js';
import { CbtExamRoom } from '../components/cbt/CbtExamRoom.js';
import { CbtResultSummary } from '../components/cbt/CbtResultSummary.js';
import { SEOHead } from '../components/common/SEOHead.js';
import {
  RotateCw,
  AlertCircle,
  BookOpen,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';

interface CbtPageProps {
  onNavigate: (page: PageRoute, params?: Record<string, string>) => void;
  initialSubjectId?: string;
  initialMode?: string;
}

type CbtViewMode = 'dashboard' | 'exam' | 'result';

export const CbtPage: React.FC<CbtPageProps> = ({
  onNavigate,
  initialSubjectId,
  initialMode,
}) => {
  const { currentUser } = useAdmin();
  const { showToast } = useToast();

  const [viewMode, setViewMode] = useState<CbtViewMode>('dashboard');
  const [subjects, setSubjects] = useState<CbtSubject[]>([]);
  const [history, setHistory] = useState<CbtExamResult[]>([]);
  const [isLoadingInitial, setIsLoadingInitial] = useState<boolean>(true);

  // Active examination state
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [activeQuestions, setActiveQuestions] = useState<CbtSanitizedQuestion[]>([]);
  const [activeServerDeadline, setActiveServerDeadline] = useState<number>(0);
  const [activeExamTitle, setActiveExamTitle] = useState<string>('CBT Examination');

  // Examination configuration modal state
  const [examModalOpen, setExamModalOpen] = useState<boolean>(false);
  const [preselectedSubjectId, setPreselectedSubjectId] = useState<CbtSubjectId | null>(
    (initialSubjectId as CbtSubjectId) || null
  );
  const [modalMode, setModalMode] = useState<ExamMode>(
    (initialMode as ExamMode) || 'subject_practice'
  );
  const [isStartingSession, setIsStartingSession] = useState<boolean>(false);

  // Results state
  const [activeResult, setActiveResult] = useState<CbtExamResult | null>(null);

  // 1. Initial Data Fetching
  const loadCbtData = useCallback(async () => {
    setIsLoadingInitial(true);
    try {
      const [subs, hist] = await Promise.all([
        cbtService.getSubjects(),
        cbtService.getStudentHistory(),
      ]);
      setSubjects(subs);
      setHistory(hist);

      // Check for stored active session ID in localStorage
      const storedId = cbtService.getStoredActiveSessionId();
      if (storedId) {
        const qRes = await cbtService.getSessionQuestions(storedId);
        if (qRes.success && qRes.status === 'IN_PROGRESS' && (qRes.remainingSeconds || 0) > 0) {
          setActiveSessionId(storedId);
        } else {
          // Stored session has ended or is invalid
          cbtService.clearStoredActiveSession();
          setActiveSessionId(null);
        }
      }
    } catch (err) {
      console.error('[CbtPage] Error loading CBT data:', err);
      showToast('Notice: Could not sync latest examination records.', 'info');
    } finally {
      setIsLoadingInitial(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadCbtData();
  }, [loadCbtData]);

  // 2. Start a New Examination Session
  const handleStartExam = async (config: CbtExamConfig) => {
    setIsStartingSession(true);
    try {
      const res = await cbtService.startSession(config);

      if (!res.success || !res.session || !res.questions) {
        showToast(res.message || 'Failed to start examination session', 'error');
        setIsStartingSession(false);
        return;
      }

      setActiveSessionId(res.session.id);
      setActiveQuestions(res.questions);
      setActiveServerDeadline(res.session.serverDeadline);
      setActiveExamTitle(config.title);

      setExamModalOpen(false);
      setIsStartingSession(false);
      setViewMode('exam');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error('[CbtPage] handleStartExam error:', err);
      showToast('Network error while starting exam. Please try again.', 'error');
      setIsStartingSession(false);
    }
  };

  // 3. Resume an Active Examination Session
  const handleResumeSession = async (sessionId: string) => {
    setIsLoadingInitial(true);
    try {
      const qRes = await cbtService.getSessionQuestions(sessionId);
      if (!qRes.success || !qRes.questions) {
        showToast(qRes.message || 'Active examination session could not be resumed.', 'error');
        cbtService.clearStoredActiveSession();
        setActiveSessionId(null);
        setIsLoadingInitial(false);
        return;
      }

      const remainingSec = qRes.remainingSeconds || 0;
      if (remainingSec <= 0 || qRes.status !== 'IN_PROGRESS') {
        showToast('This examination session has already expired or ended.', 'info');
        cbtService.clearStoredActiveSession();
        setActiveSessionId(null);
        setIsLoadingInitial(false);
        return;
      }

      setActiveSessionId(sessionId);
      setActiveQuestions(qRes.questions);
      setActiveServerDeadline(Date.now() + remainingSec * 1000);
      setActiveExamTitle('Resumed CBT Examination');
      setViewMode('exam');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error('[CbtPage] Resume session error:', err);
      showToast('Network issue while resuming session.', 'error');
    } finally {
      setIsLoadingInitial(false);
    }
  };

  // 4. Handle Successful Submission from Exam Room
  const handleSubmitSuccess = (result: CbtExamResult) => {
    setActiveResult(result);
    setViewMode('result');
    setActiveSessionId(null);
    cbtService.clearStoredActiveSession();

    // Reload history in background
    cbtService.getStudentHistory().then((h) => setHistory(h));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`Examination submitted! Score: ${result.percentageScore}% (${result.scaledJambScore}/400)`, 'info');
  };

  // 5. Open Configuration Modal
  const handleOpenExamModal = (subjectId?: CbtSubjectId, mode?: ExamMode) => {
    if (subjectId) {
      setPreselectedSubjectId(subjectId);
    }
    if (mode) {
      setModalMode(mode);
    }
    setExamModalOpen(true);
  };

  // 6. View Historical Result
  const handleViewResult = (result: CbtExamResult) => {
    setActiveResult(result);
    setViewMode('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // When actively taking an exam, render the full distraction-free examination view
  if (viewMode === 'exam' && activeSessionId && activeQuestions.length > 0) {
    return (
      <CbtExamRoom
        sessionId={activeSessionId}
        initialQuestions={activeQuestions}
        initialServerDeadline={activeServerDeadline}
        studentName={currentUser?.fullName || 'Student Candidate'}
        studentId={currentUser?.id || 'candidate'}
        examTitle={activeExamTitle}
        onSubmitSuccess={handleSubmitSuccess}
        onExitExam={() => {
          setViewMode('dashboard');
          loadCbtData();
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-16">
      <SEOHead
        title="CBT Student Hub — Practice Examinations | Gifted Educational Consultancy"
        description="Prepare for UTME and Post-UTME with GIFTED's curriculum-aligned Computer-Based Test practice simulations, countdown timers, and authoritative scoring."
      />

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              if (viewMode === 'result') {
                setViewMode('dashboard');
              } else {
                onNavigate('home');
              }
            }}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{viewMode === 'result' ? 'Back to CBT Hub' : 'Back to Home'}</span>
          </button>

          <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
            CBT Module Active
          </span>
        </div>

        {/* View Mode Switching */}
        {isLoadingInitial ? (
          <div className="min-h-[350px] flex flex-col items-center justify-center space-y-3">
            <RotateCw className="w-7 h-7 text-blue-600 animate-spin" />
            <p className="text-xs font-bold text-slate-500">Connecting to GIFTED CBT Engine...</p>
          </div>
        ) : viewMode === 'result' && activeResult ? (
          <CbtResultSummary
            result={activeResult}
            onPracticeAgain={() => {
              setViewMode('dashboard');
              handleOpenExamModal();
            }}
            onReturnToDashboard={() => setViewMode('dashboard')}
          />
        ) : (
          <CbtDashboard
            studentName={currentUser?.fullName || 'Student'}
            studentStatus={currentUser?.status || 'aspirant'}
            subjects={subjects}
            history={history}
            activeSessionId={activeSessionId}
            onResumeActiveSession={handleResumeSession}
            onOpenExamModal={handleOpenExamModal}
            onViewResult={handleViewResult}
            isLoading={isLoadingInitial}
          />
        )}
      </div>

      {/* Examination Configuration Modal */}
      <CbtExamModal
        isOpen={examModalOpen}
        onClose={() => setExamModalOpen(false)}
        subjects={subjects}
        preselectedSubjectId={preselectedSubjectId}
        initialMode={modalMode}
        onStartExam={handleStartExam}
        isLoading={isStartingSession}
      />
    </div>
  );
};
