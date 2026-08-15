import React, { useState, useEffect, useRef } from 'react';
import {
  Users2,
  Plus,
  Search,
  Globe,
  Lock,
  Sparkles,
  ArrowRight,
  X,
  Camera,
  Check,
} from 'lucide-react';
import { Community, Post, User } from '../../types';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { PostCard } from '../feed/PostCard';
import { PostComposer } from '../feed/PostComposer';

interface CommunitiesViewProps {
  onSelectHashtag?: (tag: string) => void;
  onViewProfile?: (username: string) => void;
  onOpenDirectChat?: (user: User) => void;
}

export const CommunitiesView: React.FC<CommunitiesViewProps> = ({
  onSelectHashtag,
  onViewProfile,
  onOpenDirectChat,
}) => {
  const { user, openAuthModal } = useAuth();

  const [communities, setCommunities] = useState<Community[]>([]);
  const [activeCommunity, setActiveCommunity] = useState<Community | null>(null);
  const [communityPosts, setCommunityPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Create Community Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCommName, setNewCommName] = useState('');
  const [newCommCategory, setNewCommCategory] = useState('Campus');
  const [newCommDesc, setNewCommDesc] = useState('');
  const [newCommPrivacy, setNewCommPrivacy] = useState<'public' | 'private'>('public');
  const [newCommAvatar, setNewCommAvatar] = useState('');
  const [creating, setCreating] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadCommunities = async () => {
    setLoading(true);
    try {
      const res = await api.getCommunities();
      setCommunities(res.communities);
    } catch {}
    finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCommunities();
  }, [user]);

  const handleSelectCommunity = async (comm: Community) => {
    setActiveCommunity(comm);
    try {
      const res = await api.getCommunityPosts(comm.id);
      setCommunityPosts(res.posts);
    } catch {}
  };

  const handleToggleJoin = async (comm: Community) => {
    if (!user) {
      openAuthModal('signup');
      return;
    }
    try {
      const res = await api.joinCommunity(comm.id);
      setCommunities((prev) =>
        prev.map((c) =>
          c.id === comm.id
            ? {
                ...c,
                membersCount: res.isMember ? c.membersCount + 1 : Math.max(0, c.membersCount - 1),
                members: res.isMember
                  ? [...(c.members || []), user.id]
                  : (c.members || []).filter((id) => id !== user.id),
              }
            : c
        )
      );
      if (activeCommunity?.id === comm.id) {
        setActiveCommunity((prev) =>
          prev
            ? {
                ...prev,
                membersCount: res.isMember ? prev.membersCount + 1 : Math.max(0, prev.membersCount - 1),
                members: res.isMember
                  ? [...(prev.members || []), user.id]
                  : (prev.members || []).filter((id) => id !== user.id),
              }
            : null
        );
      }
    } catch {}
  };

  const handleCreateCommunity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommName.trim()) return;
    setCreating(true);
    try {
      const comm = await api.createCommunity({
        name: newCommName.trim(),
        description: newCommDesc.trim(),
        category: newCommCategory,
        privacy: newCommPrivacy,
        avatar: newCommAvatar || undefined,
      });
      setCommunities((prev) => [comm, ...prev]);
      setShowCreateModal(false);
      setNewCommName('');
      setNewCommDesc('');
      setNewCommAvatar('');
      setActiveCommunity(comm);
    } catch {}
    finally {
      setCreating(false);
    }
  };

  const handleAvatarFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setNewCommAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const filteredCommunities = communities.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-4 pb-20">
      {/* ================= IF VIEWING A SPECIFIC COMMUNITY ================= */}
      {activeCommunity ? (
        <div className="flex flex-col gap-4">
          <button
            onClick={() => setActiveCommunity(null)}
            className="self-start px-3 py-1.5 rounded-xl bg-slate-800 text-xs text-slate-300 hover:text-white flex items-center gap-1.5"
          >
            ← Back to all communities
          </button>

          {/* Community Header Banner */}
          <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
            <div className="h-32 sm:h-40 bg-gradient-to-r from-blue-900 via-indigo-900 to-purple-900 relative">
              {activeCommunity.banner && (
                <img
                  src={activeCommunity.banner}
                  alt={activeCommunity.name}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              )}
            </div>

            <div className="p-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 relative">
              <div className="flex items-end gap-3.5">
                <img
                  src={activeCommunity.avatar}
                  alt={activeCommunity.name}
                  className="w-20 h-20 rounded-2xl object-cover border-4 border-[#0F172A] shadow-lg bg-slate-800 shrink-0"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <h1 className="text-xl font-bold text-white">{activeCommunity.name}</h1>
                  <p className="text-xs text-slate-400">
                    {activeCommunity.category} • {activeCommunity.membersCount} members
                  </p>
                </div>
              </div>

              <button
                onClick={() => handleToggleJoin(activeCommunity)}
                className={`px-5 py-2 rounded-xl text-xs font-semibold shadow-md transition-all ${
                  user && activeCommunity.members?.includes(user.id)
                    ? 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 text-white'
                }`}
              >
                {user && activeCommunity.members?.includes(user.id) ? 'Joined' : 'Join Hub'}
              </button>
            </div>

            <div className="px-5 pb-5 text-xs text-slate-300 leading-relaxed">
              {activeCommunity.description}
            </div>
          </div>

          {/* Community Post Composer */}
          <PostComposer
            communityId={activeCommunity.id}
            onPostCreated={(p) => setCommunityPosts((prev) => [p, ...prev])}
          />

          {/* Community Posts */}
          <div className="flex flex-col gap-4">
            {communityPosts.length === 0 ? (
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 text-center text-slate-400 text-xs">
                No posts in this community yet. Be the first to share!
              </div>
            ) : (
              communityPosts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  onSelectHashtag={onSelectHashtag}
                  onViewProfile={onViewProfile}
                />
              ))
            )}
          </div>
        </div>
      ) : (
        /* ================= COMMUNITIES DIRECTORY ================= */
        <div className="flex flex-col gap-4">
          {/* Header & Create CTA */}
          <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Users2 className="w-5 h-5 text-blue-400" />
                <span>GIFTED Community Hubs</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Join student groups, developer networks, design circles, and creative clubs.
              </p>
            </div>

            <button
              onClick={() => {
                if (!user) openAuthModal('signup');
                else setShowCreateModal(true);
              }}
              className="w-full sm:w-auto px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 text-white text-xs font-semibold shadow-md flex items-center justify-center gap-1.5 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Create Hub</span>
            </button>
          </div>

          {/* Search bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search communities by name, topic, or category (e.g. UNILORIN, Tech)..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Communities Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCommunities.map((comm) => {
              const isJoined = user && comm.members?.includes(user.id);
              return (
                <div
                  key={comm.id}
                  className="bg-slate-900/80 border border-slate-800 hover:border-slate-700 rounded-2xl p-4 flex flex-col justify-between gap-3 shadow-sm transition-all group"
                >
                  <div className="flex items-start gap-3.5">
                    <img
                      src={comm.avatar}
                      alt={comm.name}
                      onClick={() => handleSelectCommunity(comm)}
                      className="w-14 h-14 rounded-2xl object-cover border border-slate-700 cursor-pointer shrink-0 group-hover:ring-2 group-hover:ring-blue-500/50 transition-all"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3
                          onClick={() => handleSelectCommunity(comm)}
                          className="text-sm font-bold text-white truncate cursor-pointer hover:text-blue-300"
                        >
                          {comm.name}
                        </h3>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-blue-300 font-medium">
                          {comm.category}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-snug">
                        {comm.description}
                      </p>
                      <span className="text-[11px] text-slate-500 mt-1 block">
                        {comm.membersCount} members
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                    <button
                      onClick={() => handleSelectCommunity(comm)}
                      className="text-xs text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1"
                    >
                      <span>Explore Feed</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => handleToggleJoin(comm)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                        isJoined
                          ? 'bg-slate-800 text-slate-300'
                          : 'bg-blue-600 hover:bg-blue-500 text-white'
                      }`}
                    >
                      {isJoined ? 'Joined' : 'Join'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= CREATE COMMUNITY MODAL ================= */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-lg bg-[#0F172A] border border-slate-700 rounded-2xl p-6 shadow-2xl text-white">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Users2 className="w-5 h-5 text-blue-400" />
                <span>Create a New Community</span>
              </h3>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCommunity} className="flex flex-col gap-3.5">
              {/* Avatar file picker */}
              <div className="flex items-center gap-4 p-3 bg-slate-900 rounded-xl border border-slate-800">
                <div className="w-14 h-14 rounded-2xl overflow-hidden bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                  {newCommAvatar ? (
                    <img src={newCommAvatar} alt="Community avatar" className="w-full h-full object-cover" />
                  ) : (
                    <Users2 className="w-6 h-6 text-slate-500" />
                  )}
                </div>
                <div>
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
                    className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-lg text-slate-200 border border-slate-700"
                  >
                    Upload Icon
                  </button>
                  <p className="text-[11px] text-slate-400 mt-1">Custom image for your hub</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Community Name *</label>
                <input
                  type="text"
                  required
                  value={newCommName}
                  onChange={(e) => setNewCommName(e.target.value)}
                  placeholder="e.g. UNILORIN Tech Innovators"
                  className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
                  <select
                    value={newCommCategory}
                    onChange={(e) => setNewCommCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
                  >
                    <option value="Campus">Campus / Student</option>
                    <option value="Technology">Technology & AI</option>
                    <option value="Design">UI/UX & Design</option>
                    <option value="Business">Business & Startups</option>
                    <option value="Creative">Music & Art</option>
                    <option value="Gaming">Gaming & Esports</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Privacy</label>
                  <select
                    value={newCommPrivacy}
                    onChange={(e) => setNewCommPrivacy(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
                  >
                    <option value="public">🌍 Public (Anyone can join)</option>
                    <option value="private">🔒 Private (Invite only)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Description</label>
                <textarea
                  value={newCommDesc}
                  onChange={(e) => setNewCommDesc(e.target.value)}
                  placeholder="What is this community about?"
                  rows={3}
                  className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating || !newCommName.trim()}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-md transition-all disabled:opacity-50"
                >
                  {creating ? 'Creating...' : 'Create Community'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
