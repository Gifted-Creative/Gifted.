import React, { useState, useEffect } from 'react';
import { Bookmark, Folder, Sparkles } from 'lucide-react';
import { SavedPostItem } from '../../types';
import { api } from '../../lib/api';
import { PostCard } from '../feed/PostCard';

interface SavedPostsViewProps {
  onSelectHashtag?: (tag: string) => void;
  onViewProfile?: (username: string) => void;
}

export const SavedPostsView: React.FC<SavedPostsViewProps> = ({
  onSelectHashtag,
  onViewProfile,
}) => {
  const [savedItems, setSavedItems] = useState<SavedPostItem[]>([]);
  const [selectedCollection, setSelectedCollection] = useState<string>('All');
  const [loading, setLoading] = useState(true);

  const collections = ['All', 'Study', 'Business', 'Inspiration', 'Entertainment', 'General'];

  useEffect(() => {
    const loadSaved = async () => {
      setLoading(true);
      try {
        const res = await api.getSavedPosts();
        setSavedItems(res.savedPosts || res.saved || []);
      } catch {}
      finally {
        setLoading(false);
      }
    };
    loadSaved();
  }, []);

  const filtered = savedItems.filter((item) => {
    if (selectedCollection === 'All') return true;
    return item.collectionName === selectedCollection;
  });

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-4 pb-20">
      {/* Header */}
      <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-4 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bookmark className="w-5 h-5 text-indigo-400 fill-indigo-400" />
          <h1 className="text-base font-bold text-white">Saved Collections</h1>
        </div>
      </div>

      {/* Collection Folders */}
      <div className="flex items-center gap-1.5 bg-slate-900/80 border border-slate-800 rounded-2xl p-1.5 overflow-x-auto scrollbar-none">
        {collections.map((col) => (
          <button
            key={col}
            onClick={() => setSelectedCollection(col)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
              selectedCollection === col
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Folder className="w-3.5 h-3.5" />
            <span>{col}</span>
          </button>
        ))}
      </div>

      {/* Posts */}
      {loading ? (
        <p className="text-xs text-slate-400 text-center py-8">Loading saved posts...</p>
      ) : filtered.length === 0 ? (
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 text-center text-slate-400 text-xs flex flex-col items-center gap-2">
          <Bookmark className="w-6 h-6 text-slate-600" />
          <p>No saved posts in this collection yet.</p>
          <p className="text-[11px] text-slate-500">
            Tap the bookmark icon on any post in your feed to organize it into a collection.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {filtered.map((item) => (
            <PostCard
              key={item.id}
              post={item.post}
              onSelectHashtag={onSelectHashtag}
              onViewProfile={onViewProfile}
            />
          ))}
        </div>
      )}
    </div>
  );
};
