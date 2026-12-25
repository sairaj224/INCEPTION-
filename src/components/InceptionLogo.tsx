import React from 'react';

interface InceptionLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showSubtitle?: boolean;
  showVersion?: boolean;
}

export const InceptionLogo: React.FC<InceptionLogoProps> = ({
  className = '',
  size = 'lg',
  showSubtitle = true,
}) => {
  // Height options for the graphic symbol
  const sizeClasses = {
    sm: 'h-6 sm:h-7',
    md: 'h-7 sm:h-8',
    lg: 'h-8 sm:h-10 lg:h-12',
    xl: 'h-10 sm:h-14 lg:h-16',
  }[size];

  // Font size options for the title
  const titleClasses = {
    sm: 'text-sm sm:text-base',
    md: 'text-base sm:text-lg',
    lg: 'text-lg sm:text-xl lg:text-2xl',
    xl: 'text-xl sm:text-2xl lg:text-3xl',
  }[size];

  return (
    <div className={`flex items-center space-x-2.5 sm:space-x-3 select-none ${className}`}>
      {/* Precision Geometric Technical Monogram */}
      <svg
        viewBox="0 0 200 200"
        className={`${sizeClasses} w-auto shrink-0 transition-transform duration-200 group-hover:scale-105`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="amberGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
          <linearGradient id="metalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#737373" />
          </linearGradient>
        </defs>

        {/* Outer Chevron Frame (Technical Monogram) */}
        {/* Right Wing (Crisp White/Silver) */}
        <path
          d="M104 36 L164 142 H128 L100 85 V56 Z"
          fill="url(#metalGrad)"
        />

        {/* Left Wing (Technical Amber) */}
        <path
          d="M96 36 L36 142 H72 L100 85 V56 Z"
          fill="url(#amberGoldGrad)"
        />

        {/* Center Apex Core */}
        <circle cx="100" cy="22" r="10" fill="#F59E0B" />

        {/* Center Upward Core Arrow */}
        <path
          d="M100 48 L114 84 H102 V104 H98 V84 H86 Z"
          fill="#0A0A0A"
        />

        {/* Horizontal Technical Traces */}
        <path d="M52 84 H26 L14 74 H6" stroke="#D97706" strokeWidth="3" strokeLinecap="round" />
        <circle cx="5" cy="74" r="3" fill="#F59E0B" />

        <path d="M46 98 H22 L12 90 H6" stroke="#737373" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="5" cy="90" r="2.5" fill="#A3A3A3" />

        <path d="M42 112 H20 L10 106 H4" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="4" cy="106" r="2.5" fill="#F59E0B" />

        {/* Microchip Center Assembly */}
        <g transform="translate(100, 126)">
          <rect x="-12" y="-12" width="24" height="24" rx="2" fill="#171717" stroke="#F59E0B" strokeWidth="1.5" />
          <rect x="-6" y="-6" width="12" height="12" rx="1" fill="#FBBF24" />
          {/* Pins */}
          <path d="M-8 -15 V-12 M0 -15 V-12 M8 -15 V-12" stroke="#A3A3A3" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M-8 12 V15 M0 12 V15 M8 12 V15" stroke="#A3A3A3" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M-15 -8 H-12 M-15 0 H-12 M-15 8 H-12" stroke="#A3A3A3" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M12 -8 H15 M12 0 H15 M12 8 H15" stroke="#A3A3A3" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      </svg>

      {/* Brand Typography */}
      <div className="flex flex-col justify-center">
        <div className="flex items-center space-x-1">
          <span className={`${titleClasses} font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100 uppercase font-sans`}>
            INCEPTION
          </span>
          <span className="font-mono text-[9px] uppercase tracking-widest text-amber-700 dark:text-amber-400 font-bold px-1.5 py-0.5 border border-amber-500/35 rounded bg-amber-500/10">
            LABS
          </span>
        </div>

        {showSubtitle && (
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-500 dark:text-zinc-400 font-medium">
            CAMPUS HARDWARE & SYSTEMS
          </span>
        )}
      </div>
    </div>
  );
};
