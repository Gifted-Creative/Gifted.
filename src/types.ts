export interface Author {
  name: string;
  role: string;
  avatar: string;
  bio?: string;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  coverImage: string;
  category: string;
  categorySlug: string;
  tags: string[];
  author: Author;
  publishedAt: string;
  updatedAt: string;
  readTimeMinutes: number;
  viewsCount: number;
  likesCount: number;
  featured: boolean;
  breaking: boolean;
  pinned?: boolean;
  allowComments: boolean;
  focalPosition?: 'center' | 'top' | 'bottom';
  fitMode?: 'cover' | 'contain' | 'auto';
  isVerified?: boolean;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  iconName: string;
  articleCount?: number;
  badgeColor: string; // Tailwind color classes
}

export interface Comment {
  id: string;
  articleId: string;
  authorId?: string;
  authorName: string;
  authorEmail: string;
  authorAvatar?: string;
  authorRole?: 'admin' | 'student' | 'aspirant' | 'undergraduate';
  isAdminReply?: boolean;
  content: string;
  createdAt: string;
  likesCount: number;
  likedBy?: string[]; // user IDs / emails who liked this comment
  isVerifiedStudent?: boolean;
  parentId?: string | null;
  replyToAuthorName?: string;
  replyToCommentId?: string;
  mentionedUsers?: string[]; // array of student names / handles mentioned
  approved: boolean;
}

export interface Question {
  id: string;
  studentName: string;
  studentEmail: string;
  studentPhone?: string;
  questionText: string;
  targetInstitution?: string;
  course?: string;
  category: string;
  status: 'answered' | 'pending';
  answerText?: string;
  answeredBy?: string;
  answeredAt?: string;
  createdAt: string;
  upvotes: number;
}

export interface EducationalService {
  id: string;
  title: string;
  slug: string;
  shortDesc: string;
  fullDesc: string;
  price: number;
  formattedPrice: string;
  iconName: string;
  features: string[];
  turnaround: string;
  popular?: boolean;
  tag?: string;
}

export type OrderStatus = 'pending' | 'processing' | 'awaiting_information' | 'completed' | 'cancelled';

export interface ServiceOrder {
  id: string;
  serviceId: string;
  serviceName: string;
  serviceCategory?: string;
  studentId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  whatsappNumber: string;
  stateOrInstitution?: string;
  details: string;
  amount: number;
  formattedAmount: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt?: string;
  progressNote?: string;
  latestUpdateNote?: string;
  paymentMethod?: string;
  referenceNumber: string;
  whatsappMessage?: string;
}

export interface Subscriber {
  id: string;
  email: string;
  name?: string;
  subscribedAt: string;
  categoriesInterested: string[];
  status: 'active' | 'unsubscribed';
}

export interface Scholarship {
  id: string;
  title: string;
  slug: string;
  provider: string;
  category: 'Undergraduate' | 'Postgraduate' | 'International' | 'High School' | 'State Bursary';
  fundingType: 'Fully Funded' | 'Partial Tuition' | 'Cash Grant' | 'Living Allowance';
  amount: string;
  deadline: string;
  isOngoing: boolean;
  eligibility: string[];
  summary: string;
  requirements: string[];
  applicationLink: string;
  featured?: boolean;
}

export interface UniversityCutoff {
  id: string;
  institutionName: string;
  shortName: string;
  state: string;
  type: 'Federal' | 'State' | 'Private';
  generalCutoff: number;
  postUtmeDate?: string;
  screeningStatus: 'Ongoing' | 'Upcoming' | 'Closed';
  topCoursesCutoff: {
    course: string;
    meritCutoff: number;
    catchmentCutoff?: number;
  }[];
  portalUrl: string;
}

export interface SiteStats {
  studentsHelped: string;
  screeningAccuracy: string;
  scholarshipsWon: string;
  admissionsSupport: string;
}

export type StudentStatus = 'aspirant' | 'current_student' | 'undergraduate';

export interface StudentProfile {
  id: string;
  fullName: string;
  username?: string;
  /** @deprecated Removed for security. Plaintext codes are not stored. Use passwordHash. */
  blueprintAccessCode?: string;
  passwordHash?: string;
  email: string;
  phone?: string;
  avatar: string;
  status: StudentStatus;
  accountType?: 'aspirant' | 'undergraduate';
  verified?: boolean;
  stateOfOrigin?: string;
  course?: string;
  // If aspirant:
  targetInstitution?: string;
  targetCourse?: string;
  jambScore?: string | number;
  // If current student:
  institution?: string;
  faculty?: string;
  department?: string;
  level?: string; // '100 Level' | '200 Level' | '300 Level' | '400 Level' | '500 Level' | '100L' | '200L'
  bio?: string;
  location?: string;
  joinedAt: string;
  isOnline: boolean;
  lastSeen: string;
  // Academic community fields
  academicInterests?: string[];
  studyGoals?: string;
  projects?: string[];
  scholarships?: string[];
}

export interface FriendRequest {
  id: string;
  senderId: string;
  receiverId: string;
  senderName: string;
  senderAvatar: string;
  senderUsername?: string;
  senderStatus: StudentStatus;
  senderInstitution?: string;
  senderCourse?: string;
  message?: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: string;
}

export interface MessageAttachment {
  type: 'image' | 'video' | 'audio' | 'file';
  url: string;
  name: string;
  size?: string;
  duration?: number;
}

export interface DirectMessage {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  text?: string;
  attachments?: MessageAttachment[];
  isVoiceNote?: boolean;
  voiceNoteDuration?: number;
  isRead: boolean;
  read?: boolean;
  status?: 'sending' | 'sent' | 'delivered' | 'read' | 'failed';
  createdAt: string;
  timestamp?: string;
}

export interface AppNotification {
  id: string;
  type: 
    | 'friend_request' 
    | 'friend_accepted' 
    | 'new_message' 
    | 'breaking_news' 
    | 'new_article' 
    | 'service_update' 
    | 'breaking' 
    | 'scholarship' 
    | 'info' 
    | 'service'
    | 'comment_reply'
    | 'mention'
    | 'comment_like';
  title: string;
  message: string;
  link?: string;
  actionUrl?: string;
  articleSlug?: string;
  commentId?: string;
  targetUserId?: string; // specific student ID or 'all'
  targetUserEmail?: string;
  targetUserName?: string;
  senderName?: string;
  senderAvatar?: string;
  read: boolean;
  createdAt: string;
  timestamp?: string;
  senderId?: string;
  orderId?: string;
  orderReference?: string;
}

export interface SiteSettings {
  siteName: string;
  tagline: string;
  announcementText: string;
  announcementActive: boolean;
  announcementLink: string;
  announcementType: 'breaking' | 'info' | 'urgent';
  whatsappNumber: string;
  whatsappChannelUrl?: string;
  contactEmail: string;
  contactPhone: string;
  officeAddress: string;
  currentAcademicSession: string;
  enableComments: boolean;
  enableStudentQuestions: boolean;
}

export type PageRoute = 
  | 'home'
  | 'blog'
  | 'article'
  | 'categories'
  | 'admissions'
  | 'scholarships'
  | 'services'
  | 'ask-gifted'
  | 'community'
  | 'connect'
  | 'messages'
  | 'orders'
  | 'about'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'disclaimer'
  | 'admin'
  | 'cbt';
