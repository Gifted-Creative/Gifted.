import React, { useState } from 'react';
import { StudentProfile } from '../../types';
import { X, User, Building2, BookOpen, GraduationCap, MapPin, Sparkles, Target, ShieldCheck, Check } from 'lucide-react';

interface EditAcademicProfileModalProps {
  currentUser: StudentProfile;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedProfile: Partial<StudentProfile>) => void;
}

export const EditAcademicProfileModal: React.FC<EditAcademicProfileModalProps> = ({
  currentUser,
  isOpen,
  onClose,
  onSave,
}) => {
  const [fullName, setFullName] = useState(currentUser.fullName || '');
  const [username, setUsername] = useState(currentUser.username || '');
  const [accountType, setAccountType] = useState<'aspirant' | 'undergraduate'>(
    currentUser.accountType || (currentUser.status === 'undergraduate' ? 'undergraduate' : 'aspirant')
  );
  
  // Aspirant fields
  const [targetInstitution, setTargetInstitution] = useState(currentUser.targetInstitution || 'University of Ilorin (UNILORIN)');
  const [targetCourse, setTargetCourse] = useState(currentUser.targetCourse || currentUser.course || 'Medicine & Surgery');
  const [jambScore, setJambScore] = useState(currentUser.jambScore ? String(currentUser.jambScore) : '280');

  // Undergraduate fields
  const [institution, setInstitution] = useState(currentUser.institution || 'University of Ilorin (UNILORIN)');
  const [department, setDepartment] = useState(currentUser.department || currentUser.course || 'Medicine & Surgery');
  const [level, setLevel] = useState(currentUser.level || '200L');

  // Common fields
  const [stateOfOrigin, setStateOfOrigin] = useState(currentUser.stateOfOrigin || 'Kwara State');
  const [location, setLocation] = useState(currentUser.location || 'Ilorin, Kwara State');
  const [bio, setBio] = useState(currentUser.bio || '');
  const [studyGoals, setStudyGoals] = useState(currentUser.studyGoals || '');
  const [interestsInput, setInterestsInput] = useState(
    currentUser.academicInterests ? currentUser.academicInterests.join(', ') : 'Post-UTME Prep, Scholarships, Screening Guide'
  );

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;

    const parsedInterests = interestsInput
      .split(',')
      .map((i) => i.trim().replace(/^#/, ''))
      .filter((i) => i.length > 0);

    const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');

    onSave({
      fullName: fullName.trim(),
      username: cleanUsername || undefined,
      accountType,
      status: accountType === 'aspirant' ? 'aspirant' : 'undergraduate',
      targetInstitution: accountType === 'aspirant' ? targetInstitution : undefined,
      targetCourse: accountType === 'aspirant' ? targetCourse : undefined,
      jambScore: accountType === 'aspirant' && jambScore ? jambScore : undefined,
      institution: accountType === 'undergraduate' ? institution : undefined,
      department: accountType === 'undergraduate' ? department : undefined,
      course: accountType === 'undergraduate' ? department : targetCourse,
      level: accountType === 'undergraduate' ? level : undefined,
      stateOfOrigin,
      location,
      bio: bio.trim(),
      studyGoals: studyGoals.trim(),
      academicInterests: parsedInterests.length > 0 ? parsedInterests : undefined,
    });

    onClose();
  };

  return (
    <div 
      id="edit-academic-profile-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-sm overflow-y-auto animate-in fade-in"
      onClick={onClose}
    >
      <div 
        id="edit-academic-profile-modal-dialog"
        className="bg-white rounded-3xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base font-heading">
                Edit Academic Profile
              </h3>
              <p className="text-xs text-slate-500">
                Customize your academic identity on Gifted Student Connect
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Account Category Switcher */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">
              Academic Status
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setAccountType('aspirant')}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all text-center ${
                  accountType === 'aspirant'
                    ? 'bg-amber-50 text-amber-900 border-amber-300 ring-2 ring-amber-500/20'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                🎯 UTME / Screening Aspirant
              </button>
              <button
                type="button"
                onClick={() => setAccountType('undergraduate')}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all text-center ${
                  accountType === 'undergraduate'
                    ? 'bg-blue-50 text-blue-900 border-blue-300 ring-2 ring-blue-500/20'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                🎓 Current Undergraduate (100L–500L)
              </button>
            </div>
          </div>

          {/* Names and Username */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label htmlFor="edit-fullname" className="block text-xs font-bold text-slate-700">
                Full Name *
              </label>
              <input
                id="edit-fullname"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="edit-username" className="block text-xs font-bold text-slate-700">
                Username / Handle (@)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-xs font-mono text-slate-400">@</span>
                <input
                  id="edit-username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                  placeholder="e.g. davidadeleke"
                  className="w-full text-xs p-3 pl-7 font-mono bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Conditional Academic Fields */}
          {accountType === 'aspirant' ? (
            <div className="p-4 bg-amber-50/50 rounded-2xl border border-amber-200/60 space-y-3">
              <h4 className="text-xs font-extrabold text-amber-900 flex items-center gap-1.5">
                <span>Admission Goals &amp; Preferences</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="edit-target-inst" className="block text-[11px] font-bold text-slate-700">
                    Target University
                  </label>
                  <input
                    id="edit-target-inst"
                    type="text"
                    value={targetInstitution}
                    onChange={(e) => setTargetInstitution(e.target.value)}
                    placeholder="e.g. University of Ilorin (UNILORIN)"
                    className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="edit-target-course" className="block text-[11px] font-bold text-slate-700">
                    Target Course / Program
                  </label>
                  <input
                    id="edit-target-course"
                    type="text"
                    value={targetCourse}
                    onChange={(e) => setTargetCourse(e.target.value)}
                    placeholder="e.g. Medicine & Surgery, Law, Nursing"
                    className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="edit-jamb-score" className="block text-[11px] font-bold text-slate-700">
                  JAMB UTME Score (Optional)
                </label>
                <input
                  id="edit-jamb-score"
                  type="text"
                  value={jambScore}
                  onChange={(e) => setJambScore(e.target.value)}
                  placeholder="e.g. 286"
                  className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>
          ) : (
            <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-200/60 space-y-3">
              <h4 className="text-xs font-extrabold text-blue-900 flex items-center gap-1.5">
                <span>Undergraduate Campus Details</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 space-y-1">
                  <label htmlFor="edit-inst" className="block text-[11px] font-bold text-slate-700">
                    Institution
                  </label>
                  <input
                    id="edit-inst"
                    type="text"
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    placeholder="e.g. University of Lagos (UNILAG)"
                    className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="edit-level" className="block text-[11px] font-bold text-slate-700">
                    Level
                  </label>
                  <select
                    id="edit-level"
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 font-semibold"
                  >
                    <option value="100L">100 Level</option>
                    <option value="200L">200 Level</option>
                    <option value="300L">300 Level</option>
                    <option value="400L">400 Level</option>
                    <option value="500L">500 Level</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="edit-dept" className="block text-[11px] font-bold text-slate-700">
                  Course / Department
                </label>
                <input
                  id="edit-dept"
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="e.g. Computer Science, Mechanical Engineering"
                  className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          )}

          {/* Academic Interests Tags */}
          <div className="space-y-1">
            <label htmlFor="edit-interests" className="block text-xs font-bold text-slate-700 flex items-center justify-between">
              <span>Academic Interests (Comma separated tags)</span>
              <span className="text-[10px] text-slate-400 font-normal">e.g. Anatomy, Post-UTME, Scholarships</span>
            </label>
            <input
              id="edit-interests"
              type="text"
              value={interestsInput}
              onChange={(e) => setInterestsInput(e.target.value)}
              placeholder="Clinical Anatomy, Past Questions, AI Research, Scholarships"
              className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Study Goals */}
          <div className="space-y-1">
            <label htmlFor="edit-study-goals" className="block text-xs font-bold text-slate-700">
              Current Educational / Admission Goal
            </label>
            <input
              id="edit-study-goals"
              type="text"
              value={studyGoals}
              onChange={(e) => setStudyGoals(e.target.value)}
              placeholder="e.g. Score 290+ in UTME & secure merit UNILORIN MBBS admission"
              className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Bio */}
          <div className="space-y-1">
            <label htmlFor="edit-bio" className="block text-xs font-bold text-slate-700">
              Short Bio / Note to Peers
            </label>
            <textarea
              id="edit-bio"
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Share what subjects you're working on or what study partners you are seeking..."
              className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Location & Origin */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="edit-origin" className="block text-xs font-bold text-slate-700">
                State of Origin
              </label>
              <input
                id="edit-origin"
                type="text"
                value={stateOfOrigin}
                onChange={(e) => setStateOfOrigin(e.target.value)}
                placeholder="e.g. Kwara State"
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="edit-location" className="block text-xs font-bold text-slate-700">
                Location / Campus Base
              </label>
              <input
                id="edit-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Ilorin, Kwara State"
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          {/* Privacy Note */}
          <div className="p-3 bg-slate-100 rounded-xl flex items-center gap-2 text-slate-500 text-[11px]">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Your phone number and email address are never displayed publicly on your academic card.
            </span>
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="btn-save-academic-profile"
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-1.5 active:scale-95"
            >
              <Check className="w-4 h-4" />
              <span>Save Academic Profile</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
