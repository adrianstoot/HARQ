import React, { useMemo, useState } from 'react';
import { Compass, Crown, Film, Globe2, Landmark, MapPin, Play, RotateCcw, Sparkles } from 'lucide-react';
import { Language, WorkItem } from '@/types/harq';
import {
  ROMAN_DYNASTIES,
  ROMAN_IMPERIAL_CITIES_BLUEPRINT,
  RomanDynastyPhase,
} from '@/data/romanTimeline';
import { getEpochIdForDynasty } from '@/data/historicalWorld';
import { RomanLaurelIcon } from '@/components/ui/TimeTravelOverlay';
import { isRtlLanguage, L, t, UI_TEXT } from '@/data/translations';

interface RomanTimelineProps {
  lang: Language;
  dark: boolean;
  romanWorks: WorkItem[];
  activeDynastyId: string | null;
  onSelectDynasty: (dynastyId: string | null) => void;
  onOpenGlobe: () => void;
  onLaunchRomanTimeTravel: (opts: { documentary: boolean; epochId?: string }) => void;
  onInspectWork: (work: WorkItem) => void;
}

const DYNASTY_MINIATURE_PATH: Record<string, string> = {
  flavia: 'assets/miniatures3d/coliseo.webp',
  antonina: 'assets/miniatures3d/panteon.webp',
  severa: 'assets/miniatures3d/volubilis.webp',
  'crisis-iii': 'assets/miniatures3d/el-djem.webp',
};

const DYNASTY_ROMAN_NUMERAL: Record<string, string> = {
  republica: 'I',
  'julio-claudia': 'II',
  flavia: 'III',
  antonina: 'IV',
  severa: 'V',
  'crisis-iii': 'VI',
  'tetrarquia-constantino': 'VII',
  'bajo-imperio': 'VIII',
};

/** Fine engraved gold architectural miniature glyphs for dynasties rendered in linework */
const DynastyLineGlyph: React.FC<{ id: string }> = ({ id }) => {
  switch (id) {
    case 'republica':
      return (
        <svg viewBox="0 0 48 48" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.3">
          <path d="M8 20L24 10l16 10H8Z" strokeLinejoin="round" />
          <path d="M12 20v14M18 20v14M24 20v14M30 20v14M36 20v14" strokeLinecap="round" />
          <path d="M6 36h36M9 39h30" strokeLinecap="round" />
        </svg>
      );
    case 'julio-claudia':
      return (
        <svg viewBox="0 0 48 48" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.3">
          <path d="M8 28a16 16 0 0 1 32 0" />
          <path d="M13 28a11 11 0 0 1 22 0" />
          <path d="M18 28a6 6 0 0 1 12 0" />
          <path d="M7 28h34M10 34h28M14 28v6M24 28v6M34 28v6" strokeLinecap="round" />
        </svg>
      );
    case 'tetrarquia-constantino':
      return (
        <svg viewBox="0 0 48 48" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.3">
          <path d="M7 38h34" strokeLinecap="round" />
          <path d="M10 38V23a6 6 0 0 1 12 0v15M26 38V23a6 6 0 0 1 12 0v15" />
          <path d="M14 16a10 10 0 0 1 20 0" strokeDasharray="2 1.5" />
          <path d="M8 38V18h32v20" strokeOpacity="0.6" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 48 48" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.3">
          <path d="M15 38V24l9-9 9 9v14" strokeLinejoin="round" />
          <path d="M8 38V27l7-3M40 38V27l-7-3" strokeLinejoin="round" />
          <path d="M21 38v-8a3 3 0 0 1 6 0v8" />
          <path d="M24 9v6M21.5 11.5h5" strokeLinecap="round" />
          <path d="M6 38h36" strokeLinecap="round" />
        </svg>
      );
  }
};

