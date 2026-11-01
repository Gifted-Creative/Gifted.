import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Logo } from '../common/Logo';
import { PageRoute } from '../../types';
import { useAdmin } from '../../context/AdminContext';
import { UserNotificationsDropdown } from '../notifications/UserNotificationsDropdown';
import { 
  Menu, 
  X, 
  Search, 
  Bookmark, 
  GraduationCap, 
  Award, 
  BookOpen, 
  ShoppingBag, 
  HelpCircle, 
  Phone, 
  ChevronDown,
  Layers,
  Users,
  MessageCircle,
  MessageSquare,
  LogOut,
  Info,
  Compass,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  FileText
} from 'lucide-react';

interface NavbarProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute, params?: Record<string, string>) => void;
  onOpenSearch: () => void;
  onOpenSignup?: () => void;
}

export const Navbar: React.FC<NavbarProps> = React.memo(({ 
  currentPage, 
  onNavigate, 
  onOpenSearch, 
  onOpenSignup 
}) => {
  const { 
    categories, 
    bookmarks, 
    articles, 
    settings, 
    currentUser, 
    hasUserSignedUp, 
    logoutStudent,
    getStudentUnreadMessagesCount 
  } = useAdmin();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);
  const [bookmarksDrawerOpen, setBookmarksDrawerOpen] = useState(false);

  const moreDropdownRef = useRef<HTMLDivElement>(null);
  const bookmarksRef = useRef<HTMLDivElement>(null);

  const unreadMessages = currentUser ? getStudentUnreadMessagesCount(currentUser.id) : 0;
  const bookmarksSet = useMemo(() => new Set(bookmarks), [bookmarks]);
  const bookmarkedArticles = useMemo(() => articles.filter((a) => bookmarksSet.has(a.id)), [articles, bookmarksSet]);

  const handleNavClick = (page: PageRoute, params?: Record<string, string>) => {
    onNavigate(page, params);
    setMobileMenuOpen(false);
    setMoreDropdownOpen(false);
    setBookmarksDrawerOpen(false);
  };

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (moreDropdownRef.current && !moreDropdownRef.current.contains(target)) {
        setMoreDropdownOpen(false);
      }
      if (bookmarksRef.current && !bookmarksRef.current.contains(target)) {
        setBookmarksDrawerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close menus on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setMoreDropdownOpen(false);
        setBookmarksDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Jitter-free body scroll lock when mobile navigation drawer is open
  useEffect(() => {
    if (mobileMenuOpen) {
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = 'hidden';
      if (scrollbarWidth > 0) {
        document.body.style.paddingRight = `${scrollbarWidth}px`;
      }
    } else {
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    }
    return () => {
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    };
  }, [mobileMenuOpen]);

  // Check if any secondary item inside More dropdown is active
  const isMoreActive = [
    'categories',
    'ask-gifted',
    'about',
    'contact',
    'admissions',
    'privacy',
    'terms'
  ].includes(currentPage);

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/90 transition-all w-full select-none">
      <div className="w-full max-w-7xl mx-auto px-2.5 sm:px-4 md:px-6">
        <div className="flex items-center justify-between h-16 sm:h-18 lg:h-20 gap-1.5 sm:gap-3 md:gap-4 w-full min-w-0">
          
          {/* ========================================================= */}
          {/* 1. BRAND / LOGO AREA (Independent, Never Overlapped)       */}
          {/* ========================================================= */}
          <div className="flex items-center shrink-0 min-w-0">
            <div 
              className="cursor-pointer touch-manipulation active:scale-[0.98] transition-transform shrink-0"
              onClick={() => handleNavClick('home')}
              title="Gifted Educational Consultants - Home"
            >
              <Logo size="md" />
            </div>
          </div>

          {/* ========================================================= */}
          {/* 2. CENTER DESKTOP NAVIGATION (Visible on >= 1024px)        */}
          {/*    Balanced, hierarchical, never colliding with left/right */}
          {/* ========================================================= */}
          <nav 
            className="hidden lg:flex items-center justify-center flex-1 min-w-0 px-1 xl:px-3"
            aria-label="Main Navigation"
          >
            <div className="flex items-center gap-1 xl:gap-1.5 shrink-0">
              {/* Primary Item: Home */}
              <button
                type="button"
                onClick={() => handleNavClick('home')}
                className={`px-2.5 xl:px-3 py-1.5 xl:py-2 rounded-xl text-xs xl:text-sm font-semibold transition-all cursor-pointer touch-manipulation active:scale-95 shrink-0 ${
                  currentPage === 'home'
                    ? 'text-blue-600 bg-blue-50/90 font-bold shadow-2xs'
                    : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
                }`}
              >
                Home
              </button>

              {/* Primary Item: Scholarships */}
              <button
                type="button"
                onClick={() => handleNavClick('scholarships')}
                className={`px-2.5 xl:px-3 py-1.5 xl:py-2 rounded-xl text-xs xl:text-sm font-semibold transition-all cursor-pointer touch-manipulation active:scale-95 flex items-center gap-1.5 shrink-0 ${
                  currentPage === 'scholarships'
                    ? 'text-amber-600 bg-amber-50/90 font-bold shadow-2xs'
                    : 'text-slate-600 hover:text-amber-600 hover:bg-slate-50'
                }`}
              >
                <Award className="w-3.5 h-3.5 xl:w-4 xl:h-4 text-amber-500 shrink-0" />
                <span>Scholarships</span>
              </button>

              {/* Primary Item: Student Connect */}
              <button
                id="nav-connect-button"
                type="button"
                onClick={() => handleNavClick('connect')}
                className={`px-2.5 xl:px-3 py-1.5 xl:py-2 rounded-xl text-xs xl:text-sm font-semibold transition-all cursor-pointer touch-manipulation active:scale-95 flex items-center gap-1.5 shrink-0 ${
                  currentPage === 'connect' || currentPage === 'community'
                    ? 'text-indigo-600 bg-indigo-50/90 font-bold shadow-2xs'
                    : 'text-slate-600 hover:text-indigo-600 hover:bg-slate-50'
                }`}
              >
                <Users className="w-3.5 h-3.5 xl:w-4 xl:h-4 text-indigo-500 shrink-0" />
                <span>Student Connect</span>
              </button>

              {/* Primary Item: Updates (Guides & News) */}
              <button
                type="button"
                onClick={() => handleNavClick('blog')}
                className={`px-2.5 xl:px-3 py-1.5 xl:py-2 rounded-xl text-xs xl:text-sm font-semibold transition-all cursor-pointer touch-manipulation active:scale-95 flex items-center gap-1.5 shrink-0 ${
                  currentPage === 'blog' || currentPage === 'article'
                    ? 'text-blue-600 bg-blue-50/90 font-bold shadow-2xs'
                    : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 xl:w-4 xl:h-4 text-blue-500 shrink-0" />
                <span>Updates</span>
              </button>

              {/* Primary Item: Services & Store (Visible on 1280px+ xl screens) */}
              <button
                type="button"
                onClick={() => handleNavClick('services')}
                className={`hidden xl:flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs xl:text-sm font-semibold transition-all cursor-pointer touch-manipulation active:scale-95 shrink-0 ${
                  currentPage === 'services'
                    ? 'text-emerald-600 bg-emerald-50/90 font-bold shadow-2xs'
                    : 'text-slate-600 hover:text-emerald-600 hover:bg-slate-50'
                }`}
              >
                <ShoppingBag className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Services</span>
              </button>

              {/* Intelligent Secondary Dropdown: "More" */}
              <div className="relative shrink-0" ref={moreDropdownRef}>
                <button
                  type="button"
                  onClick={() => setMoreDropdownOpen(!moreDropdownOpen)}
                  className={`px-2.5 xl:px-3 py-1.5 xl:py-2 rounded-xl text-xs xl:text-sm font-semibold transition-all cursor-pointer touch-manipulation active:scale-95 flex items-center gap-1 shrink-0 ${
                    isMoreActive || moreDropdownOpen
                      ? 'text-blue-600 bg-blue-50/90 font-bold'
                      : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
                  }`}
                  aria-expanded={moreDropdownOpen}
                  aria-label="More platform destinations"
                >
                  <span>More</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${moreDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Clean "More" Popover Menu */}
                {moreDropdownOpen && (
                  <div 
                    className="absolute top-full left-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200/90 p-2 z-50 animate-in fade-in zoom-in-95 duration-100"
                  >
                    <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                      Explore Platform
                    </div>

                    <div className="py-1 space-y-0.5">
                      {/* Services shown inside More on medium screens (<1280px) */}
                      <button
                        type="button"
                        onClick={() => handleNavClick('services')}
                        className={`xl:hidden w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-2 cursor-pointer touch-manipulation ${
                          currentPage === 'services' ? 'bg-emerald-50 text-emerald-700 font-bold' : 'text-slate-700 hover:bg-emerald-50/60 hover:text-emerald-700'
                        }`}
                      >
                        <ShoppingBag className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>Services &amp; Store</span>
                      </button>

                      {/* Admission Hub */}
                      <button
                        type="button"
                        onClick={() => handleNavClick('admissions')}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-2 cursor-pointer touch-manipulation ${
                          currentPage === 'admissions' ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-700 hover:bg-blue-50 hover:text-blue-700'
                        }`}
                      >
                        <GraduationCap className="w-4 h-4 text-blue-600 shrink-0" />
                        <span>Admission Hub</span>
                      </button>

                      {/* Topic Categories */}
                      <button
                        type="button"
                        onClick={() => handleNavClick('categories')}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-2 cursor-pointer touch-manipulation ${
                          currentPage === 'categories' ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-700 hover:bg-blue-50 hover:text-blue-700'
                        }`}
                      >
                        <Layers className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>Topic Categories</span>
                      </button>

                      {/* Ask Gifted (Q&A) */}
                      <button
                        type="button"
                        onClick={() => handleNavClick('ask-gifted')}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-2 cursor-pointer touch-manipulation ${
                          currentPage === 'ask-gifted' ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-700 hover:bg-blue-50 hover:text-blue-700'
                        }`}
                      >
                        <HelpCircle className="w-4 h-4 text-purple-600 shrink-0" />
                        <span>Ask Gifted (Q&amp;A)</span>
                      </button>

                      <div className="pt-1 mt-1 border-t border-slate-100 space-y-0.5">
                        <button
                          type="button"
                          onClick={() => handleNavClick('about')}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-2 cursor-pointer touch-manipulation ${
                            currentPage === 'about' ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-700 hover:bg-blue-50 hover:text-blue-700'
                          }`}
                        >
                          <Info className="w-4 h-4 text-slate-500 shrink-0" />
                          <span>About Gifted</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleNavClick('contact')}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-2 cursor-pointer touch-manipulation ${
                            currentPage === 'contact' ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-700 hover:bg-blue-50 hover:text-blue-700'
                          }`}
                        >
                          <Phone className="w-4 h-4 text-slate-500 shrink-0" />
                          <span>Contact &amp; Consultations</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </nav>

          {/* ========================================================= */}
          {/* 3. RIGHT ACTION CLUSTER (Clean, Balanced, Proportional)     */}
          {/* ========================================================= */}
          <div className="flex items-center justify-end gap-1 sm:gap-1.5 md:gap-2 shrink-0">
            
            {/* Global Search Trigger */}
            <button
              id="btn-navbar-search"
              type="button"
              onClick={onOpenSearch}
              className="p-1.5 sm:p-2 md:p-2.5 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-slate-100/80 transition-all cursor-pointer touch-manipulation active:scale-95 shrink-0"
              aria-label="Search articles and guides"
              title="Search guides and news (Ctrl+K)"
            >
              <Search className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
            </button>

            {/* Direct Messages Trigger with Live Badge */}
            <button
              id="btn-navbar-messages"
              type="button"
              onClick={() => handleNavClick('messages')}
              className={`p-1.5 sm:p-2 md:p-2.5 rounded-xl transition-all cursor-pointer touch-manipulation active:scale-95 relative shrink-0 ${
                currentPage === 'messages'
                  ? 'text-blue-600 bg-blue-50 font-bold'
                  : 'text-slate-600 hover:text-blue-600 hover:bg-slate-100/80'
              }`}
              aria-label="Direct Messages"
              title="Direct Messages"
            >
              <MessageSquare className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
              {unreadMessages > 0 && (
                <span className="absolute top-1 right-1 min-w-4 h-4 px-1 bg-emerald-600 text-white text-[9px] font-extrabold rounded-full flex items-center justify-center shadow-2xs">
                  {unreadMessages > 99 ? '99+' : unreadMessages}
                </span>
              )}
            </button>

            {/* Notifications Dropdown */}
            <UserNotificationsDropdown onNavigate={handleNavClick} />

            {/* Saved Bookmarks Popover Trigger (Visible on md+ screens) */}
            <div className="relative hidden md:block shrink-0" ref={bookmarksRef}>
              <button
                id="btn-navbar-bookmarks"
                type="button"
                onClick={() => setBookmarksDrawerOpen(!bookmarksDrawerOpen)}
                className="p-1.5 sm:p-2 md:p-2.5 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-slate-100/80 transition-all cursor-pointer touch-manipulation active:scale-95 relative"
                aria-label="View saved articles"
                title="Saved Guides"
              >
                <Bookmark className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                {bookmarks.length > 0 && (
                  <span className="absolute top-1 right-1 min-w-4 h-4 px-1 bg-blue-600 text-white text-[9px] font-extrabold rounded-full flex items-center justify-center shadow-2xs">
                    {bookmarks.length}
                  </span>
                )}
              </button>

              {/* Bookmarks Popover */}
              {bookmarksDrawerOpen && (
                <div 
                  className="absolute right-0 top-full mt-2 w-80 sm:w-96 max-w-[calc(100vw-2rem)] bg-white rounded-2xl shadow-xl border border-slate-200/90 p-4 z-50 animate-in fade-in zoom-in-95 duration-100"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <Bookmark className="w-4 h-4 text-blue-600" />
                      <h4 className="font-bold text-sm text-slate-900 font-heading">Saved Guides</h4>
                    </div>
                    <span className="text-xs text-slate-500 font-semibold">{bookmarks.length} saved</span>
                  </div>

                  <div className="max-h-72 overflow-y-auto py-2 divide-y divide-slate-100">
                    {bookmarkedArticles.length === 0 ? (
                      <div className="py-6 text-center text-xs text-slate-500">
                        No articles saved yet. Tap the bookmark icon on any guide to save for offline reading.
                      </div>
                    ) : (
                      bookmarkedArticles.map((art) => (
                        <div
                          key={art.id}
                          onClick={() => handleNavClick('article', { slug: art.slug })}
                          className="py-2.5 hover:bg-slate-50 rounded-lg px-2 cursor-pointer transition-colors touch-manipulation active:scale-[0.98]"
                        >
                          <span className="text-[10px] font-bold text-blue-600 uppercase">{art.category}</span>
                          <h5 className="text-xs font-bold text-slate-900 line-clamp-1">{art.title}</h5>
                          <span className="text-[10px] text-slate-400">{art.readTimeMinutes} min read</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Student Profile Quick Badge (Visible on wide screens 1536px+ 2xl) */}
            <button
              id="btn-navbar-student-profile"
              type="button"
              onClick={() => {
                if (!hasUserSignedUp && onOpenSignup) {
                  onOpenSignup();
                } else {
                  handleNavClick('community');
                }
              }}
              className="hidden 2xl:flex items-center gap-2 p-1.5 pr-3 rounded-xl bg-slate-100/80 hover:bg-blue-50 border border-slate-200 text-left transition-all cursor-pointer touch-manipulation active:scale-95 shrink-0"
              title="Your Student Profile"
            >
              <img
                src={
                  currentUser?.avatar ||
                  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
                }
                alt={currentUser?.fullName || 'Student'}
                className="w-7 h-7 rounded-full object-cover border border-slate-300 shrink-0"
              />
              <div className="min-w-0 max-w-[90px]">
                <span className="text-[11px] font-bold text-slate-800 truncate block leading-tight">
                  {currentUser?.fullName?.split(' ')[0] || 'Profile'}
                </span>
                <span className="text-[9px] text-blue-600 font-semibold block leading-none truncate">
                  {currentUser?.status === 'undergraduate' ? 'Student' : 'Aspirant'}
                </span>
              </div>
            </button>

            {/* WhatsApp Channel High-Visibility Link (Responsive: icon-only on mobile, label on md+) */}
            <a
              id="btn-navbar-whatsapp-channel"
              href={settings.whatsappChannelUrl || 'https://whatsapp.com/channel/0029VbBf2SP5a246eDe8XZ27'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-bold p-2 sm:p-2 md:px-3 md:py-2 rounded-xl shadow-2xs transition-all text-xs shrink-0 whitespace-nowrap active:scale-95 touch-manipulation cursor-pointer select-none"
              title="Join Gifted Educational Consultants WhatsApp Channel"
            >
              <MessageCircle className="w-4 h-4 fill-white shrink-0" />
              <span className="hidden xl:inline">WhatsApp Channel</span>
              <span className="hidden md:inline xl:hidden">Channel</span>
            </a>

            {/* Menu (☰) Toggle Button - Clean, clearly situated on the right edge */}
            <button
              id="btn-navbar-menu-left"
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 sm:p-2 md:p-2.5 rounded-xl text-slate-800 hover:text-blue-600 hover:bg-slate-100 border border-slate-200/90 shadow-2xs flex items-center justify-center transition-colors cursor-pointer touch-manipulation active:scale-95 shrink-0"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              title="Portal Menu (☰)"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5 text-slate-900" />
              ) : (
                <Menu className="w-5 h-5 text-slate-900" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 4. COMPREHENSIVE NAVIGATION DRAWER (Slide-over on Right)   */}
      {/*    Organized, Touch-Friendly, Never Overlapping           */}
      {/* ========================================================= */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop overlay */}
          <div 
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs transition-opacity duration-200 animate-in fade-in"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer Panel */}
          <div 
            id="mobile-navigation-drawer"
            className="relative z-50 w-full max-w-sm sm:max-w-md bg-white h-full shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-200"
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-slate-200 bg-slate-50/80">
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 text-blue-600" />
                <span className="font-heading font-extrabold text-sm sm:text-base text-slate-900">
                  Navigation Menu
                </span>
              </div>
              <button
                id="btn-mobile-drawer-close"
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-200/80 transition-colors cursor-pointer touch-manipulation active:scale-95"
                aria-label="Close menu"
                title="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
              
              {/* Student Profile Quick Summary */}
              {currentUser ? (
                <div 
                  onClick={() => handleNavClick('community')}
                  className="p-3.5 rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 flex items-center justify-between cursor-pointer hover:border-blue-300 transition-all touch-manipulation"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.fullName}
                      className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-xs shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">{currentUser.fullName}</p>
                      <p className="text-[11px] text-slate-500 truncate">@{currentUser.username}</p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span className="text-[10px] font-semibold text-blue-700 capitalize">
                          {currentUser.status === 'undergraduate' ? 'Undergraduate' : 'Aspirant'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <ChevronDown className="w-4 h-4 text-slate-400 -rotate-90 shrink-0" />
                </div>
              ) : (
                <div 
                  onClick={() => {
                    if (onOpenSignup) onOpenSignup();
                    else handleNavClick('connect');
                  }}
                  className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/90 flex items-center justify-between cursor-pointer hover:border-blue-300 transition-all touch-manipulation"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                      <Users className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900">Student Portal</p>
                      <p className="text-[11px] text-slate-500">Sign in or create student profile</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-blue-600 shrink-0" />
                </div>
              )}

              {/* VIP WhatsApp Channel Invitation Banner */}
              <a
                href={settings.whatsappChannelUrl || 'https://whatsapp.com/channel/0029VbBf2SP5a246eDe8XZ27'}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3.5 bg-gradient-to-r from-emerald-600 to-teal-700 text-white rounded-2xl shadow-md font-bold text-xs active:scale-98 transition-transform touch-manipulation"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                    <MessageCircle className="w-4.5 h-4.5 fill-white" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-extrabold text-xs sm:text-sm truncate">Join WhatsApp Channel</p>
                    <p className="text-[10px] sm:text-[11px] text-emerald-100 font-normal truncate">
                      Real-time alerts, cut-offs &amp; Post-UTME drops
                    </p>
                  </div>
                </div>
                <span className="bg-white text-emerald-800 text-[10px] font-extrabold px-2.5 py-1 rounded-lg shrink-0 ml-2">
                  JOIN
                </span>
              </a>

              {/* Primary Navigation Destinations Grid */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
                  Core Destinations
                </span>
                
                <div className="grid grid-cols-2 gap-2">
                  {/* Home */}
                  <button
                    type="button"
                    onClick={() => handleNavClick('home')}
                    className={`flex items-center gap-2.5 p-3 rounded-xl text-xs font-bold transition-all cursor-pointer touch-manipulation active:scale-95 ${
                      currentPage === 'home'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-slate-50 text-slate-800 hover:bg-slate-100 border border-slate-100'
                    }`}
                  >
                    <Compass className={`w-4 h-4 shrink-0 ${currentPage === 'home' ? 'text-white' : 'text-blue-600'}`} />
                    <span className="truncate">Home</span>
                  </button>

                  {/* Scholarships */}
                  <button
                    type="button"
                    onClick={() => handleNavClick('scholarships')}
                    className={`flex items-center gap-2.5 p-3 rounded-xl text-xs font-bold transition-all cursor-pointer touch-manipulation active:scale-95 ${
                      currentPage === 'scholarships'
                        ? 'bg-amber-600 text-white shadow-sm'
                        : 'bg-slate-50 text-slate-800 hover:bg-slate-100 border border-slate-100'
                    }`}
                  >
                    <Award className={`w-4 h-4 shrink-0 ${currentPage === 'scholarships' ? 'text-white' : 'text-amber-500'}`} />
                    <span className="truncate">Scholarships</span>
                  </button>

                  {/* Student Connect */}
                  <button
                    type="button"
                    onClick={() => handleNavClick('connect')}
                    className={`flex items-center gap-2.5 p-3 rounded-xl text-xs font-bold transition-all cursor-pointer touch-manipulation active:scale-95 ${
                      currentPage === 'connect' || currentPage === 'community'
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'bg-slate-50 text-slate-800 hover:bg-slate-100 border border-slate-100'
                    }`}
                  >
                    <Users className={`w-4 h-4 shrink-0 ${currentPage === 'connect' || currentPage === 'community' ? 'text-white' : 'text-indigo-500'}`} />
                    <span className="truncate">Connect</span>
                  </button>

                  {/* Updates & News */}
                  <button
                    type="button"
                    onClick={() => handleNavClick('blog')}
                    className={`flex items-center gap-2.5 p-3 rounded-xl text-xs font-bold transition-all cursor-pointer touch-manipulation active:scale-95 ${
                      currentPage === 'blog' || currentPage === 'article'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-slate-50 text-slate-800 hover:bg-slate-100 border border-slate-100'
                    }`}
                  >
                    <BookOpen className={`w-4 h-4 shrink-0 ${currentPage === 'blog' || currentPage === 'article' ? 'text-white' : 'text-blue-600'}`} />
                    <span className="truncate">Updates</span>
                  </button>

                  {/* Admission Hub */}
                  <button
                    type="button"
                    onClick={() => handleNavClick('admissions')}
                    className={`flex items-center gap-2.5 p-3 rounded-xl text-xs font-bold transition-all cursor-pointer touch-manipulation active:scale-95 ${
                      currentPage === 'admissions'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-slate-50 text-slate-800 hover:bg-slate-100 border border-slate-100'
                    }`}
                  >
                    <GraduationCap className={`w-4 h-4 shrink-0 ${currentPage === 'admissions' ? 'text-white' : 'text-blue-600'}`} />
                    <span className="truncate">Admissions</span>
                  </button>

                  {/* Services & Store */}
                  <button
                    type="button"
                    onClick={() => handleNavClick('services')}
                    className={`flex items-center gap-2.5 p-3 rounded-xl text-xs font-bold transition-all cursor-pointer touch-manipulation active:scale-95 ${
                      currentPage === 'services'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-slate-50 text-slate-800 hover:bg-slate-100 border border-slate-100'
                    }`}
                  >
                    <ShoppingBag className={`w-4 h-4 shrink-0 ${currentPage === 'services' ? 'text-white' : 'text-emerald-600'}`} />
                    <span className="truncate">Services</span>
                  </button>

                  {/* Messages */}
                  <button
                    type="button"
                    onClick={() => handleNavClick('messages')}
                    className={`flex items-center justify-between p-3 rounded-xl text-xs font-bold transition-all cursor-pointer touch-manipulation active:scale-95 ${
                      currentPage === 'messages'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-slate-50 text-slate-800 hover:bg-slate-100 border border-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <MessageSquare className={`w-4 h-4 shrink-0 ${currentPage === 'messages' ? 'text-white' : 'text-slate-600'}`} />
                      <span className="truncate">Messages</span>
                    </div>
                    {unreadMessages > 0 && (
                      <span className="px-1.5 py-0.5 text-[9px] bg-emerald-600 text-white rounded-full font-black">
                        {unreadMessages}
                      </span>
                    )}
                  </button>

                  {/* Saved Articles / Bookmarks */}
                  <button
                    type="button"
                    onClick={() => {
                      handleNavClick('blog');
                      setBookmarksDrawerOpen(true);
                    }}
                    className="flex items-center justify-between p-3 rounded-xl text-xs font-bold bg-slate-50 text-slate-800 hover:bg-slate-100 border border-slate-100 transition-all cursor-pointer touch-manipulation active:scale-95"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Bookmark className="w-4 h-4 text-amber-500 shrink-0" />
                      <span className="truncate">Saved</span>
                    </div>
                    {bookmarks.length > 0 && (
                      <span className="px-1.5 py-0.5 text-[9px] bg-blue-600 text-white rounded-full font-black">
                        {bookmarks.length}
                      </span>
                    )}
                  </button>

                  {/* Ask Gifted (Q&A) */}
                  <button
                    type="button"
                    onClick={() => handleNavClick('ask-gifted')}
                    className={`flex items-center gap-2.5 p-3 rounded-xl text-xs font-bold transition-all cursor-pointer touch-manipulation active:scale-95 ${
                      currentPage === 'ask-gifted'
                        ? 'bg-purple-600 text-white shadow-sm'
                        : 'bg-slate-50 text-slate-800 hover:bg-slate-100 border border-slate-100'
                    }`}
                  >
                    <HelpCircle className={`w-4 h-4 shrink-0 ${currentPage === 'ask-gifted' ? 'text-white' : 'text-purple-600'}`} />
                    <span className="truncate">Ask Gifted</span>
                  </button>

                  {/* Topic Categories */}
                  <button
                    type="button"
                    onClick={() => handleNavClick('categories')}
                    className={`flex items-center gap-2.5 p-3 rounded-xl text-xs font-bold transition-all cursor-pointer touch-manipulation active:scale-95 ${
                      currentPage === 'categories'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-slate-50 text-slate-800 hover:bg-slate-100 border border-slate-100'
                    }`}
                  >
                    <Layers className={`w-4 h-4 shrink-0 ${currentPage === 'categories' ? 'text-white' : 'text-indigo-600'}`} />
                    <span className="truncate">Categories</span>
                  </button>
                </div>
              </div>

              {/* Informational Links */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
                  About &amp; Advisory
                </span>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleNavClick('about')}
                    className={`flex items-center gap-2 p-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer touch-manipulation ${
                      currentPage === 'about' ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>About Us</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleNavClick('contact')}
                    className={`flex items-center gap-2 p-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer touch-manipulation ${
                      currentPage === 'contact' ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>Contact Us</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleNavClick('privacy')}
                    className={`flex items-center gap-2 p-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer touch-manipulation ${
                      currentPage === 'privacy' ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>Privacy Policy</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleNavClick('terms')}
                    className={`flex items-center gap-2 p-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer touch-manipulation ${
                      currentPage === 'terms' ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>Terms of Service</span>
                  </button>
                </div>
              </div>

              {/* Educational Categories Quick Browse */}
              {categories.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Top Topics
                    </span>
                    <button
                      type="button"
                      onClick={() => handleNavClick('categories')}
                      className="text-[10px] font-bold text-blue-600 hover:underline cursor-pointer touch-manipulation"
                    >
                      View All →
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {categories.slice(0, 6).map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleNavClick('blog', { category: cat.slug })}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 text-[11px] font-medium transition-colors cursor-pointer touch-manipulation"
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Drawer Footer Actions */}
            {currentUser && (
              <div className="p-4 border-t border-slate-200 bg-slate-50/50 space-y-2 shrink-0">
                {/* Student Logout Button */}
                <button
                  id="btn-student-menu-logout"
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logoutStudent();
                  }}
                  className="w-full py-3 px-4 bg-rose-50 hover:bg-rose-100 text-rose-700 hover:text-rose-800 border border-rose-200 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer touch-manipulation active:scale-98 shadow-2xs"
                  title="Logout from student account"
                >
                  <LogOut className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Logout</span>
                  {currentUser?.fullName && (
                    <span className="text-[11px] font-normal text-rose-500 truncate max-w-[160px]">
                      ({currentUser.fullName})
                    </span>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
});
