import React, { useEffect, useMemo, useState } from 'react';
import type { ArchiveWork, Language } from '@/types/harq';
import type { CodexDirectoryItem } from '@/data/codex';
import { ARCHITECT_PRITZKER } from '@/data/distinctions';
import { AIA_GOLD_MEDALS, STIRLING_SHORTLIST_2014 } from '@/data/architectProfiles';
import { t } from '@/data/translations';

export type DistinctionKind = 'aia' | 'pritzker' | 'stirling' | 'unesco' | 'docomomo' | 'award' | 'archive';

export interface ArchitectDistinction {
  id: string;
  kind: DistinctionKind;
  shortLabel: string;
  titleEs: string;
  titleEn: string;
  rimTopEs: string;
  rimTopEn: string;
  rimBottomEs: string;
  rimBottomEn: string;
  detailEs: string;
  detailEn: string;
}

export function buildArchitectDistinctions(
  author: CodexDirectoryItem,
  works: ArchiveWork[],
  lang: Language,
): ArchitectDistinction[] {
  const list: ArchitectDistinction[] = [];
  const pritzker = ARCHITECT_PRITZKER[author.id];
  const aia = AIA_GOLD_MEDALS[author.id];
  const stirling = STIRLING_SHORTLIST_2014[author.id];

  // 1. Pritzker Architecture Prize (highest international career prize)
  if (pritzker) {
    const yearTxt = pritzker.note ? t(pritzker.note, lang) : String(pritzker.year);
    list.push({
      id: `pritzker-${author.id}`,
      kind: 'pritzker',
      shortLabel: `Pritzker ${pritzker.year}`,
      titleEs: `Premio Pritzker · ${yearTxt}`,
      titleEn: `Pritzker Prize · ${yearTxt}`,
      rimTopEs: `PREMIO PRITZKER · ${pritzker.year}`,
      rimTopEn: `PRITZKER PRIZE · ${pritzker.year}`,
      rimBottomEs: 'FIRMITAS · UTILITAS · VENUSTAS',
      rimBottomEn: 'FIRMITAS · UTILITAS · VENUSTAS',
      detailEs: author.id === 'venturi' ? `Robert Venturi · ${yearTxt}` : yearTxt,
      detailEn: author.id === 'venturi' ? `Robert Venturi · ${yearTxt}` : yearTxt,
    });
  }

  // 2. AIA Gold Medal
  if (aia) {
    const firstYearMatch = aia.match(/\d{4}/);
    const shortYear = firstYearMatch ? firstYearMatch[0] : aia;
    list.push({
      id: `aia-${author.id}`,
      kind: 'aia',
      shortLabel: `AIA ${shortYear}`,
      titleEs: `Medalla de Oro AIA · ${aia}`,
      titleEn: `AIA Gold Medal · ${aia}`,
      rimTopEs: `AIA GOLD MEDAL · ${shortYear}`,
      rimTopEn: `AIA GOLD MEDAL · ${shortYear}`,
      rimBottomEs: 'AMERICAN INSTITUTE OF ARCHITECTS',
      rimBottomEn: 'AMERICAN INSTITUTE OF ARCHITECTS',
      detailEs: `Medalla de Oro AIA · ${aia}`,
      detailEn: `AIA Gold Medal · ${aia}`,
    });
  }

  // 3. RIBA Stirling Prize Shortlist
  if (stirling) {
    list.push({
      id: `stirling-${author.id}`,
      kind: 'stirling',
      shortLabel: 'Stirling 2014',
      titleEs: `Finalista RIBA Stirling · 2014`,
      titleEn: `RIBA Stirling Shortlist · 2014`,
      rimTopEs: 'RIBA STIRLING PRIZE · 2014',
      rimTopEn: 'RIBA STIRLING PRIZE · 2014',
      rimBottomEs: 'ROYAL INSTITUTE OF BRITISH ARCHITECTS',
      rimBottomEn: 'ROYAL INSTITUTE OF BRITISH ARCHITECTS',
      detailEs: stirling,
      detailEn: stirling,
    });
  }

  // 4. UNESCO World Heritage Sites in HARQ catalog for this architect
  const unescoWorks = works.filter((w) => Boolean(w.unescoYear));
  if (unescoWorks.length > 0) {
    const years = unescoWorks.map((w) => w.unescoYear!).sort((a, b) => a - b);
    const firstY = years[0];
    const lastY = years[years.length - 1];
    const span = firstY === lastY ? String(firstY) : `${firstY}–${lastY}`;
    const n = unescoWorks.length;
    list.push({
      id: `unesco-${author.id}`,
      kind: 'unesco',
      shortLabel: `UNESCO (${n})`,
      titleEs: `Patrimonio Mundial UNESCO · ${n} ${n === 1 ? 'obra' : 'obras'}`,
      titleEn: `UNESCO World Heritage · ${n} ${n === 1 ? 'site' : 'sites'}`,
      rimTopEs: 'PATRIMONIO MUNDIAL · UNESCO',
      rimTopEn: 'WORLD HERITAGE · UNESCO',
      rimBottomEs: `${n} ${n === 1 ? 'OBRA INSCRITA' : 'OBRAS INSCRITAS'} · ${span}`,
      rimBottomEn: `${n} ${n === 1 ? 'INSCRIBED SITE' : 'INSCRIBED SITES'} · ${span}`,
      detailEs: unescoWorks.slice(0, 3).map((w) => t(w.title, 'es')).join(' · ') + (n > 3 ? ` (+${n - 3})` : ''),
      detailEn: unescoWorks.slice(0, 3).map((w) => t(w.title, 'en')).join(' · ') + (n > 3 ? ` (+${n - 3})` : ''),
    });
  }

  // 5. Major Built-Work Awards (e.g. AIA 25-Year Award, RIBA Stirling Winner, etc.)
  const majorAwardWorks = works.filter((w) => Boolean(w.majorAward));
  if (majorAwardWorks.length > 0) {
    const firstAward = majorAwardWorks[0].majorAward!;
    const n = majorAwardWorks.length;
    list.push({
      id: `award-${author.id}`,
      kind: 'award',
      shortLabel: n === 1 ? 'Obra premiada' : `Premios (${n})`,
      titleEs: n === 1 ? t(firstAward, 'es') : `${n} obras con distinción internacional`,
      titleEn: n === 1 ? t(firstAward, 'en') : `${n} internationally awarded works`,
      rimTopEs: 'DISTINCIÓN ARQUITECTÓNICA',
      rimTopEn: 'ARCHITECTURAL DISTINCTION',
      rimBottomEs: `${n} ${n === 1 ? 'OBRA RECONOCIDA' : 'OBRAS RECONOCIDAS'}`,
      rimBottomEn: `${n} ${n === 1 ? 'RECOGNIZED WORK' : 'RECOGNIZED WORKS'}`,
      detailEs: majorAwardWorks.slice(0, 2).map((w) => `${t(w.title, 'es')} (${t(w.majorAward!, 'es')})`).join(' · '),
      detailEn: majorAwardWorks.slice(0, 2).map((w) => `${t(w.title, 'en')} (${t(w.majorAward!, 'en')})`).join(' · '),
    });
  }

  // 6. DOCOMOMO International Register of the Modern Movement
  const docoWorks = works.filter((w) => Boolean(w.docomomo));
  if (docoWorks.length > 0) {
    const n = docoWorks.length;
    list.push({
      id: `docomomo-${author.id}`,
      kind: 'docomomo',
      shortLabel: `DOCOMOMO (${n})`,
      titleEs: `Registro DOCOMOMO · ${n} ${n === 1 ? 'obra' : 'obras'}`,
      titleEn: `DOCOMOMO Register · ${n} ${n === 1 ? 'work' : 'works'}`,
      rimTopEs: 'REGISTRO DOCOMOMO · MODERNO',
      rimTopEn: 'DOCOMOMO MODERN REGISTER',
      rimBottomEs: `${n} ${n === 1 ? 'OBRA DOCUMENTADA' : 'OBRAS DOCUMENTADAS'}`,
      rimBottomEn: `${n} ${n === 1 ? 'DOCUMENTED WORK' : 'DOCUMENTED WORKS'}`,
      detailEs: docoWorks.slice(0, 3).map((w) => t(w.title, 'es')).join(' · ') + (n > 3 ? ` (+${n - 3})` : ''),
      detailEn: docoWorks.slice(0, 3).map((w) => t(w.title, 'en')).join(' · ') + (n > 3 ? ` (+${n - 3})` : ''),
    });
  }

  return list;
}

