import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import {
  DC09_ZONE_MIN_AREA,
  polygonAreaM2,
  polygonCentroid,
  SPANISH_SLAB_COMPOSITES,
  SPANISH_WALL_COMPOSITES,
  STRUCTURAL_SECTIONS,
  type BimOpening,
  type BimProjectAudit,
  type BimProjectState,
  type BimWall,
  type CadToolId,
  type ZoneUsageId,
} from '@/data/alarifeBimData';
import {
  getSpainWmsOverlay,
  type AlarifeBaseLayer,
  type UrbanContext2Km,
} from '@/data/spainUrbanContextApi';
import type { ImportedLayerData } from '@/data/alarifeMultiFormatImporter';

/* ============================================================================
 * HARQ · ALARIFE · ULTRA-LIGHT 2D ARCHITECTURAL CAD CANVAS + IFC CONTEXT
 *  - Zero-lag imperative requestAnimationFrame renderer (NO React re-render per mouse pixel!)
 *  - Effortless navigation: Left-drag empty space (Select/Pan), Space+Drag, Right/Middle-drag,
 *    cursor-centered wheel zoom (0.55 → 220 px/m), real parcel-centered Fit View (F)
 *  - Adaptive metric grid (0.25m / 1m / 2m / 5m / 10m / 25m / 50m / 100m)
 *  - LOD anti-overlap labels for dense Catastro complexes (e.g. 100+ neighbors)
 *  - Georeferenced Spain Catastro WMS / IGN PNOA orthophoto underlay aligned to real meters
 *  - Semantic IFC4 context coloring & hover metadata inspector (IfcSite / IfcBuilding)
 * ============================================================================ */

export interface SelectedBimRef {
  kind: 'wall' | 'opening' | 'column' | 'beam' | 'slab' | 'zone' | 'line' | 'dimension';
  id: string;
}

export interface ActiveToolDefaults {
  wallCompositeId: string;
  slabCompositeId: string;
  roofCompositeId: string;
  columnSectionId: string;
  beamSectionId: string;
  doorWidthM: number;
  doorIsAccess: boolean;
  windowWidthM: number;
  zoneUsage: ZoneUsageId;
}

export interface AlarifePlanCanvasHandle {
  fitView: () => void;
  zoomBy: (factor: number) => void;
}

interface AlarifePlanCanvasProps {
  project: BimProjectState;
  audit: BimProjectAudit;
  activeFloor: number;
  tool: CadToolId;
  defaults: ActiveToolDefaults;
  paperLight: boolean;
  ortho: boolean;
  snapEnabled: boolean;
  showTraceBelow: boolean;
  showNeighbors: boolean;
  showNormGuides: boolean;
  mapUnderlay: AlarifeBaseLayer;
  urbanContext: UrbanContext2Km | null;
  showUrbanRoads: boolean;
  showUrbanGreen: boolean;
  showUrbanWater: boolean;
  showUrbanBuildings: boolean;
  importedLayers: ImportedLayerData[];
  ifcMode: boolean;
  selected: SelectedBimRef | null;
  onSelect: (sel: SelectedBimRef | null) => void;
  onCommitProject: (updater: (prev: BimProjectState) => BimProjectState) => void;
  fitViewNonce: number;
  onZoomChange?: (ppm: number) => void;
}

function uid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function distToSegment(px: number, py: number, x1: number, y1: number, x2: number, y2: number) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-6) return { dist: Math.hypot(px - x1, py - y1), t: 0, cx: x1, cy: y1 };
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  const cx = x1 + t * dx;
  const cy = y1 + t * dy;
  return { dist: Math.hypot(px - cx, py - cy), t, cx, cy };
}

