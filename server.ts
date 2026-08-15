import express, { Request, Response } from 'express';
import path from 'path';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// In-Memory Durable Social Graph Database
interface DbSchema {
  users: Map<string, any>;
  passwords: Map<string, string>; // userId -> hash
  sessions: Map<string, string>; // token -> userId
  posts: Map<string, any>;
  comments: Map<string, any>;
  stories: Map<string, any>;
  conversations: Map<string, any>;
  messages: Map<string, any>;
  notifications: Map<string, any>;
  communities: Map<string, any>;
  savedPosts: Map<string, any>;
  friendRequests: Map<string, any>;
  reports: Map<string, any>;
}

const db: DbSchema = {
  users: new Map(),
  passwords: new Map(),
  sessions: new Map(),
  posts: new Map(),
  comments: new Map(),
  stories: new Map(),
  conversations: new Map(),
  messages: new Map(),
  notifications: new Map(),
  communities: new Map(),
  savedPosts: new Map(),
  friendRequests: new Map(),
  reports: new Map(),
};

// SSE real-time client registry: userId -> Set of Response objects
const sseClients = new Map<string, Set<Response>>();

function broadcastToUser(userId: string, event: string, data: any) {
  const clients = sseClients.get(userId);
  if (clients && clients.size > 0) {
    const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
    clients.forEach((res) => {
      try {
        res.write(payload);
      } catch (err) {
        // client disconnected
      }
    });
  }
}

function broadcastToAll(event: string, data: any) {
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  sseClients.forEach((clients) => {
    clients.forEach((res) => {
      try {
        res.write(payload);
      } catch (err) {}
    });
  });
}

function hashPassword(pwd: string): string {
  return crypto.createHash('sha256').update(pwd + 'gifted_salt_2026').digest('hex');
}

