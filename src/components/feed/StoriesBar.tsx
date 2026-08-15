import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, X, Heart, MessageCircle, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { Story, User } from '../../types';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { soundManager } from '../../lib/audio';

interface StoriesBarProps {
  onOpenDirectChat?: (user: User) => void;
}

export const StoriesBar: React.FC<StoriesBarProps> = ({ onOpenDirectChat }) => {
  const { user, openAuthModal } = useAuth();
  const [stories, setStories] = useState<Story[]>([]);
  const [activeStoryIndex, setActiveStoryIndex] = useState<number | null>(null);

  // New Story Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [mediaUrl, setMediaUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [creating, setCreating] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const loadStories = async () => {
      try {
        const res = await api.getStories();
        setStories(res.stories);
      } catch {}
    };
    loadStories();
  }, [user]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setMediaUrl(reader.result as string);
        setShowCreateModal(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePublishStory = async () => {
    if (!mediaUrl) return;
    setCreating(true);
    try {
      const newStory = await api.createStory({
        mediaUrl,
        caption: caption.trim() || undefined,
      });
      setStories((prev) => [newStory, ...prev]);
      setShowCreateModal(false);
      setMediaUrl('');
      setCaption('');
      soundManager.playReactionSound();
    } catch {}
    finally {
      setCreating(false);
    }
  };

  const activeStory = activeStoryIndex !== null ? stories[activeStoryIndex] : null;

  return (
    <div className="w-full overflow-hidden mb-4">
      <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
        {/* Create Story card */}
        <div
          onClick={() => {
            if (!user) {
              openAuthModal('signup');
              return;
            }
            fileInputRef.current?.click();
          }}
          className="w-24 h-36 sm:w-28 sm:h-40 rounded-2xl bg-slate-900 border border-slate-800 hover:border-blue-500/50 transition-all flex flex-col items-center justify-between p-2 cursor-pointer shrink-0 relative overflow-hidden group shadow-sm"
        >
          <input
            type="file"
            ref={fileInputRef}
            accept="image/*,video/*"
            onChange={handleFileUpload}
            className="hidden"
          />
          {user ? (
            <img
              src={user.avatar}
              alt="My Story"
              className="w-full h-20 object-cover rounded-xl opacity-75 group-hover:opacity-100 transition-opacity"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-full h-20 rounded-xl bg-slate-800 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-slate-500" />
            </div>
          )}

          <div className="w-7 h-7 rounded-full bg-blue-600 group-hover:bg-blue-500 text-white flex items-center justify-center -mt-6 border-2 border-slate-900 shadow-md">
            <Plus className="w-4 h-4" />
          </div>

          <span className="text-[11px] font-semibold text-slate-200 group-hover:text-blue-300">
            Create Story
          </span>
        </div>

        {/* Existing Stories */}
        {stories.map((story, idx) => (
          <div
            key={story.id}
            onClick={() => setActiveStoryIndex(idx)}
            className="w-24 h-36 sm:w-28 sm:h-40 rounded-2xl relative overflow-hidden cursor-pointer shrink-0 group border border-slate-800 shadow-sm transition-transform active:scale-95"
          >
            {/* Story media snapshot */}
            <img
              src={story.mediaUrl}
              alt={story.author.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              referrerPolicy="no-referrer"
            />
            {/* Dark gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/80" />

            {/* Author Avatar with vibrant ring */}
            <div className="absolute top-2 left-2 w-8 h-8 rounded-full p-[1.5px] bg-gradient-to-tr from-blue-500 via-indigo-500 to-purple-500 shadow-md">
              <img
                src={story.author.avatar}
                alt={story.author.name}
                className="w-full h-full rounded-full object-cover border border-slate-900"
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Author Name */}
            <span className="absolute bottom-2 left-2 right-2 text-[11px] font-semibold text-white truncate shadow-xs">
              {story.author.firstName || story.author.name}
            </span>
          </div>
        ))}
      </div>

      {/* ================= CREATE STORY MODAL ================= */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-sm bg-[#0F172A] border border-slate-700 rounded-2xl p-5 shadow-2xl text-white">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-200">New 24-Hour Story</span>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="h-64 rounded-xl overflow-hidden bg-black mb-3 flex items-center justify-center border border-slate-800">
              <img src={mediaUrl} alt="Story preview" className="w-full h-full object-contain" />
            </div>

            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Add a story caption..."
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 mb-3"
            />

            <button
              onClick={handlePublishStory}
              disabled={creating}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 text-white font-semibold text-xs shadow-md transition-all disabled:opacity-50"
            >
              {creating ? 'Publishing...' : 'Share to Story'}
            </button>
          </div>
        </div>
      )}

      {/* ================= FULLSCREEN STORY VIEWER ================= */}
      <AnimatePresence>
        {activeStory && (
          <StoryViewerModal
            story={activeStory}
            onClose={() => setActiveStoryIndex(null)}
            onNext={() => {
              if (activeStoryIndex !== null && activeStoryIndex < stories.length - 1) {
                setActiveStoryIndex(activeStoryIndex + 1);
              } else {
                setActiveStoryIndex(null);
              }
            }}
            onPrev={() => {
              if (activeStoryIndex !== null && activeStoryIndex > 0) {
                setActiveStoryIndex(activeStoryIndex - 1);
              }
            }}
            onOpenDirectChat={onOpenDirectChat}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

const StoryViewerModal: React.FC<{
  story: Story;
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
  onOpenDirectChat?: (user: User) => void;
}> = ({ story, onClose, onNext, onPrev, onOpenDirectChat }) => {
  const [progress, setProgress] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    setProgress(0);
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          onNext();
          return 100;
        }
        return prev + 2;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [story, onNext]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-lg"
    >
      <div className="relative w-full max-w-sm h-[600px] bg-slate-950 rounded-3xl overflow-hidden border border-slate-800 shadow-2xl flex flex-col justify-between">
        {/* Top Progress bar */}
        <div className="absolute top-3 left-3 right-3 z-30 flex items-center gap-1">
          <div className="h-1 flex-1 bg-white/30 rounded-full overflow-hidden">
            <div className="h-full bg-white transition-all duration-100" style={{ width: `${progress}%` }} />
          </div>
        </div>

        {/* Top Header */}
        <div className="relative z-30 pt-6 px-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src={story.author.avatar}
              alt={story.author.name}
              className="w-9 h-9 rounded-full object-cover border border-white/50"
              referrerPolicy="no-referrer"
            />
            <div>
              <p className="text-xs font-bold text-white leading-none">{story.author.name}</p>
              <p className="text-[10px] text-white/75 mt-0.5">24h Story</p>
            </div>
          </div>

          <button onClick={onClose} className="p-1.5 rounded-full bg-black/40 text-white hover:bg-black/70">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Story Media Background */}
        <img
          src={story.mediaUrl}
          alt="Story content"
          className="absolute inset-0 w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/80 pointer-events-none" />

        {/* Navigation Touch Areas */}
        <div className="absolute inset-y-16 left-0 w-1/3 z-20 cursor-pointer" onClick={onPrev} />
        <div className="absolute inset-y-16 right-0 w-1/3 z-20 cursor-pointer" onClick={onNext} />

        {/* Bottom Interactive Bar */}
        <div className="relative z-30 p-4 flex flex-col gap-2">
          {story.caption && (
            <p className="text-xs text-white bg-black/40 backdrop-blur-xs p-2 rounded-xl">
              {story.caption}
            </p>
          )}

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder={`Reply to ${story.author.firstName}...`}
              className="flex-1 px-3 py-2 bg-white/20 backdrop-blur-md rounded-full text-xs text-white placeholder:text-white/60 border border-white/30 focus:outline-none"
            />
            <button
              onClick={() => {
                setIsLiked(!isLiked);
                soundManager.playReactionSound();
              }}
              className={`p-2.5 rounded-full backdrop-blur-md transition-colors ${
                isLiked ? 'bg-rose-600 text-white' : 'bg-white/20 text-white'
              }`}
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-white' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
