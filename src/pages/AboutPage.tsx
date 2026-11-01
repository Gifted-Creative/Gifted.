import React from 'react';
import { PageRoute } from '../types';
import { SEOHead } from '../components/common/SEOHead';
import { 
  GraduationCap, 
  ShieldCheck, 
  Target, 
  CheckCircle2, 
  BookOpen, 
  ArrowRight,
  FileText, 
  Award, 
  MessageSquare, 
  Users, 
  Compass, 
  AlertCircle,
  PackageCheck,
  Search,
  FileQuestion,
  PhoneCall
} from 'lucide-react';

interface AboutPageProps {
  onNavigate: (page: PageRoute, params?: Record<string, string>) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div id="about-us-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      <SEOHead
        title="About Gifted Educational Consultants | Verified Higher Education Guidance"
        description="Learn about Gifted Educational Consultants: verified admission screening advisories, clearance documentation support, scholarship directories, and direct student guidance."
      />

      {/* Hero Header */}
      <section className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white rounded-3xl p-8 sm:p-14 border border-blue-900/40 shadow-xl text-center max-w-4xl mx-auto space-y-5">
        <div className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-300">
          <GraduationCap className="w-4 h-4 text-blue-400" />
          <span>Educational Advisory &amp; Student Support</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-heading leading-tight">
          Clear Guidance for Your Higher Education Journey
        </h1>
        <p className="text-slate-300 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
          Gifted Educational Consultants is an independent educational advisory platform dedicated to helping Nigerian university aspirants, polytechnic candidates, and undergraduate students navigate tertiary admissions, clearance documentation, and scholarship opportunities.
        </p>
      </section>

