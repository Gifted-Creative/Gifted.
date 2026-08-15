export type PrivacyLevel = 'public' | 'friends' | 'followers' | 'only_me';

export type ReactionType = 'like' | 'love' | 'haha' | 'wow' | 'sad' | 'fire';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  name: string;
  username: string;
  email: string;
  avatar: string;
  coverPhoto?: string;
  bio?: string;
  location?: string;
  website?: string;
  dateOfBirth?: string;
  phoneNumber?: string;
  createdAt: string;
  isOnline?: boolean;
  isAdmin?: boolean;
  isSuspended?: boolean;
  followersCount: number;
  followingCount: number;
  friendsCount: number;
  interests?: string[];
  privacySettings?: {
    postsVisibility: PrivacyLevel;
    whoCanMessage: 'everyone' | 'friends' | 'none';
    whoCanFollow: 'everyone' | 'friends';
    whoCanFriend: 'everyone' | 'friends_of_friends';
    whoCanTag: 'everyone' | 'friends' | 'none';
  };
  notificationSettings?: {
    emailNotifications: boolean;
    soundEnabled: boolean;
    inAppPopups: boolean;
    commentAlerts: boolean;
    messageAlerts: boolean;
    reactionAlerts: boolean;
  };
  blockedUserIds?: string[];
}

export interface PollOption {
  id: string;
  text: string;
  votes: string[]; // user IDs
}

export interface Poll {
  question: string;
  options: PollOption[];
  expiresAt: string;
  totalVotes: number;
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  author: {
    id: string;
    name: string;
    username: string;
    avatar: string;
  };
  content: string;
  createdAt: string;
  likes: string[]; // user IDs
  replyToCommentId?: string;
  replies?: Comment[];
}

export interface Post {
  id: string;
  authorId: string;
  author: {
    id: string;
    name: string;
    username: string;
    avatar: string;
    isAdmin?: boolean;
  };
  content: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  poll?: Poll;
  location?: string;
  linkUrl?: string;
  tags?: string[];
  hashtags?: string[];
  privacy: PrivacyLevel;
  communityId?: string;
  communityName?: string;
  createdAt: string;
  updatedAt?: string;
  reactions: Record<ReactionType, string[]>; // reaction -> array of user IDs
  commentsCount: number;
  sharesCount: number;
  originalPostId?: string;
  originalAuthor?: {
    id: string;
    name: string;
    username: string;
    avatar: string;
  };
}

export interface Story {
  id: string;
  authorId: string;
  author: {
    id: string;
    name: string;
    username: string;
    avatar: string;
  };
  mediaUrl?: string;
  text?: string;
  backgroundGradient?: string;
  createdAt: string;
  expiresAt: string;
  viewers: string[];
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  recipientId: string;
  content: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  createdAt: string;
  read: boolean;
  reactions?: Record<string, string[]>;
  replyToMessageId?: string;
  deleted?: boolean;
}

export interface Conversation {
  id: string;
  participantIds: string[];
  participants: User[];
  lastMessage?: Message;
  updatedAt: string;
  unreadCount?: number;
}

export type NotificationType =
  | 'comment'
  | 'comment_reply'
  | 'reaction'
  | 'friend_request'
  | 'friend_accept'
  | 'follow'
  | 'message'
  | 'mention'
  | 'tag'
  | 'share'
  | 'admin_broadcast';

export interface Notification {
  id: string;
  recipientId: string;
  actorId: string;
  actor: {
    id: string;
    name: string;
    username: string;
    avatar: string;
  };
  type: NotificationType;
  title: string;
  message: string;
  targetId?: string; // post ID, comment ID, conversation ID, etc.
  targetType?: 'post' | 'comment' | 'message' | 'profile' | 'community';
  createdAt: string;
  read: boolean;
  reactionType?: ReactionType;
}

export interface Community {
  id: string;
  name: string;
  slug: string;
  description: string;
  avatar: string;
  coverPhoto?: string;
  creatorId: string;
  moderatorIds: string[];
  memberIds: string[];
  membersCount: number;
  rules: string[];
  isPrivate: boolean;
  createdAt: string;
  category: string;
}

export interface SavedPostItem {
  id: string;
  postId: string;
  userId: string;
  collectionName: string;
  savedAt: string;
  post?: Post;
}

export interface FriendRequest {
  id: string;
  senderId: string;
  sender: User;
  receiverId: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: string;
}

export interface Report {
  id: string;
  reporterId: string;
  reporterName: string;
  targetId: string;
  targetType: 'post' | 'comment' | 'user' | 'community';
  reason: 'spam' | 'harassment' | 'hate' | 'violence' | 'nudity' | 'scam' | 'impersonation' | 'misinformation' | 'other';
  details?: string;
  status: 'pending' | 'reviewed' | 'actioned' | 'dismissed';
  createdAt: string;
  targetPreview?: string;
}

export interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  newUsersToday: number;
  totalPosts: number;
  totalComments: number;
  totalReactions: number;
  totalShares: number;
  totalReports: number;
  pendingReports: number;
  totalCommunities: number;
}
