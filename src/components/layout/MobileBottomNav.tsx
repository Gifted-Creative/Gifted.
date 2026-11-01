import React from 'react';
import { PageRoute } from '../../types';
import { 
  Compass, 
  Users, 
  BookOpen, 
  Award, 
  Menu 
} from 'lucide-react';

interface MobileBottomNavProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute, params?: Record<string, string>) => void;
  onOpenMenu: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = React.memo(({
  currentPage,
  onNavigate,
  onOpenMenu
}) => {
  const isHomeActive = currentPage === 'home';
  const isConnectActive = currentPage === 'connect' || currentPage === 'community';
  const isUpdatesActive = currentPage === 'blog' || currentPage === 'article';
  const isScholarshipsActive = currentPage === 'scholarships';

  return (
    <nav
      id="mobile-bottom-navigation-bar"
      aria-label="Mobile Bottom Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 pt-1.5 pb-[calc(0.45rem+env(safe-area-inset-bottom,0px))] px-3 flex items-center justify-around shadow-lg select-none"
    >
      {/* 1. Home */}
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className={`relative flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all duration-200 cursor-pointer touch-manipulation active:scale-95 ${
          isHomeActive
            ? 'text-blue-700 font-extrabold bg-blue-50/90 shadow-2xs border border-blue-200/60'
            : 'text-slate-500 hover:text-slate-800 font-medium'
        }`}
        aria-label="Navigate to Home"
      >
        <Compass className={`w-5 h-5 shrink-0 transition-transform duration-200 ${isHomeActive ? 'scale-110 text-blue-600' : ''}`} />
        <span className="text-[10px] mt-0.5 tracking-tight leading-none">Home</span>
        {isHomeActive && (
          <span className="w-1.5 h-1 rounded-full bg-blue-600 mt-0.5 animate-in zoom-in-50 duration-200" />
        )}
      </button>

      {/* 2. Student Connect */}
      <button
        type="button"
        onClick={() => onNavigate('connect')}
        className={`relative flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all duration-200 cursor-pointer touch-manipulation active:scale-95 ${
          isConnectActive
            ? 'text-indigo-700 font-extrabold bg-indigo-50/90 shadow-2xs border border-indigo-200/60'
            : 'text-slate-500 hover:text-slate-800 font-medium'
        }`}
        aria-label="Navigate to Student Connect"
      >
        <Users className={`w-5 h-5 shrink-0 transition-transform duration-200 ${isConnectActive ? 'scale-110 text-indigo-600' : ''}`} />
        <span className="text-[10px] mt-0.5 tracking-tight leading-none">Connect</span>
        {isConnectActive && (
          <span className="w-1.5 h-1 rounded-full bg-indigo-600 mt-0.5 animate-in zoom-in-50 duration-200" />
        )}
      </button>

      {/* 3. Updates & Guides */}
      <button
        type="button"
        onClick={() => onNavigate('blog')}
        className={`relative flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all duration-200 cursor-pointer touch-manipulation active:scale-95 ${
          isUpdatesActive
            ? 'text-blue-700 font-extrabold bg-blue-50/90 shadow-2xs border border-blue-200/60'
            : 'text-slate-500 hover:text-slate-800 font-medium'
        }`}
        aria-label="Navigate to Updates and Guides"
      >
        <BookOpen className={`w-5 h-5 shrink-0 transition-transform duration-200 ${isUpdatesActive ? 'scale-110 text-blue-600' : ''}`} />
        <span className="text-[10px] mt-0.5 tracking-tight leading-none">Updates</span>
        {isUpdatesActive && (
          <span className="w-1.5 h-1 rounded-full bg-blue-600 mt-0.5 animate-in zoom-in-50 duration-200" />
        )}
      </button>

      {/* 4. Scholarships */}
      <button
        type="button"
        onClick={() => onNavigate('scholarships')}
        className={`relative flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all duration-200 cursor-pointer touch-manipulation active:scale-95 ${
          isScholarshipsActive
            ? 'text-amber-700 font-extrabold bg-amber-50/90 shadow-2xs border border-amber-200/60'
            : 'text-slate-500 hover:text-slate-800 font-medium'
        }`}
        aria-label="Navigate to Scholarships"
      >
        <Award className={`w-5 h-5 shrink-0 transition-transform duration-200 ${isScholarshipsActive ? 'scale-110 text-amber-600' : ''}`} />
        <span className="text-[10px] mt-0.5 tracking-tight leading-none">Scholarships</span>
        {isScholarshipsActive && (
          <span className="w-1.5 h-1 rounded-full bg-amber-600 mt-0.5 animate-in zoom-in-50 duration-200" />
        )}
      </button>

      {/* 5. Menu Drawer Trigger */}
      <button
        type="button"
        onClick={onOpenMenu}
        className="flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl text-slate-500 hover:text-slate-900 font-medium transition-colors cursor-pointer touch-manipulation active:scale-95"
        aria-label="Open full portal menu"
      >
        <Menu className="w-5 h-5 shrink-0" />
        <span className="text-[10px] mt-0.5 tracking-tight leading-none">Menu</span>
      </button>
    </nav>
  );
});
