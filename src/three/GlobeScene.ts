import * as maplibregl from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Language, ThemeMode, WorkItem } from '@/types/harq';
import { canonicalCityId } from '@/data/cityWorks';
import { gridAround, toUTM, validPoint, type Point } from '@/geo/coordinates';
import {
  buildAncientWondersGhostGeoJSON,
  GhostOverlayMode,
  VANISHED_WONDER_IDS,
} from '@/data/ancientFootprints';
import {
  buildCampaignHeadsGeoJSON,
  buildCampaignVectorsGeoJSON,
  buildContemporaryPowersGeoJSON,
  ContemporaryPower,
  HistoricalCityMarker,
  HistoricalEpoch,
  HistoricalLayerVisibility,
  ROMAN_HISTORICAL_EPOCHS,
} from '@/data/historicalWorld';
import {
  buildWorldRoutesGeoJSON,
  buildWorldTerritoriesGeoJSON,
  getWorldCitiesForYear,
  HISTORICAL_WORLDS,
  type HistoricalWorldId,
} from '@/data/moroccoWorld';
import {
  buildEditorialGraticuleGeoJSON,
  EDITORIAL_GEO_LABELS,
} from '@/data/editorialAtlas';
import {
  getActiveBattlesForWorldYear,
  getActiveUnitsForWorldYear,
  sampleRouteAt,
  type TacticalBattle,
  type TacticalUnitRoute,
} from '@/data/tacticalInvasions';
import {
  buildWorldEraGeoJSON,
  type WorldEraSnapshot,
} from '@/data/worldChronology';
import { isRtlLanguage, t } from '@/data/translations';
import {
  CAPITAL_DOTS, CAPITAL_LABELS, capitalDescription, installCapitalLayers,
  removeCapitalLayers, setCapitalVisibility,
} from '@/three/worldCapitalsLayer';

maplibregl.setWorkerUrl(maplibreWorkerUrl);

export type GlobeZoomTier = 'global' | 'country' | 'city';
export type GlobeBasemapStyle = 'hybrid' | 'satellite' | 'canvas';
export type GlobeMarkerMode = 'cutouts' | 'pins' | 'lights';

/**
 * Preferred representatives for grouped markers. Individual works resolve by ID.
 */
const MINIATURE_CLUSTER_ORDER = [
  'coliseo',
  'hassan-ii',
  'torre-hassan',
  'partenon',
  'santa-sofia',
  'notre-dame',
  'alhambra',
  'mezquita-cordoba',
  'santa-maria-fiore',
  'san-pedro-vaticano',
  'persepolis',
  'naqsh-e-jahan',
  'ciudad-prohibida',
  'gran-muralla',
  'castillo-himeji',
  'horyu-ji',
  'piramide-guiza',
  'taj-mahal',
  'petra',
  'chichen-itza',
  'machu-picchu',
  'cristo-redentor',
  'opera-sidney',
  'centro-tjibaou',
  'crystal-palace',
  'guggenheim-bilbao',
  'casa-cascada',
  'bauhaus-dessau',
  'villa-savoye',
  'pabellon-barcelona',
  'villa-mairea',
  'narkomfin',
  'biblioteca-estocolmo',
  'casa-da-musica',
  'casa-schroder',
  'sezession-viena',
  'casa-tassel',
  'pabellon-suizo-hannover',
  'pabellon-centenario-breslavia',
  'villa-tugendhat',
  'taq-kasra',
  'el-djem',
  'timgad',
  'leptis-magna',
  'kutubiyya',
  'volubilis',
  'panteon',
  'torre-eiffel',
  'sagrada-familia',
  'big-ben',
  'templo-karnak',
  'teotihuacan',
  'angkor-wat',
  'borobudur',
  'burj-khalifa',
  'petronas-towers',
  'taipei-101',
  'marina-bay-sands',
  'estatua-libertad',
  'catedral-san-basilio',
  'palacio-diocleciano',
  'registan',
  'lalibela',
  'gran-mezquita-djenne',
  'gran-zimbabue',
  'cupula-roca',
  'mezquita-damasco',
  'palacio-schonbrunn',
  'congreso-brasil',
  'masp',
  'torre-latinoamericana',
  'biblioteca-unam',
  'tikal',
  'sacsayhuaman',
  'cn-tower',
  'habitat-67',
  'chateau-frontenac',
  'opera-oslo',
  'hallgrimskirkja',
  'iglesia-bagsvaerd',
  'temppeliaukio',
  'mezquita-sheikh-zayed',
  'burj-al-arab',
  'museo-arte-islamico-doha',
  'mezquita-qaboos',
  'baalbek',
  'lotus-temple',
  'shwedagon',
  'yamoussoukro',
  'atomium',
  'casa-danzante',
  'teatro-colon',
  'catedral-sal',
  'aula-magna-caracas',
];

function getPure3DMiniatureUrl(workId: string): string {
  return `assets/miniatures3d/${workId}.webp`;
}

function pickMiniatureWorkForGroup(group: WorkItem[]): WorkItem | null {
  for (const id of MINIATURE_CLUSTER_ORDER) {
    const found = group.find((w) => w.id === id);
    if (found) return found;
  }
  return group[0] ?? null;
}

export interface GlobeClusterNode {
  key: string;
  kind: 'country' | 'city' | 'work';
  lat: number;
  lng: number;
  label: string;
  sublabel?: string;
  works: WorkItem[];
  readyCount: number;
  pendingCount: number;
  work?: WorkItem;
}

export interface GlobeCitySelection {
  key: string;
  label: string;
  country: string;
  lat: number;
  lng: number;
  works: WorkItem[];
}

export interface GlobeSceneOptions {
  theme: ThemeMode;
  lang: Language;
  works: WorkItem[];
  basemap?: GlobeBasemapStyle;
  markerMode?: GlobeMarkerMode;
  onSelectWork: (work: WorkItem) => void;
  onSelectCityCluster?: (city: GlobeCitySelection) => void;
  onClearCitySelection?: () => void;
  onLoadingChange?: (loading: boolean) => void;
  onCoordinate?: (point: Point, work?: WorkItem) => void;
  onTierChange?: (tier: GlobeZoomTier, zoom: number) => void;
  onSelectHistoricalPower?: (power: ContemporaryPower) => void;
  onSelectHistoricalCity?: (city: HistoricalCityMarker) => void;
  onSelectBattle?: (battle: TacticalBattle) => void;
  onCameraMove?: (cam: { lng: number; lat: number; zoom: number; bearing: number; pitch: number }) => void;
}

/** Great-circle angular distance in degrees between two (lat, lng) points */
function angularDeg(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const rad = Math.PI / 180;
  const r1 = lat1 * rad;
  const r2 = lat2 * rad;
  const dLat = r2 - r1;
  const dLng = (lng2 - lng1) * rad;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(r1) * Math.cos(r2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return (2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)))) / rad;
}

