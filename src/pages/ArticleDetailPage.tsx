import React, { useEffect, useState } from 'react';
import { useAdmin } from '../context/AdminContext';
import { useToast } from '../context/ToastContext';
import { PageRoute, Article } from '../types';
import { SEOHead } from '../components/common/SEOHead';
import { SocialShareModal } from '../components/common/SocialShareModal';
import { ArticleCard } from '../components/common/ArticleCard';
import { BookOrderModal } from '../components/services/BookOrderModal';
import { ArticleCommentsSection } from '../components/common/ArticleCommentsSection';
import { EditorialArticleImage } from '../components/common/EditorialArticleImage';
import { ArticleContentRenderer } from '../components/common/ArticleContentRenderer';
import { getRelevantArticleImage } from '../lib/relevantImages';
import { stripMarkdown } from '../lib/editorialContent';
import { 
  Clock, 
  Eye, 
  ThumbsUp, 
  Bookmark, 
  Share2, 
  ArrowLeft, 
  Calendar, 
  User, 
  CheckCircle, 
  PhoneCall, 
  Sparkles, 
  Tag,
  ShieldCheck
} from 'lucide-react';

interface ArticleDetailPageProps {
  slug: string;
  onNavigate: (page: PageRoute, params?: Record<string, string>) => void;
}

