import React, { useState, useMemo } from 'react';
import { useAdmin } from '../context/AdminContext';
import { PageRoute, Article } from '../types';
import { ArticleCard } from '../components/common/ArticleCard';
import { EducationalServicesSection } from '../components/services/EducationalServicesSection';
import { SocialShareModal } from '../components/common/SocialShareModal';
import { MorphingCardStack, CardData } from '../components/ui/morphing-card-stack';
import { LiveBreakingSection } from '../components/home/LiveBreakingSection';
import { getRelevantArticleImage } from '../lib/relevantImages';
import { getWhatsAppUrl } from '../lib/whatsapp';
import { 
  Sparkles, 
  ArrowRight, 
  GraduationCap, 
  BookOpen, 
  HelpCircle, 
  Flame,
  Search,
  MessageCircle,
  Radio,
  Users,
  UserPlus,
  ChevronRight,
  Layers,
  Award,
  AlertCircle,
  Play
} from 'lucide-react';

interface HomePageProps {
  onNavigate: (page: PageRoute, params?: Record<string, string>) => void;
  onOpenSearch: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, onOpenSearch }) => {
  const { articles, categories, questions, cutoffs, scholarships, stats, settings, currentUser } = useAdmin();
  const [selectedShareArticle, setSelectedShareArticle] = useState<Article | null>(null);

  const breakingArticles = useMemo(() => articles.filter((a) => a.breaking), [articles]);
  const breakingIds = useMemo(() => new Set(breakingArticles.map((a) => a.id)), [breakingArticles]);

  // Featured Spotlight Article must never duplicate the active breaking alert above it
  const featuredArticle = useMemo(() => {
    const nonBreakingFeatured = articles.find((a) => a.featured && !breakingIds.has(a.id));
    if (nonBreakingFeatured) return nonBreakingFeatured;

    const nonBreakingGeneral = articles.find((a) => !breakingIds.has(a.id));
    if (nonBreakingGeneral) return nonBreakingGeneral;

    return articles[1] || articles[0];
  }, [articles, breakingIds]);

  const regularArticles = useMemo(() => {
    return articles.filter((a) => a.id !== featuredArticle?.id);
  }, [articles, featuredArticle]);
  const trendingArticles = useMemo(() => [...articles].sort((a, b) => b.viewsCount - a.viewsCount).slice(0, 4), [articles]);
  const recentQuestions = useMemo(() => questions.slice(0, 3), [questions]);

  // Personalized greeting based on time of day
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const studentFirstName = useMemo(() => {
    if (!currentUser?.fullName) return currentUser?.username || '';
    return currentUser.fullName.split(' ')[0];
  }, [currentUser]);

  // Cards for Live / Breaking Updates
  const breakingCards: CardData[] = useMemo(() => {
    const list = breakingArticles.length > 0 ? breakingArticles : articles.slice(0, 4);
    return list.map((art) => ({
      id: art.slug,
      title: art.title,
      description: art.excerpt || 'Click to read verified admission screening bulletin and instructions.',
      icon: <Radio className="w-5 h-5 text-rose-500" />,
    }));
  }, [breakingArticles, articles]);

  // Cards for Featured Educational Updates
  const featuredUpdateCards: CardData[] = useMemo(() => {
    return articles.slice(0, 5).map((art) => ({
      id: art.slug,
      title: art.title,
      description: art.excerpt || 'Read the comprehensive educational guide and admission instructions.',
      image: getRelevantArticleImage(art),
      category: art.category,
      icon: <Sparkles className="w-5 h-5 text-blue-500" />,
    }));
  }, [articles]);

  const handleWhatsAppDesk = () => {
    const url = getWhatsAppUrl(settings.whatsappNumber || '08134625695', 'Hello Gifted Consultants! I would like to consult regarding university admissions and screening.');
    window.open(url, '_blank');
  };

  const handleArticleCardClick = (card: CardData) => {
    onNavigate('article', { slug: card.id });
  };

  return (
    <div id="home-page" className="min-h-screen pb-16 space-y-12 sm:space-y-16">
      {/* ========================================================= */}
      {/* 1. HERO SECTION — PREMIUM, SUBTLE, COMPLETELY STABLE     */}
      {/* ========================================================= */}
      <section className="bg-gradient-to-b from-blue-950 via-slate-900 to-indigo-950 text-white pt-10 sm:pt-14 pb-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden select-none">
        {/* Soft, lightweight ambient glow circles */}
        <div 
          className="absolute -top-32 right-1/4 w-[500px] h-[500px] bg-blue-500/15 rounded-full blur-[100px] pointer-events-none animate-pulse" 
          style={{ animationDuration: '9s' }} 
        />
        <div 
          className="absolute -bottom-32 left-1/4 w-[500px] h-[500px] bg-indigo-500/15 rounded-full blur-[100px] pointer-events-none animate-pulse" 
          style={{ animationDuration: '12s' }} 
        />
        {/* Subtle academic background pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:32px_32px] opacity-[0.04] pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-5">
            
            {/* Personalized greeting banner (only if student is authenticated) */}
            {currentUser && studentFirstName && (
              <div>
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-medium text-slate-200 backdrop-blur-md shadow-xs animate-in fade-in duration-300">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  <span>{greeting}, <strong className="text-amber-300 font-bold">{studentFirstName}</strong> 👋</span>
                  <span className="text-slate-400 hidden sm:inline">· Track your admission screening &amp; cut-offs</span>
                </div>
              </div>
            )}

            {/* 2026/2027 Academic Admission Guidance Hub — Active Live Badge */}
            <div className="flex items-center justify-center">
              <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-blue-900/50 text-blue-100 border border-blue-400/35 text-xs sm:text-sm font-semibold tracking-wide backdrop-blur-md shadow-[0_0_20px_rgba(56,189,248,0.15)]">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400"></span>
                </span>
                <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span className="truncate">2026/2027 Academic Admission Guidance Hub</span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30 hidden min-[440px]:inline">
                  Live
                </span>
              </div>
            </div>

            {/* Main Headline — Clean, Stable, No Jitter */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight font-heading">
              Your Gateway to <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-sky-300 to-amber-200">University Admission</span> &amp; Scholarships
            </h1>

            <p className="text-slate-300 text-sm sm:text-base sm:leading-relaxed max-w-2xl mx-auto">
              Verified Post-UTME screening updates, UNILORIN, UNILAG &amp; UI cut-off calculators, JAMB CAPS troubleshooting, solved past questions, and corporate scholarship portals.
            </p>

            {/* Quick Action Controls & Search Trigger */}
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={onOpenSearch}
                className="w-full sm:w-72 px-4 py-3 bg-white/10 hover:bg-white/15 text-slate-300 rounded-2xl border border-white/20 text-sm flex items-center justify-between transition-colors shadow-inner backdrop-blur-xs cursor-pointer touch-manipulation active:scale-[0.98]"
              >
                <span className="flex items-center gap-2">
                  <Search className="w-4 h-4 text-blue-300" />
                  <span>Search admission cutoffs, guides...</span>
                </span>
                <kbd className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-white/70">⌘K</kbd>
              </button>

              <button
                onClick={() => onNavigate('admissions')}
                className="w-full sm:w-auto px-5 py-3 bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold rounded-2xl shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer touch-manipulation active:scale-[0.98]"
              >
                <GraduationCap className="w-4 h-4" />
                <span>Check Cut-offs</span>
              </button>

              <a
                href={settings.whatsappChannelUrl || 'https://whatsapp.com/channel/0029VbBf2SP5a246eDe8XZ27'}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-5 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-extrabold rounded-2xl shadow-lg shadow-emerald-500/30 transition-all flex items-center justify-center gap-2 transform hover:scale-105 active:scale-[0.98] select-none"
              >
                <MessageCircle className="w-4 h-4 fill-slate-950" />
                <span>Join WhatsApp Channel</span>
              </a>

              <button
                onClick={handleWhatsAppDesk}
                className="w-full sm:w-auto px-4 py-3 bg-white/15 hover:bg-white/20 text-white text-sm font-semibold rounded-2xl border border-white/20 transition-all flex items-center justify-center gap-2 cursor-pointer touch-manipulation active:scale-[0.98]"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                <span>WhatsApp Desk (08134625695)</span>
              </button>
            </div>

            {/* Upgraded Truthful Dynamic Statistics Mini-Cards */}
            <div className="pt-8 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 max-w-4xl mx-auto border-t border-white/10">
              {/* Card 1: Students Helped */}
              <div className="bg-slate-900/60 hover:bg-slate-900/80 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-white/10 text-left transition-all duration-300 group shadow-lg shadow-black/10">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300/80">Candidates</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 group-hover:scale-125 transition-transform" />
                </div>
                <p className="text-2xl sm:text-3xl lg:text-4xl font-black text-amber-300 font-heading tracking-tight leading-none">
                  {stats.studentsHelped || '2,000+'}
                </p>
                <p className="text-xs sm:text-sm text-slate-100 font-bold mt-1.5">Students Helped</p>
                <p className="text-[10px] text-slate-400 mt-0.5 hidden sm:block">Guided into top institutions</p>
              </div>

              {/* Card 2: Screening Accuracy */}
              <div className="bg-slate-900/60 hover:bg-slate-900/80 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-white/10 text-left transition-all duration-300 group shadow-lg shadow-black/10">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-sky-300/80">Aggregate</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-400 group-hover:scale-125 transition-transform" />
                </div>
                <p className="text-2xl sm:text-3xl lg:text-4xl font-black text-sky-300 font-heading tracking-tight leading-none">
                  {stats.screeningAccuracy || '98.4%'}
                </p>
                <p className="text-xs sm:text-sm text-slate-100 font-bold mt-1.5">Screening Accuracy</p>
                <p className="text-[10px] text-slate-400 mt-0.5 hidden sm:block">Verified merit calculations</p>
              </div>

              {/* Card 3: Scholarships Won */}
              <div className="bg-slate-900/60 hover:bg-slate-900/80 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-white/10 text-left transition-all duration-300 group shadow-lg shadow-black/10">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300/80">Awardees</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 group-hover:scale-125 transition-transform" />
                </div>
                <p className="text-2xl sm:text-3xl lg:text-4xl font-black text-emerald-300 font-heading tracking-tight leading-none">
                  {stats.scholarshipsWon?.includes('150+') ? stats.scholarshipsWon : '150+'}
                </p>
                <p className="text-xs sm:text-sm text-slate-100 font-bold mt-1.5">Scholarships Won</p>
                <p className="text-[10px] text-slate-400 mt-0.5 hidden sm:block">National &amp; corporate grants</p>
              </div>

              {/* Card 4: Admissions Support */}
              <div className="bg-slate-900/60 hover:bg-slate-900/80 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-white/10 text-left transition-all duration-300 group shadow-lg shadow-black/10">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-purple-300/80">Consultancy</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-400 group-hover:scale-125 transition-transform" />
                </div>
                <p className="text-2xl sm:text-3xl lg:text-4xl font-black text-purple-300 font-heading tracking-tight leading-none">
                  {stats.admissionsSupport || '24/7 Priority'}
                </p>
                <p className="text-xs sm:text-sm text-slate-100 font-bold mt-1.5">Admissions Support</p>
                <p className="text-[10px] text-slate-400 mt-0.5 hidden sm:block">Real-time consultant advisory</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-16 -mt-8 sm:-mt-10">
        
        {/* Core Discovery Pathways Strip: Fast, Actionable, Clean */}
        <section id="home-discovery-pathways" aria-label="Core Educational Pathways" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 relative z-20">
          {/* 1. Latest Update */}
          <div
            onClick={() => {
              if (breakingArticles[0]) {
                onNavigate('article', { slug: breakingArticles[0].slug });
              } else {
                onNavigate('blog');
              }
            }}
            className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-blue-300 transition-all cursor-pointer group flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 font-bold text-[10px] uppercase tracking-wider">
                  <span>🔥</span> Latest Update
                </span>
                <span className="text-[10px] text-slate-400 font-medium">Just in</span>
              </div>
              <h3 className="text-xs font-bold text-slate-900 group-hover:text-blue-600 line-clamp-2 leading-snug">
                {breakingArticles[0]?.title || articles[0]?.title || 'Latest Post-UTME & Admission Screening Bulletin'}
              </h3>
            </div>
            <div className="pt-2 mt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-blue-600 font-semibold">
              <span>Read Bulletin</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* 2. Admission Guide */}
          <div
            onClick={() => onNavigate('admissions')}
            className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-blue-300 transition-all cursor-pointer group flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-bold text-[10px] uppercase tracking-wider">
                  <span>🎓</span> Admission Guide
                </span>
                <span className="text-[10px] text-slate-400 font-medium">{cutoffs.length}+ Universities</span>
              </div>
              <h3 className="text-xs font-bold text-slate-900 group-hover:text-blue-600 line-clamp-2 leading-snug">
                University Cut-off Marks &amp; Aggregate Calculators
              </h3>
            </div>
            <div className="pt-2 mt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-blue-600 font-semibold">
              <span>Check Eligibility</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* 3. Scholarship Opportunity */}
          <div
            onClick={() => onNavigate('scholarships')}
            className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-amber-300 transition-all cursor-pointer group flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 font-bold text-[10px] uppercase tracking-wider">
                  <span>💰</span> Scholarship
                </span>
                <span className="text-[10px] text-amber-700 font-medium">{scholarships?.length || 10}+ Grants</span>
              </div>
              <h3 className="text-xs font-bold text-slate-900 group-hover:text-amber-700 line-clamp-2 leading-snug">
                {scholarships?.[0]?.title || 'Ongoing Undergraduate & National Bursary Portals'}
              </h3>
            </div>
            <div className="pt-2 mt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-amber-700 font-semibold">
              <span>Apply for Grants</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* 4. Academic Resource */}
          <div
            onClick={() => onNavigate('services')}
            className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-emerald-300 transition-all cursor-pointer group flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 font-bold text-[10px] uppercase tracking-wider">
                  <span>📚</span> Academic Resource
                </span>
                <span className="text-[10px] text-emerald-700 font-medium">Solved Past Qs</span>
              </div>
              <h3 className="text-xs font-bold text-slate-900 group-hover:text-emerald-700 line-clamp-2 leading-snug">
                Verified Past Questions, CAPS Diagnostic &amp; Screening Packs
              </h3>
            </div>
            <div className="pt-2 mt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-emerald-700 font-semibold">
              <span>Access Resources</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </section>

        {/* Quick Admission Lookup Bar */}
        <section id="quick-admission-lookup-bar" className="bg-white rounded-2xl p-3 sm:p-4 border border-slate-200/90 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-800 font-bold shrink-0">
            <span className="flex h-2 w-2 rounded-full bg-blue-600"></span>
            <span>Check University Cut-off:</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-center">
            {cutoffs.slice(0, 5).map((uni) => (
              <button
                key={uni.id}
                onClick={() => onNavigate('admissions')}
                className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-blue-50 hover:border-blue-300 border border-slate-200 text-slate-700 font-semibold transition-all cursor-pointer touch-manipulation active:scale-95 flex items-center gap-1.5"
              >
                <span>{uni.shortName}</span>
                <span className="text-[10px] text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded font-extrabold border border-blue-200/60">
                  {uni.generalCutoff}
                </span>
              </button>
            ))}
            <button
              onClick={() => onNavigate('admissions')}
              className="text-blue-600 font-bold hover:underline px-2 py-1 flex items-center gap-1 cursor-pointer"
            >
              <span>All {cutoffs.length}+ Schools</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* 🔴 LIVE / BREAKING UPDATES TICKER & SPOTLIGHT */}
        <LiveBreakingSection
          articles={articles}
          onNavigate={onNavigate}
          onShare={(art) => setSelectedShareArticle(art)}
        />

        {/* Featured Spotlight Article */}
        {featuredArticle && (
          <section id="hero-featured-article" className="relative z-20">
            <ArticleCard
              article={featuredArticle}
              onNavigate={onNavigate}
              variant="featured"
              onShare={(art) => setSelectedShareArticle(art)}
            />
          </section>
        )}

        {/* INTERACTIVE FEATURED UPDATES MORPHING STACK */}
        <section id="featured-educational-updates-stack" className="bg-gradient-to-br from-blue-50/80 via-indigo-50/50 to-slate-50/80 rounded-3xl p-6 sm:p-8 border border-blue-200/80 shadow-xs">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="space-y-3 max-w-xl text-center lg:text-left">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200 uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                Featured Educational Updates
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading">
                Interactive Knowledge Stack &amp; Admission Insights
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Browse our top-rated editorial guides on course selection, aggregate calculations, O&apos;Level upload verification on CAPS, and scholarship preparation. Switch between stack, grid, or list views.
              </p>
              <div className="pt-2 flex items-center justify-center lg:justify-start gap-2">
                <span className="text-xs font-semibold text-slate-500">
                  💡 Click any card in the stack to read the full comprehensive guide.
                </span>
              </div>
            </div>

            <div className="w-full lg:w-auto flex justify-center py-2">
              <MorphingCardStack
                cards={featuredUpdateCards}
                defaultLayout="stack"
                onCardClick={handleArticleCardClick}
                className="max-w-sm"
              />
            </div>
          </div>
        </section>

        {/* STUDENT COMMUNITY / DISCOVER CALLOUT */}
        <section id="student-community-callout" className="bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 border border-blue-800/40 shadow-xl">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/20 text-blue-300 border border-blue-400/30 rounded-full text-xs font-bold">
                <Users className="w-3.5 h-3.5" />
                <span>Student Community &amp; Discover</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-white">
                Connect with Aspirants &amp; Undergraduates Nationwide
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Create your student profile as an Aspirant or Current Student (100L–500L). Search study partners in UNILORIN, UNILAG, UI, send friend requests, chat 1-on-1, and practice together.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
              <button
                onClick={() => onNavigate('community')}
                className="w-full sm:w-auto px-6 py-3.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <UserPlus className="w-4 h-4" />
                <span>Explore Student Directory</span>
              </button>
              <button
                onClick={() => onNavigate('messages')}
                className="w-full sm:w-auto px-5 py-3.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                <span>Direct Messages</span>
              </button>
            </div>
          </div>
        </section>

        {/* CBT STUDENT HUB SPOTLIGHT */}
        <section id="cbt-student-hub-spotlight" className="bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 text-white rounded-3xl p-6 sm:p-8 border border-emerald-800/40 shadow-xl">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 rounded-full text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>CBT Student Practice Hall</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-white">
                Practice UTME &amp; Post-UTME with Live Timers
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Take timed practice tests across Use of English, Mathematics, Physics, Chemistry, Biology, Economics, and Government with authoritative server scoring.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
              <button
                type="button"
                onClick={() => onNavigate('cbt')}
                className="w-full sm:w-auto px-6 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Launch CBT Practice Hub</span>
              </button>
            </div>
          </div>
        </section>

        {/* Category Pills Bar */}
        <section id="categories-quick-filter">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900 font-heading flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-600" />
              <span>Explore by Category</span>
            </h2>
            <button
              onClick={() => onNavigate('categories')}
              className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
            >
              <span>View Matrix</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => onNavigate('blog', { category: cat.slug })}
                className="p-3 bg-white hover:bg-blue-50 border border-slate-200/80 hover:border-blue-300 rounded-2xl text-center transition-all group shadow-xs"
              >
                <p className="text-xs font-bold text-slate-800 group-hover:text-blue-700 truncate leading-snug">
                  {cat.name}
                </p>
                <span className="text-[10px] text-slate-400 mt-1 block">
                  {cat.articleCount || 10}+ guides
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Trending & Recent Section */}
        <section className="grid lg:grid-cols-12 gap-8">
          {/* Left: Latest Articles Grid (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 font-heading">
                  Latest Educational Guides &amp; Updates
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Fresh articles curated by the Gifted Editorial Board
                </p>
              </div>
              <button
                onClick={() => onNavigate('blog')}
                className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 hover:underline"
              >
                <span>View All Articles</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {regularArticles.slice(0, 4).map((art) => (
                <ArticleCard
                  key={art.id}
                  article={art}
                  onNavigate={onNavigate}
                  onShare={(article) => setSelectedShareArticle(article)}
                />
              ))}
            </div>
          </div>

          {/* Right Sidebar: Trending & Quick Tools (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Trending Block */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-base mb-4 font-heading">
                <Flame className="w-5 h-5 text-rose-500" />
                <span>Most Read This Week</span>
              </div>
              <div className="space-y-3">
                {trendingArticles.map((art) => (
                  <ArticleCard
                    key={art.id}
                    article={art}
                    onNavigate={onNavigate}
                    variant="compact"
                  />
                ))}
              </div>
            </div>

            {/* Post UTME Cut-off Quick Finder Widget */}
            <div className="bg-gradient-to-br from-slate-900 to-blue-950 text-white rounded-3xl p-6 border border-blue-800/40 shadow-lg">
              <span className="text-[11px] font-bold text-blue-300 uppercase tracking-wider block mb-1">
                Admissions 2026/2027
              </span>
              <h3 className="text-lg font-bold font-heading">Check University Cut-off Marks</h3>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Look up UNILORIN, UNILAG, UI, OAU, LASU &amp; 30+ other universities&apos; merit and catchment cutoffs.
              </p>

              <div className="mt-4 space-y-2">
                {cutoffs.slice(0, 3).map((uni) => (
                  <div
                    key={uni.id}
                    onClick={() => onNavigate('admissions')}
                    className="p-2.5 bg-white/10 hover:bg-white/20 rounded-xl cursor-pointer flex items-center justify-between text-xs transition-colors"
                  >
                    <div>
                      <span className="font-bold text-slate-100">{uni.shortName}</span>
                      <span className="text-slate-400 ml-1.5 text-[11px]">{uni.type}</span>
                    </div>
                    <span className="px-2 py-0.5 bg-blue-500/30 text-blue-200 font-bold rounded">
                      Cutoff: {uni.generalCutoff}
                    </span>
                  </div>
                ))}
              </div>

              <button
                onClick={() => onNavigate('admissions')}
                className="w-full mt-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition-colors text-center"
              >
                Launch Admission Checker
              </button>
            </div>
          </div>
        </section>

        {/* Educational Consultation & Services Section */}
        <div>
          <EducationalServicesSection limit={6} />
          <div className="text-center mt-4">
            <button
              onClick={() => onNavigate('services')}
              className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-md transition-all inline-flex items-center gap-2"
            >
              <span>Explore All 22+ Educational &amp; Documentation Services</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* OFFICIAL WHATSAPP CHANNEL BANNER */}
        <section id="whatsapp-channel-hero" className="bg-gradient-to-r from-emerald-900 via-teal-950 to-slate-900 text-white rounded-3xl p-8 sm:p-10 border border-emerald-700/40 shadow-xl relative overflow-hidden">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6 relative z-10">
            <div className="space-y-2 text-center lg:text-left max-w-2xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 uppercase tracking-wider">
                <MessageCircle className="w-3.5 h-3.5" />
                Direct Broadcast Channel
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-white">
                Join Gifted Educational Consultants WhatsApp Channel
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Stay updated in real-time with verified Post-UTME screening releases, departmental cut-off marks, JAMB CAPS upload alerts, and scholarship deadlines.
              </p>
            </div>

            <a
              href={settings.whatsappChannelUrl || 'https://whatsapp.com/channel/0029VbBf2SP5a246eDe8XZ27'}
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm rounded-2xl shadow-xl transition-transform hover:scale-105 flex items-center gap-3 shrink-0"
            >
              <MessageCircle className="w-5 h-5 text-slate-950" />
              <span>Join Our WhatsApp Channel</span>
            </a>
          </div>
        </section>

        {/* Ask Gifted Community Q&A Preview */}
        <section id="ask-gifted-section" className="bg-slate-100/80 rounded-3xl p-8 border border-slate-200">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-purple-600 bg-purple-50 px-2.5 py-1 rounded-md">
                Interactive Forum
              </span>
              <h2 className="text-2xl font-extrabold text-slate-900 mt-1 font-heading">
                Ask Gifted: Student Admission Q&amp;A
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Real questions asked by candidates, answered directly by verified consultants.
              </p>
            </div>

            <button
              onClick={() => onNavigate('ask-gifted')}
              className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl shadow-md transition-colors flex items-center gap-2 shrink-0"
            >
              <HelpCircle className="w-4 h-4" />
              <span>Ask Your Question</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {recentQuestions.map((q) => (
              <div
                key={q.id}
                onClick={() => onNavigate('ask-gifted')}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                    <span className="font-semibold text-purple-600 truncate">{q.category}</span>
                    <span className="text-[11px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">
                      ✓ Answered
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 line-clamp-3 leading-snug">
                    &ldquo;{q.questionText}&rdquo;
                  </h3>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100">
                  <p className="text-xs text-slate-500 line-clamp-2 italic">
                    {q.answerText}
                  </p>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3">
                    <span className="font-medium text-slate-700">Asked by {q.studentName}</span>
                    <span>{q.upvotes} upvotes</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Testimonials Banner */}
        <section className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200 shadow-xs">
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">Success Stories</span>
            <h2 className="text-2xl font-extrabold text-slate-900 mt-1 font-heading">
              Admitted Students Share Their Experience
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs space-y-3">
              <p className="text-slate-700 leading-relaxed italic">
                &ldquo;I almost lost my admission to UNILORIN Medicine because my O’Level was not reflecting on CAPS. The Gifted team diagnosed the issue within 2 hours and assisted with re-upload. Admitted on 1st batch!&rdquo;
              </p>
              <div className="font-bold text-slate-900">
                — Daniel O., MBBS 100L (UNILORIN)
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs space-y-3">
              <p className="text-slate-700 leading-relaxed italic">
                &ldquo;The solved Post-UTME past questions pack I purchased here was 100% spot on. The explanatory notes prepared me for UNILAG computer test and I scored 28/30 in screening.&rdquo;
              </p>
              <div className="font-bold text-slate-900">
                — Chioma Eze, Law 100L (UNILAG)
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs space-y-3">
              <p className="text-slate-700 leading-relaxed italic">
                &ldquo;Thanks to Dr. Stella&apos;s guide on the MTN scholarship, I applied with proper documents and won the ₦300k yearly grant in my 200 Level. Invaluable blog!&rdquo;
              </p>
              <div className="font-bold text-slate-900">
                — Abubakar S., Computer Science 300L (ABU Zaria)
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Social Share Modal */}
      {selectedShareArticle && (
        <SocialShareModal
          article={selectedShareArticle}
          isOpen={!!selectedShareArticle}
          onClose={() => setSelectedShareArticle(null)}
        />
      )}
    </div>
  );
};
