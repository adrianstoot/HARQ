import { AtlasInstruments } from '../spatial/AtlasInstruments';
import { modernVisits, visitById, historic } from '@/data/visits';
import { VisitStage } from '@/components/ui/VisitStage';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Crosshair,
  Flame,
  Globe2,
  HelpCircle,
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
import { ERAS, MAPPED_WORKS, WORKS as ALL_CATALOG_WORKS } from '@/data/catalog';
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
import { exportUnifiedCatalogEnvelope } from '@/data/monumentSchema';
import { DAILY_MODE_META, getModeForDate, getTodayDateKey, loadDailyState } from '@/data/dailyChallenge';
import { HARQ_WORLDS } from '@/data/harqWorlds';
import { GlobeComparatorPalette } from '@/components/ui/GlobeComparatorPalette';
import { GlobeCityWorksPalette } from '@/components/ui/GlobeCityWorksPalette';
import { GlobeMonumentSheet } from '@/components/ui/GlobeMonumentSheet';
import { CountryPetPalette, type SelectedCountryPayload } from '@/components/ui/CountryPetPalette';
import { GlassFilterDropdown } from '@/components/ui/GlassFilterDropdown';
import { MagicMouseHint } from '@/components/ui/MagicMouseHint';
import { searchAndRankWorks } from '@/utils/searchWorks';
import { LivingLoadingScreen } from '@/components/ui/LivingLoadingScreen';
import { getLoadingConfig } from '@/data/loadingScreens';
import { WorldChronologyPalette } from '@/components/ui/WorldChronologyPalette';
import { ComparatorOverlay } from '@/components/ui/ComparatorOverlay';
import { GeoPetPalette, type GeoLayersState } from '@/components/ui/GeoPetPalette';
import { V5Panel, type V5LayersState } from '@/components/ui/V5Panel';
import {

  V5_ANCIENT_MODERN_PAIRS,
  type V5OfflinedLandmark,
  type V5WalkableCity,
  type V5AncientModernPair,
} from '@/data/v5Data';
import { MelisAssistant } from '@/components/ui/MelisAssistant';

const LazyTrueSize = React.lazy(() =>
  import('@/components/screens/GeoTrueSizeScreen').then((m) => ({ default: m.GeoTrueSizeScreen })),
);
const WORKS = MAPPED_WORKS.filter(w => !VANISHED_WONDER_IDS.has(w.id)
  && w.conservationState !== 'lost' && w.study?.kind !== 'lost' && w.study?.kind !== 'unbuilt'
  && !['crystal-palace', 'fronton-recoletos', 'primitiva-san-pedro', 'pabellon-vidrio-colonia', 'bauakademie'].includes(w.id));

const LazyV5ModelViewer = React.lazy(() =>
  import('@/components/ui/V5ModelViewer').then((m) => ({ default: m.V5ModelViewer })),
);

const LazyV5AncientModernModal = React.lazy(() =>
  import('@/components/ui/V5AncientModernModal').then((m) => ({ default: m.V5AncientModernModal })),
);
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
import { civAudio } from '@/utils/civilizationAudio';
import { CIV_THEMES } from '@/data/civilizationThemes';
import {
  buildConqGeoJSON,
  loadSpainConquistadores,
  OTHER_EMPIRE_EXPEDITIONS,
  type ConqDataset,
} from '@/data/explorersData';
import { WORLD_CAPITALS, capitalCountryName } from '@/three/worldCapitalsLayer';
import { getEmpireFlagSvg, getHistoricalWorldCapital } from '@/geo/empireEmblems';
import { GeoPanel } from '@/components/ui/GeoPanel';
import { FEATURE_FLAGS } from '@/config/featureFlags';
import { OrbitalSpaceBackdrop, type OrbitalCameraState } from '@/components/ui/OrbitalSpaceBackdrop';
import type { Location } from '@/geo/coordinates';

