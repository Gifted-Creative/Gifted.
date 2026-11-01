import React, { useState, useEffect } from 'react';
import { EducationalService } from '../../types';
import { useAdmin } from '../../context/AdminContext';
import { useToast } from '../../context/ToastContext';
import { 
  X, 
  MessageCircle, 
  ShieldCheck, 
  ArrowRight
} from 'lucide-react';
import { 
  getWhatsAppUrl, 
  generateUniqueOrderReference, 
  buildWhatsAppOrderMessage, 
  getServiceCategory 
} from '../../lib/whatsapp';

interface BookOrderModalProps {
  service: EducationalService | null;
  isOpen: boolean;
  onClose: () => void;
}

export const BookOrderModal: React.FC<BookOrderModalProps> = ({ service, isOpen, onClose }) => {
  const { createOrder, orders, settings, currentUser, hasUserSignedUp } = useAdmin();
  const { showToast } = useToast();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [stateOrInstitution, setStateOrInstitution] = useState('');
  const [details, setDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Auto-populate from student profile if available, while keeping fields fully editable
  useEffect(() => {
    if (isOpen) {
      setCustomerName(currentUser?.fullName || '');
      setCustomerPhone(currentUser?.phone || '');
      setCustomerEmail(currentUser?.email || '');
      setStateOrInstitution(currentUser?.targetInstitution || currentUser?.institution || '');
      setDetails('');
      setIsSubmitting(false);
    }
  }, [isOpen, currentUser]);

  if (!isOpen || !service) return null;

  const targetWhatsAppNumber = settings.whatsappNumber || '08134625695';
  const serviceCategory = getServiceCategory(service.title, service.tag);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return; // Prevent double submission

    if (!customerName.trim() || !customerPhone.trim() || !stateOrInstitution.trim()) {
      showToast('Please fill in your name, phone number, and state/institution.', 'error');
      return;
    }

    setIsSubmitting(true);

    try {
      // 1. Generate unique Reference Order ID (e.g. GEC-20260825-001)
      const uniqueRef = generateUniqueOrderReference(orders);

      // 2. Build structured WhatsApp message in compact, professional format
      const formattedMsg = buildWhatsAppOrderMessage({
        serviceTitle: service.title,
        serviceCategory,
        clientName: customerName.trim(),
        phone: customerPhone.trim(),
        stateOrInstitution: stateOrInstitution.trim(),
        details: details.trim() || `Request for ${service.title} processing`,
        referenceOrder: uniqueRef,
      });

      const targetUrl = getWhatsAppUrl(targetWhatsAppNumber, formattedMsg);

      // 3. Save order to Admin Dashboard with Reference Order ID, details, and logged-in studentId
      await createOrder({
        serviceId: service.id,
        serviceName: service.title,
        serviceCategory,
        studentId: hasUserSignedUp && currentUser?.id ? currentUser.id : undefined,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        whatsappNumber: customerPhone.trim(),
        customerEmail: customerEmail.trim() || ((hasUserSignedUp && currentUser?.email) ? currentUser.email : `${customerPhone.trim()}@portal.gec`),
        stateOrInstitution: stateOrInstitution.trim(),
        details: details.trim() || `Request for ${service.title} processing`,
        amount: 0,
        formattedAmount: 'Price on Request',
        paymentMethod: 'Direct WhatsApp Quotation',
        referenceNumber: uniqueRef,
        whatsappMessage: formattedMsg,
      });

      showToast(`Order #${uniqueRef} recorded in My Orders! Opening WhatsApp...`, 'success');

      // 4. Redirect directly to WhatsApp with pre-filled message (no intermediate preview)
      try {
        const opened = window.open(targetUrl, '_blank');
        if (!opened || opened.closed || typeof opened.closed === 'undefined') {
          // Fallback if popup blocker intercepted window.open
          window.location.href = targetUrl;
        }
      } catch {
        window.location.href = targetUrl;
      }

      // Reset and close modal
      setCustomerName('');
      setCustomerPhone('');
      setCustomerEmail('');
      setStateOrInstitution('');
      setDetails('');
      onClose();
    } catch (err: any) {
      showToast(err.message || 'Failed to submit order. Please try again.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setCustomerName('');
    setCustomerPhone('');
    setCustomerEmail('');
    setStateOrInstitution('');
    setDetails('');
    setIsSubmitting(false);
    onClose();
  };

  return (
    <div 
      id="modal-order-backdrop"
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      onClick={handleClose}
    >
      <div 
        id="modal-order-container"
        className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-200 my-8 max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-100 shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 border border-blue-200/60 px-2.5 py-1 rounded-md">
                {serviceCategory}
              </span>
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md">
                Turnaround: {service.turnaround}
              </span>
            </div>
            <h3 className="text-xl font-extrabold text-slate-900 mt-2 font-heading">
              {service.title}
            </h3>
          </div>
          <button
            onClick={handleClose}
            className="text-slate-400 hover:text-slate-700 p-2 rounded-xl hover:bg-slate-100 transition-colors"
            aria-label="Close order dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto py-2 pr-1 flex-1">
          {/* SERVICE REQUEST FORM */}
          <form onSubmit={handleSubmit} className="space-y-4 pt-3">
            <div className="bg-blue-50/70 p-3.5 rounded-2xl border border-blue-100/80 flex items-start gap-2.5 text-xs text-blue-900">
              <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                Fill in your details below to generate a unique Reference Order ID and proceed directly to our verified WhatsApp desk (<strong>{targetWhatsAppNumber}</strong>).
              </p>
            </div>

            {/* Client Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Client / Student Full Name *
              </label>
              <input
                type="text"
                required
                placeholder="Enter your full name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-slate-400"
              />
            </div>

            {/* Phone & State/Institution Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Phone / WhatsApp Number *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="Enter your WhatsApp number"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-slate-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  State / Target Institution *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter your state and target institution"
                  value={stateOrInstitution}
                  onChange={(e) => setStateOrInstitution(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-slate-400"
                />
              </div>
            </div>

            {/* Email (Optional) */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Email Address <span className="text-slate-400 font-normal text-[11px]">(Optional for tracking)</span>
              </label>
              <input
                type="email"
                placeholder="Enter your email address (optional)"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-slate-400"
              />
            </div>

            {/* Order Details */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Order Details / Registration Particulars *
              </label>
              <textarea
                rows={3}
                required
                placeholder="Enter your registration details or specific requirements"
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-slate-400"
              />
            </div>

            {/* Payment & Price Note */}
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs text-slate-600 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-slate-800">
                <span>💳 Payment &amp; Price Confirmation</span>
              </div>
              <p>
                Service price confirmation and verified account payment details will be provided manually on WhatsApp after reviewing your request.
              </p>
            </div>

            {/* Form Actions */}
            <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white text-xs sm:text-sm font-extrabold rounded-xl shadow-lg shadow-emerald-600/20 transition-all flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{isSubmitting ? 'Opening WhatsApp...' : 'Book Now & Open WhatsApp'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
