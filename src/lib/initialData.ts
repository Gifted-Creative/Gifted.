import { 
  Article, 
  Category, 
  EducationalService, 
  Scholarship, 
  UniversityCutoff, 
  Question, 
  Comment, 
  ServiceOrder, 
  Subscriber, 
  SiteSettings, 
  SiteStats, 
  StudentProfile, 
  FriendRequest, 
  DirectMessage, 
  AppNotification 
} from '../types';

// Authentic Generated & Relevant Visual Assets
import unilorinGateImg from '../assets/images/unilorin_campus_gate_1788599566051.jpg';
import unilorinSenateImg from '../assets/images/unilorin_senate_hall_1788599665402.jpg';
import jambCbtImg from '../assets/images/jamb_cbt_portal_1788599584284.jpg';
import nelfundImg from '../assets/images/nelfund_student_fund_1788599599844.jpg';

export const initialStats: SiteStats = {
  studentsHelped: '2,000+',
  screeningAccuracy: '98.4%',
  scholarshipsWon: '150+ Awardees',
  admissionsSupport: '24/7 Priority',
};

export const initialSettings: SiteSettings = {
  siteName: 'Gifted Educational Consultants',
  tagline: 'Nigeria’s Trusted Gateway for JAMB, Post-UTME, Admissions, Scholarships & Academic Advisory',
  announcementText: '🔥 2026/2027 UNILORIN, UNILAG & UI Post-UTME Screening Guidelines are now released. Verify your JAMB CAPS O\'Level upload before deadline!',
  announcementActive: true,
  announcementLink: '/admissions',
  announcementType: 'breaking',
  whatsappNumber: '08134625695',
  whatsappChannelUrl: 'https://whatsapp.com/channel/0029VbBf2SP5a246eDe8XZ27',
  contactEmail: 'olaobanifemi@gmail.com',
  contactPhone: '+234 813 462 5695',
  officeAddress: 'University Road, Tanke Junction, Ilorin, Kwara State, Nigeria',
  currentAcademicSession: '2026/2027',
  enableComments: true,
  enableStudentQuestions: true,
};

export const initialCategories: Category[] = [
  {
    id: 'cat-1',
    slug: 'jamb-utme',
    name: 'JAMB & UTME Updates',
    description: 'Registration dates, syllabus, official novel review, subject combinations, and CBT prep tips.',
    iconName: 'BookOpen',
    articleCount: 14,
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  },
  {
    id: 'cat-2',
    slug: 'post-utme-admissions',
    name: 'Post-UTME & Admissions',
    description: 'Cut-off marks, departmental quotas, screening dates, catchment areas, and merit lists.',
    iconName: 'GraduationCap',
    articleCount: 22,
    badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
  },
  {
    id: 'cat-3',
    slug: 'jamb-caps',
    name: 'JAMB CAPS & O\'Level',
    description: 'O’Level upload verification, transfer approval, change of course, and admission acceptance guides.',
    iconName: 'CheckCircle2',
    articleCount: 11,
    badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  },
  {
    id: 'cat-4',
    slug: 'scholarships',
    name: 'Scholarships & Grants',
    description: 'Federal Govt, NNPC, Chevron, MTN, NLNG, and International fully-funded scholarship opportunities.',
    iconName: 'Award',
    articleCount: 18,
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
  },
  {
    id: 'cat-5',
    slug: 'waec-neco',
    name: 'WAEC & NECO Guides',
    description: 'SSCE syllabus, exam timetables, result release dates, remarking procedures, and combination rules.',
    iconName: 'FileText',
    articleCount: 8,
    badgeColor: 'bg-rose-100 text-rose-800 border-rose-200',
  },
  {
    id: 'cat-6',
    slug: 'study-abroad',
    name: 'Study Abroad & PG',
    description: 'Master’s scholarships, Erasmus Mundus, Commonwealth, visa guidelines, and GRE/IELTS waivers.',
    iconName: 'Globe',
    articleCount: 9,
    badgeColor: 'bg-purple-100 text-purple-800 border-purple-200',
  },
  {
    id: 'cat-7',
    slug: 'past-questions',
    name: 'Past Questions & Prep',
    description: 'Verified Post-UTME and JAMB past questions with detailed step-by-step solutions.',
    iconName: 'FileQuestion',
    articleCount: 15,
    badgeColor: 'bg-teal-100 text-teal-800 border-teal-200',
  },
  {
    id: 'cat-8',
    slug: 'campus-news',
    name: 'Campus Life & Career',
    description: 'Academic survival guides, CGPA calculation, course reviews, and career counseling.',
    iconName: 'Compass',
    articleCount: 12,
    badgeColor: 'bg-cyan-100 text-cyan-800 border-cyan-200',
  },
];

