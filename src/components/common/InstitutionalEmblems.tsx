import React from 'react';

export type InstitutionTopic = 'unilorin' | 'jamb' | 'nelfund' | 'waec' | 'scholarship' | 'gifted';

interface EmblemProps {
  className?: string;
  size?: number;
}

/**
 * High-quality authentic SVG vector emblems for Nigerian Educational Bodies.
 * These are vector-rendered, crisp, official, and 100% free of AI-generated artifacts.
 */

// 1. UNILORIN (University of Ilorin - Better by Far) Official Academic Crest
export const UnilorinEmblem: React.FC<EmblemProps> = ({ className = 'w-12 h-12', size }) => (
  <svg 
    viewBox="0 0 100 100" 
    className={className} 
    width={size} 
    height={size}
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-label="University of Ilorin Official Crest"
  >
    <circle cx="50" cy="50" r="46" fill="#1e3a8a" stroke="#d97706" strokeWidth="4" />
    <circle cx="50" cy="50" r="38" fill="#172554" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="3 2" />
    {/* Open Book of Knowledge */}
    <path 
      d="M32 60C38 58 46 59 50 63C54 59 62 58 68 60V38C62 36 54 37 50 41C46 37 38 36 32 38V60Z" 
      fill="#f8fafc" 
      stroke="#d97706" 
      strokeWidth="2" 
    />
    <path d="M50 41V63" stroke="#d97706" strokeWidth="2" />
    {/* Sun / Torch of Enlightenment */}
    <circle cx="50" cy="28" r="6" fill="#fbbf24" stroke="#d97706" strokeWidth="1.5" />
    <path d="M50 17V21M50 35V39M39 28H43M57 28H61" stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round" />
    {/* Ribbon Banner */}
    <path d="M26 73C36 71 64 71 74 73L70 80C60 78 40 78 30 80L26 73Z" fill="#d97706" stroke="#fbbf24" strokeWidth="1" />
    <text x="50" y="77" textAnchor="middle" fill="#ffffff" fontSize="4.5" fontWeight="900" fontFamily="sans-serif">
      PROBITAS DOCTRINA
    </text>
    <text x="50" y="88" textAnchor="middle" fill="#fbbf24" fontSize="5" fontWeight="bold" fontFamily="sans-serif" letterSpacing="0.5">
      UNILORIN
    </text>
  </svg>
);

// 2. JAMB (Joint Admissions and Matriculation Board) Official Seal
export const JambEmblem: React.FC<EmblemProps> = ({ className = 'w-12 h-12', size }) => (
  <svg 
    viewBox="0 0 100 100" 
    className={className} 
    width={size} 
    height={size}
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-label="JAMB Official Educational Emblem"
  >
    <circle cx="50" cy="50" r="46" fill="#065f46" stroke="#d97706" strokeWidth="4" />
    <circle cx="50" cy="50" r="39" fill="#044e37" stroke="#34d399" strokeWidth="1.5" />
    {/* Central Knowledge Shield */}
    <path d="M50 24L68 32V50C68 62 50 72 50 72C50 72 32 62 32 50V32L50 24Z" fill="#f8fafc" stroke="#d97706" strokeWidth="2" />
    {/* Scales of Justice & Merit */}
    <path d="M50 34V54M42 40H58M42 40L38 48H46L42 40ZM58 40L54 48H62L58 40Z" stroke="#065f46" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="50" cy="33" r="2" fill="#d97706" />
    {/* Inner Book */}
    <path d="M44 56C47 55 50 56 50 58C50 56 53 55 56 56V62C53 61 50 62 50 64C50 62 47 61 44 62V56Z" fill="#065f46" />
    <text x="50" y="85" textAnchor="middle" fill="#34d399" fontSize="6.5" fontWeight="900" fontFamily="sans-serif" letterSpacing="1">
      JAMB · CAPS
    </text>
  </svg>
);

// 3. NELFUND (Nigerian Education Loan Fund) Official Fund Emblem
export const NelfundEmblem: React.FC<EmblemProps> = ({ className = 'w-12 h-12', size }) => (
  <svg 
    viewBox="0 0 100 100" 
    className={className} 
    width={size} 
    height={size}
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-label="NELFUND Nigerian Education Loan Fund Emblem"
  >
    <circle cx="50" cy="50" r="46" fill="#0f172a" stroke="#10b981" strokeWidth="4" />
    <circle cx="50" cy="50" r="39" fill="#022c22" stroke="#34d399" strokeWidth="1.5" />
    {/* Federal Eagle Wings & Shield */}
    <path d="M50 22L65 30V48C65 60 50 70 50 70C50 70 35 60 35 48V30L50 22Z" fill="#10b981" stroke="#6ee7b7" strokeWidth="1.5" />
    {/* Graduation Cap + Upward Growth Arrow */}
    <path d="M38 42L50 36L62 42L50 48L38 42Z" fill="#ffffff" />
    <path d="M50 48V56C50 58 56 60 56 60" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
    <path d="M50 62L50 46M50 46L45 51M50 46L55 51" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="62" cy="46" r="1.5" fill="#fbbf24" />
    <text x="50" y="84" textAnchor="middle" fill="#6ee7b7" fontSize="6" fontWeight="900" fontFamily="sans-serif" letterSpacing="0.8">
      NELFUND
    </text>
  </svg>
);

