/**
 * GIFTED EDUCATIONAL CONSULTANCY
 * CBT Student Hub — Focused Examination Room
 * 
 * Features:
 * - Server-synchronized authoritative countdown timer
 * - Automatic submission when server deadline expires
 * - Real-time saving status indicators (Saving..., Saved, Connection issue)
 * - Keyboard shortcuts (A, B, C, D to answer; P/N for prev/next; F to flag)
 * - Question Palette matrix showing answered, unanswered, and flagged items
 * - Clean confirmation modal before final submission
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  CbtSanitizedQuestion,
  QuestionOptionId,
  CbtExamResult,
} from '../../types/cbt.js';
import { cbtService } from '../../services/cbtService.js';
import { CbtQuestionPalette } from './CbtQuestionPalette.js';
import { Logo } from '../common/Logo.js';
import {
  Clock,
  CheckCircle2,
  AlertTriangle,
  RotateCw,
  ChevronLeft,
  ChevronRight,
  Flag,
  Send,
  HelpCircle,
  Menu,
  X,
  FileText,
  AlertCircle,
  Check,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';

interface CbtExamRoomProps {
  sessionId: string;
  initialQuestions: CbtSanitizedQuestion[];
  initialServerDeadline: number;
  studentName: string;
  studentId: string;
  examTitle: string;
  onSubmitSuccess: (result: CbtExamResult) => void;
  onExitExam: () => void;
}

type SavingStatus = 'idle' | 'saving' | 'saved' | 'error';

export const CbtExamRoom: React.FC<CbtExamRoomProps> = ({
  sessionId,
  initialQuestions,
  initialServerDeadline,
  studentName,
  studentId,
  examTitle,
  onSubmitSuccess,
  onExitExam,
}) => {
  const [questions] = useState<CbtSanitizedQuestion[]>(initialQuestions);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, QuestionOptionId>>({});
  const [flaggedIds, setFlaggedIds] = useState<string[]>([]);

  // Timer state
  const [serverDeadline, setServerDeadline] = useState<number>(initialServerDeadline);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() => {
    return Math.max(0, Math.floor((initialServerDeadline - Date.now()) / 1000));
  });
  const [isTimeExpired, setIsTimeExpired] = useState<boolean>(false);

  // Saving status
  const [savingStatus, setSavingStatus] = useState<SavingStatus>('idle');
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);

  // UI state
  const [paletteDrawerOpen, setPaletteDrawerOpen] = useState<boolean>(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Debounce checkpoint saving timer ref
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const answersRef = useRef(answers);
  answersRef.current = answers;
  const flaggedIdsRef = useRef(flaggedIds);
  flaggedIdsRef.current = flaggedIds;

  const currentQuestion = questions[currentIndex] || questions[0];

  // 1. Authoritative countdown timer loop
  useEffect(() => {
    const timerInterval = setInterval(() => {
      const now = Date.now();
      const diffMs = serverDeadline - now;
      const sec = Math.max(0, Math.floor(diffMs / 1000));
      setRemainingSeconds(sec);

      if (sec <= 0 && !isTimeExpired) {
        setIsTimeExpired(true);
        clearInterval(timerInterval);
        handleAutoSubmitOnExpiry();
      }
    }, 1000);

    return () => clearInterval(timerInterval);
  }, [serverDeadline, isTimeExpired]);

  // 2. Format remaining seconds into HH:MM:SS
  const formatTime = (totalSec: number) => {
    const hours = Math.floor(totalSec / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;

    const pad = (n: number) => n.toString().padStart(2, '0');
    if (hours > 0) {
      return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
    }
    return `${pad(minutes)}:${pad(seconds)}`;
  };

  // 3. Save checkpoint to server
  const triggerCheckpointSave = useCallback(
    async (
      updatedAnswers: Record<string, QuestionOptionId>,
      updatedFlagged: string[]
    ) => {
      setSavingStatus('saving');
      const res = await cbtService.saveCheckpoint(sessionId, updatedAnswers, updatedFlagged);

      if (res.success) {
        setSavingStatus('saved');
        const now = new Date();
        setLastSavedTime(
          now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        );
        if (typeof res.remainingSeconds === 'number') {
          // Re-sync local deadline if server provides remaining seconds
          setServerDeadline(Date.now() + res.remainingSeconds * 1000);
        }
      } else {
        setSavingStatus('error');
      }
    },
    [sessionId]
  );

  // 4. Handle Option Selection
  const handleSelectOption = (optionId: QuestionOptionId) => {
    if (!currentQuestion) return;
    const newAnswers = {
      ...answers,
      [currentQuestion.id]: optionId,
    };
    setAnswers(newAnswers);

    // Debounce save to avoid spamming network while typing or switching
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      triggerCheckpointSave(newAnswers, flaggedIdsRef.current);
    }, 400);
  };

  // 5. Toggle Flag / Mark for Review
  const handleToggleFlag = () => {
    if (!currentQuestion) return;
    const qId = currentQuestion.id;
    let newFlagged: string[];
    if (flaggedIds.includes(qId)) {
      newFlagged = flaggedIds.filter((id) => id !== qId);
    } else {
      newFlagged = [...flaggedIds, qId];
    }
    setFlaggedIds(newFlagged);
    triggerCheckpointSave(answersRef.current, newFlagged);
  };

  // 6. Navigation
  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  // 7. Keyboard Navigation & Option Selection
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is interacting with an input or textarea
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      const key = e.key.toUpperCase();
      if (['A', 'B', 'C', 'D'].includes(key)) {
        e.preventDefault();
        handleSelectOption(key as QuestionOptionId);
      } else if (key === 'N' || e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (key === 'P' || e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrevious();
      } else if (key === 'F') {
        e.preventDefault();
        handleToggleFlag();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, questions.length, currentQuestion, answers]);

  // 8. Final Submit Handler
  const handleConfirmSubmit = async () => {
    setIsSubmitting(true);
    setSubmitError(null);

    const res = await cbtService.submitExam(sessionId, answersRef.current);

    if (res.success && res.result) {
      setIsSubmitting(false);
      setConfirmModalOpen(false);
      onSubmitSuccess(res.result);
    } else {
      setIsSubmitting(false);
      setSubmitError(res.message || 'Failed to submit examination. Please verify your connection.');
    }
  };

  // 9. Automatic Submission on Server Expiration
  const handleAutoSubmitOnExpiry = async () => {
    setIsSubmitting(true);
    const res = await cbtService.submitExam(sessionId, answersRef.current);
    if (res.success && res.result) {
      onSubmitSuccess(res.result);
    } else {
      setSubmitError('Examination time expired. Submitting your saved answers...');
      // Retry once after 2 seconds
      setTimeout(async () => {
        const retryRes = await cbtService.submitExam(sessionId, answersRef.current);
        if (retryRes.success && retryRes.result) {
          onSubmitSuccess(retryRes.result);
        }
      }, 2000);
    }
  };

  // Count answered vs unanswered
  const answeredTotal = Object.keys(answers).length;
  const unansweredTotal = Math.max(0, questions.length - answeredTotal);
  const isFlagged = currentQuestion ? flaggedIds.includes(currentQuestion.id) : false;
  const currentSelectedOption = currentQuestion ? answers[currentQuestion.id] : undefined;

  // Timer alert styling
  let timerColorClass = 'bg-blue-900/40 text-blue-300 border-blue-700/50';
  if (remainingSeconds < 60) {
    timerColorClass = 'bg-rose-950/80 text-rose-300 border-rose-500 animate-pulse';
  } else if (remainingSeconds < 300) {
    timerColorClass = 'bg-amber-950/80 text-amber-300 border-amber-500';
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col selection:bg-blue-600 selection:text-white font-sans">
      {/* ========================================================= */}
      {/* TOP EXAMINATION BAR (Focused, Distraction-Free Header)     */}
      {/* ========================================================= */}
      <header className="sticky top-0 z-40 bg-slate-950/95 backdrop-blur-md border-b border-slate-800 px-3 sm:px-6 py-2.5 sm:py-3 shrink-0">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          {/* Brand & Student Identity */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="hidden sm:block">
              <Logo size="sm" />
            </div>
            <div className="h-6 w-px bg-slate-800 hidden sm:block" />
            <div className="min-w-0">
              <h1 className="text-xs sm:text-sm font-extrabold text-white truncate font-heading">
                {examTitle}
              </h1>
              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                <span className="truncate">Candidate: <strong>{studentName}</strong></span>
                <span className="hidden md:inline">•</span>
                <span className="hidden md:inline text-slate-500 font-mono">ID: {studentId}</span>
              </div>
            </div>
          </div>

          {/* Right Controls: Timer + Saving State + Submit Button */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Real-time saving status badge */}
            <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-slate-400 font-medium px-2 py-1 rounded-md bg-slate-900 border border-slate-800">
              {savingStatus === 'saving' && (
                <>
                  <RotateCw className="w-3 h-3 text-blue-400 animate-spin" />
                  <span className="text-blue-300">Saving...</span>
                </>
              )}
              {savingStatus === 'saved' && (
                <>
                  <Check className="w-3 h-3 text-emerald-400" />
                  <span className="text-emerald-300">Saved {lastSavedTime ? `at ${lastSavedTime}` : ''}</span>
                </>
              )}
              {savingStatus === 'error' && (
                <>
                  <AlertCircle className="w-3 h-3 text-rose-400" />
                  <span className="text-rose-300">Connection issue</span>
                </>
              )}
              {savingStatus === 'idle' && (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>Ready</span>
                </>
              )}
            </div>

            {/* Authoritative Countdown Timer */}
            <div
              className={`flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-black font-mono tracking-wider ${timerColorClass}`}
              title="Authoritative examination countdown timer"
            >
              <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>{formatTime(remainingSeconds)}</span>
            </div>

            {/* Palette Mobile Toggle Button */}
            <button
              type="button"
              onClick={() => setPaletteDrawerOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
              title="Open Question Palette"
            >
              <Menu className="w-4 h-4" />
              <span className="text-[10px] font-bold">{answeredTotal}/{questions.length}</span>
            </button>

            {/* Finish & Submit Button */}
            <button
              type="button"
              onClick={() => setConfirmModalOpen(true)}
              className="px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold shadow-md transition-all cursor-pointer flex items-center gap-1.5 active:scale-95"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Finish &amp; Submit</span>
              <span className="sm:hidden">Submit</span>
            </button>
          </div>
        </div>
      </header>

      {/* ========================================================= */}
      {/* MAIN EXAMINATION LAYOUT (Question Canvas + Side Palette)  */}
      {/* ========================================================= */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-6 grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Left Column (3/4): Active Question Card */}
        <div className="lg:col-span-3 space-y-4">
          {/* Question Metadata & Actions Header */}
          <div className="bg-slate-950/80 rounded-2xl border border-slate-800 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 shadow-lg">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="px-3 py-1 rounded-lg bg-blue-600 text-white text-xs font-black tracking-wide">
                Question {currentIndex + 1} of {questions.length}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs font-bold border border-slate-700">
                {currentQuestion?.subjectName}
              </span>
              <span className="text-[11px] text-slate-400 font-medium">
                Topic: <strong>{currentQuestion?.topic}</strong>
              </span>
            </div>

            {/* Flag / Mark for Review button */}
            <button
              type="button"
              onClick={handleToggleFlag}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                isFlagged
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
              title="Toggle Flag for Review (Shortcut: F)"
            >
              <Flag className={`w-3.5 h-3.5 ${isFlagged ? 'fill-amber-400 text-amber-400' : ''}`} />
              <span>{isFlagged ? 'Marked for Review' : 'Mark for Review'}</span>
              <span className="hidden md:inline text-[10px] text-slate-500 font-mono">(F)</span>
            </button>
          </div>

          {/* Optional Reading Comprehension Passage */}
          {currentQuestion?.passage && (
            <div className="bg-slate-950/60 rounded-2xl border border-slate-800/80 p-4 sm:p-6 shadow-md">
              <div className="flex items-center gap-2 text-xs font-bold text-blue-400 uppercase tracking-wider mb-2">
                <FileText className="w-4 h-4" />
                <span>Reading Passage / Reference Context</span>
              </div>
              <div className="max-h-56 overflow-y-auto text-xs sm:text-sm text-slate-300 leading-relaxed font-serif pr-2">
                {currentQuestion.passage}
              </div>
            </div>
          )}

          {/* Question Text */}
          <div className="bg-slate-950/90 rounded-2xl border border-slate-800 p-5 sm:p-7 shadow-xl space-y-6">
            <h2 className="text-base sm:text-lg font-bold text-white leading-relaxed whitespace-pre-line">
              {currentQuestion?.questionText}
            </h2>

            {/* Answer Options List (A - D) */}
            <div className="space-y-3">
              {currentQuestion?.options.map((opt) => {
                const isSelected = currentSelectedOption === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectOption(opt.id)}
                    className={`w-full p-4 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3.5 ${
                      isSelected
                        ? 'border-blue-500 bg-blue-600/20 text-white ring-2 ring-blue-500/30 shadow-md'
                        : 'border-slate-800 bg-slate-900/60 hover:bg-slate-900 hover:border-slate-700 text-slate-200'
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-lg border text-xs font-extrabold flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-blue-600 border-blue-500 text-white'
                          : 'border-slate-700 bg-slate-800 text-slate-400'
                      }`}
                    >
                      {opt.id}
                    </div>
                    <div className="text-xs sm:text-sm pt-0.5 leading-snug">
                      {opt.text}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Keyboard shortcut help notice */}
            <div className="text-[11px] text-slate-500 flex items-center justify-between border-t border-slate-800/80 pt-3">
              <span>💡 Shortcuts: Press <strong>A, B, C, D</strong> to select • <strong>P</strong> for Previous • <strong>N</strong> for Next</span>
              {currentSelectedOption && (
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Option {currentSelectedOption} selected
                </span>
              )}
            </div>
          </div>

          {/* Bottom Navigation Buttons Bar */}
          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={handlePrevious}
              disabled={currentIndex === 0}
              className="px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-bold border border-slate-700 transition-all flex items-center gap-2 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous (P)</span>
            </button>

            <span className="text-xs text-slate-400 font-medium hidden sm:inline">
              {answeredTotal} of {questions.length} completed
            </span>

            {currentIndex < questions.length - 1 ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-bold shadow-md transition-all flex items-center gap-2 cursor-pointer"
              >
                <span>Next Question (N)</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmModalOpen(true)}
                className="px-5 sm:px-7 py-2.5 sm:py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-extrabold shadow-lg transition-all flex items-center gap-2 cursor-pointer"
              >
                <span>Review &amp; Finish</span>
                <Send className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Right Column (1/4): Desktop Question Palette */}
        <div className="hidden lg:block lg:col-span-1 sticky top-20">
          <CbtQuestionPalette
            totalQuestions={questions.length}
            currentIndex={currentIndex}
            answers={answers}
            flaggedIds={flaggedIds}
            questionIds={questions.map((q) => q.id)}
            onSelectQuestion={(idx) => setCurrentIndex(idx)}
          />

          {/* Quick Exam Overview Card */}
          <div className="mt-4 p-4 rounded-2xl bg-slate-950/80 border border-slate-800 text-xs space-y-2.5 text-slate-300">
            <div className="font-bold text-white flex items-center gap-1.5 uppercase text-[10px] tracking-wider text-slate-400">
              <Sparkles className="w-3.5 h-3.5 text-blue-400" />
              Exam Integrity Rules
            </div>
            <p className="text-[11px] leading-relaxed text-slate-400">
              Answers are automatically sent to the authoritative server every few seconds. Scores and explanations are generated exclusively upon submission.
            </p>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* MOBILE QUESTION PALETTE DRAWER (Slide-over)              */}
      {/* ========================================================= */}
      {paletteDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs"
            onClick={() => setPaletteDrawerOpen(false)}
          />
          <div className="relative w-full max-w-sm bg-slate-900 border-l border-slate-800 h-full p-4 overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
              <h3 className="text-sm font-bold text-white">Question Navigator</h3>
              <button
                type="button"
                onClick={() => setPaletteDrawerOpen(false)}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <CbtQuestionPalette
              totalQuestions={questions.length}
              currentIndex={currentIndex}
              answers={answers}
              flaggedIds={flaggedIds}
              questionIds={questions.map((q) => q.id)}
              onSelectQuestion={(idx) => {
                setCurrentIndex(idx);
                setPaletteDrawerOpen(false);
              }}
            />
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* CONFIRMATION MODAL BEFORE FINAL SUBMISSION                */}
      {/* ========================================================= */}
      {confirmModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 text-slate-100 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-white">Submit Examination?</h3>
                <p className="text-xs text-slate-400">Please confirm your final answers before submission.</p>
              </div>
            </div>

            {/* Breakdown summary */}
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="p-2 rounded-lg bg-emerald-950/40 border border-emerald-800/40">
                <div className="text-lg font-black text-emerald-400">{answeredTotal}</div>
                <div className="text-[10px] text-slate-400 uppercase font-bold">Answered</div>
              </div>
              <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
                <div className="text-lg font-black text-slate-200">{unansweredTotal}</div>
                <div className="text-[10px] text-slate-400 uppercase font-bold">Unanswered</div>
              </div>
              <div className="p-2 rounded-lg bg-amber-950/40 border border-amber-800/40">
                <div className="text-lg font-black text-amber-400">{flaggedIds.length}</div>
                <div className="text-[10px] text-slate-400 uppercase font-bold">Flagged</div>
              </div>
            </div>

            {unansweredTotal > 0 && (
              <p className="text-xs text-amber-300/90 bg-amber-950/30 border border-amber-800/40 p-2.5 rounded-xl">
                ⚠️ You still have <strong>{unansweredTotal} unanswered {unansweredTotal === 1 ? 'question' : 'questions'}</strong>. Once submitted, questions cannot be re-answered.
              </p>
            )}

            {submitError && (
              <p className="text-xs text-rose-300 bg-rose-950/40 border border-rose-800/50 p-2.5 rounded-xl">
                {submitError}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmModalOpen(false)}
                disabled={isSubmitting}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all cursor-pointer"
              >
                Return to Exam
              </button>
              <button
                type="button"
                onClick={handleConfirmSubmit}
                disabled={isSubmitting}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <RotateCw className="w-4 h-4 animate-spin" />
                    <span>Grading on Server...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Yes, Submit Examination</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
