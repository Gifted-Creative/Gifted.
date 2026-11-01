import React from 'react';
import { useAdmin } from '../../context/AdminContext';
import { useToast } from '../../context/ToastContext';
import { MessageSquare, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';

export const AdminCommentsTab: React.FC = () => {
  const { comments, deleteComment, articles } = useAdmin();
  const { showToast } = useToast();

  const handleDelete = (id: string) => {
    if (window.confirm('Delete this comment permanently?')) {
      deleteComment(id);
      showToast('Comment deleted.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
        <h3 className="font-bold text-slate-800 text-sm font-heading">
          All Student Comments &amp; Feedback ({comments.length})
        </h3>
      </div>

      <div className="space-y-3">
        {comments.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-3xl border border-slate-200 text-slate-400 text-xs">
            No student comments posted yet.
          </div>
        ) : (
          comments.map((comment) => {
            const article = articles.find((a) => a.id === comment.articleId);

            return (
              <div
                key={comment.id}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-start justify-between gap-4 text-xs"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{comment.authorName}</span>
                    <span className="text-slate-400">({comment.authorEmail})</span>
                    <span className="text-slate-400">• {new Date(comment.createdAt).toLocaleDateString()}</span>
                  </div>

                  <p className="text-slate-700 leading-relaxed pt-1">{comment.content}</p>

                  {article && (
                    <p className="text-[11px] text-blue-600 font-semibold pt-1">
                      On article: &ldquo;{article.title}&rdquo;
                    </p>
                  )}
                </div>

                <button
                  onClick={() => handleDelete(comment.id)}
                  className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors shrink-0"
                  title="Delete Comment"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
