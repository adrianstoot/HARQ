import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Box,
  ChevronDown,
  ChevronUp,
  Compass,
  Film,
  Globe2,
  History,
  Landmark,
  Layers,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  Swords,
  Video,
  X,
} from 'lucide-react';
import { Language, WorkItem } from '@/types/harq';
import {
  ContemporaryPower,
  formatHistoricalYear,
  formatRomanNumeralYear,
  HistoricalCityMarker,
  HistoricalEpoch,
  HistoricalLayerVisibility,
  ROMAN_HISTORICAL_EPOCHS,
} from '@/data/historicalWorld';
import { isRtlLanguage, L, t, UI_TEXT } from '@/data/translations';

/** Minimalist 1px geometric Roman laurel wreath SVG (Apple-minimalist epigraphic style) */
export const RomanLaurelIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden>
    <path d="M8.5 19.5C5.2 17.2 4 13.5 4.8 9.2 5.4 6.4 7.4 4.4 9.5 3.4" strokeLinecap="round" />
    <path d="M15.5 19.5C18.8 17.2 20 13.5 19.2 9.2 18.6 6.4 16.6 4.4 14.5 3.4" strokeLinecap="round" />
    <path d="M5.5 12.2L8.2 11.2M6.4 8.2L9 7.8M6.6 15.8L9.2 14.6" strokeLinecap="round" />
    <path d="M18.5 12.2L15.8 11.2M17.6 8.2L15 7.8M17.4 15.8L14.8 14.6" strokeLinecap="round" />
    <path d="M9.5 20.4h5" strokeLinecap="round" />
  </svg>
);

// ═══════════════════ 1. FLOATING PET PALETTE ON NORMAL 360° GLOBE ═══════════════════

interface TimeTravelPetPaletteProps {
  lang: Language;
  dark: boolean;
  onEnterExplore: () => void;
  onEnterDocumentary: () => void;
}

