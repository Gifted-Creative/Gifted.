/**
 * GIFTED EDUCATIONAL CONSULTANCY
 * CBT Student Hub — Question Palette / Matrix Component
 * 
 * Interactive navigation grid allowing students to jump to any question,
 * view answered/unanswered counts, and inspect flagged questions.
 */

import React from 'react';
import { Flag, CheckCircle2, Circle, AlertCircle, Bookmark } from 'lucide-react';
import { QuestionOptionId } from '../../types/cbt.js';

interface CbtQuestionPaletteProps {
  totalQuestions: number;
  currentIndex: number;
  answers: Record<string, QuestionOptionId>;
  flaggedIds: string[];
  questionIds: string[];
  onSelectQuestion: (index: number) => void;
  className?: string;
}

export const CbtQuestionPalette: React.FC<CbtQuestionPaletteProps> = ({
  totalQuestions,
  currentIndex,
  answers,
  flaggedIds,
  questionIds,
  onSelectQuestion,
  className = '',
}) => {
  // Compute summary stats
  const answeredCount = Object.keys(answers).length;
  const flaggedCount = flaggedIds.length;
  const unansweredCount = Math.max(0, totalQuestions - answeredCount);

  return (
    <div className={`bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs ${className}`}>
      {/* Header & Legend */}
      <div className="pb-3 border-b border-slate-100">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
            Question Palette
          </h3>
          <span className="text-[11px] font-bold text-slate-500">
            {answeredCount} of {totalQuestions} Answered
          </span>
        </div>

        {/* Legend Badges */}
        <div className="grid grid-cols-3 gap-1.5 text-[11px]">
          <div className="flex items-center gap-1.5 px-2 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200/70 rounded-md font-bold">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
            <span className="truncate">Answered ({answeredCount})</span>
          </div>

          <div className="flex items-center gap-1.5 px-2 py-1 bg-amber-50 text-amber-800 border border-amber-200/70 rounded-md font-bold">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
            <span className="truncate">Flagged ({flaggedCount})</span>
          </div>

          <div className="flex items-center gap-1.5 px-2 py-1 bg-slate-100 text-slate-700 border border-slate-200 rounded-md font-bold">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-300 shrink-0" />
            <span className="truncate">Remaining ({unansweredCount})</span>
          </div>
        </div>
      </div>

      {/* Grid of Question Numbers */}
      <div className="pt-3">
        <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-5 xl:grid-cols-6 gap-2 max-h-72 overflow-y-auto pr-1">
          {questionIds.map((qId, idx) => {
            const isCurrent = idx === currentIndex;
            const isAnswered = Boolean(answers[qId]);
            const isFlagged = flaggedIds.includes(qId);

            let bgClass = 'bg-white border-slate-200 text-slate-700 hover:border-slate-400';
            if (isAnswered && !isFlagged) {
              bgClass = 'bg-emerald-600 border-emerald-600 text-white font-black shadow-2xs';
            } else if (isFlagged) {
              bgClass = 'bg-amber-500 border-amber-500 text-white font-black shadow-2xs';
            }

            return (
              <button
                key={qId}
                type="button"
                onClick={() => onSelectQuestion(idx)}
                className={`relative h-9 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center justify-center ${bgClass} ${
                  isCurrent ? 'ring-2 ring-blue-600 ring-offset-2 scale-105 z-10' : ''
                }`}
                title={`Question ${idx + 1}: ${
                  isAnswered ? 'Answered' : 'Unanswered'
                }${isFlagged ? ' (Flagged for Review)' : ''}`}
                aria-label={`Jump to Question ${idx + 1}`}
              >
                <span>{idx + 1}</span>

                {/* Star indicator for flagged questions if also answered */}
                {isFlagged && isAnswered && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full border border-white" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
