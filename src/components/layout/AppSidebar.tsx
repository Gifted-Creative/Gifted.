import React, { useMemo } from 'react';
import { Logo } from '../common/Logo';
import { PageRoute } from '../../types';
import { useAdmin } from '../../context/AdminContext';
import { 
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
  ChevronRight,
  Sparkles,
  ShieldCheck,
  FileText,
  PackageCheck
} from 'lucide-react';

interface AppSidebarProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute, params?: Record<string, string>) => void;
  onOpenSearch: () => void;
  onOpenSignup?: () => void;
}

export const AppSidebar: React.FC<AppSidebarProps> = React.memo(({
  currentPage,
  onNavigate,
  onOpenSignup
}) => {
  const { 
    currentUser, 
    logoutStudent, 
    bookmarks, 
    settings, 
    getStudentUnreadMessagesCount,
    getStudentOrders
  } = useAdmin();

  const unreadMessages = currentUser ? getStudentUnreadMessagesCount(currentUser.id) : 0;
  const myOrders = currentUser ? getStudentOrders(currentUser.id) : [];
  const activeOrdersCount = myOrders.filter(
    (o) => o.status === 'processing' || o.status === 'pending' || o.status === 'awaiting_information'
  ).length;

  return (
    <aside 
      id="desktop-app-sidebar"
      aria-label="Application Sidebar Navigation"
      className="hidden lg:flex flex-col w-64 xl:w-72 h-screen sticky top-0 bg-white border-r border-slate-200/90 z-30 select-none shrink-0 shadow-2xs"
    >
      {/* ========================================================= */}
      {/* 1. BRAND / LOGO AREA (Dedicated, Independent at Top)        */}
      {/* ========================================================= */}
      <div className="p-5 border-b border-slate-100 flex items-center justify-between shrink-0">
        <div 
          className="cursor-pointer touch-manipulation active:scale-[0.98] transition-transform"
          onClick={() => onNavigate('home')}
          title="Gifted Educational Consultants - Home"
        >
          <Logo size="md" />
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. PRIMARY VERTICAL DESTINATIONS (Scrollable Hierarchy)    */}
      {/* ========================================================= */}
      <nav 
        className="flex-1 overflow-y-auto px-3.5 py-4 space-y-1.5 focus:outline-none"
        aria-label="Main Navigation Destinations"
      >
        <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Core Destinations
        </div>

        {/* Home */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs xl:text-sm font-semibold transition-all cursor-pointer touch-manipulation text-left ${
            currentPage === 'home'
              ? 'bg-blue-600 text-white font-bold shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
          }`}
        >
          <Compass className={`w-4 h-4 shrink-0 ${currentPage === 'home' ? 'text-white' : 'text-blue-600'}`} />
          <span className="truncate">Home</span>
        </button>

        {/* Scholarships */}
        <button
          type="button"
          onClick={() => onNavigate('scholarships')}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs xl:text-sm font-semibold transition-all cursor-pointer touch-manipulation text-left ${
            currentPage === 'scholarships'
              ? 'bg-amber-600 text-white font-bold shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
          }`}
        >
          <Award className={`w-4 h-4 shrink-0 ${currentPage === 'scholarships' ? 'text-white' : 'text-amber-500'}`} />
          <span className="truncate">Scholarships</span>
        </button>

        {/* Student Connect */}
        <button
          id="nav-connect-button"
          type="button"
          onClick={() => onNavigate('connect')}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs xl:text-sm font-semibold transition-all cursor-pointer touch-manipulation text-left ${
            currentPage === 'connect' || currentPage === 'community'
              ? 'bg-indigo-600 text-white font-bold shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
          }`}
        >
          <Users className={`w-4 h-4 shrink-0 ${currentPage === 'connect' || currentPage === 'community' ? 'text-white' : 'text-indigo-500'}`} />
          <span className="truncate">Student Connect</span>
        </button>

        {/* Updates & News */}
        <button
          type="button"
          onClick={() => onNavigate('blog')}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs xl:text-sm font-semibold transition-all cursor-pointer touch-manipulation text-left ${
            currentPage === 'blog' || currentPage === 'article'
              ? 'bg-blue-600 text-white font-bold shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
          }`}
        >
          <BookOpen className={`w-4 h-4 shrink-0 ${currentPage === 'blog' || currentPage === 'article' ? 'text-white' : 'text-blue-500'}`} />
          <span className="truncate">Updates &amp; Guides</span>
        </button>

        {/* Admission Hub */}
        <button
          type="button"
          onClick={() => onNavigate('admissions')}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs xl:text-sm font-semibold transition-all cursor-pointer touch-manipulation text-left ${
            currentPage === 'admissions'
              ? 'bg-blue-600 text-white font-bold shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
          }`}
        >
          <GraduationCap className={`w-4 h-4 shrink-0 ${currentPage === 'admissions' ? 'text-white' : 'text-blue-600'}`} />
          <span className="truncate">Admission Hub</span>
        </button>

        {/* CBT Practice Hub */}
        <button
          type="button"
          onClick={() => onNavigate('cbt')}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs xl:text-sm font-semibold transition-all cursor-pointer touch-manipulation text-left ${
            currentPage === 'cbt'
              ? 'bg-blue-600 text-white font-bold shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
          }`}
        >
          <FileText className={`w-4 h-4 shrink-0 ${currentPage === 'cbt' ? 'text-white' : 'text-blue-600'}`} />
          <span className="truncate">CBT Practice Hub</span>
          <span className="ml-auto text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
            UTME
          </span>
        </button>

        {/* Services & Store */}
        <button
          type="button"
          onClick={() => onNavigate('services')}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs xl:text-sm font-semibold transition-all cursor-pointer touch-manipulation text-left ${
            currentPage === 'services'
              ? 'bg-emerald-600 text-white font-bold shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
          }`}
        >
          <ShoppingBag className={`w-4 h-4 shrink-0 ${currentPage === 'services' ? 'text-white' : 'text-emerald-600'}`} />
          <span className="truncate">Services &amp; Store</span>
        </button>

        {/* My Orders & Tracking */}
        <button
          id="nav-my-orders-button"
          type="button"
          onClick={() => onNavigate('orders')}
          className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs xl:text-sm font-semibold transition-all cursor-pointer touch-manipulation text-left ${
            currentPage === 'orders'
              ? 'bg-blue-600 text-white font-bold shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <PackageCheck className={`w-4 h-4 shrink-0 ${currentPage === 'orders' ? 'text-white' : 'text-blue-600'}`} />
            <span className="truncate">My Orders</span>
          </div>
          {activeOrdersCount > 0 && (
            <span className="px-2 py-0.5 text-[10px] bg-blue-100 text-blue-700 rounded-full font-bold">
              {activeOrdersCount}
            </span>
          )}
        </button>

        {/* Direct Messages */}
        <button
          type="button"
          onClick={() => onNavigate('messages')}
          className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs xl:text-sm font-semibold transition-all cursor-pointer touch-manipulation text-left ${
            currentPage === 'messages'
              ? 'bg-blue-600 text-white font-bold shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <MessageSquare className={`w-4 h-4 shrink-0 ${currentPage === 'messages' ? 'text-white' : 'text-slate-500'}`} />
            <span className="truncate">Messages</span>
          </div>
          {unreadMessages > 0 && (
            <span className="px-2 py-0.5 text-[10px] bg-emerald-600 text-white rounded-full font-black shadow-2xs">
              {unreadMessages > 99 ? '99+' : unreadMessages}
            </span>
          )}
        </button>

        {/* Ask Gifted (Q&A) */}
        <button
          type="button"
          onClick={() => onNavigate('ask-gifted')}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs xl:text-sm font-semibold transition-all cursor-pointer touch-manipulation text-left ${
            currentPage === 'ask-gifted'
              ? 'bg-purple-600 text-white font-bold shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
          }`}
        >
          <HelpCircle className={`w-4 h-4 shrink-0 ${currentPage === 'ask-gifted' ? 'text-white' : 'text-purple-600'}`} />
          <span className="truncate">Ask Gifted (Q&amp;A)</span>
        </button>

        {/* Topic Categories */}
        <button
          type="button"
          onClick={() => onNavigate('categories')}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs xl:text-sm font-semibold transition-all cursor-pointer touch-manipulation text-left ${
            currentPage === 'categories'
              ? 'bg-blue-600 text-white font-bold shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
          }`}
        >
          <Layers className={`w-4 h-4 shrink-0 ${currentPage === 'categories' ? 'text-white' : 'text-amber-600'}`} />
          <span className="truncate">Topic Categories</span>
        </button>

        {/* Saved Guides (Bookmarks) */}
        <button
          type="button"
          onClick={() => onNavigate('blog')}
          className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs xl:text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 transition-all cursor-pointer touch-manipulation text-left"
        >
          <div className="flex items-center gap-3 min-w-0">
            <Bookmark className="w-4 h-4 shrink-0 text-amber-500" />
            <span className="truncate">Saved Guides</span>
          </div>
          {bookmarks.length > 0 && (
            <span className="px-2 py-0.5 text-[10px] bg-blue-100 text-blue-700 rounded-full font-bold">
              {bookmarks.length}
            </span>
          )}
        </button>

        {/* ========================================================= */}
        {/* 3. SECONDARY ADVISORY SECTION (Lower Hierarchy)           */}
        {/* ========================================================= */}
        <div className="pt-4 mt-2 border-t border-slate-100 space-y-1">
          <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Advisory &amp; Support
          </div>

          {/* VIP WhatsApp Broadcast Channel */}
          <a
            href={settings.whatsappChannelUrl || 'https://whatsapp.com/channel/0029VbBf2SP5a246eDe8XZ27'}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-xs hover:from-emerald-500 hover:to-teal-600 transition-all active:scale-[0.98] select-none"
            title="Join Official WhatsApp Broadcast Channel"
          >
            <div className="flex items-center gap-2 min-w-0">
              <MessageCircle className="w-4 h-4 fill-white shrink-0" />
              <div className="min-w-0">
                <span className="text-xs font-bold block truncate">WhatsApp Channel</span>
                <span className="text-[10px] text-emerald-100 block truncate">Instant Post-UTME drops</span>
              </div>
            </div>
            <span className="bg-white text-emerald-800 text-[9px] font-extrabold px-1.5 py-0.5 rounded shrink-0 ml-1">
              JOIN
            </span>
          </a>

          {/* About Gifted */}
          <button
            type="button"
            onClick={() => onNavigate('about')}
            className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer touch-manipulation text-left ${
              currentPage === 'about' ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100/70'
            }`}
          >
            <Info className="w-3.5 h-3.5 shrink-0 text-slate-400" />
            <span className="truncate">About Gifted</span>
          </button>

          {/* Contact & Consultations */}
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer touch-manipulation text-left ${
              currentPage === 'contact' ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100/70'
            }`}
          >
            <Phone className="w-3.5 h-3.5 shrink-0 text-slate-400" />
            <span className="truncate">Contact Us</span>
          </button>

          {/* Privacy & Terms */}
          <div className="flex items-center gap-2 px-3.5 pt-1 text-[11px] text-slate-400">
            <button
              type="button"
              onClick={() => onNavigate('privacy')}
              className="hover:text-slate-700 hover:underline cursor-pointer"
            >
              Privacy
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={() => onNavigate('terms')}
              className="hover:text-slate-700 hover:underline cursor-pointer"
            >
              Terms
            </button>
          </div>
        </div>
      </nav>

      {/* ========================================================= */}
      {/* 4. PINNED BOTTOM ACCOUNT / LOGOUT AREA                    */}
      {/* ========================================================= */}
      <div className="p-3 border-t border-slate-200/90 bg-slate-50/80 shrink-0">
        {currentUser ? (
          <div className="space-y-2">
            <div 
              onClick={() => onNavigate('community')}
              className="flex items-center justify-between p-2 rounded-xl bg-white hover:bg-blue-50/50 border border-slate-200 transition-all cursor-pointer touch-manipulation group"
              title="View Student Profile"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={
                    currentUser.avatar ||
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
                  }
                  alt={currentUser.fullName}
                  className="w-8 h-8 rounded-full object-cover border border-slate-300 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate leading-tight group-hover:text-blue-600 transition-colors">
                    {currentUser.fullName}
                  </p>
                  <p className="text-[10px] text-blue-600 font-semibold truncate capitalize leading-none mt-0.5">
                    {currentUser.status === 'undergraduate' ? 'Undergraduate' : 'Aspirant'}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all shrink-0" />
            </div>

            <button
              id="btn-student-menu-logout"
              type="button"
              onClick={() => logoutStudent()}
              className="w-full py-2 px-3 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-98 shadow-2xs"
              title="Logout from student account"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-600 shrink-0" />
              <span>Logout Account</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              if (onOpenSignup) onOpenSignup();
              else onNavigate('connect');
            }}
            className="w-full py-2.5 px-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs active:scale-98"
          >
            <Users className="w-4 h-4" />
            <span>Join Student Portal</span>
          </button>
        )}
      </div>
    </aside>
  );
});
