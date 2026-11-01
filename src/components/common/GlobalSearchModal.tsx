import React, { useState, useEffect, useMemo } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { PageRoute } from '../../types';
import { Search, X, BookOpen, GraduationCap, Award, ArrowRight } from 'lucide-react';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (page: PageRoute, params?: Record<string, string>) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
}) => {
  const { articles, cutoffs, scholarships } = useAdmin();
  const [query, setQuery] = useState('');

  // Keyboard shortcut listener (Cmd+K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) {
          onClose();
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const cleanQuery = query.toLowerCase().trim();

  const matchingArticles = useMemo(() => {
    if (!isOpen) return [];
    if (!cleanQuery) return articles.slice(0, 3);
    return articles
      .filter(
        (a) =>
          a.title.toLowerCase().includes(cleanQuery) ||
          a.excerpt.toLowerCase().includes(cleanQuery) ||
          a.category.toLowerCase().includes(cleanQuery) ||
          a.tags.some((t) => t.toLowerCase().includes(cleanQuery))
      )
      .slice(0, 4);
  }, [articles, cleanQuery, isOpen]);

  const matchingCutoffs = useMemo(() => {
    if (!isOpen || !cleanQuery) return [];
    return cutoffs
      .filter(
        (c) =>
          c.institutionName.toLowerCase().includes(cleanQuery) ||
          c.shortName.toLowerCase().includes(cleanQuery) ||
          c.state.toLowerCase().includes(cleanQuery)
      )
      .slice(0, 3);
  }, [cutoffs, cleanQuery, isOpen]);

  const matchingScholarships = useMemo(() => {
    if (!isOpen || !cleanQuery) return [];
    return scholarships
      .filter(
        (s) =>
          s.title.toLowerCase().includes(cleanQuery) ||
          s.provider.toLowerCase().includes(cleanQuery)
      )
      .slice(0, 2);
  }, [scholarships, cleanQuery, isOpen]);

  if (!isOpen) return null;

  const handleSelectArticle = (slug: string) => {
    onNavigate('article', { slug });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-slate-950/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl w-full max-w-2xl border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Search Bar Input */}
        <div className="p-4 border-b border-slate-200 flex items-center gap-3 bg-slate-50">
          <Search className="w-5 h-5 text-blue-600 shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder="Search admission guides, university cutoffs, past questions, scholarships..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent border-none text-slate-900 placeholder-slate-400 text-sm focus:outline-none"
          />
          {query && (
            <button onClick={() => setQuery('')} className="text-slate-400 hover:text-slate-700">
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="px-2 py-1 bg-slate-200 text-slate-600 rounded-md text-[10px] font-bold"
          >
            ESC
          </button>
        </div>

        {/* Results Container */}
        <div className="max-h-[65vh] overflow-y-auto p-4 space-y-6 text-xs">
          {/* Articles Section */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block px-2">
              {cleanQuery ? 'Matching Articles' : 'Recent Guides'}
            </span>
            <div className="space-y-1">
              {matchingArticles.map((art) => (
                <div
                  key={art.id}
                  onClick={() => handleSelectArticle(art.slug)}
                  className="p-3 hover:bg-blue-50 rounded-2xl cursor-pointer transition-colors flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 group-hover:text-blue-700 line-clamp-1">
                        {art.title}
                      </h4>
                      <span className="text-[11px] text-slate-500">
                        {art.category} • {art.readTimeMinutes} min read
                      </span>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600" />
                </div>
              ))}
            </div>
          </div>

          {/* Cutoffs Section */}
          {matchingCutoffs.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block px-2">
                University Cut-off Marks
              </span>
              <div className="space-y-1">
                {matchingCutoffs.map((uni) => (
                  <div
                    key={uni.id}
                    onClick={() => {
                      onNavigate('admissions');
                      onClose();
                    }}
                    className="p-3 hover:bg-blue-50 rounded-2xl cursor-pointer transition-colors flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                        <GraduationCap className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900">{uni.institutionName} ({uni.shortName})</h4>
                        <span className="text-[11px] text-slate-500">
                          {uni.type} • Cutoff: {uni.generalCutoff}+ UTME
                        </span>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-emerald-600">View →</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Scholarships Section */}
          {matchingScholarships.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block px-2">
                Scholarships
              </span>
              <div className="space-y-1">
                {matchingScholarships.map((sch) => (
                  <div
                    key={sch.id}
                    onClick={() => {
                      onNavigate('scholarships');
                      onClose();
                    }}
                    className="p-3 hover:bg-amber-50 rounded-2xl cursor-pointer transition-colors flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                        <Award className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900">{sch.title}</h4>
                        <span className="text-[11px] text-slate-500">
                          {sch.provider} • {sch.amount}
                        </span>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-amber-600">Apply →</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
