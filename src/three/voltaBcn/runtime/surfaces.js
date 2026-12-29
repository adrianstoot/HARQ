/** Close-up maps of real surfaces, one layer each behind the drawn grain (layer 0) in the texture array that all materials of kit.js share. `from`: the scan's name at ambientCG or Poly Haven, both CC0; `size`: metres that one tile covers. */
export const SURFACES = [
  { id: 'metal', from: 'Metal009', size: 0.6 },
  { id: 'hands', from: 'Fingerprints002', size: 0.8 },
  { id: 'weather', from: 'SurfaceImperfections017', size: 1.1 },
  { id: 'plastic', from: 'Plastic010', size: 0.5 },
  { id: 'cloth', from: 'rough_linen', size: 0.3 },
  { id: 'leather', from: 'brown_leather', size: 0.32 },
  { id: 'wood', from: 'fine_grained_wood', size: 1.2 },
  { id: 'stone', from: 'brushed_concrete_2', size: 1.6 },
  { id: 'plaster', from: 'beige_wall_001', size: 1.8 },
  { id: 'rubber', from: 'Rubber004', size: 0.35 },
];
export const SIZE = 512;
/** Which layer of the array a surface is. */
export const layerOf = (id) => {
  const i = SURFACES.findIndex((s) => s.id === id);
  if (i < 0) throw new Error(`no surface "${id}" in surfaces.js`);
  return i + 1;
};
export const sizeOf = (id) => SURFACES[layerOf(id) - 1].size;
