import React, { useState } from 'react';
import {
  Settings,
  Shield,
  Bell,
  Lock,
  Eye,
  UserCheck,
  Volume2,
  Trash2,
  CheckCircle2,
  Moon,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { soundManager } from '../../lib/audio';

export const SettingsView: React.FC = () => {
  const { user, updateUser, logout } = useAuth();

  const [soundEnabled, setSoundEnabled] = useState(soundManager.getEnabled());
  const [allowDirectMessages, setAllowDirectMessages] = useState(true);
  const [profilePrivacy, setProfilePrivacy] = useState<'public' | 'friends'>('public');
  const [savedFeedback, setSavedFeedback] = useState(false);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundManager.setEnabled(next);
    if (next) soundManager.playReactionSound();
  };

  const handleSaveSettings = () => {
    setSavedFeedback(true);
    soundManager.playReactionSound();
    setTimeout(() => setSavedFeedback(false), 2500);
  };

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-4 pb-20">
      {/* Header */}
      <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-4 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-blue-400" />
          <h1 className="text-base font-bold text-white">Settings & Privacy</h1>
        </div>
        {savedFeedback && (
          <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Saved!
          </span>
        )}
      </div>

      {/* Preferences Cards */}
      <div className="flex flex-col gap-3">
        {/* Sound & Audio */}
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-950 border border-blue-800/40 flex items-center justify-center text-blue-400">
              <Volume2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">Audio Chimes & Interactions</p>
              <p className="text-[11px] text-slate-400">Play pleasant Web Audio chimes for notifications</p>
            </div>
          </div>

          <button
            onClick={handleToggleSound}
            className={`w-12 h-6 rounded-full transition-colors relative ${
              soundEnabled ? 'bg-blue-600' : 'bg-slate-700'
            }`}
          >
            <div
              className={`w-4 h-4 rounded-full bg-white transition-transform absolute top-1 ${
                soundEnabled ? 'right-1' : 'left-1'
              }`}
            />
          </button>
        </div>

        {/* Messaging Permissions */}
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-950 border border-indigo-800/40 flex items-center justify-center text-indigo-400">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">Allow Direct Messages</p>
              <p className="text-[11px] text-slate-400">Enable incoming messages from network members</p>
            </div>
          </div>

          <button
            onClick={() => setAllowDirectMessages(!allowDirectMessages)}
            className={`w-12 h-6 rounded-full transition-colors relative ${
              allowDirectMessages ? 'bg-blue-600' : 'bg-slate-700'
            }`}
          >
            <div
              className={`w-4 h-4 rounded-full bg-white transition-transform absolute top-1 ${
                allowDirectMessages ? 'right-1' : 'left-1'
              }`}
            />
          </button>
        </div>

        {/* Profile Visibility */}
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-950 border border-purple-800/40 flex items-center justify-center text-purple-400">
              <Eye className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">Profile Visibility</p>
              <p className="text-[11px] text-slate-400">Who can view your posts and details</p>
            </div>
          </div>

          <select
            value={profilePrivacy}
            onChange={(e) => setProfilePrivacy(e.target.value as any)}
            className="bg-slate-800 border border-slate-700 text-xs text-slate-200 rounded-xl px-3 py-1.5 focus:outline-none"
          >
            <option value="public">Public (Everyone)</option>
            <option value="friends">Friends Only</option>
          </select>
        </div>

        {/* Save button */}
        <button
          onClick={handleSaveSettings}
          className="mt-2 w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 text-white text-xs font-bold shadow-md transition-all"
        >
          Save Preferences
        </button>

        {/* Danger zone */}
        <div className="mt-4 p-4 rounded-2xl bg-rose-950/20 border border-rose-900/40 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-rose-300">Account Session</p>
            <p className="text-[11px] text-slate-400">End your current GIFTED session safely</p>
          </div>

          <button
            onClick={logout}
            className="px-4 py-2 rounded-xl bg-rose-600/80 hover:bg-rose-600 text-white text-xs font-semibold transition-colors"
          >
            Log Out
          </button>
        </div>
      </div>
    </div>
  );
};
