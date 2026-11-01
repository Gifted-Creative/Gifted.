import React from 'react';
import { PageRoute } from '../types';
import { SEOHead } from '../components/common/SEOHead';
import { ShieldCheck, FileText, AlertTriangle, ArrowLeft } from 'lucide-react';

interface LegalPagesProps {
  type: 'privacy' | 'terms' | 'disclaimer';
  onNavigate: (page: PageRoute, params?: Record<string, string>) => void;
}

export const LegalPages: React.FC<LegalPagesProps> = ({ type, onNavigate }) => {
  const getHeader = () => {
    switch (type) {
      case 'privacy':
        return {
          title: 'Privacy Policy',
          icon: ShieldCheck,
          tag: 'Data Protection & Student Confidentiality',
        };
      case 'terms':
        return {
          title: 'Terms of Service',
          icon: FileText,
          tag: 'Usage Guidelines & Consultation Agreement',
        };
      case 'disclaimer':
      default:
        return {
          title: 'Educational Disclaimer',
          icon: AlertTriangle,
          tag: 'Legal Notice & Institutional Boundaries',
        };
    }
  };

  const header = getHeader();
  const Icon = header.icon;

  return (
    <div id="legal-documentation-page" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <SEOHead title={header.title} description={`${header.title} of Gifted Educational Consultants.`} />

      <button
        onClick={() => onNavigate('home')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Return to Home</span>
      </button>

      {/* Header Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-8 border border-slate-800 space-y-2">
        <span className="text-[11px] font-bold text-blue-400 uppercase tracking-wider block">
          {header.tag}
        </span>
        <div className="flex items-center gap-3">
          <Icon className="w-7 h-7 text-blue-400" />
          <h1 className="text-2xl sm:text-3xl font-extrabold font-heading">{header.title}</h1>
        </div>
        <p className="text-xs text-slate-400 pt-1">
          Last Updated: August 2026 • Gifted Educational Consultants Legal Desk
        </p>
      </div>

      {/* Content */}
      <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200 shadow-xs prose prose-slate max-w-none text-xs sm:text-sm leading-relaxed space-y-6">
        {type === 'privacy' && (
          <>
            <h3 className="text-base font-bold text-slate-900">1. Information We Collect</h3>
            <p className="text-slate-600">
              When you submit consultation requests, subscribe to our newsletter, or purchase past questions on Gifted Educational Consultants, we collect basic contact information (full name, email address, phone/WhatsApp number) and academic details (JAMB score, O&apos;Level grades, target institution, course).
            </p>

            <h3 className="text-base font-bold text-slate-900">2. How We Use Your Data</h3>
            <p className="text-slate-600">
              Your details are exclusively utilized to evaluate your admission feasibility, process official CBT/screening forms, generate past question download links, and dispatch breaking admission alerts. We <strong>never</strong> sell, rent, or trade student biodata to third-party marketing companies.
            </p>

            <h3 className="text-base font-bold text-slate-900">3. Portal Security &amp; Confidentiality</h3>
            <p className="text-slate-600">
              All credentials shared for JAMB CAPS verification or Post-UTME portal submissions are processed strictly through encrypted connections by authorized consultants. Once registration slips are delivered, sensitive profile access is safely terminated.
            </p>
          </>
        )}

        {type === 'terms' && (
          <>
            <h3 className="text-base font-bold text-slate-900">1. Educational Guidance Scope</h3>
            <p className="text-slate-600">
              Gifted Educational Consultants offers analytical advisory, cut-off mark projections, screening registration assistance, and prep materials based on historical institutional merit trends and official regulatory standards.
            </p>

            <h3 className="text-base font-bold text-slate-900">2. Accuracy of User Information</h3>
            <p className="text-slate-600">
              Candidates are responsible for providing authentic examination numbers, grades, and biodata. Gifted Educational Consultants is not liable for errors arising from falsified or incorrect student inputs.
            </p>

            <h3 className="text-base font-bold text-slate-900">3. Service Delivery &amp; Digital Materials</h3>
            <p className="text-slate-600">
              Past Questions PDF packs and consultation appointment slots are delivered directly via electronic mail and WhatsApp upon confirmation of payment. Digital study materials are for single-user academic use only.
            </p>
          </>
        )}

        {type === 'disclaimer' && (
          <>
            <h3 className="text-base font-bold text-slate-900">1. Independent Educational Advisory</h3>
            <p className="text-slate-600">
              Gifted Educational Consultants is an independent educational consulting organisation and is <strong>not</strong> an official affiliate or subsidiary of the Joint Admissions and Matriculation Board (JAMB), the West African Examinations Council (WAEC), the National Examinations Council (NECO), or individual Nigerian tertiary institutions.
            </p>

            <h3 className="text-base font-bold text-slate-900">2. Admission Discretion</h3>
            <p className="text-slate-600">
              Final admission offers, quota allocations, and departmental cut-off adjustments remain the sole prerogative of individual university Senate councils and JAMB central moderation. Our guidance optimizes candidates&apos; probability through strategic positioning.
            </p>

            <h3 className="text-base font-bold text-slate-900">3. Scholarship Portals</h3>
            <p className="text-slate-600">
              All scholarship links point directly to the authorized corporate foundations (NNPC, MTN, Shell, EU Erasmus). Gifted Educational Consultants does not charge any application fee on behalf of external grant providers.
            </p>
          </>
        )}
      </div>
    </div>
  );
};
