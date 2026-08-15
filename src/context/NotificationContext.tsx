import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Notification, Message } from '../types';
import { api } from '../lib/api';
import { soundManager } from '../lib/audio';
import { useAuth } from './AuthContext';

export interface ToastItem {
  id: string;
  title: string;
  message: string;
  actorAvatar?: string;
  actorName?: string;
  type: string;
  targetId?: string;
  targetType?: string;
  onClick?: () => void;
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  unreadMessagesCount: number;
  toasts: ToastItem[];
  dismissToast: (id: string) => void;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
  refreshMessagesCount: () => Promise<void>;
  onNavigateTarget?: (type: string, id: string) => void;
  setOnNavigateTarget: (fn: (type: string, id: string) => void) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [unreadMessagesCount, setUnreadMessagesCount] = useState<number>(0);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [navigateCallback, setNavigateCallback] = useState<((type: string, id: string) => void) | null>(null);

  const setOnNavigateTarget = useCallback((fn: (type: string, id: string) => void) => {
    setNavigateCallback(() => fn);
  }, []);

  const refreshNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const res = await api.getNotifications();
      setNotifications(res.notifications);
      setUnreadCount(res.unreadCount);
    } catch {}
  }, [user]);

  const refreshMessagesCount = useCallback(async () => {
    if (!user) return;
    try {
      const res = await api.getConversations();
      const totalUnread = res.conversations.reduce((acc, conv) => acc + (conv.unreadCount || 0), 0);
      setUnreadMessagesCount(totalUnread);
    } catch {}
  }, [user]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((item: Omit<ToastItem, 'id'>) => {
    const id = 'toast_' + Math.random().toString(36).substring(2, 9);
    const newToast: ToastItem = { ...item, id };

    setToasts((prev) => [newToast, ...prev.slice(0, 3)]); // Keep max 4 popups

    // Play pleasant audio chime
    if (item.type === 'message') {
      soundManager.playMessagePop();
    } else {
      soundManager.playNotificationChime();
    }

    // Auto dismiss after 5.5s
    setTimeout(() => {
      dismissToast(id);
    }, 5500);
  }, [dismissToast]);

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      setUnreadMessagesCount(0);
      setToasts([]);
      return;
    }

    refreshNotifications();
    refreshMessagesCount();

    // Listen to real-time notification events
    const unsubNotif = api.on('notification', (notif: Notification) => {
      setNotifications((prev) => [notif, ...prev]);
      setUnreadCount((prev) => prev + 1);

      addToast({
        title: notif.title,
        message: notif.message,
        actorAvatar: notif.actor.avatar,
        actorName: notif.actor.name,
        type: notif.type,
        targetId: notif.targetId,
        targetType: notif.targetType,
        onClick: () => {
          if (navigateCallback && notif.targetType && notif.targetId) {
            navigateCallback(notif.targetType, notif.targetId);
          }
        },
      });
    });

    // Listen to real-time incoming messages
    const unsubMsg = api.on('new_message', (data: { message: Message; conversationId: string }) => {
      if (data.message.recipientId === user.id) {
        setUnreadMessagesCount((prev) => prev + 1);

        // If not in notification center, also show a quick toast if not already handled
        refreshMessagesCount();
      }
    });

    const unsubRead = api.on('messages_read', () => {
      refreshMessagesCount();
    });

    return () => {
      unsubNotif();
      unsubMsg();
      unsubRead();
    };
  }, [user, addToast, refreshNotifications, refreshMessagesCount, navigateCallback]);

  const markAsRead = async (id: string) => {
    await api.markNotificationRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
  };

  const markAllAsRead = async () => {
    await api.markAllNotificationsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        unreadMessagesCount,
        toasts,
        dismissToast,
        markAsRead,
        markAllAsRead,
        refreshNotifications,
        refreshMessagesCount,
        onNavigateTarget: navigateCallback || undefined,
        setOnNavigateTarget,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};
