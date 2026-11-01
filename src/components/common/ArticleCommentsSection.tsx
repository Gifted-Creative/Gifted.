import React, { useState, useRef, useEffect } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { useToast } from '../../context/ToastContext';
import { Comment, StudentProfile } from '../../types';
import { ADMIN_DESK_PROFILE } from '../../lib/initialData';
import {
  MessageSquare,
  Send,
  CornerDownRight,
  Heart,
  AtSign,
  CheckCircle,
  ShieldCheck,
  Crown,
  User,
  Sparkles,
  X,
  Smile,
  Clock
} from 'lucide-react';

interface ArticleCommentsSectionProps {
  articleId: string;
  articleTitle: string;
}

export const ArticleCommentsSection: React.FC<ArticleCommentsSectionProps> = ({
  articleId,
  articleTitle,
}) => {
  const {
    comments,
    addComment,
    toggleCommentLike,
    isCommentLiked,
    currentUser,
    students,
    isAdminLoggedIn,
  } = useAdmin();
  const { showToast } = useToast();

  // Root comment state
  const [commentName, setCommentName] = useState(currentUser.fullName || '');
  const [commentEmail, setCommentEmail] = useState(currentUser.email || '');
  const [commentText, setCommentText] = useState('');
  const [isPostingAsAdmin, setIsPostingAsAdmin] = useState(false);

  // Active reply state: comment ID being replied to
  const [activeReplyCommentId, setActiveReplyCommentId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replyAsAdmin, setReplyAsAdmin] = useState(false);

  // @ Mention suggestions dropdown state
  const [mentionQuery, setMentionQuery] = useState('');
  const [showMentionDropdown, setShowMentionDropdown] = useState(false);
  const [mentionTargetInput, setMentionTargetInput] = useState<'main' | 'reply' | null>(null);
  const [mentionCursorPos, setMentionCursorPos] = useState<number>(0);

  const mainTextareaRef = useRef<HTMLTextAreaElement>(null);
  const replyTextareaRef = useRef<HTMLTextAreaElement>(null);

  // Sync default user identity when currentUser updates
  useEffect(() => {
    if (currentUser && currentUser.fullName && !commentName) {
      setCommentName(currentUser.fullName);
      setCommentEmail(currentUser.email);
    }
  }, [currentUser]);

  const articleComments = comments.filter((c) => c.articleId === articleId && c.approved);
  const rootComments = articleComments.filter((c) => !c.parentId);

  // Mention suggestions list: all registered students + Admin Desk
  const mentionCandidates = [
    ADMIN_DESK_PROFILE,
    ...students,
  ];

  const filteredMentionCandidates = mentionCandidates.filter((candidate) => {
    if (!mentionQuery) return true;
    return (
      candidate.fullName.toLowerCase().includes(mentionQuery.toLowerCase()) ||
      (candidate.targetCourse && candidate.targetCourse.toLowerCase().includes(mentionQuery.toLowerCase())) ||
      (candidate.institution && candidate.institution.toLowerCase().includes(mentionQuery.toLowerCase()))
    );
  });

  // Handle textarea input and check for @ mention trigger
  const handleTextChange = (
    value: string,
    target: 'main' | 'reply',
    textarea: HTMLTextAreaElement | null
  ) => {
    if (target === 'main') {
      setCommentText(value);
    } else {
      setReplyText(value);
    }

    if (!textarea) return;
    const cursor = textarea.selectionStart;
    setMentionCursorPos(cursor);

    // Look for '@' before cursor
    const textBeforeCursor = value.slice(0, cursor);
    const lastAtIndex = textBeforeCursor.lastIndexOf('@');

    if (lastAtIndex !== -1) {
      const textAfterAt = textBeforeCursor.slice(lastAtIndex + 1);
      // Check if there are no spaces or only letters/digits in mention query
      if (!/\s/.test(textAfterAt) && textAfterAt.length <= 20) {
        setMentionQuery(textAfterAt);
        setShowMentionDropdown(true);
        setMentionTargetInput(target);
        return;
      }
    }

    setShowMentionDropdown(false);
    setMentionTargetInput(null);
  };

  // Ref to track and auto-position cursor after mention
  const placeCursorAtEnd = (el: HTMLTextAreaElement | null) => {
    if (!el) return;
    try {
      el.focus();
      const endPos = el.value.length;
      el.setSelectionRange(endPos, endPos);
    } catch {
      // Fallback
    }
  };

  // Helper to open reply box and position cursor after @username tag
  const initiateReply = (parentCommentId: string, targetAuthorName: string) => {
    const targetTag = `@${targetAuthorName} `;
    if (activeReplyCommentId === parentCommentId && replyText === targetTag) {
      setActiveReplyCommentId(null);
      setReplyText('');
      return;
    }

    setActiveReplyCommentId(parentCommentId);
    setReplyText(targetTag);

    // Position cursor after @username tag with multiple frame checks to guarantee reliable focus
    const focusAndPlace = () => {
      placeCursorAtEnd(replyTextareaRef.current);
    };

    requestAnimationFrame(focusAndPlace);
    setTimeout(focusAndPlace, 30);
    setTimeout(focusAndPlace, 80);
    setTimeout(focusAndPlace, 180);
  };

  // Auto-focus and place cursor at end when activeReplyCommentId changes
  useEffect(() => {
    if (activeReplyCommentId && replyTextareaRef.current) {
      placeCursorAtEnd(replyTextareaRef.current);
      const timer = setTimeout(() => placeCursorAtEnd(replyTextareaRef.current), 50);
      return () => clearTimeout(timer);
    }
  }, [activeReplyCommentId]);

  // Insert mention into textarea
  const handleSelectMention = (candidate: StudentProfile) => {
    const isMain = mentionTargetInput === 'main';
    const text = isMain ? commentText : replyText;
    const textarea = isMain ? mainTextareaRef.current : replyTextareaRef.current;

    const textBeforeCursor = text.slice(0, mentionCursorPos);
    const lastAtIndex = textBeforeCursor.lastIndexOf('@');
    const textAfterCursor = text.slice(mentionCursorPos);

    const prefix = text.slice(0, lastAtIndex);
    const mentionTag = `@${candidate.fullName} `;
    const newText = prefix + mentionTag + textAfterCursor;

    if (isMain) {
      setCommentText(newText);
    } else {
      setReplyText(newText);
    }

    setShowMentionDropdown(false);
    setMentionTargetInput(null);

    // Refocus textarea and place cursor strictly AFTER the mention
    const targetPos = prefix.length + mentionTag.length;
    const setCursor = () => {
      if (textarea) {
        textarea.focus();
        textarea.setSelectionRange(targetPos, targetPos);
      }
    };

    requestAnimationFrame(setCursor);
    setTimeout(setCursor, 30);
    setTimeout(setCursor, 80);
  };

  // Post root comment
  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) {
      showToast('Please type your comment.', 'error');
      return;
    }

    const author = isPostingAsAdmin && isAdminLoggedIn
      ? ADMIN_DESK_PROFILE.fullName
      : (commentName.trim() || currentUser.fullName || 'Student Candidate');

    const email = isPostingAsAdmin && isAdminLoggedIn
      ? ADMIN_DESK_PROFILE.email
      : (commentEmail.trim() || currentUser.email || 'student@gifted.ng');

    const avatar = isPostingAsAdmin && isAdminLoggedIn
      ? ADMIN_DESK_PROFILE.avatar
      : (currentUser.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80');

    addComment({
      articleId,
      authorName: author,
      authorEmail: email,
      authorAvatar: avatar,
      authorRole: isPostingAsAdmin && isAdminLoggedIn ? 'admin' : (currentUser.status === 'undergraduate' ? 'undergraduate' : 'aspirant'),
      isAdminReply: isPostingAsAdmin && isAdminLoggedIn,
      content: commentText.trim(),
      isVerifiedStudent: true,
    });

    setCommentText('');
    setShowMentionDropdown(false);
    showToast('Your comment has been published!');
  };

  // Post reply to a specific comment
  const handleReplySubmit = (parentComment: Comment) => {
    if (!replyText.trim()) {
      showToast('Please type your reply.', 'error');
      return;
    }

    const author = replyAsAdmin && isAdminLoggedIn
      ? ADMIN_DESK_PROFILE.fullName
      : (currentUser.fullName || commentName.trim() || 'Student Candidate');

    const email = replyAsAdmin && isAdminLoggedIn
      ? ADMIN_DESK_PROFILE.email
      : (currentUser.email || commentEmail.trim() || 'student@gifted.ng');

    const avatar = replyAsAdmin && isAdminLoggedIn
      ? ADMIN_DESK_PROFILE.avatar
      : (currentUser.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80');

    addComment({
      articleId,
      parentId: parentComment.id,
      replyToAuthorName: parentComment.authorName,
      replyToCommentId: parentComment.id,
      authorName: author,
      authorEmail: email,
      authorAvatar: avatar,
      authorRole: replyAsAdmin && isAdminLoggedIn ? 'admin' : (currentUser.status === 'undergraduate' ? 'undergraduate' : 'aspirant'),
      isAdminReply: replyAsAdmin && isAdminLoggedIn,
      content: replyText.trim(),
      isVerifiedStudent: true,
    });

    setReplyText('');
    setActiveReplyCommentId(null);
    setShowMentionDropdown(false);
    showToast(`Replied to ${parentComment.authorName}!`);
  };

  // Format comment text to highlight @mentions nicely
  const renderCommentContent = (content: string) => {
    // Regex matching @Name
    const parts = content.split(/(@[a-zA-Z0-9_.'’\s-]+(?=[,\s!?]|$|\n))/g);

    return parts.map((part, index) => {
      if (part.startsWith('@')) {
        return (
          <span
            key={index}
            className="font-bold text-blue-600 bg-blue-50/90 hover:bg-blue-100 px-1.5 py-0.5 rounded-md border border-blue-200/60 inline-flex items-center gap-0.5 transition-colors cursor-pointer"
            title={`Mentioned: ${part}`}
          >
            <AtSign className="w-3 h-3 text-blue-500" />
            <span>{part.slice(1)}</span>
          </span>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  return (
    <section
      id="comments-section"
      className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-xs space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-blue-600" />
          <h3 className="text-xl font-bold text-slate-900 font-heading">
            Student Community Discussion ({articleComments.length})
          </h3>
        </div>
        <span className="text-xs text-slate-500 font-semibold hidden sm:inline">
          Verified Admission Forum
        </span>
      </div>

      {/* Main Comment Form */}
      <form
        onSubmit={handleCommentSubmit}
        className="bg-slate-50/80 p-5 rounded-2xl border border-slate-200/90 space-y-3 relative"
      >
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <span>Join the Discussion / Ask a Question</span>
            <span className="text-[10px] text-blue-600 lowercase bg-blue-50 px-2 py-0.5 rounded-full font-semibold">
              Type @ to tag students or admin
            </span>
          </h4>

          {/* Admin toggle if logged in */}
          {isAdminLoggedIn && (
            <label className="flex items-center gap-1.5 cursor-pointer text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
              <Crown className="w-3.5 h-3.5 text-amber-600" />
              <input
                type="checkbox"
                checked={isPostingAsAdmin}
                onChange={(e) => setIsPostingAsAdmin(e.target.checked)}
                className="rounded text-amber-600 focus:ring-amber-500"
              />
              <span>Post as Official Admin Desk</span>
            </label>
          )}
        </div>

        {/* User Identity inputs if not signed up or wanting custom name */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="relative">
            <input
              type="text"
              required
              placeholder="Your Name *"
              value={isPostingAsAdmin ? ADMIN_DESK_PROFILE.fullName : commentName}
              disabled={isPostingAsAdmin}
              onChange={(e) => setCommentName(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
            />
          </div>
          <div className="relative">
            <input
              type="email"
              required
              placeholder="Your Email (Private) *"
              value={isPostingAsAdmin ? ADMIN_DESK_PROFILE.email : commentEmail}
              disabled={isPostingAsAdmin}
              onChange={(e) => setCommentEmail(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Text Area with @ Mention Trigger */}
        <div className="relative">
          <textarea
            ref={mainTextareaRef}
            rows={3}
            required
            placeholder="Type your comment, tip, or question... (e.g. '@David Adeleke how did you upload your O\'Level?')"
            value={commentText}
            onChange={(e) => handleTextChange(e.target.value, 'main', mainTextareaRef.current)}
            className="w-full px-3 py-2.5 text-xs bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 leading-relaxed font-normal"
          />

          {/* Autocomplete Dropdown for @ Mentions */}
          {showMentionDropdown && mentionTargetInput === 'main' && (
            <div className="absolute left-0 bottom-full mb-1 w-72 sm:w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 z-50 animate-in fade-in zoom-in-95 max-h-56 overflow-y-auto">
              <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 border-b border-slate-100 flex items-center justify-between">
                <span>Tag Someone (@)</span>
                <span className="text-blue-600 font-bold">Select to mention</span>
              </div>
              <div className="py-1 divide-y divide-slate-50">
                {filteredMentionCandidates.length === 0 ? (
                  <div className="px-3 py-3 text-center text-xs text-slate-400">
                    No matching candidate found for &quot;@{mentionQuery}&quot;
                  </div>
                ) : (
                  filteredMentionCandidates.map((candidate) => (
                    <button
                      key={candidate.id}
                      type="button"
                      onClick={() => handleSelectMention(candidate)}
                      className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-blue-50 transition-colors flex items-center gap-2.5"
                    >
                      <img
                        src={candidate.avatar}
                        alt={candidate.fullName}
                        className="w-7 h-7 rounded-full object-cover border border-slate-200 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-900 truncate">
                            {candidate.fullName}
                          </span>
                          {candidate.id === 'admin' ? (
                            <span className="text-[9px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.2 rounded-sm shrink-0">
                              Admin
                            </span>
                          ) : candidate.status === 'undergraduate' ? (
                            <span className="text-[9px] bg-indigo-100 text-indigo-800 font-bold px-1.5 py-0.2 rounded-sm shrink-0">
                              Student
                            </span>
                          ) : (
                            <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded-sm shrink-0">
                              Aspirant
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-500 truncate">
                          {candidate.targetInstitution || candidate.institution || candidate.targetCourse || 'Candidate'}
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Form Footer Action */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-2 text-[11px] text-slate-500">
            <span className="flex items-center gap-1 text-slate-400">
              <AtSign className="w-3.5 h-3.5 text-blue-500" />
              <span>Tag anyone with @</span>
            </span>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm flex items-center gap-1.5"
          >
            <span>Post Comment</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>

      {/* Comment List */}
      <div className="space-y-4 pt-2">
        {rootComments.length === 0 ? (
          <div className="text-center py-8 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200 space-y-2">
            <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto">
              <MessageSquare className="w-5 h-5" />
            </div>
            <p className="text-xs font-bold text-slate-700">No comments yet</p>
            <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
              Be the first candidate to share an insight, ask a question, or start a discussion!
            </p>
          </div>
        ) : (
          rootComments.map((comment) => {
            const replies = articleComments.filter((c) => c.parentId === comment.id);
            const isLiked = isCommentLiked(comment.id);

            return (
              <div
                key={comment.id}
                id={`comment-${comment.id}`}
                className={`p-4 sm:p-5 rounded-2xl border transition-all space-y-3 ${
                  comment.isAdminReply
                    ? 'bg-amber-50/40 border-amber-200/80 shadow-xs'
                    : 'bg-slate-50/80 border-slate-200/90'
                }`}
              >
                {/* Comment Author Header */}
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={
                        comment.authorAvatar ||
                        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'
                      }
                      alt={comment.authorName}
                      className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
                    />
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-slate-900 text-xs sm:text-sm">
                          {comment.authorName}
                        </span>

                        {comment.isAdminReply ? (
                          <span className="inline-flex items-center gap-0.5 text-[10px] bg-amber-100 text-amber-900 font-extrabold px-2 py-0.5 rounded-md border border-amber-300/60">
                            <Crown className="w-3 h-3 text-amber-700" />
                            Official Admin Desk
                          </span>
                        ) : comment.authorRole === 'undergraduate' ? (
                          <span className="inline-flex items-center gap-0.5 text-[10px] bg-indigo-100 text-indigo-800 font-bold px-2 py-0.5 rounded-full">
                            <CheckCircle className="w-3 h-3" />
                            Student
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-0.5 text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                            <Sparkles className="w-3 h-3" />
                            Aspirant
                          </span>
                        )}
                      </div>
                      <span className="text-slate-400 text-[10px] flex items-center gap-1 mt-0.5">
                        <Clock className="w-2.5 h-2.5" />
                        {new Date(comment.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Comment Body */}
                <div className="text-xs sm:text-sm text-slate-700 leading-relaxed pl-1 sm:pl-10">
                  {renderCommentContent(comment.content)}
                </div>

                {/* Comment Actions (Like & Reply) */}
                <div className="flex items-center gap-4 pl-1 sm:pl-10 text-xs text-slate-500 pt-1">
                  {/* Like Button */}
                  <button
                    onClick={() => toggleCommentLike(comment.id)}
                    className={`flex items-center gap-1.5 font-bold transition-all px-2.5 py-1 rounded-lg ${
                      isLiked
                        ? 'text-rose-600 bg-rose-50 border border-rose-200'
                        : 'text-slate-600 hover:text-rose-600 hover:bg-slate-100'
                    }`}
                    title="Like this comment"
                  >
                    <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-rose-600 text-rose-600' : ''}`} />
                    <span>{comment.likesCount} {comment.likesCount === 1 ? 'Like' : 'Likes'}</span>
                  </button>

                  {/* Reply Button */}
                  <button
                    onClick={() => initiateReply(comment.id, comment.authorName)}
                    className={`flex items-center gap-1 font-bold px-2.5 py-1 rounded-lg transition-colors ${
                      activeReplyCommentId === comment.id
                        ? 'text-blue-600 bg-blue-50'
                        : 'text-slate-600 hover:text-blue-600 hover:bg-slate-100'
                    }`}
                  >
                    <CornerDownRight className="w-3.5 h-3.5" />
                    <span>Reply</span>
                  </button>

                  {replies.length > 0 && (
                    <span className="text-[11px] text-slate-400 font-semibold ml-auto">
                      {replies.length} {replies.length === 1 ? 'reply' : 'replies'}
                    </span>
                  )}
                </div>

                {/* In-Line Reply Composer */}
                {activeReplyCommentId === comment.id && (
                  <div className="pl-2 sm:pl-10 pt-2 animate-in fade-in duration-200">
                    <div className="p-4 bg-white rounded-2xl border border-blue-200 shadow-sm space-y-2.5 relative">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-600 font-bold flex items-center gap-1">
                          <CornerDownRight className="w-3 h-3 text-blue-600" />
                          <span>Replying to {comment.authorName}</span>
                        </span>

                        {isAdminLoggedIn && (
                          <label className="flex items-center gap-1.5 cursor-pointer text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                            <Crown className="w-3 h-3 text-amber-600" />
                            <input
                              type="checkbox"
                              checked={replyAsAdmin}
                              onChange={(e) => setReplyAsAdmin(e.target.checked)}
                              className="rounded text-amber-600"
                            />
                            <span>Admin Reply</span>
                          </label>
                        )}
                      </div>

                      <div className="relative">
                        <textarea
                          ref={replyTextareaRef}
                          rows={2}
                          placeholder={`Write a reply to @${comment.authorName}...`}
                          value={replyText}
                          onChange={(e) =>
                            handleTextChange(e.target.value, 'reply', replyTextareaRef.current)
                          }
                          className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium leading-relaxed"
                        />

                        {/* Autocomplete for @ in reply */}
                        {showMentionDropdown && mentionTargetInput === 'reply' && (
                          <div className="absolute left-0 bottom-full mb-1 w-72 sm:w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 z-50 animate-in fade-in zoom-in-95 max-h-52 overflow-y-auto">
                            <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                              Tag Someone (@)
                            </div>
                            <div className="py-1 divide-y divide-slate-50">
                              {filteredMentionCandidates.map((candidate) => (
                                <button
                                  key={candidate.id}
                                  type="button"
                                  onClick={() => handleSelectMention(candidate)}
                                  className="w-full text-left px-2.5 py-1.5 rounded-xl hover:bg-blue-50 transition-colors flex items-center gap-2.5"
                                >
                                  <img
                                    src={candidate.avatar}
                                    alt={candidate.fullName}
                                    className="w-6 h-6 rounded-full object-cover border border-slate-200"
                                  />
                                  <div className="min-w-0 flex-1">
                                    <span className="text-xs font-bold text-slate-900 truncate block">
                                      {candidate.fullName}
                                    </span>
                                  </div>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveReplyCommentId(null);
                            setReplyText('');
                          }}
                          className="px-3 py-1.5 text-xs text-slate-500 hover:text-slate-800 font-semibold"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReplySubmit(comment)}
                          className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1"
                        >
                          <span>Send Reply</span>
                          <Send className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Nested Replies List */}
                {replies.length > 0 && (
                  <div className="pl-3 sm:pl-8 pt-2 space-y-2.5 border-l-2 border-slate-200/80 ml-2 sm:ml-5">
                    {replies.map((reply) => {
                      const replyLiked = isCommentLiked(reply.id);

                      return (
                        <div
                          key={reply.id}
                          id={`comment-${reply.id}`}
                          className={`p-3 sm:p-4 rounded-xl border transition-all space-y-2 ${
                            reply.isAdminReply
                              ? 'bg-amber-50/60 border-amber-300/80 shadow-xs'
                              : 'bg-white border-slate-200/80'
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                              <img
                                src={
                                  reply.authorAvatar ||
                                  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
                                }
                                alt={reply.authorName}
                                className="w-6 h-6 rounded-full object-cover border border-slate-200"
                              />
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-bold text-slate-900 text-xs">
                                  {reply.authorName}
                                </span>
                                {reply.isAdminReply ? (
                                  <span className="inline-flex items-center gap-0.5 text-[9px] bg-amber-100 text-amber-900 font-extrabold px-1.5 py-0.2 rounded-sm border border-amber-300">
                                    <Crown className="w-2.5 h-2.5 text-amber-700" />
                                    Admin Desk
                                  </span>
                                ) : reply.authorRole === 'undergraduate' ? (
                                  <span className="inline-flex items-center gap-0.5 text-[9px] bg-indigo-100 text-indigo-800 font-bold px-1.5 py-0.2 rounded-sm">
                                    Student
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-0.5 text-[9px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded-sm">
                                    Aspirant
                                  </span>
                                )}
                              </div>
                            </div>
                            <span className="text-slate-400 text-[10px]">
                              {new Date(reply.createdAt).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                              })}
                            </span>
                          </div>

                          <div className="text-xs text-slate-700 leading-relaxed pl-8">
                            {renderCommentContent(reply.content)}
                          </div>

                          {/* Reply Actions (Like & Sub-Reply) */}
                          <div className="flex items-center gap-3 pl-8 text-xs text-slate-500 pt-0.5">
                            <button
                              onClick={() => toggleCommentLike(reply.id)}
                              className={`flex items-center gap-1 text-[11px] font-semibold transition-colors ${
                                replyLiked
                                  ? 'text-rose-600 font-bold'
                                  : 'text-slate-500 hover:text-rose-600'
                              }`}
                            >
                              <Heart
                                className={`w-3 h-3 ${replyLiked ? 'fill-rose-600 text-rose-600' : ''}`}
                              />
                              <span>{reply.likesCount}</span>
                            </button>

                            <button
                              onClick={() => initiateReply(comment.id, reply.authorName)}
                              className="text-[11px] text-slate-500 hover:text-blue-600 font-semibold flex items-center gap-0.5"
                            >
                              <CornerDownRight className="w-3 h-3" />
                              <span>Reply</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};
