import React from 'react';
import { StudentProfile, StudentStatus } from '../../types';
import { 
  Building2, 
  GraduationCap, 
  MapPin, 
  CheckCircle, 
  MessageCircle, 
  UserPlus, 
  UserCheck, 
  Clock, 
  Sparkles, 
  Award,
  Target,
  BookOpen
} from 'lucide-react';

interface StudentAcademicCardProps {
  student: StudentProfile;
  connectionStatus: 'none' | 'sent' | 'received' | 'friend';
  onOpenProfile: (student: StudentProfile) => void;
  onRequestConnect: (student: StudentProfile) => void;
  onAcceptRequest: (studentId: string) => void;
  onDeclineRequest: (studentId: string) => void;
  onCancelRequest?: (studentId: string) => void;
  onStartChat: (student: StudentProfile) => void;
}

export const StudentAcademicCard: React.FC<StudentAcademicCardProps> = React.memo(({
  student,
  connectionStatus,
  onOpenProfile,
  onRequestConnect,
  onAcceptRequest,
  onDeclineRequest,
  onCancelRequest,
  onStartChat,
}) => {
  const isAspirant = student.accountType === 'aspirant' || student.status === 'aspirant';
  const institutionName = isAspirant ? student.targetInstitution : student.institution;
  const courseName = isAspirant ? (student.targetCourse || student.course) : student.course;

  return (
    <div 
      id={`student-card-${student.id}`}
      className="bg-white rounded-2xl border border-slate-200/90 hover:border-blue-300 hover:shadow-lg transition-all duration-200 flex flex-col justify-between overflow-hidden group"
    >
      {/* Top Banner Accent */}
      <div className={`h-2 w-full ${isAspirant ? 'bg-gradient-to-r from-amber-500 to-orange-500' : 'bg-gradient-to-r from-blue-600 to-indigo-600'}`} />

      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        {/* Header: Avatar, Name, Handle, Online Status */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="relative shrink-0">
              <img
                src={student.avatar}
                alt={student.fullName}
                className="w-13 h-13 rounded-2xl object-cover border-2 border-slate-100 shadow-sm"
                loading="lazy"
                decoding="async"
              />
              <span 
                className={`w-3.5 h-3.5 rounded-full border-2 border-white absolute -bottom-0.5 -right-0.5 ${
                  student.isOnline ? 'bg-emerald-500' : 'bg-slate-300'
                }`}
                title={student.isOnline ? 'Online now' : `Last seen: ${student.lastSeen}`}
              />
            </div>

            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="font-bold text-slate-900 text-sm sm:text-base leading-tight">
                  {student.fullName}
                </h3>
                {student.verified !== false && (
                  <span title="Verified Scholar Profile">
                    <CheckCircle className="w-4 h-4 text-blue-600 shrink-0" />
                  </span>
                )}
              </div>

              {student.username && (
                <p className="text-xs font-semibold text-blue-600 font-mono mt-0.5">
                  @{student.username}
                </p>
              )}

              <div className="flex items-center gap-2 mt-1">
                <span className={`inline-flex items-center text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                  isAspirant 
                    ? 'bg-amber-50 text-amber-800 border border-amber-200/80' 
                    : 'bg-blue-50 text-blue-800 border border-blue-200/80'
                }`}>
                  {isAspirant ? '🎯 UTME Aspirant' : `🎓 ${student.level || 'Undergraduate'}`}
                </span>
                
                {isAspirant && student.jambScore && (
                  <span className="text-[10px] font-black bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 rounded">
                    JAMB: {student.jambScore}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Academic Details */}
        <div className="space-y-2 text-xs text-slate-600 border-t border-slate-100 pt-3">
          {institutionName && (
            <div className="flex items-center gap-2 font-medium text-slate-700">
              <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{institutionName}</span>
            </div>
          )}

          {courseName && (
            <div className="flex items-center gap-2 font-semibold text-slate-900">
              <BookOpen className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span className="truncate">{courseName}</span>
            </div>
          )}

          {student.location && (
            <div className="flex items-center gap-2 text-slate-500 text-[11px]">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{student.location}</span>
            </div>
          )}
        </div>

        {/* Academic Interests Tags */}
        {student.academicInterests && student.academicInterests.length > 0 && (
          <div className="space-y-1.5 pt-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Academic Interests
            </span>
            <div className="flex flex-wrap gap-1.5">
              {student.academicInterests.slice(0, 3).map((interest, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md text-[11px] font-medium transition-colors"
                >
                  #{interest}
                </span>
              ))}
              {student.academicInterests.length > 3 && (
                <span className="text-[10px] text-slate-400 font-semibold self-center">
                  +{student.academicInterests.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Study Goal Preview */}
        {student.studyGoals && (
          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-[11px] text-slate-600 italic line-clamp-2">
            "{student.studyGoals}"
          </div>
        )}

        {/* Action Buttons Footer */}
        <div className="pt-3 border-t border-slate-100 space-y-2">
          {/* Main Connection Interaction */}
          {connectionStatus === 'friend' ? (
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-bold shrink-0">
                <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Connected</span>
              </span>
              <button
                type="button"
                id={`btn-chat-${student.id}`}
                onClick={() => onStartChat(student)}
                className="flex-1 py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-all active:scale-95"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Study Chat</span>
              </button>
            </div>
          ) : connectionStatus === 'sent' ? (
            <div className="flex items-center justify-between gap-2 p-2 bg-amber-50/70 border border-amber-200/80 rounded-xl">
              <span className="text-xs font-bold text-amber-800 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                <span>Request Pending</span>
              </span>
              {onCancelRequest && (
                <button
                  type="button"
                  onClick={() => onCancelRequest(student.id)}
                  className="text-[11px] font-bold text-slate-500 hover:text-rose-600 hover:underline px-2 py-0.5"
                >
                  Cancel
                </button>
              )}
            </div>
          ) : connectionStatus === 'received' ? (
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold text-indigo-700 block text-center">
                Sent you a connection request
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  id={`btn-accept-${student.id}`}
                  onClick={() => onAcceptRequest(student.id)}
                  className="py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all active:scale-95"
                >
                  Accept
                </button>
                <button
                  type="button"
                  id={`btn-decline-${student.id}`}
                  onClick={() => onDeclineRequest(student.id)}
                  className="py-1.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all active:scale-95"
                >
                  Decline
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              id={`btn-connect-${student.id}`}
              onClick={() => onRequestConnect(student)}
              className="w-full py-2 px-3 bg-slate-900 hover:bg-blue-600 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-xs active:scale-95"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Connect</span>
            </button>
          )}

          {/* View Profile Button */}
          <button
            type="button"
            id={`btn-view-profile-${student.id}`}
            onClick={() => onOpenProfile(student)}
            className="w-full py-1.5 text-xs font-bold text-slate-600 hover:text-blue-600 hover:bg-slate-50 rounded-lg transition-colors text-center"
          >
            View Academic Profile
          </button>
        </div>
      </div>
    </div>
  );
});
