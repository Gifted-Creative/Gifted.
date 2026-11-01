import React, { useState } from 'react';
import { StudentProfile } from '../../types';
import { X, UserPlus, Sparkles, Building2, BookOpen, Send } from 'lucide-react';

interface ConnectRequestModalProps {
  targetStudent: StudentProfile | null;
  isOpen: boolean;
  onClose: () => void;
  onSend: (targetStudentId: string, message?: string) => void;
}

export const ConnectRequestModal: React.FC<ConnectRequestModalProps> = ({
  targetStudent,
  isOpen,
  onClose,
  onSend,
}) => {
  const [note, setNote] = useState('');

  if (!isOpen || !targetStudent) return null;

  const quickPrompts = [
    `Hi ${targetStudent.fullName.split(' ')[0]}! Let's study for screening & share past questions together.`,
    `Fellow scholar, saw your academic profile on Gifted Connect. Let's study together!`,
    `Would love to share study notes and discuss admission cutoffs.`,
    `Preparing for upcoming examinations, let's connect and review syllabus.`
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSend(targetStudent.id, note.trim() ? note.trim() : undefined);
    setNote('');
    onClose();
  };

  return (
    <div 
      id="connect-request-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in"
      onClick={onClose}
    >
      <div 
        id="connect-request-modal-dialog"
        className="bg-white rounded-3xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 space-y-5">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base font-heading">
                  Send Connect Request
                </h3>
                <p className="text-xs text-slate-500">
                  Academic networking on Gifted Student Connect
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Target Student Preview Card */}
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-3">
            <img
              src={targetStudent.avatar}
              alt={targetStudent.fullName}
              className="w-12 h-12 rounded-xl object-cover border border-slate-200"
            />
            <div className="min-w-0 flex-1 text-xs">
              <h4 className="font-bold text-slate-900 truncate">
                {targetStudent.fullName}
              </h4>
              {targetStudent.username && (
                <p className="text-blue-600 font-mono text-[11px] font-semibold">
                  @{targetStudent.username}
                </p>
              )}
              <p className="text-slate-500 text-[11px] truncate mt-0.5">
                {targetStudent.institution || targetStudent.targetInstitution || 'Verified Student'}
              </p>
            </div>
          </div>

          {/* Note Input */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="connect-note" className="block text-xs font-bold text-slate-700">
                Introduce yourself or share study purpose (Optional)
              </label>
              <textarea
                id="connect-note"
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={200}
                placeholder="e.g. Hi! I'm also preparing for UNILORIN MBBS screening. Let's exchange study notes..."
                className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
              <div className="flex justify-between items-center text-[10px] text-slate-400">
                <span>Direct messaging unlocks once request is accepted.</span>
                <span>{note.length}/200</span>
              </div>
            </div>

            {/* Suggested Quick Prompts */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" />
                <span>Quick Study Prompts</span>
              </span>
              <div className="flex flex-col gap-1 text-[11px]">
                {quickPrompts.slice(0, 2).map((prompt, idx) => (
                  <button
                    type="button"
                    key={idx}
                    onClick={() => setNote(prompt)}
                    className="text-left p-2 rounded-lg bg-slate-50 hover:bg-blue-50 hover:text-blue-700 border border-slate-100 text-slate-600 transition-colors line-clamp-1"
                  >
                    "{prompt}"
                  </button>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="btn-confirm-send-connect"
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-1.5 active:scale-95"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send Connect Request</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