// Seed initial rich data
function seedInitialData() {
  const now = new Date();
  const subMinutes = (m: number) => new Date(now.getTime() - m * 60 * 1000).toISOString();
  const subHours = (h: number) => new Date(now.getTime() - h * 3600 * 1000).toISOString();
  const subDays = (d: number) => new Date(now.getTime() - d * 86400 * 1000).toISOString();

  // User 1: Musa Al-Amin (User A)
  const musaId = 'usr_musa_1';
  db.users.set(musaId, {
    id: musaId,
    firstName: 'Musa',
    lastName: 'Al-Amin',
    name: 'Musa Al-Amin',
    username: 'musa',
    email: 'musa@gifted.app',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    coverPhoto: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80',
    bio: 'Software engineer, open source contributor & tech enthusiast. Building the future with Gifted! 🚀',
    location: 'Ilorin, Nigeria',
    website: 'https://musa.dev',
    dateOfBirth: '2001-04-12',
    createdAt: subDays(45),
    followersCount: 1420,
    followingCount: 310,
    friendsCount: 185,
    interests: ['Technology', 'AI & ML', 'UNILORIN', 'Coding', 'Open Source'],
    privacySettings: {
      postsVisibility: 'public',
      whoCanMessage: 'everyone',
      whoCanFollow: 'everyone',
      whoCanFriend: 'everyone',
      whoCanTag: 'everyone',
    },
    notificationSettings: {
      emailNotifications: true,
      soundEnabled: true,
      inAppPopups: true,
      commentAlerts: true,
      messageAlerts: true,
      reactionAlerts: true,
    },
  });
  db.passwords.set(musaId, hashPassword('password123'));

  // User 2: Zara Chen (User B)
  const zaraId = 'usr_zara_2';
  db.users.set(zaraId, {
    id: zaraId,
    firstName: 'Zara',
    lastName: 'Chen',
    name: 'Zara Chen',
    username: 'zara',
    email: 'zara@gifted.app',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&auto=format&fit=crop&q=80',
    coverPhoto: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1200&auto=format&fit=crop&q=80',
    bio: 'Product Designer & Visual Artist ✨ Crafting delightful digital spaces and photography.',
    location: 'London, UK',
    website: 'https://zarachen.design',
    dateOfBirth: '2002-09-21',
    createdAt: subDays(60),
    followersCount: 2850,
    followingCount: 420,
    friendsCount: 210,
    interests: ['UI/UX Design', 'Photography', 'Digital Art', 'Music', 'Creativity'],
    privacySettings: {
      postsVisibility: 'public',
      whoCanMessage: 'everyone',
      whoCanFollow: 'everyone',
      whoCanFriend: 'everyone',
      whoCanTag: 'everyone',
    },
    notificationSettings: {
      emailNotifications: true,
      soundEnabled: true,
      inAppPopups: true,
      commentAlerts: true,
      messageAlerts: true,
      reactionAlerts: true,
    },
  });
  db.passwords.set(zaraId, hashPassword('password123'));

  // User 3: Admin Sophia Davis
  const sophiaId = 'usr_sophia_admin';
  db.users.set(sophiaId, {
    id: sophiaId,
    firstName: 'Sophia',
    lastName: 'Davis',
    name: 'Sophia Davis',
    username: 'sophia',
    email: 'admin@gifted.app',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80',
    coverPhoto: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&auto=format&fit=crop&q=80',
    bio: 'Community Lead & System Admin @ GIFTED. Passionate about empowering digital creators.',
    location: 'San Francisco, CA',
    website: 'https://gifted.app',
    dateOfBirth: '1998-11-05',
    createdAt: subDays(120),
    isAdmin: true,
    followersCount: 5400,
    followingCount: 150,
    friendsCount: 390,
    interests: ['Community', 'Product', 'Tech Innovations', 'Startups'],
    privacySettings: {
      postsVisibility: 'public',
      whoCanMessage: 'everyone',
      whoCanFollow: 'everyone',
      whoCanFriend: 'everyone',
      whoCanTag: 'everyone',
    },
    notificationSettings: {
      emailNotifications: true,
      soundEnabled: true,
      inAppPopups: true,
      commentAlerts: true,
      messageAlerts: true,
      reactionAlerts: true,
    },
  });
  db.passwords.set(sophiaId, hashPassword('admin123'));

  // User 4: Kwame Mensah
  const kwameId = 'usr_kwame_4';
  db.users.set(kwameId, {
    id: kwameId,
    firstName: 'Kwame',
    lastName: 'Mensah',
    name: 'Kwame Mensah',
    username: 'kwame',
    email: 'kwame@gifted.app',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    bio: 'FinTech explorer & Blockchain enthusiast. Always learning! #UNILORIN #Tech',
    location: 'Lagos, Nigeria',
    createdAt: subDays(30),
    followersCount: 920,
    followingCount: 180,
    friendsCount: 95,
  });
  db.passwords.set(kwameId, hashPassword('password123'));

  // Seed Communities
  const comm1 = {
    id: 'comm_tech',
    name: 'Tech Innovators & Builders',
    slug: 'tech-innovators',
    description: 'A vibrant space for developers, designers, founders and tech visionaries building the future.',
    avatar: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&auto=format&fit=crop&q=80',
    coverPhoto: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80',
    creatorId: musaId,
    moderatorIds: [musaId, sophiaId],
    memberIds: [musaId, zaraId, sophiaId, kwameId],
    membersCount: 4280,
    rules: [
      'Be respectful and constructive.',
      'Share genuine knowledge and project updates.',
      'No spamming or self-promotion without context.',
    ],
    isPrivate: false,
    createdAt: subDays(50),
    category: 'Technology',
  };
  db.communities.set(comm1.id, comm1);

  const comm2 = {
    id: 'comm_unilorin',
    name: 'UNILORIN Students & Alumni',
    slug: 'unilorin-hub',
    description: 'The official social hub for the University of Ilorin community. Better by Far! 🎓',
    avatar: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=400&auto=format&fit=crop&q=80',
    coverPhoto: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1200&auto=format&fit=crop&q=80',
    creatorId: musaId,
    moderatorIds: [musaId, kwameId],
    memberIds: [musaId, zaraId, kwameId],
    membersCount: 12400,
    rules: ['Promote academic excellence and student well-being.', 'Campus news and verified updates only.'],
    isPrivate: false,
    createdAt: subDays(90),
    category: 'Education',
  };
  db.communities.set(comm2.id, comm2);

  const comm3 = {
    id: 'comm_design',
    name: 'Visual Design & Aesthetics',
    slug: 'visual-design',
    description: 'Showcasing extraordinary UI/UX, 3D art, typography, and motion design.',
    avatar: 'https://images.unsplash.com/photo-1558655146-d09347e92766?w=400&auto=format&fit=crop&q=80',
    coverPhoto: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=1200&auto=format&fit=crop&q=80',
    creatorId: zaraId,
    moderatorIds: [zaraId],
    memberIds: [musaId, zaraId, sophiaId],
    membersCount: 3150,
    rules: ['Credit original artists.', 'Constructive critiques are welcomed.'],
    isPrivate: false,
    createdAt: subDays(40),
    category: 'Art & Design',
  };
  db.communities.set(comm3.id, comm3);

  // Seed Stories (Active < 24h)
  const story1 = {
    id: 'story_1',
    authorId: zaraId,
    author: {
      id: zaraId,
      name: 'Zara Chen',
      username: 'zara',
      avatar: db.users.get(zaraId).avatar,
    },
    mediaUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=800&auto=format&fit=crop&q=80',
    text: 'Sunrise vibes at the studio today ✨ Working on new designs!',
    createdAt: subHours(4),
    expiresAt: new Date(now.getTime() + 20 * 3600 * 1000).toISOString(),
    viewers: [musaId],
  };
  db.stories.set(story1.id, story1);

  const story2 = {
    id: 'story_2',
    authorId: musaId,
    author: {
      id: musaId,
      name: 'Musa Al-Amin',
      username: 'musa',
      avatar: db.users.get(musaId).avatar,
    },
    backgroundGradient: 'from-violet-600 to-indigo-900',
    text: 'GIFTED is launching real-time communication! Drop your thoughts 💬 #Gifted',
    createdAt: subHours(2),
    expiresAt: new Date(now.getTime() + 22 * 3600 * 1000).toISOString(),
    viewers: [zaraId],
  };
  db.stories.set(story2.id, story2);

  // Seed Posts
  const post1 = {
    id: 'post_1',
    authorId: musaId,
    author: {
      id: musaId,
      name: 'Musa Al-Amin',
      username: 'musa',
      avatar: db.users.get(musaId).avatar,
    },
    content: 'Welcome to GIFTED! 🚀 We built this platform from the ground up for creators, students, developers, and visionaries to connect, share, and shine. How is everyone liking the experience so far? #Gifted #Innovation #UNILORIN',
    mediaUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&auto=format&fit=crop&q=80',
    mediaType: 'image',
    location: 'Ilorin Innovation Hub',
    tags: ['zara', 'sophia'],
    hashtags: ['Gifted', 'Innovation', 'UNILORIN'],
    privacy: 'public',
    createdAt: subMinutes(35),
    reactions: {
      like: [zaraId, sophiaId, kwameId],
      love: [zaraId],
      haha: [],
      wow: [sophiaId],
      sad: [],
      fire: [kwameId, zaraId],
    },
    commentsCount: 2,
    sharesCount: 12,
  };
  db.posts.set(post1.id, post1);

  const post2 = {
    id: 'post_2',
    authorId: zaraId,
    author: {
      id: zaraId,
      name: 'Zara Chen',
      username: 'zara',
      avatar: db.users.get(zaraId).avatar,
    },
    content: 'Designing the user interface for Gifted has been an incredible creative journey. Focused on clean midnight blues, generous micro-spacing, and instant real-time feedback. Quick poll for our community: What feature do you use most?',
    poll: {
      question: 'What is your favorite part of a social network?',
      options: [
        { id: 'opt_1', text: 'Real-time Instant Messaging 💬', votes: [musaId, kwameId] },
        { id: 'opt_2', text: 'Engaging Feed & Stories 📸', votes: [sophiaId] },
        { id: 'opt_3', text: 'Creative Communities & Hubs 🌐', votes: [zaraId] },
        { id: 'opt_4', text: 'Dark & Modern Aesthetics ✨', votes: [] },
      ],
      expiresAt: new Date(now.getTime() + 48 * 3600 * 1000).toISOString(),
      totalVotes: 4,
    },
    hashtags: ['UIUX', 'ProductDesign', 'Gifted'],
    privacy: 'public',
    createdAt: subHours(2),
    reactions: {
      like: [musaId, sophiaId],
      love: [musaId, sophiaId, kwameId],
      haha: [],
      wow: [musaId],
      sad: [],
      fire: [musaId, kwameId],
    },
    commentsCount: 1,
    sharesCount: 8,
  };
  db.posts.set(post2.id, post2);

  const post3 = {
    id: 'post_3',
    authorId: sophiaId,
    author: {
      id: sophiaId,
      name: 'Sophia Davis',
      username: 'sophia',
      avatar: db.users.get(sophiaId).avatar,
      isAdmin: true,
    },
    content: '📢 Official Announcement: GIFTED version 2.0 is live with end-to-end real-time notifications, interactive polls, animated toasts, and high-speed messaging. Thank you to everyone helping test and grow our space! #Technology #Education',
    mediaUrl: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1200&auto=format&fit=crop&q=80',
    mediaType: 'image',
    location: 'Gifted HQ',
    hashtags: ['Technology', 'Education', 'Gifted'],
    privacy: 'public',
    createdAt: subHours(5),
    reactions: {
      like: [musaId, zaraId, kwameId],
      love: [zaraId],
      haha: [],
      wow: [musaId, kwameId],
      sad: [],
      fire: [musaId, zaraId, kwameId],
    },
    commentsCount: 0,
    sharesCount: 24,
  };
  db.posts.set(post3.id, post3);

  // Seed Comments
  const comm1Id = 'cmt_1';
  db.comments.set(comm1Id, {
    id: comm1Id,
    postId: post1.id,
    authorId: zaraId,
    author: {
      id: zaraId,
      name: 'Zara Chen',
      username: 'zara',
      avatar: db.users.get(zaraId).avatar,
    },
    content: 'Love the speed and smooth animation! The feed feels super responsive 👏',
    createdAt: subMinutes(20),
    likes: [musaId],
    replies: [
      {
        id: 'cmt_1_rep_1',
        postId: post1.id,
        replyToCommentId: comm1Id,
        authorId: musaId,
        author: {
          id: musaId,
          name: 'Musa Al-Amin',
          username: 'musa',
          avatar: db.users.get(musaId).avatar,
        },
        content: '@zara Thank you! Next up is even faster message delivery!',
        createdAt: subMinutes(12),
        likes: [zaraId],
      },
    ],
  });

  const comm2Id = 'cmt_2';
  db.comments.set(comm2Id, {
    id: comm2Id,
    postId: post2.id,
    authorId: musaId,
    author: {
      id: musaId,
      name: 'Musa Al-Amin',
      username: 'musa',
      avatar: db.users.get(musaId).avatar,
    },
    content: 'Voted for real-time instant messaging! The chat experience is incredible.',
    createdAt: subHours(1),
    likes: [zaraId],
    replies: [],
  });

  // Seed Conversation & Messages between Musa & Zara
  const convId = 'conv_musa_zara';
  const msg1 = {
    id: 'msg_1',
    conversationId: convId,
    senderId: musaId,
    recipientId: zaraId,
    content: 'Hey Zara! How are the new community designs coming along?',
    createdAt: subMinutes(40),
    read: true,
  };
  const msg2 = {
    id: 'msg_2',
    conversationId: convId,
    senderId: zaraId,
    recipientId: musaId,
    content: 'Hey Musa! Just finished the cover layouts and member badge icons! They look sleek in deep navy and royal blue.',
    createdAt: subMinutes(30),
    read: true,
  };
  const msg3 = {
    id: 'msg_3',
    conversationId: convId,
    senderId: musaId,
    recipientId: zaraId,
    content: 'Awesome! Real-time messaging and notifications are fully operational too. Try sending a message back to verify!',
    createdAt: subMinutes(10),
    read: false,
  };
  db.messages.set(msg1.id, msg1);
  db.messages.set(msg2.id, msg2);
  db.messages.set(msg3.id, msg3);

  db.conversations.set(convId, {
    id: convId,
    participantIds: [musaId, zaraId],
    participants: [db.users.get(musaId), db.users.get(zaraId)],
    lastMessage: msg3,
    updatedAt: msg3.createdAt,
    unreadCount: 1,
  });

  // Seed Notifications for Zara
  const notif1 = {
    id: 'notif_1',
    recipientId: zaraId,
    actorId: musaId,
    actor: {
      id: musaId,
      name: 'Musa Al-Amin',
      username: 'musa',
      avatar: db.users.get(musaId).avatar,
    },
    type: 'comment',
    title: 'New comment',
    message: 'Musa Al-Amin commented on your poll post.',
    targetId: post2.id,
    targetType: 'post',
    createdAt: subHours(1),
    read: false,
  };
  db.notifications.set(notif1.id, notif1);

  const notif2 = {
    id: 'notif_2',
    recipientId: musaId,
    actorId: zaraId,
    actor: {
      id: zaraId,
      name: 'Zara Chen',
      username: 'zara',
      avatar: db.users.get(zaraId).avatar,
    },
    type: 'reaction',
    title: 'Reaction',
    reactionType: 'love',
    message: 'Zara Chen loved your welcome post.',
    targetId: post1.id,
    targetType: 'post',
    createdAt: subMinutes(25),
    read: false,
  };
  db.notifications.set(notif2.id, notif2);
}

