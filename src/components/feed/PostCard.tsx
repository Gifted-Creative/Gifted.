import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Heart,
  MessageSquare,
  Share2,
  Bookmark,
  MoreHorizontal,
  MapPin,
  Globe,
  Users,
  Lock,
  Send,
  Sparkles,
  Trash2,
  Edit2,
  Flag,
  Check,
  Flame,
  ThumbsUp,
  Smile,
  Copy,
  FolderPlus,
} from 'lucide-react';
import { Post, Comment, ReactionType, PrivacyLevel } from '../../types';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { soundManager } from '../../lib/audio';

interface PostCardProps {
  post: Post;
  onPostDeleted?: (postId: string) => void;
  onSelectHashtag?: (tag: string) => void;
  onViewProfile?: (username: string) => void;
  onOpenReport?: (targetId: string, type: 'post' | 'comment') => void;
}

const REACTION_EMOJIS: { type: ReactionType; emoji: string; label: string; color: string }[] = [
  { type: 'like', emoji: '👍', label: 'Like', color: 'text-blue-400' },
  { type: 'love', emoji: '❤️', label: 'Love', color: 'text-rose-400' },
  { type: 'fire', emoji: '🔥', label: 'Amazing', color: 'text-amber-400' },
  { type: 'haha', emoji: '😂', label: 'Haha', color: 'text-yellow-400' },
  { type: 'wow', emoji: '😮', label: 'Wow', color: 'text-purple-400' },
  { type: 'sad', emoji: '😢', label: 'Sad', color: 'text-indigo-400' },
];

