import React, { useState, useEffect } from 'react';
import { PageRoute } from '../../types';
import { MessageSquare, X, ArrowRight, Mic } from 'lucide-react';

interface IncomingMessageData {
  messageId: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  content: string;
  isVoiceNote?: boolean;
}

interface IncomingMessageNotificationProps {
  onNavigate: (page: PageRoute, params?: Record<string, string>) => void;
}

export const IncomingMessageNotification: React.FC<IncomingMessageNotificationProps> = ({
  onNavigate,
}) => {
  const [notification, setNotification] = useState<IncomingMessageData | null>(null);

  useEffect(() => {
    let timeout: any = null;

    const handleIncoming = (e: Event) => {
      const customEvent = e as CustomEvent<IncomingMessageData>;
      if (customEvent.detail) {
        setNotification(customEvent.detail);

        if (timeout) clearTimeout(timeout);
        timeout = setTimeout(() => {
          setNotification(null);
        }, 6000);
      }
    };

    window.addEventListener('gec_incoming_message', handleIncoming);
    return () => {
      window.removeEventListener('gec_incoming_message', handleIncoming);
      if (timeout) clearTimeout(timeout);
    };
  }, []);

  if (!notification) return null;

  const handleOpenChat = () => {
    const recipientId = notification.senderId;
    setNotification(null);
    onNavigate('messages', { recipientId });
  };

  return (
    <div
      id="incoming-message-notification-banner"
      className="fixed top-4 right-4 z-50 max-w-sm w-full bg-slate-900/95 backdrop-blur-md text-white p-3.5 rounded-2xl shadow-2xl border border-blue-500/40 animate-in fade-in slide-in-from-top-4 duration-300 pointer-events-auto"
      role="alert"
      aria-live="polite"
    >
      <div className="flex items-start gap-3">
        {notification.senderAvatar ? (
          <img
            src={notification.senderAvatar}
            alt={notification.senderName}
            className="w-10 h-10 rounded-xl object-cover shrink-0 border border-blue-400/40 shadow-xs mt-0.5"
          />
        ) : (
          <div className="w-10 h-10 rounded-xl bg-blue-600/30 text-blue-400 flex items-center justify-center shrink-0 border border-blue-500/30 mt-0.5">
            <MessageSquare className="w-5 h-5" />
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-blue-400">
              New Message
            </span>
            <button
              type="button"
              onClick={() => setNotification(null)}
              className="p-1 text-slate-400 hover:text-white rounded-lg transition-colors"
              aria-label="Dismiss message notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <h5 className="font-bold text-sm text-slate-100 truncate mt-0.5">
            {notification.senderName}
          </h5>

          <p className="text-xs text-slate-300 mt-1 line-clamp-2 leading-relaxed flex items-center gap-1">
            {notification.isVoiceNote && <Mic className="w-3.5 h-3.5 text-blue-400 shrink-0" />}
            <span>{notification.content}</span>
          </p>

          <div className="mt-2.5 flex items-center justify-end">
            <button
              type="button"
              onClick={handleOpenChat}
              className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-3 py-1.5 rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <span>Reply</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
