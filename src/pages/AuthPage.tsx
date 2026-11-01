import React, { useState, useRef, useEffect } from 'react';
import { StudentProfile } from '../types';
import { useAdmin } from '../context/AdminContext';
import { useToast } from '../context/ToastContext';
import { optimizeAvatarImage } from '../lib/imageOptimizer';
import { Logo } from '../components/common/Logo';
import {
  GraduationCap,
  Shield,
  Newspaper,
  Sparkles,
  User,
  Mail,
  Phone,
  BookOpen,
  Award,
  CheckCircle,
  ArrowRight,
  Upload,
  Camera,
  Star,
  Check,
  Lock,
  KeyRound,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  LogIn,
  Info,
  School,
  Search,
} from 'lucide-react';

interface AuthPageProps {
  onSuccess?: (role?: 'student' | 'admin' | 'reporter') => void;
}

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
];

interface TestimonialItem {
  name: string;
  institution: string;
  score: string;
  avatar: string;
  comment: string;
  rating: number;
  status: string;
}

// Rich student reviews scrolling continuously in animated background
const TESTIMONIALS_COLUMN_1: TestimonialItem[] = [
  {
    name: 'Fatima Aliyu',
    institution: 'UNILORIN • Medicine & Surgery',
    score: 'UTME: 298 | Aggregate: 82.4%',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    comment: 'Thanks to Gifted Consults, I cleared my Post-UTME screening and gained admission to Medicine & Surgery at UNILORIN on first batch merit list!',
    rating: 5,
    status: 'Verified Candidate',
  },
  {
    name: 'Emmanuel Okafor',
    institution: 'UNILAG • Mechanical Eng.',
    score: 'UTME: 292 | Screening: 86.0',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    comment: 'Their departmental syllabus breakdown and cut-off projections gave me a clear blueprint for my preparation.',
    rating: 5,
    status: '100L Undergraduate',
  },
  {
    name: 'Chidinma Eze',
    institution: 'OAU • Nursing Science',
    score: 'Aggregate: 78.4%',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    comment: "The O'Level portal upload verification and JAMB CAPS tracking service was fast and flawless. Truly reliable!",
    rating: 5,
    status: 'Admitted 2025/2026',
  },
  {
    name: 'Tunde Bakare',
    institution: 'University of Ibadan • Law',
    score: 'UTME: 304 | Merit List',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    comment: 'I recommend Gifted Educational Consultants to every candidate who wants genuine, prompt admission updates without rumors.',
    rating: 5,
    status: 'Verified Student',
  },
  {
    name: 'Zainab Mohammed',
    institution: 'ABU Zaria • Pharmacy',
    score: '2025/2026 Admitted',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    comment: 'The peer discussion forum is outstanding. I met study partners for my subject combinations and we all cleared our exams.',
    rating: 5,
    status: 'Merit Scholar',
  },
];

const TESTIMONIALS_COLUMN_2: TestimonialItem[] = [
  {
    name: 'David Adeleke',
    institution: 'FUTA • Computer Science',
    score: 'UTME: 289 | Screening: 84.5',
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
    comment: 'Past questions, CBT mocks, and the 1-on-1 consultation desk kept me focused through all admission stages.',
    rating: 5,
    status: '100L Student',
  },
  {
    name: 'Amina Bello',
    institution: 'UNILORIN • Accounting',
    score: '100L Undergraduate',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    comment: 'The consultants answered all my questions regarding course eligibility and subject combinations. 100% authentic!',
    rating: 5,
    status: 'Verified Candidate',
  },
  {
    name: 'Ibrahim Farouq',
    institution: 'KWASU • Civil Engineering',
    score: 'Target: 2026 Merit',
    avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
    comment: 'The blog posts and screening breakdowns are so detailed. You never miss an important university deadline.',
    rating: 5,
    status: '2026 Aspirant',
  },
  {
    name: 'Khadijat Sanni',
    institution: 'LASU • Microbiology',
    score: 'Aggregate: 82.5%',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    comment: 'Best educational portal in Nigeria! The reply and mention features make learning interactive and friendly.',
    rating: 5,
    status: 'Verified Student',
  },
  {
    name: 'Samuel Okonkwo',
    institution: 'UNN • Medical Laboratory',
    score: 'UTME: 282 | Admitted',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    comment: 'Gifted is the real deal. Prompt breaking news, accurate cut-offs, and very supportive educational advisors.',
    rating: 5,
    status: '100L Scholar',
  },
];

const TESTIMONIALS_COLUMN_3: TestimonialItem[] = [
  {
    name: 'Blessing Udoh',
    institution: 'UNIPORT • Petroleum Eng.',
    score: 'UTME: 287 | Admitted',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    comment: 'Their guidance on change of institution saved my academic year. I got my admission letter within weeks!',
    rating: 5,
    status: 'Verified Candidate',
  },
  {
    name: 'Mustapha Kabir',
    institution: 'UNIMAID • MBBS Candidate',
    score: 'Aggregate: 79.2%',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    comment: 'Honest advice and genuine support throughout my admission journey. Highly recommended for every student!',
    rating: 5,
    status: 'Admitted 2025/2026',
  },
  {
    name: 'Oluwaseun Adeyemi',
    institution: 'OOU • Computer Engineering',
    score: 'UTME: 278',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    comment: 'The fastest portal for Post-UTME screening registration guides and departmental syllabus updates.',
    rating: 5,
    status: '100L Student',
  },
  {
    name: 'Aisha Garba',
    institution: 'Bayero Univ. Kano • Biochemistry',
    score: 'UTME: 276 | Admitted',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    comment: 'The consultation team reviewed my O-Level grades and helped me select the most viable university choices.',
    rating: 5,
    status: 'Merit List',
  },
  {
    name: 'Victor Chukwu',
    institution: 'FUTO • Software Engineering',
    score: 'Aggregate: 81.6%',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    comment: 'From JAMB mock CBTs to the final screening list, Gifted Consults was by my side. Now a proud student!',
    rating: 5,
    status: 'Verified Student',
  },
];

const TESTIMONIALS_COLUMN_4: TestimonialItem[] = [
  {
    name: 'Kehinde Adebayo',
    institution: 'UI • Electrical Engineering',
    score: 'UTME: 301 | Admitted',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    comment: 'Accurate departmental cut-off projections and merit list notifications helped me prepare with high confidence.',
    rating: 5,
    status: 'First Batch Merit',
  },
  {
    name: 'Halima Danjuma',
    institution: 'UniAbuja • Public Administration',
    score: 'Aggregate: 76.8%',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    comment: 'Direct answers to questions and real-time JAMB CAPS status alerts kept my admission process on track.',
    rating: 5,
    status: 'Admitted 2025/2026',
  },
  {
    name: 'Miracle Nwachukwu',
    institution: 'UNIZIK • Radiography',
    score: 'UTME: 284 | Screening Cleared',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    comment: 'The live consultations and Post-UTME screening guides are second to none. Worth every student’s trust.',
    rating: 5,
    status: 'Verified Candidate',
  },
  {
    name: 'Babatunde Ojo',
    institution: 'EKSU • Economics',
    score: '100L Merit Scholar',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    comment: 'Their past question compilation gave me the exact format and questions tested during my departmental screening.',
    rating: 5,
    status: '100L Scholar',
  },
  {
    name: 'Maryam Sani',
    institution: 'UDUSOK • Dentistry',
    score: 'Aggregate: 80.5%',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    comment: 'Transparent, professional, and always verified educational news. Gifted Consults made my dream a reality!',
    rating: 5,
    status: 'Verified Student',
  },
];

