import React from 'react';

interface DharaIconProps {
  className?: string;
  size?: number;
}

export const DharaIcon: React.FC<DharaIconProps> = ({ className = 'w-9 h-9', size }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 100 100" 
    width={size} 
    height={size}
    className={className}
    fill="none"
  >
    <defs>
      <linearGradient id="dharaGradIcon" x1="0%" y1="100%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#059669" />
        <stop offset="55%" stopColor="#0284c7" />
        <stop offset="100%" stopColor="#38bdf8" />
      </linearGradient>
      <linearGradient id="amberAccentIcon" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
    </defs>

    {/* Base Leaf Contour */}
    <path 
      d="M50 5 C75 5 95 30 95 60 C95 85 70 95 50 95 C30 95 5 85 5 60 C5 30 25 5 50 5 Z" 
      fill="none" 
      stroke="url(#dharaGradIcon)" 
      strokeWidth="4.5" 
      strokeLinecap="round"
    />
    
    {/* Coarse to Fine Downscaling Isobars */}
    <path 
      d="M50 95 L50 15" 
      stroke="url(#dharaGradIcon)" 
      strokeWidth="3" 
      strokeLinecap="round" 
      strokeDasharray="1 3"
    />
    <path 
      d="M25 45 Q50 35 75 45" 
      fill="none" 
      stroke="#38bdf8" 
      strokeWidth="2.8" 
      strokeLinecap="round"
    />
    <path 
      d="M15 62 Q50 52 85 62" 
      fill="none" 
      stroke="#0284c7" 
      strokeWidth="2.8" 
      strokeLinecap="round"
    />
    <path 
      d="M25 78 Q50 70 75 78" 
      fill="none" 
      stroke="#059669" 
      strokeWidth="2.8" 
      strokeLinecap="round"
    />

    {/* Microclimate Target Point / Sun Pip */}
    <circle cx="50" cy="20" r="4.5" fill="url(#amberAccentIcon)" />
  </svg>
);

interface DharaFullLogoProps {
  theme?: 'light' | 'dark';
  className?: string;
}

export const DharaFullLogo: React.FC<DharaFullLogoProps> = ({ theme = 'light', className = 'h-11 w-auto' }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 400 120" 
    className={className}
    fill="none"
  >
    <defs>
      <linearGradient id="dharaGradFull" x1="0%" y1="100%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#059669" />
        <stop offset="55%" stopColor="#0284c7" />
        <stop offset="100%" stopColor="#38bdf8" />
      </linearGradient>
      <linearGradient id="amberAccentFull" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
    </defs>

    {/* ICON: Micro-Isobar Downscaling Leaf */}
    <g transform="translate(20, 10)">
      <path 
        d="M50 5 C75 5 95 30 95 60 C95 85 70 95 50 95 C30 95 5 85 5 60 C5 30 25 5 50 5 Z" 
        fill="none" 
        stroke="url(#dharaGradFull)" 
        strokeWidth="4" 
        strokeLinecap="round"
      />
      <path 
        d="M50 95 L50 15" 
        stroke="url(#dharaGradFull)" 
        strokeWidth="3" 
        strokeLinecap="round" 
        strokeDasharray="1 3"
      />
      <path 
        d="M25 45 Q50 35 75 45" 
        fill="none" 
        stroke="#38bdf8" 
        strokeWidth="2.5" 
        strokeLinecap="round"
      />
      <path 
        d="M15 62 Q50 52 85 62" 
        fill="none" 
        stroke="#0284c7" 
        strokeWidth="2.5" 
        strokeLinecap="round"
      />
      <path 
        d="M25 78 Q50 70 75 78" 
        fill="none" 
        stroke="#059669" 
        strokeWidth="2.5" 
        strokeLinecap="round"
      />
      <circle cx="50" cy="20" r="4.5" fill="url(#amberAccentFull)" />
    </g>

    {/* BRAND NAME & TAGLINE */}
    <g transform="translate(135, 30)">
      <text 
        x="0" 
        y="38" 
        fontFamily="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" 
        fontSize="40" 
        fontWeight="900" 
        letterSpacing="3" 
        fill={theme === 'light' ? '#0f172a' : '#f8fafc'}
      >
        DHA<tspan fill="#0284c7">R</tspan><tspan fill="#059669">A</tspan>
      </text>

      <text 
        x="2" 
        y="60" 
        fontFamily="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" 
        fontSize="11" 
        fontWeight="700" 
        letterSpacing="2.5" 
        fill={theme === 'light' ? '#64748b' : '#94a3b8'}
      >
        PANCHAYAT AGROMET DOWNSCALING
      </text>
    </g>
  </svg>
);
