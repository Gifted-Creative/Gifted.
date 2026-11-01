import React, { useState, useMemo } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { useToast } from '../../context/ToastContext';
import { StudentProfile } from '../../types';
import { 
  Users, 
  Search, 
  CheckCircle, 
  Trash2, 
  ShieldCheck, 
  GraduationCap, 
  Building2, 
  BookOpen, 
  UserCheck, 
  MessageSquare,
  Sparkles,
  Eye,
  ArrowUpDown,
  Calendar,
  Mail,
  Phone,
  MapPin,
  Award,
  X,
  ExternalLink,
  Clock,
  ShoppingBag,
  Filter,
  ArrowRight,
  Send,
  HelpCircle,
  FileText
} from 'lucide-react';

export interface AdminStudentsTabProps {
  onMessageStudent?: (studentId: string) => void;
  initialSortOrder?: 'newest' | 'oldest' | 'name-asc' | 'name-desc';
}

export const AdminStudentsTab: React.FC<AdminStudentsTabProps> = ({
  onMessageStudent,
  initialSortOrder = 'newest'
}) => {
  const { 
    students, 
    updateStudentProfile, 
    deleteStudentProfile, 
    orders, 
    questions, 
    messages 
  } = useAdmin();
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'aspirant' | 'undergraduate' | 'verified'>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'name-asc' | 'name-desc'>(initialSortOrder);
  const [selectedStudent, setSelectedStudent] = useState<StudentProfile | null>(null);

  // Helper date formatter
  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'Not recorded';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  // Metrics counts
  const aspirantsCount = students.filter(
    (s) => s.accountType === 'aspirant' || s.status === 'aspirant'
  ).length;
  const undergradsCount = students.filter(
    (s) => s.accountType === 'undergraduate' || s.status === 'undergraduate' || s.status === 'current_student'
  ).length;
  const verifiedCount = students.filter((s) => s.verified).length;

  // Filter and sort students
  const filteredAndSortedStudents = useMemo(() => {
    let result = students.filter((s) => {
      // Search matching username, full name, email, course, and institutions
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const usernameWithoutAt = s.username?.toLowerCase().replace(/^@/, '') || '';
        const searchWithoutAt = q.replace(/^@/, '');

        const matchesName = s.fullName.toLowerCase().includes(q);
        const matchesUsername = usernameWithoutAt.includes(searchWithoutAt);
        const matchesEmail = s.email.toLowerCase().includes(q);
        const matchesPhone = s.phone ? s.phone.toLowerCase().includes(q) : false;
        const matchesCourse = s.course ? s.course.toLowerCase().includes(q) : false;
        const matchesTargetCourse = s.targetCourse ? s.targetCourse.toLowerCase().includes(q) : false;
        const matchesInstitution = s.institution ? s.institution.toLowerCase().includes(q) : false;
        const matchesTargetInst = s.targetInstitution ? s.targetInstitution.toLowerCase().includes(q) : false;

        if (
          !matchesName &&
          !matchesUsername &&
          !matchesEmail &&
          !matchesPhone &&
          !matchesCourse &&
          !matchesTargetCourse &&
          !matchesInstitution &&
          !matchesTargetInst
        ) {
          return false;
        }
      }

      // Category filter
      if (filterType === 'aspirant') {
        return s.accountType === 'aspirant' || s.status === 'aspirant';
      }
      if (filterType === 'undergraduate') {
        return (
          s.accountType === 'undergraduate' ||
          s.status === 'undergraduate' ||
          s.status === 'current_student'
        );
      }
      if (filterType === 'verified') {
        return !!s.verified;
      }
      return true;
    });

    // Sorting by registration date or name
    result = [...result].sort((a, b) => {
      if (sortOrder === 'newest') {
        const timeA = a.joinedAt ? new Date(a.joinedAt).getTime() : 0;
        const timeB = b.joinedAt ? new Date(b.joinedAt).getTime() : 0;
        return timeB - timeA;
      }
      if (sortOrder === 'oldest') {
        const timeA = a.joinedAt ? new Date(a.joinedAt).getTime() : 0;
        const timeB = b.joinedAt ? new Date(b.joinedAt).getTime() : 0;
        return timeA - timeB;
      }
      if (sortOrder === 'name-asc') {
        return a.fullName.localeCompare(b.fullName);
      }
      if (sortOrder === 'name-desc') {
        return b.fullName.localeCompare(a.fullName);
      }
      return 0;
    });

    return result;
  }, [students, searchQuery, filterType, sortOrder]);

  const handleToggleVerified = (student: StudentProfile, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const newStatus = !student.verified;
    updateStudentProfile(student.id, { verified: newStatus });
    if (selectedStudent && selectedStudent.id === student.id) {
      setSelectedStudent({ ...selectedStudent, verified: newStatus });
    }
    showToast(`${student.fullName} ${newStatus ? 'verified' : 'unverified'}.`);
  };

  const handleDelete = (id: string, name: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (window.confirm(`Are you sure you want to delete student profile "${name}"?`)) {
      deleteStudentProfile(id);
      if (selectedStudent && selectedStudent.id === id) {
        setSelectedStudent(null);
      }
      showToast('Student profile deleted.');
    }
  };

  const handleMessageStudentAction = (studentId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setSelectedStudent(null);
    if (onMessageStudent) {
      onMessageStudent(studentId);
    }
  };

  // Find activity for currently inspected student
  const studentOrders = useMemo(() => {
    if (!selectedStudent) return [];
    return orders.filter(
      (o) =>
        o.studentId === selectedStudent.id ||
        (o.customerEmail && o.customerEmail.toLowerCase() === selectedStudent.email.toLowerCase())
    );
  }, [selectedStudent, orders]);

  const studentQuestions = useMemo(() => {
    if (!selectedStudent) return [];
    return questions.filter(
      (q) => q.studentEmail && q.studentEmail.toLowerCase() === selectedStudent.email.toLowerCase()
    );
  }, [selectedStudent, questions]);

  const studentMessagesCount = useMemo(() => {
    if (!selectedStudent) return 0;
    return messages.filter(
      (m) =>
        (m.senderId === selectedStudent.id && m.receiverId === 'admin') ||
        (m.senderId === 'admin' && m.receiverId === selectedStudent.id)
    ).length;
  }, [selectedStudent, messages]);

  return (
    <div id="admin-students-manager" className="space-y-6">
      {/* Metrics Header - Clearly labeled and fully clickable New Users card */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* New Users Card */}
        <button
          type="button"
          id="card-new-users"
          data-testid="stat-new-users"
          onClick={() => {
            setFilterType('all');
            setSortOrder('newest');
            setSearchQuery('');
          }}
          className={`text-left p-5 rounded-3xl border transition-all cursor-pointer touch-manipulation active:scale-[0.98] ${
            filterType === 'all' && sortOrder === 'newest'
              ? 'bg-blue-50/70 border-blue-400 ring-2 ring-blue-500/30 shadow-sm'
              : 'bg-white border-slate-200 hover:border-blue-300 shadow-xs hover:shadow-md'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-blue-600" />
              <span>New Users</span>
            </span>
            <span className="text-[10px] font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
              Live Data
            </span>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2 font-heading">
            {students.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1 font-medium">
            <span>Registered candidate accounts</span>
            <span className="text-blue-600 font-bold">• Click to sort newest</span>
          </p>
        </button>

        {/* Admission Aspirants Card */}
        <button
          type="button"
          id="card-aspirants"
          onClick={() => {
            setFilterType('aspirant');
            setSortOrder('newest');
          }}
          className={`text-left p-5 rounded-3xl border transition-all cursor-pointer touch-manipulation active:scale-[0.98] ${
            filterType === 'aspirant'
              ? 'bg-amber-50/70 border-amber-400 ring-2 ring-amber-500/30 shadow-sm'
              : 'bg-white border-slate-200 hover:border-amber-300 shadow-xs hover:shadow-md'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-800 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-amber-600" />
              <span>Admission Aspirants</span>
            </span>
            <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
              UTME / Post-UTME
            </span>
          </div>
          <p className="text-2xl font-black text-amber-800 mt-2 font-heading">
            {aspirantsCount}
          </p>
          <p className="text-[11px] text-slate-500 mt-1 font-medium">
            Click to view candidates awaiting admission
          </p>
        </button>

        {/* Current Undergraduates Card */}
        <button
          type="button"
          id="card-undergrads"
          onClick={() => {
            setFilterType('undergraduate');
            setSortOrder('newest');
          }}
          className={`text-left p-5 rounded-3xl border transition-all cursor-pointer touch-manipulation active:scale-[0.98] ${
            filterType === 'undergraduate'
              ? 'bg-purple-50/70 border-purple-400 ring-2 ring-purple-500/30 shadow-sm'
              : 'bg-white border-slate-200 hover:border-purple-300 shadow-xs hover:shadow-md'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-purple-800 flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-purple-600" />
              <span>Current Undergraduates</span>
            </span>
            <span className="text-[10px] font-bold bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full">
              100L – 500L
            </span>
          </div>
          <p className="text-2xl font-black text-purple-800 mt-2 font-heading">
            {undergradsCount}
          </p>
          <p className="text-[11px] text-slate-500 mt-1 font-medium">
            Click to view enrolled university students
          </p>
        </button>
      </div>

      {/* Useful User List - Search, Sort & Filter Bar */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center">
          {/* Search Box - Matches username, name, email, course */}
          <div className="flex-1 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              id="student-search-input"
              data-testid="student-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by username (@handle), name, email, or course..."
              className="w-full pl-10 pr-9 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-900 placeholder-slate-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Sorting Dropdown */}
            <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
              <label htmlFor="student-sort-select" className="text-slate-500 font-medium">Sort:</label>
              <select
                id="student-sort-select"
                data-testid="student-sort-select"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as any)}
                className="bg-transparent text-xs font-bold text-slate-900 focus:outline-none cursor-pointer"
              >
                <option value="newest">Newest Registered</option>
                <option value="oldest">Oldest Registered</option>
                <option value="name-asc">Name (A – Z)</option>
                <option value="name-desc">Name (Z – A)</option>
              </select>
            </div>

            {/* Filter Buttons */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setFilterType('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  filterType === 'all'
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All ({students.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterType('aspirant')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  filterType === 'aspirant'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Aspirants ({aspirantsCount})
              </button>
              <button
                type="button"
                onClick={() => setFilterType('undergraduate')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  filterType === 'undergraduate'
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Undergrads ({undergradsCount})
              </button>
              <button
                type="button"
                onClick={() => setFilterType('verified')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  filterType === 'verified'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Verified ({verifiedCount})
              </button>
            </div>
          </div>
        </div>

        {/* Status indicator bar */}
        <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
          <span>
            Showing <strong className="text-slate-800">{filteredAndSortedStudents.length}</strong> of{' '}
            <strong className="text-slate-800">{students.length}</strong> registered students
            {searchQuery && ` matching "${searchQuery}"`}
          </span>
          <span className="text-slate-400 hidden sm:inline">
            Click any student row to view full details &amp; message them
          </span>
        </div>
      </div>

      {/* Students List Table (Desktop & Tablet) */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs" data-testid="students-table">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold text-[10px]">
              <tr>
                <th className="px-6 py-4">Student &amp; Handle</th>
                <th className="px-6 py-4">Registration Date</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Course / Institution</th>
                <th className="px-6 py-4">Contact</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredAndSortedStudents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                    <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="font-bold text-slate-700">No registered students found.</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {searchQuery ? 'Try clearing your search query or changing filters.' : 'Newly registered students will appear here.'}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredAndSortedStudents.map((s) => (
                  <tr
                    key={s.id}
                    id={`student-row-${s.id}`}
                    data-testid={`student-row-${s.id}`}
                    onClick={() => setSelectedStudent(s)}
                    className="hover:bg-blue-50/50 transition-colors cursor-pointer group"
                    tabIndex={0}
                    role="button"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedStudent(s);
                      }
                    }}
                  >
                    {/* Student Avatar, Name and Username */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="relative shrink-0">
                          <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white font-bold text-sm flex items-center justify-center shadow-xs overflow-hidden">
                            {s.avatar ? (
                              <img
                                src={s.avatar}
                                alt={s.fullName}
                                className="w-full h-full rounded-2xl object-cover"
                              />
                            ) : (
                              s.fullName.charAt(0)
                            )}
                          </div>
                          {s.isOnline && (
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white absolute -bottom-0.5 -right-0.5" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors flex items-center gap-1 truncate">
                            <span>{s.fullName}</span>
                            {s.verified && (
                              <CheckCircle className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                            )}
                          </p>
                          <span className="text-[11px] text-slate-500 font-mono font-medium block truncate">
                            @{s.username || s.fullName.toLowerCase().replace(/[^a-z0-9]/g, '')}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Registration Date */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="font-semibold text-[11px] text-slate-800">
                          {formatDate(s.joinedAt)}
                        </span>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                          s.accountType === 'undergraduate' || s.status === 'undergraduate' || s.status === 'current_student'
                            ? 'bg-purple-100 text-purple-800 border border-purple-200'
                            : 'bg-amber-100 text-amber-800 border border-amber-200'
                        }`}
                      >
                        {s.accountType === 'undergraduate' || s.status === 'undergraduate' || s.status === 'current_student'
                          ? `${s.level || '100L'} Undergrad`
                          : 'Admission Aspirant'}
                      </span>
                    </td>

                    {/* Course & Institution */}
                    <td className="px-6 py-4 max-w-xs">
                      <p className="font-bold text-slate-800 truncate">
                        {s.course || s.targetCourse || 'Course not specified'}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {s.accountType === 'undergraduate'
                          ? s.institution || 'University'
                          : s.targetInstitution || 'Target University'}
                      </p>
                    </td>

                    {/* Contact (Email & Phone legitimately collected) */}
                    <td className="px-6 py-4 text-slate-600 max-w-xs">
                      <p className="text-[11px] text-slate-700 font-medium truncate flex items-center gap-1">
                        <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                        <span>{s.email}</span>
                      </p>
                      {s.phone ? (
                        <p className="text-[11px] text-slate-500 truncate flex items-center gap-1 mt-0.5">
                          <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{s.phone}</span>
                        </p>
                      ) : (
                        <span className="text-[10px] text-slate-400 italic">No phone provided</span>
                      )}
                    </td>

                    {/* Status / Verification */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => handleToggleVerified(s, e)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-colors cursor-pointer ${
                          s.verified
                            ? 'bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                        title="Click to toggle verified badge"
                      >
                        {s.verified ? '✓ Verified' : 'Unverified'}
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                        {/* View Details Button */}
                        <button
                          type="button"
                          onClick={() => setSelectedStudent(s)}
                          className="px-2.5 py-1.5 bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                          title="View student profile details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span className="hidden md:inline">Details</span>
                        </button>

                        {/* Direct Message Action */}
                        <button
                          type="button"
                          onClick={(e) => handleMessageStudentAction(s.id, e)}
                          className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer border border-emerald-200"
                          title="Message this student"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span className="hidden md:inline">Message</span>
                        </button>

                        {/* Delete Profile */}
                        <button
                          type="button"
                          onClick={(e) => handleDelete(s.id, s.fullName, e)}
                          className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                          title="Delete Student Profile"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Selected Student Details Modal / Inspection Drawer */}
      {selectedStudent && (
        <div
          id="student-details-modal"
          data-testid="student-details-modal"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-fade-in"
          onClick={() => setSelectedStudent(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative my-8 space-y-6 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-16 h-16 rounded-3xl bg-blue-600 text-white font-extrabold text-xl flex items-center justify-center shadow-md overflow-hidden">
                    {selectedStudent.avatar ? (
                      <img
                        src={selectedStudent.avatar}
                        alt={selectedStudent.fullName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      selectedStudent.fullName.charAt(0)
                    )}
                  </div>
                  {selectedStudent.isOnline && (
                    <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white absolute -bottom-0.5 -right-0.5" />
                  )}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-black text-slate-900 font-heading">
                      {selectedStudent.fullName}
                    </h3>
                    {selectedStudent.verified && (
                      <CheckCircle className="w-4 h-4 text-blue-600 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs font-mono font-semibold text-blue-600">
                    @{selectedStudent.username || selectedStudent.fullName.toLowerCase().replace(/[^a-z0-9]/g, '')}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        selectedStudent.accountType === 'undergraduate' ||
                        selectedStudent.status === 'undergraduate' ||
                        selectedStudent.status === 'current_student'
                          ? 'bg-purple-100 text-purple-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {selectedStudent.accountType === 'undergraduate' ||
                      selectedStudent.status === 'undergraduate' ||
                      selectedStudent.status === 'current_student'
                        ? `${selectedStudent.level || '100L'} Undergrad`
                        : 'Admission Aspirant'}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      • {selectedStudent.isOnline ? 'Online now' : (selectedStudent.lastSeen ? `Last seen ${selectedStudent.lastSeen}` : 'Offline')}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-2xl transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body - Detailed Account Information */}
            <div className="space-y-6">
              {/* Account Registration Date & Identity */}
              <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Account Registration &amp; Identification
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[11px]">Registration Date:</span>
                    <strong className="text-slate-800 font-semibold flex items-center gap-1.5 mt-0.5">
                      <Calendar className="w-3.5 h-3.5 text-blue-600" />
                      <span>{formatDate(selectedStudent.joinedAt)}</span>
                    </strong>
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[11px]">System Student ID:</span>
                    <code className="text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200 font-mono text-[11px]">
                      {selectedStudent.id}
                    </code>
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[11px]">Email Address:</span>
                    <span className="text-slate-800 font-medium flex items-center gap-1.5 mt-0.5">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      <span>{selectedStudent.email || 'Not provided'}</span>
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[11px]">Phone / WhatsApp:</span>
                    <span className="text-slate-800 font-medium flex items-center gap-1.5 mt-0.5">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span>{selectedStudent.phone || 'Not provided'}</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Academic Profile */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Academic Profile &amp; Objectives
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
                  <div>
                    <span className="text-slate-400 block text-[11px]">
                      {selectedStudent.accountType === 'undergraduate' ? 'Enrolled Course:' : 'Target Course:'}
                    </span>
                    <p className="text-slate-900 font-bold mt-0.5">
                      {selectedStudent.course || selectedStudent.targetCourse || 'Not specified'}
                    </p>
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[11px]">
                      {selectedStudent.accountType === 'undergraduate' ? 'Institution:' : 'Target Institution:'}
                    </span>
                    <p className="text-slate-900 font-bold mt-0.5">
                      {selectedStudent.institution || selectedStudent.targetInstitution || 'Not specified'}
                    </p>
                  </div>

                  {selectedStudent.jambScore && (
                    <div>
                      <span className="text-slate-400 block text-[11px]">JAMB / UTME Score:</span>
                      <span className="inline-block px-2.5 py-0.5 bg-blue-100 text-blue-800 font-bold rounded-lg text-xs mt-0.5">
                        {selectedStudent.jambScore}
                      </span>
                    </div>
                  )}

                  {selectedStudent.level && (
                    <div>
                      <span className="text-slate-400 block text-[11px]">Academic Level:</span>
                      <span className="text-slate-800 font-semibold mt-0.5 block">
                        {selectedStudent.level}
                      </span>
                    </div>
                  )}

                  {selectedStudent.faculty && (
                    <div>
                      <span className="text-slate-400 block text-[11px]">Faculty &amp; Department:</span>
                      <span className="text-slate-800 font-medium mt-0.5 block">
                        {selectedStudent.faculty} {selectedStudent.department && `• ${selectedStudent.department}`}
                      </span>
                    </div>
                  )}

                  <div>
                    <span className="text-slate-400 block text-[11px]">State of Origin / Location:</span>
                    <span className="text-slate-700 font-medium mt-0.5 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        {selectedStudent.stateOfOrigin || selectedStudent.location || 'Not provided'}
                      </span>
                    </span>
                  </div>
                </div>

                {/* Bio & Interests */}
                {selectedStudent.bio && (
                  <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs text-slate-700">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      Candidate Bio / Statement
                    </span>
                    <p className="leading-relaxed italic">{selectedStudent.bio}</p>
                  </div>
                )}
              </div>

              {/* Student Activity: Service Orders & Messages */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Student Activity &amp; Orders History
                </h4>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-center">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Service Orders</span>
                    <p className="text-lg font-black text-slate-900 mt-0.5 font-heading">
                      {studentOrders.length}
                    </p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-center">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Direct Messages</span>
                    <p className="text-lg font-black text-slate-900 mt-0.5 font-heading">
                      {studentMessagesCount}
                    </p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-center col-span-2 sm:col-span-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Q&amp;A Inquiries</span>
                    <p className="text-lg font-black text-slate-900 mt-0.5 font-heading">
                      {studentQuestions.length}
                    </p>
                  </div>
                </div>

                {/* Order List preview if available */}
                {studentOrders.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-[11px] font-bold text-slate-600 block">
                      Submitted Service Orders:
                    </span>
                    <div className="space-y-1.5 max-h-40 overflow-y-auto">
                      {studentOrders.map((ord) => (
                        <div
                          key={ord.id}
                          className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs"
                        >
                          <div>
                            <p className="font-bold text-slate-900">{ord.serviceName}</p>
                            <span className="text-[10px] font-mono text-slate-500">
                              Ref: {ord.referenceNumber} • {formatDate(ord.createdAt)}
                            </span>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                              ord.status === 'completed'
                                ? 'bg-emerald-100 text-emerald-800'
                                : ord.status === 'processing'
                                ? 'bg-blue-100 text-blue-800'
                                : ord.status === 'awaiting_information'
                                ? 'bg-amber-100 text-amber-800'
                                : ord.status === 'cancelled'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {ord.status.replace('_', ' ')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Actions Footer - Message Student & Verification Actions */}
            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <button
                type="button"
                onClick={(e) => handleToggleVerified(selectedStudent, e)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  selectedStudent.verified
                    ? 'bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {selectedStudent.verified ? '✓ Account Verified' : 'Verify Student Profile'}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedStudent(null)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  Close
                </button>

                {/* Primary Message Student Action */}
                <button
                  type="button"
                  id="btn-message-student"
                  data-testid="btn-message-student"
                  onClick={(e) => handleMessageStudentAction(selectedStudent.id, e)}
                  className="flex-1 sm:flex-initial px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer touch-manipulation active:scale-95"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Message Student</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
