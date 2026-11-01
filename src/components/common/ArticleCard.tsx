import React, { useMemo } from 'react';
import { Article, PageRoute } from '../../types';
import { useAdmin } from '../../context/AdminContext';
import { useToast } from '../../context/ToastContext';
import { EditorialArticleImage } from './EditorialArticleImage';
import { stripMarkdown } from '../../lib/editorialContent';
import { 
  Clock, 
  Eye, 
  Bookmark, 
  Share2, 
  Flame, 
  ArrowRight,
  Heart,
  MessageSquare
} from 'lucide-react';

interface ArticleCardProps {
  article: Article;
  onNavigate: (page: PageRoute, params?: Record<string, string>) => void;
  variant?: 'featured' | 'standard' | 'compact' | 'horizontal';
  onShare?: (article: Article) => void;
}

export const ArticleCard: React.FC<ArticleCardProps> = React.memo(({
  article,
  onNavigate,
  variant = 'standard',
  onShare,
}) => {
  const { isBookmarked, toggleBookmark, toggleArticleLike, isArticleLiked, getArticleApprovedCommentsCount } = useAdmin();
  const { showToast } = useToast();
  
  const bookmarked = isBookmarked(article.id);
  const liked = isArticleLiked ? isArticleLiked(article.id) : false;
  const commentCount = getArticleApprovedCommentsCount ? getArticleApprovedCommentsCount(article.id) : 0;

  const cleanTitle = useMemo(() => stripMarkdown(article.title), [article.title]);
  const cleanExcerpt = useMemo(() => stripMarkdown(article.excerpt), [article.excerpt]);

  const handleBookmarkClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleBookmark(article.id);
    showToast(
      bookmarked ? 'Removed from saved articles' : 'Saved to your reading list!',
      'info'
    );
  };

  const handleLikeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleArticleLike(article.id);
    showToast(liked ? 'Unliked update' : '❤️ Liked this educational update!');
  };

  const handleCommentClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onNavigate('article', { slug: article.slug });
    setTimeout(() => {
      const commentSection = document.getElementById('comments-section');
      if (commentSection) {
        commentSection.scrollIntoView({ behavior: 'smooth' });
      }
    }, 150);
  };

  const handleShareClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const currentUrl = `${window.location.origin}/#article-${article.slug}`;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: article.title,
          text: article.excerpt,
          url: currentUrl,
        });
        showToast('Thanks for sharing!');
        return;
      } catch (err: any) {
        if (err.name !== 'AbortError' && onShare) {
          onShare(article);
        }
        return;
      }
    }
    if (onShare) {
      onShare(article);
    } else {
      navigator.clipboard.writeText(currentUrl);
      showToast('Article link copied to clipboard!');
    }
  };

  const handleReadMore = (e: React.MouseEvent) => {
    e.stopPropagation();
    onNavigate('article', { slug: article.slug });
  };

  const formattedDate = new Date(article.publishedAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  if (variant === 'compact') {
    return (
      <article
        id={`article-card-${article.id}`}
        onClick={() => onNavigate('article', { slug: article.slug })}
        className="group flex items-start gap-3.5 p-3.5 rounded-2xl hover:bg-white hover:shadow-sm border border-transparent hover:border-slate-200 transition-all cursor-pointer bg-slate-50/50 touch-manipulation active:scale-[0.99]"
      >
        <EditorialArticleImage
          article={article}
          variant="compact"
          className="w-20 h-20 rounded-xl"
        />
        <div className="flex-1 min-w-0 flex flex-col justify-between h-20">
          <div>
            <div className="flex items-center gap-2 text-[11px] text-slate-500 mb-1">
              <span className="font-semibold text-blue-600 truncate">{article.category}</span>
              <span>•</span>
              <span>{article.readTimeMinutes} min</span>
            </div>
            <h4 className="text-xs sm:text-sm font-bold text-slate-900 line-clamp-2 group-hover:text-blue-600 transition-colors leading-snug">
              {cleanTitle}
            </h4>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleLikeClick}
                className={`flex items-center gap-1 hover:text-rose-600 transition-all cursor-pointer touch-manipulation active:scale-90 ${
                  liked ? 'text-rose-600 font-bold' : ''
                }`}
                title="Like"
              >
                <Heart className={`w-3 h-3 ${liked ? 'fill-current text-rose-600' : ''}`} />
                <span>{article.likesCount}</span>
              </button>

              <button
                type="button"
                onClick={handleCommentClick}
                className="flex items-center gap-1 hover:text-blue-600 transition-all cursor-pointer touch-manipulation active:scale-90"
                title="Comments"
              >
                <MessageSquare className="w-3 h-3" />
                <span>{commentCount}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleShareClick}
              className="hover:text-slate-700 p-1 transition-all cursor-pointer touch-manipulation active:scale-90"
              title="Share"
            >
              <Share2 className="w-3 h-3" />
            </button>
          </div>
        </div>
      </article>
    );
  }

  if (variant === 'featured') {
    return (
      <article
        id={`article-featured-${article.id}`}
        onClick={() => onNavigate('article', { slug: article.slug })}
        className="group relative bg-white rounded-3xl overflow-hidden shadow-md hover:shadow-xl border border-slate-100 transition-all duration-300 grid md:grid-cols-12 cursor-pointer touch-manipulation"
      >
        <div className="md:col-span-7 relative h-64 md:h-full min-h-[320px] overflow-hidden bg-slate-950">
          <EditorialArticleImage
            article={article}
            variant="featured"
            className="w-full h-full min-h-[320px]"
          />
        </div>

        <div className="md:col-span-5 p-6 sm:p-8 flex flex-col justify-between bg-white">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100">
                {article.category}
              </span>
              <div className="flex items-center gap-1.5 text-slate-400">
                <button
                  type="button"
                  onClick={handleBookmarkClick}
                  className={`p-1.5 rounded-lg hover:bg-slate-100 transition-all cursor-pointer touch-manipulation active:scale-90 ${
                    bookmarked ? 'text-blue-600' : 'text-slate-400'
                  }`}
                  aria-label="Bookmark article"
                >
                  <Bookmark className={`w-4 h-4 ${bookmarked ? 'fill-current' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={handleShareClick}
                  className="p-1.5 rounded-lg hover:bg-slate-100 transition-all text-slate-400 hover:text-slate-700 cursor-pointer touch-manipulation active:scale-90"
                  aria-label="Share article"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-3 leading-snug font-heading">
              {cleanTitle}
            </h3>

            <p className="mt-3 text-slate-600 text-sm line-clamp-3 leading-relaxed">
              {cleanExcerpt}
            </p>
          </div>

          <div className="pt-6 mt-6 border-t border-slate-100 space-y-4">
            {/* Author info & Read time */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img
                  src={article.author.avatar}
                  alt={article.author.name}
                  className="w-8 h-8 rounded-full object-cover border border-slate-200"
                />
                <div>
                  <p className="text-xs font-bold text-slate-900">{article.author.name}</p>
                  <p className="text-[11px] text-slate-500">{formattedDate}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs text-slate-500 font-medium">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {article.readTimeMinutes} min
                </span>
                <span className="flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" />
                  {article.viewsCount.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Interaction Bar & Read More */}
            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleLikeClick}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer touch-manipulation active:scale-95 ${
                    liked 
                      ? 'bg-rose-50 text-rose-600 border border-rose-200' 
                      : 'bg-slate-50 hover:bg-rose-50 text-slate-600 hover:text-rose-600'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-current text-rose-600' : ''}`} />
                  <span>{article.likesCount}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCommentClick}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-blue-50 text-slate-600 hover:text-blue-600 rounded-xl text-xs font-semibold transition-all cursor-pointer touch-manipulation active:scale-95"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>{commentCount}</span>
                </button>

                <button
                  type="button"
                  onClick={handleShareClick}
                  className="p-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-900 rounded-xl transition-all cursor-pointer touch-manipulation active:scale-90"
                  title="Share"
                >
                  <Share2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleReadMore}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer touch-manipulation"
              >
                <span>Read More</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  // Standard Card
  return (
    <article
      id={`article-card-${article.id}`}
      onClick={() => onNavigate('article', { slug: article.slug })}
      className="group bg-white rounded-2xl overflow-hidden shadow-xs hover:shadow-xl border border-slate-200/80 hover:border-blue-200 transition-all duration-300 flex flex-col cursor-pointer touch-manipulation"
    >
      <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-slate-950">
        <EditorialArticleImage
          article={article}
          variant="standard"
          className="w-full h-full"
          showEditorialBadges={true}
        />

        <div className="absolute top-3 right-3 z-30 flex items-center gap-1.5 bg-slate-900/80 backdrop-blur-xs px-1.5 py-1 rounded-lg border border-white/10 shadow-xs">
          <button
            type="button"
            onClick={handleBookmarkClick}
            className={`p-1 rounded hover:bg-white/15 transition-all cursor-pointer touch-manipulation active:scale-90 ${
              bookmarked ? 'text-blue-400' : 'text-slate-300'
            }`}
            aria-label="Save for later"
          >
            <Bookmark className={`w-3.5 h-3.5 ${bookmarked ? 'fill-current' : ''}`} />
          </button>
          <button
            type="button"
            onClick={handleShareClick}
            className="p-1 rounded hover:bg-white/15 text-slate-300 hover:text-white transition-all cursor-pointer touch-manipulation active:scale-90"
            aria-label="Share article"
          >
            <Share2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
            <span>{formattedDate}</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {article.readTimeMinutes}m read
            </span>
          </div>

          <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug font-heading">
            {cleanTitle}
          </h3>

          <p className="mt-2 text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
            {cleanExcerpt}
          </p>
        </div>

        <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleLikeClick}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer touch-manipulation active:scale-95 ${
                liked 
                  ? 'bg-rose-50 text-rose-600' 
                  : 'text-slate-500 hover:bg-rose-50 hover:text-rose-600'
              }`}
              title="Like"
            >
              <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-current text-rose-600' : ''}`} />
              <span>{article.likesCount}</span>
            </button>

            <button
              type="button"
              onClick={handleCommentClick}
              className="flex items-center gap-1 px-2.5 py-1 text-slate-500 hover:bg-blue-50 hover:text-blue-600 rounded-lg text-xs font-semibold transition-all cursor-pointer touch-manipulation active:scale-95"
              title="Comments"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{commentCount}</span>
            </button>

            <button
              type="button"
              onClick={handleShareClick}
              className="p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900 rounded-lg transition-all cursor-pointer touch-manipulation active:scale-90"
              title="Share"
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleReadMore}
            className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 group-hover:translate-x-0.5 transition-all cursor-pointer touch-manipulation active:scale-95"
          >
            <span>Read More</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
});