      {/* Section 1: Who We Are */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Who We Are</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading">
            Dedicated to Straightforward, Verified Advisory
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Navigating tertiary admissions in Nigeria can be complicated and stressful. We provide structured, reliable procedural information so candidates and their families can make well-informed decisions without relying on unverified rumors.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-3xl p-7 border border-slate-200/90 shadow-xs space-y-3 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 font-heading">Informational Clarity</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                We break down institutional admission requirements, departmental aggregate scoring formulas, and Post-UTME screening procedures into clear, actionable guides.
              </p>
            </div>
            <div className="pt-2 text-xs font-semibold text-blue-600 flex items-center gap-1">
              <span>Objective information</span>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-7 border border-slate-200/90 shadow-xs space-y-3 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 font-heading">Verified Source Updates</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Every screening guideline, cut-off announcement, and scholarship listing published on this platform is verified against official university bulletins and statutory releases.
              </p>
            </div>
            <div className="pt-2 text-xs font-semibold text-emerald-600 flex items-center gap-1">
              <span>Cross-checked details</span>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-7 border border-slate-200/90 shadow-xs space-y-3 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <Target className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 font-heading">Student-Centered Guidance</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                From subject combination checks to Post-UTME registration and clearance documentation, our focus is helping candidates prevent common, avoidable application mistakes.
              </p>
            </div>
            <div className="pt-2 text-xs font-semibold text-purple-600 flex items-center gap-1">
              <span>Practical assistance</span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: What We Do - Supported Platform Services */}
      <section className="bg-slate-50/80 rounded-3xl p-6 sm:p-12 border border-slate-200 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">What We Do</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading">
            Supported Resources &amp; Advisory Services
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Every service described here is directly accessible through our platform, connecting students to verified tools, documentation support, and advisory channels.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1: Admissions */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <GraduationCap className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-slate-900 font-heading">Admission Screening Advisories</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Clear breakdowns of institutional cut-off requirements, departmental aggregate scoring, and Post-UTME screening schedules for Federal, State, and private tertiary institutions.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('admissions')}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 pt-2 transition-colors cursor-pointer"
            >
              <span>Explore Admissions Hub</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Card 2: Educational Documentation Services */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-slate-900 font-heading">Documentation Assistance</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Practical assistance with essential screening paperwork, including Local Government Identification / State Certificate of Origin letters, birth attestations, and JAMB CAPS login recovery.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('services')}
              className="text-xs font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1 pt-2 transition-colors cursor-pointer"
            >
              <span>View Services Desk</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Card 3: Scholarship Directory */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Award className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-slate-900 font-heading">Verified Scholarship Listings</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                A curated directory of undergraduate and postgraduate funding opportunities, with verified eligibility criteria, required documents, and direct application links.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('scholarships')}
              className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 pt-2 transition-colors cursor-pointer"
            >
              <span>Browse Scholarships</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Card 4: Consultation & In-App Messaging Desk */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <MessageSquare className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-slate-900 font-heading">Direct Consultation &amp; Voice Notes</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Direct in-app messaging and voice-note consultations with our educational advisory desk for personalized advice on course adjustments and screening readiness.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('messages')}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 pt-2 transition-colors cursor-pointer"
            >
              <span>Open Messages Desk</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Card 5: Solved Past Questions */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                <FileQuestion className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-slate-900 font-heading">Preparation Resources &amp; Guides</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Authentic solved Post-UTME past question packs with explanatory step-by-step solutions to help candidates practice effectively for institutional screening exams.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('services')}
              className="text-xs font-bold text-teal-600 hover:text-teal-700 flex items-center gap-1 pt-2 transition-colors cursor-pointer"
            >
              <span>Explore Prep Materials</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Card 6: Student Connect Community */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-slate-900 font-heading">Student Connect Network</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                A dedicated peer study network where aspirants to the same universities can exchange verified study tips, compare course preparations, and share screening experiences.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('connect')}
              className="text-xs font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1 pt-2 transition-colors cursor-pointer"
            >
              <span>Connect with Peers</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Section 3: Who We Serve & Why Consider Us */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Who We Serve */}
        <section className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200 shadow-xs space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Our Audience</span>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 font-heading">Who We Serve</h3>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
              <h4 className="font-bold text-sm text-slate-900">University &amp; Polytechnic Aspirants</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Candidates preparing for JAMB UTME, Post-UTME screening tests, or Direct Entry (DE) transitions who need reliable cut-off estimates, subject combination reviews, and screening procedure checklists.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
              <h4 className="font-bold text-sm text-slate-900">Enrolled Undergraduate Students</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Tertiary students seeking legitimate state and corporate scholarship opportunities, official clearance documentation assistance, or collaborative study groups with peers across institutions.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
              <h4 className="font-bold text-sm text-slate-900">Parents, Guardians &amp; Educational Sponsors</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Families who need dependable procedural information regarding admissions timelines, statutory clearance requirements, and verification steps for their candidates.
              </p>
            </div>
          </div>
        </section>

        {/* Why Consider Us */}
        <section className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200 shadow-xs space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Practical Benefits</span>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 font-heading">Why Students Consider Us</h3>
            </div>
          </div>

          <div className="space-y-3.5">
            <div className="flex items-start gap-3">
              <div className="p-1 rounded-full bg-emerald-100 text-emerald-700 shrink-0 mt-0.5">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-slate-900">Verified Procedural Information</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Screening schedules, cut-off points, and registration guidelines are cross-checked against official announcements so candidates avoid costly application errors.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-1 rounded-full bg-emerald-100 text-emerald-700 shrink-0 mt-0.5">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-slate-900">Interactive Consultation Channels</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Have specific questions about aggregate calculation or course choices? Our in-app messaging and voice notes provide direct, responsive access to experienced advisors.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-1 rounded-full bg-emerald-100 text-emerald-700 shrink-0 mt-0.5">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-slate-900">Authoritative Order Tracking</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Every documentation assistance request generates a unique reference code with clear tracking states from confirmation to completion.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-1 rounded-full bg-emerald-100 text-emerald-700 shrink-0 mt-0.5">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-slate-900">Collaborative Peer Environment</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Connect securely with fellow candidates preparing for the same tertiary institutions to exchange revision materials, discuss screening tips, and stay updated.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Section 4: What We Do Not Do - Clear Ethical Boundaries */}
      <section className="bg-slate-100/90 rounded-3xl p-6 sm:p-8 border border-slate-200 text-slate-800 space-y-3">
        <div className="flex items-center gap-2 text-slate-900 font-bold text-sm sm:text-base">
          <AlertCircle className="w-5 h-5 text-blue-600 shrink-0" />
          <span>Our Advisory Ethics &amp; Transparency Commitments</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-600 leading-relaxed pt-1">
          <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-1">
            <h4 className="font-bold text-slate-900">No Guaranteed Admissions</h4>
            <p>
              We do not promise or guarantee admission into any tertiary institution. Final admission decisions remain the sole statutory prerogative of university senates, polytechnic academic boards, and JAMB.
            </p>
          </div>
          <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-1">
            <h4 className="font-bold text-slate-900">Strict Academic Integrity</h4>
            <p>
              We do not sell examination questions, alter test scores, or facilitate irregular practices. Our services are strictly educational advisories and legitimate documentation assistance.
            </p>
          </div>
          <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-1">
            <h4 className="font-bold text-slate-900">Transparent Advisory</h4>
            <p>
              Our role is to provide clear procedural insight to help students satisfy official admission screening criteria through proper and lawful channels.
            </p>
          </div>
        </div>
      </section>

      {/* Section 5: How to Get Started */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Next Steps</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading">
            How to Get Started
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Choose the pathway that matches where you are in your academic journey today.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Step 1 */}
          <div className="bg-white rounded-3xl p-7 border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center">
                1
              </span>
              <h4 className="text-base font-bold text-slate-900 font-heading">Explore Screening Guides</h4>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Review verified departmental cut-off marks, course subject combinations, and Post-UTME screening requirements for your target tertiary institutions.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('admissions')}
              className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-colors cursor-pointer text-center"
            >
              Browse Admissions Hub
            </button>
          </div>

          {/* Step 2 */}
          <div className="bg-white rounded-3xl p-7 border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center">
                2
              </span>
              <h4 className="text-base font-bold text-slate-900 font-heading">Request Documentation Support</h4>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Submit an inquiry or order for State Certificate of Origin processing, birth attestations, JAMB CAPS login recovery, or solved past question materials.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('services')}
              className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-colors cursor-pointer text-center"
            >
              Browse Services Desk
            </button>
          </div>

          {/* Step 3 */}
          <div className="bg-white rounded-3xl p-7 border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center">
                3
              </span>
              <h4 className="text-base font-bold text-slate-900 font-heading">Consult an Advisor</h4>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Send a direct message or voice note to our advisory desk for individualized procedural guidance tailored to your specific academic profile.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('messages')}
              className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer text-center shadow-xs"
            >
              Message Consultation Desk
            </button>
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 text-white rounded-3xl p-8 sm:p-12 border border-blue-600 shadow-xl flex flex-col lg:flex-row items-center justify-between gap-8">
        <div className="max-w-xl space-y-2 text-center lg:text-left">
          <h3 className="text-2xl sm:text-3xl font-extrabold font-heading">
            Need Guidance on Your Application?
          </h3>
          <p className="text-blue-100 text-xs sm:text-sm leading-relaxed">
            Browse our verified screening resources, explore available documentation assistance, or message our advisory desk directly.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('admissions')}
            className="px-5 py-3 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl transition-colors border border-white/20 cursor-pointer"
          >
            Admission Guides
          </button>
          <button
            type="button"
            onClick={() => onNavigate('services')}
            className="px-5 py-3 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl transition-colors border border-white/20 cursor-pointer"
          >
            Services Desk
          </button>
          <button
            type="button"
            onClick={() => onNavigate('orders')}
            className="px-5 py-3 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl transition-colors border border-white/20 cursor-pointer flex items-center gap-1.5"
          >
            <PackageCheck className="w-3.5 h-3.5" />
            <span>Track Order</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('messages')}
            className="px-6 py-3 bg-white text-blue-700 text-xs font-extrabold rounded-xl shadow-lg hover:bg-blue-50 transition-colors shrink-0 flex items-center gap-1.5 cursor-pointer"
          >
            <span>Message Consultation Desk</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>
    </div>
  );
};
