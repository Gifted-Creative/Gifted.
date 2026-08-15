import React from 'react';
import { Home, Compass, PlusCircle, MessageSquare, Bell, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';

interface MobileNavProps {
  currentTab: string;
  onSelectTab: (tab: string, meta?: any) => void;
  onOpenCreatePost: () => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({
  currentTab,
  onSelectTab,
  onOpenCreatePost,
}) => {
  const { user, openAuthModal } = useAuth();
  const { unreadCount, unreadMessagesCount } = useNotifications();

  return (
    <nav
      id="mobile-bottom-nav"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0B1120]/95 backdrop-blur-lg border-t border-slate-800 px-2 py-2 flex items-center justify-around text-slate-400"
    >
      <button
        onClick={() => onSelectTab('feed')}
        className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition-colors ${
          currentTab === 'feed' ? 'text-blue-400 font-semibold' : 'hover:text-slate-200'
        }`}
      >
        <Home className="w-5 h-5" />
        <span className="text-[10px]">Home</span>
      </button>

      <button
        onClick={() => onSelectTab('explore')}
        className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition-colors ${
          currentTab === 'explore' ? 'text-blue-400 font-semibold' : 'hover:text-slate-200'
        }`}
      >
        <Compass className="w-5 h-5" />
        <span className="text-[10px]">Explore</span>
      </button>

      {/* Central Create Button */}
      <button
        onClick={() => {
          if (!user) {
            openAuthModal('signup');
          } else {
            onOpenCreatePost();
          }
        }}
        className="flex flex-col items-center justify-center -mt-5"
      >
        <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 text-white flex items-center justify-center shadow-lg shadow-blue-900/40 border-2 border-[#0B1120] active:scale-95 transition-transform">
          <PlusCircle className="w-6 h-6" />
        </div>
        <span className="text-[10px] mt-0.5 text-blue-300 font-medium">Post</span>
      </button>

      <button
        onClick={() => {
          if (!user) openAuthModal('login');
          else onSelectTab('messages');
        }}
        className={`relative flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition-colors ${
          currentTab === 'messages' ? 'text-blue-400 font-semibold' : 'hover:text-slate-200'
        }`}
      >
        <MessageSquare className="w-5 h-5" />
        {unreadMessagesCount > 0 && (
          <span className="absolute top-0 right-1 min-w-[16px] h-[16px] rounded-full bg-blue-500 text-white text-[9px] font-bold flex items-center justify-center px-0.5">
            {unreadMessagesCount > 9 ? '9+' : unreadMessagesCount}
          </span>
        )}
        <span className="text-[10px]">Chat</span>
      </button>

      <button
        onClick={() => {
          if (!user) openAuthModal('login');
          else onSelectTab('notifications');
        }}
        className={`relative flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition-colors ${
          currentTab === 'notifications' ? 'text-indigo-400 font-semibold' : 'hover:text-slate-200'
        }`}
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-1 min-w-[16px] h-[16px] rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center px-0.5">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
        <span className="text-[10px]">Alerts</span>
      </button>

      <button
        onClick={() => {
          if (!user) openAuthModal('login');
          else onSelectTab('profile', { username: user.username });
        }}
        className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition-colors ${
          currentTab === 'profile' ? 'text-blue-400 font-semibold' : 'hover:text-slate-200'
        }`}
      >
        {user ? (
          <img
            src={user.avatar}
            alt={user.name}
            className="w-5 h-5 rounded-full object-cover border border-slate-700"
            referrerPolicy="no-referrer"
          />
        ) : (
          <User className="w-5 h-5" />
        )}
        <span className="text-[10px]">{user ? 'Me' : 'Account'}</span>
      </button>
    </nav>
  );
};
