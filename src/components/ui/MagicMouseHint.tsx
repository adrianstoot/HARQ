import React from 'react';
import './magicMouseHint.css';

interface MagicMouseHintProps {
  mode: 'orbit' | 'swipe';
  lang: string;
  className?: string;
}

/**
 * Sleek minimal Apple Magic Mouse gesture indicator (pure inline SVG + CSS animation).
 * Shows users intuitively how to drag/orbit the 3D globe or drag/scroll carousels.
 */
export const MagicMouseHint: React.FC<MagicMouseHintProps> = ({ mode, lang, className = '' }) => {
  const es = lang === 'es';
  const label =
    mode === 'orbit'
      ? (es ? 'Arrastra para girar · Rueda para zoom' : 'Drag to orbit · Scroll to zoom')
      : (es ? 'Arrastra o usa la rueda para deslizar' : 'Drag or scroll to browse');

  return (
    <div className={`hq-mm-hint ${className}`} aria-hidden="true">
      <span className={`hq-mm-device is-${mode}`}>
        <svg viewBox="0 0 24 38" width="15" height="24" fill="none">
          <rect
            x="2.5"
            y="2.5"
            width="19"
            height="33"
            rx="9.5"
            stroke="rgba(244, 212, 140, 0.85)"
            strokeWidth="1.5"
            fill="rgba(8, 16, 28, 0.55)"
          />
          <line x1="12" y1="6.5" x2="12" y2="14.5" stroke="rgba(140, 202, 255, 0.78)" strokeWidth="1.5" strokeLinecap="round" />
          <circle className="hq-mm-dot" cx="12" cy="11" r="2.2" fill="#f6da96" />
        </svg>
      </span>
      <span className="hq-mm-label">{label}</span>
    </div>
  );
};