export const initialArticles: Article[] = [
  {
    id: 'art-unilorin-rectification-2026',
    slug: 'unilorin-commences-rectification-of-post-utme-screening-details',
    title: 'UNILORIN Commences Rectification of Post-UTME Screening Details',
    excerpt: 'The University of Ilorin (UNILORIN) officially opens the rectification window for all 2026/2027 Post-UTME applicants with discrepancies in their screening slips, O’Level results, or course combinations.',
    content: `## Official Screening Rectification Notice

The management of the University of Ilorin (UNILORIN) has officially opened the rectification window for candidates who encountered errors or discrepancies during the initial 2026/2027 Post-UTME registration exercise. Candidates who experienced issues with wrong subject combinations, omitted secondary school sittings, or mismatched JAMB registration numbers are advised to take immediate action.

Candidates must note that **Mandatory Biodata Reconciliation** must be concluded before the final screening compilation closes. Ensure your O'Level grades match your verified JAMB CAPS profile and that all uploaded certificates are legible.

To access the correction portal, visit the [UNILORIN Official Undergraduate Portal](https://uilugportal.unilorin.edu.ng) and log in using your UTME registration number and surname as password.

> 💡 **Gifted Educational Advisory Notice:** Students requiring screening guidance can contact the Gifted admissions desk on WhatsApp (08134625695) for verified clearance advice.`,
    coverImage: unilorinGateImg,
    category: 'Post-UTME & Admissions',
    categorySlug: 'admissions',
    tags: ['UNILORIN', 'Post-UTME', 'Rectification', 'JAMB CAPS', 'Screening 2026'],
    author: {
      name: 'Obanifemi Gifted',
      role: 'Lead Admissions Strategist',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      bio: 'Over 8 years guiding thousands of students into Nigerian Federal Universities and managing student scholarship advisories.',
    },
    publishedAt: '2026-08-26T09:00:00Z',
    updatedAt: '2026-08-26T09:00:00Z',
    readTimeMinutes: 4,
    viewsCount: 3120,
    likesCount: 295,
    featured: true,
    breaking: true,
    allowComments: true,
  },
  {
    id: 'art-1',
    slug: 'august-nelfund-upkeep-nans-president-assures-beneficiaries',
    title: 'August NELFUND Upkeep: NANS President Assures Beneficiaries',
    excerpt: 'National Association of Nigerian Students (NANS) President gives firm assurance to student beneficiaries across federal and state tertiary institutions regarding the disbursement of their August 2026 monthly upkeep allowance.',
    content: `
      <h2>📢 NANS Leadership Steps In on August NELFUND Upkeep Disbursal</h2>
      <p>The leadership of the National Association of Nigerian Students (NANS), led by the National President, has issued an official public briefing to reassure thousands of tertiary institution beneficiaries regarding the disbursement of the August 2026 monthly upkeep stipend (₦20,000) under the Nigerian Education Loan Fund (NELFUND).</p>
      
      <p>Following anxiety among Nigerian students awaiting their monthly living allowance across various federal and state universities, polytechnics, and colleges of education, the student leadership confirmed that institutional validation and fund reconciliation with NELFUND and commercial banking partners are in their concluding stages.</p>

      <h3>Key Highlights from the NANS President's Briefing</h3>
      <ul>
        <li><strong>Institutional Verification Concluded:</strong> NELFUND has finalized data reconciliation with registrar offices and student affairs divisions across participating institutions to verify active enrollment status.</li>
        <li><strong>Direct Commercial Bank Disbursements:</strong> Beneficiaries whose institutional tuition loans have already been approved and credited to their institutions will receive their ₦20,000 monthly upkeep directly in their validated commercial bank accounts.</li>
        <li><strong>Resolution of Processing Backlogs:</strong> Tertiary institutions that recently commenced their academic sessions or experienced minor administrative list validation delays are being given expedited clearance for bulk batch disbursement.</li>
        <li><strong>Account Details &amp; BVN Verification:</strong> All beneficiaries are strictly urged to ensure that their bank account name corresponds identically with their Bank Verification Number (BVN) and registered student portal profile to eliminate payment bounce-backs.</li>
      </ul>

      <h3>How to Check Your NELFUND Disbursement Status</h3>
      <ol>
        <li>Visit the official NELFUND student portal at <em>nelf.gov.ng</em>.</li>
        <li>Log in with your registered candidate Email Address and Password.</li>
        <li>Navigate to the <strong>"My Applications"</strong> dashboard.</li>
        <li>Check the status indicator under <strong>"Monthly Upkeep Allowance"</strong>:
          <ul>
            <li><strong>Verified / Approved:</strong> Your application has passed institutional clearance and is queued for bank settlement.</li>
            <li><strong>Disbursed:</strong> Funds have been transmitted through the central payment gateway to your commercial bank.</li>
            <li><strong>Pending Institutional Review:</strong> Contact your institution's NELFUND / Student Affairs desk for prompt verification.</li>
          </ul>
        </li>
      </ol>

      <div class="bg-blue-50 border-l-4 border-blue-600 p-4 my-6 rounded-r-xl">
        <h4 class="font-bold text-blue-900 mb-1">💡 Gifted Educational Consultants Student Support Advisory</h4>
        <p class="text-blue-800 text-sm">Students requiring clearance documentation support, state/LGA origin attestation, or academic advisory can reach out to our dedicated consultation desk on WhatsApp (<strong>08134625695</strong>) for swift guidance.</p>
      </div>
    `,
    coverImage: nelfundImg,
    category: 'Scholarships & Grants',
    categorySlug: 'scholarships',
    tags: ['NELFUND', 'NANS', 'Student Upkeep', 'August Stipend', 'Federal Loan', 'Undergraduates'],
    author: {
      name: 'Obanifemi Gifted',
      role: 'Lead Admissions Strategist',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      bio: 'Over 8 years guiding thousands of students into Nigerian Federal Universities and managing student scholarship advisories.',
    },
    publishedAt: '2026-08-25T08:00:00Z',
    updatedAt: '2026-08-25T10:00:00Z',
    readTimeMinutes: 4,
    viewsCount: 5240,
    likesCount: 412,
    featured: true,
    breaking: true,
    allowComments: true,
  },
  {
    id: 'art-2',
    slug: 'jamb-introduces-online-olevel-result-upload-system',
    title: 'JAMB Introduces Online O’Level Result Upload System',
    excerpt: 'The Joint Admissions and Matriculation Board (JAMB) rolls out a seamless online O’Level result upload module, enabling candidates to upload and verify WAEC, NECO, and NABTEB results online without physical CBT centre queues.',
    content: `
      <h2>🎓 Major Breakthrough: JAMB Upgrades O’Level Upload Architecture</h2>
      <p>In a landmark development aimed at eliminating extortion, lengthy queues, and logistical hurdles at Computer-Based Test (CBT) centres, the Joint Admissions and Matriculation Board (JAMB) has officially rolled out an online O’Level result upload module on the official JAMB e-Facility portal.</p>
      
      <p>Prior to this update, candidates with "Awaiting Results" (AR) were mandatorily required to physically visit accredited JAMB CBT centres to upload newly released WAEC, NECO, or NABTEB results to the Central Admissions Processing System (JAMB CAPS). The new online system allows real-time automated verification against examination council databases.</p>

      <h3>Key Features of the New Online Upload System</h3>
      <ul>
        <li><strong>Direct API Verification with WAEC &amp; NECO:</strong> Candidate grades are verified instantly using the examination council e-result scratch card PIN or token.</li>
        <li><strong>Instant JAMB CAPS Synchronization:</strong> Once submitted and verified online, candidate grades reflect in real-time under the "My O'Level" tab on JAMB CAPS.</li>
        <li><strong>Support for Single and Combined Sittings:</strong> Candidates can upload a single sitting (5 core subjects) or combine two sittings (e.g. WAEC + NECO or WAEC May/June + WAEC GCE).</li>
        <li><strong>Fraud Prevention &amp; Grade Security:</strong> The automated system rejects doctored or manipulated grades, ensuring institutions receive 100% authentic academic transcripts for screening.</li>
      </ul>

      <h3>Step-by-Step Guide to Uploading O’Level Results Online</h3>
      <ol>
        <li>Visit the official JAMB e-Facility portal at <em>efacility.jamb.gov.ng</em>.</li>
        <li>Log in with your registered candidate Email Address and Password.</li>
        <li>Locate and click on <strong>"Upload O'Level Results (WAEC/NECO/NABTEB)"</strong>.</li>
        <li>Select the Examination Type (e.g. WASSCE May/June, NECO SSCE, NABTEB).</li>
        <li>Enter your 10-digit Examination Number and Examination Year.</li>
        <li>Enter your e-result Checker Card Serial Number and PIN / Token.</li>
        <li>Review the fetched grades and click <strong>"Verify and Submit to JAMB CAPS"</strong>.</li>
        <li>Print the confirmation receipt slip for your university post-UTME screening file.</li>
      </ol>

      <div class="bg-emerald-50 border-l-4 border-emerald-600 p-4 my-6 rounded-r-xl">
        <h4 class="font-bold text-emerald-900 mb-1">✅ CAPS Status Verification Notice</h4>
        <p class="text-emerald-800 text-sm">Always log in to CAPS via Desktop Mode in Google Chrome after 24 hours to confirm that your status has updated from "Awaiting Result" to your actual grades.</p>
      </div>
    `,
    coverImage: jambCbtImg,
    category: 'JAMB CAPS & O\'Level',
    categorySlug: 'jamb-caps',
    tags: ['JAMB', 'O\'Level Upload', 'WAEC', 'NECO', 'JAMB CAPS', 'Admission 2026'],
    author: {
      name: 'Adewale David',
      role: 'JAMB & CAPS Specialist',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
      bio: 'Senior Technical Analyst specializing in JAMB CAPS operations, candidate data reconciliation, and CBT infrastructure.',
    },
    publishedAt: '2026-08-24T11:30:00Z',
    updatedAt: '2026-08-24T14:00:00Z',
    readTimeMinutes: 5,
    viewsCount: 4890,
    likesCount: 388,
    featured: false,
    breaking: true,
    allowComments: true,
  },
  {
    id: 'art-3',
    slug: 'unilorin-set-to-welcome-2026-2027-fresh-students',
    title: 'UNILORIN Set to Welcome 2026/2027 Fresh Students',
    excerpt: 'The University of Ilorin (UNILORIN) concludes preparations to receive newly admitted 100-level and Direct Entry candidates for the 2026/2027 academic session, rolling out orientation, hostel balloting, and clearance schedules.',
    content: `
      <h2>🏫 University of Ilorin Prepares for 2026/2027 Freshers Resumption</h2>
      <p>The University of Ilorin (Better By Far) management has finalized operational schedules, hostel accommodation balloting timelines, and faculty registration protocols as the institution prepares to welcome over 12,000 newly admitted undergraduate and Direct Entry students for the 2026/2027 academic session.</p>

      <h3>Essential Clearance Documents for New Students</h3>
      <p>All newly admitted students are advised to assemble original and photocopied sets of the following mandatory screening documents before arrival at the university main campus:</p>
      <ul>
        <li><strong>JAMB Original Admission Letter:</strong> Clear institutional copy and student copy printed in full colour.</li>
        <li><strong>UNILORIN Pre-Admission Screening Slip:</strong> Final printout showing verified composite aggregate score.</li>
        <li><strong>O’Level Result Certificate / Online Statement:</strong> WAEC, NECO, or NABTEB with minimum five credit passes in required subjects.</li>
        <li><strong>State Certificate of Origin / LGA Identification:</strong> Authentic letter from your local government headquarters.</li>
        <li><strong>National Population Commission (NPC) Birth Certificate:</strong> Or statutory court age declaration.</li>
        <li><strong>Medical Screening Clearance Slip:</strong> Conducted at the UNILORIN University Health Centre.</li>
        <li><strong>Passports Photographs:</strong> 12 copies of recent passport photographs on plain red or white background.</li>
      </ul>

      <h3>Orientation Week &amp; Hostel Balloting</h3>
      <p>The Student Affairs Division has scheduled a compulsory 1-week university-wide orientation program. Activities will include briefings from the Vice-Chancellor, Dean of Student Affairs, University Librarian, and faculty deans. Freshers will also receive guidance on course credit registration, calculating Grade Point Average (GPA), campus security guidelines, and student portal navigation.</p>

      <div class="bg-amber-50 border-l-4 border-amber-500 p-4 my-6 rounded-r-xl">
        <h4 class="font-bold text-amber-900 mb-1">🏠 Off-Campus Accommodation Advisory</h4>
        <p class="text-amber-800 text-sm">Students seeking private off-campus accommodation in Tanke, Sanrab, Tipper Garage, or University Road are strongly cautioned against unverified online agents. Always inspect premises physically and verify through accredited channels.</p>
      </div>
    `,
    coverImage: unilorinGateImg,
    category: 'Post-UTME & Admissions',
    categorySlug: 'post-utme-admissions',
    tags: ['UNILORIN', 'Freshers 2026', 'Resumption', 'Orientation', 'Hostel Clearance', '100L'],
    author: {
      name: 'Obanifemi Gifted',
      role: 'Lead Admissions Strategist',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      bio: 'Over 8 years guiding thousands of students into Nigerian Federal Universities and managing academic clearance procedures.',
    },
    publishedAt: '2026-08-23T09:15:00Z',
    updatedAt: '2026-08-23T12:30:00Z',
    readTimeMinutes: 5,
    viewsCount: 4320,
    likesCount: 345,
    featured: false,
    breaking: true,
    allowComments: true,
  },
  {
    id: 'art-4',
    slug: 'unilorin-closes-application-editing-on-portal',
    title: 'UNILORIN Closes Application Editing on Portal',
    excerpt: 'University of Ilorin announces the official deadline and closure of bio-data, course change, and O’Level grade corrections on the Pre-Admission Screening Portal for the 2026/2027 cycle.',
    content: `
      <h2>⚠️ Official Closure of UNILORIN Pre-Admission Screening Portal Editing</h2>
      <p>The management of the University of Ilorin (UNILORIN), through the Directorate of Academic Planning and ICT, has officially brought to an end the window for candidates to edit, correct, or modify their submitted data on the pre-admission screening registration portal for the 2026/2027 admission exercise.</p>
      
      <p>With the editing portal closed, all submitted UTME scores, O'Level subject grades, exam numbers, and course selections have been locked for aggregate score computations and institutional recommendation processing.</p>

      <h3>What Happens After Portal Closure?</h3>
      <ol>
        <li><strong>Aggregate Score Compilation &amp; Departmental Ranking:</strong> The central admission committee will generate departmental ranking sheets based on the 50% UTME + 50% O'Level scoring formula.</li>
        <li><strong>Generation of 1st Batch Merit List:</strong> Candidates who met or surpassed the merit cut-off marks for their chosen programs are submitted to JAMB CAPS for approval.</li>
        <li><strong>Catchment Area &amp; Concession Allocation:</strong> Candidates from Kwara, Kogi, Oyo, Osun, Ondo, Ekiti, and other catchment states will be considered under catchment area quotas.</li>
        <li><strong>Transfer List &amp; Change of Program:</strong> Candidates whose aggregates fall just below their first-choice competitive courses (e.g. Medicine, Nursing, Law) will receive automated transfer recommendations on JAMB CAPS to related programs (Biochemistry, Physiology, Anatomy, Criminology).</li>
      </ol>

      <h3>Next Action Steps for Candidates</h3>
      <ul>
        <li><strong>Check JAMB CAPS Daily:</strong> Regularly log in to CAPS via Desktop Site on Chrome to monitor whether your status changes to <em>"Recommended"</em> or <em>"Approved"</em>.</li>
        <li><strong>Ensure O'Level is Uploaded on CAPS:</strong> UNILORIN cannot propose a candidate whose CAPS profile lacks verified O'Level grades.</li>
        <li><strong>Do Not Accept Dubious Upgrading Offers:</strong> Disregard fraudulent individuals claiming they can alter or upgrade UNILORIN aggregate scores on the backend.</li>
      </ul>
    `,
    coverImage: unilorinSenateImg,
    category: 'Post-UTME & Admissions',
    categorySlug: 'post-utme-admissions',
    tags: ['UNILORIN', 'Portal Closure', 'Pre-Admission', 'Screening Slip', 'Merit List', 'Cut-off Marks'],
    author: {
      name: 'Obanifemi Gifted',
      role: 'Lead Admissions Strategist',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      bio: 'Over 8 years guiding thousands of students into Nigerian Federal Universities and managing academic clearance procedures.',
    },
    publishedAt: '2026-08-22T14:00:00Z',
    updatedAt: '2026-08-22T16:45:00Z',
    readTimeMinutes: 4,
    viewsCount: 3950,
    likesCount: 310,
    featured: false,
    breaking: true,
    allowComments: true,
  }
];

