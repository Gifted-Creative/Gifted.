import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Sparkles, Users, Image as ImageIcon, Flame, RefreshCw } from 'lucide-react';
import { Post, User } from '../../types';
import { api } from '../../lib/api';
import { StoriesBar } from './StoriesBar';
import { PostComposer } from './PostComposer';
import { PostCard } from './PostCard';

interface FeedProps {
  onSelectHashtag: (tag: string) => void;
  onViewProfile: (username: string) => void;
  onOpenDirectChat?: (user: User) => void;
  onOpenReport?: (targetId: string, type: 'post' | 'comment') => void;
}

export const Feed: React.FC<FeedProps> = ({
  onSelectHashtag,
  onViewProfile,
  onOpenDirectChat,
  onOpenReport,
}) => {
  const [activeFilter, setActiveFilter] = useState<'all' | 'friends' | 'media' | 'popular'>('all');
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);

  const loadPosts = useCallback(
    async (isRefresh = false, nextCursor?: string | null) => {
      if (isRefresh) setRefreshing(true);
      else if (!nextCursor) setLoading(true);

      try {
        const res = await api.getPosts({
          feedType: activeFilter === 'friends' ? 'friends' : 'for_you',
          filter: activeFilter === 'media' ? 'media' : undefined,
          cursor: isRefresh ? undefined : nextCursor || undefined,
          limit: 10,
        });

        if (isRefresh || !nextCursor) {
          setPosts(res.posts);
        } else {
          setPosts((prev) => [...prev, ...res.posts]);
        }

        setCursor(res.nextCursor);
        setHasMore(!!res.nextCursor);
      } catch {
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [activeFilter]
  );

  useEffect(() => {
    loadPosts(true);
  }, [loadPosts]);

  // Listen to real-time new posts
  useEffect(() => {
    const unsub = api.on('new_post', (post: Post) => {
      setPosts((prev) => [post, ...prev.filter((p) => p.id !== post.id)]);
    });
    return () => unsub();
  }, []);

  const handlePostCreated = (newPost: Post) => {
    setPosts((prev) => [newPost, ...prev]);
  };

  const handlePostDeleted = (postId: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
  };

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-4 pb-20">
      {/* 24h Ephemeral Stories Bar */}
      <StoriesBar onOpenDirectChat={onOpenDirectChat} />

      {/* Post Composer */}
      <PostComposer onPostCreated={handlePostCreated} />

      {/* Feed Filters */}
      <div className="flex items-center justify-between bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-2xl p-1.5 shadow-sm">
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
              activeFilter === 'all'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>For You</span>
          </button>

          <button
            onClick={() => setActiveFilter('friends')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
              activeFilter === 'friends'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Friends</span>
          </button>

          <button
            onClick={() => setActiveFilter('media')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
              activeFilter === 'media'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Media</span>
          </button>

          <button
            onClick={() => setActiveFilter('popular')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
              activeFilter === 'popular'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Popular</span>
          </button>
        </div>

        <button
          onClick={() => loadPosts(true)}
          disabled={refreshing}
          className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
          title="Refresh Feed"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-blue-400' : ''}`} />
        </button>
      </div>

      {/* Posts Stream */}
      {loading ? (
        <div className="flex flex-col gap-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 animate-pulse flex flex-col gap-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-800" />
                <div className="flex-1">
                  <div className="h-3 w-32 bg-slate-800 rounded mb-1.5" />
                  <div className="h-2.5 w-20 bg-slate-800 rounded" />
                </div>
              </div>
              <div className="h-4 w-full bg-slate-800 rounded mt-2" />
              <div className="h-4 w-3/4 bg-slate-800 rounded" />
              <div className="h-48 w-full bg-slate-800 rounded-xl mt-2" />
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 text-center flex flex-col items-center gap-3">
          <Sparkles className="w-8 h-8 text-blue-400" />
          <h3 className="text-sm font-bold text-white">No posts in this view yet</h3>
          <p className="text-xs text-slate-400 max-w-sm">
            Be the first to publish a thought, upload a photo, or start an interactive poll!
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onPostDeleted={handlePostDeleted}
              onSelectHashtag={onSelectHashtag}
              onViewProfile={onViewProfile}
              onOpenReport={onOpenReport}
            />
          ))}

          {hasMore && (
            <button
              onClick={() => loadPosts(false, cursor)}
              className="py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-blue-400 transition-colors"
            >
              Load more posts
            </button>
          )}
        </div>
      )}
    </div>
  );
};
