import React, { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { useToast } from '../../context/ToastContext';
import { getWhatsAppUrl } from '../../lib/whatsapp';
import { ServiceOrder, OrderStatus } from '../../types';
import { 
  Search, 
  MessageCircle, 
  Copy, 
  Check, 
  MapPin, 
  FileText, 
  ExternalLink,
  Tag,
  Clock,
  Trash2,
  Edit3,
  AlertCircle,
  CheckCircle2,
  XCircle,
  RefreshCw,
  X,
  User,
  Send,
  Loader2
} from 'lucide-react';

const STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; badgeClass: string; icon: React.ReactNode; desc: string }
> = {
  pending: {
    label: 'Pending Review',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-300',
    icon: <Clock className="w-3.5 h-3.5 text-amber-600" />,
    desc: 'Request received and awaiting administrative review.',
  },
  processing: {
    label: 'In Processing',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-300',
    icon: <RefreshCw className="w-3.5 h-3.5 text-blue-600" />,
    desc: 'Work has actively started on the candidate portal.',
  },
  awaiting_information: {
    label: 'Awaiting Information',
    badgeClass: 'bg-purple-50 text-purple-700 border-purple-300',
    icon: <AlertCircle className="w-3.5 h-3.5 text-purple-600" />,
    desc: 'Student needs to provide additional details or documents.',
  },
  completed: {
    label: 'Completed',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-300',
    icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />,
    desc: 'The educational service has been completed and verified.',
  },
  cancelled: {
    label: 'Cancelled',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-300',
    icon: <XCircle className="w-3.5 h-3.5 text-rose-600" />,
    desc: 'The order request has been cancelled.',
  },
};