export const initialServices: EducationalService[] = [
  {
    id: 'serv-1',
    title: 'State Certificate of Origin — All States',
    slug: 'state-certificate-of-origin',
    shortDesc: 'Official LGA/State of Origin identification certificate processing for all 36 Nigerian states & FCT.',
    fullDesc: 'We assist with legitimate local government identification letters and state certificates of origin across all 36 states of Nigeria. Indispensable for university admission clearance, scholarship verification, and civil service screening.',
    price: 0,
    formattedPrice: 'Price on Request',
    iconName: 'ShieldCheck',
    features: [
      'Authentic LGA Letter & State of Origin attestation',
      'Fast-track issuance across all 36 Nigerian states & FCT',
      'Accepted by all Federal, State & Private universities',
      'Scanned high-resolution PDF + physical delivery options',
    ],
    turnaround: '24 – 48 Hours',
    popular: true,
    tag: 'All 36 States',
  },
  {
    id: 'serv-2',
    title: 'Birth Certificate Processing',
    slug: 'birth-certificate-processing',
    shortDesc: 'National Population Commission (NPC) birth certificate & birth attestation letter processing.',
    fullDesc: 'Official NPC birth certificate and age attestation processing for tertiary institution admission clearances, NYSC mobilization, and visa applications.',
    price: 0,
    formattedPrice: 'Price on Request',
    iconName: 'FileText',
    features: [
      'Official National Population Commission (NPC) certification',
      'Valid for JAMB, Post-UTME clearance & NYSC mobilization',
      'Express verification and electronic delivery',
      'Error-free biodata matching with NIN and WAEC/NECO',
    ],
    turnaround: '24 – 48 Hours',
    popular: false,
    tag: 'NPC Certified',
  },
  {
    id: 'serv-3',
    title: 'JAMB CAPS Access Recovery',
    slug: 'jamb-caps-access-recovery',
    shortDesc: 'Recovery of lost CAPS login, password reset, profile code retrieval & email linking.',
    fullDesc: 'Quick resolution for candidates locked out of their JAMB Central Admission Processing System (CAPS). We recover profile passwords, link functional Gmail accounts, and retrieve SMS profile codes.',
    price: 0,
    formattedPrice: 'Price on Request',
    iconName: 'RefreshCw',
    features: [
      'JAMB CAPS profile password reset & reactivation',
      'Email address unlinking and updated email binding',
      'Profile code generation & SMS retrieval support',
      'Direct verification of admission status & transfer approval',
    ],
    turnaround: '1 – 3 Hours',
    popular: true,
    tag: 'Emergency Desk',
  },
  {
    id: 'serv-4',
    title: 'Admission Consultation',
    slug: 'admission-consultation',
    shortDesc: '1-on-1 private strategy session with Lead Strategist Obanifemi Gifted on admission tactics.',
    fullDesc: 'Strategic guidance on navigating competitive courses, low JAMB aggregate scores, catchment area advantages, change of course options, and university transfer policies.',
    price: 0,
    formattedPrice: 'Price on Request',
    iconName: 'PhoneCall',
    features: [
      'Direct private consultation via WhatsApp / Phone / Google Meet',
      'Personalized course & institution aggregate score evaluation',
      'Action plan to secure admission in current academic session',
      'Guidance on scholarship applications & supplementary lists',
    ],
    turnaround: 'Scheduled Same Day',
    popular: true,
    tag: 'Lead Consultant',
  },
  {
    id: 'serv-5',
    title: 'Post-UTME Registration (UNILORIN & Other Schools)',
    slug: 'post-utme-registration-unilorin-other-schools',
    shortDesc: 'Error-free screening registration for UNILORIN, UNILAG, UI, OAU, LASU, KWASU & other institutions.',
    fullDesc: 'Full pre-admission screening registration handling: aggregate score projection, proper O\'Level grading entry, passport and document formatting according to institutional specifications.',
    price: 0,
    formattedPrice: 'Price on Request',
    iconName: 'CheckSquare',
    features: [
      'Step-by-step registration on official university portals',
      'Aggregate score calculation & catchment optimization',
      'Proper document compression and clear passport formatting',
      'High-resolution printable screening slip delivered',
    ],
    turnaround: '1 – 2 Hours',
    popular: true,
    tag: 'UNILORIN Specialist',
  },
  {
    id: 'serv-6',
    title: 'Post-UTME Past Questions & Solutions',
    slug: 'post-utme-past-questions',
    shortDesc: '10 to 15 years authentic solved past questions with detailed explanatory notes and CBT practice guide.',
    fullDesc: 'Comprehensive, verified Post-UTME past questions and answers with step-by-step solutions for UNILORIN, UNILAG, UI, OAU, LASU, FUTA, ABU and all major institutions.',
    price: 0,
    formattedPrice: 'Price on Request',
    iconName: 'FileText',
    features: [
      '10+ years verified questions with step-by-step solutions',
      'High-frequency topics and institutional question patterns',
      'Instant high-quality PDF delivery via WhatsApp & Email',
      'Bonus exam-day strategy and time management tips',
    ],
    turnaround: 'Instant Delivery',
    popular: true,
    tag: 'High Pass Rate',
  },
  {
    id: 'serv-7',
    title: 'JAMB Change of Course / Institution',
    slug: 'jamb-change-of-course-institution',
    shortDesc: 'Official JAMB portal processing, strategic institution selection & instant colored slip delivery.',
    fullDesc: 'We handle your official JAMB change of first, second, third, and fourth choice institutions and programs on the central portal with zero error and optimal cut-off alignment.',
    price: 0,
    formattedPrice: 'Price on Request',
    iconName: 'RefreshCw',
    features: [
      'Official JAMB e-Facility portal processing',
      'Cut-off and subject combination compatibility review',
      'Original colored JAMB change slip PDF sent instantly',
      'Reflection verification on candidate CAPS profile',
    ],
    turnaround: '1 – 2 Hours',
    popular: true,
    tag: 'Most Requested',
  },
  {
    id: 'serv-8',
    title: 'Online Screening Registration',
    slug: 'online-screening-registration',
    shortDesc: 'Comprehensive online screening registration for Universities, Polytechnics and Colleges of Education.',
    fullDesc: 'End-to-end registration for tertiary institutions conducting non-exam online screening (point grading system). We ensure correct grading entry for maximum aggregate points.',
    price: 0,
    formattedPrice: 'Price on Request',
    iconName: 'CheckSquare',
    features: [
      'Point-system aggregate calculation and optimization',
      'Error-free bio-data and O\'Level grade entries',
      'Document uploads (birth certificate, LGA identification, etc.)',
      'Printable registration slip generated and sent',
    ],
    turnaround: '2 – 4 Hours',
    popular: false,
    tag: 'All Institutions',
  },
  {
    id: 'serv-9',
    title: 'WAEC / NECO Scratch Cards & Result Check Tokens',
    slug: 'waec-neco-scratch-cards',
    shortDesc: 'Instant PIN & Serial Number delivery for checking WAEC, NECO, and NABTEB examination results.',
    fullDesc: 'Authentic WAEC, NECO, and NABTEB result checker e-PINs and serials delivered instantly via WhatsApp. Check current and past year secondary school results safely.',
    price: 0,
    formattedPrice: 'Price on Request',
    iconName: 'ShieldCheck',
    features: [
      '100% genuine e-PINs direct from examining councils',
      'Instant automated dispatch to WhatsApp / Email / SMS',
      'Free result verification and PDF printing assistance',
      'Bulk purchase discounts available for schools & tutors',
    ],
    turnaround: 'Instant Delivery',
    popular: true,
    tag: 'Instant PIN',
  },
  {
    id: 'serv-10',
    title: 'WAEC / NECO Certificate Services',
    slug: 'waec-neco-certificate-services',
    shortDesc: 'Original SSCE certificate collection assistance, result confirmation & digital verification.',
    fullDesc: 'Assistance with retrieving original secondary school certificates, WAEC/NECO result confirmation letters for universities, and council attestation requests.',
    price: 0,
    formattedPrice: 'Price on Request',
    iconName: 'FileText',
    features: [
      'Certificate confirmation letter processing for institutions',
      'Council statement of result retrieval support',
      'Error verification and name/DOB discrepancy counseling',
      'Express courier delivery options available',
    ],
    turnaround: '2 – 5 Days',
    popular: false,
    tag: 'Official Council',
  },
  {
    id: 'serv-11',
    title: 'Original JAMB Result Printing',
    slug: 'original-jamb-result-printing',
    shortDesc: 'Official colored JAMB result slip with candidate passport photograph for admission screening.',
    fullDesc: 'Printing of authentic, high-resolution original JAMB result slip with candidate photo directly from the official portal. Mandatory requirement for university screening.',
    price: 0,
    formattedPrice: 'Price on Request',
    iconName: 'FileText',
    features: [
      'Full colored original slip with embedded passport photograph',
      'Watermarked and verified directly from JAMB database',
      'Delivered in print-ready PDF format to WhatsApp/Email',
      'All exam years (current and past years) supported',
    ],
    turnaround: '15 – 30 Minutes',
    popular: true,
    tag: 'Screening Requirement',
  },
  {
    id: 'serv-12',
    title: 'Admission Letter Printing (JAMB & School)',
    slug: 'admission-letter-printing',
    shortDesc: 'Official JAMB admission letter and Institutional provisional admission offer letter printing.',
    fullDesc: 'Complete printing of official JAMB admission letter (Institution & Candidate copy) and university admission offer letters necessary for clearance and NYSC mobilization.',
    price: 0,
    formattedPrice: 'Price on Request',
    iconName: 'FileText',
    features: [
      'Full set: Candidate copy & Institution copy generated',
      'Clear official barcode & JAMB registrar stamp',
      'Institutional portal admission offer letter retrieval',
      'Direct PDF delivery for instant printing',
    ],
    turnaround: '30 Minutes',
    popular: true,
    tag: 'Essential Clearance',
  },
  {
    id: 'serv-13',
    title: 'Acceptance Fee Payment',
    slug: 'acceptance-fee-payment',
    shortDesc: 'Remita RRR generation, secure portal settlement, and official acceptance receipt generation.',
    fullDesc: 'Hassle-free payment of non-refundable university acceptance fees. We generate official Remita or school-specific payment invoices, make payment, and deliver your verified receipt.',
    price: 0,
    formattedPrice: 'Price on Request',
    iconName: 'ShieldCheck',
    features: [
      'Instant RRR generation on institutional billing portals',
      'Secure payment processing with zero deduction failure',
      'Official university acceptance receipt and clearance slip',
      'Confirmation of admission slot lock-in',
    ],
    turnaround: '1 Hour',
    popular: false,
    tag: 'Fast & Secure',
  },
  {
    id: 'serv-14',
    title: 'School Fees Payment & Course Registration',
    slug: 'school-fees-payment-course-registration',
    shortDesc: 'Tuition fees payment, portal activation, course registration & faculty clearance support.',
    fullDesc: 'End-to-end semester/session school fees payment, hostel accommodation booking support, course credit registration, and faculty screening clearance guidance.',
    price: 0,
    formattedPrice: 'Price on Request',
    iconName: 'ShieldCheck',
    features: [
      'Official school fees invoice generation and settlement',
      'Approved course form registration (core & elective credits)',
      'Hostel application and portal fee payment support',
      'Official printable receipts and course form PDFs',
    ],
    turnaround: '2 – 4 Hours',
    popular: false,
    tag: 'Student Support',
  },
  {
    id: 'serv-15',
    title: 'NIN Slip Retrieval',
    slug: 'nin-slip-retrieval',
    shortDesc: 'National Identity Number (NIN) slip reprint, verification & tracking ID retrieval.',
    fullDesc: 'Quick retrieval and reprint of lost or faded NIN slips with verified 11-digit NIN, barcode, and photo for JAMB registration, bank verification, and university screening.',
    price: 0,
    formattedPrice: 'Price on Request',
    iconName: 'FileText',
    features: [
      'Official NIMC database retrieval and verification',
      'Premium standard slip reprint with sharp QR code',
      'Phone number linking and verification check',
      'Print-ready high resolution PDF sent to WhatsApp',
    ],
    turnaround: '30 Minutes',
    popular: true,
    tag: 'NIMC Verified',
  },
  {
    id: 'serv-16',
    title: 'NIN Plastic Slip & ID Card',
    slug: 'nin-plastic-slip-id-card',
    shortDesc: 'Durable PVC plastic NIN identity card printing with official holographic overlay & QR code.',
    fullDesc: 'High-quality PVC plastic identity card printing for your National Identity Number. Waterproof, pocket-sized, long-lasting card accepted for all official verifications.',
    price: 0,
    formattedPrice: 'Price on Request',
    iconName: 'ShieldCheck',
    features: [
      'Premium durable PVC plastic card (standard ATM size)',
      'Sharp photo reproduction, scannable QR & barcode',
      'Waterproof and long-lasting durability',
      'Nationwide doorstep delivery via courier',
    ],
    turnaround: '24 – 48 Hours',
    popular: false,
    tag: 'Premium PVC',
  },
  {
    id: 'serv-17',
    title: 'Change of Date of Birth (DOB Correction)',
    slug: 'change-of-date-of-birth',
    shortDesc: 'Official DOB correction on JAMB CAPS, NIMC (NIN), and WAEC/NECO examination records.',
    fullDesc: 'Expert regularisation and legal affidavit processing for age discrepancies between NIN, JAMB portal, and O\'Level certificates to prevent disqualification during screening.',
    price: 0,
    formattedPrice: 'Price on Request',
    iconName: 'RefreshCw',
    features: [
      'Affidavit of Age Declaration & newspaper publication guidance',
      'JAMB portal date of birth change processing',
      'NIMC portal modification support',
      'Correction reflected across educational portals',
    ],
    turnaround: '2 – 4 Days',
    popular: false,
    tag: 'Portal Regularization',
  },
  {
    id: 'serv-18',
    title: 'Change of Name Processing',
    slug: 'change-of-name-processing',
    shortDesc: 'Legal change of name, court affidavit, national newspaper publication & portal update.',
    fullDesc: 'Complete name change package for students and graduates: high court affidavit, national daily newspaper publication, and portal update across JAMB, university, and NYSC.',
    price: 0,
    formattedPrice: 'Price on Request',
    iconName: 'FileText',
    features: [
      'High Court sworn affidavit of change of name',
      'Publication in recognized National Daily Newspaper',
      'Full newspaper cutting page delivered in high resolution',
      'Submission to university registrar and JAMB portal',
    ],
    turnaround: '2 – 3 Days',
    popular: false,
    tag: 'Full Legal Package',
  },
  {
    id: 'serv-19',
    title: 'BVN & CAC Services',
    slug: 'bvn-cac-services',
    shortDesc: 'Bank Verification Number regularisation, CAC business name & enterprise registration.',
    fullDesc: 'Assistance with BVN biodata correction, CAC company and educational enterprise registration for student entrepreneurs and corporate educational centers.',
    price: 0,
    formattedPrice: 'Price on Request',
    iconName: 'ShieldCheck',
    features: [
      'Corporate Affairs Commission (CAC) business registration',
      'Official CAC certificate and Status Report generation',
      'BVN name and date of birth correction advisory',
      'Tax Identification Number (TIN) processing',
    ],
    turnaround: '3 – 5 Days',
    popular: false,
    tag: 'Corporate & Finance',
  },
  {
    id: 'serv-20',
    title: 'Court Affidavit Services',
    slug: 'court-affidavit-services',
    shortDesc: 'Sworn court affidavits: Loss of Documents, Declaration of Age, Financial Sponsorship, etc.',
    fullDesc: 'Preparation and processing of official sworn affidavits at High Court/Magistrate Court for lost certificates, loss of SIM/phone, sponsorship letters, and change of data.',
    price: 0,
    formattedPrice: 'Price on Request',
    iconName: 'FileText',
    features: [
      'Official Commissioner for Oaths stamp and seal',
      'Loss of SIM / Certificate / JAMB slip affidavits',
      'Financial sponsorship affidavit for scholarship / visa',
      'Original stamped copy scanned and sent in high quality',
    ],
    turnaround: '24 Hours',
    popular: false,
    tag: 'Court Stamped',
  },
  {
    id: 'serv-21',
    title: 'Reference Letter & Recommendation Support',
    slug: 'reference-letter-recommendation-support',
    shortDesc: 'Professional academic reference letters, recommendation drafts & scholarship essays.',
    fullDesc: 'Custom drafted academic reference letters, motivation statements, and scholarship essays tailored to Nigerian and international grant application requirements.',
    price: 0,
    formattedPrice: 'Price on Request',
    iconName: 'FileText',
    features: [
      'Tailored academic reference & recommendation drafting',
      'Statement of Purpose (SOP) review & proofreading',
      'Scholarship essay alignment with donor criteria',
      'Professional tone and high acceptance rate',
    ],
    turnaround: '24 – 48 Hours',
    popular: false,
    tag: 'Scholarship Ready',
  },
  {
    id: 'serv-22',
    title: 'Verified O’Level Result Upload on JAMB CAPS',
    slug: 'olevel-upload-jamb-caps',
    shortDesc: 'Professional upload at an accredited CBT centre with CAPS verification & screenshot confirmation.',
    fullDesc: 'Ensure your WAEC/NECO/NABTEB grades reflect correctly on your JAMB CAPS profile to prevent admission disqualification. Includes verification check on your portal.',
    price: 0,
    formattedPrice: 'Price on Request',
    iconName: 'UploadCloud',
    features: [
      'Direct upload at accredited JAMB CBT partner centre',
      'Dual check for both 1st and 2nd sitting combinations',
      'CAPS screenshot proof sent to candidate upon reflection',
      'Free O’Level subject combination assessment',
    ],
    turnaround: '24 Hours',
    popular: true,
    tag: 'Essential for Admission',
  },
];

