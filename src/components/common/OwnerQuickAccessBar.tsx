import React from 'react';
import { useAdmin } from '../../context/AdminContext';
import { Shield, LayoutDashboard, LogOut, BellRing, HelpCircle, ShoppingBag } from 'lucide-react';
import { PageRoute } from '../../types';

interface OwnerQuickAccessBarProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute, params?: Record<string, string>) => void;
}

export const OwnerQuickAccessBar: React.FC<OwnerQuickAccessBarProps> = ({ currentPage, onNavigate }) => {
  const { isAdminLoggedIn, logoutAdmin, orders, questions } = useAdmin();

  // STRICT REQUIREMENT: Completely remove/hide this bar when student is logged in.
  // It must NOT appear anywhere inside the student dashboard/account interface.
  if (!isAdminLoggedIn) {
    return null;
  }

  const pendingOrders = orders.filter((o) => o.status === 'pending').length;
  const pendingQuestions = questions.filter((q) => q.status === 'pending').length;

  return (
    <div 
      id="owner-quick-access-bar"
      className="bg-slate-900 text-slate-300 text-xs py-1.5 px-4 border-b border-slate-800 flex items-center justify-between"
    >
      <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-slate-400">
            <Shield className="w-3.5 h-3.5 text-blue-400" />
            <span className="font-semibold text-slate-200">Editorial & Management Portal</span>
          </div>
          
          {isAdminLoggedIn && (
            <div className="hidden sm:flex items-center gap-2 text-[11px]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              <span className="text-emerald-400 font-medium">Admin Active</span>
              
              {pendingOrders > 0 && (
                <span 
                  onClick={() => onNavigate('admin')}
                  className="cursor-pointer inline-flex items-center gap-1 bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full border border-amber-500/30 hover:bg-amber-500/30 transition-colors"
                >
                  <ShoppingBag className="w-3 h-3" />
                  {pendingOrders} new order{pendingOrders > 1 ? 's' : ''}
                </span>
              )}

              {pendingQuestions > 0 && (
                <span 
                  onClick={() => onNavigate('admin')}
                  className="cursor-pointer inline-flex items-center gap-1 bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-full border border-blue-500/30 hover:bg-blue-500/30 transition-colors"
                >
                  <HelpCircle className="w-3 h-3" />
                  {pendingQuestions} pending Q&A
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          {isAdminLoggedIn ? (
            <div className="flex items-center gap-2">
              <button
                id="btn-admin-nav-toggle"
                onClick={() => onNavigate(currentPage === 'admin' ? 'home' : 'admin')}
                className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-2.5 py-1 rounded font-medium transition-colors"
              >
                <LayoutDashboard className="w-3 h-3" />
                <span>{currentPage === 'admin' ? 'View Live Site' : 'Admin Dashboard'}</span>
              </button>
              <button
                id="btn-admin-logout"
                onClick={logoutAdmin}
                className="text-slate-400 hover:text-rose-400 p-1 transition-colors"
                title="Log Out Admin"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              id="btn-open-admin-login"
              onClick={() => onNavigate('admin')}
              className="text-slate-400 hover:text-slate-200 flex items-center gap-1 hover:underline text-[11px]"
            >
              <span>Consultant / Admin Login</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
