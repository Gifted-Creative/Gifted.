import {
  User,
  Post,
  Comment,
  Story,
  Conversation,
  Message,
  Notification,
  Community,
  SavedPostItem,
  FriendRequest,
  AdminStats,
  Report,
  PrivacyLevel,
  ReactionType,
} from '../types';

class ApiClient {
  private token: string | null = null;
  private sse: EventSource | null = null;
  private eventListeners: Map<string, Set<(data: any) => void>> = new Map();

  constructor() {
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('gifted_token');
    }
  }

  public setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('gifted_token', token);
    } else {
      localStorage.removeItem('gifted_token');
    }
  }

  public getToken(): string | null {
    return this.token;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const res = await fetch(endpoint, {
      ...options,
      headers,
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(data.error || data.message || `Request failed with status ${res.status}`);
    }

    return data as T;
  }

  // SSE Real-Time Connection
  public connectRealtime(userId: string) {
    if (typeof window === 'undefined') return;
    if (this.sse) {
      this.sse.close();
    }

    this.sse = new EventSource(`/api/realtime/stream?userId=${encodeURIComponent(userId)}`);

    const events = [
      'notification',
      'new_message',
      'post_created',
      'new_post',
      'post_reaction_updated',
      'comment_added',
      'poll_updated',
      'story_created',
      'messages_read',
      'message_reaction_updated',
      'typing_status',
    ];

    events.forEach((evt) => {
      this.sse?.addEventListener(evt, (e) => {
        try {
          const data = JSON.parse(e.data);
          this.emit(evt, data);
          if (evt === 'post_created') this.emit('new_post', data);
        } catch {}
      });
    });
  }

  public disconnectRealtime() {
    if (this.sse) {
      this.sse.close();
      this.sse = null;
    }
  }

  public on(event: string, callback: (data: any) => void) {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, new Set());
    }
    this.eventListeners.get(event)!.add(callback);
    return () => {
      this.eventListeners.get(event)?.delete(callback);
    };
  }

  private emit(event: string, data: any) {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      listeners.forEach((cb) => {
        try {
          cb(data);
        } catch (err) {
          console.error(err);
        }
      });
    }
  }

  // Auth Methods
  public async checkUsername(username: string): Promise<{ available: boolean; message?: string }> {
    return this.request(`/api/auth/check-username?username=${encodeURIComponent(username)}`);
  }

  public async register(payload: any): Promise<{ user: User; token: string }> {
    const res = await this.request<{ user: User; token: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    this.setToken(res.token);
    return res;
  }

  public async login(identifier: string, password: string): Promise<{ user: User; token: string }> {
    const res = await this.request<{ user: User; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    });
    this.setToken(res.token);
    return res;
  }

  public async switchUser(username: string): Promise<{ user: User; token: string }> {
    const res = await this.request<{ user: User; token: string }>('/api/auth/switch-user', {
      method: 'POST',
      body: JSON.stringify({ username }),
    });
    this.setToken(res.token);
    return res;
  }

  public async getMe(): Promise<{ user: User }> {
    return this.request<{ user: User }>('/api/auth/me');
  }

  public async logout(): Promise<void> {
    try {
      await this.request('/api/auth/logout', { method: 'POST' });
    } finally {
      this.setToken(null);
      this.disconnectRealtime();
    }
  }

  public async recoverPassword(email: string): Promise<{ recoveryCode: string; message: string }> {
    return this.request('/api/auth/recover-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  public async resetPassword(email: string, newPassword: string): Promise<{ message: string }> {
    return this.request('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email, newPassword }),
    });
  }

  // Posts Feed
  public async getPosts(params?: {
    cursor?: string | null;
    limit?: number;
    tag?: string;
    search?: string;
    feedType?: string;
    filter?: string;
    communityId?: string;
    authorId?: string;
  }): Promise<{ posts: Post[]; nextCursor: string | null; total: number }> {
    const searchParams = new URLSearchParams();
    if (params?.cursor) searchParams.set('cursor', params.cursor);
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.tag) searchParams.set('tag', params.tag);
    if (params?.search) searchParams.set('tag', params.search);
    if (params?.communityId) searchParams.set('communityId', params.communityId);
    if (params?.authorId) searchParams.set('authorId', params.authorId);

    return this.request(`/api/posts?${searchParams.toString()}`);
  }

  public async createPost(payload: {
    content?: string;
    mediaUrl?: string;
    mediaType?: 'image' | 'video';
    poll?: { question: string; options: string[] };
    location?: string;
    tags?: string[];
    hashtags?: string[];
    privacy?: PrivacyLevel;
    communityId?: string;
  }): Promise<Post> {
    return this.request<Post>('/api/posts', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public async reactToPost(
    postId: string,
    reactionType: ReactionType
  ): Promise<{ reactions: Record<ReactionType, string[]> }> {
    return this.request(`/api/posts/${postId}/react`, {
      method: 'POST',
      body: JSON.stringify({ reactionType }),
    });
  }

  public async votePoll(postId: string, optionId: string): Promise<{ poll: any }> {
    return this.request(`/api/posts/${postId}/poll/vote`, {
      method: 'POST',
      body: JSON.stringify({ optionId }),
    });
  }

  public async getComments(postId: string): Promise<{ comments: Comment[] }> {
    return this.request(`/api/posts/${postId}/comments`);
  }

  public async addComment(
    postId: string,
    content: string,
    replyToCommentId?: string
  ): Promise<Comment> {
    return this.request(`/api/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content, replyToCommentId }),
    });
  }

  public async likeComment(commentId: string): Promise<{ likes: string[] }> {
    return this.request(`/api/comments/${commentId}/like`, {
      method: 'POST',
    });
  }

  public async sharePost(postId: string, caption?: string): Promise<Post> {
    return this.request(`/api/posts/${postId}/share`, {
      method: 'POST',
      body: JSON.stringify({ caption }),
    });
  }

  public async deletePost(postId: string): Promise<{ success: boolean }> {
    return this.request(`/api/posts/${postId}`, {
      method: 'DELETE',
    });
  }

  public async editPost(
    postId: string,
    payload: { content?: string; privacy?: PrivacyLevel }
  ): Promise<Post> {
    return this.request(`/api/posts/${postId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  }

  // Stories
  public async getStories(): Promise<{ stories: Story[] }> {
    return this.request('/api/stories');
  }

  public async createStory(payload: {
    mediaUrl?: string;
    text?: string;
    caption?: string;
    backgroundGradient?: string;
  }): Promise<Story> {
    return this.request('/api/stories', {
      method: 'POST',
      body: JSON.stringify({
        mediaUrl: payload.mediaUrl,
        text: payload.text || payload.caption,
        backgroundGradient: payload.backgroundGradient,
      }),
    });
  }

  public async viewStory(storyId: string): Promise<{ success: boolean }> {
    return this.request(`/api/stories/${storyId}/view`, { method: 'POST' });
  }

  public async deleteStory(storyId: string): Promise<{ success: boolean }> {
    return this.request(`/api/stories/${storyId}`, { method: 'DELETE' });
  }

  // Messaging
  public async getConversations(): Promise<{ conversations: Conversation[] }> {
    return this.request('/api/conversations');
  }

  public async getMessages(contactOrConversationId: string): Promise<{ messages: Message[] }> {
    return this.request(`/api/conversations/${contactOrConversationId}/messages`);
  }

  public async sendMessage(
    recipientId: string,
    content?: string,
    mediaUrl?: string
  ): Promise<Message> {
    const res = await this.request<{ message: Message; conversationId: string }>('/api/messages', {
      method: 'POST',
      body: JSON.stringify({ recipientId, content, mediaUrl }),
    });
    return res.message;
  }

  public async sendTypingIndicator(recipientId: string, isTyping: boolean): Promise<void> {
    // SSE or light ping
    try {
      this.emit('typing_status', { senderId: recipientId, isTyping });
    } catch {}
  }

  public async reactToMessage(
    messageId: string,
    emoji: string
  ): Promise<{ success: boolean; reactions: Record<string, string[]> }> {
    return this.request(`/api/messages/${messageId}/react`, {
      method: 'POST',
      body: JSON.stringify({ emoji }),
    });
  }

  public async deleteMessage(messageId: string): Promise<{ success: boolean }> {
    return this.request(`/api/messages/${messageId}`, { method: 'DELETE' });
  }

  // Notifications
  public async getNotifications(): Promise<{ notifications: Notification[]; unreadCount: number }> {
    return this.request('/api/notifications');
  }

  public async markNotificationRead(notifId: string): Promise<{ success: boolean }> {
    return this.request(`/api/notifications/${notifId}/read`, { method: 'POST' });
  }

  public async markAllNotificationsRead(): Promise<{ success: boolean }> {
    return this.request('/api/notifications/read-all', { method: 'POST' });
  }

  // Users & Connections
  public async searchUsers(q: string): Promise<{ users: User[] }> {
    return this.request(`/api/users/search?q=${encodeURIComponent(q)}`);
  }

  public async getUserProfile(
    identifier: string
  ): Promise<{ user: User; posts: Post[]; isFollowing: boolean; friendStatus: 'none' | 'pending' | 'friends' }> {
    const res = await this.request<{ user: User; posts: Post[] }>(
      `/api/users/${encodeURIComponent(identifier)}`
    );
    return {
      user: res.user,
      posts: res.posts,
      isFollowing: false,
      friendStatus: 'none',
    };
  }

  public async updateProfile(payload: Partial<User>): Promise<{ user: User }> {
    return this.request('/api/users/profile', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  }

  public async getFriendRequests(): Promise<{ requests: FriendRequest[] }> {
    return this.request('/api/friends/requests');
  }

  public async sendFriendRequest(
    receiverId: string
  ): Promise<{ success: boolean; request: FriendRequest }> {
    return this.request('/api/friends/request', {
      method: 'POST',
      body: JSON.stringify({ receiverId }),
    });
  }

  public async respondFriendRequest(
    requestId: string,
    accept: boolean
  ): Promise<{ success: boolean; status: string }> {
    return this.request('/api/friends/respond', {
      method: 'POST',
      body: JSON.stringify({ requestId, accept }),
    });
  }

  public async followUser(userId: string): Promise<{ success: boolean; followersCount: number }> {
    return this.request(`/api/users/${userId}/follow`, { method: 'POST' });
  }

  public async unfollowUser(userId: string): Promise<{ success: boolean; followersCount: number }> {
    return this.request(`/api/users/${userId}/follow`, { method: 'POST' });
  }

  public async blockUser(userId: string): Promise<{ success: boolean; blockedUserIds: string[] }> {
    return this.request(`/api/users/${userId}/block`, { method: 'POST' });
  }

  // Communities
  public async getCommunities(): Promise<{ communities: Community[] }> {
    return this.request('/api/communities');
  }

  public async getCommunity(id: string): Promise<{ community: Community; posts: Post[] }> {
    return this.request(`/api/communities/${id}`);
  }

  public async getCommunityPosts(communityId: string): Promise<{ posts: Post[] }> {
    const res = await this.getPosts({ communityId });
    return { posts: res.posts };
  }

  public async createCommunity(payload: Partial<Community> & { privacy?: string }): Promise<Community> {
    return this.request('/api/communities', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public async joinCommunity(id: string): Promise<{ isMember: boolean; joined: boolean; membersCount: number }> {
    const res = await this.request<{ joined: boolean; membersCount: number }>(
      `/api/communities/${id}/join`,
      { method: 'POST' }
    );
    return {
      isMember: res.joined,
      joined: res.joined,
      membersCount: res.membersCount,
    };
  }

  // Saved Posts
  public async getSavedPosts(): Promise<{ savedPosts: SavedPostItem[]; saved: SavedPostItem[] }> {
    const res = await this.request<{ saved: SavedPostItem[] }>('/api/saved');
    return {
      savedPosts: res.saved,
      saved: res.saved,
    };
  }

  public async toggleSavePost(
    postId: string,
    collectionName?: string
  ): Promise<{ saved: boolean; item?: SavedPostItem }> {
    return this.request('/api/saved', {
      method: 'POST',
      body: JSON.stringify({ postId, collectionName }),
    });
  }

  // Reports
  public async reportContent(
    targetId: string,
    targetType: 'post' | 'comment' | 'user' | 'community',
    reason: string,
    details?: string
  ): Promise<{ success: boolean; message: string }> {
    return this.request('/api/reports', {
      method: 'POST',
      body: JSON.stringify({ targetId, targetType, reason, details }),
    });
  }

  public async createReport(payload: {
    targetId: string;
    targetType: 'post' | 'comment' | 'user' | 'community';
    reason: string;
    details?: string;
  }): Promise<{ success: boolean; message: string }> {
    return this.request('/api/reports', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // Admin Dashboard
  public async getAdminStats(): Promise<{ stats: AdminStats }> {
    const data = await this.request<AdminStats>('/api/admin/stats');
    return { stats: data };
  }

  public async getAdminUsers(): Promise<{ users: User[] }> {
    return this.request('/api/admin/users');
  }

  public async suspendUser(userId: string): Promise<{ success: boolean; isSuspended: boolean }> {
    return this.request(`/api/admin/users/${userId}/suspend`, { method: 'POST' });
  }

  public async toggleAdminRole(userId: string, makeAdmin: boolean): Promise<{ success: boolean }> {
    return this.request('/api/users/profile', {
      method: 'PATCH',
      body: JSON.stringify({ isAdmin: makeAdmin }),
    });
  }

  public async getAdminReports(): Promise<{ reports: Report[] }> {
    return this.request('/api/admin/reports');
  }

  public async resolveReport(
    reportId: string,
    action: 'keep' | 'delete_target' | 'ban_user'
  ): Promise<{ success: boolean }> {
    return this.request(`/api/admin/reports/${reportId}/action`, {
      method: 'POST',
      body: JSON.stringify({ action: action === 'keep' ? 'dismiss' : 'delete_target' }),
    });
  }

  public async actionReport(
    reportId: string,
    action: 'dismiss' | 'delete_target'
  ): Promise<{ success: boolean }> {
    return this.request(`/api/admin/reports/${reportId}/action`, {
      method: 'POST',
      body: JSON.stringify({ action }),
    });
  }

  public async broadcastAdminAnnouncement(
    title: string,
    message: string
  ): Promise<{ success: boolean }> {
    return this.request('/api/admin/broadcast', {
      method: 'POST',
      body: JSON.stringify({ title, message }),
    });
  }
}

export const api = new ApiClient();