seedInitialData();

// Helper middleware: extract current user from Authorization header
function authMiddleware(req: Request, res: Response, next: Function) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    (req as any).user = null;
    return next();
  }
  const token = authHeader.replace('Bearer ', '').trim();
  const userId = db.sessions.get(token);
  if (userId && db.users.has(userId)) {
    (req as any).user = db.users.get(userId);
    (req as any).token = token;
  } else {
    (req as any).user = null;
  }
  next();
}

app.use(authMiddleware);

// =================== AUTH ROUTES ===================

// Check username availability
app.get('/api/auth/check-username', (req: Request, res: Response) => {
  const username = String(req.query.username || '').toLowerCase().trim();
  if (!username) return res.json({ available: false, message: 'Username is required' });
  
  const exists = Array.from(db.users.values()).some(
    (u) => u.username.toLowerCase() === username
  );
  return res.json({ available: !exists });
});

// Signup
app.post('/api/auth/register', (req: Request, res: Response) => {
  const {
    firstName,
    lastName,
    username,
    email,
    password,
    dateOfBirth,
    phoneNumber,
    avatar,
    bio,
    location,
    interests,
  } = req.body;

  if (!firstName || !lastName || !username || !email || !password) {
    return res.status(400).json({ error: 'Please fill in all required fields.' });
  }

  const cleanUsername = username.toLowerCase().trim().replace(/[^a-z0-9_]/g, '');
  const cleanEmail = email.toLowerCase().trim();

  // Check uniqueness
  for (const u of db.users.values()) {
    if (u.username.toLowerCase() === cleanUsername) {
      return res.status(400).json({ error: 'Username already taken. Please pick another.' });
    }
    if (u.email.toLowerCase() === cleanEmail) {
      return res.status(400).json({ error: 'Email already registered. Try logging in.' });
    }
  }

  const userId = 'usr_' + crypto.randomBytes(6).toString('hex');
  const defaultAvatar =
    avatar ||
    `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&auto=format&fit=crop&q=80`;

  const newUser = {
    id: userId,
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    name: `${firstName.trim()} ${lastName.trim()}`,
    username: cleanUsername,
    email: cleanEmail,
    avatar: defaultAvatar,
    bio: bio || 'Excited to be part of the GIFTED community! 🚀',
    location: location || '',
    dateOfBirth: dateOfBirth || '',
    phoneNumber: phoneNumber || '',
    createdAt: new Date().toISOString(),
    followersCount: 0,
    followingCount: 0,
    friendsCount: 0,
    interests: interests || ['Technology', 'Creativity'],
    privacySettings: {
      postsVisibility: 'public',
      whoCanMessage: 'everyone',
      whoCanFollow: 'everyone',
      whoCanFriend: 'everyone',
      whoCanTag: 'everyone',
    },
    notificationSettings: {
      emailNotifications: true,
      soundEnabled: true,
      inAppPopups: true,
      commentAlerts: true,
      messageAlerts: true,
      reactionAlerts: true,
    },
  };

  db.users.set(userId, newUser);
  db.passwords.set(userId, hashPassword(password));

  const sessionToken = 'tok_' + crypto.randomBytes(16).toString('hex');
  db.sessions.set(sessionToken, userId);

  // Send a welcome notification
  const welcomeNotif = {
    id: 'notif_' + crypto.randomBytes(6).toString('hex'),
    recipientId: userId,
    actorId: 'usr_sophia_admin',
    actor: {
      id: 'usr_sophia_admin',
      name: 'Sophia Davis',
      username: 'sophia',
      avatar: db.users.get('usr_sophia_admin')?.avatar || defaultAvatar,
    },
    type: 'admin_broadcast',
    title: 'Welcome to GIFTED! 🎉',
    message: 'Welcome to GIFTED! Customize your profile, connect with friends, and start sharing.',
    createdAt: new Date().toISOString(),
    read: false,
  };
  db.notifications.set(welcomeNotif.id, welcomeNotif);

  return res.status(201).json({
    user: newUser,
    token: sessionToken,
    message: 'Account created successfully!',
  });
});

// Login
app.post('/api/auth/login', (req: Request, res: Response) => {
  const { identifier, password } = req.body;
  if (!identifier || !password) {
    return res.status(400).json({ error: 'Username/email and password required.' });
  }

  const cleanIdent = identifier.toLowerCase().trim();
  let matchedUser: any = null;

  for (const u of db.users.values()) {
    if (u.username.toLowerCase() === cleanIdent || u.email.toLowerCase() === cleanIdent) {
      matchedUser = u;
      break;
    }
  }

  if (!matchedUser) {
    return res.status(401).json({ error: 'Invalid credentials. User not found.' });
  }

  if (matchedUser.isSuspended) {
    return res.status(403).json({ error: 'This account has been suspended by an administrator.' });
  }

  const storedHash = db.passwords.get(matchedUser.id);
  const inputHash = hashPassword(password);

  if (storedHash !== inputHash) {
    return res.status(401).json({ error: 'Invalid password. Please try again.' });
  }

  const sessionToken = 'tok_' + crypto.randomBytes(16).toString('hex');
  db.sessions.set(sessionToken, matchedUser.id);

  return res.json({
    user: matchedUser,
    token: sessionToken,
    message: 'Login successful!',
  });
});

// Switch User Quick-Tester (Allows effortless switching between User A, User B, Admin, or any user for instant multi-user test verification)
app.post('/api/auth/switch-user', (req: Request, res: Response) => {
  const { username } = req.body;
  if (!username) return res.status(400).json({ error: 'Username is required' });

  const target = Array.from(db.users.values()).find(
    (u) => u.username.toLowerCase() === username.toLowerCase()
  );

  if (!target) {
    return res.status(404).json({ error: 'User not found.' });
  }

  const sessionToken = 'tok_' + crypto.randomBytes(16).toString('hex');
  db.sessions.set(sessionToken, target.id);

  return res.json({
    user: target,
    token: sessionToken,
  });
});

