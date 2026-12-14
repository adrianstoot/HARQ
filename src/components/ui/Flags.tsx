import React from 'react';
import { Language } from '@/types/harq';

export interface LanguageMeta {
  code: Language;
  shortLabel: string;
  nativeName: string;
  regionHint: string;
  rtl?: boolean;
}

export const LANGUAGE_OPTIONS: LanguageMeta[] = [
  { code: 'es', shortLabel: 'ES', nativeName: 'Español', regionHint: 'España' },
  { code: 'en', shortLabel: 'EN', nativeName: 'English', regionHint: 'United Kingdom' },
  { code: 'fr', shortLabel: 'FR', nativeName: 'Français', regionHint: 'France' },
  { code: 'pt', shortLabel: 'PT', nativeName: 'Português', regionHint: 'Portugal' },
  { code: 'de', shortLabel: 'DE', nativeName: 'Deutsch', regionHint: 'Deutschland' },
  { code: 'ar', shortLabel: 'AR', nativeName: 'العربية', regionHint: 'المغرب', rtl: true },
  { code: 'zh', shortLabel: 'ZH', nativeName: '中文', regionHint: '中国' },
];

const FRAME_CLS =
  'inline-block rounded-[2px] overflow-hidden ring-1 ring-white/25 dark:ring-white/25 shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.3)]';

/** Spain — Español */
export const FlagES: React.FC<{ className?: string }> = ({ className = 'w-4 h-3' }) => (
  <svg viewBox="0 0 24 16" className={`${FRAME_CLS} ${className}`} aria-hidden="true">
    <rect width="24" height="16" fill="#AA151B" />
    <rect y="4" width="24" height="8" fill="#F1BF00" />
    <rect x="6.2" y="6.2" width="2.6" height="3.6" rx="0.6" fill="#AA151B" />
    <rect x="6.8" y="6.8" width="1.4" height="2.2" fill="#F1BF00" opacity="0.65" />
  </svg>
);

/** United Kingdom — English */
export const FlagEN: React.FC<{ className?: string }> = ({ className = 'w-4 h-3' }) => (
  <svg viewBox="0 0 24 16" className={`${FRAME_CLS} ${className}`} aria-hidden="true">
    <rect width="24" height="16" fill="#012169" />
    <path d="M0,0 L24,16 M24,0 L0,16" stroke="#FFFFFF" strokeWidth="2.8" />
    <path d="M0,0 L24,16 M24,0 L0,16" stroke="#C8102E" strokeWidth="1.2" />
    <path d="M12,0 V16 M0,8 H24" stroke="#FFFFFF" strokeWidth="4.4" />
    <path d="M12,0 V16 M0,8 H24" stroke="#C8102E" strokeWidth="2.4" />
  </svg>
);

/** France — Français */
export const FlagFR: React.FC<{ className?: string }> = ({ className = 'w-4 h-3' }) => (
  <svg viewBox="0 0 24 16" className={`${FRAME_CLS} ${className}`} aria-hidden="true">
    <rect width="8" height="16" fill="#002395" />
    <rect x="8" width="8" height="16" fill="#FFFFFF" />
    <rect x="16" width="8" height="16" fill="#ED2939" />
  </svg>
);

/** Portugal — Português */
export const FlagPT: React.FC<{ className?: string }> = ({ className = 'w-4 h-3' }) => (
  <svg viewBox="0 0 24 16" className={`${FRAME_CLS} ${className}`} aria-hidden="true">
    <rect width="9.6" height="16" fill="#006600" />
    <rect x="9.6" width="14.4" height="16" fill="#FF0000" />
    <circle cx="9.6" cy="8" r="3.1" fill="#FFCC00" />
    <rect x="8.3" y="6.6" width="2.6" height="2.8" rx="0.8" fill="#D41C1C" />
    <rect x="8.9" y="7.2" width="1.4" height="1.6" rx="0.3" fill="#FFFFFF" />
  </svg>
);

/** Germany — Deutsch */
export const FlagDE: React.FC<{ className?: string }> = ({ className = 'w-4 h-3' }) => (
  <svg viewBox="0 0 24 16" className={`${FRAME_CLS} ${className}`} aria-hidden="true">
    <rect width="24" height="5.34" fill="#141414" />
    <rect y="5.33" width="24" height="5.34" fill="#DD0000" />
    <rect y="10.66" width="24" height="5.34" fill="#FFCE00" />
  </svg>
);

/** Morocco — العربية (Bandera oficial de Marruecos con la estrella verde de cinco puntas) */
export const FlagAR: React.FC<{ className?: string }> = ({ className = 'w-4 h-3' }) => (
  <svg viewBox="0 0 24 16" className={`${FRAME_CLS} ${className}`} aria-hidden="true">
    <rect width="24" height="16" fill="#C1272D" />
    <polygon
      points="12,3.4 13.9,9.3 8.9,5.7 15.1,5.7 10.1,9.3"
      transform="translate(0 1.45)"
      fill="none"
      stroke="#006233"
      strokeWidth="1.25"
      strokeLinejoin="miter"
    />
  </svg>
);

/** China — 中文 */
export const FlagZH: React.FC<{ className?: string }> = ({ className = 'w-4 h-3' }) => (
  <svg viewBox="0 0 24 16" className={`${FRAME_CLS} ${className}`} aria-hidden="true">
    <rect width="24" height="16" fill="#DE2910" />
    <polygon
      points="5.2,2.4 6.1,5.1 3.8,3.4 6.6,3.4 4.3,5.1"
      transform="scale(1.15) translate(-0.6 -0.2)"
      fill="#FFDE00"
    />
    <circle cx="9.6" cy="2.6" r="0.62" fill="#FFDE00" />
    <circle cx="11.0" cy="4.2" r="0.62" fill="#FFDE00" />
    <circle cx="11.0" cy="6.2" r="0.62" fill="#FFDE00" />
    <circle cx="9.6" cy="7.7" r="0.62" fill="#FFDE00" />
  </svg>
);

export const LanguageFlag: React.FC<{ lang: Language; className?: string }> = ({ lang, className = 'w-4 h-3' }) => {
  switch (lang) {
    case 'es':
      return <FlagES className={className} />;
    case 'en':
      return <FlagEN className={className} />;
    case 'fr':
      return <FlagFR className={className} />;
    case 'pt':
      return <FlagPT className={className} />;
    case 'de':
      return <FlagDE className={className} />;
    case 'ar':
      return <FlagAR className={className} />;
    case 'zh':
      return <FlagZH className={className} />;
  }
};
