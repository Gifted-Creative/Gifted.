import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef, ReactNode } from 'react';
import {
  Article,
  Category,
  EducationalService,
  Scholarship,
  UniversityCutoff,
  Question,
  Comment,
  ServiceOrder,
  Subscriber,
  SiteSettings,
  SiteStats,
  StudentProfile,
  FriendRequest,
  DirectMessage,
  MessageAttachment,
  AppNotification,
} from '../types';
import {
  initialArticles,
  initialCategories,
  initialServices,
  initialScholarships,
  initialCutoffs,
  initialQuestions,
  initialComments,
  initialOrders,
  initialSubscribers,
  initialSettings,
  initialStats,
  initialStudents,
  initialFriendRequests,
  initialFriends,
  initialMessages,
  initialNotifications,
  ADMIN_DESK_PROFILE,
} from '../lib/initialData';
import { getRelevantArticleImage } from '../lib/relevantImages';
import { generateUniqueOrderReference } from '../lib/whatsapp';
import { scheduleStorageSave } from '../lib/storageQueue';

interface AdminContextType {
  // Auth
  isAdminLoggedIn: boolean;
  adminToken: string | null;
  loginAdmin: (passcodeOrUsername: string, password?: string) => Promise<{ success: boolean; message: string }>;
  loginAdminSecure: (username: string, password: string) => Promise<{ success: boolean; message: string }>;
  loginReporterSecure: (username: string, password: string) => Promise<{ success: boolean; message: string }>;
  logoutAdmin: () => void;
  logoutStudent: () => void;

  // Data Collections
  articles: Article[];
  categories: Category[];
  services: EducationalService[];
  scholarships: Scholarship[];
  cutoffs: UniversityCutoff[];
  questions: Question[];
  comments: Comment[];
  getArticleApprovedCommentsCount: (articleId: string) => number;
  orders: ServiceOrder[];
  subscribers: Subscriber[];
  settings: SiteSettings;
  stats: SiteStats;
  bookmarks: string[];

  // Student Community & Profiles
  currentUser: StudentProfile;
  currentUserStudent: StudentProfile;
  students: StudentProfile[];
  friendRequests: FriendRequest[];
  friends: string[];
  messages: DirectMessage[];
  notifications: AppNotification[];
  userNotifications: AppNotification[];
  unreadUserNotificationsCount: number;
  hasUserSignedUp: boolean;
  setHasUserSignedUp: (signedUp: boolean) => void;
  switchCurrentUser: (studentId: string) => void;
  registerStudent: (studentData: Partial<StudentProfile>) => StudentProfile;
  getFriendsList: (studentId?: string) => StudentProfile[];
  areStudentsConnected: (studentIdA?: string, studentIdB?: string) => boolean;
  createOrUpdateStudentProfile: (profile: Partial<StudentProfile>) => void;
  updateStudentProfile: (id: string, updates: Partial<StudentProfile>) => void;
  deleteStudentProfile: (id: string) => void;
  respondFriendRequest: (requestId: string, status: 'accepted' | 'declined') => void;
  markConversationAsRead: (partnerId: string) => void;
  broadcastNotification: (notif: { title: string; message: string; type?: AppNotification['type']; actionUrl?: string; link?: string }) => void;

  // Article Actions
  addArticle: (article: Omit<Article, 'id' | 'viewsCount' | 'likesCount'>) => Article;
  updateArticle: (id: string, article: Partial<Article>) => void;
  deleteArticle: (id: string) => void;
  incrementArticleViews: (id: string) => void;
  toggleArticleLike: (id: string) => void;
  isArticleLiked: (articleId: string) => boolean;
  toggleBookmark: (articleId: string) => void;
  isBookmarked: (articleId: string) => boolean;

  // Service Actions
  addService: (service: Omit<EducationalService, 'id'>) => void;
  updateService: (id: string, service: Partial<EducationalService>) => void;
  deleteService: (id: string) => void;

  // Stats Actions
  updateStats: (newStats: Partial<SiteStats>) => void;

  // Question & Forum Actions
  submitQuestion: (question: Omit<Question, 'id' | 'status' | 'createdAt' | 'upvotes'>) => void;
  answerQuestion: (id: string, answerText: string, answeredBy: string) => void;
  deleteQuestion: (id: string) => void;
  upvoteQuestion: (id: string) => void;

  // Comment Actions
  addComment: (comment: Omit<Comment, 'id' | 'createdAt' | 'likesCount' | 'approved'>) => Comment;
  approveComment: (id: string) => void;
  deleteComment: (id: string) => void;
  likeComment: (id: string) => void;
  toggleCommentLike: (id: string) => void;
  isCommentLiked: (commentId: string) => boolean;

  // Order Actions
  createOrder: (
    orderData: Omit<ServiceOrder, 'id' | 'status' | 'createdAt' | 'referenceNumber'> & {
      referenceNumber?: string;
      studentId?: string;
    }
  ) => Promise<ServiceOrder> | ServiceOrder;
  updateOrderStatus: (id: string, status: ServiceOrder['status'], progressNote?: string) => Promise<boolean> | void;
  updateOrder: (id: string, updates: Partial<ServiceOrder>) => Promise<boolean> | void;
  deleteOrder: (id: string) => Promise<boolean> | void;
  getStudentOrders: (studentId?: string) => ServiceOrder[];
  refreshOrders: () => Promise<void>;

  // Subscriber Actions
  subscribeNewsletter: (email: string, name?: string, categories?: string[]) => { success: boolean; message: string };
  unsubscribeNewsletter: (email: string) => void;
  deleteSubscriber: (id: string) => void;

  // Category Actions
  addCategory: (category: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, category: Partial<Category>) => void;
  deleteCategory: (id: string) => void;

  // Community & Social Actions
  updateCurrentUserProfile: (profile: Partial<StudentProfile>) => void;
  sendFriendRequest: (targetStudentId: string, message?: string) => { success: boolean; message: string };
  acceptFriendRequest: (requestId: string) => void;
  declineFriendRequest: (requestId: string) => void;
  cancelFriendRequest: (requestId: string) => void;
  removeFriend: (friendId: string) => void;
  sendPeerMessage: (
    receiverId: string,
    content: string,
    attachments?: MessageAttachment[],
    isVoiceNote?: boolean,
    voiceNoteDuration?: number
  ) => { success: boolean; message?: string };
  markPeerMessagesAsRead: (senderId: string) => void;

  // Messaging Actions (Student ↔ Admin)
  sendMessage: (
    receiverId: string, 
    content: string, 
    attachments?: MessageAttachment[], 
    isVoiceNote?: boolean, 
    voiceNoteDuration?: number
  ) => void;
  sendStudentMessage: (
    content: string,
    attachments?: MessageAttachment[],
    isVoiceNote?: boolean,
    voiceNoteDuration?: number
  ) => void;
  sendAdminReply: (
    studentId: string,
    content: string,
    attachments?: MessageAttachment[],
    isVoiceNote?: boolean,
    voiceNoteDuration?: number
  ) => void;
  markMessagesAsRead: (senderId: string) => void;
  markStudentMessagesAsReadByAdmin: (studentId: string) => void;
  markAdminMessagesAsReadByStudent: (studentId?: string) => void;
  getAdminUnreadMessagesCount: () => number;
  getStudentUnreadMessagesCount: (studentId?: string) => number;
  deleteMessage: (id: string) => void;
  clearConversation: (studentId: string) => void;
  activeChatRecipient: string | null;
  setActiveChatRecipient: (id: string | null) => void;
  retryFailedMessage: (messageId: string) => Promise<boolean>;
  refreshMessages: () => Promise<void>;

  // Notification Actions
  addNotification: (notif: Omit<AppNotification, 'id' | 'createdAt' | 'read'>) => void;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  deleteNotification: (id: string) => void;

  // Settings Actions
  updateSettings: (newSettings: Partial<SiteSettings>) => void;
  resetToDefaults: () => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

const ADMIN_STORAGE_KEYS = {
  AUTH: 'gec_admin_auth',
  AUTH_TOKEN: 'gec_admin_auth_token_v1',
  ARTICLES: 'gec_articles_v2',
  CATEGORIES: 'gec_categories_v1',
  SERVICES: 'gec_services_v1',
  SCHOLARSHIPS: 'gec_scholarships_v1',
  CUTOFFS: 'gec_cutoffs_v1',
  QUESTIONS: 'gec_questions_v1',
  COMMENTS: 'gec_comments_v2',
  LIKED_COMMENTS: 'gec_liked_comments_v1',
  HAS_SIGNED_UP: 'gec_has_signed_up_student_v1',
  ORDERS: 'gec_orders_v1',
  SUBSCRIBERS: 'gec_subscribers_v1',
  SETTINGS: 'gec_settings_v1',
  STATS: 'gec_stats_v1',
  BOOKMARKS: 'gec_bookmarks_v1',
  LIKED_ARTICLES: 'gec_liked_articles_v1',
  CURRENT_USER: 'gec_current_student_user_v1',
  STUDENTS: 'gec_students_v1',
  FRIEND_REQUESTS: 'gec_friend_requests_v1',
  FRIENDS: 'gec_friends_v1',
  MESSAGES: 'gec_messages_v1',
  NOTIFICATIONS: 'gec_notifications_v1',
  AI_WELCOMED: 'gec_ai_welcomed_students_v1',
  STUDENT_TOKEN: 'gec_student_token_v1',
};


const defaultCurrentStudent: StudentProfile = {
  id: 'currentUser',
  fullName: 'Ola Obanifemi',
  username: 'olaobanifemi',
  email: 'olaobanifemi@gmail.com',
  phone: '08134625695',
  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
  status: 'aspirant',
  targetInstitution: 'University of Ilorin (UNILORIN)',
  targetCourse: 'Medicine & Surgery',
  jambScore: '286',
  bio: 'Determined UTME 2026 candidate. Passionate about academic excellence and medical research.',
  location: 'Ilorin, Kwara State',
  joinedAt: '2026-08-20',
  isOnline: true,
  lastSeen: 'Active now',
};

// Helper utilities for error-resilient storage
const safeGetItem = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch (err) {
    console.warn(`[Storage] Failed to read ${key}:`, err);
    return null;
  }
};

const safeSetItem = (key: string, value: string): void => {
  try {
    localStorage.setItem(key, value);
  } catch (err) {
    console.warn(`[Storage] Failed to persist ${key} (quota or private mode):`, err);
  }
};

const safeRemoveItem = (key: string): void => {
  try {
    localStorage.removeItem(key);
  } catch (err) {
    console.warn(`[Storage] Failed to remove ${key}:`, err);
  }
};

