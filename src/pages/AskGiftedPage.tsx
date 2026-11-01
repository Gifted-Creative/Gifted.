import React, { useState } from 'react';
import { useAdmin } from '../context/AdminContext';
import { useToast } from '../context/ToastContext';
import { PageRoute, Question } from '../types';
import { SEOHead } from '../components/common/SEOHead';
import { 
  HelpCircle, 
  Send, 
  ThumbsUp, 
  CheckCircle2, 
  Search, 
  MessageSquare, 
  User, 
  Sparkles, 
  ShieldCheck, 
  ChevronDown,
  MessageCircle
} from 'lucide-react';

interface AskGiftedPageProps {
  onNavigate: (page: PageRoute, params?: Record<string, string>) => void;
}

export const AskGiftedPage: React.FC<AskGiftedPageProps> = ({ onNavigate }) => {
  const { questions, submitQuestion, upvoteQuestion, categories, settings } = useAdmin();
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Question Form State
  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [studentPhone, setStudentPhone] = useState('');
  const [targetInstitution, setTargetInstitution] = useState('');
  const [course, setCourse] = useState('');
  const [category, setCategory] = useState('Post-UTME & Admissions');
  const [questionText, setQuestionText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);

  const filteredQuestions = questions.filter((q) => {
    if (selectedCategory !== 'all' && q.category !== selectedCategory) {
      return false;
    }
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      return (
        q.questionText.toLowerCase().includes(query) ||
        (q.answerText && q.answerText.toLowerCase().includes(query)) ||
        (q.targetInstitution && q.targetInstitution.toLowerCase().includes(query))
      );
    }
    return true;
  });

  const handleQuestionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !studentEmail.trim() || !questionText.trim()) {
      showToast('Please fill in your name, email, and question.', 'error');
      return;
    }

    setIsSubmitting(true);
    submitQuestion({
      studentName: studentName.trim(),
      studentEmail: studentEmail.trim(),
      studentPhone: studentPhone.trim() || undefined,
      targetInstitution: targetInstitution.trim() || undefined,
      course: course.trim() || undefined,
      category,
      questionText: questionText.trim(),
    });

    setIsSubmitting(false);
    setFormSubmitted(true);
    setQuestionText('');
    showToast('Your question has been submitted for consultant review!');
  };

  const handleUpvote = (id: string) => {
    upvoteQuestion(id);
    showToast('Upvoted question as helpful!');
  };

  return (
    <div id="ask-gifted-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <SEOHead
        title="Ask Gifted: Nigerian Admission & JAMB Q&A Consultation Forum"
        description="Ask our certified educational consultants questions on UNILORIN, UNILAG, UI cut-offs, JAMB CAPS problems, O'Level combinations, and scholarships."
      />

      {/* Header */}
      <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-indigo-950 text-white rounded-3xl p-8 sm:p-12 border border-purple-800/30 shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-400/30 uppercase tracking-wider">
            <HelpCircle className="w-3.5 h-3.5" />
            Interactive Consultation Forum
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-heading">
            Ask Gifted: Student Admission Q&amp;A
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Got an admission question regarding your score, catchment status, CAPS approval, or course transfer? Submit it below and get verified answers from our senior consultants.
          </p>
        </div>
      </div>

      {/* HIGH VISIBILITY WHATSAPP CHANNEL BAR */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-emerald-500/40 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0 border border-emerald-400/30">
            <MessageCircle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-950/80 text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
              Need Instant 1-on-1 Guidance?
            </span>
            <h3 className="text-base sm:text-lg font-bold font-heading mt-1">
              Join Our Official WhatsApp Channel &amp; Direct Desk
            </h3>
            <p className="text-xs text-slate-300">
              Get real-time admission updates, past question delivery, and direct chats on WhatsApp (08134625695).
            </p>
          </div>
        </div>

        <a
          href={settings.whatsappChannelUrl || 'https://whatsapp.com/channel/0029VbBf2SP5a246eDe8XZ27'}
          target="_blank"
          rel="noopener noreferrer"
          className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs sm:text-sm rounded-xl shadow-lg transition-transform hover:scale-105 shrink-0 flex items-center gap-2"
        >
          <MessageCircle className="w-4 h-4 fill-slate-950" />
          <span>Join WhatsApp Channel</span>
        </a>
      </div>

      <div className="grid lg:grid-cols-12 gap-10">
        {/* Left Side: Submit Question Form (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-200 shadow-md sticky top-28">
            <div className="flex items-center gap-2 text-purple-900 font-bold text-lg font-heading mb-4">
              <Sparkles className="w-5 h-5 text-purple-600" />
              <span>Submit Your Admission Question</span>
            </div>

            {formSubmitted ? (
              <div className="py-6 text-center space-y-3">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-slate-900 text-base">Question Submitted!</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Our admission consultants review and answer questions within 12–24 hours. Check back here to see the published response.
                </p>
                <button
                  onClick={() => setFormSubmitted(false)}
                  className="mt-2 text-xs font-bold text-purple-600 hover:underline"
                >
                  Submit another question →
                </button>
              </div>
            ) : (
              <form onSubmit={handleQuestionSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ayomide Balogun"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="email@example.com"
                      value={studentEmail}
                      onChange={(e) => setStudentEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      WhatsApp (Optional)
                    </label>
                    <input
                      type="tel"
                      placeholder="08134625695"
                      value={studentPhone}
                      onChange={(e) => setStudentPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Target Institution
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. UNILORIN, UNILAG, UI"
                      value={targetInstitution}
                      onChange={(e) => setTargetInstitution(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Course of Choice
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Nursing, Law, MBBS"
                      value={course}
                      onChange={(e) => setCourse(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Topic Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Your Question / Situation Details *
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Provide your JAMB score, O'Level combination, state of origin, and the exact guidance you need..."
                    value={questionText}
                    onChange={(e) => setQuestionText(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition-colors flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>Submit Question for Free</span>
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Right Side: Questions Archive & Answers (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Filter / Search Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search asked questions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full sm:w-auto bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700"
            >
              <option value="all">All Topics</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Question Cards Feed */}
          <div className="space-y-6">
            {filteredQuestions.map((q) => (
              <div
                key={q.id}
                className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-xs space-y-4"
              >
                {/* Question Top Header */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 mb-1">
                      <span className="font-bold text-purple-600">{q.category}</span>
                      {q.targetInstitution && (
                        <>
                          <span>•</span>
                          <span className="font-semibold text-slate-700">{q.targetInstitution}</span>
                        </>
                      )}
                      {q.course && (
                        <>
                          <span>•</span>
                          <span>{q.course}</span>
                        </>
                      )}
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                      &ldquo;{q.questionText}&rdquo;
                    </h3>
                  </div>

                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                      q.status === 'answered'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {q.status === 'answered' ? '✓ Answered' : '⏳ Pending Review'}
                  </span>
                </div>

                {/* Answer Section */}
                {q.answerText ? (
                  <div className="bg-purple-50/70 p-5 rounded-2xl border border-purple-100 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-purple-900">
                      <ShieldCheck className="w-4 h-4 text-purple-600" />
                      <span>Verified Consultant Response ({q.answeredBy || 'Gifted Editorial Desk'})</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
                      {q.answerText}
                    </p>
                  </div>
                ) : (
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs text-slate-500 italic">
                    This inquiry is currently under review by our admissions strategists. Check back shortly.
                  </div>
                )}

                {/* Footer Strip */}
                <div className="pt-2 flex items-center justify-between text-xs text-slate-500">
                  <span className="font-medium text-slate-600">
                    Asked by {q.studentName} on {new Date(q.createdAt).toLocaleDateString()}
                  </span>

                  <button
                    onClick={() => handleUpvote(q.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 rounded-xl text-slate-700 font-semibold transition-colors"
                  >
                    <ThumbsUp className="w-3.5 h-3.5 text-purple-600" />
                    <span>Helpful ({q.upvotes})</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
