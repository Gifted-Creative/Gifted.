import React, { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { EducationalService } from '../../types';
import { BookOrderModal } from './BookOrderModal';
import { getWhatsAppUrl } from '../../lib/whatsapp';
import { 
  RefreshCw, 
  UploadCloud, 
  CheckSquare, 
  FileText, 
  PhoneCall, 
  ShieldCheck, 
  Check, 
  ArrowRight, 
  Sparkles, 
  MessageCircle,
  Clock
} from 'lucide-react';

interface EducationalServicesSectionProps {
  limit?: number;
  showTitle?: boolean;
}

export const EducationalServicesSection: React.FC<EducationalServicesSectionProps> = ({
  limit,
  showTitle = true,
}) => {
  const { services, settings } = useAdmin();
  const [selectedService, setSelectedService] = useState<EducationalService | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const displayServices = limit ? services.slice(0, limit) : services;

  const getServiceIcon = (iconName: string) => {
    switch (iconName) {
      case 'RefreshCw':
        return <RefreshCw className="w-6 h-6 text-blue-600" />;
      case 'UploadCloud':
        return <UploadCloud className="w-6 h-6 text-emerald-600" />;
      case 'CheckSquare':
        return <CheckSquare className="w-6 h-6 text-indigo-600" />;
      case 'FileText':
        return <FileText className="w-6 h-6 text-amber-600" />;
      case 'PhoneCall':
        return <PhoneCall className="w-6 h-6 text-rose-600" />;
      case 'ShieldCheck':
      default:
        return <ShieldCheck className="w-6 h-6 text-teal-600" />;
    }
  };

  const handleBookService = (service: EducationalService) => {
    setSelectedService(service);
    setIsModalOpen(true);
  };

  return (
    <section id="educational-services-hub" className="my-8">
      {showTitle && (
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100 uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Verified Academic Services
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading">
            Official Portal &amp; Educational Consultation Services
          </h2>
          <p className="text-slate-600 text-sm mt-2">
            State certificates of origin, JAMB CAPS recovery, Post-UTME registration, past questions, and authentic educational documentation.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayServices.map((service) => (
          <div
            key={service.id}
            id={`service-card-${service.id}`}
            className={`bg-white rounded-3xl p-6 sm:p-7 border transition-all duration-300 flex flex-col justify-between hover:shadow-xl relative ${
              service.popular
                ? 'border-blue-300 ring-2 ring-blue-500/20 shadow-md'
                : 'border-slate-200/80 shadow-xs hover:border-slate-300'
            }`}
          >
            {service.tag && (
              <span className="absolute -top-3 right-6 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-sm">
                {service.tag}
              </span>
            )}

            <div>
              <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center mb-4">
                {getServiceIcon(service.iconName)}
              </div>

              <div className="flex items-center gap-1.5 text-slate-400 text-xs font-bold mb-1.5">
                <Clock className="w-3.5 h-3.5 text-blue-500" />
                <span>Turnaround: {service.turnaround}</span>
              </div>

              <h3 className="text-lg font-bold text-slate-900 leading-snug font-heading">
                {service.title}
              </h3>

              <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                {service.shortDesc}
              </p>

              <div className="mt-4 pt-3 border-t border-slate-100">
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg inline-block">
                  Verified Official Processing
                </span>
              </div>

              <ul className="mt-4 space-y-2 text-xs text-slate-600">
                {service.features.map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col gap-2">
              <button
                onClick={() => handleBookService(service)}
                className={`w-full py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                  service.popular
                    ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20'
                    : 'bg-slate-900 hover:bg-slate-800 text-white'
                }`}
              >
                <span>Book Now / Request Service</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => handleBookService(service)}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                <span>Inquire &amp; Order on WhatsApp</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      <BookOrderModal
        service={selectedService}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedService(null);
        }}
      />
    </section>
  );
};