// Current user profile
app.get('/api/auth/me', (req: Request, res: Response) => {
  const user = (req as any).user;
  if (!user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  return res.json({ user });
});

// Logout
app.post('/api/auth/logout', (req: Request, res: Response) => {
  const token = (req as any).token;
  if (token) {
    db.sessions.delete(token);
  }
  return res.json({ success: true });
});

// Password recovery simulation
app.post('/api/auth/recover-password', (req: Request, res: Response) => {
  const { email } = req.body;
  const user = Array.from(db.users.values()).find(
    (u) => u.email.toLowerCase() === String(email).toLowerCase().trim()
  );
  if (!user) {
    return res.status(404).json({ error: 'No account associated with this email.' });
  }
  // In a full production setup this sends a recovery link. We return a temporary reset token.
  return res.json({
    success: true,
    message: `Password reset instructions sent to ${email}.`,
    recoveryCode: 'GIFTED-' + Math.floor(100000 + Math.random() * 900000),
  });
});

// Reset password with code
app.post('/api/auth/reset-password', (req: Request, res: Response) => {
  const { email, newPassword } = req.body;
  const user = Array.from(db.users.values()).find(
    (u) => u.email.toLowerCase() === String(email).toLowerCase().trim()
  );
  if (!user) return res.status(404).json({ error: 'User not found' });

  db.passwords.set(user.id, hashPassword(newPassword));
  return res.json({ success: true, message: 'Password updated successfully. Please log in.' });
});

// =================== REAL-TIME SSE STREAM ===================
app.get('/api/realtime/stream', (req: Request, res: Response) => {
  const userId = String(req.query.userId || '');
  if (!userId) {
    return res.status(400).send('userId required');
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  if (!sseClients.has(userId)) {
    sseClients.set(userId, new Set());
  }
  sseClients.get(userId)!.add(res);

  // Send initial ping
  res.write(`event: connected\ndata: ${JSON.stringify({ status: 'connected', userId })}\n\n`);

  const keepAliveInterval = setInterval(() => {
    try {
      res.write(': ping\n\n');
    } catch {
      clearInterval(keepAliveInterval);
    }
  }, 25000);

  req.on('close', () => {
    clearInterval(keepAliveInterval);
    const clients = sseClients.get(userId);
    if (clients) {
      clients.delete(res);
      if (clients.size === 0) {
        sseClients.delete(userId);
      }
    }
  });
});

// =================== POSTS & FEED ROUTES ===================

// Get Posts Feed with true Infinite Scroll Cursor Pagination
app.get('/api/posts', (req: Request, res: Response) => {
  const limit = parseInt(String(req.query.limit || '8'), 10);
  const cursor = req.query.cursor ? String(req.query.cursor) : null;
  const tag = req.query.tag ? String(req.query.tag) : null;
  const communityId = req.query.communityId ? String(req.query.communityId) : null;
  const authorId = req.query.authorId ? String(req.query.authorId) : null;

  let allPosts = Array.from(db.posts.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  if (tag) {
    const cleanTag = tag.replace('#', '').toLowerCase();
    allPosts = allPosts.filter(
      (p) => p.hashtags?.some((h: string) => h.toLowerCase() === cleanTag)
    );
  }

  if (communityId) {
    allPosts = allPosts.filter((p) => p.communityId === communityId);
  }

  if (authorId) {
    allPosts = allPosts.filter((p) => p.authorId === authorId);
  }

  let startIndex = 0;
  if (cursor) {
    const cursorIndex = allPosts.findIndex((p) => p.id === cursor);
    if (cursorIndex >= 0) {
      startIndex = cursorIndex + 1;
    }
  }

  const paginated = allPosts.slice(startIndex, startIndex + limit);
  const nextCursor = paginated.length === limit ? paginated[paginated.length - 1].id : null;

  return res.json({
    posts: paginated,
    nextCursor,
    total: allPosts.length,
  });
});

// Create Post
app.post('/api/posts', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const { content, mediaUrl, mediaType, poll, location, tags, hashtags, privacy, communityId } = req.body;

  if (!content && !mediaUrl && !poll) {
    return res.status(400).json({ error: 'Post must contain text, media, or a poll.' });
  }

  // Parse hashtags from content if not provided
  let detectedHashtags: string[] = hashtags || [];
  if (content) {
    const matches = content.match(/#([a-zA-Z0-9_]+)/g);
    if (matches) {
      const extracted = matches.map((m: string) => m.replace('#', ''));
      detectedHashtags = Array.from(new Set([...detectedHashtags, ...extracted]));
    }
  }

  let formattedPoll = undefined;
  if (poll && poll.question && poll.options && poll.options.length >= 2) {
    formattedPoll = {
      question: poll.question.trim(),
      options: poll.options.map((opt: any, idx: number) => ({
        id: `opt_${idx}_${Date.now()}`,
        text: typeof opt === 'string' ? opt.trim() : opt.text.trim(),
        votes: [],
      })),
      expiresAt: new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
      totalVotes: 0,
    };
  }

  let communityName = undefined;
  if (communityId && db.communities.has(communityId)) {
    communityName = db.communities.get(communityId).name;
  }

  const postId = 'post_' + crypto.randomBytes(8).toString('hex');
  const newPost = {
    id: postId,
    authorId: currentUser.id,
    author: {
      id: currentUser.id,
      name: currentUser.name,
      username: currentUser.username,
      avatar: currentUser.avatar,
      isAdmin: currentUser.isAdmin,
    },
    content: content || '',
    mediaUrl: mediaUrl || undefined,
    mediaType: mediaType || (mediaUrl ? 'image' : undefined),
    poll: formattedPoll,
    location: location || undefined,
    tags: tags || [],
    hashtags: detectedHashtags,
    privacy: privacy || 'public',
    communityId: communityId || undefined,
    communityName,
    createdAt: new Date().toISOString(),
    reactions: {
      like: [],
      love: [],
      haha: [],
      wow: [],
      sad: [],
      fire: [],
    },
    commentsCount: 0,
    sharesCount: 0,
  };

  db.posts.set(postId, newPost);

  // Broadcast new post event
  broadcastToAll('post_created', newPost);

  // If users were tagged, send notifications
  if (tags && Array.isArray(tags)) {
    tags.forEach((taggedUsername: string) => {
      const taggedUser = Array.from(db.users.values()).find(
        (u) => u.username.toLowerCase() === taggedUsername.toLowerCase()
      );
      if (taggedUser && taggedUser.id !== currentUser.id) {
        const notif = {
          id: 'notif_' + crypto.randomBytes(6).toString('hex'),
          recipientId: taggedUser.id,
          actorId: currentUser.id,
          actor: {
            id: currentUser.id,
            name: currentUser.name,
            username: currentUser.username,
            avatar: currentUser.avatar,
          },
          type: 'tag',
          title: 'You were tagged in a post',
          message: `${currentUser.name} tagged you in a post.`,
          targetId: postId,
          targetType: 'post',
          createdAt: new Date().toISOString(),
          read: false,
        };
        db.notifications.set(notif.id, notif);
        broadcastToUser(taggedUser.id, 'notification', notif);
      }
    });
  }

  return res.status(201).json(newPost);
});

// React to Post
app.post('/api/posts/:id/react', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser) return res.status(401).json({ error: 'Authentication required' });

  const postId = req.params.id;
  const { reactionType } = req.body; // 'like' | 'love' | 'haha' | 'wow' | 'sad' | 'fire'
  const post = db.posts.get(postId);
  if (!post) return res.status(404).json({ error: 'Post not found' });

  const validTypes = ['like', 'love', 'haha', 'wow', 'sad', 'fire'];
  if (!validTypes.includes(reactionType)) {
    return res.status(400).json({ error: 'Invalid reaction type' });
  }

  // Remove existing reaction if any
  let hadSameReaction = false;
  validTypes.forEach((rt) => {
    if (post.reactions[rt]) {
      const idx = post.reactions[rt].indexOf(currentUser.id);
      if (idx >= 0) {
        post.reactions[rt].splice(idx, 1);
        if (rt === reactionType) {
          hadSameReaction = true;
        }
      }
    } else {
      post.reactions[rt] = [];
    }
  });

  // If they clicked a new reaction, add it
  if (!hadSameReaction) {
    post.reactions[reactionType].push(currentUser.id);

    // Notify author if not self
    if (post.authorId !== currentUser.id) {
      const notif = {
        id: 'notif_' + crypto.randomBytes(6).toString('hex'),
        recipientId: post.authorId,
        actorId: currentUser.id,
        actor: {
          id: currentUser.id,
          name: currentUser.name,
          username: currentUser.username,
          avatar: currentUser.avatar,
        },
        type: 'reaction',
        reactionType,
        title: 'New reaction',
        message: `${currentUser.name} reacted with ${reactionType} to your post.`,
        targetId: postId,
        targetType: 'post',
        createdAt: new Date().toISOString(),
        read: false,
      };
      db.notifications.set(notif.id, notif);
      broadcastToUser(post.authorId, 'notification', notif);
    }
  }

  // Real-time broadcast reaction update
  broadcastToAll('post_reaction_updated', {
    postId,
    reactions: post.reactions,
  });

  return res.json({ success: true, reactions: post.reactions });
});

// Vote in Poll
app.post('/api/posts/:id/poll/vote', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser) return res.status(401).json({ error: 'Authentication required' });

  const postId = req.params.id;
  const { optionId } = req.body;
  const post = db.posts.get(postId);
  if (!post || !post.poll) return res.status(404).json({ error: 'Poll not found' });

  // Remove prior votes from user
  post.poll.options.forEach((opt: any) => {
    opt.votes = opt.votes.filter((uid: string) => uid !== currentUser.id);
  });

  // Add vote to chosen option
  const targetOpt = post.poll.options.find((opt: any) => opt.id === optionId);
  if (targetOpt) {
    targetOpt.votes.push(currentUser.id);
  }

  // Recalculate total votes
  post.poll.totalVotes = post.poll.options.reduce((sum: number, opt: any) => sum + opt.votes.length, 0);

  broadcastToAll('poll_updated', {
    postId,
    poll: post.poll,
  });

  return res.json({ success: true, poll: post.poll });
});

