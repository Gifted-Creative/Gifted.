import React from 'react';
import { motion } from 'motion/react';
import {
  Sparkles,
  Users,
  MessageSquare,
  Shield,
  Zap,
  Flame,
  Globe2,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { Logo } from '../common/Logo';
import { useAuth } from '../../context/AuthContext';

interface LandingPageProps {
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onExploreGuest: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onOpenAuth,
  onExploreGuest,
}) => {
  const { switchUser } = useAuth();

  const features = [
    {
      icon: Zap,
      title: 'Real-Time Bi-Directional Chat',
      desc: 'Instant messaging with typing indicators, emoji reactions, and live delivery without refreshing.',
      gradient: 'from-blue-500 to-cyan-500',
    },
    {
      icon: Flame,
      title: 'Dynamic Feed & Ephemeral Stories',
      desc: 'Infinite-scrolling social feeds, interactive polls, 24-hour stories, and animated reaction bars.',
      gradient: 'from-purple-500 to-pink-500',
    },
    {
      icon: Users,
      title: 'Vibrant Hubs & Communities',
      desc: 'Join student hubs like UNILORIN, Tech Innovators, Design circles, and build custom spaces.',
      gradient: 'from-indigo-500 to-blue-500',
    },
    {
      icon: Shield,
      title: 'Privacy & Independent Accounts',
      desc: 'Complete control over who can message, follow, or view your posts with secure sessions.',
      gradient: 'from-emerald-500 to-teal-500',
    },
  ];

  return (
    <div className="min-h-screen bg-[#070C18] text-slate-100 flex flex-col selection:bg-blue-600/40">
      {/* Top Bar */}
      <header className="w-full border-b border-slate-800/80 bg-[#0B1120]/80 backdrop-blur-md sticky top-0 z-30 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <Logo size="lg" />
        <div className="flex items-center gap-2.5 sm:gap-4">
          <button
            onClick={() => onOpenAuth('login')}
            className="px-4 py-2 text-xs sm:text-sm font-semibold text-slate-200 hover:text-white hover:bg-slate-800/80 rounded-xl transition-all"
          >
            Log In
          </button>
          <button
            onClick={() => onOpenAuth('signup')}
            className="px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-md shadow-blue-900/30 transition-all active:scale-95"
          >
            Create Account
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-12 sm:py-20 relative overflow-hidden">
        {/* Ambient background glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-blue-600/20 via-indigo-600/20 to-purple-600/20 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-4xl mx-auto text-center flex flex-col items-center gap-6 relative z-10">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900/90 border border-blue-500/40 text-blue-300 text-xs font-semibold shadow-inner"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span>The Modern Social Network for Creators & Visionaries</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white font-sans leading-[1.1]"
          >
            Connect. Share. Discover.{' '}
            <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
              Be Gifted.
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-base sm:text-lg text-slate-300 max-w-2xl font-normal leading-relaxed"
          >
            A vibrant, real-time social platform engineered with infinite feeds, live instant messaging, 24-hour stories, community hubs, and interactive polls.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center gap-3.5 w-full sm:w-auto pt-2"
          >
            <button
              id="landing-create-account-btn"
              onClick={() => onOpenAuth('signup')}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-xl shadow-blue-900/30 active:scale-98 transition-all cursor-pointer"
            >
              <span>Get Started Free</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              id="landing-explore-feed-btn"
              onClick={onExploreGuest}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-slate-200 hover:text-white font-semibold text-sm sm:text-base transition-all flex items-center justify-center gap-2"
            >
              <Globe2 className="w-4 h-4 text-blue-400" />
              <span>Explore Public Feed</span>
            </button>
          </motion.div>

          {/* Quick Multi-User Test Accounts Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="mt-6 p-4 rounded-2xl bg-slate-900/70 border border-slate-800 max-w-xl w-full text-left"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-blue-400" />
                <span>Instant Multi-User Test Accounts:</span>
              </span>
              <span className="text-[11px] text-slate-400">One-click sign in</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                onClick={() => switchUser('musa')}
                className="flex items-center gap-2 p-2 rounded-xl bg-slate-800/80 hover:bg-blue-950/60 border border-slate-700 hover:border-blue-500/40 text-left transition-all group"
              >
                <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-xs">
                  M
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white group-hover:text-blue-300 truncate">User A: Musa</p>
                  <p className="text-[10px] text-slate-400">@musa</p>
                </div>
              </button>

              <button
                onClick={() => switchUser('zara')}
                className="flex items-center gap-2 p-2 rounded-xl bg-slate-800/80 hover:bg-purple-950/60 border border-slate-700 hover:border-purple-500/40 text-left transition-all group"
              >
                <div className="w-7 h-7 rounded-full bg-purple-600 flex items-center justify-center text-white font-bold text-xs">
                  Z
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white group-hover:text-purple-300 truncate">User B: Zara</p>
                  <p className="text-[10px] text-slate-400">@zara</p>
                </div>
              </button>

              <button
                onClick={() => switchUser('sophia')}
                className="flex items-center gap-2 p-2 rounded-xl bg-slate-800/80 hover:bg-amber-950/60 border border-slate-700 hover:border-amber-500/40 text-left transition-all group"
              >
                <div className="w-7 h-7 rounded-full bg-amber-600 flex items-center justify-center text-white font-bold text-xs">
                  S
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white group-hover:text-amber-300 truncate">Admin: Sophia</p>
                  <p className="text-[10px] text-slate-400">@sophia</p>
                </div>
              </button>
            </div>
          </motion.div>
        </div>

        {/* Feature Grid */}
        <section className="max-w-6xl mx-auto mt-20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <div
                key={i}
                className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700 flex flex-col gap-3 transition-all group"
              >
                <div
                  className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${f.gradient} flex items-center justify-center text-white shadow-md`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-blue-300 transition-colors">
                  {f.title}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-6 px-4 text-center text-xs text-slate-400">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <Logo size="sm" />
          <p>© 2026 GIFTED Social Platform. Real-Time Connected Experience.</p>
        </div>
      </footer>
    </div>
  );
};
