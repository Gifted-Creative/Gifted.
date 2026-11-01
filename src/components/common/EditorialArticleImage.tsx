import React, { useState } from 'react';
import { Article } from '../../types';
import { 
  Radio, 
  ShieldCheck, 
  GraduationCap, 
  Sparkles, 
  FileText 
} from 'lucide-react';
import { 
  UnilorinEmblem, 
  JambEmblem, 
  NelfundEmblem, 
  WaecEmblem, 
  ScholarshipEmblem, 
  GiftedOfficialEmblem,
  getInstitutionEmblem,
  InstitutionTopic 
} from './InstitutionalEmblems';
import { stripMarkdown } from '../../lib/editorialContent';

export interface EditorialArticleImageProps {
  article: Partial<Article> & {
    id?: string;
    title?: string;
    category?: string;
    breaking?: boolean;
    coverImage?: string;
    isVerified?: boolean;
    tags?: string[];
    focalPosition?: 'center' | 'top' | 'bottom';
    fitMode?: 'cover' | 'contain' | 'auto';
  };
  variant?: 'breaking' | 'featured' | 'standard' | 'compact' | 'banner' | 'preview';
  focalPosition?: 'center' | 'top' | 'bottom';
  fitMode?: 'cover' | 'contain' | 'auto';
  showHeadline?: boolean;
  headline?: string;
  aspectRatio?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  showEditorialBadges?: boolean;
  disableHoverZoom?: boolean;
  onClick?: () => void;
}

/**
 * Detects institution / topic from article text to pick the authentic emblem & theme.
 */
export const detectArticleTopic = (
  title: string = '', 
  category: string = '', 
  tags: string[] = []
): InstitutionTopic => {
  const text = `${title} ${category} ${tags.join(' ')}`.toLowerCase();

  if (text.includes('unilorin') || text.includes('ilorin') || text.includes('better by far')) {
    return 'unilorin';
  }
  if (text.includes('jamb') || text.includes('caps') || text.includes('utme') || text.includes('cbt') || text.includes('efacility')) {
    return 'jamb';
  }
  if (text.includes('nelfund') || text.includes('nans') || text.includes('upkeep') || text.includes('loan') || text.includes('stipend')) {
    return 'nelfund';
  }
  if (text.includes('waec') || text.includes('neco') || text.includes('wassce') || text.includes('ssce') || text.includes('nabteb')) {
    return 'waec';
  }
  if (text.includes('scholarship') || text.includes('grant') || text.includes('bursary') || category.toLowerCase().includes('scholarship')) {
    return 'scholarship';
  }
  return 'gifted';
};

/**
 * Editorial theme definitions for pure SVG/CSS fallback graphics
 */
interface TopicTheme {
  primaryGradient: string;
  badgeBg: string;
  badgeText: string;
  accentBorder: string;
  institutionName: string;
  topicSubtitle: string;
  emblem: React.ReactNode;
}