// Compact, readable, branded student testimonial card
const TestimonialCard: React.FC<{ item: TestimonialItem }> = React.memo(({ item }) => {
  return (
    <div className="w-full bg-slate-900 border border-slate-700/80 hover:border-blue-400/90 rounded-2xl p-4 shadow-lg shadow-black/40 transition-colors duration-150">
      {/* Reviewer Header */}
      <div className="flex items-center gap-3 mb-2.5">
        <div className="relative shrink-0">
          <img
            src={item.avatar}
            alt={item.name}
            className="w-10 h-10 rounded-full object-cover border-2 border-blue-400/60 shadow-md"
            loading="lazy"
          />
          <span
            className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-slate-900 flex items-center justify-center text-[9px] text-white font-black"
            title="Verified Admission"
          >
            ✓
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-1">
            <h5 className="text-xs sm:text-sm font-bold text-white truncate tracking-tight">
              {item.name}
            </h5>
            <div className="flex text-amber-400 shrink-0">
              {[...Array(item.rating)].map((_, i) => (
                <Star key={i} className="w-3 h-3 fill-amber-400" />
              ))}
            </div>
          </div>
          <span className="text-[11px] font-semibold text-blue-300 block truncate">
            {item.institution}
          </span>
        </div>
      </div>

      {/* Review Body (Genuinely Readable & High-Contrast) */}
      <p className="text-xs sm:text-[13px] text-slate-100 leading-relaxed font-normal">
        &ldquo;{item.comment}&rdquo;
      </p>

      {/* Identity Footer */}
      <div className="mt-3 pt-2.5 border-t border-slate-800/90 flex items-center justify-between gap-2 text-[10px]">
        <span className="bg-slate-800/90 text-blue-200 border border-slate-700/70 font-semibold px-2 py-0.5 rounded-md truncate max-w-[170px]">
          {item.score}
        </span>
        <span className="text-emerald-400 font-bold shrink-0 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          {item.status}
        </span>
      </div>
    </div>
  );
});

// Continuous animated scrolling track with exact mathematical looping
const TestimonialTrack: React.FC<{ items: TestimonialItem[]; speedClass: string }> = React.memo(({ items, speedClass }) => {
  return (
    <div className="flex flex-col overflow-hidden select-none">
      <div className={`flex flex-col ${speedClass}`}>
        {/* Track 1 */}
        <div className="flex flex-col gap-4 pb-4">
          {items.map((item, idx) => (
            <TestimonialCard key={`t1-${idx}`} item={item} />
          ))}
        </div>
        {/* Track 2: Identical duplicate for seamless continuous mathematical looping */}
        <div className="flex flex-col gap-4 pb-4" aria-hidden="true">
          {items.map((item, idx) => (
            <TestimonialCard key={`t2-${idx}`} item={item} />
          ))}
        </div>
      </div>
    </div>
  );
});

// Isolated, hardware-accelerated background stream that never re-renders when foreground forms update
const TestimonialsBackground: React.FC = React.memo(() => {
  return (
    <div
      className="fixed inset-0 select-none pointer-events-none overflow-hidden z-0"
      style={{ contain: 'strict', willChange: 'transform' }}
    >
      {/* Subtle Ambient Glowing Orbs */}
      <div className="absolute -top-28 left-1/4 w-[550px] h-[550px] bg-blue-600/20 rounded-full blur-3xl" />
      <div className="absolute -bottom-28 right-1/4 w-[550px] h-[550px] bg-indigo-600/20 rounded-full blur-3xl" />
      <div className="absolute top-1/3 right-12 w-[350px] h-[350px] bg-amber-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/3 left-8 w-[350px] h-[350px] bg-emerald-500/10 rounded-full blur-3xl" />

      {/* Top Header Branding Banner in Background */}
      <div className="absolute top-3 sm:top-5 left-0 right-0 text-center px-4 z-0 pointer-events-none">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-500/25 border border-blue-400/40 text-blue-300 text-[10px] sm:text-xs font-extrabold uppercase tracking-widest mb-1 sm:mb-2 shadow-lg">
          <Sparkles className="w-3.5 h-3.5 text-blue-400" />
          <span>Nigeria&apos;s #1 University Admission Guidance Hub</span>
        </div>
        <h1 className="text-xl sm:text-3xl lg:text-4xl font-extrabold text-white font-heading tracking-tight drop-shadow-md">
          Gifted Educational Consultants
        </h1>
        <p className="text-[11px] sm:text-xs lg:text-sm text-slate-300 max-w-xl mx-auto mt-0.5 font-medium leading-relaxed">
          Empowering 100,000+ Nigerian Aspirants &amp; Undergraduates • UNILORIN • UNILAG • OAU • UI • ABU • FUTA
        </p>

        {/* Quick Stat Badges */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 mt-2">
          <span className="bg-slate-900/90 border border-slate-800 text-slate-200 text-[10px] sm:text-[11px] font-semibold px-2.5 py-0.5 rounded-full shadow">
            🎯 98.4% Admission Rate
          </span>
          <span className="bg-slate-900/90 border border-slate-800 text-slate-200 text-[10px] sm:text-[11px] font-semibold px-2.5 py-0.5 rounded-full shadow">
            ⚡ 2026/2027 Cut-Off Guides
          </span>
          <span className="bg-slate-900/90 border border-slate-800 text-slate-200 text-[10px] sm:text-[11px] font-semibold px-2.5 py-0.5 rounded-full shadow">
            📚 Post-UTME Past Questions
          </span>
        </div>
      </div>

      {/* Multi-Column Continuous Scrolling Testimonials Stream */}
      {/* Responsive: Flanking on desktop/tablets, balanced dual-stream on mobile phones */}
      <div className="absolute inset-0 pt-28 sm:pt-36 pb-6 px-3 sm:px-6 lg:px-8 flex justify-between gap-4 lg:gap-6 overflow-hidden">
        {/* Left Flank Stream */}
        <div className="flex gap-4 lg:gap-6 shrink-0 w-full sm:w-auto justify-between sm:justify-start pointer-events-none md:pointer-events-auto">
          {/* Column 1: Smoothly Scrolling UP */}
          <div className="w-[calc(50%-6px)] sm:w-[280px] lg:w-[315px] shrink-0">
            <TestimonialTrack items={TESTIMONIALS_COLUMN_1} speedClass="animate-scroll-up-slow" />
          </div>

          {/* Mobile-only right stream: Column 3 smoothly scrolling DOWN */}
          <div className="block sm:hidden w-[calc(50%-6px)] shrink-0">
            <TestimonialTrack items={TESTIMONIALS_COLUMN_3} speedClass="animate-scroll-down-fast" />
          </div>

          {/* Column 2: Smoothly Scrolling DOWN (Visible on xl displays on the left flank) */}
          <div className="hidden xl:block w-[315px] shrink-0">
            <TestimonialTrack items={TESTIMONIALS_COLUMN_2} speedClass="animate-scroll-down-slow" />
          </div>
        </div>

        {/* Right Flank Stream (Visible on sm/md/lg/xl displays) */}
        <div className="hidden sm:flex gap-4 lg:gap-6 shrink-0 justify-end pointer-events-none md:pointer-events-auto">
          {/* Column 3: Smoothly Scrolling DOWN */}
          <div className="w-[280px] lg:w-[315px] shrink-0">
            <TestimonialTrack items={TESTIMONIALS_COLUMN_3} speedClass="animate-scroll-down-fast" />
          </div>

          {/* Column 4: Smoothly Scrolling UP (Visible on xl displays on the right flank) */}
          <div className="hidden xl:block w-[315px] shrink-0">
            <TestimonialTrack items={TESTIMONIALS_COLUMN_4} speedClass="animate-scroll-up-fast" />
          </div>
        </div>
      </div>

      {/* Soft Radial Vignette centered behind the signup card to ensure zero interference while keeping reviews readable */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(2,6,23,0.30)_0%,rgba(2,6,23,0.70)_55%,rgba(2,6,23,0.92)_100%)] pointer-events-none" />
    </div>
  );
});

