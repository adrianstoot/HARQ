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
  Pause,
  Play,
  Plus,
  Repeat,
  RotateCcw,
  Satellite,
  Search,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import './globeHud.css';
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
import { GlobeMonumentSheet } from '@/components/ui/GlobeMonumentSheet';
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
  onBack?: () => void;
  onNavigateSection?: (section: 'cities' | 'catalog' | 'start') => void;
}

const TIMELINE_MIN = -2000;
const TIMELINE_MAX = 2026;
const TIMELINE_STEPS = [10, 50, 100, 250] as const;

function OrganicWingSvg({ side }: { side: 'left' | 'right' }) {
  const gradId = `hqWingGrad-${side}`;
  const fillId = `hqWingFill-${side}`;
  const rim = side === 'left'
    ? 'M 42 18 C 96 38, 184 36, 232 18 C 258 18, 272 54, 266 96 C 258 164, 258 456, 266 524 C 272 566, 258 602, 232 602 C 184 584, 96 582, 42 602 C 18 602, 8 566, 14 524 C 22 456, 22 164, 14 96 C 8 54, 18 18, 42 18 Z'
    : 'M 48 18 C 96 36, 184 38, 238 18 C 262 18, 272 54, 266 96 C 258 164, 258 456, 266 524 C 272 566, 262 602, 238 602 C 184 582, 96 584, 48 602 C 22 602, 8 566, 14 524 C 22 456, 22 164, 14 96 C 8 54, 22 18, 48 18 Z';
  return (
    <svg className="hq-gwing-svg" viewBox="0 0 280 620" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#9cd0ff" stopOpacity="0.88" />
          <stop offset="48%" stopColor="#5a8fc8" stopOpacity="0.45" />
          <stop offset="86%" stopColor="#e8c882" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#9cd0ff" stopOpacity="0.55" />
        </linearGradient>
        <radialGradient id={fillId} cx="50%" cy="18%" r="82%">
          <stop offset="0%" stopColor="#162942" stopOpacity="0.6" />
          <stop offset="65%" stopColor="#0a1322" stopOpacity="0.58" />
          <stop offset="100%" stopColor="#070d18" stopOpacity="0.66" />
        </radialGradient>
      </defs>
      <path d={rim} fill={`url(#${fillId})`} stroke={`url(#${gradId})`} strokeWidth="1.4" />
      <path d={rim} fill="none" stroke="#9cd0ff" strokeOpacity="0.16" strokeWidth="6" />
    </svg>
  );
}

