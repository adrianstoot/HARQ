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
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Swords,
  Video,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import '@/styles/romanSimulationVfx.css';
import {
  getRomanFrontierData,
} from '@/data/romanSimulationAssets';
import {
  getLeaderMedallionInnerHtml,
  getLeadersForWorldEpoch,
} from '@/data/dynastyLeaders';
import {
  CIV_THEMES,
  getCivArmySvg,
  getCivShipSvg,
} from '@/data/civilizationThemes';
import { getCivAudioLabel } from '@/utils/civilizationAudio';
import type { ConqRoute, ForeignExpedition } from '@/data/explorersData';
import { FEATURE_FLAGS } from '@/config/featureFlags';
import { Language, WorkItem } from '@/types/harq';
import {
  ContemporaryPower,
  formatHistoricalYear,
  formatRomanNumeralYear,
  HistoricalCityMarker,
  HistoricalEpoch,
  HistoricalLayerVisibility,
} from '@/data/historicalWorld';
import {
  HISTORICAL_WORLD_ORDER,
  HISTORICAL_WORLDS,
  type HistoricalWorldId,
  type HistoricalWorldMeta,
} from '@/data/moroccoWorld';
import type { TacticalBattle } from '@/data/tacticalInvasions';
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
  worldId: HistoricalWorldId;
  onSelectWorld: (id: HistoricalWorldId) => void;
  onEnterExplore: (worldId: HistoricalWorldId) => void;
  onEnterDocumentary: (worldId: HistoricalWorldId) => void;
}

export const TimeTravelPetPalette: React.FC<TimeTravelPetPaletteProps> = ({
  lang,
  dark,
  worldId,
  onSelectWorld,
  onEnterExplore,
  onEnterDocumentary,
}) => {
  const [minimized, setMinimized] = useState(false);
  const rtl = isRtlLanguage(lang);
  const world = HISTORICAL_WORLDS[worldId];

  if (minimized) {
    return (
      <div className="pointer-events-auto self-start">
        <button
          onClick={() => setMinimized(false)}
          className={`inline-flex items-center gap-2 px-3.5 py-2 border backdrop-blur-xl text-xs font-semibold transition shadow-xl ${
            dark
              ? 'bg-[#070c14]/90 text-[#e8f1fc]'
              : 'bg-[#f4f7fb]/95 text-[#0f172a]'
          }`}
          style={{ borderColor: 'rgba(230, 194, 120, 0.55)' }}
        >
          <RomanLaurelIcon className="w-3.5 h-3.5" />
          <span>{t(UI_TEXT.timeTravelTitle, lang)}</span>
          <ChevronDown className="w-3.5 h-3.5 opacity-65" />
        </button>
      </div>
    );
  }

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      data-harq-timetravel-palette
      className={`pointer-events-auto self-start w-[278px] border backdrop-blur-2xl overflow-hidden transition-all shadow-[0_18px_52px_rgba(0,0,0,0.62)] ${
        dark
          ? 'bg-[#070c14]/88 text-[#F1F5F9]'
          : 'bg-[#f4f7fb]/94 text-[#0f172a]'
      }`}
      style={{ borderColor: 'rgba(230, 194, 120, 0.34)', transform: 'perspective(900px) rotateY(1.5deg)' }}
    >
      {/* Subtle Champagne-Gold Top Rule */}
      <div
        className="h-[2px] w-full"
        style={{ background: 'linear-gradient(90deg, #e4c587, #b8914f, transparent)' }}
      />

      <div className="p-3.5 space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-0.5 min-w-0">
            <div
              className="flex items-center gap-1.5 text-[9.5px] font-mono uppercase tracking-[0.18em]"
              style={{ color: world.accentText }}
            >
              <History className="w-3 h-3 shrink-0" />
              <span className="truncate">{t(UI_TEXT.timeTravelTitle, lang)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <RomanLaurelIcon className="w-4 h-4 text-[#E8CC6E] shrink-0" />
              <span className="text-xs font-semibold tracking-tight truncate">
                {world.epigraphTitle}
              </span>
            </div>
            <p className="text-[10.5px] opacity-70 leading-snug">
              {t(world.subtitle, lang)}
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

        {/* Multi-Civilization World Selector (Roma · Marruecos · España · Reino Unido · Francia + All 9 Worlds) */}
        <div className="space-y-1.5">
          <div
            className={`grid grid-cols-3 gap-1 p-0.5 rounded-xl border text-[10px] ${
              dark ? 'bg-white/[0.04] border-white/12' : 'bg-black/[0.04] border-black/12'
            }`}
            role="tablist"
          >
            {(['roma', 'marruecos', 'espana', 'reino-unido', 'francia'] as HistoricalWorldId[]).map((id) => {
              const w = HISTORICAL_WORLDS[id];
              const active = id === worldId;
              const shortLabel =
                id === 'roma'
                  ? L(lang, { es: 'Roma', en: 'Rome', fr: 'Rome', pt: 'Roma', de: 'Rom', ar: 'روما', zh: '罗马' })
                  : id === 'marruecos'
                    ? L(lang, { es: 'Marruecos', en: 'Morocco', fr: 'Maroc', pt: 'Marrocos', de: 'Marokko', ar: 'المغرب', zh: '摩洛哥' })
                    : id === 'espana'
                      ? L(lang, { es: 'España', en: 'Spain', fr: 'Espagne', pt: 'Espanha', de: 'Spanien', ar: 'إسبانيا', zh: '西班牙' })
                      : id === 'reino-unido'
                        ? L(lang, { es: 'Británico', en: 'British', fr: 'Britannique', pt: 'Britânico', de: 'Britisch', ar: 'بريطانيا', zh: '大英帝国' })
                        : L(lang, { es: 'Francés', en: 'French', fr: 'Français', pt: 'Francês', de: 'Frankreich', ar: 'فرنسا', zh: '法兰西' });
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-world-tab={id}
                  onClick={() => onSelectWorld(id)}
                  className={`py-1 px-1.5 rounded-lg font-semibold transition truncate ${
                    active ? 'text-white shadow-sm' : 'opacity-72 hover:opacity-100'
                  }`}
                  style={active ? { background: w.accent } : undefined}
                >
                  {shortLabel}
                </button>
              );
            })}
          </div>
          <select
            value={worldId}
            onChange={(e) => onSelectWorld(e.target.value as HistoricalWorldId)}
            aria-label={L(lang, { es: 'Civilización histórica (9 mundos)', en: 'Historical civilization (9 worlds)', fr: 'Civilisation (9 mondes)', pt: 'Civilização (9 mundos)', de: 'Zivilisation (9 Welten)', ar: 'الحضارة التاريخية', zh: '历史文明（9 个世界）' })}
            className={`w-full px-2.5 py-1.5 rounded-xl border text-[11px] font-medium outline-none cursor-pointer ${
              dark ? 'bg-black/50 border-white/14 text-zinc-100' : 'bg-white border-black/14 text-zinc-900'
            }`}
          >
            {HISTORICAL_WORLD_ORDER.map((id) => {
              const meta = HISTORICAL_WORLDS[id];
              return (
                <option key={id} value={id} className={dark ? 'bg-[#0e0c0f] text-white' : 'bg-white text-black'}>
                  {meta.code} · {t(meta.title, lang)} ({meta.epochs.length})
                </option>
              );
            })}
          </select>
        </div>

        {/* Two Direct 1-Click Actions */}
        <div className="space-y-1.5">
          <button
            onClick={() => onEnterDocumentary(worldId)}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-[11.5px] font-semibold transition text-white"
            style={{ background: world.accent, boxShadow: `0 6px 20px ${world.accent}66` }}
          >
            <Play className="w-3.5 h-3.5 fill-current shrink-0" />
            <span className="truncate">{t(UI_TEXT.docSimBtn, lang)}</span>
          </button>

          <button
            onClick={() => onEnterExplore(worldId)}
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

        {/* Modular Historical Worlds Status */}
        <div className="pt-2 border-t border-current/10 flex items-center justify-between text-[9.5px] font-mono opacity-60">
          <span>{world.code} · {world.epochs.length} {L(lang, { es: 'etapas', en: 'stages', fr: 'étapes', pt: 'etapas', de: 'Phasen', ar: 'مراحل', zh: '阶段' })}</span>
          <span>{world.spanLabel}</span>
        </div>
      </div>
    </div>
  );
};