export const initialScholarships: Scholarship[] = [
  {
    id: 'sch-1',
    title: 'NNPC / TotalEnergies National Merit Scholarship Scheme 2026/2027',
    slug: 'nnpc-totalenergies-scholarship',
    provider: 'TotalEnergies EP Nigeria Limited & NNPC',
    category: 'Undergraduate',
    fundingType: 'Cash Grant',
    amount: '₦200,000 / year',
    deadline: 'October 30, 2026',
    isOngoing: true,
    summary: 'Annual merit-based scholarship for registered 100L & 200L Nigerian students in accredited universities across all states.',
    eligibility: [
      'Must be a registered full-time 100L or 200L undergraduate in a recognized Nigerian university',
      'Possess minimum of 5 credits in WAEC/NECO/SSCE in one sitting',
      'Minimum UTME score of 200',
      'Maintain good academic standing (minimum 3.0 CGPA)',
    ],
    requirements: [
      'Passport photograph with white background',
      'JAMB Original Result Slip',
      'University Admission Letter',
      'O’Level Result Certificate',
      'Certificate of Origin from Local Government',
    ],
    applicationLink: 'https://scholarships.totalenergies.com',
    featured: true,
  },
  {
    id: 'sch-2',
    title: 'MTN Foundation Science and Technology Scholarship (STS Phase 15)',
    slug: 'mtn-foundation-sts-scholarship',
    provider: 'MTN Nigeria Communications Plc',
    category: 'Undergraduate',
    fundingType: 'Cash Grant',
    amount: '₦300,000 / year',
    deadline: 'November 15, 2026',
    isOngoing: true,
    summary: 'Aimed at recognizing and rewarding high-performing 200L STEM students in Nigerian Federal and State public tertiary institutions.',
    eligibility: [
      'Must be in 200 Level (second year) of study in a public tertiary institution',
      'CGPA of at least 3.5 on a 5-point scale (or 3.0 on a 4-point scale)',
      'Studying accredited STEM courses (Engineering, Computer Science, Mathematics, Physical & Biological Sciences)',
    ],
    requirements: [
      'Valid Student Identity Card',
      'Recent Passport Photograph',
      'Certified Statement of Result / CGPA Transcript for 100L signed by HOD',
    ],
    applicationLink: 'https://www.mtn.ng/scholarships',
    featured: true,
  },
  {
    id: 'sch-3',
    title: 'Erasmus Mundus Joint Masters Degree (EMJM) European Union Scholarships 2027',
    slug: 'erasmus-mundus-masters-scholarship',
    provider: 'European Commission (EU)',
    category: 'International',
    fundingType: 'Fully Funded',
    amount: 'Full Tuition + €1,400 Monthly Stipend + Flights',
    deadline: 'January 15, 2027',
    isOngoing: true,
    summary: 'Prestigious full scholarship for international graduates to undertake a 2-year Master’s program across minimum 2 European countries.',
    eligibility: [
      'Bachelor’s degree with minimum Second Class Upper (2:1) or strong 2:2 with relevant professional track record',
      'Open to applicants worldwide with no age limit',
      'English proficiency certificate (many accept university English medium of instruction letter)',
    ],
    requirements: [
      'Academic Transcripts & Degree Certificate',
      'Two Academic Reference Letters',
      'Statement of Purpose (SOP) tailored to program catalog',
      'Standard Europass CV',
      'International Passport Data Page',
    ],
    applicationLink: 'https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus_en',
    featured: true,
  },
  {
    id: 'sch-4',
    title: 'Nigeria LNG (NLNG) Post-Primary & Undergraduate Scholarship Schemes',
    slug: 'nlng-undergraduate-scholarship',
    provider: 'Nigeria LNG Limited',
    category: 'Undergraduate',
    fundingType: 'Cash Grant',
    amount: '₦400,000 / year',
    deadline: 'December 5, 2026',
    isOngoing: false,
    summary: 'Open to first-year (100L) students enrolled in recognized Nigerian universities with outstanding academic track records.',
    eligibility: [
      'Must be a verified 100 Level student in a recognized Nigerian Federal or State university',
      'Minimum of 5 credits in WAEC/NECO at one sitting',
      'Top tier UTME score (220+ recommended)',
    ],
    requirements: [
      'School Admission Letter',
      'JAMB Result Slip',
      'Local Government Identification Letter',
      'O’Level Certificate',
    ],
    applicationLink: 'https://www.nlng.com/Our-CSR/Pages/Scholarships.aspx',
    featured: false,
  }
];

