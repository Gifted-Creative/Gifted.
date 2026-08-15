import React, { useState, useEffect } from 'react';
import {
  Shield,
  Users,
  FileText,
  AlertTriangle,
  Check,
  X,
  Trash2,
  Lock,
  Sparkles,
  BarChart,
  RefreshCw,
} from 'lucide-react';
import { User, Report } from '../../types';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

export const AdminDashboardView: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'reports'>('overview');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const statsRes = await api.getAdminStats();
      setStats(statsRes.stats);

      const usersRes = await api.getAdminUsers();
      setUsers(usersRes.users);

      const reportsRes = await api.getAdminReports();
      setReports(reportsRes.reports);
    } catch {}
    finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleResolveReport = async (reportId: string, action: 'keep' | 'delete_target' | 'ban_user') => {
    try {
      await api.resolveReport(reportId, action);
      setReports((prev) => prev.map((r) => (r.id === reportId ? { ...r, status: 'resolved' } : r)));
      loadData();
    } catch {}
  };

  const handleToggleAdmin = async (targetUserId: string, makeAdmin: boolean) => {
    try {
      await api.toggleAdminRole(targetUserId, makeAdmin);
      setUsers((prev) =>
        prev.map((u) => (u.id === targetUserId ? { ...u, isAdmin: makeAdmin } : u))
      );
    } catch {}
  };

  if (!user?.isAdmin) {
    return (
      <div className="w-full max-w-2xl mx-auto p-8 text-center bg-slate-900 border border-slate-800 rounded-2xl">
        <Shield className="w-10 h-10 text-rose-500 mx-auto mb-2" />
        <h2 className="text-sm font-bold text-white">Access Denied</h2>
        <p className="text-xs text-slate-400 mt-1">Admin dashboard requires administrator credentials.</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-4 pb-20">
      {/* Admin Header */}
      <div className="bg-slate-900/90 backdrop-blur-md border border-amber-500/30 rounded-2xl p-5 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white">GIFTED Platform Administration</h1>
            <p className="text-xs text-amber-300/80">Real-time telemetry, moderation & user governance</p>
          </div>
        </div>

        <button
          onClick={loadData}
          className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
          title="Refresh telemetry"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 bg-slate-900/80 border border-slate-800 rounded-2xl p-1.5">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-xl text-xs font-bold uppercase transition-all ${
            activeTab === 'overview' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          Overview & Metrics
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 rounded-xl text-xs font-bold uppercase transition-all ${
            activeTab === 'users' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          Users Management ({users.length})
        </button>
        <button
          onClick={() => setActiveTab('reports')}
          className={`px-4 py-2 rounded-xl text-xs font-bold uppercase transition-all ${
            activeTab === 'reports' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          Content Reports ({reports.filter((r) => r.status === 'pending').length})
        </button>
      </div>

      {/* ================= TAB 1: OVERVIEW METRICS ================= */}
      {activeTab === 'overview' && stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col gap-1">
            <span className="text-[11px] text-slate-400 uppercase font-semibold">Total Accounts</span>
            <p className="text-2xl font-black text-white">{stats.totalUsers}</p>
            <span className="text-[10px] text-emerald-400">● 100% active</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col gap-1">
            <span className="text-[11px] text-slate-400 uppercase font-semibold">Total Posts</span>
            <p className="text-2xl font-black text-blue-400">{stats.totalPosts}</p>
            <span className="text-[10px] text-slate-400">Streamed real-time</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col gap-1">
            <span className="text-[11px] text-slate-400 uppercase font-semibold">Total Comments</span>
            <p className="text-2xl font-black text-indigo-400">{stats.totalComments}</p>
            <span className="text-[10px] text-slate-400">Across all threads</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col gap-1">
            <span className="text-[11px] text-slate-400 uppercase font-semibold">Active Reports</span>
            <p className="text-2xl font-black text-rose-400">{stats.activeReports}</p>
            <span className="text-[10px] text-amber-400">Pending review</span>
          </div>
        </div>
      )}

      {/* ================= TAB 2: USERS MANAGEMENT ================= */}
      {activeTab === 'users' && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 font-bold uppercase text-[10px] border-b border-slate-800">
                <tr>
                  <th className="p-3.5">User</th>
                  <th className="p-3.5">Email</th>
                  <th className="p-3.5">Role</th>
                  <th className="p-3.5">Followers</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-800/40">
                    <td className="p-3.5 flex items-center gap-2.5">
                      <img
                        src={u.avatar}
                        alt={u.name}
                        className="w-8 h-8 rounded-full object-cover border border-slate-700"
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <p className="font-bold text-white leading-tight">{u.name}</p>
                        <p className="text-[10px] text-slate-400">@{u.username}</p>
                      </div>
                    </td>
                    <td className="p-3.5 font-mono text-[11px]">{u.email}</td>
                    <td className="p-3.5">
                      {u.isAdmin ? (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-semibold border border-amber-500/30 text-[10px]">
                          Admin
                        </span>
                      ) : (
                        <span className="text-slate-400">Member</span>
                      )}
                    </td>
                    <td className="p-3.5 font-medium">{u.followersCount}</td>
                    <td className="p-3.5 text-right">
                      {u.id !== user.id && (
                        <button
                          onClick={() => handleToggleAdmin(u.id, !u.isAdmin)}
                          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200"
                        >
                          {u.isAdmin ? 'Revoke Admin' : 'Make Admin'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= TAB 3: REPORTS ================= */}
      {activeTab === 'reports' && (
        <div className="flex flex-col gap-3">
          {reports.length === 0 ? (
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 text-center text-slate-400 text-xs">
              No reports reported by users. The GIFTED feed is clean!
            </div>
          ) : (
            reports.map((r) => (
              <div
                key={r.id}
                className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-rose-400 uppercase">
                      {r.targetType} Report: {r.reason}
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full ${
                        r.status === 'resolved'
                          ? 'bg-emerald-950/60 text-emerald-300'
                          : 'bg-amber-950/60 text-amber-300'
                      }`}
                    >
                      {r.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1">{r.details || 'No additional note'}</p>
                </div>

                {r.status === 'pending' && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleResolveReport(r.id, 'keep')}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-300"
                    >
                      Dismiss (Keep)
                    </button>
                    <button
                      onClick={() => handleResolveReport(r.id, 'delete_target')}
                      className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs text-white font-semibold"
                    >
                      Delete Content
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