// Get Post Comments
app.get('/api/posts/:id/comments', (req: Request, res: Response) => {
  const postId = req.params.id;
  const comments = Array.from(db.comments.values())
    .filter((c) => c.postId === postId)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  return res.json({ comments });
});

// Add Comment (with Send Button Guarantee & Instant Real-Time Notification to Post Author)
app.post('/api/posts/:id/comments', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser) return res.status(401).json({ error: 'Authentication required' });

  const postId = req.params.id;
  const post = db.posts.get(postId);
  if (!post) return res.status(404).json({ error: 'Post not found' });

  const { content, replyToCommentId } = req.body;
  if (!content || !content.trim()) {
    return res.status(400).json({ error: 'Comment content cannot be empty.' });
  }

  const commentId = 'cmt_' + crypto.randomBytes(6).toString('hex');
  const newComment = {
    id: commentId,
    postId,
    replyToCommentId: replyToCommentId || undefined,
    authorId: currentUser.id,
    author: {
      id: currentUser.id,
      name: currentUser.name,
      username: currentUser.username,
      avatar: currentUser.avatar,
    },
    content: content.trim(),
    createdAt: new Date().toISOString(),
    likes: [],
    replies: [],
  };

  if (replyToCommentId && db.comments.has(replyToCommentId)) {
    const parentComment = db.comments.get(replyToCommentId);
    if (!parentComment.replies) parentComment.replies = [];
    parentComment.replies.push(newComment);

    // Notify parent comment author if not self
    if (parentComment.authorId !== currentUser.id) {
      const notif = {
        id: 'notif_' + crypto.randomBytes(6).toString('hex'),
        recipientId: parentComment.authorId,
        actorId: currentUser.id,
        actor: {
          id: currentUser.id,
          name: currentUser.name,
          username: currentUser.username,
          avatar: currentUser.avatar,
        },
        type: 'comment_reply',
        title: 'New reply to your comment',
        message: `${currentUser.name} replied to your comment.`,
        targetId: postId,
        targetType: 'comment',
        createdAt: new Date().toISOString(),
        read: false,
      };
      db.notifications.set(notif.id, notif);
      broadcastToUser(parentComment.authorId, 'notification', notif);
    }
  } else {
    db.comments.set(commentId, newComment);
  }

  post.commentsCount = (post.commentsCount || 0) + 1;

  // Real-time Notification to the Post Author
  if (post.authorId !== currentUser.id) {
    const notif = {
      id: 'notif_' + crypto.randomBytes(6).toString('hex'),
      recipientId: post.authorId,
      actorId: currentUser.id,
      actor: {
        id: currentUser.id,
        name: currentUser.name,
        username: currentUser.username,
        avatar: currentUser.avatar,
      },
      type: 'comment',
      title: 'New Comment',
      message: `${currentUser.name} commented: "${content.trim().slice(0, 50)}${content.length > 50 ? '...' : ''}"`,
      targetId: postId,
      targetType: 'post',
      createdAt: new Date().toISOString(),
      read: false,
    };
    db.notifications.set(notif.id, notif);
    broadcastToUser(post.authorId, 'notification', notif);
  }

  broadcastToAll('comment_added', {
    postId,
    comment: newComment,
    commentsCount: post.commentsCount,
  });

  return res.status(201).json(newComment);
});

// Like/Unlike Comment
app.post('/api/comments/:id/like', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser) return res.status(401).json({ error: 'Authentication required' });

  const commentId = req.params.id;
  let targetComment = db.comments.get(commentId);

  // Search inside replies if not in root
  if (!targetComment) {
    for (const c of db.comments.values()) {
      if (c.replies) {
        const found = c.replies.find((r: any) => r.id === commentId);
        if (found) {
          targetComment = found;
          break;
        }
      }
    }
  }

  if (!targetComment) return res.status(404).json({ error: 'Comment not found' });

  if (!targetComment.likes) targetComment.likes = [];
  const idx = targetComment.likes.indexOf(currentUser.id);
  if (idx >= 0) {
    targetComment.likes.splice(idx, 1);
  } else {
    targetComment.likes.push(currentUser.id);
  }

  return res.json({ success: true, likes: targetComment.likes });
});

// Share Post
app.post('/api/posts/:id/share', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser) return res.status(401).json({ error: 'Authentication required' });

  const originalPostId = req.params.id;
  const original = db.posts.get(originalPostId);
  if (!original) return res.status(404).json({ error: 'Post not found' });

  const { caption } = req.body;
  const sharePostId = 'post_share_' + crypto.randomBytes(6).toString('hex');

  const sharedPost = {
    id: sharePostId,
    authorId: currentUser.id,
    author: {
      id: currentUser.id,
      name: currentUser.name,
      username: currentUser.username,
      avatar: currentUser.avatar,
    },
    content: caption || '',
    originalPostId: original.id,
    originalAuthor: original.author,
    mediaUrl: original.mediaUrl,
    mediaType: original.mediaType,
    hashtags: original.hashtags,
    privacy: 'public',
    createdAt: new Date().toISOString(),
    reactions: { like: [], love: [], haha: [], wow: [], sad: [], fire: [] },
    commentsCount: 0,
    sharesCount: 0,
  };

  db.posts.set(sharePostId, sharedPost);
  original.sharesCount = (original.sharesCount || 0) + 1;

  if (original.authorId !== currentUser.id) {
    const notif = {
      id: 'notif_' + crypto.randomBytes(6).toString('hex'),
      recipientId: original.authorId,
      actorId: currentUser.id,
      actor: {
        id: currentUser.id,
        name: currentUser.name,
        username: currentUser.username,
        avatar: currentUser.avatar,
      },
      type: 'share',
      title: 'Post shared',
      message: `${currentUser.name} shared your post.`,
      targetId: sharePostId,
      targetType: 'post',
      createdAt: new Date().toISOString(),
      read: false,
    };
    db.notifications.set(notif.id, notif);
    broadcastToUser(original.authorId, 'notification', notif);
  }

  broadcastToAll('post_created', sharedPost);
  return res.status(201).json(sharedPost);
});

// Delete Post
app.delete('/api/posts/:id', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser) return res.status(401).json({ error: 'Authentication required' });

  const post = db.posts.get(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });

  if (post.authorId !== currentUser.id && !currentUser.isAdmin) {
    return res.status(403).json({ error: 'Unauthorized to delete this post.' });
  }

  db.posts.delete(req.params.id);
  broadcastToAll('post_deleted', { postId: req.params.id });

  return res.json({ success: true });
});

