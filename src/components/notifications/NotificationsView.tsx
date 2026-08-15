import React, { useState } from 'react';
import {
  Bell,
  CheckCheck,
  MessageSquare,
  Heart,
  UserPlus,
  Sparkles,
  MessageCircle,
} from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { Notification } from '../../types';

interface NotificationsViewProps {
  onNavigateTarget?: (type: string, id: string) => void;
  onViewProfile?: (username: string) => void;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  onNavigateTarget,
  onViewProfile,
}) => {
  const { notifications, markAsRead, markAllAsRead } = useNotifications();
  const [filter, setFilter] = useState<'all' | 'unread' | 'reactions' | 'comments'>('all');

  const filtered = notifications.filter((n) => {
    if (filter === 'unread') return !n.read;
    if (filter === 'reactions') return n.type === 'reaction';
    if (filter === 'comments') return n.type === 'comment' || n.type === 'comment_reply';
    return true;
  });

  const getIcon = (type: string) => {
    switch (type) {
      case 'reaction':
        return <Heart className="w-4 h-4 text-rose-400 fill-rose-400" />;
      case 'comment':
      case 'comment_reply':
        return <MessageSquare className="w-4 h-4 text-indigo-400" />;
      case 'friend_request':
      case 'friend_accept':
      case 'follow':
        return <UserPlus className="w-4 h-4 text-emerald-400" />;
      case 'message':
        return <MessageCircle className="w-4 h-4 text-blue-400" />;
      default:
        return <Sparkles className="w-4 h-4 text-amber-400" />;
    }
  };

  const formatDate = (iso: string) => {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-4 pb-20">
      {/* Top Header */}
      <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-4 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-indigo-400" />
          <h1 className="text-base font-bold text-white">Notifications</h1>
        </div>

        <button
          onClick={markAllAsRead}
          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition-colors"
        >
          <CheckCheck className="w-3.5 h-3.5 text-blue-400" />
          <span>Mark all as read</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 bg-slate-900/80 border border-slate-800 rounded-2xl p-1.5 overflow-x-auto scrollbar-none">
        {['all', 'unread', 'reactions', 'comments'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f as any)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all ${
              filter === f ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <div className="flex flex-col gap-2">
        {filtered.length === 0 ? (
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 text-center text-slate-400 text-xs flex flex-col items-center gap-2">
            <Bell className="w-6 h-6 text-slate-600" />
            <p>No notifications in this filter.</p>
          </div>
        ) : (
          filtered.map((notif) => (
            <div
              key={notif.id}
              onClick={() => {
                if (!notif.read) markAsRead(notif.id);
                if (onNavigateTarget && notif.targetType && notif.targetId) {
                  onNavigateTarget(notif.targetType, notif.targetId);
                }
              }}
              className={`p-3.5 rounded-2xl border transition-all flex items-start gap-3 cursor-pointer ${
                !notif.read
                  ? 'bg-indigo-950/20 border-indigo-500/40 text-white'
                  : 'bg-slate-900/80 border-slate-800/80 text-slate-300 hover:bg-slate-800/60'
              }`}
            >
              {/* Actor avatar */}
              <div className="relative shrink-0 mt-0.5">
                <img
                  src={notif.actor.avatar}
                  alt={notif.actor.name}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onViewProfile) onViewProfile(notif.actor.username);
                  }}
                  className="w-10 h-10 rounded-full object-cover border border-slate-700 hover:ring-2 hover:ring-indigo-400 transition-all"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center shadow-xs">
                  {getIcon(notif.type)}
                </div>
              </div>

              {/* Text content */}
              <div className="flex-1 min-w-0">
                <p className="text-xs text-slate-100 leading-snug">
                  <strong className="font-bold text-white hover:underline">
                    {notif.actor.name}
                  </strong>{' '}
                  {notif.message}
                </p>
                <span className="text-[10px] text-slate-400 mt-1 block">
                  {formatDate(notif.createdAt)}
                </span>
              </div>

              {!notif.read && (
                <div className="w-2 h-2 rounded-full bg-indigo-500 shrink-0 mt-2" />
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
