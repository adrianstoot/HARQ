import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Box,
  Calendar,
  Compass,
  Film,
  Filter,
  Globe2,
  Layers,
  MapPin,
  Mic,
  Minus,
  Plus,
  RotateCcw,
  Satellite,
  Search,
  X,
} from 'lucide-react';
import { AppSettings, ArchCategoryId, DistinctionFilter, EraId, WorkItem } from '@/types/harq';
import { ERAS, WORKS } from '@/data/catalog';
import { CODEX_DIRECTORY } from '@/data/codex';
import { GlobeBasemapStyle, GlobeScene, GlobeZoomTier } from '@/three/GlobeScene';
import { GhostOverlayMode, VANISHED_WONDER_IDS } from '@/data/ancientFootprints';
import {
  AncientWonderIcon,
  DistinctionPanel,
  ModernWonderIcon,
} from '@/components/ui/DistinctionBadges';
import { ArchitecturalPlanCard } from '@/components/ui/ArchitecturalPlanCard';
import { WorkTypologyIcon } from '@/components/ui/WorkIcons';
import { t } from '@/data/translations';
import { ambientAudio } from '@/utils/ambientAudio';

interface GlobeScreenProps {
  settings: AppSettings;
  onOpenWork3D: (workId: string) => void;
  onOpenCodex: (architectId?: string) => void;
}

const CATEGORY_LABELS: Record<'ALL' | ArchCategoryId, { es: string; en: string }> = {
  ALL: { es: 'Todas las tipologías', en: 'All typologies' },
  sacred: { es: 'Sacro y Templos', en: 'Sacred & Temples' },
  civic: { es: 'Cívico y Pabellones', en: 'Civic & Pavilions' },
  residential: { es: 'Vivienda y Villas', en: 'Domestic & Villas' },
  spectacle: { es: 'Espectáculo y Termas', en: 'Spectacle & Baths' },
  palace: { es: 'Palacios y Museos', en: 'Palaces & Museums' },
};

const TIER_LABELS: Record<GlobeZoomTier, { es: string; en: string; hintEs: string; hintEn: string }> = {
  global: {
    es: 'Escala Global · Países',
    en: 'Global Scale · Countries',
    hintEs: 'Haz zoom o clic sobre un país para desplegar sus ciudades',
    hintEn: 'Zoom in or click any country to expand its cities',
  },
  country: {
    es: 'Escala Regional · Ciudades',
    en: 'Regional Scale · Cities',
    hintEs: 'Haz clic en una ciudad para ver la posición exacta de cada obra',
    hintEn: 'Click any city cluster to inspect exact monument locations',
  },
  city: {
    es: 'Escala Urbana · Posición Exacta',
    en: 'City Scale · Exact Locations',
    hintEs: 'Haz clic sobre cualquier marcador para abrir su ficha arquitectónica',
    hintEn: 'Click any marker to open its architectural monograph',
  },
};

