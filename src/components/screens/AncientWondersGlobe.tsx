import { AtlasInstruments } from '../spatial/AtlasInstruments';
import { pastVisits, visitById, pairFor } from '@/data/visits';
import { VisitStage } from '@/components/ui/VisitStage';
import { V5_ANCIENT_MODERN_PAIRS as pairs } from '@/data/v5Data';
import { AtlasAccess } from '@/components/ui/AtlasAccess';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';
import { ArrowLeft, ArrowRight, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Eye, RotateCcw, X } from 'lucide-react';
import type { FeatureCollection, MultiPolygon, Polygon } from 'geojson';
import type { AppSettings, ArchiveWork } from '@/types/harq';
import { WORKS } from '@/data/catalog';
import { buildAncientWondersGhostGeoJSON, VANISHED_WONDER_IDS } from '@/data/ancientFootprints';
import {
  ANCIENT_WONDER_EPOCHS,
  ANCIENT_WONDERS_OVERVIEW_CAMERA,
  ANCIENT_WONDERS_OVERVIEW_ROUTES,
  buildAncientCitiesGeoJSON,
  buildAncientGraticuleGeoJSON,
  buildAncientPolitiesGeoJSON,
  buildAncientRoutesGeoJSON,
  type AncientViewId,
  type AncientWonderEpoch,
  type ExactPolityGeoMap,
} from '@/data/ancientWondersAtlas';
import { isRtlLanguage, L, t } from '@/data/translations';
import { ambientAudio } from '@/utils/ambientAudio';
import { ancientBasemap } from './ancientPhysical';
import { AntiqueGlobeIcon } from '@/components/ui/AntiqueGlobeIcon';
import { RHODES_CENTRE, RHODES_STOPS } from '@/geo/rhodes';
import { epsg, toUTM } from '@/geo/coordinates';
import { focusRhodes, RhodesAtlas, RhodesCard } from './RhodesAtlas';
import './ancientWondersGlobe.css';

maplibregl.setWorkerUrl(maplibreWorkerUrl);

interface AncientWondersGlobeProps {
  settings: AppSettings;
  suspended: boolean;
  visitId?:string;
  rhodes?: 'city' | 'tour';
  onExit: () => void;
  onOpenRecord: (work: ArchiveWork) => void;
}

const ArmillaryBackdrop: React.FC = () => (
  <div className="awg-armillary" aria-hidden="true">
    <svg viewBox="0 0 800 800" fill="none" stroke="#d8b26e">
      {/* Outer graduated meridian circle */}
      <circle cx="400" cy="400" r="365" strokeWidth="1" strokeOpacity="0.45" />
      <circle cx="400" cy="400" r="348" strokeWidth="0.7" strokeOpacity="0.32" />
      {Array.from({ length: 72 }, (_, i) => {
        const major = i % 6 === 0;
        return (
          <line
            key={i}
            x1="400"
            y1={major ? 35 : 44}
            x2="400"
            y2={major ? 56 : 52}
            strokeWidth={major ? '1.1' : '0.6'}
            strokeOpacity={major ? '0.6' : '0.32'}
            transform={`rotate(${i * 5} 400 400)`}
          />
        );
      })}
      {/* Tilted ecliptic & equatorial brass ellipses */}
      <ellipse cx="400" cy="400" rx="392" ry="126" transform="rotate(-14 400 400)" strokeWidth="1.05" strokeOpacity="0.38" />
      <ellipse cx="400" cy="400" rx="392" ry="102" transform="rotate(14 400 400)" strokeWidth="0.85" strokeOpacity="0.28" strokeDasharray="6 6" />
      <line x1="20" y1="400" x2="780" y2="400" strokeWidth="0.7" strokeOpacity="0.25" />
      <line x1="400" y1="20" x2="400" y2="780" strokeWidth="0.7" strokeOpacity="0.25" />
      {/* Engraved cardinal compass markers */}
      <text x="400" y="25" textAnchor="middle" fill="#e6c47e" fontSize="13" fontFamily="Cinzel, Georgia, serif" letterSpacing="3">N</text>
      <text x="400" y="788" textAnchor="middle" fill="#e6c47e" fontSize="13" fontFamily="Cinzel, Georgia, serif" letterSpacing="3">S</text>
      <text x="784" y="405" textAnchor="middle" fill="#e6c47e" fontSize="13" fontFamily="Cinzel, Georgia, serif">E</text>
      <text x="14" y="405" textAnchor="middle" fill="#e6c47e" fontSize="13" fontFamily="Cinzel, Georgia, serif">O</text>
    </svg>
  </div>
);

function buildAntiqueStyle(local:boolean): maplibregl.StyleSpecification {
  return {
    version: 8,
    projection: { type: 'globe' },
    sky: {
      'sky-color': 'rgba(10, 7, 5, 0)',
      'horizon-color': '#cfa462',
      'fog-color': '#20160f',
      'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 5.2, 0.85, 8.2, 0],
    } as unknown as maplibregl.SkySpecification,
    ...ancientBasemap(import.meta.env.BASE_URL,local),
  };
}

