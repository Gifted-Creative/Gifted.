import React, { useState, useMemo } from 'react';
import { useAdmin } from '../context/AdminContext';
import { PageRoute, EducationalService } from '../types';
import { SEOHead } from '../components/common/SEOHead';
import { BookOrderModal } from '../components/services/BookOrderModal';
import { MorphingCardStack, CardData } from '../components/ui/morphing-card-stack';
import { getWhatsAppUrl } from '../lib/whatsapp';
import { 
  ShoppingBag, 
  Check, 
  PhoneCall, 
  MessageCircle, 
  ShieldCheck, 
  Sparkles, 
  Clock, 
  ArrowRight,
  HelpCircle,
  FileCheck2,
  BookOpen,
  PackageCheck
} from 'lucide-react';

interface ServicesPageProps {
  onNavigate: (page: PageRoute, params?: Record<string, string>) => void;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({ onNavigate }) => {
  const { services, settings } = useAdmin();
  const [selectedService, setSelectedService] = useState<EducationalService | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Prepare cards for MorphingCardStack featured services
  const featuredServiceCards: CardData[] = useMemo(() => {
    return services.slice(0, 5).map((srv) => ({
      id: srv.id,
      title: srv.title,
      description: `${srv.tag || 'Official Desk'} • ${srv.turnaround} • ${srv.shortDesc}`,
      icon: <FileCheck2 className="w-5 h-5 text-emerald-600" />,
    }));
  }, [services]);

  const handleOrder = (service: EducationalService) => {
    setSelectedService(service);
    setIsModalOpen(true);
  };

  const handleServiceCardClick = (card: CardData) => {
    const matched = services.find((s) => s.id === card.id);
    if (matched) {
      handleOrder(matched);
    }
  };

  const handleDirectWhatsApp = () => {
    const url = getWhatsAppUrl(settings.whatsappNumber || '08134625695', 'Hello Gifted Educational Consultants! I would like to inquire about educational services and registration assistance.');
    window.open(url, '_blank');
  };

  return (
    <div id="services-store-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <SEOHead
        title="Educational Consultation Services & Past Questions Bookstore"
        description="Official JAMB change of institution, Post-UTME screening registration, verified O'Level upload on CAPS, and comprehensive solved past questions PDF."
      />

      {/* PROMINENT TOP WHATSAPP CHANNEL INVITATION */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-emerald-500/40 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-center sm:text-left">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0 border border-emerald-400/30">
            <MessageCircle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
              Official WhatsApp Broadcast Desk
            </span>
            <h2 className="text-lg sm:text-xl font-black mt-1 font-heading">
              Join Gifted Educational Consultants WhatsApp Channel
            </h2>
            <p className="text-xs text-slate-300">
              Instant alerts for Post-UTME forms, cut-off announcements, and past questions.
            </p>
          </div>
        </div>

        <a
          href={settings.whatsappChannelUrl || 'https://whatsapp.com/channel/0029VbBf2SP5a246eDe8XZ27'}
          target="_blank"
          rel="noopener noreferrer"
          className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs sm:text-sm rounded-xl shadow-lg transition-all transform hover:scale-105 active:scale-95 shrink-0 flex items-center gap-2 cursor-pointer touch-manipulation"
        >
          <MessageCircle className="w-4 h-4 fill-slate-950" />
          <span>Join WhatsApp Channel</span>
        </a>
      </div>

      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-blue-950 text-white rounded-3xl p-8 sm:p-12 border border-emerald-800/30 shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 uppercase tracking-wider">
            <ShoppingBag className="w-3.5 h-3.5" />
            Official Educational Desk
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-heading">
            Academic Services &amp; Verified Past Questions
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Eliminate errors from your admission registration. We provide verified JAMB portal processing, UNILORIN/UNILAG/UI screening assistance, and authentic solved past question packs.
          </p>
        </div>
      </div>

      {/* QUICK TRACKING ACCESS BANNER */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100">
            <PackageCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 font-heading">
              Have an Existing Service Order?
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Check real-time status updates and consultant progress notes on your official requests.
            </p>
          </div>
        </div>

        <button
          onClick={() => onNavigate('orders')}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-2 shrink-0 cursor-pointer touch-manipulation active:scale-95"
        >
          <PackageCheck className="w-4 h-4" />
          <span>Track My Order →</span>
        </button>
      </div>

      {/* FEATURED SERVICES MORPHING STACK SPOTLIGHT */}
      <section className="bg-gradient-to-br from-emerald-50/70 via-teal-50/40 to-slate-50/70 rounded-3xl p-6 sm:p-8 border border-emerald-200/80 shadow-xs">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl text-center lg:text-left">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              Featured Services Spotlight
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading">
              Quick Service Navigator &amp; Ordering
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Quickly browse our high-demand educational services: JAMB Change of Course/Institution, Post-UTME Registrations, CAPS O&apos;Level verification, and instant Solved Past Question PDFs.
            </p>
            <div className="pt-2 flex items-center justify-center lg:justify-start gap-2">
              <span className="text-xs font-semibold text-slate-500">
                💡 Click any card in the stack to open the booking desk directly.
              </span>
            </div>
          </div>

          <div className="w-full lg:w-auto flex justify-center py-2">
            <MorphingCardStack
              cards={featuredServiceCards}
              defaultLayout="stack"
              onCardClick={handleServiceCardClick}
              className="max-w-sm"
            />
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-emerald-100 text-emerald-600 rounded-xl">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-slate-900 font-heading">Accredited CBT Partner</h4>
            <p className="text-xs text-slate-500">Official JAMB portal &amp; CAPS operations</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-slate-900 font-heading">Rapid Turnaround</h4>
            <p className="text-xs text-slate-500">1 – 2 hour processing during working hours</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-purple-100 text-purple-600 rounded-xl">
            <MessageCircle className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-slate-900 font-heading">Instant WhatsApp Delivery</h4>
            <p className="text-xs text-slate-500">Direct slips &amp; PDFs sent immediately</p>
          </div>
        </div>
      </div>

      {/* Services Catalogue Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {services.map((service) => (
          <div
            key={service.id}
            className={`bg-white rounded-3xl p-6 sm:p-8 border transition-all duration-300 flex flex-col justify-between hover:shadow-xl relative ${
              service.popular
                ? 'border-blue-300 ring-2 ring-blue-500/20 shadow-md'
                : 'border-slate-200/80 shadow-xs'
            }`}
          >
            {service.tag && (
              <span className="absolute -top-3 right-6 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-sm">
                {service.tag}
              </span>
            )}

            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Turnaround: {service.turnaround}
              </span>
              
              <h3 className="text-xl font-extrabold text-slate-900 mt-2 leading-snug font-heading">
                {service.title}
              </h3>

              <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                {service.fullDesc}
              </p>

              <div className="mt-6 pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl">
                    Verified Processing Desk
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    Inquire on WhatsApp
                  </span>
                </div>
              </div>

              {/* Features List */}
              <ul className="mt-5 space-y-2.5 text-xs text-slate-600">
                {service.features.map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-100 flex flex-col gap-2">
              <button
                onClick={() => handleOrder(service)}
                className={`w-full py-3.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer touch-manipulation active:scale-95 ${
                  service.popular
                    ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20'
                    : 'bg-slate-900 hover:bg-slate-800 text-white'
                }`}
              >
                <span>Book Now / Request Service</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => handleOrder(service)}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 flex items-center justify-center gap-2 transition-all cursor-pointer touch-manipulation active:scale-95"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <span>Inquire &amp; Order on WhatsApp</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* WHATSAPP CHANNEL SECTION */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-950 to-slate-900 text-white rounded-3xl p-8 sm:p-10 border border-emerald-700/40 shadow-xl flex flex-col lg:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center lg:text-left max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 uppercase tracking-wider">
            <MessageCircle className="w-3.5 h-3.5" />
            Official Broadcast Desk
          </span>
          <h3 className="text-2xl sm:text-3xl font-extrabold font-heading">
            Join Gifted Educational Consultants WhatsApp Channel
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Get instant Post-UTME alerts, JAMB CAPS updates, departmental cut-off announcements, scholarship forms, and past question drops straight to your WhatsApp.
          </p>
        </div>

        <a
          href={settings.whatsappChannelUrl || 'https://whatsapp.com/channel/0029VbBf2SP5a246eDe8XZ27'}
          target="_blank"
          rel="noopener noreferrer"
          className="px-8 py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm rounded-2xl shadow-xl transition-transform hover:scale-105 flex items-center gap-3 shrink-0"
        >
          <MessageCircle className="w-5 h-5 text-slate-950" />
          <span>Join Our WhatsApp Channel</span>
        </a>
      </div>

      {/* Special Consultation Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-3xl p-8 sm:p-10 border border-blue-800/40 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center sm:text-left">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-300">
            Custom Consultation Needs?
          </span>
          <h3 className="text-2xl font-extrabold font-heading">
            Need Direct Custom Guidance on Your Admission?
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
            Speak directly with Lead Strategist Obanifemi Gifted on WhatsApp for custom admissions, pre-degree, transfer, or postgraduate advisory.
          </p>
        </div>

        <button
          onClick={handleDirectWhatsApp}
          className="px-6 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-2xl shadow-lg transition-colors flex items-center gap-2 shrink-0"
        >
          <MessageCircle className="w-5 h-5" />
          <span>Chat Lead Consultant</span>
        </button>
      </div>

      <BookOrderModal
        service={selectedService}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedService(null);
        }}
      />
    </div>
  );
};