export const GlobeScreen: React.FC<GlobeScreenProps> = ({
  settings,
  onOpenWork3D,
  onOpenCodex,
}) => {
  const { lang, theme } = settings;
  const dark = theme === 'dark';

  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<GlobeScene | null>(null);

  const [query, setQuery] = useState('');
  const [eraFilter, setEraFilter] = useState<'ALL' | EraId>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | ArchCategoryId>('ALL');
  const [architectFilter, setArchitectFilter] = useState<string>('ALL');
  const [distinctionFilter, setDistinctionFilter] = useState<DistinctionFilter>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'READY' | 'PENDING'>('ALL');
  const [searchFocused, setSearchFocused] = useState(false);

  const [zoomTier, setZoomTier] = useState<GlobeZoomTier>('global');
  const [basemap, setBasemap] = useState<GlobeBasemapStyle>('hybrid');
  const [ghostMode, setGhostMode] = useState<GhostOverlayMode>('3d');
  const [selectedWork, setSelectedWork] = useState<WorkItem | null>(null);

  const architectOptions = useMemo(() => {
    const uniq = new Map<string, string>();
    for (const w of WORKS) {
      const label = t(w.architect, lang);
      uniq.set(label, label);
    }
    return Array.from(uniq.values()).sort((a, b) => a.localeCompare(b));
  }, [lang]);

  const filteredWorks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return WORKS.filter((w) => {
      if (eraFilter !== 'ALL') {
        if (eraFilter === 'maravillas') {
          if (!w.wonderKind) return false;
        } else if (w.eraId !== eraFilter) {
          return false;
        }
      }
      if (categoryFilter !== 'ALL' && w.category !== categoryFilter) return false;
      if (architectFilter !== 'ALL' && t(w.architect, lang) !== architectFilter) return false;
      if (distinctionFilter === 'WONDERS' && !w.wonderKind) return false;
      if (distinctionFilter === 'WONDERS_MODERN' && w.wonderKind !== 'modern' && w.wonderKind !== 'both') return false;
      if (distinctionFilter === 'WONDERS_ANCIENT' && w.wonderKind !== 'ancient' && w.wonderKind !== 'both') return false;
      if (distinctionFilter === 'UNESCO' && !w.unescoYear) return false;
      if (distinctionFilter === 'PRITZKER' && !w.pritzkerYear) return false;
      if (distinctionFilter === 'DOCOMOMO' && !w.docomomo) return false;
      if (statusFilter === 'READY' && !w.hasFull3DStudio) return false;
      if (statusFilter === 'PENDING' && w.hasFull3DStudio) return false;
      if (!q) return true;
      const hay = [
        t(w.title, lang),
        t(w.architect, lang),
        t(w.city, lang),
        t(w.country, lang),
        t(w.typology, lang),
        t(w.materials, lang),
        t(w.dateLabel, lang),
        w.unescoYear ? 'unesco' : '',
        w.wonderKind ? 'maravilla wonder' : '',
        w.pritzkerYear ? 'pritzker' : '',
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [query, eraFilter, categoryFilter, architectFilter, distinctionFilter, statusFilter, lang]);

  const readyTotal = useMemo(() => filteredWorks.filter((w) => w.hasFull3DStudio).length, [filteredWorks]);
  const pendingTotal = filteredWorks.length - readyTotal;
  const modernWondersCount = useMemo(
    () => filteredWorks.filter((w) => w.wonderKind === 'modern' || w.wonderKind === 'both').length,
    [filteredWorks],
  );
  const ancientWondersCount = useMemo(
    () => filteredWorks.filter((w) => w.wonderKind === 'ancient' || w.wonderKind === 'both').length,
    [filteredWorks],
  );
  const hasActiveFilters =
    query.trim() !== '' ||
    eraFilter !== 'ALL' ||
    categoryFilter !== 'ALL' ||
    architectFilter !== 'ALL' ||
    distinctionFilter !== 'ALL' ||
    statusFilter !== 'ALL';

  useEffect(() => {
    if (!mountRef.current) return;
    const instance = new GlobeScene(mountRef.current, {
      theme: settings.theme,
      lang: settings.lang,
      works: filteredWorks,
      basemap,
      onSelectWork: (work) => {
        setSelectedWork(work);
        ambientAudio.playSubtleClick();
      },
      onTierChange: (tier) => setZoomTier(tier),
    });
    sceneRef.current = instance;
    return () => {
      instance.dispose();
      sceneRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    sceneRef.current?.setWorks(filteredWorks);
  }, [filteredWorks]);

  useEffect(() => {
    sceneRef.current?.setTheme(settings.theme);
  }, [settings.theme]);

  useEffect(() => {
    sceneRef.current?.setLang(settings.lang);
  }, [settings.lang]);

  useEffect(() => {
    sceneRef.current?.setSelectedWorkId(selectedWork?.id ?? null);
    const id = window.setTimeout(() => sceneRef.current?.resize(), 60);
    return () => window.clearTimeout(id);
  }, [selectedWork]);

  useEffect(() => {
    sceneRef.current?.setBasemap(basemap);
  }, [basemap]);

  useEffect(() => {
    sceneRef.current?.setGhostMode(ghostMode);
  }, [ghostMode]);

  const clearFilters = () => {
    setQuery('');
    setEraFilter('ALL');
    setCategoryFilter('ALL');
    setArchitectFilter('ALL');
    setDistinctionFilter('ALL');
    setStatusFilter('ALL');
  };

  const focusWork = (w: WorkItem) => {
    setSelectedWork(w);
    setSearchFocused(false);
    const isVanished = VANISHED_WONDER_IDS.has(w.id);
    sceneRef.current?.flyTo(
      w.lat,
      w.lng,
      isVanished ? 16.6 : 16.4,
      isVanished ? (ghostMode === '2d' ? 0 : 56) : 48,
      isVanished ? -22 : -14,
    );
    ambientAudio.playSubtleClick();
  };

  const selectedIsVanishedWonder = Boolean(selectedWork && VANISHED_WONDER_IDS.has(selectedWork.id));
  const showGhostControls =
    selectedIsVanishedWonder ||
    eraFilter === 'maravillas' ||
    distinctionFilter === 'WONDERS' ||
    distinctionFilter === 'WONDERS_ANCIENT';

  const matchingCodexAuthor = useMemo(() => {
    if (!selectedWork) return null;
    if (selectedWork.architectId) {
      return CODEX_DIRECTORY.find((a) => a.id === selectedWork.architectId) ?? null;
    }
    const archLower = selectedWork.architect.es.toLowerCase();
    return (
      CODEX_DIRECTORY.find((a) => archLower.includes(a.name.toLowerCase().split(' ').slice(-1)[0])) ?? null
    );
  }, [selectedWork]);

  const selectClass = `px-3 py-1.5 rounded-full text-[11px] font-medium border outline-none transition cursor-pointer ${
    dark
      ? 'bg-black/80 border-white/15 text-zinc-100 hover:border-white/30'
      : 'bg-white/95 border-black/15 text-zinc-900 hover:border-black/30 shadow-sm'
  }`;

  return (
    <div className="relative flex-1 flex overflow-hidden select-none">
      {/* ─────────────── LEFT PANE: 360° GLOBE CANVAS + FLOATING HUDs (NEVER OVERLAPS RIGHT DRAWER!) ─────────────── */}
      <div className="relative flex-1 min-w-0 h-full overflow-hidden">
        <div ref={mountRef} className="relative w-full h-full overflow-hidden" />

        {/* TOP FLOATING SEARCH & FILTER COMMAND BAR */}
        <div className="absolute top-3.5 left-4 right-4 z-30 pointer-events-none flex flex-col gap-2">
        <div
          className={`pointer-events-auto mx-auto w-full max-w-6xl rounded-2xl border backdrop-blur-xl px-3.5 py-2.5 flex flex-wrap items-center gap-2 ${
            dark
              ? 'bg-black/80 border-white/15 text-zinc-100 shadow-[0_12px_40px_rgba(0,0,0,0.45)]'
              : 'bg-white/95 border-black/12 text-zinc-900 shadow-lg'
          }`}
        >
          {/* Search Input with Instant Fly-To Suggestions */}
          <div className="relative flex-1 min-w-[210px]">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
            <input
              type="text"
              value={query}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                lang === 'es'
                  ? 'Buscar obra, ciudad, país, arquitecto...'
                  : 'Search work, city, country, architect...'
              }
              className={`w-full pl-9 pr-8 py-1.5 rounded-full text-xs border outline-none transition ${
                dark
                  ? 'bg-white/[0.06] border-white/12 focus:border-white/40 placeholder:text-zinc-500 text-white'
                  : 'bg-black/[0.04] border-black/12 focus:border-black/40 placeholder:text-zinc-500 text-black'
              }`}
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 opacity-55 hover:opacity-100"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Instant Search Results Dropdown */}
            {searchFocused && query.trim().length > 0 && (
              <div
                className={`absolute left-0 right-0 top-full mt-2 rounded-2xl border backdrop-blur-xl max-h-64 overflow-y-auto shadow-2xl z-30 p-1.5 space-y-0.5 ${
                  dark ? 'bg-[#0b0c10]/95 border-white/15' : 'bg-white/98 border-black/15'
                }`}
              >
                {filteredWorks.length === 0 ? (
                  <div className="px-3 py-4 text-center text-xs opacity-60">
                    {lang === 'es' ? 'Sin resultados con los filtros actuales.' : 'No matches for active filters.'}
                  </div>
                ) : (
                  filteredWorks.slice(0, 8).map((w) => (
                    <button
                      key={w.id}
                      onMouseDown={() => focusWork(w)}
                      className={`w-full px-3 py-2 rounded-xl flex items-center justify-between text-left transition ${
                        dark ? 'hover:bg-white/10' : 'hover:bg-black/5'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ background: w.hasFull3DStudio ? '#22c55e' : '#ef4444' }}
                        />
                        <WorkTypologyIcon work={w} className="w-3.5 h-3.5 opacity-70 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold truncate">{t(w.title, lang)}</div>
                          <div className="text-[10.5px] opacity-60 truncate">
                            {t(w.city, lang)}, {t(w.country, lang)} · {t(w.architect, lang)}
                          </div>
                        </div>
                      </div>
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-55 shrink-0" />
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="hidden md:flex items-center gap-1 opacity-45 pl-1">
            <Filter className="w-3.5 h-3.5" />
          </div>

          {/* Filter: Era */}
          <select
            value={eraFilter}
            onChange={(e) => setEraFilter(e.target.value as 'ALL' | EraId)}
            className={selectClass}
            aria-label={lang === 'es' ? 'Filtrar por época' : 'Filter by era'}
          >
            <option value="ALL" className={dark ? 'bg-[#0c0d12] text-white' : 'bg-white text-black'}>
              {lang === 'es' ? 'Todas las épocas' : 'All eras'}
            </option>
            {ERAS.map((era) => (
              <option key={era.id} value={era.id} className={dark ? 'bg-[#0c0d12] text-white' : 'bg-white text-black'}>
                {era.code} · {t(era.name, lang)}
              </option>
            ))}
          </select>

          {/* Filter: Typology / Architecture Type */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'ALL' | ArchCategoryId)}
            className={selectClass}
            aria-label={lang === 'es' ? 'Filtrar por tipología' : 'Filter by typology'}
          >
            {(Object.keys(CATEGORY_LABELS) as ('ALL' | ArchCategoryId)[]).map((cat) => (
              <option key={cat} value={cat} className={dark ? 'bg-[#0c0d12] text-white' : 'bg-white text-black'}>
                {CATEGORY_LABELS[cat][lang]}
              </option>
            ))}
          </select>

          {/* Filter: Architect */}
          <select
            value={architectFilter}
            onChange={(e) => setArchitectFilter(e.target.value)}
            className={`${selectClass} max-w-[170px]`}
            aria-label={lang === 'es' ? 'Filtrar por arquitecto' : 'Filter by architect'}
          >
            <option value="ALL" className={dark ? 'bg-[#0c0d12] text-white' : 'bg-white text-black'}>
              {lang === 'es' ? 'Todos los arquitectos' : 'All architects'}
            </option>
            {architectOptions.map((a) => (
              <option key={a} value={a} className={dark ? 'bg-[#0c0d12] text-white' : 'bg-white text-black'}>
                {a}
              </option>
            ))}
          </select>

          {/* Filter: Global Distinctions (Wonders, UNESCO, Pritzker, DOCOMOMO) */}
          <select
            value={distinctionFilter}
            onChange={(e) => {
              const next = e.target.value as DistinctionFilter;
              setDistinctionFilter(next);
              if (next === 'WONDERS' || next === 'WONDERS_MODERN' || next === 'WONDERS_ANCIENT') {
                sceneRef.current?.flyTo(26.0, 22.0, 2.05, 0, 0);
              }
            }}
            className={selectClass}
            aria-label={lang === 'es' ? 'Filtrar por distinción mundial' : 'Filter by world distinction'}
          >
            <option value="ALL" className={dark ? 'bg-[#0c0d12] text-white' : 'bg-white text-black'}>
              {lang === 'es' ? 'Todas las distinciones' : 'All distinctions'}
            </option>
            <option value="WONDERS" className={dark ? 'bg-[#0c0d12] text-white' : 'bg-white text-black'}>
              ★ {lang === 'es' ? 'Todas las Maravillas (14)' : 'All World Wonders (14)'}
            </option>
            <option value="WONDERS_MODERN" className={dark ? 'bg-[#0c0d12] text-white' : 'bg-white text-black'}>
              ★ {lang === 'es' ? 'Maravillas Modernas (7+1)' : 'Modern Wonders (7+1)'}
            </option>
            <option value="WONDERS_ANCIENT" className={dark ? 'bg-[#0c0d12] text-white' : 'bg-white text-black'}>
              ◇ {lang === 'es' ? 'Maravillas Antiguas (7)' : 'Ancient Wonders (7)'}
            </option>
            <option value="UNESCO" className={dark ? 'bg-[#0c0d12] text-white' : 'bg-white text-black'}>
              {lang === 'es' ? 'Patrimonio UNESCO' : 'UNESCO World Heritage'}
            </option>
            <option value="PRITZKER" className={dark ? 'bg-[#0c0d12] text-white' : 'bg-white text-black'}>
              {lang === 'es' ? 'Premio Pritzker' : 'Pritzker Prize'}
            </option>
            <option value="DOCOMOMO" className={dark ? 'bg-[#0c0d12] text-white' : 'bg-white text-black'}>
              DOCOMOMO International
            </option>
          </select>

          {/* Filter: 3D Status Pill (All / Green / Red) */}
          <div
            className={`inline-flex p-0.5 rounded-full border text-[10.5px] ${
              dark ? 'bg-white/[0.04] border-white/12' : 'bg-black/[0.04] border-black/12'
            }`}
          >
            {(
              [
                { id: 'ALL', es: `Todas (${filteredWorks.length})`, en: `All (${filteredWorks.length})`, dot: null },
                { id: 'READY', es: '3D 360°', en: '3D 360°', dot: '#22c55e' },
                { id: 'PENDING', es: 'Pendiente', en: 'Pending', dot: '#ef4444' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                onClick={() => setStatusFilter(opt.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-medium transition ${
                  statusFilter === opt.id
                    ? dark
                      ? 'bg-white text-black font-semibold'
                      : 'bg-black text-white font-semibold'
                    : 'opacity-70 hover:opacity-100'
                }`}
              >
                {opt.dot && <span className="w-2 h-2 rounded-full" style={{ background: opt.dot }} />}
                <span>{opt[lang]}</span>
              </button>
            ))}
          </div>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className={`px-2.5 py-1 rounded-full text-[10.5px] font-medium border transition ${
                dark
                  ? 'border-white/15 text-zinc-300 hover:bg-white/10'
                  : 'border-black/15 text-zinc-700 hover:bg-black/5'
              }`}
            >
              {lang === 'es' ? 'Limpiar' : 'Clear'}
            </button>
          )}
        </div>
      </div>

      {/* ─────────────── BOTTOM-LEFT: ZOOM TIER + GREEN/RED LEGEND HUD ─────────────── */}
      <div
        className={`absolute left-4 bottom-4 z-20 max-w-sm rounded-2xl border backdrop-blur-xl px-4 py-3 space-y-2 pointer-events-none ${
          dark ? 'bg-black/85 border-white/15 text-zinc-100 shadow-xl' : 'bg-white/95 border-black/12 text-zinc-900 shadow-lg'
        }`}
      >
        <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.18em] opacity-65">
          <Globe2 className="w-3.5 h-3.5" />
          <span>{TIER_LABELS[zoomTier][lang]}</span>
        </div>
        <p className="text-[11px] opacity-80 leading-snug">
          {lang === 'es' ? TIER_LABELS[zoomTier].hintEs : TIER_LABELS[zoomTier].hintEn}
        </p>
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 pt-1.5 border-t border-current/10 text-[10.5px]">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-[#22c55e] shadow-[0_0_8px_rgba(34,197,94,0.65)]" />
            <span>
              {lang === 'es' ? `3D 360° (${readyTotal})` : `3D 360° (${readyTotal})`}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ef4444] shadow-[0_0_8px_rgba(239,68,68,0.55)]" />
            <span>
              {lang === 'es' ? `Pendiente (${pendingTotal})` : `Planned (${pendingTotal})`}
            </span>
          </span>
          {modernWondersCount > 0 && (
            <span className="inline-flex items-center gap-1.5 font-medium" style={{ color: dark ? '#E8CC6E' : '#85600B' }}>
              <ModernWonderIcon className="w-3 h-3" />
              <span>{lang === 'es' ? `Maravillas Modernas (${modernWondersCount})` : `Modern Wonders (${modernWondersCount})`}</span>
            </span>
          )}
          {ancientWondersCount > 0 && (
            <span className="inline-flex items-center gap-1.5 font-medium" style={{ color: dark ? '#DDD6FE' : '#5B21B6' }}>
              <AncientWonderIcon className="w-3 h-3" />
              <span>{lang === 'es' ? `Maravillas Antiguas (${ancientWondersCount})` : `Ancient Wonders (${ancientWondersCount})`}</span>
            </span>
          )}
        </div>
      </div>

      {/* BOTTOM-RIGHT: GHOST FOOTPRINT + ESRI BASEMAP + QUICK REGION + 3D TILT & ZOOM CONTROLS */}
      <div className="absolute bottom-4 right-4 z-20 flex flex-col items-end gap-2">
        {/* Ancient Wonders Non-Destructive Ghost Shadow Overlay Switcher */}
        {showGhostControls && (
          <div
            className={`inline-flex items-center gap-0.5 p-1 rounded-full border border-dashed backdrop-blur-xl text-[10.5px] ${
              dark
                ? 'bg-[#120F1D]/90 border-[#C4B5FD]/50 text-[#E9D5FF] shadow-[0_8px_28px_rgba(124,58,237,0.28)]'
                : 'bg-white/96 border-[#7C3AED]/45 text-[#4C1D95] shadow-md'
            }`}
          >
            <AncientWonderIcon className="w-3.5 h-3.5 ml-2 mr-1 opacity-85" />
            <span className="hidden md:inline font-mono text-[9.5px] uppercase tracking-wider opacity-75 mr-1">
              {lang === 'es' ? 'Huella' : 'Shadow'}
            </span>
            {(
              [
                { id: '3d', es: 'Silueta 3D', en: '3D Shadow' },
                { id: '2d', es: 'Planta 2D', en: '2D Plan' },
                { id: 'off', es: 'Ocultar', en: 'Hide' },
              ] as { id: GhostOverlayMode; es: string; en: string }[]
            ).map((m) => (
              <button
                key={m.id}
                onClick={() => setGhostMode(m.id)}
                className={`px-2.5 py-1 rounded-full font-medium transition ${
                  ghostMode === m.id
                    ? 'bg-[#C4B5FD] text-[#140E24] font-semibold'
                    : 'opacity-75 hover:opacity-100'
                }`}
              >
                {m[lang]}
              </button>
            ))}
          </div>
        )}

        {/* ESRI Basemap Mode Switcher */}
        <div
          className={`inline-flex items-center gap-0.5 p-1 rounded-full border backdrop-blur-xl text-[10.5px] ${
            dark ? 'bg-black/85 border-white/15 text-zinc-200' : 'bg-white/95 border-black/12 text-zinc-800 shadow-md'
          }`}
        >
          <Satellite className="w-3.5 h-3.5 ml-2 mr-1 opacity-60" />
          {(
            [
              { id: 'hybrid', es: 'ESRI Híbrido', en: 'ESRI Hybrid' },
              { id: 'satellite', es: 'Satélite', en: 'Satellite' },
              { id: 'canvas', es: 'Mapa', en: 'Map' },
            ] as { id: GlobeBasemapStyle; es: string; en: string }[]
          ).map((b) => (
            <button
              key={b.id}
              onClick={() => setBasemap(b.id)}
              className={`px-2.5 py-1 rounded-full font-medium transition ${
                basemap === b.id
                  ? dark
                    ? 'bg-white text-black font-semibold'
                    : 'bg-black text-white font-semibold'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              {b[lang]}
            </button>
          ))}
        </div>

        {/* Quick Region Jump Chips */}
        <div
          className={`hidden sm:inline-flex items-center p-1 rounded-full border backdrop-blur-xl text-[10.5px] ${
            dark ? 'bg-black/85 border-white/15 text-zinc-200' : 'bg-white/95 border-black/12 text-zinc-800 shadow-md'
          }`}
        >
          {[
            { label: lang === 'es' ? 'Europa' : 'Europe', lat: 46.8, lng: 10.5, z: 4.85, p: 8 },
            { label: lang === 'es' ? 'Roma' : 'Rome', lat: 41.894, lng: 12.482, z: 13.8, p: 42 },
            { label: lang === 'es' ? 'N. África' : 'N. Africa', lat: 34.8, lng: 6.2, z: 4.65, p: 10 },
            { label: lang === 'es' ? 'Atenas' : 'Athens', lat: 37.9718, lng: 23.7266, z: 16.5, p: 45 },
            { label: lang === 'es' ? 'América' : 'Americas', lat: 24.0, lng: -80.0, z: 2.75, p: 0 },
            { label: lang === 'es' ? 'Asia' : 'Asia', lat: 34.5, lng: 112.0, z: 3.35, p: 0 },
            { label: lang === 'es' ? 'Oceanía' : 'Oceania', lat: -33.8568, lng: 151.2153, z: 15.8, p: 45 },
          ].map((r) => (
            <button
              key={r.label}
              onClick={() => sceneRef.current?.flyTo(r.lat, r.lng, r.z, r.p, 0)}
              className={`px-2.5 py-1 rounded-full font-medium transition ${
                dark ? 'hover:bg-white/12 text-zinc-300 hover:text-white' : 'hover:bg-black/8 text-zinc-700 hover:text-black'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        {/* Zoom + / - / 3D Pitch / Reset */}
        <div
          className={`inline-flex items-center gap-1 p-1 rounded-full border backdrop-blur-xl ${
            dark ? 'bg-black/85 border-white/15 text-zinc-200' : 'bg-white/95 border-black/12 text-zinc-800 shadow-md'
          }`}
        >
          <button
            onClick={() => sceneRef.current?.zoomBy(1.35)}
            className="p-2 rounded-full hover:bg-current/10 transition"
            title={lang === 'es' ? 'Acercar' : 'Zoom in'}
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => sceneRef.current?.zoomBy(-1.35)}
            className="p-2 rounded-full hover:bg-current/10 transition"
            title={lang === 'es' ? 'Alejar' : 'Zoom out'}
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => sceneRef.current?.togglePitch()}
            className="px-2.5 py-1.5 rounded-full hover:bg-current/10 transition text-[10.5px] font-mono font-semibold inline-flex items-center gap-1"
            title={lang === 'es' ? 'Alternar inclinación 3D' : 'Toggle 3D tilt'}
          >
            <Compass className="w-3 h-3" />
            <span>3D</span>
          </button>
          <button
            onClick={() => {
              setSelectedWork(null);
              sceneRef.current?.resetGlobalView();
            }}
            className="p-2 rounded-full hover:bg-current/10 transition"
            title={lang === 'es' ? 'Vista global' : 'Global view'}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      </div>

      {/* ─────────────── RIGHT SLIDE-OVER ARCHITECTURAL MONOGRAPH DRAWER ─────────────── */}
      {selectedWork && (
        <aside
          className={`relative z-40 w-full sm:w-[420px] xl:w-[456px] shrink-0 border-l overflow-y-auto p-6 space-y-5 shadow-2xl ${
            dark ? 'bg-[#0A0A0E]/96 border-white/12 text-[#F5F5F7]' : 'bg-white border-black/12 text-[#09090B]'
          }`}
        >
          {/* Drawer Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wide"
                  style={{
                    background: selectedWork.hasFull3DStudio ? 'rgba(34,197,94,0.16)' : 'rgba(239,68,68,0.16)',
                    color: selectedWork.hasFull3DStudio ? '#22c55e' : '#ef4444',
                    border: `1px solid ${selectedWork.hasFull3DStudio ? 'rgba(34,197,94,0.35)' : 'rgba(239,68,68,0.35)'}`,
                  }}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ background: selectedWork.hasFull3DStudio ? '#22c55e' : '#ef4444' }}
                  />
                  {selectedWork.hasFull3DStudio
                    ? lang === 'es'
                      ? 'Estudio 3D 360° Activo'
                      : 'Full 3D 360° Studio Active'
                    : lang === 'es'
                      ? '3D Realista Pendiente'
                      : 'Photorealistic 3D Planned'}
                </span>
                <span className="text-[10px] font-mono uppercase opacity-55">
                  #{selectedWork.numberCode}
                </span>
              </div>
              <h2 className="text-xl font-semibold tracking-tight leading-snug">
                {t(selectedWork.title, lang)}
              </h2>
              <p className="text-xs opacity-70">{t(selectedWork.architect, lang)}</p>
            </div>
            <button
              onClick={() => setSelectedWork(null)}
              className="p-1.5 rounded-full hover:bg-current/10 transition shrink-0"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Monument Hero Photograph */}
          <div className="relative rounded-2xl overflow-hidden aspect-[16/10] bg-zinc-900 border border-current/10">
            <img
              src={selectedWork.image}
              alt={t(selectedWork.title, lang)}
              className="w-full h-full object-cover"
            />
            {selectedIsVanishedWonder && (
              <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/80 backdrop-blur-md border border-dashed border-[#C4B5FD]/55 text-[10px] font-mono text-[#E9D5FF]">
                <AncientWonderIcon className="w-3 h-3" />
                <span>{lang === 'es' ? 'Reconstrucción Histórica' : 'Historical Reconstruction'}</span>
              </span>
            )}
          </div>

          {/* Non-Destructive Ghost Shadow Footprint Control for Vanished Ancient Wonders */}
          {selectedIsVanishedWonder && (
            <div
              className={`rounded-2xl border border-dashed p-3.5 space-y-2.5 ${
                dark
                  ? 'bg-[#131021]/85 border-[#C4B5FD]/40 text-[#EDE9FE]'
                  : 'bg-[#F5F3FF] border-[#7C3AED]/40 text-[#3B0764]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.16em]">
                  <AncientWonderIcon className="w-3.5 h-3.5" />
                  <span>
                    {lang === 'es' ? 'Huella sobre Mapa ESRI' : 'ESRI Map Ghost Footprint'}
                  </span>
                </span>
                <span className="text-[10px] font-mono opacity-65">1:1 GPS</span>
              </div>
              <p className="text-[11px] leading-snug opacity-80">
                {lang === 'es'
                  ? 'Proyección traslúcida a escala exacta sobre la fotografía satelital real (sin alterar la cartografía base).'
                  : 'Translucent exact-scale projection over live satellite imagery without altering the real map.'}
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: '3d', es: 'Silueta 3D', en: '3D Shadow' },
                    { id: '2d', es: 'Planta 2D', en: '2D Plan' },
                    { id: 'off', es: 'Ocultar', en: 'Hide' },
                  ] as { id: GhostOverlayMode; es: string; en: string }[]
                ).map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setGhostMode(m.id)}
                    className={`py-1.5 px-2 rounded-xl text-[11px] font-semibold transition border ${
                      ghostMode === m.id
                        ? 'bg-[#C4B5FD] text-[#140E24] border-[#DDD6FE]'
                        : dark
                          ? 'bg-white/[0.04] border-white/12 text-zinc-200 hover:bg-white/10'
                          : 'bg-white border-black/10 text-zinc-800 hover:bg-black/5'
                    }`}
                  >
                    {m[lang]}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Primary 3D Action + Codex Link */}
          <div className="space-y-2">
            {selectedWork.hasInteractive3D ? (
              <button
                onClick={() => onOpenWork3D(selectedWork.id)}
                className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-semibold transition ${
                  dark ? 'bg-white text-black hover:bg-zinc-200' : 'bg-black text-white hover:bg-zinc-800'
                }`}
              >
                <Box className="w-4 h-4" />
                <span>
                  {selectedWork.hasFull3DStudio
                    ? lang === 'es'
                      ? 'Abrir Estudio 3D 360° Completo'
                      : 'Open Full 3D 360° Studio'
                    : lang === 'es'
                      ? 'Explorar Maqueta 3D Preliminar'
                      : 'Explore Preliminary 3D Model'}
                </span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            ) : (
              <div
                className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-medium border border-dashed opacity-75 ${
                  dark ? 'bg-white/[0.03] border-white/20 text-zinc-300' : 'bg-black/[0.03] border-black/20 text-zinc-700'
                }`}
              >
                <Box className="w-4 h-4 opacity-70" />
                <span>
                  {lang === 'es'
                    ? 'Modelo 3D 360° realista en preparación'
                    : 'Photorealistic 3D 360° model in preparation'}
                </span>
              </div>
            )}

            {matchingCodexAuthor && (
              <button
                onClick={() => onOpenCodex(matchingCodexAuthor.id)}
                className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-medium border transition ${
                  dark
                    ? 'bg-white/[0.04] hover:bg-white/[0.1] border-white/15 text-zinc-200'
                    : 'bg-black/[0.04] hover:bg-black/[0.08] border-black/15 text-zinc-800'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>
                  {lang === 'es'
                    ? `Ver a ${matchingCodexAuthor.name} en el Códex`
                    : `View ${matchingCodexAuthor.name} in Codex`}
                </span>
              </button>
            )}
          </div>

          {/* Global Distinctions & World Heritage Panel */}
          <DistinctionPanel work={selectedWork} lang={lang} dark={dark} />

          {/* Architectural Specs Grid */}
          <div
            className={`rounded-2xl border p-4 space-y-2.5 text-xs ${
              dark ? 'bg-white/[0.03] border-white/10' : 'bg-black/[0.025] border-black/10'
            }`}
          >
            <div className="flex items-start gap-2.5">
              <Calendar className="w-3.5 h-3.5 mt-0.5 opacity-60 shrink-0" />
              <div>
                <span className="opacity-50 block text-[10px] font-mono uppercase">
                  {lang === 'es' ? 'Cronología' : 'Chronology'}
                </span>
                <span className="font-medium">{t(selectedWork.dateLabel, lang)}</span>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-3.5 h-3.5 mt-0.5 opacity-60 shrink-0" />
              <div>
                <span className="opacity-50 block text-[10px] font-mono uppercase">
                  {lang === 'es' ? 'Ubicación exacta' : 'Exact location'}
                </span>
                <span className="font-medium">
                  {t(selectedWork.city, lang)}, {t(selectedWork.country, lang)}
                </span>
                <span className="block font-mono text-[10px] opacity-55">{selectedWork.coordinates}</span>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <WorkTypologyIcon work={selectedWork} className="w-4 h-4 mt-0.5 opacity-80 shrink-0" />
              <div>
                <span className="opacity-50 block text-[10px] font-mono uppercase">
                  {lang === 'es' ? 'Tipología y Dimensiones' : 'Typology & Dimensions'}
                </span>
                <span className="font-medium block">{t(selectedWork.typology, lang)}</span>
                <span className="opacity-80">{t(selectedWork.dimensions, lang)}</span>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Layers className="w-3.5 h-3.5 mt-0.5 opacity-60 shrink-0" />
              <div>
                <span className="opacity-50 block text-[10px] font-mono uppercase">
                  {lang === 'es' ? 'Materialidad' : 'Materials'}
                </span>
                <span className="font-medium">{t(selectedWork.materials, lang)}</span>
              </div>
            </div>
          </div>

          {/* History & Structural Highlights */}
          <div className="space-y-2">
            <h3 className="text-[10.5px] font-mono uppercase tracking-[0.18em] opacity-55">
              {lang === 'es' ? 'Historia y Claves Arquitectónicas' : 'History & Architectural Keys'}
            </h3>
            <p className={`text-xs leading-relaxed ${dark ? 'text-zinc-300' : 'text-zinc-700'}`}>
              {t(selectedWork.summary, lang)}
            </p>
            <ul className="space-y-1.5 pt-1">
              {selectedWork.highlights.map((h, i) => (
                <li key={i} className="text-xs flex items-start gap-2 opacity-85">
                  <span className="mt-1.5 w-1 h-1 rounded-full bg-current shrink-0" />
                  <span>{t(h, lang)}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Unified HARQ CAD Architectural Floor Plan */}
          <ArchitecturalPlanCard work={selectedWork} lang={lang} dark={dark} />

          {/* Reserved Media Module: Future Voice Narration & Architectural Video Clip */}
          <div
            className={`rounded-2xl border border-dashed p-4 space-y-2.5 ${
              dark ? 'bg-white/[0.02] border-white/15' : 'bg-black/[0.02] border-black/15'
            }`}
          >
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.16em] opacity-60">
              <span>{lang === 'es' ? 'Cápsula Audiovisual' : 'Audiovisual Capsule'}</span>
              <span>{lang === 'es' ? 'Próximamente' : 'Coming Soon'}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div
                className={`rounded-xl px-3 py-2.5 border flex items-center gap-2 text-[11px] opacity-65 ${
                  dark ? 'bg-black/40 border-white/10' : 'bg-white border-black/10'
                }`}
              >
                <Mic className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{lang === 'es' ? 'Narración de voz' : 'Voice narration'}</span>
              </div>
              <div
                className={`rounded-xl px-3 py-2.5 border flex items-center gap-2 text-[11px] opacity-65 ${
                  dark ? 'bg-black/40 border-white/10' : 'bg-white border-black/10'
                }`}
              >
                <Film className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{lang === 'es' ? 'Clip documental' : 'Documentary clip'}</span>
              </div>
            </div>
          </div>
        </aside>
      )}
    </div>
  );
};
