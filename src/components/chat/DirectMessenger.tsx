import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Send,
  Image as ImageIcon,
  Smile,
  Phone,
  Video,
  MoreVertical,
  Check,
  CheckCheck,
  Sparkles,
  ArrowLeft,
  X,
  Mic,
  PlusCircle,
  Paperclip,
} from 'lucide-react';
import { User, Message, Conversation } from '../../types';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { soundManager } from '../../lib/audio';

interface DirectMessengerProps {
  initialRecipient?: User | null;
  onCloseDirectChat?: () => void;
  onViewProfile?: (username: string) => void;
}

const CHAT_EMOJIS = ['❤️', '🔥', '👍', '😂', '🎉', '👏', '💯', '✨'];

export const DirectMessenger: React.FC<DirectMessengerProps> = ({
  initialRecipient,
  onCloseDirectChat,
  onViewProfile,
}) => {
  const { user } = useAuth();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeRecipient, setActiveRecipient] = useState<User | null>(initialRecipient || null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageText, setMessageText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [searching, setSearching] = useState(false);

  // Typing indicator
  const [isRecipientTyping, setIsRecipientTyping] = useState(false);

  // File attachment
  const [mediaUrl, setMediaUrl] = useState<string>('');
  const [uploadingMedia, setUploadingMedia] = useState(false);

  // Emoji picker
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  // Audio / Call modal simulation
  const [activeCall, setActiveCall] = useState<'audio' | 'video' | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Load conversations
  const loadConversations = async () => {
    try {
      const res = await api.getConversations();
      setConversations(res.conversations);
    } catch {}
  };

  useEffect(() => {
    loadConversations();
  }, [user]);

  // If initialRecipient passed
  useEffect(() => {
    if (initialRecipient) {
      setActiveRecipient(initialRecipient);
    }
  }, [initialRecipient]);

  // Load messages when activeRecipient changes
  useEffect(() => {
    if (!activeRecipient) return;

    const loadMessages = async () => {
      try {
        const res = await api.getMessages(activeRecipient.id);
        setMessages(res.messages);
        scrollToBottom();
      } catch {}
    };

    loadMessages();
  }, [activeRecipient]);

  // Listen to real-time events
  useEffect(() => {
    const unsubMsg = api.on('new_message', (data: { message: Message; conversationId: string }) => {
      const msg = data.message;
      if (
        activeRecipient &&
        (msg.senderId === activeRecipient.id || msg.recipientId === activeRecipient.id)
      ) {
        setMessages((prev) => [...prev, msg]);
        scrollToBottom();
        soundManager.playMessagePop();
      }
      loadConversations();
    });

    const unsubTyping = api.on('typing_status', (data: { senderId: string; isTyping: boolean }) => {
      if (activeRecipient && data.senderId === activeRecipient.id) {
        setIsRecipientTyping(data.isTyping);
      }
    });

    return () => {
      unsubMsg();
      unsubTyping();
    };
  }, [activeRecipient]);

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  // Search users for new chat
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        const res = await api.searchUsers(searchQuery);
        setSearchResults(res.users.filter((u) => u.id !== user?.id));
      } catch {}
      finally {
        setSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, user]);

  const handleTyping = (text: string) => {
    setMessageText(text);

    if (activeRecipient) {
      api.sendTypingIndicator(activeRecipient.id, true);

      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        api.sendTypingIndicator(activeRecipient.id, false);
      }, 2000);
    }
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!activeRecipient) return;

    const text = messageText.trim();
    if (!text && !mediaUrl) return;

    const currentMedia = mediaUrl;
    setMessageText('');
    setMediaUrl('');
    setShowEmojiPicker(false);

    try {
      const newMsg = await api.sendMessage(activeRecipient.id, text, currentMedia || undefined);
      setMessages((prev) => [...prev, newMsg]);
      scrollToBottom();
      soundManager.playMessagePop();
      loadConversations();
    } catch {}
  };

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setMediaUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleReactToMessage = async (msgId: string, emoji: string) => {
    try {
      const res = await api.reactToMessage(msgId, emoji);
      setMessages((prev) =>
        prev.map((m) => (m.id === msgId ? { ...m, reactions: res.reactions } : m))
      );
      soundManager.playReactionSound();
    } catch {}
  };

  return (
    <div className="w-full max-w-5xl mx-auto h-[calc(100vh-6.5rem)] pb-12 sm:pb-0">
      <div className="w-full h-full bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl shadow-xl flex overflow-hidden">
        {/* ================= LEFT: CONVERSATIONS LIST ================= */}
        <div
          className={`w-full md:w-80 border-r border-slate-800 flex flex-col bg-slate-950/60 ${
            activeRecipient ? 'hidden md:flex' : 'flex'
          }`}
        >
          {/* Header & Search */}
          <div className="p-3.5 border-b border-slate-800 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <span>Gifted Messages</span>
                <span className="text-[10px] bg-blue-600/30 text-blue-300 font-bold px-2 py-0.5 rounded-full">
                  Real-Time
                </span>
              </h2>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search or start new chat..."
                className="w-full pl-8 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* New Chat Search Dropdown results */}
          {searchQuery.trim() && (
            <div className="p-2 border-b border-slate-800 bg-slate-900/80 max-h-48 overflow-y-auto">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2">
                People
              </span>
              {searchResults.map((u) => (
                <div
                  key={u.id}
                  onClick={() => {
                    setActiveRecipient(u);
                    setSearchQuery('');
                  }}
                  className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-slate-800 cursor-pointer transition-colors"
                >
                  <img
                    src={u.avatar}
                    alt={u.name}
                    className="w-8 h-8 rounded-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white truncate">{u.name}</p>
                    <p className="text-[10px] text-slate-400 truncate">@{u.username}</p>
                  </div>
                </div>
              ))}
              {searchResults.length === 0 && !searching && (
                <p className="text-xs text-slate-400 p-2 text-center">No users found</p>
              )}
            </div>
          )}

          {/* Conversations Items */}
          <div className="flex-1 overflow-y-auto p-2 flex flex-col gap-1 custom-scrollbar">
            {conversations.length === 0 ? (
              <div className="text-center py-10 px-4 flex flex-col items-center gap-2">
                <Sparkles className="w-6 h-6 text-blue-400" />
                <p className="text-xs font-semibold text-white">No chats yet</p>
                <p className="text-[11px] text-slate-400">
                  Search above or tap on any creator profile to start a live conversation!
                </p>
              </div>
            ) : (
              conversations.map((conv) => {
                const isActive = activeRecipient?.id === conv.user.id;
                return (
                  <div
                    key={conv.id}
                    onClick={() => setActiveRecipient(conv.user)}
                    className={`flex items-center gap-3 p-2.5 rounded-xl cursor-pointer transition-all ${
                      isActive
                        ? 'bg-blue-600/20 border border-blue-500/40 text-white'
                        : 'hover:bg-slate-800/70 text-slate-300'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <img
                        src={conv.user.avatar}
                        alt={conv.user.name}
                        className="w-10 h-10 rounded-full object-cover border border-slate-700"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-slate-900" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-white truncate">{conv.user.name}</p>
                        {conv.lastMessage && (
                          <span className="text-[10px] text-slate-400">
                            {new Date(conv.lastMessage.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">
                        {conv.lastMessage?.content || (conv.lastMessage?.mediaUrl ? '📷 Photo' : 'Started a chat')}
                      </p>
                    </div>

                    {conv.unreadCount > 0 && (
                      <span className="w-5 h-5 rounded-full bg-blue-500 text-white text-[10px] font-bold flex items-center justify-center shrink-0 animate-pulse">
                        {conv.unreadCount}
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ================= RIGHT: ACTIVE CHAT THREAD ================= */}
        {activeRecipient ? (
          <div className="flex-1 flex flex-col bg-slate-900/40">
            {/* Active Contact Header */}
            <div className="p-3.5 border-b border-slate-800 flex items-center justify-between bg-slate-950/70">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setActiveRecipient(null)}
                  className="md:hidden p-1.5 text-slate-400 hover:text-white"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <img
                  src={activeRecipient.avatar}
                  alt={activeRecipient.name}
                  onClick={() => onViewProfile && onViewProfile(activeRecipient.username)}
                  className="w-9 h-9 rounded-full object-cover border border-slate-700 cursor-pointer"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <h3
                    onClick={() => onViewProfile && onViewProfile(activeRecipient.username)}
                    className="text-xs font-bold text-white cursor-pointer hover:text-blue-300 leading-none"
                  >
                    {activeRecipient.name}
                  </h3>
                  <span className="text-[10px] text-emerald-400 flex items-center gap-1 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Online • Real-time
                  </span>
                </div>
              </div>

              {/* Call Simulation Buttons */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    setActiveCall('audio');
                    soundManager.playNotificationChime();
                  }}
                  className="p-2 rounded-xl text-slate-400 hover:text-blue-400 hover:bg-slate-800 transition-colors"
                  title="Audio Call"
                >
                  <Phone className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    setActiveCall('video');
                    soundManager.playNotificationChime();
                  }}
                  className="p-2 rounded-xl text-slate-400 hover:text-purple-400 hover:bg-slate-800 transition-colors"
                  title="Video Call"
                >
                  <Video className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 custom-scrollbar">
              {messages.map((msg) => {
                const isMe = msg.senderId === user?.id;
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col group ${isMe ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`relative max-w-sm sm:max-w-md px-3.5 py-2.5 rounded-2xl text-xs ${
                        isMe
                          ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-br-xs shadow-md'
                          : 'bg-slate-800 text-slate-100 rounded-bl-xs border border-slate-700/60'
                      }`}
                    >
                      {/* Attached Media */}
                      {msg.mediaUrl && (
                        <div className="mb-2 rounded-xl overflow-hidden max-h-56 bg-black">
                          <img
                            src={msg.mediaUrl}
                            alt="Attachment"
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      )}

                      {/* Text */}
                      {msg.content && <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>}

                      {/* Time & Read Status */}
                      <div className="flex items-center justify-end gap-1 text-[9px] opacity-75 mt-1">
                        <span>
                          {new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                        {isMe && <CheckCheck className="w-3 h-3 text-blue-200" />}
                      </div>

                      {/* Floating Emoji Reactions Bar on Hover */}
                      <div
                        className={`absolute -bottom-3 ${
                          isMe ? 'right-2' : 'left-2'
                        } hidden group-hover:flex items-center gap-1 bg-slate-900 border border-slate-700 rounded-full px-1.5 py-0.5 shadow-lg z-20`}
                      >
                        {CHAT_EMOJIS.slice(0, 4).map((emoji) => (
                          <button
                            key={emoji}
                            onClick={() => handleReactToMessage(msg.id, emoji)}
                            className="text-xs hover:scale-125 transition-transform"
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>

                      {/* Displayed message reactions */}
                      {msg.reactions && Object.keys(msg.reactions).length > 0 && (
                        <div className="flex items-center gap-1 mt-1">
                          {Object.entries(msg.reactions).map(([emoji, usersOrCount]) => {
                            const c = Array.isArray(usersOrCount) ? usersOrCount.length : Number(usersOrCount);
                            return (
                              <span
                                key={emoji}
                                className="text-[10px] bg-black/40 px-1.5 py-0.5 rounded-full text-white"
                              >
                                {emoji} {c > 1 ? c : ''}
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Typing indicator */}
              {isRecipientTyping && (
                <div className="flex items-center gap-2 text-xs text-slate-400 italic">
                  <div className="flex items-center gap-1 bg-slate-800 px-3 py-1.5 rounded-full border border-slate-700">
                    <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" />
                    <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                  <span>{activeRecipient.firstName} is typing...</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Media Attachment Preview */}
            {mediaUrl && (
              <div className="p-2 border-t border-slate-800 bg-slate-950 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <img src={mediaUrl} alt="Preview" className="w-12 h-12 rounded-lg object-cover" />
                  <span className="text-xs text-slate-300">Photo attached</span>
                </div>
                <button onClick={() => setMediaUrl('')} className="p-1 text-slate-400 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Emoji bar */}
            {showEmojiPicker && (
              <div className="p-2 border-t border-slate-800 bg-slate-950 flex items-center flex-wrap gap-2">
                {CHAT_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => setMessageText((p) => p + emoji)}
                    className="text-base p-1 hover:scale-125 transition-transform"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}

            {/* Message Input Bar */}
            <form
              onSubmit={handleSendMessage}
              className="p-3 border-t border-slate-800 bg-slate-950/90 flex items-center gap-2"
            >
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                onChange={handleMediaUpload}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-2 text-slate-400 hover:text-blue-400 hover:bg-slate-800 rounded-xl transition-colors shrink-0"
                title="Attach photo"
              >
                <ImageIcon className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                className="p-2 text-slate-400 hover:text-amber-400 hover:bg-slate-800 rounded-xl transition-colors shrink-0"
                title="Insert emoji"
              >
                <Smile className="w-4 h-4" />
              </button>

              <input
                id="direct-message-input"
                type="text"
                value={messageText}
                onChange={(e) => handleTyping(e.target.value)}
                placeholder={`Message ${activeRecipient.name}...`}
                className="flex-1 px-3.5 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500 transition-all"
              />

              <button
                id="direct-message-send-btn"
                type="submit"
                disabled={!messageText.trim() && !mediaUrl}
                className="p-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-30 text-white shadow-md active:scale-95 transition-all shrink-0 cursor-pointer"
                title="Send Message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        ) : (
          <div className="hidden md:flex flex-1 flex-col items-center justify-center p-8 text-center gap-3">
            <div className="w-16 h-16 rounded-full bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <Send className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-white">Your Direct Messages</h3>
            <p className="text-xs text-slate-400 max-w-sm">
              Send real-time encrypted messages, share photos, and react to friends on GIFTED.
            </p>
          </div>
        )}
      </div>

      {/* ================= CALL SIMULATION MODAL ================= */}
      {activeCall && activeRecipient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="w-full max-w-sm bg-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl flex flex-col items-center text-center gap-4 animate-in zoom-in-95">
            <div className="relative">
              <img
                src={activeRecipient.avatar}
                alt={activeRecipient.name}
                className="w-24 h-24 rounded-full object-cover border-4 border-blue-500/50"
                referrerPolicy="no-referrer"
              />
              <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 border-2 border-slate-950 flex items-center justify-center text-white text-xs">
                📞
              </span>
            </div>

            <div>
              <h3 className="text-base font-bold text-white">{activeRecipient.name}</h3>
              <p className="text-xs text-blue-400 animate-pulse mt-1">
                {activeCall === 'video' ? 'Connecting HD Video Call...' : 'Connecting High-Fidelity Audio...'}
              </p>
            </div>

            <div className="flex items-center gap-4 mt-4">
              <button
                onClick={() => setActiveCall(null)}
                className="px-6 py-2.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg transition-colors"
              >
                End Call
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
