import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, MessageSquare, Heart, UserPlus, Bell, Sparkles, MessageCircle } from 'lucide-react';
import { useNotifications, ToastItem } from '../../context/NotificationContext';

export const NotificationToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useNotifications();

  const getIcon = (type: string) => {
    switch (type) {
      case 'message':
        return <MessageCircle className="w-4 h-4 text-blue-400" />;
      case 'comment':
      case 'comment_reply':
        return <MessageSquare className="w-4 h-4 text-indigo-400" />;
      case 'reaction':
        return <Heart className="w-4 h-4 text-rose-400 fill-rose-400" />;
      case 'friend_request':
      case 'friend_accept':
      case 'follow':
        return <UserPlus className="w-4 h-4 text-emerald-400" />;
      default:
        return <Sparkles className="w-4 h-4 text-amber-400" />;
    }
  };

  return (
    <div
      id="notification-toast-container"
      className="fixed top-5 right-4 sm:right-6 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <NotificationToastCard key={toast.id} toast={toast} onDismiss={() => dismissToast(toast.id)} />
        ))}
      </AnimatePresence>
    </div>
  );
};

const NotificationToastCard: React.FC<{ toast: ToastItem; onDismiss: () => void }> = ({
  toast,
  onDismiss,
}) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -20, scale: 0.9, rotate: -2 }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
        rotate: [0, 1.5, -1.5, 0.8, -0.5, 0],
      }}
      exit={{ opacity: 0, scale: 0.85, x: 50, transition: { duration: 0.2 } }}
      transition={{
        type: 'spring',
        stiffness: 380,
        damping: 22,
        duration: 0.5,
      }}
      onClick={() => {
        if (toast.onClick) toast.onClick();
        onDismiss();
      }}
      className="pointer-events-auto bg-[#0F172A]/95 text-white backdrop-blur-md border border-indigo-500/40 rounded-xl shadow-2xl p-3.5 flex items-start gap-3 cursor-pointer hover:border-indigo-400 transition-colors group relative overflow-hidden"
    >
      {/* Decorative gradient highlight */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-blue-500 via-indigo-400 to-purple-500" />

      {/* Actor avatar / icon */}
      <div className="relative shrink-0 mt-0.5">
        {toast.actorAvatar ? (
          <img
            src={toast.actorAvatar}
            alt={toast.actorName || 'User'}
            className="w-10 h-10 rounded-full object-cover border border-indigo-300/40"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="w-10 h-10 rounded-full bg-indigo-900/80 border border-indigo-500/40 flex items-center justify-center">
            <Bell className="w-5 h-5 text-indigo-300" />
          </div>
        )}
        <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center shadow-xs">
          {toast.type === 'message' ? (
            <MessageCircle className="w-3 h-3 text-blue-400" />
          ) : toast.type === 'reaction' ? (
            <Heart className="w-3 h-3 text-rose-400 fill-rose-400" />
          ) : toast.type === 'friend_request' ? (
            <UserPlus className="w-3 h-3 text-emerald-400" />
          ) : (
            <MessageSquare className="w-3 h-3 text-indigo-400" />
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 pr-4">
        <div className="flex items-center gap-1.5 mb-0.5">
          <span className="text-xs font-semibold text-indigo-200 tracking-wide uppercase">
            {toast.title}
          </span>
        </div>
        <p className="text-xs text-slate-200 line-clamp-2 leading-snug">
          {toast.message}
        </p>
        <span className="text-[10px] text-slate-400 mt-1 block">Tap to view</span>
      </div>

      {/* Close button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onDismiss();
        }}
        className="text-slate-400 hover:text-white p-1 rounded-md hover:bg-slate-800 transition-colors shrink-0"
      >
        <X className="w-4 h-4" />
      </button>
    </motion.div>
  );
};
