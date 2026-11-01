import React from 'react';
import { useAdmin } from '../context/AdminContext';
import { PageRoute } from '../types';
import { SEOHead } from '../components/common/SEOHead';
import { 
  BookOpen, 
  GraduationCap, 
  CheckCircle2, 
  Award, 
  FileText, 
  Globe, 
  FileQuestion, 
  Compass, 
  ArrowRight,
  Sparkles
} from 'lucide-react';

interface CategoriesPageProps {
  onNavigate: (page: PageRoute, params?: Record<string, string>) => void;
}

export const CategoriesPage: React.FC<CategoriesPageProps> = ({ onNavigate }) => {
  const { categories, articles } = useAdmin();

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'BookOpen':
        return <BookOpen className="w-7 h-7 text-emerald-600" />;
      case 'GraduationCap':
        return <GraduationCap className="w-7 h-7 text-blue-600" />;
      case 'CheckCircle2':
        return <CheckCircle2 className="w-7 h-7 text-indigo-600" />;
      case 'Award':
        return <Award className="w-7 h-7 text-amber-600" />;
      case 'FileText':
        return <FileText className="w-7 h-7 text-rose-600" />;
      case 'Globe':
        return <Globe className="w-7 h-7 text-purple-600" />;
      case 'FileQuestion':
        return <FileQuestion className="w-7 h-7 text-teal-600" />;
      case 'Compass':
      default:
        return <Compass className="w-7 h-7 text-cyan-600" />;
    }
  };

  return (
    <div id="categories-matrix-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <SEOHead
        title="Educational Knowledge Base & Categories Matrix"
        description="Explore all educational categories: JAMB/UTME, Post-UTME screening, JAMB CAPS & O'Level upload, corporate scholarships, WAEC/NECO, and study abroad guides."
      />

      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white rounded-3xl p-8 sm:p-12 border border-blue-900/40 shadow-xl text-center max-w-3xl mx-auto space-y-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-400/30 uppercase tracking-wider">
          <BookOpen className="w-3.5 h-3.5" />
          Knowledge Taxonomy
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-heading">
          Explore by Educational Category
        </h1>
        <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
          Structured archives organized to help you navigate every stage of your academic journey from secondary school to university graduation.
        </p>
      </div>

      {/* Category Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {categories.map((cat) => {
          const categoryArticlesCount = articles.filter(
            (a) => a.categorySlug === cat.slug || a.category === cat.name
          ).length;

          return (
            <div
              key={cat.id}
              onClick={() => onNavigate('blog', { category: cat.slug })}
              className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs hover:shadow-xl hover:border-blue-300 transition-all cursor-pointer flex flex-col justify-between group"
            >
              <div>
                <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  {getCategoryIcon(cat.iconName)}
                </div>

                <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors font-heading leading-snug">
                  {cat.name}
                </h3>

                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  {cat.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500">
                  {categoryArticlesCount || cat.articleCount || 10} Articles
                </span>
                <span className="text-xs font-bold text-blue-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  Browse Guides
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
