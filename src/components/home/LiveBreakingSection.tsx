import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Article, PageRoute } from '../../types';
import { EditorialArticleImage } from '../common/EditorialArticleImage';
import { stripMarkdown } from '../../lib/editorialContent';
import { 
  Radio, 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  BookOpen, 
  ArrowRight, 
  Share2, 
  ShieldCheck, 
  Pause, 
  Play, 
  Sparkles,
  ExternalLink,
  MessageCircle
} from 'lucide-react';
import { getWhatsAppUrl } from '../../lib/whatsapp';

interface LiveBreakingSectionProps {
  articles: Article[];
  onNavigate: (page: PageRoute, params?: Record<string, string>) => void;
  onShare: (article: Article) => void;
}

export const LiveBreakingSection: React.FC<LiveBreakingSectionProps> = React.memo(({
  articles,
  onNavigate,
  onShare,
}) => {
  // Filter for breaking or prioritize recent articles
  const displayArticles = useMemo(() => {
    const breakingList = articles.filter((a) => a.breaking);
    return breakingList.length > 0 ? breakingList : articles.slice(0, 4);
  }, [articles]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  // Auto-slide effect every 6 seconds if not hovered or paused
  useEffect(() => {
    if (!isAutoPlaying || isHovered || displayArticles.length <= 1) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % displayArticles.length);
    }, 6500);

    return () => clearInterval(timer);
  }, [isAutoPlaying, isHovered, displayArticles.length]);

  if (!displayArticles || displayArticles.length === 0) {
    return null;
  }

  const activeArticle = displayArticles[currentIndex] || displayArticles[0];

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % displayArticles.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + displayArticles.length) % displayArticles.length);
  };

  // Touch Swipe Handlers for Mobile Browsers
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;

    if (diff > 45) {
      // Swiped left -> next
      handleNext();
    } else if (diff < -45) {
      // Swiped right -> prev
      handlePrev();
    }
    setTouchStartX(null);
  };

  const formattedDate = new Date(activeArticle.publishedAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const handleConsultWhatsApp = (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = getWhatsAppUrl(
      '08134625695',
      `Hello Gifted Educational Consultants, I am inquiring regarding the live alert: "${activeArticle.title}". Please guide me.`
    );
    window.open(url, '_blank');
  };

  return (
    <section 
      id="live-breaking-updates-section" 
      className="relative z-20"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Outer Container with Premium Dark Broadcast Styling */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 border-2 border-red-500/30 shadow-2xl shadow-red-950/30">
        {/* Subtle Ambient Red Light Accent */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-red-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top Header Broadcast Ticker Bar */}
        <div className="px-5 sm:px-8 py-3.5 bg-slate-950/80 border-b border-red-500/20 backdrop-blur-md flex flex-wrap items-center justify-between gap-3">
          {/* Left: 🔴 Noticeable Animated LIVE Indicator */}
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center">
              <span className="animate-ping absolute inline-flex h-4 w-4 rounded-full bg-red-500 opacity-80" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-600 shadow-md shadow-red-500" />
            </div>

            <div className="flex items-center gap-2">
              <span className="bg-red-600 text-white text-[11px] sm:text-xs font-black tracking-wider uppercase px-2.5 py-0.5 rounded-full shadow-xs flex items-center gap-1">
                <Radio className="w-3.5 h-3.5 animate-pulse" />
                <span>LIVE / BREAKING</span>
              </span>
              <span className="hidden md:inline-block text-xs font-bold text-slate-300">
                Official Screening &amp; University Bulletins
              </span>
            </div>
          </div>

          {/* Right: Bulletin Counter & Navigation Controls */}
          <div className="flex items-center gap-2.5 sm:gap-3 text-xs">
            {/* Feed Counter */}
            <span className="text-[11px] sm:text-xs font-semibold px-2.5 py-1 rounded-lg bg-white/10 text-slate-300 border border-white/10">
              Bulletin <strong className="text-white font-bold">{currentIndex + 1}</strong> of {displayArticles.length}
            </span>

            {/* Autoplay Toggle */}
            <button
              onClick={() => setIsAutoPlaying(!isAutoPlaying)}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white transition-colors border border-white/10"
              title={isAutoPlaying ? 'Pause auto-sliding' : 'Resume auto-sliding'}
              aria-label="Toggle auto-slide"
            >
              {isAutoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>

            {/* Previous / Next Arrow Buttons */}
            <div className="flex items-center gap-1">
              <button
                onClick={handlePrev}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-red-600 text-white transition-all border border-white/10 active:scale-90"
                aria-label="Previous alert"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleNext}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-red-600 text-white transition-all border border-white/10 active:scale-90"
                aria-label="Next alert"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Main Content Area — No wasted space, headline is the visual focus! */}
        <div className="p-5 sm:p-7 lg:p-9">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Left: Authentic Branded Editorial Image (5 cols) */}
            <div 
              onClick={() => onNavigate('article', { slug: activeArticle.slug })}
              className="lg:col-span-5 relative group cursor-pointer overflow-hidden rounded-2xl border border-white/15 bg-slate-900 shadow-xl aspect-[16/10] sm:aspect-[16/9] lg:aspect-[4/3] max-h-[340px]"
            >
              <EditorialArticleImage
                article={activeArticle}
                variant="breaking"
                priority={true}
                className="w-full h-full"
              />

              {/* Hover Prompt */}
              <div className="absolute bottom-3 right-3 z-30 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <span className="px-3 py-1 bg-white text-slate-900 rounded-lg text-xs font-bold shadow-lg flex items-center gap-1">
                  <span>View Bulletin</span>
                  <ExternalLink className="w-3 h-3" />
                </span>
              </div>
            </div>

            {/* Right: Headline & Key Details (7 cols) — Headline is the visual focus! */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
              {/* Category & Date Metadata */}
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-300">
                <span className="px-2.5 py-0.5 rounded-full bg-red-500/20 text-red-300 font-bold border border-red-500/30 text-[11px]">
                  Priority Broadcast
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 text-slate-400">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  <span>{formattedDate}</span>
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 text-slate-400">
                  <BookOpen className="w-3.5 h-3.5 text-blue-400" />
                  <span>{activeArticle.readTimeMinutes} min read</span>
                </span>
              </div>

              {/* Major Headline — The Central Focus */}
              <h2
                onClick={() => onNavigate('article', { slug: activeArticle.slug })}
                className="text-xl sm:text-2xl lg:text-3xl font-black text-white font-heading leading-tight tracking-tight hover:text-red-400 transition-colors cursor-pointer"
              >
                {stripMarkdown(activeArticle.title)}
              </h2>

              {/* Concise Description */}
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-3">
                {stripMarkdown(activeArticle.excerpt) || 'Official educational memo released for candidates. Review required documentation and verified action items immediately.'}
              </p>

              {/* Key Bulletins / Tags preview */}
              {activeArticle.tags && activeArticle.tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {activeArticle.tags.slice(0, 4).map((tag: string, idx: number) => (
                    <span 
                      key={idx}
                      className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[11px] text-slate-300 font-medium"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Action Buttons Row */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => onNavigate('article', { slug: activeArticle.slug })}
                  className="px-6 py-2.5 sm:py-3 bg-red-600 hover:bg-red-500 active:scale-95 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-red-600/40 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <span>Read Full Bulletin</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => onShare(activeArticle)}
                  className="px-4 py-2.5 sm:py-3 bg-white/10 hover:bg-white/20 active:scale-95 text-white font-semibold text-xs sm:text-sm rounded-xl border border-white/15 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Share2 className="w-4 h-4 text-blue-300" />
                  <span>Share</span>
                </button>

                <button
                  onClick={handleConsultWhatsApp}
                  className="px-4 py-2.5 sm:py-3 bg-emerald-600/30 hover:bg-emerald-600/40 active:scale-95 text-emerald-300 font-semibold text-xs sm:text-sm rounded-xl border border-emerald-500/30 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-400" />
                  <span className="hidden sm:inline">Advisory Desk</span>
                  <span className="sm:hidden">Consult</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Multi-Alert Thumbnail Strip (Quick Switcher) */}
        {displayArticles.length > 1 && (
          <div className="px-5 sm:px-8 py-3 bg-slate-950/90 border-t border-white/10 flex items-center gap-3 overflow-x-auto no-scrollbar">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>All Alerts:</span>
            </span>

            <div className="flex items-center gap-2.5 flex-1 min-w-0">
              {displayArticles.map((art: Article, idx: number) => {
                const isSelected = idx === currentIndex;
                return (
                  <button
                    key={art.id}
                    onClick={() => setCurrentIndex(idx)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-left text-xs transition-all shrink-0 max-w-[220px] sm:max-w-[280px] border cursor-pointer ${
                      isSelected
                        ? 'bg-red-600/20 border-red-500/60 text-white shadow-sm'
                        : 'bg-white/5 border-white/5 text-slate-400 hover:text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <EditorialArticleImage
                      article={art}
                      variant="compact"
                      className="w-7 h-7 rounded-md shrink-0 border border-white/10"
                      showEditorialBadges={false}
                    />
                    <span className="truncate font-medium text-[11px] sm:text-xs">
                      {art.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
});
