import React, { useEffect } from 'react';
import { PageRoute } from '../../types';
import { useAdmin } from '../../context/AdminContext';
import { 
  X, 
  Compass, 
  Award, 
  Users, 
  BookOpen, 
  GraduationCap, 
  ShoppingBag, 
  MessageSquare, 
  HelpCircle, 
  Layers, 
  Bookmark, 
  MessageCircle, 
  Info, 
  Phone, 
  LogOut, 
  ChevronDown, 
  ArrowRight,
  ShieldCheck,
  FileText,
  PackageCheck
} from 'lucide-react';

interface MobileMenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentPage: PageRoute;
  onNavigate: (page: PageRoute, params?: Record<string, string>) => void;
  onOpenSignup?: () => void;
}

export const MobileMenuDrawer: React.FC<MobileMenuDrawerProps> = React.memo(({
  isOpen,
  onClose,
  currentPage,
  onNavigate,
  onOpenSignup
}) => {
  const { 
    currentUser, 
    logoutStudent, 
    bookmarks, 
    categories, 
    settings, 
    getStudentUnreadMessagesCount,
    getStudentOrders
  } = useAdmin();

  const unreadMessages = currentUser ? getStudentUnreadMessagesCount(currentUser.id) : 0;
  const myOrders = currentUser ? getStudentOrders(currentUser.id) : [];
  const activeOrdersCount = myOrders.filter(
    (o) => o.status === 'processing' || o.status === 'pending' || o.status === 'awaiting_information'
  ).length;

  // Jitter-free body scroll lock
  useEffect(() => {
    if (isOpen) {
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
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleItemClick = (page: PageRoute, params?: Record<string, string>) => {
    onNavigate(page, params);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop overlay */}
      <div 
        className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs transition-opacity duration-200 animate-in fade-in"
        onClick={onClose}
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
              Portal Directory &amp; Menu
            </span>
          </div>
          <button
            id="btn-mobile-drawer-close"
            type="button"
            onClick={onClose}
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
              onClick={() => handleItemClick('community')}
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
                else handleItemClick('connect');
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
                onClick={() => handleItemClick('home')}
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
                onClick={() => handleItemClick('scholarships')}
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
                onClick={() => handleItemClick('connect')}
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
                onClick={() => handleItemClick('blog')}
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
                onClick={() => handleItemClick('admissions')}
                className={`flex items-center gap-2.5 p-3 rounded-xl text-xs font-bold transition-all cursor-pointer touch-manipulation active:scale-95 ${
                  currentPage === 'admissions'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-50 text-slate-800 hover:bg-slate-100 border border-slate-100'
                }`}
              >
                <GraduationCap className={`w-4 h-4 shrink-0 ${currentPage === 'admissions' ? 'text-white' : 'text-blue-600'}`} />
                <span className="truncate">Admissions</span>
              </button>

              {/* CBT Practice Hub */}
              <button
                type="button"
                onClick={() => handleItemClick('cbt')}
                className={`flex items-center gap-2.5 p-3 rounded-xl text-xs font-bold transition-all cursor-pointer touch-manipulation active:scale-95 ${
                  currentPage === 'cbt'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-50 text-slate-800 hover:bg-slate-100 border border-slate-100'
                }`}
              >
                <FileText className={`w-4 h-4 shrink-0 ${currentPage === 'cbt' ? 'text-white' : 'text-blue-600'}`} />
                <span className="truncate">CBT Practice</span>
              </button>

              {/* Services & Store */}
              <button
                type="button"
                onClick={() => handleItemClick('services')}
                className={`flex items-center gap-2.5 p-3 rounded-xl text-xs font-bold transition-all cursor-pointer touch-manipulation active:scale-95 ${
                  currentPage === 'services'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-50 text-slate-800 hover:bg-slate-100 border border-slate-100'
                }`}
              >
                <ShoppingBag className={`w-4 h-4 shrink-0 ${currentPage === 'services' ? 'text-white' : 'text-emerald-600'}`} />
                <span className="truncate">Services</span>
              </button>

              {/* My Orders & Tracking */}
              <button
                type="button"
                onClick={() => handleItemClick('orders')}
                className={`flex items-center justify-between p-3 rounded-xl text-xs font-bold transition-all cursor-pointer touch-manipulation active:scale-95 ${
                  currentPage === 'orders'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-50 text-slate-800 hover:bg-slate-100 border border-slate-100'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <PackageCheck className={`w-4 h-4 shrink-0 ${currentPage === 'orders' ? 'text-white' : 'text-blue-600'}`} />
                  <span className="truncate">My Orders</span>
                </div>
                {activeOrdersCount > 0 && (
                  <span className="px-1.5 py-0.5 text-[9px] bg-blue-600 text-white rounded-full font-black">
                    {activeOrdersCount}
                  </span>
                )}
              </button>

              {/* Messages */}
              <button
                type="button"
                onClick={() => handleItemClick('messages')}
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
                  handleItemClick('blog');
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
                onClick={() => handleItemClick('ask-gifted')}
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
                onClick={() => handleItemClick('categories')}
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
                onClick={() => handleItemClick('about')}
                className={`flex items-center gap-2 p-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer touch-manipulation ${
                  currentPage === 'about' ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>About Us</span>
              </button>

              <button
                type="button"
                onClick={() => handleItemClick('contact')}
                className={`flex items-center gap-2 p-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer touch-manipulation ${
                  currentPage === 'contact' ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>Contact Us</span>
              </button>

              <button
                type="button"
                onClick={() => handleItemClick('privacy')}
                className={`flex items-center gap-2 p-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer touch-manipulation ${
                  currentPage === 'privacy' ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>Privacy Policy</span>
              </button>

              <button
                type="button"
                onClick={() => handleItemClick('terms')}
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
                  onClick={() => handleItemClick('categories')}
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
                    onClick={() => handleItemClick('blog', { category: cat.slug })}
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
                onClose();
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
  );
});