const getTopicTheme = (topic: InstitutionTopic, customTitle?: string): TopicTheme => {
  switch (topic) {
    case 'unilorin':
      return {
        primaryGradient: 'from-blue-950 via-slate-900 to-indigo-950',
        badgeBg: 'bg-blue-600',
        badgeText: 'text-blue-100',
        accentBorder: 'border-blue-400/40',
        institutionName: 'UNIVERSITY OF ILORIN',
        topicSubtitle: 'Official Screening & Resumption Bulletin',
        emblem: <UnilorinEmblem className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 drop-shadow-lg" />
      };
    case 'jamb':
      return {
        primaryGradient: 'from-emerald-950 via-slate-900 to-teal-950',
        badgeBg: 'bg-emerald-600',
        badgeText: 'text-emerald-100',
        accentBorder: 'border-emerald-400/40',
        institutionName: 'JOINT ADMISSIONS AND MATRICULATION BOARD',
        topicSubtitle: 'Central Admissions Processing System (CAPS)',
        emblem: <JambEmblem className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 drop-shadow-lg" />
      };
    case 'nelfund':
      return {
        primaryGradient: 'from-slate-950 via-emerald-950 to-slate-900',
        badgeBg: 'bg-teal-600',
        badgeText: 'text-teal-100',
        accentBorder: 'border-teal-400/40',
        institutionName: 'NIGERIAN EDUCATION LOAN FUND',
        topicSubtitle: 'Federal Student Upkeep & Loan Portal',
        emblem: <NelfundEmblem className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 drop-shadow-lg" />
      };
    case 'waec':
      return {
        primaryGradient: 'from-blue-950 via-indigo-950 to-slate-900',
        badgeBg: 'bg-indigo-600',
        badgeText: 'text-indigo-100',
        accentBorder: 'border-amber-400/40',
        institutionName: 'WEST AFRICAN EXAMINATIONS COUNCIL',
        topicSubtitle: 'WASSCE & SSCE Verified Guidelines',
        emblem: <WaecEmblem className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 drop-shadow-lg" />
      };
    case 'scholarship':
      return {
        primaryGradient: 'from-purple-950 via-slate-900 to-indigo-950',
        badgeBg: 'bg-purple-600',
        badgeText: 'text-purple-100',
        accentBorder: 'border-purple-400/40',
        institutionName: 'NATIONAL MERIT SCHOLARSHIP PORTAL',
        topicSubtitle: 'Undergraduate Grants & Bursary Board',
        emblem: <ScholarshipEmblem className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 drop-shadow-lg" />
      };
    case 'gifted':
    default:
      return {
        primaryGradient: 'from-slate-950 via-blue-950 to-slate-900',
        badgeBg: 'bg-blue-600',
        badgeText: 'text-blue-100',
        accentBorder: 'border-blue-400/40',
        institutionName: 'GIFTED EDUCATIONAL CONSULTANTS',
        topicSubtitle: 'Verified National Admissions Advisory',
        emblem: <GiftedOfficialEmblem className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 drop-shadow-lg" />
      };
  }
};

/**
 * GiftedEditorialImage (also exported as EditorialArticleImage)
 * 
 * CORE IDEA:
 * REAL IMAGE → EDITORIAL COMPOSITION → GIFTED BRANDING
 * 
 * Visual Architecture:
 * 1. PROMINENT HERO: The uploaded real photograph/flyer occupies substantial space without tiny insets.
 * 2. BLENDED BACKGROUND EFFECT: Same image enlarged, substantially blurred, darkened, and blended with brand colors.
 * 3. SHARP FOREGROUND: High-quality rendering with intelligent focal alignment (center/top/bottom).
 * 4. GRADIENT FADE: Smooth downward gradient fade transitioning the image naturally into the card or article.
 * 5. LIVE / BREAKING BADGE: Distinctive live pulse badge for urgent broadcasts.
 * 6. GIFTED BRANDING: Discreet publisher watermark & verified notice.
 * 7. OPTIONAL HEADLINE: Visually integrated over the lower gradient zone.
 */