export const initialCutoffs: UniversityCutoff[] = [
  {
    id: 'uni-1',
    institutionName: 'University of Ilorin',
    shortName: 'UNILORIN',
    state: 'Kwara State',
    type: 'Federal',
    generalCutoff: 180,
    postUtmeDate: 'Ongoing (Portal Open)',
    screeningStatus: 'Ongoing',
    portalUrl: 'https://uilugportal.unilorin.edu.ng',
    topCoursesCutoff: [
      { course: 'Medicine & Surgery (MBBS)', meritCutoff: 270, catchmentCutoff: 255 },
      { course: 'Nursing Science', meritCutoff: 250, catchmentCutoff: 235 },
      { course: 'Common & Islamic Law', meritCutoff: 255, catchmentCutoff: 240 },
      { course: 'Computer Science', meritCutoff: 230, catchmentCutoff: 215 },
      { course: 'Pharmacy', meritCutoff: 260, catchmentCutoff: 245 },
      { course: 'Accounting', meritCutoff: 220, catchmentCutoff: 205 },
      { course: 'Mechanical Engineering', meritCutoff: 230, catchmentCutoff: 210 },
      { course: 'Mass Communication', meritCutoff: 225, catchmentCutoff: 210 },
    ]
  },
  {
    id: 'uni-2',
    institutionName: 'University of Lagos',
    shortName: 'UNILAG',
    state: 'Lagos State',
    type: 'Federal',
    generalCutoff: 200,
    postUtmeDate: 'Screening Scheduled',
    screeningStatus: 'Ongoing',
    portalUrl: 'https://unilag.edu.ng',
    topCoursesCutoff: [
      { course: 'Medicine & Surgery', meritCutoff: 280, catchmentCutoff: 270 },
      { course: 'Law', meritCutoff: 270, catchmentCutoff: 258 },
      { course: 'Computer Science', meritCutoff: 265, catchmentCutoff: 250 },
      { course: 'Finance & Accounting', meritCutoff: 245, catchmentCutoff: 230 },
      { course: 'Architecture', meritCutoff: 240, catchmentCutoff: 225 },
    ]
  },
  {
    id: 'uni-3',
    institutionName: 'University of Ibadan',
    shortName: 'UI',
    state: 'Oyo State',
    type: 'Federal',
    generalCutoff: 200,
    postUtmeDate: 'CBT Screening Date Announced',
    screeningStatus: 'Upcoming',
    portalUrl: 'https://admissions.ui.edu.ng',
    topCoursesCutoff: [
      { course: 'Medicine & Surgery', meritCutoff: 285, catchmentCutoff: 275 },
      { course: 'Law', meritCutoff: 275, catchmentCutoff: 265 },
      { course: 'Pharmacy', meritCutoff: 270, catchmentCutoff: 260 },
      { course: 'Veterinary Medicine', meritCutoff: 230, catchmentCutoff: 215 },
      { course: 'Economics', meritCutoff: 245, catchmentCutoff: 230 },
    ]
  },
  {
    id: 'uni-4',
    institutionName: 'Obafemi Awolowo University',
    shortName: 'OAU',
    state: 'Osun State',
    type: 'Federal',
    generalCutoff: 200,
    postUtmeDate: 'Online Screening Live',
    screeningStatus: 'Ongoing',
    portalUrl: 'https://admissions.oauife.edu.ng',
    topCoursesCutoff: [
      { course: 'Medicine & Surgery', meritCutoff: 280, catchmentCutoff: 265 },
      { course: 'Nursing', meritCutoff: 260, catchmentCutoff: 245 },
      { course: 'Law', meritCutoff: 265, catchmentCutoff: 250 },
      { course: 'Computer Engineering', meritCutoff: 250, catchmentCutoff: 235 },
    ]
  },
  {
    id: 'uni-5',
    institutionName: 'Lagos State University',
    shortName: 'LASU',
    state: 'Lagos State',
    type: 'State',
    generalCutoff: 195,
    postUtmeDate: 'Point Grading System Open',
    screeningStatus: 'Ongoing',
    portalUrl: 'https://lasu.edu.ng',
    topCoursesCutoff: [
      { course: 'Medicine & Surgery', meritCutoff: 270, catchmentCutoff: 260 },
      { course: 'Law', meritCutoff: 255, catchmentCutoff: 245 },
      { course: 'Nursing', meritCutoff: 250, catchmentCutoff: 240 },
      { course: 'Mass Communication', meritCutoff: 230, catchmentCutoff: 220 },
    ]
  }
];