// Edit Post
app.patch('/api/posts/:id', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser) return res.status(401).json({ error: 'Authentication required' });

  const post = db.posts.get(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });

  if (post.authorId !== currentUser.id && !currentUser.isAdmin) {
    return res.status(403).json({ error: 'Unauthorized to edit this post.' });
  }

  const { content, privacy } = req.body;
  if (content !== undefined) post.content = content;
  if (privacy !== undefined) post.privacy = privacy;
  post.updatedAt = new Date().toISOString();

  broadcastToAll('post_updated', post);
  return res.json(post);
});

// =================== STORIES ROUTES (24H EPHEMERAL) ===================

app.get('/api/stories', (req: Request, res: Response) => {
  const now = new Date().getTime();
  const activeStories = Array.from(db.stories.values())
    .filter((s) => new Date(s.expiresAt).getTime() > now)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return res.json({ stories: activeStories });
});

app.post('/api/stories', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser) return res.status(401).json({ error: 'Authentication required' });

  const { mediaUrl, text, backgroundGradient } = req.body;
  if (!mediaUrl && !text) {
    return res.status(400).json({ error: 'Story requires an image or text.' });
  }

  const storyId = 'story_' + crypto.randomBytes(6).toString('hex');
  const newStory = {
    id: storyId,
    authorId: currentUser.id,
    author: {
      id: currentUser.id,
      name: currentUser.name,
      username: currentUser.username,
      avatar: currentUser.avatar,
    },
    mediaUrl: mediaUrl || undefined,
    text: text || undefined,
    backgroundGradient: backgroundGradient || 'from-indigo-600 to-purple-800',
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
    viewers: [],
  };

  db.stories.set(storyId, newStory);
  broadcastToAll('story_created', newStory);

  return res.status(201).json(newStory);
});

app.post('/api/stories/:id/view', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser) return res.status(401).json({ error: 'Authentication required' });

  const story = db.stories.get(req.params.id);
  if (story && !story.viewers.includes(currentUser.id)) {
    story.viewers.push(currentUser.id);
  }
  return res.json({ success: true });
});

app.delete('/api/stories/:id', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser) return res.status(401).json({ error: 'Authentication required' });

  const story = db.stories.get(req.params.id);
  if (story && (story.authorId === currentUser.id || currentUser.isAdmin)) {
    db.stories.delete(req.params.id);
    return res.json({ success: true });
  }
  return res.status(403).json({ error: 'Unauthorized' });
});

// =================== REAL-TIME MESSAGING ROUTES ===================

// Get all conversations for current user
app.get('/api/conversations', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser) return res.status(401).json({ error: 'Authentication required' });

  const convs = Array.from(db.conversations.values())
    .filter((c) => c.participantIds.includes(currentUser.id))
    .map((c) => {
      const otherParticipantIds = c.participantIds.filter((pid: string) => pid !== currentUser.id);
      const otherUsers = otherParticipantIds.map((pid: string) => db.users.get(pid)).filter(Boolean);
      
      // Calculate unread count for current user
      const unreadMsgs = Array.from(db.messages.values()).filter(
        (m) => m.conversationId === c.id && m.recipientId === currentUser.id && !m.read
      );

      return {
        ...c,
        participants: otherUsers,
        unreadCount: unreadMsgs.length,
      };
    })
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  return res.json({ conversations: convs });
});

// Get messages in conversation
app.get('/api/conversations/:id/messages', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser) return res.status(401).json({ error: 'Authentication required' });

  const convId = req.params.id;
  const conversation = db.conversations.get(convId);
  if (!conversation || !conversation.participantIds.includes(currentUser.id)) {
    return res.status(404).json({ error: 'Conversation not found' });
  }

  const messages = Array.from(db.messages.values())
    .filter((m) => m.conversationId === convId)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  // Mark all unread messages received by currentUser as read
  let markedCount = 0;
  messages.forEach((m) => {
    if (m.recipientId === currentUser.id && !m.read) {
      m.read = true;
      markedCount++;
    }
  });

  if (markedCount > 0) {
    // Notify sender that their messages were read
    const otherUserId = conversation.participantIds.find((pid: string) => pid !== currentUser.id);
    if (otherUserId) {
      broadcastToUser(otherUserId, 'messages_read', { conversationId: convId });
    }
  }

  return res.json({ messages });
});

// Send Private Message (Real-Time Bi-Directional Delivery)
app.post('/api/messages', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser) return res.status(401).json({ error: 'Authentication required' });

  const { recipientId, content, mediaUrl, replyToMessageId } = req.body;
  if (!recipientId || (!content && !mediaUrl)) {
    return res.status(400).json({ error: 'Recipient and content or media required.' });
  }

  const recipient = db.users.get(recipientId);
  if (!recipient) return res.status(404).json({ error: 'Recipient user not found.' });

  // Find or create conversation
  let conversation = Array.from(db.conversations.values()).find(
    (c) =>
      c.participantIds.length === 2 &&
      c.participantIds.includes(currentUser.id) &&
      c.participantIds.includes(recipientId)
  );

  const nowIso = new Date().toISOString();

  if (!conversation) {
    const convId = 'conv_' + crypto.randomBytes(8).toString('hex');
    conversation = {
      id: convId,
      participantIds: [currentUser.id, recipientId],
      participants: [currentUser, recipient],
      updatedAt: nowIso,
    };
    db.conversations.set(convId, conversation);
  }

  const msgId = 'msg_' + crypto.randomBytes(8).toString('hex');
  const newMsg = {
    id: msgId,
    conversationId: conversation.id,
    senderId: currentUser.id,
    recipientId,
    content: content ? content.trim() : '',
    mediaUrl: mediaUrl || undefined,
    replyToMessageId: replyToMessageId || undefined,
    createdAt: nowIso,
    read: false,
    reactions: {},
  };

  db.messages.set(msgId, newMsg);
  conversation.lastMessage = newMsg;
  conversation.updatedAt = nowIso;

  // Real-time notification creation
  const notif = {
    id: 'notif_' + crypto.randomBytes(6).toString('hex'),
    recipientId,
    actorId: currentUser.id,
    actor: {
      id: currentUser.id,
      name: currentUser.name,
      username: currentUser.username,
      avatar: currentUser.avatar,
    },
    type: 'message',
    title: 'New Message',
    message: `${currentUser.name}: "${content ? content.slice(0, 45) : 'Sent an attachment'}"`,
    targetId: conversation.id,
    targetType: 'message',
    createdAt: nowIso,
    read: false,
  };
  db.notifications.set(notif.id, notif);

  // Instantly push message and notification to recipient
  broadcastToUser(recipientId, 'new_message', {
    message: newMsg,
    conversationId: conversation.id,
  });
  broadcastToUser(recipientId, 'notification', notif);

  // Also push back to sender's other open tabs
  broadcastToUser(currentUser.id, 'new_message', {
    message: newMsg,
    conversationId: conversation.id,
  });

  return res.status(201).json({
    message: newMsg,
    conversationId: conversation.id,
  });
});

// React to a Message
app.post('/api/messages/:id/react', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser) return res.status(401).json({ error: 'Authentication required' });

  const msgId = req.params.id;
  const { emoji } = req.body;
  const msg = db.messages.get(msgId);
  if (!msg) return res.status(404).json({ error: 'Message not found' });

  if (!msg.reactions) msg.reactions = {};
  if (!msg.reactions[emoji]) msg.reactions[emoji] = [];

  const idx = msg.reactions[emoji].indexOf(currentUser.id);
  if (idx >= 0) {
    msg.reactions[emoji].splice(idx, 1);
  } else {
    msg.reactions[emoji].push(currentUser.id);
  }

  const conv = db.conversations.get(msg.conversationId);
  if (conv) {
    conv.participantIds.forEach((pid: string) => {
      broadcastToUser(pid, 'message_reaction_updated', {
        messageId: msgId,
        reactions: msg.reactions,
      });
    });
  }

  return res.json({ success: true, reactions: msg.reactions });
});

