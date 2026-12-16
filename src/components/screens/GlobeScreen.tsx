import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Box,
  Calendar,
  Compass,
  Crosshair,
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
import { getWorkAuthor } from '@/data/codexAuthors';
import { CityLink, WorkPhotos, WorkSources } from '@/components/ui/WorkMedia';
import { GlobeBasemapStyle, GlobeMarkerMode, GlobeScene, GlobeZoomTier } from '@/three/GlobeScene';
import { GhostOverlayMode, VANISHED_WONDER_IDS } from '@/data/ancientFootprints';
import {
  ContemporaryPower,
  HistoricalCityMarker,
  HistoricalLayerVisibility,
  ROMAN_HISTORICAL_EPOCHS,
} from '@/data/historicalWorld';
import {
  AncientWonderIcon,
  DistinctionPanel,
  ModernWonderIcon,
} from '@/components/ui/DistinctionBadges';
import { ArchitecturalPlanCard } from '@/components/ui/ArchitecturalPlanCard';
import { WorkTypologyIcon } from '@/components/ui/WorkIcons';
import {
  DocumentaryChronologyDock,
  DocumentaryTelemetryHUD,
  HistoricalDetailDrawer,
  TimeTravelHeaderBar,
  TimeTravelPetPalette,
} from '@/components/ui/TimeTravelOverlay';
import { isRtlLanguage, L, t, UI_TEXT } from '@/data/translations';
import { ambientAudio } from '@/utils/ambientAudio';
import { GeoPanel } from '@/components/ui/GeoPanel';
import { geographicLabel, type Location } from '@/geo/coordinates';

export interface GlobeLaunchIntent {
  mode: 'atlas' | 'historical-explore' | 'historical-documentary';
  epochId?: string;
  work?: WorkItem;
  nonce: number;
}