export interface GlobeLaunchIntent {
  visitId?: string;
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
  onNavigateSection?: (section: 'cities' | 'catalog' | 'start' | 'daily' | 'timeline' | 'worlds') => void;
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

const ERA_TO_SNAPSHOT: Record<'ALL' | EraId, { snapshotId: WorldEraSnapshotId; year: number }> = {
  ALL: { snapshotId: 'present', year: 2026 },
  'antiguedad-oriental': { snapshotId: 'y-400', year: -400 },
  grecia: { snapshotId: 'y-400', year: -400 },
  roma: { snapshotId: 'y117', year: 117 },
  'edad-media': { snapshotId: 'y1200', year: 1200 },
  renacimiento: { snapshotId: 'y1550', year: 1550 },
  barroco: { snapshotId: 'y1750', year: 1750 },
  'industrial-vanguardias': { snapshotId: 'y1900', year: 1900 },
  'movimiento-moderno': { snapshotId: 'y1950', year: 1950 },
  contemporanea: { snapshotId: 'present', year: 2026 },
  maravillas: { snapshotId: 'present', year: 2026 },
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
  const [cityFilter, setCityFilter] = useState<string>('ALL');
  const [distinctionFilter, setDistinctionFilter] = useState<DistinctionFilter>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'READY' | 'PENDING' | 'UNI'>('ALL');
  const [searchFocused, setSearchFocused] = useState(false);
  const [zoomTier, setZoomTier] = useState<GlobeZoomTier>('global');
  const [mapLoading, setMapLoading] = useState(true);
  const [selectedCityCluster, setSelectedCityCluster] = useState<GlobeCitySelection | null>(null);
  const [comparatorCollapseTick, setComparatorCollapseTick] = useState(0);
  const [basemap, setBasemap] = useState<GlobeBasemapStyle>(() => !navigator.onLine || new URLSearchParams(location.search).has('local') ? 'local' : 'hybrid');
  const [markerMode, setMarkerMode] = useState<GlobeMarkerMode>('cutouts');
  const [ghostMode, setGhostMode] = useState<GhostOverlayMode>('3d');
  const [mapToolsOpen, setMapToolsOpen] = useState(false);
  const [showCapitals, setShowCapitals] = useState(true);
  const [showPeaks, setShowPeaks] = useState(false);
  const [showPolar, setShowPolar] = useState(false);
  const [showInfluence, setShowInfluence] = useState(false);
  const [showRomanRoads, setShowRomanRoads] = useState(true);
  const [geoPaletteOpen, setGeoPaletteOpen] = useState(false);
  const [trueSizeOpen, setTrueSizeOpen] = useState(false);
  useEffect(() => {
    const offline = () => setBasemap('local');
    window.addEventListener('offline', offline);
    return () => window.removeEventListener('offline', offline);
  }, []);
  const [v5PanelOpen, setV5PanelOpen] = useState(false);
  const [v5Layers, setV5Layers] = useState<V5LayersState>({ offlined: false, cities: true });
  const [v5OfflinedItems, setV5OfflinedItems] = useState<V5OfflinedLandmark[]>([]);
  const [v5OfflinedLoading, setV5OfflinedLoading] = useState(false);
  const [site, setSite] = useState<V5OfflinedLandmark | null>(null);
  const locateSite = (item: V5OfflinedLandmark) => {
    setV5PanelOpen(false);
    setSite(item);
    const zoom = item.qid === 'Q37200' ? 15.1 : item.qid === 'Q48435' ? 16.2 : 16;
    sceneRef.current?.flyTo(item.lat, item.lng, zoom, 50, 0, settings.reduceMotion ? 0 : 1250);
  };
  const [activeV5Landmark, setActiveV5Landmark] = useState<V5OfflinedLandmark | null>(null);
  const [activeV5City, setActiveV5City] = useState<V5WalkableCity | null>(null);
  const [activeV5Pair, setActiveV5Pair] = useState<V5AncientModernPair | null>(null);
  const v5SavedCamRef = useRef<{ lng: number; lat: number; zoom: number; bearing: number; pitch: number } | null>(null);
  const v5LastLanding = useRef<string | null>(null);
  const v5LandingTimerRef = useRef<number | null>(null);
  const v5ItemsRef = useRef<V5OfflinedLandmark[]>([]);
  const v5LayersRef = useRef<V5LayersState>({ offlined: false, cities: true });
  const activeV5CityRef = useRef<V5WalkableCity | null>(null);

  const v5ReadyCities = modernVisits;
  const [arrival,setArrival] = useState(()=>modernVisits.find(c=>c.id===launchIntent?.visitId));

  React.useEffect(() => {
    v5ItemsRef.current = v5OfflinedItems;
  }, [v5OfflinedItems]);
  React.useEffect(() => {
    v5LayersRef.current = v5Layers;
  }, [v5Layers]);
  React.useEffect(() => {
    activeV5CityRef.current = activeV5City;
  }, [activeV5City]);

  const ensureV5IndexLoaded = React.useCallback(async (): Promise<V5OfflinedLandmark[]> => {
    if (v5ItemsRef.current.length > 0) return v5ItemsRef.current;
    setV5OfflinedLoading(true);
    try {
      const mod = await import('@/data/v5OfflinedIndex.json');
      const items = (mod.default?.items ?? mod.items ?? []) as V5OfflinedLandmark[];
      setV5OfflinedItems(items);
      v5ItemsRef.current = items;
      sceneRef.current?.setV5Data(items, v5ReadyCities);
      sceneRef.current?.setV5Visibility(v5LayersRef.current.offlined, v5LayersRef.current.cities);
      return items;
    } catch (err) {
      console.warn('[V5] Could not load v5OfflinedIndex.json', err);
      return [];
    } finally {
      setV5OfflinedLoading(false);
    }
  }, [v5ReadyCities]);

  const updateV5Layers = React.useCallback(
    (patch: Partial<V5LayersState>) => {
      setV5Layers((prev) => {
        const next = { ...prev, ...patch };
        if (next.offlined && v5ItemsRef.current.length === 0) {
          void ensureV5IndexLoaded();
        }
        sceneRef.current?.setV5Data(v5ItemsRef.current, v5ReadyCities);
        sceneRef.current?.setV5Visibility(next.offlined, next.cities);
        return next;
      });
    },
    [ensureV5IndexLoaded, v5ReadyCities],
  );

  const launchV5City = React.useCallback((city: V5WalkableCity, instant = false) => {
    if (!city.ready) return;
    if (v5LandingTimerRef.current) {
      window.clearTimeout(v5LandingTimerRef.current);
      v5LandingTimerRef.current = null;
    }
    if (orbitalCameraRef.current) {
      v5SavedCamRef.current = { ...orbitalCameraRef.current };
    }
    setV5PanelOpen(false);
    setGeoPaletteOpen(false);
    setLeftRailOpen(false);
    const regional=basemap==='local'||!navigator.onLine;
    sceneRef.current?.flyTo(city.lat, city.lng, regional?6.5:city.streetZoom, regional?22:city.pitch, city.bearing, instant ? 350 : 950);
    v5LandingTimerRef.current = window.setTimeout(() => {
      setActiveV5City(city);
      v5LandingTimerRef.current = null;
    }, instant ? 260 : 760);
  }, [basemap]);

  const exitV5City = React.useCallback(() => {
    const city = activeV5CityRef.current;
    const saved = v5SavedCamRef.current;
    v5LastLanding.current = city?.id ?? null;
    setActiveV5City(null);
    if (saved) {
      sceneRef.current?.flyTo(saved.lat, saved.lng, saved.zoom, saved.pitch, saved.bearing, 0);
      v5SavedCamRef.current = null;
    }
  }, []);

  React.useEffect(() => {
    return () => {
      if (v5LandingTimerRef.current) window.clearTimeout(v5LandingTimerRef.current);
    };
  }, []);
  const [geoLayers, setGeoLayers] = useState<GeoLayersState>({
    geoMode: false,
    hideWorksInGeo: false,
    rivers: false,
    deserts: false,
    ranges: false,
    peaks: false,
    maritime: false,
    geology: false,
  });
  const [sliceMode, setSliceMode] = useState(false);

  const updateGeoLayers = React.useCallback((patch: Partial<GeoLayersState>) => {
    setGeoLayers((prev) => {
      const next = { ...prev, ...patch };
      sceneRef.current?.setGeoLayers({
        rivers: next.rivers,
        deserts: next.deserts,
        ranges: next.ranges,
        maritime: next.maritime,
        geology: next.geology,
      });
      if ('peaks' in patch) {
        setShowPeaks(next.peaks);
        sceneRef.current?.setPeaksVisible(next.peaks);
      }
      if ('hideWorksInGeo' in patch) {
        sceneRef.current?.setWorksMarkersVisible(!next.hideWorksInGeo);
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (!FEATURE_FLAGS.geoAtlas) return;
    const openGeo = () => {
      setGeoPaletteOpen(true);
      setLeftRailOpen(false);
      if (window.innerWidth < 900) {
        setRightRailOpen(false);
      }
    };
    window.addEventListener('harq:open-geo', openGeo);
    return () => window.removeEventListener('harq:open-geo', openGeo);
  }, []);
  const [sliceBounds, setSliceBounds] = useState<{ minLat: number; maxLat: number; minLng: number; maxLng: number } | null>(null);
  const [hintVisible, setHintVisible] = useState(() => {
    try { return localStorage.getItem('harq_globe_hint_seen_v1') !== '1'; } catch { return false; }
  });
  const dismissHint = () => {
    if (!hintVisible) return;
    setHintVisible(false);
    try { localStorage.setItem('harq_globe_hint_seen_v1', '1'); } catch { /* ignore */ }
  };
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
  const [leftRailOpen, setLeftRailOpen] = useState(false);
  const [rightRailOpen, setRightRailOpen] = useState(() =>
    typeof window === 'undefined' ? true : window.innerWidth >= 900,
  );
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
  const [selectedCountry, setSelectedCountry] = useState<SelectedCountryPayload | null>(null);
  const [selectedWork, setSelectedWork] = useState<WorkItem | null>(null);
  const selectedWorkRef = useRef<WorkItem | null>(null);
  const autoDroppedRef = useRef<string | null>(null);
  const openWork3DRef = useRef(onOpenWork3D);
  React.useLayoutEffect(() => {
    selectedWorkRef.current = selectedWork;
    openWork3DRef.current = onOpenWork3D;
  }, [selectedWork, onOpenWork3D]);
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

  // Time-Travel & 3D Documentary Expansion Simulation State (Multi-Civilization: 10 worlds incl. Ottoman!)
  const [historicalMode, setHistoricalMode] = useState(false);
  const [worldId, setWorldId] = useState<HistoricalWorldId>('roma');
  const [simLoadingKey, setSimLoadingKey] = useState<string | null>(null);
  const [hudGuideOpen, setHudGuideOpen] = useState(false);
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
  const [romanAudioMuted, setRomanAudioMuted] = useState(false);
  const [explorersMode, setExplorersMode] = useState(false);
  const [conqData, setConqData] = useState<ConqDataset | null>(null);
  const [activeConqRouteId, setActiveConqRouteId] = useState<string | null>(null);
  const [explorerYear, setExplorerYear] = useState(1565);
  const segmentProgressRef = useRef<number>(0);
  const lastUiProgressTsRef = useRef<number>(0);
  const prevEpochIdxRef = useRef<number>(-1);
  const prevMonumentCountRef = useRef<number>(0);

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

  const cityOptions = useMemo(() => {
    const counts = new Map<string, { label: string; count: number }>();
    for (const w of WORKS) {
      const key = w.city.es;
      const cur = counts.get(key);
      if (cur) cur.count += 1;
      else counts.set(key, { label: t(w.city, lang), count: 1 });
    }
    return Array.from(counts.entries())
      .map(([value, info]) => ({ value, ...info }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [lang]);

  const filteredWorks = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = WORKS.filter((w) => {
      if (eraFilter !== 'ALL') {
        if (eraFilter === 'maravillas') {
          if (!w.wonderKind) return false;
        } else if (w.eraId !== eraFilter) {
          return false;
        }
      }
      if (categoryFilter !== 'ALL' && w.category !== categoryFilter) return false;
      if (architectFilter !== 'ALL' && t(w.architect, lang) !== architectFilter) return false;
      if (cityFilter !== 'ALL' && w.city.es !== cityFilter) return false;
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
      if (eraFilter === 'ALL' && activeWorldEra.id !== 'present' && w.yearSort > activeWorldEra.maxWorkYear) return false;
      return true;
    });
    return q ? searchAndRankWorks(base, query, lang) : base;
  }, [query, eraFilter, categoryFilter, architectFilter, cityFilter, distinctionFilter, statusFilter, dataDensity, timelineYear, activeWorldEra, lang]);

  const readyTotal = useMemo(() => filteredWorks.filter((w) => w.hasFull3DStudio).length, [filteredWorks]);
  const slicedWorks = useMemo(() => {
    if (!sliceBounds) return [];
    return WORKS.filter(
      (w) =>
        w.lat !== null &&
        w.lng !== null &&
        w.lat >= sliceBounds.minLat &&
        w.lat <= sliceBounds.maxLat &&
        w.lng >= sliceBounds.minLng &&
        w.lng <= sliceBounds.maxLng,
    ).sort((a, b) => a.yearSort - b.yearSort);
  }, [sliceBounds]);
  const pendingTotal = filteredWorks.length - readyTotal;
  const uniTotal = useMemo(() => WORKS.filter((w) => w.isMandatoryRecognition).length, []);
  const uniCatalogTotal = useMemo(() => ALL_CATALOG_WORKS.filter((w) => w.isMandatoryRecognition).length, []);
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
    cityFilter !== 'ALL' ||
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
      onTierChange: (tier, zoom) => {
        setZoomTier(tier);
        if (zoom < 15.8) {
          autoDroppedRef.current = null;
          return;
        }
        const cur = selectedWorkRef.current;
        if (zoom >= 17.6 && cur?.hasInteractive3D && autoDroppedRef.current !== cur.id) {
          autoDroppedRef.current = cur.id;
          openWork3DRef.current(cur.id);
        }
      },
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
        civAudio.playBattleSfx(battle.kind);
        ambientAudio.playSubtleClick();
      },
      onSelectCountry: (country) => {
        setSelectedCityCluster(null);
        setInlineSheetWork(null);
        setSelectedWork(null);
        setSelectedCountry(country);
        ambientAudio.playSubtleClick();
      },
      onClearCountry: () => {
        setSelectedCountry(null);
      },
      onSliceComplete: (bounds) => {
        setSliceMode(false);
        setSliceBounds(bounds);
        setRightRailOpen(true);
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
        // Continuous satellite-to-street auto-landing into MIT walkable cities when zoomed tightly over pin
        if (
          v5LayersRef.current.cities &&
          !activeV5CityRef.current &&
          v5LandingTimerRef.current === null &&
          cam.zoom >= 14
        ) {
          const hit = v5ReadyCities.find(
            (c) =>
              c.ready &&
              cam.zoom >= c.streetZoom &&
              Math.abs(cam.lat - c.lat) < 0.0007 &&
              Math.abs(cam.lng - c.lng) < 0.0009,
          );
          if (!hit) v5LastLanding.current = null;
          else if (hit.id !== v5LastLanding.current) launchV5City(hit, true);
        }
      },
      onSelectV5Offlined: (qid) => {
        const found = v5ItemsRef.current.find((i) => i.qid === qid);
        if (found) setActiveV5Landmark(found);
        else void ensureV5IndexLoaded().then(items => {
          const selected = items.find(item => item.qid === qid);
          if (selected && sceneRef.current === instance) setActiveV5Landmark(selected);
        });
      },
      onSelectV5City: (cityId) => {
        const city = v5ReadyCities.find((c) => c.id === cityId);
        if (city && city.ready) launchV5City(city, false);
      },
    });
    sceneRef.current = instance;
    instance.setV5Data([], v5ReadyCities);
    instance.setV5Visibility(false, true);
    return () => {
      instance.dispose();
      sceneRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Only an explicit navigation command may change the camera on a retained map.
  useEffect(() => {
    if (!launchIntent) return;
    if (launchIntent.visitId) {
      const city = modernVisits.find(c=>c.id===launchIntent.visitId);
      if (city) {
        v5LastLanding.current=city.id;
        setArrival(city);
        setV5PanelOpen(false);
        // Natural Earth has coastlines, not street tiles. Keep geographical context in local mode.
        const regional=basemap==='local'||!navigator.onLine;
        sceneRef.current?.flyTo(city.lat, city.lng, regional?5.8:city.streetZoom - 1, regional?16:city.pitch, regional?0:city.bearing, settings.reduceMotion ? 0 : 1050);
      }
      return;
    }
    setArrival(undefined);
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

  // Escape closes CountryPetPalette cleanly before GlobeEscapeMenu opens
  useEffect(() => {
    if (!selectedCountry || suspended) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setSelectedCountry(null);
        sceneRef.current?.setSelectedCountryIso(null);
      }
    };
    window.addEventListener('keydown', onEsc, true);
    return () => window.removeEventListener('keydown', onEsc, true);
  }, [selectedCountry, suspended]);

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

  // 60 FPS GPU-direct Documentary Expansion Loop (throttles React re-renders to ~7 Hz for instant responsiveness!)
  useEffect(() => {
    if (!historicalMode || !docMode || !isPlaying || suspended) return;

    let rafId = 0;
    let lastTs = performance.now();
    const chapterDurationMs = (worldId === 'roma' ? 8800 : 9600) / playbackSpeed;

    const tick = (now: number) => {
      const dt = Math.min(80, now - lastTs);
      lastTs = now;

      let next = segmentProgressRef.current + dt / chapterDurationMs;
      if (next >= 1) {
        segmentProgressRef.current = 0;
        if (epochIndex < worldEpochs.length - 1) {
          setSegmentProgress(0);
          setEpochIndex((idx) => Math.min(worldEpochs.length - 1, idx + 1));
          return;
        } else {
          segmentProgressRef.current = 1;
          setSegmentProgress(1);
          setIsPlaying(false);
          return;
        }
      }
      segmentProgressRef.current = next;

      // Push straight to MapLibre GPU without full React tree re-render every frame!
      const campaignP = Math.min(1, Math.max(0.04, next / 0.78));
      const nextYear = epochIndex >= worldEpochs.length - 1
        ? currentEpoch.year
        : Math.round(currentEpoch.year + (nextEpoch.year - currentEpoch.year) * next);
      sceneRef.current?.updateHistoricalCampaignFrame(currentEpoch, campaignP, nextYear, true);
      if (guidedCamera) {
        sceneRef.current?.trackCampaignCamera(currentEpoch, campaignP, worldId);
      }

      if (now - lastUiProgressTsRef.current >= 145) {
        lastUiProgressTsRef.current = now;
        setSegmentProgress(next);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [historicalMode, docMode, isPlaying, playbackSpeed, epochIndex, worldEpochs.length, worldId, currentEpoch, nextEpoch, guidedCamera, suspended]);

  // Culturally adapted Web Audio soundtrack for ALL 9 civilizations (copyright-safe!)
  useEffect(() => {
    const shouldPlay = historicalMode && (docMode || explorersMode) && isPlaying && !suspended;
    civAudio.setMuted(romanAudioMuted);
    if (shouldPlay) {
      civAudio.start(worldId);
    } else {
      civAudio.stop();
    }
    return () => {
      if (!shouldPlay) civAudio.stop();
    };
  }, [historicalMode, docMode, explorersMode, isPlaying, suspended, worldId, romanAudioMuted]);

  useEffect(() => () => { civAudio.stop(); }, []);

  // Brass/horn swell on epoch transitions & subtle stone chime when monuments rise live across ALL 9 civilizations!
  useEffect(() => {
    if (!historicalMode) {
      prevEpochIdxRef.current = -1;
      prevMonumentCountRef.current = 0;
      return;
    }
    if (prevEpochIdxRef.current !== -1 && prevEpochIdxRef.current !== epochIndex && docMode && isPlaying) {
      civAudio.playTransitionHorn(worldId);
    }
    prevEpochIdxRef.current = epochIndex;
  }, [historicalMode, worldId, epochIndex, docMode, isPlaying]);

  useEffect(() => {
    if (!historicalMode || !docMode || !isPlaying) return;
    const theme = CIV_THEMES[worldId];
    const count = theme ? theme.monuments.filter((m) => m.year <= displayYear).length : 0;
    if (prevMonumentCountRef.current > 0 && count > prevMonumentCountRef.current) {
      civAudio.playMonumentChime();
    }
    prevMonumentCountRef.current = count;
  }, [historicalMode, worldId, docMode, isPlaying, displayYear]);

  // Lazy-load Conquistadores (27 verified routes) when entering Explorers tab for Spain
  useEffect(() => {
    if (!historicalMode || !explorersMode) {
      sceneRef.current?.setExplorersOverlay(null, null, null, 0, worldId);
      return;
    }
    if (worldId === 'espana') {
      if (!conqData) {
        void loadSpainConquistadores().then((d) => {
          if (d) {
            setConqData(d);
            setActiveConqRouteId((cur) => cur ?? d.routes[0]?.id ?? null);
          }
        });
        return;
      }
      const { lines, points } = buildConqGeoJSON(conqData.routes, explorerYear, activeConqRouteId);
      const activeR = conqData.routes.find((r) => r.id === activeConqRouteId) ?? conqData.routes[0];
      const animCoords = activeR
        ? activeR.waypoints.filter((w) => Array.isArray(w.coordinates)).map((w) => w.coordinates!)
        : null;
      sceneRef.current?.setExplorersOverlay(lines, points, animCoords, Math.min(1, Math.max(0.05, segmentProgress)), 'espana');
      if (animCoords && animCoords.length >= 2) {
        const mid = animCoords[Math.floor(animCoords.length / 2)];
        sceneRef.current?.flyTo(mid[1], mid[0], 3.3, 34, -8, 1100);
      }
    } else {
      const list = OTHER_EMPIRE_EXPEDITIONS.filter((e) => e.worldId === worldId || (worldId === 'reino-unido' && e.worldId === 'holanda'));
      const active = list.find((e) => e.id === activeConqRouteId) ?? list[0] ?? null;
      const lines: GeoJSON.FeatureCollection<GeoJSON.LineString> = {
        type: 'FeatureCollection',
        features: list.map((e) => ({
          type: 'Feature',
          properties: { routeId: e.id, certainty: 'alta' },
          geometry: { type: 'LineString', coordinates: e.coords },
        })),
      };
      sceneRef.current?.setExplorersOverlay(lines, { type: 'FeatureCollection', features: [] }, active?.coords ?? null, Math.min(1, Math.max(0.15, segmentProgress || 0.4)), worldId);
      if (active) {
        const mid = active.coords[Math.floor(active.coords.length / 2)];
        sceneRef.current?.flyTo(mid[1], mid[0], 2.7, 28, -4, 1100);
      }
    }
  }, [historicalMode, explorersMode, worldId, conqData, activeConqRouteId, explorerYear, segmentProgress]);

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
    setSimLoadingKey(targetWorld);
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
    setSimLoadingKey(targetWorld);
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
    setCityFilter('ALL');
    setDistinctionFilter('ALL');
    setStatusFilter('ALL');
    setTimelineYear(2026);
    setWorldEraId('present');
  };

  const dailySnapshot = useMemo(() => {
    const today = getTodayDateKey();
    const modeId = getModeForDate(today);
    const state = loadDailyState();
    return {
      mode: DAILY_MODE_META[modeId],
      streak: state.currentStreak,
      done: Boolean(state.history[today]?.completed),
    };
    // Refresh badge whenever returning to the Globe screen from another screen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [suspended]);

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
    <div data-wing-open={v5PanelOpen || geoPaletteOpen || leftRailOpen ? "left" : rightRailOpen ? "right" : undefined} className="at-globe-ui relative flex-1 flex overflow-hidden select-none" onPointerDown={dismissHint}>
      {/* ─────────────── 360° GLOBE CANVAS + FLOATING LUXURY GLASS HUD ─────────────── */}
      <div className="relative flex-1 min-w-0 h-full overflow-hidden bg-[#03060c]">
        <OrbitalSpaceBackdrop
          cameraRef={orbitalCameraRef}
          dark={dark}
          historicalMode={historicalMode}
          suspended={suspended || !!activeV5City || !!activeV5Landmark}
        />
        <div ref={mountRef} className="relative z-10 w-full h-full overflow-hidden bg-transparent" />

        {hintVisible && !historicalMode && !suspended && (
          <div
            data-globe-onboarding-hint
            className="pointer-events-none fixed left-1/2 -translate-x-1/2 bottom-[74px] z-30 px-3 py-1 rounded-sm font-mono text-[9.5px] tracking-[0.12em] uppercase text-[#eae3d2]"
            style={{
              background: 'rgba(9,10,12,0.78)',
              border: '1px solid rgba(196,138,90,0.45)',
              backdropFilter: 'blur(8px)',
              whiteSpace: 'nowrap',
            }}
          >
            {lang === 'es'
              ? 'Arrastra · Zoom a Roma · ⬡ Zona · Ctrl+K · F cine'
              : 'Drag · Zoom Rome · ⬡ Slice · Ctrl+K · F cinema'}
          </div>
        )}

        {/* FUTURISTIC MAP LOADING INDICATOR (hidden while live historical playback animates) */}
        {mapLoading && !suspended && !(historicalMode && isPlaying) && (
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
            {/* Unified Top Stack: clears fixed 62px TitleBar completely so Atlas Actual is always clickable */}
            <div className="absolute top-[68px] left-4 right-4 z-30 pointer-events-none flex flex-col gap-2.5">
              <TimeTravelHeaderBar
                lang={lang}
                dark={dark}
                world={activeWorld}
                docMode={docMode}
                explorersMode={explorersMode}
                layers={histLayers}
                onSelectWorld={switchHistoricalWorld}
                onExitTimeTravel={() => { setExplorersMode(false); exitHistoricalMode(); }}
                onSetDocMode={(nextDoc) => {
                  setDocMode(nextDoc);
                  segmentProgressRef.current = 0;
                  setSegmentProgress(0);
                  if (nextDoc) {
                    setIsPlaying(true);
                  } else {
                    setIsPlaying(false);
                  }
                }}
                onSetExplorersMode={(on) => {
                  setExplorersMode(on);
                  setExplorerYear(1565);
                  if (on && worldId !== 'espana') {
                    const match = OTHER_EMPIRE_EXPEDITIONS.find((e) => e.worldId === worldId);
                    if (match) setActiveConqRouteId(match.id);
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
                  audioMuted={romanAudioMuted}
                  onToggleAudio={() => setRomanAudioMuted((v) => !v)}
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
          /* ═══════════════ HARQ GLOBO 360° · HORIZONTAL FILTER BAR + ORGANIC GAME WINGS + LIVE TIMELINE ═══════════════ */
          <>
            {/* HORIZONTAL COLLAPSIBLE FILTER STRIP RIGHT UNDER TOP HEADER */}
            <div
              role="search"
              data-harq-filter-bar
              className="hq-gfilter-bar"
              dir={rtl ? 'rtl' : 'ltr'}
            >
              <div className="hq-gfilter-search">
                <Search className="w-3.5 h-3.5 absolute left-2 top-1/2 -translate-y-1/2 text-[#e4c587]/80 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
                  onChange={(e) => { setQuery(e.target.value); setSearchFocused(true); }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && query.trim() && filteredWorks.length) {
                      setSearchFocused(false);
                      focusWork(filteredWorks[0]);
                    }
                  }}
                  placeholder={L(lang, { es: 'Buscar obra, ciudad, arquitecto…', en: 'Search work, city, architect…', fr: 'Rechercher…', pt: 'Buscar…', de: 'Suchen…', ar: 'بحث…', zh: '搜索…' })}
                  className="hq-gf-input"
                />
                {query && (
                  <button type="button" onClick={() => setQuery('')} className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-300 hover:text-white" aria-label={t(UI_TEXT.closeLabel, lang)}>
                    <X size={12} />
                  </button>
                )}
              </div>

              <span className="hq-gf-sep" aria-hidden="true" />

              <div className="hq-gf-selects">
                {/* Arquitectos (Glass custom popover — zero white native select!) */}
                <GlassFilterDropdown
                  testId="architects"
                  label={L(lang, { es: 'Arquitectos', en: 'Architects', fr: 'Architectes', pt: 'Arquitetos', de: 'Architekten', ar: 'المعماريون', zh: '建筑师' })}
                  value={architectFilter}
                  allLabel={L(lang, { es: 'Todos los arquitectos', en: 'All architects', fr: 'Tous les architectes', pt: 'Todos os arquitetos', de: 'Alle Architekten', ar: 'جميع المعماريين', zh: '所有建筑师' })}
                  searchPlaceholder={L(lang, { es: 'Buscar arquitecto…', en: 'Search architect…', fr: 'Rechercher…', pt: 'Procurar…', de: 'Suchen…', ar: 'بحث…', zh: '搜索…' })}
                  options={architectOptions.map((a) => ({ value: a, label: a }))}
                  onChange={setArchitectFilter}
                />

                {/* Ciudades (Glass custom popover with instant search!) */}
                <GlassFilterDropdown
                  testId="cities"
                  label={t(UI_TEXT.navCities, lang)}
                  value={cityFilter}
                  allLabel={L(lang, { es: 'Todas las ciudades', en: 'All cities', fr: 'Toutes les villes', pt: 'Todas as cidades', de: 'Alle Städte', ar: 'جميع المدن', zh: '所有城市' })}
                  searchPlaceholder={L(lang, { es: 'Buscar ciudad…', en: 'Search city…', fr: 'Rechercher…', pt: 'Procurar…', de: 'Suchen…', ar: 'بحث…', zh: '搜索…' })}
                  options={cityOptions.map((c) => ({ value: c.value, label: c.label, meta: String(c.count) }))}
                  onChange={(next) => {
                    setCityFilter(next);
                    if (next !== 'ALL') {
                      const cw = WORKS.filter((w) => w.city.es === next);
                      if (cw.length > 0) {
                        setSelectedCityCluster({
                          key: `filter-${next.toLowerCase()}`,
                          label: t(cw[0].city, lang),
                          country: t(cw[0].country, lang),
                          lat: cw[0].lat,
                          lng: cw[0].lng,
                          works: cw,
                        });
                        sceneRef.current?.fitWorksBounds(cw, { maxZoom: 14.3, pitch: 34, bearing: -6 });
                      }
                    } else {
                      setSelectedCityCluster(null);
                    }
                  }}
                />

                {/* Épocas */}
                <GlassFilterDropdown
                  testId="eras"
                  label={L(lang, { es: 'Épocas', en: 'Eras', fr: 'Époques', pt: 'Épocas', de: 'Epochen', ar: 'العصور', zh: '时代' })}
                  value={eraFilter}
                  allLabel={L(lang, { es: 'Todas las épocas', en: 'All eras', fr: 'Toutes les époques', pt: 'Todas as épocas', de: 'Alle Epochen', ar: 'جميع العصور', zh: '所有时代' })}
                  options={ERAS.map((era) => ({ value: era.id, label: `${era.code} · ${t(era.name, lang)}` }))}
                  onChange={(v) => {
                    const nextEra = v as 'ALL' | EraId;
                    setEraFilter(nextEra);
                    const mapped = ERA_TO_SNAPSHOT[nextEra] ?? ERA_TO_SNAPSHOT.ALL;
                    setTimelinePlaying(false);
                    setWorldEraId(mapped.snapshotId);
                    setTimelineYear(mapped.year);
                    if (mapped.snapshotId !== 'present') {
                      setSelectedCountry(null);
                      sceneRef.current?.setSelectedCountryIso(null);
                    }
                  }}
                />

                {/* Tipología */}
                <GlassFilterDropdown
                  testId="typology"
                  label={L(lang, { es: 'Tipología', en: 'Typology', fr: 'Typologie', pt: 'Tipologia', de: 'Typologie', ar: 'النوع', zh: '类型' })}
                  value={categoryFilter}
                  allLabel={L(lang, { es: 'Todas las tipologías', en: 'All typologies', fr: 'Toutes les tipologies', pt: 'Todas as tipologias', de: 'Alle Typologien', ar: 'جميع الأنواع', zh: '所有类型' })}
                  options={(Object.keys(CATEGORY_LABELS) as ('ALL' | ArchCategoryId)[])
                    .filter((c) => c !== 'ALL')
                    .map((cat) => ({ value: cat, label: t(CATEGORY_LABELS[cat], lang) }))}
                  onChange={(v) => setCategoryFilter(v as 'ALL' | ArchCategoryId)}
                />

                {/* Distinciones */}
                <GlassFilterDropdown
                  testId="distinctions"
                  label={L(lang, { es: 'Distinciones', en: 'Distinctions', fr: 'Distinctions', pt: 'Distinções', de: 'Auszeichnungen', ar: 'التصنيفات', zh: '荣誉' })}
                  value={distinctionFilter}
                  allLabel={L(lang, { es: 'Todas las distinciones', en: 'All distinctions', fr: 'Toutes les distinctions', pt: 'Todas as distinções', de: 'Alle Auszeichnungen', ar: 'جميع التصنيفات', zh: '所有荣誉' })}
                  options={[
                    { value: 'WONDERS', label: `★ ${t({ es: 'Maravillas (14)', en: 'Wonders (14)' }, lang)}` },
                    { value: 'WONDERS_MODERN', label: `★ ${t({ es: 'Modernas', en: 'Modern' }, lang)}` },
                    { value: 'WONDERS_ANCIENT', label: `◇ ${t({ es: 'Antiguas', en: 'Ancient' }, lang)}` },
                    { value: 'UNESCO', label: 'UNESCO' },
                    { value: 'PRITZKER', label: 'Pritzker' },
                    { value: 'DOCOMOMO', label: 'DOCOMOMO' },
                  ]}
                  onChange={(v) => setDistinctionFilter(v as DistinctionFilter)}
                />
              </div>

              <span className="hq-gf-sep" aria-hidden="true" />

              {/* Right side quick scope tabs: Todas · 3D · UNI · Archivo */}
              <div className="hq-gf-status" role="group" aria-label={lang === 'es' ? 'Estado de las obras' : 'Works filter'}>
                {(
                  [
                    { id: 'ALL', label: `${lang === 'es' ? 'Todas' : 'All'} (${filteredWorks.length})`, dot: null },
                    { id: 'READY', label: '3D', dot: '#22c55e' },
                    { id: 'UNI', label: `UNI (${uniTotal}/${uniCatalogTotal})`, dot: '#a855f7' },
                    { id: 'PENDING', label: lang === 'es' ? 'Archivo' : 'Archive', dot: '#ef4444' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    data-status-pill={opt.id}
                    onClick={() => setStatusFilter(opt.id)}
                    className={`hq-gf-tab ${statusFilter === opt.id ? 'is-active' : ''}`}
                    title={opt.id === 'ALL' && ALL_CATALOG_WORKS.length > WORKS.length
                      ? (lang === 'es'
                          ? `${WORKS.length} obras geolocalizadas en el globo de ${ALL_CATALOG_WORKS.length} totales en el catálogo (${ALL_CATALOG_WORKS.length - WORKS.length} sin coordenadas).`
                          : `${WORKS.length} mapped works on globe out of ${ALL_CATALOG_WORKS.length} catalog records (${ALL_CATALOG_WORKS.length - WORKS.length} without coordinates).`)
                      : opt.id === 'UNI' && uniCatalogTotal > uniTotal
                        ? (lang === 'es'
                            ? `${uniTotal} obras obligatorias geolocalizadas en el globo de ${uniCatalogTotal} totales (${uniCatalogTotal - uniTotal} sin coordenadas).`
                            : `${uniTotal} geolocated mandatory works out of ${uniCatalogTotal} total (${uniCatalogTotal - uniTotal} without coordinates).`)
                        : undefined}
                  >
                    {opt.dot && <span className="hq-gf-dot" style={{ background: opt.dot }} />}
                    <span>{opt.label}</span>
                  </button>
                ))}
                {FEATURE_FLAGS.geoAtlas && (
                  <button
                    type="button"
                    data-filter-bar-geo
                    aria-pressed={geoPaletteOpen}
                    onClick={() => {
                      const next = !geoPaletteOpen;
                      setGeoPaletteOpen(next);
                      if (next) {
                        setLeftRailOpen(false);
                        if (window.innerWidth < 900) setRightRailOpen(false);
                      }
                    }}
                    className={`hq-gf-tab ${geoPaletteOpen ? 'is-active' : ''}`}
                    style={{ borderColor: 'rgba(125,211,252,0.52)', color: '#bae6fd' }}
                    title={lang === 'es' ? 'Abrir Atlas Geográfico y Geología (ríos, relieve, desiertos, clima, True Size y juego)' : 'Open Geography & Geology Atlas'}
                  >
                    <span className="hq-gf-dot" style={{ background: '#38bdf8' }} />
                    <span>GEO</span>
                  </button>
                )}
                {(hasActiveFilters || timelineYear < TIMELINE_MAX || dataDensity < 3) && (
                  <button
                    type="button"
                    onClick={() => {
                      clearFilters();
                      setSelectedCityCluster(null);
                      setDataDensity(3);
                      setTimelinePlaying(false);
                    }}
                    className="hq-gf-tab"
                    title={lang === 'es' ? 'Limpiar filtros' : 'Reset filters'}
                  >
                    <X size={11} />
                  </button>
                )}
              </div>
            </div>

            {/* Live Search Results Panel below horizontal strip */}
            {searchFocused && query.trim().length > 0 && (
              <div className="hq-gf-results">
                {filteredWorks.length === 0 ? (
                  <div className="px-3 py-3 text-center text-xs text-slate-300/70">
                    {L(lang, { es: 'Sin resultados.', en: 'No matches.', fr: 'Aucun résultat.', pt: 'Sem resultados.', de: 'Keine Treffer.', ar: 'لا نتائج', zh: '无结果' })}
                  </div>
                ) : (
                  filteredWorks.slice(0, 8).map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onMouseDown={(e) => { e.preventDefault(); focusWork(w); }}
                      className="w-full px-2.5 py-1.5 text-left hover:bg-[#e4c587]/15 transition flex items-center justify-between gap-2 border-b border-white/5 last:border-b-0"
                    >
                      <div className="min-w-0">
                        <div className="text-[11.5px] font-medium truncate text-white">{t(w.title, lang)}</div>
                        <div className="text-[10px] opacity-65 truncate">{t(w.city, lang)} · {t(w.dateLabel, lang)}</div>
                      </div>
                      <ArrowUpRight size={12} className="text-[#e4c587] shrink-0" />
                    </button>
                  ))
                )}
              </div>
            )}

            {/* LEFT ORGANIC GLASS WING STACK: 1. GEO · 2. VIAJE EN EL TIEMPO · 3. ATLAS V5 · 4. RETO DIARIO */}
            <div className="hq-gwing-wrap is-left">
              {!suspended && !v5PanelOpen && !leftRailOpen && !geoPaletteOpen && (
                <button className="period-switch" onClick={() => { window.location.hash = '#/mundo-antiguo'; }}>
                  {lang === 'es' ? 'Mundo antiguo' : 'Ancient world'} ↗
                </button>
              )}
              {FEATURE_FLAGS.geoAtlas && !suspended && !v5PanelOpen && (
                <GeoPetPalette
                  open={geoPaletteOpen}
                  lang={lang}
                  layers={geoLayers}
                  currentLat={Number(liveCoords.match(/(-?\d+(?:\.\d+)?)/)?.[1] ?? 41.9) * (liveCoords.includes('S') ? -1 : 1)}
                  onToggleOpen={() => {
                    setGeoPaletteOpen(true);
                    setV5PanelOpen(false);
                    setLeftRailOpen(false);
                    if (window.innerWidth < 900) setRightRailOpen(false);
                  }}
                  onClose={() => setGeoPaletteOpen(false)}
                  onChangeLayers={updateGeoLayers}
                  onFlyTo={(lng, lat, z = 4.2) => sceneRef.current?.flyToCoord(lng, lat, z)}
                  onOpenTrueSize={() => {
                    setGeoPaletteOpen(false);
                    setTrueSizeOpen(true);
                  }}
                />
              )}

              {v5PanelOpen ? null : !leftRailOpen ? (
                <button
                  type="button"
                  data-harq-left-toggle
                  onClick={() => {
                    setLeftRailOpen(true);
                    setGeoPaletteOpen(false);
                    setV5PanelOpen(false);
                    if (window.innerWidth < 900) setRightRailOpen(false);
                  }}
                  className="hq-pet-palette is-worlds"
                >
                  <div className="hq-pet-top">
                    <span className="hq-pet-kicker">
                      <Globe2 size={12} className="hq-pet-ico" />
                      <span>{t(UI_TEXT.timeTravelTitle, lang)}</span>
                    </span>
                    <span className="hq-pet-badge">9</span>
                  </div>
                  <div className="hq-pet-title">{activeWorld.epigraphTitle}</div>
                  <div className="hq-pet-foot">
                    <span className="hq-pet-sub">{activeWorld.spanLabel}</span>
                    <span className="hq-pet-go">
                      {lang === 'es' ? 'Abrir' : 'Open'}
                      <ArrowRight size={11} />
                    </span>
                  </div>
                </button>
              ) : (() => {
                const capInfo = getHistoricalWorldCapital(worldId, activeWorld.epochs[activeWorld.defaultExploreIndex]?.year ?? 0);
                return (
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
                          {t(UI_TEXT.timeTravelTitle, lang)}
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

                      {/* Active Civilization Emblem + Capital Readout */}
                      <div className="hq-tt-hero">
                        <span
                          dangerouslySetInnerHTML={{ __html: getEmpireFlagSvg(capInfo.emblemKey, 28, 19) }}
                        />
                        <div className="min-w-0">
                          <div className="hq-tt-title">{activeWorld.epigraphTitle}</div>
                          <div className="hq-tt-meta truncate">★ {t(capInfo.name, lang)} · {activeWorld.spanLabel}</div>
                        </div>
                      </div>

                      {/* Quick 6-Empire Grid (includes Ottoman Empire!) */}
                      <div className="grid grid-cols-3 gap-1" role="tablist">
                        {(['roma', 'marruecos', 'espana', 'otomano', 'reino-unido', 'francia'] as HistoricalWorldId[]).map((id) => (
                          <button
                            key={id}
                            type="button"
                            role="tab"
                            aria-selected={id === worldId}
                            data-world-tab={id}
                            onClick={() => setWorldId(id)}
                            className={`hq-gpill text-center ${id === worldId ? 'is-active' : ''}`}
                          >
                            {id === 'roma' ? (lang === 'es' ? 'Roma' : 'Rome') : id === 'marruecos' ? (lang === 'es' ? 'Marruecos' : 'Morocco') : id === 'espana' ? (lang === 'es' ? 'España' : 'Spain') : id === 'otomano' ? (lang === 'es' ? 'Otomano' : 'Ottoman') : id === 'reino-unido' ? (lang === 'es' ? 'Reino Unido' : 'UK') : (lang === 'es' ? 'Francia' : 'France')}
                          </button>
                        ))}
                      </div>

                      {/* Full 9-World Selector */}
                      <select
                        value={worldId}
                        onChange={(e) => setWorldId(e.target.value as HistoricalWorldId)}
                        className="hq-gwing-select"
                        aria-label={t({ es: 'Civilización histórica (9 mundos)', en: 'Historical civilization (9 worlds)' }, lang)}
                      >
                        {HISTORICAL_WORLD_ORDER.map((id) => {
                          const meta = HISTORICAL_WORLDS[id];
                          return (
                            <option key={id} value={id} className="bg-[#09111e] text-white">
                              {meta.code} · {t(meta.title, lang)}
                            </option>
                          );
                        })}
                      </select>

                      <p className="text-[10.5px] leading-snug text-slate-300/78">
                        {t(activeWorld.subtitle, lang)}
                      </p>

                      {/* Primary Simulation Actions */}
                      <div className="space-y-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => enterHistoricalDocumentary(worldId)}
                          className="hq-tt-cta"
                        >
                          <Play size={11} className="fill-current" />
                          <span>{lang === 'es' ? 'Simular expansión' : 'Simulate'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => enterHistoricalExplore(worldId)}
                          className="hq-gpill w-full py-1.5 text-center"
                        >
                          {lang === 'es' ? 'Explorar fronteras' : 'Explore borders'}
                        </button>
                      </div>

                      <div className="hq-gwing-rule my-1" />

                      {/* Direct Archive Jumps */}
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          className="hq-gpill inline-flex items-center justify-center gap-1"
                          onClick={() => onNavigateSection?.('cities')}
                        >
                          <span>{t(UI_TEXT.navCities, lang)}</span>
                          <ArrowRight size={10} />
                        </button>
                        <button
                          type="button"
                          className="hq-gpill inline-flex items-center justify-center gap-1"
                          onClick={() => onNavigateSection?.('catalog')}
                        >
                          <span>{t(UI_TEXT.navWorks, lang)}</span>
                          <ArrowRight size={10} />
                        </button>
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
                );
              })()}

              {/* DEDICATED LEFT PET PALETTE: ATLAS V5 (173 GLB CC BY + WALKABLE CITIES + ANCIENT/MODERN) */}
              {!suspended && (
                <V5Panel
                  onDirectory={onNavigateSection ? ()=>onNavigateSection('cities') : undefined}
                  open={v5PanelOpen}
                  lang={lang}
                  layers={v5Layers}
                  offlinedItems={v5OfflinedItems}
                  offlinedLoading={v5OfflinedLoading}
                  onToggleOpen={() => {
                    setSite(null);
                    setV5PanelOpen(true);
                    setGeoPaletteOpen(false);
                    setLeftRailOpen(false);
                    if (window.innerWidth < 900) setRightRailOpen(false);
                    void ensureV5IndexLoaded();
                  }}
                  onClose={() => setV5PanelOpen(false)}
                  onChangeLayers={updateV5Layers}
                  onFlyTo={(lng, lat, z = 14, p = 56) => sceneRef.current?.flyTo(lat, lng, z, p, 0, 1000)}
                  onLocateSite={locateSite}
                  onOpenOfflined={(item) => setActiveV5Landmark(item)}
                  onEnterCity={(city) => launchV5City(city, false)}
                  onOpenPair={(pair) => setActiveV5Pair(pair)}
                />
              )}

              {/* DEDICATED LEFT PET PALETTE: DAILY CHALLENGE */}
              {FEATURE_FLAGS.dailyChallengeAndDuel && !suspended && !v5PanelOpen && (
                <button
                  type="button"
                  data-globe-pet-daily
                  data-globe-daily-btn
                  dir={rtl ? 'rtl' : 'ltr'}
                  onClick={() => {
                    ambientAudio.playSubtleClick();
                    onNavigateSection?.('daily');
                  }}
                  className="hq-pet-palette is-daily"
                >
                  <div className="hq-pet-top">
                    <span className="hq-pet-kicker">
                      <Flame size={12} className="hq-pet-ico" />
                      <span>{lang === 'es' ? 'RETO DIARIO' : 'DAILY CHALLENGE'}</span>
                    </span>
                    <span className={`hq-pet-badge ${dailySnapshot.done ? 'is-done' : ''}`}>
                      {dailySnapshot.streak > 0
                        ? `🔥 ${dailySnapshot.streak}d`
                        : dailySnapshot.done
                          ? (lang === 'es' ? 'Hecho' : 'Done')
                          : (lang === 'es' ? 'Hoy' : 'Today')}
                    </span>
                  </div>
                  <div className="hq-pet-title">
                    {lang === 'es' ? dailySnapshot.mode.labelEs : dailySnapshot.mode.labelEn}
                  </div>
                  <div className="hq-pet-foot">
                    <span className="hq-pet-sub">{dailySnapshot.mode.code}</span>
                    <span className="hq-pet-go">
                      {dailySnapshot.done
                        ? (lang === 'es' ? 'Ver resultado' : 'View result')
                        : (lang === 'es' ? 'Jugar' : 'Play')}
                      <ArrowRight size={11} />
                    </span>
                  </div>
                </button>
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
              ) : !suspended && selectedCountry ? (
                <CountryPetPalette
                  country={selectedCountry}
                  works={WORKS}
                  lang={lang}
                  onClose={() => {
                    setSelectedCountry(null);
                    sceneRef.current?.setSelectedCountryIso(null);
                  }}
                  onOpenWork={(w) => {
                    setSelectedCountry(null);
                    sceneRef.current?.setSelectedCountryIso(null);
                    focusWork(w);
                  }}
                  onFilterByCountry={(iso) => {
                    const list = WORKS.filter((w) => w.countryCode.toUpperCase() === iso.toUpperCase());
                    if (list.length > 0) {
                      setSelectedCountry(null);
                      sceneRef.current?.setSelectedCountryIso(null);
                      sceneRef.current?.fitWorksBounds(list, { maxZoom: 6.2, pitch: 18, duration: 1050 });
                    }
                  }}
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
                      <div className="grid grid-cols-2 gap-1">
                        {([
                          { id: 'local' as GlobeBasemapStyle, label: 'Local' },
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
                              if (b.id === 'canvas' || b.id === 'local') {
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
                      {FEATURE_FLAGS.geoAtlas && (
                        <>
                          <button
                            type="button"
                            data-toggle-peaks
                            aria-pressed={showPeaks}
                            onClick={() => {
                              const next = !showPeaks;
                              setShowPeaks(next);
                              sceneRef.current?.setPeaksVisible(next);
                            }}
                            className={`hq-gpill ${showPeaks ? 'is-active' : ''}`}
                            title={lang === 'es' ? 'Mostrar cumbres más altas (capa sutil)' : 'Show highest peaks (subtle layer)'}
                          >
                            ▲ {lang === 'es' ? 'Cumbres' : 'Peaks'}
                          </button>
                          <button
                            type="button"
                            data-toggle-polar
                            aria-pressed={showPolar}
                            onClick={() => {
                              const next = !showPolar;
                              setShowPolar(next);
                              sceneRef.current?.setPolarStationsVisible(next);
                              if (next) sceneRef.current?.flyToCoord(0, -76, 1.9);
                            }}
                            className={`hq-gpill ${showPolar ? 'is-active' : ''}`}
                            title={lang === 'es' ? 'Estaciones científicas Antártida y Ártico' : 'Polar research stations'}
                          >
                            ❄ {lang === 'es' ? 'Polos' : 'Poles'}
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        data-toggle-influence
                        aria-pressed={showInfluence}
                        onClick={() => {
                          const next = !showInfluence;
                          setShowInfluence(next);
                          sceneRef.current?.setInfluenceGraphVisible(next);
                        }}
                        className={`hq-gpill ${showInfluence ? 'is-active' : ''}`}
                        title={lang === 'es' ? 'Grafo de influencias arquitectónicas' : 'Architectural influence graph'}
                      >
                        ◈ {lang === 'es' ? 'Linajes' : 'Lineage'}
                      </button>
                      <button
                        type="button"
                        data-toggle-roads
                        aria-pressed={showRomanRoads}
                        onClick={() => {
                          const next = !showRomanRoads;
                          setShowRomanRoads(next);
                          sceneRef.current?.setRomanRoadsVisible(next);
                        }}
                        className={`hq-gpill ${showRomanRoads ? 'is-active' : ''}`}
                        title={lang === 'es' ? 'Calzadas romanas (Viae Romanae) en Roma 117 d.C.' : 'Roman roads network'}
                      >
                        ═ {lang === 'es' ? 'Calzadas' : 'Roads'}
                      </button>
                      <button
                        type="button"
                        data-toggle-slice
                        aria-pressed={sliceMode || Boolean(sliceBounds)}
                        onClick={() => {
                          if (sliceBounds) {
                            setSliceBounds(null);
                            sceneRef.current?.clearSlice();
                            setSliceMode(false);
                          } else {
                            const next = !sliceMode;
                            setSliceMode(next);
                            sceneRef.current?.setSliceMode(next);
                          }
                        }}
                        className={`hq-gpill ${sliceMode || sliceBounds ? 'is-active' : ''}`}
                        title={lang === 'es' ? 'Recortar región (2 clics) y listar obras por orden cronológico' : 'Slice region chronologically'}
                      >
                        ⬡ {lang === 'es' ? (sliceMode ? '2 clics…' : sliceBounds ? 'Limpiar zona' : 'Zona') : (sliceMode ? '2 clicks…' : sliceBounds ? 'Clear' : 'Slice')}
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

                    {sliceMode && (
                      <div
                        className="mt-1.5 px-2.5 py-1.5 rounded-lg font-mono text-[9.5px] text-[#ffe5a3]"
                        style={{ background: 'rgba(240,207,136,0.12)', border: '1px solid rgba(240,207,136,0.35)' }}
                      >
                        {lang === 'es'
                          ? 'Pulsa 2 esquinas opuestas en el globo para recortar la región.'
                          : 'Click 2 opposite corners on the globe to slice a region.'}
                      </div>
                    )}

                    {sliceBounds && (
                      <div
                        data-slice-results
                        className="mt-1.5 p-2 rounded-xl space-y-1.5"
                        style={{ background: 'rgba(10,14,24,0.82)', border: '1px solid rgba(240,207,136,0.36)', maxHeight: 220, overflowY: 'auto' }}
                      >
                        <div className="flex items-center justify-between gap-1 font-mono text-[9px] text-[#f0cf88]">
                          <span>⬡ {slicedWorks.length} {lang === 'es' ? 'obras en zona' : 'works in slice'}</span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              className="hq-gpill"
                              style={{ padding: '2px 6px', fontSize: 8.5 }}
                              onClick={() => {
                                const blob = new Blob([JSON.stringify(exportUnifiedCatalogEnvelope(slicedWorks), null, 2)], { type: 'application/json' });
                                const a = document.createElement('a');
                                a.href = URL.createObjectURL(blob);
                                a.download = 'harq-zona-schema-v1.json';
                                a.click();
                                URL.revokeObjectURL(a.href);
                              }}
                            >
                              JSON
                            </button>
                            <button
                              type="button"
                              className="hq-gpill"
                              style={{ padding: '2px 5px', fontSize: 8.5 }}
                              onClick={() => {
                                setSliceBounds(null);
                                sceneRef.current?.clearSlice();
                              }}
                              aria-label="Cerrar recorte"
                            >
                              ×
                            </button>
                          </div>
                        </div>
                        {slicedWorks.length === 0 ? (
                          <div className="font-mono text-[9px] text-slate-400">
                            {lang === 'es' ? 'Sin obras en este rectángulo.' : 'No works inside this slice.'}
                          </div>
                        ) : (
                          slicedWorks.map((sw) => (
                            <button
                              key={sw.id}
                              type="button"
                              onClick={() => focusWork(sw)}
                              className="w-full text-left flex items-center justify-between gap-2 px-2 py-1 rounded-md hover:bg-white/10 transition-colors"
                            >
                              <span className="truncate text-[10px] text-[#f6efe2]">{t(sw.title, lang).split('(')[0].trim()}</span>
                              <span className="font-mono text-[8.5px] text-[#e4c587] shrink-0">
                                {sw.yearSort < 0 ? `${Math.abs(sw.yearSort)} ${lang === 'es' ? 'a.C.' : 'BC'}` : sw.yearSort}
                              </span>
                            </button>
                          ))
                        )}
                      </div>
                    )}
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

              {/* DEDICATED RIGHT PET PALETTES: LIVING TIMELINE & WORLDS */}
              {!suspended && !inlineSheetWork && !syncedCityCluster && !selectedCountry && (
                <>
                  <button
                    type="button"
                    data-globe-pet-timeline
                    dir={rtl ? 'rtl' : 'ltr'}
                    onClick={() => {
                      ambientAudio.playSubtleClick();
                      onNavigateSection?.('timeline');
                    }}
                    className="hq-pet-palette is-timeline"
                  >
                    <div className="hq-pet-top">
                      <span className="hq-pet-kicker">
                        <Clock size={12} className="hq-pet-ico" />
                        <span>{lang === 'es' ? 'LÍNEA DE TIEMPO' : 'LIVING TIMELINE'}</span>
                      </span>
                      <span className="hq-pet-badge">
                        {timelineYear < 0
                          ? `${Math.abs(timelineYear)} ${lang === 'es' ? 'a.C.' : 'BC'}`
                          : timelineYear}
                      </span>
                    </div>
                    <div className="hq-pet-foot">
                      <span className="hq-pet-sub">
                        {lang === 'es' ? '-3000 → 2026 · Imperios y HARTE' : '-3000 → 2026 · Empires & HARTE'}
                      </span>
                      <ArrowRight size={11} className="hq-pet-arrow" />
                    </div>
                  </button>

                  <button
                    type="button"
                    data-globe-pet-worlds
                    dir={rtl ? 'rtl' : 'ltr'}
                    onClick={() => {
                      ambientAudio.playSubtleClick();
                      onNavigateSection?.('worlds');
                    }}
                    className="hq-pet-palette is-worlds"
                  >
                    <div className="hq-pet-top">
                      <span className="hq-pet-kicker">
                        <Globe2 size={12} className="hq-pet-ico" />
                        <span>{lang === 'es' ? 'MUNDOS HARQ' : 'HARQ WORLDS'}</span>
                      </span>
                      <span className="hq-pet-badge">{HARQ_WORLDS.length}</span>
                    </div>
                    <div className="hq-pet-swatches" aria-hidden="true">
                      {HARQ_WORLDS.map((w) => (
                        <i key={w.id} style={{ background: w.accent }} />
                      ))}
                    </div>
                    <div className="hq-pet-foot">
                      <span className="hq-pet-sub">
                        {lang === 'es' ? 'Capítulos · Nuevo Mundo (27)' : 'Chapters · New World (27)'}
                      </span>
                      <ArrowRight size={11} className="hq-pet-arrow" />
                    </div>
                  </button>
                </>
              )}
            </div>

            {/* CLEAN GOLDEN BOTTOM LIVE TIMELINE (2000 a.C. — 2000) */}
            {!suspended && (() => {
              const pct = Math.max(0, Math.min(100, ((timelineYear - TIMELINE_MIN) / (TIMELINE_MAX - TIMELINE_MIN)) * 100));
              const ticks = [
                { y: -2000, label: lang === 'es' ? '2000 a.C.' : '2000 BC' },
                { y: -1000, label: lang === 'es' ? '1000 a.C.' : '1000 BC' },
                { y: 0, label: '0' },
                { y: 1000, label: '1000' },
                { y: 2000, label: '2000' },
              ];
              return (
                <>
                <div
                  data-harq-live-timeline
                  className="hq-gtimeline"
                  role="region"
                  aria-label={lang === 'es' ? 'Línea de tiempo viva' : 'Live timeline'}
                >
                  <div className="hq-gtimeline-ctrls">
                    <AtlasInstruments es={lang==='es'} camera={()=>sceneRef.current?.cameraPort??null}
                      time={{year:timelineYear,min:TIMELINE_MIN,max:TIMELINE_MAX,change:y=>{setTimelinePlaying(false);setTimelineYear(y)}}}/>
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
                    <div
                      className="flex items-end gap-[1px] h-[14px] px-0.5 relative z-[2]"
                      style={{ marginTop: -8, marginBottom: 6 }}
                      aria-label={lang === 'es' ? 'Histograma de densidad histórica' : 'Historical density histogram'}
                      data-timeline-histogram
                    >
                      {Array.from({ length: 40 }, (_, i) => {
                        const y0 = TIMELINE_MIN + ((TIMELINE_MAX - TIMELINE_MIN) * i) / 40;
                        const y1 = TIMELINE_MIN + ((TIMELINE_MAX - TIMELINE_MIN) * (i + 1)) / 40;
                        const count = WORKS.filter((w) => w.yearSort >= y0 && w.yearSort < y1).length;
                        const hPct = count === 0 ? 12 : Math.min(100, 18 + Math.round(Math.sqrt(count) * 14));
                        const passed = y0 <= timelineYear;
                        return (
                          <button
                            key={i}
                            type="button"
                            onClick={() => { setTimelinePlaying(false); setTimelineYear(Math.round(y1)); }}
                            title={`${Math.round(y0)}–${Math.round(y1)}: ${count} ${lang === 'es' ? 'obras' : 'works'}`}
                            className="flex-1 transition-opacity hover:opacity-100"
                            style={{
                              height: `${hPct}%`,
                              background: passed ? 'rgba(196,138,90,0.72)' : 'rgba(235,228,214,0.18)',
                              borderRadius: '1px 1px 0 0',
                              minWidth: 2,
                              padding: 0,
                              border: 0,
                            }}
                          />
                        );
                      })}
                    </div>
                    <div style={{ position: 'relative', paddingBottom: 14 }}>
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
                  </div>

                  <span className="hq-gtimeline-meta">
                    {timelineYear < 0 ? `${Math.abs(timelineYear)} ${lang === 'es' ? 'a.C.' : 'BC'}` : timelineYear} · {filteredWorks.length} {lang === 'es' ? 'obras' : 'works'}
                  </span>
                  <button
                    type="button"
                    data-hud-guide-btn
                    onClick={() => setHudGuideOpen(true)}
                    className="hq-gt-btn"
                    title={lang === 'es' ? 'Guía rápida del HUD' : 'HUD quick guide'}
                    aria-label={lang === 'es' ? 'Abrir guía del HUD' : 'Open HUD guide'}
                  >
                    <HelpCircle size={13} />
                  </button>
                </div>
                {!selectedCountry && !inlineSheetWork && !syncedCityCluster && (
                  <div className="fixed bottom-[64px] left-1/2 -translate-x-1/2 z-20 pointer-events-none">
                    <MagicMouseHint mode="orbit" lang={lang} />
                  </div>
                )}
                </>
              );
            })()}
          </>
        )}
      </div>

      {/* ─────────────── RIGHT IMPERIAL DOSSIER WING (ZERO EMPTY SPACE IN HISTORICAL MODE!) ─────────────── */}
      {historicalMode && (
        <HistoricalDetailDrawer
          lang={lang}
          dark={dark}
          world={activeWorld}
          epoch={currentEpoch}
          displayYear={displayYear}
          selectedPower={selectedPower}
          selectedCity={selectedCity}
          linkedHarqWork={linkedCityHarqWork}
          audioMuted={romanAudioMuted}
          explorersMode={explorersMode}
          conqRoutes={conqData?.routes ?? []}
          activeConqRouteId={activeConqRouteId}
          foreignExpeditions={OTHER_EMPIRE_EXPEDITIONS.filter((e) => e.worldId === worldId || (worldId === 'reino-unido' && e.worldId === 'holanda'))}
          onSelectConqRoute={(id) => { setActiveConqRouteId(id); civAudio.playTransitionHorn(worldId); }}
          onToggleAudio={() => setRomanAudioMuted((v) => !v)}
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
          onFocusCoords={(lat, lng, zoom = 5.4) => {
            sceneRef.current?.flyTo(lat, lng, zoom, 42, 0, 950);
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

      {simLoadingKey && (
        <LivingLoadingScreen
          config={getLoadingConfig(simLoadingKey)}
          lang={lang}
          onComplete={() => setSimLoadingKey(null)}
        />
      )}

      {FEATURE_FLAGS.melisAssistant && (
        <MelisAssistant
          lang={lang}
          rightOffsetPx={16}
          onNavigate={(sc) => {
            if (sc === 'start' || sc === 'catalog' || sc === 'cities' || sc === 'daily' || sc === 'timeline' || sc === 'worlds') {
              onNavigateSection?.(sc);
            } else if (sc === 'quizz') {
              window.location.hash = '#/quizz';
            } else if (sc === 'codex') {
              window.location.hash = '#/codex';
            } else if (sc === 'harte') {
              window.location.hash = '#/harte';
            } else if (sc === 'ancient-globe') {
              window.location.hash = '#/mundo-antiguo';
            } else {
              window.location.hash = `#/${sc}`;
            }
          }}
          onOpenWork={(w) => {
            if (w.lat !== null && w.lng !== null) onOpenRecord(w as WorkItem);
            else window.location.hash = `#/obra/${encodeURIComponent(w.id)}`;
          }}
          onFlyTo={(lng, lat, z = 4.5) => sceneRef.current?.flyToCoord(lng, lat, z)}
          onGeoAction={(act) => {
            if (!FEATURE_FLAGS.geoAtlas) return;
            if (act === 'truesize') {
              setGeoPaletteOpen(false);
              setTrueSizeOpen(true);
              return;
            }
            setGeoPaletteOpen(true);
            if (window.innerWidth < 900) {
              setLeftRailOpen(false);
              setRightRailOpen(false);
            }
            if (act === 'rivers') updateGeoLayers({ rivers: true });
            else if (act === 'deserts') updateGeoLayers({ deserts: true });
            else if (act === 'ranges') updateGeoLayers({ ranges: true });
            else if (act === 'peaks') updateGeoLayers({ peaks: true, ranges: true });
            else if (act === 'maritime') updateGeoLayers({ maritime: true });
            else if (act === 'geology') updateGeoLayers({ geology: true });
            else if (act === 'hide-works') updateGeoLayers({ hideWorksInGeo: !geoLayers.hideWorksInGeo });
          }}
        />
      )}

      {FEATURE_FLAGS.geoAtlas && trueSizeOpen && (
        <div
          data-embedded-truesize
          style={{ position: 'fixed', inset: 0, zIndex: 85, background: '#05080f' }}
        >
          <React.Suspense fallback={<div style={{ height: '100%', display: 'grid', placeItems: 'center', color: '#e4c587', fontFamily: 'var(--at-mono)' }}>LOADING TRUE SIZE…</div>}>
            <LazyTrueSize settings={settings} suspended={false} onBack={() => setTrueSizeOpen(false)} />
          </React.Suspense>
        </div>
      )}

      {site && !historicalMode && !suspended && !activeV5Landmark && !activeV5City && (
        <aside data-atlas-site={site.qid} className="atlas-site">
          {site.previewPath && <img alt="" src={'./' + site.previewPath} />}
          <div><strong>{site.name}</strong>
            <small>{site.lat.toFixed(5)}° · {site.lng.toFixed(5)}° · {site.heading.toFixed(1)}°</small>
          </div>
          <button type="button" onClick={() => setActiveV5Landmark(site)}>{lang === 'es' ? 'Abrir 3D' : 'Open 3D'}</button>
          <button type="button" aria-label={lang === 'es' ? 'Cerrar' : 'Close'} onClick={() => setSite(null)}><X size={16}/></button>
        </aside>
      )}

      {activeV5Landmark && (
        <React.Suspense fallback={null}>
          <LazyV5ModelViewer
            landmark={activeV5Landmark}
            lang={lang}
            onClose={() => setActiveV5Landmark(null)}
            onOpenHarqWork={(wid) => {
              const w = ALL_CATALOG_WORKS.find((x) => x.id === wid);
              if (w && w.lat !== null && w.lng !== null) onOpenRecord(w as WorkItem);
              else window.location.hash = `#/obra/${encodeURIComponent(wid)}`;
            }}
            onOpenHarq3D={(wid) => onOpenWork3D(wid)}
          />
        </React.Suspense>
      )}

      {arrival && !activeV5City && !suspended && !v5PanelOpen &&
        <div className="visit-arrival" data-arrival={arrival.id}>
          <div><small>{lang==='es'?'Globo actual':'Present day'} · {arrival.lat.toFixed(4)}° / {arrival.lng.toFixed(4)}°</small>
            <strong>{lang==='es'?arrival.name.es:arrival.name.en}</strong></div>
          <button onClick={()=>launchV5City(arrival)}>{lang==='es'?'Abrir':'Open'} {['edinburgh','bolivia'].includes(arrival.id)?'360°':'3D'} ↗</button>
          <button onClick={()=>setArrival(undefined)} aria-label={lang==='es'?'Cerrar':'Close'}>×</button>
        </div>}
      {activeV5City && (
        <React.Suspense fallback={null}>
          <VisitStage city={activeV5City} lang={lang} close={exitV5City} />
        </React.Suspense>
      )}

      {activeV5Pair && (
        <React.Suspense fallback={null}>
          <LazyV5AncientModernModal
            pair={activeV5Pair}
            lang={lang}
            onClose={() => setActiveV5Pair(null)}
            onFlyToGlobe={(lat, lng, zoom, pitch) => sceneRef.current?.flyTo(lat, lng, zoom, pitch, 0, 1050)}
            onOpenWalkableCity={(cid) => {
              if (historic(cid)) {window.location.hash='#/mundo-antiguo/visita/'+cid;return;}
              const c = visitById(cid);
              if (c) launchV5City(c, false);
            }}
            onOpenOfflinedQid={async (qid) => {
              const items = await ensureV5IndexLoaded();
              const hit = items.find((i) => i.qid === qid);
              if (hit) setActiveV5Landmark(hit);
            }}
            onOpenHarqWork={(wid) => {
              const w = ALL_CATALOG_WORKS.find((x) => x.id === wid);
              if (w && w.lat !== null && w.lng !== null) onOpenRecord(w as WorkItem);
              else window.location.hash = `#/obra/${encodeURIComponent(wid)}`;
            }}
          />
        </React.Suspense>
      )}

      {hudGuideOpen && (
        <div
          className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-xl grid place-items-center p-5"
          role="dialog"
          aria-modal="true"
          data-harq-hud-guide
          onClick={() => setHudGuideOpen(false)}
        >
          <div
            className="max-w-xl w-full p-6 text-[#f4f1ea] space-y-4"
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'linear-gradient(155deg, rgba(8,16,28,0.96), rgba(4,9,18,0.97))',
              border: '1px solid rgba(238,202,128,0.52)',
              clipPath: 'polygon(16px 0, calc(100% - 16px) 0, 100% 16px, 100% calc(100% - 16px), calc(100% - 16px) 100%, 16px 100%, 0 calc(100% - 16px), 0 16px)',
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#8ccaff]">HARQ · {lang === 'es' ? 'TUTORIAL INTERACTIVO' : 'HUD GUIDE'}</div>
                <h2 className="font-serif text-[22px] text-[#fff6df] m-0">{lang === 'es' ? 'Domina el Globo 360°' : 'Master the 360° Globe'}</h2>
              </div>
              <button type="button" onClick={() => setHudGuideOpen(false)} className="hq-gwing-collapse" aria-label="Close"><X size={13} /></button>
            </div>
            <div className="grid sm:grid-cols-2 gap-3 text-[11.5px] leading-snug">
              <div className="p-3 bg-white/[0.04] border-l-2 border-[#f0cf88]"><strong className="block text-[#fff4d8] mb-1">1 · {lang === 'es' ? 'Navegación 3D' : '3D Navigation'}</strong>{lang === 'es' ? 'Arrastra para orbitar el globo, rueda para zoom y clic en cualquier país para ver su ficha y edificio emblemático.' : 'Drag to orbit, scroll to zoom, and click any country for its dossier and standing landmark.'}</div>
              <div className="p-3 bg-white/[0.04] border-l-2 border-[#7ec4f8]"><strong className="block text-[#fff4d8] mb-1">2 · {lang === 'es' ? 'Viaje en el Tiempo' : 'Time Travel'}</strong>{lang === 'es' ? 'Elige Roma, Marruecos, España, Otomano, UK, Francia o Grecia y pulsa Simular para ver conquistas recortadas a costa.' : 'Choose any empire and hit Simulate to watch coastline-clipped expansion.'}</div>
              <div className="p-3 bg-white/[0.04] border-l-2 border-[#54dca2]"><strong className="block text-[#fff4d8] mb-1">3 · {lang === 'es' ? 'Pet Palettes' : 'Side Pet Palettes'}</strong>{lang === 'es' ? 'Izquierda: Reto Diario. Derecha: Línea de Tiempo Viva (-3000→2026) y Mundos HARQ (incl. Nuevo Mundo con 27 rutas).' : 'Left: Daily Challenge. Right: Living Timeline and HARQ Worlds (New World · 27 routes).'}</div>
              <div className="p-3 bg-white/[0.04] border-l-2 border-[#e09a56]"><strong className="block text-[#fff4d8] mb-1">4 · {lang === 'es' ? 'Menú HARQ y Teclas' : 'HARQ Menu & Keys'}</strong>{lang === 'es' ? 'En HARQ encuentras Obras, Ciudades, Arquitectos, Quiz, Campaña y Civilizaciones. Pulsa Esc para cerrar paneles.' : 'HARQ holds Works, Cities, Architects, Quiz, Campaign & Civilizations. Press Esc to close panels.'}</div>
            </div>
            <button type="button" onClick={() => setHudGuideOpen(false)} className="hq-tt-cta w-full">
              {lang === 'es' ? 'Entendido · Explorar' : 'Got it · Explore'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
