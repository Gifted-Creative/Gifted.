import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useAdmin } from '../context/AdminContext';
import { PageRoute, MessageAttachment, DirectMessage, StudentProfile } from '../types';
import { ADMIN_DESK_PROFILE } from '../lib/initialData';
import { getWhatsAppUrl } from '../lib/whatsapp';
import { 
  MessageCircle, 
  Send, 
  Paperclip, 
  Smile, 
  Mic, 
  Phone, 
  Video, 
  Check, 
  CheckCheck, 
  ShieldCheck, 
  FileText, 
  Image as ImageIcon, 
  Video as VideoIcon, 
  X, 
  GraduationCap, 
  Sparkles, 
  Clock, 
  ExternalLink,
  BookOpen,
  Award,
  AlertCircle,
  Users,
  Search,
  ArrowLeft,
  UserPlus,
  UserCheck,
  Building2,
  Lock
} from 'lucide-react';
import { VoiceNotePlayer } from '../components/common/VoiceNotePlayer';
import { VoiceRecorder } from '../components/common/VoiceRecorder';
import { EmojiPicker } from '../components/common/EmojiPicker';
import { MediaLightBoxModal } from '../components/common/MediaLightBoxModal';
import { CallModal } from '../components/common/CallModal';
import { StudentProfileModal } from '../components/connect/StudentProfileModal';
import { ConnectRequestModal } from '../components/connect/ConnectRequestModal';

interface MessagesPageProps {
  initialRecipientId?: string;
  onNavigate: (page: PageRoute, params?: Record<string, string>) => void;
}

