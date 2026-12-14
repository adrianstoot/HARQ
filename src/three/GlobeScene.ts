import * as maplibregl from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Language, ThemeMode, WorkItem } from '@/types/harq';
import {
  buildAncientWondersGhostGeoJSON,
  GhostOverlayMode,
  VANISHED_WONDER_IDS,
} from '@/data/ancientFootprints';

maplibregl.setWorkerUrl(maplibreWorkerUrl);

export type GlobeZoomTier = 'global' | 'country' | 'city';
export type GlobeBasemapStyle = 'hybrid' | 'satellite' | 'canvas';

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

export interface GlobeSceneOptions {
  theme: ThemeMode;
  lang: Language;
  works: WorkItem[];
  basemap?: GlobeBasemapStyle;
  onSelectWork: (work: WorkItem) => void;
  onTierChange?: (tier: GlobeZoomTier, zoom: number) => void;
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

function buildMapStyle(basemap: GlobeBasemapStyle, theme: ThemeMode): maplibregl.StyleSpecification {
  const dark = theme === 'dark';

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
        dark
          ? 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}'
          : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      maxzoom: 16,
      attribution: 'Basemap © Esri',
    },
    'esri-canvas-ref': {
      type: 'raster',
      tiles: [
        dark
          ? 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}'
          : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      maxzoom: 16,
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
    layers.push(
      { id: 'esri-canvas-layer', type: 'raster', source: 'esri-canvas' },
      { id: 'esri-canvas-ref-layer', type: 'raster', source: 'esri-canvas-ref', paint: { 'raster-opacity': 0.9 } },
    );
  } else {
    layers.push({
      id: 'esri-imagery-layer',
      type: 'raster',
      source: 'esri-imagery',
      paint: {
        'raster-saturation': basemap === 'hybrid' ? -0.1 : -0.05,
        'raster-contrast': 0.06,
      },
    });
    if (basemap === 'hybrid') {
      layers.push({
        id: 'esri-labels-layer',
        type: 'raster',
        source: 'esri-labels',
        paint: { 'raster-opacity': 0.85 },
      });
    }
  }

  return {
    version: 8,
    projection: { type: 'globe' },
    sky: {
      'sky-color': dark ? '#0b101b' : '#c7d5e8',
      'horizon-color': dark ? '#263244' : '#e8eff7',
      'fog-color': dark ? '#080b12' : '#dce5f0',
      'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 5, 0.85, 8, 0],
    } as unknown as maplibregl.SkySpecification,
    sources,
    layers,
  };
}

export class GlobeScene {
  private container: HTMLElement;
  private map: maplibregl.Map;
  private markers: maplibregl.Marker[] = [];

  private works: WorkItem[] = [];
  private theme: ThemeMode;
  private lang: Language;
  private basemap: GlobeBasemapStyle;
  private ghostMode: GhostOverlayMode = '3d';
  private selectedWorkId: string | null = null;
  private opts: GlobeSceneOptions;

  private currentTier: GlobeZoomTier = 'global';
  private disposed = false;

  constructor(container: HTMLElement, opts: GlobeSceneOptions) {
    this.container = container;
    this.opts = opts;
    this.theme = opts.theme;
    this.lang = opts.lang;
    this.works = opts.works;
    this.basemap = opts.basemap ?? 'hybrid';

    this.map = new maplibregl.Map({
      container,
      style: buildMapStyle(this.basemap, this.theme),
      center: [12.0, 39.0],
      zoom: 2.35,
      minZoom: 1.35,
      maxZoom: 18.8,
      pitch: 0,
      bearing: 0,
      attributionControl: false,
    });

    this.map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-left');

    this.map.on('style.load', () => {
      if (this.disposed) return;
      try {
        this.map.setProjection({ type: 'globe' });
      } catch {
        // Projection already set via style spec
      }
      this.installAncientGhostLayers();
      this.rebuildMarkers(true);
    });

    this.map.on('zoom', () => {
      if (this.disposed) return;
      const z = this.map.getZoom();
      const nextTier = this.getTierForZoom(z);
      if (nextTier !== this.currentTier) {
        this.rebuildMarkers(true);
      }
    });

    this.map.on('load', () => {
      if (this.disposed) return;
      this.installAncientGhostLayers();
      this.rebuildMarkers(true);
    });
  }

