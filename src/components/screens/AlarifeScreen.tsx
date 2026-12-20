import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import {
  AlertTriangle, Box, Building2, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight,
  ChevronUp, Columns3, DoorOpen, Download, Eye, EyeOff, FileDown, FileUp, FlipHorizontal2,
  Globe2, Grid, Hand, Home, Layers, Loader2, LocateFixed, Magnet, Map as MapIcon, MapPin,
  Maximize2, Minus, Moon, MousePointer2, Move, PanelTop, Plus, Redo2, RotateCw, Ruler,
  Search, Settings2, ShieldCheck, Sparkles, Square, Sun, Trash2, Trees, Undo2, Waves, X,
  XCircle, ZoomIn, ZoomOut,
} from 'lucide-react';
import type { AppSettings } from '@/types/harq';
import {
  auditBimProject,
  computeBuildablePolygon,
  createBlankBimProject,
  createSampleHouseProject,
  DC09_ZONE_MIN_AREA,
  SPANISH_SLAB_COMPOSITES,
  SPANISH_WALL_COMPOSITES,
  STRUCTURAL_SECTIONS,
  type AlarifeViewMode,
  type BimProjectState,
  type CadToolId,
  type ParcelContext,
  type ZoneUsageId,
} from '@/data/alarifeBimData';
import { buildAlarifeIfc4, downloadIfcFile } from '@/data/alarifeIfcExport';
import {
  IMPORT_COMPATIBILITY_MATRIX,
  importExternalAecFile,
  type ImportedLayerData,
} from '@/data/alarifeMultiFormatImporter';
import { fetchRealSpanishParcel, type RealCatastroParcelData } from '@/data/spainCatastroApi';
import {
  fetchUrbanContext2Km,
  SPAIN_WMS_LAYERS,
  type AlarifeBaseLayer,
  type UrbanContext2Km,
} from '@/data/spainUrbanContextApi';
import {
  AlarifePlanCanvas,
  type ActiveToolDefaults,
  type AlarifePlanCanvasHandle,
  type SelectedBimRef,
} from './AlarifePlanCanvas';
import {
  IsoBeam3D,
  IsoColumn3D,
  IsoDoor3D,
  IsoSlab3D,
  IsoWall3D,
  IsoWindow3D,
  IsoZone3D,
} from './Alarife3DIcons';
import { AlarifeBimEngine } from '@/three/alarife/AlarifeBimEngine';
import './alarife.css';

interface AlarifeScreenProps {
  settings: AppSettings;
  suspended?: boolean;
}

type RibbonTab = 'arch' | 'struct' | 'gis' | 'insert' | 'annotate' | 'norm';
type RightInspectorTab = 'solar' | 'plantas' | 'norm' | 'capas' | 'import';

const AlarifeStarEmblem: React.FC<{ size?: number }> = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true" className="hq-tm-star">
    <rect x="7" y="7" width="22" height="22" stroke="#c48f2d" strokeWidth="1.6" />
    <rect x="7" y="7" width="22" height="22" stroke="#0284c7" strokeWidth="1.6" transform="rotate(45 18 18)" />
    <circle cx="18" cy="18" r="3.4" stroke="#c48f2d" strokeWidth="1.5" />
    <circle cx="18" cy="18" r="1.4" fill="#0284c7" />
  </svg>
);

const SPAIN_CITY_JUMPS: { name: string; lat: number; lng: number }[] = [
  { name: 'Valencia', lat: 39.4648, lng: -0.3694 },
  { name: 'Madrid', lat: 40.4255, lng: -3.6885 },
  { name: 'Barcelona', lat: 41.3917, lng: 2.1649 },
  { name: 'Sevilla', lat: 37.3834, lng: -6.0046 },
  { name: 'Granada', lat: 37.1765, lng: -3.5979 },
  { name: 'Córdoba', lat: 37.8845, lng: -4.7794 },
  { name: 'Málaga', lat: 36.7196, lng: -4.4200 },
];

const ARCHICAD_GROUPS: {
  title: string;
  items: { id: CadToolId; label: string; keyHint: string; icon: React.ReactNode }[];
}[] = [
  {
    title: 'SELECCIÓN',
    items: [
      { id: 'select', label: 'Flecha', keyHint: 'V', icon: <MousePointer2 size={18} /> },
      { id: 'pan', label: 'Mano / Pan', keyHint: 'H', icon: <Hand size={18} /> },
      { id: 'drag', label: 'Mover', keyHint: 'Ctrl+D', icon: <Move size={18} /> },
      { id: 'rotate', label: 'Rotar', keyHint: 'Ctrl+E', icon: <RotateCw size={18} /> },
    ],
  },
  {
    title: 'DISEÑO',
    items: [
      { id: 'wall', label: 'Muro', keyHint: 'W', icon: <Square size={18} /> },
      { id: 'door', label: 'Puerta', keyHint: 'D', icon: <DoorOpen size={18} /> },
      { id: 'window', label: 'Ventana', keyHint: 'N', icon: <PanelTop size={18} /> },
      { id: 'slab', label: 'Forjado', keyHint: 'S', icon: <Layers size={18} /> },
      { id: 'roof', label: 'Cubierta', keyHint: 'R', icon: <Home size={18} /> },
      { id: 'zone', label: 'Zona m²', keyHint: 'Z', icon: <Grid size={18} /> },
    ],
  },
  {
    title: 'ESTRUCTURA',
    items: [
      { id: 'column', label: 'Pilar', keyHint: 'C', icon: <Columns3 size={18} /> },
      { id: 'beam', label: 'Viga', keyHint: 'B', icon: <Minus size={18} /> },
    ],
  },
  {
    title: 'DOC.',
    items: [
      { id: 'line', label: 'Eje Guía', keyHint: 'L', icon: <Maximize2 size={16} /> },
      { id: 'dimension', label: 'Cota', keyHint: 'M', icon: <Ruler size={18} /> },
    ],
  },
];

/* ─── LIVE MINI SVG PREVIEW OF THE EXACT REAL IRREGULAR CATASTRO POLYGON ─── */
const ParcelPolygonPreviewSvg: React.FC<{
  parcel: RealCatastroParcelData;
  setbackStreet: number;
  setbackSide: number;
}> = ({ parcel, setbackStreet, setbackSide }) => {
  const buildable = useMemo(
    () => computeBuildablePolygon(parcel.polygon, parcel.edges, setbackStreet, setbackSide),
    [parcel, setbackStreet, setbackSide],
  );
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const [x, y] of parcel.polygon) {
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
  }
  const w = Math.max(4, maxX - minX);
  const h = Math.max(4, maxY - minY);
  const pad = Math.max(w, h) * 0.16;
  const vb = `${(minX - pad).toFixed(2)} ${(minY - pad).toFixed(2)} ${(w + pad * 2).toFixed(2)} ${(h + pad * 2).toFixed(2)}`;
  const sw = Math.max(w, h) * 0.014;
  const ptsStr = (pts: [number, number][]) => pts.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
  return (
    <div className="hq-tm-poly-preview">
      <div className="hq-tm-poly-head">
        <span>GEOMETRÍA REAL DEL CATASTRO</span>
        <b>{parcel.polygon.length} vértices · {parcel.officialAreaM2} m²</b>
      </div>
      <svg viewBox={vb} className="hq-tm-poly-svg">
        <polygon points={ptsStr(parcel.polygon)} fill="rgba(196,143,45,0.12)" stroke="none" />
        {parcel.edges.map((ed) => (
          <line
            key={ed.index}
            x1={ed.p1[0]} y1={ed.p1[1]} x2={ed.p2[0]} y2={ed.p2[1]}
            stroke={ed.kind === 'vial' ? '#0284c7' : '#c48f2d'}
            strokeWidth={ed.kind === 'vial' ? sw * 1.4 : sw}
            strokeLinecap="round"
          />
        ))}
        {buildable.length >= 3 && (
          <polygon
            points={ptsStr(buildable)}
            fill="rgba(2,132,199,0.12)"
            stroke="#0284c7"
            strokeWidth={sw * 0.9}
            strokeDasharray={`${sw * 3} ${sw * 2}`}
          />
        )}
      </svg>
      <div className="hq-tm-poly-legend">
        <span><i style={{ background: '#0284c7' }} /> Vial</span>
        <span><i style={{ background: '#c48f2d' }} /> Medianera</span>
        <span><i style={{ border: '1.5px dashed #0284c7' }} /> Edificable</span>
      </div>
    </div>
  );
};