export const initialQuestions: Question[] = [
  {
    id: 'q-1',
    studentName: 'Ayomide Balogun',
    studentEmail: 'ayobalogun99@gmail.com',
    studentPhone: '+2348031234567',
    questionText: 'I scored 238 in JAMB and applied for Nursing in UNILORIN with 2 A1s, 2 B3s, and 1 C4 in WAEC. I am from Osun State (Catchment). What are my realistic chances and should I prepare for change of course?',
    targetInstitution: 'University of Ilorin',
    course: 'Nursing Science',
    category: 'Post-UTME & Admissions',
    status: 'answered',
    answerText: 'Hello Ayomide. Your JAMB score of 238 gives (238 / 8) = 29.75 points. Your O’Level points calculation: A1 (10) + A1 (10) + B3 (8) + B3 (8) + C4 (7) = 43 points. Your total UNILORIN aggregate is 72.75%. UNILORIN Nursing merit usually closes around 76-78%, while Osun catchment typically closes around 73-74%. You have a strong fighting chance on catchment! However, ensure your O’Level is verified on JAMB CAPS. If you do not make 1st batch Nursing, Physiology or Biochemistry are solid automatic transfer backups.',
    answeredBy: 'Obanifemi Gifted (Lead Consultant)',
    answeredAt: '2026-08-22T14:30:00Z',
    createdAt: '2026-08-22T09:15:00Z',
    upvotes: 46,
  },
  {
    id: 'q-2',
    studentName: 'Chidubem Emmanuel',
    studentEmail: 'emmanuel.chidu@yahoo.com',
    questionText: 'My JAMB profile shows "Recommended" under Admission Status on CAPS, but no "Accept" button is showing yet. Does it mean my institution has offered me admission?',
    targetInstitution: 'Federal University of Technology Owerri',
    course: 'Computer Engineering',
    category: 'JAMB CAPS & O\'Level',
    status: 'answered',
    answerText: 'Yes, Chidubem! "Recommended" means your institution has officially submitted your name to JAMB for final endorsement. Once JAMB validates your O\'Level credentials and quota, the status will transition to "Approved" and then the green "Accept/Reject Admission" button will immediately become clickable. Keep checking daily and do not click reject.',
    answeredBy: 'Adewale David (CAPS Officer)',
    answeredAt: '2026-08-21T16:00:00Z',
    createdAt: '2026-08-21T11:20:00Z',
    upvotes: 38,
  },
  {
    id: 'q-3',
    studentName: 'Fatima Mohammed',
    studentEmail: 'fatimamohd2004@gmail.com',
    questionText: 'Can I combine WAEC and NECO results together to apply for Medicine in ABU Zaria or UNILORIN?',
    targetInstitution: 'ABU Zaria / UNILORIN',
    course: 'Medicine and Surgery',
    category: 'WAEC & NECO Guides',
    status: 'answered',
    answerText: 'Yes, Fatima! Both ABU Zaria and UNILORIN accept a combination of two sittings (e.g. WAEC May/June + NECO June/July) for Medicine and Surgery, provided all mandatory 5 subjects (English, Maths, Physics, Chemistry, Biology) have at least credit (C6) passes. Note that single-sitting candidates may receive slight composite point advantages in strict ties, but two sittings is completely valid and accepted.',
    answeredBy: 'Obanifemi Gifted',
    answeredAt: '2026-08-19T10:45:00Z',
    createdAt: '2026-08-19T08:10:00Z',
    upvotes: 29,
  }
];

