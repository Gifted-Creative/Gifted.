import React, { useState, useMemo, useEffect } from 'react';
import { useAdmin } from '../context/AdminContext';
import { useToast } from '../context/ToastContext';
import { PageRoute, OrderStatus, ServiceOrder } from '../types';
import { SEOHead } from '../components/common/SEOHead';
import { getWhatsAppUrl } from '../lib/whatsapp';
import { 
  PackageCheck, 
  Search, 
  Copy, 
  Check, 
  Clock, 
  RefreshCw, 
  AlertCircle, 
  CheckCircle2, 
  XCircle, 
  MessageCircle, 
  ExternalLink, 
  ShoppingBag, 
  ArrowRight, 
  MapPin, 
  Calendar, 
  ShieldCheck, 
  Tag, 
  ChevronDown, 
  ChevronUp, 
  Sparkles, 
  UserCheck, 
  HelpCircle,
  FileText
} from 'lucide-react';

interface OrdersPageProps {
  initialReference?: string;
  onNavigate: (page: PageRoute, params?: Record<string, string>) => void;
}

const STATUS_DETAILS: Record<
  OrderStatus,
  {
    label: string;
    description: string;
    badgeBg: string;
    textColor: string;
    borderColor: string;
    icon: React.ReactNode;
    stepIndex: number;
  }
> = {
  pending: {
    label: 'Pending Review',
    description: 'Request received and awaiting consultant review.',
    badgeBg: 'bg-amber-50',
    textColor: 'text-amber-800',
    borderColor: 'border-amber-300',
    icon: <Clock className="w-4 h-4 text-amber-600" />,
    stepIndex: 1,
  },
  processing: {
    label: 'In Processing',
    description: 'Work has actively started on your application.',
    badgeBg: 'bg-blue-50',
    textColor: 'text-blue-800',
    borderColor: 'border-blue-300',
    icon: <RefreshCw className="w-4 h-4 text-blue-600 animate-spin" style={{ animationDuration: '3s' }} />,
    stepIndex: 2,
  },
  awaiting_information: {
    label: 'Awaiting Information',
    description: 'Additional candidate information or documents required.',
    badgeBg: 'bg-purple-50',
    textColor: 'text-purple-800',
    borderColor: 'border-purple-300',
    icon: <AlertCircle className="w-4 h-4 text-purple-600" />,
    stepIndex: 2,
  },
  completed: {
    label: 'Completed',
    description: 'Service completed and verified on official portals.',
    badgeBg: 'bg-emerald-50',
    textColor: 'text-emerald-800',
    borderColor: 'border-emerald-300',
    icon: <CheckCircle2 className="w-4 h-4 text-emerald-600" />,
    stepIndex: 3,
  },
  cancelled: {
    label: 'Cancelled',
    description: 'This service order request was cancelled.',
    badgeBg: 'bg-rose-50',
    textColor: 'text-rose-800',
    borderColor: 'border-rose-300',
    icon: <XCircle className="w-4 h-4 text-rose-600" />,
    stepIndex: -1,
  },
};

