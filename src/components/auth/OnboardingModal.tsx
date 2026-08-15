import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  Camera,
  Upload,
  MapPin,
  FileText,
  Check,
  UserPlus,
  Users2,
  Bell,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { User, Community } from '../../types';

interface OnboardingModalProps {
  isOpen: boolean;
  onFinish: () => void;
}

const AVAILABLE_INTERESTS = [
  'Technology & Coding',
  'AI & Machine Learning',
  'UNILORIN Campus Hub',
  'UI/UX Design',
  'Photography & Media',
  'Startups & Business',
  'Music & Audio',
  'Creative Writing',
  'Gaming & Esports',
  'Science & Innovation',
  'Fitness & Health',
  'Digital Art',
];

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ isOpen, onFinish }) => {
  const { user, updateUser, completeOnboarding } = useAuth();
  const [step, setStep] = useState<number>(1);

  // Step 1: Avatar & Bio
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [location, setLocation] = useState(user?.location || '');

  // Step 2: Interests
  const [selectedInterests, setSelectedInterests] = useState<string[]>(['Technology & Coding', 'UNILORIN Campus Hub']);

  // Step 3: Suggested creators
  const [suggestedUsers, setSuggestedUsers] = useState<User[]>([]);
  const [followedUserIds, setFollowedUserIds] = useState<Set<string>>(new Set());

  // Step 4: Suggested communities
  const [communities, setCommunities] = useState<Community[]>([]);
  const [joinedCommunityIds, setJoinedCommunityIds] = useState<Set<string>>(new Set());

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) {
      setAvatar(user.avatar);
      setBio(user.bio || '');
      setLocation(user.location || '');
    }

    const loadSuggestions = async () => {
      try {
        const uRes = await api.searchUsers('');
        setSuggestedUsers(uRes.users.filter((u) => u.id !== user?.id).slice(0, 4));

        const cRes = await api.getCommunities();
        setCommunities(cRes.communities.slice(0, 3));
      } catch {}
    };

    loadSuggestions();
  }, [user]);

  if (!isOpen || !user) return null;

  const handleAvatarFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleInterest = (item: string) => {
    setSelectedInterests((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const toggleFollowUser = async (targetUser: User) => {
    try {
      await api.followUser(targetUser.id);
      setFollowedUserIds((prev) => new Set(prev).add(targetUser.id));
    } catch {}
  };

  const toggleJoinCommunity = async (comm: Community) => {
    try {
      await api.joinCommunity(comm.id);
      setJoinedCommunityIds((prev) => {
        const next = new Set(prev);
        if (next.has(comm.id)) next.delete(comm.id);
        else next.add(comm.id);
        return next;
      });
    } catch {}
  };

  const handleNextStep = async () => {
    if (step === 1) {
      await updateUser({ avatar, bio, location });
      setStep(2);
    } else if (step === 2) {
      await updateUser({ interests: selectedInterests });
      setStep(3);
    } else if (step === 3) {
      setStep(4);
    } else if (step === 4) {
      // Trigger celebration
      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch {}

      completeOnboarding();
      onFinish();
    }
  };

  return (
    <div
      id="onboarding-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-xl bg-[#0F172A] border border-indigo-500/30 rounded-2xl shadow-2xl p-6 sm:p-8 text-white relative overflow-hidden my-6"
      >
        {/* Progress bar */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <span className="text-sm font-bold text-slate-200">Welcome to GIFTED</span>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-800 text-blue-300">
            Step {step} of 4
          </span>
        </div>

        <div className="h-1.5 w-full bg-slate-800 rounded-full mb-6 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-300"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>

        {/* ================= STEP 1: AVATAR & BIO ================= */}
        {step === 1 && (
          <div className="flex flex-col gap-5 animate-in fade-in">
            <div>
              <h2 className="text-xl font-bold text-white">Let's set up your profile</h2>
              <p className="text-xs text-slate-300 mt-1">
                Upload your real photo from your device gallery and share a brief bio.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-xl bg-slate-900/80 border border-slate-800">
              <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-blue-500 shadow-md shrink-0 bg-slate-800 flex items-center justify-center group">
                <img
                  src={avatar || user.avatar}
                  alt={user.name}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-xs text-white transition-opacity"
                >
                  <Camera className="w-5 h-5 mb-1" />
                  <span>Change</span>
                </button>
              </div>

              <div className="flex flex-col gap-2 w-full">
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handleAvatarFile}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-xs font-semibold rounded-xl text-white flex items-center justify-center gap-2 transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Choose Photo from Device</span>
                </button>
                <span className="text-[11px] text-slate-400 text-center sm:text-left">
                  Supports JPG, PNG, WEBP (Max 5MB)
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-blue-400" />
                <span>Bio / What describes you?</span>
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Passionate creator, student, tech innovator..."
                maxLength={180}
                rows={2}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500 resize-none"
              />
              <span className="text-[10px] text-slate-400 text-right block">{bio.length}/180</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                <span>Location</span>
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Ilorin, Lagos, London, San Francisco"
                className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>
        )}

        {/* ================= STEP 2: INTERESTS ================= */}
        {step === 2 && (
          <div className="flex flex-col gap-4 animate-in fade-in">
            <div>
              <h2 className="text-xl font-bold text-white">What are you interested in?</h2>
              <p className="text-xs text-slate-300 mt-1">
                Select topics to personalize your feed and discover relevant conversations.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-64 overflow-y-auto p-1">
              {AVAILABLE_INTERESTS.map((interest) => {
                const isSelected = selectedInterests.includes(interest);
                return (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => toggleInterest(interest)}
                    className={`p-3 rounded-xl text-left text-xs font-medium border transition-all flex items-center justify-between gap-2 ${
                      isSelected
                        ? 'bg-blue-600/30 border-blue-500 text-blue-200 shadow-xs'
                        : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span>{interest}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-blue-400 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= STEP 3: CREATORS & CONNECTIONS ================= */}
        {step === 3 && (
          <div className="flex flex-col gap-4 animate-in fade-in">
            <div>
              <h2 className="text-xl font-bold text-white">Follow people you might like</h2>
              <p className="text-xs text-slate-300 mt-1">
                Connect with active creators and friends on Gifted.
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              {suggestedUsers.map((u) => {
                const isFollowed = followedUserIds.has(u.id);
                return (
                  <div
                    key={u.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-900/80 border border-slate-800"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={u.avatar}
                        alt={u.name}
                        className="w-10 h-10 rounded-full object-cover border border-slate-700"
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <p className="text-xs font-bold text-white">{u.name}</p>
                        <p className="text-[11px] text-slate-400">@{u.username}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => toggleFollowUser(u)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                        isFollowed
                          ? 'bg-slate-800 text-slate-300'
                          : 'bg-blue-600 hover:bg-blue-500 text-white'
                      }`}
                    >
                      {isFollowed ? 'Following' : 'Follow'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= STEP 4: COMMUNITIES ================= */}
        {step === 4 && (
          <div className="flex flex-col gap-4 animate-in fade-in">
            <div>
              <h2 className="text-xl font-bold text-white">Join your first communities</h2>
              <p className="text-xs text-slate-300 mt-1">
                Discover active hubs like UNILORIN and Tech Innovators.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {communities.map((c) => {
                const isJoined = joinedCommunityIds.has(c.id);
                return (
                  <div
                    key={c.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-900/80 border border-slate-800"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={c.avatar}
                        alt={c.name}
                        className="w-10 h-10 rounded-xl object-cover border border-slate-700"
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <p className="text-xs font-bold text-white">{c.name}</p>
                        <p className="text-[11px] text-slate-400 line-clamp-1">{c.description}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => toggleJoinCommunity(c)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                        isJoined
                          ? 'bg-slate-800 text-slate-300'
                          : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                      }`}
                    >
                      {isJoined ? 'Joined' : 'Join'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Action button */}
        <div className="mt-8 pt-4 border-t border-slate-800 flex items-center justify-between">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="text-xs text-slate-400 hover:text-white px-3 py-2"
            >
              Back
            </button>
          ) : (
            <div />
          )}

          <button
            type="button"
            onClick={handleNextStep}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold text-xs sm:text-sm shadow-md flex items-center gap-2 active:scale-98 transition-all"
          >
            <span>{step === 4 ? 'Enter GIFTED Feed 🚀' : 'Continue'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};
