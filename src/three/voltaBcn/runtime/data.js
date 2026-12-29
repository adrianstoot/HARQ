// Minimal shared math, deterministic hash, and shader uniforms for extracted jcllobet/volta monuments (MIT License).

const base =
  typeof import.meta !== 'undefined' && import.meta.env && typeof import.meta.env.BASE_URL === 'string'
    ? import.meta.env.BASE_URL
    : './';

export const ASSET_BASE = `${base.endsWith('/') ? base : `${base}/`}assets/volta-bcn`;

export const hash = (a, b = 0) => {
  let h = (a * 374761393 + b * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;

// Shared uniforms referenced by Volta monument shaders (daylight, night floodlight, rain wetness).
export const U = {
  uTime: { value: 0 },
  uNight: { value: 0 },
  uWet: { value: 0 },
  uPavingWet: { value: 0 },
  uDay: { value: 1 },
  uWind: { value: 1 },
  uAir: { value: null },
  uRise: { value: 0 },
  uTall: { value: 1000 },
};