export const initialComments: Comment[] = [
  {
    id: 'comm-1',
    articleId: 'art-1',
    authorName: 'Ibrahim Quadri',
    authorEmail: 'quadri.ibrahim@gmail.com',
    content: 'Thank you for this crucial update! Our Student Affairs verified our names last week and we have been waiting for the August upkeep. Very reassuring news from the NANS leadership.',
    createdAt: '2026-08-25T09:15:00Z',
    likesCount: 28,
    isVerifiedStudent: true,
    approved: true,
  },
  {
    id: 'comm-2',
    articleId: 'art-1',
    authorName: 'Chidinma Eze',
    authorEmail: 'chidinma.eze@gmail.com',
    content: 'Please does this include students whose loan was approved during the second batch in July? My dashboard shows status as Verified.',
    createdAt: '2026-08-25T09:45:00Z',
    likesCount: 14,
    isVerifiedStudent: true,
    approved: true,
  },
  {
    id: 'comm-3',
    articleId: 'art-2',
    authorName: 'Kelechi Samuel',
    authorEmail: 'samuelkelechi@gmail.com',
    content: 'This online upload is such a relief! No more paying exorbitant charges at cyber cafes just to upload NECO results. The portal verified my token instantly.',
    createdAt: '2026-08-24T13:20:00Z',
    likesCount: 31,
    isVerifiedStudent: true,
    approved: true,
  },
  {
    id: 'comm-4',
    articleId: 'art-3',
    authorName: 'Amina Yusuf',
    authorEmail: 'amina.yusuf24@gmail.com',
    content: 'Better By Far! Congratulations to all incoming freshers. Please don’t joke with your screening documents, ensure your O’Level printout has a clear stamp.',
    createdAt: '2026-08-23T11:05:00Z',
    likesCount: 22,
    isVerifiedStudent: true,
    approved: true,
  },
  {
    id: 'comm-5',
    articleId: 'art-4',
    authorName: 'Oluwasegun Fashola',
    authorEmail: 'segunfash@gmail.com',
    content: 'Glad I printed my final screening summary slip before the portal closed. Now eagerly awaiting the 1st batch merit list on CAPS!',
    createdAt: '2026-08-22T15:10:00Z',
    likesCount: 19,
    isVerifiedStudent: true,
    approved: true,
  }
];

export { initialOrders } from './initialOrders.js';

export const initialSubscribers: Subscriber[] = [
  {
    id: 'sub-1',
    email: 'scholar.adebayo@gmail.com',
    name: 'Adebayo Tunde',
    subscribedAt: '2026-08-10T10:00:00Z',
    categoriesInterested: ['jamb-utme', 'post-utme-admissions'],
    status: 'active',
  },
  {
    id: 'sub-2',
    email: 'mary.uche@outlook.com',
    name: 'Mary Uche',
    subscribedAt: '2026-08-14T15:30:00Z',
    categoriesInterested: ['scholarships', 'study-abroad'],
    status: 'active',
  },
  {
    id: 'sub-3',
    email: 'hassan.aliyu@gmail.com',
    name: 'Hassan Aliyu',
    subscribedAt: '2026-08-18T08:20:00Z',
    categoriesInterested: ['post-utme-admissions', 'past-questions'],
    status: 'active',
  }
];