export const ArticleDetailPage: React.FC<ArticleDetailPageProps> = ({ slug, onNavigate }) => {
  const {
    articles,
    incrementArticleViews,
    toggleArticleLike,
    toggleBookmark,
    isBookmarked,
    services,
  } = useAdmin();
  const { showToast } = useToast();

  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<any>(null);

  const article = articles.find((a) => a.slug === slug);

  // Increment view count on mount
  useEffect(() => {
    if (article) {
      incrementArticleViews(article.id);
      window.scrollTo(0, 0);
    }
  }, [article?.id]);

  if (!article) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-800 font-heading">Article Not Found</h2>
        <p className="text-slate-500 text-sm">
          The educational guide you are looking for might have been moved or updated.
        </p>
        <button
          onClick={() => onNavigate('blog')}
          className="px-6 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold"
        >
          Return to Blog Directory
        </button>
      </div>
    );
  }

  const bookmarked = isBookmarked(article.id);
  const displayCoverImage = getRelevantArticleImage(article);
  const relatedArticles = articles
    .filter((a) => a.id !== article.id && a.categorySlug === article.categorySlug)
    .slice(0, 3);

  const formattedDate = new Date(article.publishedAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const handleLike = () => {
    toggleArticleLike(article.id);
    showToast('Thank you for rating this guide!');
  };

  const handleBookmark = () => {
    toggleBookmark(article.id);
    showToast(
      bookmarked ? 'Removed from saved guides' : 'Saved to your offline bookmarks!',
      'info'
    );
  };

  return (
    <div id="article-detail-page" className="pb-20">
      <SEOHead
        title={article.title}
        description={article.excerpt}
        category={article.category}
        keywords={article.tags}
        ogImage={displayCoverImage}
      />

      {/* Top Editorial Hero Area — REAL PHOTO → BLENDED BACKGROUND → DARK GRADIENT → HEADLINE */}
      <div className="bg-slate-950 text-white border-b border-slate-800/80 relative overflow-hidden">
        {/* Navigation & Status Header */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-4 flex flex-wrap items-center justify-between gap-3 relative z-30">
          <button
            onClick={() => onNavigate('blog')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/60 text-xs font-semibold text-blue-300 hover:text-white transition-all shadow-xs cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Updates</span>
          </button>

          <div className="flex items-center gap-2">
            {article.breaking ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600 text-white text-[10px] sm:text-[11px] font-black uppercase tracking-wider shadow-lg shadow-red-950/60 border border-red-400/30">
                <span className="w-2 h-2 rounded-full bg-white animate-ping mr-0.5" />
                <span>LIVE / BREAKING</span>
              </span>
            ) : null}
            <span className="px-3 py-1 rounded-full bg-blue-600/90 text-white text-[10px] sm:text-[11px] font-bold uppercase tracking-wider border border-blue-400/30">
              {article.category}
            </span>
          </div>
        </div>

        {/* PROMINENT EDITORIAL IMAGE HERO WITH BLENDED BACKGROUND & GRADIENT FADE */}
        <div className="relative w-full max-w-5xl mx-auto px-0 sm:px-6">
          <div className="relative overflow-hidden sm:rounded-3xl border-y sm:border border-slate-800/80 bg-slate-950 aspect-[16/10] sm:aspect-[21/9] min-h-[260px] sm:min-h-[380px] max-h-[500px] shadow-2xl">
            <EditorialArticleImage
              article={article}
              variant="banner"
              priority={true}
              showEditorialBadges={false}
              className="w-full h-full"
            />
            {/* Smooth downward gradient fade: Real Photo -> Real Photo + Dark Gradient -> Dark Editorial Background */}
            <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent pointer-events-none z-20" />
          </div>
        </div>

        {/* HEADLINE & EDITORIAL METADATA (Emerging smoothly from dark editorial background) */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 pb-8 relative z-20">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-blue-400">
              <span className="uppercase tracking-widest text-[11px] text-amber-300">
                Official Advisory Bulletin
              </span>
              <span>•</span>
              <span className="text-slate-300">{article.category}</span>
              {article.isVerified !== false && (
                <>
                  <span>•</span>
                  <span className="text-emerald-400 inline-flex items-center gap-1 font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" /> Gifted Verified Desk
                  </span>
                </>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight font-heading leading-tight text-white drop-shadow-md">
              {stripMarkdown(article.title)}
            </h1>

            {article.excerpt && (
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal pt-1 max-w-3xl">
                {stripMarkdown(article.excerpt)}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-slate-800/80 text-xs text-slate-300">
              <div className="flex items-center gap-3">
                <img
                  src={article.author.avatar}
                  alt={article.author.name}
                  className="w-11 h-11 rounded-full object-cover border-2 border-blue-500/40 shadow-sm"
                />
                <div>
                  <p className="font-bold text-white text-sm flex items-center gap-1.5">
                    <span>{article.author.name}</span>
                    <span className="px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 text-[10px] font-semibold border border-blue-400/20">
                      Admissions Lead
                    </span>
                  </p>
                  <p className="text-slate-400 text-[11px]">{article.author.role}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-slate-400 font-medium">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-blue-400" />
                  {formattedDate}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-blue-400" />
                  {article.readTimeMinutes} min read
                </span>
                <span className="flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-blue-400" />
                  {article.viewsCount} views
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid lg:grid-cols-12 gap-10">
          {/* Main Article Body (8 cols) */}
          <main className="lg:col-span-8 space-y-8">
            {/* Action Bar */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between gap-4 shadow-xs">
              <div className="flex items-center gap-2">
                <button
                  id="btn-like-article"
                  onClick={handleLike}
                  className="flex items-center gap-1.5 px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                >
                  <ThumbsUp className="w-4 h-4" />
                  <span>Helpful ({article.likesCount})</span>
                </button>

                <button
                  id="btn-bookmark-article"
                  onClick={handleBookmark}
                  className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl transition-colors cursor-pointer ${
                    bookmarked
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  <Bookmark className={`w-4 h-4 ${bookmarked ? 'fill-current' : ''}`} />
                  <span>{bookmarked ? 'Saved' : 'Save Guide'}</span>
                </button>
              </div>

              <button
                id="btn-share-article"
                onClick={() => setShareModalOpen(true)}
                className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-colors shadow-sm cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>Share</span>
              </button>
            </div>

            {/* Rendered Rich Content with Authentic Typographic Hierarchy */}
            <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-xs">
              <ArticleContentRenderer content={article.content} />

              {/* Verified Editorial Notice Box */}
              <div className="mt-8 p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 leading-relaxed flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-800 mb-0.5">Gifted Educational Consultants Verification Notice</p>
                  <p className="text-slate-600 font-normal">
                    This publication has been verified by the Gifted Educational admissions advisory desk. Requirements and procedures are aligned with official institutional guidelines. For personalized screening advice, contact our verified desk on WhatsApp (08134625695).
                  </p>
                </div>
              </div>

              {/* Tags Cloud */}
              <div className="mt-10 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-500 flex items-center gap-1 mr-2">
                  <Tag className="w-3.5 h-3.5" />
                  Tags:
                </span>
                {article.tags.map((t) => (
                  <span
                    key={t}
                    onClick={() => onNavigate('blog', { category: article.categorySlug })}
                    className="cursor-pointer px-3 py-1 bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 text-xs font-medium rounded-lg transition-colors"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            </div>

            {/* Author Profile Box */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-3xl p-6 sm:p-8 border border-blue-100 flex flex-col sm:flex-row items-center sm:items-start gap-5">
              <img
                src={article.author.avatar}
                alt={article.author.name}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-white shadow-md shrink-0"
              />
              <div className="text-center sm:text-left space-y-1">
                <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider">
                  Written by Verified Consultant
                </span>
                <h4 className="text-lg font-bold text-slate-900 font-heading">
                  {article.author.name}
                </h4>
                <p className="text-xs text-slate-500 font-semibold">{article.author.role}</p>
                <p className="text-xs text-slate-600 leading-relaxed pt-1">
                  {article.author.bio ||
                    'Senior Educational Strategist at Gifted Educational Consultants with deep domain expertise in Nigerian university admissions, JAMB policy, and postgraduate scholarship opportunities.'}
                </p>
              </div>
            </div>

            {/* Comments Section */}
            <ArticleCommentsSection
              articleId={article.id}
              articleTitle={article.title}
            />
          </main>

          {/* Sidebar CTA & Related (4 cols) */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Consultation Hotline Card */}
            <div className="bg-gradient-to-br from-slate-900 to-blue-950 text-white rounded-3xl p-6 border border-blue-800/40 shadow-xl space-y-4">
              <span className="text-[11px] font-bold text-blue-300 uppercase tracking-wider block">
                Official Support Desk
              </span>
              <h3 className="text-lg font-bold font-heading">
                Need Help with UNILORIN, UNILAG or JAMB CAPS?
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Connect with our certified admissions desk for error-free screening registration, O’Level upload verification, and past questions PDF.
              </p>

              <button
                onClick={() => {
                  setSelectedService(services[0]);
                }}
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30"
              >
                <PhoneCall className="w-4 h-4" />
                <span>Book Direct Service</span>
              </button>
            </div>

            {/* Related Articles in Same Category */}
            {relatedArticles.length > 0 && (
              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
                <h4 className="text-sm font-bold text-slate-900 font-heading">
                  More in {article.category}
                </h4>
                <div className="space-y-3">
                  {relatedArticles.map((rel) => (
                    <ArticleCard
                      key={rel.id}
                      article={rel}
                      onNavigate={onNavigate}
                      variant="compact"
                    />
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>

      {/* Share Modal */}
      <SocialShareModal
        article={article}
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
      />

      {/* Book Order Modal */}
      <BookOrderModal
        service={selectedService}
        isOpen={!!selectedService}
        onClose={() => setSelectedService(null)}
      />
    </div>
  );
};
