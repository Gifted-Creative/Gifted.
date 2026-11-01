import React, { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { useToast } from '../../context/ToastContext';
import { 
  BellRing, 
  Send, 
  Trash2, 
  CheckCircle, 
  AlertTriangle, 
  Radio, 
  Sparkles, 
  Users 
} from 'lucide-react';

export const AdminNotificationsTab: React.FC = () => {
  const { notifications, broadcastNotification, deleteNotification, subscribers } = useAdmin();
  const { showToast } = useToast();

  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState<'info' | 'breaking' | 'service' | 'scholarship'>('breaking');
  const [actionUrl, setActionUrl] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    broadcastNotification({
      title,
      message,
      type,
      actionUrl: actionUrl.trim() || undefined,
    });

    showToast(`Broadcast notification dispatched to subscribers!`);
    setTitle('');
    setMessage('');
    setActionUrl('');
  };

  return (
    <div id="admin-notifications-manager" className="space-y-6">
      {/* Broadcast Form */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-purple-50 text-purple-700 border border-purple-100 mb-1">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            <span>Real-Time Push Broadcast</span>
          </div>
          <h2 className="text-xl font-black text-slate-900 font-heading">
            Send Live Push / Browser Notification
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Broadcast breaking admission alerts, screening dates, or scholarship deadlines directly to all {subscribers.length} registered subscribers.
          </p>
        </div>

        <form onSubmit={handleSend} className="space-y-4 max-w-2xl text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Notification Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. UNILORIN 2026/2027 Post-UTME Screening Form Out!"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Message Body *</label>
            <textarea
              rows={2}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Online registration commences Monday. Check cut-off marks and step-by-step application guidelines now."
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Alert Category</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as any)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
              >
                <option value="breaking">🔴 Breaking Admission Alert</option>
                <option value="scholarship">🎓 Scholarship Callout</option>
                <option value="service">💼 Portal &amp; Service Update</option>
                <option value="info">ℹ General Academic News</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Destination URL / Route (Optional)</label>
              <input
                type="text"
                value={actionUrl}
                onChange={(e) => setActionUrl(e.target.value)}
                placeholder="e.g. /admissions or https://gifted.ng"
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl text-xs shadow-md transition-all flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>Broadcast Notification Now</span>
            </button>
          </div>
        </form>
      </div>

      {/* Dispatched History */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
        <h3 className="font-bold text-slate-900 text-sm font-heading">
          Recent Dispatched Broadcasts ({notifications.length})
        </h3>

        <div className="divide-y divide-slate-100">
          {notifications.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-400">No broadcasts sent yet.</p>
          ) : (
            notifications.map((notif) => (
              <div key={notif.id} className="py-3 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                      notif.type === 'breaking' ? 'bg-red-100 text-red-700' :
                      notif.type === 'scholarship' ? 'bg-amber-100 text-amber-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {notif.type}
                    </span>
                    <h4 className="text-xs font-bold text-slate-900">{notif.title}</h4>
                  </div>
                  <p className="text-xs text-slate-600">{notif.message}</p>
                  <span className="text-[10px] text-slate-400 block">
                    Sent on {new Date(notif.createdAt || notif.timestamp || Date.now()).toLocaleString()}
                  </span>
                </div>

                <button
                  onClick={() => {
                    deleteNotification(notif.id);
                    showToast('Notification deleted.');
                  }}
                  className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