export const EditorialArticleImage: React.FC<EditorialArticleImageProps> = ({
  article,
  variant = 'standard',
  focalPosition,
  fitMode,
  showHeadline = false,
  headline,
  aspectRatio,
  className = '',
  imgClassName = '',
  priority = false,
  showEditorialBadges = true,
  disableHoverZoom = false,
  onClick,
}) => {
  const [imageError, setImageError] = useState(false);

  const title = headline || article.title || 'Educational Screening Update';
  const displayTitle = stripMarkdown(title);
  const category = article.category || 'Post-UTME & Admissions';
  const isBreaking = !!article.breaking;
  const isVerified = article.isVerified !== false;

  const topic = detectArticleTopic(title, category, article.tags || []);
  const theme = getTopicTheme(topic, title);

  // Effective focal position and fit mode (prop overrides article property, fallback to 'center' and 'auto')
  const effectiveFocal = focalPosition || article.focalPosition || 'center';
  const effectiveFit = fitMode || article.fitMode || 'auto';

  // Determine CSS class for focal point
  const focalClass = 
    effectiveFocal === 'top' ? 'object-top' :
    effectiveFocal === 'bottom' ? 'object-bottom' : 
    'object-center';

  // Determine CSS class for object fit
  const objectFitClass = effectiveFit === 'contain' ? 'object-contain' : 'object-cover';

  const rawCoverImage = article.coverImage?.trim();
  const hasValidCoverImage = 
    Boolean(rawCoverImage) && 
    !imageError && 
    !rawCoverImage?.startsWith('editorial://') &&
    rawCoverImage !== 'none' &&
    rawCoverImage !== 'editorial';

  // -------------------------------------------------------------
  // COMPACT VARIANT (Thumbnail for lists & sidebars e.g. 80x80px)
  // -------------------------------------------------------------
  if (variant === 'compact') {
    return (
      <div 
        onClick={onClick}
        className={`relative w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-slate-900 border border-slate-200/80 shadow-2xs select-none ${className}`}
      >
        {hasValidCoverImage ? (
          <>
            {/* Soft blurred background layer */}
            <img 
              src={rawCoverImage} 
              alt="" 
              className="absolute inset-0 w-full h-full object-cover blur-md scale-135 opacity-40 brightness-75" 
              aria-hidden="true" 
            />
            {/* Foreground real image */}
            <img
              src={rawCoverImage}
              alt={displayTitle}
              onError={() => setImageError(true)}
              className={`relative z-10 w-full h-full ${objectFitClass} ${focalClass} transition-transform duration-300 group-hover:scale-105`}
              loading={priority ? 'eager' : 'lazy'}
              decoding="async"
            />
          </>
        ) : (
          /* Compact Vector Emblem Graphic */
          <div className={`w-full h-full bg-gradient-to-br ${theme.primaryGradient} flex items-center justify-center p-2`}>
            {getInstitutionEmblem(topic, 'w-10 h-10')}
          </div>
        )}

        {isBreaking && (
          <span className="absolute top-1 left-1 z-20 w-2.5 h-2.5 rounded-full bg-red-500 shadow-sm animate-ping" />
        )}
      </div>
    );
  }

  // -------------------------------------------------------------
  // FULL / FEATURED / BREAKING / BANNER / PREVIEW VARIANTS
  // -------------------------------------------------------------
  return (
    <div 
      onClick={onClick}
      className={`relative overflow-hidden bg-slate-950 select-none group w-full h-full flex flex-col justify-between ${className}`}
    >
      {hasValidCoverImage ? (
        /* ========================================================= */
        /* SCENARIO A: AUTHENTIC REAL IMAGE + EDITORIAL PRESENTATION */
        /* ========================================================= */
        <div className="relative w-full h-full overflow-hidden flex-1 flex items-center justify-center">
          
          {/* 1. LAYER 1: Background Atmospheric Layer (Enlarged + Substantial Blur + Dark Brand Blend) */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
            <img
              src={rawCoverImage}
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover scale-140 blur-3xl opacity-50 brightness-40 contrast-125 saturate-150 transform transition-transform duration-1000 ease-out"
            />
            {/* Dark brand vignette gradient for seamless blending with Gifted palette */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-950/80" />
            <div className="absolute inset-0 bg-blue-950/30 mix-blend-color-dodge" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,#020617_100%)] opacity-80" />
          </div>

          {/* 2. LAYER 2: Foreground Real Image (Sharp Hero Photograph / Official Graphic) */}
          <div className="relative z-10 w-full h-full flex items-center justify-center overflow-hidden">
            <img
              src={rawCoverImage}
              alt={displayTitle}
              onError={() => setImageError(true)}
              className={`w-full h-full ${objectFitClass} ${focalClass} drop-shadow-[0_15px_30px_rgba(0,0,0,0.85)] transition-transform duration-700 ease-out ${
                disableHoverZoom ? '' : 'group-hover:scale-[1.02]'
              } ${imgClassName}`}
              loading={priority ? 'eager' : 'lazy'}
              decoding="async"
            />
          </div>

          {/* 3. LAYER 3: Smooth Downward Gradient Fade into Article/Card */}
          {/* Real Photo ↓ Real Photo + Dark Gradient ↓ Dark Editorial Background */}
          <div className="absolute inset-x-0 bottom-0 h-2/5 z-20 pointer-events-none bg-gradient-to-t from-slate-950 via-slate-950/70 to-transparent" />
          
          {/* Subtle top edge vignette to ground badges */}
          <div className="absolute inset-x-0 top-0 h-24 z-20 pointer-events-none bg-gradient-to-b from-slate-950/80 via-slate-950/20 to-transparent" />
        </div>
      ) : (
        /* ========================================================= */
        /* SCENARIO B: NO IMAGE = PROFESSIONAL NEWSROOM GRAPHIC      */
        /* (Authentic vector institutional emblem, 100% no fake AI)  */
        /* ========================================================= */
        <div className={`relative w-full h-full bg-gradient-to-br ${theme.primaryGradient} p-5 sm:p-7 flex flex-col justify-between overflow-hidden border border-white/10 flex-1`}>
          {/* Decorative Subtle Geometric Pattern */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:24px_24px] opacity-20 pointer-events-none" />
          <div className="absolute -top-16 -right-16 w-48 h-48 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />

          {/* Graphic Header: Institutional Seal & Category */}
          <div className="relative z-10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {theme.emblem}
              <div className="min-w-0">
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 block truncate">
                  {theme.institutionName}
                </span>
                <span className="text-[11px] text-slate-300 font-medium block truncate">
                  {theme.topicSubtitle}
                </span>
              </div>
            </div>
          </div>

          {/* Graphic Center: Prominent Official Editorial Headline */}
          <div className="relative z-10 py-4 my-auto">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-white/10 text-white/90 text-[10px] font-bold uppercase tracking-wider mb-2 border border-white/10">
              <FileText className="w-3 h-3 text-amber-300" />
              <span>Official Release Notice</span>
            </div>
            <h3 className="text-lg sm:text-xl lg:text-2xl font-black text-white font-heading leading-tight tracking-tight drop-shadow-md line-clamp-3">
              {displayTitle}
            </h3>
          </div>

          {/* Graphic Footer: Gifted Consultants Official Watermark */}
          <div className="relative z-10 pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-300">
            <div className="flex items-center gap-1.5 font-bold">
              <GraduationCap className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-white">Gifted Educational Consultants</span>
            </div>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider hidden sm:inline">
              Verified Source Notice
            </span>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* EDITORIAL BRANDING & STATUS OVERLAYS                      */}
      {/* ========================================================= */}
      {showEditorialBadges && (
        <>
          {/* Top Left: LIVE / BREAKING or Category Badge */}
          <div className="absolute top-3 left-3 z-30 flex flex-wrap items-center gap-2 pointer-events-none">
            {isBreaking ? (
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/95 text-white font-black text-[10px] sm:text-[11px] uppercase tracking-wider shadow-lg shadow-red-950/60 border border-red-400/40 backdrop-blur-md">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-80" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
                </span>
                <span>LIVE / BREAKING</span>
              </span>
            ) : null}
            
            <span className="px-2.5 py-1 rounded-full bg-slate-900/90 text-blue-300 font-extrabold text-[10px] sm:text-[11px] uppercase tracking-wider border border-blue-500/30 backdrop-blur-md shadow-xs">
              {category}
            </span>
          </div>

          {/* Top Right: Verified Source Badge */}
          {isVerified && (
            <div className="absolute top-3 right-3 z-30 pointer-events-none">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/85 text-emerald-400 font-bold text-[10px] sm:text-[11px] border border-emerald-500/40 backdrop-blur-md shadow-xs">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="hidden sm:inline">Gifted Verified</span>
                <span className="sm:hidden">Verified</span>
              </span>
            </div>
          )}

          {/* Bottom Right: Discreet Gifted Watermark Branding */}
          {!showHeadline && (
            <div className="absolute bottom-2.5 right-2.5 z-30 pointer-events-none">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950/85 border border-white/15 text-[9px] sm:text-[10px] text-slate-200 font-extrabold backdrop-blur-md shadow-md">
                <Sparkles className="w-3 h-3 text-amber-300" />
                <span>Gifted Educational Consultants</span>
              </div>
            </div>
          )}
        </>
      )}

      {/* ========================================================= */}
      {/* INTEGRATED HEADLINE OVERLAY (When showHeadline is true)   */}
      {/* ========================================================= */}
      {showHeadline && (
        <div className="relative z-30 px-5 pb-5 pt-8 -mt-16 bg-gradient-to-t from-slate-950 via-slate-950/90 to-transparent">
          <div className="space-y-2">
            <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-amber-300 block drop-shadow-xs">
              {category}
            </span>
            <h3 className="text-lg sm:text-xl lg:text-2xl font-black text-white font-heading leading-tight tracking-tight drop-shadow-md line-clamp-3">
              {displayTitle}
            </h3>
            <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-300 font-semibold">
              <div className="flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-amber-400" />
                <span>Gifted Educational Consultants · Verified Desk</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Re-export as GiftedEditorialImage for clean semantic usage
export const GiftedEditorialImage = EditorialArticleImage;