  /**
   * Projects exact-scale, non-destructive 3D/2D translucent ghost silhouettes of the
   * 6 vanished Ancient Wonders directly onto live ESRI imagery without altering the base map.
   */
  private installAncientGhostLayers() {
    if (this.disposed) return;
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
    if (this.disposed) return;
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

  /**
   * 3-Tier Progressive Semantic Clustering on the 3D ESRI Satellite Globe:
   * - global  (zoom < 4.5):   1 clean count badge per country, splitting regions >10.5 deg apart in huge countries (USA, Brazil, China, Russia)
   * - country (4.5..10.2):    expands into cities/metro hubs (<= 0.7 deg); single-work cities show their Green/Red pin immediately
   * - city    (zoom >= 10.2): unpacks every individual monument onto its exact real satellite rooftop GPS coordinates!
   */
  private computeClusters(tier: GlobeZoomTier): GlobeClusterNode[] {
    const nodes: GlobeClusterNode[] = [];
    // When viewing a focused Wonders filter (<= 16 works, all Wonders), unpack every Wonder individually across Earth!
    const unpackWondersDirectly =
      this.works.length > 0 && this.works.length <= 16 && this.works.every((w) => Boolean(w.wonderKind));

    if (tier === 'global' && !unpackWondersDirectly) {
      const byCountry = new Map<string, WorkItem[]>();
      for (const w of this.works) {
        // Group Vatican City into Italy at global scale so Rome has one clean country counter; separates automatically on zoom
        const ccKey = w.countryCode === 'VA' ? 'IT' : w.countryCode;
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
              label: subGroups.length > 1 ? w.city[this.lang] : w.country[this.lang],
              sublabel: w.title[this.lang],
              works: group,
              readyCount: ready,
              pendingCount: pending,
              work: w,
            });
          } else {
            const regionLabel =
              subGroups.length > 1
                ? `${group[0].country[this.lang]} · ${group[0].city[this.lang]}`
                : group[0].country[this.lang];
            nodes.push({
              key: `g-country-${cc}-${gIdx}`,
              kind: 'country',
              lat: avgLat,
              lng: avgLng,
              label: regionLabel,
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
        const metroGroups: WorkItem[][] = [];
        for (const item of items) {
          let placed = false;
          for (const g of metroGroups) {
            if (angularDeg(g[0].lat, g[0].lng, item.lat, item.lng) <= 0.72) {
              g.push(item);
              placed = true;
              break;
            }
          }
          if (!placed) metroGroups.push([item]);
        }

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
              label: w.city[this.lang],
              sublabel: w.title[this.lang],
              works: group,
              readyCount: ready,
              pendingCount: pending,
              work: w,
            });
          } else {
            const major =
              group.find((x) =>
                ['Roma', 'París', 'Atenas', 'Florencia', 'Chicago', 'Nueva York', 'Tokio', 'Madrid', 'Berlín', 'Moscú', 'Brasilia'].includes(
                  x.city.es,
                ),
              ) ?? group[0];
            nodes.push({
              key: `c-city-${cc}-${mIdx}`,
              kind: 'city',
              lat: avgLat,
              lng: avgLng,
              label: major.city[this.lang],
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
          label: w.title[this.lang],
          sublabel: w.city[this.lang],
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
  }

  private rebuildMarkers(force = false) {
    if (this.disposed) return;
    const zoom = this.map.getZoom();
    const nextTier = this.getTierForZoom(zoom);
    if (!force && nextTier === this.currentTier) return;
    this.currentTier = nextTier;
    this.opts.onTierChange?.(nextTier, zoom);

    this.clearMarkers();
    const nodes = this.computeClusters(nextTier);
    const dark = this.theme === 'dark';

    for (const node of nodes) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.style.cursor = 'pointer';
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
          // Champagne Gold metallic star emblem; if also 3D 360° Studio (Colosseum), emerald green core inside golden halo!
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
          // Platinum-Amethyst dashed orbital halo + hollow diamond -> vanished/archaeological ancient wonder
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

        const pillBorder = isSel
          ? dotColor
          : isModernWonder
            ? 'rgba(212,175,55,0.55)'
            : isAncientOnly
              ? 'rgba(196,181,253,0.52)'
              : dark
                ? 'rgba(255,255,255,0.22)'
                : 'rgba(0,0,0,0.16)';

        btn.title = node.sublabel ? `${node.label} — ${node.sublabel}` : node.label;
        btn.innerHTML = `
          <span style="position:relative;display:inline-flex;align-items:center;gap:6px;">
            ${markerSymbolHtml}
            <span style="
              padding:3px 9px;
              border-radius:9999px;
              font-size:10.5px;
              font-weight:600;
              letter-spacing:0.01em;
              white-space:nowrap;
              backdrop-filter:blur(10px);
              background:${isSel ? '#ffffff' : (dark ? 'rgba(8,9,13,0.9)' : 'rgba(255,255,255,0.95)')};
              color:${isSel ? '#09090b' : (isModernWonder && dark ? '#F3DC8B' : (isAncientOnly && dark ? '#E9D5FF' : (dark ? '#f4f4f5' : '#09090b')))};
              border:1px ${isAncientOnly && !isSel ? 'dashed' : 'solid'} ${pillBorder};
              box-shadow:0 4px 16px rgba(0,0,0,0.45);
              ${isGlobalPin ? `position:absolute;left:${size + 7}px;top:50%;transform:translateY(-50%);pointer-events:none;transition:opacity 150ms ease;z-index:30;` : ''}
            " class="${isGlobalPin ? 'opacity-0 group-hover:opacity-100' : ''}">${shortLabel}</span>
          </span>
        `;
        btn.onclick = (ev) => {
          ev.stopPropagation();
          this.selectedWorkId = node.work!.id;
          const isVanished = VANISHED_WONDER_IDS.has(node.work!.id);
          // Swoop smoothly onto the real satellite rooftop (with steeper cinematic pitch for vanished Ancient Wonder 3D ghost shadows!)
          this.flyTo(
            node.work!.lat,
            node.work!.lng,
            Math.max(this.map.getZoom(), isVanished ? 16.6 : 16.4),
            isVanished ? (this.ghostMode === '2d' ? 0 : 56) : 48,
            isVanished ? -22 : -14,
          );
          this.rebuildMarkers(true);
          this.opts.onSelectWork(node.work!);
        };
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
        btn.title = `${node.label} · ${count} ${this.lang === 'es' ? 'obras' : 'works'}`;
        btn.innerHTML = `
          <span style="position:relative;display:inline-flex;align-items:center;gap:6px;">
            <span style="
              position:relative;
              padding:2.5px;
              border-radius:9999px;
              background:${ringBg};
              box-shadow:0 4px 18px rgba(0,0,0,0.65);
              display:inline-flex;
              align-items:center;
              justify-content:center;
              transition:transform 180ms ease;
            " class="group-hover:scale-110">
              ${wonderPip}
              <span style="
                min-width:${isGlobalCluster ? 26 : 24}px;
                height:${isGlobalCluster ? 26 : 24}px;
                padding:0 6px;
                border-radius:9999px;
                background:#090a0e;
                color:#ffffff;
                font-size:11px;
                font-weight:700;
                font-family:ui-monospace,SFMono-Regular,Menlo,monospace;
                display:inline-flex;
                align-items:center;
                justify-content:center;
              ">${count}</span>
            </span>
            <span style="
              padding:3px 9px;
              border-radius:9999px;
              font-size:10.5px;
              font-weight:600;
              letter-spacing:0.02em;
              white-space:nowrap;
              backdrop-filter:blur(10px);
              background:${dark ? 'rgba(8,9,13,0.92)' : 'rgba(255,255,255,0.96)'};
              color:${dark ? '#ffffff' : '#09090b'};
              border:1px solid ${dark ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.16)'};
              box-shadow:0 4px 16px rgba(0,0,0,0.45);
              ${isGlobalCluster ? 'position:absolute;left:36px;top:50%;transform:translateY(-50%);pointer-events:none;transition:opacity 150ms ease;' : ''}
            " class="${isGlobalCluster ? 'opacity-0 group-hover:opacity-100' : ''}">${node.label}</span>
          </span>
        `;
        btn.onclick = (ev) => {
          ev.stopPropagation();
          if (node.kind === 'country') {
            this.flyTo(node.lat, node.lng, 5.75, 10, 0);
          } else {
            this.flyTo(node.lat, node.lng, 13.2, 36, -8);
          }
        };
      }

      const isSelectedWorkNode = node.kind === 'work' && Boolean(node.work) && this.selectedWorkId === node.work!.id;
      const isCompactCenter = nextTier === 'global' && !isSelectedWorkNode;
      const pinOffset = node.kind === 'work' ? (node.work?.wonderKind ? -11 : -7) : -15;
      const marker = new maplibregl.Marker({
        element: btn,
        anchor: isCompactCenter ? 'center' : 'left',
        offset: isCompactCenter ? [0, 0] : [pinOffset, 0],
      })
        .setLngLat([node.lng, node.lat])
        .addTo(this.map);
      this.markers.push(marker);
    }
  }

  // ───────────────────────────── PUBLIC API ─────────────────────────────

  public setWorks(works: WorkItem[]) {
    this.works = works;
    this.rebuildMarkers(true);
  }

  public setBasemap(style: GlobeBasemapStyle) {
    if (this.basemap === style) return;
    this.basemap = style;
    this.map.setStyle(buildMapStyle(this.basemap, this.theme));
  }

  public setGhostMode(mode: GhostOverlayMode) {
    if (this.ghostMode === mode) return;
    this.ghostMode = mode;
    this.applyGhostVisibility();
    // Smoothly adjust camera pitch when switching 3D silhouette vs 2D planimetric footprint over a vanished wonder
    if (this.selectedWorkId && VANISHED_WONDER_IDS.has(this.selectedWorkId)) {
      this.map.easeTo({
        pitch: mode === '2d' ? 0 : mode === '3d' ? 56 : 36,
        duration: 520,
      });
    }
  }

  public setTheme(theme: ThemeMode) {
    if (this.theme === theme) return;
    this.theme = theme;
    if (this.basemap === 'canvas') {
      this.map.setStyle(buildMapStyle(this.basemap, this.theme));
    } else {
      this.rebuildMarkers(true);
    }
  }

  public setLang(lang: Language) {
    if (this.lang === lang) return;
    this.lang = lang;
    this.rebuildMarkers(true);
  }

  public setSelectedWorkId(id: string | null) {
    this.selectedWorkId = id;
    this.rebuildMarkers(true);
  }

  public flyTo(lat: number, lng: number, zoom = 6.0, pitch = 0, bearing = 0) {
    this.map.flyTo({
      center: [lng, lat],
      zoom,
      pitch,
      bearing,
      duration: 1250,
      essential: true,
    });
  }

  public zoomBy(delta: number) {
    const z = this.map.getZoom();
    this.map.easeTo({ zoom: Math.max(1.35, Math.min(18.8, z + delta)), duration: 380 });
  }

  public togglePitch() {
    const p = this.map.getPitch();
    this.map.easeTo({ pitch: p > 20 ? 0 : 52, duration: 550 });
  }

  public resetGlobalView() {
    this.selectedWorkId = null;
    this.flyTo(39.0, 12.0, 2.35, 0, 0);
    this.rebuildMarkers(true);
  }

  public resize() {
    if (!this.disposed) this.map.resize();
  }

  public dispose() {
    this.disposed = true;
    this.clearMarkers();
    this.map.remove();
  }
}
