import React from 'react';

interface ArchitoolEmblemProps {
  className?: string;
  size?: number;
  variant?: 'gold' | 'white' | 'dark';
}

/**
 * Pure vector line-art ARCHITOOL emblem:
 * Graduated circular protractor ring + architectural compass legs +
 * Roman semicircular arch with keystone + suspended plumb bob.
 * Transparent background — matches the luxury wireframe mark in Inicio & Globo 360°.
 */
export const ArchitoolEmblem: React.FC<ArchitoolEmblemProps> = ({
  className = '',
  size = 40,
  variant = 'gold',
}) => {
  const strokePrimary =
    variant === 'white'
      ? '#f7f8fc'
      : variant === 'dark'
        ? '#262118'
        : '#e7c98e';
  const strokeMuted =
    variant === 'white'
      ? 'rgba(247, 248, 252, 0.72)'
      : variant === 'dark'
        ? 'rgba(38, 33, 24, 0.65)'
        : 'rgba(231, 201, 142, 0.72)';

  const ticks = Array.from({ length: 48 }, (_, i) => {
    const angle = (i * 360) / 48;
    const major = i % 4 === 0;
    const r1 = 38.2;
    const r2 = major ? 34.0 : 35.9;
    return { angle, r1, r2, major };
  });

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer graduated protractor ring */}
      <circle cx="50" cy="52" r="39" stroke={strokePrimary} strokeWidth="1.25" />
      <circle cx="50" cy="52" r="32.2" stroke={strokeMuted} strokeWidth="0.9" />
      {ticks.map((tick, idx) => (
        <line
          key={idx}
          x1="50"
          y1={52 - tick.r1}
          x2="50"
          y2={52 - tick.r2}
          stroke={tick.major ? strokePrimary : strokeMuted}
          strokeWidth={tick.major ? '0.95' : '0.55'}
          transform={`rotate(${tick.angle} 50 52)`}
        />
      ))}

      {/* Roman semicircular arch & twin pilasters */}
      <path
        d="M34.5 76.5V56.5C34.5 47.9 41.4 41 50 41C58.6 41 65.5 47.9 65.5 56.5V76.5"
        stroke={strokePrimary}
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M39.5 76.5V57C39.5 51.2 44.2 46.5 50 46.5C55.8 46.5 60.5 51.2 60.5 57V76.5"
        stroke={strokeMuted}
        strokeWidth="0.95"
      />
      {/* Cornice lintel */}
      <path d="M29 41.5H71M31 44H69" stroke={strokePrimary} strokeWidth="1.1" strokeLinecap="round" />
      {/* Base plinths */}
      <path d="M31.5 76.5H42M58 76.5H68.5" stroke={strokePrimary} strokeWidth="1.15" strokeLinecap="round" />
      {/* Keystone */}
      <path
        d="M46.5 39.2H53.5L52 47.2H48L46.5 39.2Z"
        stroke={strokePrimary}
        strokeWidth="1.05"
        fill={variant === 'white' ? 'rgba(255,255,255,0.12)' : 'rgba(231,201,142,0.12)'}
      />

      {/* Plumb line & suspended architectural bob */}
      <line x1="50" y1="22.5" x2="50" y2="57.5" stroke={strokeMuted} strokeWidth="0.9" />
      <path
        d="M50 57.5L54.2 63.2L50 74.2L45.8 63.2L50 57.5Z"
        stroke={strokePrimary}
        strokeWidth="1.15"
        fill={variant === 'white' ? 'rgba(255,255,255,0.1)' : 'rgba(231,201,142,0.1)'}
      />
      <line x1="46.2" y1="63.2" x2="53.8" y2="63.2" stroke={strokeMuted} strokeWidth="0.8" />

      {/* Architectural compass legs */}
      <path
        d="M47.4 18.8L22.2 87.5L26.8 81.2L50 22.8L73.2 81.2L77.8 87.5L52.6 18.8"
        stroke={strokePrimary}
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
        fill={variant === 'white' ? 'rgba(255,255,255,0.06)' : 'rgba(231,201,142,0.06)'}
      />
      {/* Compass hinge pivot */}
      <circle
        cx="50"
        cy="14.8"
        r="5.2"
        stroke={strokePrimary}
        strokeWidth="1.35"
        fill={variant === 'white' ? 'rgba(30,45,68,0.45)' : 'rgba(12,16,24,0.8)'}
      />
      <circle cx="50" cy="14.8" r="2.2" stroke={strokeMuted} strokeWidth="0.9" />
      <line x1="48.5" y1="16.3" x2="51.5" y2="13.3" stroke={strokePrimary} strokeWidth="0.9" />
    </svg>
  );
};