interface GlobeScreenProps {
  settings: AppSettings;
  onCity: (work: WorkItem) => void;
  launchIntent?: GlobeLaunchIntent | null;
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

const TIER_LABELS: Record<GlobeZoomTier, { es: string; en: string; fr: string; pt: string; de: string; ar: string; zh: string; hintEs: string; hintEn: string }> = {
  global: {
    es: 'Escala Global · Países',
    en: 'Global Scale · Countries',
    fr: 'Échelle Globale · Pays',
    pt: 'Escala Global · Países',
    de: 'Globale Ebene · Länder',
    ar: 'المقياس العالمي · الدول',
    zh: '全球尺度 · 国家聚合',
    hintEs: 'Haz zoom o clic sobre un país para desplegar sus ciudades',
    hintEn: 'Zoom in or click any country to expand its cities',
  },
  country: {
    es: 'Escala Regional · Ciudades',
    en: 'Regional Scale · Cities',
    fr: 'Échelle Régionale · Cités',
    pt: 'Escala Regional · Cidades',
    de: 'Regionale Ebene · Städte',
    ar: 'المقياس الإقليمي · المدن',
    zh: '区域尺度 · 城市群落',
    hintEs: 'Haz clic en una ciudad para ver la posición exacta de cada obra',
    hintEn: 'Click any city cluster to inspect exact monument locations',
  },
  city: {
    es: 'Escala Urbana · Posición Exacta',
    en: 'City Scale · Exact Locations',
    fr: 'Échelle Urbaine · Position Exacte',
    pt: 'Escala Urbana · Posição Exata',
    de: 'Stadtebene · Exakte Lage',
    ar: 'المقياس الحضري · الموقع الدقيق',
    zh: '城市尺度 · 精确坐标',
    hintEs: 'Haz clic sobre cualquier marcador para abrir su ficha arquitectónica',
    hintEn: 'Click any marker to open its architectural monograph',
  },
};

export const GlobeScreen: React.FC<GlobeScreenProps> = ({
  settings,
  launchIntent,
  onCity,
  onOpenWork3D,
  onOpenCodex,
}) => {
  const { lang, theme } = settings;
  const dark = theme === 'dark';
  const rtl = isRtlLanguage(lang);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<GlobeScene | null>(null);

  // Modern Atlas State
  const [query, setQuery] = useState('');
  const [eraFilter, setEraFilter] = useState<'ALL' | EraId>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | ArchCategoryId>('ALL');
  const [architectFilter, setArchitectFilter] = useState<string>('ALL');
  const [distinctionFilter, setDistinctionFilter] = useState<DistinctionFilter>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'READY' | 'PENDING'>('ALL');
  const [searchFocused, setSearchFocused] = useState(false);
  const [zoomTier, setZoomTier] = useState<GlobeZoomTier>('global');
  const [basemap, setBasemap] = useState<GlobeBasemapStyle>('hybrid');
  const [markerMode, setMarkerMode] = useState<GlobeMarkerMode>('cutouts');
  const [ghostMode, setGhostMode] = useState<GhostOverlayMode>('3d');
  const [selectedWork, setSelectedWork] = useState<WorkItem | null>(null);
  const [reference, setReference] = useState<Location>();
  const [spacing, setSpacing] = useState(0);
  const inspecting = !!reference;
  const referenceLabel = L(lang, { es: 'Coordenadas', en: 'Coordinates', fr: 'Coordonnées', pt: 'Coordenadas', de: 'Koordinaten', ar: 'الإحداثيات', zh: '坐标' });

  function openReference() {
    const point = sceneRef.current?.centrePoint();
    if (!point) return;
    setReference(selectedWork
      ? { point: { lat: selectedWork.lat, lng: selectedWork.lng }, work: selectedWork, source: 'catalog' }
      : { point, source: 'centre' });
    setSpacing(0);
  }

  // Time-Travel & 3D Documentary Expansion Simulation State
  const [historicalMode, setHistoricalMode] = useState(false);
  const [docMode, setDocMode] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [epochIndex, setEpochIndex] = useState(5); // Default 117 AD Trajan peak when exploring
  const [segmentProgress, setSegmentProgress] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [guidedCamera, setGuidedCamera] = useState(true);
  const [histLayers, setHistLayers] = useState<HistoricalLayerVisibility>({
    provinces: true,
    contemporaries: true,
    cities: true,
    routes: true,
  });
  const [selectedPower, setSelectedPower] = useState<ContemporaryPower | null>(null);
  const [selectedCity, setSelectedCity] = useState<HistoricalCityMarker | null>(null);

  const currentEpoch = ROMAN_HISTORICAL_EPOCHS[epochIndex] ?? ROMAN_HISTORICAL_EPOCHS[5];
  const nextEpoch = ROMAN_HISTORICAL_EPOCHS[Math.min(ROMAN_HISTORICAL_EPOCHS.length - 1, epochIndex + 1)];

  // Smooth ticking historical year & area during Documentary playback
  const displayYear = useMemo(() => {
    if (!docMode || epochIndex >= ROMAN_HISTORICAL_EPOCHS.length - 1) return currentEpoch.year;
    return Math.round(currentEpoch.year + (nextEpoch.year - currentEpoch.year) * segmentProgress);
  }, [docMode, epochIndex, currentEpoch.year, nextEpoch.year, segmentProgress]);

  const interpolatedAreaSqKm = useMemo(() => {
    if (!docMode || epochIndex >= ROMAN_HISTORICAL_EPOCHS.length - 1) return currentEpoch.areaSqKmNumeric;
    const blend = Math.max(0, (segmentProgress - 0.55) / 0.45);
    return currentEpoch.areaSqKmNumeric + (nextEpoch.areaSqKmNumeric - currentEpoch.areaSqKmNumeric) * blend;
  }, [docMode, epochIndex, currentEpoch.areaSqKmNumeric, nextEpoch.areaSqKmNumeric, segmentProgress]);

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

  // Mount MapLibre 3D Globe
  useEffect(() => {
    if (!mountRef.current) return;
    const instance = new GlobeScene(mountRef.current, {
      theme: settings.theme,
      lang: settings.lang,
      works: filteredWorks,
      basemap,
      markerMode,
      onCoordinate: (point, work) => setReference({ point, work, source: work ? 'catalog' : 'map' }),
      onSelectWork: (work) => {
        setSelectedWork(work);
        ambientAudio.playSubtleClick();
      },
      onTierChange: (tier) => setZoomTier(tier),
      onSelectHistoricalPower: (power) => {
        setSelectedCity(null);
        setSelectedPower(power);
        ambientAudio.playSubtleClick();
      },
      onSelectHistoricalCity: (city) => {
        setSelectedPower(null);
        setSelectedCity(city);
        ambientAudio.playSubtleClick();
      },
    });
    sceneRef.current = instance;
    return () => {
      instance.dispose();
      sceneRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Apply external launch intent (from Obras -> I.2 Roma Documentary / Time Travel launcher!)
  useEffect(() => {
    if (!launchIntent) return;
    if (launchIntent.mode === 'atlas' && launchIntent.work) {
      focusWork(launchIntent.work);
    } else if (launchIntent.mode === 'historical-documentary') {
      const targetIdx = launchIntent.epochId
        ? Math.max(0, ROMAN_HISTORICAL_EPOCHS.findIndex((e) => e.id === launchIntent.epochId))
        : 0;
      setSelectedWork(null);
      setSelectedPower(null);
      setSelectedCity(null);
      setHistoricalMode(true);
      setDocMode(true);
      setEpochIndex(targetIdx);
      setSegmentProgress(0);
      setIsPlaying(true);
      setGuidedCamera(true);
      const ep = ROMAN_HISTORICAL_EPOCHS[targetIdx];
      sceneRef.current?.setHistoricalMode(true, ep, histLayers, ep.year, true, 0.05);
    } else if (launchIntent.mode === 'historical-explore') {
      const targetIdx = launchIntent.epochId
        ? Math.max(0, ROMAN_HISTORICAL_EPOCHS.findIndex((e) => e.id === launchIntent.epochId))
        : 5;
      setSelectedWork(null);
      setSelectedPower(null);
      setSelectedCity(null);
      setHistoricalMode(true);
      setDocMode(false);
      setIsPlaying(false);
      setEpochIndex(targetIdx);
      setSegmentProgress(0);
      const ep = ROMAN_HISTORICAL_EPOCHS[targetIdx];
      sceneRef.current?.setHistoricalMode(true, ep, histLayers, ep.year, false, 1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [launchIntent?.nonce]);

  // Sync works, theme, lang, basemap, ghost mode
  useEffect(() => {
    sceneRef.current?.setWorks(inspecting ? WORKS : filteredWorks);
    sceneRef.current?.resize();
  }, [filteredWorks, inspecting]);

  useEffect(() => {
    sceneRef.current?.setReference(reference?.point, spacing);
  }, [reference, spacing]);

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
    const id = window.setTimeout(() => sceneRef.current?.resize(), 60);
    return () => window.clearTimeout(id);
  }, [selectedPower, selectedCity, historicalMode]);

  useEffect(() => {
    sceneRef.current?.setBasemap(basemap);
  }, [basemap]);

  useEffect(() => {
    sceneRef.current?.setMarkerMode(markerMode);
  }, [markerMode]);

  useEffect(() => {
    sceneRef.current?.setGhostMode(ghostMode);
  }, [ghostMode]);

  // Sync Historical Epoch changes to GlobeScene
  useEffect(() => {
    if (!historicalMode) return;
    const ep = ROMAN_HISTORICAL_EPOCHS[epochIndex];
    // Refresh selectedPower if it still exists in the new epoch
    setSelectedPower((prev) => (prev ? ep.contemporaries.find((p) => p.id === prev.id) ?? null : null));
    sceneRef.current?.updateHistoricalEpoch(
      ep,
      histLayers,
      ep.year,
      docMode,
      docMode ? Math.max(0.06, Math.min(1, segmentProgress / 0.78)) : 1,
      true,
      docMode && guidedCamera,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [historicalMode, epochIndex, docMode]);

  useEffect(() => {
    if (!historicalMode) return;
    sceneRef.current?.setHistoricalLayers(histLayers);
  }, [historicalMode, histLayers]);

  // 60 FPS Documentary Expansion Simulation Loop (509 BC -> 476 AD)
  useEffect(() => {
    if (!historicalMode || !docMode || !isPlaying) return;

    let rafId = 0;
    let lastTs = performance.now();
    const chapterDurationMs = 6200 / playbackSpeed;

    const tick = (now: number) => {
      const dt = Math.min(80, now - lastTs);
      lastTs = now;

      setSegmentProgress((prev) => {
        const next = prev + dt / chapterDurationMs;
        if (next >= 1) {
          if (epochIndex < ROMAN_HISTORICAL_EPOCHS.length - 1) {
            setEpochIndex((idx) => Math.min(ROMAN_HISTORICAL_EPOCHS.length - 1, idx + 1));
            return 0;
          } else {
            setIsPlaying(false);
            return 1;
          }
        }
        return next;
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [historicalMode, docMode, isPlaying, playbackSpeed, epochIndex]);

  // Push smooth 60fps campaign vector progress & spearhead pulse into WebGL MapLibre source
  useEffect(() => {
    if (!historicalMode) return;
    const campaignP = docMode ? Math.min(1, Math.max(0.04, segmentProgress / 0.78)) : 1;
    sceneRef.current?.updateHistoricalCampaignFrame(currentEpoch, campaignP, displayYear, docMode);
  }, [historicalMode, docMode, currentEpoch, segmentProgress, displayYear]);

  // Time-Travel Actions
  const enterHistoricalExplore = (idx = 5) => {
    const ep = ROMAN_HISTORICAL_EPOCHS[idx];
    setSelectedWork(null);
    setSelectedPower(null);
    setSelectedCity(null);
    setHistoricalMode(true);
    setDocMode(false);
    setIsPlaying(false);
    setEpochIndex(idx);
    setSegmentProgress(0);
    sceneRef.current?.setHistoricalMode(true, ep, histLayers, ep.year, false, 1);
    ambientAudio.playSubtleClick();
  };

  const enterHistoricalDocumentary = (startIdx = 0) => {
    const ep = ROMAN_HISTORICAL_EPOCHS[startIdx];
    setSelectedWork(null);
    setSelectedPower(null);
    setSelectedCity(null);
    setHistoricalMode(true);
    setDocMode(true);
    setEpochIndex(startIdx);
    setSegmentProgress(0);
    setIsPlaying(true);
    setGuidedCamera(true);
    sceneRef.current?.setHistoricalMode(true, ep, histLayers, ep.year, true, 0.05);
    ambientAudio.playSubtleClick();
  };

  const exitHistoricalMode = () => {
    setIsPlaying(false);
    setDocMode(false);
    setHistoricalMode(false);
    setSelectedPower(null);
    setSelectedCity(null);
    sceneRef.current?.setHistoricalMode(false);
    ambientAudio.playSubtleClick();
  };

  const handleTogglePlay = () => {
    if (!docMode) {
      setDocMode(true);
      if (epochIndex === ROMAN_HISTORICAL_EPOCHS.length - 1 && segmentProgress >= 0.99) {
        setEpochIndex(0);
        setSegmentProgress(0);
      }
      setIsPlaying(true);
      return;
    }
    if (!isPlaying && epochIndex === ROMAN_HISTORICAL_EPOCHS.length - 1 && segmentProgress >= 0.99) {
      setEpochIndex(0);
      setSegmentProgress(0);
      setIsPlaying(true);
      return;
    }
    setIsPlaying((v) => !v);
  };

  const handleRestartDoc = () => {
    setDocMode(true);
    setEpochIndex(0);
    setSegmentProgress(0);
    setIsPlaying(true);
    const ep = ROMAN_HISTORICAL_EPOCHS[0];
    sceneRef.current?.updateHistoricalEpoch(ep, histLayers, ep.year, true, 0.05, true, guidedCamera);
  };

  const handleSelectEpoch = (idx: number) => {
    setEpochIndex(idx);
    setSegmentProgress(0);
    if (!docMode) setIsPlaying(false);
  };

  const handleCycleSpeed = () => {
    setPlaybackSpeed((s) => (s === 0.5 ? 1 : s === 1 ? 2 : 0.5));
  };

  const handleInspectCityInModernAtlas = (work: WorkItem) => {
    exitHistoricalMode();
    setTimeout(() => {
      focusWork(work);
    }, 180);
  };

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
    !historicalMode &&
    (selectedIsVanishedWonder ||
      eraFilter === 'maravillas' ||
      distinctionFilter === 'WONDERS' ||
      distinctionFilter === 'WONDERS_ANCIENT');

  const matchingCodexAuthor = selectedWork && getWorkAuthor(selectedWork);

  const linkedCityHarqWork = useMemo(() => {
    if (!selectedCity?.harqWorkId) return null;
    return WORKS.find((w) => w.id === selectedCity.harqWorkId) ?? null;
  }, [selectedCity]);

  const selectClass = `px-3 py-1.5 rounded-full text-[11px] font-medium border outline-none transition cursor-pointer ${
    dark
      ? 'bg-black/80 border-white/15 text-zinc-100 hover:border-white/30'
      : 'bg-white/95 border-black/15 text-zinc-900 hover:border-black/30 shadow-sm'
  }`;

  return (
    <div className="relative flex-1 flex overflow-hidden select-none">
      {/* ─────────────── LEFT PANE: 360° GLOBE CANVAS + FLOATING HUDs ─────────────── */}
      <div className="relative flex-1 min-w-0 h-full overflow-hidden">
        <div ref={mountRef} className="relative w-full h-full overflow-hidden" />

        {historicalMode ? (
          /* ═══════════════ TIME-TRAVEL HISTORICAL WORLD & DOCUMENTARY HUD ═══════════════ */
          <>
            {/* Unified Top Stack: Header Bar + Telemetry HUD (left) + Zoom Controls (right) — ZERO overlap on any width! */}
            <div className="absolute top-3.5 left-4 right-4 z-30 pointer-events-none flex flex-col gap-2.5">
              <TimeTravelHeaderBar
                lang={lang}
                dark={dark}
                docMode={docMode}
                layers={histLayers}
                onExitTimeTravel={exitHistoricalMode}
                onSetDocMode={(nextDoc) => {
                  setDocMode(nextDoc);
                  if (nextDoc) {
                    setIsPlaying(true);
                  } else {
                    setIsPlaying(false);
                  }
                }}
                onToggleLayer={(key) => setHistLayers((prev) => ({ ...prev, [key]: !prev[key] }))}
              />

              <div className="flex items-start justify-between gap-3">
                <DocumentaryTelemetryHUD
                  lang={lang}
                  dark={dark}
                  epoch={currentEpoch}
                  displayYear={displayYear}
                  interpolatedAreaSqKm={interpolatedAreaSqKm}
                  docMode={docMode}
                  isPlaying={isPlaying}
                />

                {/* Compact Zoom & Pitch Controls aligned cleanly on Top-Right */}
                <div className="pointer-events-auto flex flex-col gap-1.5">
                  <div
                    className={`inline-flex flex-col items-center gap-1 p-1 rounded-full border backdrop-blur-xl ${
                      dark
                        ? 'bg-[#0E0A0C]/90 border-[#A62B3E]/40 text-zinc-200'
                        : 'bg-[#FCFBF8]/95 border-[#A62B3E]/30 text-zinc-800 shadow-md'
                    }`}
                  >
                    <button
                      onClick={() => sceneRef.current?.zoomBy(1.1)}
                      className="p-2 rounded-full hover:bg-current/10 transition"
                      title="Zoom +"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => sceneRef.current?.zoomBy(-1.1)}
                      className="p-2 rounded-full hover:bg-current/10 transition"
                      title="Zoom -"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => sceneRef.current?.togglePitch()}
                      className="p-2 rounded-full hover:bg-current/10 transition text-[10px] font-mono font-semibold"
                      title="3D"
                    >
                      <Compass className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => sceneRef.current?.resetGlobalView()}
                      className="p-2 rounded-full hover:bg-current/10 transition"
                      title={t(UI_TEXT.resetView, lang)}
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <DocumentaryChronologyDock
              lang={lang}
              dark={dark}
              epochIndex={epochIndex}
              segmentProgress={segmentProgress}
              docMode={docMode}
              isPlaying={isPlaying}
              speed={playbackSpeed}
              guidedCamera={guidedCamera}
              onSelectEpoch={handleSelectEpoch}
              onTogglePlay={handleTogglePlay}
              onRestart={handleRestartDoc}
              onCycleSpeed={handleCycleSpeed}
              onToggleGuidedCamera={() => setGuidedCamera((g) => !g)}
            />
          </>
        ) : reference ? (
          <div className="geo-map-tools">
            <button type="button" onClick={() => sceneRef.current?.zoomBy(1)} aria-label="Zoom +"><Plus size={16}/></button>
            <button type="button" onClick={() => sceneRef.current?.zoomBy(-1)} aria-label="Zoom −"><Minus size={16}/></button>
            <button type="button" onClick={() => sceneRef.current?.togglePitch()}>2D / 3D</button>
            <button type="button" onClick={() => sceneRef.current?.resetGlobalView()} title={t(UI_TEXT.resetView, lang)}><Globe2 size={16}/></button>
          </div>
        ) : (
          /* ═══════════════ NORMAL 360° ATLAS ACTUAL HUD + TIME-TRAVEL PET PALETTE ═══════════════ */
          <>
            {/* TOP FLOATING SEARCH & FILTER COMMAND BAR */}
            <div className="absolute top-3.5 left-4 right-4 z-30 pointer-events-none flex flex-col gap-2">
              <div
                className={`pointer-events-auto mx-auto w-full max-w-6xl rounded-2xl border backdrop-blur-xl px-3.5 py-2.5 flex flex-wrap items-center gap-2 ${
                  dark
                    ? 'bg-black/80 border-white/15 text-zinc-100 shadow-[0_12px_40px_rgba(0,0,0,0.45)]'
                    : 'bg-white/95 border-black/12 text-zinc-900 shadow-lg'
                }`}
              >
                {/* Search Input */}
                <div className="relative flex-1 min-w-[210px]">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
                  <input
                    type="text"
                    value={query}
                    onFocus={() => setSearchFocused(true)}
                    onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t(UI_TEXT.searchPlaceholder, lang)}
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

                  {searchFocused && query.trim().length > 0 && (
                    <div
                      className={`absolute left-0 right-0 top-full mt-2 rounded-2xl border backdrop-blur-xl max-h-64 overflow-y-auto shadow-2xl z-30 p-1.5 space-y-0.5 ${
                        dark ? 'bg-[#0b0c10]/95 border-white/15' : 'bg-white/98 border-black/15'
                      }`}
                    >
                      {filteredWorks.length === 0 ? (
                        <div className="px-3 py-4 text-center text-xs opacity-60">
                          {L(lang, { es: 'Sin resultados con los filtros actuales.', en: 'No matches for active filters.', fr: 'Aucun résultat.', pt: 'Sem resultados.', de: 'Keine Treffer.', ar: 'لا توجد نتائج مطابقة.', zh: '未找到匹配项。' })}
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
                >
                  <option value="ALL" className={dark ? 'bg-[#0c0d12] text-white' : 'bg-white text-black'}>
                    {L(lang, { es: 'Todas las épocas', en: 'All eras', fr: 'Toutes les époques', pt: 'Todas as épocas', de: 'Alle Epochen', ar: 'جميع العصور', zh: '全部历史时期' })}
                  </option>
                  {ERAS.map((era) => (
                    <option key={era.id} value={era.id} className={dark ? 'bg-[#0c0d12] text-white' : 'bg-white text-black'}>
                      {era.code} · {t(era.name, lang)}
                    </option>
                  ))}
                </select>

                {/* Filter: Typology */}
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value as 'ALL' | ArchCategoryId)}
                  className={selectClass}
                >
                  {(Object.keys(CATEGORY_LABELS) as ('ALL' | ArchCategoryId)[]).map((cat) => (
                    <option key={cat} value={cat} className={dark ? 'bg-[#0c0d12] text-white' : 'bg-white text-black'}>
                      {t(CATEGORY_LABELS[cat], lang)}
                    </option>
                  ))}
                </select>

                {/* Filter: Architect */}
                <select
                  value={architectFilter}
                  onChange={(e) => setArchitectFilter(e.target.value)}
                  className={`${selectClass} max-w-[165px]`}
                >
                  <option value="ALL" className={dark ? 'bg-[#0c0d12] text-white' : 'bg-white text-black'}>
                    {L(lang, { es: 'Todos los arquitectos', en: 'All architects', fr: 'Tous les architectes', pt: 'Todos os arquitetos', de: 'Alle Architekten', ar: 'جميع المعماريين', zh: '全部建筑师' })}
                  </option>
                  {architectOptions.map((a) => (
                    <option key={a} value={a} className={dark ? 'bg-[#0c0d12] text-white' : 'bg-white text-black'}>
                      {a}
                    </option>
                  ))}
                </select>

                {/* Filter: Distinctions */}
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
                >
                  <option value="ALL" className={dark ? 'bg-[#0c0d12] text-white' : 'bg-white text-black'}>
                    {L(lang, { es: 'Todas las distinciones', en: 'All distinctions', fr: 'Toutes les distinctions', pt: 'Todas as distinções', de: 'Alle Auszeichnungen', ar: 'جميع التصنيفات', zh: '全部国际荣誉' })}
                  </option>
                  <option value="WONDERS" className={dark ? 'bg-[#0c0d12] text-white' : 'bg-white text-black'}>
                    ★ {L(lang, { es: 'Todas las Maravillas (14)', en: 'All World Wonders (14)', fr: 'Toutes les Merveilles (14)', pt: 'Todas as Maravilhas (14)', de: 'Alle Weltwunder (14)', ar: 'جميع العجائب (١٤)', zh: '全部世界奇迹 (14)' })}
                  </option>
                  <option value="WONDERS_MODERN" className={dark ? 'bg-[#0c0d12] text-white' : 'bg-white text-black'}>
                    ★ {L(lang, { es: 'Maravillas Modernas (7+1)', en: 'Modern Wonders (7+1)', fr: 'Merveilles Modernes (7+1)', pt: 'Maravilhas Modernas (7+1)', de: 'Neue Weltwunder (7+1)', ar: 'العجائب الحديثة (٧+١)', zh: '新七大奇迹 (7+1)' })}
                  </option>
                  <option value="WONDERS_ANCIENT" className={dark ? 'bg-[#0c0d12] text-white' : 'bg-white text-black'}>
                    ◇ {L(lang, { es: 'Maravillas Antiguas (7)', en: 'Ancient Wonders (7)', fr: 'Merveilles Antiques (7)', pt: 'Maravilhas Antigas (7)', de: 'Antike Weltwunder (7)', ar: 'العجائب القديمة (٧)', zh: '古代七大奇迹 (7)' })}
                  </option>
                  <option value="UNESCO" className={dark ? 'bg-[#0c0d12] text-white' : 'bg-white text-black'}>
                    UNESCO
                  </option>
                  <option value="PRITZKER" className={dark ? 'bg-[#0c0d12] text-white' : 'bg-white text-black'}>
                    Pritzker
                  </option>
                  <option value="DOCOMOMO" className={dark ? 'bg-[#0c0d12] text-white' : 'bg-white text-black'}>
                    DOCOMOMO
                  </option>
                </select>

                {/* Filter: 3D Status Pill */}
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
                      <span>{t(opt, lang)}</span>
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
                    {L(lang, { es: 'Limpiar', en: 'Clear', fr: 'Effacer', pt: 'Limpar', de: 'Zurücksetzen', ar: 'مسح', zh: '重置' })}
                  </button>
                )}
              </div>

              {/* FLOATING PET PALETTE: VIAJE EN EL TIEMPO (STACKS AUTOMATICALLY BELOW COMMAND BAR — ZERO OVERLAP!) */}
              <TimeTravelPetPalette
                lang={lang}
                dark={dark}
                onEnterExplore={() => enterHistoricalExplore(5)}
                onEnterDocumentary={() => enterHistoricalDocumentary(0)}
              />
            </div>

            {/* BOTTOM-LEFT: ZOOM TIER + LEGEND HUD */}
            <div
              dir={rtl ? 'rtl' : 'ltr'}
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
                  <span>3D 360° ({readyTotal})</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#ef4444] shadow-[0_0_8px_rgba(239,68,68,0.55)]" />
                  <span>
                    {L(lang, { es: 'Pendiente', en: 'Planned', fr: 'À venir', pt: 'Em preparação', de: 'Geplant', ar: 'قيد الإعداد', zh: '筹备中' })} ({pendingTotal})
                  </span>
                </span>
                {modernWondersCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 font-medium" style={{ color: dark ? '#E8CC6E' : '#85600B' }}>
                    <ModernWonderIcon className="w-3 h-3" />
                    <span>({modernWondersCount})</span>
                  </span>
                )}
                {ancientWondersCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 font-medium" style={{ color: dark ? '#DDD6FE' : '#5B21B6' }}>
                    <AncientWonderIcon className="w-3 h-3" />
                    <span>({ancientWondersCount})</span>
                  </span>
                )}
              </div>
            </div>

            {/* BOTTOM-RIGHT: GHOST FOOTPRINT + ESRI BASEMAP + QUICK REGIONS + 3D TILT & ZOOM */}
            <div className="absolute bottom-4 right-4 z-20 flex flex-col items-end gap-2">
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
                    {L(lang, { es: 'Huella', en: 'Shadow', fr: 'Empreinte', pt: 'Silhueta', de: 'Umriss', ar: 'أثر', zh: '轮廓' })}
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
                      {t(m, lang)}
                    </button>
                  ))}
                </div>
              )}

              {/* Living 3D Cutout Miniatures vs Classic Pins Switcher + ESRI Basemap Switcher */}
              <div className="flex flex-wrap items-center justify-end gap-1.5">
                <div
                  className={`inline-flex items-center gap-0.5 p-1 rounded-full border backdrop-blur-xl text-[10.5px] ${
                    dark ? 'bg-black/85 border-white/15 text-zinc-200' : 'bg-white/95 border-black/12 text-zinc-800 shadow-md'
                  }`}
                >
                  <Box className="w-3.5 h-3.5 ml-2 mr-1 opacity-65" />
                  {(
                    [
                      {
                        id: 'cutouts' as GlobeMarkerMode,
                        label: L(lang, {
                          es: 'Miniaturas 3D',
                          en: '3D Cutouts',
                          fr: 'Miniatures 3D',
                          pt: 'Miniaturas 3D',
                          de: '3D-Miniaturen',
                          ar: 'مجسمات ٣D',
                          zh: '3D 实景微缩',
                        }),
                      },
                      {
                        id: 'pins' as GlobeMarkerMode,
                        label: L(lang, {
                          es: 'Pines',
                          en: 'Pins',
                          fr: 'Repères',
                          pt: 'Pinos',
                          de: 'Pins',
                          ar: 'دبابيس',
                          zh: '标记点',
                        }),
                      },
                    ]
                  ).map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setMarkerMode(m.id)}
                      className={`px-2.5 py-1 rounded-full font-medium transition ${
                        markerMode === m.id
                          ? dark
                            ? 'bg-white text-black font-semibold'
                            : 'bg-black text-white font-semibold'
                          : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                {/* ESRI Basemap Mode Switcher */}
                <div
                  className={`inline-flex items-center gap-0.5 p-1 rounded-full border backdrop-blur-xl text-[10.5px] ${
                    dark ? 'bg-black/85 border-white/15 text-zinc-200' : 'bg-white/95 border-black/12 text-zinc-800 shadow-md'
                  }`}
                >
                  <Satellite className="w-3.5 h-3.5 ml-2 mr-1 opacity-60" />
                  {(
                    [
                      {
                        id: 'hybrid',
                        es: 'Editorial',
                        en: 'Editorial',
                        fr: 'Éditorial',
                        pt: 'Editorial',
                        de: 'Editorial',
                        ar: 'أطلس مصغّر',
                        zh: '极简地图',
                      },
                      {
                        id: 'satellite',
                        es: 'Satélite',
                        en: 'Satellite',
                        fr: 'Satellite',
                        pt: 'Satélite',
                        de: 'Satellit',
                        ar: 'قمر صناعي',
                        zh: '纯净卫星',
                      },
                      {
                        id: 'canvas',
                        es: 'Mapa',
                        en: 'Minimal Map',
                        fr: 'Plan',
                        pt: 'Mapa',
                        de: 'Karte',
                        ar: 'خريطة',
                        zh: '单色底图',
                      },
                    ] as { id: GlobeBasemapStyle; es: string; en: string; fr: string; pt: string; de: string; ar: string; zh: string }[]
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
                      {t(b, lang)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Region Jump Chips */}
              <div
                className={`hidden sm:inline-flex items-center p-1 rounded-full border backdrop-blur-xl text-[10.5px] ${
                  dark ? 'bg-black/85 border-white/15 text-zinc-200' : 'bg-white/95 border-black/12 text-zinc-800 shadow-md'
                }`}
              >
                {[
                  { label: { es: 'Europa', en: 'Europe' }, lat: 46.8, lng: 10.5, z: 4.85, p: 8 },
                  { label: { es: 'Roma', en: 'Rome' }, lat: 41.894, lng: 12.482, z: 13.8, p: 42 },
                  { label: { es: 'N. África', en: 'N. Africa' }, lat: 34.8, lng: 6.2, z: 4.65, p: 10 },
                  { label: { es: 'Atenas', en: 'Athens' }, lat: 37.9718, lng: 23.7266, z: 16.5, p: 45 },
                  { label: { es: 'América', en: 'Americas' }, lat: 24.0, lng: -80.0, z: 2.75, p: 0 },
                  { label: { es: 'Asia', en: 'Asia' }, lat: 34.5, lng: 112.0, z: 3.35, p: 0 },
                  { label: { es: 'Oceanía', en: 'Oceania' }, lat: -33.8568, lng: 151.2153, z: 15.8, p: 45 },
                ].map((r) => (
                  <button
                    key={r.label.es}
                    onClick={() => sceneRef.current?.flyTo(r.lat, r.lng, r.z, r.p, 0)}
                    className={`px-2.5 py-1 rounded-full font-medium transition ${
                      dark ? 'hover:bg-white/12 text-zinc-300 hover:text-white' : 'hover:bg-black/8 text-zinc-700 hover:text-black'
                    }`}
                  >
                    {t(r.label, lang)}
                  </button>
                ))}
              </div>

              {/* Zoom + / - / 3D Pitch / Reset */}
              <div
                className={`inline-flex items-center gap-1 p-1 rounded-full border backdrop-blur-xl ${
                  dark ? 'bg-black/85 border-white/15 text-zinc-200' : 'bg-white/95 border-black/12 text-zinc-800 shadow-md'
                }`}
              >
                <button className="inline-flex items-center gap-1.5 rounded-full py-1.5 px-3 text-[11px] font-medium hover:bg-current/10"
                  onClick={openReference}><Crosshair size={14} />{referenceLabel}</button>
                <button
                  onClick={() => sceneRef.current?.zoomBy(1.35)}
                  className="p-2 rounded-full hover:bg-current/10 transition"
                  title="Zoom +"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => sceneRef.current?.zoomBy(-1.35)}
                  className="p-2 rounded-full hover:bg-current/10 transition"
                  title="Zoom -"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => sceneRef.current?.togglePitch()}
                  className="px-2.5 py-1.5 rounded-full hover:bg-current/10 transition text-[10.5px] font-mono font-semibold inline-flex items-center gap-1"
                  title="3D"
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
                  title={t(UI_TEXT.resetView, lang)}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* ─────────────── RIGHT DRAWER: HISTORICAL POWER / CITY (WHEN IN TIME TRAVEL) ─────────────── */}
      {historicalMode && (selectedPower || selectedCity) && (
        <HistoricalDetailDrawer
          lang={lang}
          dark={dark}
          epoch={currentEpoch}
          selectedPower={selectedPower}
          selectedCity={selectedCity}
          linkedHarqWork={linkedCityHarqWork}
          onClose={() => {
            setSelectedPower(null);
            setSelectedCity(null);
            sceneRef.current?.setHistoricalSelection(null, null);
          }}
          onSelectPower={(power) => {
            setSelectedCity(null);
            setSelectedPower(power);
            sceneRef.current?.setHistoricalSelection(power.id, null);
            sceneRef.current?.flyTo(power.labelLat, power.labelLng, 3.6, 30, 0, 950);
          }}
          onOpenWork3D={onOpenWork3D}
          onInspectWorkInModernAtlas={handleInspectCityInModernAtlas}
        />
      )}

      {/* ─────────────── RIGHT DRAWER: MODERN ATLAS ARCHITECTURAL MONOGRAPH ─────────────── */}
      {!historicalMode && reference && (
        <GeoPanel lang={lang} value={reference} spacing={spacing} label={referenceLabel}
          onClose={() => {
            setReference(undefined);
            if (selectedWork && selectedWork.id !== reference.work?.id) setSelectedWork(null);
          }}
          onGrid={step => {
            setSpacing(step);
            if (step) sceneRef.current?.flyTo(reference.point.lat, reference.point.lng, step === 10 ? 18 : step === 100 ? 15.5 : 12);
          }}
          onLocate={next => {
            setReference(next);
            const { lat, lng } = next.point;
            sceneRef.current?.flyTo(lat, lng, Math.abs(lat) > 85 ? 2 : spacing === 1000 ? 12 : spacing === 10 ? 18 : 16);
          }}
          onCentre={() => {
            const point = sceneRef.current?.centrePoint();
            if (point) setReference({ point, source: 'centre' });
          }}
          onWork={work => { setReference(undefined); focusWork(work); }}
        />
      )}
      {!historicalMode && !reference && selectedWork && (
        <aside
          dir={rtl ? 'rtl' : 'ltr'}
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
                    ? L(lang, { es: 'Estudio 3D 360° Activo', en: 'Full 3D 360° Studio Active', fr: 'Atelier 3D 360° Actif', pt: 'Estúdio 3D 360° Ativo', de: '3D-360°-Studio aktiv', ar: 'استوديو ٣D نشط', zh: '全景 3D 工作室已就绪' })
                    : L(lang, { es: '3D Realista Pendiente', en: 'Photorealistic 3D Planned', fr: 'Modèle 3D à venir', pt: '3D Realista em preparação', de: '3D-Modell in Vorbereitung', ar: 'نموذج ثلاثي الأبعاد قريبًا', zh: '写实三维模型筹备中' })}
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
            <WorkPhotos key={selectedWork.id} work={selectedWork} lang={lang} />
            {selectedIsVanishedWonder && (
              <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/80 backdrop-blur-md border border-dashed border-[#C4B5FD]/55 text-[10px] font-mono text-[#E9D5FF]">
                <AncientWonderIcon className="w-3 h-3" />
                <span>{L(lang, { es: 'Reconstrucción Histórica', en: 'Historical Reconstruction', fr: 'Restitution Historique', pt: 'Reconstrução Histórica', de: 'Historische Rekonstruktion', ar: 'إعادة تصور تاريخية', zh: '历史复原图' })}</span>
              </span>
            )}
          </div>

          {/* Non-Destructive Ghost Shadow Footprint Control */}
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
                  <span>{L(lang, { es: 'Huella sobre Mapa ESRI', en: 'ESRI Map Ghost Footprint', fr: 'Empreinte sur Carte ESRI', pt: 'Silhueta sobre Mapa ESRI', de: 'Umriss auf ESRI-Karte', ar: 'الأثر على خريطة ESRI', zh: 'ESRI 卫星图遗址轮廓' })}</span>
                </span>
                <span className="text-[10px] font-mono opacity-65">1:1 GPS</span>
              </div>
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
                    {t(m, lang)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Primary 3D Action + Codex Link */}
          <div className="space-y-2">
            <CityLink work={selectedWork} lang={lang} onCity={onCity} />
            {selectedWork.hasInteractive3D ? (
              <button
                onClick={() => onOpenWork3D(selectedWork.id)}
                className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-semibold transition ${
                  dark ? 'bg-white text-black hover:bg-zinc-200' : 'bg-black text-white hover:bg-zinc-800'
                }`}
              >
                <Box className="w-4 h-4" />
                <span>{t(UI_TEXT.open3DStudio, lang)}</span>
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
                  {L(lang, { es: 'Modelo 3D 360° realista en preparación', en: 'Photorealistic 3D 360° model in preparation', fr: 'Modèle 3D 360° réaliste en préparation', pt: 'Modelo 3D 360° realista em preparação', de: 'Fotorealistisches 3D-Modell in Vorbereitung', ar: 'نموذج ثلاثي الأبعاد واقعي قيد الإعداد', zh: '写实 360° 三维模型制作中' })}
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
                  {matchingCodexAuthor.name} · {t(UI_TEXT.navCodex, lang)}
                </span>
              </button>
            )}
          </div>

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
                  {L(lang, { es: 'Cronología', en: 'Chronology', fr: 'Chronologie', pt: 'Cronologia', de: 'Datierung', ar: 'التأريخ', zh: '建造年代' })}
                </span>
                <span className="font-medium">{t(selectedWork.dateLabel, lang)}</span>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-3.5 h-3.5 mt-0.5 opacity-60 shrink-0" />
              <div>
                <span className="opacity-50 block text-[10px] font-mono uppercase">
                  {L(lang, { es: 'Ubicación', en: 'Location', fr: 'Localisation', pt: 'Localização', de: 'Standort', ar: 'الموقع الجغرافي', zh: '坐标' })}
                </span>
                <span className="font-medium">
                  {t(selectedWork.city, lang)}, {t(selectedWork.country, lang)}
                </span>
                <button className="flex items-center gap-1 mt-1 text-[11px] font-mono opacity-75 hover:opacity-100" onClick={openReference} title={referenceLabel}>
                  <Crosshair size={12}/>{geographicLabel(selectedWork)}<ArrowUpRight size={12}/>
                </button>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <WorkTypologyIcon work={selectedWork} className="w-4 h-4 mt-0.5 opacity-80 shrink-0" />
              <div>
                <span className="opacity-50 block text-[10px] font-mono uppercase">
                  {L(lang, { es: 'Tipología y Dimensiones', en: 'Typology & Dimensions', fr: 'Typologie et Dimensions', pt: 'Tipologia e Dimensões', de: 'Bautyp & Maße', ar: 'النمط والأبعاد', zh: '建筑类型与尺度' })}
                </span>
                <span className="font-medium block">{t(selectedWork.typology, lang)}</span>
                <span className="opacity-80">{t(selectedWork.dimensions, lang)}</span>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Layers className="w-3.5 h-3.5 mt-0.5 opacity-60 shrink-0" />
              <div>
                <span className="opacity-50 block text-[10px] font-mono uppercase">
                  {L(lang, { es: 'Materialidad', en: 'Materials', fr: 'Matériaux', pt: 'Materialidade', de: 'Materialität', ar: 'مواد البناء', zh: '建筑材料' })}
                </span>
                <span className="font-medium">{t(selectedWork.materials, lang)}</span>
              </div>
            </div>
          </div>

          {/* History & Highlights */}
          <div className="space-y-2">
            <h3 className="text-[10.5px] font-mono uppercase tracking-[0.18em] opacity-55">
              {L(lang, { es: 'Historia y Claves Arquitectónicas', en: 'History & Architectural Keys', fr: 'Histoire et Clés Constructives', pt: 'História e Chaves Arquitetónicas', de: 'Baugeschichte & Schlüsselmerkmale', ar: 'التاريخ والخصائص المعمارية', zh: '历史与建筑精要' })}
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

          <ArchitecturalPlanCard work={selectedWork} lang={lang} dark={dark} />

          <WorkSources work={selectedWork} lang={lang} />

          {/* Audiovisual Capsule */}
          <div
            className={`rounded-2xl border border-dashed p-4 space-y-2.5 ${
              dark ? 'bg-white/[0.02] border-white/15' : 'bg-black/[0.02] border-black/15'
            }`}
          >
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.16em] opacity-60">
              <span>{L(lang, { es: 'Cápsula Audiovisual', en: 'Audiovisual Capsule', fr: 'Capsule Audiovisuelle', pt: 'Cápsula Audiovisual', de: 'Audiovisuelle Kapsel', ar: 'كبسولة سمعية بصرية', zh: '视听档案胶囊' })}</span>
              <span>{L(lang, { es: 'Próximamente', en: 'Coming Soon', fr: 'Bientôt', pt: 'Em breve', de: 'Demnächst', ar: 'قريبًا', zh: '即将推出' })}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div
                className={`rounded-xl px-3 py-2.5 border flex items-center gap-2 text-[11px] opacity-65 ${
                  dark ? 'bg-black/40 border-white/10' : 'bg-white border-black/10'
                }`}
              >
                <Mic className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{L(lang, { es: 'Narración de voz', en: 'Voice narration', fr: 'Narration audio', pt: 'Narração de voz', de: 'Audiokommentar', ar: 'سرد صوتي', zh: '语音导览' })}</span>
              </div>
              <div
                className={`rounded-xl px-3 py-2.5 border flex items-center gap-2 text-[11px] opacity-65 ${
                  dark ? 'bg-black/40 border-white/10' : 'bg-white border-black/10'
                }`}
              >
                <Film className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{L(lang, { es: 'Clip documental', en: 'Documentary clip', fr: 'Extrait documentaire', pt: 'Clipe documental', de: 'Dokumentarclip', ar: 'مقطع وثائقي', zh: '纪录短片' })}</span>
              </div>
            </div>
          </div>
        </aside>
      )}
    </div>
  );
};
