import React, { useState, useRef, useEffect } from 'react';
import { Logo } from '../common/Logo';
import { PageRoute } from '../../types';
import { useAdmin } from '../../context/AdminContext';
import { UserNotificationsDropdown } from '../notifications/UserNotificationsDropdown';
import { 
  Menu, 
  Search, 
  Bookmark, 
  MessageSquare, 
  MessageCircle, 
  Command
} from 'lucide-react';

interface AppTopHeaderProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute, params?: Record<string, string>) => void;
  onOpenSearch: () => void;
  onOpenSignup?: () => void;
  onToggleMobileMenu: () => void;
}

export const AppTopHeader: React.FC<AppTopHeaderProps> = React.memo(({
  currentPage,
  onNavigate,
  onOpenSearch,
  onOpenSignup,
  onToggleMobileMenu
}) => {
  const { 
    currentUser, 
    hasUserSignedUp, 
    bookmarks, 
    settings, 
    articles,
    getStudentUnreadMessagesCount 
  } = useAdmin();

  const [bookmarksOpen, setBookmarksOpen] = useState(false);
  const bookmarksRef = useRef<HTMLDivElement>(null);

  const unreadMessages = currentUser ? getStudentUnreadMessagesCount(currentUser.id) : 0;
  const bookmarkedArticles = articles.filter(a => bookmarks.includes(a.id));

  // Close bookmarks popover on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (bookmarksRef.current && !bookmarksRef.current.contains(e.target as Node)) {
        setBookmarksOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header 
      id="main-app-top-header"
      className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200/90 h-16 sm:h-18 px-3 sm:px-4 md:px-6 flex items-center justify-between gap-2 sm:gap-4 w-full select-none"
    >
      {/* ========================================================= */}
      {/* 1. LEFT UTILITY: Menu toggle (Mobile/Tablet) & Search     */}
      {/* ========================================================= */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        {/* Mobile & Tablet Drawer Trigger Button */}
        <button
          id="btn-navbar-menu-left"
          type="button"
          onClick={onToggleMobileMenu}
          className="lg:hidden p-2 rounded-xl text-slate-800 hover:text-blue-600 hover:bg-slate-100 border border-slate-200 shadow-2xs flex items-center justify-center transition-colors cursor-pointer touch-manipulation active:scale-95 shrink-0"
          aria-label="Open portal navigation menu"
          title="Portal Menu (☰)"
        >
          <Menu className="w-5 h-5 text-slate-900" />
        </button>

        {/* Mobile & Tablet Branding (Visible < 1024px) */}
        <div 
          className="lg:hidden cursor-pointer touch-manipulation active:scale-[0.98] transition-transform shrink-0"
          onClick={() => onNavigate('home')}
          title="Gifted Educational Consultants Home"
        >
          <Logo size="sm" showTagline={false} />
        </div>

        {/* Desktop Quick Search Trigger Box (Visible on >= 1024px) */}
        <button
          type="button"
          onClick={onOpenSearch}
          className="hidden lg:flex items-center justify-between gap-2.5 text-slate-400 hover:text-slate-700 bg-slate-100/90 hover:bg-slate-200/70 border border-slate-200/90 px-3.5 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition-colors w-64 xl:w-80 shadow-2xs group"
          title="Search guides, cut-offs, news (Ctrl+K)"
        >
          <div className="flex items-center gap-2 truncate">
            <Search className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 transition-colors shrink-0" />
            <span className="truncate">Search guides, cut-offs, news...</span>
          </div>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono bg-white border border-slate-200 text-slate-500 rounded shadow-2xs">
            <Command className="w-2.5 h-2.5" /> K
          </kbd>
        </button>
      </div>

      {/* ========================================================= */}
      {/* 2. RIGHT UTILITY: High-Frequency Actions (Messages, Notifs)*/}
      {/* ========================================================= */}
      <div className="flex items-center justify-end gap-1.5 sm:gap-2 shrink-0">
        {/* Search trigger on mobile/tablet */}
        <button
          id="btn-navbar-search"
          type="button"
          onClick={onOpenSearch}
          className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-slate-100 transition-colors cursor-pointer touch-manipulation active:scale-95 shrink-0"
          aria-label="Search guides"
          title="Search"
        >
          <Search className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
        </button>

        {/* Direct Messages trigger */}
        <button
          id="btn-navbar-messages"
          type="button"
          onClick={() => onNavigate('messages')}
          className={`p-2 rounded-xl transition-all cursor-pointer touch-manipulation active:scale-95 relative shrink-0 ${
            currentPage === 'messages'
              ? 'text-blue-600 bg-blue-50 font-bold'
              : 'text-slate-600 hover:text-blue-600 hover:bg-slate-100'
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
        <UserNotificationsDropdown onNavigate={onNavigate} />

        {/* Saved Bookmarks Popover (Visible on md+ screens) */}
        <div className="relative hidden md:block shrink-0" ref={bookmarksRef}>
          <button
            id="btn-navbar-bookmarks"
            type="button"
            onClick={() => setBookmarksOpen(!bookmarksOpen)}
            className="p-2 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-slate-100 transition-colors cursor-pointer touch-manipulation active:scale-95 relative"
            aria-label="Saved Articles"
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
          {bookmarksOpen && (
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
                    No articles saved yet. Tap the bookmark icon on any guide to save.
                  </div>
                ) : (
                  bookmarkedArticles.map((art) => (
                    <div
                      key={art.id}
                      onClick={() => {
                        onNavigate('article', { slug: art.slug });
                        setBookmarksOpen(false);
                      }}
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

        {/* WhatsApp Channel Quick Link */}
        <a
          id="btn-navbar-whatsapp-channel"
          href={settings.whatsappChannelUrl || 'https://whatsapp.com/channel/0029VbBf2SP5a246eDe8XZ27'}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-bold p-2 sm:px-3 sm:py-2 rounded-xl shadow-2xs transition-all text-xs shrink-0 whitespace-nowrap active:scale-95 touch-manipulation cursor-pointer select-none"
          title="Join Gifted Educational Consultants WhatsApp Channel"
        >
          <MessageCircle className="w-4 h-4 fill-white shrink-0" />
          <span className="hidden sm:inline">WhatsApp Channel</span>
        </a>

        {/* Student Profile Quick Badge (Visible on xl+ screens) */}
        <button
          id="btn-navbar-student-profile"
          type="button"
          onClick={() => {
            if (!hasUserSignedUp && onOpenSignup) {
              onOpenSignup();
            } else {
              onNavigate('community');
            }
          }}
          className="hidden xl:flex items-center gap-2 p-1.5 pr-3 rounded-xl bg-slate-100/90 hover:bg-blue-50 border border-slate-200 text-left transition-all cursor-pointer touch-manipulation active:scale-95 shrink-0"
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
      </div>
    </header>
  );
});