export const RomanTimeline: React.FC<RomanTimelineProps> = ({
  lang,
  dark,
  romanWorks,
  activeDynastyId,
  onSelectDynasty,
  onOpenGlobe,
  onLaunchRomanTimeTravel,
  onInspectWork,
}) => {
  const rtl = isRtlLanguage(lang);
  const [panelTab, setPanelTab] = useState<'timeline' | 'empire'>('timeline');
  const [selectedEmperorIdx, setSelectedEmperorIdx] = useState<number>(0);

  const workById = useMemo(() => {
    const map = new Map<string, WorkItem>();
    for (const w of romanWorks) map.set(w.id, w);
    return map;
  }, [romanWorks]);

  const activeDynasty: RomanDynastyPhase | null = useMemo(
    () => (activeDynastyId ? ROMAN_DYNASTIES.find((d) => d.id === activeDynastyId) ?? null : null),
    [activeDynastyId],
  );

  // When no dynasty filter is locked, preview Antonina (Pantheon era)
  const previewDynasty = activeDynasty ?? ROMAN_DYNASTIES[3];
  const safeEmpIdx = Math.min(selectedEmperorIdx, Math.max(0, previewDynasty.emperors.length - 1));
  const activeEmperor = previewDynasty.emperors[safeEmpIdx];

  const handleDynastyClick = (id: string) => {
    setSelectedEmperorIdx(0);
    if (activeDynastyId === id) {
      onSelectDynasty(null);
    } else {
      onSelectDynasty(id);
    }
  };

  const goldBorder = dark ? 'border-[#b99760]/30' : 'border-[#8c6428]/30';
  const mutedText = dark ? 'text-[#a49987]' : 'text-[#6c5f4c]';
  const headingText = dark ? 'text-[#faeed8]' : 'text-[#231b11]';
  const bodyText = dark ? 'text-[#c8bfb0]' : 'text-[#4e4334]';
  const giltText = dark ? 'text-[#ddb878]' : 'text-[#8c6428]';

  return (
    <section
      dir={rtl ? 'rtl' : 'ltr'}
      className="rome-frame rome-grain overflow-hidden transition-all duration-300"
    >
      {/* Featured 3D Documentary Expansion Simulation Launch Strip — Museum Bronze & Gold Edition */}
      <div
        className={`px-6 lg:px-7 py-4 border-b ${goldBorder} flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
          dark
            ? 'bg-[radial-gradient(ellipse_at_12%_50%,rgba(166,43,62,0.16),rgba(18,16,13,0.92)_62%)]'
            : 'bg-[radial-gradient(ellipse_at_12%_50%,rgba(166,43,62,0.08),rgba(250,247,240,0.96)_62%)]'
        }`}
      >
        <div className="flex items-start gap-3.5 min-w-0">
          <div
            className={`w-10 h-10 rounded-[4px] flex items-center justify-center shrink-0 mt-0.5 border ${
              dark
                ? 'bg-[#1a1612] border-[#c5a475]/45 text-[#e5c694] shadow-[0_0_16px_rgba(221,184,120,0.12)]'
                : 'bg-[#f4ede0] border-[#8c6428]/40 text-[#7a5824]'
            }`}
          >
            <RomanLaurelIcon className="w-5 h-5" />
          </div>
          <div className="space-y-1 min-w-0">
            <div className={`flex flex-wrap items-center gap-2 text-[10px] font-medium uppercase tracking-[0.2em] ${giltText}`}>
              <Film className="w-3 h-3" />
              <span>IMPERIVM ROMANVM</span>
              <span className="rome-diamond" />
              <span>509 A.C. – 476 D.C.</span>
            </div>
            <h3 className={`rome-font-book text-base lg:text-[17px] tracking-tight ${headingText}`}>
              {t(UI_TEXT.launchRomanDocBannerTitle, lang)}
            </h3>
            <p className={`text-[11.5px] max-w-2xl leading-relaxed ${mutedText}`}>
              {t(UI_TEXT.launchRomanDocBannerSub, lang)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={() => onLaunchRomanTimeTravel({ documentary: true, epochId: 'rep-509bc' })}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-[3px] text-[11px] font-medium uppercase tracking-[0.14em] border transition ${
              dark
                ? 'bg-[#211b14] hover:bg-[#2d2419] border-[#ffdc91]/70 text-[#faeed8] shadow-[0_0_20px_rgba(236,159,53,0.22)]'
                : 'bg-[#231b11] hover:bg-[#382b1c] border-[#8c6428] text-[#faeed8] shadow-md'
            }`}
          >
            <Play className="w-3 h-3 fill-current text-[#ddb878]" />
            <span>{t(UI_TEXT.docSimBtn, lang)}</span>
          </button>

          <button
            onClick={() =>
              onLaunchRomanTimeTravel({
                documentary: false,
                epochId: getEpochIdForDynasty(previewDynasty.id),
              })
            }
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-[3px] text-[11px] font-medium uppercase tracking-[0.12em] border transition ${
              dark
                ? 'bg-[#171512]/90 hover:bg-[#231f1a] border-[#bc9d66]/35 text-[#e5c694]'
                : 'bg-white/90 hover:bg-[#f2ebde] border-[#8c6428]/35 text-[#2c2419]'
            }`}
          >
            <Globe2 className="w-3.5 h-3.5 opacity-80" />
            <span>{t(UI_TEXT.exploreDynastyOnGlobe, lang)}</span>
          </button>
        </div>
      </div>

      {/* Top Section Header & Minimalist Dock Mode Switcher */}
      <div className={`px-6 lg:px-7 pt-5 pb-4 border-b ${goldBorder} flex flex-col lg:flex-row lg:items-center justify-between gap-3`}>
        <div className="space-y-1">
          <div className={`flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.22em] font-medium ${giltText}`}>
            <Crown className="w-3.5 h-3.5 opacity-85" />
            <span>
              {lang === 'es'
                ? 'CRONOLOGÍA IMPERIAL ROMANA'
                : 'ROMAN IMPERIAL CHRONOLOGY'}
            </span>
            <span className="rome-diamond" />
            <span>509 A.C. – 476 D.C.</span>
            <span className="rome-diamond" />
            <span>
              {ROMAN_DYNASTIES.length} {lang === 'es' ? 'DINASTÍAS' : 'DYNASTIES'}
            </span>
            <span className="rome-diamond" />
            <span>
              {romanWorks.length} {lang === 'es' ? 'OBRAS VINCULADAS' : 'LINKED WORKS'}
            </span>
          </div>
          <h3 className={`rome-font-book text-lg lg:text-xl tracking-tight ${headingText}`}>
            {lang === 'es'
              ? 'República, Dinastías Imperiales y Ciudades del Imperio'
              : 'Republic, Imperial Dynasties & Cities of the Empire'}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeDynastyId && (
            <button
              onClick={() => onSelectDynasty(null)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[3px] text-[10.5px] uppercase tracking-[0.12em] font-medium border transition ${
                dark
                  ? 'bg-[#2a2216] border-[#ffdc91]/65 text-[#faeed8] hover:bg-[#352a1b]'
                  : 'bg-[#231b11] border-[#8c6428] text-[#faeed8] hover:bg-[#382b1c]'
              }`}
            >
              <RotateCcw className="w-3 h-3" />
              <span>{lang === 'es' ? `Todas (${romanWorks.length})` : `All (${romanWorks.length})`}</span>
            </button>
          )}

          <div
            className={`inline-flex p-0.5 rounded-[4px] border text-[10.5px] uppercase tracking-[0.12em] ${
              dark ? 'bg-[#12100e] border-[#bc9d66]/30' : 'bg-[#efe8da] border-[#8c6428]/25'
            }`}
          >
            <button
              onClick={() => setPanelTab('timeline')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[3px] font-medium transition ${
                panelTab === 'timeline'
                  ? dark
                    ? 'bg-[#201c16] text-[#faeed8] border border-[#e6bf86]/70 shadow-[0_0_12px_rgba(221,184,120,0.16)]'
                    : 'bg-white text-[#231b11] border border-[#8c6428]/60 shadow-sm'
                  : `${mutedText} hover:opacity-100 border border-transparent`
              }`}
            >
              <Landmark className="w-3 h-3" />
              <span>{lang === 'es' ? 'Línea Dinástica' : 'Dynastic Timeline'}</span>
            </button>
            <button
              onClick={() => setPanelTab('empire')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[3px] font-medium transition ${
                panelTab === 'empire'
                  ? dark
                    ? 'bg-[#201c16] text-[#faeed8] border border-[#e6bf86]/70 shadow-[0_0_12px_rgba(221,184,120,0.16)]'
                    : 'bg-white text-[#231b11] border border-[#8c6428]/60 shadow-sm'
                  : `${mutedText} hover:opacity-100 border border-transparent`
              }`}
            >
              <Compass className="w-3 h-3" />
              <span>{lang === 'es' ? 'Red de Ciudades (Atlas)' : 'Imperial Cities (Atlas)'}</span>
            </button>
          </div>
        </div>
      </div>

      {panelTab === 'timeline' ? (
        <div className="p-6 lg:p-7 space-y-6">
          {/* Circular Coin Medallion Rail (Reference HARQ-2 Museum Epigraphic Epoch Rail) */}
          <div className="relative pt-1">
            {/* Subtle Gold Horizontal Axis Behind Medallions (Desktop) */}
            <div className="hidden xl:block absolute left-10 right-10 top-[40px] rome-hairline pointer-events-none" />

            <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-3 relative z-10">
              {ROMAN_DYNASTIES.map((dyn) => {
                const isSelected = activeDynastyId === dyn.id;
                const isPreview = !activeDynastyId && previewDynasty.id === dyn.id;
                const isLit = isSelected || isPreview;
                const linkedCount = dyn.linkedWorkIds.filter((id) => workById.has(id)).length;
                const miniSrc = DYNASTY_MINIATURE_PATH[dyn.id];
                const romanNum = DYNASTY_ROMAN_NUMERAL[dyn.id] ?? dyn.code;

                return (
                  <button
                    key={dyn.id}
                    onClick={() => handleDynastyClick(dyn.id)}
                    className={`group flex flex-col items-center text-center px-1.5 py-2 rounded-[4px] transition-all duration-200 ${
                      isSelected
                        ? dark
                          ? 'bg-[#201b14]/80'
                          : 'bg-[#ede4d2]/85'
                        : 'hover:bg-white/[0.025]'
                    }`}
                  >
                    {/* Circular Museum Medallion */}
                    <div
                      className={`rome-medal w-[68px] h-[68px] flex items-center justify-center mb-2.5 ${
                        isLit ? 'is-active' : ''
                      }`}
                    >
                      {isSelected && <span className="rome-medal-orbit" />}

                      {miniSrc ? (
                        <img
                          src={miniSrc}
                          alt={t(dyn.name, lang)}
                          className="w-[50px] h-[50px] object-contain drop-shadow-[0_3px_8px_rgba(0,0,0,0.65)] transition-transform duration-300 group-hover:scale-110"
                          decoding="async"
                        />
                      ) : (
                        <span className={`${isLit ? giltText : 'text-[#c5a475]/80'} transition-transform duration-300 group-hover:scale-110`}>
                          <DynastyLineGlyph id={dyn.id} />
                        </span>
                      )}

                      {/* Crisp Roman Numeral Seal Top-Right */}
                      <span
                        className={`rome-font-display absolute -top-1 -right-1 min-w-[20px] h-[20px] px-1 rounded-full text-[9px] flex items-center justify-center border ${
                          isSelected
                            ? 'bg-[#e5c694] text-[#131210] border-[#faeed8] font-semibold'
                            : dark
                              ? 'bg-[#141210] text-[#ddb878] border-[#b99760]/45'
                              : 'bg-white text-[#7a5824] border-[#8c6428]/45'
                        }`}
                      >
                        {romanNum}
                      </span>
                    </div>

                    {/* Monumental Cinzel Dynasty Title */}
                    <div
                      className={`rome-font-display text-[10.5px] tracking-[0.08em] uppercase leading-snug line-clamp-2 min-h-[28px] transition-colors ${
                        isSelected
                          ? dark
                            ? 'text-[#ffdc91] font-semibold'
                            : 'text-[#7a5824] font-semibold'
                          : isPreview
                            ? headingText
                            : bodyText
                      }`}
                    >
                      {t(dyn.name, lang)
                        .replace(/^Dinastía\s+/i, '')
                        .replace(/\s+\(Nerva–Antoninos\)/i, '')}
                    </div>

                    {/* Chronological Period */}
                    <div className={`mt-0.5 font-mono text-[9px] tracking-wider truncate ${mutedText}`}>
                      {t(dyn.period, lang)}
                    </div>

                    {/* Linked Works & Emperors Metadata (zero data hidden) */}
                    <div className={`mt-1.5 flex items-center justify-center gap-1.5 text-[9px] font-mono ${mutedText}`}>
                      <span className={isLit ? giltText : ''}>
                        {linkedCount} {lang === 'es' ? (linkedCount === 1 ? 'obra' : 'obras') : linkedCount === 1 ? 'work' : 'works'}
                      </span>
                      <span className="rome-diamond" />
                      <span>{dyn.emperors.length} emp.</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rome-hairline" />

          {/* Active Dynasty Museum Specimen Stage */}
          <div
            className={`rounded-[5px] border ${goldBorder} p-5 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 transition-all ${
              dark ? 'bg-[#12110f]/90' : 'bg-[#fbf8f2]'
            }`}
          >
            {/* Left Column: Dynasty Synthesis, Signature & Territory */}
            <div className="lg:col-span-5 space-y-3.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className={`inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] font-medium ${giltText}`}>
                  <span>{previewDynasty.code}</span>
                  <span className="rome-diamond" />
                  <span>{t(previewDynasty.period, lang)}</span>
                </span>
                {activeDynastyId ? (
                  <span
                    className={`text-[9.5px] uppercase tracking-[0.14em] px-2.5 py-0.5 rounded-[3px] border ${
                      dark
                        ? 'bg-[#2a2216] border-[#ffdc91]/55 text-[#faeed8]'
                        : 'bg-[#efe6d4] border-[#8c6428]/50 text-[#231b11]'
                    }`}
                  >
                    {lang === 'es' ? 'Filtro activo en cuadrícula' : 'Active grid filter'}
                  </span>
                ) : (
                  <span className={`text-[10px] font-mono ${mutedText}`}>
                    {lang === 'es' ? 'Haz clic en una medalla para filtrar obras' : 'Click any medallion to filter works'}
                  </span>
                )}
              </div>

              <h4 className={`rome-font-display text-xl lg:text-[22px] tracking-[0.04em] uppercase ${headingText}`}>
                {t(previewDynasty.name, lang)}
              </h4>

              <p className={`rome-font-book text-[13.5px] leading-[1.6] ${bodyText}`}>
                {t(previewDynasty.summary, lang)}
              </p>

              {/* Architectural Signature Specimen Box */}
              <div
                className={`rounded-[4px] px-4 py-3 border ${goldBorder} text-xs flex items-start gap-2.5 ${
                  dark ? 'bg-[#1a1713]/85' : 'bg-white'
                }`}
              >
                <Sparkles className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${giltText}`} />
                <div className="space-y-0.5">
                  <span className={`block text-[9.5px] uppercase tracking-[0.18em] ${giltText}`}>
                    {lang === 'es' ? 'Sello Constructivo' : 'Architectural Signature'}
                  </span>
                  <span className={`font-medium leading-snug block ${headingText}`}>
                    {t(previewDynasty.architecturalSignature, lang)}
                  </span>
                </div>
              </div>

              {/* Active Provinces Chips */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {previewDynasty.keyProvinces.map((prov) => (
                  <span
                    key={prov}
                    className={`px-2.5 py-0.5 rounded-[3px] font-mono text-[10px] tracking-wider border ${
                      dark
                        ? 'bg-[#181511] border-[#b99760]/30 text-[#ddb878]'
                        : 'bg-[#f3ece0] border-[#8c6428]/25 text-[#5a421e]'
                    }`}
                  >
                    {prov}
                  </span>
                ))}
              </div>
            </div>

            {/* Right Column: Interactive Emperors Sequence + Gold Underlined Works Links */}
            <div className={`lg:col-span-7 flex flex-col justify-between gap-4 lg:border-l lg:pl-6 ${goldBorder}`}>
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={`inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] font-medium ${giltText}`}>
                    <span>
                      {lang === 'es'
                        ? 'Emperadores y Gobernantes de la Etapa'
                        : 'Emperors & Rulers of this Horizon'}
                    </span>
                  </span>
                  <span className={`text-[10px] font-mono ${mutedText}`}>
                    {t(previewDynasty.territoryPeakLabel, lang)}
                  </span>
                </div>

                {/* Clickable Emperors Cameo Sequence */}
                <div className="flex flex-wrap gap-2">
                  {previewDynasty.emperors.map((emp, idx) => {
                    const active = idx === safeEmpIdx;
                    return (
                      <button
                        key={`${previewDynasty.id}-${idx}`}
                        onClick={() => setSelectedEmperorIdx(idx)}
                        className={`px-3 py-1.5 rounded-[4px] text-left border transition-all duration-150 ${
                          active
                            ? dark
                              ? 'bg-[#262018] border-[#ffdc91]/75 text-[#faeed8] shadow-[0_0_14px_rgba(221,184,120,0.18)]'
                              : 'bg-[#8c6428] border-[#704f1e] text-white font-medium'
                            : dark
                              ? 'bg-[#171512] border-[#b99760]/25 text-[#c8bfb0] hover:border-[#b99760]/55'
                              : 'bg-white border-[#8c6428]/25 text-[#3a3024] hover:border-[#8c6428]/55'
                        }`}
                      >
                        <span className="block text-[11px] font-medium leading-tight">{t(emp.name, lang)}</span>
                        <span
                          className={`block font-mono text-[9.5px] ${
                            active ? (dark ? 'text-[#ddb878]' : 'text-[#fae9c8]') : mutedText
                          }`}
                        >
                          {emp.reign}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Active Emperor Architectural Legacy Editorial Plaque */}
                {activeEmperor && (
                  <div
                    className={`rounded-[4px] px-4 py-3.5 border ${goldBorder} flex items-center gap-3.5 ${
                      dark ? 'bg-[#181612]' : 'bg-white'
                    }`}
                  >
                    <span
                      className={`rome-cameo w-9 h-9 shrink-0 flex items-center justify-center rome-font-display text-xs ${
                        dark ? 'bg-[#241e16] text-[#e5c694]' : 'bg-[#f2ebde] text-[#7a5824]'
                      }`}
                    >
                      {t(activeEmperor.name, lang).slice(0, 1)}
                    </span>
                    <div className="space-y-0.5">
                      <div className={`text-xs font-semibold ${headingText}`}>
                        {t(activeEmperor.name, lang)}{' '}
                        <span className={`font-mono font-normal ${giltText}`}>({activeEmperor.reign})</span>
                      </div>
                      <p className={`rome-font-book text-[12.5px] leading-snug ${bodyText}`}>
                        {t(activeEmperor.architecturalLegacy, lang)}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Linked Works Quick Jump + Globe & Dynasty Filter Actions */}
              <div className={`pt-3.5 border-t ${goldBorder} flex flex-wrap items-center justify-between gap-3`}>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <span className={`text-[10px] uppercase tracking-[0.16em] ${giltText}`}>
                    {lang === 'es' ? 'Obras:' : 'Works:'}
                  </span>
                  {previewDynasty.linkedWorkIds.slice(0, 6).map((wid) => {
                    const w = workById.get(wid);
                    if (!w) return null;
                    return (
                      <button
                        key={wid}
                        onClick={() => onInspectWork(w)}
                        className={`rome-cta-underline text-[11px] font-medium transition ${
                          dark ? 'text-[#f3e9d4] hover:text-[#ffdc91]' : 'text-[#231b11] hover:text-[#8c6428]'
                        }`}
                      >
                        <span className="rome-diamond" />
                        <span>{t(w.title, lang).split('(')[0].trim()}</span>
                      </button>
                    );
                  })}
                  {previewDynasty.linkedWorkIds.length > 6 && (
                    <span className={`text-[10.5px] font-mono ${mutedText}`}>
                      +{previewDynasty.linkedWorkIds.length - 6}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() =>
                      onLaunchRomanTimeTravel({
                        documentary: false,
                        epochId: getEpochIdForDynasty(previewDynasty.id),
                      })
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[3px] text-[10.5px] uppercase tracking-[0.1em] font-medium border transition ${
                      dark
                        ? 'bg-[#211b14] border-[#e6bf86]/45 text-[#faeed8] hover:border-[#ffdc91]'
                        : 'bg-[#f4ede0] border-[#8c6428]/40 text-[#231b11] hover:bg-[#e9dec8]'
                    }`}
                  >
                    <Globe2 className="w-3 h-3 text-[#ddb878]" />
                    <span>{t(UI_TEXT.exploreDynastyOnGlobe, lang)}</span>
                  </button>
                  {!activeDynastyId && (
                    <button
                      onClick={() => onSelectDynasty(previewDynasty.id)}
                      className={`px-3 py-1.5 rounded-[3px] text-[10.5px] uppercase tracking-[0.1em] font-medium border transition ${
                        dark
                          ? 'bg-transparent border-[#b99760]/40 text-[#e5c694] hover:bg-[#2a2216]'
                          : 'bg-transparent border-[#8c6428]/40 text-[#5a421e] hover:bg-[#231b11] hover:text-white'
                      }`}
                    >
                      {L(lang, { es: 'Filtrar esta dinastía', en: 'Filter this dynasty', fr: 'Filtrer cette dynastie', pt: 'Filtrar esta dinastia', de: 'Dynastie filtern', ar: 'تصفية هذه السلالة', zh: '筛选该王朝' })}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ─────────────── TAB 2: ROMAN IMPERIAL CITIES ATLAS NETWORK ─────────────── */
        <div className="p-6 lg:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1.5">
              <div className={`inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] ${giltText}`}>
                <span className="rome-diamond" />
                <span>
                  {L(lang, {
                    es: 'Atlas Histórico Activo · Viaje en el Tiempo sobre Globo 360°',
                    en: 'Historical Atlas Live · Time Travel on 360° Globe',
                    fr: 'Atlas Historique Actif · Voyage dans le Temps 360°',
                    pt: 'Atlas Histórico Ativo · Viagem no Tempo 360°',
                    de: 'Historischer Atlas Aktiv · Zeitreise am 360°-Globus',
                    ar: 'الأطلس التاريخي نشط · رحلة عبر الزمن على الكرة ٣٦٠°',
                    zh: '历史时空地图已就绪 · 360° 罗马地球仪',
                  })}
                </span>
              </div>
              <p className={`rome-font-book text-xs ${bodyText}`}>
                {L(lang, {
                  es: 'Red estructurada de 12 nodos urbanos y provincias romanas vinculadas al archivo HARQ y a nuestra Simulación Documental 3D.',
                  en: 'Structured network of 12 Roman urban hubs & provinces connected to HARQ monographs and our 3D Documentary Expansion Simulation.',
                  fr: 'Réseau de 12 métropoles et provinces romaines reliées aux fiches HARQ et à la simulation documentaire 3D.',
                  pt: 'Rede de 12 polos urbanos e províncias romanas ligadas ao arquivo HARQ e à Simulação Documental 3D.',
                  de: 'Netzwerk aus 12 römischen Metropolen und Provinzen, verknüpft mit HARQ und der 3D-Doku-Simulation.',
                  ar: 'شبكة من ١٢ مركزًا حضريًا وإقليمًا رومانيًا مرتبطة بأرشيف HARQ وبالمحاكاة الوثائقية ثلاثية الأبعاد.',
                  zh: '连接 HARQ 档案与 3D 纪录片扩张模拟的 12 座罗马核心城市与行省网络。',
                })}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => onLaunchRomanTimeTravel({ documentary: true, epochId: 'rep-509bc' })}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-[3px] text-[11px] uppercase tracking-[0.12em] font-medium border transition ${
                  dark
                    ? 'bg-[#211b14] hover:bg-[#2d2419] border-[#ffdc91]/70 text-[#faeed8]'
                    : 'bg-[#231b11] border-[#8c6428] text-[#faeed8]'
                }`}
              >
                <Play className="w-3 h-3 fill-current text-[#ddb878]" />
                <span>{t(UI_TEXT.docSimBtn, lang)}</span>
              </button>
              <button
                onClick={onOpenGlobe}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-[3px] text-[11px] uppercase tracking-[0.12em] font-medium border transition ${
                  dark
                    ? 'bg-[#171512] border-[#b99760]/35 text-[#e5c694] hover:bg-[#231f1a]'
                    : 'bg-white border-[#8c6428]/35 text-[#231b11]'
                }`}
              >
                <Globe2 className="w-3.5 h-3.5" />
                <span>{t(UI_TEXT.navGlobe, lang)}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {ROMAN_IMPERIAL_CITIES_BLUEPRINT.map((node) => (
              <div
                key={node.ancientName}
                className="rome-card p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className={`rome-font-display text-xs tracking-wider ${headingText}`}>
                      {node.ancientName}
                    </div>
                    <div className={`text-[11px] ${mutedText}`}>{t(node.modernName, lang)}</div>
                  </div>
                  <span
                    className={`font-mono text-[9.5px] px-2 py-0.5 rounded-[3px] border shrink-0 ${
                      dark
                        ? 'bg-[#1a1712] border-[#b99760]/30 text-[#ddb878]'
                        : 'bg-[#f4ede0] border-[#8c6428]/25 text-[#7a5824]'
                    }`}
                  >
                    {node.workIds.length} {lang === 'es' ? (node.workIds.length === 1 ? 'obra' : 'obras') : 'works'}
                  </span>
                </div>
                <div className="rome-hairline" />
                <div className={`flex items-center justify-between text-[10px] font-mono ${mutedText}`}>
                  <span className="inline-flex items-center gap-1 truncate">
                    <MapPin className={`w-3 h-3 shrink-0 ${giltText}`} />
                    <span className="truncate">{node.province}</span>
                  </span>
                  <span className="shrink-0">
                    {node.lat.toFixed(1)}°, {node.lng.toFixed(1)}°
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
