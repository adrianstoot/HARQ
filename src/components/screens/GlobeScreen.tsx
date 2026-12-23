import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  ChevronDown,
  ChevronUp,
  Compass,
  Crosshair,
  Globe2,
  MapPin,
  Minus,
  Play,
  Plus,
  RotateCcw,
  Satellite,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { AppSettings, ArchCategoryId, DistinctionFilter, EraId, WorkItem } from '@/types/harq';
import { ERAS, MAPPED_WORKS as WORKS } from '@/data/catalog';
import { GlobeBasemapStyle, GlobeCitySelection, GlobeMarkerMode, GlobeScene, GlobeZoomTier } from '@/three/GlobeScene';
import { GhostOverlayMode, VANISHED_WONDER_IDS } from '@/data/ancientFootprints';
import {
  ContemporaryPower,
  HistoricalCityMarker,
  HistoricalLayerVisibility,
} from '@/data/historicalWorld';
import {
  HISTORICAL_WORLD_ORDER,
  HISTORICAL_WORLDS,
  type HistoricalWorldId,
} from '@/data/moroccoWorld';
import { getWorkHeightMeters } from '@/data/architecturalDrawings';
import type { TacticalBattle } from '@/data/tacticalInvasions';
import { WORLD_ERA_SNAPSHOTS, type WorldEraSnapshot, type WorldEraSnapshotId } from '@/data/worldChronology';
import { GlobeComparatorPalette } from '@/components/ui/GlobeComparatorPalette';
import { GlobeCityWorksPalette } from '@/components/ui/GlobeCityWorksPalette';
import { WorldChronologyPalette } from '@/components/ui/WorldChronologyPalette';
import { ComparatorOverlay } from '@/components/ui/ComparatorOverlay';
import {
  AncientWonderIcon,
  ModernWonderIcon,
} from '@/components/ui/DistinctionBadges';
import { WorkTypologyIcon } from '@/components/ui/WorkIcons';
import {
  DocumentaryChronologyDock,
  DocumentaryTelemetryHUD,
  HistoricalDetailDrawer,
  TacticalBattleCard,
  TimeTravelHeaderBar,
  TimeTravelPetPalette,
} from '@/components/ui/TimeTravelOverlay';
import { isRtlLanguage, L, t, UI_TEXT } from '@/data/translations';
import { ambientAudio } from '@/utils/ambientAudio';
import { WORLD_CAPITALS, capitalCountryName } from '@/three/worldCapitalsLayer';
import { GeoPanel } from '@/components/ui/GeoPanel';
import { OrbitalSpaceBackdrop, type OrbitalCameraState } from '@/components/ui/OrbitalSpaceBackdrop';
import type { Location } from '@/geo/coordinates';

export interface GlobeLaunchIntent {
  mode: 'atlas' | 'reference' | 'historical-explore' | 'historical-documentary' | 'world-snapshot';
  epochId?: string;
  snapshotId?: WorldEraSnapshotId;
  work?: WorkItem;
  nonce: number;
}

interface GlobeScreenProps {
  settings: AppSettings;
  suspended: boolean;
  onOpenRecord: (work: WorkItem) => void;
  launchIntent?: GlobeLaunchIntent | null;
  onOpenWork3D: (workId: string) => void;
  onCoordsChange?: (label: string) => void;
}

