import React, { useState, useRef } from 'react';
import {
  Image,
  Video,
  BarChart2,
  Smile,
  MapPin,
  Globe,
  Users,
  Lock,
  X,
  Plus,
  Trash2,
  Sparkles,
  Send,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { PrivacyLevel, Post } from '../../types';

interface PostComposerProps {
  onPostCreated: (newPost: Post) => void;
  communityId?: string;
}

const EMOJI_LIST = ['✨', '🔥', '❤️', '🚀', '👏', '💡', '🎓', '🎉', '🙌', '💯', '🤩', '💬'];

export const PostComposer: React.FC<PostComposerProps> = ({
  onPostCreated,
  communityId,
}) => {
  const { user, openAuthModal } = useAuth();

  const [content, setContent] = useState('');
  const [mediaUrl, setMediaUrl] = useState<string>('');
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [location, setLocation] = useState('');
  const [showLocationInput, setShowLocationInput] = useState(false);
  const [privacy, setPrivacy] = useState<PrivacyLevel>('public');

  // Poll builder
  const [showPollBuilder, setShowPollBuilder] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState<string[]>(['', '']);

  // Emoji picker toggle
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  if (!user) {
    return (
      <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm text-center">
        <p className="text-sm text-slate-300 font-medium mb-3">
          Join the conversation on GIFTED! Connect, share ideas, and discover.
        </p>
        <button
          onClick={() => openAuthModal('signup')}
          className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-xs shadow-md transition-all"
        >
          Create an Account to Post
        </button>
      </div>
    );
  }

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video') => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 15 * 1024 * 1024) {
        setErrorMsg('File size must be under 15MB.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        setMediaUrl(reader.result as string);
        setMediaType(type);
        setErrorMsg('');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddPollOption = () => {
    if (pollOptions.length < 5) {
      setPollOptions([...pollOptions, '']);
    }
  };

  const handleUpdatePollOption = (index: number, val: string) => {
    const next = [...pollOptions];
    next[index] = val;
    setPollOptions(next);
  };

  const handleRemovePollOption = (index: number) => {
    if (pollOptions.length > 2) {
      setPollOptions(pollOptions.filter((_, i) => i !== index));
    }
  };

  const handleAddEmoji = (emoji: string) => {
    setContent((prev) => prev + emoji);
    setShowEmojiPicker(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!content.trim() && !mediaUrl && !showPollBuilder) {
      setErrorMsg('Please enter text, media, or create a poll.');
      return;
    }

    let pollPayload = undefined;
    if (showPollBuilder) {
      if (!pollQuestion.trim()) {
        setErrorMsg('Please enter a poll question.');
        return;
      }
      const validOpts = pollOptions.filter((o) => o.trim().length > 0);
      if (validOpts.length < 2) {
        setErrorMsg('Poll requires at least 2 valid options.');
        return;
      }
      pollPayload = {
        question: pollQuestion.trim(),
        options: validOpts,
      };
    }

    setLoading(true);
    try {
      const newPost = await api.createPost({
        content: content.trim(),
        mediaUrl: mediaUrl || undefined,
        mediaType: mediaUrl ? mediaType : undefined,
        poll: pollPayload,
        location: location.trim() || undefined,
        privacy,
        communityId,
      });

      // Reset form
      setContent('');
      setMediaUrl('');
      setLocation('');
      setShowLocationInput(false);
      setShowPollBuilder(false);
      setPollQuestion('');
      setPollOptions(['', '']);
      setShowEmojiPicker(false);

      onPostCreated(newPost);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to publish post.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      id="post-composer-card"
      className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm relative overflow-hidden"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        {/* Author Header & Privacy Picker */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src={user.avatar}
              alt={user.name}
              className="w-10 h-10 rounded-full object-cover border border-slate-700 shrink-0"
              referrerPolicy="no-referrer"
            />
            <div>
              <p className="text-xs font-bold text-white leading-tight">{user.name}</p>
              <div className="flex items-center gap-1 mt-0.5">
                <select
                  value={privacy}
                  onChange={(e) => setPrivacy(e.target.value as PrivacyLevel)}
                  className="bg-slate-800 text-[11px] font-medium text-slate-300 rounded-md px-2 py-0.5 border border-slate-700 focus:outline-none"
                >
                  <option value="public">🌍 Public</option>
                  <option value="friends">👥 Friends</option>
                  <option value="followers">✨ Followers</option>
                  <option value="only_me">🔒 Only Me</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Text Input */}
        <textarea
          id="post-composer-textarea"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={`What's on your mind, ${user.firstName}? Share ideas, #tags, @mentions...`}
          rows={3}
          className="w-full bg-transparent text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none resize-none pt-2"
        />

        {/* Location Tag input */}
        {showLocationInput && (
          <div className="flex items-center gap-2 p-2 bg-slate-800/80 rounded-xl border border-slate-700">
            <MapPin className="w-4 h-4 text-blue-400 shrink-0" />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Add location (e.g. UNILORIN Campus, London, Remote Hub)"
              className="w-full bg-transparent text-xs text-white focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                setLocation('');
                setShowLocationInput(false);
              }}
              className="text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Media Preview Box */}
        {mediaUrl && (
          <div className="relative rounded-xl overflow-hidden border border-slate-700 bg-slate-950 max-h-72 flex items-center justify-center">
            {mediaType === 'image' ? (
              <img src={mediaUrl} alt="Upload preview" className="w-full h-auto max-h-72 object-contain" />
            ) : (
              <video src={mediaUrl} controls className="w-full max-h-72" />
            )}
            <button
              type="button"
              onClick={() => setMediaUrl('')}
              className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 hover:bg-black text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Poll Builder Box */}
        {showPollBuilder && (
          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-indigo-500/30 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                <BarChart2 className="w-3.5 h-3.5" />
                <span>Create Interactive Poll</span>
              </span>
              <button
                type="button"
                onClick={() => setShowPollBuilder(false)}
                className="text-slate-400 hover:text-white text-xs"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <input
              type="text"
              value={pollQuestion}
              onChange={(e) => setPollQuestion(e.target.value)}
              placeholder="Ask a question..."
              className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500"
            />

            <div className="flex flex-col gap-2">
              {pollOptions.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => handleUpdatePollOption(idx, e.target.value)}
                    placeholder={`Option ${idx + 1}`}
                    className="flex-1 px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none"
                  />
                  {pollOptions.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemovePollOption(idx)}
                      className="text-slate-400 hover:text-rose-400 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {pollOptions.length < 5 && (
              <button
                type="button"
                onClick={handleAddPollOption}
                className="self-start text-[11px] text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Option</span>
              </button>
            )}
          </div>
        )}

        {/* Emoji Bar */}
        {showEmojiPicker && (
          <div className="flex items-center flex-wrap gap-1.5 p-2 bg-slate-800/90 rounded-xl border border-slate-700">
            {EMOJI_LIST.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => handleAddEmoji(emoji)}
                className="text-base p-1 hover:scale-125 transition-transform"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        {/* Error message */}
        {errorMsg && <p className="text-xs text-rose-400 font-medium">{errorMsg}</p>}

        {/* Bottom Toolbar & Publish */}
        <div className="border-t border-slate-800/80 pt-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Hidden File Inputs */}
            <input
              type="file"
              ref={imageInputRef}
              accept="image/*"
              onChange={(e) => handleMediaUpload(e, 'image')}
              className="hidden"
            />
            <input
              type="file"
              ref={videoInputRef}
              accept="video/*"
              onChange={(e) => handleMediaUpload(e, 'video')}
              className="hidden"
            />

            {/* Photo upload button */}
            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              className="p-2 rounded-xl text-slate-400 hover:text-emerald-400 hover:bg-slate-800 transition-colors"
              title="Add Photo"
            >
              <Image className="w-4 h-4" />
            </button>

            {/* Video upload button */}
            <button
              type="button"
              onClick={() => videoInputRef.current?.click()}
              className="p-2 rounded-xl text-slate-400 hover:text-purple-400 hover:bg-slate-800 transition-colors"
              title="Add Video"
            >
              <Video className="w-4 h-4" />
            </button>

            {/* Poll Builder button */}
            <button
              type="button"
              onClick={() => setShowPollBuilder(!showPollBuilder)}
              className={`p-2 rounded-xl transition-colors ${
                showPollBuilder
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-indigo-400 hover:bg-slate-800'
              }`}
              title="Create Poll"
            >
              <BarChart2 className="w-4 h-4" />
            </button>

            {/* Emoji picker button */}
            <button
              type="button"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className="p-2 rounded-xl text-slate-400 hover:text-amber-400 hover:bg-slate-800 transition-colors"
              title="Add Emoji"
            >
              <Smile className="w-4 h-4" />
            </button>

            {/* Location button */}
            <button
              type="button"
              onClick={() => setShowLocationInput(!showLocationInput)}
              className="p-2 rounded-xl text-slate-400 hover:text-blue-400 hover:bg-slate-800 transition-colors"
              title="Tag Location"
            >
              <MapPin className="w-4 h-4" />
            </button>
          </div>

          {/* Submit Post Button */}
          <button
            id="post-composer-submit-btn"
            type="submit"
            disabled={loading || (!content.trim() && !mediaUrl && !showPollBuilder)}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-semibold text-xs shadow-md shadow-blue-900/30 flex items-center gap-1.5 active:scale-95 transition-all disabled:opacity-40"
          >
            <span>{loading ? 'Publishing...' : 'Publish'}</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>
    </div>
  );
};