// ═══════════════════ 2. HISTORICAL TIME-TRAVEL TOP BAR ═══════════════════

interface TimeTravelHeaderBarProps {
  lang: Language;
  dark: boolean;
  world: HistoricalWorldMeta;
  docMode: boolean;
  explorersMode?: boolean;
  layers: HistoricalLayerVisibility;
  onSelectWorld: (id: HistoricalWorldId) => void;
  onExitTimeTravel: () => void;
  onSetDocMode: (doc: boolean) => void;
  onSetExplorersMode?: (on: boolean) => void;
  onToggleLayer: (key: keyof HistoricalLayerVisibility) => void;
}

export const TimeTravelHeaderBar: React.FC<TimeTravelHeaderBarProps> = ({
  lang,
  dark,
  world,
  docMode,
  explorersMode = false,
  layers,
  onSelectWorld,
  onExitTimeTravel,
  onSetDocMode,
  onSetExplorersMode,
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
      data-nm-imp-header
      className={`nm-imp-header pointer-events-auto mx-auto w-full max-w-6xl rounded-xl border backdrop-blur-2xl px-2.5 py-1.5 flex flex-wrap items-center justify-between gap-1.5 shadow-[0_12px_40px_rgba(0,0,0,0.52)] ${
        dark
          ? 'bg-[#0E0A0C]/95 text-[#F6F2F3]'
          : 'bg-[#FCFBF8]/95 text-[#181214]'
      }`}
      style={{ borderColor: `${world.accent}66` }}
    >
        {/* Left: Back to Modern Atlas + World Switcher + Explore/Documentary Switch */}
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

          {/* World Switcher (All 9 Civilizations) */}
          <select
            value={world.id}
            data-tt-world-select
            onChange={(e) => onSelectWorld(e.target.value as HistoricalWorldId)}
            className="px-3 py-1.5 rounded-full text-[11px] font-semibold text-white border outline-none cursor-pointer"
            style={{ background: world.accent, borderColor: world.accentBorder }}
          >
            {HISTORICAL_WORLD_ORDER.map((id) => {
              const meta = HISTORICAL_WORLDS[id];
              return (
                <option key={id} value={id} className="bg-[#111114] text-white">
                  {meta.code} · {t(meta.title, lang)} ({meta.spanLabel})
                </option>
              );
            })}
          </select>

          {/* Mode Toggle: Free Explore | Documentary Simulation | Conquistadores / Expediciones */}
          <div
            className={`inline-flex p-0.5 rounded-full border text-[10.5px] ${
              dark ? 'bg-white/[0.04] border-white/12' : 'bg-black/[0.04] border-black/12'
            }`}
          >
            <button
              onClick={() => { onSetExplorersMode?.(false); onSetDocMode(false); }}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-medium transition ${
                !docMode && !explorersMode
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
              onClick={() => { onSetExplorersMode?.(false); onSetDocMode(true); }}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-medium transition ${
                docMode && !explorersMode
                  ? 'text-white font-semibold'
                  : 'opacity-75 hover:opacity-100'
              }`}
              style={docMode && !explorersMode ? { background: world.accent, boxShadow: `0 0 14px ${world.accent}88` } : undefined}
            >
              <Film className="w-3 h-3" />
              <span>{t(UI_TEXT.docSimBtn, lang)}</span>
            </button>
            {FEATURE_FLAGS.conquistadores && onSetExplorersMode && world.id !== 'espana' && (
              <button
                type="button"
                data-conquistadores-tab
                onClick={() => { onSetDocMode(false); onSetExplorersMode(true); }}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-medium transition ${
                  explorersMode ? 'text-[#181006] font-bold' : 'opacity-78 hover:opacity-100'
                }`}
                style={explorersMode ? { background: '#ecc978', boxShadow: '0 0 14px rgba(236,201,120,0.55)' } : undefined}
              >
                <Compass className="w-3 h-3" />
                <span>{lang === 'es' ? 'Expediciones' : 'Expeditions'}</span>
              </button>
            )}
            {FEATURE_FLAGS.conquistadores && world.id === 'espana' && (
              <button
                type="button"
                data-open-new-world-btn
                onClick={() => { window.location.hash = '#/mundos/nuevo-mundo'; }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-medium text-[#f4cf7c] border border-[#e4c587]/40 hover:bg-[#e4c587]/15 transition"
              >
                <Compass className="w-3 h-3" />
                <span>{lang === 'es' ? 'Conquistadores → Nuevo Mundo' : 'Conquistadores → New World'}</span>
              </button>
            )}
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
                      ? 'text-white'
                      : 'text-zinc-900'
                    : dark
                      ? 'bg-white/[0.03] border-white/12 text-zinc-400 hover:text-zinc-200'
                      : 'bg-black/[0.03] border-black/12 text-zinc-500 hover:text-zinc-900'
                }`}
                style={on ? { background: world.accentSoft, borderColor: world.accentBorder } : undefined}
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
  world: HistoricalWorldMeta;
  epoch: HistoricalEpoch;
  epochIndex: number;
  displayYear: number;
  interpolatedAreaSqKm: number;
  docMode: boolean;
  isPlaying: boolean;
  audioMuted?: boolean;
  onToggleAudio?: () => void;
  onSelectPower?: (power: ContemporaryPower) => void;
  onSelectEpoch?: (index: number) => void;
}

export const DocumentaryTelemetryHUD: React.FC<DocumentaryTelemetryHUDProps> = ({
  lang,
  dark,
  world,
  epoch,
  epochIndex,
  displayYear,
  interpolatedAreaSqKm,
  docMode,
  isPlaying,
  audioMuted = false,
  onToggleAudio,
  onSelectPower,
  onSelectEpoch,
}) => {
  const heroLeader = getLeadersForWorldEpoch(world.id, epoch.id)[0] ?? null;
  const [expanded, setExpanded] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [panelTab, setPanelTab] = useState<'chronicle' | 'legend'>('chronicle');
  const rtl = isRtlLanguage(lang);
  const peakPct = Math.max(4, Math.min(100, Math.round((interpolatedAreaSqKm / world.peakAreaScale) * 100)));
  const hasEastSplit = Boolean(epoch.easternRomanPolygons && epoch.easternRomanPolygons.length > 0);
  const formattedArea = `${interpolatedAreaSqKm.toFixed(2).replace('.', ',')} M km²`;

  if (collapsed) {
    return (
      <div className="pointer-events-auto self-start">
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className={`inline-flex items-center gap-2.5 px-4 py-2 rounded-2xl border backdrop-blur-2xl shadow-xl transition ${
            dark ? 'bg-[#0D0A0C]/92 text-[#F6F2F3]' : 'bg-[#FCFBF8]/95 text-[#181214]'
          }`}
          style={{ borderColor: `${world.accent}88` }}
        >
          <span className={`w-2 h-2 rounded-full ${isPlaying ? 'animate-pulse' : ''}`} style={{ background: world.accent }} />
          <span className="font-mono text-sm font-semibold">{formatHistoricalYear(displayYear, lang)}</span>
          <span className="text-xs opacity-75 max-w-[170px] truncate">{t(epoch.phaseTitle, lang)}</span>
          <ChevronDown className="w-3.5 h-3.5 opacity-70" />
        </button>
      </div>
    );
  }

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      data-harq-telemetry-hud
      className={`nm-imp-left ${
        expanded ? 'w-[420px] sm:w-[500px]' : 'w-[345px] sm:w-[405px]'
      } max-h-[calc(100vh-360px)] flex flex-col rounded-2xl border backdrop-blur-2xl overflow-hidden pointer-events-auto transition-all duration-200 shadow-[0_18px_52px_rgba(0,0,0,0.58)] ${
        dark
          ? 'bg-[#0D0A0C]/92 text-[#F6F2F3]'
          : 'bg-[#FCFBF8]/96 text-[#181214]'
      }`}
      style={{ borderColor: `${world.accent}70` }}
    >
      <div
        className="h-[2.5px] w-full shrink-0"
        style={{ background: `linear-gradient(90deg, ${world.accent}, #E8CC6E, transparent)` }}
      />

      {/* Ornate Imperial / Dynastic Crest with Active Leader & Dynasty Flag (ALL 9 Civilizations!) */}
      {heroLeader && (
        <div className="hq-imp-left-crest shrink-0">
          <span className="hq-dyn-crest-medallion">
            <span
              className="w-full h-full rounded-full overflow-hidden block"
              dangerouslySetInnerHTML={{ __html: getLeaderMedallionInnerHtml(heroLeader) }}
            />
            <span className="hq-dyn-flag-pip" dangerouslySetInnerHTML={{ __html: heroLeader.flagSvg }} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[8.5px] font-mono uppercase tracking-[0.14em] text-[#e8c983] truncate">
              {t(heroLeader.dynasty, lang)} · {heroLeader.reign}
            </div>
            <div className="text-[12.5px] font-serif font-semibold text-[#fff4d8] truncate">
              {t(heroLeader.name, lang)}
            </div>
          </div>
          {onToggleAudio && (
            <button
              type="button"
              onClick={onToggleAudio}
              data-roman-audio-toggle
              className="p-1.5 rounded-full border border-[#e4c587]/45 bg-black/35 text-[#f4dfae] hover:bg-[#e4c587]/20 transition shrink-0"
              title={audioMuted ? (lang === 'es' ? 'Activar música y SFX épicos' : 'Unmute epic score & SFX') : (lang === 'es' ? 'Silenciar audio épico' : 'Mute epic audio')}
            >
              {audioMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>
      )}

      {/* Sticky Header: Year + Expand/Collapse controls */}
      <div className="px-4 pt-3.5 pb-2.5 space-y-2.5 shrink-0 border-b border-current/10">
        <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.14em]">
          <span className="inline-flex items-center gap-1.5 min-w-0" style={{ color: world.accentText }}>
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                docMode && isPlaying ? 'animate-pulse' : 'opacity-65'
              }`}
              style={{ background: world.accent }}
            />
            <span className="truncate">
              {docMode
                ? isPlaying
                  ? L(lang, { es: 'SIMULACIÓN 3D EN VIVO', en: 'LIVE 3D SIMULATION', fr: 'SIMULATION 3D EN COURS', pt: 'SIMULAÇÃO 3D ATIVA', de: 'LIVE-3D-SIMULATION', ar: 'محاكاة ثلاثية الأبعاد مباشرة', zh: '3D 实时模拟' })
                  : L(lang, { es: 'SIMULACIÓN EN PAUSA', en: 'SIMULATION PAUSED', fr: 'SIMULATION EN PAUSE', pt: 'SIMULAÇÃO EM PAUSA', de: 'SIMULATION PAUSIERT', ar: 'المحاكاة متوقفة', zh: '模拟已暂停' })
                : world.epigraphTitle}
            </span>
          </span>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="p-1 rounded-lg hover:bg-current/10 transition opacity-70 hover:opacity-100"
              title={expanded
                ? L(lang, { es: 'Tamaño estándar', en: 'Standard size', fr: 'Taille standard', pt: 'Tamanho padrão', de: 'Standardgröße', ar: 'حجم قياسي', zh: '标准尺寸' })
                : L(lang, { es: 'Ampliar ventana de eventos', en: 'Expand events panel', fr: 'Agrandir le panneau', pt: 'Ampliar painel', de: 'Fenster vergrößern', ar: 'تكبير النافذة', zh: '放大事件面板' })}
            >
              {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              className="p-1 rounded-lg hover:bg-current/10 transition opacity-70 hover:opacity-100"
              title={L(lang, { es: 'Minimizar panel', en: 'Minimize panel', fr: 'Réduire', pt: 'Minimizar', de: 'Minimieren', ar: 'تصغير', zh: '收起' })}
            >
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Giant Live Ticking Year + Roman Numeral Epigraphy */}
        <div className="flex items-baseline justify-between gap-2">
          <div className="text-3xl sm:text-[34px] font-semibold tracking-tight font-mono leading-none">
            {formatHistoricalYear(displayYear, lang)}
          </div>
          <div className="text-xs font-serif tracking-[0.14em] text-[#E8CC6E] opacity-95">
            {world.id === 'roma' ? formatRomanNumeralYear(displayYear, lang) : epoch.romanNumeral}
          </div>
        </div>

        {/* Phase & Rulers */}
        <div className="space-y-0.5">
          <div className="text-[13.5px] font-semibold leading-snug">{t(epoch.phaseTitle, lang)}</div>
          <div className="text-[11.5px] opacity-75 leading-snug">{t(epoch.rulersLabel, lang)}</div>
        </div>

        {/* Animated Imperial Territory Progress Bar */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[10.5px] font-mono">
            <span className="opacity-65 uppercase tracking-wider">
              {L(lang, { es: 'Dominio Territorial', en: 'Territorial Extent', fr: 'Étendue Territoriale', pt: 'Domínio Territorial', de: 'Reichsfläche', ar: 'الامتداد الجغرافي', zh: '疆域面积' })}
            </span>
            <span className="font-semibold" style={{ color: world.accentText }}>{formattedArea}</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-current/12 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${peakPct}%`,
                background: hasEastSplit
                  ? `linear-gradient(90deg, ${world.accent} 0%, #B88A32 100%)`
                  : `linear-gradient(90deg, ${world.accent} 0%, ${world.accentText} 100%)`,
              }}
            />
          </div>
        </div>

        {/* Tab Switcher: Chronicle/Events vs Legend/Powers */}
        <div
          className={`grid grid-cols-2 gap-1 p-0.5 rounded-xl border text-[11px] ${
            dark ? 'bg-white/[0.04] border-white/12' : 'bg-black/[0.04] border-black/12'
          }`}
        >
          <button
            type="button"
            onClick={() => setPanelTab('chronicle')}
            className={`py-1.5 px-2 rounded-lg font-semibold transition ${
              panelTab === 'chronicle' ? 'text-white shadow-sm' : 'opacity-70 hover:opacity-100'
            }`}
            style={panelTab === 'chronicle' ? { background: world.accent } : undefined}
          >
            {L(lang, { es: 'Sucesos y Campañas', en: 'Events & Campaigns', fr: 'Événements & Campagnes', pt: 'Eventos e Campanhas', de: 'Ereignisse & Feldzüge', ar: 'الأحداث والحملات', zh: '事件与战役' })}
          </button>
          <button
            type="button"
            onClick={() => setPanelTab('legend')}
            className={`py-1.5 px-2 rounded-lg font-semibold transition ${
              panelTab === 'legend' ? 'text-white shadow-sm' : 'opacity-70 hover:opacity-100'
            }`}
            style={panelTab === 'legend' ? { background: world.accent } : undefined}
          >
            {L(lang, { es: `Leyenda y Potencias (${epoch.contemporaries.length})`, en: `Legend & Realms (${epoch.contemporaries.length})`, fr: `Légende (${epoch.contemporaries.length})`, pt: `Legenda (${epoch.contemporaries.length})`, de: `Legende (${epoch.contemporaries.length})`, ar: `دليل القوى (${epoch.contemporaries.length})`, zh: `图例与同期文明 (${epoch.contemporaries.length})` })}
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="px-4 py-3 overflow-y-auto space-y-3.5 text-[12px]">
        {panelTab === 'chronicle' ? (
          <>
            {/* Complete Unclipped Historical Summary */}
            <p className="leading-relaxed opacity-90 text-[12.5px]">
              {t(epoch.summary, lang)}
            </p>

            {/* All Active Campaigns, Battles & Historical Shifts */}
            {epoch.campaigns.length > 0 && (
              <div className="pt-2.5 border-t border-current/12 space-y-2">
                <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.14em] opacity-70">
                  <Swords className="w-3.5 h-3.5" style={{ color: world.accentText }} />
                  <span>
                    {L(lang, { es: 'Frentes, Campañas e Hitos de la Etapa', en: 'Stage Campaigns, Fronts & Milestones', fr: 'Campagnes et Repères Clés', pt: 'Campanhas e Marcos da Etapa', de: 'Feldzüge & Meilensteine', ar: 'الحملات والمعالم الرئيسية', zh: '本阶段战役与关键事件' })}
                  </span>
                </div>
                <div className="space-y-1.5">
                  {epoch.campaigns.map((cmp) => (
                    <div
                      key={cmp.id}
                      className={`rounded-xl border px-3 py-2 flex items-start justify-between gap-2.5 ${
                        dark ? 'bg-white/[0.04] border-white/10' : 'bg-black/[0.03] border-black/10'
                      }`}
                    >
                      <span className="inline-flex items-start gap-2 min-w-0">
                        <span
                          className="w-2 h-2 rounded-full shrink-0 mt-1.5"
                          style={{ background: cmp.kind === 'roman' ? world.accentText : '#93C5FD' }}
                        />
                        <span className="leading-snug font-medium opacity-95">{t(cmp.name, lang)}</span>
                      </span>
                      <span className="font-mono text-[10.5px] opacity-75 shrink-0 px-1.5 py-0.5 rounded bg-current/10">
                        {cmp.yearTag}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Live Stage Sequence Navigator (Previous → Current → Next) */}
            {onSelectEpoch && world.epochs.length > 1 && (
              <div className="pt-2.5 border-t border-current/12 space-y-1.5">
                <div className="text-[10px] font-mono uppercase tracking-[0.14em] opacity-65">
                  {L(lang, { es: 'Secuencia Histórica', en: 'Historical Sequence', fr: 'Séquence Historique', pt: 'Sequência Histórica', de: 'Chronologie', ar: 'التسلسل الزمني', zh: '历史演进序列' })}
                </div>
                <div className="space-y-1">
                  {world.epochs.map((ep, idx) => {
                    const current = idx === epochIndex;
                    return (
                      <button
                        key={ep.id}
                        type="button"
                        onClick={() => onSelectEpoch(idx)}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg border text-[11px] flex items-center justify-between gap-2 transition ${
                          current
                            ? 'text-white font-semibold'
                            : dark
                              ? 'bg-white/[0.02] hover:bg-white/[0.07] border-white/8 opacity-75 hover:opacity-100'
                              : 'bg-black/[0.02] hover:bg-black/[0.06] border-black/8 opacity-75 hover:opacity-100'
                        }`}
                        style={current ? { background: world.accent, borderColor: world.accentBorder } : undefined}
                      >
                        <span className="truncate">{idx + 1}. {t(ep.phaseTitle, lang)}</span>
                        <span className="font-mono text-[10px] opacity-80 shrink-0">{formatHistoricalYear(ep.year, lang)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            {/* Expanded Cartographic Legend */}
            <div className="space-y-2">
              <div className="text-[10px] font-mono uppercase tracking-[0.14em] opacity-65">
                {L(lang, { es: 'Leyenda Cartográfica', en: 'Cartographic Legend', fr: 'Légende Cartographique', pt: 'Legenda Cartográfica', de: 'Kartenlegende', ar: 'مفتاح الخريطة', zh: '地图图例' })}
              </div>
              <div className="grid grid-cols-1 gap-1.5 text-[11.5px]">
                <div className="flex items-center gap-2.5">
                  <span className="w-3.5 h-3.5 rounded shrink-0" style={{ background: world.accent, border: `1.5px solid ${world.accentBorder}` }} />
                  <span>{t(world.primaryLegend, lang)}</span>
                </div>
                {hasEastSplit && (
                  <div className="flex items-center gap-2.5">
                    <span className="w-3.5 h-3.5 rounded shrink-0 bg-[#B88A32] border border-[#F5DA9A]" />
                    <span>{t(world.secondaryLegend, lang)}</span>
                  </div>
                )}
                <div className="flex items-center gap-2.5">
                  <span className="w-3.5 h-0.5 rounded-full shrink-0 bg-[#E8CC6E]" />
                  <span>{L(lang, { es: 'Rutas, calzadas y ejes estratégicos', en: 'Strategic corridors & routes', fr: 'Routes stratégiques', pt: 'Rotas estratégicas', de: 'Strategische Routen', ar: 'الطرق والمحاور الإستراتيجية', zh: '战略通道与商路' })}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rotate-45 rounded-[2px] shrink-0 bg-[#E8CC6E] border border-white/80 ml-0.5" />
                  <span>{L(lang, { es: 'Ciudad histórica con obra en HARQ (clicable)', en: 'Historic city with HARQ work (clickable)', fr: 'Cité liée au catalogue HARQ', pt: 'Cidade histórica em HARQ', de: 'Stadt mit HARQ-Werk', ar: 'مدينة تاريخية مرتبطة بالأرشيف', zh: '关联 HARQ 建筑的历史城市' })}</span>
                </div>
              </div>
            </div>

            {/* Clickable Contemporary Powers Board */}
            <div className="pt-2.5 border-t border-current/12 space-y-2">
              <div className="text-[10px] font-mono uppercase tracking-[0.14em] opacity-65">
                {L(lang, { es: 'Potencias y Vecinos en esta Época (clic para comparar)', en: 'Contemporary Realms & Neighbors (click to compare)', fr: 'Puissances Contemporaines (cliquer)', pt: 'Potências Coetâneas (clicar)', de: 'Nachbarreiche dieser Epoche', ar: 'القوى المعاصرة في هذه الحقبة', zh: '同期周边政权与文明（点击查看）' })}
              </div>
              {epoch.contemporaries.length === 0 ? (
                <p className="text-xs opacity-65">
                  {L(lang, {
                    es: 'Activa la capa «Potencias» o avanza a etapas con reinos vecinos.',
                    en: 'Advance to stages with neighboring realms to inspect them.',
                    fr: 'Avancez vers des étapes avec des puissances voisines.',
                    pt: 'Avance para etapas com potências vizinhas.',
                    de: 'Wähle Epochen mit Nachbarreichen.',
                    ar: 'انتقل إلى مراحل تضم القوى المجاورة.',
                    zh: '请切换至包含周边政权的历史阶段。',
                  })}
                </p>
              ) : (
                <div className="space-y-1.5">
                  {epoch.contemporaries.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onSelectPower?.(p)}
                      className={`w-full text-left rounded-xl border p-2.5 transition flex items-start justify-between gap-2.5 ${
                        dark ? 'bg-white/[0.04] hover:bg-white/[0.09] border-white/10' : 'bg-black/[0.03] hover:bg-black/[0.07] border-black/10'
                      }`}
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: p.borderColor }} />
                          <span className="font-semibold text-[12px] truncate">{t(p.name, lang)}</span>
                        </div>
                        <div className="text-[11px] opacity-70 truncate">
                          {t(p.capital, lang)} · {t(p.region, lang)}
                        </div>
                      </div>
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-60 shrink-0 mt-0.5" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// ═══════════════════ 4. BOTTOM DOCUMENTARY CHRONOLOGY & PLAYBACK DOCK ═══════════════════

interface DocumentaryChronologyDockProps {
  lang: Language;
  dark: boolean;
  world: HistoricalWorldMeta;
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
  world,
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
  const epochs = world.epochs;
  const epoch = epochs[epochIndex] ?? epochs[0];
  const totalSteps = Math.max(1, epochs.length - 1);
  const overallPct = Math.min(100, ((epochIndex + (docMode ? segmentProgress : 0)) / totalSteps) * 100);
  const rtl = isRtlLanguage(lang);

  return (
    <div className="absolute bottom-4 left-4 right-4 z-30 pointer-events-none flex flex-col items-center gap-2">
      {/* Documentary Lower-Third Narration Strip */}
      <div
        dir={rtl ? 'rtl' : 'ltr'}
        className={`pointer-events-auto max-w-4xl rounded-xl border backdrop-blur-2xl px-5 py-2.5 text-center shadow-lg ${
          dark
            ? 'bg-[#0A0A0D]/92 border-white/16 text-zinc-100'
            : 'bg-white/96 border-black/15 text-zinc-900'
        }`}
      >
        <p className="text-xs sm:text-[13px] leading-snug font-medium">
          {docMode ? t(epoch.documentaryCaption, lang) : t(epoch.headline, lang)}
        </p>
      </div>

      {/* Main Chronology Scrubber & Player Bar */}
      <div
        data-nm-imp-dock
        className={`nm-imp-dock pointer-events-auto w-full max-w-5xl rounded-2xl border backdrop-blur-2xl px-4 py-3 space-y-2.5 shadow-[0_14px_44px_rgba(0,0,0,0.55)] ${
          dark
            ? 'bg-[#0E0A0C]/95 text-[#F6F2F3]'
            : 'bg-[#FCFBF8]/95 text-[#181214]'
        }`}
        style={{ borderColor: `${world.accent}66` }}
      >
        {/* Top Row: Playback Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              onClick={onTogglePlay}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-semibold text-white transition"
              style={{ background: world.accent, boxShadow: `0 4px 16px ${world.accent}66` }}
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
              <span className="hidden sm:inline">
                {L(lang, { es: 'Reiniciar', en: 'Restart', fr: 'Relancer', pt: 'Reiniciar', de: 'Neustart', ar: 'إعادة', zh: '重播' })} ({formatHistoricalYear(epochs[0].year, lang)})
              </span>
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
            {epochIndex + 1} / {epochs.length} · {epoch.romanNumeral}
          </div>
        </div>

        {/* Bottom Row: Dynamic Interactive Timeline Rail */}
        <div className="relative pt-1">
          <div className="h-1 w-full rounded-full bg-current/12 overflow-hidden mb-2">
            <div
              className="h-full rounded-full transition-all duration-150"
              style={{
                width: `${overallPct}%`,
                background: `linear-gradient(90deg, ${world.accent} 0%, ${world.accentText} 65%, #E8CC6E 100%)`,
              }}
            />
          </div>

          <div
            className="grid gap-1"
            style={{ gridTemplateColumns: `repeat(${epochs.length}, minmax(0, 1fr))` }}
          >
            {epochs.map((ep, idx) => {
              const active = idx === epochIndex;
              const passed = idx < epochIndex;
              return (
                <button
                  key={ep.id}
                  onClick={() => onSelectEpoch(idx)}
                  className={`px-1.5 py-1 rounded-lg text-center transition border ${
                    active
                      ? 'text-white font-semibold shadow-sm'
                      : passed
                        ? dark
                          ? 'text-zinc-100'
                          : 'text-zinc-900'
                        : dark
                          ? 'bg-white/[0.03] border-white/10 text-zinc-400 hover:text-white hover:border-white/25'
                          : 'bg-black/[0.03] border-black/10 text-zinc-600 hover:text-black hover:border-black/25'
                  }`}
                  style={
                    active
                      ? { background: world.accent, borderColor: world.accentBorder }
                      : passed
                        ? { background: world.accentSoft, borderColor: `${world.accent}55` }
                        : undefined
                  }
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
  world: HistoricalWorldMeta;
  epoch: HistoricalEpoch;
  displayYear: number;
  selectedPower: ContemporaryPower | null;
  selectedCity: HistoricalCityMarker | null;
  linkedHarqWork: WorkItem | null;
  audioMuted?: boolean;
  explorersMode?: boolean;
  conqRoutes?: ConqRoute[];
  activeConqRouteId?: string | null;
  foreignExpeditions?: ForeignExpedition[];
  onSelectConqRoute?: (id: string) => void;
  onToggleAudio?: () => void;
  onClose: () => void;
  onSelectPower: (power: ContemporaryPower) => void;
  onOpenWork3D: (workId: string) => void;
  onInspectWorkInModernAtlas: (work: WorkItem) => void;
  onFocusCoords?: (lat: number, lng: number, zoom?: number) => void;
}

export const HistoricalDetailDrawer: React.FC<HistoricalDetailDrawerProps> = ({
  lang,
  dark,
  world,
  epoch,
  displayYear,
  selectedPower,
  selectedCity,
  linkedHarqWork,
  audioMuted = false,
  explorersMode = false,
  conqRoutes = [],
  activeConqRouteId = null,
  foreignExpeditions = [],
  onSelectConqRoute,
  onToggleAudio,
  onClose,
  onSelectPower,
  onOpenWork3D,
  onInspectWorkInModernAtlas,
  onFocusCoords,
}) => {
  const rtl = isRtlLanguage(lang);
  const es = lang === 'es';
  const isRoma = world.id === 'roma';
  const civTheme = CIV_THEMES[world.id];
  const leaders = getLeadersForWorldEpoch(world.id, epoch.id);
  const builtMonuments = civTheme.monuments.filter((m) => m.year <= displayYear);
  const frontier = isRoma ? getRomanFrontierData(epoch.id) : null;
  const activeConq = conqRoutes.find((r) => r.id === activeConqRouteId) ?? conqRoutes[0] ?? null;

  return (
    <aside
      dir={rtl ? 'rtl' : 'ltr'}
      data-harq-imperial-dossier
      className="hq-imp-drawer"
      style={{
        ['--civ-gold' as string]: civTheme.gold,
        ['--civ-tint' as string]: civTheme.bgTint,
      }}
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

      {/* CONQUISTADORES & FOREIGN EXPEDITIONS MODE */}
      {explorersMode ? (
        <>
          <div className="hq-imp-card space-y-1.5">
            <div className="hq-imp-card-label">
              <span>{world.id === 'espana' ? 'CONQUISTADORES · 1492–1565' : (es ? 'RUTAS Y EXPEDICIONES' : 'EXPEDITIONS')}</span>
              <span>{world.id === 'espana' ? `${conqRoutes.length} rutas` : `${foreignExpeditions.length} viajes`}</span>
            </div>
            <p className="text-[10px] leading-snug text-slate-300/80">
              {world.id === 'espana'
                ? (es ? 'Corredores esquemáticos (alta continua, media discontinua, baja punteada). Hitos sin coordenadas verificadas (14) no se fijan con puntos falsos.' : 'Certainty-coded routes (14 unverified coordinates omitted honestly).')
                : (es ? 'Principales rutas marítimas y de expansión colonial verificadas (incluye Inglaterra, Francia, Portugal y Holanda VOC).' : 'Key maritime & colonial voyages across global empires.')}
            </p>
          </div>

          {world.id === 'espana' && activeConq && (
            <div className="hq-imp-card space-y-2">
              <div className="hq-imp-card-label">
                <span>{activeConq.dates}</span>
                <span>{activeConq.type.toUpperCase()}</span>
              </div>
              <h3 className="text-[13px] font-serif font-semibold text-[#fff3d2] leading-snug">{activeConq.title}</h3>
              <p className="text-[10px] text-[#ecc978]/90">{activeConq.protagonists}</p>
              <p className="text-[10.5px] leading-snug text-slate-200/85">{activeConq.summary}</p>
              <div className="p-2 bg-emerald-950/45 border border-emerald-400/25 space-y-0.5 text-[9.5px]">
                <span className="font-mono uppercase tracking-wider text-emerald-300 block">{es ? 'Perspectiva indígena' : 'Indigenous perspective'}</span>
                <p className="leading-snug text-slate-200/85">{activeConq.indigenous_perspective}</p>
              </div>
              <div className="p-2 bg-rose-950/45 border border-rose-400/25 space-y-0.5 text-[9.5px]">
                <span className="font-mono uppercase tracking-wider text-rose-300 block">{es ? 'Impacto y consecuencias' : 'Consequences'}</span>
                <p className="leading-snug text-slate-200/85">{activeConq.violence_and_consequences}</p>
              </div>
            </div>
          )}

          {world.id === 'espana' ? (
            <div className="space-y-1">
              {conqRoutes.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => onSelectConqRoute?.(r.id)}
                  className={`hq-conq-row ${r.id === activeConq?.id ? 'is-active' : ''}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10.5px] font-semibold text-[#fff1cc] truncate">{r.title}</span>
                    <span className="font-mono text-[8.5px] text-[#e4c587] shrink-0">{r.dates.slice(0, 4)}</span>
                  </div>
                  <div className="font-mono text-[8px] text-slate-400 truncate">{r.type} · {r.waypoints.length} hitos</div>
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-1.5">
              {foreignExpeditions.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => onSelectConqRoute?.(ex.id)}
                  className={`hq-conq-row ${ex.id === activeConqRouteId ? 'is-active' : ''}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#fff1cc] truncate">{ex.title}</span>
                    <span className="font-mono text-[9px] text-[#e4c587] shrink-0">{ex.dates}</span>
                  </div>
                  <div className="text-[9.5px] text-slate-300/80 leading-snug mt-0.5">{ex.summary}</div>
                  <div className="text-[9px] text-amber-200/75 leading-snug mt-0.5">{ex.consequence}</div>
                </button>
              ))}
            </div>
          )}
        </>
      ) : (
        <>
          {/* HERO CITY / CIVILIZATION PHOTO + TRIPLE CIRCULAR RING GAUGES (matches Britain & Morocco refs!) */}
          {!selectedPower && !selectedCity && (
            <>
              <div className="hq-imp-hero-img">
                <img src={civTheme.heroImage} alt={t(civTheme.heroTitle, lang)} />
                <div className="hq-imp-hero-cap">
                  <div className="font-mono text-[8.5px] uppercase tracking-[0.16em]" style={{ color: civTheme.gold }}>
                    {epoch.romanNumeral} · {formatHistoricalYear(displayYear, lang)}
                  </div>
                  <div className="font-serif text-[13.5px] font-semibold text-[#fff5dc] leading-tight">
                    {t(civTheme.heroTitle, lang)}
                  </div>
                </div>
              </div>

              <div className="hq-ring-trio">
                {civTheme.rings.map((ring) => {
                  const r = 19;
                  const c = 2 * Math.PI * r;
                  const off = c * (1 - ring.pct / 100);
                  return (
                    <div key={ring.value} className="hq-ring-cell">
                      <div className="hq-ring-svg">
                        <svg width="46" height="46" viewBox="0 0 46 46">
                          <circle cx="23" cy="23" r={r} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="2.6" />
                          <circle cx="23" cy="23" r={r} fill="none" stroke={civTheme.gold} strokeWidth="2.6" strokeDasharray={c} strokeDashoffset={off} strokeLinecap="round" transform="rotate(-90 23 23)" />
                        </svg>
                        <span className="hq-ring-val">{ring.value}</span>
                      </div>
                      <span className="hq-ring-lbl">{t(ring.label, lang)}</span>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {leaders.length > 0 && (
            <div className="hq-imp-card space-y-2">
              <div className="hq-imp-card-label">
                <span>{es ? 'Dinastía y Liderazgo' : 'Dynasty & Leadership'}</span>
                <span>{leaders.length}</span>
              </div>
              <div className="space-y-1.5">
                {leaders.map((ldr) => (
                  <button
                    key={ldr.id}
                    type="button"
                    onClick={() => onFocusCoords?.(ldr.lat, ldr.lng, 4.6)}
                    className="w-full flex items-center gap-2.5 p-1.5 bg-black/40 border border-[#e4c587]/25 hover:border-[#f0cf88]/80 transition text-left cursor-pointer"
                  >
                    <span className="hq-dyn-crest-medallion">
                      <span
                        className="w-full h-full rounded-full overflow-hidden block"
                        dangerouslySetInnerHTML={{ __html: getLeaderMedallionInnerHtml(ldr) }}
                      />
                      <span className="hq-dyn-flag-pip" dangerouslySetInnerHTML={{ __html: ldr.flagSvg }} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="font-serif text-[12px] font-semibold text-[#fff3d2] truncate">{t(ldr.name, lang)}</div>
                      <div className="font-mono text-[8.5px] text-[#e4c587]/85 truncate">{t(ldr.title, lang)}</div>
                      <div className="font-mono text-[8px] text-slate-400">{t(ldr.dynasty, lang)} · {ldr.reign}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* NAVAL & ARMY SHOWCASE (ALL 9 CIVILIZATIONS — FREE-FLOATING SVGs!) */}
          <div className="hq-imp-card space-y-2">
            <div className="hq-imp-card-label">
              <span>{t(civTheme.navalTitle, lang)}</span>
              <span>{es ? 'NAVAL / TERRESTRE' : 'NAVAL / LAND'}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="shrink-0" dangerouslySetInnerHTML={{ __html: getCivShipSvg(world.id, 58, 42) }} />
              <div className="min-w-0 text-[10px] leading-snug text-slate-200/85">
                {t(civTheme.navalDetail, lang)}
              </div>
            </div>
            <div className="flex items-center gap-2.5 pt-1.5 border-t border-[#e4c587]/18">
              <span className="shrink-0" dangerouslySetInnerHTML={{ __html: getCivArmySvg(world.id, 40, 40) }} />
              <div className="min-w-0 text-[10px] leading-snug">
                <div className="font-semibold text-[#f5dfb0]">{frontier ? t(frontier.legionsLabel, lang) : t(civTheme.armyTitle, lang)}</div>
                <div className="text-slate-300/78">{frontier ? t(frontier.limesName, lang) : t(civTheme.armyDetail, lang)}</div>
              </div>
            </div>
          </div>

          {builtMonuments.length > 0 && (
            <div className="hq-imp-card space-y-1.5">
              <div className="hq-imp-card-label">
                <span>{es ? 'Arquitectura y Monumentos' : 'Architecture & Monuments'}</span>
                <span>{builtMonuments.length}</span>
              </div>
              <div className="hq-imp-mon-grid">
                {builtMonuments.slice(-6).reverse().map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onFocusCoords?.(m.lat, m.lng, 5.8)}
                    className="hq-imp-mon-item"
                    title={t(m.note, lang)}
                  >
                    <img src={m.miniUrl} alt={t(m.name, lang)} />
                    <div className="min-w-0">
                      <div className="text-[9.5px] font-semibold text-[#fff0cc] leading-tight truncate">{t(m.name, lang).split('(')[0].trim()}</div>
                      <div className="font-mono text-[8px] text-[#e4c587]/80">{m.yearLabel}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 6-TILE MILITARY & DYNASTIC SYMBOLS GRID */}
          <div className="hq-imp-card space-y-1.5">
            <div className="hq-imp-card-label">
              <span>{es ? 'Símbolos Militares y Dinásticos' : 'Military & Dynastic Symbols'}</span>
              <span>{world.code}</span>
            </div>
            <div className="hq-sym-grid">
              {civTheme.symbols.map((sym) => (
                <div key={sym.label.es} className="hq-sym-tile">
                  <span>{sym.glyph}</span>
                  <small>{t(sym.label, lang)}</small>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Culturally Adapted Copyright-Safe Web Audio Bar */}
      <div className="hq-imp-card nm-imp-audio mt-auto space-y-1.5">
        <div className="hq-imp-card-label">
          <span>{es ? 'Audio · Banda Sonora' : 'Audio · Score'}</span>
          {onToggleAudio && (
            <button
              type="button"
              onClick={onToggleAudio}
              className="nm-imp-audio-btn inline-flex items-center gap-1 px-2.5 py-1 text-[8.5px]"
            >
              {audioMuted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
              <span>{audioMuted ? 'OFF' : 'ON'}</span>
            </button>
          )}
        </div>
        <div className="nm-imp-audio-row">
          <span className="nm-knob is-sm" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <div className="font-mono text-[8.5px] text-[#f4d898] truncate">{getCivAudioLabel(world.id, es)}</div>
            <p className="text-[8.5px] leading-snug text-slate-400">
              {es ? 'Síntesis Web Audio original libre de derechos.' : 'Original real-time Web Audio synthesis.'}
            </p>
          </div>
          <span className="nm-speaker-grille" aria-hidden="true" />
        </div>
      </div>
    </aside>
  );
};


// ═══════════════════ 6. STRATEGY-GAME TACTICAL BATTLE DOSSIER CARD ═══════════════════

interface TacticalBattleCardProps {
  lang: Language;
  dark: boolean;
  battle: TacticalBattle;
  onClose: () => void;
}

export const TacticalBattleCard: React.FC<TacticalBattleCardProps> = ({
  lang,
  dark,
  battle,
  onClose,
}) => {
  const es = lang === 'es';
  const kindLabel =
    battle.kind === 'naval'
      ? (es ? 'BATALLA NAVAL' : 'NAVAL ENGAGEMENT')
      : battle.kind === 'siege'
        ? (es ? 'ASEDIO HISTÓRICO' : 'HISTORIC SIEGE')
        : (es ? 'BATALLA CAMPAL' : 'PITCHED BATTLE');

  return (
    <div
      data-harq-battle-card
      className={`pointer-events-auto w-[340px] max-w-[calc(100vw-32px)] rounded-2xl border backdrop-blur-2xl overflow-hidden shadow-[0_20px_54px_rgba(0,0,0,0.62)] ${
        dark
          ? 'bg-[#120A0D]/95 border-[#F59E0B]/55 text-[#FAF5EB]'
          : 'bg-[#FFFDF9]/96 border-[#B45309]/45 text-[#1A1315]'
      }`}
    >
      <div
        className="h-[3px] w-full"
        style={{ background: 'linear-gradient(90deg, #EF4444, #F59E0B, #FDE68A)' }}
      />
      <div className="p-4 space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.16em] text-[#F59E0B]">
              <Swords className="w-3.5 h-3.5 shrink-0" />
              <span>{kindLabel} · {battle.yearLabel}</span>
            </div>
            <h3 className="text-base font-semibold leading-snug">{t(battle.name, lang)}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-current/10 transition shrink-0"
            aria-label={es ? 'Cerrar' : 'Close'}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className={`rounded-xl border p-2.5 space-y-1.5 text-[11.5px] ${dark ? 'bg-white/[0.04] border-white/10' : 'bg-black/[0.03] border-black/10'}`}>
          <div>
            <span className="text-[9.5px] font-mono uppercase tracking-wider opacity-60 block">
              {es ? 'Beligerantes' : 'Belligerents'}
            </span>
            <strong className="font-semibold">{t(battle.belligerents, lang)}</strong>
          </div>
          <div>
            <span className="text-[9.5px] font-mono uppercase tracking-wider opacity-60 block">
              {es ? 'Comandantes' : 'Commanders'}
            </span>
            <span>{t(battle.commanders, lang)}</span>
          </div>
          <div>
            <span className="text-[9.5px] font-mono uppercase tracking-wider opacity-60 block">
              {es ? 'Desenlace táctico' : 'Outcome'}
            </span>
            <span className="text-[#F59E0B] font-medium">{t(battle.outcome, lang)}</span>
          </div>
        </div>

        <p className="text-xs leading-relaxed opacity-85">{t(battle.summary, lang)}</p>
      </div>
    </div>
  );
};
