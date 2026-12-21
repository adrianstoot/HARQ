import { epsg, fromUTM, toUTM } from './coordinates.ts';

// The catalogue uses the Mandraki hypothesis. The model has local metres,
// no survey control. Keep the assumed alignment separate from the GPS datum.
export const RHODES_ANCHOR = { lat: 36.451, lng: 28.2278 };
export const RHODES_GRID = toUTM(RHODES_ANCHOR)!;
export const RHODES_CRS = epsg(RHODES_GRID);
export type LocalPoint = { x: number; z: number; y?: number };
export const COLOSSUS = { x: -103, z: 58 };

// +Y up, +Z out to sea (assumed NE), +X towards the NW.
// One common transform for the mesh, itinerary, and the visitor on return.
export function locateRhodes({x, z}: LocalPoint) {
  const dx = x - COLOSSUS.x;
  const dz = z - COLOSSUS.z;
  return fromUTM({
    ...RHODES_GRID,
    east: RHODES_GRID.east + (dz - dx) * Math.SQRT1_2,
    north: RHODES_GRID.north + (dz + dx) * Math.SQRT1_2,
  });
}

// POIs are the original itinerary's target landmarks, not its camera positions.
// vista is the one-based URL parameter from adrianstoot/rodas, e27dddf.
export const RHODES_STOPS = [
  { vista: 3, y: 59, es: 'Coloso de Helios', en: 'Colossus of Helios', ...COLOSSUS },
  { vista: 4, y: 1.6, es: 'Puerto comercial', en: 'Trading port', x: -71, z: 99 },
  { vista: 5, y: 1.6, es: 'Ágora', en: 'Agora', x: 0, z: -24 },
  { vista: 6, y: 1.6, es: 'Calle de los artesanos', en: 'Artisans’ street', x: -92, z: 17 },
  { vista: 7, y: 44, es: 'Teatro', en: 'Theatre', x: -74, z: -262 },
  { vista: 8, y: 36.34, es: 'Vía sagrada', en: 'Sacred Way', x: 167, z: -231 },
  { vista: 9, y: 81.4, es: 'Acrópolis', en: 'Acropolis', x: 82, z: -379 },
  { vista: 10, y: 1.6, es: 'Puerto militar', en: 'Naval port', x: 87, z: 61 },
].map(stop => ({ ...stop, point: locateRhodes(stop)! }));

export const RHODES_CENTRE = locateRhodes({ x: 10, z: -110 })!;
