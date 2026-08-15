import React, { useState, useEffect, useRef } from 'react';
import {
  MapPin,
  Globe,
  Calendar,
  UserPlus,
  UserCheck,
  MessageCircle,
  Edit3,
  Camera,
  Upload,
  Grid,
  Image as ImageIcon,
  Heart,
  Bookmark,
  Share2,
  MoreHorizontal,
  Check,
  X,
  Sparkles,
} from 'lucide-react';
import { User, Post } from '../../types';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { PostCard } from '../feed/PostCard';
import { soundManager } from '../../lib/audio';

interface ProfileViewProps {
  username?: string;
  onOpenDirectChat?: (user: User) => void;
  onSelectHashtag?: (tag: string) => void;
  onViewProfile?: (username: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  username,
  onOpenDirectChat,
  onSelectHashtag,
  onViewProfile,
}) => {
  const { user: currentUser, updateUser, openAuthModal } = useAuth();

  const [profileUser, setProfileUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [activeTab, setActiveTab] = useState<'posts' | 'media' | 'likes'>('posts');
  const [loading, setLoading] = useState(true);

  // Social relations
  const [isFollowing, setIsFollowing] = useState(false);
  const [friendStatus, setFriendStatus] = useState<'none' | 'pending' | 'friends'>('none');

  // Edit Profile modal
  const [showEditModal, setShowEditModal] = useState(false);
  const [editFirstName, setEditFirstName] = useState('');
  const [editLastName, setEditLastName] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editWebsite, setEditWebsite] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // File upload refs
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const targetUsername = username || currentUser?.username;
  const isOwnProfile = currentUser && profileUser && currentUser.id === profileUser.id;

  useEffect(() => {
    if (!targetUsername) return;

    const loadProfile = async () => {
      setLoading(true);
      try {
        const res = await api.getUserProfile(targetUsername);
        setProfileUser(res.user);
        setIsFollowing(res.isFollowing);
        setFriendStatus(res.friendStatus);
        setPosts(res.posts || []);

        if (isOwnProfile) {
          setEditFirstName(res.user.firstName || '');
          setEditLastName(res.user.lastName || '');
          setEditBio(res.user.bio || '');
          setEditLocation(res.user.location || '');
          setEditWebsite(res.user.website || '');
        }
      } catch {}
      finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [targetUsername, currentUser]);

  const handleFollowToggle = async () => {
    if (!currentUser || !profileUser) {
      openAuthModal('signup');
      return;
    }
    soundManager.playReactionSound();
    try {
      if (isFollowing) {
        await api.unfollowUser(profileUser.id);
        setIsFollowing(false);
        setProfileUser((prev) => prev ? { ...prev, followersCount: Math.max(0, prev.followersCount - 1) } : null);
      } else {
        await api.followUser(profileUser.id);
        setIsFollowing(true);
        setProfileUser((prev) => prev ? { ...prev, followersCount: prev.followersCount + 1 } : null);
      }
    } catch {}
  };

  const handleFriendAction = async () => {
    if (!currentUser || !profileUser) {
      openAuthModal('signup');
      return;
    }
    soundManager.playReactionSound();
    try {
      if (friendStatus === 'none') {
        await api.sendFriendRequest(profileUser.id);
        setFriendStatus('pending');
      }
    } catch {}
  };

  const handleAvatarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = reader.result as string;
        await updateUser({ avatar: base64 });
        setProfileUser((prev) => prev ? { ...prev, avatar: base64 } : null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCoverFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = reader.result as string;
        await updateUser({ coverImage: base64 });
        setProfileUser((prev) => prev ? { ...prev, coverImage: base64 } : null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateUser({
        firstName: editFirstName,
        lastName: editLastName,
        bio: editBio,
        location: editLocation,
        website: editWebsite,
      });
      setProfileUser((prev) =>
        prev
          ? {
              ...prev,
              firstName: editFirstName,
              lastName: editLastName,
              name: `${editFirstName} ${editLastName}`.trim(),
              bio: editBio,
              location: editLocation,
              website: editWebsite,
            }
          : null
      );
      setShowEditModal(false);
    } catch {}
    finally {
      setSavingProfile(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full max-w-2xl mx-auto p-8 text-center text-slate-400">
        <Sparkles className="w-8 h-8 text-blue-500 animate-spin mx-auto mb-2" />
        <p className="text-xs">Loading profile...</p>
      </div>
    );
  }

  if (!profileUser) {
    return (
      <div className="w-full max-w-2xl mx-auto p-8 text-center bg-slate-900 border border-slate-800 rounded-2xl">
        <p className="text-sm text-slate-200 font-bold">User not found</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col gap-4 pb-20">
      {/* Profile Header Card */}
      <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        {/* Cover Photo */}
        <div className="relative h-44 sm:h-56 bg-gradient-to-r from-blue-900 via-indigo-900 to-purple-900 group">
          {profileUser.coverImage && (
            <img
              src={profileUser.coverImage}
              alt="Cover"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          )}
          {isOwnProfile && (
            <>
              <input
                type="file"
                ref={coverInputRef}
                accept="image/*"
                onChange={handleCoverFile}
                className="hidden"
              />
              <button
                onClick={() => coverInputRef.current?.click()}
                className="absolute top-3 right-3 px-3 py-1.5 rounded-xl bg-black/60 hover:bg-black/80 text-white text-xs font-semibold backdrop-blur-xs flex items-center gap-1.5 transition-all"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Edit Cover</span>
              </button>
            </>
          )}
        </div>

        {/* Profile Info Details */}
        <div className="px-5 pb-5 pt-0 relative">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-16 sm:-mt-20 mb-4">
            {/* Avatar */}
            <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden border-4 border-[#0F172A] shadow-xl bg-slate-800 group shrink-0">
              <img
                src={profileUser.avatar}
                alt={profileUser.name}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              {isOwnProfile && (
                <>
                  <input
                    type="file"
                    ref={avatarInputRef}
                    accept="image/*"
                    onChange={handleAvatarFile}
                    className="hidden"
                  />
                  <button
                    onClick={() => avatarInputRef.current?.click()}
                    className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white text-xs transition-opacity"
                  >
                    <Camera className="w-5 h-5 mb-1" />
                    <span>Change</span>
                  </button>
                </>
              )}
            </div>

            {/* Profile Action Buttons */}
            <div className="flex items-center gap-2">
              {isOwnProfile ? (
                <button
                  id="profile-edit-btn"
                  onClick={() => setShowEditModal(true)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition-all shadow-xs"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Profile</span>
                </button>
              ) : (
                <>
                  {onOpenDirectChat && (
                    <button
                      onClick={() => onOpenDirectChat(profileUser)}
                      className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition-all"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-blue-400" />
                      <span>Message</span>
                    </button>
                  )}

                  <button
                    onClick={handleFriendAction}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                      friendStatus === 'friends'
                        ? 'bg-emerald-950/60 border-emerald-700 text-emerald-300'
                        : friendStatus === 'pending'
                        ? 'bg-slate-800 border-slate-700 text-slate-400 cursor-default'
                        : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-white'
                    }`}
                  >
                    {friendStatus === 'friends' ? (
                      <>
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Friends</span>
                      </>
                    ) : friendStatus === 'pending' ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Request Sent</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Add Friend</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleFollowToggle}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold shadow-md transition-all ${
                      isFollowing
                        ? 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                        : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 text-white'
                    }`}
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Name & Bio */}
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-white">{profileUser.name}</h1>
              {profileUser.isAdmin && (
                <span className="text-[10px] bg-amber-500/20 text-amber-300 font-bold px-2 py-0.5 rounded border border-amber-500/30">
                  ADMIN
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">@{profileUser.username}</p>

            {profileUser.bio && (
              <p className="text-xs sm:text-sm text-slate-200 mt-2.5 leading-relaxed whitespace-pre-wrap max-w-2xl">
                {profileUser.bio}
              </p>
            )}

            {/* Metadata (Location, Website, Date) */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 mt-3">
              {profileUser.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-blue-400" />
                  {profileUser.location}
                </span>
              )}
              {profileUser.website && (
                <a
                  href={profileUser.website.startsWith('http') ? profileUser.website : `https://${profileUser.website}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 text-blue-400 hover:underline"
                >
                  <Globe className="w-3.5 h-3.5" />
                  {profileUser.website.replace(/^https?:\/\//, '')}
                </a>
              )}
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                Joined {new Date(profileUser.createdAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
              </span>
            </div>

            {/* Counters */}
            <div className="flex items-center gap-6 text-xs text-slate-300 mt-4 pt-4 border-t border-slate-800/80">
              <div>
                <strong className="text-white font-bold">{profileUser.followersCount}</strong>{' '}
                <span className="text-slate-400">Followers</span>
              </div>
              <div>
                <strong className="text-white font-bold">{profileUser.followingCount}</strong>{' '}
                <span className="text-slate-400">Following</span>
              </div>
              <div>
                <strong className="text-white font-bold">{profileUser.friendsCount}</strong>{' '}
                <span className="text-slate-400">Friends</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Tabs */}
      <div className="flex items-center gap-2 bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-2xl p-1.5">
        <button
          onClick={() => setActiveTab('posts')}
          className={`flex-1 py-2 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-all ${
            activeTab === 'posts' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Grid className="w-3.5 h-3.5" />
          <span>Posts ({posts.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('media')}
          className={`flex-1 py-2 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-all ${
            activeTab === 'media' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          <ImageIcon className="w-3.5 h-3.5" />
          <span>Media</span>
        </button>
      </div>

      {/* Posts Content */}
      <div className="flex flex-col gap-4">
        {posts.length === 0 ? (
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 text-center text-slate-400 text-xs">
            No posts published by this creator yet.
          </div>
        ) : (
          posts
            .filter((p) => (activeTab === 'media' ? !!p.mediaUrl : true))
            .map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onSelectHashtag={onSelectHashtag}
                onViewProfile={onViewProfile}
              />
            ))
        )}
      </div>

      {/* ================= EDIT PROFILE MODAL ================= */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-lg bg-[#0F172A] border border-slate-700 rounded-2xl p-6 shadow-2xl text-white animate-in zoom-in-95">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white">Edit Your Profile</h3>
              <button onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">First Name</label>
                  <input
                    type="text"
                    value={editFirstName}
                    onChange={(e) => setEditFirstName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Last Name</label>
                  <input
                    type="text"
                    value={editLastName}
                    onChange={(e) => setEditLastName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Bio</label>
                <textarea
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Location</label>
                <input
                  type="text"
                  value={editLocation}
                  onChange={(e) => setEditLocation(e.target.value)}
                  placeholder="e.g. UNILORIN Campus, Lagos, London"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Website / Portfolio</label>
                <input
                  type="text"
                  value={editWebsite}
                  onChange={(e) => setEditWebsite(e.target.value)}
                  placeholder="e.g. https://myportfolio.com"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 mt-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-md transition-all disabled:opacity-50"
                >
                  {savingProfile ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
