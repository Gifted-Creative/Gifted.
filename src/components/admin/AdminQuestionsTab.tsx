import React, { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { useToast } from '../../context/ToastContext';
import { Question } from '../../types';
import { 
  HelpCircle, 
  Search, 
  Send, 
  Trash2, 
  CheckCircle2, 
  User, 
  MessageSquare 
} from 'lucide-react';

export const AdminQuestionsTab: React.FC = () => {
  const { questions, answerQuestion, deleteQuestion } = useAdmin();
  const { showToast } = useToast();

  const [activeQuestion, setActiveQuestion] = useState<Question | null>(null);
  const [answerDraft, setAnswerDraft] = useState('');
  const [answeredBy, setAnsweredBy] = useState('Obanifemi Gifted');
  const [filter, setFilter] = useState<'all' | 'pending' | 'answered'>('all');

  const filteredQuestions = questions.filter((q) => {
    if (filter === 'pending') return q.status === 'pending';
    if (filter === 'answered') return q.status === 'answered';
    return true;
  });

  const handleOpenAnswer = (q: Question) => {
    setActiveQuestion(q);
    setAnswerDraft(q.answerText || '');
    setAnsweredBy(q.answeredBy || 'Obanifemi Gifted');
  };

  const handleSaveAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQuestion || !answerDraft.trim()) return;

    answerQuestion(activeQuestion.id, answerDraft.trim(), answeredBy.trim());
    showToast('Question answered and published to Q&A forum!');
    setActiveQuestion(null);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this question?')) {
      deleteQuestion(id);
      showToast('Question deleted.', 'info');
      if (activeQuestion?.id === id) setActiveQuestion(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Filter */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
        <h3 className="font-bold text-slate-800 text-sm font-heading">
          Student Questions ({filteredQuestions.length})
        </h3>

        <div className="flex items-center gap-2">
          {(['all', 'pending', 'answered'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-colors ${
                filter === f
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Answer Modal/Drawer */}
      {activeQuestion && (
        <div className="bg-purple-50/90 rounded-3xl p-6 sm:p-8 border border-purple-200 shadow-lg space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-bold text-purple-700 uppercase tracking-wider">
                Answering Inquiry from {activeQuestion.studentName} ({activeQuestion.studentEmail})
              </span>
              <h4 className="text-base font-bold text-slate-900 mt-1">
                &ldquo;{activeQuestion.questionText}&rdquo;
              </h4>
            </div>
            <button
              onClick={() => setActiveQuestion(null)}
              className="text-xs font-bold text-slate-500 hover:text-slate-800"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleSaveAnswer} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Consultant Name / Signature
              </label>
              <input
                type="text"
                value={answeredBy}
                onChange={(e) => setAnsweredBy(e.target.value)}
                className="w-full sm:w-80 px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Official Response *
              </label>
              <textarea
                rows={4}
                required
                placeholder="Type your official educational advisory answer here..."
                value={answerDraft}
                onChange={(e) => setAnswerDraft(e.target.value)}
                className="w-full p-3 text-xs sm:text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setActiveQuestion(null)}
                className="px-4 py-2 bg-slate-200 text-slate-700 text-xs font-bold rounded-xl"
              >
                Close
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Publish Answer</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* List */}
      <div className="space-y-4">
        {filteredQuestions.map((q) => (
          <div
            key={q.id}
            className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded mr-2">
                  {q.category}
                </span>
                <span className="text-xs text-slate-400">
                  {new Date(q.createdAt).toLocaleDateString()} by {q.studentName} ({q.studentEmail})
                </span>
                <h4 className="text-sm font-bold text-slate-900 mt-2">
                  &ldquo;{q.questionText}&rdquo;
                </h4>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenAnswer(q)}
                  className="px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs rounded-xl"
                >
                  {q.status === 'answered' ? 'Edit Answer' : 'Answer Question'}
                </button>
                <button
                  onClick={() => handleDelete(q.id)}
                  className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {q.answerText && (
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-1">
                <span className="font-bold text-slate-700">Answered by {q.answeredBy}:</span>
                <p className="text-slate-600">{q.answerText}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
