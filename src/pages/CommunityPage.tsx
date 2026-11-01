import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useAdmin } from '../context/AdminContext';
import { PageRoute, StudentProfile } from '../types';
import { StudentAcademicCard } from '../components/connect/StudentAcademicCard';
import { StudentProfileModal } from '../components/connect/StudentProfileModal';
import { ConnectRequestModal } from '../components/connect/ConnectRequestModal';
import { EditAcademicProfileModal } from '../components/connect/EditAcademicProfileModal';
import { 
  Users, 
  Search, 
  UserPlus, 
  UserCheck, 
  MessageCircle, 
  GraduationCap, 
  Building2, 
  BookOpen, 
  MapPin, 
  CheckCircle, 
  Plus, 
  X,
  Sparkles,
  Filter,
  ArrowRight,
  Clock,
  ShieldCheck,
  Award,
  Target,
  RefreshCw,
  Inbox,
  Send,
  AlertCircle
} from 'lucide-react';

interface CommunityPageProps {
  initialTab?: ConnectTab;
  initialStudentId?: string;
  initialRequestId?: string;
  onNavigate: (page: PageRoute, params?: Record<string, string>) => void;
}

type ConnectTab = 'discover' | 'connections' | 'requests' | 'my-profile';

export const CommunityPage: React.FC<CommunityPageProps> = ({
  initialTab,
  initialStudentId,
  initialRequestId,
  onNavigate,
}) => {
  const { 
    students, 
    currentUser,
    friends, 
    friendRequests, 
    sendFriendRequest, 
    acceptFriendRequest,
    declineFriendRequest,
    cancelFriendRequest,
    removeFriend,
    updateCurrentUserProfile,
    getFriendsList,
    areStudentsConnected,
  } = useAdmin();

  // Active Tab
  const [activeTab, setActiveTab] = useState<ConnectTab>(initialTab || 'discover');

  // Synchronize activeTab when initialTab changes from navigation
  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // Search and Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'aspirant' | 'undergraduate'>('all');
  const [selectedInstitution, setSelectedInstitution] = useState<string>('all');
  const [selectedLevel, setSelectedLevel] = useState<string>('all');
  const [selectedInterest, setSelectedInterest] = useState<string>('all');

  // Modals state
  const [selectedStudentForProfile, setSelectedStudentForProfile] = useState<StudentProfile | null>(null);
  const [selectedStudentForConnect, setSelectedStudentForConnect] = useState<StudentProfile | null>(null);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);

  // Current user's connected peers
  const connectedPeers = useMemo(() => {
    return getFriendsList(currentUser?.id);
  }, [currentUser, getFriendsList, friends, students]);

  // Received pending requests
  const receivedPendingRequests = useMemo(() => {
    if (!currentUser) return [];
    return friendRequests
      .filter((r) => r.receiverId === currentUser.id && r.status === 'pending')
      .map((req) => {
        const sender = students.find((s) => s.id === req.senderId);
        return { req, sender };
      })
      .filter((item): item is { req: typeof item.req; sender: StudentProfile } => !!item.sender);
  }, [currentUser, friendRequests, students]);

  // Sent pending requests
  const sentPendingRequests = useMemo(() => {
    if (!currentUser) return [];
    return friendRequests
      .filter((r) => r.senderId === currentUser.id && r.status === 'pending')
      .map((req) => {
        const receiver = students.find((s) => s.id === req.receiverId);
        return { req, receiver };
      })
      .filter((item): item is { req: typeof item.req; receiver: StudentProfile } => !!item.receiver);
  }, [currentUser, friendRequests, students]);

  const totalRequestsCount = receivedPendingRequests.length + sentPendingRequests.length;

  // Extract all unique interest tags across students
  const availableInterests = useMemo(() => {
    const set = new Set<string>();
    students.forEach((s) => {
      s.academicInterests?.forEach((i) => set.add(i));
    });
    return Array.from(set).slice(0, 10);
  }, [students]);

  // Extract unique institutions
  const availableInstitutions = useMemo(() => {
    const instSet = new Set<string>();
    students.forEach((s) => {
      if (s.institution) instSet.add(s.institution);
      if (s.targetInstitution) instSet.add(s.targetInstitution);
    });
    return Array.from(instSet);
  }, [students]);

  // Filter students for Discover view
  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      // Exclude current logged in user from directory
      if (currentUser && s.id === currentUser.id) return false;

      // Search by name, username, course, institution, targetInstitution
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch = !query || 
        s.fullName.toLowerCase().includes(query) ||
        (s.username && s.username.toLowerCase().includes(query)) ||
        (s.course && s.course.toLowerCase().includes(query)) ||
        (s.targetCourse && s.targetCourse.toLowerCase().includes(query)) ||
        (s.institution && s.institution.toLowerCase().includes(query)) ||
        (s.targetInstitution && s.targetInstitution.toLowerCase().includes(query)) ||
        (s.academicInterests && s.academicInterests.some((i) => i.toLowerCase().includes(query)));

      // Status filter
      const isAspirant = s.accountType === 'aspirant' || s.status === 'aspirant';
      const isUndergraduate = s.accountType === 'undergraduate' || s.status === 'undergraduate';
      const matchesStatus = 
        statusFilter === 'all' || 
        (statusFilter === 'aspirant' && isAspirant) || 
        (statusFilter === 'undergraduate' && isUndergraduate);

      // Institution filter
      const matchesInstitution = 
        selectedInstitution === 'all' ||
        (s.institution && s.institution.toLowerCase().includes(selectedInstitution.toLowerCase())) ||
        (s.targetInstitution && s.targetInstitution.toLowerCase().includes(selectedInstitution.toLowerCase()));

      // Level filter
      const matchesLevel = 
        selectedLevel === 'all' ||
        (selectedLevel === 'aspirant' && isAspirant) ||
        (s.level && s.level.toLowerCase().includes(selectedLevel.toLowerCase()));

      // Interest filter
      const matchesInterest = 
        selectedInterest === 'all' ||
        (s.academicInterests && s.academicInterests.includes(selectedInterest));

      return matchesSearch && matchesStatus && matchesInstitution && matchesLevel && matchesInterest;
    });
  }, [students, currentUser, searchQuery, statusFilter, selectedInstitution, selectedLevel, selectedInterest]);

  // Precomputed friend sets for instantaneous O(1) card lookups
  const friendsSet = useMemo(() => new Set(friends), [friends]);
  const sentRequestsSet = useMemo(() => {
    const set = new Set<string>();
    if (!currentUser) return set;
    for (let i = 0; i < friendRequests.length; i++) {
      const r = friendRequests[i];
      if (r.senderId === currentUser.id && r.status === 'pending') {
        set.add(r.receiverId);
      }
    }
    return set;
  }, [friendRequests, currentUser]);

  const receivedRequestsSet = useMemo(() => {
    const set = new Set<string>();
    if (!currentUser) return set;
    for (let i = 0; i < friendRequests.length; i++) {
      const r = friendRequests[i];
      if (r.receiverId === currentUser.id && r.status === 'pending') {
        set.add(r.senderId);
      }
    }
    return set;
  }, [friendRequests, currentUser]);

  // Determine friendship status between current student and another student in O(1)
  const getConnectionStatus = useCallback((studentId: string): 'none' | 'sent' | 'received' | 'friend' => {
    if (!currentUser || currentUser.id === studentId) return 'none';
    if (areStudentsConnected(currentUser.id, studentId)) return 'friend';
    if (sentRequestsSet.has(studentId)) return 'sent';
    if (receivedRequestsSet.has(studentId)) return 'received';
    return 'none';
  }, [currentUser, areStudentsConnected, sentRequestsSet, receivedRequestsSet]);

  // Auto-scroll and highlight target student or request card if navigated via notification
  useEffect(() => {
    if (initialStudentId || initialRequestId) {
      const timer = setTimeout(() => {
        const targetEl =
          (initialRequestId && document.getElementById(`request-card-${initialRequestId}`)) ||
          (initialStudentId && document.getElementById(`request-student-${initialStudentId}`)) ||
          (initialStudentId && document.getElementById(`student-card-${initialStudentId}`));

        if (targetEl) {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          targetEl.classList.add('ring-2', 'ring-indigo-500', 'ring-offset-2');
          setTimeout(() => {
            targetEl.classList.remove('ring-2', 'ring-indigo-500', 'ring-offset-2');
          }, 3500);
        }
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [initialTab, initialStudentId, initialRequestId, receivedPendingRequests.length]);

  const handleRequestConnect = (student: StudentProfile) => {
    setSelectedStudentForConnect(student);
  };

  const handleConfirmSendConnect = (targetStudentId: string, message?: string) => {
    sendFriendRequest(targetStudentId, message);
  };

  const handleAcceptRequest = (studentId: string) => {
    const req = friendRequests.find(
      (r) => r.senderId === studentId && r.receiverId === currentUser?.id && r.status === 'pending'
    );
    if (req) {
      acceptFriendRequest(req.id);
    }
  };

  const handleDeclineRequest = (studentId: string) => {
    const req = friendRequests.find(
      (r) => r.senderId === studentId && r.receiverId === currentUser?.id && r.status === 'pending'
    );
    if (req) {
      declineFriendRequest(req.id);
    }
  };

  const handleCancelRequest = (studentId: string) => {
    cancelFriendRequest(studentId);
  };

  const handleRemoveConnection = (studentId: string) => {
    removeFriend(studentId);
    if (selectedStudentForProfile?.id === studentId) {
      setSelectedStudentForProfile(null);
    }
  };

  const handleStartChat = (student: StudentProfile) => {
    // Only navigate to 1-on-1 chat if connected!
    onNavigate('messages', { recipientId: student.id });
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setSelectedInstitution('all');
    setSelectedLevel('all');
    setSelectedInterest('all');
  };

  const hasActiveFilters = 
    searchQuery || 
    statusFilter !== 'all' || 
    selectedInstitution !== 'all' || 
    selectedLevel !== 'all' || 
    selectedInterest !== 'all';

  return (
    <div id="student-connect-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Hero Header Section */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-900 text-white rounded-3xl p-6 sm:p-10 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/20 text-blue-300 border border-blue-400/30 rounded-full text-xs font-bold">
              <Users className="w-3.5 h-3.5" />
              <span>Gifted Student Connect &amp; Academic Network</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold font-heading leading-tight tracking-tight">
              Connect With Fellow Scholars &amp; Aspirants
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl">
              Discover verified candidates and undergraduates across UNILORIN, UNILAG, UI, OAU, and beyond. Form study groups, discuss departmental cut-offs, share verified screening resources, and exchange past questions.
            </p>
          </div>

          {/* Quick Metrics & Actions Bar */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
            <div className="grid grid-cols-2 gap-2 bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/10 text-center">
              <div className="p-2">
                <span className="block text-xl font-extrabold text-blue-400 font-mono">
                  {students.length}
                </span>
                <span className="text-[10px] text-slate-300 font-semibold uppercase tracking-wider">
                  Scholars
                </span>
              </div>
              <div className="p-2 border-l border-white/10">
                <span className="block text-xl font-extrabold text-emerald-400 font-mono">
                  {connectedPeers.length}
                </span>
                <span className="text-[10px] text-slate-300 font-semibold uppercase tracking-wider">
                  Connected
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                id="btn-open-edit-profile"
                onClick={() => setIsEditProfileOpen(true)}
                className="flex-1 py-2.5 px-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center justify-center gap-1.5 active:scale-95"
              >
                <UserCheck className="w-4 h-4" />
                <span>My Academic Profile</span>
              </button>
              <button
                type="button"
                id="btn-open-messages"
                onClick={() => onNavigate('messages')}
                className="py-2.5 px-3 bg-white/15 hover:bg-white/25 text-white border border-white/20 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 active:scale-95"
                title="Direct Messages"
              >
                <MessageCircle className="w-4 h-4 text-emerald-300" />
                <span>Chats</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Safety & Academic Privacy Shield Banner */}
      <div className="bg-blue-50/70 border border-blue-200/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-blue-900">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
            <ShieldCheck className="w-4.5 h-4.5" />
          </div>
          <div>
            <p className="font-bold">
              Academic Safe Networking Guidelines
            </p>
            <p className="text-[11px] text-blue-700 mt-0.5">
              Phone numbers, email addresses, and access codes remain strictly private. Direct 1-on-1 study messaging is exclusively available between accepted connections.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 self-end sm:self-auto">
          <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100/90 border border-emerald-200 px-2.5 py-1 rounded-full flex items-center gap-1">
            <CheckCircle className="w-3 h-3 text-emerald-600" />
            <span>Verified Environment</span>
          </span>
        </div>
      </div>

      {/* Tab Navigation Navigation Controls */}
      <div className="border-b border-slate-200 pb-0">
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
          <button
            type="button"
            id="tab-discover-students"
            onClick={() => setActiveTab('discover')}
            className={`px-4 sm:px-5 py-3 rounded-t-2xl font-bold text-xs sm:text-sm flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'discover'
                ? 'border-blue-600 text-blue-600 bg-blue-50/50'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Search className="w-4 h-4" />
            <span>Discover Students</span>
            <span className="ml-1 text-[11px] px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 font-mono">
              {filteredStudents.length}
            </span>
          </button>

          <button
            type="button"
            id="tab-my-connections"
            onClick={() => setActiveTab('connections')}
            className={`px-4 sm:px-5 py-3 rounded-t-2xl font-bold text-xs sm:text-sm flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'connections'
                ? 'border-blue-600 text-blue-600 bg-blue-50/50'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>My Connections</span>
            <span className="ml-1 text-[11px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-mono font-bold">
              {connectedPeers.length}
            </span>
          </button>

          <button
            type="button"
            id="tab-connection-requests"
            onClick={() => setActiveTab('requests')}
            className={`px-4 sm:px-5 py-3 rounded-t-2xl font-bold text-xs sm:text-sm flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap relative ${
              activeTab === 'requests'
                ? 'border-blue-600 text-blue-600 bg-blue-50/50'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Inbox className="w-4 h-4" />
            <span>Requests</span>
            {receivedPendingRequests.length > 0 && (
              <span className="ml-1 text-[11px] px-2 py-0.5 rounded-full bg-rose-500 text-white font-mono font-extrabold animate-pulse">
                {receivedPendingRequests.length}
              </span>
            )}
          </button>

          <button
            type="button"
            id="tab-my-academic-profile"
            onClick={() => setActiveTab('my-profile')}
            className={`px-4 sm:px-5 py-3 rounded-t-2xl font-bold text-xs sm:text-sm flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'my-profile'
                ? 'border-blue-600 text-blue-600 bg-blue-50/50'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>My Academic Profile</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: DISCOVER STUDENTS */}
      {/* ========================================================================= */}
      {activeTab === 'discover' && (
        <div className="space-y-6">
          {/* Search & Comprehensive Filters Card */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-4">
            {/* Top Search Bar & Status Pills */}
            <div className="flex flex-col lg:flex-row gap-3">
              <div className="flex-1 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  id="input-search-students"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by username (e.g. @davidadeleke), name, course (MBBS, Law), or university..."
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Status segmented button */}
              <div className="flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200/80 shrink-0">
                <button
                  type="button"
                  onClick={() => setStatusFilter('all')}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                    statusFilter === 'all'
                      ? 'bg-white text-blue-600 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  All Scholars
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter('aspirant')}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                    statusFilter === 'aspirant'
                      ? 'bg-white text-amber-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  🎯 Aspirants
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter('undergraduate')}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                    statusFilter === 'undergraduate'
                      ? 'bg-white text-blue-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  🎓 Undergraduates
                </button>
              </div>
            </div>

            {/* Dropdowns row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
              {/* Institution filter */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Filter by Institution
                </label>
                <select
                  id="select-institution-filter"
                  value={selectedInstitution}
                  onChange={(e) => setSelectedInstitution(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Universities &amp; Polytechnics</option>
                  <option value="UNILORIN">University of Ilorin (UNILORIN)</option>
                  <option value="UNILAG">University of Lagos (UNILAG)</option>
                  <option value="UI">University of Ibadan (UI)</option>
                  <option value="OAU">Obafemi Awolowo University (OAU)</option>
                  <option value="ABU">Ahmadu Bello University (ABU)</option>
                  <option value="LASU">Lagos State University (LASU)</option>
                  <option value="UNN">University of Nigeria, Nsukka (UNN)</option>
                  <option value="FUTO">Federal University of Tech Owerri (FUTO)</option>
                  <option value="FUTA">Federal University of Tech Akure (FUTA)</option>
                  <option value="KWASU">Kwara State University (KWASU)</option>
                </select>
              </div>

              {/* Level filter */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Filter by Academic Level
                </label>
                <select
                  id="select-level-filter"
                  value={selectedLevel}
                  onChange={(e) => setSelectedLevel(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Academic Levels</option>
                  <option value="aspirant">UTME / Screening Aspirant</option>
                  <option value="100">100 Level</option>
                  <option value="200">200 Level</option>
                  <option value="300">300 Level</option>
                  <option value="400">400 Level</option>
                  <option value="500">500 Level</option>
                </select>
              </div>

              {/* Interest Tag filter */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Academic Focus &amp; Interest
                </label>
                <select
                  id="select-interest-filter"
                  value={selectedInterest}
                  onChange={(e) => setSelectedInterest(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Academic Interests</option>
                  {availableInterests.map((interest) => (
                    <option key={interest} value={interest}>
                      #{interest}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Quick Interest Chips Bar */}
            <div className="pt-2 flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-500" />
                  <span>Popular:</span>
                </span>
                {availableInterests.slice(0, 5).map((interest) => (
                  <button
                    type="button"
                    key={interest}
                    onClick={() => setSelectedInterest(selectedInterest === interest ? 'all' : interest)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                      selectedInterest === interest
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    #{interest}
                  </button>
                ))}
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-xs font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1 py-1 px-2 hover:bg-rose-50 rounded-lg transition-colors"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Reset All Filters</span>
                </button>
              )}
            </div>
          </div>

          {/* Directory Count Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 font-heading">
                Scholars Directory ({filteredStudents.length})
              </h2>
              <p className="text-xs text-slate-500">
                Verified academic profiles ready for collaboration and study sharing
              </p>
            </div>
          </div>

          {/* Student Cards Grid */}
          {filteredStudents.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 border border-slate-200 text-center space-y-4 shadow-xs">
              <div className="w-16 h-16 rounded-3xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Users className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-800">
                  No scholars found matching your criteria
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Try clearing your search query or selecting "All Institutions" to see more registered scholars.
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all inline-flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset Filters</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredStudents.map((student) => {
                const connStatus = getConnectionStatus(student.id);
                return (
                  <StudentAcademicCard
                    key={student.id}
                    student={student}
                    connectionStatus={connStatus}
                    onOpenProfile={(s) => setSelectedStudentForProfile(s)}
                    onRequestConnect={(s) => handleRequestConnect(s)}
                    onAcceptRequest={(id) => handleAcceptRequest(id)}
                    onDeclineRequest={(id) => handleDeclineRequest(id)}
                    onCancelRequest={(id) => handleCancelRequest(id)}
                    onStartChat={(s) => handleStartChat(s)}
                  />
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: MY CONNECTIONS */}
      {/* ========================================================================= */}
      {activeTab === 'connections' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 font-heading flex items-center gap-2">
                <span>My Accepted Academic Connections</span>
                <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 text-xs font-mono font-bold rounded-full">
                  {connectedPeers.length}
                </span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                You can exchange 1-on-1 direct study messages, past questions, and screening updates with these scholars.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('discover')}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-1.5 self-start sm:self-auto"
            >
              <UserPlus className="w-4 h-4" />
              <span>Find More Scholars</span>
            </button>
          </div>

          {connectedPeers.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 border border-slate-200 text-center space-y-4 shadow-xs">
              <div className="w-16 h-16 rounded-3xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
                <UserPlus className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-800">
                  No Connected Scholars Yet
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Browse the student directory to discover scholars in your desired institution or course. Once they accept your connection request, you can exchange study messages right here.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('discover')}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md transition-all inline-flex items-center gap-2"
              >
                <Search className="w-4 h-4" />
                <span>Explore Student Directory</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {connectedPeers.map((student) => (
                <StudentAcademicCard
                  key={student.id}
                  student={student}
                  connectionStatus="friend"
                  onOpenProfile={(s) => setSelectedStudentForProfile(s)}
                  onRequestConnect={() => {}}
                  onAcceptRequest={() => {}}
                  onDeclineRequest={() => {}}
                  onCancelRequest={() => {}}
                  onStartChat={(s) => handleStartChat(s)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: CONNECTION REQUESTS */}
      {/* ========================================================================= */}
      {activeTab === 'requests' && (
        <div className="space-y-8">
          {/* Received Requests Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 font-heading flex items-center gap-2">
                  <span>Received Connect Requests</span>
                  <span className="px-2 py-0.5 bg-indigo-100 text-indigo-800 text-xs font-mono font-bold rounded-full">
                    {receivedPendingRequests.length}
                  </span>
                </h2>
                <p className="text-xs text-slate-500">
                  Students who invited you to collaborate and exchange study materials
                </p>
              </div>
            </div>

            {receivedPendingRequests.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center text-xs text-slate-500">
                No pending incoming connection requests at this time.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {receivedPendingRequests.map(({ req, sender }) => (
                  <div
                    key={req.id}
                    id={`request-card-${req.id}`}
                    className="bg-white rounded-2xl p-5 border border-indigo-100 shadow-sm hover:border-indigo-300 transition-all space-y-4"
                  >
                    <div id={`request-student-${sender.id}`} className="contents">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={sender.avatar}
                          alt={sender.fullName}
                          className="w-12 h-12 rounded-xl object-cover border border-slate-200"
                        />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h4 className="text-sm font-bold text-slate-900 font-heading">
                              {sender.fullName}
                            </h4>
                            {sender.verified && (
                              <CheckCircle className="w-3.5 h-3.5 text-blue-600" />
                            )}
                          </div>
                          {sender.username && (
                            <p className="text-xs text-blue-600 font-mono font-semibold">
                              @{sender.username}
                            </p>
                          )}
                          <p className="text-xs text-slate-600 mt-0.5">
                            {sender.institution || sender.targetInstitution} &bull; {sender.course || sender.targetCourse}
                          </p>
                        </div>
                      </div>

                      <span className="text-[10px] text-slate-400 font-mono">
                        {req.createdAt}
                      </span>
                    </div>

                    {req.message && (
                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-700 italic">
                        "{req.message}"
                      </div>
                    )}

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => acceptFriendRequest(req.id)}
                        className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 active:scale-95"
                      >
                        <CheckCircle className="w-4 h-4" />
                        <span>Accept Request</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => declineFriendRequest(req.id)}
                        className="py-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors"
                      >
                        Decline
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedStudentForProfile(sender)}
                        className="py-2 px-3 text-xs font-bold text-blue-600 hover:bg-blue-50 rounded-xl transition-colors"
                      >
                        Profile
                      </button>
                    </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sent Requests Section */}
          <div className="space-y-4 pt-4 border-t border-slate-200">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 font-heading flex items-center gap-2">
                <span>Sent Requests Awaiting Response</span>
                <span className="px-2 py-0.5 bg-amber-100 text-amber-800 text-xs font-mono font-bold rounded-full">
                  {sentPendingRequests.length}
                </span>
              </h2>
              <p className="text-xs text-slate-500">
                Connection invitations you sent to fellow scholars
              </p>
            </div>

            {sentPendingRequests.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center text-xs text-slate-500">
                You currently have no pending outgoing connection requests.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sentPendingRequests.map(({ req, receiver }) => (
                  <div
                    key={req.id}
                    className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={receiver.avatar}
                        alt={receiver.fullName}
                        className="w-11 h-11 rounded-xl object-cover border border-slate-200"
                      />
                      <div className="min-w-0 text-xs">
                        <h4 className="font-bold text-slate-900 truncate">
                          {receiver.fullName}
                        </h4>
                        {receiver.username && (
                          <p className="text-blue-600 font-mono text-[11px] font-semibold">
                            @{receiver.username}
                          </p>
                        )}
                        <p className="text-slate-500 text-[11px] truncate">
                          {receiver.institution || receiver.targetInstitution}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[11px] font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-amber-600" />
                        <span>Pending</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => cancelFriendRequest(req.id)}
                        className="px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: MY ACADEMIC PROFILE */}
      {/* ========================================================================= */}
      {activeTab === 'my-profile' && currentUser && (
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            {/* Header Accent */}
            <div className="h-28 bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 relative p-4 flex items-end justify-between">
              <span className="text-xs font-bold text-blue-200 bg-black/30 px-3 py-1 rounded-full">
                Public Scholar Card Preview
              </span>
              <button
                type="button"
                onClick={() => setIsEditProfileOpen(true)}
                className="px-4 py-2 bg-white text-slate-900 hover:bg-blue-50 text-xs font-bold rounded-xl shadow-md transition-all active:scale-95"
              >
                Edit Profile
              </button>
            </div>

            <div className="p-6 sm:p-8 relative -mt-10 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="flex items-end gap-4">
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.fullName}
                    className="w-20 h-20 rounded-2xl object-cover border-4 border-white shadow-md bg-slate-100"
                  />
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h2 className="text-xl font-extrabold text-slate-900 font-heading">
                        {currentUser.fullName}
                      </h2>
                      <span title="Verified Scholar">
                        <CheckCircle className="w-5 h-5 text-blue-600" />
                      </span>
                    </div>

                    {currentUser.username && (
                      <p className="text-sm font-bold text-blue-600 font-mono">
                        @{currentUser.username}
                      </p>
                    )}

                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-900 border border-blue-200">
                        {currentUser.accountType === 'undergraduate' ? `🎓 ${currentUser.level || 'Undergraduate'}` : '🎯 UTME Aspirant'}
                      </span>
                      {currentUser.jambScore && (
                        <span className="text-xs font-black bg-emerald-100 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-md">
                          JAMB: {currentUser.jambScore}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-xs text-slate-500 font-mono">
                  Active Member since {currentUser.joinedAt}
                </div>
              </div>

              {currentUser.bio && (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  "{currentUser.bio}"
                </div>
              )}

              {/* Details grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Institution
                  </span>
                  <p className="font-bold text-slate-800">
                    {currentUser.institution || currentUser.targetInstitution || 'Nigerian University'}
                  </p>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Course / Department
                  </span>
                  <p className="font-bold text-slate-800">
                    {currentUser.course || currentUser.targetCourse || 'Not specified'}
                  </p>
                </div>

                {currentUser.stateOfOrigin && (
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      State of Origin
                    </span>
                    <p className="font-semibold text-slate-700">
                      {currentUser.stateOfOrigin}
                    </p>
                  </div>
                )}

                {currentUser.location && (
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Campus Base / Location
                    </span>
                    <p className="font-semibold text-slate-700">
                      {currentUser.location}
                    </p>
                  </div>
                )}
              </div>

              {/* Interests tags */}
              {currentUser.academicInterests && currentUser.academicInterests.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-700 block">
                    Academic Interests
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {currentUser.academicInterests.map((interest, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-blue-50 text-blue-800 border border-blue-200 rounded-lg text-xs font-medium"
                      >
                        #{interest}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Study Goals */}
              {currentUser.studyGoals && (
                <div className="space-y-1">
                  <span className="text-xs font-bold text-slate-700 block">
                    Current Study / Admission Goal
                  </span>
                  <p className="text-xs text-slate-600 bg-amber-50/50 p-3 rounded-xl border border-amber-200/60">
                    {currentUser.studyGoals}
                  </p>
                </div>
              )}

              {/* Privacy Confirmation */}
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3 text-xs text-emerald-900">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <p className="font-bold">Your Privacy is Fully Protected</p>
                  <p className="text-[11px] text-emerald-700 mt-0.5">
                    Your phone number ({currentUser.phone || '081...'}) and email address are never displayed on your public scholar card. Other students only see your academic credentials, verified status, and interests.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODALS */}
      {/* ========================================================================= */}

      {/* Comprehensive Academic Profile Modal */}
      <StudentProfileModal
        student={selectedStudentForProfile}
        isOpen={!!selectedStudentForProfile}
        onClose={() => setSelectedStudentForProfile(null)}
        connectionStatus={selectedStudentForProfile ? getConnectionStatus(selectedStudentForProfile.id) : 'none'}
        onRequestConnect={(s) => {
          setSelectedStudentForProfile(null);
          handleRequestConnect(s);
        }}
        onAcceptRequest={(id) => handleAcceptRequest(id)}
        onDeclineRequest={(id) => handleDeclineRequest(id)}
        onCancelRequest={(id) => handleCancelRequest(id)}
        onRemoveConnection={(id) => handleRemoveConnection(id)}
        onStartChat={(s) => handleStartChat(s)}
      />

      {/* Connect Request Custom Note Modal */}
      <ConnectRequestModal
        targetStudent={selectedStudentForConnect}
        isOpen={!!selectedStudentForConnect}
        onClose={() => setSelectedStudentForConnect(null)}
        onSend={(id, message) => handleConfirmSendConnect(id, message)}
      />

      {/* Current User Edit Profile Modal */}
      {currentUser && (
        <EditAcademicProfileModal
          currentUser={currentUser}
          isOpen={isEditProfileOpen}
          onClose={() => setIsEditProfileOpen(false)}
          onSave={(updates) => updateCurrentUserProfile(updates)}
        />
      )}
    </div>
  );
};
