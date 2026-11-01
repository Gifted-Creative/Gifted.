import React from 'react';
import { useAdmin } from '../../context/AdminContext';
import { 
  TrendingUp, 
  Eye, 
  Users, 
  ShoppingBag, 
  HelpCircle, 
  BookOpen, 
  ThumbsUp,
  Flame,
  Award
} from 'lucide-react';

export interface AdminAnalyticsTabProps {
  onNavigateToStudents?: () => void;
}

export const AdminAnalyticsTab: React.FC<AdminAnalyticsTabProps> = ({ onNavigateToStudents }) => {
  const { articles, orders, questions, subscribers, categories, students } = useAdmin();

  const totalViews = articles.reduce((sum, a) => sum + (a.viewsCount || 0), 0);
  const totalLikes = articles.reduce((sum, a) => sum + (a.likesCount || 0), 0);
  const totalOrdersAmount = orders
    .filter((o) => o.status === 'completed')
    .reduce((sum, o) => sum + (o.amount || 0), 0);

  const topViewedArticles = [...articles].sort((a, b) => b.viewsCount - a.viewsCount).slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Top Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {/* New Users Card */}
        <button
          type="button"
          onClick={() => onNavigateToStudents?.()}
          className="text-left bg-white p-5 rounded-3xl border border-slate-200 hover:border-blue-400 shadow-xs hover:shadow-md transition-all cursor-pointer space-y-2 group"
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 group-hover:text-blue-600 transition-colors">
              New Users
            </span>
            <Users className="w-4 h-4 text-blue-500 group-hover:scale-110 transition-transform" />
          </div>
          <p className="text-2xl sm:text-3xl font-black text-slate-900 font-heading">
            {students.length.toLocaleString()}
          </p>
          <p className="text-[11px] text-blue-600 font-bold flex items-center justify-between">
            <span>Registered profiles</span>
            <span className="text-[10px] text-slate-400 group-hover:text-blue-600 font-semibold">View →</span>
          </p>
        </button>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">Total Readership</span>
            <Eye className="w-4 h-4 text-blue-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-black text-slate-900 font-heading">
            {totalViews.toLocaleString()}
          </p>
          <p className="text-[11px] text-emerald-600 font-bold">+18.4% this admission cycle</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">Subscribers</span>
            <Users className="w-4 h-4 text-purple-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-black text-slate-900 font-heading">
            {subscribers.length.toLocaleString()}
          </p>
          <p className="text-[11px] text-purple-600 font-bold">Active candidate emails</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">Total Inquiries</span>
            <HelpCircle className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-black text-slate-900 font-heading">
            {questions.length.toLocaleString()}
          </p>
          <p className="text-[11px] text-amber-600 font-bold">
            {questions.filter((q) => q.status === 'answered').length} answered by consultants
          </p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">Completed Orders</span>
            <ShoppingBag className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-black text-slate-900 font-heading">
            ₦{totalOrdersAmount.toLocaleString()}
          </p>
          <p className="text-[11px] text-emerald-600 font-bold">
            {orders.filter((o) => o.status === 'completed').length} fulfilled bookings
          </p>
        </div>
      </div>

      {/* Top Performing Articles Breakdown */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-rose-500" />
            <h3 className="font-extrabold text-slate-900 text-base font-heading">
              Top Ranked Educational Articles
            </h3>
          </div>
          <span className="text-xs text-slate-400">Sorted by live candidate traffic</span>
        </div>

        <div className="divide-y divide-slate-100">
          {topViewedArticles.map((art, idx) => (
            <div key={art.id} className="py-3.5 flex items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-700 font-bold flex items-center justify-center text-xs">
                  {idx + 1}
                </span>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm line-clamp-1">{art.title}</h4>
                  <span className="text-[11px] text-slate-500">
                    Category: {art.category} • by {art.author.name}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0 text-right">
                <div>
                  <span className="font-bold text-slate-900">{art.viewsCount}</span>
                  <span className="text-slate-400 block text-[10px]">views</span>
                </div>
                <div>
                  <span className="font-bold text-slate-900">{art.likesCount}</span>
                  <span className="text-slate-400 block text-[10px]">likes</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
