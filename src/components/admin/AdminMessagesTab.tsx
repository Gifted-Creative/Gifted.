import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  Send, 
  Paperclip, 
  Smile, 
  Mic, 
  Image as ImageIcon, 
  FileText, 
  Video as VideoIcon, 
  Phone, 
  Video, 
  Check, 
  CheckCheck, 
  Trash2, 
  User, 
  Clock, 
  ShieldCheck, 
  ChevronRight, 
  Filter, 
  MoreVertical,
  X,
  ExternalLink,
  GraduationCap,
  Sparkles,
  RefreshCw,
  MessageSquare,
  AlertCircle
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { StudentProfile, DirectMessage, MessageAttachment } from '../../types';
import { ADMIN_DESK_PROFILE } from '../../lib/initialData';
import { VoiceNotePlayer } from '../common/VoiceNotePlayer';
import { VoiceRecorder } from '../common/VoiceRecorder';
import { EmojiPicker } from '../common/EmojiPicker';
import { MediaLightBoxModal } from '../common/MediaLightBoxModal';
import { CallModal } from '../common/CallModal';

export interface AdminMessagesTabProps {
  initialStudentId?: string | null;
  onStudentSelect?: (studentId: string) => void;
}

export const AdminMessagesTab: React.FC<AdminMessagesTabProps> = ({
  initialStudentId = null,
  onStudentSelect,
}) => {
  const {
    students,
    messages,
    sendAdminReply,
    markStudentMessagesAsReadByAdmin,
    deleteMessage,
    clearConversation,
    setActiveChatRecipient,
    retryFailedMessage,
  } = useAdmin();

  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(initialStudentId || null);

  // Synchronize active open conversation to suppress redundant in-app notifications
  useEffect(() => {
    setActiveChatRecipient(selectedStudentId);
    return () => {
      setActiveChatRecipient(null);
    };
  }, [selectedStudentId, setActiveChatRecipient]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterFilter, setFilterFilter] = useState<'all' | 'unread' | 'aspirant' | 'undergraduate'>('all');
  
  // Message composition state
  const [messageText, setMessageText] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [activeAttachment, setActiveAttachment] = useState<MessageAttachment | null>(null);
  const [pendingAttachments, setPendingAttachments] = useState<MessageAttachment[]>([]);
  const [lightboxAttachment, setLightboxAttachment] = useState<MessageAttachment | null>(null);

  // Call modal state
  const [callModalOpen, setCallModalOpen] = useState(false);
  const [callType, setCallType] = useState<'voice' | 'video'>('voice');

  // Menu dropdown state
  const [showOptionsMenu, setShowOptionsMenu] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatScrollContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Find unique student IDs that have conversations with admin
  const conversationStudentIds = Array.from(
    new Set(
      messages
        .filter((m) => m.senderId === 'admin' || m.receiverId === 'admin')
        .map((m) => (m.senderId === 'admin' ? m.receiverId : m.senderId))
    )
  );

  // Combine conversation students with all registered students
  const allAvailableStudents = students.map((s) => {
    const studentMessages = messages.filter(
      (m) =>
        (m.senderId === s.id && m.receiverId === 'admin') ||
        (m.senderId === 'admin' && m.receiverId === s.id)
    );

    const unreadCount = studentMessages.filter(
      (m) => m.senderId === s.id && m.receiverId === 'admin' && !m.isRead && !m.read
    ).length;

    const lastMessage = studentMessages[studentMessages.length - 1];

    return {
      ...s,
      unreadCount,
      lastMessage,
      hasHistory: studentMessages.length > 0
    };
  });

  // Handle initialStudentId passed from Admin Dashboard / Student Details
  useEffect(() => {
    if (initialStudentId) {
      setSelectedStudentId(initialStudentId);
      setTimeout(() => {
        textareaRef.current?.focus();
      }, 100);
    }
  }, [initialStudentId]);

  // Default to the first student with conversation or first student if none selected
  useEffect(() => {
    if (!selectedStudentId && allAvailableStudents.length > 0) {
      const firstWithUnread = allAvailableStudents.find((s) => s.unreadCount > 0);
      const firstWithHistory = allAvailableStudents.find((s) => s.hasHistory);
      const defaultId = firstWithUnread?.id || firstWithHistory?.id || allAvailableStudents[0].id;
      setSelectedStudentId(defaultId);
      onStudentSelect?.(defaultId);
    }
  }, [allAvailableStudents, selectedStudentId, onStudentSelect]);

  // Selected student object
  const selectedStudent = students.find((s) => s.id === selectedStudentId);

  // Filtered student list
  const filteredStudents = allAvailableStudents.filter((s) => {
    const matchesSearch = 
      s.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.course && s.course.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (s.institution && s.institution.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (s.targetInstitution && s.targetInstitution.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    if (filterFilter === 'unread') return s.unreadCount > 0;
    if (filterFilter === 'aspirant') return s.accountType === 'aspirant' || s.status === 'aspirant';
    if (filterFilter === 'undergraduate') return s.accountType === 'undergraduate' || s.status === 'undergraduate';
    return true;
  });

  // Sort students: unread first, then by latest message date
  const sortedStudents = [...filteredStudents].sort((a, b) => {
    if (a.unreadCount > 0 && b.unreadCount === 0) return -1;
    if (b.unreadCount > 0 && a.unreadCount === 0) return 1;

    const timeA = a.lastMessage ? new Date(a.lastMessage.createdAt).getTime() : 0;
    const timeB = b.lastMessage ? new Date(b.lastMessage.createdAt).getTime() : 0;
    return timeB - timeA;
  });

  // Messages for currently selected student
  const activeConversationMessages = selectedStudentId
    ? messages.filter(
        (m) =>
          (m.senderId === selectedStudentId && m.receiverId === 'admin') ||
          (m.senderId === 'admin' && m.receiverId === selectedStudentId)
      )
    : [];

  // Mark messages as read when opening conversation
  useEffect(() => {
    if (selectedStudentId) {
      markStudentMessagesAsReadByAdmin(selectedStudentId);
    }
  }, [selectedStudentId, activeConversationMessages.length]);

  // Scroll chat container to bottom on new message without moving page window
  useEffect(() => {
    if (chatScrollContainerRef.current) {
      chatScrollContainerRef.current.scrollTop = chatScrollContainerRef.current.scrollHeight;
    }
  }, [activeConversationMessages.length, selectedStudentId]);

  // Send reply handler
  const handleSendReply = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!selectedStudentId) return;
    if (!messageText.trim() && pendingAttachments.length === 0) return;

    sendAdminReply(
      selectedStudentId,
      messageText.trim(),
      pendingAttachments.length > 0 ? pendingAttachments : undefined
    );

    setMessageText('');
    setPendingAttachments([]);
    setShowEmojiPicker(false);
  };

  // Voice note send
  const handleSendVoiceNote = (audioUrl: string, duration: number) => {
    if (!selectedStudentId) return;
    const voiceAttachment: MessageAttachment = {
      type: 'audio',
      url: audioUrl,
      name: `Voice Note (${duration}s)`,
      duration: duration,
    };
    sendAdminReply(
      selectedStudentId,
      '🎙️ Voice Note from Educational Consultant',
      [voiceAttachment],
      true,
      duration
    );
    setIsRecordingVoice(false);
  };

  // Attachment upload handler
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

    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removePendingAttachment = (index: number) => {
    setPendingAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSelectEmoji = (emoji: string) => {
    setMessageText((prev) => prev + emoji);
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

  return (
    <div id="admin-messages-section" className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/20 text-blue-300 border border-blue-400/30 rounded-full text-xs font-bold">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
            <span>Official Admin Consultation Desk</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-white">
            Student Messages &amp; Direct Consultation
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
            Manage all direct incoming inquiries from aspirants and undergraduates. Reply with verified admission guidelines, Post-UTME screening advice, voice notes, and official documents.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/15 text-center">
            <span className="text-xs text-blue-200 block font-medium">Total Conversations</span>
            <span className="text-xl font-black text-white">{sortedStudents.length}</span>
          </div>
          <div className="bg-emerald-500/20 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-emerald-400/30 text-center">
            <span className="text-xs text-emerald-300 block font-medium">Unread Messages</span>
            <span className="text-xl font-black text-emerald-400">
              {allAvailableStudents.reduce((acc, s) => acc + s.unreadCount, 0)}
            </span>
          </div>
        </div>
      </div>

      {/* Main Messaging Layout Container */}
      <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 h-[720px] max-h-[85vh]">
        {/* Left Sidebar: Student Conversations List (4 columns) */}
        <div className="lg:col-span-4 xl:col-span-4 border-r border-slate-200 flex flex-col h-full bg-slate-50/50">
          {/* Search & Filter Header */}
          <div className="p-4 bg-white border-b border-slate-200 space-y-3 shrink-0">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search student by name, course..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
              />
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
              <button
                type="button"
                onClick={() => setFilterFilter('all')}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap ${
                  filterFilter === 'all'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                All ({allAvailableStudents.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterFilter('unread')}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                  filterFilter === 'unread'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <span>Unread</span>
                {allAvailableStudents.filter((s) => s.unreadCount > 0).length > 0 && (
                  <span className="w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] flex items-center justify-center font-bold">
                    {allAvailableStudents.filter((s) => s.unreadCount > 0).length}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setFilterFilter('aspirant')}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap ${
                  filterFilter === 'aspirant'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Aspirants
              </button>
              <button
                type="button"
                onClick={() => setFilterFilter('undergraduate')}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap ${
                  filterFilter === 'undergraduate'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Undergrads
              </button>
            </div>
          </div>

          {/* Student Conversations Scroll List */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2 space-y-1">
            {sortedStudents.length === 0 ? (
              <div className="p-8 text-center text-slate-400 space-y-2">
                <MessageSquare className="w-8 h-8 mx-auto text-slate-300" />
                <p className="text-xs font-semibold">No students match search filter.</p>
              </div>
            ) : (
              sortedStudents.map((student) => {
                const isSelected = student.id === selectedStudentId;
                return (
                  <button
                    key={student.id}
                    onClick={() => {
                      setSelectedStudentId(student.id);
                      onStudentSelect?.(student.id);
                      markStudentMessagesAsReadByAdmin(student.id);
                    }}
                    className={`w-full p-3 rounded-2xl text-left transition-all flex items-start gap-3 relative ${
                      isSelected
                        ? 'bg-blue-50 border border-blue-200 shadow-xs'
                        : 'hover:bg-white border border-transparent'
                    }`}
                  >
                    {/* Avatar */}
                    <div className="relative shrink-0">
                      <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold text-sm flex items-center justify-center shadow-xs">
                        {student.avatar ? (
                          <img
                            src={student.avatar}
                            alt={student.fullName}
                            className="w-full h-full rounded-2xl object-cover"
                          />
                        ) : (
                          student.fullName.charAt(0)
                        )}
                      </div>
                      {student.isOnline && (
                        <span className="w-3 h-3 rounded-full bg-emerald-500 border-2 border-white absolute -bottom-0.5 -right-0.5" />
                      )}
                    </div>

                    {/* Content preview */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-0.5">
                        <h4 className={`text-xs font-bold truncate ${isSelected ? 'text-blue-950' : 'text-slate-900'}`}>
                          {student.fullName}
                        </h4>
                        {student.lastMessage && (
                          <span className="text-[10px] text-slate-400 shrink-0 font-medium">
                            {formatMessageTime(student.lastMessage.createdAt)}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 mb-1">
                        <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-md ${
                          student.accountType === 'undergraduate'
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {student.accountType === 'undergraduate' ? `${student.level || '100L'} Undergrad` : 'Aspirant'}
                        </span>
                        <span className="text-[10px] text-slate-400 truncate">
                          {student.course || student.targetCourse || 'General'}
                        </span>
                      </div>

                      {/* Last message snippet */}
                      <p className="text-[11px] text-slate-500 truncate">
                        {student.lastMessage ? (
                          student.lastMessage.isVoiceNote ? (
                            <span className="flex items-center gap-1 text-slate-600">
                              <Mic className="w-3 h-3 text-blue-500" />
                              <span>Voice note ({student.lastMessage.voiceNoteDuration || 1}s)</span>
                            </span>
                          ) : (
                            student.lastMessage.content
                          )
                        ) : (
                          <span className="italic text-slate-400">No messages yet • Start chat</span>
                        )}
                      </p>
                    </div>

                    {/* Unread Badge */}
                    {student.unreadCount > 0 && (
                      <span className="px-2 py-0.5 bg-blue-600 text-white rounded-full text-[10px] font-black shrink-0 shadow-xs animate-pulse">
                        {student.unreadCount}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Chat Area (8 columns) */}
        {selectedStudent ? (
          <div className="lg:col-span-8 xl:col-span-8 flex flex-col h-full bg-white relative">
            {/* Active Conversation Header */}
            <div className="p-4 bg-white border-b border-slate-200 flex items-center justify-between shrink-0 shadow-xs z-10">
              <div className="flex items-center gap-3.5">
                <div className="relative">
                  <div className="w-11 h-11 rounded-2xl bg-blue-600 text-white font-bold text-sm flex items-center justify-center shadow-xs">
                    {selectedStudent.avatar ? (
                      <img
                        src={selectedStudent.avatar}
                        alt={selectedStudent.fullName}
                        className="w-full h-full rounded-2xl object-cover"
                      />
                    ) : (
                      selectedStudent.fullName.charAt(0)
                    )}
                  </div>
                  {selectedStudent.isOnline && (
                    <span className="w-3 h-3 rounded-full bg-emerald-500 border-2 border-white absolute -bottom-0.5 -right-0.5" />
                  )}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900 font-heading">
                      {selectedStudent.fullName}
                    </h3>
                    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                      selectedStudent.accountType === 'undergraduate'
                        ? 'bg-purple-100 text-purple-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {selectedStudent.accountType === 'undergraduate'
                        ? `${selectedStudent.level || '100L'} Undergrad`
                        : 'Aspirant'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    {selectedStudent.accountType === 'undergraduate'
                      ? `${selectedStudent.course} at ${selectedStudent.institution || 'University'}`
                      : `Aspiring for ${selectedStudent.course || selectedStudent.targetCourse} (${selectedStudent.targetInstitution || 'University'}) • JAMB: ${selectedStudent.jambScore || 'N/A'}`}
                  </p>
                </div>
              </div>

              {/* Header Action Buttons */}
              <div className="flex items-center gap-2">
                {/* Voice Call */}
                <button
                  type="button"
                  onClick={startVoiceCall}
                  className="p-2.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors"
                  title="Direct Voice Call"
                >
                  <Phone className="w-4 h-4" />
                </button>

                {/* Video Call */}
                <button
                  type="button"
                  onClick={startVideoCall}
                  className="p-2.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors"
                  title="Encrypted Video Call"
                >
                  <Video className="w-4 h-4" />
                </button>

                {/* Options Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowOptionsMenu(!showOptionsMenu)}
                    className="p-2.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>

                  {showOptionsMenu && (
                    <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-2xl shadow-xl p-1.5 z-50 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          clearConversation(selectedStudent.id);
                          setShowOptionsMenu(false);
                        }}
                        className="w-full px-3 py-2 text-rose-600 hover:bg-rose-50 rounded-xl font-bold flex items-center gap-2 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Clear Messages</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Messages Scroll Area */}
            <div ref={chatScrollContainerRef} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-slate-50/40">
              {/* Consultation Security Banner */}
              <div className="bg-blue-50/80 border border-blue-200/80 rounded-2xl p-3 text-center max-w-lg mx-auto">
                <p className="text-[11px] text-blue-900 font-semibold flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>Direct Encrypted Line • Student ↔ Gifted Educational Consultants Admin</span>
                </p>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  Student Email: {selectedStudent.email} {selectedStudent.phone && `• Phone: ${selectedStudent.phone}`}
                </p>
              </div>

              {activeConversationMessages.length === 0 ? (
                <div className="text-center py-12 space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center mx-auto">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-800 font-heading">
                    No previous messages with {selectedStudent.fullName}
                  </h4>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto">
                    Send an admission advice note or past question guide to start this consultation.
                  </p>
                </div>
              ) : (
                activeConversationMessages.map((msg, index) => {
                  const isAdminMsg = msg.senderId === 'admin';
                  const showDate =
                    index === 0 ||
                    formatMessageDate(msg.createdAt) !==
                      formatMessageDate(activeConversationMessages[index - 1].createdAt);

                  return (
                    <React.Fragment key={msg.id}>
                      {showDate && (
                        <div className="text-center my-3">
                          <span className="px-3 py-1 bg-slate-200 text-slate-600 rounded-full text-[10px] font-bold">
                            {formatMessageDate(msg.createdAt)}
                          </span>
                        </div>
                      )}

                      <div className={`flex items-end gap-2 ${isAdminMsg ? 'justify-end' : 'justify-start'}`}>
                        {!isAdminMsg && (
                          <div className="w-7 h-7 rounded-xl bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0 mb-1">
                            {selectedStudent.avatar ? (
                              <img
                                src={selectedStudent.avatar}
                                alt={selectedStudent.fullName}
                                className="w-full h-full rounded-xl object-cover"
                              />
                            ) : (
                              selectedStudent.fullName.charAt(0)
                            )}
                          </div>
                        )}

                        <div className={`group relative max-w-[85%] sm:max-w-md ${isAdminMsg ? 'items-end' : 'items-start'}`}>
                          <div
                            className={`p-3.5 rounded-3xl text-xs sm:text-sm leading-relaxed shadow-xs space-y-2 ${
                              isAdminMsg
                                ? 'bg-blue-600 text-white rounded-br-xs'
                                : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-xs'
                            }`}
                          >
                            {/* Text Content */}
                            {msg.content && (
                              <p className="whitespace-pre-line break-words">{msg.content}</p>
                            )}

                            {/* Voice Note Player */}
                            {msg.isVoiceNote && (
                              <div className="pt-1">
                                <VoiceNotePlayer
                                  audioUrl={msg.attachments?.[0]?.url || ''}
                                  duration={msg.voiceNoteDuration || msg.attachments?.[0]?.duration || 0}
                                  isMe={isAdminMsg}
                                />
                              </div>
                            )}

                            {/* Attachments */}
                            {msg.attachments && msg.attachments.length > 0 && !msg.isVoiceNote && (
                              <div className="space-y-2 pt-1">
                                {msg.attachments.map((att, attIdx) => (
                                  <div key={attIdx} className="overflow-hidden rounded-2xl">
                                    {att.type === 'image' && (
                                      <button
                                        type="button"
                                        onClick={() => setLightboxAttachment(att)}
                                        className="block w-full overflow-hidden rounded-2xl group"
                                      >
                                        <img
                                          src={att.url}
                                          alt={att.name}
                                          className="max-h-48 w-full object-cover rounded-2xl transition-transform group-hover:scale-105"
                                        />
                                      </button>
                                    )}

                                    {att.type === 'video' && (
                                      <video
                                        src={att.url}
                                        controls
                                        className="max-h-48 w-full rounded-2xl bg-black"
                                      />
                                    )}

                                    {att.type === 'file' && (
                                      <button
                                        type="button"
                                        onClick={() => setLightboxAttachment(att)}
                                        className={`flex items-center gap-2 p-2.5 rounded-2xl w-full text-left transition-colors ${
                                          isAdminMsg
                                            ? 'bg-blue-700 hover:bg-blue-800 text-white'
                                            : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                                        }`}
                                      >
                                        <FileText className="w-5 h-5 shrink-0 text-blue-400" />
                                        <div className="min-w-0 flex-1">
                                          <p className="font-bold text-xs truncate">{att.name}</p>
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
                                isAdminMsg ? 'text-blue-200' : 'text-slate-400'
                              }`}
                            >
                              <span>{formatMessageTime(msg.createdAt)}</span>
                              {isAdminMsg && (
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
                                    <span title="Read by student">
                                      <CheckCheck className="w-3.5 h-3.5 text-blue-200" />
                                    </span>
                                  ) : msg.status === 'delivered' ? (
                                    <span title="Delivered to student">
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

                          {/* Delete individual message action button on hover */}
                          <button
                            type="button"
                            onClick={() => deleteMessage(msg.id)}
                            className={`opacity-0 group-hover:opacity-100 transition-opacity absolute top-1 p-1 bg-slate-800 text-white rounded-lg text-[10px] ${
                              isAdminMsg ? '-left-7' : '-right-7'
                            }`}
                            title="Delete message"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </React.Fragment>
                  );
                })
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Pending Attachments Bar */}
            {pendingAttachments.length > 0 && (
              <div className="px-4 py-2 bg-slate-100 border-t border-slate-200 flex items-center gap-2 overflow-x-auto shrink-0">
                {pendingAttachments.map((att, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-1.5 bg-white border border-slate-200 px-2.5 py-1 rounded-xl text-xs font-semibold shadow-xs shrink-0"
                  >
                    {att.type === 'image' && <ImageIcon className="w-3.5 h-3.5 text-blue-500" />}
                    {att.type === 'video' && <VideoIcon className="w-3.5 h-3.5 text-purple-500" />}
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

            {/* Input Composer Bar */}
            <div className="p-3 sm:p-4 bg-white border-t border-slate-200 shrink-0 relative">
              {/* Emoji Picker Popover */}
              {showEmojiPicker && (
                <div className="absolute bottom-20 left-4 z-40">
                  <EmojiPicker
                    onSelectEmoji={handleSelectEmoji}
                    onClose={() => setShowEmojiPicker(false)}
                  />
                </div>
              )}

              {/* Voice Recorder active state */}
              {isRecordingVoice ? (
                <VoiceRecorder
                  senderId="admin"
                  receiverId={selectedStudentId || 'currentUser'}
                  onSendVoiceNote={handleSendVoiceNote}
                  onCancel={() => setIsRecordingVoice(false)}
                />
              ) : (
                <form onSubmit={handleSendReply} className="flex items-end gap-2">
                  {/* File Upload Trigger */}
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    multiple
                    className="hidden"
                    accept="image/*,video/*,.pdf,.doc,.docx,.xlsx,.txt,.zip"
                  />

                  <div className="flex items-center gap-1 shrink-0 pb-1">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors"
                      title="Attach Image / Document"
                    >
                      <Paperclip className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                      className={`p-2 rounded-xl transition-colors ${
                        showEmojiPicker
                          ? 'text-blue-600 bg-blue-50'
                          : 'text-slate-500 hover:text-blue-600 hover:bg-blue-50'
                      }`}
                      title="Insert Emoji"
                    >
                      <Smile className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsRecordingVoice(true)}
                      className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                      title="Record Voice Note"
                    >
                      <Mic className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Textarea */}
                  <div className="flex-1 relative">
                    <textarea
                      ref={textareaRef}
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendReply();
                        }
                      }}
                      placeholder={`Reply as Gifted Educational Consultants to ${selectedStudent.fullName}...`}
                      rows={1}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white resize-none max-h-28 transition-all"
                    />
                  </div>

                  {/* Send Button */}
                  <button
                    type="submit"
                    disabled={!messageText.trim() && pendingAttachments.length === 0}
                    className="p-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600 text-white rounded-2xl shadow-xs transition-all shrink-0 flex items-center justify-center active:scale-95"
                    title="Send Reply"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        ) : (
          <div className="lg:col-span-8 xl:col-span-8 flex flex-col items-center justify-center p-8 text-center text-slate-400 bg-slate-50/50">
            <MessageSquare className="w-12 h-12 text-slate-300 mb-3" />
            <h3 className="text-base font-bold text-slate-700 font-heading">No student selected</h3>
            <p className="text-xs text-slate-500 max-w-sm mt-1">
              Select an aspirant or undergraduate from the conversation roster on the left to start consulting.
            </p>
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      <MediaLightBoxModal
        attachment={lightboxAttachment}
        onClose={() => setLightboxAttachment(null)}
      />

      {/* Real Call Modal */}
      {selectedStudent && (
        <CallModal
          isOpen={callModalOpen}
          onClose={() => setCallModalOpen(false)}
          callType={callType}
          partnerName={selectedStudent.fullName}
          partnerAvatar={selectedStudent.avatar}
          partnerRole={selectedStudent.accountType === 'undergraduate' ? `${selectedStudent.level || '100L'} Undergraduate` : 'Admission Aspirant'}
        />
      )}
    </div>
  );
};