export const TimeTravelPetPalette: React.FC<TimeTravelPetPaletteProps> = ({
  lang,
  dark,
  onEnterExplore,
  onEnterDocumentary,
}) => {
  const [minimized, setMinimized] = useState(false);
  const rtl = isRtlLanguage(lang);

  if (minimized) {
    return (
      <div className="pointer-events-auto self-start">
        <button
          onClick={() => setMinimized(false)}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full border backdrop-blur-xl text-xs font-semibold transition shadow-xl ${
            dark
              ? 'bg-[#120B0E]/95 border-[#A62B3E]/55 text-[#F8E7EA] hover:border-[#E88D9A]'
              : 'bg-white/95 border-[#A62B3E]/45 text-[#4A1019] hover:border-[#A62B3E]'
          }`}
        >
          <RomanLaurelIcon className="w-3.5 h-3.5 text-[#E56B7C]" />
          <span>{t(UI_TEXT.timeTravelTitle, lang)}</span>
          <ChevronDown className="w-3.5 h-3.5 opacity-65" />
        </button>
      </div>
    );
  }

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      className={`pointer-events-auto self-start w-[264px] rounded-2xl border backdrop-blur-2xl overflow-hidden transition-all shadow-[0_14px_42px_rgba(0,0,0,0.52)] ${
        dark
          ? 'bg-[#0F0B0D]/95 border-[#A62B3E]/45 text-[#F6F2F3]'
          : 'bg-[#FCFBF8]/95 border-[#A62B3E]/35 text-[#181214]'
      }`}
    >
      {/* Subtle Double-Hairline Epigraphic Top Rule */}
      <div className="h-[2px] w-full bg-gradient-to-r from-[#A62B3E] via-[#D4AF37] to-[#A62B3E]/40" />

      <div className="p-3.5 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-1.5 text-[9.5px] font-mono uppercase tracking-[0.18em] text-[#E57D8C]">
              <History className="w-3 h-3 shrink-0" />
              <span className="truncate">{t(UI_TEXT.timeTravelTitle, lang)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <RomanLaurelIcon className="w-4 h-4 text-[#E8CC6E] shrink-0" />
              <span className="text-xs font-semibold tracking-tight truncate">
                IMPERIVM ROMANVM
              </span>
            </div>
            <p className="text-[10.5px] opacity-70 leading-snug">
              {t(UI_TEXT.timeTravelRomanSubtitle, lang)}
            </p>
          </div>
          <button
            onClick={() => setMinimized(true)}
            className="p-1 rounded-full hover:bg-current/10 transition opacity-65 hover:opacity-100 shrink-0"
            title={L(lang, { es: 'Minimizar paleta', en: 'Minimize palette', fr: 'Réduire', pt: 'Minimizar', de: 'Minimieren', ar: 'تصغير', zh: '收起面板' })}
          >
            <ChevronUp className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Two Direct 1-Click Actions */}
        <div className="space-y-1.5">
          <button
            onClick={onEnterDocumentary}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-[11.5px] font-semibold transition bg-[#A62B3E] hover:bg-[#BE3348] text-white shadow-[0_6px_20px_rgba(166,43,62,0.42)]"
          >
            <Play className="w-3.5 h-3.5 fill-current shrink-0" />
            <span className="truncate">{t(UI_TEXT.docSimBtn, lang)}</span>
          </button>

          <button
            onClick={onEnterExplore}
            className={`w-full flex items-center justify-center gap-2 py-1.5 px-3 rounded-xl text-[11px] font-medium border transition ${
              dark
                ? 'bg-white/[0.05] hover:bg-white/[0.11] border-white/15 text-zinc-100'
                : 'bg-black/[0.04] hover:bg-black/[0.09] border-black/14 text-zinc-900'
            }`}
          >
            <Globe2 className="w-3.5 h-3.5 opacity-80 shrink-0" />
            <span className="truncate">{t(UI_TEXT.exploreEpochBtn, lang)}</span>
          </button>
        </div>

        {/* Modular Historical Worlds Hint */}
        <div className="pt-2 border-t border-current/10 flex items-center justify-between text-[9.5px] font-mono opacity-60">
          <span>MVNDVS I · ROMA</span>
          <span>509 a.C.–476 d.C.</span>
        </div>
      </div>
    </div>
  );
};

// ═══════════════════ 2. HISTORICAL TIME-TRAVEL TOP BAR ═══════════════════

interface TimeTravelHeaderBarProps {
  lang: Language;
  dark: boolean;
  docMode: boolean;
  layers: HistoricalLayerVisibility;
  onExitTimeTravel: () => void;
  onSetDocMode: (doc: boolean) => void;
  onToggleLayer: (key: keyof HistoricalLayerVisibility) => void;
}

export const TimeTravelHeaderBar: React.FC<TimeTravelHeaderBarProps> = ({
  lang,
  dark,
  docMode,
  layers,
  onExitTimeTravel,
  onSetDocMode,
  onToggleLayer,
}) => {
  const layerChips: { key: keyof HistoricalLayerVisibility; label: string }[] = [
    { key: 'provinces', label: t(UI_TEXT.layerProvinces, lang) },
    { key: 'contemporaries', label: t(UI_TEXT.layerContemporaries, lang) },
    { key: 'cities', label: t(UI_TEXT.layerCities, lang) },
    { key: 'routes', label: t(UI_TEXT.layerRoutes, lang) },
  ];

  return (
    <div
      className={`pointer-events-auto mx-auto w-full max-w-6xl rounded-2xl border backdrop-blur-2xl px-3.5 py-2 flex flex-wrap items-center justify-between gap-2.5 shadow-[0_12px_40px_rgba(0,0,0,0.52)] ${
        dark
          ? 'bg-[#0E0A0C]/95 border-[#A62B3E]/45 text-[#F6F2F3]'
          : 'bg-[#FCFBF8]/95 border-[#A62B3E]/35 text-[#181214]'
      }`}
    >
        {/* Left: Back to Modern Atlas + Roman Title + Explore/Documentary Switch */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onExitTimeTravel}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold border transition ${
              dark
                ? 'bg-white/[0.06] hover:bg-white hover:text-black border-white/15 text-zinc-100'
                : 'bg-black/[0.05] hover:bg-black hover:text-white border-black/15 text-zinc-900'
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t(UI_TEXT.backToAtlasBtn, lang)}</span>
          </button>

          <div className="hidden sm:flex items-center gap-2 px-2 border-l border-current/15">
            <RomanLaurelIcon className="w-4 h-4 text-[#E8CC6E]" />
            <div className="leading-none">
              <div className="text-[9px] font-mono uppercase tracking-[0.2em] text-[#E57D8C]">
                MVNDVS I · {t(UI_TEXT.timeTravelTitle, lang)}
              </div>
              <div className="text-xs font-serif font-semibold tracking-[0.12em]">
                IMPERIVM ROMANVM
              </div>
            </div>
          </div>

          {/* Mode Toggle: Free Explore vs Documentary Expansion Simulation */}
          <div
            className={`inline-flex p-0.5 rounded-full border text-[11px] ${
              dark ? 'bg-white/[0.04] border-white/12' : 'bg-black/[0.04] border-black/12'
            }`}
          >
            <button
              onClick={() => onSetDocMode(false)}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-medium transition ${
                !docMode
                  ? dark
                    ? 'bg-white text-black font-semibold'
                    : 'bg-black text-white font-semibold'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              <Globe2 className="w-3 h-3" />
              <span>{t(UI_TEXT.exploreEpochBtn, lang)}</span>
            </button>
            <button
              onClick={() => onSetDocMode(true)}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-medium transition ${
                docMode
                  ? 'bg-[#A62B3E] text-white font-semibold shadow-[0_0_16px_rgba(166,43,62,0.55)]'
                  : 'opacity-75 hover:opacity-100'
              }`}
            >
              <Film className="w-3 h-3" />
              <span>{t(UI_TEXT.docSimBtn, lang)}</span>
            </button>
          </div>
        </div>

        {/* Right: 4 Micro-Layer Switches */}
        <div className="flex flex-wrap items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 opacity-50 hidden md:block" />
          {layerChips.map((chip) => {
            const on = layers[chip.key];
            return (
              <button
                key={chip.key}
                onClick={() => onToggleLayer(chip.key)}
                className={`px-2.5 py-1 rounded-full text-[10.5px] font-medium border transition ${
                  on
                    ? dark
                      ? 'bg-[#A62B3E]/28 border-[#E57D8C]/55 text-[#FFE8EC]'
                      : 'bg-[#A62B3E]/15 border-[#A62B3E]/55 text-[#5D131F]'
                    : dark
                      ? 'bg-white/[0.03] border-white/12 text-zinc-400 hover:text-zinc-200'
                      : 'bg-black/[0.03] border-black/12 text-zinc-500 hover:text-zinc-900'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>
  );
};

// ═══════════════════ 3. LIVE DOCUMENTARY CLOCK & EXPANSION TELEMETRY HUD ═══════════════════

interface DocumentaryTelemetryHUDProps {
  lang: Language;
  dark: boolean;
  epoch: HistoricalEpoch;
  displayYear: number;
  interpolatedAreaSqKm: number;
  docMode: boolean;
  isPlaying: boolean;
}

export const DocumentaryTelemetryHUD: React.FC<DocumentaryTelemetryHUDProps> = ({
  lang,
  dark,
  epoch,
  displayYear,
  interpolatedAreaSqKm,
  docMode,
  isPlaying,
}) => {
  const rtl = isRtlLanguage(lang);
  const peakPct = Math.max(2, Math.min(100, Math.round((interpolatedAreaSqKm / 5.0) * 100)));
  const hasEastSplit = Boolean(epoch.easternRomanPolygons && epoch.easternRomanPolygons.length > 0);
  const formattedArea = `${interpolatedAreaSqKm.toFixed(2).replace('.', ',')} M km²`;

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      className={`w-[286px] sm:w-[310px] rounded-2xl border backdrop-blur-2xl overflow-hidden pointer-events-none shadow-[0_14px_42px_rgba(0,0,0,0.52)] ${
        dark
          ? 'bg-[#0D0A0C]/90 border-[#A62B3E]/40 text-[#F6F2F3]'
          : 'bg-[#FCFBF8]/95 border-[#A62B3E]/30 text-[#181214]'
      }`}
    >
      <div className="h-[2px] w-full bg-gradient-to-r from-[#A62B3E] via-[#E8CC6E] to-transparent" />

      <div className="p-4 space-y-3">
        {/* Live Documentary Running Indicator */}
        {docMode && (
          <div className="flex items-center justify-between text-[9.5px] font-mono uppercase tracking-[0.16em]">
            <span className="inline-flex items-center gap-1.5 text-[#F48A97]">
              <span
                className={`w-2 h-2 rounded-full bg-[#E11D48] ${
                  isPlaying ? 'animate-pulse shadow-[0_0_10px_#E11D48]' : 'opacity-50'
                }`}
              />
              <span>
                {isPlaying
                  ? L(lang, { es: 'SIMULACIÓN 3D EN VIVO', en: 'LIVE 3D SIMULATION', fr: 'SIMULATION 3D EN COURS', pt: 'SIMULAÇÃO 3D ATIVA', de: 'LIVE-3D-SIMULATION', ar: 'محاكاة ثلاثية الأبعاد مباشرة', zh: '3D 实时模拟播放中' })
                  : L(lang, { es: 'SIMULACIÓN EN PAUSA', en: 'SIMULATION PAUSED', fr: 'SIMULATION EN PAUSE', pt: 'SIMULAÇÃO EM PAUSA', de: 'SIMULATION PAUSIERT', ar: 'المحاكاة متوقفة مؤقتًا', zh: '模拟已暂停' })}
              </span>
            </span>
            <span className="opacity-55">509 a.C.–476 d.C.</span>
          </div>
        )}

        {/* Giant Live Ticking Year + Roman Numeral Epigraphy */}
        <div className="flex items-baseline justify-between gap-2 border-b border-current/12 pb-2.5">
          <div className="text-3xl font-semibold tracking-tight font-mono leading-none">
            {formatHistoricalYear(displayYear, lang)}
          </div>
          <div className="text-xs font-serif tracking-[0.16em] text-[#E8CC6E] opacity-90">
            {formatRomanNumeralYear(displayYear, lang)}
          </div>
        </div>

        {/* Phase & Rulers */}
        <div className="space-y-1">
          <div className="text-xs font-semibold leading-snug">{t(epoch.phaseTitle, lang)}</div>
          <div className="text-[11px] opacity-70">{t(epoch.rulersLabel, lang)}</div>
        </div>

        {/* Animated Imperial Territory Progress Bar (0 -> 5.00 M km²) */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[10px] font-mono">
            <span className="opacity-65 uppercase tracking-wider">
              {L(lang, { es: 'Dominio Territorial', en: 'Territorial Extent', fr: 'Étendue Territoriale', pt: 'Domínio Territorial', de: 'Reichsfläche', ar: 'الامتداد الجغرافي', zh: '帝国疆域面积' })}
            </span>
            <span className="font-semibold text-[#F48A97]">{formattedArea}</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-current/12 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${peakPct}%`,
                background: hasEastSplit
                  ? 'linear-gradient(90deg, #A62B3E 0%, #B88A32 100%)'
                  : 'linear-gradient(90deg, #A62B3E 0%, #E56B7C 100%)',
              }}
            />
          </div>
        </div>

        {/* Active Campaigns / Conquest Fronts during Documentary Mode */}
        {docMode && epoch.campaigns.length > 0 && (
          <div className="pt-2 border-t border-current/10 space-y-1.5">
            <div className="flex items-center gap-1.5 text-[9.5px] font-mono uppercase tracking-[0.14em] opacity-65">
              <Swords className="w-3 h-3 text-[#F48A97]" />
              <span>
                {L(lang, { es: 'Frentes y Campañas Activas', en: 'Active Campaigns & Fronts', fr: 'Campagnes et Fronts Actifs', pt: 'Frentes e Campanhas Ativas', de: 'Aktive Feldzüge & Fronten', ar: 'الجبهات والحملات النشطة', zh: '当前军事战役与进军路线' })}
              </span>
            </div>
            <div className="space-y-1">
              {epoch.campaigns.slice(0, 3).map((cmp) => (
                <div key={cmp.id} className="flex items-center justify-between gap-2 text-[10.5px]">
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ background: cmp.kind === 'roman' ? '#FF6B7E' : '#93C5FD' }}
                    />
                    <span className="truncate opacity-90">{t(cmp.name, lang)}</span>
                  </span>
                  <span className="font-mono text-[9.5px] opacity-55 shrink-0">{cmp.yearTag}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Color Legend + Clickable Powers Hint */}
        <div className="pt-2 border-t border-current/10 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] opacity-75">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#A62B3E] border border-[#F29DA8]" />
            <span>{hasEastSplit ? 'Occidente' : 'IMPERIVM'}</span>
          </span>
          {hasEastSplit && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#B88A32] border border-[#F5DA9A]" />
              <span>Oriente (Bizancio)</span>
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#C4A7D6]" />
            <span>
              {L(lang, { es: 'Clic en potencias', en: 'Click rival realms', fr: 'Cliquer sur les peuples', pt: 'Clicar nas potências', de: 'Reiche anklicken', ar: 'انقر على الحضارات', zh: '点击同期文明' })}
            </span>
          </span>
        </div>
      </div>
    </div>
  );
};

// ═══════════════════ 4. BOTTOM DOCUMENTARY CHRONOLOGY & PLAYBACK DOCK ═══════════════════

interface DocumentaryChronologyDockProps {
  lang: Language;
  dark: boolean;
  epochIndex: number;
  segmentProgress: number;
  docMode: boolean;
  isPlaying: boolean;
  speed: number;
  guidedCamera: boolean;
  onSelectEpoch: (index: number) => void;
  onTogglePlay: () => void;
  onRestart: () => void;
  onCycleSpeed: () => void;
  onToggleGuidedCamera: () => void;
}

export const DocumentaryChronologyDock: React.FC<DocumentaryChronologyDockProps> = ({
  lang,
  dark,
  epochIndex,
  segmentProgress,
  docMode,
  isPlaying,
  speed,
  guidedCamera,
  onSelectEpoch,
  onTogglePlay,
  onRestart,
  onCycleSpeed,
  onToggleGuidedCamera,
}) => {
  const epoch = ROMAN_HISTORICAL_EPOCHS[epochIndex];
  const totalSteps = ROMAN_HISTORICAL_EPOCHS.length - 1;
  const overallPct = Math.min(100, ((epochIndex + (docMode ? segmentProgress : 0)) / totalSteps) * 100);
  const rtl = isRtlLanguage(lang);

  return (
    <div className="absolute bottom-4 left-4 right-4 z-30 pointer-events-none flex flex-col items-center gap-2">
      {/* Documentary Lower-Third Narration Strip */}
      <div
        dir={rtl ? 'rtl' : 'ltr'}
        className={`pointer-events-auto max-w-3xl rounded-xl border backdrop-blur-2xl px-4 py-2 text-center shadow-lg ${
          dark
            ? 'bg-[#0A0A0D]/90 border-white/15 text-zinc-100'
            : 'bg-white/95 border-black/15 text-zinc-900'
        }`}
      >
        <p className="text-[11.5px] sm:text-xs leading-snug font-medium">
          {docMode ? t(epoch.documentaryCaption, lang) : t(epoch.headline, lang)}
        </p>
      </div>

      {/* Main Chronology Scrubber & Player Bar */}
      <div
        className={`pointer-events-auto w-full max-w-5xl rounded-2xl border backdrop-blur-2xl px-4 py-3 space-y-2.5 shadow-[0_14px_44px_rgba(0,0,0,0.55)] ${
          dark
            ? 'bg-[#0E0A0C]/95 border-[#A62B3E]/40 text-[#F6F2F3]'
            : 'bg-[#FCFBF8]/95 border-[#A62B3E]/30 text-[#181214]'
        }`}
      >
        {/* Top Row: Playback Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              onClick={onTogglePlay}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-semibold bg-[#A62B3E] hover:bg-[#BE3348] text-white transition shadow-[0_4px_16px_rgba(166,43,62,0.45)]"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              <span>{isPlaying ? t(UI_TEXT.pauseDoc, lang) : t(UI_TEXT.playDoc, lang)}</span>
            </button>

            <button
              onClick={onRestart}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[10.5px] font-medium border transition ${
                dark ? 'bg-white/[0.05] hover:bg-white/12 border-white/14 text-zinc-200' : 'bg-black/[0.04] hover:bg-black/10 border-black/12 text-zinc-800'
              }`}
              title={t(UI_TEXT.restartDoc, lang)}
            >
              <RotateCcw className="w-3 h-3" />
              <span className="hidden sm:inline">{t(UI_TEXT.restartDoc, lang)}</span>
            </button>

            <button
              onClick={onCycleSpeed}
              className={`px-2.5 py-1.5 rounded-full text-[10.5px] font-mono font-semibold border transition ${
                dark ? 'bg-white/[0.05] hover:bg-white/12 border-white/14 text-zinc-200' : 'bg-black/[0.04] hover:bg-black/10 border-black/12 text-zinc-800'
              }`}
              title="Speed"
            >
              {speed}×
            </button>

            <button
              onClick={onToggleGuidedCamera}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[10.5px] font-medium border transition ${
                guidedCamera
                  ? 'bg-[#E8CC6E]/20 border-[#E8CC6E]/55 text-[#F5DE93]'
                  : dark
                    ? 'bg-white/[0.04] border-white/12 text-zinc-400'
                    : 'bg-black/[0.04] border-black/12 text-zinc-600'
              }`}
            >
              <Video className="w-3 h-3" />
              <span className="hidden md:inline">{t(UI_TEXT.guidedCamera, lang)}</span>
            </button>
          </div>

          <div className="text-[10px] font-mono opacity-65">
            {epochIndex + 1} / {ROMAN_HISTORICAL_EPOCHS.length} · {epoch.romanNumeral}
          </div>
        </div>

        {/* Bottom Row: 10-Epoch Interactive Timeline Rail */}
        <div className="relative pt-1">
          <div className="h-1 w-full rounded-full bg-current/12 overflow-hidden mb-2">
            <div
              className="h-full rounded-full transition-all duration-150"
              style={{
                width: `${overallPct}%`,
                background: 'linear-gradient(90deg, #A62B3E 0%, #E56B7C 65%, #E8CC6E 100%)',
              }}
            />
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-10 gap-1">
            {ROMAN_HISTORICAL_EPOCHS.map((ep, idx) => {
              const active = idx === epochIndex;
              const passed = idx < epochIndex;
              return (
                <button
                  key={ep.id}
                  onClick={() => onSelectEpoch(idx)}
                  className={`px-1.5 py-1 rounded-lg text-center transition border ${
                    active
                      ? 'bg-[#A62B3E] text-white border-[#F29DA8] font-semibold shadow-sm'
                      : passed
                        ? dark
                          ? 'bg-[#A62B3E]/18 border-[#A62B3E]/35 text-zinc-100 hover:bg-[#A62B3E]/30'
                          : 'bg-[#A62B3E]/12 border-[#A62B3E]/30 text-zinc-900 hover:bg-[#A62B3E]/20'
                        : dark
                          ? 'bg-white/[0.03] border-white/10 text-zinc-400 hover:text-white hover:border-white/25'
                          : 'bg-black/[0.03] border-black/10 text-zinc-600 hover:text-black hover:border-black/25'
                  }`}
                >
                  <span className="block font-mono text-[9.5px] leading-tight truncate">
                    {formatHistoricalYear(ep.year, lang)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

// ═══════════════════ 5. COMPARATIVE RIGHT DRAWER (CONTEMPORARY POWER OR ROMAN CITY) ═══════════════════

interface HistoricalDetailDrawerProps {
  lang: Language;
  dark: boolean;
  epoch: HistoricalEpoch;
  selectedPower: ContemporaryPower | null;
  selectedCity: HistoricalCityMarker | null;
  linkedHarqWork: WorkItem | null;
  onClose: () => void;
  onSelectPower: (power: ContemporaryPower) => void;
  onOpenWork3D: (workId: string) => void;
  onInspectWorkInModernAtlas: (work: WorkItem) => void;
}

export const HistoricalDetailDrawer: React.FC<HistoricalDetailDrawerProps> = ({
  lang,
  dark,
  epoch,
  selectedPower,
  selectedCity,
  linkedHarqWork,
  onClose,
  onSelectPower,
  onOpenWork3D,
  onInspectWorkInModernAtlas,
}) => {
  if (!selectedPower && !selectedCity) return null;
  const rtl = isRtlLanguage(lang);

  return (
    <aside
      dir={rtl ? 'rtl' : 'ltr'}
      className={`relative z-40 w-full sm:w-[400px] xl:w-[436px] shrink-0 border-l overflow-y-auto p-6 space-y-5 shadow-2xl ${
        dark
          ? 'bg-[#0C090B] border-[#A62B3E]/35 text-[#F6F2F3]'
          : 'bg-[#FCFBF8] border-[#A62B3E]/25 text-[#181214]'
      }`}
    >
      {selectedPower && (
        <>
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider border"
                  style={{
                    background: `${selectedPower.color}30`,
                    borderColor: selectedPower.borderColor,
                    color: dark ? selectedPower.borderColor : '#181214',
                  }}
                >
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: selectedPower.borderColor }} />
                  <span>{selectedPower.latinLabel}</span>
                </span>
                <span className="text-[10px] font-mono opacity-60">{epoch.romanNumeral}</span>
              </div>
              <h2 className="text-xl font-semibold tracking-tight leading-snug">
                {t(selectedPower.name, lang)}
              </h2>
              <p className="text-xs opacity-70">{t(selectedPower.region, lang)}</p>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-full hover:bg-current/10 transition shrink-0">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Capital & Era Snapshot */}
          <div
            className={`rounded-xl border p-3.5 flex items-center justify-between gap-3 text-xs ${
              dark ? 'bg-white/[0.03] border-white/10' : 'bg-black/[0.03] border-black/10'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <MapPin className="w-3.5 h-3.5 opacity-60 shrink-0" />
              <span className="truncate font-medium">{t(selectedPower.capital, lang)}</span>
            </div>
            <span className="font-mono text-[10.5px] opacity-65 shrink-0">
              {formatHistoricalYear(epoch.year, lang)}
            </span>
          </div>

          <p className="text-xs leading-relaxed opacity-85">{t(selectedPower.summary, lang)}</p>

          {/* Relation to Rome */}
          <div
            className={`rounded-2xl border p-4 space-y-1.5 ${
              dark ? 'bg-[#A62B3E]/12 border-[#A62B3E]/35' : 'bg-[#A62B3E]/8 border-[#A62B3E]/25'
            }`}
          >
            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.16em] text-[#E57D8C]">
              <Compass className="w-3.5 h-3.5" />
              <span>{t(UI_TEXT.relationToRomeLabel, lang)}</span>
            </div>
            <p className="text-xs leading-relaxed opacity-90">{t(selectedPower.relationToRome, lang)}</p>
          </div>

          {/* Contemporary Architecture */}
          <div
            className={`rounded-2xl border p-4 space-y-1.5 ${
              dark ? 'bg-[#E8CC6E]/[0.07] border-[#E8CC6E]/30' : 'bg-[#B88A32]/8 border-[#B88A32]/25'
            }`}
          >
            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.16em] text-[#E8CC6E]">
              <Landmark className="w-3.5 h-3.5" />
              <span>{t(UI_TEXT.contemporaryArchLabel, lang)}</span>
            </div>
            <p className="text-xs leading-relaxed opacity-90">{t(selectedPower.contemporaryArchitecture, lang)}</p>
          </div>

          {/* Quick Jump to Other Contemporary Powers Active in This Exact Century */}
          <div className="pt-3 border-t border-current/10 space-y-2">
            <div className="text-[10px] font-mono uppercase tracking-[0.16em] opacity-55">
              {t(UI_TEXT.activePowersThisYear, lang)} ({epoch.contemporaries.length})
            </div>
            <div className="flex flex-wrap gap-1.5">
              {epoch.contemporaries.map((p) => {
                const active = p.id === selectedPower.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => onSelectPower(p)}
                    className={`px-2.5 py-1 rounded-full text-[10.5px] font-medium border transition ${
                      active
                        ? 'bg-white text-black border-white font-semibold'
                        : dark
                          ? 'bg-white/[0.04] border-white/12 text-zinc-300 hover:border-white/35'
                          : 'bg-black/[0.04] border-black/12 text-zinc-700 hover:border-black/35'
                    }`}
                  >
                    {t(p.name, lang).split('(')[0].trim()}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}

      {selectedCity && (
        <>
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.16em] text-[#E8CC6E]">
                <RomanLaurelIcon className="w-3.5 h-3.5" />
                <span>{selectedCity.province}</span>
              </div>
              <h2 className="text-xl font-serif font-semibold tracking-wide">{selectedCity.latinName}</h2>
              <p className="text-xs opacity-70">
                {t(selectedCity.modernName, lang)} · {t(selectedCity.rank, lang)}
              </p>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-full hover:bg-current/10 transition shrink-0">
              <X className="w-4 h-4" />
            </button>
          </div>

          {linkedHarqWork && (
            <div className="rounded-2xl overflow-hidden aspect-[16/10] bg-zinc-900 border border-current/12">
              <img
                src={linkedHarqWork.image}
                alt={t(linkedHarqWork.title, lang)}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className={`rounded-xl border p-3 ${dark ? 'bg-white/[0.03] border-white/10' : 'bg-black/[0.03] border-black/10'}`}>
              <span className="block font-mono text-[9.5px] uppercase opacity-55">
                {L(lang, { es: 'Fundación', en: 'Founded', fr: 'Fondation', pt: 'Fundação', de: 'Gründung', ar: 'التأسيس', zh: '建城年份' })}
              </span>
              <span className="font-mono font-semibold">{formatHistoricalYear(selectedCity.foundedYear, lang)}</span>
            </div>
            <div className={`rounded-xl border p-3 ${dark ? 'bg-white/[0.03] border-white/10' : 'bg-black/[0.03] border-black/10'}`}>
              <span className="block font-mono text-[9.5px] uppercase opacity-55">
                {L(lang, { es: 'Integración Romana', en: 'Roman Era Since', fr: 'Intégration Romaine', pt: 'Integração Romana', de: 'Römisch seit', ar: 'الانضمام لروما', zh: '并入罗马' })}
              </span>
              <span className="font-mono font-semibold">{formatHistoricalYear(selectedCity.romanSince, lang)}</span>
            </div>
          </div>

          <p className="text-xs leading-relaxed opacity-85">{t(selectedCity.summary, lang)}</p>

          {linkedHarqWork && (
            <div className="space-y-2 pt-2">
              {linkedHarqWork.hasInteractive3D && (
                <button
                  onClick={() => onOpenWork3D(linkedHarqWork.id)}
                  className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-semibold transition ${
                    dark ? 'bg-white text-black hover:bg-zinc-200' : 'bg-black text-white hover:bg-zinc-800'
                  }`}
                >
                  <Box className="w-4 h-4" />
                  <span>{t(UI_TEXT.open3DStudio, lang)}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              )}

              <button
                onClick={() => onInspectWorkInModernAtlas(linkedHarqWork)}
                className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-medium border transition ${
                  dark
                    ? 'bg-white/[0.05] hover:bg-white/12 border-white/15 text-zinc-100'
                    : 'bg-black/[0.04] hover:bg-black/10 border-black/15 text-zinc-900'
                }`}
              >
                <Globe2 className="w-3.5 h-3.5" />
                <span>
                  {L(lang, {
                    es: `Ver ${t(linkedHarqWork.title, lang).split('(')[0].trim()} en Atlas Actual`,
                    en: `Inspect ${t(linkedHarqWork.title, lang).split('(')[0].trim()} in Modern Atlas`,
                    fr: `Voir dans l’Atlas Actuel`,
                    pt: `Ver no Atlas Atual`,
                    de: `Im heutigen Atlas ansehen`,
                    ar: `معاينة في الأطلس المعاصر`,
                    zh: `在现代地球仪中查看`,
                  })}
                </span>
              </button>
            </div>
          )}
        </>
      )}
    </aside>
  );
};
