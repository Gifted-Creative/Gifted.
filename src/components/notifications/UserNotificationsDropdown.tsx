import React, { useState, useRef, useEffect } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { PageRoute, AppNotification } from '../../types';
import {
  Bell,
  CheckCheck,
  Trash2,
  ExternalLink,
  MessageSquare,
  AtSign,
  Heart,
  UserPlus,
  Mail,
  Sparkles,
  ShieldCheck,
  Clock,
  PackageCheck,
  X
} from 'lucide-react';

interface UserNotificationsDropdownProps {
  onNavigate: (page: PageRoute, params?: Record<string, string>) => void;
}

export const UserNotificationsDropdown: React.FC<UserNotificationsDropdownProps> = ({
  onNavigate,
}) => {
  const {
    userNotifications,
    unreadUserNotificationsCount,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification,
    currentUser,
  } = useAdmin();

  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleNotificationClick = (notif: AppNotification) => {
    markNotificationAsRead(notif.id);
    setIsOpen(false);

    if (notif.articleSlug) {
      onNavigate('article', { slug: notif.articleSlug });
      // Scroll to comments after navigation
      setTimeout(() => {
        const commentsEl = document.getElementById('comments-section');
        if (commentsEl) {
          commentsEl.scrollIntoView({ behavior: 'smooth' });
        }
      }, 300);
    } else if (notif.link === 'article' && notif.articleSlug) {
      onNavigate('article', { slug: notif.articleSlug });
    } else if (notif.link === 'messages' || notif.type === 'new_message') {
      const recipientId =
        notif.senderId ||
        (notif.targetUserId && notif.targetUserId !== currentUser?.id
          ? notif.targetUserId
          : undefined) ||
        'admin';
      onNavigate('messages', { recipientId });
    } else if (notif.type === 'friend_accepted') {
      const partnerId =
        notif.senderId ||
        (notif.targetUserId && notif.targetUserId !== currentUser?.id
          ? notif.targetUserId
          : undefined);
      if (partnerId) {
        onNavigate('messages', { recipientId: partnerId });
      } else {
        onNavigate('community', { tab: 'connections' });
      }
    } else if (notif.type === 'friend_request') {
      onNavigate('community', {
        tab: 'requests',
        studentId: notif.senderId || '',
      });
    } else if (notif.link === 'community' || notif.link === 'connect') {
      onNavigate('community', notif.senderId ? { studentId: notif.senderId } : {});
    } else if (notif.link === 'admissions') {
      onNavigate('admissions');
    } else if (notif.link === 'scholarships') {
      onNavigate('scholarships');
    } else if (notif.link === 'orders' || notif.type === 'service_update' || notif.type === 'service') {
      onNavigate('orders', notif.orderReference ? { reference: notif.orderReference } : {});
    } else if (notif.link) {
      onNavigate(notif.link as PageRoute);
    }
  };

  const getNotificationIcon = (type: AppNotification['type']) => {
    switch (type) {
      case 'comment_reply':
        return <MessageSquare className="w-3.5 h-3.5 text-blue-600" />;
      case 'mention':
        return <AtSign className="w-3.5 h-3.5 text-indigo-600" />;
      case 'comment_like':
        return <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />;
      case 'new_message':
        return <Mail className="w-3.5 h-3.5 text-emerald-600" />;
      case 'friend_request':
      case 'friend_accepted':
        return <UserPlus className="w-3.5 h-3.5 text-violet-600" />;
      case 'service_update':
      case 'service':
        return <PackageCheck className="w-3.5 h-3.5 text-blue-600" />;
      case 'breaking':
      case 'breaking_news':
        return <Sparkles className="w-3.5 h-3.5 text-amber-500" />;
      default:
        return <Bell className="w-3.5 h-3.5 text-blue-500" />;
    }
  };

  const formatTimeAgo = (dateString: string) => {
    try {
      const date = new Date(dateString);
      const now = new Date();
      const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

      if (seconds < 60) return 'Just now';
      const minutes = Math.floor(seconds / 60);
      if (minutes < 60) return `${minutes}m ago`;
      const hours = Math.floor(minutes / 60);
      if (hours < 24) return `${hours}h ago`;
      const days = Math.floor(hours / 24);
      if (days < 7) return `${days}d ago`;
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch {
      return 'Recently';
    }
  };

  return (
    <div className="relative shrink-0" ref={dropdownRef}>
      {/* Bell Trigger Button */}
      <button
        id="btn-user-notifications"
        onClick={() => setIsOpen(!isOpen)}
        className={`relative p-1.5 sm:p-2 md:p-2.5 rounded-xl transition-all cursor-pointer touch-manipulation active:scale-90 shrink-0 ${
          isOpen
            ? 'bg-blue-100 text-blue-700'
            : 'text-slate-600 hover:text-blue-600 hover:bg-slate-100'
        }`}
        aria-label="View notifications and mentions"
        title="Notifications & Mentions"
      >
        <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
        {unreadUserNotificationsCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-3.5 h-3.5 px-1 bg-rose-600 text-white text-[9px] font-extrabold rounded-full flex items-center justify-center animate-pulse shadow-xs">
            {unreadUserNotificationsCount > 99 ? '99+' : unreadUserNotificationsCount}
          </span>
        )}
      </button>

      {/* Notifications Popover Dropdown */}
      {isOpen && (
        <div
          id="user-notifications-popover"
          className="absolute right-0 top-full mt-2 w-80 sm:w-96 max-w-[calc(100vw-1.5rem)] bg-white rounded-2xl shadow-2xl border border-slate-200 p-0 z-50 animate-in fade-in zoom-in-95 overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3.5 bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-600/40 border border-blue-400/30 flex items-center justify-center text-blue-300">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-xs sm:text-sm font-heading leading-tight">
                  Notification Center
                </h4>
                <p className="text-[10px] text-blue-200">
                  {currentUser.fullName} ({currentUser.status === 'undergraduate' ? 'Student' : 'Aspirant'})
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {unreadUserNotificationsCount > 0 && (
                <button
                  onClick={markAllNotificationsAsRead}
                  className="text-[11px] font-semibold text-blue-200 hover:text-white bg-white/10 hover:bg-white/20 px-2 py-1 rounded-md transition-colors flex items-center gap-1"
                  title="Mark all as read"
                >
                  <CheckCheck className="w-3 h-3" />
                  <span>Read all</span>
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="text-slate-300 hover:text-white p-1 rounded-md hover:bg-white/10 transition-colors"
                aria-label="Close notifications"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* List of Notifications */}
          <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-100 divide-opacity-80">
            {userNotifications.length === 0 ? (
              <div className="py-12 px-6 text-center space-y-2">
                <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
                  <Bell className="w-6 h-6" />
                </div>
                <p className="text-xs font-bold text-slate-700">No notifications yet</p>
                <p className="text-[11px] text-slate-400 leading-relaxed max-w-xs mx-auto">
                  When other students reply to your comments, mention you with @, or like your responses, you will see alerts here.
                </p>
              </div>
            ) : (
              userNotifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => handleNotificationClick(notif)}
                  className={`p-3.5 flex items-start gap-3 cursor-pointer transition-colors relative ${
                    !notif.read
                      ? 'bg-blue-50/70 hover:bg-blue-100/60'
                      : 'hover:bg-slate-50'
                  }`}
                >
                  {/* Sender Avatar or Icon */}
                  <div className="relative shrink-0 mt-0.5">
                    {notif.senderAvatar ? (
                      <img
                        src={notif.senderAvatar}
                        alt={notif.senderName || 'Sender'}
                        className="w-8 h-8 rounded-full object-cover border border-slate-200"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center">
                        {getNotificationIcon(notif.type)}
                      </div>
                    )}
                    <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-white shadow-xs flex items-center justify-center border border-slate-200">
                      {getNotificationIcon(notif.type)}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0 pr-6">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h5
                        className={`text-xs font-bold leading-tight ${
                          !notif.read ? 'text-blue-950 font-extrabold' : 'text-slate-800'
                        }`}
                      >
                        {notif.title}
                      </h5>
                      {!notif.read && (
                        <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                      {notif.message}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5 text-[10px] text-slate-400 font-medium">
                      <span className="flex items-center gap-0.5">
                        <Clock className="w-3 h-3" />
                        {formatTimeAgo(notif.createdAt)}
                      </span>
                      {notif.articleSlug && (
                        <span className="text-blue-600 font-semibold flex items-center gap-0.5">
                          View discussion <ExternalLink className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Delete Item */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteNotification(notif.id);
                    }}
                    className="absolute top-3 right-3 text-slate-400 hover:text-rose-600 p-1 rounded hover:bg-slate-200/50 transition-colors"
                    title="Dismiss"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Footer Quick Action */}
          <div className="p-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs">
            <button
              onClick={() => {
                setIsOpen(false);
                onNavigate('community');
              }}
              className="text-blue-600 hover:text-blue-700 font-bold text-[11px] transition-colors"
            >
              👥 Open Student Community
            </button>
            <button
              onClick={() => {
                setIsOpen(false);
                onNavigate('messages');
              }}
              className="text-slate-600 hover:text-slate-900 font-semibold text-[11px] transition-colors"
            >
              💬 Messages Desk
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