/** Crisp 18px symbolic icon used on multi-distinction tactile switch pills */
function MiniDistinctionIcon({ kind }: { kind: DistinctionKind }) {
  switch (kind) {
    case 'pritzker':
      return (
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <polygon points="12,5 14.5,9.5 19,12 14.5,14.5 12,19 9.5,14.5 5,12 9.5,9.5" />
          <circle cx="12" cy="12" r="2" fill="currentColor" />
        </svg>
      );
    case 'aia':
      return (
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" />
          <path d="M8.5 7.5h7M9.5 10v6.5M12 10v6.5M14.5 10v6.5M8 17.5h8" strokeLinecap="round" />
        </svg>
      );
    case 'stirling':
      return (
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" />
          <path d="M12 5.5 7.5 18M12 5.5 16.5 18M9 13.5h6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'unesco':
      return (
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path d="M4 9.5 12 5l8 4.5H4Z" strokeLinejoin="round" />
          <path d="M6.5 11v5.5M10 11v5.5M14 11v5.5M17.5 11v5.5M4.5 18h15" strokeLinecap="round" />
        </svg>
      );
    case 'docomomo':
      return (
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <rect x="4" y="6" width="16" height="12" rx="1.5" />
          <path d="M4 11h16M10 6v12M15 11v7" />
        </svg>
      );
    case 'award':
      return (
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <circle cx="12" cy="10" r="5.5" />
          <path d="m9 15-1.5 5 4.5-2 4.5 2-1.5-5" strokeLinejoin="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 6v12M6 12h12" />
        </svg>
      );
  }
}

/**
 * Physical 3D embossed metallic relief medallion SVG.
 * Uses brushed gold/bronze gradients for verified distinctions and matte gunmetal titanium
 * for the honest archival seal when an architect has no registered distinctions.
 */
function ReliefMedallionSVG({
  kind,
  rimTop,
  rimBottom,
  uid,
}: {
  kind: DistinctionKind;
  rimTop: string;
  rimBottom: string;
  uid: string;
}) {
  const isTitanium = kind === 'archive';
  const isSilverGold = kind === 'docomomo';

  const gradOuter = isTitanium
    ? ['#59616e', '#3a404a', '#262a31', '#1a1d22']
    : isSilverGold
      ? ['#e4decb', '#bdb296', '#8a7e63', '#524936']
      : ['#f6df9d', '#cfa451', '#976f28', '#5c4113'];

  const gradFace = isTitanium
    ? ['#434a55', '#2e333b', '#20242a']
    : isSilverGold
      ? ['#cfc6ae', '#9c9278', '#685f4b']
      : ['#e5c373', '#b88b37', '#7b581b'];

  const gradRelief = isTitanium
    ? ['#7a8392', '#4c5360', '#2b3038']
    : isSilverGold
      ? ['#f4eedc', '#c6ba99', '#7d7258']
      : ['#fff0bd', '#dfb45c', '#8c631e'];

  const inkDark = isTitanium ? '#14171c' : '#3d2807';
  const inkRim = isTitanium ? '#adb6c4' : '#f7e4b2';

  const safeId = uid.replace(/[^a-zA-Z0-9_-]/g, '');

  return (
    <svg
      className="cdx-nm-medal-svg"
      viewBox="0 0 220 220"
      role="img"
      aria-label={`${rimTop} ${rimBottom}`.trim()}
    >
      <defs>
        <radialGradient id={`mOuter-${safeId}`} cx="32%" cy="24%" r="78%">
          <stop offset="0%" stopColor={gradOuter[0]} />
          <stop offset="42%" stopColor={gradOuter[1]} />
          <stop offset="78%" stopColor={gradOuter[2]} />
          <stop offset="100%" stopColor={gradOuter[3]} />
        </radialGradient>
        <radialGradient id={`mFace-${safeId}`} cx="36%" cy="28%" r="72%">
          <stop offset="0%" stopColor={gradFace[0]} />
          <stop offset="56%" stopColor={gradFace[1]} />
          <stop offset="100%" stopColor={gradFace[2]} />
        </radialGradient>
        <linearGradient id={`mRelief-${safeId}`} x1="20%" y1="12%" x2="82%" y2="88%">
          <stop offset="0%" stopColor={gradRelief[0]} />
          <stop offset="48%" stopColor={gradRelief[1]} />
          <stop offset="100%" stopColor={gradRelief[2]} />
        </linearGradient>
        <filter id={`mEmboss-${safeId}`} x="-12%" y="-12%" width="124%" height="124%">
          <feDropShadow dx="1.4" dy="2.2" stdDeviation="1.6" floodColor="#000000" floodOpacity="0.62" />
        </filter>
        <path id={`mArcTop-${safeId}`} d="M 33,110 A 77,77 0 1,1 187,110" />
        <path id={`mArcBot-${safeId}`} d="M 31,115 A 79,79 0 0,0 189,115" />
      </defs>

      {/* Outer physical bevel coin edge */}
      <circle cx="110" cy="110" r="102" fill={`url(#mOuter-${safeId})`} stroke={inkDark} strokeWidth="2" />
      <circle cx="110" cy="110" r="97" fill="none" stroke="rgba(255,248,225,0.42)" strokeWidth="1.1" />
      {/* Milled coin beading */}
      <circle cx="110" cy="110" r="93" fill="none" stroke={inkDark} strokeWidth="2.4" strokeDasharray="1.8 3.6" opacity="0.52" />
      {/* Recessed inner coin face */}
      <circle cx="110" cy="110" r="88" fill={`url(#mFace-${safeId})`} stroke={inkDark} strokeWidth="1.4" />
      <circle cx="110" cy="110" r="66" fill="none" stroke="rgba(255,244,210,0.28)" strokeWidth="1" />
      <circle cx="110" cy="110" r="64" fill="none" stroke={inkDark} strokeWidth="1.2" opacity="0.48" />

      {/* Engraved circular rim lettering */}
      <text
        fill={inkRim}
        fontFamily="'JetBrains Mono', ui-monospace, monospace"
        fontSize="8.8"
        fontWeight="700"
        letterSpacing="1.6"
        style={{ textShadow: '0 1px 1px rgba(0,0,0,0.75)' }}
      >
        <textPath href={`#mArcTop-${safeId}`} startOffset="50%" textAnchor="middle">
          {rimTop}
        </textPath>
      </text>
      {rimBottom && (
        <text
          fill={inkRim}
          opacity="0.82"
          fontFamily="'JetBrains Mono', ui-monospace, monospace"
          fontSize="6.7"
          fontWeight="600"
          letterSpacing="1.1"
        >
          <textPath href={`#mArcBot-${safeId}`} startOffset="50%" textAnchor="middle">
            {rimBottom}
          </textPath>
        </text>
      )}

      {/* Center High-Relief Emblem by Distinction Kind */}
      <g filter={`url(#mEmboss-${safeId})`} fill={`url(#mRelief-${safeId})`} stroke={inkDark} strokeWidth="1.15" strokeLinejoin="round">
        {kind === 'aia' && (
          <g>
            {/* Classical Ionic Column + Laurel Wreath + Spread Wings (AIA Gold Medal homage) */}
            <path d="M 59,138 C 52,115 58,86 76,72 C 68,94 69,116 77,138 Z" />
            <path d="M 161,138 C 168,115 162,86 144,72 C 152,94 151,116 143,138 Z" />
            <path d="M 75,146 C 90,158 130,158 145,146 L 138,140 C 125,149 95,149 82,140 Z" />
            {/* Ionic Column */}
            <rect x="92" y="76" width="36" height="8" rx="3" />
            <circle cx="94" cy="80" r="4.5" />
            <circle cx="126" cy="80" r="4.5" />
            <rect x="98" y="84" width="24" height="54" />
            <line x1="104" y1="86" x2="104" y2="136" stroke={inkDark} strokeWidth="1.1" />
            <line x1="110" y1="86" x2="110" y2="136" stroke={inkDark} strokeWidth="1.1" />
            <line x1="116" y1="86" x2="116" y2="136" stroke={inkDark} strokeWidth="1.1" />
            <rect x="91" y="138" width="38" height="6" rx="1.5" />
            {/* Heraldic Eagle Wings across column */}
            <path d="M 110,95 L 126,104 L 146,96 L 136,118 L 118,122 L 110,132 L 102,122 L 84,118 L 74,96 L 94,104 Z" />
            <circle cx="110" cy="94" r="4.5" />
          </g>
        )}

        {kind === 'pritzker' && (
          <g>
            {/* Louis Sullivan Eight-Fold Ornamental Rosette (Pritzker Medallion) */}
            <circle cx="110" cy="110" r="50" fill="none" stroke={`url(#mRelief-${safeId})`} strokeWidth="2.4" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <g key={deg} transform={`rotate(${deg} 110 110)`}>
                <path d="M 110,60 C 118,74 118,90 110,104 C 102,90 102,74 110,60 Z" />
                <circle cx="110" cy="68" r="2.6" fill={inkDark} stroke="none" opacity="0.45" />
              </g>
            ))}
            <polygon points="110,82 126,94 138,110 126,126 110,138 94,126 82,110 94,94" />
            <circle cx="110" cy="110" r="14" />
            <circle cx="110" cy="110" r="6" fill={inkDark} opacity="0.32" />
          </g>
        )}

        {kind === 'stirling' && (
          <g>
            {/* Architectural Drafting Compass & Stepped Modernist Arch */}
            <path d="M 68,144 L 68,94 A 42,42 0 0,1 152,94 L 152,144 L 138,144 L 138,96 A 28,28 0 0,0 82,96 L 82,144 Z" />
            <path d="M 110,66 L 88,148 L 96,148 L 110,94 L 124,148 L 132,148 Z" />
            <circle cx="110" cy="70" r="7" />
            <rect x="82" y="114" width="56" height="5" rx="2" />
          </g>
        )}

        {kind === 'unesco' && (
          <g>
            {/* Classical Temple Front inside World Heritage Protection Rings */}
            <circle cx="110" cy="110" r="52" fill="none" stroke={`url(#mRelief-${safeId})`} strokeWidth="2.8" />
            <polygon points="110,70 150,92 70,92" />
            <rect x="73" y="92" width="74" height="6" />
            <rect x="78" y="98" width="9" height="36" />
            <rect x="96" y="98" width="9" height="36" />
            <rect x="115" y="98" width="9" height="36" />
            <rect x="133" y="98" width="9" height="36" />
            <rect x="70" y="134" width="80" height="6" />
            <rect x="65" y="140" width="90" height="6" />
          </g>
        )}

        {kind === 'docomomo' && (
          <g>
            {/* Modernist Free-Plan Cantilevered Frame & Grid */}
            <rect x="66" y="76" width="88" height="10" rx="1.5" />
            <rect x="66" y="134" width="88" height="10" rx="1.5" />
            <rect x="78" y="86" width="8" height="48" />
            <rect x="106" y="86" width="8" height="48" />
            <rect x="134" y="86" width="8" height="48" />
            <rect x="70" y="106" width="60" height="8" rx="1" />
            <circle cx="144" cy="110" r="10" />
          </g>
        )}

        {kind === 'award' && (
          <g>
            {/* Architectural Prism & Laurel Crown */}
            <path d="M 66,136 C 58,112 66,86 84,74 C 76,94 78,114 84,136 Z" />
            <path d="M 154,136 C 162,112 154,86 136,74 C 144,94 142,114 136,136 Z" />
            <polygon points="110,66 138,104 110,146 82,104" />
            <line x1="110" y1="66" x2="110" y2="146" stroke={inkDark} strokeWidth="1.3" />
            <line x1="82" y1="104" x2="138" y2="104" stroke={inkDark} strokeWidth="1.2" />
          </g>
        )}

        {kind === 'archive' && (
          <g opacity="0.88">
            {/* Matte Titanium Archival Compass & Set Square Seal (never pretends to be a prize) */}
            <polygon points="74,142 74,76 140,142" fill="none" stroke={`url(#mRelief-${safeId})`} strokeWidth="5.5" />
            <path d="M 110,68 L 90,144 L 97,144 L 110,92 L 123,144 L 130,144 Z" />
            <circle cx="110" cy="72" r="6" />
          </g>
        )}
      </g>

      {/* Subtle top-left specular gleam across the physical coin */}
      <ellipse cx="82" cy="74" rx="44" ry="22" transform="rotate(-28 82 74)" fill="rgba(255,250,235,0.11)" pointerEvents="none" />
    </svg>
  );
}

