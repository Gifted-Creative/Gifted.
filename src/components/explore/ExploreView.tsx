import React, { useState, useEffect } from 'react';
import { Search, Hash, Users, Sparkles, Flame, TrendingUp } from 'lucide-react';
import { User, Post } from '../../types';
import { api } from '../../lib/api';
import { PostCard } from '../feed/PostCard';

interface ExploreViewProps {
  initialQuery?: string;
  onSelectHashtag?: (tag: string) => void;
  onViewProfile?: (username: string) => void;
  onOpenDirectChat?: (user: User) => void;
}

export const ExploreView: React.FC<ExploreViewProps> = ({
  initialQuery = '',
  onSelectHashtag,
  onViewProfile,
  onOpenDirectChat,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [activeTab, setActiveTab] = useState<'top' | 'people' | 'posts' | 'tags'>('top');
  const [users, setUsers] = useState<User[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);

  const trendingTopics = [
    { tag: 'Gifted', count: '14.8k posts', category: 'Platform' },
    { tag: 'UNILORIN', count: '11.2k posts', category: 'Campus Hub' },
    { tag: 'Technology', count: '8.4k posts', category: 'Software & AI' },
    { tag: 'Innovation', count: '6.1k posts', category: 'Startups' },
    { tag: 'UIUX', count: '4.7k posts', category: 'Design' },
    { tag: 'Education', count: '3.9k posts', category: 'Learning' },
    { tag: 'WebDev', count: '3.1k posts', category: 'Engineering' },
    { tag: 'Future', count: '2.5k posts', category: 'Vision' },
  ];

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
    }
  }, [initialQuery]);

  useEffect(() => {
    const doSearch = async () => {
      setLoading(true);
      try {
        const uRes = await api.searchUsers(query);
        setUsers(uRes.users);

        const pRes = await api.getPosts({ search: query || undefined, limit: 15 });
        setPosts(pRes.posts);
      } catch {}
      finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(doSearch, 300);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col gap-4 pb-20">
      {/* Search Input Bar */}
      <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search keywords, #hashtags, names, @usernames..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500 transition-all"
          />
        </div>

        {/* Tab Filters */}
        <div className="flex items-center gap-1">
          {['top', 'posts', 'people', 'tags'].map((t) => (
            <button
              key={t}
              onClick={() => setActiveTab(t as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all ${
                activeTab === t
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Trending Topics Grid (if no search query) */}
      {!query && (
        <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-2xl p-4 shadow-sm">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5 mb-3">
            <TrendingUp className="w-4 h-4 text-blue-400" />
            <span>Trending Topics</span>
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {trendingTopics.map((topic) => (
              <button
                key={topic.tag}
                onClick={() => {
                  setQuery(topic.tag);
                  if (onSelectHashtag) onSelectHashtag(topic.tag);
                }}
                className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-blue-500/40 text-left transition-all group"
              >
                <span className="text-[10px] text-slate-500 uppercase font-semibold">
                  {topic.category}
                </span>
                <p className="text-xs font-bold text-white group-hover:text-blue-300 transition-colors">
                  #{topic.tag}
                </p>
                <span className="text-[10px] text-slate-400">{topic.count}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Search Results */}
      {loading ? (
        <p className="text-center text-xs text-slate-400 py-6">Searching GIFTED network...</p>
      ) : (
        <div className="flex flex-col gap-4">
          {/* People Section */}
          {(activeTab === 'top' || activeTab === 'people') && users.length > 0 && (
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col gap-3">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Users className="w-4 h-4 text-indigo-400" />
                <span>People ({users.length})</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {users.map((u) => (
                  <div
                    key={u.id}
                    className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-2"
                  >
                    <div
                      onClick={() => onViewProfile && onViewProfile(u.username)}
                      className="flex items-center gap-2.5 cursor-pointer min-w-0"
                    >
                      <img
                        src={u.avatar}
                        alt={u.name}
                        className="w-10 h-10 rounded-full object-cover border border-slate-700 shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{u.name}</p>
                        <p className="text-[11px] text-slate-400 truncate">@{u.username}</p>
                        <span className="text-[10px] text-slate-500">
                          {u.followersCount} followers
                        </span>
                      </div>
                    </div>

                    {onOpenDirectChat && (
                      <button
                        onClick={() => onOpenDirectChat(u)}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-xs font-medium rounded-lg text-slate-200"
                      >
                        Chat
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Posts Section */}
          {(activeTab === 'top' || activeTab === 'posts') && (
            <div className="flex flex-col gap-4">
              {posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  onSelectHashtag={onSelectHashtag}
                  onViewProfile={onViewProfile}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
