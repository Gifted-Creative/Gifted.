import React from 'react';
import { GraduationCap, Sparkles } from 'lucide-react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'light' | 'dark' | 'white';
  showTagline?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ size = 'md', variant = 'dark', showTagline = true }) => {
  const iconSizes = {
    sm: 'w-6 h-6 sm:w-7 sm:h-7',
    md: 'w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9',
    lg: 'w-10 h-10 sm:w-12 sm:h-12',
  };

  const titleSizes = {
    sm: 'text-xs sm:text-sm md:text-base font-bold',
    md: 'text-xs sm:text-base md:text-lg lg:text-xl font-extrabold tracking-tight',
    lg: 'text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight',
  };

  return (
    <div id="site-brand-logo" className="flex items-center gap-2 sm:gap-2.5 md:gap-3 select-none min-w-0 shrink">
      <div className={`relative flex items-center justify-center rounded-xl bg-gradient-to-tr from-blue-700 via-blue-600 to-indigo-600 shadow-md shadow-blue-500/20 text-white p-1.5 sm:p-2 shrink-0 ${iconSizes[size]}`}>
        <GraduationCap className="w-full h-full" />
        <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-amber-300 absolute -top-1 -right-1 animate-pulse" />
      </div>
      
      <div className="flex flex-col min-w-0 justify-center">
        <div className={`font-heading flex items-center gap-1 sm:gap-1.5 leading-none whitespace-nowrap ${titleSizes[size]} ${
          variant === 'white' ? 'text-white' : variant === 'light' ? 'text-slate-100' : 'text-slate-900'
        }`}>
          <span>GIFTED</span>
          <span className="text-blue-600 font-black">CONSULTANTS</span>
        </div>
        
        {showTagline && (
          <span className={`hidden md:block text-[10px] sm:text-xs font-semibold tracking-wider uppercase mt-0.5 sm:mt-1 truncate ${
            variant === 'white' || variant === 'light' ? 'text-blue-200' : 'text-slate-500'
          }`}>
            Educational Advisory & Blog
          </span>
        )}
      </div>
    </div>
  );
};
