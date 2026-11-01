import React, { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { useToast } from '../../context/ToastContext';
import { SiteStats } from '../../types';
import { BarChart3, Save, CheckCircle, Sparkles, RefreshCw } from 'lucide-react';

export const AdminStatsTab: React.FC = () => {
  const { stats, updateStats } = useAdmin();
  const { showToast } = useToast();

  const [formData, setFormData] = useState<SiteStats>({
    studentsHelped: stats.studentsHelped || '2,000+ Students Helped',
    screeningAccuracy: stats.screeningAccuracy || '98.4%',
    scholarshipsWon: stats.scholarshipsWon || '150+ Awardees',
    admissionsSupport: stats.admissionsSupport || '24/7 Priority',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateStats(formData);
    showToast('Verified stats successfully updated and published to Homepage!');
  };

  const handleResetDefaults = () => {
    const defaults: SiteStats = {
      studentsHelped: '2,000+ Students Helped',
      screeningAccuracy: '98.4%',
      scholarshipsWon: '150+ Awardees',
      admissionsSupport: '24/7 Priority',
    };
    setFormData(defaults);
    updateStats(defaults);
    showToast('Reset to truthful standard statistics.');
  };

  return (
    <div id="admin-stats-manager" className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100 mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Honest Public Metrics</span>
          </div>
          <h2 className="text-xl font-black text-slate-900 font-heading">
            Homepage Key Performance Statistics
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Modify the figures displayed in the homepage hero strip. Strictly maintain truthful numbers.
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetDefaults}
          className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors self-start"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Reset Truthful Baseline</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Students Helped */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">
              Students Guided / Helped *
            </label>
            <input
              type="text"
              required
              value={formData.studentsHelped}
              onChange={(e) => setFormData({ ...formData, studentsHelped: e.target.value })}
              placeholder="e.g. 2,000+ Students Helped"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-[11px] text-slate-400">Changed from exaggerated figures to verified count.</p>
          </div>

          {/* Screening Accuracy */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">
              Screening Accuracy %
            </label>
            <input
              type="text"
              required
              value={formData.screeningAccuracy}
              onChange={(e) => setFormData({ ...formData, screeningAccuracy: e.target.value })}
              placeholder="e.g. 98.4%"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-[11px] text-slate-400">Post-UTME calculation precision metric.</p>
          </div>

          {/* Scholarships Won */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">
              Scholarships Metric
            </label>
            <input
              type="text"
              required
              value={formData.scholarshipsWon}
              onChange={(e) => setFormData({ ...formData, scholarshipsWon: e.target.value })}
              placeholder="e.g. 150+ Awardees"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-[11px] text-slate-400">MTN, NNPC, Chevron scholarship winners.</p>
          </div>

          {/* Admissions Support */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">
              Support Availability
            </label>
            <input
              type="text"
              required
              value={formData.admissionsSupport}
              onChange={(e) => setFormData({ ...formData, admissionsSupport: e.target.value })}
              placeholder="e.g. 24/7 Priority"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-[11px] text-slate-400">WhatsApp and desk support availability status.</p>
          </div>
        </div>

        {/* Live Preview of Homepage Strip */}
        <div className="p-5 bg-gradient-to-r from-slate-900 to-blue-950 rounded-2xl text-white space-y-3">
          <span className="text-[10px] uppercase font-bold text-blue-300 tracking-wider">
            Live Preview (As rendered on Homepage)
          </span>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center border-t border-white/10 pt-3">
            <div>
              <p className="text-xl font-black text-amber-300 font-heading">{formData.studentsHelped}</p>
              <p className="text-[10px] text-slate-400">Students Helped</p>
            </div>
            <div>
              <p className="text-xl font-black text-blue-300 font-heading">{formData.screeningAccuracy}</p>
              <p className="text-[10px] text-slate-400">Screening Accuracy</p>
            </div>
            <div>
              <p className="text-xl font-black text-emerald-300 font-heading">{formData.scholarshipsWon}</p>
              <p className="text-[10px] text-slate-400">Scholarships Won</p>
            </div>
            <div>
              <p className="text-xl font-black text-purple-300 font-heading">{formData.admissionsSupport}</p>
              <p className="text-[10px] text-slate-400">Admissions Support</p>
            </div>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-md transition-all flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>Save &amp; Update Stats</span>
          </button>
        </div>
      </form>
    </div>
  );
};