function buildMapStyle(
  basemap: GlobeBasemapStyle,
  theme: ThemeMode,
  historicalMode: boolean,
): maplibregl.StyleSpecification {
  const dark = theme === 'dark';

  if (historicalMode) {
    // 100% Borderless Physical Relief + Borderless Close-Up Satellite (zero modern borders or country labels)
    const sources: maplibregl.StyleSpecification['sources'] = {
      'esri-physical': {
        type: 'raster',
        tiles: [
          'https://server.arcgisonline.com/ArcGIS/rest/services/World_Physical_Map/MapServer/tile/{z}/{y}/{x}',
        ],
        tileSize: 256,
        maxzoom: 8,
        attribution: 'Physical Relief © Esri, US National Park Service',
      },
      'esri-imagery-borderless': {
        type: 'raster',
        tiles: [
          'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        ],
        tileSize: 256,
        maxzoom: 19,
      },
    };

    const layers: maplibregl.LayerSpecification[] = [
      {
        id: 'bg-space',
        type: 'background',
        paint: { 'background-color': dark ? '#06070B' : '#DFDCD4' },
      },
      {
        id: 'esri-physical-layer',
        type: 'raster',
        source: 'esri-physical',
        paint: dark
          ? {
              'raster-saturation': -0.64,
              'raster-brightness-min': 0.02,
              'raster-brightness-max': 0.44,
              'raster-contrast': 0.24,
            }
          : {
              'raster-saturation': -0.52,
              'raster-brightness-min': 0.16,
              'raster-brightness-max': 0.94,
              'raster-contrast': 0.12,
            },
      },
      {
        id: 'esri-imagery-hist-closeup',
        type: 'raster',
        source: 'esri-imagery-borderless',
        minzoom: 7,
        paint: {
          'raster-opacity': ['interpolate', ['linear'], ['zoom'], 7, 0, 9.2, 0.92],
          'raster-saturation': dark ? -0.55 : -0.35,
          'raster-brightness-max': dark ? 0.56 : 0.96,
          'raster-contrast': 0.14,
        },
      },
    ];

    return {
      version: 8,
      projection: { type: 'globe' },
      sky: {
        'sky-color': 'rgba(2, 5, 14, 0)',
        'horizon-color': dark ? '#5b82b8' : '#7ba6db',
        'fog-color': dark ? '#080e1c' : '#cbd9eb',
        'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 5.2, 0.9, 8.2, 0],
      } as unknown as maplibregl.SkySpecification,
      sources,
      layers,
    };
  }

  const sources: maplibregl.StyleSpecification['sources'] = {
    'esri-imagery': {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      maxzoom: 19,
      attribution: 'Imagery © Esri, Maxar, Earthstar Geographics',
    },
    'esri-labels': {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      maxzoom: 19,
    },
    'esri-canvas': {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Physical_Map/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      maxzoom: 8,
      attribution: 'Relief © Esri, US National Park Service',
    },
    'esri-canvas-closeup': {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      maxzoom: 19,
    },
  };

  const layers: maplibregl.LayerSpecification[] = [
    {
      id: 'bg-space',
      type: 'background',
      paint: { 'background-color': dark ? '#050609' : '#e8ecf2' },
    },
  ];

  if (basemap === 'canvas') {
    // Pure label-free monochrome obsidian / alabaster architectural relief map
    layers.push(
      {
        id: 'esri-canvas-layer',
        type: 'raster',
        source: 'esri-canvas',
        paint: dark
          ? {
              'raster-saturation': -0.96,
              'raster-brightness-min': 0.0,
              'raster-brightness-max': 0.34,
              'raster-contrast': 0.28,
            }
          : {
              'raster-saturation': -0.94,
              'raster-brightness-min': 0.32,
              'raster-brightness-max': 0.96,
              'raster-contrast': 0.14,
            },
      },
      {
        id: 'esri-canvas-closeup-layer',
        type: 'raster',
        source: 'esri-canvas-closeup',
        minzoom: 7,
        paint: {
          'raster-opacity': ['interpolate', ['linear'], ['zoom'], 7, 0, 9.2, 0.92],
          'raster-saturation': -0.95,
          'raster-brightness-max': dark ? 0.45 : 0.96,
          'raster-contrast': 0.2,
        },
      },
    );
  } else if (basemap === 'hybrid') {
    // Editorial Minimalist Mode: curated museum-graded borderless satellite Earth
    // (NO loud ESRI World_Boundaries_and_Places raster text — replaced by our Swiss vector overlay!)
    layers.push({
      id: 'esri-imagery-layer',
      type: 'raster',
      source: 'esri-imagery',
      paint: dark
        ? {
            'raster-saturation': -0.34,
            'raster-contrast': 0.1,
            'raster-brightness-min': 0.01,
            'raster-brightness-max': 0.76,
          }
        : {
            'raster-saturation': -0.26,
            'raster-contrast': 0.06,
            'raster-brightness-max': 0.94,
          },
    });
  } else {
    // Pure untouched Satellite photography
    layers.push({
      id: 'esri-imagery-layer',
      type: 'raster',
      source: 'esri-imagery',
      paint: {
        'raster-saturation': -0.05,
        'raster-contrast': 0.06,
      },
    });
  }

  return {
    version: 8,
    projection: { type: 'globe' },
    sky: {
      'sky-color': 'rgba(2, 5, 14, 0)',
      'horizon-color': dark ? '#7cb6ea' : '#8ec4f4',
      'fog-color': dark ? '#0b1626' : '#cbe0f5',
      'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 5.4, 0.92, 8.2, 0],
    } as unknown as maplibregl.SkySpecification,
    sources,
    layers,
  };
}

export class GlobeScene {
  private map: maplibregl.Map;
  private markers: maplibregl.Marker[] = [];
  private declutterNodes: { marker: maplibregl.Marker; lng: number; lat: number; baseX: number; baseY: number; radius: number; fixed: boolean }[] = [];
  private editorialMarkers: maplibregl.Marker[] = [];
  private lastEditorialZoomBand: -1 | 0 | 1 | 2 = -1;

  private works: WorkItem[] = [];
  private theme: ThemeMode;
  private lang: Language;
  private basemap: GlobeBasemapStyle;
  private markerMode: GlobeMarkerMode;
  private ghostMode: GhostOverlayMode = '3d';
  private selectedWorkId: string | null = null;
  private opts: GlobeSceneOptions;

  // Historical Time-Travel & Documentary Simulation state
  private historicalMode = false;
  private historicalWorldId: HistoricalWorldId = 'roma';
  private historicalEpoch: HistoricalEpoch = ROMAN_HISTORICAL_EPOCHS[5]; // 117 AD default
  private historicalLayers: HistoricalLayerVisibility = {
    provinces: true,
    contemporaries: true,
    cities: true,
    routes: true,
  };
  private historicalDisplayYear = 117;
  private historicalCampaignProgress = 1;
  private showHistoricalCampaigns = false;
  private selectedPowerId: string | null = null;
  private selectedCityId: string | null = null;
  private lastCityCountForYear = -1;

  // Strategy-game live moving fleets/armies & global World Era overlay
  private tacticalUnitMarkers: { route: TacticalUnitRoute; marker: maplibregl.Marker; phaseOffset: number }[] = [];
  private worldEraSnapshot: WorldEraSnapshot | null = null;
  private worldEraMarkers: maplibregl.Marker[] = [];
  private capitalsVisible = true;
  private capitalPopup?: maplibregl.Popup;

  private currentTier: GlobeZoomTier = 'global';
  private lastLightsOn = false;
  private disposed = false;
  private reference?: { point: Point; spacing: number; pin: maplibregl.Marker };
  private mapLoading = false;
  private loadShowTimer: number | null = null;
  private loadSafetyTimer: number | null = null;

  constructor(container: HTMLElement, opts: GlobeSceneOptions) {
    this.opts = opts;
    this.theme = opts.theme;
    this.lang = opts.lang;
    this.works = opts.works;
    this.basemap = opts.basemap ?? 'hybrid';
    this.markerMode = opts.markerMode ?? 'cutouts';

    this.map = new maplibregl.Map({
      container,
      style: buildMapStyle(this.basemap, this.theme, false),
      center: [12.0, 41.0],
      zoom: 2.02,
      minZoom: 1.35,
      maxZoom: 18.8,
      pitch: 0,
      bearing: 0,
      attributionControl: false,
      canvasContextAttributes: {
        alpha: true,
        antialias: true,
      },
    });

    const emitCamera = () => {
      if (this.disposed || !this.opts.onCameraMove) return;
      const c = this.map.getCenter();
      this.opts.onCameraMove({
        lng: c.lng,
        lat: c.lat,
        zoom: this.map.getZoom(),
        bearing: this.map.getBearing(),
        pitch: this.map.getPitch(),
      });
    };
    this.map.on('move', emitCamera);
    emitCamera();

    this.map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-left');

    // Track MapLibre style & tile loading cleanly with debounce + safety timeout
    this.setLoadingState(true, true);
    this.map.on('dataloading', (e) => {
      if (this.disposed) return;
      if (e.dataType === 'source' || e.dataType === 'style') {
        this.scheduleLoadingOn();
      }
    });
    this.map.on('styledata', () => {
      if (this.disposed) return;
      if (!this.map.isStyleLoaded()) this.scheduleLoadingOn();
    });
    this.map.on('idle', () => {
      if (this.disposed) return;
      this.setLoadingState(false);
    });
    this.map.on('error', () => {
      if (this.disposed) return;
      if (this.map.areTilesLoaded()) this.setLoadingState(false);
    });

    this.map.on('style.load', () => {
      if (this.disposed) return;
      try {
        this.map.setProjection({ type: 'globe' });
      } catch {
        // Projection already active
      }
      if (this.historicalMode) {
        this.clearEditorialMarkers();
        this.clearWorldEraMarkers();
        this.installHistoricalVectorLayers();
        this.rebuildHistoricalMarkers();
      } else {
        this.clearTacticalUnitMarkers();
        this.installEditorialOverlayLayers();
        this.installWorldEraLayers();
        this.installAncientGhostLayers();
        installCapitalLayers(this.map, this.lang, this.shouldShowCapitals());
        this.rebuildEditorialMarkers(true);
        this.rebuildWorldEraMarkers();
        this.rebuildMarkers(true);
        this.drawReference();
      }
    });

    this.map.on('zoom', () => {
      if (this.disposed) return;
      if (this.historicalMode) return;
      const z = this.map.getZoom();
      const nextTier = this.getTierForZoom(z);
      const nextLights = this.markerMode === 'lights' || (nextTier === 'city' && z >= 12.2 && this.markerMode !== 'pins');
      if (nextTier !== this.currentTier || nextLights !== this.lastLightsOn) {
        this.rebuildMarkers(true);
      }
      const nextBand = this.getEditorialZoomBand(z);
      if (nextBand !== this.lastEditorialZoomBand) {
        this.rebuildEditorialMarkers(false);
      }
    });

    this.map.on('moveend', () => {
      if (this.disposed || this.historicalMode || this.reference) return;
      const z = this.map.getZoom();
      const nextTier = this.getTierForZoom(z);
      const nextLights = this.markerMode === 'lights' || (nextTier === 'city' && z >= 12.2 && this.markerMode !== 'pins');
      if (nextTier !== this.currentTier || nextLights !== this.lastLightsOn || (this.works.length > 0 && this.markers.length === 0)) {
        this.rebuildMarkers(true);
      } else {
        this.applyMarkerDeclutter();
      }
    });

    this.map.on('load', () => {
      if (this.disposed) return;
      if (this.historicalMode) {
        this.clearEditorialMarkers();
        this.clearWorldEraMarkers();
        this.installHistoricalVectorLayers();
        this.rebuildHistoricalMarkers();
      } else {
        this.clearTacticalUnitMarkers();
        this.installEditorialOverlayLayers();
        this.installWorldEraLayers();
        this.installAncientGhostLayers();
        installCapitalLayers(this.map, this.lang, this.shouldShowCapitals());
        this.rebuildEditorialMarkers(true);
        this.rebuildWorldEraMarkers();
        this.rebuildMarkers(true);
      }
    });

    // Click handler for Contemporary Powers polygons in Historical Mode
    this.map.on('click', (e) => {
      if (this.reference && !this.historicalMode && !this.disposed) {
        // A click in space can be projected to the horizon by globe unprojection.
        if (this.map.project(e.lngLat).dist(e.point) > 2) return;
        const hit = this.map.getLayer('harq-sites')
          ? this.map.queryRenderedFeatures(e.point, { layers: ['harq-sites'] })[0] : null;
        const work = hit && this.works.find(w => w.id === hit.properties.id);
        const { lat, lng } = work ?? e.lngLat.wrap();
        if (validPoint({ lat, lng })) this.opts.onCoordinate?.({ lat, lng }, work ?? undefined);
        return;
      }
      if (this.shouldShowCapitals() && this.map.getLayer(CAPITAL_DOTS)) {
        const hit = this.map.queryRenderedFeatures(e.point, { layers: [CAPITAL_DOTS, CAPITAL_LABELS] })[0];
        const info = hit && capitalDescription(Number(hit.properties.index), this.lang);
        if (info) {
          this.capitalPopup?.remove();
          const content = document.createElement('div');
          content.className = 'harq-capital-popup';
          const title = document.createElement('strong');
          title.textContent = info.name;
          const detail = document.createElement('div');
          detail.textContent = `${info.country} · ${info.role}`;
          content.append(title, detail);
          this.capitalPopup = new maplibregl.Popup({ offset: 10 })
            .setLngLat([info.lng, info.lat]).setDOMContent(content).addTo(this.map);
          return;
        }
      }
      if (this.disposed || !this.historicalMode || !this.historicalLayers.contemporaries) return;
      if (!this.map.getLayer('hist-contemp-fill')) return;
      const feats = this.map.queryRenderedFeatures(e.point, { layers: ['hist-contemp-fill'] });
      if (!feats || feats.length === 0) return;
      const powerId = feats[0].properties?.powerId as string | undefined;
      if (!powerId) return;
      const found = this.historicalEpoch.contemporaries.find((p) => p.id === powerId);
      if (found) {
        this.selectedPowerId = found.id;
        this.selectedCityId = null;
        this.updateHistoricalSelectionPaint();
        this.opts.onSelectHistoricalPower?.(found);
      }
    });

    this.map.on('mousemove', (e) => {
      if (this.disposed || !this.historicalMode || !this.map.getLayer('hist-contemp-fill')) return;
      const feats = this.map.queryRenderedFeatures(e.point, { layers: ['hist-contemp-fill'] });
      this.map.getCanvas().style.cursor = feats.length > 0 ? 'pointer' : '';
    });
  }

  // ═══════════════════ HISTORICAL ROMAN WORLD LAYERS (MAPLIBRE VECTOR + GPU CAMPAIGNS) ═══════════════════

  private installHistoricalVectorLayers() {
    if (this.disposed || !this.historicalMode) return;

    const epoch = this.historicalEpoch;
    const dark = this.theme === 'dark';

    const ensureGeoJSONSource = (id: string, data: GeoJSON.GeoJSON) => {
      const existing = this.map.getSource(id) as maplibregl.GeoJSONSource | undefined;
      if (existing) {
        existing.setData(data);
      } else {
        this.map.addSource(id, { type: 'geojson', data });
      }
    };

    ensureGeoJSONSource('hist-contemp', buildContemporaryPowersGeoJSON(epoch));
    ensureGeoJSONSource('hist-roman', buildWorldTerritoriesGeoJSON(this.historicalWorldId, epoch));
    ensureGeoJSONSource('hist-routes', buildWorldRoutesGeoJSON(this.historicalWorldId, this.historicalDisplayYear));
    ensureGeoJSONSource(
      'hist-campaigns',
      this.showHistoricalCampaigns
        ? buildCampaignVectorsGeoJSON(epoch, this.historicalCampaignProgress)
        : { type: 'FeatureCollection', features: [] },
    );
    ensureGeoJSONSource(
      'hist-campaign-heads',
      this.showHistoricalCampaigns
        ? buildCampaignHeadsGeoJSON(epoch, this.historicalCampaignProgress)
        : { type: 'FeatureCollection', features: [] },
    );

    // 1. Contemporary Powers (Mineral desaturated tones so Rome stands out cleanly)
    if (!this.map.getLayer('hist-contemp-fill')) {
      this.map.addLayer({
        id: 'hist-contemp-fill',
        type: 'fill',
        source: 'hist-contemp',
        paint: {
          'fill-color': ['get', 'fill'],
          'fill-opacity': dark ? 0.34 : 0.28,
        },
        layout: { visibility: this.historicalLayers.contemporaries ? 'visible' : 'none' },
      });
    }
    if (!this.map.getLayer('hist-contemp-line')) {
      this.map.addLayer({
        id: 'hist-contemp-line',
        type: 'line',
        source: 'hist-contemp',
        paint: {
          'line-color': ['get', 'line'],
          'line-width': 1.25,
          'line-dasharray': [3, 2],
          'line-opacity': dark ? 0.68 : 0.78,
        },
        layout: { visibility: this.historicalLayers.contemporaries ? 'visible' : 'none' },
      });
    }

    // 2. Roman Empire (Imperial Porphyry #A62B3E + Eastern Byzantine Gold #B88A32 after 395 AD)
    if (!this.map.getLayer('hist-roman-glow')) {
      this.map.addLayer({
        id: 'hist-roman-glow',
        type: 'line',
        source: 'hist-roman',
        paint: {
          'line-color': ['get', 'fill'],
          'line-width': 9,
          'line-blur': 6,
          'line-opacity': dark ? 0.48 : 0.3,
        },
      });
    }
    if (!this.map.getLayer('hist-roman-fill')) {
      this.map.addLayer({
        id: 'hist-roman-fill',
        type: 'fill',
        source: 'hist-roman',
        paint: {
          'fill-color': ['get', 'fill'],
          'fill-opacity': dark ? 0.48 : 0.38,
        },
      });
    }
    if (!this.map.getLayer('hist-roman-3d-relief')) {
      this.map.addLayer({
        id: 'hist-roman-3d-relief',
        type: 'fill-extrusion',
        source: 'hist-roman',
        paint: {
          'fill-extrusion-color': ['get', 'fill'],
          'fill-extrusion-height': this.showHistoricalCampaigns ? 26000 : 0,
          'fill-extrusion-base': 0,
          'fill-extrusion-opacity': this.showHistoricalCampaigns ? (dark ? 0.32 : 0.24) : 0,
        },
      });
    } else {
      this.map.setPaintProperty('hist-roman-3d-relief', 'fill-extrusion-height', this.showHistoricalCampaigns ? 26000 : 0);
      this.map.setPaintProperty('hist-roman-3d-relief', 'fill-extrusion-opacity', this.showHistoricalCampaigns ? (dark ? 0.32 : 0.24) : 0);
    }
    if (!this.map.getLayer('hist-roman-line')) {
      this.map.addLayer({
        id: 'hist-roman-line',
        type: 'line',
        source: 'hist-roman',
        paint: {
          'line-color': ['get', 'line'],
          'line-width': 1.9,
          'line-opacity': 0.92,
        },
      });
    }

    // 3. Roman Viae, Limes & Silk Road (Via Serica)
    if (!this.map.getLayer('hist-routes-line')) {
      this.map.addLayer({
        id: 'hist-routes-line',
        type: 'line',
        source: 'hist-routes',
        paint: {
          'line-color': [
            'match',
            ['get', 'kind'],
            'limes',
            '#F59E0B',
            'silk',
            '#E8CC6E',
            '#EADBC8',
          ],
          'line-width': [
            'match',
            ['get', 'kind'],
            'limes',
            2.1,
            'silk',
            1.75,
            1.35,
          ],
          'line-dasharray': [2.5, 2],
          'line-opacity': dark ? 0.72 : 0.82,
        },
        layout: { visibility: this.historicalLayers.routes ? 'visible' : 'none' },
      });
    }

    // 4. Documentary Military Conquest Advance Vectors (60 FPS glowing animated paths!)
    if (!this.map.getLayer('hist-campaigns-glow')) {
      this.map.addLayer({
        id: 'hist-campaigns-glow',
        type: 'line',
        source: 'hist-campaigns',
        paint: {
          'line-color': ['get', 'color'],
          'line-width': 10,
          'line-blur': 7,
          'line-opacity': 0.55,
        },
        layout: { 'line-cap': 'round', 'line-join': 'round' },
      });
    }
    if (!this.map.getLayer('hist-campaigns-line')) {
      this.map.addLayer({
        id: 'hist-campaigns-line',
        type: 'line',
        source: 'hist-campaigns',
        paint: {
          'line-color': ['match', ['get', 'kind'], 'migration', '#E0F2FE', '#FFE4E8'],
          'line-width': 2.6,
          'line-opacity': 0.96,
        },
        layout: { 'line-cap': 'round', 'line-join': 'round' },
      });
    }

    // 5. Conquest Front Spearhead & Expanding Ripple Halo
    if (!this.map.getLayer('hist-campaigns-heads-halo')) {
      this.map.addLayer({
        id: 'hist-campaigns-heads-halo',
        type: 'circle',
        source: 'hist-campaign-heads',
        paint: {
          'circle-radius': 13,
          'circle-color': ['get', 'ringColor'],
          'circle-opacity': 0.34,
          'circle-blur': 0.55,
        },
      });
    }
    if (!this.map.getLayer('hist-campaigns-heads-core')) {
      this.map.addLayer({
        id: 'hist-campaigns-heads-core',
        type: 'circle',
        source: 'hist-campaign-heads',
        paint: {
          'circle-radius': 4.8,
          'circle-color': '#FFFFFF',
          'circle-stroke-width': 2.2,
          'circle-stroke-color': ['get', 'ringColor'],
        },
      });
    }

    this.updateHistoricalSelectionPaint();
  }

  private updateHistoricalSelectionPaint() {
    if (this.disposed || !this.historicalMode) return;
    const dark = this.theme === 'dark';
    if (this.map.getLayer('hist-contemp-fill')) {
      this.map.setPaintProperty(
        'hist-contemp-fill',
        'fill-opacity',
        this.selectedPowerId
          ? ['case', ['==', ['get', 'powerId'], this.selectedPowerId], dark ? 0.56 : 0.48, dark ? 0.30 : 0.24]
          : dark
            ? 0.34
            : 0.28,
      );
    }
    if (this.map.getLayer('hist-contemp-line')) {
      this.map.setPaintProperty(
        'hist-contemp-line',
        'line-width',
        this.selectedPowerId
          ? ['case', ['==', ['get', 'powerId'], this.selectedPowerId], 2.5, 1.2]
          : 1.25,
      );
    }
  }

  private applyHistoricalLayerVisibility() {
    if (this.disposed || !this.historicalMode) return;
    const vis = (b: boolean) => (b ? 'visible' : 'none');
    if (this.map.getLayer('hist-contemp-fill')) {
      this.map.setLayoutProperty('hist-contemp-fill', 'visibility', vis(this.historicalLayers.contemporaries));
    }
    if (this.map.getLayer('hist-contemp-line')) {
      this.map.setLayoutProperty('hist-contemp-line', 'visibility', vis(this.historicalLayers.contemporaries));
    }
    if (this.map.getLayer('hist-routes-line')) {
      this.map.setLayoutProperty('hist-routes-line', 'visibility', vis(this.historicalLayers.routes));
    }
  }

  private rebuildHistoricalMarkers() {
    if (this.disposed || !this.historicalMode) return;
    this.clearMarkers();

    const epoch = this.historicalEpoch;
    const dark = this.theme === 'dark';

    // 1. Roman Province & Sea Epigraphic Labels (Capitalis Monumentalis)
    if (this.historicalLayers.provinces) {
      for (const pr of epoch.provinces) {
        const isSea = pr.name.includes('MARE');
        const el = document.createElement('div');
        el.className = 'pointer-events-none select-none';
        el.innerHTML = `<span style="
          display:inline-block;
          font-family:Georgia, 'Times New Roman', serif;
          font-size:${isSea ? '10px' : '10.5px'};
          font-weight:${isSea ? '400' : '600'};
          font-style:${isSea ? 'italic' : 'normal'};
          letter-spacing:${isSea ? '0.28em' : '0.22em'};
          color:${isSea ? (dark ? 'rgba(186,210,235,0.58)' : 'rgba(35,62,92,0.62)') : (dark ? 'rgba(255,235,238,0.92)' : 'rgba(68,14,24,0.92)')};
          text-shadow:${dark ? '0 1px 8px rgba(0,0,0,0.95), 0 0 14px rgba(0,0,0,0.8)' : '0 1px 4px rgba(255,255,255,0.95)'};
          white-space:nowrap;
        ">${pr.name}</span>`;
        const m = new maplibregl.Marker({ element: el, anchor: 'center' })
          .setLngLat([pr.lng, pr.lat])
          .addTo(this.map);
        this.markers.push(m);
      }
    }

    // 2. Clickable Contemporary Euro-Afro-Asian Power Labels
    if (this.historicalLayers.contemporaries) {
      for (const power of epoch.contemporaries) {
        const isSel = this.selectedPowerId === power.id;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.style.cursor = 'pointer';
        btn.className = 'group focus:outline-none select-none';
        btn.title = `${t(power.name, this.lang)} — ${t(power.capital, this.lang)}`;
        btn.innerHTML = `
          <span style="
            display:inline-flex;
            align-items:center;
            gap:5px;
            padding:2.5px 8px;
            border-radius:9999px;
            background:${isSel ? '#FFFFFF' : (dark ? 'rgba(10,11,16,0.78)' : 'rgba(255,252,246,0.88)')};
            border:1px solid ${isSel ? '#FFFFFF' : power.borderColor};
            box-shadow:0 3px 12px rgba(0,0,0,0.42);
            backdrop-filter:blur(8px);
            transition:transform 150ms ease, background 150ms ease;
          " class="group-hover:scale-105">
            <span style="width:6px;height:6px;border-radius:9999px;background:${power.borderColor};flex-shrink:0;"></span>
            <span style="
              font-family:Georgia, 'Times New Roman', serif;
              font-size:9.5px;
              font-weight:600;
              letter-spacing:0.14em;
              color:${isSel ? '#09090B' : (dark ? '#F1F0EA' : '#18181B')};
              white-space:nowrap;
            ">${power.latinLabel}</span>
          </span>
        `;
        btn.onclick = (ev) => {
          ev.stopPropagation();
          this.selectedPowerId = power.id;
          this.selectedCityId = null;
          this.updateHistoricalSelectionPaint();
          this.rebuildHistoricalMarkers();
          this.opts.onSelectHistoricalPower?.(power);
        };
        const m = new maplibregl.Marker({ element: btn, anchor: 'center' })
          .setLngLat([power.labelLng, power.labelLat])
          .addTo(this.map);
        this.markers.push(m);
      }
    }

    // 3. Founded / Active Historical Cities (Chronological appearance!)
    if (this.historicalLayers.cities) {
      const worldMeta = HISTORICAL_WORLDS[this.historicalWorldId];
      const cities = getWorldCitiesForYear(this.historicalWorldId, this.historicalDisplayYear);
      this.lastCityCountForYear = cities.length;
      for (const city of cities) {
        const isRomanNow = city.romanSince <= this.historicalDisplayYear;
        const isHarq = Boolean(city.harqWorkId);
        const isSel = this.selectedCityId === city.id;
        const isFresh = Math.abs(this.historicalDisplayYear - city.romanSince) <= 35;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.style.cursor = 'pointer';
        btn.className = 'group flex items-center gap-1 focus:outline-none select-none';
        btn.title = `${city.latinName} (${t(city.modernName, this.lang)}) · ${city.province}`;

        const dotBg = isSel
          ? '#FFFFFF'
          : isRomanNow
            ? (isHarq ? '#E8CC6E' : worldMeta.accentText)
            : '#A1A1AA';
        const dotBorder = isRomanNow ? worldMeta.accent : '#27272A';
        const halo = isFresh && isRomanNow
          ? '0 0 0 4px rgba(232,204,110,0.34), 0 0 14px rgba(232,204,110,0.65)'
          : '0 2px 8px rgba(0,0,0,0.65)';

        // Always show label for major capitals/selected cities; hover reveals smaller ones cleanly
        const majorCity = worldMeta.majorCityIds.includes(city.id);

        btn.innerHTML = `
          <span style="position:relative;display:inline-flex;align-items:center;gap:4px;">
            <span style="
              width:${isHarq ? 10 : 7.5}px;
              height:${isHarq ? 10 : 7.5}px;
              border-radius:${isHarq ? '2px' : '9999px'};
              transform:${isHarq ? 'rotate(45deg)' : 'none'};
              background:${dotBg};
              border:1.5px solid ${dotBorder};
              box-shadow:${halo};
              flex-shrink:0;
              transition:transform 150ms ease;
            " class="group-hover:scale-125"></span>
            <span style="
              padding:1.5px 6px;
              border-radius:4px;
              font-family:ui-monospace, SFMono-Regular, Menlo, monospace;
              font-size:9px;
              font-weight:600;
              letter-spacing:0.08em;
              white-space:nowrap;
              background:${isSel ? '#FFFFFF' : (dark ? 'rgba(8,8,12,0.82)' : 'rgba(255,253,248,0.92)')};
              color:${isSel ? '#09090B' : (isHarq ? (dark ? '#F5DE93' : '#6A4C06') : (dark ? '#E4E4E7' : '#27272A'))};
              border:1px solid ${isSel ? '#FFFFFF' : (isHarq ? 'rgba(232,204,110,0.45)' : 'rgba(255,255,255,0.16)')};
              ${!majorCity && !isSel ? 'position:absolute;left:14px;top:50%;transform:translateY(-50%);pointer-events:none;transition:opacity 140ms ease;' : ''}
            " class="${!majorCity && !isSel ? 'opacity-0 group-hover:opacity-100' : ''}">${city.latinName}</span>
          </span>
        `;

        btn.onclick = (ev) => {
          ev.stopPropagation();
          this.selectedCityId = city.id;
          this.selectedPowerId = null;
          this.updateHistoricalSelectionPaint();
          this.rebuildHistoricalMarkers();
          this.map.flyTo({
            center: [city.lng, city.lat],
            zoom: Math.max(this.map.getZoom(), 5.2),
            pitch: 36,
            duration: 950,
            essential: true,
          });
          this.opts.onSelectHistoricalCity?.(city);
        };

        const m = new maplibregl.Marker({ element: btn, anchor: 'left', offset: [-5, 0] })
          .setLngLat([city.lng, city.lat])
          .addTo(this.map);
        this.markers.push(m);
      }
    }

    // 4. 2026 GRAND-STRATEGY 3D-DEPTH BATTLE MARKERS (Civ / Crusader Kings × Tactical HUD!)
    const activeBattles = getActiveBattlesForWorldYear(this.historicalWorldId, this.historicalDisplayYear);
    for (const battle of activeBattles) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.style.cursor = 'pointer';
      btn.className = 'group focus:outline-none select-none hq-tac-battle';
      btn.setAttribute('data-harq-battle-marker', battle.id);
      btn.title = `${t(battle.name, this.lang)} (${battle.yearLabel})`;
      const ringColor = battle.kind === 'naval' ? '#22d3ee' : battle.kind === 'siege' ? '#fb7185' : '#38bdf8';
      const emblemSvg =
        battle.kind === 'naval'
          ? `<svg viewBox="0 0 28 28" width="18" height="18" fill="none" stroke="${ringColor}" stroke-width="1.8" stroke-linejoin="round"><path d="M3 21c3 0 3-2 5.5-2S11 21 14 21s3-2 5.5-2 2.5 2 5.5 2"/><path d="M5 17l2.5-4h13L23 17H5z" fill="${ringColor}28"/><path d="M14 13V4l6 5-6 2"/></svg>`
          : battle.kind === 'siege'
            ? `<svg viewBox="0 0 28 28" width="18" height="18" fill="none" stroke="${ringColor}" stroke-width="1.8" stroke-linejoin="round"><path d="M5 23V9l3-2v3h3V7h6v3h3V7l3 2v14H5z" fill="${ringColor}22"/><path d="M11 23v-6a3 3 0 0 1 6 0v6"/><line x1="14" y1="7" x2="14" y2="2"/><path d="M14 2l5 2-5 2"/></svg>`
            : `<svg viewBox="0 0 28 28" width="18" height="18" fill="none" stroke="${ringColor}" stroke-width="2" stroke-linecap="round"><path d="M5 23L20 8l3-3-3 0-3 3L2 23"/><path d="M23 23L8 8 5 5l3 0 3 3 15 15"/><line x1="7" y1="16" x2="12" y2="21"/><line x1="21" y1="16" x2="16" y2="21"/></svg>`;
      btn.innerHTML = `
        <span class="hq-tac-battle-wrap" style="--bc:${ringColor}">
          <span class="hq-tac-pulse"></span>
          <span class="hq-tac-diamond">${emblemSvg}</span>
          <span class="hq-tac-tag">
            <b>${t(battle.name, this.lang).split('(')[0].trim()}</b>
            <small>${battle.yearLabel} · ${battle.kind.toUpperCase()}</small>
          </span>
        </span>
      `;
      btn.onclick = (ev) => {
        ev.stopPropagation();
        this.map.flyTo({ center: [battle.lng, battle.lat], zoom: Math.max(this.map.getZoom(), 4.8), pitch: 44, duration: 900 });
        this.opts.onSelectBattle?.(battle);
      };
      const m = new maplibregl.Marker({ element: btn, anchor: 'left', offset: [-18, 0] })
        .setLngLat([battle.lng, battle.lat])
        .addTo(this.map);
      this.markers.push(m);
    }

    // 5. ANIMATED 3D-DEPTH WARSHIPS / TRIREMES & MARCHING LEGION STANDARDS
    this.rebuildTacticalUnitMarkers();
  }

  private clearTacticalUnitMarkers() {
    for (const item of this.tacticalUnitMarkers) item.marker.remove();
    this.tacticalUnitMarkers = [];
  }

  private rebuildTacticalUnitMarkers() {
    this.clearTacticalUnitMarkers();
    if (this.disposed || !this.historicalMode) return;
    const routes = getActiveUnitsForWorldYear(this.historicalWorldId, this.historicalDisplayYear);
    routes.forEach((route, idx) => {
      const phaseOffset = (idx * 0.31) % 1;
      const t01 = (this.historicalCampaignProgress * 0.85 + phaseOffset) % 1;
      const pt = sampleRouteAt(route.coords, t01);
      const el = document.createElement('div');
      el.className = 'pointer-events-none select-none hq-tac-unit';
      el.setAttribute('data-harq-tactical-unit', route.kind);
      const isFleet = route.kind === 'fleet';
      const iconSvg = isFleet
        ? `<svg viewBox="0 0 36 28" width="24" height="18" fill="none" stroke="${route.color}" stroke-width="1.6" stroke-linejoin="round"><path d="M2 23c3 0 4-2 7-2s4 2 7 2 4-2 7-2 4 2 7 2 3-1 4-1" opacity="0.85"/><path d="M5 18l4-4h18l4 4-3 3H8l-3-3z" fill="${route.color}44"/><path d="M18 14V2"/><path d="M18 3C24 5 26 9 24 13L18 12z" fill="${route.color}66"/><path d="M18 4L10 9l8 2z" fill="${route.color}38"/></svg>`
        : `<svg viewBox="0 0 28 30" width="20" height="22" fill="none" stroke="${route.color}" stroke-width="1.7" stroke-linejoin="round"><path d="M14 28V6"/><rect x="14" y="4" width="11" height="8" fill="${route.color}44"/><path d="M6 19l8-4 8 4-2 7H8l-2-7z" fill="${route.color}38"/><circle cx="14" cy="12" r="2.6" fill="#edf4fc"/></svg>`;
      el.innerHTML = `
        <span class="hq-tac-unit-wrap" style="--uc:${route.color}">
          <span class="hq-tac-unit-ring"></span>
          <span class="hq-tac-unit-plate">${iconSvg}</span>
          <span class="hq-tac-unit-lbl">${t(route.label, this.lang)}</span>
        </span>
      `;
      const marker = new maplibregl.Marker({ element: el, anchor: 'left', offset: [-18, 0] })
        .setLngLat([pt.lng, pt.lat])
        .addTo(this.map);
      this.tacticalUnitMarkers.push({ route, marker, phaseOffset });
    });
  }

  private updateTacticalUnitPositions(progress01: number) {
    for (const item of this.tacticalUnitMarkers) {
      const t01 = (progress01 * 0.9 + item.phaseOffset) % 1;
      const pt = sampleRouteAt(item.route.coords, t01);
      item.marker.setLngLat([pt.lng, pt.lat]);
    }
  }

  // ═══════════════════ WORLD ERAS SYNCHRONIZED GLOBE OVERLAY ═══════════════════

  private clearWorldEraMarkers() {
    for (const m of this.worldEraMarkers) m.remove();
    this.worldEraMarkers = [];
  }

  private installWorldEraLayers() {
    if (this.disposed || this.historicalMode) return;
    const snap = this.worldEraSnapshot;
    const isPast = Boolean(snap && snap.id !== 'present' && snap.realms.length > 0);
    const data = isPast && snap
      ? buildWorldEraGeoJSON(snap)
      : { type: 'FeatureCollection' as const, features: [] };

    const existing = this.map.getSource('world-era-realms') as maplibregl.GeoJSONSource | undefined;
    if (existing) {
      existing.setData(data);
    } else {
      this.map.addSource('world-era-realms', { type: 'geojson', data });
    }

    if (!this.map.getLayer('world-era-fill')) {
      this.map.addLayer({
        id: 'world-era-fill',
        type: 'fill',
        source: 'world-era-realms',
        paint: {
          'fill-color': ['get', 'fill'],
          'fill-opacity': 0.34,
        },
      });
    }
    if (!this.map.getLayer('world-era-line')) {
      this.map.addLayer({
        id: 'world-era-line',
        type: 'line',
        source: 'world-era-realms',
        paint: {
          'line-color': ['get', 'border'],
          'line-width': 1.8,
          'line-opacity': 0.9,
        },
      });
    }

    if (this.map.getLayer('editorial-borders-line')) {
      this.map.setLayoutProperty('editorial-borders-line', 'visibility', isPast ? 'none' : 'visible');
    }
  }

  private rebuildWorldEraMarkers() {
    this.clearWorldEraMarkers();
    if (this.disposed || this.historicalMode) return;
    const snap = this.worldEraSnapshot;
    if (!snap || snap.id === 'present') return;
    const dark = this.theme === 'dark';

    for (const realm of snap.realms) {
      const el = document.createElement('div');
      el.className = 'pointer-events-none select-none';
      el.innerHTML = `<span style="
        display:inline-flex;align-items:center;gap:5px;
        padding:2px 8px;border-radius:9999px;
        background:${dark ? 'rgba(9,10,15,0.82)' : 'rgba(255,253,247,0.9)'};
        border:1px solid ${realm.border};
        font-family:Georgia,serif;font-size:9px;font-weight:700;letter-spacing:0.14em;
        color:${dark ? '#F8FAFC' : '#0F172A'};
        box-shadow:0 3px 12px rgba(0,0,0,0.45);
        white-space:nowrap;
      "><span style="width:6px;height:6px;border-radius:9999px;background:${realm.border};"></span>${t(realm.name, this.lang)}</span>`;
      const m = new maplibregl.Marker({ element: el, anchor: 'center' })
        .setLngLat([realm.labelLng, realm.labelLat])
        .addTo(this.map);
      this.worldEraMarkers.push(m);
    }
  }

  public setWorldEraSnapshot(snapshot: WorldEraSnapshot | null) {
    this.worldEraSnapshot = snapshot;
    this.syncCapitalVisibility();
    if (this.disposed || this.historicalMode) return;
    // Always sync DOM labels immediately so stale empire labels can never linger.
    this.rebuildWorldEraMarkers();
    if (this.map.isStyleLoaded() || this.map.getSource('world-era-realms')) {
      this.installWorldEraLayers();
      this.rebuildEditorialMarkers(true);
    } else {
      this.map.once('style.load', () => {
        if (this.disposed || this.historicalMode) return;
        this.installWorldEraLayers();
        this.rebuildWorldEraMarkers();
        this.rebuildEditorialMarkers(true);
      });
    }
  }

  private shouldShowCapitals() {
    return this.capitalsVisible && !this.historicalMode &&
      (!this.worldEraSnapshot || this.worldEraSnapshot.id === 'present');
  }

  private syncCapitalVisibility() {
    if (this.disposed) return;
    const visible = this.shouldShowCapitals();
    setCapitalVisibility(this.map, visible);
    if (!visible) this.capitalPopup?.remove();
  }

  public setCapitalsVisible(visible: boolean) {
    this.capitalsVisible = visible;
    this.syncCapitalVisibility();
  }

  // ═══════════════════ EDITORIAL GRAPHIC-DESIGN OVERLAY (GRATICULE + HAIRLINE BORDERS + MINIMALIST TYPE) ═══════════════════

  private getEditorialZoomBand(zoom: number): 0 | 1 | 2 {
    if (zoom >= 6.4 || zoom < 3.0) return 0; // Keep global orbital view serene & clean without cluttered text labels
    if (zoom >= 3.2) return 2; // Tier 1 + Tier 2 countries
    return 1; // Spacious Tier 1 composition
  }

  private installEditorialOverlayLayers() {
    if (this.disposed || this.historicalMode) return;
    if (this.basemap === 'satellite') return; // Pure untouched satellite photography

    const dark = this.theme === 'dark';

    // 1. Delicate 3D Architectural Graticule (meridians & parallels fading cleanly on city zoom)
    if (!this.map.getSource('editorial-graticule')) {
      this.map.addSource('editorial-graticule', {
        type: 'geojson',
        data: buildEditorialGraticuleGeoJSON(),
      });
    }

    if (!this.map.getLayer('editorial-graticule-grid')) {
      this.map.addLayer({
        id: 'editorial-graticule-grid',
        type: 'line',
        source: 'editorial-graticule',
        filter: ['==', ['get', 'kind'], 'grid'],
        paint: {
          'line-color': dark ? '#E4E8F0' : '#1E293B',
          'line-width': 0.55,
          'line-opacity': ['interpolate', ['linear'], ['zoom'], 1.5, dark ? 0.11 : 0.09, 5.5, 0.05, 7.0, 0],
        },
      });
    }

    if (!this.map.getLayer('editorial-graticule-axes')) {
      this.map.addLayer({
        id: 'editorial-graticule-axes',
        type: 'line',
        source: 'editorial-graticule',
        filter: ['!=', ['get', 'kind'], 'grid'],
        paint: {
          'line-color': dark ? '#F0ECE1' : '#334155',
          'line-width': 0.8,
          'line-dasharray': [4, 4],
          'line-opacity': ['interpolate', ['linear'], ['zoom'], 1.5, dark ? 0.2 : 0.16, 6.0, 0.07, 7.5, 0],
        },
      });
    }

    // 2. Razor-Sharp Hairline Natural Earth Vector Borders (replaces clunky ESRI raster lines!)
    if (!this.map.getSource('editorial-borders')) {
      this.map.addSource('editorial-borders', {
        type: 'geojson',
        data: 'assets/geo/world-borders.geojson',
      });
    }

    if (!this.map.getLayer('editorial-borders-line')) {
      this.map.addLayer({
        id: 'editorial-borders-line',
        type: 'line',
        source: 'editorial-borders',
        paint: {
          'line-color': dark ? '#f3e5c5' : '#0F172A',
          'line-width': ['interpolate', ['linear'], ['zoom'], 1.5, 0.72, 5.0, 1.0, 8.0, 1.15],
          'line-opacity': ['interpolate', ['linear'], ['zoom'], 1.5, dark ? 0.36 : 0.28, 6.5, dark ? 0.42 : 0.32, 10.5, 0.12],
        },
      });
    }
  }

  private clearEditorialMarkers() {
    for (const m of this.editorialMarkers) m.remove();
    this.editorialMarkers = [];
    this.lastEditorialZoomBand = -1;
  }

  private rebuildEditorialMarkers(force = false) {
    if (this.disposed || this.historicalMode || (this.worldEraSnapshot && this.worldEraSnapshot.id !== 'present')) {
      this.clearEditorialMarkers();
      return;
    }
    if (this.basemap === 'satellite') {
      this.clearEditorialMarkers();
      return;
    }

    const zoom = this.map.getZoom();
    const band = this.getEditorialZoomBand(zoom);
    if (!force && band === this.lastEditorialZoomBand) return;
    this.lastEditorialZoomBand = band;

    for (const m of this.editorialMarkers) m.remove();
    this.editorialMarkers = [];

    if (band === 0) return;

    const dark = this.theme === 'dark';
    const rtl = isRtlLanguage(this.lang);
    const isCjk = this.lang === 'zh';

    for (const item of EDITORIAL_GEO_LABELS) {
      if (item.tier > band) continue;

      const text = item.labels[this.lang] ?? item.labels.en;
      const isOcean = item.kind === 'ocean';
      const el = document.createElement('div');
      el.className = 'harq-geo-label pointer-events-none select-none';
      if (rtl) el.setAttribute('dir', 'rtl');

      const letterSpacing = rtl
        ? '0em'
        : isCjk
          ? (isOcean ? '0.28em' : '0.16em')
          : isOcean
            ? '0.34em'
            : '0.24em';

      el.innerHTML = `<span style="
        display:inline-block;
        font-family:${isOcean && !rtl && !isCjk ? "Georgia, 'Times New Roman', serif" : "-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, sans-serif"};
        font-style:${isOcean && !rtl && !isCjk ? 'italic' : 'normal'};
        font-size:${isOcean ? (rtl || isCjk ? '9.5px' : '8px') : (rtl || isCjk ? '10px' : '8.5px')};
        font-weight:${isOcean ? '400' : '500'};
        text-transform:${rtl || isCjk ? 'none' : 'uppercase'};
        letter-spacing:${letterSpacing};
        color:${isOcean ? (dark ? 'rgba(182, 206, 232, 0.34)' : 'rgba(38, 66, 102, 0.42)') : (dark ? 'rgba(244, 244, 248, 0.56)' : 'rgba(24, 26, 32, 0.58)')};
        text-shadow:${dark ? '0 1px 5px rgba(0,0,0,0.85), 0 0 10px rgba(0,0,0,0.5)' : '0 1px 4px rgba(255,255,255,0.88)'};
        white-space:nowrap;
      ">${text}</span>`;

      const marker = new maplibregl.Marker({ element: el, anchor: 'center' })
        .setLngLat([item.lng, item.lat])
        .addTo(this.map);
      this.editorialMarkers.push(marker);
    }
  }

  // ═══════════════════ ANCIENT WONDERS GHOST LAYERS (ATLAS ACTUAL) ═══════════════════

  private installAncientGhostLayers() {
    if (this.disposed || this.historicalMode) return;
    const sourceId = 'ancient-wonders-ghost';
    if (!this.map.getSource(sourceId)) {
      this.map.addSource(sourceId, {
        type: 'geojson',
        data: buildAncientWondersGhostGeoJSON(),
      });
    }

    if (!this.map.getLayer('ancient-ghost-2d-fill')) {
      this.map.addLayer({
        id: 'ancient-ghost-2d-fill',
        type: 'fill',
        source: sourceId,
        paint: {
          'fill-color': ['get', 'color'],
          'fill-opacity': 0.28,
        },
        layout: {
          visibility: this.ghostMode === '2d' ? 'visible' : 'none',
        },
      });
    }

    if (!this.map.getLayer('ancient-ghost-2d-line')) {
      this.map.addLayer({
        id: 'ancient-ghost-2d-line',
        type: 'line',
        source: sourceId,
        paint: {
          'line-color': '#F3E8FF',
          'line-width': 2.0,
          'line-dasharray': [2.5, 1.8],
          'line-opacity': 0.92,
        },
        layout: {
          visibility: this.ghostMode === 'off' ? 'none' : 'visible',
        },
      });
    }

    if (!this.map.getSource('harq-spotlight')) {
      this.map.addSource('harq-spotlight', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });
    }
    if (!this.map.getLayer('harq-spotlight-glow')) {
      this.map.addLayer({
        id: 'harq-spotlight-glow',
        type: 'circle',
        source: 'harq-spotlight',
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 8, 12, 14, 34, 17, 68],
          'circle-color': '#e4c587',
          'circle-opacity': 0.22,
          'circle-blur': 0.85,
        },
      });
    }
    if (!this.map.getLayer('harq-spotlight-ring')) {
      this.map.addLayer({
        id: 'harq-spotlight-ring',
        type: 'circle',
        source: 'harq-spotlight',
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 8, 8, 14, 18, 17, 34],
          'circle-color': 'rgba(228,197,135,0)',
          'circle-stroke-color': '#f5dfb0',
          'circle-stroke-width': 1.8,
          'circle-stroke-opacity': 0.78,
        },
      });
    }

    if (!this.map.getLayer('ancient-ghost-3d')) {
      this.map.addLayer({
        id: 'ancient-ghost-3d',
        type: 'fill-extrusion',
        source: sourceId,
        paint: {
          'fill-extrusion-color': ['get', 'color'],
          'fill-extrusion-base': ['get', 'base'],
          'fill-extrusion-height': ['get', 'height'],
          'fill-extrusion-opacity': 0.56,
          'fill-extrusion-vertical-gradient': true,
        },
        layout: {
          visibility: this.ghostMode === '3d' ? 'visible' : 'none',
        },
      });
    }
  }

  private applyGhostVisibility() {
    if (this.disposed || this.historicalMode) return;
    if (this.map.getLayer('ancient-ghost-3d')) {
      this.map.setLayoutProperty('ancient-ghost-3d', 'visibility', this.ghostMode === '3d' ? 'visible' : 'none');
    }
    if (this.map.getLayer('ancient-ghost-2d-fill')) {
      this.map.setLayoutProperty('ancient-ghost-2d-fill', 'visibility', this.ghostMode === '2d' ? 'visible' : 'none');
    }
    if (this.map.getLayer('ancient-ghost-2d-line')) {
      this.map.setLayoutProperty('ancient-ghost-2d-line', 'visibility', this.ghostMode === 'off' ? 'none' : 'visible');
    }
  }

  private getTierForZoom(zoom: number): GlobeZoomTier {
    if (zoom < 4.5) return 'global';
    if (zoom < 10.2) return 'country';
    return 'city';
  }

  private computeClusters(tier: GlobeZoomTier): GlobeClusterNode[] {
    const nodes: GlobeClusterNode[] = [];
    const unpackWondersDirectly =
      this.works.length > 0 && this.works.length <= 16 && this.works.every((w) => Boolean(w.wonderKind));

    if (tier === 'global' && !unpackWondersDirectly) {
      const byCountry = new Map<string, WorkItem[]>();
      for (const w of this.works) {
        const ccKey = w.countryCode;
        const list = byCountry.get(ccKey) ?? [];
        list.push(w);
        byCountry.set(ccKey, list);
      }

      byCountry.forEach((items, cc) => {
        const subGroups: WorkItem[][] = [];
        for (const item of items) {
          let placed = false;
          for (const g of subGroups) {
            if (angularDeg(g[0].lat, g[0].lng, item.lat, item.lng) <= 10.5) {
              g.push(item);
              placed = true;
              break;
            }
          }
          if (!placed) subGroups.push([item]);
        }

        subGroups.forEach((group, gIdx) => {
          const avgLat = group.reduce((s, x) => s + x.lat, 0) / group.length;
          const avgLng = group.reduce((s, x) => s + x.lng, 0) / group.length;
          const ready = group.filter((x) => x.hasFull3DStudio).length;
          const pending = group.length - ready;
          if (group.length === 1) {
            const w = group[0];
            nodes.push({
              key: `g-work-${w.id}`,
              kind: 'work',
              lat: w.lat,
              lng: w.lng,
              label: t(w.country, this.lang),
              sublabel: t(w.title, this.lang),
              works: group,
              readyCount: ready,
              pendingCount: pending,
              work: w,
            });
          } else {
            // Global tier labels the country only; split subgroups show "x / y"
            // instead of naming the cluster after its oldest seed work's city.
            const regionLabel = t(group[0].country, this.lang);
            nodes.push({
              key: `g-country-${cc}-${gIdx}`,
              kind: 'country',
              lat: avgLat,
              lng: avgLng,
              label: regionLabel,
              sublabel: subGroups.length > 1 ? `${group.length} / ${items.length}` : undefined,
              works: group,
              readyCount: ready,
              pendingCount: pending,
            });
          }
        });
      });
    } else if (tier === 'country' && !unpackWondersDirectly) {
      const byCountry = new Map<string, WorkItem[]>();
      for (const w of this.works) {
        const list = byCountry.get(w.countryCode) ?? [];
        list.push(w);
        byCountry.set(w.countryCode, list);
      }

      byCountry.forEach((items, cc) => {
        // One city rule everywhere (see data/cityWorks.ts): group by canonical
        // city so Roma/París/Barcelona counts match Ciudades and atlases.
        // Vaticano (VA) stays separate from IT/Roma.
        const byCity = new Map<string, WorkItem[]>();
        for (const item of items) {
          const key = canonicalCityId(item);
          const list = byCity.get(key) ?? [];
          list.push(item);
          byCity.set(key, list);
        }
        const metroGroups = [...byCity.values()];

        metroGroups.forEach((group, mIdx) => {
          const avgLat = group.reduce((s, x) => s + x.lat, 0) / group.length;
          const avgLng = group.reduce((s, x) => s + x.lng, 0) / group.length;
          const ready = group.filter((x) => x.hasFull3DStudio).length;
          const pending = group.length - ready;
          if (group.length === 1) {
            const w = group[0];
            nodes.push({
              key: `c-work-${w.id}`,
              kind: 'work',
              lat: w.lat,
              lng: w.lng,
              label: t(w.city, this.lang),
              sublabel: t(w.title, this.lang),
              works: group,
              readyCount: ready,
              pendingCount: pending,
              work: w,
            });
          } else {
            // Prefer the city with the most works inside the group, breaking ties by major hubs
            const cityCounts = new Map<string, { count: number; sample: WorkItem }>();
            for (const x of group) {
              const cKey = x.city.es;
              const prev = cityCounts.get(cKey);
              if (prev) prev.count += 1;
              else cityCounts.set(cKey, { count: 1, sample: x });
            }
            const hubPriority = new Set([
              'Roma', 'París', 'Atenas', 'Florencia', 'Chicago', 'Nueva York', 'Tokio',
              'Madrid', 'Barcelona', 'Valencia', 'Berlín', 'Moscú', 'Brasilia', 'Rabat',
              'Marrakech', 'Venecia', 'Viena', 'Londres',
            ]);
            const bestCity = Array.from(cityCounts.values()).sort((a, b) => {
              if (b.count !== a.count) return b.count - a.count;
              const ah = hubPriority.has(a.sample.city.es) ? 1 : 0;
              const bh = hubPriority.has(b.sample.city.es) ? 1 : 0;
              return bh - ah;
            })[0].sample;
            nodes.push({
              key: `c-city-${cc}-${mIdx}`,
              kind: 'city',
              lat: avgLat,
              lng: avgLng,
              label: t(bestCity.city, this.lang),
              works: group,
              readyCount: ready,
              pendingCount: pending,
            });
          }
        });
      });
    } else {
      for (const w of this.works) {
        const ready = w.hasFull3DStudio ? 1 : 0;
        nodes.push({
          key: `w-${w.id}`,
          kind: 'work',
          lat: w.lat,
          lng: w.lng,
          label: t(w.title, this.lang),
          sublabel: t(w.city, this.lang),
          works: [w],
          readyCount: ready,
          pendingCount: 1 - ready,
          work: w,
        });
      }
    }

    return nodes;
  }

  private clearMarkers() {
    for (const m of this.markers) m.remove();
    this.markers = [];
    this.declutterNodes = [];
  }

  /**
   * Separates overlapping monument icons in screen space (especially dense cities like Rome)
   * without altering their underlying geographic coordinates. Smoothly converges back to exact
   * rooftop anchors when zoomed tightly into street level (zoom >= 16.4).
   */
  private applyMarkerDeclutter() {
    if (this.disposed || this.historicalMode || this.reference || this.declutterNodes.length < 2) return;
    const zoom = this.map.getZoom();
    // Keep global, continental & regional markers 100% locked to exact coordinates on the 3D globe;
    // only declutter dense city clusters between zoom 10.5 and 16.4 (converging back onto exact roofs >= 16.4).
    const strength =
      zoom < 10.5 || zoom >= 16.4
        ? 0
        : zoom > 14.8
          ? Math.max(0, 1 - (zoom - 14.8) / 1.6)
          : 1.0;

    if (strength <= 0.01) {
      for (const item of this.declutterNodes) {
        item.marker.setOffset([item.baseX, item.baseY]);
      }
      return;
    }

    const pts = this.declutterNodes.map((item) => {
      const p = this.map.project([item.lng, item.lat]);
      return { x: p.x, y: p.y, ox: 0, oy: 0, r: item.radius, fixed: item.fixed };
    });

    const maxDrift = 78;
    const pad = 8;
    const passes = 24;

    for (let iter = 0; iter < passes; iter++) {
      let moved = false;
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const a = pts[i];
          const b = pts[j];
          let dx = (b.x + b.ox) - (a.x + a.ox);
          let dy = (b.y + b.oy) - (a.y + a.oy);
          let dist = Math.hypot(dx, dy);
          const minDist = (a.r + b.r + pad) * strength;
          if (dist < minDist) {
            moved = true;
            if (dist < 0.01) {
              // Deterministic golden-angle spread when two monuments share nearly identical coords
              const angle = ((i * 7 + j * 13) % 36) * (Math.PI / 18);
              dx = Math.cos(angle);
              dy = Math.sin(angle);
              dist = 1;
            }
            const push = (minDist - dist) * 0.52;
            const nx = dx / dist;
            const ny = dy / dist;
            if (!a.fixed) {
              a.ox -= nx * push;
              a.oy -= ny * push;
            }
            if (!b.fixed) {
              b.ox += nx * push;
              b.oy += ny * push;
            }
          }
        }
      }
      for (const p of pts) {
        const d = Math.hypot(p.ox, p.oy);
        if (d > maxDrift) {
          p.ox = (p.ox / d) * maxDrift;
          p.oy = (p.oy / d) * maxDrift;
        }
      }
      if (!moved) break;
    }

    for (let i = 0; i < this.declutterNodes.length; i++) {
      const item = this.declutterNodes[i];
      const p = pts[i];
      item.marker.setOffset([Math.round(item.baseX + p.ox), Math.round(item.baseY + p.oy)]);
    }
  }

  private scheduleLoadingOn() {
    if (this.mapLoading || this.loadShowTimer !== null || this.disposed) return;
    this.loadShowTimer = window.setTimeout(() => {
      this.loadShowTimer = null;
      if (this.disposed) return;
      if (!this.map.areTilesLoaded() || !this.map.isStyleLoaded()) {
        this.setLoadingState(true);
      }
    }, 110);
  }

  private setLoadingState(next: boolean, immediate = false) {
    if (this.loadShowTimer !== null && (!next || immediate)) {
      window.clearTimeout(this.loadShowTimer);
      this.loadShowTimer = null;
    }
    if (this.loadSafetyTimer !== null) {
      window.clearTimeout(this.loadSafetyTimer);
      this.loadSafetyTimer = null;
    }
    if (next) {
      // Never leave the loader permanently stuck if an external tile fails or stalls
      this.loadSafetyTimer = window.setTimeout(() => {
        this.loadSafetyTimer = null;
        if (!this.disposed && this.mapLoading) {
          this.mapLoading = false;
          this.opts.onLoadingChange?.(false);
        }
      }, 6500);
    }
    if (this.mapLoading === next) return;
    this.mapLoading = next;
    this.opts.onLoadingChange?.(next);
  }

  private handleClusterClick(node: GlobeClusterNode) {
    if (node.kind === 'country') {
      this.opts.onClearCitySelection?.();
      this.fitWorksBounds(node.works, {
        maxZoom: 6.4,
        pitch: 12,
        bearing: 0,
        duration: 1150,
        padding: this.getRegionFitPadding(false),
      });
      return;
    }
    const sorted = [...node.works].sort((a, b) => {
      if (a.yearSort !== b.yearSort) return a.yearSort - b.yearSort;
      return t(a.title, this.lang).localeCompare(t(b.title, this.lang));
    });
    const countryLabel = sorted[0] ? t(sorted[0].country, this.lang) : '';
    this.opts.onSelectCityCluster?.({
      key: node.key,
      label: node.label,
      country: countryLabel,
      lat: node.lat,
      lng: node.lng,
      works: sorted,
    });
    this.fitWorksBounds(sorted, {
      maxZoom: 14.3,
      pitch: 42,
      bearing: -6,
      duration: 1400,
      padding: this.getRegionFitPadding(true),
    });
  }

  private getRegionFitPadding(withCityPalette: boolean): { top: number; bottom: number; left: number; right: number } {
    const el = this.map.getContainer();
    const w = Math.max(320, el.clientWidth || window.innerWidth || 1280);
    const h = Math.max(320, el.clientHeight || window.innerHeight || 720);
    let top = withCityPalette ? 176 : 120;
    let bottom = withCityPalette ? 196 : 165;
    let left = w >= 1220 ? 304 : w >= 920 ? 52 : 28;
    let right = withCityPalette
      ? (w >= 980 ? 380 : 34)
      : (w >= 1180 ? 296 : 34);
    if (withCityPalette && w < 980) bottom = 280;
    // Clamp defensively so MapLibre never receives impossible padding
    if (left + right > w - 140) {
      const scale = Math.max(0.25, (w - 140) / Math.max(1, left + right));
      left = Math.round(left * scale);
      right = Math.round(right * scale);
    }
    if (top + bottom > h - 140) {
      const scale = Math.max(0.25, (h - 140) / Math.max(1, top + bottom));
      top = Math.round(top * scale);
      bottom = Math.round(bottom * scale);
    }
    return { top, bottom, left, right };
  }

  private attachCutoutFallback(btn: HTMLButtonElement, accentColor: string, isReady: boolean, fallbackSize: number) {
    const img = btn.querySelector('img.harq-mini3d-img') as HTMLImageElement | null;
    if (!img) return;
    img.addEventListener('error', () => {
      const body = img.parentElement;
      if (!body || body.dataset.fallbackApplied === '1') return;
      body.dataset.fallbackApplied = '1';
      body.style.display = 'inline-flex';
      body.style.alignItems = 'center';
      body.style.justifyContent = 'center';
      body.innerHTML = `
        <span style="
          width:${fallbackSize}px;
          height:${fallbackSize}px;
          transform:rotate(45deg);
          background:${isReady ? 'rgba(16,185,129,0.28)' : 'rgba(6,12,22,0.92)'};
          border:2px solid ${accentColor};
          box-shadow:0 0 12px ${accentColor}88, inset 0 0 6px ${accentColor}55;
          display:inline-flex;
          align-items:center;
          justify-content:center;
        ">
          <span style="width:${Math.max(5, Math.round(fallbackSize * 0.34))}px;height:${Math.max(5, Math.round(fallbackSize * 0.34))}px;background:${accentColor};display:block;"></span>
        </span>
      `;
    }, { once: true });
  }

  private rebuildMarkers(force = false) {
    if (this.disposed || this.historicalMode) return;
    const zoom = this.map.getZoom();
    const nextTier = this.getTierForZoom(zoom);
    if (!force && nextTier === this.currentTier) return;
    this.currentTier = nextTier;
    this.opts.onTierChange?.(nextTier, zoom);

    this.clearMarkers();
    if (this.reference) return;
    const nodes = this.computeClusters(nextTier);
    const dark = this.theme === 'dark';
    const useCutouts = this.markerMode === 'cutouts';
    const useLights = this.markerMode === 'lights' || (nextTier === 'city' && this.map.getZoom() >= 12.2 && this.markerMode !== 'pins');
    this.lastLightsOn = useLights;

    for (const node of nodes) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.style.cursor = 'pointer';

      const singleMiniUrl = node.kind === 'work' && node.work ? getPure3DMiniatureUrl(node.work.id) : null;
      const clusterMiniWork = node.kind !== 'work' ? pickMiniatureWorkForGroup(node.works) : null;
      const clusterMiniUrl = clusterMiniWork ? getPure3DMiniatureUrl(clusterMiniWork.id) : null;

      if (useLights && node.kind === 'work' && node.work) {
        const w = node.work;
        const isSel = this.selectedWorkId === w.id;
        const isReady = Boolean(w.hasFull3DStudio);
        const dotColor = isSel ? '#fff0c4' : w.wonderKind ? '#e4c587' : isReady ? '#5ad49d' : '#f0c472';
        const escTitle = node.label.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        const escYear = t(w.dateLabel, this.lang).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        btn.className = `group at-marker-node${isSel ? ' is-selected' : ''}`;
        btn.setAttribute('aria-label', `${node.label} · ${escYear}`);
        btn.innerHTML = `
          <span style="position:relative;display:inline-flex;align-items:center;justify-content:center;width:${isSel ? 34 : 24}px;height:${isSel ? 34 : 24}px;">
            <span style="position:absolute;inset:0;border-radius:9999px;border:${isSel ? 2 : 1.3}px solid ${dotColor};opacity:${isSel ? 0.95 : 0.65};box-shadow:0 0 ${isSel ? 22 : 12}px ${dotColor};"></span>
            <span style="width:${isSel ? 12 : 8}px;height:${isSel ? 12 : 8}px;border-radius:9999px;background:${dotColor};box-shadow:0 0 ${isSel ? 16 : 10}px ${dotColor}, 0 0 2px #090b10;"></span>
          </span>
          <span class="at-map-tip${isSel ? ' is-pinned' : ''}" style="color:${isSel ? '#fff6dc' : '#f5dfb0'};">
            <strong>${escTitle}</strong><small>${escYear}</small>
          </span>
        `;
        btn.onclick = (ev) => {
          ev.stopPropagation();
          this.opts.onSelectWork(w);
        };
        btn.addEventListener('mouseenter', () => { btn.style.zIndex = '999'; });
        btn.addEventListener('mouseleave', () => { btn.style.zIndex = isSel ? '50' : ''; });
        const marker = new maplibregl.Marker({ element: btn, anchor: 'center' })
          .setLngLat([node.lng, node.lat])
          .addTo(this.map);
        this.markers.push(marker);
        this.declutterNodes.push({ marker, lng: node.lng, lat: node.lat, baseX: 0, baseY: 0, radius: isSel ? 18 : 13, fixed: isSel });
        continue;
      }

      if (useCutouts && (singleMiniUrl || clusterMiniUrl)) {
        // ═══════════════ PURE 3D ISOMETRIC ARCHITECTURAL MINIATURES (ZERO BACKGROUND, ZERO SURROUNDINGS) ═══════════════
        const phaseDelay = -((Math.abs(node.lat * 17.3 + node.lng * 11.7)) % 4.2);
        const phaseDuration = (3.8 + ((Math.abs(node.lat * 3.1 + node.lng * 7.3)) % 1.3)).toFixed(2);
        const delayStr = `${phaseDelay.toFixed(2)}s`;

        if (node.kind === 'work' && node.work && singleMiniUrl) {
          const w = node.work;
          const isReady = Boolean(w.hasFull3DStudio);
          const isSel = this.selectedWorkId === w.id;
          const wk = w.wonderKind;
          const isModernWonder = wk === 'modern' || wk === 'both';
          const isAncientOnly = wk === 'ancient';
          const showWonderDirect =
            this.works.length > 0 && this.works.length <= 16 && this.works.every((x) => Boolean(x.wonderKind));

          const accentColor = isModernWonder
            ? '#E8CC6E'
            : isAncientOnly
              ? '#C4B5FD'
              : isReady
                ? '#22c55e'
                : '#ef4444';

          const isGlobal = nextTier === 'global';
          const escTitle = node.label.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
          const escSub = (node.sublabel ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
          const dim = isSel
            ? 66
            : nextTier === 'city'
              ? 46
              : nextTier === 'country'
                ? 38
                : wk
                  ? 34
                  : 26;

          const ringW = Math.round(dim * 0.58);
          const pipSize = isGlobal ? (wk ? 9 : 6.5) : (wk ? 12 : 8.5);
          const tipAccent = isModernWonder ? '#f3da97' : isAncientOnly ? '#ddd6fe' : '#f8f2e4';

          btn.className = `group harq-mini3d at-marker-node${isSel ? ' is-selected' : ''}`;
          btn.setAttribute('aria-label', node.sublabel ? `${node.label} — ${node.sublabel}` : node.label);
          btn.innerHTML = `
            <span class="harq-mini3d-stage" style="width:${dim}px;height:${dim}px;">
              ${(isModernWonder || isSel) ? `<span class="harq-mini3d-pulse" style="width:${ringW}px;height:${ringW}px;border:1.2px solid ${accentColor};animation-delay:${delayStr};"></span>` : ''}
              <span class="harq-mini3d-ring" style="width:${ringW}px;height:${ringW}px;border:${isAncientOnly ? '1.2px dashed' : '1.2px solid'} ${accentColor}cc;box-shadow:0 0 ${isGlobal ? 4 : 8}px ${accentColor}44;"></span>
              <span class="harq-mini3d-shadow" style="animation-delay:${delayStr};animation-duration:${phaseDuration}s;"></span>
              <span class="harq-mini3d-body" style="width:${dim}px;height:${dim}px;animation-delay:${delayStr};animation-duration:${phaseDuration}s;">
                <img
                  src="${singleMiniUrl}"
                  alt=""
                  draggable="false"
                  decoding="async"
                  class="harq-mini3d-img"
                />
              </span>
              <span style="
                position:absolute;
                right:${isGlobal ? 0 : 1}px;
                bottom:${isGlobal ? 0 : 2}px;
                z-index:6;
                width:${pipSize}px;
                height:${pipSize}px;
                border-radius:9999px;
                background:${isModernWonder ? 'linear-gradient(135deg,#F5E096,#C89B2B)' : (isAncientOnly ? '#181326' : accentColor)};
                border:1.2px ${isAncientOnly ? 'dashed #C4B5FD' : 'solid rgba(12,15,22,0.92)'};
                box-shadow:0 2px 5px rgba(0,0,0,0.72);
                display:inline-flex;
                align-items:center;
                justify-content:center;
              ">${!isGlobal && isModernWonder ? '<svg viewBox="0 0 24 24" width="7" height="7" fill="#141108"><path d="M12 2l2.6 6.8 7.2 3-7.2 3-2.6 6.8-2.6-6.8-7.2-3 7.2-3z"/></svg>' : (!isGlobal && isAncientOnly ? '<svg viewBox="0 0 24 24" width="7" height="7" fill="none" stroke="#E9D5FF" stroke-width="2.5"><path d="M12 4L20 12 12 20 4 12z"/></svg>' : '')}</span>
            </span>
            <span class="at-map-tip${isSel ? ' is-pinned' : ''}" style="color:${isSel ? '#fff6dc' : tipAccent};">
              <strong>${escTitle}</strong>${escSub && escSub !== escTitle ? `<small>${escSub}</small>` : ''}
            </span>
          `;

          this.attachCutoutFallback(btn, accentColor, isReady, Math.max(14, Math.round(dim * 0.42)));

          btn.onclick = (ev) => {
            ev.stopPropagation();
            this.opts.onSelectWork(node.work!);
          };
          btn.addEventListener('mouseenter', () => { btn.style.zIndex = '999'; });
          btn.addEventListener('mouseleave', () => { btn.style.zIndex = isSel ? '50' : ''; });
        } else if (clusterMiniUrl) {
          const count = node.works.length;
          const hasModernW = node.works.some((x) => x.wonderKind === 'modern' || x.wonderKind === 'both');
          const ringAccent = hasModernW ? '#e4c587' : node.readyCount > 0 ? '#4ade80' : '#f87171';
          const isGlobalCluster = node.kind === 'country';
          const dim = isGlobalCluster ? 32 : 42;
          const ringW = Math.round(dim * 0.56);
          const badgeH = isGlobalCluster ? 16 : 17;
          const badgeFont = isGlobalCluster ? 9 : 9.5;
          const escLabel = node.label.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

          btn.className = 'group harq-mini3d at-marker-node';
          btn.setAttribute('aria-label', `${node.label} · ${count}`);
          btn.innerHTML = `
            <span class="harq-mini3d-stage" style="width:${dim}px;height:${dim}px;">
              <span class="harq-mini3d-ring" style="width:${ringW}px;height:${ringW}px;border:1.2px solid ${ringAccent}bb;box-shadow:0 0 ${isGlobalCluster ? 5 : 7}px ${ringAccent}33;"></span>
              <span class="harq-mini3d-shadow" style="animation-delay:${delayStr};animation-duration:${phaseDuration}s;"></span>
              <span class="harq-mini3d-body" style="width:${dim}px;height:${dim}px;animation-delay:${delayStr};animation-duration:${phaseDuration}s;">
                <img
                  src="${clusterMiniUrl}"
                  alt=""
                  draggable="false"
                  decoding="async"
                  class="harq-mini3d-img"
                />
              </span>
              <span style="
                position:absolute;
                right:${isGlobalCluster ? -2 : -3}px;
                bottom:${isGlobalCluster ? -1 : -2}px;
                z-index:8;
                display:inline-flex;
                align-items:center;
                justify-content:center;
              ">
                <span class="at-cluster-badge" style="
                  min-width:${badgeH + 1}px;
                  height:${badgeH + 1}px;
                  font-size:${badgeFont}px;
                ">${count}</span>
              </span>
            </span>
            <span class="at-map-tip">
              <strong>${escLabel}</strong><small>${count} ${this.lang === 'es' ? (count === 1 ? 'obra' : 'obras') : (count === 1 ? 'work' : 'works')}</small>
            </span>
          `;

          this.attachCutoutFallback(btn, ringAccent, node.readyCount > 0, Math.max(16, Math.round(dim * 0.46)));

          btn.onclick = (ev) => {
            ev.stopPropagation();
            this.handleClusterClick(node);
          };
          btn.addEventListener('mouseenter', () => { btn.style.zIndex = '999'; });
          btn.addEventListener('mouseleave', () => { btn.style.zIndex = ''; });
        }

        const isSelNode = node.kind === 'work' && Boolean(node.work) && this.selectedWorkId === node.work!.id;
        const radiusPx = node.kind === 'work'
          ? (nextTier === 'city' ? 24 : nextTier === 'country' ? 19 : 14)
          : (node.kind === 'country' ? 17 : 23);
        const marker = new maplibregl.Marker({
          element: btn,
          anchor: 'bottom',
          offset: [0, 8],
        })
          .setLngLat([node.lng, node.lat])
          .addTo(this.map);
        this.markers.push(marker);
        this.declutterNodes.push({
          marker,
          lng: node.lng,
          lat: node.lat,
          baseX: 0,
          baseY: 8,
          radius: radiusPx,
          fixed: isSelNode,
        });
        continue;
      }

      btn.className = 'group flex items-center gap-1.5 focus:outline-none select-none';

      if (node.kind === 'work' && node.work) {
        const w = node.work;
        const isReady = Boolean(w.hasFull3DStudio);
        const isSel = this.selectedWorkId === w.id;
        const wk = w.wonderKind;
        const isModernWonder = wk === 'modern' || wk === 'both';
        const isAncientOnly = wk === 'ancient';
        const showWonderDirect =
          this.works.length > 0 && this.works.length <= 16 && this.works.every((x) => Boolean(x.wonderKind));

        const dotColor = isModernWonder
          ? '#D4AF37'
          : isAncientOnly
            ? '#C4B5FD'
            : isReady
              ? '#22c55e'
              : '#ef4444';

        const baseTitle = node.label.split('(')[0].trim();
        const shortLabel =
          (nextTier === 'city' || showWonderDirect) && baseTitle.length > 26
            ? `${baseTitle.slice(0, 25).replace(/\s+\S*$/, '')}…`
            : baseTitle;

        const isGlobalPin = nextTier === 'global' && !isSel;
        const size = isSel ? 22 : (wk ? 21 : (isGlobalPin ? 14 : 13));

        let markerSymbolHtml = '';
        if (isModernWonder) {
          const bg = isReady
            ? 'radial-gradient(circle at 35% 30%, #4ade80, #16a34a)'
            : 'linear-gradient(135deg, #F5E096 0%, #D4AF37 55%, #9E7B1B 100%)';
          const starFill = isReady ? '#F5E096' : '#141108';
          const borderStyle = wk === 'both' ? '2px solid #DDD6FE' : '2px solid #FFF7D6';
          const glow = isReady
            ? '0 0 0 3px rgba(212,175,55,0.75), 0 0 18px rgba(212,175,55,0.55), 0 3px 12px rgba(0,0,0,0.7)'
            : '0 0 0 3px rgba(212,175,55,0.38), 0 0 18px rgba(212,175,55,0.48), 0 3px 12px rgba(0,0,0,0.7)';
          markerSymbolHtml = `
            <span style="
              width:${size}px;
              height:${size}px;
              border-radius:9999px;
              background:${bg};
              border:${borderStyle};
              box-shadow:${glow};
              display:inline-flex;
              align-items:center;
              justify-content:center;
              flex-shrink:0;
              transition:transform 160ms ease;
            " class="group-hover:scale-125">
              <svg viewBox="0 0 24 24" width="${Math.round(size * 0.58)}" height="${Math.round(size * 0.58)}" fill="${starFill}">
                <path d="M12 2.2l2.6 6.8 7.2 3-7.2 3-2.6 6.8-2.6-6.8-7.2-3 7.2-3L12 2.2z"/>
              </svg>
            </span>`;
        } else if (isAncientOnly) {
          markerSymbolHtml = `
            <span style="
              width:${size}px;
              height:${size}px;
              border-radius:9999px;
              background:rgba(18,15,28,0.86);
              border:2px dashed #C4B5FD;
              box-shadow:0 0 0 3px rgba(196,181,253,0.22), 0 0 16px rgba(167,139,250,0.38), 0 3px 12px rgba(0,0,0,0.7);
              display:inline-flex;
              align-items:center;
              justify-content:center;
              flex-shrink:0;
              transition:transform 160ms ease;
            " class="group-hover:scale-125">
              <svg viewBox="0 0 24 24" width="${Math.round(size * 0.54)}" height="${Math.round(size * 0.54)}" fill="none" stroke="#E9D5FF" stroke-width="2.2">
                <path d="M12 4.5L19.5 12 12 19.5 4.5 12 12 4.5z"/>
              </svg>
            </span>`;
        } else {
          const ringGlow = isReady
            ? '0 0 0 3px rgba(34,197,94,0.34), 0 2px 12px rgba(0,0,0,0.65)'
            : '0 0 0 3px rgba(239,68,68,0.32), 0 2px 12px rgba(0,0,0,0.65)';
          markerSymbolHtml = `
            <span style="
              width:${size}px;
              height:${size}px;
              border-radius:9999px;
              background:${dotColor};
              border:2.5px solid #ffffff;
              box-shadow:${ringGlow};
              display:inline-block;
              flex-shrink:0;
              transition:transform 160ms ease;
            " class="group-hover:scale-125"></span>`;
        }

        const escTitle = node.label.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        const escSub = (node.sublabel ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        const tipAccent = isModernWonder ? '#f3da97' : isAncientOnly ? '#ddd6fe' : '#f8f2e4';

        btn.className = `group at-marker-node flex items-center justify-center focus:outline-none select-none${isSel ? ' is-selected' : ''}`;
        btn.setAttribute('aria-label', node.sublabel ? `${node.label} — ${node.sublabel}` : node.label);
        btn.innerHTML = `
          ${markerSymbolHtml}
          <span class="at-map-tip${isSel ? ' is-pinned' : ''}" style="color:${isSel ? '#fff6dc' : tipAccent};">
            <strong>${escTitle}</strong>${escSub && escSub !== escTitle ? `<small>${escSub}</small>` : ''}
          </span>
        `;
        btn.onclick = (ev) => {
          ev.stopPropagation();
          this.opts.onSelectWork(node.work!);
        };
        btn.addEventListener('mouseenter', () => { btn.style.zIndex = '999'; });
        btn.addEventListener('mouseleave', () => { btn.style.zIndex = isSel ? '50' : ''; });
      } else {
        const count = node.works.length;
        const hasModernW = node.works.some((x) => x.wonderKind === 'modern' || x.wonderKind === 'both');
        const hasAncientW = node.works.some((x) => x.wonderKind === 'ancient' || x.wonderKind === 'both');
        const greenPct = Math.round((node.readyCount / Math.max(1, count)) * 100);
        const ringBg =
          node.readyCount > 0 && node.pendingCount > 0
            ? `conic-gradient(#22c55e 0% ${greenPct}%, #ef4444 ${greenPct}% 100%)`
            : node.readyCount > 0
              ? '#22c55e'
              : '#ef4444';

        const wonderPip = hasModernW
          ? `<span style="position:absolute;top:-4px;right:-4px;width:12px;height:12px;border-radius:9999px;background:linear-gradient(135deg,#F5E096,#C89B2B);border:1.5px solid #090a0e;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 0 8px rgba(212,175,55,0.7);"><svg viewBox="0 0 24 24" width="7" height="7" fill="#141108"><path d="M12 2l2.6 6.8 7.2 3-7.2 3-2.6 6.8-2.6-6.8-7.2-3 7.2-3z"/></svg></span>`
          : hasAncientW
            ? `<span style="position:absolute;top:-4px;right:-4px;width:12px;height:12px;border-radius:9999px;background:#1a1529;border:1.5px dashed #C4B5FD;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 0 8px rgba(196,181,253,0.6);"><svg viewBox="0 0 24 24" width="7" height="7" fill="none" stroke="#E9D5FF" stroke-width="2.6"><path d="M12 4L20 12 12 20 4 12z"/></svg></span>`
            : '';

        const isGlobalCluster = node.kind === 'country';
        const escLabel = node.label.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        btn.className = 'group at-marker-node flex items-center justify-center focus:outline-none select-none';
        btn.setAttribute('aria-label', `${node.label} · ${count}`);
        btn.innerHTML = `
          <span style="
            position:relative;
            padding:2px;
            border-radius:9999px;
            background:${ringBg};
            box-shadow:0 4px 14px rgba(0,0,0,0.62);
            display:inline-flex;
            align-items:center;
            justify-content:center;
            transition:transform 180ms ease;
          " class="group-hover:scale-110">
            ${wonderPip}
            <span style="
              min-width:${isGlobalCluster ? 24 : 22}px;
              height:${isGlobalCluster ? 24 : 22}px;
              padding:0 5px;
              border-radius:9999px;
              background:#0e121a;
              color:#f6eedc;
              font-size:10.5px;
              font-weight:700;
              font-family:var(--at-mono,ui-monospace,monospace);
              display:inline-flex;
              align-items:center;
              justify-content:center;
            ">${count}</span>
          </span>
          <span class="at-map-tip">
            <strong>${escLabel}</strong><small>${count} ${this.lang === 'es' ? (count === 1 ? 'obra' : 'obras') : (count === 1 ? 'work' : 'works')}</small>
          </span>
        `;
        btn.onclick = (ev) => {
          ev.stopPropagation();
          this.handleClusterClick(node);
        };
        btn.addEventListener('mouseenter', () => { btn.style.zIndex = '999'; });
        btn.addEventListener('mouseleave', () => { btn.style.zIndex = ''; });
      }

      const isSelWork = node.kind === 'work' && Boolean(node.work) && this.selectedWorkId === node.work!.id;
      const marker = new maplibregl.Marker({
        element: btn,
        anchor: 'center',
        offset: [0, 0],
      })
        .setLngLat([node.lng, node.lat])
        .addTo(this.map);
      this.markers.push(marker);
      this.declutterNodes.push({
        marker,
        lng: node.lng,
        lat: node.lat,
        baseX: 0,
        baseY: 0,
        radius: node.kind === 'work' ? 14 : 18,
        fixed: isSelWork,
      });
    }
    this.applyMarkerDeclutter();
  }

  // ───────────────────────────── PUBLIC API ─────────────────────────────

  public setHistoricalMode(
    enabled: boolean,
    epoch?: HistoricalEpoch,
    layers?: HistoricalLayerVisibility,
    displayYear?: number,
    showCampaigns = false,
    campaignProgress = 1,
    worldId?: HistoricalWorldId,
  ) {
    const modeChanged = this.historicalMode !== enabled;
    this.historicalMode = enabled;
    this.syncCapitalVisibility();
    if (worldId) this.historicalWorldId = worldId;
    if (epoch) this.historicalEpoch = epoch;
    if (layers) this.historicalLayers = { ...layers };
    if (typeof displayYear === 'number') this.historicalDisplayYear = displayYear;
    this.showHistoricalCampaigns = showCampaigns;
    this.historicalCampaignProgress = campaignProgress;

    if (!enabled) {
      this.selectedPowerId = null;
      this.selectedCityId = null;
      this.clearTacticalUnitMarkers();
    }

    if (modeChanged) {
      this.clearMarkers();
      this.clearEditorialMarkers();
      this.setLoadingState(true, true);
      this.map.setStyle(buildMapStyle(this.basemap, this.theme, this.historicalMode));
      if (enabled && epoch) {
        this.map.flyTo({
          center: [epoch.camera.lng, epoch.camera.lat],
          zoom: epoch.camera.zoom,
          pitch: showCampaigns ? epoch.camera.pitch : 28,
          bearing: showCampaigns ? epoch.camera.bearing : 0,
          duration: 1350,
          essential: true,
        });
      } else {
        this.map.flyTo({
          center: [12.0, 39.0],
          zoom: 2.35,
          pitch: 0,
          bearing: 0,
          duration: 1050,
          essential: true,
        });
      }
    } else if (enabled) {
      this.updateHistoricalEpoch(this.historicalEpoch, this.historicalLayers, this.historicalDisplayYear, showCampaigns, campaignProgress, false);
    }
  }

  public updateHistoricalEpoch(
    epoch: HistoricalEpoch,
    layers: HistoricalLayerVisibility,
    displayYear: number,
    showCampaigns: boolean,
    campaignProgress: number,
    animateCamera = false,
    guidedCamera = false,
    worldId?: HistoricalWorldId,
  ) {
    if (this.disposed) return;
    if (worldId) this.historicalWorldId = worldId;
    this.historicalEpoch = epoch;
    this.historicalLayers = { ...layers };
    this.historicalDisplayYear = displayYear;
    this.showHistoricalCampaigns = showCampaigns;
    this.historicalCampaignProgress = campaignProgress;

    if (!this.historicalMode) return;

    if (this.map.getSource('hist-roman')) {
      this.installHistoricalVectorLayers();
      this.applyHistoricalLayerVisibility();
      this.rebuildHistoricalMarkers();
    } else if (this.map.isStyleLoaded()) {
      this.installHistoricalVectorLayers();
      this.applyHistoricalLayerVisibility();
      this.rebuildHistoricalMarkers();
    }

    if (animateCamera) {
      this.map.flyTo({
        center: [epoch.camera.lng, epoch.camera.lat],
        zoom: epoch.camera.zoom,
        pitch: guidedCamera ? epoch.camera.pitch : Math.min(34, epoch.camera.pitch),
        bearing: guidedCamera ? epoch.camera.bearing : 0,
        duration: guidedCamera ? 2100 : 1200,
        essential: true,
      });
    }
  }

  /** Lightweight 60fps GPU data update for animated conquest vectors during Documentary playback */
  public updateHistoricalCampaignFrame(
    epoch: HistoricalEpoch,
    progress01: number,
    displayYear: number,
    showCampaigns: boolean,
  ) {
    if (this.disposed || !this.historicalMode) return;
    const lineSrc = this.map.getSource('hist-campaigns') as maplibregl.GeoJSONSource | undefined;
    const headSrc = this.map.getSource('hist-campaign-heads') as maplibregl.GeoJSONSource | undefined;
    if (!lineSrc && !headSrc) return;
    this.historicalCampaignProgress = progress01;
    this.historicalDisplayYear = displayYear;
    this.showHistoricalCampaigns = showCampaigns;

    if (lineSrc) {
      lineSrc.setData(
        showCampaigns
          ? buildCampaignVectorsGeoJSON(epoch, progress01)
          : { type: 'FeatureCollection', features: [] },
      );
    }
    if (headSrc) {
      headSrc.setData(
        showCampaigns
          ? buildCampaignHeadsGeoJSON(epoch, progress01)
          : { type: 'FeatureCollection', features: [] },
      );
    }

    // Pulse the conquest spearhead halo gently at 60fps
    if (showCampaigns && this.map.getLayer('hist-campaigns-heads-halo')) {
      const pulse = 11 + Math.sin(performance.now() * 0.008) * 5.5;
      this.map.setPaintProperty('hist-campaigns-heads-halo', 'circle-radius', pulse);
    }

    // Move tactical naval fleets & marching legions smoothly along their conquest routes
    if (this.tacticalUnitMarkers.length > 0) {
      this.updateTacticalUnitPositions(progress01);
    }

    // Light up newly founded cities on the fly as the historical clock crosses their founding year!
    if (this.historicalLayers.cities) {
      const nextCount = getWorldCitiesForYear(this.historicalWorldId, displayYear).length;
      if (nextCount !== this.lastCityCountForYear) {
        this.rebuildHistoricalMarkers();
      }
    }
  }

  public setHistoricalLayers(layers: HistoricalLayerVisibility) {
    this.historicalLayers = { ...layers };
    if (!this.historicalMode || !this.map.getSource('hist-roman')) return;
    this.applyHistoricalLayerVisibility();
    this.rebuildHistoricalMarkers();
  }

  public setHistoricalSelection(powerId: string | null, cityId: string | null) {
    this.selectedPowerId = powerId;
    this.selectedCityId = cityId;
    if (!this.historicalMode || !this.map.getSource('hist-roman')) return;
    this.updateHistoricalSelectionPaint();
    this.rebuildHistoricalMarkers();
  }

  public setWorks(works: WorkItem[]) {
    this.works = works;
    if (!this.historicalMode) {
      this.rebuildMarkers(true);
    }
  }

  public setBasemap(style: GlobeBasemapStyle) {
    if (this.basemap === style) return;
    this.basemap = style;
    if (!this.historicalMode) {
      this.setLoadingState(true, true);
      this.map.setStyle(buildMapStyle(this.basemap, this.theme, false));
    }
  }

  public setMarkerMode(mode: GlobeMarkerMode) {
    if (this.markerMode === mode) return;
    this.markerMode = mode;
    if (!this.historicalMode) {
      this.rebuildMarkers(true);
    }
  }

  public setGhostMode(mode: GhostOverlayMode) {
    if (this.ghostMode === mode) return;
    this.ghostMode = mode;
    if (!this.historicalMode) {
      this.applyGhostVisibility();
      if (this.selectedWorkId && VANISHED_WONDER_IDS.has(this.selectedWorkId)) {
        this.map.easeTo({
          pitch: mode === '2d' ? 0 : mode === '3d' ? 56 : 36,
          duration: 520,
        });
      }
    }
  }

  public setTheme(theme: ThemeMode) {
    if (this.theme === theme) return;
    this.theme = theme;
    if (this.historicalMode || this.basemap === 'canvas' || this.basemap === 'hybrid') {
      this.setLoadingState(true, true);
      this.map.setStyle(buildMapStyle(this.basemap, this.theme, this.historicalMode));
    } else {
      this.rebuildMarkers(true);
    }
  }

  public setLang(lang: Language) {
    if (this.lang === lang) return;
    const previousLang = this.lang;
    this.lang = lang;
    this.capitalPopup?.remove();
    if (!this.historicalMode && this.map.getSource('harq-world-capitals')) {
      removeCapitalLayers(this.map, previousLang);
      installCapitalLayers(this.map, lang, this.shouldShowCapitals());
    }
    if (this.historicalMode) {
      this.rebuildHistoricalMarkers();
    } else {
      this.rebuildEditorialMarkers(true);
      this.rebuildMarkers(true);
    }
  }

  public centrePoint(): Point {
    const { lat, lng } = this.map.getCenter().wrap();
    return { lat, lng };
  }

  public setReference(point?: Point, spacing = 0) {
    if (this.disposed) return;
    this.map.getContainer().classList.toggle('harq-inspecting', !!point);
    if (!point) {
      if (!this.reference) return;
      this.reference.pin.remove();
      this.reference = undefined;
      for (const id of ['harq-grid', 'harq-sites']) {
        if (this.map.getLayer(id)) this.map.removeLayer(id);
        if (this.map.getSource(id)) this.map.removeSource(id);
      }
      this.rebuildMarkers(true);
      return;
    }
    let pin = this.reference?.pin;
    if (!pin) {
      this.clearMarkers();
      const el = document.createElement('div');
      el.className = 'harq-reference-pin';
      pin = new maplibregl.Marker({ element: el }).setLngLat([point.lng, point.lat]).addTo(this.map);
    }
    pin.setLngLat([point.lng, point.lat]);
    this.reference = { point, spacing, pin };
    if (this.map.getLayer('bg-space')) this.drawReference();
  }

  private drawReference() {
    if (!this.reference || this.historicalMode) return;
    const { point, spacing } = this.reference;
    const utm = toUTM(point);
    const grid: GeoJSON.MultiLineString = utm && spacing
      ? gridAround(utm, spacing) : { type: 'MultiLineString', coordinates: [] };
    const existing = this.map.getSource<maplibregl.GeoJSONSource>('harq-grid');
    if (existing) existing.setData(grid);
    else this.map.addSource('harq-grid', { type: 'geojson', data: grid });
    if (!this.map.getLayer('harq-grid')) this.map.addLayer({
      id: 'harq-grid', source: 'harq-grid', type: 'line', minzoom: 10,
      paint: { 'line-width': 1, 'line-opacity': 0.74, 'line-color': '#61efdd' },
    });
    if (!this.map.getSource('harq-sites')) this.map.addSource('harq-sites', {
      type: 'geojson',
      data: { type: 'FeatureCollection', features: this.works.filter(validPoint).map(w => ({
        type: 'Feature', properties: { id: w.id }, geometry: { type: 'Point', coordinates: [w.lng, w.lat] },
      })) },
    });
    if (!this.map.getLayer('harq-sites')) this.map.addLayer({
      id: 'harq-sites', type: 'circle', source: 'harq-sites',
      paint: {
        'circle-color': '#ffdf91', 'circle-stroke-color': '#291f0c', 'circle-stroke-width': 1,
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 2, 2.5, 12, 5],
      },
    });
  }

  public setSelectedWorkId(id: string | null) {
    this.selectedWorkId = id;
    if (!this.historicalMode) {
      this.updateSpotlight(id ? this.works.find((w) => w.id === id) ?? null : null);
      this.rebuildMarkers(true);
    }
  }

  private updateSpotlight(work: WorkItem | null) {
    const src = this.map.getSource<maplibregl.GeoJSONSource>('harq-spotlight');
    if (!src) return;
    src.setData({
      type: 'FeatureCollection',
      features: work && validPoint(work)
        ? [{ type: 'Feature', properties: { id: work.id }, geometry: { type: 'Point', coordinates: [work.lng, work.lat] } }]
        : [],
    });
  }

  /**
   * Smooth continuous dive from orbital satellite altitude straight down to street/neighborhood view,
   * landing slightly left of the right-side layered monument sheet without changing screen.
   */
  public diveToWork(work: WorkItem, withRightSheet = true) {
    if (!validPoint(work)) return;
    const isVanished = VANISHED_WONDER_IDS.has(work.id);
    const el = this.map.getContainer();
    const w = Math.max(320, el.clientWidth || window.innerWidth || 1280);
    const padding = {
      top: 78,
      bottom: 96,
      left: w >= 1220 ? 64 : 24,
      right: withRightSheet && w >= 860 ? 378 : 24,
    };
    this.updateSpotlight(work);
    this.map.flyTo({
      center: [work.lng, work.lat],
      zoom: isVanished ? 16.5 : 16.8,
      pitch: isVanished ? (this.ghostMode === '2d' ? 0 : 54) : 56,
      bearing: isVanished ? -22 : -14,
      curve: 1.42,
      speed: 0.92,
      padding,
      essential: true,
    });
  }

  public fitWorksBounds(
    works: WorkItem[],
    opts?: {
      maxZoom?: number;
      pitch?: number;
      bearing?: number;
      duration?: number;
      padding?: { top: number; bottom: number; left: number; right: number };
    },
  ) {
    const valid = works.filter(validPoint);
    if (valid.length === 0) return;
    const pitch = opts?.pitch ?? 28;
    const bearing = opts?.bearing ?? -6;
    const duration = opts?.duration ?? 1150;
    const maxZoom = opts?.maxZoom ?? 14.3;

    if (valid.length === 1) {
      this.flyTo(valid[0].lat, valid[0].lng, Math.min(maxZoom, 15.2), pitch, bearing, duration);
      return;
    }

    const bounds = new maplibregl.LngLatBounds();
    for (const w of valid) bounds.extend([w.lng, w.lat]);
    const sw = bounds.getSouthWest();
    const ne = bounds.getNorthEast();
    const span = angularDeg(sw.lat, sw.lng, ne.lat, ne.lng);
    if (span < 0.002) {
      this.flyTo(sw.lat, sw.lng, Math.min(maxZoom, 15.2), pitch, bearing, duration);
      return;
    }

    const padding = opts?.padding ?? this.getRegionFitPadding(true);
    this.map.fitBounds(bounds, {
      padding,
      maxZoom,
      pitch,
      bearing,
      duration,
      essential: true,
    });
  }

  public flyTo(lat: number, lng: number, zoom = 6.0, pitch = 0, bearing = 0, duration = 1250) {
    this.map.flyTo({
      center: [lng, lat],
      zoom,
      pitch,
      bearing,
      duration,
      essential: true,
    });
  }

  public zoomBy(delta: number) {
    const z = this.map.getZoom();
    this.map.easeTo({ zoom: Math.max(1.35, Math.min(18.8, z + delta)), duration: 380 });
  }

  public togglePitch() {
    const p = this.map.getPitch();
    this.map.easeTo({ pitch: p > 20 ? 0 : 50, duration: 550 });
  }

  public resetGlobalView() {
    if (this.historicalMode) {
      const c = this.historicalEpoch.camera;
      this.flyTo(c.lat, c.lng, c.zoom, 30, 0, 1100);
      return;
    }
    this.selectedWorkId = null;
    this.flyTo(41.0, 12.0, 2.02, 0, 0);
    this.rebuildMarkers(true);
  }

  public resize() {
    if (!this.disposed) this.map.resize();
  }

  public dispose() {
    if (this.loadShowTimer !== null) window.clearTimeout(this.loadShowTimer);
    if (this.loadSafetyTimer !== null) window.clearTimeout(this.loadSafetyTimer);
    this.reference?.pin.remove();
    this.capitalPopup?.remove();
    this.disposed = true;
    this.clearMarkers();
    this.clearTacticalUnitMarkers();
    this.clearWorldEraMarkers();
    this.clearEditorialMarkers();
    this.map.remove();
  }
}