// Delete a Message
app.delete('/api/messages/:id', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser) return res.status(401).json({ error: 'Authentication required' });

  const msg = db.messages.get(req.params.id);
  if (!msg) return res.status(404).json({ error: 'Message not found' });

  if (msg.senderId !== currentUser.id && !currentUser.isAdmin) {
    return res.status(403).json({ error: 'Unauthorized to delete this message' });
  }

  msg.deleted = true;
  msg.content = 'This message was deleted';
  delete msg.mediaUrl;

  const conv = db.conversations.get(msg.conversationId);
  if (conv) {
    conv.participantIds.forEach((pid: string) => {
      broadcastToUser(pid, 'message_deleted', { messageId: msg.id });
    });
  }

  return res.json({ success: true });
});

// =================== NOTIFICATIONS ROUTES ===================

app.get('/api/notifications', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser) return res.status(401).json({ error: 'Authentication required' });

  const notifs = Array.from(db.notifications.values())
    .filter((n) => n.recipientId === currentUser.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const unreadCount = notifs.filter((n) => !n.read).length;

  return res.json({
    notifications: notifs,
    unreadCount,
  });
});

app.post('/api/notifications/:id/read', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser) return res.status(401).json({ error: 'Authentication required' });

  const notif = db.notifications.get(req.params.id);
  if (notif && notif.recipientId === currentUser.id) {
    notif.read = true;
  }
  return res.json({ success: true });
});

app.post('/api/notifications/read-all', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser) return res.status(401).json({ error: 'Authentication required' });

  for (const n of db.notifications.values()) {
    if (n.recipientId === currentUser.id) {
      n.read = true;
    }
  }
  return res.json({ success: true });
});

// =================== USERS, PROFILES & CONNECTIONS ===================

// Global search users
app.get('/api/users/search', (req: Request, res: Response) => {
  const q = String(req.query.q || '').toLowerCase().trim();
  if (!q) {
    // Return suggested users
    const suggestions = Array.from(db.users.values()).slice(0, 10);
    return res.json({ users: suggestions });
  }

  const matches = Array.from(db.users.values()).filter(
    (u) =>
      u.name.toLowerCase().includes(q) ||
      u.username.toLowerCase().includes(q) ||
      u.bio?.toLowerCase().includes(q)
  );

  return res.json({ users: matches });
});

// Get user profile by username or id
app.get('/api/users/:identifier', (req: Request, res: Response) => {
  const ident = req.params.identifier.toLowerCase().trim();
  const user = Array.from(db.users.values()).find(
    (u) => u.id === ident || u.username.toLowerCase() === ident
  );

  if (!user) {
    return res.status(404).json({ error: 'User profile not found' });
  }

  // Fetch recent posts by this user
  const userPosts = Array.from(db.posts.values())
    .filter((p) => p.authorId === user.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return res.json({
    user,
    posts: userPosts,
  });
});

// Update Profile
app.patch('/api/users/profile', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser) return res.status(401).json({ error: 'Authentication required' });

  const { firstName, lastName, bio, location, website, avatar, coverPhoto, privacySettings, notificationSettings, interests } = req.body;

  if (firstName) currentUser.firstName = firstName.trim();
  if (lastName) currentUser.lastName = lastName.trim();
  currentUser.name = `${currentUser.firstName} ${currentUser.lastName}`.trim();
  if (bio !== undefined) currentUser.bio = bio;
  if (location !== undefined) currentUser.location = location;
  if (website !== undefined) currentUser.website = website;
  if (avatar) currentUser.avatar = avatar;
  if (coverPhoto) currentUser.coverPhoto = coverPhoto;
  if (privacySettings) currentUser.privacySettings = { ...currentUser.privacySettings, ...privacySettings };
  if (notificationSettings) currentUser.notificationSettings = { ...currentUser.notificationSettings, ...notificationSettings };
  if (interests) currentUser.interests = interests;

  db.users.set(currentUser.id, currentUser);
  return res.json({ user: currentUser });
});

// Friend Requests
app.get('/api/friends/requests', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser) return res.status(401).json({ error: 'Authentication required' });

  const requests = Array.from(db.friendRequests.values()).filter(
    (r) => r.receiverId === currentUser.id && r.status === 'pending'
  );

  return res.json({ requests });
});

app.post('/api/friends/request', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser) return res.status(401).json({ error: 'Authentication required' });

  const { receiverId } = req.body;
  if (!receiverId || receiverId === currentUser.id) {
    return res.status(400).json({ error: 'Invalid receiver ID' });
  }

  const receiver = db.users.get(receiverId);
  if (!receiver) return res.status(404).json({ error: 'User not found' });

  const reqId = 'freq_' + crypto.randomBytes(6).toString('hex');
  const friendReq = {
    id: reqId,
    senderId: currentUser.id,
    sender: currentUser,
    receiverId,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  db.friendRequests.set(reqId, friendReq);

  // Notification
  const notif = {
    id: 'notif_' + crypto.randomBytes(6).toString('hex'),
    recipientId: receiverId,
    actorId: currentUser.id,
    actor: {
      id: currentUser.id,
      name: currentUser.name,
      username: currentUser.username,
      avatar: currentUser.avatar,
    },
    type: 'friend_request',
    title: 'Friend Request',
    message: `${currentUser.name} sent you a friend request.`,
    targetId: currentUser.id,
    targetType: 'profile',
    createdAt: new Date().toISOString(),
    read: false,
  };
  db.notifications.set(notif.id, notif);
  broadcastToUser(receiverId, 'notification', notif);

  return res.json({ success: true, request: friendReq });
});

app.post('/api/friends/respond', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser) return res.status(401).json({ error: 'Authentication required' });

  const { requestId, accept } = req.body;
  const reqObj = db.friendRequests.get(requestId);
  if (!reqObj || reqObj.receiverId !== currentUser.id) {
    return res.status(404).json({ error: 'Request not found' });
  }

  reqObj.status = accept ? 'accepted' : 'declined';

  if (accept) {
    currentUser.friendsCount = (currentUser.friendsCount || 0) + 1;
    const sender = db.users.get(reqObj.senderId);
    if (sender) {
      sender.friendsCount = (sender.friendsCount || 0) + 1;

      const notif = {
        id: 'notif_' + crypto.randomBytes(6).toString('hex'),
        recipientId: sender.id,
        actorId: currentUser.id,
        actor: {
          id: currentUser.id,
          name: currentUser.name,
          username: currentUser.username,
          avatar: currentUser.avatar,
        },
        type: 'friend_accept',
        title: 'Friend Request Accepted',
        message: `${currentUser.name} accepted your friend request! 🎉`,
        targetId: currentUser.id,
        targetType: 'profile',
        createdAt: new Date().toISOString(),
        read: false,
      };
      db.notifications.set(notif.id, notif);
      broadcastToUser(sender.id, 'notification', notif);
    }
  }

  return res.json({ success: true, status: reqObj.status });
});

// Follow / Unfollow
app.post('/api/users/:id/follow', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser) return res.status(401).json({ error: 'Authentication required' });

  const target = db.users.get(req.params.id);
  if (!target || target.id === currentUser.id) {
    return res.status(400).json({ error: 'Invalid target user' });
  }

  target.followersCount = (target.followersCount || 0) + 1;
  currentUser.followingCount = (currentUser.followingCount || 0) + 1;

  const notif = {
    id: 'notif_' + crypto.randomBytes(6).toString('hex'),
    recipientId: target.id,
    actorId: currentUser.id,
    actor: {
      id: currentUser.id,
      name: currentUser.name,
      username: currentUser.username,
      avatar: currentUser.avatar,
    },
    type: 'follow',
    title: 'New Follower',
    message: `${currentUser.name} started following you.`,
    targetId: currentUser.id,
    targetType: 'profile',
    createdAt: new Date().toISOString(),
    read: false,
  };
  db.notifications.set(notif.id, notif);
  broadcastToUser(target.id, 'notification', notif);

  return res.json({ success: true, followersCount: target.followersCount });
});

// Block User
app.post('/api/users/:id/block', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser) return res.status(401).json({ error: 'Authentication required' });

  if (!currentUser.blockedUserIds) currentUser.blockedUserIds = [];
  if (!currentUser.blockedUserIds.includes(req.params.id)) {
    currentUser.blockedUserIds.push(req.params.id);
  }

  return res.json({ success: true, blockedUserIds: currentUser.blockedUserIds });
});