export const initialStudents: StudentProfile[] = [
  {
    id: 'stu-1',
    fullName: 'David Adeleke',
    username: 'davidadeleke',
    email: 'david.adeleke@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    status: 'current_student',
    accountType: 'undergraduate',
    institution: 'University of Ilorin (UNILORIN)',
    faculty: 'Clinical Sciences',
    department: 'Medicine & Surgery',
    course: 'Medicine & Surgery',
    level: '200L',
    bio: '200L MBBS Student at UNILORIN. Admitted through Gifted Educational Consultants screening advisory. Passionate about clinical anatomy and tutoring aspirants.',
    location: 'Ilorin, Kwara State',
    stateOfOrigin: 'Osun State',
    joinedAt: '2026-01-15',
    isOnline: true,
    lastSeen: 'Active now',
    academicInterests: ['Clinical Anatomy', 'UTME Biology Prep', 'Medical Research', 'Cardiology'],
    studyGoals: 'Distinction in 2nd Professional MBBS Exam and mentoring JAMB aspirants',
    projects: ['UNILORIN Medics Peer Study Circle', 'Anatomy Flashcard Initiative'],
    scholarships: ['Federal Government Bilateral Scholarship Nominee'],
  },
  {
    id: 'stu-2',
    fullName: 'Chidinma Okoro',
    username: 'chidinmaokoro',
    email: 'chidinma.okoro@yahoo.com',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    status: 'aspirant',
    accountType: 'aspirant',
    targetInstitution: 'University of Lagos (UNILAG)',
    targetCourse: 'Law',
    course: 'Law',
    jambScore: '284',
    bio: 'Aspiring UNILAG Law scholar. UTME score: 284. Seeking study partners for Post-UTME screening and legal aptitude review.',
    location: 'Ikeja, Lagos State',
    stateOfOrigin: 'Enugu State',
    joinedAt: '2026-02-10',
    isOnline: false,
    lastSeen: '15m ago',
    academicInterests: ['Constitutional Law', 'Literature in English', 'Post-UTME Screening', 'Debating & Mooting'],
    studyGoals: 'Gain direct merit admission into UNILAG Faculty of Law',
    projects: ['Lagos UTME Law Study Group 2026'],
  },
  {
    id: 'stu-3',
    fullName: 'Ibrahim Farouq',
    username: 'ibrahimfarouq',
    email: 'ibrahim.farouq@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    status: 'current_student',
    accountType: 'undergraduate',
    institution: 'University of Ibadan (UI)',
    faculty: 'Technology',
    department: 'Computer Science',
    course: 'Computer Science',
    level: '300L',
    bio: 'Full-stack software developer and 300L UI student. MTN Scholar. Open to mentoring STEM students on algorithms and coding.',
    location: 'Ibadan, Oyo State',
    stateOfOrigin: 'Kwara State',
    joinedAt: '2025-11-20',
    isOnline: true,
    lastSeen: 'Active now',
    academicInterests: ['Algorithms & Data Structures', 'Web Development', 'Machine Learning', 'STEM Mentorship'],
    studyGoals: 'Maintain First Class CGPA and build open educational tools for Nigerian universities',
    projects: ['OpenNaija Campus Exam Prep Portal', 'UI Tech Community Mentor'],
    scholarships: ['MTN Foundation Science & Tech Scholarship Awardee'],
  },
  {
    id: 'stu-4',
    fullName: 'Zainab Balogun',
    username: 'zainabbalogun',
    email: 'zainab.balogun@outlook.com',
    avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop&q=80',
    status: 'aspirant',
    accountType: 'aspirant',
    targetInstitution: 'Obafemi Awolowo University (OAU)',
    targetCourse: 'Nursing Science',
    course: 'Nursing Science',
    jambScore: '268',
    bio: 'Preparing for OAU Post-UTME computer-based screening. Let’s connect and share verified past questions and syllabus summaries.',
    location: 'Osogbo, Osun State',
    stateOfOrigin: 'Osun State',
    joinedAt: '2026-03-01',
    isOnline: false,
    lastSeen: '2h ago',
    academicInterests: ['Anatomy & Physiology', 'Nursing Ethics', 'Post-UTME Past Questions', 'Microbiology'],
    studyGoals: 'Score 80%+ in OAU Post-UTME CBT screening',
    projects: ['OAU Healthcare Aspirants WhatsApp Review Group'],
  },
  {
    id: 'stu-5',
    fullName: 'Samuel Emeka',
    username: 'samuelemeka',
    email: 'samuel.emeka@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    status: 'current_student',
    accountType: 'undergraduate',
    institution: 'Federal University of Technology, Owerri (FUTO)',
    faculty: 'Engineering',
    department: 'Mechanical Engineering',
    course: 'Mechanical Engineering',
    level: '400L',
    bio: '400L Mechanical Engineering student at FUTO. Expert in Engineering Mathematics & Physics prep. NNPC/Total Scholar.',
    location: 'Owerri, Imo State',
    stateOfOrigin: 'Imo State',
    joinedAt: '2025-09-12',
    isOnline: true,
    lastSeen: 'Active now',
    academicInterests: ['Fluid Mechanics', 'Engineering Mathematics', 'Renewable Energy', 'CAD Modeling'],
    studyGoals: 'Complete capstone solar dryer project and prepare for Shell scholarship graduate trainee',
    projects: ['FUTO Renewable Energy Research Group', 'Junior Engineers Tutoring Guild'],
    scholarships: ['NNPC / Total E&P National Merit Scholar'],
  },
  {
    id: 'stu-6',
    fullName: 'Amina Bello',
    username: 'aminabello',
    email: 'amina.bello@abu.edu.ng',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    status: 'current_student',
    accountType: 'undergraduate',
    institution: 'Ahmadu Bello University (ABU)',
    faculty: 'Pharmaceutical Sciences',
    department: 'Pharmacy',
    course: 'Pharmacy',
    level: '100L',
    bio: '100L Pharmacy fresher at ABU Zaria. Admitted with 292 JAMB score. Happy to share admission insights and study timetables.',
    location: 'Zaria, Kaduna State',
    stateOfOrigin: 'Kaduna State',
    joinedAt: '2026-02-18',
    isOnline: true,
    lastSeen: 'Active now',
    academicInterests: ['Pharmaceutical Chemistry', 'Organic Chemistry', 'Pharmacology', 'PTDF Scholarship Prep'],
    studyGoals: 'Maintain Dean’s list standing and support northern girls in STEM education',
    projects: ['ABU Pre-Pharmacy Collaborative Reading Club'],
    scholarships: ['Kaduna State Government Merit Bursary'],
  },
  {
    id: 'stu-7',
    fullName: 'Emmanuel Kalu',
    username: 'emmanuelkalu',
    email: 'emmanuel.kalu@unn.edu.ng',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
    status: 'aspirant',
    accountType: 'aspirant',
    targetInstitution: 'University of Nigeria, Nsukka (UNN)',
    targetCourse: 'Economics',
    course: 'Economics',
    jambScore: '276',
    bio: 'Determined UNN Economics aspirant. Passionate about development economics, statistics, and government policies.',
    location: 'Nsukka, Enugu State',
    stateOfOrigin: 'Abia State',
    joinedAt: '2026-03-05',
    isOnline: false,
    lastSeen: '30m ago',
    academicInterests: ['Macroeconomics', 'Applied Mathematics', 'Econometrics', 'Public Policy'],
    studyGoals: 'Achieve 85% in UNN screening and win undergraduate bank scholarships',
    projects: ['Young Economists Forum UNN Aspirants'],
  },
  {
    id: 'stu-8',
    fullName: 'Blessing Adeyemi',
    username: 'blessingade',
    email: 'blessing.adeyemi@lasu.edu.ng',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    status: 'current_student',
    accountType: 'undergraduate',
    institution: 'Lagos State University (LASU)',
    faculty: 'Communication & Media Studies',
    department: 'Mass Communication',
    course: 'Mass Communication',
    level: '200L',
    bio: '200L Mass Communication student at LASU Ojo. Campus radio presenter and documentary enthusiast. Connecting with journalism peers.',
    location: 'Ojo, Lagos State',
    stateOfOrigin: 'Ondo State',
    joinedAt: '2025-10-14',
    isOnline: true,
    lastSeen: 'Active now',
    academicInterests: ['Broadcast Journalism', 'Public Relations', 'Digital Media', 'Academic Publishing'],
    studyGoals: 'Produce award-winning investigative campus documentary',
    projects: ['LASU Voice of Hope Student Radio', 'Young Writers Circle'],
  }
];

export const ADMIN_DESK_PROFILE: StudentProfile = {
  id: 'admin',
  fullName: 'Gifted Educational Consultants Desk',
  username: 'giftedadmin',
  email: 'olaobanifemi@gmail.com',
  phone: '08134625695',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
  status: 'undergraduate',
  accountType: 'undergraduate',
  institution: 'Official Support & Educational Consulting Desk',
  level: 'Verified Admission Director',
  bio: 'Official Support & Admission Desk for Gifted Educational Consultants. Expert in JAMB, WAEC, NECO, Post-UTME screening, scholarships, and past question distribution.',
  joinedAt: '2024-01-01',
  isOnline: true,
  lastSeen: 'Active now',
};

export const initialFriends: string[] = ['stu-3'];

export const initialFriendRequests: FriendRequest[] = [
  {
    id: 'freq-init-1',
    senderId: 'stu-1',
    receiverId: 'currentUser',
    senderName: 'David Adeleke',
    senderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    senderUsername: 'davidadeleke',
    senderStatus: 'undergraduate',
    senderInstitution: 'University of Ilorin (UNILORIN)',
    senderCourse: 'Medicine & Surgery',
    message: 'Hello Ola! Noticed your 286 UTME score for UNILORIN MBBS. Let’s connect — happy to share 1st year notes and screening insights!',
    status: 'pending',
    createdAt: '2026-08-25T10:30:00Z',
  }
];

export { initialMessages } from './initialMessages.js';

export const initialNotifications: AppNotification[] = [
  {
    id: 'notif-1',
    type: 'new_message',
    title: 'Consultation Desk Active',
    message: 'Gifted Educational Consultants Desk is online and ready for admission inquiries.',
    link: 'messages',
    read: false,
    createdAt: '2026-08-24T08:00:00Z',
    senderId: 'admin',
    senderName: 'Gifted Consultants Desk',
    targetUserId: 'currentUser',
  },
  {
    id: 'notif-freq-1',
    type: 'friend_request',
    title: 'New Academic Connection Request',
    message: 'David Adeleke sent you an academic connection request.',
    link: 'community',
    read: false,
    createdAt: '2026-08-25T10:30:00Z',
    senderId: 'stu-1',
    senderName: 'David Adeleke',
    senderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    targetUserId: 'currentUser',
  },
  {
    id: 'notif-msg-peer-3',
    type: 'new_message',
    title: 'Study Message from Ibrahim Sani',
    message: 'Awesome! Consistency is everything. Let me know if you need any past question breakdown or cutoff strategy.',
    link: 'messages',
    read: false,
    createdAt: '2026-08-25T11:30:00Z',
    senderId: 'stu-3',
    senderName: 'Ibrahim Sani',
    senderAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    targetUserId: 'currentUser',
  },
  {
    id: 'notif-2',
    type: 'breaking_news',
    title: '🔴 LIVE: UNILORIN Screening Portal Open',
    message: '2026/2027 UNILORIN Post-UTME Pre-Admission registration is now officially active.',
    link: 'admissions',
    read: false,
    createdAt: '2026-08-24T05:00:00Z',
  },
  {
    id: 'notif-3',
    type: 'new_article',
    title: 'New Admission Guide Published',
    message: 'Step-by-Step JAMB CAPS O\'Level Verification & Transfer Approval Guide.',
    link: 'blog',
    read: true,
    createdAt: '2026-08-23T18:00:00Z',
  }
];