export const AdminOrdersTab: React.FC = () => {
  const { orders, updateOrderStatus, updateOrder, deleteOrder, students } = useAdmin();
  const { showToast } = useToast();
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedRef, setCopiedRef] = useState<string | null>(null);

  // Modal state for viewing order details & adding progress notes
  const [activeOrderModal, setActiveOrderModal] = useState<ServiceOrder | null>(null);
  const [modalStatus, setModalStatus] = useState<OrderStatus>('pending');
  const [modalProgressNote, setModalProgressNote] = useState('');

  const filteredOrders = orders.filter((o) => {
    if (statusFilter !== 'all' && o.status !== statusFilter) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        o.customerName.toLowerCase().includes(q) ||
        o.serviceName.toLowerCase().includes(q) ||
        (o.customerEmail && o.customerEmail.toLowerCase().includes(q)) ||
        o.customerPhone.toLowerCase().includes(q) ||
        (o.stateOrInstitution && o.stateOrInstitution.toLowerCase().includes(q)) ||
        (o.serviceCategory && o.serviceCategory.toLowerCase().includes(q)) ||
        (o.referenceNumber && o.referenceNumber.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const handleOpenModal = (ord: ServiceOrder) => {
    setActiveOrderModal(ord);
    setModalStatus(ord.status);
    setModalProgressNote(ord.progressNote || ord.latestUpdateNote || '');
  };

  const handleCloseModal = () => {
    setActiveOrderModal(null);
    setModalProgressNote('');
  };

  const [isUpdatingOrder, setIsUpdatingOrder] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  const handleSaveModalUpdates = async () => {
    if (!activeOrderModal || isUpdatingOrder) return;
    setIsUpdatingOrder(true);

    try {
      await updateOrderStatus(activeOrderModal.id, modalStatus, modalProgressNote.trim());
      showToast(`Order #${activeOrderModal.referenceNumber} status & progress note updated persistently!`, 'success');

      // Update active modal in place or close
      setActiveOrderModal((prev) =>
        prev
          ? {
              ...prev,
              status: modalStatus,
              progressNote: modalProgressNote.trim(),
              latestUpdateNote: modalProgressNote.trim(),
              updatedAt: new Date().toISOString(),
            }
          : null
      );
      handleCloseModal();
    } catch (err: any) {
      showToast(err.message || 'Failed to update order on server.', 'error');
    } finally {
      setIsUpdatingOrder(false);
    }
  };

  const handleStatusChangeInline = async (orderId: string, newStatus: OrderStatus) => {
    if (updatingOrderId) return;
    setUpdatingOrderId(orderId);
    try {
      await updateOrderStatus(orderId, newStatus);
      showToast(`Order status updated to ${STATUS_CONFIG[newStatus]?.label || newStatus}.`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to update status on server.', 'error');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleCopy = (text: string, ref: string) => {
    navigator.clipboard.writeText(text);
    setCopiedRef(ref);
    showToast(`Copied ${ref} to clipboard!`);
    setTimeout(() => setCopiedRef(null), 2500);
  };

  const quickNoteTemplates = [
    'Documents received. Reviewing details on official JAMB / university portal.',
    'Processing active. Registration slip is being generated.',
    'Awaiting student information: Please provide WAEC scratch card PIN and serial number.',
    'Service completed successfully. All records verified and confirmed.',
  ];

  return (
    <div className="space-y-6">
      {/* Top Filter Toolbar */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs flex flex-col lg:flex-row items-center justify-between gap-4">
        <div className="relative w-full lg:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by Reference ID (e.g. GEC-20260824-001), student, phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full lg:w-auto pb-1 lg:pb-0">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-colors whitespace-nowrap cursor-pointer touch-manipulation ${
              statusFilter === 'all'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All ({orders.length})
          </button>
          {(['pending', 'processing', 'awaiting_information', 'completed', 'cancelled'] as OrderStatus[]).map((st) => {
            const count = orders.filter((o) => o.status === st).length;
            const cfg = STATUS_CONFIG[st];
            return (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap cursor-pointer touch-manipulation ${
                  statusFilter === st
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cfg.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Orders Grid */}
      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-3xl border border-slate-200 text-slate-400 text-xs">
            No service orders found matching the selected filters.
          </div>
        ) : (
          filteredOrders.map((ord) => {
            const customerWhatsApp = ord.whatsappNumber || ord.customerPhone || '08134625695';
            const adminReplyUrl = getWhatsAppUrl(
              customerWhatsApp,
              `Hello ${ord.customerName}! 👋 This is Gifted Educational Consultants regarding your service order for "${ord.serviceName}" (Reference: *${ord.referenceNumber}*).\n\nCurrent Status: *${STATUS_CONFIG[ord.status]?.label || ord.status}*.\n${ord.progressNote ? `Latest Update: ${ord.progressNote}\n\n` : ''}Here are your confirmation details:`
            );

            const matchedStudent = ord.studentId 
              ? students.find(s => s.id === ord.studentId)
              : students.find(s => (ord.customerEmail && s.email.toLowerCase() === ord.customerEmail.toLowerCase()) || (ord.customerPhone && s.phone === ord.customerPhone));

            const cfg = STATUS_CONFIG[ord.status] || STATUS_CONFIG.pending;

            return (
              <div
                key={ord.id}
                className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4 hover:border-slate-300 transition-all"
              >
                {/* Header with Reference Order ID & Status */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1 text-xs font-black font-mono bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-xl">
                        <span>🆔 {ord.referenceNumber}</span>
                      </span>
                      <button
                        onClick={() => handleCopy(ord.referenceNumber, ord.referenceNumber)}
                        className="text-slate-400 hover:text-slate-700 p-1 rounded-md cursor-pointer"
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
                        <span>Submitted: {new Date(ord.createdAt).toLocaleString()}</span>
                      </span>
                      {ord.updatedAt && (
                        <span className="text-[10px] text-slate-400 bg-slate-50 px-2 py-0.5 rounded-md border border-slate-200">
                          Updated: {new Date(ord.updatedAt).toLocaleString()}
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg font-extrabold text-slate-900 font-heading pt-0.5">
                      {ord.serviceName}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2.5 flex-wrap">
                    {/* Inline Status Dropdown */}
                    <div className="relative inline-flex items-center">
                      <select
                        value={ord.status}
                        disabled={updatingOrderId === ord.id}
                        onChange={(e) => handleStatusChangeInline(ord.id, e.target.value as OrderStatus)}
                        className={`text-xs font-bold px-3 py-1.5 rounded-xl border cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60 ${cfg.badgeClass}`}
                      >
                        <option value="pending">Pending Review</option>
                        <option value="processing">In Processing</option>
                        <option value="awaiting_information">Awaiting Information</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                      {updatingOrderId === ord.id && (
                        <span className="absolute -right-5 top-1/2 -translate-y-1/2">
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
                        </span>
                      )}
                    </div>

                    {/* Manage Details & Progress Note Button */}
                    <button
                      onClick={() => handleOpenModal(ord)}
                      className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                      title="Open and update progress notes"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-blue-600" />
                      <span>Manage Order</span>
                    </button>

                    {/* Delete Order Button */}
                    <button
                      onClick={() => {
                        if (window.confirm(`Delete order #${ord.referenceNumber}?`)) {
                          deleteOrder(ord.id);
                          showToast('Order deleted.', 'info');
                        }
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      title="Delete Order"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Progress Note Highlight (if available) */}
                {(ord.progressNote || ord.latestUpdateNote) && (
                  <div className="p-3 bg-blue-50/70 border border-blue-200/80 rounded-2xl flex items-start gap-3">
                    <div className="p-1.5 bg-blue-100 text-blue-700 rounded-lg shrink-0 mt-0.5">
                      <Edit3 className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-blue-900 uppercase tracking-wider">
                          Active Student Progress Note
                        </span>
                        {ord.updatedAt && (
                          <span className="text-[10px] text-blue-600">
                            {new Date(ord.updatedAt).toLocaleString()}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-blue-950 font-medium mt-0.5 leading-relaxed">
                        {ord.progressNote || ord.latestUpdateNote}
                      </p>
                    </div>
                  </div>
                )}

                {/* Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="p-3.5 bg-slate-50 rounded-2xl space-y-1.5 border border-slate-100">
                    <span className="text-slate-400 font-bold block text-[10px] uppercase tracking-wider">
                      Student / Client Profile
                    </span>
                    <p className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
                      <User className="w-4 h-4 text-blue-600" />
                      <span>{ord.customerName}</span>
                    </p>
                    <p className="text-slate-600 font-medium">{ord.customerPhone}</p>
                    {ord.customerEmail && (
                      <p className="text-slate-500 text-[11px]">{ord.customerEmail}</p>
                    )}
                    {ord.stateOrInstitution && (
                      <p className="text-blue-700 font-semibold flex items-center gap-1 pt-1">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>{ord.stateOrInstitution}</span>
                      </p>
                    )}
                    {matchedStudent && (
                      <span className="inline-block mt-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                        ✓ Connected Student Account (@{matchedStudent.username})
                      </span>
                    )}
                  </div>

                  <div className="p-3.5 bg-slate-50 rounded-2xl space-y-1.5 border border-slate-100 md:col-span-1">
                    <span className="text-slate-400 font-bold block text-[10px] uppercase tracking-wider">
                      Particulars / Order Request Notes
                    </span>
                    <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {ord.details || 'Standard registration and processing requested.'}
                    </p>
                  </div>

                  <div className="p-3.5 bg-slate-50 rounded-2xl space-y-2 border border-slate-100 flex flex-col justify-between">
                    <div>
                      <span className="text-slate-400 font-bold block text-[10px] uppercase tracking-wider">
                        WhatsApp Contact &amp; Actions
                      </span>
                      <p className="text-slate-700 font-mono font-bold mt-1">
                        {customerWhatsApp}
                      </p>
                    </div>

                    <a
                      href={adminReplyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-xs flex items-center justify-center gap-2 transition-colors text-xs cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Reply on WhatsApp</span>
                      <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                    </a>
                  </div>
                </div>

                {/* Stored WhatsApp Payload (Collapsible) */}
                {ord.whatsappMessage && (
                  <details className="text-xs group">
                    <summary className="cursor-pointer text-slate-500 hover:text-slate-800 font-semibold flex items-center gap-1.5 select-none pt-1">
                      <FileText className="w-3.5 h-3.5 text-slate-400" />
                      <span>View Formatted WhatsApp Request Payload</span>
                    </summary>
                    <div className="mt-2 p-3 bg-slate-900 text-slate-200 rounded-xl font-mono text-[11px] whitespace-pre-wrap border border-slate-800">
                      {ord.whatsappMessage}
                    </div>
                  </details>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* MANAGE ORDER MODAL */}
      {activeOrderModal && (
        <div
          id="manage-order-modal-backdrop"
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          onClick={handleCloseModal}
        >
          <div
            id="manage-order-modal-container"
            className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-200 my-8 max-h-[92vh] flex flex-col space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-4 border-b border-slate-100 shrink-0">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-200">
                    🆔 {activeOrderModal.referenceNumber}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    Submitted: {new Date(activeOrderModal.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="text-xl font-extrabold text-slate-900 font-heading">
                  Manage Order: {activeOrderModal.serviceName}
                </h3>
                <p className="text-xs text-slate-500">
                  Client: <strong className="text-slate-800">{activeOrderModal.customerName}</strong> ({activeOrderModal.customerPhone})
                </p>
              </div>

              <button
                onClick={handleCloseModal}
                className="text-slate-400 hover:text-slate-700 p-2 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Close dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="space-y-5 overflow-y-auto flex-1 pr-1">
              {/* Status Picker with Descriptions */}
              <div className="space-y-2">
                <label className="block text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                  Update Order Status
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(['pending', 'processing', 'awaiting_information', 'completed', 'cancelled'] as OrderStatus[]).map((st) => {
                    const cfg = STATUS_CONFIG[st];
                    const isSelected = modalStatus === st;
                    return (
                      <div
                        key={st}
                        onClick={() => setModalStatus(st)}
                        className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-start gap-2.5 ${
                          isSelected
                            ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-500/20'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="mt-0.5">{cfg.icon}</div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900">{cfg.label}</p>
                          <p className="text-[11px] text-slate-500 leading-tight mt-0.5">{cfg.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Progress Note Textarea */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                    Student Progress Note / Latest Update
                  </label>
                  <span className="text-[11px] text-slate-400">
                    Visible to student on tracking page
                  </span>
                </div>
                <textarea
                  rows={3}
                  value={modalProgressNote}
                  onChange={(e) => setModalProgressNote(e.target.value)}
                  placeholder="e.g. WAEC scratch card confirmed. Documents queued on UNILORIN Post-UTME portal..."
                  className="w-full p-3.5 text-xs bg-slate-50 border border-slate-300 rounded-2xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 leading-relaxed"
                />
              </div>

              {/* Quick Note Presets */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Quick Preset Notes:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {quickNoteTemplates.map((tmpl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setModalProgressNote(tmpl)}
                      className="px-2.5 py-1 text-[11px] bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 rounded-lg border border-slate-200/80 transition-colors cursor-pointer text-left"
                    >
                      {tmpl.slice(0, 42)}...
                    </button>
                  ))}
                </div>
              </div>

              {/* Order Particulars Summary */}
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 space-y-1.5 text-xs">
                <span className="text-slate-400 font-bold block text-[10px] uppercase tracking-wider">
                  Order Details Summary
                </span>
                <p className="text-slate-700">
                  <strong>Service:</strong> {activeOrderModal.serviceName}
                </p>
                <p className="text-slate-700">
                  <strong>Institution / State:</strong> {activeOrderModal.stateOrInstitution || 'Not specified'}
                </p>
                <p className="text-slate-700">
                  <strong>Details:</strong> {activeOrderModal.details}
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 shrink-0">
              <button
                type="button"
                onClick={handleCloseModal}
                className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSaveModalUpdates}
                disabled={isUpdatingOrder}
                className="px-5 py-2.5 text-xs font-bold bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                {isUpdatingOrder ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                <span>{isUpdatingOrder ? 'Saving to Server...' : 'Save Status & Progress Note'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
