import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({ size = 'md', showText = true, className = '' }) => {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-11 h-11',
    xl: 'w-14 h-14',
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
    xl: 'text-3xl',
  };

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div className={`relative ${iconSizes[size]} flex items-center justify-center`}>
        {/* Glow backdrop */}
        <div className="absolute inset-0 bg-gradient-to-tr from-blue-600 via-indigo-500 to-violet-500 rounded-xl blur-[2px] opacity-75 group-hover:opacity-100 transition-opacity" />
        
        {/* Vector brandmark */}
        <div className="relative w-full h-full bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#0B0F19] rounded-xl border border-blue-400/30 flex items-center justify-center shadow-md overflow-hidden p-1.5">
          <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
            <defs>
              <linearGradient id="gifted-grad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
                <stop stopColor="#60A5FA" />
                <stop offset="0.5" stopColor="#818CF8" />
                <stop offset="1" stopColor="#C084FC" />
              </linearGradient>
            </defs>
            {/* Original faceted G-spark prism */}
            <path
              d="M20 4L34 12V28L20 36L6 28V12L20 4Z"
              stroke="url(#gifted-grad)"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M20 4V20M34 12L20 20M6 12L20 20M20 20V36M20 20L34 28M20 20L6 28"
              stroke="url(#gifted-grad)"
              strokeWidth="1.5"
              strokeOpacity="0.4"
            />
            {/* Glowing core spark */}
            <circle cx="20" cy="20" r="4.5" fill="url(#gifted-grad)" />
            <circle cx="20" cy="20" r="7" stroke="#93C5FD" strokeWidth="1" strokeDasharray="2 2" strokeOpacity="0.7" />
          </svg>
        </div>
      </div>

      {showText && (
        <div className="flex flex-col leading-none">
          <span className={`font-black tracking-tight font-sans bg-gradient-to-r from-white via-slate-100 to-blue-200 bg-clip-text text-transparent ${textSizes[size]}`}>
            GIFTED
          </span>
          <span className="text-[9px] font-semibold tracking-widest text-blue-400 uppercase">
            CONNECT & DISCOVER
          </span>
        </div>
      )}
    </div>
  );
};
