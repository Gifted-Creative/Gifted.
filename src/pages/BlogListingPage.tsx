import React, { useState, useMemo } from 'react';
import { useAdmin } from '../context/AdminContext';
import { PageRoute, Article } from '../types';
import { ArticleCard } from '../components/common/ArticleCard';
import { SocialShareModal } from '../components/common/SocialShareModal';
import { 
  Search, 
  Filter, 
  BookOpen, 
  SlidersHorizontal, 
  Tag, 
  ArrowUpDown, 
  X 
} from 'lucide-react';

interface BlogListingPageProps {
  initialCategory?: string;
  initialSearchQuery?: string;
  onNavigate: (page: PageRoute, params?: Record<string, string>) => void;
}

export const BlogListingPage: React.FC<BlogListingPageProps> = ({
  initialCategory,
  initialSearchQuery = '',
  onNavigate,
}) => {
  const { articles, categories } = useAdmin();
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'all');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'newest' | 'popular' | 'views'>('newest');
  const [shareArticle, setShareArticle] = useState<Article | null>(null);

  // Extract all unique tags
  const allTags = useMemo(() => {
    const set = new Set<string>();
    articles.forEach((a) => a.tags.forEach((t) => set.add(t)));
    return Array.from(set);
  }, [articles]);

  const filteredArticles = useMemo(() => {
    return articles
      .filter((article) => {
        // Category filter
        if (selectedCategory !== 'all') {
          if (article.categorySlug !== selectedCategory) {
            // Also match if slug equals selected
            const matchingCat = categories.find((c) => c.slug === selectedCategory);
            if (article.category !== matchingCat?.name) return false;
          }
        }

        // Tag filter
        if (selectedTag && !article.tags.includes(selectedTag)) {
          return false;
        }

        // Search query
        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase();
          const matchTitle = article.title.toLowerCase().includes(query);
          const matchExcerpt = article.excerpt.toLowerCase().includes(query);
          const matchCategory = article.category.toLowerCase().includes(query);
          const matchTags = article.tags.some((t) => t.toLowerCase().includes(query));
          if (!matchTitle && !matchExcerpt && !matchCategory && !matchTags) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'popular') {
          return b.likesCount - a.likesCount;
        }
        if (sortBy === 'views') {
          return b.viewsCount - a.viewsCount;
        }
        // Newest
        return b.publishedAt > a.publishedAt ? 1 : (b.publishedAt < a.publishedAt ? -1 : 0);
      });
  }, [articles, selectedCategory, selectedTag, searchQuery, sortBy, categories]);

  const currentCategoryObj = useMemo(() => categories.find((c) => c.slug === selectedCategory), [categories, selectedCategory]);

  return (
    <div id="blog-listing-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white rounded-3xl p-8 sm:p-12 border border-blue-900/40 shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-400/30 uppercase tracking-wider">
            <BookOpen className="w-3.5 h-3.5" />
            Educational Knowledge Base
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight font-heading">
            {currentCategoryObj ? currentCategoryObj.name : 'All Admission Guides, News & Updates'}
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            {currentCategoryObj
              ? currentCategoryObj.description
              : 'Browse our complete library of JAMB tutorials, Post-UTME screening requirements, university cutoffs, past questions, and scholarships.'}
          </p>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row items-center gap-4 justify-between">
          {/* Search Input */}
          <div className="relative w-full lg:max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by keywords, school, course, exam..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Sort selector */}
          <div className="flex items-center gap-3 w-full lg:w-auto justify-between lg:justify-end">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span>Sort:</span>
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="newest">Latest Published</option>
              <option value="views">Most Viewed</option>
              <option value="popular">Most Liked</option>
            </select>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1 no-scrollbar">
          <button
            onClick={() => {
              setSelectedCategory('all');
              setSelectedTag(null);
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
              selectedCategory === 'all'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All Categories ({articles.length})
          </button>

          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setSelectedCategory(cat.slug);
                setSelectedTag(null);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                selectedCategory === cat.slug
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Active Tag Filter Pill */}
        {selectedTag && (
          <div className="flex items-center gap-2 pt-2 border-t border-slate-100 text-xs">
            <span className="text-slate-500">Filtered by tag:</span>
            <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 font-bold px-2.5 py-1 rounded-md">
              <Tag className="w-3 h-3" />
              {selectedTag}
              <button onClick={() => setSelectedTag(null)} className="hover:text-rose-600 ml-1">
                <X className="w-3 h-3" />
              </button>
            </span>
          </div>
        )}
      </div>

      {/* Articles Grid */}
      {filteredArticles.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-4">
          <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
            <Search className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-800">No articles matched your filter</h3>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
            Try adjusting your search keywords, clearing your active tag, or browsing other categories.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
              setSelectedTag(null);
            }}
            className="px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredArticles.map((article) => (
            <ArticleCard
              key={article.id}
              article={article}
              onNavigate={onNavigate}
              onShare={(art) => setShareArticle(art)}
            />
          ))}
        </div>
      )}

      {/* Popular Tags Cloud */}
      <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3 flex items-center gap-1.5">
          <Tag className="w-3.5 h-3.5 text-blue-600" />
          <span>Popular Search Tags</span>
        </h4>
        <div className="flex flex-wrap gap-2">
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                selectedTag === tag
                  ? 'bg-blue-600 text-white font-bold'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-blue-300'
              }`}
            >
              #{tag}
            </button>
          ))}
        </div>
      </div>

      {/* Social Share Modal */}
      {shareArticle && (
        <SocialShareModal
          article={shareArticle}
          isOpen={!!shareArticle}
          onClose={() => setShareArticle(null)}
        />
      )}
    </div>
  );
};
