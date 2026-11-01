import React, { useState } from 'react';
import { useAdmin } from '../context/AdminContext';
import { PageRoute } from '../types';
import { SEOHead } from '../components/common/SEOHead';
import { MorphingCardStack, CardData } from '../components/ui/morphing-card-stack';
import { 
  GraduationCap, 
  Calculator, 
  Search, 
  ExternalLink, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles,
  Info,
  ChevronDown,
  MessageCircle,
  Building2
} from 'lucide-react';

interface AdmissionPageProps {
  onNavigate: (page: PageRoute, params?: Record<string, string>) => void;
}

export const AdmissionPage: React.FC<AdmissionPageProps> = ({ onNavigate }) => {
  const { cutoffs, settings } = useAdmin();
  const [searchUni, setSearchUni] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');

  // Calculator State
  const [jambScore, setJambScore] = useState<number>(240);
  const [grades, setGrades] = useState<string[]>(['A1', 'B2', 'B3', 'C4', 'C5']);

  const gradePoints: Record<string, number> = {
    A1: 10,
    B2: 9,
    B3: 8,
    C4: 7,
    C5: 6,
    C6: 5,
    D7: 0,
    E8: 0,
    F9: 0,
  };

  // Calculate composite aggregate
  const utmePoints = jambScore > 0 ? (jambScore / 8) : 0;
  const olevelPoints = grades.reduce((sum, g) => sum + (gradePoints[g] || 0), 0);
  const totalAggregate = (utmePoints + olevelPoints).toFixed(2);

  // Cards for MorphingCardStack Admission Highlights
  const admissionHighlightCards: CardData[] = cutoffs.slice(0, 5).map((uni) => ({
    id: uni.id,
    title: `${uni.shortName} Screening 2026`,
    description: `${uni.institutionName} • General Cutoff: ${uni.generalCutoff}+ • ${uni.postUtmeDate || 'Portal Open'}`,
    icon: <Building2 className="w-5 h-5 text-blue-600" />,
  }));

  const handleAdmissionCardClick = (card: CardData) => {
    const matched = cutoffs.find((c) => c.id === card.id);
    if (matched) {
      setSearchUni(matched.shortName);
      const el = document.getElementById('cutoffs-directory');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const filteredCutoffs = cutoffs.filter((uni) => {
    if (selectedType !== 'all' && uni.type.toLowerCase() !== selectedType.toLowerCase()) {
      return false;
    }
    if (searchUni.trim()) {
      const q = searchUni.toLowerCase();
      return (
        uni.institutionName.toLowerCase().includes(q) ||
        uni.shortName.toLowerCase().includes(q) ||
        uni.state.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div id="admission-portal-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <SEOHead
        title="2026/2027 University Cut-Off Marks & Aggregate Calculator"
        description="Check official JAMB and Post-UTME cut-off marks for UNILORIN, UNILAG, UI, OAU, LASU. Calculate your screening composite aggregate points instantly."
      />

      {/* Header */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-8 sm:p-12 border border-blue-900/40 shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-400/30 uppercase tracking-wider">
            <GraduationCap className="w-3.5 h-3.5" />
            Admissions Central Intelligence
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-heading">
            2026/2027 Cut-Off Marks &amp; Aggregate Calculator
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Verify official general and departmental cut-off marks, calculate your composite admission score, and check university screening portal dates.
          </p>
        </div>
      </div>

      {/* INTERACTIVE UNIVERSITY & ADMISSION HIGHLIGHTS MORPHING STACK */}
      <section className="bg-gradient-to-br from-indigo-50/70 via-blue-50/50 to-slate-50/70 rounded-3xl p-6 sm:p-8 border border-blue-200 shadow-xs">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl text-center lg:text-left">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200 uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              University Screening Highlights
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading">
              Featured University Admission Updates
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Explore key admission cut-offs and screening requirements for top institutions like UNILORIN, UNILAG, UI, OAU, and LASU. Switch views or swipe cards to navigate.
            </p>
            <div className="pt-2 flex items-center justify-center lg:justify-start gap-2">
              <span className="text-xs font-semibold text-slate-500">
                💡 Click any university card to filter and view departmental details below.
              </span>
            </div>
          </div>

          <div className="w-full lg:w-auto flex justify-center py-2">
            <MorphingCardStack
              cards={admissionHighlightCards}
              defaultLayout="stack"
              onCardClick={handleAdmissionCardClick}
              className="max-w-sm"
            />
          </div>
        </div>
      </section>

      {/* PROMINENT WHATSAPP CHANNEL ALERT CARD */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-emerald-500/40 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0 border border-emerald-400/30">
            <MessageCircle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-950/80 text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
              Instant Cut-Off &amp; Screening Alerts
            </span>
            <h3 className="text-base sm:text-lg font-bold font-heading mt-1">
              Join Our Official WhatsApp Channel for Post-UTME Drop Notifications
            </h3>
            <p className="text-xs text-slate-300">
              Never miss when your chosen university releases departmental cut-offs or closes screening.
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

      {/* Interactive Composite Aggregate Calculator */}
      <section id="aggregate-calculator-section" className="bg-white rounded-3xl p-6 sm:p-10 border border-blue-200 shadow-md">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-2xl">
            <Calculator className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-heading">
              Post-UTME Composite Aggregate Calculator
            </h2>
            <p className="text-xs text-slate-500">
              Standard 100-Point Formula (JAMB 50% + 5 Core O&apos;Level Subjects 50%) used by UNILORIN, LASU, etc.
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-center">
          {/* Input Controls (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Your 2026 UTME Score (Max 400)
                </label>
                <span className="text-base font-black text-blue-600 font-mono">
                  {jambScore} / 400
                </span>
              </div>
              <input
                type="range"
                min={100}
                max={400}
                value={jambScore}
                onChange={(e) => setJambScore(Number(e.target.value))}
                className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                <span>100</span>
                <span>200 (Common Cutoff)</span>
                <span>300 (Competitive)</span>
                <span>400</span>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-3">
                Best 5 Required O&apos;Level Core Subjects
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {grades.map((grade, idx) => (
                  <div key={idx} className="space-y-1">
                    <span className="text-[11px] font-semibold text-slate-500">Subject {idx + 1}</span>
                    <select
                      value={grade}
                      onChange={(e) => {
                        const newGrades = [...grades];
                        newGrades[idx] = e.target.value;
                        setGrades(newGrades);
                      }}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="A1">A1 (10 pts)</option>
                      <option value="B2">B2 (9 pts)</option>
                      <option value="B3">B3 (8 pts)</option>
                      <option value="C4">C4 (7 pts)</option>
                      <option value="C5">C5 (6 pts)</option>
                      <option value="C6">C6 (5 pts)</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Result Output Card (5 cols) */}
          <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 to-blue-950 text-white p-6 sm:p-8 rounded-3xl border border-blue-800/40 text-center space-y-4 shadow-xl">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-300">
              Estimated Aggregate Score
            </span>
            <div className="text-5xl sm:text-6xl font-black text-amber-300 font-heading">
              {totalAggregate}%
            </div>
            
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10 text-xs">
              <div className="p-2 bg-white/5 rounded-xl">
                <span className="text-slate-400 block text-[10px]">JAMB Portion (50%)</span>
                <span className="font-bold text-white text-sm">{utmePoints.toFixed(2)} pts</span>
              </div>
              <div className="p-2 bg-white/5 rounded-xl">
                <span className="text-slate-400 block text-[10px]">O&apos;Level Portion (50%)</span>
                <span className="font-bold text-white text-sm">{olevelPoints} / 50 pts</span>
              </div>
            </div>

            <div className="text-xs text-slate-300 leading-relaxed bg-blue-500/10 p-3 rounded-xl border border-blue-500/20 text-left">
              {Number(totalAggregate) >= 75 ? (
                <p className="text-emerald-300 font-medium">
                  🌟 <strong>Outstanding!</strong> Highly competitive for Top Tier courses (Medicine, Law, Nursing, Pharmacy, Computer Science) on Merit.
                </p>
              ) : Number(totalAggregate) >= 65 ? (
                <p className="text-blue-200 font-medium">
                  👍 <strong>Strong Profile!</strong> Very competitive for Engineering, Accounting, Life Sciences, and Catchment quotas.
                </p>
              ) : (
                <p className="text-amber-300 font-medium">
                  💡 <strong>Advisory:</strong> Consider strategic course combinations or alternative faculty options to safeguard admission.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* University Cut-Off Marks Directory */}
      <section id="cutoffs-directory" className="space-y-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 font-heading">
              Official Institutional Cut-Off Marks Matrix
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Verified minimum UTME cut-offs and departmental screening baselines.
            </p>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search university or state..."
                value={searchUni}
                onChange={(e) => setSearchUni(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700"
            >
              <option value="all">All Types</option>
              <option value="federal">Federal</option>
              <option value="state">State</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredCutoffs.map((uni) => (
            <div
              key={uni.id}
              className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-xs hover:shadow-md transition-shadow space-y-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[11px] font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md uppercase">
                    {uni.type} University • {uni.state}
                  </span>
                  <h3 className="text-xl font-extrabold text-slate-900 mt-2 font-heading">
                    {uni.institutionName} ({uni.shortName})
                  </h3>
                </div>
                <span className="px-3 py-1 bg-emerald-100 text-emerald-800 font-black text-sm rounded-xl">
                  {uni.generalCutoff}+ UTME
                </span>
              </div>

              <div className="text-xs text-slate-500 flex items-center gap-2">
                <span>Screening Status:</span>
                <span className="font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                  {uni.postUtmeDate || 'Portal Open'}
                </span>
              </div>

              {/* Departmental Cutoffs Table */}
              <div className="pt-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Sample Departmental Cut-Offs:
                </h4>
                <div className="divide-y divide-slate-100 text-xs">
                  {uni.topCoursesCutoff.map((course, idx) => (
                    <div key={idx} className="py-2 flex items-center justify-between">
                      <span className="text-slate-800 font-medium">{course.course}</span>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">Merit: {course.meritCutoff}</span>
                        {course.catchmentCutoff && (
                          <span className="text-slate-400 text-[11px]">
                            (Catchment: {course.catchmentCutoff})
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <a
                  href={uni.portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 hover:underline"
                >
                  <span>Access Official Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <button
                  onClick={() => onNavigate('blog', { category: 'post-utme-admissions' })}
                  className="text-xs text-slate-500 hover:text-slate-800 font-medium"
                >
                  Read Screening Guide →
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
