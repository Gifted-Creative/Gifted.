import React from 'react';
import {
  Home,
  Compass,
  Users2,
  MessageSquare,
  Bell,
  Bookmark,
  User,
  Shield,
  Settings,
  PlusCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';

interface SidebarProps {
  currentTab: string;
  onSelectTab: (tab: string, meta?: any) => void;
  onOpenCreatePost: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  onOpenCreatePost,
}) => {
  const { user, openAuthModal } = useAuth();
  const { unreadCount, unreadMessagesCount } = useNotifications();

  const navItems = [
    { id: 'feed', label: 'Home Feed', icon: Home },
    { id: 'explore', label: 'Explore & Search', icon: Compass },
    { id: 'communities', label: 'Communities', icon: Users2 },
    {
      id: 'messages',
      label: 'Messages',
      icon: MessageSquare,
      badge: unreadMessagesCount > 0 ? unreadMessagesCount : undefined,
      badgeColor: 'bg-blue-500',
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      badge: unreadCount > 0 ? unreadCount : undefined,
      badgeColor: 'bg-rose-500',
    },
    { id: 'saved', label: 'Saved Posts', icon: Bookmark },
    { id: 'profile', label: 'My Profile', icon: User, meta: { username: user?.username } },
  ];

  if (user?.isAdmin) {
    navItems.push({ id: 'admin', label: 'Admin Dashboard', icon: Shield });
  }

  navItems.push({ id: 'settings', label: 'Settings & Privacy', icon: Settings });

  return (
    <aside className="w-64 shrink-0 hidden lg:flex flex-col gap-4 sticky top-20 h-[calc(100vh-5.5rem)] pr-2">
      {/* Navigation Card */}
      <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800/80 rounded-2xl p-3 shadow-sm flex flex-col gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                if (!user && (item.id === 'messages' || item.id === 'notifications' || item.id === 'saved' || item.id === 'profile')) {
                  openAuthModal('login');
                  return;
                }
                onSelectTab(item.id, item.meta);
              }}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                isActive
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-900/20 font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-5 h-5 transition-transform group-hover:scale-110 ${
                    isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-400'
                  }`}
                />
                <span>{item.label}</span>
              </div>

              {item.badge !== undefined && (
                <span
                  className={`${item.badgeColor} text-white text-[11px] font-bold px-2 py-0.5 rounded-full shadow-xs`}
                >
                  {item.badge > 99 ? '99+' : item.badge}
                </span>
              )}
            </button>
          );
        })}

        {/* Post Button */}
        {user ? (
          <button
            id="sidebar-create-post-btn"
            onClick={onOpenCreatePost}
            className="mt-3 w-full py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-900/20 active:scale-98 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create Post</span>
          </button>
        ) : (
          <button
            onClick={() => openAuthModal('signup')}
            className="mt-3 w-full py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg transition-all"
          >
            <span>Join GIFTED</span>
          </button>
        )}
      </div>

      {/* Mini Profile Card / Guest Welcome */}
      {user && (
        <div
          onClick={() => onSelectTab('profile', { username: user.username })}
          className="bg-slate-900/60 hover:bg-slate-800/80 border border-slate-800/80 rounded-2xl p-3.5 cursor-pointer transition-all flex items-center gap-3"
        >
          <img
            src={user.avatar}
            alt={user.name}
            className="w-10 h-10 rounded-full object-cover border border-slate-700 shrink-0"
            referrerPolicy="no-referrer"
          />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-white truncate">{user.name}</p>
            <p className="text-[11px] text-slate-400 truncate">@{user.username}</p>
            <div className="flex items-center gap-3 text-[10px] text-slate-400 mt-1">
              <span>{user.followersCount} followers</span>
              <span>•</span>
              <span>{user.friendsCount} friends</span>
            </div>
          </div>
        </div>
      )}

      {/* Footer info */}
      <div className="px-3 text-[11px] text-slate-400 flex flex-wrap gap-x-2 gap-y-1">
        <button onClick={() => onSelectTab('explore')} className="hover:underline">Privacy</button>
        <span>•</span>
        <button onClick={() => onSelectTab('explore')} className="hover:underline">Terms</button>
        <span>•</span>
        <button onClick={() => onSelectTab('explore')} className="hover:underline">Community</button>
        <span>•</span>
        <span>© 2026 GIFTED</span>
      </div>
    </aside>
  );
};
