import React from 'react';
import { useAdmin } from '../../context/AdminContext';
import { Mail, Download, Users, CheckCircle } from 'lucide-react';

export const AdminSubscribersTab: React.FC = () => {
  const { subscribers } = useAdmin();

  const handleExportCSV = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      ['Email,Date Subscribed,Status']
        .concat(
          subscribers.map(
            (s) => `"${s.email}","${new Date(s.subscribedAt).toLocaleDateString()}","${s.status === 'active' ? 'Active' : 'Unsubscribed'}"`
          )
        )
        .join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `gifted_subscribers_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
        <div>
          <h3 className="font-bold text-slate-800 text-sm font-heading">
            Newsletter Subscribers ({subscribers.length})
          </h3>
          <p className="text-xs text-slate-500">
            Candidates receiving automated Post-UTME &amp; scholarship broadcast updates.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export CSV</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
            <tr>
              <th className="px-6 py-4">Subscriber Email</th>
              <th className="px-6 py-4">Subscribed Date</th>
              <th className="px-6 py-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {subscribers.map((sub) => (
              <tr key={sub.id} className="hover:bg-slate-50/80">
                <td className="px-6 py-4 font-bold text-slate-900 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-blue-500 shrink-0" />
                  <span>{sub.email}</span>
                </td>
                <td className="px-6 py-4 text-slate-600">
                  {new Date(sub.subscribedAt).toLocaleString()}
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    <CheckCircle className="w-3 h-3" />
                    Active
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
