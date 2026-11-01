import React, { useState } from 'react';
import { useAdmin } from '../context/AdminContext';
import { useToast } from '../context/ToastContext';
import { PageRoute } from '../types';
import { SEOHead } from '../components/common/SEOHead';
import { getWhatsAppUrl } from '../lib/whatsapp';
import { 
  Mail, 
  Phone, 
  MapPin, 
  MessageCircle, 
  Send, 
  Clock, 
  CheckCircle2, 
  HelpCircle,
  Sparkles
} from 'lucide-react';

interface ContactPageProps {
  onNavigate: (page: PageRoute, params?: Record<string, string>) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onNavigate }) => {
  const { settings } = useAdmin();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Admission Advisory');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) {
      showToast('Please fill all required fields.', 'error');
      return;
    }

    setSubmitted(true);
    showToast('Your message has been sent to our consultation desk!');
  };

  const handleWhatsAppDirect = () => {
    const url = getWhatsAppUrl(
      settings.whatsappNumber || '08134625695',
      `Hello Gifted Educational Consultants! My name is ${name || 'a student'}. I need assistance regarding: ${subject}.`
    );
    window.open(url, '_blank');
  };

  return (
    <div id="contact-us-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <SEOHead
        title="Contact Gifted Educational Consultants Desk"
        description="Get in touch with Gifted Educational Consultants for JAMB assistance, Post-UTME screening inquiries, office appointments in Ilorin, and direct WhatsApp consultations."
      />

      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white rounded-3xl p-8 sm:p-12 border border-blue-900/40 shadow-xl text-center max-w-3xl mx-auto space-y-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-400/30 uppercase tracking-wider">
          <MessageCircle className="w-3.5 h-3.5" />
          Official Consultation Desk
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-heading">
          Get in Touch with Our Advisors
        </h1>
        <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
          Whether you need personalized admission counseling, verified past questions, or clarification on university cut-offs, our advisors are here to help.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-10">
        {/* Contact Info Sidebar (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xs space-y-6">
            <h3 className="text-xl font-bold text-slate-900 font-heading">Consultation Channels</h3>
            
            <div className="space-y-4 text-xs sm:text-sm">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">Physical Office</h4>
                  <p className="text-slate-600 mt-0.5">{settings.officeAddress}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">Hotline &amp; WhatsApp</h4>
                  <p className="text-slate-600 mt-0.5">{settings.whatsappNumber || '08134625695'}</p>
                  <button
                    onClick={handleWhatsAppDirect}
                    className="mt-1 text-emerald-600 font-bold hover:underline inline-flex items-center gap-1"
                  >
                    <span>Instant WhatsApp Chat (08134625695) →</span>
                  </button>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-purple-50 text-purple-600 rounded-2xl shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">Official Inquiries Email</h4>
                  <a href={`mailto:${settings.contactEmail || 'olaobanifemi@gmail.com'}`} className="text-blue-600 font-medium hover:underline mt-0.5 block">
                    {settings.contactEmail || 'olaobanifemi@gmail.com'}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">Operating Hours</h4>
                  <p className="text-slate-600 mt-0.5">Monday – Saturday: 8:00 AM – 7:00 PM (WAT)</p>
                  <p className="text-[11px] text-slate-400">Emergency WhatsApp desk open 24/7 during Post-UTME registration peaks.</p>
                </div>
              </div>
            </div>
          </div>

          {/* HIGH-VISIBILITY WHATSAPP CHANNEL PROMO CARD */}
          <div className="bg-gradient-to-br from-emerald-700 via-teal-800 to-slate-900 text-white rounded-3xl p-6 border border-emerald-500/40 shadow-lg space-y-3">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-emerald-500/30 text-emerald-200 px-2.5 py-0.5 rounded-full border border-emerald-400/30">
              <MessageCircle className="w-3 h-3" />
              Verified Broadcast Desk
            </span>
            <h4 className="text-lg font-bold font-heading">
              Join Our Official WhatsApp Channel
            </h4>
            <p className="text-xs text-slate-200 leading-relaxed">
              Don&apos;t miss Post-UTME screening releases, departmental cut-off marks, and JAMB CAPS notices.
            </p>
            <a
              href={settings.whatsappChannelUrl || 'https://whatsapp.com/channel/0029VbBf2SP5a246eDe8XZ27'}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4 fill-slate-950" />
              <span>Join Channel on WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Contact Form (7 cols) */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200 shadow-md">
            <h3 className="text-xl font-bold text-slate-900 font-heading mb-1">
              Send an Advisory Inquiry
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              Fill out the form below and an admission strategist will respond within 4 hours.
            </p>

            {submitted ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h4 className="text-xl font-bold text-slate-900">Inquiry Sent Successfully!</h4>
                <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                  Thank you, <strong>{name}</strong>. Our consultation team has received your message and will get back to you via email/phone shortly.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="px-6 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold"
                >
                  Send another inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Your Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Samuel Adekunle"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="student@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Phone / WhatsApp Number
                    </label>
                    <input
                      type="tel"
                      placeholder="08134625695"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Subject
                    </label>
                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="Admission Advisory">Admission Advisory &amp; Cut-offs</option>
                      <option value="JAMB CAPS & O'Level">JAMB CAPS &amp; O&apos;Level Upload</option>
                      <option value="Post-UTME Registration">Post-UTME Screening Assistance</option>
                      <option value="Past Questions Purchase">Past Questions PDF Purchase</option>
                      <option value="Scholarships Consultation">Scholarships &amp; Postgraduate</option>
                      <option value="General Inquiry">General Inquiry / Feedback</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Your Message / Question Details *
                  </label>
                  <textarea
                    rows={5}
                    required
                    placeholder="Describe your inquiry with school, course, and score details..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleWhatsAppDirect}
                    className="w-full sm:w-auto px-5 py-3 bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 rounded-xl text-xs font-bold flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Send via WhatsApp Instead</span>
                  </button>

                  <button
                    type="submit"
                    className="w-full sm:w-auto px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md transition-colors flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    <span>Submit Inquiry</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