export const AuthPage: React.FC<AuthPageProps> = ({ onSuccess }) => {
  const {
    registerStudent,
    switchCurrentUser,
    students,
    loginAdminSecure,
    loginReporterSecure,
    updateStudentProfile,
  } = useAdmin();
  const { showToast } = useToast();

  // Active Main Auth Mode: 'student' | 'admin' | 'reporter'
  const [authMode, setAuthMode] = useState<'student' | 'admin' | 'reporter'>('student');

  // Student Sub-mode: 'register' | 'login'
  const [studentTab, setStudentTab] = useState<'register' | 'login'>('register');

  // Simplified Student Registration State:
  // Strictly: Username, Password, Confirm Password, and Aspirant / Undergraduate
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirmPassword, setShowRegConfirmPassword] = useState(false);
  const [accountType, setAccountType] = useState<'aspirant' | 'undergraduate'>('aspirant');
  const [regError, setRegError] = useState<string | null>(null);
  const [isRegistering, setIsRegistering] = useState(false);

  // Google OAuth State
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [googleEmailInput, setGoogleEmailInput] = useState('');
  const [googleNameInput, setGoogleNameInput] = useState('');

  // Existing student two-step account verification & login state
  // Step 1: Search state
  const [searchUsername, setSearchUsername] = useState('');
  const [matchedStudent, setMatchedStudent] = useState<StudentProfile | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  // Step 2: Verification state (Password or Blueprint Access Code)
  const [verifyCode, setVerifyCode] = useState('');
  const [showVerifyCode, setShowVerifyCode] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState<number | null>(null);
  const [lockoutSecondsLeft, setLockoutSecondsLeft] = useState(0);

  // Cooldown / Rate-limiting timer effect for failed verification attempts
  useEffect(() => {
    if (!lockoutUntil) return;
    const updateCountdown = () => {
      const remaining = Math.ceil((lockoutUntil - Date.now()) / 1000);
      if (remaining <= 0) {
        setLockoutUntil(null);
        setLockoutSecondsLeft(0);
        setVerifyError(null);
      } else {
        setLockoutSecondsLeft(remaining);
      }
    };
    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [lockoutUntil]);

  // Complete Google Sign-In with profile
  const completeGoogleSignIn = (profile: { email?: string; name?: string; picture?: string; token?: string }) => {
    if (profile.token) {
      try {
        localStorage.setItem('gec_student_token_v1', profile.token);
      } catch {}
    }

    const gEmail = profile.email || 'student@gmail.com';
    const gName = profile.name || gEmail.split('@')[0] || 'Google Candidate';
    const cleanUsername = (profile.name?.toLowerCase().replace(/[^a-z0-9_]/g, '') || 'student') + Math.floor(100 + Math.random() * 900);

    // Existing student check by email
    const existing = students.find((s) => s.email && s.email.toLowerCase() === gEmail.toLowerCase());
    if (existing) {
      switchCurrentUser(existing.id);
      showToast(`Welcome back, ${existing.fullName}! Signed in with Google.`, 'info');
      if (onSuccess) onSuccess('student');
      return;
    }

    // Register new student from Google profile
    const newStudent = registerStudent({
      fullName: gName,
      username: cleanUsername,
      email: gEmail,
      avatar: profile.picture || PRESET_AVATARS[0],
      accountType,
      status: accountType === 'undergraduate' ? 'undergraduate' : 'aspirant',
      targetInstitution: accountType === 'aspirant' ? 'University of Ilorin (UNILORIN)' : undefined,
      institution: accountType === 'undergraduate' ? 'University of Ilorin (UNILORIN)' : undefined,
      verified: true,
    });

    showToast(`Welcome to Gifted, ${newStudent.fullName}! Signed in with Google.`, 'info');
    if (onSuccess) onSuccess('student');
  };

  // Listen for Google OAuth callback via postMessage, localStorage, and tab visibility changes (for mobile)
  useEffect(() => {
    const processAuthPayload = (payload: { type: string; profile?: { email?: string; name?: string; picture?: string }; token?: string; message?: string }) => {
      if (payload.type === 'GOOGLE_OAUTH_SUCCESS') {
        if (payload.token) {
          try {
            localStorage.setItem('gec_student_token_v1', payload.token);
          } catch {}
        }
        const profile = payload.profile;
        if (profile && (profile.email || profile.name)) {
          completeGoogleSignIn({ ...profile, token: payload.token });
        } else {
          showToast('Google sign-in completed without profile details. Please try again.', 'error');
        }
        setIsGoogleLoading(false);
      } else if (payload.type === 'GOOGLE_OAUTH_ERROR') {
        showToast(payload.message || 'Google sign-in was cancelled or failed.', 'error');
        setIsGoogleLoading(false);
      }
    };

    // 1. Direct postMessage listener (desktop popups)
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'GOOGLE_OAUTH_SUCCESS' || event.data?.type === 'GOOGLE_OAUTH_ERROR') {
        processAuthPayload(event.data);
      }
    };

    // 2. Storage event listener (mobile devices and separate tabs)
    const handleStorage = (event: StorageEvent) => {
      if (event.key === 'gec_google_auth_event' && event.newValue) {
        try {
          const data = JSON.parse(event.newValue);
          if (data.timestamp && Date.now() - data.timestamp < 60000) {
            localStorage.removeItem('gec_google_auth_event');
            processAuthPayload(data);
          }
        } catch {
          // ignore
        }
      }
    };

    // 3. Visibility change listener (when user switches back to this tab on mobile)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        try {
          const raw = localStorage.getItem('gec_google_auth_event');
          if (raw) {
            const data = JSON.parse(raw);
            if (data.timestamp && Date.now() - data.timestamp < 60000) {
              localStorage.removeItem('gec_google_auth_event');
              processAuthPayload(data);
            }
          }
        } catch {
          // ignore
        }
      }
    };

    // Check on mount in case returning from mobile auth
    handleVisibilityChange();

    window.addEventListener('message', handleMessage);
    window.addEventListener('storage', handleStorage);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('message', handleMessage);
      window.removeEventListener('storage', handleStorage);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [accountType, students]);

  // Admin Login State
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);
  const [adminShakeKey, setAdminShakeKey] = useState(0);
  const [isAdminSubmitting, setIsAdminSubmitting] = useState(false);

  // Reporter Login State (Inactive)
  const [reporterId, setReporterId] = useState('');
  const [reporterPassword, setReporterPassword] = useState('');
  const [reporterError, setReporterError] = useState<string | null>(null);
  const [reporterShakeKey, setReporterShakeKey] = useState(0);
  const [isReporterSubmitting, setIsReporterSubmitting] = useState(false);

  // Handle Simplified Student Registration Submit
  const handleStudentRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);

    const cleanUsername = regUsername.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    if (!cleanUsername) {
      setRegError('Please choose a username.');
      return;
    }
    if (cleanUsername.length < 3) {
      setRegError('Username must be at least 3 characters long.');
      return;
    }

    // Check uniqueness
    const isTaken = students.some(
      (s) => (s.username || '').toLowerCase().trim() === cleanUsername
    );
    if (isTaken) {
      setRegError(`The username "@${cleanUsername}" is already taken. Please choose another.`);
      return;
    }

    if (!regPassword) {
      setRegError('Please enter a password.');
      return;
    }
    if (regPassword.length < 4) {
      setRegError('Password must be at least 4 characters long.');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setRegError('Passwords do not match. Please re-enter.');
      return;
    }

    setIsRegistering(true);

    try {
      // Secure PBKDF2 hash on backend
      const res = await fetch('/api/auth/student-register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: cleanUsername,
          password: regPassword,
          accountType,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setRegError(data.message || 'Registration failed. Please try again.');
        setIsRegistering(false);
        return;
      }

      if (data.token) {
        try {
          localStorage.setItem('gec_student_token_v1', data.token);
        } catch {}
      }

      const registered = registerStudent({
        id: data.id,
        fullName: cleanUsername.charAt(0).toUpperCase() + cleanUsername.slice(1),
        username: cleanUsername,
        accountType,
        status: accountType === 'undergraduate' ? 'undergraduate' : 'aspirant',
        email: `${cleanUsername}@gifted.ng`,
        avatar: PRESET_AVATARS[Math.floor(Math.random() * PRESET_AVATARS.length)],
        targetInstitution: accountType === 'aspirant' ? 'University of Ilorin (UNILORIN)' : undefined,
        institution: accountType === 'undergraduate' ? 'University of Ilorin (UNILORIN)' : undefined,
        targetCourse: 'Candidate Major',
        course: 'Candidate Major',
      });

      showToast(`Welcome, @${registered.username}! Account created successfully.`, 'info');
      if (onSuccess) onSuccess('student');
    } catch (err) {
      console.error('Registration network error:', err);
      setRegError('Unable to reach the authentication server. Please check your network connection.');
    } finally {
      setIsRegistering(false);
    }
  };

  // Google OAuth Flow Trigger
  const handleGoogleAuth = async () => {
    setIsGoogleLoading(true);

    const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
    const isMobile = typeof window !== 'undefined' && (window.innerWidth < 640 || /Android|iPhone|iPad|iPod/i.test(ua));
    const isInApp = /wv|Android.*Version\/[0-9].[0-9]|FBAN|FBAV|Instagram|Line|Twitter|MicroMessenger|WhatsApp/i.test(ua);

    if (isInApp) {
      showToast('Notice: For Google Sign-In, opening in standard Chrome or Safari is recommended.', 'info');
    }

    // Open popup immediately on user gesture to avoid browser popup blockers
    const width = 500;
    const height = 650;
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2.5;
    const windowFeatures = isMobile
      ? undefined
      : `width=${width},height=${height},left=${left},top=${top},toolbar=no,menubar=no`;

    const popup = window.open('about:blank', 'google_oauth_popup', windowFeatures);

    // Poll to detect if user manually closes popup without authenticating
    const checkClosedInterval = setInterval(() => {
      if (popup && popup.closed) {
        clearInterval(checkClosedInterval);
        setIsGoogleLoading(false);
      }
    }, 1000);

    try {
      const originParam = window.location.origin
        ? `?origin=${encodeURIComponent(window.location.origin)}&_t=${Date.now()}`
        : `?_t=${Date.now()}`;
      const res = await fetch(`/api/auth/google/url${originParam}`, { cache: 'no-store' });
      const data = await res.json().catch(() => ({}));

      if (data.configured && data.url) {
        if (popup) {
          popup.location.href = data.url;
        } else {
          clearInterval(checkClosedInterval);
          setShowGoogleModal(true);
          setIsGoogleLoading(false);
        }
        return;
      }

      // If credentials not configured in backend
      if (popup) popup.close();
      clearInterval(checkClosedInterval);
      setShowGoogleModal(true);
      setIsGoogleLoading(false);
    } catch (err) {
      if (popup) popup.close();
      clearInterval(checkClosedInterval);
      console.warn('Google auth trigger error:', err);
      setShowGoogleModal(true);
      setIsGoogleLoading(false);
    }
  };

  // STEP ONE: Search for Existing Student Account strictly by Unique Username
  const handleSearchAccount = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const rawInput = searchUsername.trim();
    if (!rawInput) {
      setSearchError('Please enter your username to find your account.');
      setMatchedStudent(null);
      setVerifyCode('');
      setVerifyError(null);
      setHasSearched(false);
      return;
    }

    const query = rawInput.toLowerCase().replace(/^@/, '').trim();
    if (query.length < 2) {
      setSearchError('Please enter at least 2 characters of your username.');
      setMatchedStudent(null);
      setVerifyCode('');
      setVerifyError(null);
      setHasSearched(true);
      return;
    }

    setIsSearching(true);
    setSearchError(null);
    setVerifyError(null);
    setVerifyCode('');
    const queryClean = query.replace(/[^a-z0-9_]/g, '');

    const found = students.find((s) => {
      const sUsername = (s.username || '').toLowerCase().trim();
      const sUsernameClean = sUsername.replace(/[^a-z0-9_]/g, '');
      return sUsername === query || sUsernameClean === queryClean;
    });

    setIsSearching(false);
    setHasSearched(true);

    if (found) {
      setMatchedStudent(found);
      setSearchError(null);
    } else {
      setMatchedStudent(null);
      setSearchError(`No student account found for username "@${query}". Please check the spelling or create a new account.`);
    }
  };

  // Reset search to allow searching for a different username
  const handleResetSearch = () => {
    setMatchedStudent(null);
    setSearchUsername('');
    setSearchError(null);
    setHasSearched(false);
    setVerifyCode('');
    setVerifyError(null);
  };

  // STEP TWO: Verify Account Ownership via Password or Blueprint Access Code
  const handleVerifyBlueprintCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!matchedStudent) {
      setVerifyError('No account selected. Please search for your username first.');
      return;
    }

    // Rate-limiting check
    if (lockoutUntil && Date.now() < lockoutUntil) {
      const remaining = Math.ceil((lockoutUntil - Date.now()) / 1000);
      setVerifyError(`Too many failed attempts. Verification is locked. Please wait ${remaining}s.`);
      return;
    }

    const inputCode = verifyCode.trim();
    if (!inputCode) {
      setVerifyError('Please enter your password or access code.');
      return;
    }

    setIsVerifying(true);
    setVerifyError(null);

    let isMatch = false;
    let data: any = null;

    try {
      const res = await fetch('/api/auth/student-verify-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: inputCode,
          accountIdentifier: matchedStudent.username || matchedStudent.id,
        }),
      });
      data = await res.json().catch(() => ({}));
      if (res.status === 429) {
        setIsVerifying(false);
        const retry = data.retryAfter || 30;
        setLockoutUntil(Date.now() + retry * 1000);
        setLockoutSecondsLeft(retry);
        setVerifyError(data.message || `Too many failed attempts. Please wait ${retry}s.`);
        return;
      }
      if (res.status === 403 && data.code === 'DEMO_PASSWORD_RETIRED') {
        setIsVerifying(false);
        setVerifyError(
          data.message ||
            'Default demo access codes (1234/2026) have been retired. To activate your account, please sign in with your registered Google account.'
        );
        return;
      }
      isMatch = Boolean(data.success);
    } catch {
      setIsVerifying(false);
      setVerifyError('Unable to reach the authentication server. Please check your network connection.');
      return;
    }

    if (isMatch) {
      if (data?.token) {
        try {
          localStorage.setItem('gec_student_token_v1', data.token);
        } catch {}
      }
      setIsVerifying(false);
      setFailedAttempts(0);
      setLockoutUntil(null);
      switchCurrentUser(matchedStudent.id);
      showToast(`Welcome back, ${matchedStudent.fullName}! Identity verified.`);
      if (onSuccess) onSuccess('student');
    } else {
      setIsVerifying(false);
      const newFailed = failedAttempts + 1;
      setFailedAttempts(newFailed);

      if (newFailed >= 5) {
        const lockTime = Date.now() + 30000;
        setLockoutUntil(lockTime);
        setLockoutSecondsLeft(30);
        setVerifyError('Too many failed attempts. Temporary lockout for 30 seconds.');
      } else {
        setVerifyError('Incorrect password or access code. Please try again.');
      }
    }
  };

  // Handle Secure Admin Login Submit
  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminUsername.trim() || !adminPassword.trim()) {
      const msg = "You're not an admin";
      setAdminError(msg);
      setAdminShakeKey((prev) => prev + 1);
      showToast(msg, 'error');
      return;
    }

    setIsAdminSubmitting(true);
    setAdminError(null);

    const result = await loginAdminSecure(adminUsername, adminPassword);
    setIsAdminSubmitting(false);

    if (result.success) {
      showToast('Welcome back, Administrator!');
      if (onSuccess) onSuccess('admin');
    } else {
      const msg = "You're not an admin";
      setAdminError(msg);
      setAdminShakeKey((prev) => prev + 1);
      showToast(msg, 'error');
    }
  };

  // Handle Reporter Login Submit (Inactive)
  const handleReporterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsReporterSubmitting(true);
    setReporterError(null);

    await loginReporterSecure(reporterId, reporterPassword);
    setIsReporterSubmitting(false);

    const msg = "You're not a reporter";
    setReporterError(msg);
    setReporterShakeKey((prev) => prev + 1);
    showToast(msg, 'error');
  };

  return (
    <div id="auth-portal-page" className="min-h-screen w-full relative flex items-center justify-center p-3 sm:p-6 overflow-hidden bg-slate-950">
      {/* ========================================================================= */}
      {/* ANIMATED BACKGROUND: SCROLLING TESTIMONIALS & GIFTED AMBIENT BRANDING */}
      {/* Fully memoized & isolated so form interactions respond instantaneously */}
      {/* ========================================================================= */}
      <TestimonialsBackground />

      {/* ========================================================================= */}
      {/* FOREGROUND AUTHENTICATION CARD */}
      {/* ========================================================================= */}
      <div
        id="auth-card-container"
        className="relative z-10 w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200/90 overflow-hidden my-auto"
      >
        {/* Card Header & Brand Bar */}
        <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-blue-600/30 border border-blue-400/30 flex items-center justify-center text-blue-300 shrink-0 shadow-inner">
                {authMode === 'student' && <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6" />}
                {authMode === 'admin' && <Shield className="w-5 h-5 sm:w-6 sm:h-6 text-amber-400" />}
                {authMode === 'reporter' && <Newspaper className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-400" />}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest bg-blue-500/25 text-blue-300 px-2 py-0.5 rounded-full border border-blue-400/20">
                    {authMode === 'student' && 'Student Portal'}
                    {authMode === 'admin' && 'Editorial Security Console'}
                    {authMode === 'reporter' && 'Campus Journalist Desk'}
                  </span>
                </div>
                <h2 className="text-lg sm:text-xl font-bold font-heading text-white mt-0.5">
                  {authMode === 'student' && (studentTab === 'register' ? 'Create Student Account' : 'Student Account Sign In')}
                  {authMode === 'admin' && 'Admin Portal Login'}
                  {authMode === 'reporter' && 'Reporter Access'}
                </h2>
              </div>
            </div>
            {authMode !== 'student' && (
              <button
                type="button"
                onClick={() => setAuthMode('student')}
                className="text-xs font-semibold text-blue-300 hover:text-white bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-xl transition-all"
              >
                ← Back to Student
              </button>
            )}
          </div>

          <p className="text-xs text-blue-200 mt-2 leading-relaxed">
            {authMode === 'student' &&
              (studentTab === 'register'
                ? 'Quickly create your student profile to access university admission updates, screening guides, and tools.'
                : 'Welcome back! Sign in to continue with your university preparation.')}
            {authMode === 'admin' &&
              'Authorized administrator credentials are required to access management controls and publish updates.'}
            {authMode === 'reporter' &&
              'Reporter authentication desk for campus correspondents and educational contributors.'}
          </p>

          {/* Admin & Reporter toggle only when inside admin/reporter mode */}
          {authMode !== 'student' && (
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-900/70 border border-slate-700/60 rounded-2xl mt-4">
              <button
                id="btn-tab-admin-auth"
                type="button"
                onClick={() => {
                  setAuthMode('admin');
                  setAdminError(null);
                  setReporterError(null);
                }}
                className={`py-2 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer touch-manipulation active:scale-95 ${
                  authMode === 'admin'
                    ? 'bg-amber-600 text-white shadow-md'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <Shield className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Login as Admin</span>
              </button>

              <button
                id="btn-tab-reporter-auth"
                type="button"
                onClick={() => {
                  setAuthMode('reporter');
                  setAdminError(null);
                  setReporterError(null);
                }}
                className={`py-2 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer touch-manipulation active:scale-95 ${
                  authMode === 'reporter'
                    ? 'bg-emerald-700 text-white shadow-md'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <Newspaper className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Login as Reporter</span>
              </button>
            </div>
          )}
        </div>

        {/* Card Body Forms */}
        <div className="p-5 sm:p-6 max-h-[72vh] overflow-y-auto">
          {/* ========================================================================= */}
          {/* 1. STUDENT AUTHENTICATION FORM (SIGN UP / LOGIN) */}
          {/* ========================================================================= */}
          {authMode === 'student' && (
            <div className="space-y-4">
              {/* Tab Switcher: Create Account vs Sign In */}
              <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-2xl border border-slate-200">
                <button
                  type="button"
                  id="tab-student-register"
                  onClick={() => {
                    setStudentTab('register');
                    setRegError(null);
                  }}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer touch-manipulation ${
                    studentTab === 'register'
                      ? 'bg-white text-blue-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Create Account
                </button>
                <button
                  type="button"
                  id="tab-student-login"
                  onClick={() => {
                    setStudentTab('login');
                    setSearchError(null);
                    setHasSearched(false);
                    setSearchUsername('');
                    setMatchedStudent(null);
                    setVerifyCode('');
                    setVerifyError(null);
                  }}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer touch-manipulation ${
                    studentTab === 'login'
                      ? 'bg-white text-blue-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Sign In
                </button>
              </div>

              {studentTab === 'register' ? (
                /* ========================================================= */
                /* SIMPLIFIED STUDENT SIGNUP FORM                             */
                /* Strictly: Username, Password, Confirm Password, Status     */
                /* ========================================================= */
                <form onSubmit={handleStudentRegister} className="space-y-3.5">
                  {/* Status Selection: Aspirant vs Undergraduate (Clear A/B Options) */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      I am an: <span className="text-rose-500">*</span>
                    </label>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        id="option-select-aspirant"
                        onClick={() => setAccountType('aspirant')}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer touch-manipulation active:scale-98 flex items-center gap-3 ${
                          accountType === 'aspirant'
                            ? 'bg-blue-50/80 border-blue-600 text-blue-900 ring-2 ring-blue-500/20 shadow-xs'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <div
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                            accountType === 'aspirant'
                              ? 'border-blue-600 bg-blue-600'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {accountType === 'aspirant' && (
                            <div className="w-1.5 h-1.5 rounded-full bg-white" />
                          )}
                        </div>
                        <div>
                          <div className="text-xs font-bold leading-tight">Aspirant</div>
                          <div className="text-[10px] text-slate-500 leading-tight mt-0.5">Seeking Admission</div>
                        </div>
                      </button>

                      <button
                        type="button"
                        id="option-select-undergraduate"
                        onClick={() => setAccountType('undergraduate')}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer touch-manipulation active:scale-98 flex items-center gap-3 ${
                          accountType === 'undergraduate'
                            ? 'bg-blue-50/80 border-blue-600 text-blue-900 ring-2 ring-blue-500/20 shadow-xs'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <div
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                            accountType === 'undergraduate'
                              ? 'border-blue-600 bg-blue-600'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {accountType === 'undergraduate' && (
                            <div className="w-1.5 h-1.5 rounded-full bg-white" />
                          )}
                        </div>
                        <div>
                          <div className="text-xs font-bold leading-tight">Undergraduate</div>
                          <div className="text-[10px] text-slate-500 leading-tight mt-0.5">Currently in University</div>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Username Field */}
                  <div>
                    <label
                      htmlFor="input-student-reg-username"
                      className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1"
                    >
                      Username <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs select-none">
                        @
                      </span>
                      <input
                        id="input-student-reg-username"
                        type="text"
                        required
                        placeholder="e.g. farouq_123"
                        value={regUsername}
                        onChange={(e) => {
                          setRegUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''));
                          setRegError(null);
                        }}
                        className="w-full pl-8 pr-3 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium transition-all"
                        autoComplete="username"
                        autoCapitalize="none"
                      />
                    </div>
                  </div>

                  {/* Password & Confirm Password */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="input-student-reg-password"
                        className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1"
                      >
                        Password <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          id="input-student-reg-password"
                          type={showRegPassword ? 'text' : 'password'}
                          required
                          placeholder="At least 4 characters"
                          value={regPassword}
                          onChange={(e) => {
                            setRegPassword(e.target.value);
                            setRegError(null);
                          }}
                          className="w-full pl-9 pr-9 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium transition-all"
                          autoComplete="new-password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowRegPassword(!showRegPassword)}
                          tabIndex={-1}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                        >
                          {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="input-student-reg-confirm-password"
                        className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1"
                      >
                        Confirm Password <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          id="input-student-reg-confirm-password"
                          type={showRegConfirmPassword ? 'text' : 'password'}
                          required
                          placeholder="Re-enter password"
                          value={regConfirmPassword}
                          onChange={(e) => {
                            setRegConfirmPassword(e.target.value);
                            setRegError(null);
                          }}
                          className="w-full pl-9 pr-9 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium transition-all"
                          autoComplete="new-password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowRegConfirmPassword(!showRegConfirmPassword)}
                          tabIndex={-1}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                        >
                          {showRegConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Registration Error Notice */}
                  {regError && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5 animate-fadeIn">
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <p className="font-semibold flex-1 leading-snug">{regError}</p>
                    </div>
                  )}

                  {/* Primary Submit Button: Create Account */}
                  <button
                    id="btn-create-student-account"
                    type="submit"
                    disabled={isRegistering}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 active:scale-98 text-white text-xs sm:text-sm font-bold rounded-xl transition-all shadow-md shadow-blue-600/25 flex items-center justify-center gap-2 cursor-pointer touch-manipulation disabled:opacity-60"
                  >
                    {isRegistering ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Creating Your Account...</span>
                      </>
                    ) : (
                      <>
                        <span>Create Account</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  {/* Divider */}
                  <div className="relative my-3">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-slate-200" />
                    </div>
                    <div className="relative flex justify-center text-[11px] uppercase">
                      <span className="bg-white px-2.5 text-slate-400 font-bold tracking-wider">
                        or
                      </span>
                    </div>
                  </div>

                  {/* Continue / Sign up with Google */}
                  <button
                    id="btn-google-signup"
                    type="button"
                    onClick={handleGoogleAuth}
                    disabled={isGoogleLoading}
                    className="w-full py-2.5 px-4 bg-white hover:bg-slate-50 active:scale-98 text-slate-800 text-xs sm:text-sm font-semibold rounded-xl border border-slate-300 hover:border-slate-400 transition-all shadow-xs flex items-center justify-center gap-2.5 cursor-pointer touch-manipulation disabled:opacity-60"
                  >
                    {isGoogleLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin text-slate-500" />
                    ) : (
                      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                        <path
                          fill="#4285F4"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                        />
                      </svg>
                    )}
                    <span>Continue with Google</span>
                  </button>
                </form>
              ) : (
                /* Existing Student Login Form - Two-Step Account Verification Flow */
                <div className="space-y-4">
                  {!matchedStudent ? (
                    /* ------------------------------------------------------------- */
                    /* STEP ONE: SEARCH FOR EXISTING ACCOUNT BY USERNAME             */
                    /* ------------------------------------------------------------- */
                    <div className="space-y-4">
                      {/* Clear Instruction Banner */}
                      <div className="bg-blue-50/80 border border-blue-200/90 rounded-2xl p-4 text-center">
                        <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center mx-auto mb-2 shadow-xs">
                          <Search className="w-5 h-5" />
                        </div>
                        <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                          Find your account by searching your username
                        </h3>
                        <p className="text-[11px] text-slate-600 mt-1 max-w-sm mx-auto">
                          Enter your registered username below. Searching helps identify your account before ownership verification.
                        </p>
                      </div>

                      {/* Username Search Field */}
                      <form onSubmit={handleSearchAccount} className="space-y-3">
                        <div>
                          <label
                            htmlFor="input-student-username-search"
                            className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5"
                          >
                            Student Username
                          </label>
                          <div className="flex gap-2">
                            <div className="relative flex-1">
                              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs select-none">
                                @
                              </span>
                              <input
                                id="input-student-username-search"
                                type="text"
                                value={searchUsername}
                                onChange={(e) => {
                                  setSearchUsername(e.target.value);
                                  if (searchError) setSearchError(null);
                                  if (!e.target.value.trim()) {
                                    setMatchedStudent(null);
                                    setHasSearched(false);
                                    setVerifyCode('');
                                    setVerifyError(null);
                                  }
                                }}
                                placeholder="Enter your username (e.g. farouq_123)"
                                className="w-full pl-8 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                autoComplete="off"
                                autoCorrect="off"
                                spellCheck="false"
                              />
                            </div>
                            <button
                              id="btn-search-student-account"
                              type="submit"
                              disabled={isSearching}
                              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs font-bold rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer touch-manipulation shrink-0 disabled:opacity-60"
                            >
                              {isSearching ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <Search className="w-4 h-4" />
                              )}
                              <span>Search</span>
                            </button>
                          </div>
                        </div>
                      </form>

                      {/* Search Error Message */}
                      {searchError && (
                        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5 animate-fadeIn">
                          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <p className="font-semibold">{searchError}</p>
                            <button
                              type="button"
                              onClick={() => {
                                setStudentTab('register');
                                setSearchError(null);
                                setHasSearched(false);
                                setSearchUsername('');
                              }}
                              className="text-blue-700 font-bold underline mt-1.5 inline-block hover:text-blue-900 cursor-pointer"
                            >
                              Need a profile? Register as a new student
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Prompt when not yet searched */}
                      {!hasSearched && !searchError && (
                        <div className="py-6 text-center text-slate-400">
                          <p className="text-xs">
                            Enter your unique username above to find your profile and initiate ownership verification.
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    /* ------------------------------------------------------------- */
                    /* STEP TWO: VERIFY ACCOUNT OWNERSHIP (SEARCHING != LOGGING IN)  */
                    /* ------------------------------------------------------------- */
                    <div className="space-y-4 pt-1 animate-fadeIn">
                      {/* Step 1 Result Display - Non-sensitive recognition only */}
                      <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-4 shadow-xs">
                        <div className="flex items-center justify-between mb-2.5">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                            <CheckCircle className="w-4 h-4 text-emerald-600" />
                            <span>Account Identified</span>
                          </div>
                          <button
                            type="button"
                            onClick={handleResetSearch}
                            className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 underline cursor-pointer"
                          >
                            Not you? Change account
                          </button>
                        </div>

                        <div className="flex items-center gap-3.5 bg-white p-3.5 rounded-xl border border-slate-200">
                          <img
                            src={matchedStudent.avatar}
                            alt={matchedStudent.fullName}
                            className="w-12 h-12 rounded-full object-cover border border-slate-200 shadow-xs shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <h4 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                              {matchedStudent.fullName}
                            </h4>
                            <p className="text-[11px] font-semibold text-blue-600 truncate">
                              @{matchedStudent.username || matchedStudent.fullName.toLowerCase().replace(/[^a-z0-9]/g, '')}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate mt-0.5">
                              {matchedStudent.targetInstitution || matchedStudent.institution || 'Nigerian University'} • {matchedStudent.targetCourse || matchedStudent.course || 'Candidate'}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Step 2 Form - Blueprint Access Code verification */}
                      <div className="bg-blue-50/70 border-2 border-blue-200 rounded-2xl p-4 sm:p-5 shadow-xs">
                        <div className="flex items-center gap-2 mb-2 text-slate-900 font-bold text-xs sm:text-sm">
                          <KeyRound className="w-4 h-4 text-blue-600 shrink-0" />
                          <span>Verify Your Account</span>
                        </div>

                        <form onSubmit={handleVerifyBlueprintCode} className="space-y-3.5">
                          <div>
                            <div className="flex items-center justify-between mb-1">
                              <label
                                htmlFor="input-blueprint-access-code"
                                className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider"
                              >
                                Blueprint Access Code
                              </label>
                              {lockoutSecondsLeft > 0 && (
                                <span className="text-[10px] font-bold text-rose-600 animate-pulse">
                                  Locked ({lockoutSecondsLeft}s)
                                </span>
                              )}
                            </div>

                            <p className="text-[11px] text-slate-600 mb-2 leading-relaxed">
                              This is being requested to ensure it’s you signing in to your account.
                            </p>

                            <div className="relative">
                              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                              <input
                                id="input-blueprint-access-code"
                                type={showVerifyCode ? 'text' : 'password'}
                                value={verifyCode}
                                onChange={(e) => {
                                  setVerifyCode(e.target.value);
                                  if (verifyError) setVerifyError(null);
                                }}
                                disabled={lockoutSecondsLeft > 0 || isVerifying}
                                placeholder="Enter your Blueprint Access Code"
                                className="w-full pl-10 pr-10 py-2.5 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all font-mono tracking-wider disabled:bg-slate-100 disabled:cursor-not-allowed"
                                autoComplete="off"
                              />
                              <button
                                type="button"
                                onClick={() => setShowVerifyCode(!showVerifyCode)}
                                tabIndex={-1}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                              >
                                {showVerifyCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                              </button>
                            </div>
                          </div>

                          {/* Verification Error message */}
                          {verifyError && (
                            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-start gap-2.5 animate-fadeIn">
                              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                              <p className="font-semibold flex-1">{verifyError}</p>
                            </div>
                          )}

                          <button
                            id="btn-verify-student-access-code"
                            type="submit"
                            disabled={lockoutSecondsLeft > 0 || isVerifying}
                            className="w-full py-3 bg-blue-600 hover:bg-blue-700 active:scale-98 text-white text-xs sm:text-sm font-bold rounded-xl transition-all shadow-md shadow-blue-600/25 flex items-center justify-center gap-2 cursor-pointer touch-manipulation disabled:opacity-60 disabled:cursor-not-allowed"
                          >
                            {isVerifying ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <LogIn className="w-4 h-4" />
                            )}
                            <span>Verify Code &amp; Sign In</span>
                          </button>
                        </form>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Requirement: Small, subtle link at the bottom of the student page */}
              <div className="pt-3 border-t border-slate-100 text-center">
                <button
                  type="button"
                  id="link-admin-reporter-portal"
                  onClick={() => {
                    setAuthMode('admin');
                    setAdminError(null);
                    setReporterError(null);
                  }}
                  className="text-xs text-slate-500 hover:text-blue-600 hover:underline transition-colors font-medium cursor-pointer"
                >
                  Admin or Reporter? Sign in here.
                </button>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 2. ADMIN LOGIN FORM (SECURE BACKEND CREDENTIALS) */}
          {/* ========================================================================= */}
          {authMode === 'admin' && (
            <form onSubmit={handleAdminSubmit} className="space-y-4">
              <div className="bg-amber-50/90 border border-amber-200 rounded-2xl p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
                <Shield className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <p className="font-bold">Official Editorial Admin Access</p>
                  <p className="text-amber-800 text-[11px] mt-0.5">
                    Enter the authorized administrator credentials to manage news, approve comments, handle consultation requests, and update cut-off projections.
                  </p>
                </div>
              </div>

              {/* Exact Error Callout with Noticeable Left/Right Wobble Shake Animation */}
              {adminError && (
                <div
                  key={adminShakeKey}
                  className="bg-rose-50 border border-rose-200 rounded-2xl p-3.5 flex items-start gap-2.5 text-xs text-rose-800 animate-wobble-shake shadow-sm"
                >
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div className="font-bold leading-relaxed">{adminError}</div>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Admin Username <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    id="input-admin-username"
                    type="text"
                    required
                    placeholder="Enter admin username..."
                    value={adminUsername}
                    onChange={(e) => {
                      setAdminUsername(e.target.value);
                      setAdminError(null);
                    }}
                    className="w-full pl-9 pr-3 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Admin Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    id="input-admin-password"
                    type={showAdminPassword ? 'text' : 'password'}
                    required
                    placeholder="Enter admin password..."
                    value={adminPassword}
                    onChange={(e) => {
                      setAdminPassword(e.target.value);
                      setAdminError(null);
                    }}
                    className="w-full pl-9 pr-10 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAdminPassword(!showAdminPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                    aria-label={showAdminPassword ? 'Hide password' : 'Show password'}
                  >
                    {showAdminPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button
                  id="btn-submit-admin-auth"
                  type="submit"
                  disabled={isAdminSubmitting}
                  className="w-full py-3 bg-amber-600 hover:bg-amber-700 active:scale-98 disabled:bg-amber-400 text-white text-xs sm:text-sm font-bold rounded-xl transition-all shadow-md shadow-amber-600/25 flex items-center justify-center gap-2 cursor-pointer touch-manipulation"
                >
                  {isAdminSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Verifying Admin Credentials...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Unlock Admin Dashboard</span>
                    </>
                  )}
                </button>
              </div>

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => setAuthMode('student')}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer touch-manipulation"
                >
                  ← Return to Student Sign-Up
                </button>
              </div>
            </form>
          )}

          {/* ========================================================================= */}
          {/* 3. REPORTER LOGIN FORM (TEMPORARILY INACTIVE) */}
          {/* ========================================================================= */}
          {authMode === 'reporter' && (
            <form onSubmit={handleReporterSubmit} className="space-y-4">
              <div className="bg-emerald-50/90 border border-emerald-200 rounded-2xl p-3.5 flex items-start gap-2.5 text-xs text-emerald-900">
                <Newspaper className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <div className="flex items-center gap-2">
                    <p className="font-bold">Campus Reporter Portal</p>
                    <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border border-amber-300">
                      Feature Temporarily Inactive
                    </span>
                  </div>
                  <p className="text-emerald-800 text-[11px] mt-0.5">
                    The campus journalist desk allows accredited student writers to submit campus news and admission bulletins.
                  </p>
                </div>
              </div>

              {/* Exact Error Callout with Noticeable Left/Right Wobble Shake Animation */}
              {reporterError && (
                <div
                  key={reporterShakeKey}
                  className="bg-rose-50 border border-rose-200 rounded-2xl p-3.5 flex items-start gap-2.5 text-xs text-rose-800 animate-wobble-shake shadow-sm"
                >
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div className="font-bold leading-relaxed">{reporterError}</div>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Reporter Access Key / ID <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    id="input-reporter-id"
                    type="text"
                    required
                    placeholder="e.g. REP-UNILORIN-2026"
                    value={reporterId}
                    onChange={(e) => {
                      setReporterId(e.target.value);
                      setReporterError(null);
                    }}
                    className="w-full pl-9 pr-3 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Reporter Security PIN <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    id="input-reporter-pin"
                    type="password"
                    required
                    placeholder="Enter security PIN..."
                    value={reporterPassword}
                    onChange={(e) => {
                      setReporterPassword(e.target.value);
                      setReporterError(null);
                    }}
                    className="w-full pl-9 pr-3 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  id="btn-submit-reporter-auth"
                  type="submit"
                  disabled={isReporterSubmitting}
                  className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 active:scale-98 disabled:bg-emerald-400 text-white text-xs sm:text-sm font-bold rounded-xl transition-all shadow-md shadow-emerald-700/25 flex items-center justify-center gap-2 cursor-pointer touch-manipulation"
                >
                  {isReporterSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Checking Credentials...</span>
                    </>
                  ) : (
                    <>
                      <LogIn className="w-4 h-4" />
                      <span>Login as Reporter</span>
                    </>
                  )}
                </button>
              </div>

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => setAuthMode('student')}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
                >
                  ← Return to Student Sign-Up
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Google Authentication Dialog Modal (Handles OAuth & Sandbox Preview Fallback) */}
        {showGoogleModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
            <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-slate-200 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Sign in with Google</h3>
                  <p className="text-[11px] text-slate-500">Continue to Gifted Educational Portal</p>
                </div>
              </div>

              <div className="space-y-3 pt-1">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Google Account Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Ibrahim Farouq"
                    value={googleNameInput}
                    onChange={(e) => setGoogleNameInput(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Gmail Address
                  </label>
                  <input
                    type="email"
                    placeholder="e.g. candidate@gmail.com"
                    value={googleEmailInput}
                    onChange={(e) => setGoogleEmailInput(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowGoogleModal(false)}
                  className="flex-1 py-2.5 px-3 border border-slate-300 text-slate-700 text-xs font-semibold rounded-xl hover:bg-slate-50 transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const email = googleEmailInput.trim() || 'student@gmail.com';
                    const name = googleNameInput.trim() || 'Google Candidate';
                    setShowGoogleModal(false);
                    completeGoogleSignIn({ email, name });
                  }}
                  className="flex-1 py-2.5 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-blue-600/25 cursor-pointer"
                >
                  Continue
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