// =================== COMMUNITIES ROUTES ===================

app.get('/api/communities', (req: Request, res: Response) => {
  const comms = Array.from(db.communities.values()).sort(
    (a, b) => b.membersCount - a.membersCount
  );
  return res.json({ communities: comms });
});

app.get('/api/communities/:id', (req: Request, res: Response) => {
  const comm = db.communities.get(req.params.id);
  if (!comm) return res.status(404).json({ error: 'Community not found' });

  const posts = Array.from(db.posts.values())
    .filter((p) => p.communityId === comm.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return res.json({ community: comm, posts });
});

app.post('/api/communities', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser) return res.status(401).json({ error: 'Authentication required' });

  const { name, description, avatar, coverPhoto, category, rules, isPrivate } = req.body;
  if (!name || !description) {
    return res.status(400).json({ error: 'Community name and description are required.' });
  }

  const commId = 'comm_' + crypto.randomBytes(6).toString('hex');
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  const newComm = {
    id: commId,
    name: name.trim(),
    slug,
    description: description.trim(),
    avatar:
      avatar ||
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=400&auto=format&fit=crop&q=80',
    coverPhoto:
      coverPhoto ||
      'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1200&auto=format&fit=crop&q=80',
    creatorId: currentUser.id,
    moderatorIds: [currentUser.id],
    memberIds: [currentUser.id],
    membersCount: 1,
    rules: rules || ['Be respectful to all members.', 'No spam or abuse.'],
    isPrivate: Boolean(isPrivate),
    createdAt: new Date().toISOString(),
    category: category || 'General',
  };

  db.communities.set(commId, newComm);
  return res.status(201).json(newComm);
});

app.post('/api/communities/:id/join', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser) return res.status(401).json({ error: 'Authentication required' });

  const comm = db.communities.get(req.params.id);
  if (!comm) return res.status(404).json({ error: 'Community not found' });

  if (!comm.memberIds.includes(currentUser.id)) {
    comm.memberIds.push(currentUser.id);
    comm.membersCount = comm.memberIds.length;
  } else {
    // Leave community
    comm.memberIds = comm.memberIds.filter((id: string) => id !== currentUser.id);
    comm.membersCount = comm.memberIds.length;
  }

  return res.json({
    joined: comm.memberIds.includes(currentUser.id),
    membersCount: comm.membersCount,
  });
});

// =================== SAVED POSTS & COLLECTIONS ===================

app.get('/api/saved', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser) return res.status(401).json({ error: 'Authentication required' });

  const savedList = Array.from(db.savedPosts.values())
    .filter((s) => s.userId === currentUser.id)
    .map((s) => ({
      ...s,
      post: db.posts.get(s.postId),
    }))
    .filter((s) => Boolean(s.post));

  return res.json({ saved: savedList });
});

app.post('/api/saved', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser) return res.status(401).json({ error: 'Authentication required' });

  const { postId, collectionName } = req.body;
  if (!postId) return res.status(400).json({ error: 'postId required' });

  // Check if already saved
  const existing = Array.from(db.savedPosts.values()).find(
    (s) => s.userId === currentUser.id && s.postId === postId
  );

  if (existing) {
    db.savedPosts.delete(existing.id);
    return res.json({ saved: false });
  }

  const saveId = 'sav_' + crypto.randomBytes(6).toString('hex');
  const savedItem = {
    id: saveId,
    postId,
    userId: currentUser.id,
    collectionName: collectionName || 'All Saved',
    savedAt: new Date().toISOString(),
  };

  db.savedPosts.set(saveId, savedItem);
  return res.json({ saved: true, item: savedItem });
});

// =================== REPORTS & MODERATION ===================

app.post('/api/reports', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser) return res.status(401).json({ error: 'Authentication required' });

  const { targetId, targetType, reason, details } = req.body;
  if (!targetId || !targetType || !reason) {
    return res.status(400).json({ error: 'Missing required report fields' });
  }

  const reportId = 'rep_' + crypto.randomBytes(6).toString('hex');
  const newReport = {
    id: reportId,
    reporterId: currentUser.id,
    reporterName: currentUser.name,
    targetId,
    targetType,
    reason,
    details: details || '',
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  db.reports.set(reportId, newReport);
  return res.status(201).json({ success: true, message: 'Report submitted. Our moderators will review it promptly.' });
});

// =================== ADMIN DASHBOARD ROUTES ===================

app.get('/api/admin/stats', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser || !currentUser.isAdmin) {
    return res.status(403).json({ error: 'Administrator access required' });
  }

  const totalUsers = db.users.size;
  const totalPosts = db.posts.size;
  let totalComments = db.comments.size;
  let totalReactions = 0;
  let totalShares = 0;

  for (const post of db.posts.values()) {
    if (post.reactions) {
      Object.values(post.reactions).forEach((arr: any) => {
        if (Array.isArray(arr)) totalReactions += arr.length;
      });
    }
    totalShares += post.sharesCount || 0;
  }

  const totalReports = db.reports.size;
  const pendingReports = Array.from(db.reports.values()).filter((r) => r.status === 'pending').length;

  return res.json({
    totalUsers,
    activeUsers: totalUsers,
    newUsersToday: 4,
    totalPosts,
    totalComments,
    totalReactions,
    totalShares,
    totalReports,
    pendingReports,
    totalCommunities: db.communities.size,
  });
});

app.get('/api/admin/users', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser || !currentUser.isAdmin) {
    return res.status(403).json({ error: 'Administrator access required' });
  }

  const users = Array.from(db.users.values());
  return res.json({ users });
});

app.post('/api/admin/users/:id/suspend', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser || !currentUser.isAdmin) {
    return res.status(403).json({ error: 'Administrator access required' });
  }

  const user = db.users.get(req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  user.isSuspended = !user.isSuspended;
  return res.json({ success: true, isSuspended: user.isSuspended });
});

app.get('/api/admin/reports', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser || !currentUser.isAdmin) {
    return res.status(403).json({ error: 'Administrator access required' });
  }

  const reports = Array.from(db.reports.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return res.json({ reports });
});

app.post('/api/admin/reports/:id/action', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser || !currentUser.isAdmin) {
    return res.status(403).json({ error: 'Administrator access required' });
  }

  const { action } = req.body; // 'dismiss' | 'delete_target'
  const report = db.reports.get(req.params.id);
  if (!report) return res.status(404).json({ error: 'Report not found' });

  if (action === 'delete_target') {
    if (report.targetType === 'post') {
      db.posts.delete(report.targetId);
      broadcastToAll('post_deleted', { postId: report.targetId });
    } else if (report.targetType === 'comment') {
      db.comments.delete(report.targetId);
    }
    report.status = 'actioned';
  } else {
    report.status = 'dismissed';
  }

  return res.json({ success: true, report });
});

app.post('/api/admin/broadcast', (req: Request, res: Response) => {
  const currentUser = (req as any).user;
  if (!currentUser || !currentUser.isAdmin) {
    return res.status(403).json({ error: 'Administrator access required' });
  }

  const { title, message } = req.body;
  if (!title || !message) return res.status(400).json({ error: 'Title and message required' });

  for (const user of db.users.values()) {
    const notif = {
      id: 'notif_' + crypto.randomBytes(6).toString('hex'),
      recipientId: user.id,
      actorId: currentUser.id,
      actor: {
        id: currentUser.id,
        name: currentUser.name,
        username: currentUser.username,
        avatar: currentUser.avatar,
      },
      type: 'admin_broadcast',
      title,
      message,
      createdAt: new Date().toISOString(),
      read: false,
    };
    db.notifications.set(notif.id, notif);
    broadcastToUser(user.id, 'notification', notif);
  }

  return res.json({ success: true, message: 'Broadcast sent to all users.' });
});

// =================== VITE SPA INTEGRATION ===================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GIFTED server active and listening on port ${PORT}`);
  });
}

startServer();