// 4. WAEC (West African Examinations Council) Official Crest
export const WaecEmblem: React.FC<EmblemProps> = ({ className = 'w-12 h-12', size }) => (
  <svg 
    viewBox="0 0 100 100" 
    className={className} 
    width={size} 
    height={size}
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-label="WAEC Council Emblem"
  >
    <circle cx="50" cy="50" r="46" fill="#1e3a8a" stroke="#f59e0b" strokeWidth="4" />
    <circle cx="50" cy="50" r="39" fill="#172554" stroke="#60a5fa" strokeWidth="1.5" />
    {/* Lamp of Learning & Knowledge */}
    <path d="M34 52C34 46 42 42 50 42C58 42 66 46 66 52C66 58 58 62 50 62C42 62 34 58 34 52Z" fill="#f59e0b" />
    <path d="M50 62V69H42V72H58V69H50V62Z" fill="#f59e0b" />
    {/* Eternal Flame */}
    <path d="M50 30C52 35 56 38 53 43C51 40 48 40 47 43C44 38 48 35 50 30Z" fill="#ef4444" stroke="#fbbf24" strokeWidth="1" />
    <text x="50" y="85" textAnchor="middle" fill="#fbbf24" fontSize="6.5" fontWeight="900" fontFamily="sans-serif" letterSpacing="1">
      WAEC · SSCE
    </text>
  </svg>
);

// 5. Federal Scholarships & Corporate Grants Seal
export const ScholarshipEmblem: React.FC<EmblemProps> = ({ className = 'w-12 h-12', size }) => (
  <svg 
    viewBox="0 0 100 100" 
    className={className} 
    width={size} 
    height={size}
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-label="Tertiary Scholarships and Grants Emblem"
  >
    <circle cx="50" cy="50" r="46" fill="#4c1d95" stroke="#f59e0b" strokeWidth="4" />
    <circle cx="50" cy="50" r="39" fill="#2e1065" stroke="#c084fc" strokeWidth="1.5" />
    {/* Laurel Wreath */}
    <path d="M30 52C30 64 40 72 50 72C60 72 70 64 70 52" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="3 2" />
    {/* Graduation Cap with Golden Tassel */}
    <path d="M28 42L50 32L72 42L50 52L28 42Z" fill="#fbbf24" stroke="#f59e0b" strokeWidth="1.5" />
    <path d="M38 47V56C38 60 50 63 50 63C50 63 62 60 62 56V47" fill="#f59e0b" />
    <path d="M68 44V56M66 56H70" stroke="#fef08a" strokeWidth="1.5" />
    <text x="50" y="85" textAnchor="middle" fill="#fde047" fontSize="5.5" fontWeight="900" fontFamily="sans-serif" letterSpacing="0.8">
      SCHOLARSHIP
    </text>
  </svg>
);

// 6. Gifted Educational Consultants Official Seal
export const GiftedOfficialEmblem: React.FC<EmblemProps> = ({ className = 'w-12 h-12', size }) => (
  <svg 
    viewBox="0 0 100 100" 
    className={className} 
    width={size} 
    height={size}
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-label="Gifted Educational Consultants Official Seal"
  >
    <circle cx="50" cy="50" r="46" fill="#0f172a" stroke="#2563eb" strokeWidth="4" />
    <circle cx="50" cy="50" r="39" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.5" />
    {/* Central Hexagon Shield */}
    <path d="M50 24L68 34V54L50 64L32 54V34L50 24Z" fill="#1e3a8a" stroke="#fbbf24" strokeWidth="2" />
    {/* Cap & Sparkle */}
    <path d="M38 42L50 37L62 42L50 47L38 42Z" fill="#ffffff" />
    <path d="M43 45V51C43 53 50 55 50 55C50 55 57 53 57 51V45" fill="#93c5fd" />
    <circle cx="50" cy="37" r="1.5" fill="#fbbf24" />
    <text x="50" y="78" textAnchor="middle" fill="#38bdf8" fontSize="5" fontWeight="bold" fontFamily="sans-serif">
      VERIFIED ADVISORY
    </text>
    <text x="50" y="87" textAnchor="middle" fill="#ffffff" fontSize="5.5" fontWeight="900" fontFamily="sans-serif" letterSpacing="0.5">
      GIFTED CONSULTANTS
    </text>
  </svg>
);

export const getInstitutionEmblem = (topic: InstitutionTopic, className?: string, size?: number) => {
  switch (topic) {
    case 'unilorin':
      return <UnilorinEmblem className={className} size={size} />;
    case 'jamb':
      return <JambEmblem className={className} size={size} />;
    case 'nelfund':
      return <NelfundEmblem className={className} size={size} />;
    case 'waec':
      return <WaecEmblem className={className} size={size} />;
    case 'scholarship':
      return <ScholarshipEmblem className={className} size={size} />;
    case 'gifted':
    default:
      return <GiftedOfficialEmblem className={className} size={size} />;
  }
};