function haversineKm(a: WorkItem, b: WorkItem): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(s)));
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
  suspended,
  onOpenRecord,
  onOpenWork3D,
  onCoordsChange,
}) => {
  const { lang, theme } = settings;
  const dark = theme === 'dark';
  const rtl = isRtlLanguage(lang);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<GlobeScene | null>(null);
  const orbitalCameraRef = useRef<OrbitalCameraState>({
    lng: 12.0,
    lat: 39.0,
    zoom: 2.35,
    bearing: 0,
    pitch: 0,
  });
  // The scene owns long-lived marker handlers, while the parent route changes.
  const recordRef = useRef(onOpenRecord);
  React.useLayoutEffect(() => { recordRef.current = onOpenRecord; }, [onOpenRecord]);

  // Modern Atlas State
  const [query, setQuery] = useState('');
  const [eraFilter, setEraFilter] = useState<'ALL' | EraId>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | ArchCategoryId>('ALL');
  const [architectFilter, setArchitectFilter] = useState<string>('ALL');
  const [distinctionFilter, setDistinctionFilter] = useState<DistinctionFilter>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'READY' | 'PENDING' | 'UNI'>('ALL');
  const [searchFocused, setSearchFocused] = useState(false);
  const [zoomTier, setZoomTier] = useState<GlobeZoomTier>('global');
  const [mapLoading, setMapLoading] = useState(true);
  const [selectedCityCluster, setSelectedCityCluster] = useState<GlobeCitySelection | null>(null);
  const [comparatorCollapseTick, setComparatorCollapseTick] = useState(0);
  const [basemap, setBasemap] = useState<GlobeBasemapStyle>('hybrid');
  const [markerMode, setMarkerMode] = useState<GlobeMarkerMode>('cutouts');
  const [ghostMode, setGhostMode] = useState<GhostOverlayMode>('3d');
  const [mapToolsOpen, setMapToolsOpen] = useState(false);
  const [showCapitals, setShowCapitals] = useState(true);
  const [capitalQuery, setCapitalQuery] = useState('');
  const capitalsLabel = L(lang, { es: 'Capitales', en: 'Capitals', fr: 'Capitales', pt: 'Capitais', de: 'Hauptstädte', ar: 'العواصم', zh: '首都' });
  const matchingCapitals = useMemo(() => {
    const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    const q = normalize(capitalQuery);
    if (!q) return [];
    return WORLD_CAPITALS.filter(c => normalize(`${c.name[lang]} ${c.name.en} ${capitalCountryName(c.code, lang)}`).includes(q)).slice(0, 8);
  }, [capitalQuery, lang]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(true);
  const [selectedWork, setSelectedWork] = useState<WorkItem | null>(null);
  const [reference, setReference] = useState<Location>();
  const [spacing, setSpacing] = useState(0);
  const inspecting = !!reference;
  const referenceLabel = L(lang, { es: 'Coordenadas', en: 'Coordinates', fr: 'Coordonnées', pt: 'Coordenadas', de: 'Koordinaten', ar: 'الإحداثيات', zh: '坐标' });

  function openReference() {
    const point = sceneRef.current?.centrePoint();
    if (!point) return;
    setSelectedCityCluster(null);
    setReference(selectedWork
      ? { point: { lat: selectedWork.lat, lng: selectedWork.lng }, work: selectedWork, source: 'catalog' }
      : { point, source: 'centre' });
    setSpacing(0);
  }

  // Time-Travel & 3D Documentary Expansion Simulation State (Multi-Civilization: Rome + Morocco)
  const [historicalMode, setHistoricalMode] = useState(false);
  const [worldId, setWorldId] = useState<HistoricalWorldId>('roma');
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
  const [selectedBattle, setSelectedBattle] = useState<TacticalBattle | null>(null);

  // World Eras Chronological Globe Sync Pet Palette state
  const [worldEraId, setWorldEraId] = useState<WorldEraSnapshotId>('present');
  const activeWorldEra = useMemo(
    () => WORLD_ERA_SNAPSHOTS.find((e) => e.id === worldEraId) ?? WORLD_ERA_SNAPSHOTS[0],
    [worldEraId],
  );

  // Floating 2-Slot Globe Comparator Pet Palette state
  const [compareSlotA, setCompareSlotA] = useState<string>('panteon');
  const [compareSlotB, setCompareSlotB] = useState<string>('partenon');
  const [pickingCompareSlot, setPickingCompareSlot] = useState<0 | 1 | null>(null);
  const pickingSlotRef = useRef<0 | 1 | null>(null);
  React.useLayoutEffect(() => { pickingSlotRef.current = pickingCompareSlot; }, [pickingCompareSlot]);
  const [compareOpen, setCompareOpen] = useState(false);

  const activeWorld = HISTORICAL_WORLDS[worldId];
  const worldEpochs = activeWorld.epochs;
  const currentEpoch = worldEpochs[epochIndex] ?? worldEpochs[0];
  const nextEpoch = worldEpochs[Math.min(worldEpochs.length - 1, epochIndex + 1)];

  // Smooth ticking historical year & area during Documentary playback
  const displayYear = useMemo(() => {
    if (!docMode || epochIndex >= worldEpochs.length - 1) return currentEpoch.year;
    return Math.round(currentEpoch.year + (nextEpoch.year - currentEpoch.year) * segmentProgress);
  }, [docMode, epochIndex, worldEpochs.length, currentEpoch.year, nextEpoch.year, segmentProgress]);

  const interpolatedAreaSqKm = useMemo(() => {
    if (!docMode || epochIndex >= worldEpochs.length - 1) return currentEpoch.areaSqKmNumeric;
    const blend = Math.max(0, (segmentProgress - 0.55) / 0.45);
    return currentEpoch.areaSqKmNumeric + (nextEpoch.areaSqKmNumeric - currentEpoch.areaSqKmNumeric) * blend;
  }, [docMode, epochIndex, worldEpochs.length, currentEpoch.areaSqKmNumeric, nextEpoch.areaSqKmNumeric, segmentProgress]);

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
      if (statusFilter === 'UNI' && !w.isMandatoryRecognition) return false;
      if (activeWorldEra.id !== 'present' && w.yearSort > activeWorldEra.maxWorkYear) return false;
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
  }, [query, eraFilter, categoryFilter, architectFilter, distinctionFilter, statusFilter, activeWorldEra, lang]);

  const readyTotal = useMemo(() => filteredWorks.filter((w) => w.hasFull3DStudio).length, [filteredWorks]);
  const pendingTotal = filteredWorks.length - readyTotal;
  const uniTotal = useMemo(() => WORKS.filter((w) => w.isMandatoryRecognition).length, []);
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

  const coordsCbRef = useRef(onCoordsChange);
  React.useLayoutEffect(() => { coordsCbRef.current = onCoordsChange; }, [onCoordsChange]);
  const lastCoordsStrRef = useRef('');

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
        if (pickingSlotRef.current !== null) {
          if (pickingSlotRef.current === 0) setCompareSlotA(work.id);
          else setCompareSlotB(work.id);
          setPickingCompareSlot(null);
          ambientAudio.playSubtleClick();
          return;
        }
        setSelectedWork(work);
        ambientAudio.playSubtleClick();
        recordRef.current(work);
      },
      onSelectCityCluster: (city) => {
        setSelectedCityCluster(city);
        setComparatorCollapseTick((n) => n + 1);
        ambientAudio.playSubtleClick();
      },
      onClearCitySelection: () => {
        setSelectedCityCluster(null);
      },
      onLoadingChange: (loading) => {
        setMapLoading(loading);
      },
      onTierChange: (tier) => setZoomTier(tier),
      onSelectHistoricalPower: (power) => {
        setSelectedCity(null);
        setSelectedPower(power);
        ambientAudio.playSubtleClick();
      },
      onSelectHistoricalCity: (city) => {
        setSelectedPower(null);
        setSelectedBattle(null);
        setSelectedCity(city);
        ambientAudio.playSubtleClick();
      },
      onSelectBattle: (battle) => {
        setSelectedPower(null);
        setSelectedCity(null);
        setSelectedBattle(battle);
        ambientAudio.playSubtleClick();
      },
      onCameraMove: (cam) => {
        orbitalCameraRef.current = cam;
        const label = `${Math.abs(cam.lat).toFixed(3)}°${cam.lat < 0 ? 'S' : 'N'} · ${Math.abs(cam.lng).toFixed(3)}°${cam.lng < 0 ? 'W' : 'E'}`;
        if (label !== lastCoordsStrRef.current) {
          lastCoordsStrRef.current = label;
          coordsCbRef.current?.(label);
        }
      },
    });
    sceneRef.current = instance;
    return () => {
      instance.dispose();
      sceneRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Only an explicit navigation command may change the camera on a retained map.
  useEffect(() => {
    if (!launchIntent) return;
    setReference(undefined);
    setSearchFocused(false);
    if ((launchIntent.mode === 'atlas' || launchIntent.mode === 'reference') && launchIntent.work) {
      if (historicalMode) exitHistoricalMode();
      const { work, mode } = launchIntent;
      if (mode === 'reference') {
        const { lat, lng } = work;
        setSelectedWork(work);
        setSpacing(0);
        setReference({ work, point: { lat, lng }, source: 'catalog' });
        sceneRef.current?.flyTo(lat, lng, Math.abs(lat) > 85 ? 2 : 16);
      } else {
        if (!filteredWorks.some(w => w.id === work.id)) clearFilters();
        focusWork(work);
      }
    } else if (launchIntent.mode === 'historical-documentary') {
      const romanEpochs = HISTORICAL_WORLDS.roma.epochs;
      const targetIdx = launchIntent.epochId
        ? Math.max(0, romanEpochs.findIndex((e) => e.id === launchIntent.epochId))
        : 0;
      setWorldId('roma');
      setSelectedWork(null);
      setSelectedPower(null);
      setSelectedCity(null);
      setHistoricalMode(true);
      setDocMode(true);
      setEpochIndex(targetIdx);
      setSegmentProgress(0);
      setIsPlaying(true);
      setGuidedCamera(true);
      const ep = romanEpochs[targetIdx];
      sceneRef.current?.setHistoricalMode(true, ep, histLayers, ep.year, true, 0.05, 'roma');
    } else if (launchIntent.mode === 'world-snapshot') {
      if (historicalMode) exitHistoricalMode();
      clearFilters();
      if (launchIntent.snapshotId) {
        setWorldEraId(launchIntent.snapshotId);
      }
      if (launchIntent.work) {
        focusWork(launchIntent.work);
      }
    } else if (launchIntent.mode === 'historical-explore') {
      const romanEpochs = HISTORICAL_WORLDS.roma.epochs;
      const targetIdx = launchIntent.epochId
        ? Math.max(0, romanEpochs.findIndex((e) => e.id === launchIntent.epochId))
        : 5;
      setWorldId('roma');
      setSelectedWork(null);
      setSelectedPower(null);
      setSelectedCity(null);
      setHistoricalMode(true);
      setDocMode(false);
      setIsPlaying(false);
      setEpochIndex(targetIdx);
      setSegmentProgress(0);
      const ep = romanEpochs[targetIdx];
      sceneRef.current?.setHistoricalMode(true, ep, histLayers, ep.year, false, 1, 'roma');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [launchIntent?.nonce]);

  // Keep the open city-works palette synchronized when filters or language change
  const syncedCityCluster = useMemo<GlobeCitySelection | null>(() => {
    if (!selectedCityCluster) return null;
    const allowedIds = new Set(filteredWorks.map((w) => w.id));
    const nextWorks = selectedCityCluster.works
      .filter((w) => allowedIds.has(w.id))
      .sort((a, b) => (a.yearSort !== b.yearSort ? a.yearSort - b.yearSort : t(a.title, lang).localeCompare(t(b.title, lang))));
    if (nextWorks.length === 0) return null;
    return {
      ...selectedCityCluster,
      country: t(nextWorks[0].country, lang),
      works: nextWorks,
    };
  }, [selectedCityCluster, filteredWorks, lang]);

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
    sceneRef.current?.setCapitalsVisible(showCapitals);
  }, [showCapitals]);

  useEffect(() => {
    sceneRef.current?.setGhostMode(ghostMode);
  }, [ghostMode]);

  useEffect(() => {
    sceneRef.current?.setWorldEraSnapshot(activeWorldEra);
  }, [activeWorldEra]);

  // Sync Historical Epoch changes to GlobeScene
  useEffect(() => {
    if (!historicalMode) return;
    const ep = worldEpochs[epochIndex] ?? worldEpochs[0];
    setSelectedPower((prev) => (prev ? ep.contemporaries.find((p) => p.id === prev.id) ?? null : null));
    sceneRef.current?.updateHistoricalEpoch(
      ep,
      histLayers,
      ep.year,
      docMode,
      docMode ? Math.max(0.06, Math.min(1, segmentProgress / 0.78)) : 1,
      true,
      docMode && guidedCamera,
      worldId,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [historicalMode, worldId, epochIndex, docMode]);

  useEffect(() => {
    if (!historicalMode) return;
    sceneRef.current?.setHistoricalLayers(histLayers);
  }, [historicalMode, histLayers]);

  // 60 FPS Documentary Expansion Simulation Loop
  useEffect(() => {
    if (!historicalMode || !docMode || !isPlaying || suspended) return;

    let rafId = 0;
    let lastTs = performance.now();
    const chapterDurationMs = 6200 / playbackSpeed;

    const tick = (now: number) => {
      const dt = Math.min(80, now - lastTs);
      lastTs = now;

      setSegmentProgress((prev) => {
        const next = prev + dt / chapterDurationMs;
        if (next >= 1) {
          if (epochIndex < worldEpochs.length - 1) {
            setEpochIndex((idx) => Math.min(worldEpochs.length - 1, idx + 1));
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
  }, [historicalMode, docMode, isPlaying, playbackSpeed, epochIndex, worldEpochs.length, suspended]);

  // Push smooth 60fps campaign vector progress & spearhead pulse into WebGL MapLibre source
  useEffect(() => {
    if (!historicalMode) return;
    const campaignP = docMode ? Math.min(1, Math.max(0.04, segmentProgress / 0.78)) : 1;
    sceneRef.current?.updateHistoricalCampaignFrame(currentEpoch, campaignP, displayYear, docMode);
  }, [historicalMode, docMode, currentEpoch, segmentProgress, displayYear]);

  // Time-Travel Actions (Multi-Civilization: Roma | Marruecos)
  const switchHistoricalWorld = (nextId: HistoricalWorldId) => {
    const meta = HISTORICAL_WORLDS[nextId];
    const nextIdx = docMode ? 0 : meta.defaultExploreIndex;
    const ep = meta.epochs[nextIdx];
    setWorldId(nextId);
    setSelectedPower(null);
    setSelectedCity(null);
    setEpochIndex(nextIdx);
    setSegmentProgress(0);
    if (historicalMode) {
      sceneRef.current?.updateHistoricalEpoch(ep, histLayers, ep.year, docMode, docMode ? 0.05 : 1, true, docMode && guidedCamera, nextId);
    }
    ambientAudio.playSubtleClick();
  };

  const enterHistoricalExplore = (targetWorld: HistoricalWorldId = worldId) => {
    const meta = HISTORICAL_WORLDS[targetWorld];
    const idx = meta.defaultExploreIndex;
    const ep = meta.epochs[idx];
    setWorldId(targetWorld);
    setPickingCompareSlot(null);
    setSelectedWork(null);
    setSelectedCityCluster(null);
    setSelectedPower(null);
    setSelectedCity(null);
    setHistoricalMode(true);
    setDocMode(false);
    setIsPlaying(false);
    setEpochIndex(idx);
    setSegmentProgress(0);
    sceneRef.current?.setHistoricalMode(true, ep, histLayers, ep.year, false, 1, targetWorld);
    ambientAudio.playSubtleClick();
  };

  const enterHistoricalDocumentary = (targetWorld: HistoricalWorldId = worldId) => {
    const meta = HISTORICAL_WORLDS[targetWorld];
    const ep = meta.epochs[0];
    setWorldId(targetWorld);
    setPickingCompareSlot(null);
    setSelectedWork(null);
    setSelectedCityCluster(null);
    setSelectedPower(null);
    setSelectedCity(null);
    setHistoricalMode(true);
    setDocMode(true);
    setEpochIndex(0);
    setSegmentProgress(0);
    setIsPlaying(true);
    setGuidedCamera(true);
    sceneRef.current?.setHistoricalMode(true, ep, histLayers, ep.year, true, 0.05, targetWorld);
    ambientAudio.playSubtleClick();
  };

  const exitHistoricalMode = () => {
    setIsPlaying(false);
    setDocMode(false);
    setHistoricalMode(false);
    setSelectedPower(null);
    setSelectedCity(null);
    setSelectedBattle(null);
    sceneRef.current?.setHistoricalMode(false);
    ambientAudio.playSubtleClick();
  };

  const handleTogglePlay = () => {
    if (!docMode) {
      setDocMode(true);
      if (epochIndex === worldEpochs.length - 1 && segmentProgress >= 0.99) {
        setEpochIndex(0);
        setSegmentProgress(0);
      }
      setIsPlaying(true);
      return;
    }
    if (!isPlaying && epochIndex === worldEpochs.length - 1 && segmentProgress >= 0.99) {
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
    const ep = worldEpochs[0];
    sceneRef.current?.updateHistoricalEpoch(ep, histLayers, ep.year, true, 0.05, true, guidedCamera, worldId);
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
    if (!filteredWorks.some(w => w.id === work.id)) clearFilters();
    focusWork(work);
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

  const linkedCityHarqWork = useMemo(() => {
    if (!selectedCity?.harqWorkId) return null;
    return WORKS.find((w) => w.id === selectedCity.harqWorkId) ?? null;
  }, [selectedCity]);

  const handleQuickRegionJump = (r: { label: { es: string; en: string }; lat: number; lng: number; z: number; p: number; cityMatch?: string }) => {
    if (r.cityMatch) {
      const cityWorks = filteredWorks
        .filter((w) => w.city.es.toLowerCase() === r.cityMatch!.toLowerCase())
        .sort((a, b) => (a.yearSort !== b.yearSort ? a.yearSort - b.yearSort : t(a.title, lang).localeCompare(t(b.title, lang))));
      if (cityWorks.length > 0) {
        setSelectedCityCluster({
          key: `quick-${r.cityMatch.toLowerCase()}`,
          label: t(cityWorks[0].city, lang),
          country: t(cityWorks[0].country, lang),
          lat: r.lat,
          lng: r.lng,
          works: cityWorks,
        });
        setComparatorCollapseTick((n) => n + 1);
        sceneRef.current?.fitWorksBounds(cityWorks, { maxZoom: 14.3, pitch: 28, bearing: -6 });
        ambientAudio.playSubtleClick();
        return;
      }
    }
    setSelectedCityCluster(null);
    sceneRef.current?.flyTo(r.lat, r.lng, r.z, r.p, 0);
    ambientAudio.playSubtleClick();
  };

  const sortedCompWorks = useMemo(
    () => [...WORKS].sort((a, b) => t(a.title, lang).localeCompare(t(b.title, lang))),
    [lang],
  );
  const compWorkA = useMemo(() => WORKS.find((w) => w.id === compareSlotA) ?? WORKS[0], [compareSlotA]);
  const compWorkB = useMemo(() => WORKS.find((w) => w.id === compareSlotB) ?? WORKS[1] ?? WORKS[0], [compareSlotB]);
  const compHA = compWorkA ? getWorkHeightMeters(compWorkA) : 20;
  const compHB = compWorkB ? getWorkHeightMeters(compWorkB) : 20;
  const compRatio = (Math.max(compHA, compHB) / Math.max(0.5, Math.min(compHA, compHB))).toFixed(1);
  const compDistKm = compWorkA && compWorkB ? haversineKm(compWorkA, compWorkB) : 0;

  return (
    <div className="at-globe-ui relative flex-1 flex overflow-hidden select-none">
      {/* ─────────────── 360° GLOBE CANVAS + FLOATING LUXURY GLASS HUD ─────────────── */}
      <div className="relative flex-1 min-w-0 h-full overflow-hidden bg-[#03060c]">
        <OrbitalSpaceBackdrop
          cameraRef={orbitalCameraRef}
          dark={dark}
          historicalMode={historicalMode}
          suspended={suspended}
        />
        <div ref={mountRef} className="relative z-10 w-full h-full overflow-hidden bg-transparent" />

        {/* FUTURISTIC MAP LOADING INDICATOR */}
        {mapLoading && !suspended && (
          <div
            role="status"
            aria-live="polite"
            data-harq-map-loader
            className={`hq-map-loader ${dark ? 'is-dark' : 'is-light'}`}
          >
            <span className="hq-map-loader-ring" aria-hidden="true" />
            <div className="hq-map-loader-text">
              <span className="hq-map-loader-label">
                {L(lang, {
                  es: 'Cargando mapa…',
                  en: 'Loading map…',
                  fr: 'Chargement carte…',
                  pt: 'Carregando mapa…',
                  de: 'Karte wird geladen…',
                  ar: 'جاري تحميل الخريطة…',
                  zh: '正在加载地图…',
                })}
              </span>
              <span className="hq-map-loader-track" aria-hidden="true" />
            </div>
          </div>
        )}

        {historicalMode ? (
          /* ═══════════════ TIME-TRAVEL HISTORICAL WORLD & DOCUMENTARY HUD ═══════════════ */
          <>
            {/* Unified Top Stack: Header Bar + Telemetry HUD (left) + Zoom Controls (right) — ZERO overlap on any width! */}
            <div className="absolute top-3.5 left-4 right-4 z-30 pointer-events-none flex flex-col gap-2.5">
              <TimeTravelHeaderBar
                lang={lang}
                dark={dark}
                world={activeWorld}
                docMode={docMode}
                layers={histLayers}
                onSelectWorld={switchHistoricalWorld}
                onExitTimeTravel={exitHistoricalMode}
                onSetDocMode={(nextDoc) => {
                  setDocMode(nextDoc);
                  setSegmentProgress(0);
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
                  world={activeWorld}
                  epoch={currentEpoch}
                  epochIndex={epochIndex}
                  displayYear={displayYear}
                  interpolatedAreaSqKm={interpolatedAreaSqKm}
                  docMode={docMode}
                  isPlaying={isPlaying}
                  onSelectPower={(power) => {
                    setSelectedCity(null);
                    setSelectedPower(power);
                    ambientAudio.playSubtleClick();
                  }}
                  onSelectEpoch={handleSelectEpoch}
                />

                {/* Compact Zoom & Pitch Controls + Active Tactical Battle Dossier on Top-Right */}
                <div className="pointer-events-auto flex flex-col items-end gap-2">
                  {selectedBattle && (
                    <TacticalBattleCard
                      lang={lang}
                      dark={dark}
                      battle={selectedBattle}
                      onClose={() => setSelectedBattle(null)}
                    />
                  )}
                  <div
                    className={`inline-flex flex-col items-center gap-1 p-1 rounded-full border backdrop-blur-2xl shadow-2xl ${
                      dark
                        ? 'bg-[#121720]/82 border-white/15 text-slate-100'
                        : 'bg-white/90 border-black/12 text-slate-900'
                    }`}
                  >
                    <button
                      onClick={() => sceneRef.current?.zoomBy(1.1)}
                      className="p-2 rounded-full hover:bg-white/10 transition"
                      title="Zoom +"
                    >
                      <Plus className="w-[16px] h-[16px]" />
                    </button>
                    <button
                      onClick={() => sceneRef.current?.zoomBy(-1.1)}
                      className="p-2 rounded-full hover:bg-white/10 transition"
                      title="Zoom -"
                    >
                      <Minus className="w-[16px] h-[16px]" />
                    </button>
                    <button
                      onClick={() => sceneRef.current?.togglePitch()}
                      className="p-2 rounded-full hover:bg-white/10 transition text-[11px] font-mono font-bold"
                      title="3D"
                    >
                      <Compass className="w-[16px] h-[16px]" />
                    </button>
                    <button
                      onClick={() => sceneRef.current?.resetGlobalView()}
                      className="p-2 rounded-full hover:bg-white/10 transition"
                      title={t(UI_TEXT.resetView, lang)}
                    >
                      <RotateCcw className="w-[16px] h-[16px]" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <DocumentaryChronologyDock
              lang={lang}
              dark={dark}
              world={activeWorld}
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
          /* ═══════════════ ARCHITOOL v4 LUXURY 360° GLOBE HUD ═══════════════ */
          <>
            {/* FLOATING SEARCH & FILTER CAPSULE (hidden by default; toggled via centered arrow pill) */}
            <div className="absolute top-[56px] left-4 right-4 z-30 pointer-events-none flex flex-col items-center gap-1.5">
              {!filtersOpen ? (
                <button
                  type="button"
                  className="at-filter-handle-pill pointer-events-auto"
                  onClick={() => setFiltersOpen(true)}
                  aria-expanded={false}
                  title={L(lang, { es: 'Mostrar buscador y filtros', en: 'Show search & filters', fr: 'Afficher les filtres', pt: 'Mostrar filtros', de: 'Filter einblenden', ar: 'إظهار الفلاتر', zh: '展开筛选' })}
                >
                  <ChevronDown size={14} strokeWidth={1.8} />
                  {hasActiveFilters && <span className="at-filter-active-dot" aria-hidden="true" />}
                </button>
              ) : (
              <div className="at-globe-filterbar-stack pointer-events-auto flex flex-col items-center gap-1">
              <div className="at-globe-filterbar pointer-events-auto">
                {/* Search Input */}
                <div
                  className="at-search-wrap"
                  onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) setSearchFocused(false);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Escape') setSearchFocused(false);
                  }}
                >
                  <Search className="w-2.5 h-2.5 absolute left-2 top-1/2 -translate-y-1/2 text-slate-300/55 pointer-events-none" />
                  <input
                    type="text"
                    value={query}
                    onFocus={() => setSearchFocused(true)}
                    onChange={(e) => { setQuery(e.target.value); setSearchFocused(true); }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && searchFocused && query.trim() && filteredWorks.length) {
                        setSearchFocused(false);
                        onOpenRecord(filteredWorks[0]);
                      }
                    }}
                    placeholder={t(UI_TEXT.searchPlaceholder, lang)}
                    className="at-search-input"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 opacity-75 hover:opacity-100 text-white"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}

                  {searchFocused && query.trim().length > 0 && (
                    <div className="absolute left-0 top-full mt-2 w-[300px] rounded-2xl border border-white/15 bg-[#101620]/94 backdrop-blur-xl max-h-64 overflow-y-auto shadow-2xl z-40 p-1.5 space-y-0.5">
                      {filteredWorks.length === 0 ? (
                        <div className="px-3 py-4 text-center text-xs text-slate-300/70">
                          {L(lang, { es: 'Sin resultados con los filtros actuales.', en: 'No matches for active filters.', fr: 'Aucun résultat.', pt: 'Sem resultados.', de: 'Keine Treffer.', ar: 'لا توجد نتائج مطابقة.', zh: '未找到匹配项。' })}
                        </div>
                      ) : (
                        filteredWorks.slice(0, 8).map((w) => (
                          <button
                            key={w.id}
                            type="button"
                            onClick={() => { setSearchFocused(false); onOpenRecord(w); }}
                            className="w-full px-3 py-2 rounded-xl flex items-center justify-between text-left transition hover:bg-white/10 text-slate-100"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ background: w.hasFull3DStudio ? '#22c55e' : '#ef4444' }}
                              />
                              <WorkTypologyIcon work={w} className="w-3.5 h-3.5 opacity-70 shrink-0" />
                              <div className="min-w-0">
                                <div className="text-xs font-semibold truncate">{t(w.title, lang)}</div>
                                <div className="text-[10px] opacity-65 truncate">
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

                <span className="at-filter-divider hidden sm:block" aria-hidden="true" />

                {/* 4 Pill Dropdown Filters */}
                <span className="at-select-shell">
                  <select
                    value={eraFilter}
                    onChange={(e) => setEraFilter(e.target.value as 'ALL' | EraId)}
                    className="at-filter-select"
                    aria-label={L(lang, { es: 'Filtrar por época', en: 'Filter by era', fr: 'Époque', pt: 'Época', de: 'Epoche', ar: 'العصر', zh: '时期' })}
                  >
                    <option value="ALL">
                      {L(lang, { es: 'Todas las épocas', en: 'All eras', fr: 'Toutes les époques', pt: 'Todas as épocas', de: 'Alle Epochen', ar: 'جميع العصور', zh: '全部历史时期' })}
                    </option>
                    {ERAS.map((era) => (
                      <option key={era.id} value={era.id}>
                        {era.code} · {t(era.name, lang)}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={12} className="at-select-chev" />
                </span>

                <span className="at-select-shell">
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value as 'ALL' | ArchCategoryId)}
                    className="at-filter-select"
                    aria-label={L(lang, { es: 'Filtrar por tipología', en: 'Filter by typology', fr: 'Typologie', pt: 'Tipologia', de: 'Typologie', ar: 'النوع', zh: '类型' })}
                  >
                    {(Object.keys(CATEGORY_LABELS) as ('ALL' | ArchCategoryId)[]).map((cat) => (
                      <option key={cat} value={cat}>
                        {t(CATEGORY_LABELS[cat], lang)}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={12} className="at-select-chev" />
                </span>

                <span className="at-select-shell">
                  <select
                    value={architectFilter}
                    onChange={(e) => setArchitectFilter(e.target.value)}
                    className="at-filter-select max-w-[162px]"
                    aria-label={L(lang, { es: 'Filtrar por arquitecto', en: 'Filter by architect', fr: 'Architecte', pt: 'Arquiteto', de: 'Architekt', ar: 'المعماري', zh: '建筑师' })}
                  >
                    <option value="ALL">
                      {L(lang, { es: 'Todos los arquitectos', en: 'All architects', fr: 'Tous les architectes', pt: 'Todos os arquitetos', de: 'Alle Architekten', ar: 'جميع المعماريين', zh: '全部建筑师' })}
                    </option>
                    {architectOptions.map((a) => (
                      <option key={a} value={a}>{a}</option>
                    ))}
                  </select>
                  <ChevronDown size={12} className="at-select-chev" />
                </span>

                <span className="at-select-shell">
                  <select
                    value={distinctionFilter}
                    onChange={(e) => {
                      const next = e.target.value as DistinctionFilter;
                      setDistinctionFilter(next);
                      if (next === 'WONDERS' || next === 'WONDERS_MODERN' || next === 'WONDERS_ANCIENT') {
                        sceneRef.current?.flyTo(26.0, 22.0, 2.05, 0, 0);
                      }
                    }}
                    className="at-filter-select"
                    aria-label={L(lang, { es: 'Filtrar por distinción', en: 'Filter by distinction', fr: 'Distinction', pt: 'Distinção', de: 'Auszeichnung', ar: 'التصنيف', zh: '荣誉' })}
                  >
                    <option value="ALL">
                      {L(lang, { es: 'Todas las distinciones', en: 'All distinctions', fr: 'Toutes les distinctions', pt: 'Todas as distinções', de: 'Alle Auszeichnungen', ar: 'جميع التصنيفات', zh: '全部国际荣誉' })}
                    </option>
                    <option value="WONDERS">
                      ★ {L(lang, { es: 'Todas las Maravillas (14)', en: 'All World Wonders (14)', fr: 'Toutes les Merveilles (14)', pt: 'Todas as Maravilhas (14)', de: 'Alle Weltwunder (14)', ar: 'جميع العجائب (١٤)', zh: '全部世界奇迹 (14)' })}
                    </option>
                    <option value="WONDERS_MODERN">
                      ★ {L(lang, { es: 'Maravillas Modernas (7+1)', en: 'Modern Wonders (7+1)', fr: 'Merveilles Modernes (7+1)', pt: 'Maravilhas Modernas (7+1)', de: 'Neue Weltwunder (7+1)', ar: 'العجائب الحديثة (٧+١)', zh: '新七大奇迹 (7+1)' })}
                    </option>
                    <option value="WONDERS_ANCIENT">
                      ◇ {L(lang, { es: 'Maravillas Antiguas (7)', en: 'Ancient Wonders (7)', fr: 'Merveilles Antiques (7)', pt: 'Maravilhas Antigas (7)', de: 'Antike Weltwunder (7)', ar: 'العجائب القديمة (٧)', zh: '古代七大奇迹 (7)' })}
                    </option>
                    <option value="UNESCO">UNESCO</option>
                    <option value="PRITZKER">Pritzker</option>
                    <option value="DOCOMOMO">DOCOMOMO</option>
                  </select>
                  <ChevronDown size={12} className="at-select-chev" />
                </span>

                <span className="at-filter-divider hidden sm:block" aria-hidden="true" />

                {/* 4 Status Filter Pills */}
                <div className="at-status-group">
                  {(
                    [
                      { id: 'ALL', es: `Todas (${filteredWorks.length})`, en: `All (${filteredWorks.length})`, dot: null, titleEs: 'Mostrar todas las obras', titleEn: 'Show all works' },
                      { id: 'READY', es: '3D 360°', en: '3D 360°', dot: '#22c55e', titleEs: 'Obras con estudio 3D 360° interactivo', titleEn: 'Works with interactive 3D 360° studio' },
                      { id: 'PENDING', es: 'Pendiente', en: 'Pending', dot: '#ef4444', titleEs: 'Obras sin estudio 3D todavía', titleEn: 'Works pending 3D studio' },
                      { id: 'UNI', es: `UNI (${uniTotal})`, en: `UNI (${uniTotal})`, dot: '#a855f7', titleEs: 'Obras de obligado reconocimiento', titleEn: 'Mandatory recognition works' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      data-status-filter={opt.id}
                      title={lang === 'es' ? opt.titleEs : opt.titleEn}
                      onClick={() => setStatusFilter(opt.id)}
                      className={`at-status-chip ${statusFilter === opt.id ? 'is-active' : ''}`}
                    >
                      {opt.dot && (
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ background: opt.dot, boxShadow: `0 0 6px ${opt.dot}99` }}
                        />
                      )}
                      <span>{t(opt, lang)}</span>
                    </button>
                  ))}
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="at-status-chip"
                      title={L(lang, { es: 'Limpiar filtros', en: 'Clear filters', fr: 'Effacer', pt: 'Limpar', de: 'Zurücksetzen', ar: 'مسح', zh: '重置' })}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
              <button
                type="button"
                className="at-filter-collapse-btn pointer-events-auto"
                onClick={() => {
                  setSearchFocused(false);
                  setFiltersOpen(false);
                }}
                aria-expanded={true}
                title={L(lang, { es: 'Ocultar buscador y filtros', en: 'Hide search & filters', fr: 'Masquer les filtres', pt: 'Ocultar filtros', de: 'Filter ausblenden', ar: 'إخفاء الفلاتر', zh: '收起筛选' })}
              >
                <ChevronUp size={13} strokeWidth={1.8} />
              </button>
              </div>
              )}

              {/* Active City Cluster floating card (only visible after clicking a city cluster) */}
              {!suspended && syncedCityCluster && (
                <div className={`fixed right-4 top-[92px] flex flex-col items-end pointer-events-none z-30 ${dockCollapsed ? 'bottom-[56px]' : 'bottom-[248px]'}`}>
                  <GlobeCityWorksPalette
                    city={syncedCityCluster}
                    lang={lang}
                    dark={dark}
                    selectedWorkId={selectedWork?.id ?? null}
                    onOpenRecord={(w) => {
                      setSelectedWork(w);
                      ambientAudio.playSubtleClick();
                      onOpenRecord(w);
                    }}
                    onFocusWork={(w) => focusWork(w)}
                    onReframeCity={() => {
                      sceneRef.current?.fitWorksBounds(syncedCityCluster.works, {
                        maxZoom: 14.3,
                        pitch: 28,
                        bearing: -6,
                      });
                      ambientAudio.playSubtleClick();
                    }}
                    onClose={() => setSelectedCityCluster(null)}
                  />
                </div>
              )}
            </div>

            {/* OPTIONAL MAP TOOLS POPOVER (collapsed by default for clean reference-identical canvas) */}
            {mapToolsOpen && (
              <div className="at-map-tools-popover pointer-events-auto">
                <div className="flex items-center justify-between gap-3 px-1 pb-1 border-b border-white/10">
                  <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#e4c587]">
                    {L(lang, { es: 'Controles del Globo', en: 'Globe Controls', fr: 'Contrôles', pt: 'Controles', de: 'Steuerung', ar: 'أدوات', zh: '地球控制' })}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMapToolsOpen(false)}
                    className="p-1 text-slate-300 hover:text-white"
                  >
                    <X size={13} />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1 text-[11px]">
                  <Box className="w-3.5 h-3.5 mr-1 text-[#e4c587]" />
                  {(
                    [
                      { id: 'cutouts' as GlobeMarkerMode, es: 'Miniaturas 3D', en: '3D Cutouts' },
                      { id: 'pins' as GlobeMarkerMode, es: 'Pines', en: 'Pins' },
                    ]
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMarkerMode(m.id)}
                      className={`at-dock-pill ${markerMode === m.id ? 'is-active' : ''}`}
                    >
                      {lang === 'es' ? m.es : m.en}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-1 text-[11px]">
                  <Satellite className="w-3.5 h-3.5 mr-1 text-[#e4c587]" />
                  {(
                    [
                      { id: 'hybrid' as GlobeBasemapStyle, es: 'Editorial', en: 'Editorial' },
                      { id: 'satellite' as GlobeBasemapStyle, es: 'Satélite', en: 'Satellite' },
                      { id: 'canvas' as GlobeBasemapStyle, es: 'Mapa', en: 'Minimal' },
                    ]
                  ).map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setBasemap(b.id)}
                      className={`at-dock-pill ${basemap === b.id ? 'is-active' : ''}`}
                    >
                      {lang === 'es' ? b.es : b.en}
                    </button>
                  ))}
                </div>

                {worldEraId === 'present' && (
                  <div className="space-y-2 border-t border-white/10 pt-2">
                    <button type="button" className={`at-dock-pill gap-1 ${showCapitals ? 'is-active' : ''}`}
                      aria-pressed={showCapitals} onClick={() => setShowCapitals(v => !v)}>
                      <MapPin size={12} /> {capitalsLabel}
                    </button>
                    <input value={capitalQuery} onChange={e => setCapitalQuery(e.target.value)}
                      placeholder={L(lang, { es: 'Buscar capital o país', en: 'Find capital or country', fr: 'Chercher une capitale ou un pays', pt: 'Buscar capital ou país', de: 'Hauptstadt oder Land suchen', ar: 'ابحث عن عاصمة أو دولة', zh: '搜索首都或国家' })}
                      className="w-full rounded-md border border-white/15 bg-black/25 px-2 py-1.5 text-xs text-white" />
                    {capitalQuery.trim() && matchingCapitals.map(c => (
                      <button key={`${c.code}-${c.role}`} type="button" className="block w-full text-start text-xs text-slate-200 hover:text-[#e4c587]"
                        onClick={() => {
                          setShowCapitals(true);
                          sceneRef.current?.flyTo(c.lat, c.lng, 7, 0, 0, 1300);
                          setCapitalQuery('');
                          setMapToolsOpen(false);
                        }}>
                        {c.name[lang]} · {capitalCountryName(c.code, lang)}
                      </button>
                    ))}
                  </div>
                )}

                {showGhostControls && (
                  <div className="flex flex-wrap items-center gap-1 text-[11px]">
                    <AncientWonderIcon className="w-3.5 h-3.5 mr-1 text-[#c4b5fd]" />
                    {(
                      [
                        { id: '3d' as GhostOverlayMode, es: 'Silueta 3D', en: '3D Shadow' },
                        { id: '2d' as GhostOverlayMode, es: 'Planta 2D', en: '2D Plan' },
                        { id: 'off' as GhostOverlayMode, es: 'Ocultar', en: 'Hide' },
                      ]
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setGhostMode(m.id)}
                        className={`at-dock-pill ${ghostMode === m.id ? 'is-active' : ''}`}
                      >
                        {lang === 'es' ? m.es : m.en}
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-1">
                  {[
                    { label: { es: 'Europa', en: 'Europe' }, lat: 46.8, lng: 10.5, z: 4.85, p: 8 },
                    { label: { es: 'Roma', en: 'Rome' }, lat: 41.894, lng: 12.482, z: 13.8, p: 42, cityMatch: 'Roma' },
                    { label: { es: 'N. África', en: 'N. Africa' }, lat: 34.8, lng: 6.2, z: 4.65, p: 10 },
                    { label: { es: 'Atenas', en: 'Athens' }, lat: 37.9718, lng: 23.7266, z: 16.5, p: 45, cityMatch: 'Atenas' },
                    { label: { es: 'América', en: 'Americas' }, lat: 24.0, lng: -80.0, z: 2.75, p: 0 },
                    { label: { es: 'Asia', en: 'Asia' }, lat: 34.5, lng: 112.0, z: 3.35, p: 0 },
                  ].map((r) => (
                    <button
                      key={r.label.es}
                      type="button"
                      onClick={() => handleQuickRegionJump(r)}
                      className="at-dock-pill"
                    >
                      {t(r.label, lang)}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1 pt-1 border-t border-white/10">
                  <button type="button" onClick={() => { setMapToolsOpen(false); openReference(); }} className="at-dock-pill gap-1">
                    <Crosshair size={12} /> {referenceLabel}
                  </button>
                  <button type="button" onClick={() => sceneRef.current?.zoomBy(1.35)} className="at-dock-pill" aria-label="Zoom +">
                    <Plus size={13} />
                  </button>
                  <button type="button" onClick={() => sceneRef.current?.zoomBy(-1.35)} className="at-dock-pill" aria-label="Zoom -">
                    <Minus size={13} />
                  </button>
                  <button type="button" onClick={() => sceneRef.current?.togglePitch()} className="at-dock-pill gap-1">
                    <Compass size={12} /> 3D
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedWork(null);
                      setSelectedCityCluster(null);
                      sceneRef.current?.resetGlobalView();
                    }}
                    className="at-dock-pill"
                    aria-label={t(UI_TEXT.resetView, lang)}
                  >
                    <RotateCcw size={12} />
                  </button>
                </div>
              </div>
            )}

            {/* UNIFIED 3-COLUMN BOTTOM FROSTED GLASS DOCK (collapsible via top-center arrow) */}
            {dockCollapsed ? (
              <div className="at-dock-restore-wrap pointer-events-none">
                <button
                  type="button"
                  className="at-dock-handle-pill pointer-events-auto"
                  onClick={() => setDockCollapsed(false)}
                  aria-expanded={false}
                  title={L(lang, { es: 'Mostrar panel inferior', en: 'Show bottom dock', fr: 'Afficher le panneau', pt: 'Mostrar painel', de: 'Panel einblenden', ar: 'إظهار اللوحة', zh: '展开底部面板' })}
                >
                  <ChevronUp size={15} strokeWidth={1.8} />
                </button>
              </div>
            ) : (
            <section dir={rtl ? 'rtl' : 'ltr'} className="at-globe-dock pointer-events-auto">
              <button
                type="button"
                className="at-dock-collapse-btn"
                onClick={() => {
                  setDockCollapsed(true);
                  setMapToolsOpen(false);
                }}
                aria-expanded={true}
                title={L(lang, { es: 'Ocultar panel inferior', en: 'Hide bottom dock', fr: 'Masquer le panneau', pt: 'Ocultar painel', de: 'Panel ausblenden', ar: 'إخفاء اللوحة', zh: '收起底部面板' })}
              >
                <ChevronDown size={14} strokeWidth={1.8} />
              </button>
              {/* COLUMN 1: VIAJE EN EL TIEMPO */}
              <div className="at-dock-col" data-harq-timetravel-palette>
                <div>
                  <div className="at-dock-kicker">{t(UI_TEXT.timeTravelTitle, lang)}</div>
                  <div className="at-dock-serif-title">{activeWorld.epigraphTitle}</div>
                  <div className="at-dock-subtitle">{activeWorld.spanLabel}</div>
                </div>

                <div className="at-pill-row" role="tablist">
                  {(['roma', 'marruecos', 'espana', 'reino-unido', 'francia'] as HistoricalWorldId[]).map((id) => {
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
                        onClick={() => setWorldId(id)}
                        className={`at-dock-pill ${active ? 'is-active' : ''}`}
                      >
                        {shortLabel}
                      </button>
                    );
                  })}
                </div>

                <span className="at-select-shell is-full">
                  <select
                    value={worldId}
                    onChange={(e) => setWorldId(e.target.value as HistoricalWorldId)}
                    aria-label={L(lang, { es: 'Civilización histórica (9 mundos)', en: 'Historical civilization (9 worlds)', fr: 'Civilisation (9 mondes)', pt: 'Civilização (9 mundos)', de: 'Zivilisation (9 Welten)', ar: 'الحضارة التاريخية', zh: '历史文明' })}
                    className="at-dock-select"
                  >
                    {HISTORICAL_WORLD_ORDER.map((id) => {
                      const meta = HISTORICAL_WORLDS[id];
                      return (
                        <option key={id} value={id}>
                          {meta.code} · {t(meta.title, lang)} ({meta.epochs.length})
                        </option>
                      );
                    })}
                  </select>
                  <ChevronDown size={13} className="at-select-chev" />
                </span>

                <div className="flex items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => enterHistoricalDocumentary(worldId)}
                    className="at-gold-cta flex-[1.45] min-w-0"
                  >
                    <span className="truncate">{t(UI_TEXT.docSimBtn, lang)}</span>
                    <Play size={11} className="fill-current shrink-0" />
                  </button>
                  <button
                    type="button"
                    onClick={() => enterHistoricalExplore(worldId)}
                    className="at-ghost-cta flex-1 min-w-0"
                  >
                    <span className="truncate">{t(UI_TEXT.exploreEpochBtn, lang)}</span>
                    <ArrowRight size={13} className="shrink-0" />
                  </button>
                </div>

                <div className="at-dock-foot">
                  {activeWorld.code} · {activeWorld.epochs.length}{' '}
                  {L(lang, { es: 'etapas', en: 'stages', fr: 'étapes', pt: 'etapas', de: 'Phasen', ar: 'مراحل', zh: '阶段' })} | {activeWorld.spanLabel}
                </div>
              </div>

              {/* COLUMN 2: ÉPOCAS DEL MUNDO · GLOBO + ESCALA GLOBAL · PAÍSES */}
              <div className="at-dock-col" data-harq-world-era-palette>
                <div>
                  <div className="at-dock-kicker">
                    {L(lang, {
                      es: 'ÉPOCAS DEL MUNDO · GLOBO',
                      en: 'WORLD ERAS · LIVE GLOBE',
                      fr: 'ÉPOQUES DU MONDE · GLOBE',
                      pt: 'ÉPOCAS DO MUNDO · GLOBO',
                      de: 'WELTEPOCHEN · GLOBUS',
                      ar: 'عصور العالم · الكرة',
                      zh: '世界历史时期 · 同步地球',
                    })}
                  </div>
                  <div className="at-dock-title truncate">{t(activeWorldEra.title, lang)}</div>
                </div>

                <div className="at-era-grid" role="tablist">
                  {WORLD_ERA_SNAPSHOTS.map((snap) => {
                    const on = snap.id === activeWorldEra.id;
                    return (
                      <button
                        key={snap.id}
                        type="button"
                        role="tab"
                        aria-selected={on}
                        data-world-era-btn={snap.id}
                        onClick={() => {
                          setWorldEraId(snap.id);
                          ambientAudio.playSubtleClick();
                        }}
                        className={`at-dock-pill ${on ? 'is-active' : ''}`}
                      >
                        {t(snap.shortLabel, lang)}
                      </button>
                    );
                  })}
                </div>

                <div className="text-[10.5px] text-slate-300/80 pt-0.5">
                  {activeWorldEra.id !== 'present'
                    ? L(lang, {
                        es: `Obras existentes ≤ ${activeWorldEra.maxWorkYear < 0 ? `${Math.abs(activeWorldEra.maxWorkYear)} a.C.` : activeWorldEra.maxWorkYear}: `,
                        en: `Works built ≤ ${activeWorldEra.maxWorkYear < 0 ? `${Math.abs(activeWorldEra.maxWorkYear)} BC` : activeWorldEra.maxWorkYear}: `,
                        fr: `Œuvres ≤ ${activeWorldEra.maxWorkYear}: `,
                        pt: `Obras ≤ ${activeWorldEra.maxWorkYear}: `,
                        de: `Werke ≤ ${activeWorldEra.maxWorkYear}: `,
                        ar: 'المعالم القائمة: ',
                        zh: '同期已建作品：',
                      })
                    : L(lang, {
                        es: 'Catálogo cronológico completo: ',
                        en: 'Full chronological catalog: ',
                        fr: 'Catalogue complet : ',
                        pt: 'Catálogo completo: ',
                        de: 'Gesamtkatalog: ',
                        ar: 'الأرشيف الكامل: ',
                        zh: '全部年代作品：',
                      })}
                  <strong className="font-semibold text-[#e8cf9a] tabular-nums">
                    {filteredWorks.length} / {WORKS.length}
                  </strong>
                </div>

                <div className="at-legend-subcard">
                  <div className="flex items-center justify-between gap-2">
                    <span className="at-dock-kicker" style={{ fontSize: '9.5px', color: 'rgba(232,238,246,0.88)' }}>
                      {TIER_LABELS[zoomTier][lang]}
                    </span>
                    <button
                      type="button"
                      className="at-map-tools-fab"
                      onClick={() => setMapToolsOpen((v) => !v)}
                      title={L(lang, { es: 'Capas, regiones y zoom', en: 'Layers, regions & zoom', fr: 'Couches et zoom', pt: 'Camadas e zoom', de: 'Ebenen & Zoom', ar: 'الطبقات والتكبير', zh: '图层与缩放' })}
                    >
                      <SlidersHorizontal size={11} />
                    </button>
                  </div>
                  <div className="text-[10px] text-slate-300/68 leading-tight">
                    {lang === 'es'
                      ? zoomTier === 'global'
                        ? 'Haz zoom o clic sobre un país'
                        : TIER_LABELS[zoomTier].hintEs
                      : TIER_LABELS[zoomTier].hintEn}
                  </div>
                  <div className="at-legend-subcard-row">
                    {worldEraId === 'present' && (
                      <button type="button" aria-pressed={showCapitals} onClick={() => setShowCapitals(v => !v)}
                        className={`inline-flex items-center gap-1.5 ${showCapitals ? 'text-[#e8cf9a]' : 'text-slate-400'}`}>
                        <MapPin size={12} /> {capitalsLabel}
                      </button>
                    )}
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#22c55e] shadow-[0_0_6px_rgba(34,197,94,0.7)]" />
                      <span>3D 360° ({readyTotal})</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#ef4444] shadow-[0_0_6px_rgba(239,68,68,0.6)]" />
                      <span>
                        {L(lang, { es: 'Pendiente', en: 'Planned', fr: 'À venir', pt: 'Em preparação', de: 'Geplant', ar: 'قيد الإعداد', zh: '筹备中' })} ({pendingTotal})
                      </span>
                    </span>
                    {modernWondersCount > 0 && (
                      <span className="inline-flex items-center gap-1 text-[#d8c49c]">
                        <ModernWonderIcon className="w-3 h-3" />
                        <span>({modernWondersCount})</span>
                      </span>
                    )}
                    {ancientWondersCount > 0 && (
                      <span className="inline-flex items-center gap-1 text-slate-300/85">
                        <AncientWonderIcon className="w-3 h-3" />
                        <span>({ancientWondersCount})</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* COLUMN 3: ARCHITOOL · COMPARADOR */}
              <div className="at-dock-col" data-harq-globe-comparator>
                <div>
                  <div className="at-dock-kicker">
                    ARCHITOOL ·{' '}
                    {L(lang, { es: 'COMPARADOR', en: 'COMPARATOR', fr: 'COMPARATEUR', pt: 'COMPARADOR', de: 'VERGLEICH', ar: 'المقارن', zh: '对比' })}
                  </div>
                  <div className="at-dock-title">
                    {L(lang, {
                      es: 'Escala en el Globo',
                      en: 'Scale on the Globe',
                      fr: 'Échelle sur le Globe',
                      pt: 'Escala no Globo',
                      de: 'Maßstab am Globus',
                      ar: 'المقارنة على الكرة',
                      zh: '地球仪尺度对比',
                    })}
                  </div>
                </div>

                <div className="at-comp-cards">
                  {([0, 1] as const).map((slotIdx) => {
                    const work = slotIdx === 0 ? compWorkA : compWorkB;
                    const height = slotIdx === 0 ? compHA : compHB;
                    const isPicking = pickingCompareSlot === slotIdx;
                    const onChange = slotIdx === 0 ? setCompareSlotA : setCompareSlotB;
                    return (
                      <div
                        key={slotIdx}
                        className={`at-comp-card ${isPicking ? 'is-picking' : ''}`}
                        data-compare-slot={slotIdx + 1}
                      >
                        <button
                          type="button"
                          className="at-comp-thumb"
                          onClick={() => work && focusWork(work)}
                          title={work ? t(work.city, lang) : ''}
                        >
                          {work && <img src={work.image} alt="" />}
                        </button>
                        <div className="at-comp-info">
                          <span className="at-comp-metric">
                            #{slotIdx + 1} {height.toFixed(1).replace('.', ',')} m
                          </span>
                          <span className="at-comp-name">
                            {work ? `${t(work.title, lang)} · ${t(work.city, lang)}` : ''}
                          </span>
                          <span className="at-comp-date">{work ? t(work.dateLabel, lang) : ''}</span>
                        </div>
                        <select
                          className="at-comp-select-overlay"
                          value={work?.id ?? ''}
                          onChange={(e) => onChange(e.target.value)}
                          aria-label={`Comparador #${slotIdx + 1}`}
                        >
                          {sortedCompWorks.map((w) => (
                            <option key={w.id} value={w.id}>
                              {t(w.title, lang)} · {t(w.city, lang)}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          className={`at-comp-pick-btn ${isPicking ? 'is-active' : ''}`}
                          onClick={() => setPickingCompareSlot(isPicking ? null : slotIdx)}
                          title={L(lang, {
                            es: 'Elegir haciendo clic en el globo',
                            en: 'Pick by clicking on the globe',
                            fr: 'Choisir sur le globe',
                            pt: 'Escolher no globo',
                            de: 'Auf Globus wählen',
                            ar: 'اختيار من الكرة',
                            zh: '在地球仪上点选',
                          })}
                        >
                          <Globe2 size={12} />
                        </button>
                      </div>
                    );
                  })}
                </div>

                <div className="at-comp-ratio-row mt-auto">
                  <span>1 : {compRatio}x</span>
                  <span className="at-comp-ratio-line" aria-hidden="true" />
                  <span>{compDistKm.toLocaleString(lang === 'en' ? 'en-US' : 'es-ES')} km</span>
                </div>

                <button
                  type="button"
                  className="at-gold-cta w-full"
                  onClick={() => {
                    setPickingCompareSlot(null);
                    setCompareOpen(true);
                  }}
                >
                  <span>
                    {L(lang, {
                      es: 'Abrir Comparador VFX',
                      en: 'Open VFX Comparator',
                      fr: 'Ouvrir Comparateur VFX',
                      pt: 'Abrir Comparador VFX',
                      de: 'VFX-Vergleich öffnen',
                      ar: 'فتح المقارن VFX',
                      zh: '打开 VFX 对比台',
                    })}
                  </span>
                  <ArrowRight size={13} />
                </button>
              </div>
            </section>
            )}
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

      {/* Keep the point and grid in place while its work record is open. */}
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
          onWork={onOpenRecord}
        />
      )}
      <ComparatorOverlay
        open={compareOpen}
        initialIds={[compareSlotA, compareSlotB]}
        lang={lang}
        onClose={() => setCompareOpen(false)}
        onOpenWork3D={onOpenWork3D}
      />
    </div>
  );
};
