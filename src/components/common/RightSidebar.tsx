import React, { useState, useEffect } from 'react';
import { TrendingUp, UserPlus, Check, X, MessageCircle, Sparkles, Hash } from 'lucide-react';
import { User, FriendRequest } from '../../types';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

interface RightSidebarProps {
  onSelectHashtag: (tag: string) => void;
  onOpenChatWithUser: (user: User) => void;
  onViewProfile: (username: string) => void;
}

export const RightSidebar: React.FC<RightSidebarProps> = ({
  onSelectHashtag,
  onOpenChatWithUser,
  onViewProfile,
}) => {
  const { user } = useAuth();
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([]);
  const [suggestedUsers, setSuggestedUsers] = useState<User[]>([]);
  const [followedIds, setFollowedIds] = useState<Set<string>>(new Set());

  const trendingTags = [
    { tag: 'Gifted', count: '14.8k posts' },
    { tag: 'UNILORIN', count: '11.2k posts' },
    { tag: 'Technology', count: '8.4k posts' },
    { tag: 'Innovation', count: '6.1k posts' },
    { tag: 'UIUX', count: '4.7k posts' },
    { tag: 'Education', count: '3.9k posts' },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { users } = await api.searchUsers('');
        // filter out current user
        const others = users.filter((u) => u.id !== user?.id).slice(0, 5);
        setSuggestedUsers(others);

        if (user) {
          const reqs = await api.getFriendRequests();
          setFriendRequests(reqs.requests || []);
        }
      } catch {}
    };

    fetchData();
  }, [user]);

  const handleRespondRequest = async (requestId: string, accept: boolean) => {
    try {
      await api.respondFriendRequest(requestId, accept);
      setFriendRequests((prev) => prev.filter((r) => r.id !== requestId));
    } catch {}
  };

  const handleFollow = async (targetUser: User) => {
    try {
      await api.followUser(targetUser.id);
      setFollowedIds((prev) => new Set(prev).add(targetUser.id));
    } catch {}
  };

  return (
    <aside className="w-80 shrink-0 hidden xl:flex flex-col gap-4 sticky top-20 h-[calc(100vh-5.5rem)] overflow-y-auto pl-2 pr-1 custom-scrollbar">
      {/* Friend Requests (if any) */}
      {user && friendRequests.length > 0 && (
        <div className="bg-slate-900/80 backdrop-blur-md border border-indigo-500/30 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
              <UserPlus className="w-3.5 h-3.5" />
              <span>Friend Requests ({friendRequests.length})</span>
            </h3>
          </div>

          <div className="flex flex-col gap-3">
            {friendRequests.map((req) => (
              <div key={req.id} className="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-800/60 border border-slate-700/60">
                <div
                  onClick={() => onViewProfile(req.sender.username)}
                  className="flex items-center gap-2.5 cursor-pointer min-w-0 flex-1"
                >
                  <img
                    src={req.sender.avatar}
                    alt={req.sender.name}
                    className="w-9 h-9 rounded-full object-cover border border-slate-600 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white truncate leading-tight">{req.sender.name}</p>
                    <p className="text-[11px] text-slate-400 truncate">@{req.sender.username}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => handleRespondRequest(req.id, true)}
                    className="p-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition-colors"
                    title="Accept"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleRespondRequest(req.id, false)}
                    className="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 transition-colors"
                    title="Decline"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Trending Topics & Hashtags */}
      <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800/80 rounded-2xl p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-blue-400" />
            <span>Trending on GIFTED</span>
          </h3>
          <span className="text-[11px] text-blue-400 cursor-pointer hover:underline">Explore</span>
        </div>

        <div className="flex flex-col gap-2">
          {trendingTags.map((item) => (
            <button
              key={item.tag}
              onClick={() => onSelectHashtag(item.tag)}
              className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-800/70 transition-all text-left group"
            >
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-950/60 border border-blue-800/40 flex items-center justify-center text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <Hash className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-200 group-hover:text-white transition-colors">
                    #{item.tag}
                  </p>
                  <p className="text-[10px] text-slate-400">{item.count}</p>
                </div>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 group-hover:text-blue-300">
                Trending
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Suggested Creators & Connections */}
      <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800/80 rounded-2xl p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Suggested Connections</span>
          </h3>
        </div>

        <div className="flex flex-col gap-3">
          {suggestedUsers.map((u) => {
            const isFollowed = followedIds.has(u.id);
            return (
              <div key={u.id} className="flex items-center justify-between gap-2">
                <div
                  onClick={() => onViewProfile(u.username)}
                  className="flex items-center gap-2.5 cursor-pointer min-w-0 flex-1 group"
                >
                  <img
                    src={u.avatar}
                    alt={u.name}
                    className="w-9 h-9 rounded-full object-cover border border-slate-700 shrink-0 group-hover:ring-2 group-hover:ring-blue-400 transition-all"
                    referrerPolicy="no-referrer"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white truncate leading-tight group-hover:text-blue-300">
                      {u.name}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">@{u.username}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {user && (
                    <button
                      onClick={() => onOpenChatWithUser(u)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                      title="Direct Message"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <button
                    onClick={() => handleFollow(u)}
                    disabled={isFollowed}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                      isFollowed
                        ? 'bg-slate-800 text-slate-400 cursor-default'
                        : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-xs'
                    }`}
                  >
                    {isFollowed ? 'Following' : 'Follow'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
};