export const MessagesPage: React.FC<MessagesPageProps> = ({ initialRecipientId, onNavigate }) => {
  const { 
    currentUser,
    currentUserStudent, 
    messages, 
    friends,
    friendRequests,
    students,
    sendStudentMessage, 
    sendPeerMessage,
    markAdminMessagesAsReadByStudent,
    markPeerMessagesAsRead,
    sendFriendRequest,
    acceptFriendRequest,
    declineFriendRequest,
    cancelFriendRequest,
    getFriendsList,
    areStudentsConnected,
    setActiveChatRecipient,
    retryFailedMessage,
    settings 
  } = useAdmin();

  const currentStudent = currentUserStudent || currentUser;

  // Active conversation ID: 'admin' or student.id
  const [activeConversationId, setActiveConversationId] = useState<string>(
    initialRecipientId || 'admin'
  );

  // When initialRecipientId changes from props, update active conversation and open chat view
  useEffect(() => {
    if (initialRecipientId) {
      setActiveConversationId(initialRecipientId);
      setMobileView('chat');
    }
  }, [initialRecipientId]);

  // Synchronize active open conversation to suppress redundant in-app notifications
  useEffect(() => {
    setActiveChatRecipient(activeConversationId);
    return () => {
      setActiveChatRecipient(null);
    };
  }, [activeConversationId, setActiveChatRecipient]);

  // Mobile sidebar view toggle: 'list' | 'chat'
  const [mobileView, setMobileView] = useState<'list' | 'chat'>(
    initialRecipientId ? 'chat' : 'chat'
  );

  // Search in conversation list
  const [convSearchQuery, setConvSearchQuery] = useState('');

  // Modals
  const [viewingProfileStudent, setViewingProfileStudent] = useState<StudentProfile | null>(null);
  const [connectingStudent, setConnectingStudent] = useState<StudentProfile | null>(null);

  // Message composition state
  const [inputText, setInputText] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [pendingAttachments, setPendingAttachments] = useState<MessageAttachment[]>([]);
  const [lightboxAttachment, setLightboxAttachment] = useState<MessageAttachment | null>(null);

  // Call modal state (Consultant desk only)
  const [callModalOpen, setCallModalOpen] = useState(false);
  const [callType, setCallType] = useState<'voice' | 'video'>('voice');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatScrollContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Connected friends list
  const connectedPeers = useMemo(() => {
    return getFriendsList(currentStudent?.id);
  }, [currentStudent, getFriendsList, friends, friendRequests, students]);

  // Target peer if activeConversationId is not 'admin'
  const targetPeer = useMemo(() => {
    if (activeConversationId === 'admin') return null;
    return students.find((s) => s.id === activeConversationId) || null;
  }, [activeConversationId, students]);

  // Is target peer an accepted connection?
  const isTargetPeerConnected = useMemo(() => {
    if (activeConversationId === 'admin') return true;
    return areStudentsConnected(currentStudent?.id, activeConversationId);
  }, [activeConversationId, currentStudent?.id, areStudentsConnected]);

  // Connection status with target peer
  const targetPeerConnectionStatus = useMemo<'none' | 'sent' | 'received' | 'friend'>(() => {
    if (!currentStudent || !targetPeer) return 'none';
    if (areStudentsConnected(currentStudent.id, targetPeer.id)) return 'friend';

    const sentReq = friendRequests.find(
      (r) => r.senderId === currentStudent.id && r.receiverId === targetPeer.id && r.status === 'pending'
    );
    if (sentReq) return 'sent';

    const receivedReq = friendRequests.find(
      (r) => r.senderId === targetPeer.id && r.receiverId === currentStudent.id && r.status === 'pending'
    );
    if (receivedReq) return 'received';

    return 'none';
  }, [currentStudent, targetPeer, areStudentsConnected, friendRequests]);

  // Mark messages as read when active conversation or message length changes
  useEffect(() => {
    if (!currentStudent) return;
    if (activeConversationId === 'admin') {
      markAdminMessagesAsReadByStudent(currentStudent.id);
    } else if (isTargetPeerConnected) {
      markPeerMessagesAsRead(activeConversationId);
    }
  }, [activeConversationId, isTargetPeerConnected, currentStudent, messages.length]);

  // Messages in current conversation
  const currentMessages = useMemo<DirectMessage[]>(() => {
    if (!currentStudent) return [];

    if (activeConversationId === 'admin') {
      return messages.filter(
        (m: DirectMessage) =>
          (m.senderId === currentStudent.id && m.receiverId === 'admin') ||
          (m.senderId === 'admin' && m.receiverId === currentStudent.id)
      ).sort((a: DirectMessage, b: DirectMessage) => {
        const timeA = new Date(a.createdAt || a.timestamp || 0).getTime();
        const timeB = new Date(b.createdAt || b.timestamp || 0).getTime();
        return timeA - timeB;
      });
    }

    // Peer messages
    return messages.filter(
      (m: DirectMessage) =>
        (m.senderId === currentStudent.id && m.receiverId === activeConversationId) ||
        (m.senderId === activeConversationId && m.receiverId === currentStudent.id)
    ).sort((a: DirectMessage, b: DirectMessage) => {
      const timeA = new Date(a.createdAt || a.timestamp || 0).getTime();
      const timeB = new Date(b.createdAt || b.timestamp || 0).getTime();
      return timeA - timeB;
    });
  }, [messages, currentStudent, activeConversationId]);

  // Scroll inner chat container to bottom on message append without jumping the window
  useEffect(() => {
    if (chatScrollContainerRef.current) {
      chatScrollContainerRef.current.scrollTop = chatScrollContainerRef.current.scrollHeight;
    }
  }, [currentMessages.length]);

  // Unread count from admin
  const adminUnreadCount = useMemo(() => {
    if (!currentStudent) return 0;
    return messages.filter(
      (m) => m.senderId === 'admin' && m.receiverId === currentStudent.id && !m.isRead && m.status !== 'read'
    ).length;
  }, [messages, currentStudent]);

  // Unread count map for each peer
  const peerUnreadMap = useMemo(() => {
    if (!currentStudent) return {};
    const map: Record<string, number> = {};
    messages.forEach((m) => {
      if (m.receiverId === currentStudent.id && m.senderId !== 'admin' && !m.isRead && m.status !== 'read') {
        map[m.senderId] = (map[m.senderId] || 0) + 1;
      }
    });
    return map;
  }, [messages, currentStudent]);

  // Last message snippet helper
  const getLastMessageForPeer = (peerId: string) => {
    if (!currentStudent) return null;
    const peerMsgs = messages.filter(
      (m) =>
        (m.senderId === currentStudent.id && m.receiverId === peerId) ||
        (m.senderId === peerId && m.receiverId === currentStudent.id)
    ).sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

    return peerMsgs[0] || null;
  };

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() && pendingAttachments.length === 0) return;

    if (activeConversationId === 'admin') {
      sendStudentMessage(
        inputText.trim(),
        pendingAttachments.length > 0 ? pendingAttachments : undefined
      );
    } else {
      // Send peer message (strictly checks connection)
      sendPeerMessage(
        activeConversationId,
        inputText.trim(),
        pendingAttachments.length > 0 ? pendingAttachments : undefined
      );
    }

    setInputText('');
    setPendingAttachments([]);
    setShowEmojiPicker(false);
  };

  const handleSendVoiceNote = (audioUrl: string, duration: number) => {
    const voiceAttachment: MessageAttachment = {
      type: 'audio',
      url: audioUrl,
      name: `Voice Note (${duration}s)`,
      duration: duration,
    };

    if (activeConversationId === 'admin') {
      sendStudentMessage(
        '🎙️ Voice Note from Student',
        [voiceAttachment],
        true,
        duration
      );
    } else {
      sendPeerMessage(
        activeConversationId,
        '🎙️ Voice Note',
        [voiceAttachment],
        true,
        duration
      );
    }
    setIsRecordingVoice(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      const isImg = file.type.startsWith('image/');
      const isVid = file.type.startsWith('video/');
      const isAud = file.type.startsWith('audio/');
      
      const type: MessageAttachment['type'] = isImg ? 'image' : isVid ? 'video' : isAud ? 'audio' : 'file';

      reader.onload = () => {
        const url = reader.result as string;
        const newAttachment: MessageAttachment = {
          type,
          url,
          name: file.name,
          size: `${(file.size / 1024).toFixed(1)} KB`
        };
        setPendingAttachments((prev) => [...prev, newAttachment]);
      };

      reader.readAsDataURL(file);
    });

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removePendingAttachment = (index: number) => {
    setPendingAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSelectEmoji = (emoji: string) => {
    setInputText((prev) => prev + emoji);
    textareaRef.current?.focus();
  };

  const startVoiceCall = () => {
    setCallType('voice');
    setCallModalOpen(true);
  };

  const startVideoCall = () => {
    setCallType('video');
    setCallModalOpen(true);
  };

  const formatMessageTime = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  const formatMessageDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      const today = new Date();
      if (d.toDateString() === today.toDateString()) {
        return 'Today';
      }
      return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  const handleWhatsAppDeskFallback = () => {
    const msg = `Hello Gifted Educational Consultants, I am inquiring regarding admission guidelines and Post-UTME screening guidance.`;
    const url = getWhatsAppUrl(settings.whatsappNumber || '08134625695', msg);
    window.open(url, '_blank');
  };

  // Filtered peers for sidebar search
  const filteredPeers = useMemo(() => {
    if (!convSearchQuery.trim()) return connectedPeers;
    const q = convSearchQuery.toLowerCase().trim();
    return connectedPeers.filter(
      (p) =>
        p.fullName.toLowerCase().includes(q) ||
        (p.username && p.username.toLowerCase().includes(q)) ||
        (p.course && p.course.toLowerCase().includes(q)) ||
        (p.institution && p.institution.toLowerCase().includes(q))
    );
  }, [connectedPeers, convSearchQuery]);

  return (
    <div id="messages-consultation-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Top Header Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-5 sm:p-8 shadow-xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/20 text-blue-300 border border-blue-400/30 rounded-full text-xs font-bold">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Academic Communications &amp; Study Hub</span>
          </div>
          <h1 className="text-xl sm:text-3xl font-extrabold font-heading text-white">
            Gifted Advisory Desk &amp; Scholar Study Chats
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Communicate officially with the verified Gifted Educational Consultants advisory team, or collaborate directly with your accepted study connections.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleWhatsAppDeskFallback}
            className="w-full sm:w-auto px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-1.5 active:scale-95"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp Fast Desk</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('connect')}
            className="w-full sm:w-auto px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 active:scale-95"
          >
            <Users className="w-4 h-4 text-blue-300" />
            <span>Find Study Partners</span>
          </button>
        </div>
      </div>

      {/* Main Dual-Panel Messaging Interface Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ========================================================================= */}
        {/* LEFT COLUMN: CONVERSATION LIST (4 cols) */}
        {/* ========================================================================= */}
        <div className={`lg:col-span-4 space-y-4 ${mobileView === 'chat' ? 'hidden lg:block' : 'block'}`}>
          <div className="bg-white rounded-3xl p-4 border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm font-heading flex items-center gap-1.5">
                <MessageCircle className="w-4 h-4 text-blue-600" />
                <span>Conversations</span>
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('connect')}
                className="text-[11px] font-bold text-blue-600 hover:underline flex items-center gap-1"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Connect</span>
              </button>
            </div>

            {/* Conversation Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={convSearchQuery}
                onChange={(e) => setConvSearchQuery(e.target.value)}
                placeholder="Search conversations..."
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
              />
            </div>

            {/* Channel Item 1: Official Consultant Desk (ALWAYS AT TOP) */}
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-1 block">
                Official Advisory Channel
              </span>
              <button
                type="button"
                id="conv-item-admin"
                onClick={() => {
                  setActiveConversationId('admin');
                  setMobileView('chat');
                }}
                className={`w-full p-3 rounded-2xl flex items-center justify-between gap-3 text-left transition-all cursor-pointer ${
                  activeConversationId === 'admin'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-800'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative shrink-0">
                    <img
                      src={ADMIN_DESK_PROFILE.avatar}
                      alt="Consultant Desk"
                      className="w-11 h-11 rounded-xl object-cover border border-white/40"
                    />
                    <span className="w-3 h-3 rounded-full bg-emerald-400 border-2 border-white absolute -bottom-0.5 -right-0.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <h4 className={`text-xs font-bold truncate ${activeConversationId === 'admin' ? 'text-white' : 'text-slate-900'}`}>
                        Consultant Desk
                      </h4>
                      <ShieldCheck className={`w-3.5 h-3.5 shrink-0 ${activeConversationId === 'admin' ? 'text-blue-200' : 'text-blue-600'}`} />
                    </div>
                    <p className={`text-[11px] truncate mt-0.5 ${activeConversationId === 'admin' ? 'text-blue-100' : 'text-slate-500'}`}>
                      Official Admission Advisory
                    </p>
                  </div>
                </div>

                {adminUnreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500 text-white shrink-0">
                    {adminUnreadCount}
                  </span>
                )}
              </button>
            </div>

            {/* Channel Item 2: Connected Scholars List */}
            <div className="space-y-1 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between px-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Connected Scholars ({connectedPeers.length})
                </span>
                <span className="text-[10px] text-slate-400">1-on-1 Study</span>
              </div>

              {connectedPeers.length === 0 ? (
                <div className="p-4 rounded-2xl bg-slate-50 text-center space-y-2 border border-slate-100">
                  <p className="text-xs text-slate-500">
                    No study connections yet.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('connect')}
                    className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-[11px] font-bold shadow-xs hover:bg-blue-700 transition-all inline-flex items-center gap-1"
                  >
                    <UserPlus className="w-3 h-3" />
                    <span>Find Study Partners</span>
                  </button>
                </div>
              ) : filteredPeers.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-400">
                  No scholars match &ldquo;{convSearchQuery}&rdquo;
                </div>
              ) : (
                <div className="space-y-1.5 max-h-[380px] overflow-y-auto pr-1">
                  {filteredPeers.map((peer) => {
                    const isSelected = activeConversationId === peer.id;
                    const unread = peerUnreadMap[peer.id] || 0;
                    const lastMsg = getLastMessageForPeer(peer.id);

                    return (
                      <button
                        key={peer.id}
                        type="button"
                        id={`conv-item-${peer.id}`}
                        onClick={() => {
                          setActiveConversationId(peer.id);
                          setMobileView('chat');
                        }}
                        className={`w-full p-2.5 rounded-2xl flex items-center justify-between gap-3 text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-blue-600 text-white shadow-md'
                            : 'bg-slate-50 hover:bg-slate-100 text-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="relative shrink-0">
                            <img
                              src={peer.avatar}
                              alt={peer.fullName}
                              className="w-10 h-10 rounded-xl object-cover border border-slate-200"
                            />
                            <span 
                              className={`w-2.5 h-2.5 rounded-full border border-white absolute -bottom-0.5 -right-0.5 ${
                                peer.isOnline ? 'bg-emerald-500' : 'bg-slate-300'
                              }`} 
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1">
                              <h4 className={`text-xs font-bold truncate ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                                {peer.fullName}
                              </h4>
                              {peer.verified !== false && (
                                <Check className={`w-3 h-3 shrink-0 ${isSelected ? 'text-blue-200' : 'text-blue-600'}`} />
                              )}
                            </div>
                            <p className={`text-[11px] truncate mt-0.5 ${isSelected ? 'text-blue-100' : 'text-slate-500'}`}>
                              {lastMsg ? (lastMsg.text || lastMsg.content) : (peer.course || peer.institution || 'Study Partner')}
                            </p>
                          </div>
                        </div>

                        {unread > 0 && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500 text-white shrink-0">
                            {unread}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* RIGHT COLUMN: ACTIVE CHAT PANEL (8 cols) */}
        {/* ========================================================================= */}
        <div className={`lg:col-span-8 ${mobileView === 'list' ? 'hidden lg:block' : 'block'}`}>
          {/* CASE A: USER CLICKED ON AN UNCONNECTED STUDENT (Academic Connection Shield) */}
          {activeConversationId !== 'admin' && !isTargetPeerConnected ? (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-10 text-center space-y-6">
              <div className="w-16 h-16 rounded-3xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto border border-amber-200 shadow-xs">
                <Lock className="w-8 h-8" />
              </div>

              <div className="space-y-2 max-w-md mx-auto">
                <span className="text-[11px] font-extrabold text-amber-800 uppercase tracking-wider bg-amber-100 px-3 py-1 rounded-full">
                  Academic Connection Required
                </span>
                <h2 className="text-xl font-extrabold text-slate-900 font-heading">
                  Connect Before Starting 1-on-1 Study Messaging
                </h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                  To protect candidates and undergraduates from unsolicited spam and preserve a focused academic environment, direct messaging is exclusively available between verified accepted connections.
                </p>
              </div>

              {/* Target Candidate Card Preview */}
              {targetPeer && (
                <div className="max-w-sm mx-auto p-4 bg-slate-50 rounded-2xl border border-slate-200 text-left flex items-center gap-3">
                  <img
                    src={targetPeer.avatar}
                    alt={targetPeer.fullName}
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200"
                  />
                  <div className="min-w-0 flex-1 text-xs">
                    <h4 className="font-bold text-slate-900 truncate">
                      {targetPeer.fullName}
                    </h4>
                    {targetPeer.username && (
                      <p className="text-blue-600 font-mono text-[11px]">
                        @{targetPeer.username}
                      </p>
                    )}
                    <p className="text-slate-500 text-[11px] truncate mt-0.5">
                      {targetPeer.institution || targetPeer.targetInstitution}
                    </p>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                {targetPeerConnectionStatus === 'sent' ? (
                  <div className="space-y-2">
                    <span className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-50 text-amber-800 border border-amber-200 rounded-xl text-xs font-bold">
                      <Clock className="w-4 h-4 text-amber-600" />
                      <span>Connection Request is Pending Approval</span>
                    </span>
                    <p className="text-[11px] text-slate-400">
                      Messaging will automatically unlock as soon as {targetPeer?.fullName.split(' ')[0]} accepts.
                    </p>
                  </div>
                ) : targetPeerConnectionStatus === 'received' && targetPeer ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const req = friendRequests.find((r) => r.senderId === targetPeer.id && r.receiverId === currentStudent?.id);
                        if (req) {
                          acceptFriendRequest(req.id);
                        } else {
                          acceptFriendRequest(targetPeer.id);
                        }
                      }}
                      className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-1.5"
                    >
                      <Check className="w-4 h-4" />
                      <span>Accept Request &amp; Start Chat</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const req = friendRequests.find((r) => r.senderId === targetPeer.id && r.receiverId === currentStudent?.id);
                        if (req) {
                          declineFriendRequest(req.id);
                        } else {
                          declineFriendRequest(targetPeer.id);
                        }
                      }}
                      className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all"
                    >
                      Decline
                    </button>
                  </div>
                ) : targetPeer ? (
                  <button
                    type="button"
                    onClick={() => setConnectingStudent(targetPeer)}
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2 active:scale-95"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Send Connect Request to {targetPeer.fullName.split(' ')[0]}</span>
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={() => {
                    setActiveConversationId('admin');
                    setMobileView('chat');
                  }}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all"
                >
                  Return to Official Desk
                </button>
              </div>
            </div>
          ) : (
            /* CASE B: ACTIVE AUTHORIZED CONVERSATION (Consultant Desk OR Connected Peer) */
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col h-[650px] overflow-hidden">
              {/* Chat Header */}
              <div className="px-4 sm:px-6 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  {/* Mobile Back Button to list */}
                  <button
                    type="button"
                    onClick={() => setMobileView('list')}
                    className="lg:hidden p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-200 rounded-lg"
                    title="Back to conversations"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>

                  <div className="relative">
                    <img
                      src={
                        activeConversationId === 'admin'
                          ? ADMIN_DESK_PROFILE.avatar
                          : targetPeer?.avatar
                      }
                      alt="Avatar"
                      className="w-10 h-10 rounded-xl object-cover border border-slate-300"
                    />
                    <span 
                      className={`w-2.5 h-2.5 rounded-full border-2 border-white absolute -bottom-0.5 -right-0.5 ${
                        activeConversationId === 'admin' || targetPeer?.isOnline
                          ? 'bg-emerald-500'
                          : 'bg-slate-300'
                      }`} 
                    />
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-bold text-slate-900 text-xs sm:text-sm font-heading">
                        {activeConversationId === 'admin'
                          ? 'Gifted Consultants Desk'
                          : targetPeer?.fullName}
                      </h3>
                      {activeConversationId === 'admin' ? (
                        <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                      ) : (
                        <span className="text-[10px] font-bold text-blue-600 font-mono">
                          @{targetPeer?.username}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 flex items-center gap-1">
                      {activeConversationId === 'admin' ? (
                        <>
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          <span>Advisory Support &bull; Replies within minutes</span>
                        </>
                      ) : (
                        <>
                          <Building2 className="w-3 h-3 text-slate-400" />
                          <span className="truncate max-w-[200px] sm:max-w-xs">
                            {targetPeer?.institution || targetPeer?.targetInstitution || 'Academic Partner'}
                          </span>
                        </>
                      )}
                    </p>
                  </div>
                </div>

                {/* Right Header Actions */}
                <div className="flex items-center gap-1.5 sm:gap-2">
                  {activeConversationId === 'admin' ? (
                    <>
                      <button
                        type="button"
                        onClick={startVoiceCall}
                        className="p-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors cursor-pointer touch-manipulation active:scale-95"
                        title="Voice Consultation Call"
                      >
                        <Phone className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={startVideoCall}
                        className="p-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors cursor-pointer touch-manipulation active:scale-95"
                        title="Video Screening Review"
                      >
                        <Video className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={handleWhatsAppDeskFallback}
                        className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-xl text-xs font-bold transition-all"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </button>
                    </>
                  ) : targetPeer ? (
                    <button
                      type="button"
                      onClick={() => setViewingProfileStudent(targetPeer)}
                      className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold rounded-xl transition-colors flex items-center gap-1"
                    >
                      <GraduationCap className="w-3.5 h-3.5" />
                      <span>Academic Profile</span>
                    </button>
                  ) : null}
                </div>
              </div>

              {/* Message Thread Body */}
              <div ref={chatScrollContainerRef} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-slate-50/50">
                {currentMessages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
                    <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-xs">
                      <MessageCircle className="w-7 h-7" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-bold text-slate-800 text-sm">
                        {activeConversationId === 'admin'
                          ? 'Welcome to the Gifted Consultants Direct Desk'
                          : `Study chat with ${targetPeer?.fullName}`}
                      </h4>
                      <p className="text-xs text-slate-500 max-w-sm">
                        {activeConversationId === 'admin'
                          ? 'Ask any question regarding university cutoffs, Post-UTME screening, course combinations, or scholarship eligibility.'
                          : 'Exchange syllabus past questions, screening advice, cutoffs, or form study groups together.'}
                      </p>
                    </div>
                  </div>
                ) : (
                  currentMessages.map((msg, idx) => {
                    const isMe = msg.senderId === currentStudent?.id;
                    const showDate =
                      idx === 0 ||
                      formatMessageDate(msg.createdAt) !==
                        formatMessageDate(currentMessages[idx - 1]?.createdAt);

                    return (
                      <React.Fragment key={msg.id}>
                        {showDate && (
                          <div className="flex justify-center my-3">
                            <span className="px-3 py-1 bg-slate-200/70 text-slate-600 text-[10px] font-bold rounded-full uppercase tracking-wider">
                              {formatMessageDate(msg.createdAt)}
                            </span>
                          </div>
                        )}

                        <div className={`flex items-end gap-2 ${isMe ? 'justify-end' : 'justify-start'}`}>
                          {!isMe && (
                            <img
                              src={
                                msg.senderId === 'admin'
                                  ? ADMIN_DESK_PROFILE.avatar
                                  : targetPeer?.avatar
                              }
                              alt="Sender"
                              className="w-7 h-7 rounded-lg object-cover shrink-0 mb-1 border border-slate-200"
                            />
                          )}

                          <div
                            className={`max-w-[85%] sm:max-w-[70%] rounded-2xl p-3.5 space-y-1.5 shadow-xs ${
                              isMe
                                ? 'bg-blue-600 text-white rounded-br-xs'
                                : 'bg-white text-slate-900 border border-slate-200/80 rounded-bl-xs'
                            }`}
                          >
                            {/* Voice Note Player */}
                            {msg.isVoiceNote ? (
                              <VoiceNotePlayer
                                audioUrl={msg.attachments?.[0]?.url || ''}
                                duration={msg.voiceNoteDuration || msg.attachments?.[0]?.duration || 0}
                                isMe={isMe}
                              />
                            ) : (
                              <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap break-words font-medium">
                                {msg.text || msg.content}
                              </p>
                            )}

                            {/* Attachments */}
                            {msg.attachments && msg.attachments.length > 0 && !msg.isVoiceNote && (
                              <div className="space-y-1.5 pt-1">
                                {msg.attachments.map((att, attIdx) => (
                                  <div key={attIdx}>
                                    {att.type === 'image' && (
                                      <img
                                        src={att.url}
                                        alt={att.name || 'Attachment'}
                                        onClick={() => setLightboxAttachment(att)}
                                        className="rounded-xl max-h-52 w-full object-cover cursor-pointer hover:opacity-95 transition-opacity"
                                      />
                                    )}

                                    {att.type === 'file' && (
                                      <button
                                        type="button"
                                        onClick={() => setLightboxAttachment(att)}
                                        className={`flex items-center gap-2 p-2 rounded-xl w-full text-left transition-colors ${
                                          isMe
                                            ? 'bg-blue-700 hover:bg-blue-800 text-white'
                                            : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                                        }`}
                                      >
                                        <FileText className="w-4 h-4 shrink-0 text-blue-400" />
                                        <div className="min-w-0 flex-1 text-xs">
                                          <p className="font-bold truncate">{att.name}</p>
                                          <span className="text-[10px] opacity-80">{att.size || 'Document'}</span>
                                        </div>
                                      </button>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Timestamp & Read Status */}
                            <div
                              className={`flex items-center justify-end gap-1 text-[10px] font-medium pt-0.5 ${
                                isMe ? 'text-blue-200' : 'text-slate-400'
                              }`}
                            >
                              <span>{formatMessageTime(msg.createdAt)}</span>
                              {isMe && (
                                <span className="flex items-center gap-1">
                                  {msg.status === 'failed' ? (
                                    <button
                                      type="button"
                                      onClick={() => retryFailedMessage(msg.id)}
                                      className="flex items-center gap-1 text-rose-200 hover:text-white font-bold underline cursor-pointer"
                                      title="Message sending failed. Tap to retry."
                                    >
                                      <AlertCircle className="w-3 h-3 text-rose-300" />
                                      <span>Failed · Tap to retry</span>
                                    </button>
                                  ) : msg.status === 'sending' ? (
                                    <span className="flex items-center gap-1 opacity-70" title="Sending message...">
                                      <Clock className="w-3 h-3 animate-pulse" />
                                      <span>Sending...</span>
                                    </span>
                                  ) : msg.status === 'read' || msg.isRead ? (
                                    <span title="Read">
                                      <CheckCheck className="w-3.5 h-3.5 text-cyan-200" />
                                    </span>
                                  ) : msg.status === 'delivered' ? (
                                    <span title="Delivered">
                                      <CheckCheck className="w-3.5 h-3.5 opacity-70" />
                                    </span>
                                  ) : (
                                    <span title="Sent">
                                      <Check className="w-3.5 h-3.5 opacity-70" />
                                    </span>
                                  )}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </React.Fragment>
                    );
                  })
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Pending Attachments preview */}
              {pendingAttachments.length > 0 && (
                <div className="px-4 py-2 bg-slate-100 border-t border-slate-200 flex items-center gap-2 overflow-x-auto shrink-0">
                  {pendingAttachments.map((att, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-1.5 bg-white border border-slate-200 px-2.5 py-1 rounded-xl text-xs font-semibold shadow-xs shrink-0"
                    >
                      {att.type === 'image' && <ImageIcon className="w-3.5 h-3.5 text-blue-500" />}
                      {att.type === 'file' && <FileText className="w-3.5 h-3.5 text-amber-500" />}
                      <span className="max-w-[120px] truncate">{att.name}</span>
                      <button
                        type="button"
                        onClick={() => removePendingAttachment(i)}
                        className="p-0.5 text-slate-400 hover:text-rose-600 rounded-full"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Message Composer Footer */}
              <div className="p-3 sm:p-4 bg-white border-t border-slate-200 shrink-0 relative">
                {showEmojiPicker && (
                  <div className="absolute bottom-20 left-4 z-40">
                    <EmojiPicker
                      onSelectEmoji={handleSelectEmoji}
                      onClose={() => setShowEmojiPicker(false)}
                    />
                  </div>
                )}

                {isRecordingVoice ? (
                  <VoiceRecorder
                    senderId={currentUser.id}
                    receiverId={activeConversationId}
                    onSendVoiceNote={handleSendVoiceNote}
                    onCancel={() => setIsRecordingVoice(false)}
                  />
                ) : (
                  <form onSubmit={handleSendMessage} className="flex items-end gap-2">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                      multiple
                      className="hidden"
                      accept="image/*,.pdf,.doc,.docx,.xlsx,.txt,.zip"
                    />

                    <div className="flex items-center gap-1 shrink-0 pb-1">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all cursor-pointer active:scale-90"
                        title="Attach Document or Image"
                      >
                        <Paperclip className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                        className={`p-2 rounded-xl transition-all cursor-pointer active:scale-90 ${
                          showEmojiPicker ? 'text-blue-600 bg-blue-50' : 'text-slate-500 hover:text-blue-600 hover:bg-blue-50'
                        }`}
                        title="Insert Emoji"
                      >
                        <Smile className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsRecordingVoice(true)}
                        className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all cursor-pointer active:scale-90"
                        title="Record Voice Note"
                      >
                        <Mic className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex-1 relative">
                      <textarea
                        ref={textareaRef}
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage();
                          }
                        }}
                        placeholder={
                          activeConversationId === 'admin'
                            ? "Ask Gifted Educational Consultants anything..."
                            : `Message ${targetPeer?.fullName.split(' ')[0]}...`
                        }
                        rows={1}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white resize-none max-h-28 transition-all font-medium"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={!inputText.trim() && pendingAttachments.length === 0}
                      className="p-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:hover:bg-blue-600 text-white rounded-2xl shadow-xs transition-all shrink-0 flex items-center justify-center cursor-pointer active:scale-95"
                      title="Send Message"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Modal */}
      <MediaLightBoxModal
        attachment={lightboxAttachment}
        onClose={() => setLightboxAttachment(null)}
      />

      {/* Real Call Modal */}
      <CallModal
        isOpen={callModalOpen}
        onClose={() => setCallModalOpen(false)}
        callType={callType}
        partnerName={ADMIN_DESK_PROFILE.fullName}
        partnerAvatar={ADMIN_DESK_PROFILE.avatar}
        partnerRole="Gifted Educational Consultants Support"
      />

      {/* Viewing Profile Modal from Chat */}
      <StudentProfileModal
        student={viewingProfileStudent}
        isOpen={!!viewingProfileStudent}
        onClose={() => setViewingProfileStudent(null)}
        connectionStatus="friend"
        onRequestConnect={() => {}}
        onAcceptRequest={() => {}}
        onDeclineRequest={() => {}}
        onStartChat={(s) => {
          setViewingProfileStudent(null);
          setActiveConversationId(s.id);
        }}
      />

      {/* Connect Request Modal if triggered from barrier */}
      <ConnectRequestModal
        targetStudent={connectingStudent}
        isOpen={!!connectingStudent}
        onClose={() => setConnectingStudent(null)}
        onSend={(id, note) => sendFriendRequest(id, note)}
      />
    </div>
  );
};
