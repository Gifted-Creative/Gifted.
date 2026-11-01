import React, { useState, useMemo } from 'react';
import { useAdmin } from '../context/AdminContext';
import { useToast } from '../context/ToastContext';
import { PageRoute } from '../types';
import { AdminLogin } from '../components/admin/AdminLogin';
import { AdminArticlesTable } from '../components/admin/AdminArticlesTable';
import { AdminStatsTab } from '../components/admin/AdminStatsTab';
import { AdminServicesTab } from '../components/admin/AdminServicesTab';
import { AdminStudentsTab } from '../components/admin/AdminStudentsTab';
import { AdminMessagesTab } from '../components/admin/AdminMessagesTab';
import { AdminNotificationsTab } from '../components/admin/AdminNotificationsTab';
import { AdminOrdersTab } from '../components/admin/AdminOrdersTab';
import { AdminQuestionsTab } from '../components/admin/AdminQuestionsTab';
import { AdminCommentsTab } from '../components/admin/AdminCommentsTab';
import { AdminCategoriesTab } from '../components/admin/AdminCategoriesTab';
import { AdminSubscribersTab } from '../components/admin/AdminSubscribersTab';
import { AdminAnalyticsTab } from '../components/admin/AdminAnalyticsTab';
import { AdminSettingsTab } from '../components/admin/AdminSettingsTab';
import { 
  FileText, 
  ShoppingBag, 
  HelpCircle, 
  MessageSquare, 
  FolderTree, 
  Users, 
  BarChart3, 
  Settings, 
  LogOut, 
  ExternalLink,
  Sparkles,
  Radio,
  UserCheck,
  ArrowRight
} from 'lucide-react';

