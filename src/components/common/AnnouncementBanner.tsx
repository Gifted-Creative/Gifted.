import React, { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { Megaphone, X, ArrowRight } from 'lucide-react';
import { PageRoute } from '../../types';
import { stripMarkdown } from '../../lib/editorialContent';

interface AnnouncementBannerProps {
  onNavigate: (page: PageRoute, params?: Record<string, string>) => void;
}

export const AnnouncementBanner: React.FC<AnnouncementBannerProps> = ({ onNavigate }) => {
  const { settings } = useAdmin();
  const [dismissed, setDismissed] = useState(false);

  if (!settings.announcementActive || !settings.announcementText || dismissed) {
    return null;
  }

  const handleBannerClick = () => {
    if (settings.announcementLink) {
      if (settings.announcementLink.startsWith('/')) {
        const routeName = settings.announcementLink.replace('/', '') as PageRoute;
        onNavigate(routeName || 'admissions');
      } else {
        window.open(settings.announcementLink, '_blank');
      }
    } else {
      onNavigate('blog');
    }
  };

  const tickerItem = (
    <span className="inline-flex items-center gap-2 shrink-0">
      <span className="font-semibold">{stripMarkdown(settings.announcementText)}</span>
      <ArrowRight className="w-3.5 h-3.5 inline shrink-0 opacity-80 group-hover:translate-x-0.5 transition-transform" />
      <span className="opacity-40 mx-3">·</span>
    </span>
  );

  return (
    <aside 
      id="site-announcement-banner"
      aria-label="Breaking Educational Alert"
      className="bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 text-white text-xs sm:text-sm font-medium py-2 px-3 sm:px-4 sticky top-0 z-40 shadow-sm transition-all w-full select-none overflow-hidden"
    >
      <div className="w-full max-w-7xl mx-auto flex items-center justify-between gap-3 min-w-0">
        
        {/* 1. Left Fixed Alert Badge */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 text-white font-extrabold text-[10px] sm:text-[11px] uppercase tracking-wider shrink-0 shadow-2xs">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-200 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
            </span>
            <Megaphone className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
            <span className="hidden min-[420px]:inline">Breaking Alert</span>
            <span className="min-[420px]:hidden">Alert</span>
          </span>
        </div>

        {/* 2. Smooth Marquee Headline Track (Only headline scrolls, rest is completely stable) */}
        <div 
          onClick={handleBannerClick}
          className="overflow-hidden min-w-0 flex-1 relative flex items-center cursor-pointer group py-0.5"
          title="Click to read verified announcement"
        >
          <div className="animate-ticker-marquee flex items-center text-xs sm:text-sm text-white/95 group-hover:text-white">
            {tickerItem}
            {tickerItem}
            {tickerItem}
            {tickerItem}
          </div>
        </div>

        {/* 3. Right Dismiss Button */}
        <button
          onClick={() => setDismissed(true)}
          className="p-1 sm:p-1.5 text-white/80 hover:text-white hover:bg-white/15 rounded-lg transition-colors shrink-0 cursor-pointer touch-manipulation active:scale-90"
          aria-label="Dismiss banner"
          title="Dismiss banner"
        >
          <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </button>
      </div>
    </aside>
  );
};
