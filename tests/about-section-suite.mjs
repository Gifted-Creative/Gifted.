import fs from 'fs';
import path from 'path';

console.log('================================================================');
console.log('   TASK 4: ABOUT SECTION VERIFICATION & REGRESSION SUITE');
console.log('================================================================');

let passedTests = 0;
let totalTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    console.log(`  [PASS] ${message}`);
    passedTests++;
  } else {
    console.error(`  [FAIL] ${message}`);
    process.exitCode = 1;
  }
}

// 1. Inspect AboutPage.tsx file existence and content
const aboutPagePath = path.resolve('src/pages/AboutPage.tsx');
assert(fs.existsSync(aboutPagePath), 'AboutPage.tsx exists at expected location');

const aboutContent = fs.readFileSync(aboutPagePath, 'utf8');

// 2. Who We Are Section
console.log('\n--- 1. WHO WE ARE: STRAIGHTFORWARD & CREDIBLE PROSE ---');
assert(aboutContent.includes('Who We Are'), 'Contains "Who We Are" section');
assert(aboutContent.includes('Gifted Educational Consultants'), 'Explicitly identifies Gifted Educational Consultants');
assert(aboutContent.includes('Informational Clarity'), 'Includes Informational Clarity core principle');
assert(aboutContent.includes('Verified Source Updates'), 'Includes Verified Source Updates core principle');
assert(aboutContent.includes('Student-Centered Guidance'), 'Includes Student-Centered Guidance core principle');

// 3. What We Do Section - Verified Supported Services
console.log('\n--- 2. WHAT WE DO: SUPPORTED PLATFORM SERVICES ONLY ---');
assert(aboutContent.includes('What We Do'), 'Contains "What We Do" section');
assert(aboutContent.includes('Admission Screening Advisories'), 'Covers admission cut-offs and screening schedules');
assert(aboutContent.includes('Documentation Assistance'), 'Covers clearance and verification documentation support');
assert(aboutContent.includes('Verified Scholarship Listings'), 'Covers scholarship directory');
assert(aboutContent.includes('Direct Consultation &amp; Voice Notes') || aboutContent.includes('Direct Consultation'), 'Covers in-app messaging and voice notes');
assert(aboutContent.includes('Preparation Resources &amp; Guides') || aboutContent.includes('Solved Past Questions'), 'Covers Post-UTME preparation and past questions');
assert(aboutContent.includes('Student Connect Network'), 'Covers student peer networking');

// 4. Who We Serve Section
console.log('\n--- 3. WHO WE SERVE: ACCURATE TARGET AUDIENCE ---');
assert(aboutContent.includes('Who We Serve'), 'Contains "Who We Serve" section');
assert(aboutContent.includes('University &amp; Polytechnic Aspirants'), 'Addresses university & polytechnic aspirants');
assert(aboutContent.includes('Enrolled Undergraduate Students'), 'Addresses enrolled undergraduate students');
assert(aboutContent.includes('Parents, Guardians &amp; Educational Sponsors'), 'Addresses parents and guardians');

// 5. Why Consider Us Section - Practical Benefits
console.log('\n--- 4. WHY CONSIDER US: GENUINE PRACTICAL BENEFITS ---');
assert(aboutContent.includes('Why Students Consider Us') || aboutContent.includes('Why Consider Us'), 'Contains "Why Consider Us" section');
assert(aboutContent.includes('Verified Procedural Information'), 'Highlights verified screening schedules and guidelines');
assert(aboutContent.includes('Interactive Consultation Channels'), 'Highlights direct in-app messaging and voice notes');
assert(aboutContent.includes('Authoritative Order Tracking'), 'Highlights order tracking transparency');
assert(aboutContent.includes('Collaborative Peer Environment'), 'Highlights safe peer networking');

// 6. Advisory Ethics & Strict Boundaries (No Hallucinations / False Guarantees)
console.log('\n--- 5. ETHICS & BOUNDARIES: ZERO HALLUCINATIONS / NO GUARANTEES ---');
assert(aboutContent.includes('No Guaranteed Admissions'), 'Explicitly states admissions are not guaranteed');
assert(aboutContent.includes('university senates') || aboutContent.includes('JAMB'), 'Attributes admission decisions strictly to official institutions/JAMB');
assert(aboutContent.includes('Strict Academic Integrity'), 'Rejects examination malpractice and illegal shortcuts');

// Check for forbidden affirmative claims
const forbiddenPhrases = [
  '100% admission guarantee',
  'we guarantee admission',
  'promise guaranteed admission',
  'guaranteed employment',
  'guaranteed scholarship',
  '100% success rate',
  'award-winning',
  'CAC/RC/202', // fake reg number
  'registered under RC',
  '₦', // pricing publication
  'NGN',
  'dollar',
  'price:',
  'cost: ₦'
];

forbiddenPhrases.forEach(phrase => {
  assert(!aboutContent.toLowerCase().includes(phrase.toLowerCase()), `Does NOT contain forbidden claim/price: "${phrase}"`);
});

// 7. Navigation & Routing Integrity
console.log('\n--- 6. NAVIGATION & CALLS TO ACTION INTEGRITY ---');
const pageRoutes = ['admissions', 'services', 'scholarships', 'messages', 'connect', 'orders'];
pageRoutes.forEach(route => {
  assert(aboutContent.includes(`onNavigate('${route}')`), `Contains functional navigation trigger for route: "${route}"`);
});

// Verify no dead buttons or href="#"
assert(!aboutContent.includes('href="#"'), 'Does not contain dead href="#" links');
assert(!aboutContent.includes('javascript:void(0)'), 'Does not contain dead javascript links');

// Verify all buttons have type="button"
const buttonMatches = aboutContent.match(/<button[^>]*>/g) || [];
assert(buttonMatches.length > 0, `Contains interactive buttons (found ${buttonMatches.length})`);
const allHaveType = buttonMatches.every(btn => btn.includes('type="button"'));
assert(allHaveType, 'All rendered buttons have explicit type="button" attribute');

// 8. Responsive Design & Layout Hierarchy
console.log('\n--- 7. RESPONSIVE DESIGN & MOBILE/DESKTOP VIEWPORT CLASSES ---');
assert(aboutContent.includes('grid-cols-1') && (aboutContent.includes('md:grid-cols-3') || aboutContent.includes('lg:grid-cols-3')), 'Supports responsive multi-column grid layout');
assert(aboutContent.includes('max-w-7xl') && aboutContent.includes('mx-auto'), 'Properly bounded container for desktop');
assert(aboutContent.includes('px-4 sm:px-6 lg:px-8'), 'Provides responsive outer padding across mobile and desktop');

console.log('================================================================');
console.log(`ABOUT SECTION SUITE: ${passedTests}/${totalTests} TESTS PASSED (${Math.round((passedTests/totalTests)*100)}%)`);
console.log('================================================================');
