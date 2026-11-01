import React, { useState } from 'react';
import { Smile, Heart, Award, Sparkles, BookOpen, ThumbsUp } from 'lucide-react';

interface EmojiPickerProps {
  onSelectEmoji: (emoji: string) => void;
  onClose: () => void;
}

const EMOJI_CATEGORIES = [
  {
    id: 'popular',
    name: 'Popular',
    icon: Sparkles,
    emojis: ['👋', '🙏', '😊', '🎓', '📚', '💡', '✅', '🔥', '👍', '❤️', '👏', '🎯', '🇳🇬', '🏆', '🚀', '💬', '📞', '💻', '📖', '🏫', '🎒', '⏳', '✨', '🎉']
  },
  {
    id: 'faces',
    name: 'Smileys',
    icon: Smile,
    emojis: ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '😉', '😌', '😍', '🥰', '😘', '😋', '😎', '🥳', '🤩', '🤔', '🤝', '🙌', '✌️']
  },
  {
    id: 'study',
    name: 'Study & Exams',
    icon: BookOpen,
    emojis: ['📚', '📖', '📝', '✏️', '✒️', '📊', '📈', '📋', '📁', '🎓', '🏫', '🏛️', '🔬', '🧪', '💡', '🧠', '💼', '📌', '📑', '🔍', '🥇', '🥈', '🏅', '🏆']
  },
  {
    id: 'reactions',
    name: 'Reactions',
    icon: ThumbsUp,
    emojis: ['👍', '👎', '👏', '🙌', '🤝', '🤲', '💪', '👌', '✌️', '🤞', '💯', '🔥', '⭐', '🌟', '✨', '🎉', '🎊', '🎈', '❤️', '💙', '💚', '💛', '💜', '🤍']
  }
];

export const EmojiPicker: React.FC<EmojiPickerProps> = ({ onSelectEmoji, onClose }) => {
  const [activeTab, setActiveTab] = useState('popular');

  const currentCategory = EMOJI_CATEGORIES.find((c) => c.id === activeTab) || EMOJI_CATEGORIES[0];

  return (
    <div 
      className="bg-white border border-slate-200 rounded-2xl shadow-xl p-3 w-72 sm:w-80 animate-in fade-in zoom-in-95 z-40 select-none"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Category Tabs */}
      <div className="flex items-center gap-1 border-b border-slate-100 pb-2 mb-2">
        {EMOJI_CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const isActive = activeTab === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveTab(cat.id)}
              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-600 font-bold'
                  : 'text-slate-500 hover:bg-slate-50'
              }`}
              title={cat.name}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="text-[10px] hidden sm:inline">{cat.name}</span>
            </button>
          );
        })}
      </div>

      {/* Grid of Emojis */}
      <div className="grid grid-cols-6 sm:grid-cols-8 gap-1.5 max-h-48 overflow-y-auto p-1">
        {currentCategory.emojis.map((emoji, index) => (
          <button
            key={index}
            type="button"
            onClick={() => onSelectEmoji(emoji)}
            className="w-8 h-8 flex items-center justify-center text-lg hover:bg-slate-100 rounded-lg transition-transform active:scale-125"
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
};
