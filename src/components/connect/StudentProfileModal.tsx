import React from 'react';
import { StudentProfile } from '../../types';
import { 
  X, 
  Building2, 
  GraduationCap, 
  BookOpen, 
  MapPin, 
  CheckCircle, 
  ShieldCheck, 
  UserPlus, 
  UserCheck, 
  MessageCircle, 
  Clock, 
  Sparkles, 
  Award, 
  Target,
  FolderGit2
} from 'lucide-react';

interface StudentProfileModalProps {
  student: StudentProfile | null;
  isOpen: boolean;
  onClose: () => void;
  connectionStatus: 'none' | 'sent' | 'received' | 'friend';
  onRequestConnect: (student: StudentProfile) => void;
  onAcceptRequest: (studentId: string) => void;
  onDeclineRequest: (studentId: string) => void;
  onCancelRequest?: (studentId: string) => void;
  onRemoveConnection?: (studentId: string) => void;
  onStartChat: (student: StudentProfile) => void;
}

export const StudentProfileModal: React.FC<StudentProfileModalProps> = ({
  student,
  isOpen,
  onClose,
  connectionStatus,
  onRequestConnect,
  onAcceptRequest,
  onDeclineRequest,
  onCancelRequest,
  onRemoveConnection,
  onStartChat,
}) => {
  if (!isOpen || !student) return null;

  const isAspirant = student.accountType === 'aspirant' || student.status === 'aspirant';
  const institutionName = isAspirant ? student.targetInstitution : student.institution;
  const courseName = isAspirant ? (student.targetCourse || student.course) : student.course;

  return (
    <div 
      id="student-profile-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-sm overflow-y-auto animate-in fade-in"
      onClick={onClose}
    >
      <div 
        id="student-profile-modal-dialog"
        className="bg-white rounded-3xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden relative my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Decorative Banner */}
        <div className="h-28 bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 relative p-4 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-black/30 hover:bg-black/50 text-white flex items-center justify-center transition-colors"
            aria-label="Close Profile"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Profile Header Info */}
        <div className="px-6 pb-6 relative -mt-12 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              <div className="relative">
                <img
                  src={student.avatar}
                  alt={student.fullName}
                  className="w-22 h-22 rounded-2xl object-cover border-4 border-white shadow-md bg-slate-100"
                />
                <span 
                  className={`w-4 h-4 rounded-full border-2 border-white absolute bottom-1 right-1 ${
                    student.isOnline ? 'bg-emerald-500' : 'bg-slate-400'
                  }`}
                  title={student.isOnline ? 'Online now' : `Last seen: ${student.lastSeen}`}
                />
              </div>

              <div className="pb-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h2 className="text-xl font-extrabold text-slate-900 font-heading">
                    {student.fullName}
                  </h2>
                  {student.verified !== false && (
                    <span title="Verified Scholar">
                      <CheckCircle className="w-5 h-5 text-blue-600 shrink-0" />
                    </span>
                  )}
                </div>

                {student.username && (
                  <p className="text-sm font-bold text-blue-600 font-mono">
                    @{student.username}
                  </p>
                )}

                <div className="flex items-center gap-2 mt-1">
                  <span className={`inline-flex items-center text-xs font-bold px-2.5 py-0.5 rounded-full ${
                    isAspirant 
                      ? 'bg-amber-100 text-amber-900 border border-amber-200' 
                      : 'bg-blue-100 text-blue-900 border border-blue-200'
                  }`}>
                    {isAspirant ? '🎯 UTME / Screening Aspirant' : `🎓 ${student.level || 'Undergraduate'}`}
                  </span>
                  
                  {isAspirant && student.jambScore && (
                    <span className="text-xs font-black bg-emerald-100 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-md">
                      JAMB: {student.jambScore}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Connection Status Pill */}
            <div className="sm:self-center">
              {connectionStatus === 'friend' ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-full text-xs font-bold">
                  <UserCheck className="w-4 h-4 text-emerald-600" />
                  <span>Connected Partner</span>
                </span>
              ) : connectionStatus === 'sent' ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-100 text-amber-800 border border-amber-300 rounded-full text-xs font-bold">
                  <Clock className="w-4 h-4 text-amber-600" />
                  <span>Request Pending</span>
                </span>
              ) : connectionStatus === 'received' ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-100 text-indigo-800 border border-indigo-300 rounded-full text-xs font-bold">
                  <span>Received Request</span>
                </span>
              ) : null}
            </div>
          </div>

          {/* Bio statement */}
          {student.bio && (
            <p className="text-xs sm:text-sm text-slate-700 bg-slate-50 p-3.5 rounded-2xl border border-slate-100 leading-relaxed">
              {student.bio}
            </p>
          )}

          {/* Academic Profile Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-slate-50/80 rounded-xl border border-slate-100 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                {isAspirant ? 'Target University' : 'Institution'}
              </span>
              <div className="flex items-center gap-2 font-bold text-slate-800">
                <Building2 className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="truncate">{institutionName || 'Not specified'}</span>
              </div>
            </div>

            <div className="p-3 bg-slate-50/80 rounded-xl border border-slate-100 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                {isAspirant ? 'Target Course' : 'Faculty / Department'}
              </span>
              <div className="flex items-center gap-2 font-bold text-slate-800">
                <BookOpen className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="truncate">{courseName || student.department || 'Not specified'}</span>
              </div>
            </div>

            {student.stateOfOrigin && (
              <div className="p-3 bg-slate-50/80 rounded-xl border border-slate-100 space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  State of Origin
                </span>
                <div className="flex items-center gap-2 font-semibold text-slate-700">
                  <MapPin className="w-4 h-4 text-slate-500 shrink-0" />
                  <span>{student.stateOfOrigin}</span>
                </div>
              </div>
            )}

            {student.location && (
              <div className="p-3 bg-slate-50/80 rounded-xl border border-slate-100 space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Campus / Study Base
                </span>
                <div className="flex items-center gap-2 font-semibold text-slate-700">
                  <MapPin className="w-4 h-4 text-slate-500 shrink-0" />
                  <span>{student.location}</span>
                </div>
              </div>
            )}
          </div>

          {/* Academic Interests Tags */}
          {student.academicInterests && student.academicInterests.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <span>Academic Interests &amp; Study Focus</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {student.academicInterests.map((interest, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 bg-blue-50 text-blue-800 border border-blue-200/80 rounded-lg text-xs font-medium"
                  >
                    #{interest}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Study Goals */}
          {student.studyGoals && (
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <Target className="w-4 h-4 text-amber-600" />
                <span>Current Educational Goal</span>
              </div>
              <p className="text-xs text-slate-600 bg-amber-50/50 p-3 rounded-xl border border-amber-200/60 leading-relaxed font-medium">
                {student.studyGoals}
              </p>
            </div>
          )}

          {/* Educational Projects or Scholarships */}
          {(student.projects || student.scholarships) && (
            <div className="space-y-2">
              {student.scholarships && student.scholarships.length > 0 && (
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Scholarship / Merit Honors</span>
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {student.scholarships.map((s, idx) => (
                      <span key={idx} className="px-2.5 py-0.5 bg-emerald-50 text-emerald-800 text-xs font-semibold rounded-md border border-emerald-200">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {student.projects && student.projects.length > 0 && (
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                    <FolderGit2 className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Academic Study Initiatives</span>
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {student.projects.map((p, idx) => (
                      <span key={idx} className="px-2.5 py-0.5 bg-indigo-50 text-indigo-800 text-xs font-semibold rounded-md border border-indigo-200">
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Privacy Protection Notice */}
          <div className="p-3 bg-slate-100 rounded-xl flex items-center gap-2.5 text-slate-500 text-[11px]">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Academic Privacy Protection: Private email addresses and phone numbers are hidden. Direct communication is only accessible via connected study messaging.
            </span>
          </div>

          {/* Action Buttons Footer */}
          <div className="border-t border-slate-100 pt-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-2.5 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
            >
              Close
            </button>

            <div className="w-full sm:w-auto flex items-center gap-2">
              {connectionStatus === 'friend' ? (
                <>
                  {onRemoveConnection && (
                    <button
                      type="button"
                      onClick={() => onRemoveConnection(student.id)}
                      className="px-3 py-2.5 text-xs font-bold text-slate-400 hover:text-rose-600 transition-colors"
                    >
                      Disconnect
                    </button>
                  )}
                  <button
                    type="button"
                    id="btn-modal-start-chat"
                    onClick={() => {
                      onClose();
                      onStartChat(student);
                    }}
                    className="flex-1 sm:flex-none px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 active:scale-95"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Open 1-on-1 Study Chat</span>
                  </button>
                </>
              ) : connectionStatus === 'sent' ? (
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <span className="text-xs font-bold text-amber-700 px-3 py-2 bg-amber-50 rounded-xl border border-amber-200">
                    Connection Request Sent
                  </span>
                  {onCancelRequest && (
                    <button
                      type="button"
                      onClick={() => onCancelRequest(student.id)}
                      className="px-3 py-2 bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 text-xs font-bold rounded-xl transition-colors"
                    >
                      Cancel Request
                    </button>
                  )}
                </div>
              ) : connectionStatus === 'received' ? (
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => onAcceptRequest(student.id)}
                    className="flex-1 sm:flex-none px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm active:scale-95"
                  >
                    Accept Connection
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeclineRequest(student.id)}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all"
                  >
                    Decline
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  id="btn-modal-send-connect"
                  onClick={() => onRequestConnect(student)}
                  className="w-full sm:w-auto px-5 py-2.5 bg-slate-900 hover:bg-blue-600 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 active:scale-95"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Send Connect Request</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
