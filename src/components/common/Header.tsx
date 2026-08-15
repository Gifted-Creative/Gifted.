import React, { useState, useRef, useEffect } from 'react';
import { Search, Bell, MessageSquare, Shield, LogOut, Settings, User as UserIcon, Bookmark, PlusCircle, Check, Users, Sparkles, ChevronDown } from 'lucide-react';
import { Logo } from './Logo';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { soundManager } from '../../lib/audio';

interface HeaderProps {
  currentTab: string;
  onSelectTab: (tab: string, meta?: any) => void;
  onOpenCreatePost: () => void;
  onSearchQuery?: (q: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onSelectTab,
  onOpenCreatePost,
  onSearchQuery,
}) => {
  const { user, logout, switchUser, openAuthModal } = useAuth();
  const { unreadCount, unreadMessagesCount } = useNotifications();

  const [searchVal, setSearchVal] = useState('');
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [testSwitcherOpen, setTestSwitcherOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const profileRef = useRef<HTMLDivElement>(null);
  const testRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileDropdownOpen(false);
      }
      if (testRef.current && !testRef.current.contains(e.target as Node)) {
        setTestSwitcherOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchVal.trim()) {
      onSelectTab('explore', { query: searchVal.trim() });
      if (onSearchQuery) onSearchQuery(searchVal.trim());
    }
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundManager.setEnabled(next);
    if (next) soundManager.playReactionSound();
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0B1120]/95 backdrop-blur-md border-b border-slate-800/80 text-white transition-all">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand & Logo */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => onSelectTab('feed')}
            className="flex items-center gap-2 text-left group cursor-pointer focus:outline-none"
          >
            <Logo size="md" />
          </button>
        </div>

        {/* Global Search Bar (Desktop/Tablet) */}
        <form
          onSubmit={handleSearchSubmit}
          className="hidden md:flex flex-1 max-w-md mx-4 relative items-center"
        >
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
          <input
            id="global-search-input"
            type="text"
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            placeholder="Search Gifted for people, #hashtags, posts..."
            className="w-full pl-10 pr-4 py-2 bg-slate-900/90 border border-slate-700/80 rounded-full text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all shadow-inner"
          />
        </form>

        {/* Action Controls & Navigation */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Quick Multi-User Test Switcher (Allows seamless verification of User A vs User B vs Admin) */}
          <div className="relative" ref={testRef}>
            <button
              id="test-switcher-btn"
              onClick={() => setTestSwitcherOpen(!testSwitcherOpen)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-blue-950/80 hover:bg-blue-900 border border-blue-600/40 text-blue-300 text-xs font-medium transition-colors shadow-xs"
              title="Test multi-user interaction"
            >
              <Users className="w-3.5 h-3.5 text-blue-400" />
              <span className="hidden sm:inline">Switch User</span>
              <ChevronDown className="w-3 h-3" />
            </button>

            {testSwitcherOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95">
                <div className="px-2.5 py-1.5 border-b border-slate-800 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Test Multi-User Real-time Mode
                </div>
                <div className="flex flex-col gap-1 mt-1">
                  <button
                    onClick={() => {
                      switchUser('musa');
                      setTestSwitcherOpen(false);
                    }}
                    className={`flex items-center justify-between px-2.5 py-2 rounded-lg text-xs transition-colors ${
                      user?.username === 'musa'
                        ? 'bg-blue-600/20 text-blue-300 font-semibold border border-blue-500/30'
                        : 'text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-400" />
                      <span>User A: Musa Al-Amin (@musa)</span>
                    </div>
                    {user?.username === 'musa' && <Check className="w-3.5 h-3.5 text-blue-400" />}
                  </button>

                  <button
                    onClick={() => {
                      switchUser('zara');
                      setTestSwitcherOpen(false);
                    }}
                    className={`flex items-center justify-between px-2.5 py-2 rounded-lg text-xs transition-colors ${
                      user?.username === 'zara'
                        ? 'bg-purple-600/20 text-purple-300 font-semibold border border-purple-500/30'
                        : 'text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-400" />
                      <span>User B: Zara Chen (@zara)</span>
                    </div>
                    {user?.username === 'zara' && <Check className="w-3.5 h-3.5 text-purple-400" />}
                  </button>

                  <button
                    onClick={() => {
                      switchUser('sophia');
                      setTestSwitcherOpen(false);
                    }}
                    className={`flex items-center justify-between px-2.5 py-2 rounded-lg text-xs transition-colors ${
                      user?.username === 'sophia'
                        ? 'bg-amber-600/20 text-amber-300 font-semibold border border-amber-500/30'
                        : 'text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Shield className="w-3 h-3 text-amber-400" />
                      <span>Admin: Sophia Davis (@sophia)</span>
                    </div>
                    {user?.username === 'sophia' && <Check className="w-3.5 h-3.5 text-amber-400" />}
                  </button>

                  <div className="border-t border-slate-800 my-1" />
                  <button
                    onClick={() => {
                      openAuthModal('signup');
                      setTestSwitcherOpen(false);
                    }}
                    className="flex items-center gap-2 px-2.5 py-1.5 text-xs text-blue-400 hover:bg-slate-800 rounded-lg text-left"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>Create Fresh Independent Account</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Sound Effect Toggle */}
          <button
            onClick={handleToggleSound}
            className={`p-2 rounded-lg transition-colors text-xs border ${
              soundEnabled
                ? 'bg-slate-800/80 text-blue-400 border-slate-700'
                : 'bg-slate-900 text-slate-500 border-slate-800'
            }`}
            title={soundEnabled ? 'Chime sound enabled' : 'Chime sound muted'}
          >
            <Sparkles className="w-4 h-4" />
          </button>

          {/* User Logged In Actions */}
          {user ? (
            <>
              {/* Create Post Fast Button */}
              <button
                id="header-create-post-btn"
                onClick={onOpenCreatePost}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-md shadow-blue-900/20 active:scale-95 transition-all"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Post</span>
              </button>

              {/* Messages Badge */}
              <button
                id="header-messages-btn"
                onClick={() => onSelectTab('messages')}
                className={`relative p-2 rounded-lg transition-colors ${
                  currentTab === 'messages'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300'
                }`}
                title="Messages"
              >
                <MessageSquare className="w-4 h-4" />
                {unreadMessagesCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full bg-blue-500 text-[10px] font-bold text-white flex items-center justify-center px-1 animate-pulse shadow-sm">
                    {unreadMessagesCount > 9 ? '9+' : unreadMessagesCount}
                  </span>
                )}
              </button>

              {/* Notifications Badge */}
              <button
                id="header-notifications-btn"
                onClick={() => onSelectTab('notifications')}
                className={`relative p-2 rounded-lg transition-colors ${
                  currentTab === 'notifications'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300'
                }`}
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full bg-rose-500 text-[10px] font-bold text-white flex items-center justify-center px-1 animate-pulse shadow-sm">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {/* Profile Avatar & Dropdown Menu */}
              <div className="relative" ref={profileRef}>
                <button
                  id="header-profile-menu-btn"
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-2 p-1 rounded-full hover:ring-2 hover:ring-blue-500/50 transition-all"
                >
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-8 h-8 rounded-full object-cover border border-slate-700"
                    referrerPolicy="no-referrer"
                  />
                </button>

                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-slate-900 border border-slate-700/80 rounded-xl shadow-2xl py-1.5 z-50 animate-in fade-in zoom-in-95 text-slate-200">
                    <div className="px-3.5 py-2.5 border-b border-slate-800">
                      <p className="text-sm font-semibold text-white leading-tight truncate">{user.name}</p>
                      <p className="text-xs text-slate-400 truncate">@{user.username}</p>
                    </div>

                    <div className="py-1">
                      <button
                        onClick={() => {
                          onSelectTab('profile', { username: user.username });
                          setProfileDropdownOpen(false);
                        }}
                        className="w-full px-3.5 py-2 text-left text-xs hover:bg-slate-800 flex items-center gap-2.5"
                      >
                        <UserIcon className="w-4 h-4 text-blue-400" />
                        <span>My Profile</span>
                      </button>

                      <button
                        onClick={() => {
                          onSelectTab('saved');
                          setProfileDropdownOpen(false);
                        }}
                        className="w-full px-3.5 py-2 text-left text-xs hover:bg-slate-800 flex items-center gap-2.5"
                      >
                        <Bookmark className="w-4 h-4 text-indigo-400" />
                        <span>Saved Posts</span>
                      </button>

                      {user.isAdmin && (
                        <button
                          onClick={() => {
                            onSelectTab('admin');
                            setProfileDropdownOpen(false);
                          }}
                          className="w-full px-3.5 py-2 text-left text-xs hover:bg-slate-800 flex items-center gap-2.5 text-amber-300 font-medium"
                        >
                          <Shield className="w-4 h-4 text-amber-400" />
                          <span>Admin Dashboard</span>
                        </button>
                      )}

                      <button
                        onClick={() => {
                          onSelectTab('settings');
                          setProfileDropdownOpen(false);
                        }}
                        className="w-full px-3.5 py-2 text-left text-xs hover:bg-slate-800 flex items-center gap-2.5"
                      >
                        <Settings className="w-4 h-4 text-slate-400" />
                        <span>Settings & Privacy</span>
                      </button>
                    </div>

                    <div className="border-t border-slate-800 pt-1">
                      <button
                        onClick={() => {
                          logout();
                          setProfileDropdownOpen(false);
                        }}
                        className="w-full px-3.5 py-2 text-left text-xs hover:bg-rose-950/40 text-rose-400 flex items-center gap-2.5"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Log Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <button
                id="header-login-btn"
                onClick={() => openAuthModal('login')}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-200 hover:text-white hover:bg-slate-800 transition-colors"
              >
                Log In
              </button>
              <button
                id="header-signup-btn"
                onClick={() => openAuthModal('signup')}
                className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-md transition-all"
              >
                Join Gifted
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
