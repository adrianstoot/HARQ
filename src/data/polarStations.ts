import type { Feature, FeatureCollection, Point } from 'geojson';

/**
 * Documented Polar Scientific Research Stations (Antarctica & Arctic).
 * Includes architectural/engineering highlights (elevated ski stilts, geodesic legacy, zero-emission envelope).
 */

export interface PolarStation {
  id: string;
  name: string;
  region: 'antarctica' | 'arctic';
  countryCode: string;
  countryEs: string;
  lat: number;
  lng: number;
  founded: number;
  elevationM: number;
  archNoteEs: string;
}

export const POLAR_STATIONS: PolarStation[] = [
  // Antarctica
  { id: 'ps-amundsen-scott', name: 'Amundsen–Scott South Pole', region: 'antarctica', countryCode: 'US', countryEs: 'Estados Unidos', lat: -89.99, lng: 0, founded: 1956, elevationM: 2835, archNoteEs: 'Edificio elevado sobre pilotes ajustables hidráulicos frente a la acumulación de nieve; heredera del domo geodésico de 1975.' },
  { id: 'ps-mcmurdo', name: 'McMurdo Station', region: 'antarctica', countryCode: 'US', countryEs: 'Estados Unidos', lat: -77.846, lng: 166.668, founded: 1955, elevationM: 24, archNoteEs: 'Mayor enclave científico antártico (isla de Ross); plan maestro de modernización AIMS.' },
  { id: 'ps-vostok', name: 'Vostok', region: 'antarctica', countryCode: 'RU', countryEs: 'Rusia', lat: -78.464, lng: 106.837, founded: 1957, elevationM: 3488, archNoteEs: 'Nuevo módulo invernal sobre pilotes térmicos (2024) sobre el lago subglacial Vostok.' },
  { id: 'ps-concordia', name: 'Concordia (Dome C)', region: 'antarctica', countryCode: 'FR', countryEs: 'Francia / Italia', lat: -75.1, lng: 123.35, founded: 2005, elevationM: 3233, archNoteEs: 'Dos torres cilíndricas presurizadas conectadas por pasarela climatizada, modelo para hábitats lunares.' },
  { id: 'ps-halley-vi', name: 'Halley VI (BAS)', region: 'antarctica', countryCode: 'GB', countryEs: 'Reino Unido', lat: -75.568, lng: -26.216, founded: 2013, elevationM: 30, archNoteEs: 'Diseño de Hugh Broughton Architects: módulos sobre esquís hidráulicos remolcables sobre la plataforma Brunt.' },
  { id: 'ps-princess-elisabeth', name: 'Princess Elisabeth', region: 'antarctica', countryCode: 'BE', countryEs: 'Bélgica', lat: -71.95, lng: 23.347, founded: 2009, elevationM: 1382, archNoteEs: 'Primera estación polar cero emisiones con aerogeneradores, envolvente pasiva multicapa y paneles solares.' },
  { id: 'ps-juan-carlos-i', name: 'Juan Carlos I', region: 'antarctica', countryCode: 'ES', countryEs: 'España', lat: -62.663, lng: -60.389, founded: 1988, elevationM: 12, archNoteEs: 'Base española en isla Livingston (Shetland del Sur), renovada con módulos térmicos de bajo consumo en 2018.' },
  { id: 'ps-gabriel-castilla', name: 'Gabriel de Castilla', region: 'antarctica', countryCode: 'ES', countryEs: 'España', lat: -62.977, lng: -60.675, founded: 1989, elevationM: 5, archNoteEs: 'Base del Ejército de Tierra en la caldera volcánica activa de isla Decepción.' },
  { id: 'ps-esperanza', name: 'Base Esperanza', region: 'antarctica', countryCode: 'AR', countryEs: 'Argentina', lat: -63.398, lng: -56.997, founded: 1953, elevationM: 25, archNoteEs: 'Poblado civil permanente con viviendas, escuela y capilla en bahía Esperanza.' },
  { id: 'ps-scott-base', name: 'Scott Base', region: 'antarctica', countryCode: 'NZ', countryEs: 'Nueva Zelanda', lat: -77.849, lng: 166.768, founded: 1957, elevationM: 10, archNoteEs: 'Reconocible por sus volúmenes verde Tussock conectados; reconstrucción escalonada en diseño.' },
  // Arctic
  { id: 'ps-ny-alesund', name: 'Ny-Ålesund (Svalbard)', region: 'arctic', countryCode: 'NO', countryEs: 'Noruega', lat: 78.923, lng: 11.922, founded: 1966, elevationM: 11, archNoteEs: 'Aldea científica internacional más septentrional con estaciones de 10 países.' },
  { id: 'ps-summit-camp', name: 'Summit Camp (Groenlandia)', region: 'arctic', countryCode: 'US', countryEs: 'EE. UU. / Dinamarca', lat: 72.58, lng: -38.458, founded: 1989, elevationM: 3216, archNoteEs: 'Laboratorio atmosférico Big House elevado sobre el casquete polar interior de Groenlandia.' },
  { id: 'ps-alert', name: 'CFS Alert / PEARL', region: 'arctic', countryCode: 'CA', countryEs: 'Canadá', lat: 82.5, lng: -62.34, founded: 1950, elevationM: 30, archNoteEs: 'Asentamiento habitado más al norte del planeta, frente al océano Ártico.' },
  { id: 'ps-abisko', name: 'Abisko Scientific Station', region: 'arctic', countryCode: 'SE', countryEs: 'Suecia', lat: 68.354, lng: 18.816, founded: 1913, elevationM: 385, archNoteEs: 'Estación histórica subártica clave en estudios de permafrost y arquitectura boreal.' },
];

export function buildPolarStationsGeoJSON(): FeatureCollection<Point> {
  const features: Feature<Point>[] = POLAR_STATIONS.map((s) => ({
    type: 'Feature',
    properties: {
      id: s.id,
      name: s.name,
      region: s.region,
      country: s.countryEs,
      code: s.countryCode,
      founded: s.founded,
      elevationM: s.elevationM,
      note: s.archNoteEs,
    },
    geometry: { type: 'Point', coordinates: [s.lng, s.lat] },
  }));
  return { type: 'FeatureCollection', features };
}
