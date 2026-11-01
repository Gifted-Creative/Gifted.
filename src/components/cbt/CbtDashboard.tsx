/**
 * GIFTED EDUCATIONAL CONSULTANCY
 * CBT Student Hub — Main Student Dashboard View
 * 
 * Features:
 * - Personalized greeting and academic readiness overview
 * - The 7 core subjects with live question counts
 * - Honest, un-fabricated student attempt statistics from server history
 * - Active examination recovery banner
 * - Quick-launch practice mode cards
 */

import React from 'react';
import {
  CbtExamResult,
  CbtSubject,
  CbtSubjectId,
  ExamMode,
} from '../../types/cbt.js';
import {
  Sparkles,
  BookOpen,
  Award,
  Play,
  RotateCcw,
  Clock,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Calculator,
  Zap,
  FlaskConical,
  Dna,
  Shield,
  Layers,
  ArrowRight,
  Flame,
  Calendar,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';

interface CbtDashboardProps {
  studentName: string;
  studentStatus: string;
  subjects: CbtSubject[];
  history: CbtExamResult[];
  activeSessionId: string | null;
  onResumeActiveSession: (sessionId: string) => void;
  onOpenExamModal: (subjectId?: CbtSubjectId, mode?: ExamMode) => void;
  onViewResult: (result: CbtExamResult) => void;
  isLoading?: boolean;
}

// Icon mapper for curriculum subjects
const SUBJECT_ICON_MAP: Record<string, React.ReactNode> = {
  english: <BookOpen className="w-5 h-5 text-blue-600" />,
  mathematics: <Calculator className="w-5 h-5 text-emerald-600" />,
  physics: <Zap className="w-5 h-5 text-amber-500" />,
  chemistry: <FlaskConical className="w-5 h-5 text-indigo-600" />,
  biology: <Dna className="w-5 h-5 text-rose-500" />,
  economics: <TrendingUp className="w-5 h-5 text-teal-600" />,
  government: <Shield className="w-5 h-5 text-purple-600" />,
};

export const CbtDashboard: React.FC<CbtDashboardProps> = ({
  studentName,
  studentStatus,
  subjects,
  history,
  activeSessionId,
  onResumeActiveSession,
  onOpenExamModal,
  onViewResult,
  isLoading = false,
}) => {
  // Compute honest statistics strictly from server-stored examination history
  const totalAttempts = history.length;
  const hasHistory = totalAttempts > 0;

  const averageScore = hasHistory
    ? Math.round(
        (history.reduce((sum, h) => sum + h.percentageScore, 0) / totalAttempts) * 10
      ) / 10
    : null;

  const highestScore = hasHistory
    ? Math.max(...history.map((h) => h.scaledJambScore))
    : null;

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      {/* ========================================================= */}
      {/* 1. HERO GREETING & READINESS BANNER                       */}
      {/* ========================================================= */}
      <section className="bg-gradient-to-r from-slate-950 via-slate-900 to-blue-950 text-white rounded-3xl p-6 sm:p-8 lg:p-10 border border-slate-800 shadow-xl relative overflow-hidden">
        {/* Soft decorative background accents */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-blue-600/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-16 w-64 h-64 rounded-full bg-emerald-600/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/20 text-blue-300 border border-blue-400/30 rounded-full text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-blue-400" />
              <span>GIFTED Practice Simulation Hub</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black font-heading tracking-tight text-white">
              Welcome back, {studentName}!
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Sharpen your speed, accuracy, and confidence across 7 core curriculum subjects with realistic simulated countdown timers, instant answer checking, and authoritative server scoring.
            </p>

            <div className="flex items-center gap-3 pt-1 text-[11px] text-slate-400">
              <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
                <ShieldCheck className="w-4 h-4" /> Curriculum-Aligned Question Bank
              </span>
              <span>•</span>
              <span>Portal Status: <strong className="text-slate-200 capitalize">{studentStatus || 'Candidate'}</strong></span>
            </div>
          </div>

          {/* Quick Launch Button */}
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto shrink-0">
            <button
              type="button"
              onClick={() => onOpenExamModal(undefined, 'full_simulation')}
              className="w-full sm:w-auto px-6 py-3.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Launch Full Simulation</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenExamModal(undefined, 'subject_practice')}
              className="w-full sm:w-auto px-5 py-3.5 bg-slate-800/80 hover:bg-slate-700/80 text-slate-200 border border-slate-700 text-xs font-bold rounded-2xl transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-emerald-400" />
              <span>Subject Practice Drill</span>
            </button>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 2. ACCIDENTAL REFRESH / ACTIVE SESSION RECOVERY BANNER     */}
      {/* ========================================================= */}
      {activeSessionId && (
        <section className="bg-emerald-500/10 border border-emerald-500/40 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-600 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-xs sm:text-sm font-extrabold text-slate-900">
                Ongoing Examination Session Detected
              </h2>
              <p className="text-[11px] text-slate-600 mt-0.5">
                You have an active examination session in progress. Your server deadline and saved answers are intact.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onResumeActiveSession(activeSessionId)}
            className="w-full sm:w-auto px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Resume Active Exam</span>
          </button>
        </section>
      )}

      {/* ========================================================= */}
      {/* 3. HONEST PERFORMANCE METRICS GRID (REAL DATA ONLY)       */}
      {/* ========================================================= */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4">
        {/* Total Tests Taken */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex flex-col justify-between">
          <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400">
            Tests Completed
          </span>
          <div className="my-2">
            <span className="text-2xl sm:text-3xl font-black font-heading text-slate-900">
              {totalAttempts}
            </span>
          </div>
          <span className="text-[11px] text-slate-500 font-medium">
            {hasHistory ? 'Server-verified records' : 'No attempts recorded yet'}
          </span>
        </div>

        {/* Average Practice Score */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex flex-col justify-between">
          <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400">
            Average Score
          </span>
          <div className="my-2">
            <span className="text-2xl sm:text-3xl font-black font-heading text-blue-600">
              {averageScore !== null ? `${averageScore}%` : '—'}
            </span>
          </div>
          <span className="text-[11px] text-slate-500 font-medium">
            {hasHistory ? `Calculated over ${totalAttempts} tests` : 'Complete a test to view'}
          </span>
        </div>

        {/* High Score on JAMB Scale */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex flex-col justify-between">
          <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400">
            Top Score (400 Scale)
          </span>
          <div className="my-2">
            <span className="text-2xl sm:text-3xl font-black font-heading text-emerald-600">
              {highestScore !== null ? highestScore : '—'}
            </span>
            {highestScore !== null && <span className="text-xs text-slate-400 ml-1 font-bold">/ 400</span>}
          </div>
          <span className="text-[11px] text-slate-500 font-medium">
            {highestScore !== null ? 'Personal benchmark' : 'Awaiting first test'}
          </span>
        </div>

        {/* Available Subjects */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex flex-col justify-between">
          <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400">
            Active Subjects
          </span>
          <div className="my-2">
            <span className="text-2xl sm:text-3xl font-black font-heading text-slate-900">
              {subjects.length}
            </span>
          </div>
          <span className="text-[11px] text-emerald-700 font-bold">
            Curated Foundation Bank
          </span>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 4. PRACTICE MODE SELECTION CARDS                          */}
      {/* ========================================================= */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 font-heading">
              Select Examination Mode
            </h2>
            <p className="text-xs text-slate-500">
              Choose your preferred practice intensity and timing structure.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Mode 1: Full Simulation */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col justify-between space-y-4 hover:border-blue-300 transition-all">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center">
                <Award className="w-5 h-5" />
              </div>
              <h3 className="text-base font-extrabold text-slate-900 font-heading">
                Full Practice Simulation
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Simulate a multi-subject entrance examination (e.g. English + 3 subject electives) under strict time pressure with realistic countdown rules.
              </p>
              <div className="text-[11px] text-slate-500 space-y-1 pt-1">
                <div className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span>Up to 4 subjects simultaneously</span>
                </div>
                <div className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span>Configurable 60–120 minute countdown</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenExamModal(undefined, 'full_simulation')}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Configure Simulation</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mode 2: Subject Drill */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col justify-between space-y-4 hover:border-emerald-300 transition-all">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="text-base font-extrabold text-slate-900 font-heading">
                Subject-Based Practice
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Focus deeply on one syllabus discipline at a time. Ideal for identifying challenging sub-topics and testing comprehension.
              </p>
              <div className="text-[11px] text-slate-500 space-y-1 pt-1">
                <div className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>1 target subject per test session</span>
                </div>
                <div className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Flexible 8 to 40 questions</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenExamModal(undefined, 'subject_practice')}
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Select Subject Drill</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mode 3: Quick Sprint */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col justify-between space-y-4 hover:border-amber-300 transition-all">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center">
                <Flame className="w-5 h-5" />
              </div>
              <h3 className="text-base font-extrabold text-slate-900 font-heading">
                Quick Speed Sprint
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Short on time? Take a fast 10-15 minute diagnostic sprint to warm up your problem-solving reflexes and stay sharp.
              </p>
              <div className="text-[11px] text-slate-500 space-y-1 pt-1">
                <div className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>4 to 8 rapid-fire questions</span>
                </div>
                <div className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>Immediate scoring upon completion</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenExamModal(undefined, 'custom_drill')}
              className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Launch Quick Sprint</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 5. SEVEN CORE CURRICULUM SUBJECTS GRID                    */}
      {/* ========================================================= */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 font-heading">
              Curriculum Subjects Catalog
            </h2>
            <p className="text-xs text-slate-500">
              Browse available syllabus questions across 7 core tertiary entrance subjects.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {subjects.map((sub) => {
            const icon = SUBJECT_ICON_MAP[sub.id] || <BookOpen className="w-5 h-5 text-blue-600" />;
            return (
              <div
                key={sub.id}
                className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs hover:border-blue-300 hover:shadow-xs transition-all flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center">
                      {icon}
                    </div>
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 uppercase font-mono">
                      {sub.code}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900 font-heading">
                      {sub.name}
                    </h3>
                    <p className="text-[11px] text-slate-500 line-clamp-2 mt-1 leading-snug">
                      {sub.description}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-600">
                    {sub.questionCount} Questions
                  </span>

                  <button
                    type="button"
                    onClick={() => onOpenExamModal(sub.id, 'subject_practice')}
                    className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                  >
                    <span>Practice</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ========================================================= */}
      {/* 6. RECENT EXAMINATION ACTIVITY (HONEST SERVER HISTORY)    */}
      {/* ========================================================= */}
      <section className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 font-heading">
              Recent Practice Activity
            </h2>
            <p className="text-xs text-slate-500">
              Your historical test submissions verified and stored on the server.
            </p>
          </div>
          {hasHistory && (
            <span className="text-xs text-slate-400 font-medium">
              {history.length} {history.length === 1 ? 'attempt' : 'attempts'} recorded
            </span>
          )}
        </div>

        {hasHistory ? (
          <div className="divide-y divide-slate-100">
            {history.slice(0, 5).map((attempt) => (
              <div
                key={attempt.attemptId}
                className="py-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:bg-slate-50/60 rounded-xl px-2 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                      {attempt.examTitle}
                    </h3>
                    <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                      {attempt.mode === 'full_simulation' ? 'Simulation' : 'Drill'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-slate-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      {new Date(attempt.submittedAt).toLocaleDateString()}
                    </span>
                    <span>•</span>
                    <span>{attempt.correctCount}/{attempt.totalQuestions} Correct</span>
                    <span>•</span>
                    <span>Time: {Math.floor(attempt.timeSpentSeconds / 60)}m</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                  <div className="text-right">
                    <div className="text-sm font-black text-blue-600 font-heading">
                      {attempt.scaledJambScore} / 400
                    </div>
                    <div className="text-[10px] font-bold text-slate-400">
                      {attempt.percentageScore}% Score
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onViewResult(attempt)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all cursor-pointer"
                  >
                    View Result
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 px-4 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <Clock className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-slate-800">No Examinations Taken Yet</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Launch a practice simulation or pick a subject drill above to begin tracking your exam performance and diagnostic progress.
              </p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
