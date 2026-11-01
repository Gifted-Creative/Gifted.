import React, { useState, useRef } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { useToast } from '../../context/ToastContext';
import { optimizeAvatarImage } from '../../lib/imageOptimizer';
import {
  GraduationCap,
  Sparkles,
  User,
  Mail,
  Phone,
  BookOpen,
  Award,
  CheckCircle,
  X,
  ArrowRight,
  Upload,
  Camera,
  Star,
  Check
} from 'lucide-react';

interface InitialSignupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
];

// Student reviews and testimonials scrolling smoothly in animated background
const BACKGROUND_COMMENTS_STREAM_1 = [
  {
    name: 'Fatima Aliyu',
    institution: 'UNILORIN • 100L Medicine',
    score: 'UTME: 298',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    comment: 'Thanks to Gifted Consults, I cleared my Post-UTME screening and gained admission to Medicine & Surgery at UNILORIN on first batch!',
    rating: 5,
  },
  {
    name: 'Emmanuel Okafor',
    institution: 'UNILAG • 2026 Aspirant',
    score: 'Target: Mechanical Eng.',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    comment: 'Their departmental syllabus analysis and cut-off mark projections gave me a clear roadmap for my preparation.',
    rating: 5,
  },
  {
    name: 'Chidinma Eze',
    institution: 'OAU • Nursing Science',
    score: 'Aggregate: 78.4%',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    comment: "The O'Level portal upload verification service was fast and flawless. Truly the most reliable education team in Nigeria.",
    rating: 5,
  },
  {
    name: 'Tunde Bakare',
    institution: 'University of Ibadan • Law',
    score: 'UTME: 304',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    comment: 'I recommend Gifted Educational Consultants to every candidate who wants genuine, no-nonsense admission updates.',
    rating: 5,
  },
  {
    name: 'Zainab Mohammed',
    institution: 'ABU Zaria • Pharmacy',
    score: 'Merit List 2025/2026',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    comment: 'The student community forum is amazing. I met peers preparing for the same course and we studied together.',
    rating: 5,
  },
];

const BACKGROUND_COMMENTS_STREAM_2 = [
  {
    name: 'David Adeleke',
    institution: 'FUTA • Computer Science',
    score: 'UTME: 289',
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
    comment: 'Past questions, CBT mocks, and the WhatsApp group guidance kept me focused through all stages of admission.',
    rating: 5,
  },
  {
    name: 'Amina Bello',
    institution: 'UNILORIN • Accounting',
    score: '100L Undergraduate',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    comment: 'The Admin Desk answered all my questions regarding JAMB CAPS regularization. 100% verified and authentic!',
    rating: 5,
  },
  {
    name: 'Ibrahim Farouq',
    institution: 'Kwara State • Aspirant',
    score: 'Target: Civil Eng.',
    avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
    comment: 'The blog posts and screening breakdowns are so detailed. You never have to worry about missing an important deadline.',
    rating: 5,
  },
  {
    name: 'Khadijat Sanni',
    institution: 'LASU • Microbiology',
    score: 'Screening: 82.5',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    comment: 'Best educational portal in Nigeria! The reply and mention features make discussions super interactive.',
    rating: 5,
  },
  {
    name: 'Samuel Okonkwo',
    institution: 'UNN • Medical Lab',
    score: 'UTME: 282',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    comment: 'Gifted is the real deal. Prompt notifications, accurate cut-offs, and very supportive mentors.',
    rating: 5,
  },
];

