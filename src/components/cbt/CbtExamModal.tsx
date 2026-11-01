/**
 * GIFTED EDUCATIONAL CONSULTANCY
 * CBT Student Hub — Examination Configuration Modal
 * 
 * Supports configurable examination settings:
 * 1. Full Practice Simulation (multi-subject)
 * 2. Subject-Based Practice (single subject deep drill)
 * 3. Quick Practice (rapid speed sprint)
 */

import React, { useState } from 'react';
import { CbtExamConfig, CbtSubject, CbtSubjectId, ExamMode } from '../../types/cbt.js';
import {
  X,
  Sparkles,
  BookOpen,
  Clock,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Play,
  RotateCw,
  Flame,
  Award,
  Layers,
} from 'lucide-react';

interface CbtExamModalProps {
  isOpen: boolean;
  onClose: () => void;
  subjects: CbtSubject[];
  preselectedSubjectId?: CbtSubjectId | null;
  initialMode?: ExamMode;
  onStartExam: (config: CbtExamConfig) => void;
  isLoading?: boolean;
}

export const CbtExamModal: React.FC<CbtExamModalProps> = ({
  isOpen,
  onClose,
  subjects,
  preselectedSubjectId,
  initialMode = 'subject_practice',
  onStartExam,
  isLoading = false,
}) => {
  const [mode, setMode] = useState<ExamMode>(initialMode);
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<CbtSubjectId[]>(() => {
    if (preselectedSubjectId) return [preselectedSubjectId];
    return ['english', 'mathematics'];
  });
  const [durationMinutes, setDurationMinutes] = useState<number>(30);
  const [questionsPerSubject, setQuestionsPerSubject] = useState<number>(8);
  const [randomizeQuestions, setRandomizeQuestions] = useState<boolean>(true);

  if (!isOpen) return null;

  const handleToggleSubject = (subjectId: CbtSubjectId) => {
    if (mode === 'subject_practice' || mode === 'quick_practice' as any) {
      setSelectedSubjectIds([subjectId]);
      return;
    }

    // Multi-subject simulation: toggle with max 4
    if (selectedSubjectIds.includes(subjectId)) {
      if (selectedSubjectIds.length > 1) {
        setSelectedSubjectIds(selectedSubjectIds.filter((id) => id !== subjectId));
      }
    } else {
      if (selectedSubjectIds.length < 4) {
        setSelectedSubjectIds([...selectedSubjectIds, subjectId]);
      }
    }
  };

  const handleSelectMode = (newMode: ExamMode) => {
    setMode(newMode);
    if (newMode === 'full_simulation') {
      // Typically English + 3 others
      const defaultFull = subjects.slice(0, 4).map((s) => s.id);
      setSelectedSubjectIds(defaultFull.length > 0 ? defaultFull : ['english', 'mathematics']);
      setDurationMinutes(60);
      setQuestionsPerSubject(8);
    } else if (newMode === 'quick_practice' as any || (newMode as string) === 'custom_drill') {
      setSelectedSubjectIds(selectedSubjectIds.slice(0, 1));
      setDurationMinutes(15);
      setQuestionsPerSubject(4);
    } else {
      // Subject practice
      setSelectedSubjectIds(selectedSubjectIds.slice(0, 1));
      setDurationMinutes(30);
      setQuestionsPerSubject(8);
    }
  };

  const totalCalculatedQuestions = selectedSubjectIds.length * questionsPerSubject;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedSubjectIds.length === 0) return;

    const subjectsConfig = selectedSubjectIds.map((subId) => ({
      subjectId: subId,
      questionCount: questionsPerSubject,
    }));

    let title = 'GIFTED Practice Test';
    if (mode === 'full_simulation') {
      title = `GIFTED UTME Practice Simulation (${selectedSubjectIds.length} Subjects)`;
    } else if (mode === 'subject_practice') {
      const subName = subjects.find((s) => s.id === selectedSubjectIds[0])?.name || 'Subject';
      title = `${subName} Diagnostic Practice`;
    } else {
      title = `Quick CBT Speed Sprint`;
    }

    onStartExam({
      title,
      mode,
      subjects: subjectsConfig,
      durationMinutes,
      randomizeQuestions,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl sm:rounded-3xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden my-6">
        {/* Header */}
        <div className="p-5 sm:p-6 bg-slate-900 text-white flex items-center justify-between relative overflow-hidden">
          <div className="relative z-10">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-400/30 mb-1.5">
              <Sparkles className="w-3 h-3 text-blue-400" />
              Configure Examination
            </span>
            <h2 className="text-xl sm:text-2xl font-black font-heading tracking-tight">
              GIFTED CBT Practice Hub
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Select your practice mode, syllabus subjects, and target countdown timer.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-all cursor-pointer relative z-10"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5 text-slate-900">
          {/* Mode Selector */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Select Examination Mode
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {/* Full Simulation */}
              <button
                type="button"
                onClick={() => handleSelectMode('full_simulation')}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                  mode === 'full_simulation'
                    ? 'border-blue-600 bg-blue-50/80 ring-2 ring-blue-600/20'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <Award className={`w-4 h-4 ${mode === 'full_simulation' ? 'text-blue-600' : 'text-slate-500'}`} />
                  {mode === 'full_simulation' && (
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                  )}
                </div>
                <div className="font-bold text-xs sm:text-sm text-slate-900">Full Simulation</div>
                <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                  Multi-subject simulation (up to 4 subjects)
                </div>
              </button>

              {/* Subject Practice */}
              <button
                type="button"
                onClick={() => handleSelectMode('subject_practice')}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                  mode === 'subject_practice'
                    ? 'border-blue-600 bg-blue-50/80 ring-2 ring-blue-600/20'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <BookOpen className={`w-4 h-4 ${mode === 'subject_practice' ? 'text-blue-600' : 'text-slate-500'}`} />
                  {mode === 'subject_practice' && (
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                  )}
                </div>
                <div className="font-bold text-xs sm:text-sm text-slate-900">Subject Drill</div>
                <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                  Focused topical revision on a single subject
                </div>
              </button>

              {/* Quick Practice */}
              <button
                type="button"
                onClick={() => handleSelectMode('custom_drill')}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                  mode === 'custom_drill'
                    ? 'border-blue-600 bg-blue-50/80 ring-2 ring-blue-600/20'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <Flame className={`w-4 h-4 ${mode === 'custom_drill' ? 'text-amber-600' : 'text-slate-500'}`} />
                  {mode === 'custom_drill' && (
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                  )}
                </div>
                <div className="font-bold text-xs sm:text-sm text-slate-900">Quick Sprint</div>
                <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                  15-minute speed drill for quick diagnostic test
                </div>
              </button>
            </div>
          </div>

          {/* Subjects Selection */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {mode === 'full_simulation'
                  ? `Select Subjects (${selectedSubjectIds.length}/4 Selected)`
                  : 'Select Target Subject'}
              </label>
              <span className="text-[11px] text-slate-400 font-medium">
                {subjects.length} Core Disciplines
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {subjects.map((sub) => {
                const isSelected = selectedSubjectIds.includes(sub.id);
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => handleToggleSubject(sub.id)}
                    className={`px-3 py-2.5 rounded-xl text-left border transition-all cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/90 text-blue-900 font-bold'
                        : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    <div className="min-w-0 pr-1">
                      <div className="text-xs font-bold truncate">{sub.name}</div>
                      <div className="text-[10px] text-slate-500 uppercase">{sub.code} • {sub.questionCount} Qs</div>
                    </div>
                    <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                      isSelected ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300'
                    }`}>
                      {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Timer and Question Quantity Settings */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
            {/* Duration */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Countdown Timer
              </label>
              <select
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value={10}>10 Minutes (Rapid Sprint)</option>
                <option value={15}>15 Minutes (Quick Test)</option>
                <option value={30}>30 Minutes (Standard Drill)</option>
                <option value={45}>45 Minutes (Extended Practice)</option>
                <option value={60}>60 Minutes (Simulated Hall)</option>
                <option value={120}>120 Minutes (Full Standard UTME)</option>
              </select>
            </div>

            {/* Questions per Subject */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Questions per Subject
              </label>
              <select
                value={questionsPerSubject}
                onChange={(e) => setQuestionsPerSubject(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value={4}>4 Questions (Short Sprint)</option>
                <option value={8}>8 Questions (Foundation Drill)</option>
                <option value={15}>15 Questions (Standard Practice)</option>
                <option value={20}>20 Questions (Comprehensive)</option>
                <option value={40}>40 Questions (Full Paper Length)</option>
              </select>
            </div>
          </div>

          {/* Randomization Checkbox */}
          <div className="flex items-center gap-2 pt-1">
            <input
              id="cbt-randomize-toggle"
              type="checkbox"
              checked={randomizeQuestions}
              onChange={(e) => setRandomizeQuestions(e.target.checked)}
              className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 cursor-pointer"
            />
            <label htmlFor="cbt-randomize-toggle" className="text-xs text-slate-700 font-medium cursor-pointer">
              Randomize question presentation order for realistic test simulation
            </label>
          </div>

          {/* Summary Box */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs text-slate-700">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600 shrink-0" />
              <span>
                <strong>{totalCalculatedQuestions} Questions Total</strong> across {selectedSubjectIds.length} {selectedSubjectIds.length === 1 ? 'subject' : 'subjects'}
              </span>
            </div>
            <span className="font-bold text-blue-700 bg-blue-100/70 px-2 py-0.5 rounded-md">
              {durationMinutes} Mins
            </span>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || selectedSubjectIds.length === 0}
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <RotateCw className="w-4 h-4 animate-spin" />
                  <span>Preparing Examination...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" />
                  <span>Start Practice Examination</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
