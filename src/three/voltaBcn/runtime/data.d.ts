export const ASSET_BASE: string;
export function hash(a: number, b?: number): number;
export function clamp(v: number, a: number, b: number): number;
export function lerp(a: number, b: number, t: number): number;
export const U: {
  uTime: { value: number };
  uNight: { value: number };
  uWet: { value: number };
  uPavingWet: { value: number };
  uDay: { value: number };
  uWind: { value: number };
  uAir: { value: unknown };
  uRise: { value: number };
  uTall: { value: number };
};
