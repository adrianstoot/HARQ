export interface PresaViewPreset {
  label: string;
  x: number;
  y: number;
  az: number;
  pitch: number;
  fov: number;
  zone: number;
}

export interface PresaPose {
  x: number;
  y: number;
  z: number;
  az: number;
  pitch: number;
  zone: number;
  fov: number;
  wide: number;
  index?: number;
}

export interface PresaEngine {
  draw: (pose: PresaPose, dt: number, force?: boolean) => void;
  resize: (pixelRatio: number, width?: number, height?: number) => void;
  floor: (zone: number, x: number, y: number) => number | null;
  allowed: (zone: number, x: number, y: number) => boolean;
  clearance: (x: number, y: number) => number;
  setSound: (on: boolean) => void;
  readonly sound: boolean;
  dispose: () => void;
}

export const PRESA_VIEWS: PresaViewPreset[];
export const PRESA_HELP_ROWS: [string, string][];

export function createPresaEngine(opts: {
  canvas: HTMLCanvasElement;
  onProgress?: (pct: number) => void;
  isCancelled?: () => boolean;
}): Promise<PresaEngine | null>;