/* ─────────────────── SPAIN REAL CATASTRO INSPIRE WFS PARCEL PICKER ─────────────────── */
const SpainCatastroRealPicker: React.FC<{
  initialParcel: ParcelContext;
  onClose: () => void;
  onImportRealParcel: (next: ParcelContext) => void;
}> = ({ initialParcel, onClose, onImportRealParcel }) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);

  const [lat, setLat] = useState(initialParcel.lat);
  const [lng, setLng] = useState(initialParcel.lng);
  const [refInput, setRefInput] = useState(initialParcel.refcat || '');
  const [showCatastro, setShowCatastro] = useState(true);
  const [includeNeighbors, setIncludeNeighbors] = useState(true);
  const [setbackFrontM, setSetbackFrontM] = useState(initialParcel.setbackFrontM);
  const [setbackSideM, setSetbackSideM] = useState(initialParcel.setbackSideM);
  const [maxCorniceM, setMaxCorniceM] = useState(initialParcel.maxCorniceM);
  const [buildabilityIndex, setBuildabilityIndex] = useState(initialParcel.buildabilityIndex);
  const [fetching, setFetching] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [liveParcel, setLiveParcel] = useState<RealCatastroParcelData | null>(null);

  const queryParcel = useCallback(async (qLat: number, qLng: number, explicitRef?: string) => {
    setFetching(true);
    setErrorMsg(null);
    try {
      const data = await fetchRealSpanishParcel(qLat, qLng, explicitRef, includeNeighbors);
      setLiveParcel(data);
      setRefInput(data.refcat);
      setLat(data.lat);
      setLng(data.lng);
      markerRef.current?.setLngLat([data.lng, data.lat]);
      mapRef.current?.flyTo({ center: [data.lng, data.lat], zoom: 17.5, duration: 700 });
    } catch (err) {
      setLiveParcel(null);
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo consultar el Catastro en ese punto.');
    } finally {
      setFetching(false);
    }
  }, [includeNeighbors]);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const map = new maplibregl.Map({
      container: el,
      center: [lng, lat],
      zoom: 17.5,
      attributionControl: false,
      style: {
        version: 8,
        sources: {
          esri: { type: 'raster', tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'], tileSize: 256 },
          pnoa: { type: 'raster', tiles: ['https://www.ign.es/wms-inspire/pnoa-ma?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&FORMAT=image/jpeg&LAYERS=OI.OrthoimageCoverage&SRS=EPSG:3857&STYLES=&WIDTH=256&HEIGHT=256&BBOX={bbox-epsg-3857}'], tileSize: 256 },
          catastro: { type: 'raster', tiles: ['https://ovc.catastro.meh.es/Cartografia/WMS/ServidorWMS.aspx?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&FORMAT=image/png&TRANSPARENT=true&LAYERS=Catastro&SRS=EPSG:3857&STYLES=&WIDTH=256&HEIGHT=256&BBOX={bbox-epsg-3857}'], tileSize: 256 },
        },
        layers: [
          { id: 'esri-base', type: 'raster', source: 'esri' },
          { id: 'ign-pnoa', type: 'raster', source: 'pnoa', paint: { 'raster-opacity': 0.92 } },
          { id: 'catastro-wms', type: 'raster', source: 'catastro', paint: { 'raster-opacity': 0.88 } },
        ],
      },
    });
    mapRef.current = map;
    const marker = new maplibregl.Marker({ color: '#0284c7' }).setLngLat([lng, lat]).addTo(map);
    markerRef.current = marker;
    map.on('click', (ev: maplibregl.MapMouseEvent) => {
      const nLat = +ev.lngLat.lat.toFixed(6);
      const nLng = +ev.lngLat.lng.toFixed(6);
      setLat(nLat); setLng(nLng);
      marker.setLngLat([nLng, nLat]);
      void queryParcel(nLat, nLng);
    });
    void queryParcel(lat, lng, initialParcel.refcat || undefined);
    return () => { map.remove(); mapRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const m = mapRef.current;
    if (!m || !m.isStyleLoaded()) return;
    if (m.getLayer('catastro-wms')) m.setLayoutProperty('catastro-wms', 'visibility', showCatastro ? 'visible' : 'none');
  }, [showCatastro]);

  const jumpCity = (cLat: number, cLng: number) => {
    setLat(cLat); setLng(cLng);
    markerRef.current?.setLngLat([cLng, cLat]);
    mapRef.current?.flyTo({ center: [cLng, cLat], zoom: 17.5, duration: 750 });
    void queryParcel(cLat, cLng);
  };

  const handleConfirm = () => {
    if (!liveParcel) return;
    onImportRealParcel({
      active: true,
      refcat: liveParcel.refcat,
      address: liveParcel.address,
      epsg: liveParcel.epsg,
      officialAreaM2: liveParcel.officialAreaM2,
      label: `${liveParcel.address} (${liveParcel.refcat})`,
      lat: liveParcel.lat,
      lng: liveParcel.lng,
      widthM: liveParcel.bboxW,
      depthM: liveParcel.bboxD,
      polygon: liveParcel.polygon,
      edges: liveParcel.edges,
      neighborParcels: liveParcel.neighborParcels,
      setbackFrontM,
      setbackSideM,
      setbackBackM: setbackSideM,
      maxCorniceM,
      maxOccupancyPct: 80,
      buildabilityIndex,
      neighbors: includeNeighbors ? liveParcel.neighbors : [],
    });
  };

  return (
    <div className="hq-tm-modal-bg" onClick={onClose}>
      <div className="hq-tm-modal" onClick={(e) => e.stopPropagation()}>
        <div className="hq-tm-modal-head">
          <div className="hq-tm-modal-brand">
            <AlarifeStarEmblem size={24} />
            <div>
              <span>SEDE ELECTRÓNICA DEL CATASTRO · INSPIRE WFS + IGN PNOA</span>
              <h3>Selecciona solar en España (se cargará entorno urbano 2×2 km)</h3>
            </div>
          </div>
          <div className="hq-tm-city-bar">
            {SPAIN_CITY_JUMPS.map((c) => (
              <button key={c.name} type="button" onClick={() => jumpCity(c.lat, c.lng)}>{c.name}</button>
            ))}
            <button type="button" className="is-close" onClick={onClose}><X size={16} /></button>
          </div>
        </div>
        <div className="hq-tm-modal-body">
          <div className="hq-tm-map-col">
            <div ref={hostRef} className="hq-tm-map-el" />
            <div className="hq-tm-map-pill">
              <div className="hq-tm-ref-search">
                <input
                  type="text"
                  placeholder="Referencia Catastral (14 car.) ej. 5199406YJ2659G"
                  value={refInput}
                  onChange={(e) => setRefInput(e.target.value.toUpperCase())}
                />
                <button type="button" onClick={() => void queryParcel(lat, lng, refInput)}>
                  <Search size={13} /> Buscar
                </button>
              </div>
              <button type="button" className={`hq-tm-wms-btn ${showCatastro ? 'is-on' : ''}`} onClick={() => setShowCatastro((v) => !v)}>
                <Layers size={13} /> Catastro
              </button>
            </div>
          </div>
          <div className="hq-tm-modal-side">
            {fetching && (
              <div className="hq-tm-status is-loading"><Loader2 size={16} className="hq-tm-spin" /><span>Extrayendo polígono oficial y colindantes…</span></div>
            )}
            {errorMsg && (
              <div className="hq-tm-status is-error"><AlertTriangle size={15} /><span>{errorMsg}</span></div>
            )}
            {liveParcel && !fetching && (
              <>
                <div className="hq-tm-parcel-info">
                  <small>{liveParcel.epsg} · {liveParcel.refcat}</small>
                  <strong>{liveParcel.address}</strong>
                  <div className="hq-tm-parcel-tags">
                    <span>Área: <b>{liveParcel.officialAreaM2} m²</b></span>
                    <span>Colindantes: <b>{liveParcel.neighbors.length}</b></span>
                  </div>
                </div>
                <ParcelPolygonPreviewSvg parcel={liveParcel} setbackStreet={setbackFrontM} setbackSide={setbackSideM} />
              </>
            )}
            <div className="hq-tm-sec-label">RETRANQUEOS Y EDIFICABILIDAD</div>
            <div className="hq-tm-input-grid">
              <label><span>Retr. Vial (m)</span><input type="number" step="0.5" min="0" value={setbackFrontM} onChange={(e) => setSetbackFrontM(Math.max(0, Number(e.target.value)))} /></label>
              <label><span>Retr. Medianera (m)</span><input type="number" step="0.5" min="0" value={setbackSideM} onChange={(e) => setSetbackSideM(Math.max(0, Number(e.target.value)))} /></label>
              <label><span>Cornisa máx. (m)</span><input type="number" step="0.5" min="3" value={maxCorniceM} onChange={(e) => setMaxCorniceM(Math.max(3, Number(e.target.value)))} /></label>
              <label><span>Edificab. (m²t/m²s)</span><input type="number" step="0.1" min="0.2" value={buildabilityIndex} onChange={(e) => setBuildabilityIndex(Math.max(0.2, Number(e.target.value)))} /></label>
            </div>
            <label className="hq-tm-check-line">
              <input type="checkbox" checked={includeNeighbors} onChange={(e) => setIncludeNeighbors(e.target.checked)} />
              <span>Importar edificios colindantes reales del Catastro</span>
            </label>
            <button type="button" className="hq-tm-confirm-btn" disabled={!liveParcel || fetching} onClick={handleConfirm}>
              <MapPin size={15} />
              {liveParcel ? `Importar Solar + Entorno 2×2 km (${liveParcel.officialAreaM2} m²) →` : 'Selecciona una parcela'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────── MAIN ALARIFE · REVIT + ARCHICAD + GIS HYBRID ─────────────────── */
export const AlarifeScreen: React.FC<AlarifeScreenProps> = ({ suspended = false }) => {
  const [project, setProject] = useState<BimProjectState>(() => createBlankBimProject());
  const [history, setHistory] = useState<BimProjectState[]>([]);
  const [future, setFuture] = useState<BimProjectState[]>([]);
  const [activeFloor, setActiveFloor] = useState<number>(0);
  const [viewMode, setViewMode] = useState<AlarifeViewMode>('plan2d');
  const [isCityView, setIsCityView] = useState<boolean>(false);
  const [tool, setTool] = useState<CadToolId>('wall');
  const [ribbonTab, setRibbonTab] = useState<RibbonTab>('arch');
  const [selected, setSelected] = useState<SelectedBimRef | null>(null);
  const [wallCatFilter, setWallCatFilter] = useState<'all' | 'fachada' | 'particion' | 'estructura'>('all');

  const [paperLight, setPaperLight] = useState<boolean>(true);
  const [ortho, setOrtho] = useState<boolean>(true);
  const [snapEnabled, setSnapEnabled] = useState<boolean>(true);
  const [showTraceBelow, setShowTraceBelow] = useState<boolean>(true);
  const [showNeighbors, setShowNeighbors] = useState<boolean>(true);
  const [showNormGuides, setShowNormGuides] = useState<boolean>(true);
  const [mapUnderlay, setMapUnderlay] = useState<AlarifeBaseLayer>('ign_base');
  const [ifcMode, setIfcMode] = useState<boolean>(true);

  // 2×2 km Live Urban Context (Roads, Green Zones, Water, 2,200 textured buildings)
  const [urbanContext, setUrbanContext] = useState<UrbanContext2Km | null>(null);
  const [urbanLoading, setUrbanLoading] = useState<boolean>(false);
  const [showUrbanRoads, setShowUrbanRoads] = useState<boolean>(true);
  const [showUrbanGreen, setShowUrbanGreen] = useState<boolean>(true);
  const [showUrbanWater, setShowUrbanWater] = useState<boolean>(true);
  const [showUrbanBuildings, setShowUrbanBuildings] = useState<boolean>(true);

  // Multi-Format Imported AEC Layers (IFC / DXF / GeoJSON / GML / LandXML / CSV / GLB / OBJ / STL / FBX)
  const [importedLayers, setImportedLayers] = useState<ImportedLayerData[]>([]);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [zoomPpm, setZoomPpm] = useState<number>(24);
  const [toast, setToast] = useState<string | null>(null);
  const [leftExpanded, setLeftExpanded] = useState<boolean>(true);
  const [rightOpen, setRightOpen] = useState<boolean>(true);
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [rightTab, setRightTab] = useState<RightInspectorTab>('solar');
  const [gisModalOpen, setGisModalOpen] = useState<boolean>(false);
  const [propsModalOpen, setPropsModalOpen] = useState<boolean>(false);
  const [fitViewNonce, setFitViewNonce] = useState<number>(0);

  const [defaults, setDefaults] = useState<ActiveToolDefaults>({
    wallCompositeId: 'fachada-sate',
    slabCompositeId: 'forjado-unidireccional',
    roofCompositeId: 'cubierta-plana',
    columnSectionId: 'col-ha-30',
    beamSectionId: 'beam-ha-30x50',
    doorWidthM: 0.90,
    doorIsAccess: true,
    windowWidthM: 1.80,
    zoneUsage: 'estar',
  });

  const planCanvasRef = useRef<AlarifePlanCanvasHandle>(null);
  const stage3dRef = useRef<HTMLDivElement>(null);
  const bimEngineRef = useRef<AlarifeBimEngine | null>(null);

  const audit = useMemo(() => auditBimProject(project), [project]);
  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 4600);
  }, []);

  const commitProject = useCallback((updater: (prev: BimProjectState) => BimProjectState) => {
    setProject((prev) => {
      setHistory((h) => [...h.slice(-28), prev]);
      setFuture([]);
      return updater(prev);
    });
  }, []);

  const handleUndo = useCallback(() => {
    setHistory((h) => {
      if (!h.length) return h;
      const last = h[h.length - 1];
      setProject((cur) => { setFuture((f) => [cur, ...f.slice(0, 28)]); return last; });
      setSelected(null);
      return h.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setFuture((f) => {
      if (!f.length) return f;
      const [next, ...rest] = f;
      setProject((cur) => { setHistory((h) => [...h.slice(-28), cur]); return next; });
      return rest;
    });
  }, []);

  const handleMirrorSelected = useCallback(() => {
    if (!selected) { showToast('Selecciona un elemento primero para aplicar Simetría (Ctrl+M).'); return; }
    commitProject((prev) => {
      if (selected.kind === 'wall') {
        const w = prev.walls.find((x) => x.id === selected.id);
        if (!w) return prev;
        const cx = (w.x1 + w.x2) / 2;
        return { ...prev, walls: prev.walls.map((x) => x.id === w.id ? { ...x, x1: +(2 * cx - x.x1).toFixed(2), x2: +(2 * cx - x.x2).toFixed(2) } : x) };
      }
      if (selected.kind === 'slab') {
        const s = prev.slabs.find((x) => x.id === selected.id);
        if (!s) return prev;
        const cx = s.points.reduce((a, p) => a + p[0], 0) / s.points.length;
        return { ...prev, slabs: prev.slabs.map((x) => x.id === s.id ? { ...x, points: x.points.map(([px, py]) => [+(2 * cx - px).toFixed(2), py] as [number, number]) } : x) };
      }
      if (selected.kind === 'zone') {
        const z = prev.zones.find((x) => x.id === selected.id);
        if (!z) return prev;
        const cx = z.points.reduce((a, p) => a + p[0], 0) / z.points.length;
        return { ...prev, zones: prev.zones.map((x) => x.id === z.id ? { ...x, points: x.points.map(([px, py]) => [+(2 * cx - px).toFixed(2), py] as [number, number]) } : x) };
      }
      return prev;
    });
    showToast('Simetría aplicada (Ctrl+M).');
  }, [selected, commitProject, showToast]);

  const handleDeleteSelected = useCallback(() => {
    if (!selected) return;
    commitProject((prev) => {
      if (selected.kind === 'wall') return { ...prev, walls: prev.walls.filter((w) => w.id !== selected.id), openings: prev.openings.filter((o) => o.wallId !== selected.id) };
      if (selected.kind === 'opening') return { ...prev, openings: prev.openings.filter((o) => o.id !== selected.id) };
      if (selected.kind === 'column') return { ...prev, columns: prev.columns.filter((c) => c.id !== selected.id) };
      if (selected.kind === 'beam') return { ...prev, beams: prev.beams.filter((b) => b.id !== selected.id) };
      if (selected.kind === 'slab') return { ...prev, slabs: prev.slabs.filter((s) => s.id !== selected.id) };
      if (selected.kind === 'zone') return { ...prev, zones: prev.zones.filter((z) => z.id !== selected.id) };
      if (selected.kind === 'line') return { ...prev, lines: prev.lines.filter((l) => l.id !== selected.id) };
      if (selected.kind === 'dimension') return { ...prev, dimensions: prev.dimensions.filter((d) => d.id !== selected.id) };
      return prev;
    });
    setSelected(null);
  }, [selected, commitProject]);

  // Archicad + Revit Classic Keyboard Shortcuts!
  useEffect(() => {
    if (suspended || gisModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.('input,select,textarea')) return;
      const mod = e.ctrlKey || e.metaKey;
      const k = e.key.toLowerCase();
      if (mod && k === 'z') { e.preventDefault(); if (e.shiftKey) handleRedo(); else handleUndo(); return; }
      if (mod && k === 'y') { e.preventDefault(); handleRedo(); return; }
      if (mod && k === 't') { e.preventDefault(); setPropsModalOpen((v) => !v); return; }
      if (mod && k === 'd') { e.preventDefault(); setTool('drag'); showToast('Mover (Ctrl+D): clic punto base → destino'); return; }
      if (mod && k === 'e') { e.preventDefault(); setTool('rotate'); showToast('Rotar (Ctrl+E): clic pivote → ángulo'); return; }
      if (mod && k === 'm') { e.preventDefault(); handleMirrorSelected(); return; }
      if (mod && k === 'l') { e.preventDefault(); setRightOpen(true); setRightTab('capas'); return; }
      if (e.key === 'F2') { e.preventDefault(); setViewMode('plan2d'); return; }
      if (e.key === 'F3') { e.preventDefault(); switchView('model3d'); return; }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selected) { e.preventDefault(); handleDeleteSelected(); }
        return;
      }
      const keyMap: Record<string, CadToolId> = {
        v: 'select', h: 'pan', w: 'wall', d: 'door', n: 'window', c: 'column',
        b: 'beam', s: 'slab', r: 'roof', z: 'zone', l: 'line', m: 'dimension',
      };
      if (!mod && keyMap[k]) setTool(keyMap[k]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [suspended, gisModalOpen, selected, handleUndo, handleRedo, handleMirrorSelected, handleDeleteSelected]);

  useEffect(() => {
    const el = stage3dRef.current;
    if (!el) return;
    const eng = new AlarifeBimEngine(el, paperLight);
    bimEngineRef.current = eng;
    return () => { eng.dispose(); bimEngineRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { bimEngineRef.current?.setPaperLight(paperLight); }, [paperLight]);
  useEffect(() => { bimEngineRef.current?.setSuspended(suspended || viewMode === 'plan2d'); }, [suspended, viewMode]);

  useEffect(() => {
    bimEngineRef.current?.syncBimProject(
      project, audit, showNeighbors, showNormGuides, mapUnderlay, ifcMode,
      urbanContext, showUrbanRoads, showUrbanGreen, showUrbanWater, showUrbanBuildings, importedLayers,
    );
  }, [
    project, audit, showNeighbors, showNormGuides, mapUnderlay, ifcMode,
    urbanContext, showUrbanRoads, showUrbanGreen, showUrbanWater, showUrbanBuildings, importedLayers,
  ]);

  const loadUrban2Km = useCallback(async (targetLat: number, targetLng: number) => {
    setUrbanLoading(true);
    try {
      const ctx = await fetchUrbanContext2Km(targetLat, targetLng, 900);
      setUrbanContext(ctx);
      if (ctx.buildings.length === 0 && ctx.roads.length === 0) {
        showToast('OpenStreetMap no devolvió geometría en este intento. Pulsa "Cargar 2×2 km" para reintentar.');
      } else {
        showToast(`Entorno 2×2 km cargado · ${ctx.buildings.length} edificios · ${ctx.roads.length} vías · ${ctx.areas.length} áreas`);
      }
    } catch {
      showToast('No se pudo descargar el entorno 2×2 km (comprueba conexión).');
    } finally {
      setUrbanLoading(false);
    }
  }, [showToast]);

  const switchView = (next: AlarifeViewMode | 'top' | 'city') => {
    const span = project.parcel.active ? Math.max(project.parcel.widthM, project.parcel.depthM) : 16;
    const maxH = Math.max(8, audit.maxDrawnHeightM, project.parcel.active ? project.parcel.maxCorniceM : 8);
    if (next === 'top' || next === 'city') {
      setViewMode('model3d');
      setIsCityView(next === 'city');
      bimEngineRef.current?.setViewPreset(next, span, maxH);
      return;
    }
    setIsCityView(false);
    setViewMode(next);
    if (next === 'model3d' || next === 'section') {
      let streetDir: [number, number] = [0.7, 0.75];
      const vialEdge = project.parcel.edges.find((e) => e.kind === 'vial');
      if (vialEdge) {
        const mx = (vialEdge.p1[0] + vialEdge.p2[0]) / 2;
        const my = (vialEdge.p1[1] + vialEdge.p2[1]) / 2;
        if (Math.hypot(mx, my) > 0.5) streetDir = [mx, my];
      }
      bimEngineRef.current?.setViewPreset(next, span, maxH, streetDir);
    }
  };

  const handleImportRealParcel = (nextParcel: ParcelContext) => {
    setGisModalOpen(false);
    commitProject((prev) => ({ ...prev, parcel: nextParcel }));
    setFitViewNonce((v) => v + 1);
    void loadUrban2Km(nextParcel.lat, nextParcel.lng);
  };

  const handleImportFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setImportError(null);
    for (const file of Array.from(files)) {
      try {
        const layer = await importExternalAecFile(file, project.parcel.lat, project.parcel.lng);
        setImportedLayers((prev) => [...prev, layer]);
        setRightOpen(true);
        setRightTab('capas');
        showToast(`Importado ${layer.filename} · ${layer.summary}`);
      } catch (err) {
        setImportError(err instanceof Error ? err.message : 'Error al leer el archivo.');
      }
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const exportIfc = () => {
    const res = buildAlarifeIfc4(project, audit);
    downloadIfcFile(res.content, res.filename);
    showToast(`Exportado ${res.filename} · ${res.neighborCount} colindantes IFC · ${res.entityCount} entidades`);
  };

  const exportBimJson = () => {
    const blob = new Blob([JSON.stringify({ app: 'HARQ · Alarife BIM/CAD España', project, audit }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Alarife_${project.parcel.refcat || 'Proyecto'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAddFloor = () => {
    commitProject((prev) => {
      const top = prev.floors.reduce((a, f) => (f.index > a.index ? f : a), prev.floors[0]);
      const nextIdx = top.index + 1;
      setActiveFloor(nextIdx);
      return { ...prev, floors: [...prev.floors, { index: nextIdx, name: `Planta ${nextIdx}`, elevationM: +(top.elevationM + top.heightM).toFixed(2), heightM: 3.0 }] };
    });
  };

  const selectedWall = selected?.kind === 'wall' ? project.walls.find((w) => w.id === selected.id) : null;
  const selectedOpening = selected?.kind === 'opening' ? project.openings.find((o) => o.id === selected.id) : null;
  const selectedCol = selected?.kind === 'column' ? project.columns.find((c) => c.id === selected.id) : null;
  const filteredWalls = SPANISH_WALL_COMPOSITES.filter((c) => wallCatFilter === 'all' || c.category === wallCatFilter);
  const vialEdgeCount = project.parcel.edges.filter((e) => e.kind === 'vial').length;
  const linderoEdgeCount = project.parcel.edges.filter((e) => e.kind === 'lindero').length;
  const scaleApprox = Math.max(1, Math.round(3780 / Math.max(0.015, zoomPpm))); // ~1:N screen approx at 96dpi
  const toolPrompt =
    tool === 'drag' ? 'Mover (Ctrl+D): clic punto base y luego destino. Esc para volver a Flecha.'
      : tool === 'rotate' ? 'Rotar (Ctrl+E): clic en pivote y gira con el ratón. Esc para cancelar.'
      : tool === 'pan' ? 'Pan / Desplazar: arrastra para mover la vista · Rueda para zoom infinito.'
      : tool === 'wall' ? 'Muro (W): indica punto inicial y encadena muros. Ctrl+T para propiedades.'
      : 'Clic para seleccionar/editar · Arrastra vacío o Espacio para Pan · Ctrl+T Propiedades · F Encuadrar';

  return (
    <div className={`hq-tm-root hq-ar-shell ${paperLight ? 'is-white' : 'is-dark'}`}>
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".ifc,.dxf,.geojson,.json,.gml,.xml,.csv,.txt,.xyz,.asc,.pts,.glb,.gltf,.obj,.stl,.ply,.fbx,.rvt,.pln,.nwd,.dwg"
        style={{ display: 'none' }}
        onChange={(e) => void handleImportFiles(e.target.files)}
      />

      {/* ═══════════════ REVIT 2027 / GABI + ARCHICAD TOP RIBBON ═══════════════ */}
      <header className="hq-ar-ribbon">
        <div className="hq-ar-ribbon-tabs">
          <div className="hq-tm-brand">
            <AlarifeStarEmblem size={22} />
            <strong>ALARIFE</strong>
          </div>
          <nav className="hq-ar-rtab-list" role="tablist">
            {[
              { id: 'arch', label: 'Arquitectura' },
              { id: 'struct', label: 'Estructura' },
              { id: 'gis', label: 'GIS · 2×2 km' },
              { id: 'insert', label: 'Insertar BIM/CAD' },
              { id: 'annotate', label: 'Anotar y Edición' },
              { id: 'norm', label: `Normativa (${audit.passCount}/${audit.issues.length})` },
            ].map((tb) => (
              <button
                key={tb.id}
                type="button"
                role="tab"
                className={ribbonTab === tb.id ? 'is-active' : ''}
                onClick={() => {
                  setRibbonTab(tb.id as RibbonTab);
                  if (tb.id === 'gis') { setRightOpen(true); setRightTab('capas'); }
                  if (tb.id === 'insert') { setRightOpen(true); setRightTab('import'); }
                  if (tb.id === 'norm') { setRightOpen(true); setRightTab('norm'); }
                }}
              >
                {tb.label}
              </button>
            ))}
          </nav>

          <div className="hq-ar-qat">
            <button type="button" className="hq-tm-catastro-cta" onClick={() => setGisModalOpen(true)}>
              <MapPin size={13} />
              <span>{project.parcel.active ? `Solar ${project.parcel.refcat.slice(0, 7)}…` : 'Catastro España'}</span>
            </button>
            <button type="button" className="hq-tm-ifc-cta" onClick={exportIfc} title="Exportar IFC4">
              <FileDown size={13} /> <span>IFC4</span>
            </button>
            <button type="button" className="hq-tm-icon-btn" onClick={() => fileInputRef.current?.click()} title="Importar IFC / DXF / GLB / Topo / GIS">
              <FileUp size={14} />
            </button>
            <button type="button" className="hq-tm-icon-btn" onClick={handleUndo} disabled={!history.length} title="Deshacer (Ctrl+Z)"><Undo2 size={14} /></button>
            <button type="button" className="hq-tm-icon-btn" onClick={handleRedo} disabled={!future.length} title="Rehacer (Ctrl+Shift+Z)"><Redo2 size={14} /></button>
            <button type="button" className="hq-tm-icon-btn" onClick={exportBimJson} title="Guardar JSON"><Download size={14} /></button>
            <button type="button" className="hq-tm-icon-btn" onClick={() => setPaperLight((v) => !v)} title="Tema Claro / Oscuro">{paperLight ? <Moon size={14} /> : <Sun size={14} />}</button>
          </div>
        </div>

        {/* Ribbon Tool Strip */}
        <div className="hq-ar-ribbon-strip">
          {ribbonTab === 'arch' && (
            <>
              <button type="button" className={`hq-ar-rbtn ${tool === 'select' ? 'is-on' : ''}`} onClick={() => setTool('select')}><MousePointer2 size={18} /><span>Flecha <em>V</em></span></button>
              <button type="button" className={`hq-ar-rbtn ${tool === 'wall' ? 'is-on' : ''}`} onClick={() => setTool('wall')}><Square size={18} /><span>Muro <em>W</em></span></button>
              <button type="button" className={`hq-ar-rbtn ${tool === 'door' ? 'is-on' : ''}`} onClick={() => setTool('door')}><DoorOpen size={18} /><span>Puerta <em>D</em></span></button>
              <button type="button" className={`hq-ar-rbtn ${tool === 'window' ? 'is-on' : ''}`} onClick={() => setTool('window')}><PanelTop size={18} /><span>Ventana <em>N</em></span></button>
              <button type="button" className={`hq-ar-rbtn ${tool === 'slab' ? 'is-on' : ''}`} onClick={() => setTool('slab')}><Layers size={18} /><span>Forjado <em>S</em></span></button>
              <button type="button" className={`hq-ar-rbtn ${tool === 'roof' ? 'is-on' : ''}`} onClick={() => setTool('roof')}><Home size={18} /><span>Cubierta <em>R</em></span></button>
              <button type="button" className={`hq-ar-rbtn ${tool === 'zone' ? 'is-on' : ''}`} onClick={() => setTool('zone')}><Grid size={18} /><span>Zona <em>Z</em></span></button>
              <div className="hq-ar-rsep" />
              <button type="button" className="hq-ar-rbtn" onClick={() => setPropsModalOpen(true)}><Settings2 size={18} /><span>Propiedades <em>^T</em></span></button>
              <button type="button" className="hq-ar-rbtn" onClick={() => { commitProject((p) => createSampleHouseProject(p.parcel)); setFitViewNonce((v) => v + 1); }}><Sparkles size={18} /><span>Ejemplo</span></button>
            </>
          )}
          {ribbonTab === 'struct' && (
            <>
              <button type="button" className={`hq-ar-rbtn ${tool === 'column' ? 'is-on' : ''}`} onClick={() => setTool('column')}><Columns3 size={18} /><span>Pilar <em>C</em></span></button>
              <button type="button" className={`hq-ar-rbtn ${tool === 'beam' ? 'is-on' : ''}`} onClick={() => setTool('beam')}><Minus size={18} /><span>Viga <em>B</em></span></button>
              <button type="button" className={`hq-ar-rbtn ${tool === 'slab' ? 'is-on' : ''}`} onClick={() => setTool('slab')}><Layers size={18} /><span>Losa / Forj.</span></button>
              <button type="button" className={`hq-ar-rbtn ${tool === 'wall' ? 'is-on' : ''}`} onClick={() => { setTool('wall'); setWallCatFilter('estructura'); setDefaults((d) => ({ ...d, wallCompositeId: 'muro-sotano-ha' })); }}><ShieldCheck size={18} /><span>Muro HA-30</span></button>
            </>
          )}
          {ribbonTab === 'gis' && (
            <>
              <button type="button" className="hq-ar-rbtn is-primary" onClick={() => setGisModalOpen(true)}><MapPin size={18} /><span>Elegir Solar</span></button>
              <button type="button" className="hq-ar-rbtn" onClick={() => void loadUrban2Km(project.parcel.lat, project.parcel.lng)} disabled={urbanLoading}>
                {urbanLoading ? <Loader2 size={18} className="hq-tm-spin" /> : <Globe2 size={18} />}<span>Cargar 2×2 km</span>
              </button>
              <div className="hq-ar-rsep" />
              {SPAIN_WMS_LAYERS.map((l) => (
                <button key={l.id} type="button" className={`hq-ar-rbtn ${mapUnderlay === l.id ? 'is-on' : ''}`} onClick={() => setMapUnderlay(l.id)}>
                  <MapIcon size={16} /><span>{l.short}</span>
                </button>
              ))}
              <button type="button" className="hq-ar-rbtn" onClick={() => switchView('city')}><Building2 size={18} /><span>Vista 2×2 km</span></button>
            </>
          )}
          {ribbonTab === 'insert' && (
            <>
              <button type="button" className="hq-ar-rbtn is-primary" onClick={() => fileInputRef.current?.click()}><FileUp size={18} /><span>Abrir Archivo</span></button>
              <button type="button" className="hq-ar-rbtn" onClick={exportIfc}><FileDown size={18} /><span>Exportar IFC4</span></button>
              <div className="hq-ar-rsep" />
              <span className="hq-ar-rnote">Nativo: <b>IFC4/2X3 · DXF · GeoJSON · GML · LandXML · CSV/XYZ · GLB/GLTF · OBJ · STL · PLY · FBX</b></span>
            </>
          )}
          {ribbonTab === 'annotate' && (
            <>
              <button type="button" className={`hq-ar-rbtn ${tool === 'drag' ? 'is-on' : ''}`} onClick={() => setTool('drag')}><Move size={18} /><span>Mover <em>^D</em></span></button>
              <button type="button" className={`hq-ar-rbtn ${tool === 'rotate' ? 'is-on' : ''}`} onClick={() => setTool('rotate')}><RotateCw size={18} /><span>Rotar <em>^E</em></span></button>
              <button type="button" className="hq-ar-rbtn" onClick={handleMirrorSelected}><FlipHorizontal2 size={18} /><span>Simetría <em>^M</em></span></button>
              <div className="hq-ar-rsep" />
              <button type="button" className={`hq-ar-rbtn ${tool === 'line' ? 'is-on' : ''}`} onClick={() => setTool('line')}><Maximize2 size={16} /><span>Eje Guía <em>L</em></span></button>
              <button type="button" className={`hq-ar-rbtn ${tool === 'dimension' ? 'is-on' : ''}`} onClick={() => setTool('dimension')}><Ruler size={18} /><span>Cota <em>M</em></span></button>
            </>
          )}
          {ribbonTab === 'norm' && (
            <>
              <button type="button" className={`hq-ar-rbtn ${showNormGuides ? 'is-on' : ''}`} onClick={() => setShowNormGuides((v) => !v)}><ShieldCheck size={18} /><span>Gálibo CTE</span></button>
              <button type="button" className="hq-ar-rbtn" onClick={() => { setRightOpen(true); setRightTab('norm'); }}><CheckCircle2 size={18} /><span>Auditoría</span></button>
              <span className="hq-ar-rnote">Cumplimiento vivo: <b>{audit.passCount}/{audit.issues.length}</b> · Edificable: <b>{audit.buildableAreaM2} m²</b> · Ocupación: <b>{audit.occupancyPct}%</b></span>
            </>
          )}
        </div>
      </header>

      {/* ═══════════════ REVIT/ARCHICAD MULTI-VIEW DOCUMENT TABS ═══════════════ */}
      <div className="hq-ar-viewtabs">
        {[...project.floors].reverse().map((fl) => (
          <button
            key={fl.index}
            type="button"
            className={viewMode === 'plan2d' && activeFloor === fl.index ? 'is-active' : ''}
            onClick={() => { setActiveFloor(fl.index); setViewMode('plan2d'); }}
          >
            {fl.name}
          </button>
        ))}
        <button type="button" className="is-add" onClick={handleAddFloor} title="Añadir planta"><Plus size={12} /></button>
        <div className="hq-ar-vsep" />
        <button type="button" className={viewMode === 'model3d' && !isCityView ? 'is-active' : ''} onClick={() => switchView('model3d')}><Box size={13} /> {'{3D}'}</button>
        <button type="button" className={viewMode === 'section' ? 'is-active' : ''} onClick={() => switchView('section')}>Sección</button>
        <button type="button" className={viewMode === 'model3d' && isCityView ? 'is-active' : ''} onClick={() => switchView('city')}><Globe2 size={13} /> Entorno 2×2 km</button>
        {urbanContext && <span className="hq-ar-vbadge">{urbanContext.buildings.length} edif. · {urbanContext.roads.length} vías</span>}
      </div>

      {/* ═══════════════ MAIN WORKSPACE ═══════════════ */}
      <div className="hq-tm-viewport">
        <div className="hq-tm-canvas-layer" data-visible={viewMode === 'plan2d'}>
          <AlarifePlanCanvas
            ref={planCanvasRef}
            project={project}
            audit={audit}
            activeFloor={activeFloor}
            tool={tool}
            defaults={defaults}
            paperLight={paperLight}
            ortho={ortho}
            snapEnabled={snapEnabled}
            showTraceBelow={showTraceBelow}
            showNeighbors={showNeighbors}
            showNormGuides={showNormGuides}
            mapUnderlay={mapUnderlay}
            urbanContext={urbanContext}
            showUrbanRoads={showUrbanRoads}
            showUrbanGreen={showUrbanGreen}
            showUrbanWater={showUrbanWater}
            showUrbanBuildings={showUrbanBuildings}
            importedLayers={importedLayers}
            ifcMode={ifcMode}
            selected={selected}
            onSelect={setSelected}
            onCommitProject={commitProject}
            fitViewNonce={fitViewNonce}
            onZoomChange={setZoomPpm}
          />
        </div>

        <div className="hq-tm-canvas-layer" data-visible={viewMode !== 'plan2d'}>
          <div ref={stage3dRef} className="hq-tm-3d-host" />
        </div>

        {toast && <div className="hq-tm-toast"><CheckCircle2 size={14} /><span>{toast}</span></div>}

        {/* ─── ARCHICAD-INSPIRED LEFT TOOL PALETTE (BIG, CLEAR, LABELED!) ─── */}
        {viewMode === 'plan2d' && (
          <aside className={`hq-ar-left-palette ${leftExpanded ? 'is-expanded' : 'is-compact'}`} aria-label="Paleta Archicad">
            <button type="button" className="hq-ar-pal-toggle" onClick={() => setLeftExpanded((v) => !v)} title="Expandir / contraer paleta">
              {leftExpanded ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
              {leftExpanded && <span>Herramientas</span>}
            </button>
            {ARCHICAD_GROUPS.map((grp) => (
              <div key={grp.title} className="hq-ar-pal-group">
                {leftExpanded && <div className="hq-ar-pal-title">{grp.title}</div>}
                {grp.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`hq-ar-pal-btn ${tool === item.id ? 'is-active' : ''}`}
                    onClick={() => { setTool(item.id); setDockOpen(true); }}
                    title={`${item.label} (${item.keyHint})`}
                  >
                    {item.icon}
                    {leftExpanded && <span className="hq-ar-pal-lbl">{item.label}</span>}
                    {leftExpanded && <em>{item.keyHint}</em>}
                  </button>
                ))}
              </div>
            ))}
          </aside>
        )}

        {/* ─── TECHNICAL RIGHT INSPECTOR (SOLAR · PLANTAS · NORMATIVA · CAPAS · IMPORTAR) ─── */}
        <aside className={`hq-tm-right-panel hq-ar-right ${rightOpen ? 'is-open' : 'is-collapsed'}`}>
          <button type="button" className="hq-tm-panel-toggle" onClick={() => setRightOpen((v) => !v)}>
            {rightOpen ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
          </button>

          {rightOpen && (
            <div className="hq-tm-panel-scroll">
              <div className="hq-ar-rtabs">
                {([
                  ['solar', 'Solar'],
                  ['plantas', 'Plantas'],
                  ['norm', 'Norma'],
                  ['capas', 'Capas'],
                  ['import', 'Importar'],
                ] as [RightInspectorTab, string][]).map(([id, lbl]) => (
                  <button key={id} type="button" className={rightTab === id ? 'is-active' : ''} onClick={() => setRightTab(id)}>{lbl}</button>
                ))}
              </div>

              {rightTab === 'solar' && (
                <>
                  {project.parcel.active ? (
                    <div className="hq-tm-parcel-card">
                      <div className="hq-tm-parcel-top">
                        <span>{project.parcel.epsg} · CATASTRO</span>
                        <b>{project.parcel.officialAreaM2} m²</b>
                      </div>
                      <p className="hq-tm-parcel-addr">{project.parcel.address}</p>
                      <div className="hq-ar-spec-grid">
                        <div><small>Ref. Catastral</small><b>{project.parcel.refcat}</b></div>
                        <div><small>Edificable</small><b>{audit.buildableAreaM2} m²</b></div>
                        <div><small>Vial / Median.</small><b>{vialEdgeCount} / {linderoEdgeCount}</b></div>
                        <div><small>Ocupación</small><b>{audit.occupancyPct} %</b></div>
                      </div>
                      <div className="hq-tm-mini-sliders">
                        <label>
                          <div><span>Retranqueo Vial (m)</span><b>{project.parcel.setbackFrontM} m</b></div>
                          <input type="range" min={0} max={12} step={0.5} value={project.parcel.setbackFrontM} onChange={(e) => setProject((p) => ({ ...p, parcel: { ...p.parcel, setbackFrontM: Number(e.target.value) } }))} />
                        </label>
                        <label>
                          <div><span>Retranqueo Medianera (m)</span><b>{project.parcel.setbackSideM} m</b></div>
                          <input type="range" min={0} max={8} step={0.5} value={project.parcel.setbackSideM} onChange={(e) => setProject((p) => ({ ...p, parcel: { ...p.parcel, setbackSideM: Number(e.target.value) } }))} />
                        </label>
                        <label>
                          <div><span>Altura Cornisa Máx (m)</span><b>{project.parcel.maxCorniceM} m</b></div>
                          <input type="range" min={3} max={45} step={0.5} value={project.parcel.maxCorniceM} onChange={(e) => setProject((p) => ({ ...p, parcel: { ...p.parcel, maxCorniceM: Number(e.target.value) } }))} />
                        </label>
                      </div>
                      <div className="hq-tm-parcel-actions">
                        <button type="button" onClick={() => setGisModalOpen(true)}>Cambiar Solar</button>
                        <button type="button" onClick={() => void loadUrban2Km(project.parcel.lat, project.parcel.lng)} disabled={urbanLoading}>
                          {urbanLoading ? 'Cargando…' : 'Cargar 2×2 km'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button type="button" className="hq-tm-locate-card" onClick={() => setGisModalOpen(true)}>
                      <MapPin size={18} />
                      <div>
                        <strong>Ubicar Solar en Catastro España</strong>
                        <span>Extrae la forma exacta, colindantes y entorno urbano 2×2 km</span>
                      </div>
                    </button>
                  )}

                  <div className="hq-tm-sec-head"><span>MEDICIONES EN DIRECTO</span></div>
                  <div className="hq-tm-kpi-grid">
                    <div><small>Muros</small><b>{audit.wallTotalLengthM} ml</b></div>
                    <div><small>Cerramientos</small><b>{audit.facadeAreaM2} m²</b></div>
                    <div><small>Construido</small><b>{audit.drawnBuiltAreaM2} m²</b></div>
                    <div><small>Hormigón</small><b>{audit.concreteVolM3} m³</b></div>
                  </div>
                </>
              )}

              {rightTab === 'plantas' && (
                <>
                  <div className="hq-tm-sec-head"><span>ESTRUCTURA DE PLANTAS</span><button type="button" onClick={handleAddFloor}><Plus size={12} /> Nueva</button></div>
                  <div className="hq-tm-floor-stack">
                    {[...project.floors].reverse().map((fl) => (
                      <button key={fl.index} type="button" className={`hq-tm-floor-btn ${activeFloor === fl.index ? 'is-active' : ''}`} onClick={() => { setActiveFloor(fl.index); setViewMode('plan2d'); }}>
                        <strong>{fl.name}</strong>
                        <span>{fl.elevationM >= 0 ? `+${fl.elevationM.toFixed(1)}` : fl.elevationM.toFixed(1)} m · h {fl.heightM}m</span>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {rightTab === 'norm' && (
                <div className="hq-tm-audit-stack">
                  <div className="hq-tm-sec-head"><span>AUDITOR VIVO · DC/09 + CTE + CATASTRO</span></div>
                  {audit.issues.map((it) => (
                    <div key={it.id} className={`hq-tm-audit-card is-${it.severity}`}>
                      <div className="hq-tm-audit-top">
                        {it.severity === 'ok' ? <CheckCircle2 size={14} /> : it.severity === 'warn' ? <AlertTriangle size={14} /> : <XCircle size={14} />}
                        <strong>{it.title}</strong>
                        <em>{it.code}</em>
                      </div>
                      <p>{it.detail}</p>
                    </div>
                  ))}
                </div>
              )}

              {rightTab === 'capas' && (
                <>
                  <div className="hq-tm-sec-head"><span>CARTOGRAFÍA OFICIAL ESPAÑA / VALENCIA</span></div>
                  <div className="hq-ar-layer-list">
                    {SPAIN_WMS_LAYERS.map((l) => (
                      <button key={l.id} type="button" className={`hq-ar-wms-row ${mapUnderlay === l.id ? 'is-on' : ''}`} onClick={() => setMapUnderlay(l.id)}>
                        <MapIcon size={13} /><span>{l.label}</span><em>{l.agency}</em>
                      </button>
                    ))}
                  </div>

                  <div className="hq-tm-sec-head"><span>ENTORNO URBANO 2×2 KM</span></div>
                  <div className="hq-tm-layer-pills">
                    <button type="button" className={showUrbanBuildings ? 'is-on' : ''} onClick={() => setShowUrbanBuildings((v) => !v)}><Building2 size={13} /> Edificios 2×2 km ({urbanContext?.buildings.length ?? 0})</button>
                    <button type="button" className={showUrbanRoads ? 'is-on' : ''} onClick={() => setShowUrbanRoads((v) => !v)}><MapIcon size={13} /> Carreteras ({urbanContext?.roads.length ?? 0})</button>
                    <button type="button" className={showUrbanGreen ? 'is-on' : ''} onClick={() => setShowUrbanGreen((v) => !v)}><Trees size={13} /> Zonas Verdes</button>
                    <button type="button" className={showUrbanWater ? 'is-on' : ''} onClick={() => setShowUrbanWater((v) => !v)}><Waves size={13} /> Agua y Cauces</button>
                    <button type="button" className={ifcMode ? 'is-on' : ''} onClick={() => setIfcMode((v) => !v)}><Layers size={13} /> Modo Entorno IFC4</button>
                    <button type="button" className={showNeighbors ? 'is-on' : ''} onClick={() => setShowNeighbors((v) => !v)}><Box size={13} /> Colindantes Catastro ({project.parcel.neighbors.length})</button>
                    <button type="button" className={showNormGuides ? 'is-on' : ''} onClick={() => setShowNormGuides((v) => !v)}><ShieldCheck size={13} /> Polígono Normativo</button>
                    <button type="button" className={showTraceBelow ? 'is-on' : ''} onClick={() => setShowTraceBelow((v) => !v)}><Eye size={13} /> Calco inferior</button>
                  </div>

                  {importedLayers.length > 0 && (
                    <>
                      <div className="hq-tm-sec-head"><span>CAPAS IMPORTADAS ({importedLayers.length})</span></div>
                      <div className="hq-ar-layer-list">
                        {importedLayers.map((imp) => (
                          <div key={imp.id} className="hq-ar-imp-row">
                            <button type="button" onClick={() => setImportedLayers((prev) => prev.map((x) => x.id === imp.id ? { ...x, visible: !x.visible } : x))}>
                              {imp.visible ? <Eye size={13} /> : <EyeOff size={13} />}
                            </button>
                            <div><strong>{imp.filename}</strong><small>{imp.formatLabel} · {imp.summary}</small></div>
                            <button type="button" className="is-del" onClick={() => setImportedLayers((prev) => prev.filter((x) => x.id !== imp.id))}><Trash2 size={13} /></button>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </>
              )}

              {rightTab === 'import' && (
                <>
                  <div
                    className="hq-ar-dropzone"
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => { e.preventDefault(); void handleImportFiles(e.dataTransfer.files); }}
                  >
                    <FileUp size={22} />
                    <strong>Arrastra o selecciona archivos BIM / CAD / GIS / Topo</strong>
                    <span>IFC4 · DXF · GeoJSON · GML · LandXML · CSV/XYZ · GLB · OBJ · STL · PLY · FBX</span>
                  </div>
                  {importError && <div className="hq-tm-status is-error" style={{ marginTop: 8 }}><AlertTriangle size={14} /><span>{importError}</span></div>}

                  <div className="hq-tm-sec-head" style={{ marginTop: 10 }}><span>COMPATIBILIDAD DE FORMATOS</span></div>
                  <div className="hq-ar-compat-list">
                    {IMPORT_COMPATIBILITY_MATRIX.map((row) => (
                      <div key={row.software} className="hq-ar-compat-row">
                        <div>
                          <strong>{row.software}</strong>
                          <em className={row.importMode === 'direct' ? 'is-dir' : 'is-via'}>{row.importMode === 'direct' ? 'DIRECTO' : 'VÍA ABIERTO'}</em>
                        </div>
                        <small>{row.recommendedExt} · {row.notes}</small>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </aside>

        {/* ─── CONTEXTUAL BOTTOM FAVORITES SHELF (WALLS INCLUDE FACHADAS / PARTICIONES / ESTRUCTURA!) ─── */}
        {viewMode === 'plan2d' && (
          <section
            className={`hq-tm-bottom-shelf hq-ar-bottom-shelf ${dockOpen ? 'is-open' : 'is-collapsed'}`}
            data-left-expanded={leftExpanded}
            data-right-open={rightOpen}
          >
            <div className="hq-ar-shelf-bar">
              <button type="button" className="hq-tm-shelf-tab" onClick={() => setDockOpen((v) => !v)}>
                {dockOpen ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
                <span>{tool === 'wall' ? 'Muros y Cerramientos (Fachadas · Particiones · Contención)' : `Biblioteca · ${tool.toUpperCase()}`}</span>
              </button>
              {tool === 'wall' && dockOpen && (
                <div className="hq-ar-cat-chips">
                  {(['all', 'fachada', 'particion', 'estructura'] as const).map((cat) => (
                    <button key={cat} type="button" className={wallCatFilter === cat ? 'is-on' : ''} onClick={() => setWallCatFilter(cat)}>
                      {cat === 'all' ? 'Todos' : cat === 'fachada' ? 'Fachadas' : cat === 'particion' ? 'Particiones' : 'Estructura'}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {dockOpen && (
              <div className="hq-tm-shelf-cards">
                {tool === 'wall' && filteredWalls.map((c) => (
                  <button key={c.id} type="button" className={`hq-tm-asset-card ${defaults.wallCompositeId === c.id ? 'is-selected' : ''}`} onClick={() => setDefaults((p) => ({ ...p, wallCompositeId: c.id }))}>
                    <IsoWall3D layers={c.layers} size={36} />
                    <div className="hq-tm-asset-meta">
                      <strong>{c.shortName}</strong>
                      <small>{(c.thicknessM * 100).toFixed(0)} cm · {c.uValue}</small>
                      <em>{c.fireRating} · {c.acousticRa}</em>
                    </div>
                  </button>
                ))}
                {(tool === 'slab' || tool === 'roof') && SPANISH_SLAB_COMPOSITES.map((s) => {
                  const activeId = tool === 'roof' ? defaults.roofCompositeId : defaults.slabCompositeId;
                  return (
                    <button key={s.id} type="button" className={`hq-tm-asset-card ${activeId === s.id ? 'is-selected' : ''}`} onClick={() => setDefaults((p) => tool === 'roof' ? { ...p, roofCompositeId: s.id } : { ...p, slabCompositeId: s.id })}>
                      <IsoSlab3D layers={s.layers} isRoof={s.kind === 'roof'} size={46} />
                      <div className="hq-tm-asset-meta"><strong>{s.shortName}</strong><small>{(s.thicknessM * 100).toFixed(0)} cm</small><em>{s.uValue}</em></div>
                    </button>
                  );
                })}
                {tool === 'column' && STRUCTURAL_SECTIONS.filter((s) => s.kind === 'column').map((s) => (
                  <button key={s.id} type="button" className={`hq-tm-asset-card ${defaults.columnSectionId === s.id ? 'is-selected' : ''}`} onClick={() => setDefaults((p) => ({ ...p, columnSectionId: s.id }))}>
                    <IsoColumn3D steel={s.material === 'acero'} size={44} />
                    <div className="hq-tm-asset-meta"><strong>{s.name}</strong><small>{s.grade}</small></div>
                  </button>
                ))}
                {tool === 'beam' && STRUCTURAL_SECTIONS.filter((s) => s.kind === 'beam').map((s) => (
                  <button key={s.id} type="button" className={`hq-tm-asset-card ${defaults.beamSectionId === s.id ? 'is-selected' : ''}`} onClick={() => setDefaults((p) => ({ ...p, beamSectionId: s.id }))}>
                    <IsoBeam3D steel={s.material === 'acero'} size={44} />
                    <div className="hq-tm-asset-meta"><strong>{s.name}</strong><small>{s.grade}</small></div>
                  </button>
                ))}
                {tool === 'door' && [0.72, 0.80, 0.90, 1.00].map((w) => (
                  <button key={w} type="button" className={`hq-tm-asset-card ${defaults.doorWidthM === w ? 'is-selected' : ''}`} onClick={() => setDefaults((p) => ({ ...p, doorWidthM: w, doorIsAccess: w >= 0.9 }))}>
                    <IsoDoor3D isAccess={w >= 0.9} size={44} />
                    <div className="hq-tm-asset-meta"><strong>Puerta {(w * 100).toFixed(0)} cm</strong><small>Clica en muro</small></div>
                  </button>
                ))}
                {tool === 'window' && [1.0, 1.4, 1.8, 2.4].map((w) => (
                  <button key={w} type="button" className={`hq-tm-asset-card ${defaults.windowWidthM === w ? 'is-selected' : ''}`} onClick={() => setDefaults((p) => ({ ...p, windowWidthM: w }))}>
                    <IsoWindow3D size={44} />
                    <div className="hq-tm-asset-meta"><strong>Ventana {w.toFixed(1)} m</strong><small>Doble vidrio DB-HE</small></div>
                  </button>
                ))}
                {tool === 'zone' && (Object.keys(DC09_ZONE_MIN_AREA) as ZoneUsageId[]).map((k) => {
                  const z = DC09_ZONE_MIN_AREA[k];
                  return (
                    <button key={k} type="button" className={`hq-tm-asset-card ${defaults.zoneUsage === k ? 'is-selected' : ''}`} onClick={() => setDefaults((p) => ({ ...p, zoneUsage: k }))}>
                      <IsoZone3D color={z.color} size={42} />
                      <div className="hq-tm-asset-meta"><strong>{z.label}</strong><small>Mín {z.minM2} m²</small></div>
                    </button>
                  );
                })}
                {(tool === 'select' || tool === 'pan' || tool === 'drag' || tool === 'rotate' || tool === 'line' || tool === 'dimension') && (
                  <div className="hq-tm-shelf-hint"><AlarifeStarEmblem size={18} /><span>{toolPrompt}</span></div>
                )}
              </div>
            )}
          </section>
        )}
      </div>

      {/* ═══════════════ REVIT/ARCHICAD BOTTOM STATUS & VIEW CONTROL BAR ═══════════════ */}
      <footer className="hq-ar-statusbar">
        <span className="hq-ar-prompt">{toolPrompt}</span>
        <div className="hq-ar-vcontrols">
          <span className="hq-ar-scale">1 : {scaleApprox} ({zoomPpm < 1 ? zoomPpm.toFixed(2) : Math.round(zoomPpm)} px/m)</span>
          <button type="button" onClick={() => viewMode === 'plan2d' ? planCanvasRef.current?.zoomBy(1 / 1.28) : bimEngineRef.current?.zoomBy(1 / 1.3)} title="Alejar"><ZoomOut size={13} /></button>
          <button type="button" onClick={() => viewMode === 'plan2d' ? planCanvasRef.current?.zoomBy(1.28) : bimEngineRef.current?.zoomBy(1.3)} title="Acercar"><ZoomIn size={13} /></button>
          <button type="button" onClick={() => viewMode === 'plan2d' ? planCanvasRef.current?.fitView() : switchView(viewMode)} title="Encuadrar (F)"><LocateFixed size={13} /> Fit</button>
          <button type="button" className={ortho ? 'is-on' : ''} onClick={() => setOrtho((v) => !v)} title="Ortogonal 90°/45°">90°</button>
          <button type="button" className={snapEnabled ? 'is-on' : ''} onClick={() => setSnapEnabled((v) => !v)} title="Forzado cursor / Snap"><Magnet size={13} /></button>
          <button type="button" onClick={() => setPropsModalOpen(true)} title="Propiedades (Ctrl+T)"><Settings2 size={13} /> ^T</button>
          <span className="hq-ar-selcount">Sel: {selected ? 1 : 0}</span>
        </div>
      </footer>

      {/* ═══════════════ ARCHICAD Ctrl+T PROPERTIES & SETTINGS MODAL ═══════════════ */}
      {propsModalOpen && (
        <div className="hq-tm-modal-bg" onClick={() => setPropsModalOpen(false)}>
          <div className="hq-ar-props-modal" onClick={(e) => e.stopPropagation()}>
            <div className="hq-tm-modal-head">
              <div className="hq-tm-modal-brand">
                <Settings2 size={20} color="#0284c7" />
                <div><span>DEFINICIONES ARCHICAD · CTRL+T</span><h3>{selected ? `Propiedades de ${selected.kind.toUpperCase()}` : 'Información del Proyecto / Solar'}</h3></div>
              </div>
              <button type="button" className="hq-tm-icon-btn" onClick={() => setPropsModalOpen(false)}><X size={15} /></button>
            </div>
            <div className="hq-ar-props-body">
              {selectedWall && (
                <>
                  <label><span>Solución Constructiva (Muro / Fachada)</span>
                    <select value={selectedWall.compositeId} onChange={(e) => commitProject((prev) => ({ ...prev, walls: prev.walls.map((w) => w.id === selectedWall.id ? { ...w, compositeId: e.target.value } : w) }))}>
                      {SPANISH_WALL_COMPOSITES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </label>
                  <label><span>Altura (m)</span>
                    <input type="number" step="0.1" min="0.5" value={selectedWall.heightM} onChange={(e) => commitProject((prev) => ({ ...prev, walls: prev.walls.map((w) => w.id === selectedWall.id ? { ...w, heightM: Number(e.target.value) } : w) }))} />
                  </label>
                </>
              )}
              {selectedOpening && (
                <>
                  <label><span>Anchura (m)</span><input type="number" step="0.05" min="0.5" value={selectedOpening.widthM} onChange={(e) => commitProject((prev) => ({ ...prev, openings: prev.openings.map((o) => o.id === selectedOpening.id ? { ...o, widthM: Number(e.target.value) } : o) }))} /></label>
                  <label><span>Altura (m)</span><input type="number" step="0.05" min="0.5" value={selectedOpening.heightM} onChange={(e) => commitProject((prev) => ({ ...prev, openings: prev.openings.map((o) => o.id === selectedOpening.id ? { ...o, heightM: Number(e.target.value) } : o) }))} /></label>
                  <label><span>Antepecho (m)</span><input type="number" step="0.05" min="0" value={selectedOpening.sillM} onChange={(e) => commitProject((prev) => ({ ...prev, openings: prev.openings.map((o) => o.id === selectedOpening.id ? { ...o, sillM: Number(e.target.value) } : o) }))} /></label>
                </>
              )}
              {selectedCol && (
                <label><span>Sección del Pilar</span>
                  <select value={selectedCol.sectionId} onChange={(e) => commitProject((prev) => ({ ...prev, columns: prev.columns.map((c) => c.id === selectedCol.id ? { ...c, sectionId: e.target.value } : c) }))}>
                    {STRUCTURAL_SECTIONS.filter((s) => s.kind === 'column').map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </label>
              )}
              {!selected && (
                <div className="hq-ar-spec-grid">
                  <div><small>Referencia</small><b>{project.parcel.refcat || 'Hoja libre'}</b></div>
                  <div><small>EPSG</small><b>{project.parcel.epsg}</b></div>
                  <div><small>Área Oficial</small><b>{project.parcel.officialAreaM2} m²</b></div>
                  <div><small>Edificable</small><b>{audit.buildableAreaM2} m²</b></div>
                </div>
              )}
              <div className="hq-ar-props-foot">
                {selected && <button type="button" className="is-del" onClick={() => { handleDeleteSelected(); setPropsModalOpen(false); }}><Trash2 size={14} /> Borrar elemento</button>}
                <button type="button" className="hq-tm-confirm-btn" onClick={() => setPropsModalOpen(false)}>Aplicar y Cerrar</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {gisModalOpen && (
        <SpainCatastroRealPicker initialParcel={project.parcel} onClose={() => setGisModalOpen(false)} onImportRealParcel={handleImportRealParcel} />
      )}
    </div>
  );
};