export const OrdersPage: React.FC<OrdersPageProps> = ({ initialReference, onNavigate }) => {
  const { 
    currentUser, 
    getStudentOrders, 
    settings, 
    students, 
    switchCurrentUser,
    isAdminLoggedIn,
    refreshOrders
  } = useAdmin();
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState(initialReference || '');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [copiedRef, setCopiedRef] = useState<string | null>(null);
  const [expandedOrders, setExpandedOrders] = useState<Record<string, boolean>>({});

  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshOrders();
      showToast('Order statuses synchronized with the consultation desk.', 'info');
    } finally {
      setIsRefreshing(false);
    }
  };

  // Live synchronization: auto-poll every 6 seconds, and re-sync on tab focus or visibility change
  useEffect(() => {
    refreshOrders();
    const interval = setInterval(() => {
      refreshOrders();
    }, 6000);

    const onFocus = () => refreshOrders();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        refreshOrders();
      }
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'gec_orders_v1' || e.key === 'gec_notifications_v1') {
        refreshOrders();
      }
    };

    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('storage', onStorage);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('storage', onStorage);
    };
  }, [refreshOrders, currentUser?.id]);

  // Strictly retrieve ONLY the current student's orders
  const studentOrders = useMemo(() => {
    return getStudentOrders();
  }, [getStudentOrders, currentUser]);

  const filteredOrders = useMemo(() => {
    return studentOrders.filter((ord) => {
      if (statusFilter !== 'all' && ord.status !== statusFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        return (
          ord.referenceNumber.toLowerCase().includes(q) ||
          ord.serviceName.toLowerCase().includes(q) ||
          (ord.serviceCategory && ord.serviceCategory.toLowerCase().includes(q)) ||
          (ord.stateOrInstitution && ord.stateOrInstitution.toLowerCase().includes(q)) ||
          (ord.details && ord.details.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [studentOrders, statusFilter, searchQuery]);

  const counts = useMemo(() => {
    return {
      all: studentOrders.length,
      pending: studentOrders.filter((o) => o.status === 'pending').length,
      processing: studentOrders.filter((o) => o.status === 'processing').length,
      awaiting_information: studentOrders.filter((o) => o.status === 'awaiting_information').length,
      completed: studentOrders.filter((o) => o.status === 'completed').length,
      cancelled: studentOrders.filter((o) => o.status === 'cancelled').length,
    };
  }, [studentOrders]);

  const handleCopy = (text: string, ref: string) => {
    navigator.clipboard.writeText(text);
    setCopiedRef(ref);
    showToast(`Copied Reference #${ref} to clipboard!`);
    setTimeout(() => setCopiedRef(null), 2500);
  };

  const toggleExpand = (orderId: string) => {
    setExpandedOrders((prev) => ({
      ...prev,
      [orderId]: !prev[orderId],
    }));
  };

  const formatDate = (isoString?: string) => {
    if (!isoString) return 'Not available';
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div id="student-orders-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SEOHead
        title="My Orders & Tracking | Gifted Educational Consultants"
        description="Track the real-time status of your official JAMB Change of Course, Post-UTME screening registration, and O'Level CAPS uploads."
      />

      {/* Hero Banner Header */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-3xl p-6 sm:p-10 shadow-xl border border-blue-800/40 relative overflow-hidden">
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-200 border border-blue-400/30 uppercase tracking-wider">
              <PackageCheck className="w-3.5 h-3.5" />
              Real-Time Service Desk
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live Sync Active
            </span>
            <span className="text-xs text-blue-200/80 font-medium">
              Candidate: <strong className="text-white">{currentUser?.fullName}</strong>
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight font-heading">
            My Orders &amp; Service Tracking
          </h1>

          <p className="text-blue-100/90 text-xs sm:text-sm leading-relaxed max-w-2xl">
            Track your official JAMB CAPS operations, Post-UTME registrations, O&apos;Level verification slips, and consultation orders in real time.
          </p>

          <div className="pt-2 flex items-center gap-3 flex-wrap text-xs">
            <button
              onClick={() => onNavigate('services')}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-xs flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Browse All Services</span>
            </button>

            <button
              onClick={handleManualRefresh}
              disabled={isRefreshing}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl border border-white/20 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
              title="Synchronize orders with the backend"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>{isRefreshing ? 'Syncing...' : 'Sync Status'}</span>
            </button>

            <button
              onClick={() => onNavigate('messages', { recipientId: 'admin' })}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl border border-white/20 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Message Consultant Desk</span>
            </button>
          </div>
        </div>

        {/* Decorative corner icon */}
        <div className="absolute right-4 -bottom-6 opacity-10 pointer-events-none hidden md:block">
          <PackageCheck className="w-64 h-64 text-white" />
        </div>
      </div>

      {/* Summary KPI Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Requests</span>
          <p className="text-2xl font-black text-slate-900">{counts.all}</p>
          <span className="text-[11px] text-slate-500">Orders submitted</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-blue-200/80 shadow-2xs space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">In Processing</span>
          <p className="text-2xl font-black text-blue-700">{counts.processing + counts.pending}</p>
          <span className="text-[11px] text-slate-500">Active applications</span>
        </div>

        <div className={`p-4 rounded-2xl border shadow-2xs space-y-1 ${
          counts.awaiting_information > 0 
            ? 'bg-purple-50/70 border-purple-300 ring-2 ring-purple-500/20' 
            : 'bg-white border-slate-200'
        }`}>
          <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700">Action Required</span>
          <p className="text-2xl font-black text-purple-800">{counts.awaiting_information}</p>
          <span className="text-[11px] text-purple-600">Awaiting your response</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Completed</span>
          <p className="text-2xl font-black text-emerald-700">{counts.completed}</p>
          <span className="text-[11px] text-slate-500">Finished &amp; verified</span>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200 shadow-xs flex flex-col lg:flex-row items-center justify-between gap-4">
        <div className="relative w-full lg:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by Reference ID (e.g. GEC-20260824-001) or service..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold"
            >
              Clear
            </button>
          )}
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full lg:w-auto pb-1 lg:pb-0">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer touch-manipulation ${
              statusFilter === 'all'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All ({counts.all})
          </button>

          {(['processing', 'awaiting_information', 'pending', 'completed', 'cancelled'] as OrderStatus[]).map((st) => {
            const cfg = STATUS_DETAILS[st];
            const c = counts[st];
            if (c === 0 && statusFilter !== st) return null; // keep bar clean
            return (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer touch-manipulation ${
                  statusFilter === st
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cfg.label} ({c})
              </button>
            );
          })}
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-5">
        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 sm:p-14 text-center border border-slate-200 shadow-xs space-y-4">
            <div className="w-16 h-16 rounded-3xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto border border-blue-100">
              <ShoppingBag className="w-8 h-8" />
            </div>

            <div className="max-w-md mx-auto space-y-1.5">
              <h3 className="text-lg font-extrabold text-slate-900 font-heading">
                {searchQuery || statusFilter !== 'all' ? 'No Matching Orders' : 'No Orders Found Under Your Account'}
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                {searchQuery || statusFilter !== 'all'
                  ? 'No orders matched your current search filters. Try clearing your search.'
                  : 'You have not submitted any official educational service requests yet. When you request JAMB change of course, Post-UTME registration, or O’Level verification, they will appear here.'}
              </p>
            </div>

            <div className="pt-2 flex items-center justify-center gap-3 flex-wrap">
              {(searchQuery || statusFilter !== 'all') ? (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('all');
                  }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Reset Filters
                </button>
              ) : (
                <button
                  onClick={() => onNavigate('services')}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <span>Explore Available Services</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        ) : (
          filteredOrders.map((ord) => {
            const stCfg = STATUS_DETAILS[ord.status] || STATUS_DETAILS.pending;
            const isExpanded = !!expandedOrders[ord.id];

            const consultantWhatsAppUrl = getWhatsAppUrl(
              settings.whatsappNumber || '08134625695',
              `Hello Gifted Educational Consultants! 👋 I am checking on my service order for "${ord.serviceName}" (Reference: *${ord.referenceNumber}*).\n\nMy name is ${ord.customerName}. Kindly provide any updates on this processing.`
            );

            return (
              <div
                key={ord.id}
                id={`order-tracking-card-${ord.id}`}
                className={`bg-white rounded-3xl border transition-all shadow-xs overflow-hidden ${
                  ord.status === 'awaiting_information'
                    ? 'border-purple-300 ring-2 ring-purple-500/20'
                    : 'border-slate-200/90 hover:border-slate-300'
                }`}
              >
                {/* Top Card Bar: Reference, Date, Status Badge */}
                <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1 text-xs font-black font-mono bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-xl">
                        <span>🆔 {ord.referenceNumber}</span>
                      </span>

                      <button
                        onClick={() => handleCopy(ord.referenceNumber, ord.referenceNumber)}
                        className="text-slate-400 hover:text-slate-700 p-1 rounded-md cursor-pointer transition-colors"
                        title="Copy Reference ID"
                      >
                        {copiedRef === ord.referenceNumber ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>

                      {ord.serviceCategory && (
                        <span className="text-[11px] font-bold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-lg flex items-center gap-1">
                          <Tag className="w-3 h-3 text-slate-400" />
                          <span>{ord.serviceCategory}</span>
                        </span>
                      )}

                      <span className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>Submitted: {formatDate(ord.createdAt)}</span>
                      </span>
                    </div>

                    <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 font-heading pt-0.5">
                      {ord.serviceName}
                    </h2>
                  </div>

                  {/* Status Badge */}
                  <div className="flex items-center gap-2">
                    <div
                      className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border text-xs font-extrabold shadow-2xs ${stCfg.badgeBg} ${stCfg.textColor} ${stCfg.borderColor}`}
                    >
                      {stCfg.icon}
                      <span>{stCfg.label}</span>
                    </div>
                  </div>
                </div>

                {/* Visual Progress Stepper (Except Cancelled) */}
                {ord.status !== 'cancelled' && (
                  <div className="px-5 sm:px-6 py-4 bg-slate-50/70 border-b border-slate-100">
                    <div className="max-w-2xl mx-auto">
                      <div className="relative flex items-center justify-between">
                        {/* Connecting Line */}
                        <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-1 bg-slate-200 z-0" />
                        <div
                          className="absolute top-1/2 left-0 -translate-y-1/2 h-1 bg-blue-600 transition-all duration-500 z-0"
                          style={{
                            width:
                              ord.status === 'completed'
                                ? '100%'
                                : ord.status === 'processing' || ord.status === 'awaiting_information'
                                ? '66%'
                                : '33%',
                          }}
                        />

                        {/* Step 1: Submitted */}
                        <div className="relative z-10 flex flex-col items-center">
                          <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold shadow-xs">
                            <Check className="w-3.5 h-3.5" />
                          </div>
                          <span className="text-[10px] font-bold text-slate-700 mt-1">Submitted</span>
                        </div>

                        {/* Step 2: Under Review */}
                        <div className="relative z-10 flex flex-col items-center">
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shadow-xs ${
                            stCfg.stepIndex >= 1 ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-600'
                          }`}>
                            {stCfg.stepIndex > 1 ? <Check className="w-3.5 h-3.5" /> : '2'}
                          </div>
                          <span className="text-[10px] font-bold text-slate-700 mt-1">Under Review</span>
                        </div>

                        {/* Step 3: In Processing */}
                        <div className="relative z-10 flex flex-col items-center">
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shadow-xs ${
                            ord.status === 'awaiting_information'
                              ? 'bg-purple-600 text-white'
                              : stCfg.stepIndex >= 2
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-200 text-slate-600'
                          }`}>
                            {ord.status === 'awaiting_information' ? (
                              <AlertCircle className="w-3.5 h-3.5" />
                            ) : stCfg.stepIndex > 2 ? (
                              <Check className="w-3.5 h-3.5" />
                            ) : (
                              '3'
                            )}
                          </div>
                          <span className={`text-[10px] font-bold mt-1 ${ord.status === 'awaiting_information' ? 'text-purple-700' : 'text-slate-700'}`}>
                            {ord.status === 'awaiting_information' ? 'Action Needed' : 'Processing'}
                          </span>
                        </div>

                        {/* Step 4: Completed */}
                        <div className="relative z-10 flex flex-col items-center">
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shadow-xs ${
                            ord.status === 'completed' ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'
                          }`}>
                            {ord.status === 'completed' ? <Check className="w-3.5 h-3.5" /> : '4'}
                          </div>
                          <span className="text-[10px] font-bold text-slate-700 mt-1">Completed</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Progress Update Highlight Box from Admin */}
                <div className="p-5 sm:p-6 space-y-4">
                  <div className={`p-4 sm:p-5 rounded-2xl border ${
                    ord.status === 'awaiting_information'
                      ? 'bg-purple-50/80 border-purple-200'
                      : ord.status === 'completed'
                      ? 'bg-emerald-50/70 border-emerald-200'
                      : ord.status === 'cancelled'
                      ? 'bg-rose-50/70 border-rose-200'
                      : 'bg-blue-50/70 border-blue-200'
                  }`}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <div className={`p-1.5 rounded-lg shrink-0 ${
                          ord.status === 'awaiting_information'
                            ? 'bg-purple-200 text-purple-800'
                            : ord.status === 'completed'
                            ? 'bg-emerald-200 text-emerald-800'
                            : ord.status === 'cancelled'
                            ? 'bg-rose-200 text-rose-800'
                            : 'bg-blue-200 text-blue-800'
                        }`}>
                          <Sparkles className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
                            Latest Consultant Progress Update
                          </h4>
                          <span className="text-[11px] text-slate-500">
                            Status: <strong className="capitalize">{stCfg.label}</strong>
                          </span>
                        </div>
                      </div>

                      {ord.updatedAt && (
                        <span className="text-[11px] font-semibold text-slate-500 bg-white/80 px-2.5 py-1 rounded-md border border-slate-200/80 shrink-0">
                          Updated: {formatDate(ord.updatedAt)}
                        </span>
                      )}
                    </div>

                    <div className="mt-3 text-xs leading-relaxed font-medium text-slate-800 whitespace-pre-wrap">
                      {ord.progressNote || ord.latestUpdateNote ? (
                        <p className="bg-white/80 p-3.5 rounded-xl border border-slate-200/70 text-slate-900">
                          {ord.progressNote || ord.latestUpdateNote}
                        </p>
                      ) : (
                        <p className="italic text-slate-500">
                          Your service order has been logged and queued. Consultant notes and verification updates will appear here as work progresses.
                        </p>
                      )}
                    </div>

                    {/* Awaiting Information Callout */}
                    {ord.status === 'awaiting_information' && (
                      <div className="mt-3 pt-3 border-t border-purple-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <p className="text-xs font-bold text-purple-900">
                          Action Required: Please send the requested particulars to the consultant to resume processing.
                        </p>
                        <a
                          href={consultantWhatsAppUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shrink-0 shadow-xs"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Respond on WhatsApp</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Order Details Collapsible */}
                  <div className="border border-slate-100 rounded-2xl overflow-hidden bg-slate-50/50">
                    <button
                      type="button"
                      onClick={() => toggleExpand(ord.id)}
                      className="w-full p-3.5 text-xs font-bold text-slate-700 flex items-center justify-between hover:bg-slate-100/70 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-slate-400" />
                        <span>View Order Particulars &amp; Registration Details</span>
                      </div>
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>

                    {isExpanded && (
                      <div className="p-4 pt-1 border-t border-slate-200/60 bg-white grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Applicant Details</span>
                          <p className="font-extrabold text-slate-900">{ord.customerName}</p>
                          <p className="text-slate-600 font-mono">{ord.customerPhone}</p>
                          {ord.customerEmail && <p className="text-slate-500">{ord.customerEmail}</p>}
                        </div>

                        <div className="space-y-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Target Institution / State</span>
                          <p className="text-blue-700 font-bold flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 shrink-0" />
                            <span>{ord.stateOrInstitution || 'Not specified'}</span>
                          </p>
                        </div>

                        <div className="sm:col-span-2 space-y-1 pt-2 border-t border-slate-100">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Request Notes / Details</span>
                          <p className="text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                            {ord.details || 'Standard registration and processing requested.'}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions Toolbar */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                    <span className="text-[11px] text-slate-400">
                      Need direct support with this request? Contact the consultant desk directly:
                    </span>

                    <div className="flex items-center gap-2.5 w-full sm:w-auto">
                      <button
                        onClick={() => onNavigate('messages', { recipientId: 'admin' })}
                        className="flex-1 sm:flex-none px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-slate-600" />
                        <span>In-App Chat</span>
                      </button>

                      <a
                        href={consultantWhatsAppUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 sm:flex-none px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp Desk</span>
                        <ExternalLink className="w-3 h-3 opacity-80" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Account Switcher for Verification & Multi-Student Testing */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-blue-600" />
            <span className="text-xs font-extrabold text-slate-800">
              Active Student Session: <span className="text-blue-700">{currentUser?.fullName}</span> (@{currentUser?.username})
            </span>
          </div>
          <span className="text-[11px] text-slate-400 font-medium">
            Strict privacy: Students can only view their own orders
          </span>
        </div>

        {students.length > 1 && (
          <div className="pt-2 border-t border-slate-100 flex items-center gap-2 flex-wrap">
            <span className="text-[11px] text-slate-500 font-bold">Switch Account:</span>
            {students.slice(0, 5).map((stu) => (
              <button
                key={stu.id}
                onClick={() => {
                  switchCurrentUser(stu.id);
                  showToast(`Switched active student to ${stu.fullName}`);
                }}
                className={`px-2.5 py-1 text-[11px] rounded-lg font-bold border transition-colors cursor-pointer ${
                  currentUser?.id === stu.id
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {stu.fullName.split(' ')[0]} (@{stu.username})
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
