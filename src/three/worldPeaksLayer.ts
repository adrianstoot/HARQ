import type { FeatureCollection, Point } from 'geojson';
import type { Map as LibreMap } from 'maplibre-gl';

export interface CountryPeak {
  country: string;
  peak: string;
  elevM: number;
  lat: number;
  lng: number;
}

/**
 * Curated highest summits per notable country/continent (verified elevations, Natural Earth / topographic standards).
 * Rendered subtly & diffused so architectural monuments always stay primary.
 */
export const WORLD_COUNTRY_PEAKS: CountryPeak[] = [
  { country: 'NP/CN', peak: 'Everest', elevM: 8849, lat: 27.9881, lng: 86.925 },
  { country: 'PK', peak: 'K2', elevM: 8611, lat: 35.8808, lng: 76.5133 },
  { country: 'AR', peak: 'Aconcagua', elevM: 6961, lat: -32.6532, lng: -70.0109 },
  { country: 'US', peak: 'Denali', elevM: 6190, lat: 63.0692, lng: -151.007 },
  { country: 'TZ', peak: 'Kilimanjaro', elevM: 5895, lat: -3.0674, lng: 37.3556 },
  { country: 'RU', peak: 'Elbrus', elevM: 5642, lat: 43.3499, lng: 42.4453 },
  { country: 'MX', peak: 'Pico de Orizaba', elevM: 5636, lat: 19.0305, lng: -97.2681 },
  { country: 'IR', peak: 'Damavand', elevM: 5610, lat: 35.9514, lng: 52.1097 },
  { country: 'TR', peak: 'Ararat', elevM: 5137, lat: 39.7024, lng: 44.2991 },
  { country: 'AQ', peak: 'Vinson', elevM: 4892, lat: -78.5255, lng: -85.6171 },
  { country: 'FR/IT', peak: 'Mont Blanc', elevM: 4806, lat: 45.8326, lng: 6.8652 },
  { country: 'CH', peak: 'Dufourspitze', elevM: 4634, lat: 45.9369, lng: 7.8669 },
  { country: 'ET', peak: 'Ras Dashen', elevM: 4550, lat: 13.2369, lng: 38.3728 },
  { country: 'MA', peak: 'Jbel Toubkal', elevM: 4167, lat: 31.0592, lng: -7.9161 },
  { country: 'JP', peak: 'Fuji', elevM: 3776, lat: 35.3606, lng: 138.7274 },
  { country: 'ES', peak: 'Teide', elevM: 3715, lat: 28.2724, lng: -16.6425 },
  { country: 'AT', peak: 'Grossglockner', elevM: 3798, lat: 47.0742, lng: 12.6947 },
  { country: 'NZ', peak: 'Aoraki / Cook', elevM: 3724, lat: -43.595, lng: 170.1419 },
  { country: 'GL', peak: 'Gunnbjørn Fjeld', elevM: 3694, lat: 68.9197, lng: -29.8986 },
  { country: 'ES-PEN', peak: 'Mulhacén', elevM: 3479, lat: 37.0533, lng: -3.3114 },
  { country: 'IN', peak: 'Kangchenjunga', elevM: 8586, lat: 27.7025, lng: 88.1475 },
  { country: 'DE', peak: 'Zugspitze', elevM: 2962, lat: 47.4211, lng: 10.9854 },
  { country: 'GR', peak: 'Olimpo', elevM: 2917, lat: 40.0856, lng: 22.3586 },
  { country: 'EG', peak: 'Monte Catalina', elevM: 2629, lat: 28.5094, lng: 33.955 },
  { country: 'PT', peak: 'Pico', elevM: 2351, lat: 38.4686, lng: -28.3992 },
  { country: 'AU', peak: 'Kosciuszko', elevM: 2228, lat: -36.4559, lng: 148.2636 },
  { country: 'GB', peak: 'Ben Nevis', elevM: 1345, lat: 56.7969, lng: -5.0036 },
];

export const PEAKS_SOURCE = 'harq-world-peaks';
export const PEAKS_GLOW = 'harq-peaks-glow';
export const PEAKS_DOTS = 'harq-peaks-dots';
export const PEAKS_LABELS = 'harq-peaks-labels';

function buildPeaksGeoJSON(): FeatureCollection<Point> {
  return {
    type: 'FeatureCollection',
    features: WORLD_COUNTRY_PEAKS.map((p) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [p.lng, p.lat] },
      properties: {
        label: `▲ ${p.peak} · ${p.elevM.toLocaleString('es-ES')} m`,
        elevM: p.elevM,
        country: p.country,
      },
    })),
  };
}

export function installPeaksLayers(map: LibreMap, visible: boolean) {
  if (map.getSource(PEAKS_SOURCE)) {
    setPeaksVisibility(map, visible);
    return;
  }
  map.addSource(PEAKS_SOURCE, {
    type: 'geojson',
    data: buildPeaksGeoJSON(),
  });
  const visibility = visible ? 'visible' : 'none';
  map.addLayer({
    id: PEAKS_GLOW,
    type: 'circle',
    source: PEAKS_SOURCE,
    layout: { visibility },
    paint: {
      'circle-radius': ['interpolate', ['linear'], ['zoom'], 1.4, 7, 5, 11, 9, 15],
      'circle-color': 'rgba(186, 224, 245, 0.14)',
      'circle-blur': 0.9,
      'circle-pitch-alignment': 'viewport',
    },
  });
  map.addLayer({
    id: PEAKS_DOTS,
    type: 'circle',
    source: PEAKS_SOURCE,
    layout: { visibility },
    paint: {
      'circle-radius': ['interpolate', ['linear'], ['zoom'], 1.4, 2.2, 5, 3, 9, 3.8],
      'circle-color': 'rgba(226, 240, 250, 0.72)',
      'circle-stroke-color': 'rgba(15, 25, 38, 0.65)',
      'circle-stroke-width': 0.8,
      'circle-pitch-alignment': 'viewport',
    },
  });
  map.addLayer({
    id: PEAKS_LABELS,
    type: 'symbol',
    source: PEAKS_SOURCE,
    layout: {
      visibility,
      'text-field': ['get', 'label'],
      'text-font': ['Noto Sans Regular'],
      'text-size': ['interpolate', ['linear'], ['zoom'], 1.5, 9, 5, 10.5],
      'text-offset': [0, -1.05],
      'text-anchor': 'bottom',
      'text-allow-overlap': false,
      'text-optional': true,
    },
    paint: {
      'text-color': 'rgba(218, 234, 246, 0.72)',
      'text-halo-color': 'rgba(7, 12, 20, 0.82)',
      'text-halo-width': 1.2,
      'text-opacity': 0.85,
    },
  });
}

export function setPeaksVisibility(map: LibreMap, visible: boolean) {
  for (const id of [PEAKS_GLOW, PEAKS_DOTS, PEAKS_LABELS]) {
    if (map.getLayer(id)) {
      map.setLayoutProperty(id, 'visibility', visible ? 'visible' : 'none');
    }
  }
}