export const AncientWondersGlobe: React.FC<AncientWondersGlobeProps> = ({
  settings,
  suspended,
  rhodes,
  visitId,
  onExit,
  onOpenRecord,
}) => {
  const { lang } = settings;
  const rtl = isRtlLanguage(lang);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const wonderMarkersRef = useRef<maplibregl.Marker[]>([]);
  const labelMarkersRef = useRef<maplibregl.Marker[]>([]);
  const exactGeoRef = useRef<ExactPolityGeoMap>(new Map());

  const [globe, setGlobe] = useState<maplibregl.Map | null>(null);
  const initialWonder = ANCIENT_WONDER_EPOCHS.find(w => w.id === visitId);
  const initialSite = pastVisits.find(c=>c.id === visitId);
  const [destination,setDestination]=useState(initialSite);
  const [visitId3D,setVisitId3D]=useState<string>();
  const [chosen,setChosen]=useState<string|undefined>(visitId==='guiza'?'giza-2560':pairs.find(p=>p.id===visitId)?.id);
  const [activeView, setActiveView] = useState<AncientViewId>(rhodes ? 'coloso-rodas' : initialWonder?.id ?? 'all');
  const [islandVisible, setIslandVisible] = useState(false);
  const [nearGiza,setNearGiza]=useState(false);
  const [gizaReady,setGizaReady]=useState(false);
  const localTerrain=!navigator.onLine || new URLSearchParams(location.search).has('local');
  const [nearRhodes, setNearRhodes] = useState(false);
  const [tour, setTour] = useState<number | null>(rhodes === 'tour' ? 3 : null);
  const isRhodes = activeView === 'coloso-rodas';
  const showCity = nearRhodes && (activeView === 'all' || isRhodes);
  const cityPopup = useRef<maplibregl.Popup | null>(null);
  const [ghostActive, setGhostActive] = useState(false);
  const [geoVersion, setGeoVersion] = useState(0);
  const [dossierOpen, setDossierOpen] = useState(rhodes === 'city' || !!initialWonder);
  const [ribbonOpen, setRibbonOpen] = useState(false);

  const activeEpoch: AncientWonderEpoch | null = useMemo(
    () => (activeView === 'all' ? null : ANCIENT_WONDER_EPOCHS.find((e) => e.id === activeView) ?? null),
    [activeView],
  );

  const activeWork: ArchiveWork | null = useMemo(
    () => (activeEpoch ? WORKS.find((w) => w.id === activeEpoch.id) ?? null : null),
    [activeEpoch],
  );

  const applyEpochToMap = (map: maplibregl.Map, viewId: AncientViewId, showGhost: boolean) => {
    const epoch = viewId === 'all' ? null : ANCIENT_WONDER_EPOCHS.find((e) => e.id === viewId) ?? null;

    // 1. Update Coastline-Exact Historical Empires GeoJSON source
    const polityData = buildAncientPolitiesGeoJSON(
      epoch ? epoch.id : null,
      epoch ? epoch.polities : [],
      exactGeoRef.current,
    );
    const pSrc = map.getSource('awg-polities') as maplibregl.GeoJSONSource | undefined;
    if (pSrc) pSrc.setData(polityData);

    // 2. Update Maritime & Trade Routes
    const routeData = buildAncientRoutesGeoJSON(epoch ? epoch.routes : ANCIENT_WONDERS_OVERVIEW_ROUTES);
    const rSrc = map.getSource('awg-routes') as maplibregl.GeoJSONSource | undefined;
    if (rSrc) rSrc.setData(routeData);

    // 3. Update Capital/City dots
    const cityData = buildAncientCitiesGeoJSON(epoch ? epoch.cities : []);
    const cSrc = map.getSource('awg-cities') as maplibregl.GeoJSONSource | undefined;
    if (cSrc) cSrc.setData(cityData);

    // 4. Toggle 3D Ghost Silhouette Footprint visibility
    const ghostVis = showGhost && epoch && VANISHED_WONDER_IDS.has(epoch.id) ? 'visible' : 'none';
    if (map.getLayer('awg-ghost-extrusion')) {
      map.setLayoutProperty('awg-ghost-extrusion', 'visibility', ghostVis);
    }

    // 5. Rebuild Empire & Capital Serif DOM Labels
    labelMarkersRef.current.forEach((m) => m.remove());
    labelMarkersRef.current = [];

    if (epoch) {
      for (const p of epoch.polities) {
        // Tiny island city-state Rhodes is already clearly labeled by the active Colossus medallion
        if (p.id === 'rhodes-280' || p.id === 'rhodes-247') continue;
        const el = document.createElement('div');
        el.className = `awg-polity-label${p.isWonderHost ? ' is-host' : ''}`;
        el.textContent = t(p.name, lang);
        labelMarkersRef.current.push(
          new maplibregl.Marker({ element: el, anchor: 'center' })
            .setLngLat([p.labelLng, p.labelLat])
            .addTo(map),
        );
      }
      for (const c of epoch.cities) {
        // The city medallion and the harbour use one anchor, never duplicate it.
        if (c.name.es === 'Rodas') continue;
        const el = document.createElement('button');
        el.type = 'button';
        el.className = `awg-city-label${c.isCapital ? ' is-capital' : ''}`;
        el.innerHTML = `<i></i><span>${t(c.name, lang)}</span>`;
        el.onclick = (event) => {
          event.stopPropagation();
          const grid = toUTM(c);
          const content = document.createElement('div');
          const title = document.createElement('strong');
          title.textContent = t(c.name, lang) + ' · ' + t(epoch.yearLabel, lang);
          const coords = document.createElement('small');
          coords.textContent = 'WGS 84 · ' + c.lat + '°, ' + c.lng + '°';
          const utm = document.createElement('small');
          if (grid) utm.textContent = epsg(grid) + ' · ' + Math.round(grid.east) + ' E · ' + Math.round(grid.north) + ' N';
          content.append(title, coords, utm);
          cityPopup.current?.remove();
          cityPopup.current = new maplibregl.Popup({className: 'awg-city-popup', offset: 10})
            .setLngLat(c).setDOMContent(content).addTo(map);
        };
        labelMarkersRef.current.push(
          new maplibregl.Marker({ element: el, anchor: 'left', offset: [5, 0] })
            .setLngLat([c.lng, c.lat])
            .addTo(map),
        );
      }
    }

    // Clean radial pixel offsets in "Todas (7)" overview so Aegean & Nile medallions never stack
    const overviewOffsets: Record<string, [number, number]> = {
      'estatua-zeus-olimpia': [-48, -14],
      'templo-artemisa': [-14, -52],
      'mausoleo-halicarnaso': [44, -14],
      'coloso-rodas': [26, 36],
      'faro-alejandria': [-40, -10],
      'piramide-guiza': [34, 28],
      'jardines-babilonia': [0, 0],
    };

    // 6. Rebuild all 7 Ancient Wonder Markers
    // In overview ("all"): show all 7 ornate medallions spaced cleanly.
    // In specific epoch view: show the grand active medallion + subtle clickable gold dots for the other 6
    // so empire borders & serif names stay 100% legible and unobstructed!
    wonderMarkersRef.current.forEach((m) => m.remove());
    wonderMarkersRef.current = [];

    for (const w of ANCIENT_WONDER_EPOCHS) {
      const isSelected = viewId === w.id;
      const isOverview = viewId === 'all';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.title = `${t(w.fullName, lang)} · ${t(w.yearLabel, lang)}`;
      btn.setAttribute('data-ancient-wonder', w.id);

      if (!isOverview && !isSelected) {
        btn.className = 'awg-marker-dot';
        btn.onclick = (ev) => {
          ev.stopPropagation();
          selectView(w.id);
        };
        wonderMarkersRef.current.push(
          new maplibregl.Marker({ element: btn, anchor: 'center' })
            .setLngLat([w.lng, w.lat])
            .addTo(map),
        );
        continue;
      }

      btn.className = `awg-marker${isSelected ? ' is-active' : ''}`;
      btn.innerHTML = `
        <span class="awg-medallion">
          <img src="${w.miniatureUrl}" alt="" draggable="false" />
        </span>
        <span class="awg-marker-label">
          <span>${t(w.shortName, lang)}</span>
          <em>${t(w.yearLabel, lang)}</em>
        </span>
      `;
      btn.onclick = (ev) => {
        ev.stopPropagation();
        selectView(w.id);
      };
      const offset: [number, number] = isOverview ? (overviewOffsets[w.id] ?? [0, 14]) : [0, 0];
      if (isOverview) btn.dataset.overviewOffset = offset.join(',');
      wonderMarkersRef.current.push(
        new maplibregl.Marker({ element: btn, anchor: isOverview ? 'bottom' : 'center', offset: map.getZoom() < 7 ? offset : [0,0] })
          .setLngLat([w.lng, w.lat])
          .addTo(map),
      );
    }
  };

  // Load real coastline-clipped historical empire polygons (NE 50m land + historical-basemaps)
  useEffect(() => {
    let alive = true;
    const url = `${import.meta.env.BASE_URL}assets/geo/ancient-wonders-polities.geojson`;
    fetch(url)
      .then((res) => (res.ok ? res.json() : null))
      .then((fc: FeatureCollection<Polygon | MultiPolygon> | null) => {
        if (!alive || !fc?.features) return;
        const map = new Map<string, Polygon | MultiPolygon>();
        for (const f of fc.features) {
          const wid = f.properties?.wonderId;
          const pid = f.properties?.polityId;
          if (wid && pid && f.geometry) {
            map.set(`${wid}:${pid}`, f.geometry);
          }
        }
        exactGeoRef.current = map;
        setGeoVersion((v) => v + 1);
      })
      .catch(() => {
        // Fallback to inline polygons if offline/unavailable
      });
    return () => {
      alive = false;
    };
  }, []);

  // Mount MapLibre Antique Globe once
  useEffect(() => {
    if (!containerRef.current) return;
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: buildAntiqueStyle(localTerrain),
      center: [ANCIENT_WONDERS_OVERVIEW_CAMERA.lng, ANCIENT_WONDERS_OVERVIEW_CAMERA.lat],
      zoom: ANCIENT_WONDERS_OVERVIEW_CAMERA.zoom,
      minZoom: 1.5,
      maxZoom: 19.1,
      pitch: ANCIENT_WONDERS_OVERVIEW_CAMERA.pitch,
      bearing: ANCIENT_WONDERS_OVERVIEW_CAMERA.bearing,
      attributionControl: false,
      canvasContextAttributes: { alpha: true, antialias: true },
    });
    mapRef.current = map;
    let close = false, inGiza = false;
    let island = false;
    let overviewOffset = true;
    map.on('move', () => {
      const useOffset = map.getZoom() < 7;
      if (overviewOffset !== useOffset) {
        overviewOffset = useOffset;
        for (const marker of wonderMarkersRef.current) {
          const offset = marker.getElement().dataset.overviewOffset;
          if (!offset) continue;
          const [x,y] = offset.split(',').map(Number);
          marker.setOffset(useOffset ? [x,y] : [0,0]);
        }
      }
      // Keep the landscape mounted across the edge of town and while the
      // visitor zooms back out. Pins and controls only appear at city scale.
      const bounds = map.getZoom() >= 12 ? map.getBounds() : null;
      const giza = !!bounds && map.getZoom()>=13.1 && bounds.intersects([[31.124,29.969],[31.141,29.982]]);
      if(giza!==inGiza){inGiza=giza;setNearGiza(giza)}
      const visible = !!bounds && bounds.intersects([
        [RHODES_CENTRE.lng - .024, RHODES_CENTRE.lat - .020],
        [RHODES_CENTRE.lng + .024, RHODES_CENTRE.lat + .020],
      ]);
      if (visible !== island) { island = visible; setIslandVisible(visible); }
      const near = !!bounds && map.getZoom() >= 13.35 && bounds.intersects([
        [RHODES_CENTRE.lng - .004, RHODES_CENTRE.lat - .0035],
        [RHODES_CENTRE.lng + .004, RHODES_CENTRE.lat + .0035],
      ]);
      if (near !== close) { close = near; setNearRhodes(near); }
      map.getContainer().classList.toggle('rh-detailed', map.getZoom() > 16.8);
    });

    map.on('style.load', () => {
      try {
        map.setProjection({ type: 'globe' });
      } catch {
        // already globe
      }

      // Gilded cartographic graticule
      map.addSource('awg-graticule', { type: 'geojson', data: buildAncientGraticuleGeoJSON() });
      map.addLayer({
        id: 'awg-graticule-grid',
        type: 'line',
        source: 'awg-graticule',
        filter: ['==', ['get', 'kind'], 'grid'],
        paint: {
          'line-color': '#e7c986',
          'line-width': 0.55,
          'line-opacity': ['interpolate', ['linear'], ['zoom'], 1.5, 0.22, 6, 0.08, 8, 0],
        },
      });
      map.addLayer({
        id: 'awg-graticule-axes',
        type: 'line',
        source: 'awg-graticule',
        filter: ['!=', ['get', 'kind'], 'grid'],
        paint: {
          'line-color': '#f1d697',
          'line-width': 0.9,
          'line-dasharray': [4, 4],
          'line-opacity': ['interpolate', ['linear'], ['zoom'], 1.5, 0.34, 6, 0.12, 8, 0],
        },
      });

      // Real fertile river valleys & Mediterranean coastal green strips (Nile, Tigris/Euphrates, Levant, Aegean)
      // rendered strictly over the arid desert relief and beneath semi-transparent historical empires.
      map.addSource('awg-fertile', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: [
            // Nile Valley & Delta
            {
              type: 'Feature',
              properties: { kind: 'river', label: 'Nilo' },
              geometry: {
                type: 'LineString',
                coordinates: [
                  [32.9, 24.08], [32.64, 25.7], [32.02, 26.6], [31.18, 27.18],
                  [30.75, 28.1], [31.22, 29.85], [31.25, 30.1],
                ],
              },
            },
            {
              type: 'Feature',
              properties: { kind: 'delta', label: 'Delta del Nilo' },
              geometry: {
                type: 'Polygon',
                coordinates: [[[31.22, 29.95], [29.92, 31.18], [30.65, 31.48], [31.65, 31.52], [32.5, 31.22], [31.22, 29.95]]],
              },
            },
            // Euphrates River fertile corridor
            {
              type: 'Feature',
              properties: { kind: 'river', label: 'Éufrates' },
              geometry: {
                type: 'LineString',
                coordinates: [
                  [38.0, 36.85], [39.02, 35.95], [40.15, 35.35], [41.0, 34.45],
                  [42.45, 34.02], [43.75, 33.3], [44.42, 32.54], [45.35, 31.3],
                  [46.25, 31.02], [47.43, 30.98], [48.55, 29.95],
                ],
              },
            },
            // Tigris River fertile corridor
            {
              type: 'Feature',
              properties: { kind: 'river', label: 'Tigris' },
              geometry: {
                type: 'LineString',
                coordinates: [
                  [40.25, 37.9], [42.08, 37.1], [43.13, 36.34], [43.35, 35.4],
                  [43.8, 34.25], [44.36, 33.31], [45.2, 32.5], [46.25, 31.85],
                  [47.43, 30.98],
                ],
              },
            },
            // Fertile Crescent Levant coast
            {
              type: 'Feature',
              properties: { kind: 'coast', label: 'Levante' },
              geometry: {
                type: 'Polygon',
                coordinates: [[[34.3, 31.4], [35.0, 33.0], [35.9, 34.8], [36.2, 36.6], [37.1, 36.8], [36.5, 34.6], [35.6, 32.6], [34.8, 31.3], [34.3, 31.4]]],
              },
            },
            // Mediterranean southern/Aegean green coasts
            {
              type: 'Feature',
              properties: { kind: 'coast', label: 'Egeo y Anatolia' },
              geometry: {
                type: 'Polygon',
                coordinates: [[[26.3, 39.8], [27.0, 38.2], [27.4, 37.0], [29.6, 36.5], [32.8, 36.3], [35.9, 36.8], [35.3, 37.5], [31.5, 37.1], [28.3, 37.6], [27.6, 39.4], [26.3, 39.8]]],
              },
            },
          ],
        },
      });
      map.addLayer({
        id: 'awg-fertile-fill',
        type: 'fill',
        source: 'awg-fertile',
        filter: ['!=', ['get', 'kind'], 'river'],
        paint: {
          'fill-color': ['case', ['==', ['get', 'kind'], 'delta'], '#4d7a42', '#5f7e4b'],
          'fill-opacity': ['interpolate', ['linear'], ['zoom'], 2, 0.34, 7, 0.24, 11, 0.14],
        },
      });
      map.addLayer({
        id: 'awg-fertile-rivers',
        type: 'line',
        source: 'awg-fertile',
        filter: ['==', ['get', 'kind'], 'river'],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': '#4e7c44',
          'line-width': ['interpolate', ['linear'], ['zoom'], 2, 5.5, 5, 11, 8, 16],
          'line-blur': 2.5,
          'line-opacity': ['interpolate', ['linear'], ['zoom'], 2, 0.42, 8, 0.28, 12, 0.08],
        },
      });
      map.addLayer({
        id: 'awg-fertile-water',
        type: 'line',
        source: 'awg-fertile',
        filter: ['==', ['get', 'kind'], 'river'],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': '#3e8499',
          'line-width': ['interpolate', ['linear'], ['zoom'], 2, 1.3, 5, 2.3, 8, 3.4],
          'line-opacity': ['interpolate', ['linear'], ['zoom'], 2, 0.68, 10, 0.32],
        },
      });

      // Historical Empire Polygons — semi-transparent with crisp clear border so deserts remain clearly visible
      map.addSource('awg-polities', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addLayer({
        id: 'awg-polities-fill',
        type: 'fill',
        source: 'awg-polities', maxzoom: 11,
        paint: {
          'fill-color': ['get', 'fill'],
          'fill-opacity': ['case', ['==', ['get', 'isHost'], 1], 0.22, 0.13],
        },
      });
      map.addLayer({
        id: 'awg-polities-casing',
        type: 'line',
        source: 'awg-polities', maxzoom: 11,
        paint: {
          'line-color': '#18110b',
          'line-width': ['interpolate', ['linear'], ['zoom'], 2, 1.0, 5, 1.7],
          'line-opacity': 0.38,
        },
      });
      map.addLayer({
        id: 'awg-polities-border',
        type: 'line',
        source: 'awg-polities', maxzoom: 11,
        paint: {
          'line-color': ['get', 'border'],
          'line-width': ['case', ['==', ['get', 'isHost'], 1], 2.1, 1.3],
          'line-opacity': 0.92,
        },
      });

      // Ancient Maritime & Trade Corridors
      map.addSource('awg-routes', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addLayer({
        id: 'awg-routes-sea',
        type: 'line',
        source: 'awg-routes',
        filter: ['==', ['get', 'kind'], 'sea'],
        paint: {
          'line-color': '#ffe7b3',
          'line-width': 1.9,
          'line-dasharray': [3, 3],
          'line-opacity': ['interpolate', ['linear'], ['zoom'], 10, 0.9, 14, 0],
        },
      });
      map.addLayer({
        id: 'awg-routes-land',
        type: 'line',
        source: 'awg-routes',
        filter: ['==', ['get', 'kind'], 'land'],
        paint: {
          'line-color': '#f0c472',
          'line-width': 1.7,
          'line-opacity': ['interpolate', ['linear'], ['zoom'], 10, 0.85, 14, 0],
        },
      });

      // Capital dots source
      map.addSource('awg-cities', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });

      // Existing 3D architectural ghost silhouettes of vanished Ancient Wonders
      map.addSource('awg-ghost', { type: 'geojson', data: buildAncientWondersGhostGeoJSON() });
      map.addLayer({
        id: 'awg-ghost-extrusion',
        type: 'fill-extrusion',
        source: 'awg-ghost',
        layout: { visibility: 'none' },
        paint: {
          'fill-extrusion-color': ['get', 'color'],
          'fill-extrusion-height': ['get', 'height'],
          'fill-extrusion-base': ['get', 'base'],
          'fill-extrusion-opacity': 0.72,
        },
      });

      setGlobe(map);
    });

    return () => {
      cityPopup.current?.remove();
      wonderMarkersRef.current.forEach((m) => m.remove());
      labelMarkersRef.current.forEach((m) => m.remove());
      wonderMarkersRef.current = [];
      labelMarkersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Data and language updates must not reset the visitor’s camera.
  useEffect(() => {
    if (globe) applyEpochToMap(globe, activeView, ghostActive);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeView, ghostActive, lang, geoVersion, globe]);

  useEffect(() => {
    const map = globe;
    if (!map) return;
    cityPopup.current?.remove();
    if (isRhodes) {
      focusRhodes(map, dossierOpen, settings.reduceMotion || rhodes === 'tour');
    } else if (ghostActive && activeEpoch) {
      map.flyTo({
        center: [activeEpoch.lng, activeEpoch.lat],
        zoom: 16.4,
        pitch: 56,
        bearing: -20,
        duration: 1400,
      });
    } else if (activeEpoch) {
      map.flyTo({
        center: [activeEpoch.camera.lng, activeEpoch.camera.lat],
        zoom: activeEpoch.camera.zoom,
        pitch: activeEpoch.camera.pitch,
        bearing: activeEpoch.camera.bearing,
        duration: 1200,
      });
    } else {
      map.flyTo({
        center: [ANCIENT_WONDERS_OVERVIEW_CAMERA.lng, ANCIENT_WONDERS_OVERVIEW_CAMERA.lat],
        zoom: ANCIENT_WONDERS_OVERVIEW_CAMERA.zoom,
        pitch: ANCIENT_WONDERS_OVERVIEW_CAMERA.pitch,
        bearing: ANCIENT_WONDERS_OVERVIEW_CAMERA.bearing,
        duration: 1100,
      });
    }
  }, [activeView, ghostActive, activeEpoch, globe]);

  useEffect(()=>{
    if (!globe) return;
    const pins: maplibregl.Marker[] = [];
    // The seven original medallions already cover Giza, Babylon and the lighthouse.
    for(const city of pastVisits.filter(c=>!['library','gardens'].includes(c.id))) {
      const pin=document.createElement('button');
      pin.type='button';
      pin.className='harq-historic-site';
      pin.dataset.visitPin=city.id;
      pin.title=lang==='es'?city.name.es:city.name.en;
      pin.setAttribute('aria-label',pin.title);
      pin.textContent='3D';
      pin.onclick=event=>{
        event.stopPropagation();
        setActiveView('all'); setDossierOpen(false); setRibbonOpen(false); setGhostActive(false);
        setChosen(undefined); setDestination(city);
      };
      pins.push(new maplibregl.Marker({element:pin}).setLngLat([city.lng,city.lat]).addTo(globe));
    }
    const visibility=()=>pins.forEach(pin=>{
      const el=pin.getElement();
      el.hidden=(globe.getZoom()<7 && el.dataset.visitPin==='alexandria') || globe.getZoom()<3;
    });
    globe.on('zoomend',visibility);visibility();
    return ()=>{globe.off('zoomend',visibility);pins.forEach(pin=>pin.remove())};
  },[globe,lang]);
  useEffect(()=>{
    if(!globe) return;
    const place=destination ?? pairs.find(p=>p.id===chosen);
    if(!place)return;
    const giza=place.id==='giza-2560';
    const mobile=globe.getCanvas().clientWidth<900;
    const zoom='streetZoom' in place ? place.streetZoom-1 : place.zoom;
    globe.flyTo({
      center:giza ? [31.1326,29.9762] : [place.lng,place.lat],
      zoom:giza ? (mobile ? 14.03 : 15) : localTerrain ? 5.65 : Math.min(zoom,13.4),
      offset:giza ? (mobile ? [0,-92] : [132,0]) : [0,0],
      bearing:giza ? -38 : 0,
      pitch:giza ? 53 : localTerrain ? 18 : place.pitch,
      duration:settings.reduceMotion?0:1150
    });
  },[globe,destination,chosen,activeView,localTerrain,settings.reduceMotion]);
  useEffect(()=>{
    if(!globe || !nearGiza || suspended)return;
    let active=true;
    import('./gizaPlateau').then(({gizaPlateau})=>{
      if (active) globe.addLayer(gizaPlateau(globe,ok=>{if(active)setGizaReady(ok)}));
    }).catch(()=>{if(active)setGizaReady(false)});
    return ()=>{
      active=false;
      setGizaReady(false);
      if (globe.getLayer('awg-giza')) globe.removeLayer('awg-giza');
    };
  },[globe,nearGiza,suspended]);
  const visitCity=visitById(visitId3D);
  const period = pairs.find(p=>p.id===chosen);
  const periodTitle = destination ? (lang==='es'?destination.name.es:destination.name.en) :
    period ? (lang==='es'?period.ancientTitle.es:period.ancientTitle.en) : undefined;


  const selectView = (view: AncientViewId) => {
    ambientAudio.playSubtleClick();
    setGhostActive(false);
    setDossierOpen(view!=='all'); setDestination(undefined); setChosen(undefined);
    setRibbonOpen(false);
    if (view === 'coloso-rodas' && isRhodes && mapRef.current) focusRhodes(mapRef.current, true, settings.reduceMotion);
    if (view === 'all' && activeView === 'all') {
      const {lat,lng,zoom,pitch,bearing} = ANCIENT_WONDERS_OVERVIEW_CAMERA;
      mapRef.current?.flyTo({center:[lng,lat],zoom,pitch,bearing,duration:settings.reduceMotion ? 0 : 1100});
    }
    setActiveView(view);
  };

  const visit = (vista: number | null) => {
    if (vista !== null) {
      setDossierOpen(false);
      const stop = RHODES_STOPS.find(s => s.vista === vista);
      if (stop && globe && !settings.reduceMotion) {
        globe.easeTo({ center: stop.point, zoom: 18.1, pitch: 60, duration: 720 });
      }
    }
    setTour(vista);
  };

  const showMap = () => {
    setDossierOpen(false);
    if (globe) focusRhodes(globe, false, settings.reduceMotion);
  };

  return (
    <div className={`awg-root${showCity ? ' is-rhodes' : ''}`} dir={rtl ? 'rtl' : 'ltr'} data-harq-ancient-globe data-giza={gizaReady || undefined}>
      <ArmillaryBackdrop />
      {gizaReady && <a className="awg-terrain-credit giza-source" href={import.meta.env.BASE_URL+'assets/v5/footprints/CREDITS.txt'} target="_blank" rel="noreferrer">Álvaro C. Chulvi · CC BY 4.0 · © OpenStreetMap</a>}
      <a className="awg-terrain-credit" href={import.meta.env.BASE_URL + 'assets/geo/terrain-credits.txt'}
        target="_blank" rel="noopener noreferrer">{localTerrain ? 'Natural Earth' : (lang === 'es' ? 'Relieve · Mapzen' : 'Terrain · Mapzen')}</a>
      <div ref={containerRef} className="awg-map" />
      {!suspended && !showCity && !dossierOpen && !destination &&
        <AtlasAccess key={chosen??activeView} lang={lang} globe={globe} initialPair={chosen}
          onChoose={id=>{setChosen(id);setActiveView('all');setGhostActive(false);}}/>}
      {destination && !suspended &&
        <aside className="visit-arrival" data-arrival={destination.id}>
          <div><small>{lang==='es'?destination.eraLabel.es:destination.eraLabel.en} · {destination.lat.toFixed(4)}° / {destination.lng.toFixed(4)}°</small>
            <strong>{lang==='es'?destination.name.es:destination.name.en}</strong></div>
          <button data-visit={destination.id} onClick={()=>setVisitId3D(destination.id)}>{lang==='es'?'Explorar':'Explore'} 3D ↗</button>
          {pairFor(destination.id)&&<button onClick={()=>{setChosen(pairFor(destination.id)?.id);setDestination(undefined)}}>{lang==='es'?'Comparar':'Compare'}</button>}
          <button aria-label="Close" onClick={()=>setDestination(undefined)}>×</button>
        </aside>}
      {visitCity && !suspended && <VisitStage city={visitCity} lang={lang} close={()=>setVisitId3D(undefined)}/>}


      {/* Top Floating Antique Header */}
      <div className="awg-topbar">
        <button type="button" className="awg-back-pill" onClick={onExit}>
          <ArrowLeft size={13} />
          <span>{L(lang, { es: 'Globo Actual', en: 'Modern Globe', fr: 'Globe Actuel', pt: 'Globo Atual', de: 'Heutiger Globus', ar: 'الكرة الحديثة', zh: '现代地球仪' })}</span>
        </button>

        <div className="awg-epoch-header">
          <span className="awg-epoch-kicker">
            {periodTitle ? (lang==='es'?'Atlas histórico':'Historical atlas') : showCity ? (lang === 'es' ? '280 a. C.  ·  Egeo' : '280 BC  ·  Aegean') : activeEpoch
              ? `${t(activeEpoch.yearLabel, lang)} · ${L(lang, { es: `MARAVILLA ${activeEpoch.order} DE 7`, en: `WONDER ${activeEpoch.order} OF 7`, fr: `MERVEILLE ${activeEpoch.order} / 7`, pt: `MARAVILHA ${activeEpoch.order} DE 7`, de: `WELTWUNDER ${activeEpoch.order} / 7`, ar: `العجيبة ${activeEpoch.order}`, zh: `古代奇迹 ${activeEpoch.order}/7` })}`
              : L(lang, { es: 'ORBIS ANTIQVVS · 2560 – 247 a.C.', en: 'ORBIS ANTIQVVS · 2560 – 247 BC', fr: 'ORBIS ANTIQVVS · 2560 – 247 av. J.-C.', pt: 'ORBIS ANTIQVVS · 2560 – 247 a.C.', de: 'ORBIS ANTIQVVS · 2560 – 247 v. Chr.', ar: 'العالم القديم · ٢٥٦٠ – ٢٤٧ ق.م', zh: '古代世界 · 公元前2560–247年' })}
          </span>
          <h2 className="awg-epoch-title">
            {periodTitle ?? (showCity ? (lang === 'es' ? 'Rodas' : 'Rhodes') : activeEpoch
              ? t(activeEpoch.fullName, lang)
              : L(lang, { es: 'Siete Maravillas del Mundo Antiguo', en: 'Seven Wonders of the Ancient World', fr: 'Sept Merveilles du Monde Antique', pt: 'Sete Maravilhas do Mundo Antigo', de: 'Sieben Weltwunder der Antike', ar: 'عجائب الدنيا السبع القديمة', zh: '世界七大古代奇迹' }))}
          </h2>
        </div>

        <div className="awg-top-tools">
          {!suspended&&<AtlasInstruments es={lang==='es'} camera={()=>mapRef.current}/>}
          <button
            type="button"
            className="awg-icon-pill"
            onClick={() => selectView('all')}
            title={L(lang, { es: 'Vista general de las 7 maravillas', en: 'Overview of all 7 wonders', fr: 'Vue des 7 merveilles', pt: 'Ver todas as 7', de: 'Alle 7 anzeigen', ar: 'عرض الكل', zh: '总览全部7座奇迹' })}
          >
            <RotateCcw size={12} />
            <span>{L(lang, { es: 'Vista 7', en: 'All 7', fr: 'Les 7', pt: 'Todas 7', de: 'Alle 7', ar: 'السبع', zh: '总览' })}</span>
          </button>
        </div>
      </div>

      {/* Right Dossier Card (hidden by default; toggled via sleek arrow on the right edge) */}
      {activeEpoch && !dossierOpen && !showCity && (
        <button
          type="button"
          className="awg-dossier-handle"
          onClick={() => setDossierOpen(true)}
          aria-expanded={false}
          title={L(lang, { es: 'Mostrar ficha e imperios', en: 'Show dossier & empires', fr: 'Afficher la fiche', pt: 'Mostrar ficha', de: 'Details einblenden', ar: 'إظهار التفاصيل', zh: '展开详情' })}
        >
          <ChevronLeft size={15} strokeWidth={1.8} />
        </button>
      )}
      {activeEpoch && dossierOpen && (
        <aside key={activeEpoch.id} className={`awg-dossier${isRhodes ? ' rh-dossier' : ''}`}>
            <div className="awg-dossier-actions">
              <button
                type="button"
                className="awg-dossier-close"
                onClick={isRhodes ? showMap : () => setDossierOpen(false)}
                aria-label="Collapse dossier"
                title={L(lang, { es: 'Ocultar panel', en: 'Hide panel', fr: 'Masquer', pt: 'Ocultar', de: 'Ausblenden', ar: 'إخفاء', zh: '收起' })}
              >
                <ChevronRight size={13} />
              </button>
              <button
                type="button"
                className="awg-dossier-close"
                onClick={() => {
                  setDossierOpen(false);
                  selectView('all');
                }}
                aria-label="Close"
                title={L(lang, { es: 'Volver a Vista 7', en: 'Back to All 7', fr: 'Retour aux 7', pt: 'Voltar', de: 'Zurück', ar: 'رجوع', zh: '返回' })}
              >
                <X size={13} />
              </button>
            </div>
          {!isRhodes && <div className="awg-dossier-hero">
            <img src={activeEpoch.photoUrl} alt={t(activeEpoch.fullName, lang)} />
            <span className="awg-dossier-badge">{t(activeEpoch.yearLabel, lang)}</span>
            <div className="awg-dossier-headtext">
              <h3>{t(activeEpoch.fullName, lang)}</h3>
              <small>{t(activeEpoch.empireHost, lang)}</small>
            </div>
          </div>}

          <div className="awg-dossier-body">
            {!isRhodes && <div className="wonder-visits">
              <AtlasAccess key={activeEpoch.id} lang={lang} workId={activeEpoch.id} globe={globe} compact/>
              {activeEpoch.id==='faro-alejandria' && <button onClick={()=>setVisitId3D('library')}>{lang==='es'?'Biblioteca':'Library'} · 3D</button>}
            </div>}
            {isRhodes && <RhodesCard es={lang === 'es'} onMap={showMap} visit={visit}/>}
            <p className="awg-dossier-summary">{t(activeEpoch.contextSummary, lang)}</p>

            <div>
              <div className="awg-section-kicker" style={{ marginBottom: 6 }}>
                {L(lang, {
                  es: `Imperios y Reinos en ${t(activeEpoch.yearLabel, lang)} (${activeEpoch.polities.length})`,
                  en: `Empires & Realms in ${t(activeEpoch.yearLabel, lang)} (${activeEpoch.polities.length})`,
                  fr: `Empires en ${t(activeEpoch.yearLabel, lang)}`,
                  pt: `Impérios em ${t(activeEpoch.yearLabel, lang)}`,
                  de: `Reiche um ${t(activeEpoch.yearLabel, lang)}`,
                  ar: `إمبراطوريات عام ${t(activeEpoch.yearLabel, lang)}`,
                  zh: `同期帝国与王国（${activeEpoch.polities.length}）`,
                })}
              </div>
              <div className="awg-polity-list">
                {activeEpoch.polities.map((p) => (
                  <div key={p.id} className={`awg-polity-item${p.isWonderHost ? ' is-host' : ''}`}>
                    <span className="awg-polity-swatch" style={{ background: p.fill }} />
                    <div className="awg-polity-info">
                      <strong>{t(p.name, lang)}</strong>
                      <small>
                        {t(p.rulerOrEra, lang)} · {t(p.capital, lang)}
                      </small>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="awg-dossier-foot">
            {isRhodes && <button type="button" className="awg-icon-pill" onClick={() => {
              const {lat,lng,zoom,pitch,bearing} = activeEpoch.camera;
              setDossierOpen(false);
              globe?.flyTo({center:[lng,lat], zoom, pitch, bearing, duration:settings.reduceMotion ? 0 : 1350});
            }}><Eye size={12}/>{lang === 'es' ? 'Ver imperios' : 'Empires'}</button>}
            {activeEpoch.id==='piramide-guiza' && <button className="awg-icon-pill" onClick={()=>{
              setDossierOpen(false);setActiveView('all');setChosen('giza-2560');
            }}><Eye size={14}/>{lang==='es'?'Meseta 3D':'3D plateau'}</button>}
            {VANISHED_WONDER_IDS.has(activeEpoch.id) && !isRhodes && (
              <button
                type="button"
                className={`awg-icon-pill${ghostActive ? ' is-active' : ''}`}
                onClick={() => setGhostActive((v) => !v)}
                style={{ flex: '1 1 auto', justifyContent: 'center' }}
              >
                <Eye size={12} />
                <span>
                  {ghostActive
                    ? L(lang, { es: 'Ver Imperios', en: 'View Empires', fr: 'Voir Empires', pt: 'Ver Impérios', de: 'Reiche zeigen', ar: 'عرض الإمبراطوريات', zh: '查看帝国版图' })
                    : L(lang, { es: 'Silueta 3D', en: '3D Shadow', fr: 'Ombre 3D', pt: 'Silhueta 3D', de: '3D-Umriss', ar: 'ظل ثلاثي', zh: '3D 轮廓' })}
                </span>
              </button>
            )}
            {activeWork && (
              <button
                type="button"
                className="at-gold-cta"
                onClick={() => onOpenRecord(activeWork)}
                style={{ flex: '1.2 1 auto', height: 32 }}
              >
                <span>{L(lang, { es: 'Ficha completa', en: 'Full Record', fr: 'Fiche', pt: 'Ficha', de: 'Details', ar: 'التفاصيل', zh: '完整档案' })}</span>
                <ArrowRight size={12} />
              </button>
            )}
          </div>
        </aside>
      )}

      {!suspended && <RhodesAtlas map={globe} settings={settings} closeUp={showCity}
        drawIsland={islandVisible && (activeView === 'all' || isRhodes)}
        showControls={!dossierOpen && !ribbonOpen} onInfo={() => selectView('coloso-rodas')} onChoose={() => {setDossierOpen(false); setRibbonOpen(false);}}
        tour={tour} setTour={visit}/>}
      {/* Bottom Chronological 7-Wonder Selector Ribbon (hidden by default; toggled via arrow pill) */}
      {!ribbonOpen ? (
        <div className="awg-ribbon-wrap">
          <button
            type="button"
            className="awg-ribbon-handle"
            onClick={() => setRibbonOpen(true)}
            aria-expanded={false}
            title={L(lang, { es: 'Mostrar selector de las 7 maravillas', en: 'Show 7 wonders selector', fr: 'Afficher le sélecteur', pt: 'Mostrar seletor', de: 'Auswahl einblenden', ar: 'إظهار القائمة', zh: '展开奇迹列表' })}
          >
            <ChevronUp size={15} strokeWidth={1.8} />
          </button>
        </div>
      ) : (
        <div className="awg-ribbon-wrap is-column">
          <button
            type="button"
            className="awg-ribbon-collapse-btn"
            onClick={() => setRibbonOpen(false)}
            aria-expanded={true}
            title={L(lang, { es: 'Ocultar selector', en: 'Hide selector', fr: 'Masquer', pt: 'Ocultar', de: 'Ausblenden', ar: 'إخفاء', zh: '收起' })}
          >
            <ChevronDown size={14} strokeWidth={1.8} />
          </button>
          <div className="awg-ribbon" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeView === 'all'}
              className={`awg-wonder-tab is-all${activeView === 'all' ? ' is-active' : ''}`}
              onClick={() => selectView('all')}
            >
              <AntiqueGlobeIcon size={17} />
              <span className="awg-tab-text">
                <strong>{L(lang, { es: 'Todas (7)', en: 'All (7)', fr: 'Toutes (7)', pt: 'Todas (7)', de: 'Alle (7)', ar: 'الكل (7)', zh: '全部(7)' })}</strong>
                <small>2560–247 a.C.</small>
              </span>
            </button>

            {ANCIENT_WONDER_EPOCHS.map((w) => {
              const on = activeView === w.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  data-awg-tab={w.id}
                  className={`awg-wonder-tab${on ? ' is-active' : ''}`}
                  onClick={() => selectView(w.id)}
                >
                  <span className="awg-tab-thumb">
                    <img src={w.miniatureUrl} alt="" draggable={false} />
                  </span>
                  <span className="awg-tab-text">
                    <strong>{t(w.shortName, lang)}</strong>
                    <small>{t(w.yearLabel, lang)}</small>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