interface AdminDashboardPageProps {
  onNavigate: (page: PageRoute, params?: Record<string, string>) => void;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({ onNavigate }) => {
  const { 
    isAdminLoggedIn, 
    logoutAdmin, 
    orders, 
    questions, 
    comments, 
    students,
    getAdminUnreadMessagesCount
  } = useAdmin();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<
    'articles' | 'stats' | 'services' | 'students' | 'messages' | 'orders' | 'questions' | 'comments' | 'notifications' | 'categories' | 'subscribers' | 'analytics' | 'settings'
  >('articles');
  const [targetMessageStudentId, setTargetMessageStudentId] = useState<string | null>(null);

  const handleOpenStudentMessages = (studentId: string) => {
    setTargetMessageStudentId(studentId);
    setActiveTab('messages');
  };

  const pendingOrdersCount = useMemo(() => orders.filter((o) => o.status === 'pending').length, [orders]);
  const pendingQuestionsCount = useMemo(() => questions.filter((q) => q.status === 'pending').length, [questions]);
  const unreadMessagesCount = getAdminUnreadMessagesCount ? getAdminUnreadMessagesCount() : 0;

  if (!isAdminLoggedIn) {
    return <AdminLogin onSuccess={() => setActiveTab('articles')} />;
  }

  const handleLogout = () => {
    logoutAdmin();
    showToast('Logged out of admin console.');
  };

  return (
    <div id="admin-dashboard-root" className="min-h-screen bg-slate-100/70 pb-20">
      {/* Admin Top Appbar */}
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-black text-white text-sm">
              G
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-white font-heading">
                Gifted Editorial Control Desk
              </h1>
              <span className="text-[10px] text-emerald-400 font-semibold block">
                ● Master Admin Active
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate('home')}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer touch-manipulation active:scale-95"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">View Public Blog</span>
            </button>

            <button
              onClick={handleLogout}
              className="px-3 py-1.5 bg-rose-900/30 hover:bg-rose-900/50 text-rose-300 border border-rose-800/40 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer touch-manipulation active:scale-95"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Admin Overview Quick Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {/* New Users Card - Clickable */}
          <button
            type="button"
            id="admin-stat-new-users"
            data-testid="stat-new-users"
            onClick={() => setActiveTab('students')}
            className={`group text-left p-4 sm:p-5 rounded-2xl sm:rounded-3xl border transition-all cursor-pointer touch-manipulation active:scale-[0.98] ${
              activeTab === 'students'
                ? 'bg-blue-50/80 border-blue-400 ring-2 ring-blue-500/20 shadow-sm'
                : 'bg-white border-slate-200 hover:border-blue-400 shadow-xs hover:shadow-md'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 group-hover:text-blue-600 transition-colors">
                New Users
              </span>
              <span className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white flex items-center justify-center transition-all shadow-xs">
                <UserCheck className="w-4 h-4" />
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-black text-slate-900 font-heading">
                {students.length}
              </span>
              <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                Registered
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1 group-hover:text-blue-600 font-medium transition-colors">
              <span>View &amp; inspect registered students</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </p>
          </button>

          {/* Service Orders Card - Clickable */}
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`group text-left p-4 sm:p-5 rounded-2xl sm:rounded-3xl border transition-all cursor-pointer touch-manipulation active:scale-[0.98] ${
              activeTab === 'orders'
                ? 'bg-amber-50/80 border-amber-400 ring-2 ring-amber-500/20 shadow-sm'
                : 'bg-white border-slate-200 hover:border-amber-400 shadow-xs hover:shadow-md'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 group-hover:text-amber-600 transition-colors">
                Service Orders
              </span>
              <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 group-hover:bg-amber-500 group-hover:text-white flex items-center justify-center transition-all shadow-xs">
                <ShoppingBag className="w-4 h-4" />
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-black text-slate-900 font-heading">
                {orders.length}
              </span>
              {pendingOrdersCount > 0 ? (
                <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200 animate-pulse">
                  {pendingOrdersCount} pending
                </span>
              ) : (
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                  Up to date
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1 group-hover:text-amber-600 font-medium transition-colors">
              <span>Track &amp; update order statuses</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </p>
          </button>

          {/* Student Inquiries Card - Clickable */}
          <button
            type="button"
            onClick={() => setActiveTab('questions')}
            className={`group text-left p-4 sm:p-5 rounded-2xl sm:rounded-3xl border transition-all cursor-pointer touch-manipulation active:scale-[0.98] ${
              activeTab === 'questions'
                ? 'bg-purple-50/80 border-purple-400 ring-2 ring-purple-500/20 shadow-sm'
                : 'bg-white border-slate-200 hover:border-purple-400 shadow-xs hover:shadow-md'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 group-hover:text-purple-600 transition-colors">
                Inquiries
              </span>
              <span className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 group-hover:bg-purple-600 group-hover:text-white flex items-center justify-center transition-all shadow-xs">
                <HelpCircle className="w-4 h-4" />
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-black text-slate-900 font-heading">
                {questions.length}
              </span>
              {pendingQuestionsCount > 0 ? (
                <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200">
                  {pendingQuestionsCount} unread
                </span>
              ) : (
                <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
                  All answered
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1 group-hover:text-purple-600 font-medium transition-colors">
              <span>Candidate questions &amp; answers</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </p>
          </button>

          {/* Student Messages Card - Clickable */}
          <button
            type="button"
            onClick={() => setActiveTab('messages')}
            className={`group text-left p-4 sm:p-5 rounded-2xl sm:rounded-3xl border transition-all cursor-pointer touch-manipulation active:scale-[0.98] ${
              activeTab === 'messages'
                ? 'bg-emerald-50/80 border-emerald-400 ring-2 ring-emerald-500/20 shadow-sm'
                : 'bg-white border-slate-200 hover:border-emerald-400 shadow-xs hover:shadow-md'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 group-hover:text-emerald-600 transition-colors">
                Student Messages
              </span>
              <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white flex items-center justify-center transition-all shadow-xs">
                <MessageSquare className="w-4 h-4" />
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-black text-slate-900 font-heading">
                {unreadMessagesCount}
              </span>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                {unreadMessagesCount > 0 ? 'Unread messages' : 'Inbox clear'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1 group-hover:text-emerald-600 font-medium transition-colors">
              <span>Direct student consultations</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </p>
          </button>
        </div>

        {/* Navigation Tabs Bar */}
        <div className="flex items-center gap-1 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-xs overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('articles')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer touch-manipulation active:scale-95 ${
              activeTab === 'articles'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Articles</span>
          </button>

          <button
            onClick={() => setActiveTab('stats')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer touch-manipulation active:scale-95 ${
              activeTab === 'stats'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Truthful Stats</span>
          </button>

          <button
            onClick={() => setActiveTab('services')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer touch-manipulation active:scale-95 ${
              activeTab === 'services'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Services Desk</span>
          </button>

          <button
            onClick={() => setActiveTab('students')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer touch-manipulation active:scale-95 ${
              activeTab === 'students'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <UserCheck className="w-4 h-4 text-indigo-400" />
            <span>Students ({students.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('messages')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer touch-manipulation active:scale-95 ${
              activeTab === 'messages'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <MessageSquare className="w-4 h-4 text-emerald-500" />
            <span>Messages</span>
            {unreadMessagesCount > 0 && (
              <span className="px-2 py-0.5 text-[10px] bg-rose-500 text-white font-black rounded-full shadow-xs animate-pulse">
                {unreadMessagesCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer touch-manipulation active:scale-95 ${
              activeTab === 'orders'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Service Orders</span>
            {pendingOrdersCount > 0 && (
              <span className="px-1.5 py-0.2 text-[10px] bg-amber-500 text-white font-black rounded-full">
                {pendingOrdersCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('questions')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer touch-manipulation active:scale-95 ${
              activeTab === 'questions'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            <span>Student Q&amp;A</span>
            {pendingQuestionsCount > 0 && (
              <span className="px-1.5 py-0.2 text-[10px] bg-purple-500 text-white font-black rounded-full">
                {pendingQuestionsCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('notifications')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer touch-manipulation active:scale-95 ${
              activeTab === 'notifications'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Radio className="w-4 h-4" />
            <span>Push Broadcast</span>
          </button>

          <button
            onClick={() => setActiveTab('comments')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer touch-manipulation active:scale-95 ${
              activeTab === 'comments'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Comments ({comments.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('categories')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer touch-manipulation active:scale-95 ${
              activeTab === 'categories'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <FolderTree className="w-4 h-4" />
            <span>Categories</span>
          </button>

          <button
            onClick={() => setActiveTab('subscribers')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer touch-manipulation active:scale-95 ${
              activeTab === 'subscribers'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Subscribers</span>
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer touch-manipulation active:scale-95 ${
              activeTab === 'analytics'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Analytics</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer touch-manipulation active:scale-95 ${
              activeTab === 'settings'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Settings</span>
          </button>
        </div>

        {/* Tab Content Panels */}
        <div className="pt-2">
          {activeTab === 'articles' && <AdminArticlesTable />}
          {activeTab === 'stats' && <AdminStatsTab />}
          {activeTab === 'services' && <AdminServicesTab />}
          {activeTab === 'students' && (
            <AdminStudentsTab
              onMessageStudent={handleOpenStudentMessages}
            />
          )}
          {activeTab === 'messages' && (
            <AdminMessagesTab
              initialStudentId={targetMessageStudentId}
              onStudentSelect={(id) => setTargetMessageStudentId(id)}
            />
          )}
          {activeTab === 'orders' && <AdminOrdersTab />}
          {activeTab === 'questions' && <AdminQuestionsTab />}
          {activeTab === 'notifications' && <AdminNotificationsTab />}
          {activeTab === 'comments' && <AdminCommentsTab />}
          {activeTab === 'categories' && <AdminCategoriesTab />}
          {activeTab === 'subscribers' && <AdminSubscribersTab />}
          {activeTab === 'analytics' && (
            <AdminAnalyticsTab
              onNavigateToStudents={() => setActiveTab('students')}
            />
          )}
          {activeTab === 'settings' && <AdminSettingsTab />}
        </div>
      </div>
    </div>
  );
};