function pointInPolygon(px: number, py: number, pts: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    const intersect = (yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function computePolygonBounds(pts: [number, number][]): { minX: number; maxX: number; minY: number; maxY: number; cx: number; cy: number; w: number; h: number } {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const [x, y] of pts) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  if (!Number.isFinite(minX)) return { minX: -10, maxX: 10, minY: -10, maxY: 10, cx: 0, cy: 0, w: 20, h: 20 };
  return { minX, maxX, minY, maxY, cx: (minX + maxX) / 2, cy: (minY + maxY) / 2, w: Math.max(1, maxX - minX), h: Math.max(1, maxY - minY) };
}

export const AlarifePlanCanvas = forwardRef<AlarifePlanCanvasHandle, AlarifePlanCanvasProps>(({
  project,
  audit,
  activeFloor,
  tool,
  defaults,
  paperLight,
  ortho,
  snapEnabled,
  showTraceBelow,
  showNeighbors,
  showNormGuides,
  mapUnderlay,
  urbanContext,
  showUrbanRoads,
  showUrbanGreen,
  showUrbanWater,
  showUrbanBuildings,
  importedLayers,
  ifcMode,
  selected,
  onSelect,
  onCommitProject,
  fitViewNonce,
  onZoomChange,
}, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const trackerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);

  // Camera state stored purely in refs (zero React re-renders during drag/zoom!)
  const viewRef = useRef({ ox: 0, oy: 0, ppm: 24 });
  const panStateRef = useRef<{ active: boolean; sx: number; sy: number; ox0: number; oy0: number; moved: boolean }>({
    active: false, sx: 0, sy: 0, ox0: 0, oy0: 0, moved: false,
  });
  const spaceHeldRef = useRef(false);
  const cursorWorldRef = useRef<[number, number] | null>(null);
  const cursorScreenRef = useRef<[number, number] | null>(null);
  const snappedKindRef = useRef<'none' | 'grid' | 'endpoint' | 'wall'>('none');
  const wallHoverRef = useRef<{ wall: BimWall; t: number; cx: number; cy: number } | null>(null);
  const hoveredIfcRef = useRef<{ label: string; floors: number; heightM: number } | null>(null);

  // In-progress drawing state (only updates on click, never on mousemove!)
  const [draftStart, setDraftStart] = useState<[number, number] | null>(null);
  const [polyPts, setPolyPts] = useState<[number, number][]>([]);
  const [isPanningUi, setIsPanningUi] = useState(false);

  // Cached georeferenced WMS underlay image
  const wmsImgRef = useRef<{ key: string; img: HTMLImageElement; worldW: number; worldD: number; loaded: boolean } | null>(null);

  // Keep latest props in a single ref so draw() never goes stale or recreates closures
  const stateRef = useRef({
    project, audit, activeFloor, tool, paperLight, showTraceBelow, showNeighbors, showNormGuides,
    mapUnderlay, urbanContext, showUrbanRoads, showUrbanGreen, showUrbanWater, showUrbanBuildings,
    importedLayers, ifcMode, selected, draftStart, polyPts,
  });
  stateRef.current = {
    project, audit, activeFloor, tool, paperLight, showTraceBelow, showNeighbors, showNormGuides,
    mapUnderlay, urbanContext, showUrbanRoads, showUrbanGreen, showUrbanWater, showUrbanBuildings,
    importedLayers, ifcMode, selected, draftStart, polyPts,
  };

  // =========================================================================
  // IMPERATIVE ZERO-LAG CANVAS DRAW ENGINE
  // =========================================================================
  const drawFrame = useCallback(() => {
    rafRef.current = 0;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const {
      project: prj, audit: aud, activeFloor: floor, tool: activeTool, paperLight: light,
      showTraceBelow: trace, showNeighbors: neighborsOn, showNormGuides: normOn,
      ifcMode: ifcOn, selected: sel, draftStart: dStart, polyPts: pPts,
    } = stateRef.current;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const rect = canvas.getBoundingClientRect();
    const W = Math.max(300, Math.floor(rect.width));
    const H = Math.max(240, Math.floor(rect.height));
    if (canvas.width !== Math.floor(W * dpr) || canvas.height !== Math.floor(H * dpr)) {
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const { ox, oy, ppm } = viewRef.current;
    const w2s = (x: number, y: number): [number, number] => [(x - ox) * ppm + W / 2, (y - oy) * ppm + H / 2];

    // 1. Base drafting paper
    ctx.fillStyle = light ? '#f4f6fa' : '#0a0f1c';
    ctx.fillRect(0, 0, W, H);

    // 1b. Georeferenced Spain Catastro WMS / IGN PNOA orthophoto underlay (aligned to real meters!)
    const wms = wmsImgRef.current;
    if (wms?.loaded && prj.parcel.active) {
      const [x0, y0] = w2s(-wms.worldW / 2, -wms.worldD / 2);
      ctx.save();
      ctx.globalAlpha = stateRef.current.mapUnderlay === 'pnoa' ? (light ? 0.56 : 0.45) : (light ? 0.72 : 0.65);
      ctx.drawImage(wms.img, x0, y0, wms.worldW * ppm, wms.worldD * ppm);
      ctx.restore();
    }

    // 2. TRUE INFINITE LOGARITHMIC METRIC GRID (works from 0.015 px/m regional to 2400 px/m mm detail!)
    const minWX = ox - W / (2 * ppm);
    const maxWX = ox + W / (2 * ppm);
    const minWY = oy - H / (2 * ppm);
    const maxWY = oy + H / (2 * ppm);

    // Choose clean 1-2-5 architectural step so major lines stay comfortably ~65-160 px apart
    const targetMajorM = 95 / ppm;
    const pow10 = Math.pow(10, Math.floor(Math.log10(Math.max(1e-4, targetMajorM))));
    const norm = targetMajorM / pow10;
    const major = norm < 1.5 ? pow10 : norm < 3.5 ? 2 * pow10 : norm < 7.5 ? 5 * pow10 : 10 * pow10;
    const minor = major / 5;
    const master = major * 5;

    if (minor * ppm >= 14) {
      ctx.strokeStyle = light ? 'rgba(30, 41, 59, 0.048)' : 'rgba(56, 189, 248, 0.04)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      const sX = Math.floor(minWX / minor) * minor;
      const sY = Math.floor(minWY / minor) * minor;
      for (let x = sX, n = 0; x <= maxWX && n < 220; x += minor, n++) {
        const [sx] = w2s(x, 0); ctx.moveTo(sx, 0); ctx.lineTo(sx, H);
      }
      for (let y = sY, n = 0; y <= maxWY && n < 220; y += minor, n++) {
        const [, sy] = w2s(0, y); ctx.moveTo(0, sy); ctx.lineTo(W, sy);
      }
      ctx.stroke();
    }

    ctx.strokeStyle = light ? 'rgba(30, 41, 59, 0.095)' : 'rgba(148, 163, 184, 0.09)';
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    const mjX = Math.floor(minWX / major) * major;
    const mjY = Math.floor(minWY / major) * major;
    for (let x = mjX, n = 0; x <= maxWX && n < 120; x += major, n++) {
      const [sx] = w2s(x, 0); ctx.moveTo(sx, 0); ctx.lineTo(sx, H);
    }
    for (let y = mjY, n = 0; y <= maxWY && n < 120; y += major, n++) {
      const [, sy] = w2s(0, y); ctx.moveTo(0, sy); ctx.lineTo(W, sy);
    }
    ctx.stroke();

    ctx.strokeStyle = light ? 'rgba(148, 108, 38, 0.16)' : 'rgba(229, 193, 123, 0.12)';
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    const msX = Math.floor(minWX / master) * master;
    const msY = Math.floor(minWY / master) * master;
    for (let x = msX, n = 0; x <= maxWX && n < 60; x += master, n++) {
      const [sx] = w2s(x, 0); ctx.moveTo(sx, 0); ctx.lineTo(sx, H);
    }
    for (let y = msY, n = 0; y <= maxWY && n < 60; y += master, n++) {
      const [, sy] = w2s(0, y); ctx.moveTo(0, sy); ctx.lineTo(W, sy);
    }
    ctx.stroke();

    // 2b. 2×2 KM SPAIN / VALENCIA URBAN VECTOR LAYERS (Green Zones, Water, Roads & 2×2km Buildings)
    const urb = stateRef.current.urbanContext;
    if (urb && prj.parcel.active) {
      if (stateRef.current.showUrbanGreen || stateRef.current.showUrbanWater) {
        for (const area of urb.areas) {
          if (area.kind === 'green' && !stateRef.current.showUrbanGreen) continue;
          if (area.kind === 'water' && !stateRef.current.showUrbanWater) continue;
          ctx.beginPath();
          area.polygon.forEach(([ax, ay], i) => {
            const [sx, sy] = w2s(ax, ay);
            if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
          });
          ctx.closePath();
          ctx.fillStyle = area.kind === 'green'
            ? (light ? 'rgba(74, 152, 92, 0.24)' : 'rgba(52, 211, 153, 0.16)')
            : (light ? 'rgba(14, 165, 233, 0.30)' : 'rgba(56, 189, 248, 0.22)');
          ctx.fill();
        }
      }

      if (stateRef.current.showUrbanRoads) {
        for (const rd of urb.roads) {
          if (rd.points.length < 2) continue;
          const rwPx = Math.max(1.2, rd.widthM * ppm);
          ctx.beginPath();
          rd.points.forEach(([rx, ry], i) => {
            const [sx, sy] = w2s(rx, ry);
            if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
          });
          ctx.strokeStyle = rd.kind === 'motorway' || rd.kind === 'primary'
            ? (light ? 'rgba(51, 65, 85, 0.72)' : 'rgba(100, 116, 139, 0.65)')
            : rd.kind === 'pedestrian'
              ? (light ? 'rgba(203, 190, 168, 0.65)' : 'rgba(148, 163, 184, 0.28)')
              : (light ? 'rgba(100, 116, 139, 0.48)' : 'rgba(71, 85, 105, 0.52)');
          ctx.lineWidth = rwPx;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.stroke();

          if (rwPx >= 6 && (rd.kind === 'motorway' || rd.kind === 'primary' || rd.kind === 'secondary')) {
            ctx.save();
            ctx.setLineDash([6, 6]);
            ctx.strokeStyle = light ? 'rgba(255,255,255,0.85)' : 'rgba(241,245,249,0.55)';
            ctx.lineWidth = Math.max(1, rwPx * 0.08);
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      if (stateRef.current.showUrbanBuildings) {
        ctx.fillStyle = light ? 'rgba(148, 163, 184, 0.24)' : 'rgba(71, 85, 105, 0.28)';
        ctx.strokeStyle = light ? 'rgba(71, 85, 105, 0.36)' : 'rgba(148, 163, 184, 0.24)';
        ctx.lineWidth = 0.7;
        for (const b of urb.buildings) {
          const [fx, fy] = w2s(b.polygon[0][0], b.polygon[0][1]);
          if (fx < -120 || fx > W + 120 || fy < -120 || fy > H + 120) continue;
          ctx.beginPath();
          b.polygon.forEach(([bx, by], i) => {
            const [sx, sy] = w2s(bx, by);
            if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
          });
          ctx.closePath();
          ctx.fill();
          if (ppm >= 0.8) ctx.stroke();
        }
      }
    }

    // 2c. IMPORTED EXTERNAL LAYERS (IFC / DXF / GeoJSON / GML / LandXML / Topografía)
    for (const imp of stateRef.current.importedLayers) {
      if (!imp.visible) continue;
      if (imp.lines) {
        for (const ln of imp.lines) {
          if (ln.points.length < 2) continue;
          ctx.beginPath();
          ln.points.forEach(([lx, ly], i) => {
            const [sx, sy] = w2s(lx, ly);
            if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
          });
          if (ln.closed) ctx.closePath();
          ctx.strokeStyle = ln.color || '#0284c7';
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
      }
      if (imp.solids) {
        for (const so of imp.solids) {
          if (so.polygon.length < 3) continue;
          ctx.beginPath();
          so.polygon.forEach(([px, py], i) => {
            const [sx, sy] = w2s(px, py);
            if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
          });
          ctx.closePath();
          ctx.fillStyle = `${so.color}55`;
          ctx.strokeStyle = so.color;
          ctx.lineWidth = 1.2;
          ctx.fill();
          ctx.stroke();
        }
      }
      if (imp.topo && imp.topo.points.length) {
        const dz = Math.max(0.1, imp.topo.maxZ - imp.topo.minZ);
        for (let k = 0; k < imp.topo.points.length; k += Math.max(1, Math.floor(imp.topo.points.length / 800))) {
          const [tx, ty, tz] = imp.topo.points[k];
          const [sx, sy] = w2s(tx, ty);
          if (sx < -10 || sx > W + 10 || sy < -10 || sy > H + 10) continue;
          const u = Math.max(0, Math.min(1, tz / dz));
          ctx.fillStyle = `hsl(${210 - u * 185}, 75%, 45%)`;
          ctx.fillRect(sx - 2, sy - 2, 4, 4);
        }
      }
    }

    // Origin crosshair
    const [oSx, oSy] = w2s(0, 0);
    ctx.strokeStyle = light ? 'rgba(148, 108, 38, 0.44)' : 'rgba(229, 193, 123, 0.36)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(oSx - 12, oSy); ctx.lineTo(oSx + 12, oSy);
    ctx.moveTo(oSx, oSy - 12); ctx.lineTo(oSx, oSy + 12);
    ctx.stroke();

    // Track drawn label boxes for clean anti-overlap LOD collision avoidance
    const placedBoxes: [number, number, number, number][] = [];
    const canPlaceBox = (x: number, y: number, w: number, h: number): boolean => {
      const pad = 4;
      for (const [bx, by, bw, bh] of placedBoxes) {
        if (x < bx + bw + pad && x + w + pad > bx && y < by + bh + pad && y + h + pad > by) return false;
      }
      placedBoxes.push([x, y, w, h]);
      return true;
    };

    // 3. REAL CADASTRAL PARCEL, ADJACENT PARCELS, IFC SURROUNDING BUILDINGS & NORMATIVE ENVELOPE
    const p = prj.parcel;
    if (p.active && p.polygon.length >= 3) {
      if (neighborsOn && p.neighborParcels.length > 0) {
        ctx.save();
        ctx.strokeStyle = ifcOn
          ? (light ? 'rgba(2, 132, 199, 0.32)' : 'rgba(56, 189, 248, 0.25)')
          : (light ? 'rgba(100, 116, 139, 0.30)' : 'rgba(148, 163, 184, 0.22)');
        ctx.lineWidth = 0.9;
        ctx.setLineDash([4, 4]);
        for (const np of p.neighborParcels) {
          if (np.polygon.length < 3) continue;
          ctx.beginPath();
          np.polygon.forEach(([px, py], i) => {
            const [sx, sy] = w2s(px, py);
            if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
          });
          ctx.closePath();
          ctx.stroke();
        }
        ctx.restore();
      }

      if (neighborsOn && p.neighbors.length > 0) {
        const pendingLabels: { lx: number; ly: number; text: string; areaPx: number }[] = [];
        for (const nb of p.neighbors) {
          ctx.beginPath();
          let bMinX = Infinity, bMaxX = -Infinity, bMinY = Infinity, bMaxY = -Infinity;
          if (nb.polygon && nb.polygon.length >= 3) {
            nb.polygon.forEach(([px, pz], idx) => {
              const [sx, sy] = w2s(px, pz);
              if (sx < bMinX) bMinX = sx; if (sx > bMaxX) bMaxX = sx;
              if (sy < bMinY) bMinY = sy; if (sy > bMaxY) bMaxY = sy;
              if (idx === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
            });
            ctx.closePath();
          } else {
            const [x0, y0] = w2s(nb.x - nb.w / 2, nb.z - nb.d / 2);
            const rw = nb.w * ppm;
            const rd = nb.d * ppm;
            bMinX = x0; bMaxX = x0 + rw; bMinY = y0; bMaxY = y0 + rd;
            ctx.rect(x0, y0, rw, rd);
          }
          // Skip off-screen neighbors for speed
          if (bMaxX < -20 || bMinX > W + 20 || bMaxY < -20 || bMinY > H + 20) continue;

          // Subtle height-graded fill (semantic IFC blue-slate in IFC mode)
          const hFrac = Math.min(1, nb.floors / 8);
          if (ifcOn) {
            ctx.fillStyle = light
              ? `rgba(14, 116, 144, ${0.12 + hFrac * 0.16})`
              : `rgba(56, 189, 248, ${0.10 + hFrac * 0.15})`;
            ctx.strokeStyle = light ? 'rgba(3, 105, 161, 0.58)' : 'rgba(56, 189, 248, 0.48)';
          } else {
            ctx.fillStyle = light
              ? `rgba(100, 116, 139, ${0.12 + hFrac * 0.14})`
              : `rgba(100, 116, 139, ${0.14 + hFrac * 0.14})`;
            ctx.strokeStyle = light ? 'rgba(71, 85, 105, 0.50)' : 'rgba(148, 163, 184, 0.36)';
          }
          ctx.lineWidth = 0.95;
          ctx.fill();
          ctx.stroke();

          const pw = bMaxX - bMinX;
          const ph = bMaxY - bMinY;
          if (pw >= 52 && ph >= 28) {
            const [lx, ly] = w2s(nb.x, nb.z);
            const tag = ifcOn
              ? `IfcBldg · PB+${Math.max(0, nb.floors - 1)}`
              : `PB+${Math.max(0, nb.floors - 1)} · ${nb.heightM}m`;
            pendingLabels.push({ lx, ly, text: tag, areaPx: pw * ph });
          }
        }
        // Largest footprints get label priority; zero overlapping text!
        pendingLabels.sort((a, b) => b.areaPx - a.areaPx);
        ctx.font = '700 9.5px ui-monospace, monospace';
        ctx.textAlign = 'center';
        for (const item of pendingLabels.slice(0, 28)) {
          const tw = ctx.measureText(item.text).width + 6;
          if (!canPlaceBox(item.lx - tw / 2, item.ly - 7, tw, 14)) continue;
          ctx.fillStyle = ifcOn
            ? (light ? '#0c4a6e' : '#7dd3fc')
            : (light ? '#334155' : '#cbd5e1');
          ctx.fillText(item.text, item.lx, item.ly + 3.5);
        }
      }

      // Main Catastro Parcel Polygon Fill (`IfcSite`)
      ctx.beginPath();
      p.polygon.forEach(([x, y], i) => {
        const [sx, sy] = w2s(x, y);
        if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      });
      ctx.closePath();
      ctx.fillStyle = light ? 'rgba(217, 165, 58, 0.10)' : 'rgba(229, 193, 123, 0.08)';
      ctx.fill();

      // Edges & anti-overlap dimension pills
      const edgePillCandidates: { mx: number; my: number; tag: string; kind: 'vial' | 'lindero'; lenPx: number }[] = [];
      for (const edge of p.edges) {
        const [x1, y1] = w2s(edge.p1[0], edge.p1[1]);
        const [x2, y2] = w2s(edge.p2[0], edge.p2[1]);
        const lenPx = Math.hypot(x2 - x1, y2 - y1);
        ctx.strokeStyle = edge.kind === 'vial'
          ? (light ? '#0284c7' : '#38bdf8')
          : (light ? '#b47818' : '#e5c17b');
        ctx.lineWidth = edge.kind === 'vial' ? 3 : 2.1;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();

        if (lenPx >= 18) {
          ctx.fillStyle = light ? '#0f172a' : '#ffffff';
          ctx.beginPath(); ctx.arc(x1, y1, 2.8, 0, Math.PI * 2); ctx.fill();
        }
        if (edge.lengthM >= 3.0 && lenPx >= 72) {
          edgePillCandidates.push({
            mx: (x1 + x2) / 2,
            my: (y1 + y2) / 2,
            tag: `${edge.lengthM.toFixed(1)} m${edge.kind === 'vial' ? ' · VIAL' : ''}`,
            kind: edge.kind,
            lenPx,
          });
        }
      }
      // Longest edges get dimension pill priority so adjacent pills never collide!
      edgePillCandidates.sort((a, b) => b.lenPx - a.lenPx);
      ctx.font = '700 9.5px ui-monospace, monospace';
      ctx.textAlign = 'center';
      for (const ep of edgePillCandidates.slice(0, 18)) {
        const tw = ctx.measureText(ep.tag).width + 10;
        if (!canPlaceBox(ep.mx - tw / 2, ep.my - 9, tw, 18)) continue;
        ctx.fillStyle = light ? 'rgba(255,255,255,0.94)' : 'rgba(10,15,28,0.92)';
        ctx.strokeStyle = ep.kind === 'vial' ? '#0284c7' : '#c48f2d';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(ep.mx - tw / 2, ep.my - 9, tw, 18, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = ep.kind === 'vial'
          ? (light ? '#0369a1' : '#7dd3fc')
          : (light ? '#8a5a10' : '#f5d48a');
        ctx.fillText(ep.tag, ep.mx, ep.my + 3.5);
      }

      // Normative Setback Polygon
      if (normOn && aud.buildablePolygon.length >= 3) {
        const breach = aud.outOfSetbackWallIds.size > 0;
        ctx.save();
        ctx.beginPath();
        aud.buildablePolygon.forEach(([x, y], i) => {
          const [sx, sy] = w2s(x, y);
          if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
        });
        ctx.closePath();
        ctx.fillStyle = breach
          ? 'rgba(244, 63, 94, 0.08)'
          : (light ? 'rgba(2, 132, 199, 0.06)' : 'rgba(34, 211, 238, 0.06)');
        ctx.fill();
        ctx.setLineDash([7, 5]);
        ctx.strokeStyle = breach ? '#e11d48' : (light ? '#0284c7' : '#22d3ee');
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      // Parcel header pill at centroid
      const [pcx, pcy] = polygonCentroid(p.polygon);
      const [scx, scy] = w2s(pcx, pcy);
      const pTitle = ifcOn
        ? `IfcSite · ${p.refcat} · ${p.officialAreaM2} m² · ${p.neighbors.length} IfcBuilding`
        : `${p.refcat} · ${p.officialAreaM2} m² (Edif. ${aud.buildableAreaM2} m²)`;
      ctx.font = '700 10.5px ui-monospace, monospace';
      const ptw = ctx.measureText(pTitle).width + 18;
      ctx.fillStyle = light ? 'rgba(255,255,255,0.94)' : 'rgba(10,15,28,0.90)';
      ctx.strokeStyle = ifcOn ? 'rgba(2, 132, 199, 0.65)' : 'rgba(196, 143, 45, 0.58)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(scx - ptw / 2, scy - 12, ptw, 24, 999);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = ifcOn ? (light ? '#0369a1' : '#7dd3fc') : (light ? '#784f12' : '#f7dfad');
      ctx.textAlign = 'center';
      ctx.fillText(pTitle, scx, scy + 4);
    }

    // 4. Ghost trace of floor below
    if (trace) {
      ctx.strokeStyle = light ? 'rgba(217, 119, 6, 0.24)' : 'rgba(229, 193, 123, 0.18)';
      ctx.lineWidth = 2;
      for (const w of prj.walls) {
        if (w.floor !== floor - 1) continue;
        const [x1, y1] = w2s(w.x1, w.y1);
        const [x2, y2] = w2s(w.x2, w.y2);
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      }
    }

    // 5. Slabs & Roofs
    for (const sl of prj.slabs) {
      if (sl.floor !== floor || sl.points.length < 3) continue;
      const isSel = sel?.kind === 'slab' && sel.id === sl.id;
      ctx.beginPath();
      sl.points.forEach(([x, y], i) => {
        const [sx, sy] = w2s(x, y);
        if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      });
      ctx.closePath();
      ctx.fillStyle = sl.kind === 'roof'
        ? (light ? 'rgba(56, 189, 248, 0.14)' : 'rgba(56, 189, 248, 0.10)')
        : (light ? 'rgba(148, 163, 184, 0.14)' : 'rgba(148, 163, 184, 0.08)');
      ctx.fill();
      ctx.strokeStyle = isSel ? '#22d3ee' : (light ? 'rgba(51,65,85,0.45)' : 'rgba(148,163,184,0.35)');
      ctx.lineWidth = isSel ? 2.2 : 1.1;
      ctx.stroke();
    }

    // 6. Zones
    for (const z of prj.zones) {
      if (z.floor !== floor || z.points.length < 3) continue;
      const spec = DC09_ZONE_MIN_AREA[z.usage];
      const area = polygonAreaM2(z.points);
      const ok = spec.minM2 === 0 || area >= spec.minM2;
      const isSel = sel?.kind === 'zone' && sel.id === z.id;
      ctx.beginPath();
      z.points.forEach(([x, y], i) => {
        const [sx, sy] = w2s(x, y);
        if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      });
      ctx.closePath();
      ctx.fillStyle = ok ? `${spec.color}22` : 'rgba(244, 63, 94, 0.18)';
      ctx.fill();
      ctx.strokeStyle = isSel ? '#22d3ee' : ok ? `${spec.color}88` : '#fb7185';
      ctx.lineWidth = isSel ? 2 : 1;
      ctx.stroke();
      const [cx, cy] = polygonCentroid(z.points);
      const [scx, scy] = w2s(cx, cy);
      ctx.fillStyle = light ? '#0f172a' : '#f1f5f9';
      ctx.font = '700 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(z.name, scx, scy - 4);
      ctx.fillStyle = ok ? (light ? '#0369a1' : '#67e8f9') : '#fb7185';
      ctx.font = '700 10px ui-monospace, monospace';
      ctx.fillText(`${area.toFixed(1)} m² · ${ok ? '✓ DC/09' : `✗ mín ${spec.minM2} m²`}`, scx, scy + 11);
    }

    // 7. Guide lines
    for (const ln of prj.lines) {
      if (ln.floor !== floor) continue;
      const [x1, y1] = w2s(ln.x1, ln.y1);
      const [x2, y2] = w2s(ln.x2, ln.y2);
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = sel?.id === ln.id ? '#22d3ee' : (light ? '#0284c7' : 'rgba(56, 189, 248, 0.55)');
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.restore();
    }

    // 8. Beams
    for (const b of prj.beams) {
      if (b.floor !== floor) continue;
      const sec = STRUCTURAL_SECTIONS.find((s) => s.id === b.sectionId);
      const [x1, y1] = w2s(b.x1, b.y1);
      const [x2, y2] = w2s(b.x2, b.y2);
      const dx = x2 - x1; const dy = y2 - y1;
      const len = Math.hypot(dx, dy) || 1;
      const nx = (-dy / len) * ((sec?.widthM ?? 0.3) * ppm * 0.5);
      const ny = (dx / len) * ((sec?.widthM ?? 0.3) * ppm * 0.5);
      ctx.save();
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = sel?.id === b.id ? '#22d3ee' : '#e5c17b';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(x1 + nx, y1 + ny); ctx.lineTo(x2 + nx, y2 + ny);
      ctx.moveTo(x1 - nx, y1 - ny); ctx.lineTo(x2 - nx, y2 - ny);
      ctx.stroke();
      ctx.restore();
    }

    // 9. Multi-layer composite walls + openings
    const floorWalls = prj.walls.filter((w) => w.floor === floor);
    for (const w of floorWalls) {
      const comp = SPANISH_WALL_COMPOSITES.find((c) => c.id === w.compositeId) ?? SPANISH_WALL_COMPOSITES[0];
      const [x1, y1] = w2s(w.x1, w.y1);
      const [x2, y2] = w2s(w.x2, w.y2);
      const ang = Math.atan2(y2 - y1, x2 - x1);
      const lenPx = Math.hypot(x2 - x1, y2 - y1);
      const thickPx = Math.max(3.5, comp.thicknessM * ppm);
      const isSel = sel?.kind === 'wall' && sel.id === w.id;
      const isBreach = aud.outOfSetbackWallIds.has(w.id);

      ctx.save();
      ctx.translate(x1, y1);
      ctx.rotate(ang);
      const totalMm = comp.layers.reduce((a, l) => a + l.thicknessMm, 0) || 1;
      let yLayer = -thickPx / 2;
      for (const layer of comp.layers) {
        const lh = (layer.thicknessMm / totalMm) * thickPx;
        ctx.fillStyle = layer.color;
        ctx.fillRect(0, yLayer, lenPx, lh);
        yLayer += lh;
      }
      ctx.strokeStyle = isBreach ? '#f43f5e' : isSel ? '#22d3ee' : (light ? '#0f172a' : '#f8fafc');
      ctx.lineWidth = isBreach || isSel ? 2.4 : 1.2;
      ctx.strokeRect(0, -thickPx / 2, lenPx, thickPx);

      for (const op of prj.openings) {
        if (op.wallId !== w.id || op.floor !== floor) continue;
        const oxP = op.offsetT * lenPx;
        const ow = Math.min(lenPx * 0.9, op.widthM * ppm);
        const opSel = sel?.kind === 'opening' && sel.id === op.id;
        ctx.fillStyle = light ? '#f7f5ef' : '#070a12';
        ctx.fillRect(oxP - ow / 2, -thickPx / 2 - 1, ow, thickPx + 2);
        if (op.kind === 'door') {
          const minW = op.isAccessDoor ? 0.8 : 0.7;
          ctx.strokeStyle = opSel ? '#22d3ee' : op.widthM < minW ? '#fb7185' : '#e5c17b';
          ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.moveTo(oxP - ow / 2, 0); ctx.lineTo(oxP - ow / 2, op.swingSign * ow); ctx.stroke();
          ctx.save(); ctx.setLineDash([4, 3]); ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(oxP - ow / 2, 0, ow, op.swingSign > 0 ? 0 : -Math.PI / 2, op.swingSign > 0 ? Math.PI / 2 : 0);
          ctx.stroke(); ctx.restore();
        } else {
          ctx.strokeStyle = opSel ? '#e5c17b' : '#22d3ee';
          ctx.lineWidth = 1.2;
          ctx.strokeRect(oxP - ow / 2, -thickPx / 2, ow, thickPx);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(oxP - ow / 2, -1.5); ctx.lineTo(oxP + ow / 2, -1.5);
          ctx.moveTo(oxP - ow / 2, 1.5); ctx.lineTo(oxP + ow / 2, 1.5);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 10. Columns
    for (const col of prj.columns) {
      if (col.floor !== floor) continue;
      const sec = STRUCTURAL_SECTIONS.find((s) => s.id === col.sectionId) ?? STRUCTURAL_SECTIONS[0];
      const [cx, cy] = w2s(col.x, col.y);
      const cw = Math.max(7, sec.widthM * ppm);
      const ch = Math.max(7, sec.depthM * ppm);
      const isSel = sel?.kind === 'column' && sel.id === col.id;
      ctx.fillStyle = sec.color;
      ctx.fillRect(cx - cw / 2, cy - ch / 2, cw, ch);
      ctx.strokeStyle = isSel ? '#22d3ee' : (light ? '#0f172a' : '#ffffff');
      ctx.lineWidth = isSel ? 2.2 : 1.1;
      ctx.strokeRect(cx - cw / 2, cy - ch / 2, cw, ch);
      ctx.beginPath();
      ctx.moveTo(cx - cw / 2, cy - ch / 2); ctx.lineTo(cx + cw / 2, cy + ch / 2);
      ctx.moveTo(cx + cw / 2, cy - ch / 2); ctx.lineTo(cx - cw / 2, cy + ch / 2);
      ctx.stroke();
    }

    // 11. Dimensions
    for (const dm of prj.dimensions) {
      if (dm.floor !== floor) continue;
      const [x1, y1] = w2s(dm.x1, dm.y1);
      const [x2, y2] = w2s(dm.x2, dm.y2);
      const dx = x2 - x1; const dy = y2 - y1;
      const lenPx = Math.hypot(dx, dy) || 1;
      const nx = (-dy / lenPx) * (dm.offsetM * ppm);
      const ny = (dx / lenPx) * (dm.offsetM * ppm);
      const ax1 = x1 + nx, ay1 = y1 + ny, ax2 = x2 + nx, ay2 = y2 + ny;
      const meters = Math.hypot(dm.x2 - dm.x1, dm.y2 - dm.y1);
      ctx.strokeStyle = sel?.id === dm.id ? '#22d3ee' : (light ? '#334155' : '#e5c17b');
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(x1, y1); ctx.lineTo(ax1, ay1);
      ctx.moveTo(x2, y2); ctx.lineTo(ax2, ay2);
      ctx.moveTo(ax1, ay1); ctx.lineTo(ax2, ay2);
      ctx.stroke();
      for (const [tx, ty] of [[ax1, ay1], [ax2, ay2]]) {
        ctx.beginPath(); ctx.moveTo(tx - 4, ty - 4); ctx.lineTo(tx + 4, ty + 4); ctx.stroke();
      }
      ctx.fillStyle = light ? '#0f172a' : '#f8fafc';
      ctx.font = '700 10.5px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${meters.toFixed(2)} m`, (ax1 + ax2) / 2, (ay1 + ay2) / 2 - 6);
    }

    // 12. Rubber-band drafting preview
    const cw = cursorWorldRef.current;
    if (dStart && cw) {
      const [x1, y1] = w2s(dStart[0], dStart[1]);
      const [x2, y2] = w2s(cw[0], cw[1]);
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = activeTool === 'wall' ? Math.max(4, 0.28 * ppm) : 2;
      ctx.globalAlpha = activeTool === 'wall' ? 0.42 : 0.9;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#e5c17b';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    if (pPts.length > 0 && cw) {
      ctx.beginPath();
      pPts.forEach(([x, y], i) => {
        const [sx, sy] = w2s(x, y);
        if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      });
      const [cx, cy] = w2s(cw[0], cw[1]);
      ctx.lineTo(cx, cy);
      ctx.fillStyle = 'rgba(34, 211, 238, 0.14)';
      ctx.fill();
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
    const wh = wallHoverRef.current;
    if (wh && (activeTool === 'door' || activeTool === 'window')) {
      const [hx, hy] = w2s(wh.cx, wh.cy);
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(hx, hy, 9, 0, Math.PI * 2); ctx.stroke();
    }
    if (cw && activeTool !== 'select' && activeTool !== 'pan') {
      const [csx, csy] = w2s(cw[0], cw[1]);
      ctx.strokeStyle = snappedKindRef.current === 'endpoint' ? '#e5c17b' : '#22d3ee';
      ctx.lineWidth = snappedKindRef.current === 'endpoint' ? 2.2 : 1.4;
      ctx.beginPath();
      ctx.arc(csx, csy, snappedKindRef.current === 'endpoint' ? 7 : 4.5, 0, Math.PI * 2);
      ctx.stroke();
    }
  }, []);

  const scheduleDraw = useCallback(() => {
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(drawFrame);
    }
  }, [drawFrame]);

  useEffect(() => {
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, []);

  // Direct DOM tracker update (zero React state churn!)
  const updateTrackerDom = useCallback(() => {
    const el = trackerRef.current;
    const cs = cursorScreenRef.current;
    const cw = cursorWorldRef.current;
    if (!el) return;
    if (!cs || !cw) {
      el.style.opacity = '0';
      return;
    }
    const { draftStart: dS, polyPts: pP, ifcMode: ifcOn } = stateRef.current;
    let txt = '';
    if (dS) {
      const len = Math.hypot(cw[0] - dS[0], cw[1] - dS[1]);
      const deg = ((Math.atan2(-(cw[1] - dS[1]), cw[0] - dS[0]) * 180) / Math.PI + 360) % 360;
      txt = `L = ${len.toFixed(2)} m · ${deg.toFixed(0)}°`;
    } else if (pP.length >= 2) {
      txt = `Área = ${polygonAreaM2([...pP, cw]).toFixed(1)} m² · Doble clic para cerrar`;
    } else if (ifcOn && hoveredIfcRef.current) {
      const h = hoveredIfcRef.current;
      txt = `IfcBuilding · ${h.label} · ${h.heightM} m`;
    } else {
      txt = `X: ${cw[0].toFixed(1)} m · Y: ${(-cw[1]).toFixed(1)} m`;
    }
    el.style.opacity = '1';
    el.textContent = txt;
    const tx = Math.min(cs[0] + 18, window.innerWidth - 260);
    const ty = cs[1] + 18;
    el.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
  }, []);

  // Load & cache georeferenced WMS underlay whenever parcel or layer changes
  useEffect(() => {
    if (!project.parcel.active || mapUnderlay === 'none') {
      wmsImgRef.current = null;
      scheduleDraw();
      return;
    }
    const b = computePolygonBounds(project.parcel.polygon);
    // Use full 2×2 km map tile coverage when urban context is loaded or large parcel is active!
    const halfSpanM = Math.max(urbanContext ? 1050 : 65, Math.min(1800, Math.max(b.w, b.h) * 1.4));
    const key = `${project.parcel.refcat}|${mapUnderlay}|${Math.round(halfSpanM)}`;
    if (wmsImgRef.current?.key === key) return;
    const spec = getSpainWmsOverlay(project.parcel.lat, project.parcel.lng, halfSpanM, mapUnderlay, 1280);
    if (!spec) return;
    const img = new Image();
    const entry = { key, img, worldW: spec.worldW, worldD: spec.worldD, loaded: false };
    wmsImgRef.current = entry;
    img.onload = () => {
      if (wmsImgRef.current?.key === key) {
        entry.loaded = true;
        scheduleDraw();
      }
    };
    img.onerror = () => {
      if (wmsImgRef.current?.key === key) {
        wmsImgRef.current = null;
        scheduleDraw();
      }
    };
    img.src = spec.url;
  }, [project.parcel.active, project.parcel.refcat, project.parcel.lat, project.parcel.lng, project.parcel.polygon, mapUnderlay, urbanContext, scheduleDraw]);

  // Fit view smoothly to ANY parcel size (60 m² to 500,000 m²!) centered cleanly in open area
  const fitView = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return;
    const rect = c.getBoundingClientRect();
    const openW = Math.max(240, rect.width - 520);
    const openH = Math.max(200, rect.height - 150);
    if (project.parcel.active && project.parcel.polygon.length >= 3) {
      const b = computePolygonBounds(project.parcel.polygon);
      const fitPpm = Math.min(openW / (b.w * 1.24), openH / (b.h * 1.24));
      const ppm = Math.max(0.015, Math.min(2400, fitPpm));
      const shiftX = (360 - 196) / 2 / ppm;
      const shiftY = (95 - 56) / 2 / ppm;
      viewRef.current = { ox: b.cx + shiftX, oy: b.cy + shiftY, ppm };
    } else {
      const ppm = Math.max(10, Math.min(52, Math.min(openW, openH) / 20));
      viewRef.current = { ox: 0, oy: 0, ppm };
    }
    onZoomChange?.(viewRef.current.ppm);
    if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = 0; }
    drawFrame();
  }, [project.parcel.active, project.parcel.polygon, onZoomChange, drawFrame]);

  const zoomBy = useCallback((factor: number) => {
    const next = Math.max(0.015, Math.min(2400, viewRef.current.ppm * factor));
    viewRef.current.ppm = next;
    onZoomChange?.(next);
    scheduleDraw();
  }, [onZoomChange, scheduleDraw]);

  useImperativeHandle(ref, () => ({ fitView, zoomBy }), [fitView, zoomBy]);

  // Fit on request or parcel switch
  useEffect(() => {
    fitView();
  }, [fitViewNonce, project.parcel.active, project.parcel.refcat, fitView]);

  // Re-draw whenever structural props change
  useEffect(() => {
    scheduleDraw();
  }, [
    project, audit, activeFloor, tool, paperLight, showTraceBelow, showNeighbors,
    showNormGuides, mapUnderlay, urbanContext, showUrbanRoads, showUrbanGreen,
    showUrbanWater, showUrbanBuildings, importedLayers, ifcMode, selected, draftStart, polyPts, scheduleDraw,
  ]);

  // Reset in-progress draft when switching tools or floors
  useEffect(() => {
    setDraftStart(null);
    setPolyPts([]);
    wallHoverRef.current = null;
  }, [tool, activeFloor]);

  // Keyboard shortcuts: Space (temp Pan), F (Fit parcel), +/- (Zoom), Esc (Cancel)
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.('input,select,textarea')) return;
      if (e.code === 'Space') {
        e.preventDefault();
        spaceHeldRef.current = true;
        setIsPanningUi(true);
      } else if (e.key === 'Escape') {
        setDraftStart(null);
        setPolyPts([]);
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        fitView();
      } else if (e.key === '+' || e.key === '=') {
        zoomBy(1.18);
      } else if (e.key === '-' || e.key === '_') {
        zoomBy(1 / 1.18);
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        spaceHeldRef.current = false;
        setIsPanningUi(false);
      }
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [fitView, zoomBy]);

  // Resize observer so canvas always redraws crisp
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const obs = new ResizeObserver(() => scheduleDraw());
    obs.observe(c);
    return () => obs.disconnect();
  }, [scheduleDraw]);

  const floorObj = project.floors.find((f) => f.index === activeFloor) ?? project.floors[1] ?? project.floors[0];
  const floorWalls = project.walls.filter((w) => w.floor === activeFloor);

  const screenToWorld = useCallback((sx: number, sy: number): [number, number] => {
    const c = canvasRef.current;
    if (!c) return [0, 0];
    const rect = c.getBoundingClientRect();
    const { ox, oy, ppm } = viewRef.current;
    return [(sx - rect.width / 2) / ppm + ox, (sy - rect.height / 2) / ppm + oy];
  }, []);

  const applySnap = useCallback((rawX: number, rawY: number, shiftKey: boolean): [number, number, 'none' | 'grid' | 'endpoint'] => {
    let x = rawX;
    let y = rawY;
    let kind: 'none' | 'grid' | 'endpoint' = 'none';
    if (snapEnabled) {
      const snapRadius = 14 / viewRef.current.ppm;
      let bestDist = snapRadius;
      const candidates: [number, number][] = [];
      for (const w of floorWalls) { candidates.push([w.x1, w.y1], [w.x2, w.y2]); }
      for (const b of project.beams) { if (b.floor === activeFloor) candidates.push([b.x1, b.y1], [b.x2, b.y2]); }
      for (const l of project.lines) { if (l.floor === activeFloor) candidates.push([l.x1, l.y1], [l.x2, l.y2]); }
      if (project.parcel.active) {
        for (const pt of project.parcel.polygon) candidates.push(pt);
        for (const pt of audit.buildablePolygon) candidates.push(pt);
      }
      if (polyPts.length >= 3) candidates.push(polyPts[0]);
      for (const [cx, cy] of candidates) {
        const d = Math.hypot(rawX - cx, rawY - cy);
        if (d < bestDist) { bestDist = d; x = cx; y = cy; kind = 'endpoint'; }
      }
      if (kind === 'none') {
        const step = viewRef.current.ppm > 45 ? 0.1 : viewRef.current.ppm > 10 ? 0.25 : 1;
        x = Math.round(rawX / step) * step;
        y = Math.round(rawY / step) * step;
        kind = 'grid';
      }
    }
    const anchor = draftStart ?? (polyPts.length ? polyPts[polyPts.length - 1] : null);
    if (anchor && (ortho || shiftKey) && kind !== 'endpoint') {
      const dx = x - anchor[0]; const dy = y - anchor[1];
      const len = Math.hypot(dx, dy);
      if (len > 0.05) {
        const snapAng = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4);
        x = +(anchor[0] + Math.cos(snapAng) * len).toFixed(2);
        y = +(anchor[1] + Math.sin(snapAng) * len).toFixed(2);
      }
    }
    return [+x.toFixed(2), +y.toFixed(2), kind];
  }, [snapEnabled, floorWalls, project.beams, project.lines, project.parcel.active, project.parcel.polygon, audit.buildablePolygon, activeFloor, polyPts, draftStart, ortho]);

  const findNearestWall = useCallback((wx: number, wy: number, maxDistM: number) => {
    let best: { wall: BimWall; t: number; cx: number; cy: number; dist: number } | null = null;
    for (const wall of floorWalls) {
      const hit = distToSegment(wx, wy, wall.x1, wall.y1, wall.x2, wall.y2);
      if (hit.dist <= maxDistM && (!best || hit.dist < best.dist)) best = { wall, ...hit };
    }
    return best;
  }, [floorWalls]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    cursorScreenRef.current = [sx, sy];

    if (panStateRef.current.active) {
      const { sx: s0, sy: s1, ox0, oy0 } = panStateRef.current;
      const dx = sx - s0;
      const dy = sy - s1;
      if (Math.hypot(dx, dy) > 3) panStateRef.current.moved = true;
      const ppm = viewRef.current.ppm;
      viewRef.current.ox = ox0 - dx / ppm;
      viewRef.current.oy = oy0 - dy / ppm;
      scheduleDraw();
      updateTrackerDom();
      return;
    }

    const [rawX, rawY] = screenToWorld(sx, sy);

    // Light hover inspection for IFC neighboring buildings
    hoveredIfcRef.current = null;
    if (ifcMode && showNeighbors && project.parcel.active) {
      for (const nb of project.parcel.neighbors) {
        if (nb.polygon && nb.polygon.length >= 3 && pointInPolygon(rawX, rawY, nb.polygon)) {
          hoveredIfcRef.current = { label: nb.label, floors: nb.floors, heightM: nb.heightM };
          break;
        }
      }
    }

    if (tool === 'door' || tool === 'window') {
      const hit = findNearestWall(rawX, rawY, 0.9);
      if (hit) {
        wallHoverRef.current = { wall: hit.wall, t: Math.max(0.08, Math.min(0.92, hit.t)), cx: hit.cx, cy: hit.cy };
        cursorWorldRef.current = [hit.cx, hit.cy];
        snappedKindRef.current = 'wall';
      } else {
        wallHoverRef.current = null;
        cursorWorldRef.current = [+rawX.toFixed(2), +rawY.toFixed(2)];
        snappedKindRef.current = 'none';
      }
      scheduleDraw();
      updateTrackerDom();
      return;
    }

    const [wx, wy, kind] = applySnap(rawX, rawY, e.shiftKey);
    cursorWorldRef.current = [wx, wy];
    snappedKindRef.current = kind;
    scheduleDraw();
    updateTrackerDom();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;

    // Middle click, Right click, Space+Drag, or dedicated Hand/Pan tool -> Pan smoothly!
    if (e.button === 1 || e.button === 2 || spaceHeldRef.current || tool === 'pan') {
      if (e.button === 2 && (draftStart || polyPts.length > 0)) {
        setDraftStart(null);
        setPolyPts([]);
        return;
      }
      panStateRef.current = { active: true, sx, sy, ox0: viewRef.current.ox, oy0: viewRef.current.oy, moved: false };
      setIsPanningUi(true);
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }

    const [rawX, rawY] = screenToWorld(sx, sy);
    const [wx, wy] = applySnap(rawX, rawY, e.shiftKey);

    if (tool === 'select') {
      const hitTol = 12 / viewRef.current.ppm;
      for (const op of project.openings) {
        if (op.floor !== activeFloor) continue;
        const w = floorWalls.find((wl) => wl.id === op.wallId);
        if (!w) continue;
        if (Math.hypot(rawX - (w.x1 + (w.x2 - w.x1) * op.offsetT), rawY - (w.y1 + (w.y2 - w.y1) * op.offsetT)) <= Math.max(op.widthM * 0.6, hitTol)) {
          onSelect({ kind: 'opening', id: op.id }); return;
        }
      }
      for (const col of project.columns) {
        if (col.floor === activeFloor && Math.hypot(rawX - col.x, rawY - col.y) <= Math.max(0.35, hitTol)) {
          onSelect({ kind: 'column', id: col.id }); return;
        }
      }
      const wh = findNearestWall(rawX, rawY, Math.max(0.28, hitTol));
      if (wh) { onSelect({ kind: 'wall', id: wh.wall.id }); return; }
      for (const b of project.beams) {
        if (b.floor === activeFloor && distToSegment(rawX, rawY, b.x1, b.y1, b.x2, b.y2).dist <= Math.max(0.25, hitTol)) {
          onSelect({ kind: 'beam', id: b.id }); return;
        }
      }
      for (const dm of project.dimensions) {
        if (dm.floor === activeFloor && distToSegment(rawX, rawY, dm.x1, dm.y1, dm.x2, dm.y2).dist <= Math.max(0.45, hitTol)) {
          onSelect({ kind: 'dimension', id: dm.id }); return;
        }
      }
      for (const ln of project.lines) {
        if (ln.floor === activeFloor && distToSegment(rawX, rawY, ln.x1, ln.y1, ln.x2, ln.y2).dist <= Math.max(0.22, hitTol)) {
          onSelect({ kind: 'line', id: ln.id }); return;
        }
      }
      for (const z of project.zones) {
        if (z.floor === activeFloor && pointInPolygon(rawX, rawY, z.points)) { onSelect({ kind: 'zone', id: z.id }); return; }
      }
      for (const sl of project.slabs) {
        if (sl.floor === activeFloor && pointInPolygon(rawX, rawY, sl.points)) { onSelect({ kind: 'slab', id: sl.id }); return; }
      }
      // Empty space left-drag in Select mode seamlessly pans the canvas!
      onSelect(null);
      panStateRef.current = { active: true, sx, sy, ox0: viewRef.current.ox, oy0: viewRef.current.oy, moved: false };
      setIsPanningUi(true);
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }

    if (tool === 'column') {
      const id = uid('col');
      onCommitProject((prev) => ({ ...prev, columns: [...prev.columns, { id, floor: activeFloor, x: wx, y: wy, sectionId: defaults.columnSectionId }] }));
      onSelect({ kind: 'column', id });
      return;
    }

    if (tool === 'door' || tool === 'window') {
      const hit = findNearestWall(rawX, rawY, 0.9);
      if (!hit) return;
      const id = uid('op');
      const newOp: BimOpening = {
        id, floor: activeFloor, wallId: hit.wall.id, kind: tool,
        offsetT: Math.max(0.08, Math.min(0.92, +hit.t.toFixed(3))),
        widthM: tool === 'door' ? defaults.doorWidthM : defaults.windowWidthM,
        heightM: tool === 'door' ? 2.1 : 1.35,
        sillM: tool === 'door' ? 0 : 0.95,
        swingSign: 1,
        isAccessDoor: tool === 'door' ? defaults.doorIsAccess : undefined,
      };
      onCommitProject((prev) => ({ ...prev, openings: [...prev.openings, newOp] }));
      onSelect({ kind: 'opening', id });
      return;
    }

    // Archicad Drag (Ctrl+D) & Rotate (Ctrl+E) interactive 2-click commands on selected element!
    if ((tool === 'drag' || tool === 'rotate') && selected) {
      if (!draftStart) {
        setDraftStart([wx, wy]);
      } else {
        const [x0, y0] = draftStart;
        setDraftStart(null);
        if (tool === 'drag') {
          const dx = wx - x0;
          const dy = wy - y0;
          if (Math.hypot(dx, dy) > 0.01) {
            onCommitProject((prev) => ({
              ...prev,
              walls: selected.kind === 'wall' ? prev.walls.map((w) => w.id === selected.id ? { ...w, x1: +(w.x1 + dx).toFixed(2), y1: +(w.y1 + dy).toFixed(2), x2: +(w.x2 + dx).toFixed(2), y2: +(w.y2 + dy).toFixed(2) } : w) : prev.walls,
              columns: selected.kind === 'column' ? prev.columns.map((c) => c.id === selected.id ? { ...c, x: +(c.x + dx).toFixed(2), y: +(c.y + dy).toFixed(2) } : c) : prev.columns,
              beams: selected.kind === 'beam' ? prev.beams.map((b) => b.id === selected.id ? { ...b, x1: +(b.x1 + dx).toFixed(2), y1: +(b.y1 + dy).toFixed(2), x2: +(b.x2 + dx).toFixed(2), y2: +(b.y2 + dy).toFixed(2) } : b) : prev.beams,
              lines: selected.kind === 'line' ? prev.lines.map((l) => l.id === selected.id ? { ...l, x1: +(l.x1 + dx).toFixed(2), y1: +(l.y1 + dy).toFixed(2), x2: +(l.x2 + dx).toFixed(2), y2: +(l.y2 + dy).toFixed(2) } : l) : prev.lines,
              slabs: selected.kind === 'slab' ? prev.slabs.map((s) => s.id === selected.id ? { ...s, points: s.points.map(([px, py]) => [+(px + dx).toFixed(2), +(py + dy).toFixed(2)] as [number, number]) } : s) : prev.slabs,
              zones: selected.kind === 'zone' ? prev.zones.map((z) => z.id === selected.id ? { ...z, points: z.points.map(([px, py]) => [+(px + dx).toFixed(2), +(py + dy).toFixed(2)] as [number, number]) } : z) : prev.zones,
            }));
          }
        } else {
          const ang = Math.atan2(wy - y0, wx - x0);
          const rotPt = (px: number, py: number): [number, number] => {
            const rx = px - x0; const ry = py - y0;
            return [+(x0 + rx * Math.cos(ang) - ry * Math.sin(ang)).toFixed(2), +(y0 + rx * Math.sin(ang) + ry * Math.cos(ang)).toFixed(2)];
          };
          onCommitProject((prev) => ({
            ...prev,
            walls: selected.kind === 'wall' ? prev.walls.map((w) => {
              if (w.id !== selected.id) return w;
              const p1 = rotPt(w.x1, w.y1); const p2 = rotPt(w.x2, w.y2);
              return { ...w, x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1] };
            }) : prev.walls,
            beams: selected.kind === 'beam' ? prev.beams.map((b) => {
              if (b.id !== selected.id) return b;
              const p1 = rotPt(b.x1, b.y1); const p2 = rotPt(b.x2, b.y2);
              return { ...b, x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1] };
            }) : prev.beams,
            slabs: selected.kind === 'slab' ? prev.slabs.map((s) => s.id === selected.id ? { ...s, points: s.points.map(([px, py]) => rotPt(px, py)) } : s) : prev.slabs,
            zones: selected.kind === 'zone' ? prev.zones.map((z) => z.id === selected.id ? { ...z, points: z.points.map(([px, py]) => rotPt(px, py)) } : z) : prev.zones,
          }));
        }
      }
      return;
    }

    if (tool === 'wall' || tool === 'beam' || tool === 'line' || tool === 'dimension') {
      if (!draftStart) setDraftStart([wx, wy]);
      else {
        if (Math.hypot(wx - draftStart[0], wy - draftStart[1]) < 0.15) { setDraftStart(null); return; }
        const [x1, y1] = draftStart;
        if (tool === 'wall') {
          const id = uid('w');
          onCommitProject((prev) => ({
            ...prev,
            walls: [...prev.walls, { id, floor: activeFloor, x1, y1, x2: wx, y2: wy, compositeId: defaults.wallCompositeId, heightM: floorObj.heightM }],
          }));
          setDraftStart([wx, wy]);
        } else if (tool === 'beam') {
          onCommitProject((prev) => ({ ...prev, beams: [...prev.beams, { id: uid('bm'), floor: activeFloor, x1, y1, x2: wx, y2: wy, sectionId: defaults.beamSectionId }] }));
          setDraftStart(null);
        } else if (tool === 'line') {
          onCommitProject((prev) => ({ ...prev, lines: [...prev.lines, { id: uid('ln'), floor: activeFloor, x1, y1, x2: wx, y2: wy }] }));
          setDraftStart(null);
        } else {
          onCommitProject((prev) => ({ ...prev, dimensions: [...prev.dimensions, { id: uid('dim'), floor: activeFloor, x1, y1, x2: wx, y2: wy, offsetM: 0.9 }] }));
          setDraftStart(null);
        }
      }
      return;
    }

    if (tool === 'slab' || tool === 'roof' || tool === 'zone') {
      if (polyPts.length >= 3 && Math.hypot(wx - polyPts[0][0], wy - polyPts[0][1]) < Math.max(0.45, 14 / viewRef.current.ppm)) {
        const closed = [...polyPts];
        setPolyPts([]);
        if (tool === 'zone') {
          const id = uid('zn');
          const spec = DC09_ZONE_MIN_AREA[defaults.zoneUsage];
          onCommitProject((prev) => ({ ...prev, zones: [...prev.zones, { id, floor: activeFloor, name: spec.label, usage: defaults.zoneUsage, points: closed }] }));
          onSelect({ kind: 'zone', id });
        } else {
          const id = uid('sl');
          onCommitProject((prev) => ({
            ...prev,
            slabs: [...prev.slabs, { id, floor: activeFloor, kind: tool, compositeId: tool === 'roof' ? defaults.roofCompositeId : defaults.slabCompositeId, points: closed }],
          }));
          onSelect({ kind: 'slab', id });
        }
      } else {
        setPolyPts((prev) => [...prev, [wx, wy]]);
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (panStateRef.current.active) {
      panStateRef.current.active = false;
      setIsPanningUi(false);
      try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
    }
  };

  const handleDoubleClick = () => {
    if ((tool === 'slab' || tool === 'roof' || tool === 'zone') && polyPts.length >= 3) {
      const closed = [...polyPts];
      setPolyPts([]);
      if (tool === 'zone') {
        const spec = DC09_ZONE_MIN_AREA[defaults.zoneUsage];
        onCommitProject((prev) => ({ ...prev, zones: [...prev.zones, { id: uid('zn'), floor: activeFloor, name: spec.label, usage: defaults.zoneUsage, points: closed }] }));
      } else {
        onCommitProject((prev) => ({
          ...prev,
          slabs: [...prev.slabs, { id: uid('sl'), floor: activeFloor, kind: tool, compositeId: tool === 'roof' ? defaults.roofCompositeId : defaults.slabCompositeId, points: closed }],
        }));
      }
    }
  };

  const wheelFnRef = useRef<(e: WheelEvent) => void>(() => {});
  wheelFnRef.current = (e: WheelEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const before = screenToWorld(sx, sy);
    const factor = e.deltaY < 0 ? 1.16 : 1 / 1.16;
    const nextPpm = Math.max(0.015, Math.min(2400, viewRef.current.ppm * factor));
    viewRef.current.ppm = nextPpm;
    const after = screenToWorld(sx, sy);
    viewRef.current.ox += before[0] - after[0];
    viewRef.current.oy += before[1] - after[1];
    onZoomChange?.(nextPpm);
    scheduleDraw();
    updateTrackerDom();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const listener = (e: WheelEvent) => wheelFnRef.current(e);
    canvas.addEventListener('wheel', listener, { passive: false });
    return () => canvas.removeEventListener('wheel', listener);
  }, []);

  const cursorStyle = isPanningUi || tool === 'pan' ? 'grabbing' : tool === 'select' ? 'grab' : 'crosshair';

  return (
    <div className="hq-al-2d-wrap">
      <canvas
        ref={canvasRef}
        className="hq-al-2d-canvas"
        style={{ cursor: cursorStyle, touchAction: 'none' }}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => {
          cursorScreenRef.current = null;
          updateTrackerDom();
        }}
        onDoubleClick={handleDoubleClick}
        onContextMenu={(e) => e.preventDefault()}
      />
      <div
        ref={trackerRef}
        className="hq-al-cursor-tracker"
        style={{ left: 0, top: 0, opacity: 0, pointerEvents: 'none', willChange: 'transform' }}
      />
    </div>
  );
});
AlarifePlanCanvas.displayName = 'AlarifePlanCanvas';