export const InitialSignupModal: React.FC<InitialSignupModalProps> = ({ isOpen, onClose }) => {
  const { registerStudent, setHasUserSignedUp } = useAdmin();
  const { showToast } = useToast();

  // All fields are strictly unedited and empty by default (no pre-filled texts, just placeholders)
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [accountType, setAccountType] = useState<'aspirant' | 'undergraduate'>('aspirant');
  const [institution, setInstitution] = useState('');
  const [course, setCourse] = useState('');
  const [jambScore, setJambScore] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(PRESET_AVATARS[0]);
  const [customAvatarPreview, setCustomAvatarPreview] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Handle uploading photo from phone / computer storage
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      showToast('Image size should be less than 10MB.', 'error');
      return;
    }

    try {
      showToast('Processing photo...', 'info');
      const optimizedUrl = await optimizeAvatarImage(file, 240, 0.82);
      setCustomAvatarPreview(optimizedUrl);
      setSelectedAvatar(optimizedUrl);
      showToast('Photo uploaded successfully from your device!');
    } catch (err) {
      console.warn('Modal avatar optimization error:', err);
      showToast('Failed to load image file. Please try another.', 'error');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      showToast('Please enter your full name.', 'error');
      return;
    }

    const registered = registerStudent({
      fullName: fullName.trim(),
      email: email.trim() || `candidate_${Date.now()}@gifted.ng`,
      phone: phone.trim() || '',
      accountType,
      status: accountType === 'undergraduate' ? 'undergraduate' : 'aspirant',
      targetInstitution: accountType === 'aspirant' ? (institution.trim() || 'Nigerian University') : undefined,
      institution: accountType === 'undergraduate' ? (institution.trim() || 'University') : undefined,
      targetCourse: course.trim() || 'Undergraduate Course',
      course: course.trim() || 'Undergraduate Course',
      jambScore: jambScore.trim() || '',
      avatar: selectedAvatar,
    });

    showToast(`Welcome, ${registered.fullName}! Your student identity is ready.`, 'info');
    onClose();
  };

  return (
    <div
      id="initial-signup-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-hidden"
    >
      {/* ========================================================================= */}
      {/* BEAUTIFUL VIBRANT BACKGROUND WITH GIFTED BRANDING & SCROLLING STUDENT REVIEWS */}
      {/* ========================================================================= */}
      <div className="absolute inset-0 bg-slate-950/90 overflow-hidden select-none pointer-events-none">
        {/* Ambient Gradient Glows */}
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 right-10 w-[300px] h-[300px] bg-amber-500/10 rounded-full blur-2xl" />

        {/* Gifted Big Brand Header & Descriptions in Background */}
        <div className="absolute top-6 left-0 right-0 text-center px-4 z-0 opacity-85">
          <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-extrabold uppercase tracking-widest mb-2">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span>Nigeria&apos;s #1 University Admission Guidance Hub</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white font-heading tracking-tight drop-shadow-md">
            Gifted Educational Consultants
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto mt-1 font-medium leading-relaxed">
            Empowering 100,000+ Nigerian Aspirants &amp; Undergraduates • UNILORIN • UNILAG • OAU • UI • ABU • FUTA
          </p>

          {/* Top Stat Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
            <span className="bg-slate-800/80 border border-slate-700 text-slate-300 text-[11px] font-semibold px-3 py-1 rounded-full">
              🎯 98.4% Admission Rate
            </span>
            <span className="bg-slate-800/80 border border-slate-700 text-slate-300 text-[11px] font-semibold px-3 py-1 rounded-full">
              ⚡ 2026/2027 Cut-Off Guides
            </span>
            <span className="bg-slate-800/80 border border-slate-700 text-slate-300 text-[11px] font-semibold px-3 py-1 rounded-full">
              📚 Post-UTME Past Questions
            </span>
          </div>
        </div>

        {/* Scrolling Student Comments Streams (Left and Right columns) */}
        <div className="absolute inset-0 pt-28 pb-10 px-4 flex justify-between gap-6 opacity-35 sm:opacity-45">
          {/* Column 1: Scrolling Up */}
          <div className="hidden md:flex flex-col w-72 lg:w-80 overflow-hidden">
            <div className="flex flex-col gap-3 animate-scroll-up-slow">
              {[...BACKGROUND_COMMENTS_STREAM_1, ...BACKGROUND_COMMENTS_STREAM_1].map((item, idx) => (
                <div
                  key={`col1-${idx}`}
                  className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 shadow-xl text-left"
                >
                  <div className="flex items-center gap-2.5 mb-2">
                    <img
                      src={item.avatar}
                      alt={item.name}
                      className="w-7 h-7 rounded-full object-cover border border-blue-400/40"
                    />
                    <div className="min-w-0 flex-1">
                      <h5 className="text-xs font-bold text-white truncate">{item.name}</h5>
                      <span className="text-[10px] text-blue-300 block truncate">{item.institution}</span>
                    </div>
                    <div className="flex text-amber-400">
                      {[...Array(item.rating)].map((_, i) => (
                        <Star key={i} className="w-2.5 h-2.5 fill-amber-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed italic">
                    &ldquo;{item.comment}&rdquo;
                  </p>
                  <div className="mt-2 pt-1 border-t border-slate-800/80 flex items-center justify-between text-[9px] text-slate-400 font-semibold">
                    <span>{item.score}</span>
                    <span className="text-emerald-400 font-bold">✓ Verified Student</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Column 2: Scrolling Up (Faster) */}
          <div className="hidden md:flex flex-col w-72 lg:w-80 overflow-hidden">
            <div className="flex flex-col gap-3 animate-scroll-up-fast">
              {[...BACKGROUND_COMMENTS_STREAM_2, ...BACKGROUND_COMMENTS_STREAM_2].map((item, idx) => (
                <div
                  key={`col2-${idx}`}
                  className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 shadow-xl text-left"
                >
                  <div className="flex items-center gap-2.5 mb-2">
                    <img
                      src={item.avatar}
                      alt={item.name}
                      className="w-7 h-7 rounded-full object-cover border border-blue-400/40"
                    />
                    <div className="min-w-0 flex-1">
                      <h5 className="text-xs font-bold text-white truncate">{item.name}</h5>
                      <span className="text-[10px] text-blue-300 block truncate">{item.institution}</span>
                    </div>
                    <div className="flex text-amber-400">
                      {[...Array(item.rating)].map((_, i) => (
                        <Star key={i} className="w-2.5 h-2.5 fill-amber-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed italic">
                    &ldquo;{item.comment}&rdquo;
                  </p>
                  <div className="mt-2 pt-1 border-t border-slate-800/80 flex items-center justify-between text-[9px] text-slate-400 font-semibold">
                    <span>{item.score}</span>
                    <span className="text-blue-400 font-bold">✓ Active Aspirant</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Soft blur overlay layer ensuring background is beautifully visible yet softly blurred */}
        <div className="absolute inset-0 backdrop-blur-md bg-slate-950/60" />
      </div>

      {/* ========================================================================= */}
      {/* FOREGROUND SIGNUP MODAL CARD */}
      {/* ========================================================================= */}
      <div
        id="initial-signup-modal"
        className="relative z-10 bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200/90 overflow-hidden animate-in zoom-in-95 duration-200"
      >
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-950 text-white p-5 sm:p-6 relative">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-blue-600/30 border border-blue-400/30 flex items-center justify-center text-blue-300 shrink-0">
              <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-widest bg-blue-500/25 text-blue-300 px-2 py-0.5 rounded-full border border-blue-400/20">
                  Student Identity Portal
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold font-heading text-white mt-0.5">
                Join Gifted Education Community
              </h3>
            </div>
          </div>
          <p className="text-xs text-blue-200 mt-2 leading-relaxed">
            Create your profile to reply to comments, tag peers with <span className="font-bold text-white">@mention</span>, like guides, and get real-time notifications.
          </p>
        </div>

        {/* Modal Body Form */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Status / Account Type Selector */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              Select Your Status
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setAccountType('aspirant')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 border ${
                  accountType === 'aspirant'
                    ? 'bg-blue-50 border-blue-600 text-blue-700 shadow-xs'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>2026/2027 Aspirant</span>
              </button>
              <button
                type="button"
                onClick={() => setAccountType('undergraduate')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 border ${
                  accountType === 'undergraduate'
                    ? 'bg-blue-50 border-blue-600 text-blue-700 shadow-xs'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Award className="w-3.5 h-3.5" />
                <span>Undergraduate</span>
              </button>
            </div>
          </div>

          {/* Full Name */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                required
                placeholder="e.g. Ibrahim Farouq"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
              />
            </div>
          </div>

          {/* Email & WhatsApp Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="email"
                  placeholder="e.g. candidate@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                WhatsApp Phone
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="tel"
                  placeholder="e.g. 08134625695"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Target Institution & Course */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                {accountType === 'aspirant' ? 'Target Institution' : 'Current Institution'}
              </label>
              <input
                type="text"
                placeholder={
                  accountType === 'aspirant'
                    ? 'e.g. University of Ilorin (UNILORIN)'
                    : 'e.g. University of Lagos (UNILAG)'
                }
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                className="w-full px-3 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                Course / Major
              </label>
              <input
                type="text"
                placeholder="e.g. Medicine & Surgery, Law, Nursing"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="w-full px-3 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
              />
            </div>
          </div>

          {/* JAMB Score (optional) */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
              UTME Score / Aggregate (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. 285 or 76.5%"
              value={jambScore}
              onChange={(e) => setJambScore(e.target.value)}
              className="w-full px-3 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Avatar Choice & Phone/File Upload */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between">
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                Profile Photo / Avatar
              </label>
              <span className="text-[10px] text-blue-600 font-semibold">
                Choose preset or upload yours
              </span>
            </div>

            {/* Hidden native file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
            />

            <div className="flex items-center gap-2.5 overflow-x-auto pb-1.5 pt-0.5">
              {/* Upload Button */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={`relative shrink-0 flex flex-col items-center justify-center w-11 h-11 rounded-full border-2 border-dashed transition-all ${
                  customAvatarPreview
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-slate-300 bg-slate-50 text-slate-600 hover:border-blue-500 hover:bg-blue-50/50'
                }`}
                title="Upload photo from phone or computer"
              >
                {customAvatarPreview ? (
                  <img
                    src={customAvatarPreview}
                    alt="Custom Upload"
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <Camera className="w-4 h-4" />
                )}
                {customAvatarPreview && (
                  <div className="absolute -bottom-1 -right-1 bg-blue-600 text-white rounded-full p-0.5">
                    <Check className="w-3 h-3" />
                  </div>
                )}
              </button>

              {/* Upload label button for quick clarity */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="shrink-0 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[11px] font-semibold text-slate-700 flex items-center gap-1 transition-colors"
              >
                <Upload className="w-3 h-3 text-blue-600" />
                <span>Upload Photo</span>
              </button>

              <div className="h-6 w-px bg-slate-200 shrink-0 mx-0.5" />

              {/* Preset Avatars */}
              {PRESET_AVATARS.map((img, idx) => {
                const isSelected = selectedAvatar === img && !customAvatarPreview;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setSelectedAvatar(img);
                      setCustomAvatarPreview(null);
                    }}
                    className={`relative shrink-0 rounded-full p-0.5 border-2 transition-all ${
                      isSelected
                        ? 'border-blue-600 scale-110 shadow-md'
                        : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="Preset Avatar" className="w-10 h-10 rounded-full object-cover" />
                    {isSelected && (
                      <div className="absolute -bottom-1 -right-1 bg-blue-600 text-white rounded-full p-0.5">
                        <CheckCircle className="w-3 h-3" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Submit Actions */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-blue-600/25 flex items-center justify-center gap-2"
            >
              <span>Complete Profile &amp; Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
