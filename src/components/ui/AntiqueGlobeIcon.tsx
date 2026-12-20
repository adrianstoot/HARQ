import React from 'react';

interface AntiqueGlobeIconProps {
  className?: string;
  size?: number;
}

/**
 * Ornate antique brass armillary terrestrial globe SVG icon:
 * Tilted meridian ring, cradle arc, turned pedestal base,
 * and engraved latitude/longitude sphere.
 */
export const AntiqueGlobeIcon: React.FC<AntiqueGlobeIconProps> = ({
  className = '',
  size = 17,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Inner terrestrial sphere */}
    <circle cx="11.6" cy="9.9" r="6.1" stroke="currentColor" strokeWidth="1.35" />
    {/* Subtle engraved parallels & tilted meridian */}
    <ellipse
      cx="11.6"
      cy="9.9"
      rx="6.0"
      ry="2.1"
      transform="rotate(-18 11.6 9.9)"
      stroke="currentColor"
      strokeWidth="0.85"
      opacity="0.72"
    />
    <ellipse
      cx="11.6"
      cy="9.9"
      rx="2.35"
      ry="6.0"
      transform="rotate(-18 11.6 9.9)"
      stroke="currentColor"
      strokeWidth="0.85"
      opacity="0.72"
    />
    {/* Tilted polar axis pin */}
    <line x1="9.2" y1="2.4" x2="14.0" y2="17.4" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" />
    {/* Outer brass meridian cradle arc */}
    <path
      d="M15.8 3.2A8.1 8.1 0 0 1 7.4 16.6"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
    {/* Turned antique pedestal stand */}
    <line x1="11.6" y1="17.7" x2="11.6" y2="20.6" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
    <path d="M7.6 20.8H15.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M8.8 20.8L9.6 19.6H13.6L14.4 20.8" stroke="currentColor" strokeWidth="0.9" opacity="0.75" />
  </svg>
);
