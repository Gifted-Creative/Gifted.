import React, { useState } from 'react';
import { useAdmin } from '../context/AdminContext';
import { PageRoute, Scholarship } from '../types';
import { SEOHead } from '../components/common/SEOHead';
import { MorphingCardStack, CardData } from '../components/ui/morphing-card-stack';
import { 
  Award, 
  Search, 
  Calendar, 
  DollarSign, 
  ExternalLink, 
  Check, 
  Filter, 
  Sparkles,
  ArrowRight,
  GraduationCap
} from 'lucide-react';

interface ScholarshipsPageProps {
  onNavigate: (page: PageRoute, params?: Record<string, string>) => void;
}

export const ScholarshipsPage: React.FC<ScholarshipsPageProps> = ({ onNavigate }) => {
  const { scholarships } = useAdmin();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = ['all', 'Undergraduate', 'Postgraduate', 'International', 'State Bursary'];

  // Prepare cards for MorphingCardStack showcase
  const featuredCards: CardData[] = scholarships.slice(0, 5).map((sch) => ({
    id: sch.id,
    title: sch.title,
    description: `${sch.provider} • ${sch.amount} • Deadline: ${sch.deadline}`,
    icon: <Award className="w-5 h-5 text-amber-500" />,
  }));

  const filteredScholarships = scholarships.filter((item) => {
    if (selectedCategory !== 'all' && item.category !== selectedCategory) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.provider.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleCardClick = (card: CardData) => {
    const matched = scholarships.find((s) => s.id === card.id);
    if (matched && matched.applicationLink) {
      window.open(matched.applicationLink, '_blank');
    }
  };

  return (
    <div id="scholarships-hub-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <SEOHead
        title="Verified Scholarships & Bursaries for Nigerian Students 2026/2027"
        description="Comprehensive directory of ongoing undergraduate, master's, and international scholarships (NNPC, MTN, Chevron, Erasmus Mundus, NLNG) for Nigerian scholars."
      />

      {/* Header */}
      <div className="bg-gradient-to-r from-amber-900 via-slate-900 to-indigo-950 text-white rounded-3xl p-8 sm:p-12 border border-amber-800/30 shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-400/30 uppercase tracking-wider">
            <Award className="w-3.5 h-3.5" />
            Funding &amp; Educational Grants
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-heading">
            Verified Scholarships &amp; Academic Grants
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Discover verified undergraduate corporate scholarships (NNPC, MTN, TotalEnergies), federal bilateral schemes, and fully funded European Master&apos;s programs.
          </p>
        </div>
      </div>

      {/* FEATURED SCHOLARSHIPS MORPHING STACK SPOTLIGHT */}
      <section className="bg-gradient-to-b from-amber-50/70 to-orange-50/50 rounded-3xl p-6 sm:p-8 border border-amber-200/80 shadow-xs">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl text-center lg:text-left">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              Interactive Spotlight
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading">
              Featured High-Value Scholarship Opportunities
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Explore verified undergraduate corporate funding, NNPC/Chevron awards, MTN Foundation grants, and international fellowships. Switch between stack, grid, and list views or swipe to discover more.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-2">
              <span className="text-xs font-semibold text-slate-500">
                💡 Tip: Click any card to jump directly to official application portals.
              </span>
            </div>
          </div>

          <div className="w-full lg:w-auto flex justify-center py-4">
            <MorphingCardStack
              cards={featuredCards}
              defaultLayout="stack"
              onCardClick={handleCardClick}
              className="max-w-md"
            />
          </div>
        </div>
      </section>

      {/* Filters and Search Toolbar */}
      <div className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat === 'all' ? 'All Scholarships' : cat}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search provider, title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
      </div>

      {/* Scholarships Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {filteredScholarships.map((sch) => (
          <div
            key={sch.id}
            className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs hover:shadow-xl transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <span className="px-3 py-1 bg-amber-50 text-amber-800 border border-amber-200 rounded-lg text-xs font-bold">
                  {sch.category} • {sch.fundingType}
                </span>
                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                    sch.isOngoing
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {sch.isOngoing ? '● Applications Open' : 'Closed / Upcoming'}
                </span>
              </div>

              <h3 className="text-xl font-extrabold text-slate-900 leading-snug font-heading">
                {sch.title}
              </h3>

              <p className="text-xs font-semibold text-slate-500 mt-1">
                Provided by: <span className="text-slate-800 font-bold">{sch.provider}</span>
              </p>

              <div className="mt-4 p-3.5 bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl border border-amber-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-amber-800 font-bold block">
                    Scholarship Value
                  </span>
                  <span className="text-base sm:text-lg font-black text-amber-900 font-heading">
                    {sch.amount}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block">
                    Deadline
                  </span>
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1 justify-end">
                    <Calendar className="w-3 h-3 text-slate-400" />
                    {sch.deadline}
                  </span>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 mt-4 leading-relaxed">
                {sch.summary}
              </p>

              {/* Eligibility checklist */}
              <div className="mt-4 space-y-1.5 pt-4 border-t border-slate-100 text-xs">
                <span className="font-bold text-slate-800 uppercase tracking-wider text-[11px] block">
                  Eligibility Highlights:
                </span>
                {sch.eligibility.slice(0, 3).map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-slate-600">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
              <a
                href={sch.applicationLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow-md transition-colors"
              >
                <span>Apply on Official Portal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <button
                onClick={() => onNavigate('blog', { category: 'scholarships' })}
                className="text-xs font-bold text-slate-600 hover:text-slate-900"
              >
                Read Preparation Guide →
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