export function DistinctionMedallionModule({
  author,
  works,
  lang,
}: {
  author: CodexDirectoryItem;
  works: ArchiveWork[];
  lang: Language;
}) {
  const es = lang === 'es';
  const items = useMemo(() => buildArchitectDistinctions(author, works, lang), [author, works, lang]);
  const [selectedIdx, setSelectedIdx] = useState(0);

  useEffect(() => {
    setSelectedIdx(0);
  }, [author.id]);

  const active = items[selectedIdx] ?? items[0];

  if (!active) {
    return (
      <section className="cdx-nm-awards-card" data-nm-awards="archive">
        <div className="cdx-nm-medal-well is-archive">
          <ReliefMedallionSVG
            kind="archive"
            rimTop={es ? `ARCHIVO HARQ · ${author.volume === 'VOL1' ? 'VOL. I' : 'VOL. II'}` : `HARQ ARCHIVE · ${author.volume === 'VOL1' ? 'VOL. I' : 'VOL. II'}`}
            rimBottom={es ? 'MAESTRO DE REFERENCIA' : 'CANONICAL ARCHITECT'}
            uid={`arch-${author.id}`}
          />
        </div>
        <div className="cdx-nm-awards-meta">
          <span className="cdx-nm-awards-kicker">
            {es ? 'DISTINCIONES Y ARCHIVO' : 'DISTINCTIONS & ARCHIVE'}
          </span>
          <div className="cdx-nm-award-readout is-muted">
            <MiniDistinctionIcon kind="archive" />
            <span>{es ? 'Sin premios contemporáneos registrados' : 'No contemporary prizes registered'}</span>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="cdx-nm-awards-card" data-nm-awards={active.kind} data-nm-awards-count={items.length}>
      <div className="cdx-nm-medal-well">
        <ReliefMedallionSVG
          kind={active.kind}
          rimTop={es ? active.rimTopEs : active.rimTopEn}
          rimBottom={es ? active.rimBottomEs : active.rimBottomEn}
          uid={`${active.id}-${selectedIdx}`}
        />
      </div>

      <div className="cdx-nm-awards-meta">
        <div className="cdx-nm-awards-head">
          <span className="cdx-nm-awards-kicker">
            {es ? 'PREMIOS Y DISTINCIONES' : 'AWARDS & DISTINCTIONS'}
          </span>
          {items.length > 1 && (
            <span className="cdx-nm-awards-count">
              {selectedIdx + 1} / {items.length}
            </span>
          )}
        </div>

        {/* Representative tactile icon rack when an architect holds multiple distinctions */}
        {items.length > 1 && (
          <div className="cdx-nm-medal-rack" role="tablist" aria-label={es ? 'Distinciones del arquitecto' : 'Architect distinctions'}>
            {items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={idx === selectedIdx}
                className={`cdx-nm-medal-pill is-${item.kind}`}
                title={es ? item.titleEs : item.titleEn}
                onClick={() => setSelectedIdx(idx)}
              >
                <MiniDistinctionIcon kind={item.kind} />
                <span>{item.shortLabel}</span>
              </button>
            ))}
          </div>
        )}

        {/* Recessed machined readout capsule matching reference bottom dropdown bar */}
        <div className="cdx-nm-award-readout" data-nm-award-active>
          <span className={`cdx-nm-award-badge-ico is-${active.kind}`}>
            <MiniDistinctionIcon kind={active.kind} />
          </span>
          <div className="cdx-nm-award-readout-text">
            <strong>{es ? active.titleEs : active.titleEn}</strong>
            {(es ? active.detailEs : active.detailEn) !== (es ? active.titleEs : active.titleEn) && (
              <small>{es ? active.detailEs : active.detailEn}</small>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