export const AdminProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [adminToken, setAdminToken] = useState<string | null>(() => {
    return safeGetItem(ADMIN_STORAGE_KEYS.AUTH_TOKEN) || null;
  });

  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() => {
    const authFlag = safeGetItem(ADMIN_STORAGE_KEYS.AUTH) === 'true';
    const token = safeGetItem(ADMIN_STORAGE_KEYS.AUTH_TOKEN);
    return authFlag && Boolean(token);
  });

  const [articles, setArticles] = useState<Article[]>(() => {
    const saved = safeGetItem(ADMIN_STORAGE_KEYS.ARTICLES);
    if (!saved) return initialArticles;
    try {
      const parsed: Article[] = JSON.parse(saved);
      // Ensure verified test article is present at the top
      const existingIds = new Set(parsed.map((p) => p.id));
      const missingInitial = initialArticles.filter((init) => !existingIds.has(init.id));
      const combined = [...missingInitial, ...parsed];
      return combined.map((art) => ({
        ...art,
        coverImage: getRelevantArticleImage(art),
      }));
    } catch {
      return initialArticles;
    }
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = safeGetItem(ADMIN_STORAGE_KEYS.CATEGORIES);
    return saved ? JSON.parse(saved) : initialCategories;
  });

  const [services, setServices] = useState<EducationalService[]>(() => {
    const saved = safeGetItem(ADMIN_STORAGE_KEYS.SERVICES);
    return saved ? JSON.parse(saved) : initialServices;
  });

  const [scholarships] = useState<Scholarship[]>(() => {
    const saved = safeGetItem(ADMIN_STORAGE_KEYS.SCHOLARSHIPS);
    return saved ? JSON.parse(saved) : initialScholarships;
  });

  const [cutoffs] = useState<UniversityCutoff[]>(() => {
    const saved = safeGetItem(ADMIN_STORAGE_KEYS.CUTOFFS);
    return saved ? JSON.parse(saved) : initialCutoffs;
  });

  const [questions, setQuestions] = useState<Question[]>(() => {
    const saved = safeGetItem(ADMIN_STORAGE_KEYS.QUESTIONS);
    return saved ? JSON.parse(saved) : initialQuestions;
  });

  const [comments, setComments] = useState<Comment[]>(() => {
    const saved = safeGetItem(ADMIN_STORAGE_KEYS.COMMENTS);
    return saved ? JSON.parse(saved) : initialComments;
  });

  const [orders, setOrders] = useState<ServiceOrder[]>(() => {
    const saved = safeGetItem(ADMIN_STORAGE_KEYS.ORDERS);
    return saved ? JSON.parse(saved) : initialOrders;
  });

  const [subscribers, setSubscribers] = useState<Subscriber[]>(() => {
    const saved = safeGetItem(ADMIN_STORAGE_KEYS.SUBSCRIBERS);
    return saved ? JSON.parse(saved) : initialSubscribers;
  });

  const [settings, setSettings] = useState<SiteSettings>(() => {
    const saved = safeGetItem(ADMIN_STORAGE_KEYS.SETTINGS);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          ...initialSettings,
          ...parsed,
          whatsappNumber: (parsed.whatsappNumber && parsed.whatsappNumber.includes('8134625695')) ? parsed.whatsappNumber : '08134625695',
          contactPhone: (parsed.contactPhone && parsed.contactPhone.includes('8134625695')) ? parsed.contactPhone : '+234 813 462 5695',
          contactEmail: (parsed.contactEmail && parsed.contactEmail.includes('olaobanifemi@gmail.com')) ? parsed.contactEmail : 'olaobanifemi@gmail.com',
          whatsappChannelUrl: parsed.whatsappChannelUrl || 'https://whatsapp.com/channel/0029VbBf2SP5a246eDe8XZ27'
        };
      } catch {
        return initialSettings;
      }
    }
    return initialSettings;
  });

  const [stats, setStats] = useState<SiteStats>(() => {
    const saved = safeGetItem(ADMIN_STORAGE_KEYS.STATS);
    return saved ? JSON.parse(saved) : initialStats;
  });

  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    const saved = safeGetItem(ADMIN_STORAGE_KEYS.BOOKMARKS);
    return saved ? JSON.parse(saved) : [];
  });

  const [likedArticles, setLikedArticles] = useState<string[]>(() => {
    const saved = safeGetItem(ADMIN_STORAGE_KEYS.LIKED_ARTICLES);
    return saved ? JSON.parse(saved) : [];
  });

  const [likedComments, setLikedComments] = useState<string[]>(() => {
    const saved = safeGetItem(ADMIN_STORAGE_KEYS.LIKED_COMMENTS);
    return saved ? JSON.parse(saved) : [];
  });

  const [hasUserSignedUp, setHasUserSignedUp] = useState<boolean>(() => {
    return safeGetItem(ADMIN_STORAGE_KEYS.HAS_SIGNED_UP) === 'true';
  });

  // Student Community State - strictly sanitize away any legacy secrets
  const [currentUser, setCurrentUser] = useState<StudentProfile>(() => {
    const saved = safeGetItem(ADMIN_STORAGE_KEYS.CURRENT_USER);
    if (!saved) return defaultCurrentStudent;
    try {
      const parsed: StudentProfile = JSON.parse(saved);
      const { blueprintAccessCode, passwordHash, ...clean } = parsed;
      return clean;
    } catch {
      return defaultCurrentStudent;
    }
  });

  const [students, setStudents] = useState<StudentProfile[]>(() => {
    const saved = safeGetItem(ADMIN_STORAGE_KEYS.STUDENTS);
    if (!saved) return initialStudents;
    try {
      const parsed: StudentProfile[] = JSON.parse(saved);
      return parsed.map((s) => {
        const { blueprintAccessCode, passwordHash, ...clean } = s;
        return {
          ...clean,
          username: s.username || s.fullName.toLowerCase().replace(/[^a-z0-9]/g, ''),
        };
      });
    } catch {
      return initialStudents;
    }
  });

  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>(() => {
    const saved = safeGetItem(ADMIN_STORAGE_KEYS.FRIEND_REQUESTS);
    return saved ? JSON.parse(saved) : initialFriendRequests;
  });

  const [friends, setFriends] = useState<string[]>(() => {
    const saved = safeGetItem(ADMIN_STORAGE_KEYS.FRIENDS);
    return saved ? JSON.parse(saved) : initialFriends;
  });

  const [messages, setMessages] = useState<DirectMessage[]>(() => {
    const saved = safeGetItem(ADMIN_STORAGE_KEYS.MESSAGES);
    return saved ? JSON.parse(saved) : initialMessages;
  });

  const [welcomedStudents, setWelcomedStudents] = useState<string[]>(() => {
    const saved = safeGetItem(ADMIN_STORAGE_KEYS.AI_WELCOMED);
    return saved ? JSON.parse(saved) : ['currentUser'];
  });

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const saved = safeGetItem(ADMIN_STORAGE_KEYS.NOTIFICATIONS);
    return saved ? JSON.parse(saved) : initialNotifications;
  });

  // Real-time active chat tracking and notification deduplication
  const [activeChatRecipient, setActiveChatRecipient] = useState<string | null>(null);
  const activeChatRecipientRef = useRef<string | null>(null);
  activeChatRecipientRef.current = activeChatRecipient;

  const notifiedMessageIdsRef = useRef<Set<string>>(new Set());

  // High-performance non-blocking persistence sync (runs during idle time)
  useEffect(() => {
    scheduleStorageSave(ADMIN_STORAGE_KEYS.ARTICLES, () => JSON.stringify(articles));
  }, [articles]);

  useEffect(() => {
    scheduleStorageSave(ADMIN_STORAGE_KEYS.CATEGORIES, () => JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    scheduleStorageSave(ADMIN_STORAGE_KEYS.SERVICES, () => JSON.stringify(services));
  }, [services]);

  useEffect(() => {
    scheduleStorageSave(ADMIN_STORAGE_KEYS.QUESTIONS, () => JSON.stringify(questions));
  }, [questions]);

  useEffect(() => {
    scheduleStorageSave(ADMIN_STORAGE_KEYS.COMMENTS, () => JSON.stringify(comments));
  }, [comments]);

  useEffect(() => {
    scheduleStorageSave(ADMIN_STORAGE_KEYS.ORDERS, () => JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    scheduleStorageSave(ADMIN_STORAGE_KEYS.SUBSCRIBERS, () => JSON.stringify(subscribers));
  }, [subscribers]);

  useEffect(() => {
    scheduleStorageSave(ADMIN_STORAGE_KEYS.SETTINGS, () => JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    scheduleStorageSave(ADMIN_STORAGE_KEYS.STATS, () => JSON.stringify(stats));
  }, [stats]);

  useEffect(() => {
    scheduleStorageSave(ADMIN_STORAGE_KEYS.BOOKMARKS, () => JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    scheduleStorageSave(ADMIN_STORAGE_KEYS.LIKED_ARTICLES, () => JSON.stringify(likedArticles));
  }, [likedArticles]);

  useEffect(() => {
    scheduleStorageSave(ADMIN_STORAGE_KEYS.LIKED_COMMENTS, () => JSON.stringify(likedComments));
  }, [likedComments]);

  useEffect(() => {
    scheduleStorageSave(ADMIN_STORAGE_KEYS.HAS_SIGNED_UP, hasUserSignedUp ? 'true' : 'false');
    if (!hasUserSignedUp) {
      safeRemoveItem(ADMIN_STORAGE_KEYS.CURRENT_USER);
    }
  }, [hasUserSignedUp]);

  useEffect(() => {
    if (hasUserSignedUp) {
      scheduleStorageSave(ADMIN_STORAGE_KEYS.CURRENT_USER, () => {
        const { passwordHash, blueprintAccessCode, ...clean } = currentUser as any;
        return JSON.stringify(clean);
      });
    }
  }, [currentUser, hasUserSignedUp]);

  useEffect(() => {
    scheduleStorageSave(ADMIN_STORAGE_KEYS.STUDENTS, () => {
      const sanitized = students.map((s) => {
        const { passwordHash, blueprintAccessCode, ...clean } = s as any;
        return clean;
      });
      return JSON.stringify(sanitized);
    });
  }, [students]);

  // Synchronize registered server students when authenticated as administrator
  useEffect(() => {
    if (!isAdminLoggedIn || !adminToken) return;

    fetch('/api/admin/students', {
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
    })
      .then((res) => {
        if (!res.ok) {
          if (res.status === 401 || res.status === 403) {
            // Revoked or invalid token
            logoutAdmin();
          }
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data && data.success && Array.isArray(data.students)) {
          setStudents((prev) => {
            const serverList: StudentProfile[] = data.students;
            const existingIds = new Set(prev.map((p) => p.id));
            const existingEmails = new Set(prev.map((p) => p.email.toLowerCase()));
            const newFromServer = serverList.filter(
              (s) => !existingIds.has(s.id) && !existingEmails.has(s.email.toLowerCase())
            );
            if (newFromServer.length === 0) return prev;
            return [...newFromServer, ...prev];
          });
        }
      })
      .catch(() => {});
  }, [isAdminLoggedIn, adminToken]);

  useEffect(() => {
    scheduleStorageSave(ADMIN_STORAGE_KEYS.FRIEND_REQUESTS, () => JSON.stringify(friendRequests));
  }, [friendRequests]);

  useEffect(() => {
    scheduleStorageSave(ADMIN_STORAGE_KEYS.FRIENDS, () => JSON.stringify(friends));
  }, [friends]);

  useEffect(() => {
    scheduleStorageSave(ADMIN_STORAGE_KEYS.MESSAGES, () => JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    scheduleStorageSave(ADMIN_STORAGE_KEYS.AI_WELCOMED, () => JSON.stringify(welcomedStudents));
  }, [welcomedStudents]);

  useEffect(() => {
    scheduleStorageSave(ADMIN_STORAGE_KEYS.NOTIFICATIONS, () => JSON.stringify(notifications));
  }, [notifications]);

  // Auth Methods - Secure Backend Authentication
  const loginAdminSecure = async (
    username: string,
    password: string
  ): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await fetch('/api/auth/admin-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password: password.trim() }),
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok && data.success && data.token) {
        setAdminToken(data.token);
        setIsAdminLoggedIn(true);
        safeSetItem(ADMIN_STORAGE_KEYS.AUTH, 'true');
        safeSetItem(ADMIN_STORAGE_KEYS.AUTH_TOKEN, data.token);
        return { success: true, message: data.message || 'Admin authentication successful' };
      }

      setAdminToken(null);
      setIsAdminLoggedIn(false);
      safeRemoveItem(ADMIN_STORAGE_KEYS.AUTH);
      safeRemoveItem(ADMIN_STORAGE_KEYS.AUTH_TOKEN);
      return { success: false, message: data.message || "You're not an admin" };
    } catch {
      setAdminToken(null);
      setIsAdminLoggedIn(false);
      safeRemoveItem(ADMIN_STORAGE_KEYS.AUTH);
      safeRemoveItem(ADMIN_STORAGE_KEYS.AUTH_TOKEN);
      return { success: false, message: "You're not an admin" };
    }
  };

  const loginReporterSecure = async (
    username: string,
    password: string
  ): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await fetch('/api/auth/reporter-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password: password.trim() }),
      });

      const data = await response.json().catch(() => ({}));
      return { success: false, message: data.message || "You're not a reporter" };
    } catch {
      return { success: false, message: "You're not a reporter" };
    }
  };

  const loginAdmin = async (
    passcodeOrUsername: string,
    password?: string
  ): Promise<{ success: boolean; message: string }> => {
    if (password !== undefined) {
      return loginAdminSecure(passcodeOrUsername, password);
    }
    // Fallback: If single argument passed, forward to server
    return loginAdminSecure('Gifted2026', passcodeOrUsername);
  };

  const logoutAdmin = () => {
    const currentToken = adminToken || safeGetItem(ADMIN_STORAGE_KEYS.AUTH_TOKEN);
    if (currentToken) {
      fetch('/api/auth/admin-logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${currentToken}`,
        },
      }).catch(() => {});
    }
    setAdminToken(null);
    setIsAdminLoggedIn(false);
    setHasUserSignedUp(false);
    setCurrentUser(defaultCurrentStudent);
    safeRemoveItem(ADMIN_STORAGE_KEYS.AUTH);
    safeRemoveItem(ADMIN_STORAGE_KEYS.AUTH_TOKEN);
    safeRemoveItem(ADMIN_STORAGE_KEYS.HAS_SIGNED_UP);
    safeRemoveItem(ADMIN_STORAGE_KEYS.CURRENT_USER);
    setMessages([]);
    notifiedMessageIdsRef.current.clear();
    setActiveChatRecipient(null);
  };

  const logoutStudent = () => {
    setHasUserSignedUp(false);
    setCurrentUser(defaultCurrentStudent);
    safeRemoveItem(ADMIN_STORAGE_KEYS.HAS_SIGNED_UP);
    safeRemoveItem(ADMIN_STORAGE_KEYS.CURRENT_USER);
    safeRemoveItem(ADMIN_STORAGE_KEYS.STUDENT_TOKEN);
    setMessages([]);
    notifiedMessageIdsRef.current.clear();
    setActiveChatRecipient(null);
  };

  // Safe Browser Push Notification Helper
  const triggerBrowserPush = (title: string, body: string) => {
    try {
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        new Notification(title, {
          body,
          icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%231d4ed8"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>',
        });
      }
    } catch {
      // Ignore browser restriction errors
    }
  };

  // Article Methods
  const addArticle = (articleData: Omit<Article, 'id' | 'viewsCount' | 'likesCount'>): Article => {
    const effectiveImage = articleData.coverImage && articleData.coverImage.trim()
      ? articleData.coverImage.trim()
      : getRelevantArticleImage(articleData);

    const newArticle: Article = {
      ...articleData,
      coverImage: effectiveImage,
      id: `art-${Date.now()}`,
      viewsCount: 1,
      likesCount: 0,
    };
    setArticles((prev) => [newArticle, ...prev]);

    // Create automatic in-app and browser notification
    const notifTitle = newArticle.breaking 
      ? `🔴 LIVE: ${newArticle.title.slice(0, 50)}...`
      : `New Guide: ${newArticle.title.slice(0, 50)}...`;
    
    addNotification({
      type: newArticle.breaking ? 'breaking_news' : 'new_article',
      title: notifTitle,
      message: newArticle.excerpt || 'Read the full update on Gifted Educational Consultants.',
      link: 'blog',
    });

    triggerBrowserPush('Gifted Educational Consultants', notifTitle);

    return newArticle;
  };

  const updateArticle = (id: string, updatedFields: Partial<Article>) => {
    setArticles((prev) =>
      prev.map((art) => {
        if (art.id !== id) return art;
        const merged = { ...art, ...updatedFields, updatedAt: new Date().toISOString() };
        if (!merged.coverImage || !merged.coverImage.trim()) {
          merged.coverImage = getRelevantArticleImage(merged);
        }
        return merged;
      })
    );
  };

  const deleteArticle = (id: string) => {
    setArticles((prev) => prev.filter((art) => art.id !== id));
  };

  const incrementArticleViews = (id: string) => {
    setArticles((prev) =>
      prev.map((art) => (art.id === id ? { ...art, viewsCount: art.viewsCount + 1 } : art))
    );
  };

  const toggleArticleLike = (id: string) => {
    const isLiked = likedArticles.includes(id);
    if (isLiked) {
      setLikedArticles((prev) => prev.filter((artId) => artId !== id));
      setArticles((prev) =>
        prev.map((art) => (art.id === id ? { ...art, likesCount: Math.max(0, art.likesCount - 1) } : art))
      );
    } else {
      setLikedArticles((prev) => [...prev, id]);
      setArticles((prev) =>
        prev.map((art) => (art.id === id ? { ...art, likesCount: art.likesCount + 1 } : art))
      );
    }
  };

  const bookmarksSet = useMemo(() => new Set(bookmarks), [bookmarks]);
  const likedArticlesSet = useMemo(() => new Set(likedArticles), [likedArticles]);
  const likedCommentsSet = useMemo(() => new Set(likedComments), [likedComments]);

  // Precomputed approved comments count map for O(1) instantaneous lookup
  const approvedCommentsCountMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (let i = 0; i < comments.length; i++) {
      const c = comments[i];
      if (c.approved) {
        map[c.articleId] = (map[c.articleId] || 0) + 1;
      }
    }
    return map;
  }, [comments]);

  const getArticleApprovedCommentsCount = useCallback((articleId: string): number => {
    return approvedCommentsCountMap[articleId] || 0;
  }, [approvedCommentsCountMap]);

  const isArticleLiked = useCallback((articleId: string): boolean => {
    return likedArticlesSet.has(articleId);
  }, [likedArticlesSet]);

  const toggleBookmark = (articleId: string) => {
    setBookmarks((prev) =>
      prev.includes(articleId) ? prev.filter((id) => id !== articleId) : [...prev, articleId]
    );
  };

  const isBookmarked = useCallback((articleId: string): boolean => {
    return bookmarksSet.has(articleId);
  }, [bookmarksSet]);

  // Service Management Methods
  const addService = (serviceData: Omit<EducationalService, 'id'>) => {
    const newService: EducationalService = {
      ...serviceData,
      id: `serv-${Date.now()}`,
    };
    setServices((prev) => [...prev, newService]);
    addNotification({
      type: 'service_update',
      title: `New Service Available: ${newService.title}`,
      message: `Now offering ${newService.title} with quick turnaround.`,
      link: 'services',
    });
  };

  const updateService = (id: string, serviceData: Partial<EducationalService>) => {
    setServices((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...serviceData } : s))
    );
  };

  const deleteService = (id: string) => {
    setServices((prev) => prev.filter((s) => s.id !== id));
  };

  // Stats Action
  const updateStats = (newStats: Partial<SiteStats>) => {
    setStats((prev) => ({ ...prev, ...newStats }));
  };

  // Questions
  const submitQuestion = (questionData: Omit<Question, 'id' | 'status' | 'createdAt' | 'upvotes'>) => {
    const newQuestion: Question = {
      ...questionData,
      id: `q-${Date.now()}`,
      status: 'pending',
      createdAt: new Date().toISOString(),
      upvotes: 1,
    };
    setQuestions((prev) => [newQuestion, ...prev]);
  };

  const answerQuestion = (id: string, answerText: string, answeredBy: string) => {
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === id
          ? {
              ...q,
              status: 'answered',
              answerText,
              answeredBy,
              answeredAt: new Date().toISOString(),
            }
          : q
      )
    );
  };

  const deleteQuestion = (id: string) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
  };

  const upvoteQuestion = (id: string) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, upvotes: q.upvotes + 1 } : q))
    );
  };

  // Comments
  const addComment = (commentData: Omit<Comment, 'id' | 'createdAt' | 'likesCount' | 'approved'>): Comment => {
    const commentId = `cmt-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const newComment: Comment = {
      ...commentData,
      id: commentId,
      createdAt: new Date().toISOString(),
      likesCount: 0,
      likedBy: [],
      approved: true,
      authorAvatar: commentData.authorAvatar || currentUser.avatar,
      authorId: commentData.authorId || currentUser.id,
      authorRole: commentData.authorRole || (commentData.isAdminReply ? 'admin' : (currentUser.status === 'undergraduate' ? 'undergraduate' : 'aspirant')),
    };

    setComments((prev) => [newComment, ...prev]);

    // Find the article for notification metadata
    const article = articles.find((a) => a.id === newComment.articleId);
    const articleTitle = article?.title || 'Educational Update';
    const articleSlug = article?.slug || '';

    // 1. Trigger notification if this is a reply to another comment
    if (newComment.parentId) {
      const parentComment = comments.find((c) => c.id === newComment.parentId);
      if (
        parentComment &&
        parentComment.authorEmail?.toLowerCase() !== newComment.authorEmail?.toLowerCase()
      ) {
        addNotification({
          type: 'comment_reply',
          title: newComment.isAdminReply
            ? '👑 Admin Desk replied to your comment'
            : `💬 ${newComment.authorName} replied to your comment`,
          message: `On "${articleTitle}": "${newComment.content.slice(0, 85)}${newComment.content.length > 85 ? '...' : ''}"`,
          link: 'article',
          articleSlug,
          commentId: newComment.id,
          targetUserId: parentComment.authorId,
          targetUserEmail: parentComment.authorEmail,
          targetUserName: parentComment.authorName,
          senderName: newComment.authorName,
          senderAvatar: newComment.authorAvatar,
        });
      }
    }

    // 2. Trigger notification for @mentions
    const candidateUsers = [...students, ADMIN_DESK_PROFILE];
    const notifiedUserEmails = new Set<string>();

    // Don't notify the comment author themselves
    if (newComment.authorEmail) {
      notifiedUserEmails.add(newComment.authorEmail.toLowerCase());
    }

    // Check explicit mentionedUsers array and text matching
    candidateUsers.forEach((user) => {
      if (notifiedUserEmails.has(user.email.toLowerCase())) return;

      const escapedName = user.fullName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const nameRegex = new RegExp(`@${escapedName}`, 'i');
      const isMentionedInText = nameRegex.test(newComment.content);
      const isMentionedInArray = newComment.mentionedUsers?.some(
        (m) =>
          m.toLowerCase() === user.fullName.toLowerCase() ||
          m.toLowerCase() === user.email.toLowerCase()
      );
      const isAdminMention =
        user.id === 'admin' &&
        (/@admin\b/i.test(newComment.content) || /@gifted\b/i.test(newComment.content));

      if (isMentionedInText || isMentionedInArray || isAdminMention) {
        notifiedUserEmails.add(user.email.toLowerCase());
        addNotification({
          type: 'mention',
          title: newComment.isAdminReply
            ? '👑 Admin Desk tagged you in a discussion 🏷️'
            : `🏷️ ${newComment.authorName} tagged you in a comment`,
          message: `Mentioned you in "${articleTitle}": "${newComment.content.slice(0, 85)}${newComment.content.length > 85 ? '...' : ''}"`,
          link: 'article',
          articleSlug,
          commentId: newComment.id,
          targetUserId: user.id,
          targetUserEmail: user.email,
          targetUserName: user.fullName,
          senderName: newComment.authorName,
          senderAvatar: newComment.authorAvatar,
        });
      }
    });

    return newComment;
  };

  const approveComment = (id: string) => {
    setComments((prev) =>
      prev.map((c) => (c.id === id ? { ...c, approved: true } : c))
    );
  };

  const deleteComment = (id: string) => {
    setComments((prev) => prev.filter((c) => c.id !== id));
  };

  const toggleCommentLike = (commentId: string) => {
    const comment = comments.find((c) => c.id === commentId);
    if (!comment) return;

    const userIdentifier = currentUser.id || currentUser.email;
    const isCurrentlyLiked =
      likedComments.includes(commentId) ||
      (comment.likedBy && (comment.likedBy.includes(currentUser.id) || comment.likedBy.includes(currentUser.email)));

    const article = articles.find((a) => a.id === comment.articleId);

    if (isCurrentlyLiked) {
      setLikedComments((prev) => prev.filter((id) => id !== commentId));
      setComments((prev) =>
        prev.map((c) =>
          c.id === commentId
            ? {
                ...c,
                likesCount: Math.max(0, c.likesCount - 1),
                likedBy: (c.likedBy || []).filter(
                  (uid) => uid !== currentUser.id && uid !== currentUser.email
                ),
              }
            : c
        )
      );
    } else {
      setLikedComments((prev) => [...prev, commentId]);
      setComments((prev) =>
        prev.map((c) =>
          c.id === commentId
            ? {
                ...c,
                likesCount: c.likesCount + 1,
                likedBy: [...(c.likedBy || []), userIdentifier],
              }
            : c
        )
      );

      // Send notification to author if not liking own comment
      if (
        comment.authorEmail?.toLowerCase() !== currentUser.email?.toLowerCase() &&
        comment.authorName?.toLowerCase() !== currentUser.fullName?.toLowerCase()
      ) {
        addNotification({
          type: 'comment_like',
          title: `❤️ ${currentUser.fullName} liked your comment`,
          message: `Found your comment helpful on "${article?.title || 'Educational Update'}": "${comment.content.slice(0, 70)}${comment.content.length > 70 ? '...' : ''}"`,
          link: 'article',
          articleSlug: article?.slug,
          commentId: comment.id,
          targetUserId: comment.authorId,
          targetUserEmail: comment.authorEmail,
          targetUserName: comment.authorName,
          senderName: currentUser.fullName,
          senderAvatar: currentUser.avatar,
        });
      }
    }
  };

  const isCommentLiked = useCallback((commentId: string): boolean => {
    if (likedCommentsSet.has(commentId)) return true;
    const comment = comments.find((c) => c.id === commentId);
    if (!comment) return false;
    return (
      comment.likedBy ? comment.likedBy.includes(currentUser.id) || comment.likedBy.includes(currentUser.email) : false
    );
  }, [likedCommentsSet, comments, currentUser.id, currentUser.email]);

  const likeComment = (id: string) => {
    toggleCommentLike(id);
  };

  // Refresh orders from server for admin or student
  const refreshOrders = useCallback(async () => {
    try {
      const currentAdminToken = adminToken || safeGetItem(ADMIN_STORAGE_KEYS.AUTH_TOKEN);
      if (isAdminLoggedIn && currentAdminToken) {
        const res = await fetch('/api/admin/orders', {
          headers: {
            Authorization: `Bearer ${currentAdminToken}`,
            'x-admin-token': currentAdminToken,
          },
        });
        if (res.ok) {
          const data = await res.json();
          if (data.success && Array.isArray(data.orders)) {
            setOrders(data.orders);
            return;
          }
        }
      }

      if (hasUserSignedUp && currentUser?.id) {
        const studentToken = safeGetItem(ADMIN_STORAGE_KEYS.STUDENT_TOKEN);
        const res = await fetch(
          `/api/orders?studentId=${encodeURIComponent(currentUser.id)}&email=${encodeURIComponent(currentUser.email || '')}`,
          {
            headers: {
              'x-student-id': currentUser.id,
              'x-student-email': currentUser.email || '',
              ...(studentToken ? { Authorization: `Bearer ${studentToken}` } : {}),
            },
          }
        );
        if (res.ok) {
          const data = await res.json();
          if (data.success && Array.isArray(data.orders)) {
            setOrders((prev) => {
              const otherOrders = prev.filter((o) => {
                const isThisStudent =
                  (o.studentId && o.studentId === currentUser.id) ||
                  (currentUser.email && o.customerEmail && o.customerEmail.toLowerCase() === currentUser.email.toLowerCase());
                return !isThisStudent;
              });
              return [...data.orders, ...otherOrders];
            });
          }
        }
      }
    } catch (e) {
      console.warn('Could not refresh orders from server:', e);
    }
  }, [isAdminLoggedIn, adminToken, hasUserSignedUp, currentUser?.id, currentUser?.email]);

  // Initial and reactive order sync
  useEffect(() => {
    refreshOrders();
  }, [refreshOrders]);

  // Process incoming messages and dispatch in-app notifications
  const handleIncomingMessage = useCallback(
    (newMsg: DirectMessage) => {
      const currentUserId = currentUser?.id;
      const isAdmin = isAdminLoggedIn;

      // Check if message is addressed to the current user
      const isForAdmin =
        isAdmin &&
        (newMsg.receiverId === 'admin' || newMsg.receiverId === 'gifted-admin') &&
        newMsg.senderId !== 'admin';
      const isForStudent =
        !isAdmin &&
        Boolean(currentUserId) &&
        (newMsg.receiverId === currentUserId ||
          (currentUserId === 'currentUser' && newMsg.receiverId === 'stu-ola') ||
          (currentUserId === 'stu-ola' && newMsg.receiverId === 'currentUser')) &&
        newMsg.senderId !== currentUserId;

      if (!isForAdmin && !isForStudent) return;

      // If user currently has this exact conversation open in front of them:
      if (activeChatRecipientRef.current === newMsg.senderId) {
        // Automatically mark as read on server so sender gets instant read receipt
        const currentAdminToken = adminToken || safeGetItem(ADMIN_STORAGE_KEYS.AUTH_TOKEN);
        const studentToken = safeGetItem(ADMIN_STORAGE_KEYS.STUDENT_TOKEN);

        fetch('/api/messages/read', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            ...(isAdmin && currentAdminToken
              ? { 'x-admin-token': currentAdminToken, Authorization: `Bearer ${currentAdminToken}` }
              : {}),
            ...(!isAdmin && currentUserId
              ? { 'x-student-id': currentUserId, ...(studentToken ? { Authorization: `Bearer ${studentToken}` } : {}) }
              : {}),
          },
          body: JSON.stringify({ senderId: newMsg.senderId }),
        }).catch(() => {});
        return;
      }

      // Avoid repeated notifications for the same message
      if (notifiedMessageIdsRef.current.has(newMsg.id)) {
        return;
      }
      notifiedMessageIdsRef.current.add(newMsg.id);

      // Determine sender information
      let senderName = 'Educational Consultant';
      let senderAvatar: string | undefined = undefined;

      if (newMsg.senderId === 'admin') {
        senderName = 'Gifted Educational Consultants';
        senderAvatar = ADMIN_DESK_PROFILE.avatar;
      } else {
        const peer = students.find((s) => s.id === newMsg.senderId);
        senderName = peer?.fullName || 'Study Partner';
        senderAvatar = peer?.avatar;
      }

      const preview = newMsg.isVoiceNote
        ? `🎙️ Voice Note (${newMsg.voiceNoteDuration || 0}s)`
        : (newMsg.text || newMsg.content || '').slice(0, 80);

      // 1. Add to in-app notification center
      addNotification({
        type: 'new_message',
        title: `Study Message from ${senderName}`,
        message: preview,
        link: 'messages',
        senderId: newMsg.senderId,
        senderName,
        senderAvatar,
        targetUserId: isForAdmin ? 'admin' : currentUserId,
      });

      // 2. Browser push notification if permission was granted
      triggerBrowserPush(`Gifted: Message from ${senderName}`, preview);

      // 3. Dispatch interactive in-app toast event for instant UI feedback
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('gec_incoming_message', {
            detail: {
              messageId: newMsg.id,
              senderId: newMsg.senderId,
              senderName,
              senderAvatar,
              content: preview,
              isVoiceNote: newMsg.isVoiceNote,
            },
          })
        );
      }
    },
    [currentUser?.id, isAdminLoggedIn, adminToken, students]
  );

  // Refresh messages from server for authenticated user or admin
  const refreshMessages = useCallback(async () => {
    try {
      const currentAdminToken = adminToken || safeGetItem(ADMIN_STORAGE_KEYS.AUTH_TOKEN);
      const studentToken = safeGetItem(ADMIN_STORAGE_KEYS.STUDENT_TOKEN);

      const headers: Record<string, string> = {};
      if (isAdminLoggedIn && currentAdminToken) {
        headers['Authorization'] = `Bearer ${currentAdminToken}`;
        headers['x-admin-token'] = currentAdminToken;
      } else if (currentUser?.id) {
        headers['x-student-id'] = currentUser.id;
        if (currentUser.email) headers['x-student-email'] = currentUser.email;
        if (studentToken) headers['Authorization'] = `Bearer ${studentToken}`;
      } else {
        return;
      }

      const res = await fetch('/api/messages', { headers });
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.messages)) {
          setMessages((prev) => {
            const prevIds = new Set(prev.map((m) => m.id));
            const map = new Map<string, DirectMessage>();

            // Server messages are authoritative
            data.messages.forEach((m: DirectMessage) => {
              map.set(m.id, m);
              // If new incoming message arrived from server that we haven't seen in local state
              if (!prevIds.has(m.id)) {
                handleIncomingMessage(m);
              }
            });

            // Keep local unsynced or sending messages if any
            prev.forEach((m) => {
              if (!map.has(m.id)) {
                map.set(m.id, m);
              }
            });

            return Array.from(map.values());
          });
        }
      }
    } catch (e) {
      console.warn('Could not refresh messages from server:', e);
    }
  }, [isAdminLoggedIn, adminToken, currentUser?.id, currentUser?.email, handleIncomingMessage]);

  // Real-Time Server-Sent Events (SSE) Stream
  useEffect(() => {
    const currentAdminToken = adminToken || safeGetItem(ADMIN_STORAGE_KEYS.AUTH_TOKEN);
    const studentToken = safeGetItem(ADMIN_STORAGE_KEYS.STUDENT_TOKEN);
    const hasStudent = Boolean(hasUserSignedUp && currentUser?.id);
    const hasAdmin = Boolean(isAdminLoggedIn && currentAdminToken);

    if (!hasStudent && !hasAdmin) {
      return;
    }

    let url = '/api/messages/stream?';
    if (hasAdmin && currentAdminToken) {
      url += `token=${encodeURIComponent(currentAdminToken)}`;
    } else if (hasStudent) {
      url += `studentId=${encodeURIComponent(currentUser.id)}`;
      if (studentToken) url += `&token=${encodeURIComponent(studentToken)}`;
      if (currentUser.email) url += `&email=${encodeURIComponent(currentUser.email)}`;
    }

    let es: EventSource | null = null;
    let reconnectTimeout: any = null;
    let isDisposed = false;

    const connectSSE = () => {
      if (isDisposed) return;
      try {
        es = new EventSource(url);

        es.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (data.type === 'message' && data.message) {
              const msg: DirectMessage = data.message;
              setMessages((prev) => {
                const idx = prev.findIndex((m) => m.id === msg.id);
                if (idx >= 0) {
                  const copy = [...prev];
                  copy[idx] = msg;
                  return copy;
                }
                return [...prev, msg];
              });
              handleIncomingMessage(msg);
            } else if (data.type === 'read' && data.payload) {
              const { readerId, senderId } = data.payload;
              setMessages((prev) =>
                prev.map((m) => {
                  const isMatch =
                    (m.senderId === senderId || (senderId === 'stu-ola' && m.senderId === 'currentUser')) &&
                    (m.receiverId === readerId || (readerId === 'stu-ola' && m.receiverId === 'currentUser'));
                  if (isMatch && (!m.isRead || m.status !== 'read')) {
                    return { ...m, isRead: true, read: true, status: 'read' };
                  }
                  return m;
                })
              );
            }
          } catch {
            // Ignore non-json comments/pings
          }
        };

        es.onerror = () => {
          if (es) {
            es.close();
            es = null;
          }
          if (!isDisposed) {
            reconnectTimeout = setTimeout(connectSSE, 4000);
          }
        };
      } catch (err) {
        console.warn('Could not connect to messages stream:', err);
      }
    };

    connectSSE();

    return () => {
      isDisposed = true;
      if (reconnectTimeout) clearTimeout(reconnectTimeout);
      if (es) {
        es.close();
        es = null;
      }
    };
  }, [isAdminLoggedIn, adminToken, hasUserSignedUp, currentUser?.id, currentUser?.email, handleIncomingMessage]);

  // Adaptive Polling + Window Focus & Network Reconnection Listeners
  useEffect(() => {
    refreshMessages();

    // Fast 2.5s fallback polling when tab is active, 10s when backgrounded
    let intervalTime = 2500;
    let timer = setInterval(refreshMessages, intervalTime);

    const handleVisibilityChange = () => {
      clearInterval(timer);
      if (document.hidden) {
        intervalTime = 10000;
      } else {
        intervalTime = 2500;
        refreshMessages(); // Immediate refresh on tab reactivation
      }
      timer = setInterval(refreshMessages, intervalTime);
    };

    const handleFocus = () => {
      refreshMessages();
    };

    const handleOnline = () => {
      refreshMessages();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);
    window.addEventListener('online', handleOnline);

    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('online', handleOnline);
    };
  }, [refreshMessages]);

  // Orders: Authoritative backend order creation with duplicate detection
  const createOrder = async (
    orderData: Omit<ServiceOrder, 'id' | 'status' | 'createdAt' | 'referenceNumber'> & {
      referenceNumber?: string;
      studentId?: string;
    }
  ): Promise<ServiceOrder> => {
    const ref = orderData.referenceNumber?.trim() || generateUniqueOrderReference(orders);
    const assignedStudentId = orderData.studentId || (hasUserSignedUp && currentUser?.id ? currentUser.id : undefined);
    const nowIso = new Date().toISOString();

    let serverCreatedOrder: ServiceOrder | undefined;

    try {
      const studentToken = safeGetItem(ADMIN_STORAGE_KEYS.STUDENT_TOKEN);
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-student-id': assignedStudentId || '',
          'x-student-email': orderData.customerEmail || currentUser?.email || '',
          ...(studentToken ? { Authorization: `Bearer ${studentToken}` } : {}),
        },
        body: JSON.stringify({
          ...orderData,
          referenceNumber: ref,
          studentId: assignedStudentId,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.order) {
          serverCreatedOrder = data.order;
        }
      }
    } catch (e) {
      console.warn('Network error posting order to server, using local fallback:', e);
    }

    const newOrder: ServiceOrder = serverCreatedOrder || {
      ...orderData,
      studentId: assignedStudentId,
      amount: orderData.amount ?? 0,
      formattedAmount: orderData.formattedAmount || 'Price on Request',
      id: `ord-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      status: 'pending',
      createdAt: nowIso,
      updatedAt: nowIso,
      referenceNumber: ref,
    };

    setOrders((prev) => {
      if (prev.some((o) => o.referenceNumber === newOrder.referenceNumber || o.id === newOrder.id)) {
        return prev;
      }
      return [newOrder, ...prev];
    });

    return newOrder;
  };

  const updateOrderStatus = async (
    id: string, 
    status: ServiceOrder['status'], 
    progressNote?: string
  ): Promise<boolean> => {
    let serverUpdated: ServiceOrder | undefined;
    const currentAdminToken = adminToken || safeGetItem(ADMIN_STORAGE_KEYS.AUTH_TOKEN);

    if (currentAdminToken) {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${currentAdminToken}`,
          'x-admin-token': currentAdminToken,
        },
        body: JSON.stringify({
          status,
          progressNote: progressNote !== undefined ? progressNote : undefined,
          latestUpdateNote: progressNote !== undefined ? progressNote : undefined,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Server rejected order status update');
      }

      const data = await res.json();
      if (data.success && data.order) {
        serverUpdated = data.order;
      }
    }

    const nowIso = new Date().toISOString();

    setOrders((prev) =>
      prev.map((o) => {
        if (o.id === id) {
          return serverUpdated || {
            ...o,
            status,
            progressNote: progressNote !== undefined ? progressNote : o.progressNote,
            latestUpdateNote: progressNote !== undefined ? progressNote : (o.latestUpdateNote || o.progressNote),
            updatedAt: nowIso,
          };
        }
        return o;
      })
    );

    const affectedOrder = serverUpdated || orders.find((o) => o.id === id);

    if (affectedOrder) {
      const order = affectedOrder;
      const targetUserId = order.studentId || (
        students.find(
          (s) =>
            (order.customerEmail && s.email.toLowerCase() === order.customerEmail.toLowerCase()) ||
            (order.customerPhone && s.phone === order.customerPhone)
        )?.id
      );

      const statusLabels: Record<string, string> = {
        pending: 'Pending Review',
        processing: 'In Processing',
        awaiting_information: 'Awaiting Information',
        completed: 'Completed',
        cancelled: 'Cancelled',
      };

      const noteSnippet = progressNote ? ` Note: "${progressNote.slice(0, 50)}${progressNote.length > 50 ? '...' : ''}"` : '';
      const notificationMsg = `Status is now ${statusLabels[status] || status}.${noteSnippet}`;

      const isDuplicate = notifications.some(
        (n) => n.orderId === order.id && n.message === notificationMsg && !n.read
      );

      if (!isDuplicate && (targetUserId || order.customerEmail)) {
        addNotification({
          type: 'service_update',
          title: `Order Update: #${order.referenceNumber}`,
          message: notificationMsg,
          link: 'orders',
          orderId: order.id,
          orderReference: order.referenceNumber,
          targetUserId: targetUserId || order.studentId,
          targetUserEmail: order.customerEmail,
          targetUserName: order.customerName,
        });
      }
    }

    return true;
  };

  const updateOrder = async (id: string, updates: Partial<ServiceOrder>): Promise<boolean> => {
    let serverUpdated: ServiceOrder | undefined;
    const currentAdminToken = adminToken || safeGetItem(ADMIN_STORAGE_KEYS.AUTH_TOKEN);

    if (currentAdminToken) {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${currentAdminToken}`,
          'x-admin-token': currentAdminToken,
        },
        body: JSON.stringify(updates),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Server rejected order update');
      }

      const data = await res.json();
      if (data.success && data.order) {
        serverUpdated = data.order;
      }
    }

    const nowIso = new Date().toISOString();

    setOrders((prev) =>
      prev.map((o) => {
        if (o.id === id) {
          return serverUpdated || {
            ...o,
            ...updates,
            latestUpdateNote: updates.progressNote !== undefined ? updates.progressNote : (updates.latestUpdateNote || o.latestUpdateNote || o.progressNote),
            updatedAt: nowIso,
          };
        }
        return o;
      })
    );

    return true;
  };

  const deleteOrder = async (id: string): Promise<boolean> => {
    const currentAdminToken = adminToken || safeGetItem(ADMIN_STORAGE_KEYS.AUTH_TOKEN);
    if (currentAdminToken) {
      try {
        await fetch(`/api/admin/orders/${id}`, {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${currentAdminToken}`,
            'x-admin-token': currentAdminToken,
          },
        });
      } catch (e) {
        console.warn('Could not delete order on server:', e);
      }
    }
    setOrders((prev) => prev.filter((o) => o.id !== id));
    return true;
  };

  const getStudentOrders = (studentId?: string): ServiceOrder[] => {
    // If user has not signed up and no specific studentId is requested, guests have ZERO orders
    if (!hasUserSignedUp && !studentId) {
      return [];
    }

    const targetStudent = studentId 
      ? students.find((s) => s.id === studentId) || (studentId === currentUser?.id ? currentUser : null)
      : currentUser;
    if (!targetStudent) return [];

    const targetId = targetStudent.id;
    const targetEmail = targetStudent.email?.toLowerCase().trim();
    const targetPhone = targetStudent.phone?.trim();

    return orders.filter((o) => {
      // 1. Direct student ID match
      if (o.studentId) {
        if (o.studentId === targetId) return true;
        // Legacy seed support ONLY for actual Ola Obanifemi account
        if (targetId === 'currentUser' && o.studentId === 'currentUser' && targetStudent.username === 'olaobanifemi') {
          return true;
        }
      }
      // 2. Strict email match (only if targetEmail is defined and valid)
      if (targetEmail && o.customerEmail && o.customerEmail.toLowerCase().trim() === targetEmail) {
        return true;
      }
      return false;
    });
  };

  // Newsletter
  const subscribeNewsletter = (
    email: string,
    name?: string,
    categoriesInterested: string[] = ['jamb-utme', 'post-utme-admissions']
  ) => {
    const trimmedEmail = email.trim().toLowerCase();
    const existing = subscribers.find((s) => s.email.toLowerCase() === trimmedEmail);
    if (existing) {
      return { success: false, message: 'You are already subscribed with this email.' };
    }
    const newSub: Subscriber = {
      id: `sub-${Date.now()}`,
      email: trimmedEmail,
      name: name || '',
      subscribedAt: new Date().toISOString(),
      categoriesInterested,
      status: 'active',
    };
    setSubscribers((prev) => [newSub, ...prev]);
    return { success: true, message: 'Thank you for subscribing to Gifted Educational Consultants newsletter!' };
  };

  const unsubscribeNewsletter = (email: string) => {
    setSubscribers((prev) =>
      prev.map((s) => (s.email.toLowerCase() === email.toLowerCase() ? { ...s, status: 'unsubscribed' } : s))
    );
  };

  const deleteSubscriber = (id: string) => {
    setSubscribers((prev) => prev.filter((s) => s.id !== id));
  };

  // Categories
  const addCategory = (categoryData: Omit<Category, 'id'>) => {
    const newCat: Category = {
      ...categoryData,
      id: `cat-${Date.now()}`,
      articleCount: 0,
    };
    setCategories((prev) => [...prev, newCat]);
  };

  const updateCategory = (id: string, catData: Partial<Category>) => {
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...catData } : c))
    );
  };

  const deleteCategory = (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  // Community & Social Methods
  const updateCurrentUserProfile = (profileData: Partial<StudentProfile>) => {
    setCurrentUser((prev) => ({ ...prev, ...profileData }));
  };

  // Helper to reliably check if two students are connected (via friends array or accepted request in either direction)
  const areStudentsConnected = useCallback(
    (studentIdA?: string, studentIdB?: string): boolean => {
      if (!studentIdA || !studentIdB || studentIdA === studentIdB) return false;
      // Direct friendship array check
      if (
        (studentIdA === currentUser.id && friends.includes(studentIdB)) ||
        (studentIdB === currentUser.id && friends.includes(studentIdA))
      ) {
        return true;
      }
      // Accepted friend request check in both directions
      return friendRequests.some(
        (r) =>
          r.status === 'accepted' &&
          ((r.senderId === studentIdA && r.receiverId === studentIdB) ||
            (r.senderId === studentIdB && r.receiverId === studentIdA))
      );
    },
    [currentUser.id, friends, friendRequests]
  );

  const sendFriendRequest = (targetStudentId: string, message?: string) => {
    const targetStudent = students.find((s) => s.id === targetStudentId);
    if (!targetStudent) return { success: false, message: 'Student not found.' };

    if (areStudentsConnected(currentUser.id, targetStudentId)) {
      return { success: false, message: `You and ${targetStudent.fullName} are already connected!` };
    }

    const existingPending = friendRequests.find(
      (r) =>
        ((r.senderId === currentUser.id && r.receiverId === targetStudentId) ||
          (r.senderId === targetStudentId && r.receiverId === currentUser.id)) &&
        r.status === 'pending'
    );
    if (existingPending) {
      if (existingPending.senderId === targetStudentId) {
        acceptFriendRequest(existingPending.id);
        return { success: true, message: `Connected with ${targetStudent.fullName}!` };
      }
      return { success: false, message: 'Connection request already pending.' };
    }

    const newRequest: FriendRequest = {
      id: `freq-${Date.now()}`,
      senderId: currentUser.id,
      receiverId: targetStudentId,
      senderName: currentUser.fullName,
      senderAvatar: currentUser.avatar,
      senderUsername: currentUser.username,
      senderStatus: currentUser.status,
      senderInstitution: currentUser.status === 'aspirant' ? (currentUser.targetInstitution || 'Aspirant') : currentUser.institution,
      senderCourse: currentUser.status === 'aspirant' ? currentUser.targetCourse : currentUser.course,
      message: message?.trim(),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    setFriendRequests((prev) => [newRequest, ...prev]);

    // 1. Notification to target student (incoming connection request)
    addNotification({
      type: 'friend_request',
      title: 'New Academic Connection Request',
      message: `${currentUser.fullName} sent you an academic connection request.${message ? ` "${message.trim()}"` : ''}`,
      link: 'community',
      targetUserId: targetStudentId,
      targetUserEmail: targetStudent.email,
      senderId: currentUser.id,
      senderName: currentUser.fullName,
      senderAvatar: currentUser.avatar,
    });

    // 2. Notification for current user (sender confirmation)
    addNotification({
      type: 'friend_request',
      title: 'Connection Request Sent',
      message: `Your academic connection request was sent to ${targetStudent.fullName}.`,
      link: 'community',
      targetUserId: currentUser.id,
      targetUserEmail: currentUser.email,
      senderId: targetStudentId,
      senderName: targetStudent.fullName,
      senderAvatar: targetStudent.avatar,
    });

    return { success: true, message: `Connection request sent to ${targetStudent.fullName}!` };
  };

  const acceptFriendRequest = (requestIdOrStudentId: string) => {
    const request = friendRequests.find(
      (r) =>
        r.id === requestIdOrStudentId ||
        (r.senderId === requestIdOrStudentId && r.receiverId === currentUser.id && r.status === 'pending')
    );
    if (!request) return;

    setFriendRequests((prev) =>
      prev.map((r) => (r.id === request.id ? { ...r, status: 'accepted' } : r))
    );

    const partnerId = request.senderId === currentUser.id ? request.receiverId : request.senderId;
    if (!friends.includes(partnerId)) {
      setFriends((prev) => [...prev, partnerId]);
    }

    const partnerStudent = students.find((s) => s.id === partnerId);
    const partnerName = partnerStudent?.fullName || request.senderName;
    const partnerAvatar = partnerStudent?.avatar || request.senderAvatar;

    // 1. Notification to the partner student (whose request was accepted or sender)
    addNotification({
      type: 'friend_accepted',
      title: 'Connection Accepted! 🎉',
      message: `${currentUser.fullName} accepted your connection request. You can now start 1-on-1 academic study messaging.`,
      link: 'messages',
      senderId: currentUser.id,
      senderName: currentUser.fullName,
      senderAvatar: currentUser.avatar,
      targetUserId: partnerId,
      targetUserEmail: partnerStudent?.email,
    });

    // 2. Confirmation notification for current user who accepted
    addNotification({
      type: 'friend_accepted',
      title: 'Connected! 🎉',
      message: `You and ${partnerName} are now connected on Gifted Student Connect. You can now start 1-on-1 academic study messaging.`,
      link: 'messages',
      senderId: partnerId,
      senderName: partnerName,
      senderAvatar: partnerAvatar,
      targetUserId: currentUser.id,
      targetUserEmail: currentUser.email,
    });
  };

  const declineFriendRequest = (requestIdOrStudentId: string) => {
    setFriendRequests((prev) =>
      prev.map((r) =>
        r.id === requestIdOrStudentId ||
        (r.senderId === requestIdOrStudentId && r.receiverId === currentUser.id && r.status === 'pending')
          ? { ...r, status: 'declined' }
          : r
      )
    );
  };

  const cancelFriendRequest = (requestIdOrTargetStudentId: string) => {
    setFriendRequests((prev) =>
      prev.filter(
        (r) =>
          r.id !== requestIdOrTargetStudentId &&
          !(r.senderId === currentUser.id && r.receiverId === requestIdOrTargetStudentId)
      )
    );
  };

  const removeFriend = (friendId: string) => {
    setFriends((prev) => prev.filter((id) => id !== friendId));
    setFriendRequests((prev) =>
      prev.map((r) => {
        if (
          (r.senderId === currentUser.id && r.receiverId === friendId) ||
          (r.senderId === friendId && r.receiverId === currentUser.id)
        ) {
          return { ...r, status: 'declined' };
        }
        return r;
      })
    );
  };

  const sendPeerMessage = (
    receiverId: string,
    content: string,
    attachments?: MessageAttachment[],
    isVoiceNote?: boolean,
    voiceNoteDuration?: number
  ): { success: boolean; message?: string } => {
    if (!areStudentsConnected(currentUser.id, receiverId)) {
      return { success: false, message: 'You must connect with this student before starting a conversation.' };
    }

    const newMsg: DirectMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      senderId: currentUser.id,
      receiverId,
      content,
      text: content,
      attachments,
      isVoiceNote,
      voiceNoteDuration,
      isRead: false,
      read: false,
      status: 'sending',
      createdAt: new Date().toISOString(),
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, newMsg]);

    // Persist to authoritative server store for cross-session delivery
    const studentToken = safeGetItem(ADMIN_STORAGE_KEYS.STUDENT_TOKEN);
    fetch('/api/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-student-id': currentUser.id,
        ...(studentToken ? { Authorization: `Bearer ${studentToken}` } : {}),
      },
      body: JSON.stringify(newMsg),
    })
      .then((res) => {
        if (res.ok) {
          setMessages((curr) => curr.map((m) => (m.id === newMsg.id ? { ...m, status: 'delivered' } : m)));
        } else {
          setMessages((curr) => curr.map((m) => (m.id === newMsg.id ? { ...m, status: 'failed' } : m)));
        }
      })
      .catch(() => {
        setMessages((curr) => curr.map((m) => (m.id === newMsg.id ? { ...m, status: 'failed' } : m)));
      });

    return { success: true };
  };

  const markPeerMessagesAsRead = (senderId: string) => {
    setMessages((prev) => {
      const hasUnread = prev.some(
        (m) => m.senderId === senderId && m.receiverId === currentUser.id && (!m.isRead || m.status !== 'read')
      );
      if (!hasUnread) return prev;
      return prev.map((m) =>
        m.senderId === senderId && m.receiverId === currentUser.id
          ? { ...m, isRead: true, read: true, status: 'read' }
          : m
      );
    });

    const studentToken = safeGetItem(ADMIN_STORAGE_KEYS.STUDENT_TOKEN);
    fetch('/api/messages/read', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-student-id': currentUser.id,
        ...(studentToken ? { Authorization: `Bearer ${studentToken}` } : {}),
      },
      body: JSON.stringify({ senderId }),
    }).catch(() => {});

    // Also mark related notifications from this sender as read
    setNotifications((prev) =>
      prev.map((n) =>
        n.type === 'new_message' && n.senderId === senderId && !n.read
          ? { ...n, read: true }
          : n
      )
    );
  };

  // Direct Messaging (Student ↔ Admin)
  const sendStudentMessage = (
    content: string,
    attachments?: MessageAttachment[],
    isVoiceNote?: boolean,
    voiceNoteDuration?: number
  ) => {
    const studentId = currentUser.id;
    const newMsg: DirectMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      senderId: studentId,
      receiverId: 'admin',
      content,
      attachments,
      isVoiceNote,
      voiceNoteDuration,
      isRead: false,
      read: false,
      status: 'sending',
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, newMsg]);

    // Persist to authoritative server store for cross-session delivery
    const studentToken = safeGetItem(ADMIN_STORAGE_KEYS.STUDENT_TOKEN);
    fetch('/api/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-student-id': studentId,
        ...(studentToken ? { Authorization: `Bearer ${studentToken}` } : {}),
      },
      body: JSON.stringify(newMsg),
    })
      .then((res) => {
        if (res.ok) {
          setMessages((curr) => curr.map((m) => (m.id === newMsg.id ? { ...m, status: 'delivered' } : m)));
        } else {
          setMessages((curr) => curr.map((m) => (m.id === newMsg.id ? { ...m, status: 'failed' } : m)));
        }
      })
      .catch(() => {
        setMessages((curr) => curr.map((m) => (m.id === newMsg.id ? { ...m, status: 'failed' } : m)));
      });

    // Check if this student has ever received the ONE-TIME AI Welcome greeting
    const alreadyWelcomed = welcomedStudents.includes(studentId);
    if (!alreadyWelcomed) {
      setWelcomedStudents((prev) => [...prev, studentId]);

      // Trigger the one-time welcome greeting after 600ms
      setTimeout(() => {
        const welcomeMsg: DirectMessage = {
          id: `msg-${Date.now() + 1}`,
          senderId: 'admin',
          receiverId: studentId,
          content: `Hello ${currentUser.fullName}! 👋 Welcome to Gifted Educational Consultants.\n\nHow may we help you today? We provide verified guidance on university admissions, JAMB/Post-UTME screening, change of course/institution, scholarship processing, and past questions.\n\nAn educational consultant will personally attend to you shortly!`,
          isRead: false,
          read: false,
          status: 'delivered',
          createdAt: new Date().toISOString(),
        };

        setMessages((curr) => [...curr, welcomeMsg]);

        // Persist welcome message to server
        fetch('/api/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-admin-token': 'system',
          },
          body: JSON.stringify(welcomeMsg),
        }).catch(() => {});
      }, 600);
    }
  };

  const sendAdminReply = (
    studentId: string,
    content: string,
    attachments?: MessageAttachment[],
    isVoiceNote?: boolean,
    voiceNoteDuration?: number
  ) => {
    const newMsg: DirectMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      senderId: 'admin',
      receiverId: studentId,
      content,
      text: content,
      attachments,
      isVoiceNote,
      voiceNoteDuration,
      isRead: false,
      read: false,
      status: 'sending',
      createdAt: new Date().toISOString(),
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, newMsg]);

    // Persist to authoritative server store
    const currentAdminToken = adminToken || safeGetItem(ADMIN_STORAGE_KEYS.AUTH_TOKEN);
    fetch('/api/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-token': currentAdminToken || '',
        ...(currentAdminToken ? { Authorization: `Bearer ${currentAdminToken}` } : {}),
      },
      body: JSON.stringify(newMsg),
    })
      .then((res) => {
        if (res.ok) {
          setMessages((curr) => curr.map((m) => (m.id === newMsg.id ? { ...m, status: 'delivered' } : m)));
        } else {
          setMessages((curr) => curr.map((m) => (m.id === newMsg.id ? { ...m, status: 'failed' } : m)));
        }
      })
      .catch(() => {
        setMessages((curr) => curr.map((m) => (m.id === newMsg.id ? { ...m, status: 'failed' } : m)));
      });
  };

  const sendMessage = (
    receiverId: string, 
    content: string, 
    attachments?: MessageAttachment[], 
    isVoiceNote?: boolean, 
    voiceNoteDuration?: number
  ) => {
    if (receiverId === 'admin' || receiverId === 'gifted-admin') {
      sendStudentMessage(content, attachments, isVoiceNote, voiceNoteDuration);
    } else {
      // Admin replying or forwarding
      sendAdminReply(receiverId, content, attachments, isVoiceNote, voiceNoteDuration);
    }
  };

  const retryFailedMessage = async (messageId: string): Promise<boolean> => {
    const msg = messages.find((m) => m.id === messageId);
    if (!msg) return false;

    setMessages((curr) => curr.map((m) => (m.id === messageId ? { ...m, status: 'sending' } : m)));

    try {
      const currentAdminToken = adminToken || safeGetItem(ADMIN_STORAGE_KEYS.AUTH_TOKEN);
      const studentToken = safeGetItem(ADMIN_STORAGE_KEYS.STUDENT_TOKEN);

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };

      if (msg.senderId === 'admin') {
        headers['x-admin-token'] = currentAdminToken || '';
        if (currentAdminToken) headers['Authorization'] = `Bearer ${currentAdminToken}`;
      } else {
        headers['x-student-id'] = msg.senderId;
        if (studentToken) headers['Authorization'] = `Bearer ${studentToken}`;
      }

      const res = await fetch('/api/messages', {
        method: 'POST',
        headers,
        body: JSON.stringify(msg),
      });

      if (res.ok) {
        setMessages((curr) => curr.map((m) => (m.id === messageId ? { ...m, status: 'delivered' } : m)));
        return true;
      } else {
        setMessages((curr) => curr.map((m) => (m.id === messageId ? { ...m, status: 'failed' } : m)));
        return false;
      }
    } catch {
      setMessages((curr) => curr.map((m) => (m.id === messageId ? { ...m, status: 'failed' } : m)));
      return false;
    }
  };

  const markStudentMessagesAsReadByAdmin = (studentId: string) => {
    setMessages((prev) => {
      const hasUnread = prev.some(
        (m) => m.senderId === studentId && m.receiverId === 'admin' && (!m.isRead || m.status !== 'read')
      );
      if (!hasUnread) return prev;
      return prev.map((m) =>
        m.senderId === studentId && m.receiverId === 'admin'
          ? { ...m, isRead: true, read: true, status: 'read' }
          : m
      );
    });

    const currentAdminToken = adminToken || safeGetItem(ADMIN_STORAGE_KEYS.AUTH_TOKEN);
    fetch('/api/messages/read', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-token': currentAdminToken || '',
        ...(currentAdminToken ? { Authorization: `Bearer ${currentAdminToken}` } : {}),
      },
      body: JSON.stringify({ senderId: studentId }),
    }).catch(() => {});
  };

  const markAdminMessagesAsReadByStudent = (studentId?: string) => {
    const targetStudentId = studentId || currentUser.id;
    setMessages((prev) => {
      const hasUnread = prev.some(
        (m) => m.senderId === 'admin' && m.receiverId === targetStudentId && (!m.isRead || m.status !== 'read')
      );
      if (!hasUnread) return prev;
      return prev.map((m) =>
        m.senderId === 'admin' && m.receiverId === targetStudentId
          ? { ...m, isRead: true, read: true, status: 'read' }
          : m
      );
    });

    const studentToken = safeGetItem(ADMIN_STORAGE_KEYS.STUDENT_TOKEN);
    fetch('/api/messages/read', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-student-id': targetStudentId,
        ...(studentToken ? { Authorization: `Bearer ${studentToken}` } : {}),
      },
      body: JSON.stringify({ senderId: 'admin' }),
    }).catch(() => {});
  };

  const markMessagesAsRead = (senderId: string) => {
    if (senderId === 'admin') {
      markAdminMessagesAsReadByStudent();
    } else {
      markStudentMessagesAsReadByAdmin(senderId);
    }
  };

  const getAdminUnreadMessagesCount = (): number => {
    return messages.filter((m) => m.receiverId === 'admin' && !m.isRead && !m.read).length;
  };

  const getStudentUnreadMessagesCount = (studentId?: string): number => {
    const targetId = studentId || currentUser.id;
    return messages.filter(
      (m) =>
        (m.receiverId === targetId ||
          (targetId === 'stu-ola' && m.receiverId === 'currentUser') ||
          (targetId === 'currentUser' && m.receiverId === 'stu-ola')) &&
        !m.isRead &&
        !m.read &&
        m.senderId !== targetId
    ).length;
  };

  const deleteMessage = (id: string) => {
    setMessages((prev) => prev.filter((m) => m.id !== id));
  };

  const clearConversation = (studentId: string) => {
    setMessages((prev) =>
      prev.filter(
        (m) =>
          !(
            (m.senderId === studentId && m.receiverId === 'admin') ||
            (m.senderId === 'admin' && m.receiverId === studentId)
          )
      )
    );
  };

  // Notification Actions
  const addNotification = (notifData: Omit<AppNotification, 'id' | 'createdAt' | 'read'>) => {
    const newNotif: AppNotification = {
      ...notifData,
      id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      createdAt: new Date().toISOString(),
      read: false,
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  // Settings
  const updateSettings = (newSettings: Partial<SiteSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  const resetToDefaults = () => {
    setArticles(initialArticles);
    setCategories(initialCategories);
    setServices(initialServices);
    setQuestions(initialQuestions);
    setComments(initialComments);
    setOrders(initialOrders);
    setSubscribers(initialSubscribers);
    setSettings(initialSettings);
    setStats(initialStats);
    setStudents(initialStudents);
    setFriendRequests(initialFriendRequests);
    setMessages(initialMessages);
    setNotifications(initialNotifications);
  };

  const getFriendsList = useCallback(
    (studentId?: string): StudentProfile[] => {
      const targetId = studentId || currentUser.id;
      return students.filter((s) => s.id !== targetId && areStudentsConnected(targetId, s.id));
    },
    [currentUser.id, students, areStudentsConnected]
  );

  const createOrUpdateStudentProfile = (profileData: Partial<StudentProfile>) => {
    const updated: StudentProfile = {
      ...currentUser,
      ...profileData,
      accountType: profileData.accountType || (profileData.status === 'undergraduate' ? 'undergraduate' : 'aspirant'),
    };
    setCurrentUser(updated);

    // Also update in students array
    setStudents((prev) => {
      const idx = prev.findIndex((s) => s.id === updated.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = updated;
        return copy;
      }
      return [updated, ...prev];
    });
  };

  const updateStudentProfile = (id: string, updates: Partial<StudentProfile>) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates } : s))
    );
    if (currentUser.id === id) {
      setCurrentUser((prev) => ({ ...prev, ...updates }));
    }
  };

  const deleteStudentProfile = (id: string) => {
    setStudents((prev) => prev.filter((s) => s.id !== id));
  };

  const respondFriendRequest = (requestId: string, status: 'accepted' | 'declined') => {
    if (status === 'accepted') {
      acceptFriendRequest(requestId);
    } else {
      declineFriendRequest(requestId);
    }
  };

  const markConversationAsRead = (partnerId: string) => {
    markMessagesAsRead(partnerId);
  };

  const switchCurrentUser = (studentId: string) => {
    const found = students.find((s) => s.id === studentId);
    if (found) {
      setCurrentUser(found);
      setHasUserSignedUp(true);
      safeSetItem(ADMIN_STORAGE_KEYS.HAS_SIGNED_UP, 'true');
      safeSetItem(ADMIN_STORAGE_KEYS.CURRENT_USER, JSON.stringify(found));
    }
  };

  const registerStudent = (studentData: Partial<StudentProfile>): StudentProfile => {
    const studentId = studentData.id || `stu-${Date.now()}`;
    const generatedUsername = (
      studentData.username ||
      studentData.fullName?.toLowerCase().replace(/[^a-z0-9]/g, '') ||
      `student${Date.now().toString().slice(-4)}`
    ).toLowerCase();

    const newStudent: StudentProfile = {
      id: studentId,
      fullName: studentData.fullName || 'Student Candidate',
      username: generatedUsername,
      email: studentData.email || `student-${Date.now()}@gifted.ng`,
      phone: studentData.phone?.trim() || '',
      avatar:
        studentData.avatar ||
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      status:
        studentData.status ||
        (studentData.accountType === 'undergraduate' ? 'undergraduate' : 'aspirant'),
      accountType: studentData.accountType || 'aspirant',
      institution:
        studentData.institution ||
        (studentData.accountType === 'undergraduate' ? 'University of Ilorin (UNILORIN)' : undefined),
      level:
        studentData.level ||
        (studentData.accountType === 'undergraduate' ? '100 Level' : undefined),
      targetInstitution:
        studentData.targetInstitution ||
        (studentData.accountType === 'aspirant' ? 'University of Ilorin (UNILORIN)' : undefined),
      targetCourse: studentData.targetCourse || studentData.course || 'Medicine & Surgery',
      course: studentData.course || 'Medicine & Surgery',
      jambScore: studentData.jambScore || '275',
      bio: studentData.bio || 'Aspiring university candidate determined for academic victory.',
      stateOfOrigin: studentData.stateOfOrigin || 'Kwara State',
      location: studentData.location || 'Ilorin, Kwara State',
      joinedAt: new Date().toISOString().split('T')[0],
      isOnline: true,
      lastSeen: 'Active now',
    };

    setCurrentUser(newStudent);
    setStudents((prev) => {
      const exists = prev.some(
        (s) => s.id === newStudent.id || s.email.toLowerCase() === newStudent.email.toLowerCase()
      );
      if (exists) {
        return prev.map((s) =>
          s.email.toLowerCase() === newStudent.email.toLowerCase() ? newStudent : s
        );
      }
      return [newStudent, ...prev];
    });

    setHasUserSignedUp(true);
    safeSetItem(ADMIN_STORAGE_KEYS.HAS_SIGNED_UP, 'true');
    safeSetItem(ADMIN_STORAGE_KEYS.CURRENT_USER, JSON.stringify(newStudent));

    // Welcome notification
    addNotification({
      type: 'info',
      title: `Welcome, ${newStudent.fullName}! 🎉`,
      message:
        'Your student profile is active! You can now comment, reply to other candidates, tag fellow students with @, and receive real-time notifications.',
      link: 'community',
      targetUserId: newStudent.id,
      targetUserEmail: newStudent.email,
      targetUserName: newStudent.fullName,
    });

    return newStudent;
  };

  // Filter notifications relevant to currentUser (memoized for instant interaction responsiveness)
  const userNotifications = useMemo(() => {
    return notifications.filter((n) => {
      // If targetUserId is explicitly defined
      if (n.targetUserId) {
        if (n.targetUserId === 'all') return true;
        if (n.targetUserId === currentUser.id) return true;
        if (
          (currentUser.id === 'currentUser' || currentUser.email.toLowerCase() === defaultCurrentStudent.email.toLowerCase()) &&
          (n.targetUserId === 'currentUser' || n.targetUserEmail?.toLowerCase() === currentUser.email.toLowerCase())
        ) {
          return true;
        }
        return false;
      }
      if (n.targetUserEmail) {
        return n.targetUserEmail.toLowerCase() === currentUser.email.toLowerCase();
      }
      if (n.targetUserName) {
        return n.targetUserName.toLowerCase() === currentUser.fullName.toLowerCase();
      }
      // If it is a 1-to-1 social/message notification without explicit targetUserId,
      // prevent sender from seeing it as an incoming notification
      if ((n.type === 'friend_request' || n.type === 'new_message') && n.senderId === currentUser.id) {
        return false;
      }
      // General notifications (breaking updates, live updates, announcements)
      return true;
    });
  }, [currentUser, notifications]);

  const unreadUserNotificationsCount = useMemo(() => {
    return userNotifications.filter((n) => !n.read).length;
  }, [userNotifications]);

  const broadcastNotification = (notif: {
    title: string;
    message: string;
    type?: AppNotification['type'];
    actionUrl?: string;
    link?: string;
  }) => {
    addNotification({
      title: notif.title,
      message: notif.message,
      type: notif.type || 'breaking',
      link: notif.link || notif.actionUrl,
      actionUrl: notif.actionUrl,
    });
  };

  const contextValue = useMemo(() => ({
    isAdminLoggedIn,
    adminToken,
    loginAdmin,
    loginAdminSecure,
    loginReporterSecure,
    logoutAdmin,
    logoutStudent,
    articles,
    categories,
    services,
    scholarships,
    cutoffs,
    questions,
    comments,
    getArticleApprovedCommentsCount,
    orders,
    subscribers,
    settings,
    stats,
    bookmarks,
    likedArticles,
    likedComments,
    currentUser,
    currentUserStudent: currentUser,
    students,
    friendRequests,
    friends,
    messages,
    notifications,
    userNotifications,
    unreadUserNotificationsCount,
    hasUserSignedUp,
    setHasUserSignedUp,
    switchCurrentUser,
    registerStudent,
    getFriendsList,
    areStudentsConnected,
    createOrUpdateStudentProfile,
    updateStudentProfile,
    deleteStudentProfile,
    respondFriendRequest,
    markConversationAsRead,
    broadcastNotification,
    addArticle,
    updateArticle,
    deleteArticle,
    incrementArticleViews,
    toggleArticleLike,
    isArticleLiked,
    toggleBookmark,
    isBookmarked,
    addService,
    updateService,
    deleteService,
    updateStats,
    submitQuestion,
    answerQuestion,
    deleteQuestion,
    upvoteQuestion,
    addComment,
    approveComment,
    deleteComment,
    likeComment,
    toggleCommentLike,
    isCommentLiked,
    createOrder,
    updateOrderStatus,
    updateOrder,
    deleteOrder,
    getStudentOrders,
    refreshOrders,
    subscribeNewsletter,
    unsubscribeNewsletter,
    deleteSubscriber,
    addCategory,
    updateCategory,
    deleteCategory,
    updateCurrentUserProfile,
    sendFriendRequest,
    acceptFriendRequest,
    declineFriendRequest,
    cancelFriendRequest,
    removeFriend,
    sendPeerMessage,
    markPeerMessagesAsRead,
    sendMessage,
    sendStudentMessage,
    sendAdminReply,
    markMessagesAsRead,
    markStudentMessagesAsReadByAdmin,
    markAdminMessagesAsReadByStudent,
    getAdminUnreadMessagesCount,
    getStudentUnreadMessagesCount,
    deleteMessage,
    clearConversation,
    activeChatRecipient,
    setActiveChatRecipient,
    retryFailedMessage,
    refreshMessages,
    addNotification,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification,
    updateSettings,
    resetToDefaults,
  }), [
    isAdminLoggedIn,
    adminToken,
    articles,
    categories,
    services,
    scholarships,
    cutoffs,
    questions,
    comments,
    getArticleApprovedCommentsCount,
    orders,
    subscribers,
    settings,
    stats,
    bookmarks,
    likedArticles,
    likedComments,
    currentUser,
    students,
    friendRequests,
    friends,
    messages,
    notifications,
    userNotifications,
    unreadUserNotificationsCount,
    hasUserSignedUp,
    isArticleLiked,
    isBookmarked,
    isCommentLiked,
    areStudentsConnected,
    activeChatRecipient,
  ]);

  return (
    <AdminContext.Provider value={contextValue}>
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
};