function CurvedWaveSlider({
  value,
  min,
  max,
  step = 1,
  label,
  onChange,
}: {
  value: number;
  min: number;
  max: number;
  step?: number;
  label: string;
  onChange: (next: number) => void;
}) {
  const ratio = Math.max(0, Math.min(1, (value - min) / Math.max(1, max - min)));
  const tx = 6 + ratio * 188;
  const ty = 18 + Math.sin(ratio * Math.PI * 2 - 0.5) * 6.5;
  return (
    <div className="hq-wave-slider">
      <svg viewBox="0 0 200 34" aria-hidden="true">
        <path
          d="M 6 18 C 52 5, 108 32, 194 16"
          fill="none"
          stroke="rgba(162, 206, 255, 0.3)"
          strokeWidth="1.2"
        />
        <path
          d="M 6 16 C 58 31, 138 4, 194 20"
          fill="none"
          stroke="rgba(232, 198, 128, 0.58)"
          strokeWidth="1.5"
        />
        <circle cx={tx} cy={ty} r="7.5" fill="rgba(232,198,128,0.22)" />
        <circle cx={tx} cy={ty} r="3.8" fill="#fff4d6" stroke="#e4c587" strokeWidth="1.4" />
      </svg>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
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
  onBack,
  onNavigateSection,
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
  const [leftRailOpen, setLeftRailOpen] = useState(() => (typeof window !== 'undefined' ? window.innerWidth >= 1060 : true));
  const [rightRailOpen, setRightRailOpen] = useState(() => (typeof window !== 'undefined' ? window.innerWidth >= 1140 : false));
  const [timelineYear, setTimelineYear] = useState<number>(TIMELINE_MAX);
  const [dataDensity, setDataDensity] = useState<1 | 2 | 3>(3);
  const [timelineResIdx, setTimelineResIdx] = useState<number>(1);
  const [timelinePlaying, setTimelinePlaying] = useState(false);
  const [timelineLoop, setTimelineLoop] = useState(false);
  const [liveCoords, setLiveCoords] = useState('41.899° N, 12.477° E');
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const lastCoordsUiAtRef = useRef<number>(0);
  const timelineStep = TIMELINE_STEPS[timelineResIdx] ?? 50;
  const [inlineSheetWork, setInlineSheetWork] = useState<WorkItem | null>(null);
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
      if (dataDensity === 1 && !w.hasFull3DStudio && !w.wonderKind) return false;
      if (dataDensity === 2 && !w.hasFull3DStudio && !w.isMandatoryRecognition && !w.wonderKind) return false;
      if (timelineYear < TIMELINE_MAX && w.yearSort > timelineYear) return false;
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
  }, [query, eraFilter, categoryFilter, architectFilter, distinctionFilter, statusFilter, dataDensity, timelineYear, activeWorldEra, lang]);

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
        // Stay on the same Globe view: dive sky → street beside the monument & unfold layered sheet
        setSelectedWork(work);
        setSelectedCityCluster(null);
        setInlineSheetWork(work);
        sceneRef.current?.diveToWork(work, true);
        ambientAudio.playSubtleClick();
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
          const now = Date.now();
          if (now - lastCoordsUiAtRef.current > 140) {
            lastCoordsUiAtRef.current = now;
            setLiveCoords(`${Math.abs(cam.lat).toFixed(4)}° ${cam.lat < 0 ? 'S' : 'N'}, ${Math.abs(cam.lng).toFixed(4)}° ${cam.lng < 0 ? 'W' : 'E'}`);
          }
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

  // Listen to minimal search icon in TitleBar
  useEffect(() => {
    const onFocusSearch = () => {
      setLeftRailOpen(true);
      window.setTimeout(() => searchInputRef.current?.focus(), 60);
    };
    window.addEventListener('harq:globe-focus-search', onFocusSearch);
    return () => window.removeEventListener('harq:globe-focus-search', onFocusSearch);
  }, []);

  // Live bottom timeline playback (-2000 a.C. -> 2026) driven by timelineStep
  useEffect(() => {
    if (!timelinePlaying || historicalMode || suspended) return;
    const id = window.setInterval(() => {
      setTimelineYear((cur) => {
        const next = cur + timelineStep;
        if (next >= TIMELINE_MAX) {
          if (timelineLoop) return TIMELINE_MIN;
          setTimelinePlaying(false);
          return TIMELINE_MAX;
        }
        return next;
      });
    }, 320);
    return () => window.clearInterval(id);
  }, [timelinePlaying, timelineLoop, timelineStep, historicalMode, suspended]);

  useEffect(() => {
    sceneRef.current?.setGhostMode(ghostMode);
  }, [ghostMode]);

  // Sync timeline scrubber year to the closest documented world empire snapshot & era ambience
  useEffect(() => {
    if (timelineYear >= 2020) {
      if (worldEraId !== 'present') setWorldEraId('present');
    } else {
      const candidates = WORLD_ERA_SNAPSHOTS.filter((s) => s.id !== 'present');
      let best = candidates[0];
      let bestDiff = Math.abs(best.year - timelineYear);
      for (const s of candidates) {
        const d = Math.abs(s.year - timelineYear);
        if (d < bestDiff) {
          best = s;
          bestDiff = d;
        }
      }
      if (best.id !== worldEraId) setWorldEraId(best.id);
    }
    if (!historicalMode) {
      if (eraFilter === 'maravillas' || eraFilter === 'antiguedad-oriental' || timelineYear <= -500) ambientAudio.setScene('era-antiquity');
      else if (eraFilter === 'grecia' || eraFilter === 'roma' || (timelineYear > -500 && timelineYear <= 476)) ambientAudio.setScene('era-classical');
      else if (eraFilter === 'edad-media' || eraFilter === 'renacimiento' || eraFilter === 'barroco' || (timelineYear > 476 && timelineYear <= 1800)) ambientAudio.setScene('era-medieval');
      else if (eraFilter === 'industrial-vanguardias' || eraFilter === 'movimiento-moderno' || (timelineYear > 1800 && timelineYear <= 1980)) ambientAudio.setScene('era-modern');
      else ambientAudio.setScene('menu');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timelineYear, eraFilter, historicalMode]);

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
    setTimelineYear(2026);
    setWorldEraId('present');
  };

  const focusWork = (w: WorkItem) => {
    setSelectedWork(w);
    setSelectedCityCluster(null);
    setInlineSheetWork(w);
    setSearchFocused(false);
    sceneRef.current?.diveToWork(w, true);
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
          /* ═══════════════ HARQ GLOBO 360° · ORGANIC GLASS WINGS + LIVE GOLDEN TIMELINE ═══════════════ */
          <>
            {/* LEFT ORGANIC GLASS WING: FILTROS DE ÉPOCAS, CIUDADES, OBRAS & VOLVER */}
            <div className="hq-gwing-wrap is-left">
              {!leftRailOpen ? (
                <button
                  type="button"
                  data-harq-left-toggle
                  onClick={() => setLeftRailOpen(true)}
                  className="hq-gwing-toggle"
                >
                  <SlidersHorizontal size={13} />
                  <span>{L(lang, { es: 'Épocas', en: 'Eras', fr: 'Époques', pt: 'Épocas', de: 'Epochen', ar: 'العصور', zh: '时代' })}</span>
                  {hasActiveFilters && <span className="w-2 h-2 rounded-full bg-[#e4c587]" />}
                </button>
              ) : (
                <aside
                  dir={rtl ? 'rtl' : 'ltr'}
                  data-harq-left-rail
                  className="hq-gwing is-left"
                >
                  <OrganicWingSvg side="left" />
                  <div className="hq-gwing-glass" aria-hidden="true" />

                  <div className="hq-gwing-inner">
                    <div className="hq-gwing-head-row">
                      <span className="hq-gwing-label">
                        {L(lang, { es: 'Filtros', en: 'Filters', fr: 'Filtres', pt: 'Filtros', de: 'Filter', ar: 'المرشحات', zh: '筛选' })}
                      </span>
                      <button
                        type="button"
                        className="hq-gwing-collapse"
                        onClick={() => setLeftRailOpen(false)}
                        aria-label={t(UI_TEXT.closeLabel, lang)}
                      >
                        <X size={12} />
                      </button>
                    </div>

                    <select
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value as 'ALL' | ArchCategoryId)}
                      className="hq-gwing-select"
                      aria-label={lang === 'es' ? 'Tipología arquitectónica' : 'Architectural typology'}
                    >
                      {(Object.keys(CATEGORY_LABELS) as ('ALL' | ArchCategoryId)[]).map((cat) => (
                        <option key={cat} value={cat} className="bg-[#0b121f]">{t(CATEGORY_LABELS[cat], lang)}</option>
                      ))}
                    </select>

                    <div className="relative">
                      <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#e4c587]/75 pointer-events-none" />
                      <input
                        ref={searchInputRef}
                        type="text"
                        value={query}
                        onFocus={() => setSearchFocused(true)}
                        onChange={(e) => { setQuery(e.target.value); setSearchFocused(true); }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && query.trim() && filteredWorks.length) {
                            setSearchFocused(false);
                            focusWork(filteredWorks[0]);
                          }
                        }}
                        placeholder={L(lang, { es: 'Buscar obra o ciudad…', en: 'Search work or city…', fr: 'Chercher…', pt: 'Buscar…', de: 'Suchen…', ar: 'بحث…', zh: '搜索…' })}
                        className="hq-gwing-search"
                      />
                      {query && (
                        <button type="button" onClick={() => setQuery('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-300">
                          <X size={12} />
                        </button>
                      )}
                      {searchFocused && query.trim().length > 0 && filteredWorks.length > 0 && (
                        <div className="mt-1.5 rounded-xl border border-white/15 bg-[#0c1424]/95 max-h-40 overflow-y-auto p-1 space-y-0.5">
                          {filteredWorks.slice(0, 6).map((w) => (
                            <button
                              key={w.id}
                              type="button"
                              onClick={() => focusWork(w)}
                              className="w-full px-2 py-1.5 rounded-lg text-left hover:bg-[#e4c587]/15 transition flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <div className="text-[11px] font-medium truncate text-white">{t(w.title, lang)}</div>
                                <div className="text-[9.5px] opacity-65 truncate">{t(w.city, lang)} · {t(w.dateLabel, lang)}</div>
                              </div>
                              <ArrowUpRight size={11} className="text-[#e4c587] shrink-0" />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="space-y-0.5">
                      <button
                        type="button"
                        onClick={() => setEraFilter('ALL')}
                        className={`hq-era-item ${eraFilter === 'ALL' ? 'is-active' : ''}`}
                      >
                        <span>{L(lang, { es: 'Todas las épocas', en: 'All eras', fr: 'Toutes', pt: 'Todas', de: 'Alle', ar: 'الكل', zh: '全部' })}</span>
                        <span className="text-[10px] font-mono opacity-65">{filteredWorks.length}</span>
                      </button>
                      {ERAS.map((era) => {
                        const active = eraFilter === era.id;
                        return (
                          <button
                            key={era.id}
                            type="button"
                            data-era-chip={era.id}
                            onClick={() => setEraFilter(active ? 'ALL' : era.id)}
                            className={`hq-era-item ${active ? 'is-active' : ''}`}
                          >
                            <span className="truncate">{t(era.name, lang)}</span>
                            <span className="text-[9.5px] font-mono opacity-55 shrink-0">{era.code}</span>
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        className="hq-era-item"
                        onClick={() => onNavigateSection?.('cities')}
                      >
                        <span>{t(UI_TEXT.navCities, lang)}</span>
                        <ArrowRight size={11} className="opacity-60" />
                      </button>
                      <button
                        type="button"
                        className="hq-era-item"
                        onClick={() => onNavigateSection?.('catalog')}
                      >
                        <span>{t(UI_TEXT.navWorks, lang)}</span>
                        <ArrowRight size={11} className="opacity-60" />
                      </button>
                    </div>

                    <div className="pt-2 border-t border-white/10 space-y-1.5">
                      <div className="flex flex-wrap gap-1">
                        {(
                          [
                            { id: 'ALL', label: lang === 'es' ? 'Todas' : 'All' },
                            { id: 'READY', label: '3D 360°' },
                            { id: 'PENDING', label: lang === 'es' ? 'Archivo' : 'Archive' },
                            { id: 'UNI', label: `UNI (${uniTotal})` },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setStatusFilter(opt.id)}
                            className={`hq-gpill ${statusFilter === opt.id ? 'is-active' : ''}`}
                          >
                            {opt.label}
                          </button>
                        ))}
                        {(hasActiveFilters || timelineYear < TIMELINE_MAX || dataDensity < 3) && (
                          <button
                            type="button"
                            onClick={() => {
                              clearFilters();
                              setDataDensity(3);
                              setTimelinePlaying(false);
                            }}
                            className="hq-gpill"
                          >
                            {lang === 'es' ? 'Limpiar' : 'Reset'}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-white/10 space-y-1.5">
                      <span className="hq-gwing-label block">
                        {t(UI_TEXT.timeTravelTitle, lang)}
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {(['roma', 'marruecos', 'espana', 'reino-unido', 'francia'] as HistoricalWorldId[]).map((id) => (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setWorldId(id)}
                            className={`hq-gpill ${id === worldId ? 'is-active' : ''}`}
                          >
                            {id === 'roma' ? 'Roma' : id === 'marruecos' ? 'Marruecos' : id === 'espana' ? 'España' : id === 'reino-unido' ? 'UK' : 'Francia'}
                          </button>
                        ))}
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => enterHistoricalDocumentary(worldId)}
                          className="flex-1 py-1.5 px-2 rounded-full bg-gradient-to-b from-[#e7cc94] to-[#b8914f] text-[#141008] text-[10.5px] font-semibold flex items-center justify-center gap-1"
                        >
                          <Play size={10} className="fill-current" />
                          <span>{lang === 'es' ? 'Simular' : 'Play'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => enterHistoricalExplore(worldId)}
                          className="flex-1 py-1.5 px-2 rounded-full border border-white/20 text-[10.5px] text-white hover:border-[#e4c587]/60"
                        >
                          {lang === 'es' ? 'Explorar' : 'Explore'}
                        </button>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    data-harq-globe-back
                    className="hq-gwing-back mt-2"
                    onClick={() => {
                      if (inlineSheetWork) {
                        setInlineSheetWork(null);
                        setSelectedWork(null);
                        sceneRef.current?.setSelectedWorkId(null);
                      } else if (selectedCityCluster) {
                        setSelectedCityCluster(null);
                      } else if (onBack) {
                        onBack();
                      } else {
                        onNavigateSection?.('start');
                      }
                    }}
                  >
                    {lang === 'es' ? 'VOLVER' : 'BACK'}
                  </button>
                </aside>
              )}
            </div>

            {/* RIGHT ORGANIC GLASS WING: VISUALIZACIÓN, FILTROS, DENSIDAD, RESOLUCIÓN, MODO VISUAL */}
            <div className="hq-gwing-wrap is-right">
              {!suspended && inlineSheetWork ? (
                <GlobeMonumentSheet
                  work={inlineSheetWork}
                  lang={lang}
                  dark={dark}
                  onClose={() => {
                    setInlineSheetWork(null);
                    setSelectedWork(null);
                    sceneRef.current?.setSelectedWorkId(null);
                  }}
                  onOpenFullRecord={(w) => {
                    setSelectedWork(w);
                    onOpenRecord(w);
                  }}
                  onOpen3D={onOpenWork3D}
                  onCompare={(w) => {
                    setCompareSlotA(w.id);
                    setCompareOpen(true);
                  }}
                />
              ) : !suspended && syncedCityCluster ? (
                <GlobeCityWorksPalette
                  city={syncedCityCluster}
                  lang={lang}
                  dark={dark}
                  selectedWorkId={selectedWork?.id ?? null}
                  onOpenRecord={(w) => focusWork(w)}
                  onFocusWork={(w) => focusWork(w)}
                  onReframeCity={() => {
                    sceneRef.current?.fitWorksBounds(syncedCityCluster.works, {
                      maxZoom: 14.3,
                      pitch: 42,
                      bearing: -6,
                    });
                    ambientAudio.playSubtleClick();
                  }}
                  onClose={() => setSelectedCityCluster(null)}
                />
              ) : !rightRailOpen ? (
                <button
                  type="button"
                  data-harq-right-toggle
                  onClick={() => setRightRailOpen(true)}
                  className="hq-gwing-toggle"
                >
                  <Compass size={13} />
                  <span>{L(lang, { es: 'Visualización', en: 'Display', fr: 'Affichage', pt: 'Visualização', de: 'Ansicht', ar: 'العرض', zh: '显示' })}</span>
                </button>
              ) : (
                <aside
                  dir={rtl ? 'rtl' : 'ltr'}
                  data-harq-right-rail
                  className="hq-gwing is-right"
                >
                  <OrganicWingSvg side="right" />
                  <div className="hq-gwing-glass" aria-hidden="true" />

                  <div className="hq-gwing-inner">
                    <div className="hq-gwing-head-row">
                      <span className="hq-gwing-label">
                        {lang === 'es' ? 'Visualización' : 'Visualization'}
                      </span>
                      <button
                        type="button"
                        className="hq-gwing-collapse"
                        onClick={() => setRightRailOpen(false)}
                        aria-label={t(UI_TEXT.closeLabel, lang)}
                      >
                        <X size={12} />
                      </button>
                    </div>

                    <div className="hq-gwing-coords" dir="ltr" data-harq-live-coords>
                      {liveCoords}
                    </div>

                    <div className="space-y-1.5 pt-1">
                      <span className="hq-gwing-label block">{lang === 'es' ? 'Filtros' : 'Filters'}</span>
                      <div className="flex flex-wrap gap-1">
                        <button
                          type="button"
                          aria-pressed={showCapitals}
                          onClick={() => setShowCapitals((v) => !v)}
                          className={`hq-gpill ${showCapitals ? 'is-active' : ''}`}
                        >
                          {t(UI_TEXT.navCities, lang)}
                        </button>
                        <button
                          type="button"
                          onClick={() => setStatusFilter((s) => (s === 'ALL' ? 'READY' : s === 'READY' ? 'UNI' : 'ALL'))}
                          className={`hq-gpill ${statusFilter !== 'ALL' ? 'is-active' : ''}`}
                        >
                          {t(UI_TEXT.navWorks, lang)}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setTimelineYear((y) => (y >= TIMELINE_MAX ? -600 : TIMELINE_MAX));
                          }}
                          className={`hq-gpill ${timelineYear < TIMELINE_MAX ? 'is-active' : ''}`}
                        >
                          {lang === 'es' ? 'Época' : 'Era'}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-0.5 pt-1">
                      <div className="hq-gwing-head-row">
                        <span className="hq-gwing-label">{lang === 'es' ? 'Densidad de datos' : 'Data density'}</span>
                        <span className="text-[9.5px] font-mono text-[#e4c587]">{filteredWorks.length}</span>
                      </div>
                      <CurvedWaveSlider
                        value={dataDensity}
                        min={1}
                        max={3}
                        step={1}
                        label={lang === 'es' ? 'Densidad de datos' : 'Data density'}
                        onChange={(v) => setDataDensity(v as 1 | 2 | 3)}
                      />
                    </div>

                    <div className="space-y-0.5">
                      <div className="hq-gwing-head-row">
                        <span className="hq-gwing-label">{lang === 'es' ? 'Resolución temporal' : 'Timeline resolution'}</span>
                        <span className="text-[9.5px] font-mono text-[#e4c587]">{timelineStep} {lang === 'es' ? 'años' : 'yr'}</span>
                      </div>
                      <CurvedWaveSlider
                        value={timelineResIdx}
                        min={0}
                        max={TIMELINE_STEPS.length - 1}
                        step={1}
                        label={lang === 'es' ? 'Resolución de línea de tiempo' : 'Timeline resolution'}
                        onChange={setTimelineResIdx}
                      />
                    </div>

                    <div className="space-y-1.5 pt-1">
                      <span className="hq-gwing-label block">{lang === 'es' ? 'Modo visual' : 'Visual mode'}</span>
                      <div className="grid grid-cols-3 gap-1">
                        {([
                          { id: 'hybrid' as GlobeBasemapStyle, label: lang === 'es' ? 'Activo' : 'Active' },
                          { id: 'satellite' as GlobeBasemapStyle, label: lang === 'es' ? 'Antiguo' : 'Ancient' },
                          { id: 'canvas' as GlobeBasemapStyle, label: lang === 'es' ? 'Mínimo' : 'Minimal' },
                        ]).map((b) => (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => {
                              setBasemap(b.id);
                              if (b.id === 'satellite' && timelineYear >= TIMELINE_MAX) {
                                setTimelineYear(-600);
                              }
                              if (b.id === 'hybrid') {
                                setWorldEraId('present');
                                if (timelineYear < 2000) setTimelineYear(TIMELINE_MAX);
                              }
                              if (b.id === 'canvas') {
                                setWorldEraId('present');
                                if (timelineYear < 2000) setTimelineYear(TIMELINE_MAX);
                              }
                            }}
                            className={`hq-gpill text-center ${basemap === b.id ? 'is-active' : ''}`}
                          >
                            {b.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1 pt-1">
                      <span className="hq-gwing-label block">{lang === 'es' ? 'Marcadores' : 'Markers'}</span>
                      <div className="grid grid-cols-3 gap-1">
                        {([
                          { id: 'cutouts' as GlobeMarkerMode, es: 'Mini', en: '3D' },
                          { id: 'lights' as GlobeMarkerMode, es: 'Luz', en: 'Lights' },
                          { id: 'pins' as GlobeMarkerMode, es: 'Pines', en: 'Pins' },
                        ]).map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setMarkerMode(m.id)}
                            className={`hq-gpill text-center ${markerMode === m.id ? 'is-active' : ''}`}
                          >
                            {lang === 'es' ? m.es : m.en}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1 pt-1">
                      <button
                        type="button"
                        onClick={openReference}
                        className="hq-gpill inline-flex items-center gap-1"
                      >
                        <Crosshair size={11} /> SRC
                      </button>
                      <button
                        type="button"
                        data-open-comparator
                        onClick={() => {
                          setPickingCompareSlot(null);
                          setCompareOpen(true);
                        }}
                        className="hq-gpill"
                      >
                        {lang === 'es' ? 'Comparar' : 'Compare'}
                      </button>
                      <button
                        type="button"
                        onClick={() => sceneRef.current?.zoomBy(1.35)}
                        className="hq-gpill"
                        aria-label="Zoom +"
                      >
                        +
                      </button>
                      <button
                        type="button"
                        onClick={() => sceneRef.current?.zoomBy(-1.35)}
                        className="hq-gpill"
                        aria-label="Zoom -"
                      >
                        −
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedWork(null);
                          setInlineSheetWork(null);
                          setSelectedCityCluster(null);
                          sceneRef.current?.resetGlobalView();
                        }}
                        className="hq-gpill"
                        aria-label={t(UI_TEXT.resetView, lang)}
                      >
                        <RotateCcw size={11} />
                      </button>
                    </div>
                  </div>

                  {/* Timeline transport controls matching reference image */}
                  <div className="hq-gwing-transport">
                    <button
                      type="button"
                      className={`hq-gtrans-btn ${timelinePlaying ? 'is-on' : ''}`}
                      onClick={() => {
                        if (timelineYear >= TIMELINE_MAX) setTimelineYear(TIMELINE_MIN);
                        setTimelinePlaying(true);
                      }}
                      aria-label={lang === 'es' ? 'Reproducir línea de tiempo' : 'Play timeline'}
                    >
                      <Play size={14} />
                    </button>
                    <button
                      type="button"
                      className="hq-gtrans-btn"
                      onClick={() => setTimelinePlaying(false)}
                      aria-label={lang === 'es' ? 'Pausar línea de tiempo' : 'Pause timeline'}
                    >
                      <Pause size={14} />
                    </button>
                    <button
                      type="button"
                      className="hq-gtrans-btn"
                      onClick={() => setTimelineYear((y) => Math.max(TIMELINE_MIN, y - timelineStep))}
                      aria-label={lang === 'es' ? 'Retroceder época' : 'Step backward'}
                    >
                      <SkipBack size={14} />
                    </button>
                    <button
                      type="button"
                      className="hq-gtrans-btn"
                      onClick={() => setTimelineYear((y) => Math.min(TIMELINE_MAX, y + timelineStep))}
                      aria-label={lang === 'es' ? 'Avanzar época' : 'Step forward'}
                    >
                      <SkipForward size={14} />
                    </button>
                    <button
                      type="button"
                      className={`hq-gtrans-btn ${timelineLoop ? 'is-on' : ''}`}
                      onClick={() => setTimelineLoop((v) => !v)}
                      aria-pressed={timelineLoop}
                      aria-label={lang === 'es' ? 'Repetir línea de tiempo' : 'Loop timeline'}
                    >
                      <Repeat size={13} />
                    </button>
                  </div>
                </aside>
              )}
            </div>

            {/* CLEAN GOLDEN BOTTOM LIVE TIMELINE (2000 a.C. — 2000) */}
            {!suspended && (() => {
              const pct = Math.max(0, Math.min(100, ((timelineYear - TIMELINE_MIN) / (TIMELINE_MAX - TIMELINE_MIN)) * 100));
              const ticks = [
                { y: -2000, label: '2000 a.C.' },
                { y: -1000, label: '1000 a.C.' },
                { y: 0, label: '0' },
                { y: 1000, label: '1000' },
                { y: 2000, label: '2000' },
              ];
              return (
                <div
                  data-harq-live-timeline
                  className="hq-gtimeline"
                  role="region"
                  aria-label={lang === 'es' ? 'Línea de tiempo viva' : 'Live timeline'}
                >
                  <div className="hq-gtimeline-ctrls">
                    <button
                      type="button"
                      className={`hq-gt-btn ${timelinePlaying ? 'is-on' : ''}`}
                      onClick={() => {
                        if (!timelinePlaying && timelineYear >= TIMELINE_MAX) setTimelineYear(TIMELINE_MIN);
                        setTimelinePlaying((v) => !v);
                      }}
                      aria-label={timelinePlaying ? (lang === 'es' ? 'Pausar' : 'Pause') : (lang === 'es' ? 'Reproducir' : 'Play')}
                    >
                      {timelinePlaying ? <Pause size={12} /> : <Play size={12} className="fill-current" />}
                    </button>
                    <button
                      type="button"
                      className="hq-gt-btn"
                      onClick={() => {
                        setTimelinePlaying(false);
                        setTimelineYear(TIMELINE_MAX);
                        setWorldEraId('present');
                      }}
                      aria-label={lang === 'es' ? 'Volver a actualidad' : 'Reset to present'}
                    >
                      <RotateCcw size={11} />
                    </button>
                  </div>

                  <div className="hq-gtimeline-track-wrap">
                    <div className="hq-gtimeline-rail">
                      <div className="hq-gtimeline-fill" style={{ width: `${pct}%` }} />
                      <div className="hq-gtimeline-ticks" aria-hidden="true">
                        {ticks.map((tk) => (
                          <i key={tk.y} style={{ left: `${((tk.y - TIMELINE_MIN) / (TIMELINE_MAX - TIMELINE_MIN)) * 100}%` }} />
                        ))}
                      </div>
                      <span className="hq-gtimeline-thumb" style={{ left: `${pct}%` }} aria-hidden="true" />
                      <input
                        type="range"
                        min={TIMELINE_MIN}
                        max={TIMELINE_MAX}
                        step={timelineStep}
                        value={timelineYear}
                        onChange={(e) => {
                          setTimelinePlaying(false);
                          setTimelineYear(Number(e.target.value));
                        }}
                        aria-label={lang === 'es' ? 'Línea de tiempo de 2000 a.C. a 2026' : 'Timeline from 2000 BC to 2026'}
                        className="hq-gtimeline-range"
                      />
                    </div>
                    <div className="hq-gtimeline-labels" aria-hidden="true">
                      {ticks.map((tk) => (
                        <span key={tk.y} style={{ left: `${((tk.y - TIMELINE_MIN) / (TIMELINE_MAX - TIMELINE_MIN)) * 100}%` }}>
                          {tk.label}
                        </span>
                      ))}
                    </div>
                  </div>

                  <span className="hq-gtimeline-meta">
                    {timelineYear < 0 ? `${Math.abs(timelineYear)} a.C.` : timelineYear} · {filteredWorks.length} {lang === 'es' ? 'obras' : 'works'}
                  </span>
                </div>
              );
            })()}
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