export const PostCard: React.FC<PostCardProps> = ({
  post: initialPost,
  onPostDeleted,
  onSelectHashtag,
  onViewProfile,
  onOpenReport,
}) => {
  const { user, openAuthModal } = useAuth();

  const [post, setPost] = useState<Post>(initialPost);
  const [showReactionPicker, setShowReactionPicker] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);

  // New comment input
  const [commentInput, setCommentInput] = useState('');
  const [replyToId, setReplyToId] = useState<string | null>(null);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentError, setCommentError] = useState('');

  // Dropdown menu
  const [menuOpen, setMenuOpen] = useState(false);

  // Share modal
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareCaption, setShareCaption] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  // Saved state
  const [isSaved, setIsSaved] = useState(false);
  const [showSaveCollectionModal, setShowSaveCollectionModal] = useState(false);
  const [collectionName, setCollectionName] = useState('General');

  // Sync initialPost changes if any
  useEffect(() => {
    setPost(initialPost);
  }, [initialPost]);

  // Load comments when expanded
  useEffect(() => {
    if (showComments && comments.length === 0) {
      setLoadingComments(true);
      api
        .getComments(post.id)
        .then((res) => {
          setComments(res.comments);
        })
        .catch(() => {})
        .finally(() => setLoadingComments(false));
    }
  }, [showComments, post.id, comments.length]);

  // Check which reaction user has given
  const getUserReaction = (): ReactionType | null => {
    if (!user || !post.reactions) return null;
    for (const [rt, userIds] of Object.entries(post.reactions)) {
      if (Array.isArray(userIds) && userIds.includes(user.id)) {
        return rt as ReactionType;
      }
    }
    return null;
  };

  const userReaction = getUserReaction();

  // Total reactions count
  const totalReactionsCount: number = Object.values(post.reactions || {}).reduce<number>(
    (acc: number, arr: any) => acc + (Array.isArray(arr) ? arr.length : 0),
    0
  );

  const handleReact = async (reactionType: ReactionType) => {
    if (!user) {
      openAuthModal('signup');
      return;
    }

    soundManager.playReactionSound();
    setShowReactionPicker(false);

    try {
      const res = await api.reactToPost(post.id, reactionType);
      setPost((prev) => ({
        ...prev,
        reactions: res.reactions,
      }));
    } catch {}
  };

  const handlePollVote = async (optionId: string) => {
    if (!user) {
      openAuthModal('signup');
      return;
    }
    soundManager.playReactionSound();

    try {
      const res = await api.votePoll(post.id, optionId);
      setPost((prev) => ({
        ...prev,
        poll: res.poll,
      }));
    } catch {}
  };

  // Submit Comment Handler
  const handleCommentSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!user) {
      openAuthModal('signup');
      return;
    }

    const text = commentInput.trim();
    if (!text) return;

    setSubmittingComment(true);
    setCommentError('');

    try {
      const newComment = await api.addComment(post.id, text, replyToId || undefined);
      
      // If reply to an existing comment
      if (replyToId) {
        setComments((prev) =>
          prev.map((c) => {
            if (c.id === replyToId) {
              return { ...c, replies: [...(c.replies || []), newComment] };
            }
            return c;
          })
        );
      } else {
        setComments((prev) => [...prev, newComment]);
      }

      setPost((prev) => ({ ...prev, commentsCount: prev.commentsCount + 1 }));
      setCommentInput('');
      setReplyToId(null);
      soundManager.playReactionSound();
    } catch (err: any) {
      setCommentError(err.message || 'Failed to submit comment.');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleLikeComment = async (commentId: string) => {
    if (!user) {
      openAuthModal('signup');
      return;
    }
    try {
      const res = await api.likeComment(commentId);
      setComments((prev) =>
        prev.map((c) => {
          if (c.id === commentId) return { ...c, likes: res.likes };
          if (c.replies) {
            return {
              ...c,
              replies: c.replies.map((r) => (r.id === commentId ? { ...r, likes: res.likes } : r)),
            };
          }
          return c;
        })
      );
    } catch {}
  };

  const handleShare = async () => {
    if (!user) {
      openAuthModal('signup');
      return;
    }
    try {
      await api.sharePost(post.id, shareCaption);
      setPost((prev) => ({ ...prev, sharesCount: prev.sharesCount + 1 }));
      setShowShareModal(false);
      setShareCaption('');
    } catch {}
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/#post-${post.id}`);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {}
  };

  const handleToggleSave = async (collection?: string) => {
    if (!user) {
      openAuthModal('signup');
      return;
    }
    try {
      const res = await api.toggleSavePost(post.id, collection || collectionName);
      setIsSaved(res.saved);
      setShowSaveCollectionModal(false);
    } catch {}
  };

  const handleDeletePost = async () => {
    try {
      await api.deletePost(post.id);
      if (onPostDeleted) onPostDeleted(post.id);
    } catch {}
  };

  // Format hashtags and mentions
  const renderFormattedContent = (text: string) => {
    if (!text) return null;
    const parts = text.split(/(\s+)/);
    return parts.map((part, i) => {
      if (part.startsWith('#') && part.length > 1) {
        const tag = part.replace(/[^a-zA-Z0-9_]/g, '');
        return (
          <span
            key={i}
            onClick={() => onSelectHashtag && onSelectHashtag(tag)}
            className="text-blue-400 font-semibold hover:underline cursor-pointer"
          >
            {part}
          </span>
        );
      }
      if (part.startsWith('@') && part.length > 1) {
        const username = part.replace(/[^a-zA-Z0-9_]/g, '');
        return (
          <span
            key={i}
            onClick={() => onViewProfile && onViewProfile(username)}
            className="text-indigo-300 font-semibold hover:underline cursor-pointer"
          >
            {part}
          </span>
        );
      }
      return part;
    });
  };

  const formatDate = (iso: string) => {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <article
      id={`post-${post.id}`}
      className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col gap-3 relative transition-all"
    >
      {/* Reshared Banner if applicable */}
      {post.originalPostId && post.originalAuthor && (
        <div className="flex items-center gap-1.5 text-xs text-slate-400 pb-2 border-b border-slate-800/80">
          <Share2 className="w-3.5 h-3.5 text-blue-400" />
          <span>
            {post.author.name} reshared a post from{' '}
            <strong className="text-slate-200">@{post.originalAuthor.username}</strong>
          </span>
        </div>
      )}

      {/* Author Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <img
            src={post.author.avatar}
            alt={post.author.name}
            onClick={() => onViewProfile && onViewProfile(post.author.username)}
            className="w-10 h-10 rounded-full object-cover border border-slate-700 cursor-pointer hover:ring-2 hover:ring-blue-500/50 transition-all shrink-0"
            referrerPolicy="no-referrer"
          />
          <div>
            <div className="flex items-center gap-1.5">
              <span
                onClick={() => onViewProfile && onViewProfile(post.author.username)}
                className="text-xs sm:text-sm font-bold text-white hover:text-blue-300 cursor-pointer leading-tight"
              >
                {post.author.name}
              </span>
              {post.author.isAdmin && (
                <span className="text-[10px] bg-amber-500/20 text-amber-300 font-semibold px-1.5 py-0.5 rounded border border-amber-500/30">
                  Admin
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
              <span>@{post.author.username}</span>
              <span>•</span>
              <span>{formatDate(post.createdAt)}</span>
              {post.location && (
                <>
                  <span>•</span>
                  <span className="flex items-center gap-0.5 text-slate-300">
                    <MapPin className="w-3 h-3 text-blue-400" />
                    {post.location}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Menu Dropdown */}
        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-1 w-44 bg-slate-900 border border-slate-700 rounded-xl shadow-xl py-1 z-30 text-xs text-slate-200 animate-in fade-in">
              <button
                onClick={() => {
                  handleCopyLink();
                  setMenuOpen(false);
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-slate-800 flex items-center gap-2"
              >
                <Copy className="w-3.5 h-3.5 text-slate-400" />
                <span>{copiedLink ? 'Link Copied!' : 'Copy Link'}</span>
              </button>

              <button
                onClick={() => {
                  setShowSaveCollectionModal(true);
                  setMenuOpen(false);
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-slate-800 flex items-center gap-2"
              >
                <Bookmark className="w-3.5 h-3.5 text-indigo-400" />
                <span>Save to Collection</span>
              </button>

              {(user?.id === post.authorId || user?.isAdmin) && (
                <button
                  onClick={() => {
                    handleDeletePost();
                    setMenuOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left hover:bg-rose-950/40 text-rose-400 flex items-center gap-2"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Post</span>
                </button>
              )}

              <button
                onClick={() => {
                  if (onOpenReport) onOpenReport(post.id, 'post');
                  setMenuOpen(false);
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-slate-800 text-slate-400 hover:text-white flex items-center gap-2"
              >
                <Flag className="w-3.5 h-3.5" />
                <span>Report Post</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Post Text Content */}
      {post.content && (
        <div className="text-sm text-slate-100 whitespace-pre-wrap leading-relaxed">
          {renderFormattedContent(post.content)}
        </div>
      )}

      {/* Post Media (Image / Video) */}
      {post.mediaUrl && (
        <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 max-h-96 flex items-center justify-center">
          {post.mediaType === 'video' ? (
            <video src={post.mediaUrl} controls className="w-full max-h-96" />
          ) : (
            <img
              src={post.mediaUrl}
              alt="Post attachment"
              className="w-full max-h-96 object-cover"
              referrerPolicy="no-referrer"
            />
          )}
        </div>
      )}

      {/* Interactive Poll Component */}
      {post.poll && (
        <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-col gap-2.5">
          <p className="text-xs font-bold text-white">{post.poll.question}</p>
          <div className="flex flex-col gap-2">
            {post.poll.options.map((opt) => {
              const hasVoted = user && opt.votes.includes(user.id);
              const percentage =
                post.poll!.totalVotes > 0
                  ? Math.round((opt.votes.length / post.poll!.totalVotes) * 100)
                  : 0;

              return (
                <button
                  key={opt.id}
                  onClick={() => handlePollVote(opt.id)}
                  className={`relative overflow-hidden w-full p-2.5 rounded-xl text-left text-xs transition-all border ${
                    hasVoted
                      ? 'border-blue-500 bg-blue-950/30'
                      : 'border-slate-800 bg-slate-900/90 hover:border-slate-700'
                  }`}
                >
                  {/* Progress background bar */}
                  <div
                    className="absolute top-0 bottom-0 left-0 bg-blue-600/20 transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                  />

                  <div className="relative flex items-center justify-between z-10">
                    <span className="font-medium text-slate-100 flex items-center gap-1.5">
                      {hasVoted && <Check className="w-3.5 h-3.5 text-blue-400" />}
                      {opt.text}
                    </span>
                    <span className="font-semibold text-slate-300">{percentage}%</span>
                  </div>
                </button>
              );
            })}
          </div>
          <span className="text-[10px] text-slate-400">{post.poll.totalVotes} total votes</span>
        </div>
      )}

      {/* Counters & Reaction Summary */}
      <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
        <div className="flex items-center gap-1.5">
          {totalReactionsCount > 0 && (
            <div className="flex items-center -space-x-1">
              <span className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center text-[10px] shadow-xs">
                👍
              </span>
              <span className="w-5 h-5 rounded-full bg-rose-600 flex items-center justify-center text-[10px] shadow-xs">
                ❤️
              </span>
            </div>
          )}
          <span>{totalReactionsCount > 0 ? `${totalReactionsCount} reactions` : 'Be the first to react'}</span>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={() => setShowComments(!showComments)} className="hover:underline">
            {post.commentsCount || 0} comments
          </button>
          <span>•</span>
          <span>{post.sharesCount || 0} shares</span>
        </div>
      </div>

      {/* Bottom Action Bar (Reactions, Comments, Share, Save) */}
      <div className="border-t border-slate-800/80 pt-2 flex items-center justify-between gap-1 relative">
        {/* Animated Reaction Button & Floating Emoji Picker */}
        <div
          className="relative flex-1"
          onMouseEnter={() => setShowReactionPicker(true)}
          onMouseLeave={() => setShowReactionPicker(false)}
        >
          <button
            onClick={() => handleReact(userReaction ? userReaction : 'like')}
            className={`w-full py-2 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
              userReaction
                ? 'text-blue-400 bg-blue-950/20'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
            }`}
          >
            {userReaction === 'love' ? (
              <Heart className="w-4 h-4 fill-rose-500 text-rose-500" />
            ) : userReaction === 'fire' ? (
              <Flame className="w-4 h-4 fill-amber-500 text-amber-500" />
            ) : (
              <ThumbsUp className={`w-4 h-4 ${userReaction ? 'fill-blue-500 text-blue-500' : ''}`} />
            )}
            <span className="capitalize">{userReaction || 'Like'}</span>
          </button>

          {/* Floating Reaction Bar */}
          <AnimatePresence>
            {showReactionPicker && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.9 }}
                animate={{ opacity: 1, y: -45, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="absolute left-0 bottom-full bg-[#0F172A] border border-slate-700 rounded-full p-1.5 shadow-2xl flex items-center gap-1.5 z-40"
              >
                {REACTION_EMOJIS.map((r) => (
                  <button
                    key={r.type}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleReact(r.type);
                    }}
                    className="text-xl p-1 hover:scale-130 transition-transform active:scale-95"
                    title={r.label}
                  >
                    {r.emoji}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Comment button */}
        <button
          onClick={() => setShowComments(!showComments)}
          className={`flex-1 py-2 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
            showComments
              ? 'text-indigo-400 bg-indigo-950/20'
              : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Comment</span>
        </button>

        {/* Share button */}
        <button
          onClick={() => setShowShareModal(true)}
          className="flex-1 py-2 px-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/70 flex items-center justify-center gap-1.5 transition-colors"
        >
          <Share2 className="w-4 h-4" />
          <span>Share</span>
        </button>

        {/* Save button */}
        <button
          onClick={() => handleToggleSave()}
          className={`p-2 rounded-xl text-xs transition-colors ${
            isSaved
              ? 'text-indigo-400 bg-indigo-950/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
          }`}
          title={isSaved ? 'Saved to Collection' : 'Save Post'}
        >
          <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-indigo-400' : ''}`} />
        </button>
      </div>

      {/* ================= COMMENTS SECTION ================= */}
      {showComments && (
        <div className="border-t border-slate-800 pt-3 flex flex-col gap-3">
          {/* Working Comment Composer with Active Send Button */}
          {user ? (
            <form onSubmit={handleCommentSubmit} className="flex items-start gap-2.5">
              <img
                src={user.avatar}
                alt={user.name}
                className="w-8 h-8 rounded-full object-cover border border-slate-700 shrink-0 mt-0.5"
                referrerPolicy="no-referrer"
              />
              <div className="flex-1 min-w-0">
                {replyToId && (
                  <div className="flex items-center justify-between text-[11px] text-indigo-300 bg-indigo-950/40 px-2.5 py-1 rounded-t-lg border border-indigo-500/30">
                    <span>Replying to comment...</span>
                    <button
                      type="button"
                      onClick={() => setReplyToId(null)}
                      className="text-slate-400 hover:text-white"
                    >
                      Cancel
                    </button>
                  </div>
                )}
                <div className="flex items-center gap-2 bg-slate-800/90 rounded-xl px-3 py-1.5 border border-slate-700 focus-within:border-blue-500 transition-all">
                  <input
                    id={`comment-input-${post.id}`}
                    type="text"
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    placeholder="Write a comment... (press Enter to send)"
                    className="w-full bg-transparent text-xs text-white placeholder:text-slate-400 focus:outline-none"
                  />
                  <button
                    id={`comment-send-btn-${post.id}`}
                    type="submit"
                    disabled={!commentInput.trim() || submittingComment}
                    className="p-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-30 disabled:hover:bg-blue-600 text-white transition-all active:scale-90 shrink-0 cursor-pointer"
                    title="Send Comment"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
                {commentError && <p className="text-[11px] text-rose-400 mt-1">{commentError}</p>}
              </div>
            </form>
          ) : (
            <div className="text-center py-2">
              <button
                onClick={() => openAuthModal('login')}
                className="text-xs text-blue-400 font-semibold hover:underline"
              >
                Log in to join the discussion
              </button>
            </div>
          )}

          {/* Comments List */}
          {loadingComments ? (
            <p className="text-xs text-slate-400 text-center py-2">Loading comments...</p>
          ) : (
            <div className="flex flex-col gap-3 mt-1">
              {comments.map((cmt) => (
                <div key={cmt.id} className="flex items-start gap-2.5 group">
                  <img
                    src={cmt.author.avatar}
                    alt={cmt.author.name}
                    className="w-7 h-7 rounded-full object-cover border border-slate-700 shrink-0 mt-0.5"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="bg-slate-800/80 rounded-xl p-2.5 border border-slate-700/60">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white">{cmt.author.name}</span>
                        <span className="text-[10px] text-slate-400">{formatDate(cmt.createdAt)}</span>
                      </div>
                      <p className="text-xs text-slate-200 mt-1 whitespace-pre-wrap">{cmt.content}</p>
                    </div>

                    {/* Comment Actions */}
                    <div className="flex items-center gap-3 text-[10px] text-slate-400 mt-1 px-1">
                      <button
                        onClick={() => handleLikeComment(cmt.id)}
                        className={`hover:text-blue-400 font-semibold flex items-center gap-1 ${
                          user && cmt.likes?.includes(user.id) ? 'text-blue-400' : ''
                        }`}
                      >
                        Like {cmt.likes?.length ? `(${cmt.likes.length})` : ''}
                      </button>
                      <button
                        onClick={() => setReplyToId(cmt.id)}
                        className="hover:text-slate-200 font-semibold"
                      >
                        Reply
                      </button>
                    </div>

                    {/* Nested Replies */}
                    {cmt.replies && cmt.replies.length > 0 && (
                      <div className="mt-2 pl-4 border-l-2 border-slate-700/60 flex flex-col gap-2">
                        {cmt.replies.map((rep) => (
                          <div key={rep.id} className="flex items-start gap-2">
                            <img
                              src={rep.author.avatar}
                              alt={rep.author.name}
                              className="w-6 h-6 rounded-full object-cover border border-slate-700 shrink-0"
                              referrerPolicy="no-referrer"
                            />
                            <div className="flex-1 bg-slate-800/60 rounded-xl p-2 border border-slate-700/40">
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-bold text-white">{rep.author.name}</span>
                                <span className="text-[9px] text-slate-400">{formatDate(rep.createdAt)}</span>
                              </div>
                              <p className="text-xs text-slate-200 mt-0.5">{rep.content}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= SHARE MODAL ================= */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="w-full max-w-md bg-[#0F172A] border border-slate-700 rounded-2xl p-5 shadow-2xl text-white">
            <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <Share2 className="w-4 h-4 text-blue-400" />
              <span>Share this post</span>
            </h3>
            <textarea
              value={shareCaption}
              onChange={(e) => setShareCaption(e.target.value)}
              placeholder="Add your thoughts or commentary..."
              rows={2}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 resize-none mb-3"
            />
            <div className="flex items-center justify-between gap-2">
              <button
                onClick={handleCopyLink}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold flex items-center gap-1.5"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
              </button>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowShareModal(false)}
                  className="px-3 py-2 text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  onClick={handleShare}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white shadow-md"
                >
                  Share Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= SAVE TO COLLECTION MODAL ================= */}
      {showSaveCollectionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="w-full max-w-sm bg-[#0F172A] border border-slate-700 rounded-2xl p-5 shadow-2xl text-white">
            <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <FolderPlus className="w-4 h-4 text-indigo-400" />
              <span>Save to Collection</span>
            </h3>
            <div className="flex flex-col gap-2 mb-4">
              {['Study', 'Business', 'Inspiration', 'Entertainment', 'General'].map((c) => (
                <button
                  key={c}
                  onClick={() => setCollectionName(c)}
                  className={`px-3 py-2 rounded-xl text-xs text-left border transition-all ${
                    collectionName === c
                      ? 'bg-indigo-600/30 border-indigo-500 text-indigo-200'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  📁 {c}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setShowSaveCollectionModal(false)}
                className="px-3 py-1.5 text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={() => handleToggleSave(collectionName)}
                className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
              >
                Save Post
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
};
