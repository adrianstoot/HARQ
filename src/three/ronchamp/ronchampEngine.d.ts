export interface RonchampViewDef {
  id: number;
  label: string;
  x: number;
  y: number;
  az: number;
  pitch: number;
  fov: number;
}

export interface RonchampPose {
  x: number;
  y: number;
  z: number;
  az: number;
  pitch: number;
  fov: number;
}

export interface RonchampEngine {
  resize: (width: number, height: number, pixelRatio: number) => void;
  render: (dt: number, pose: RonchampPose, snap?: boolean) => void;
  surface: (x: number, y: number) => number;
  allowed: (x: number, y: number) => boolean;
  setSound: (on: boolean) => void;
  readonly sound: boolean;
  dispose: () => void;
}

export declare const RONCHAMP_VIEWS: RonchampViewDef[];

export declare function createRonchampEngine(opts: {
  canvas: HTMLCanvasElement;
  assetBase: string;
  onProgress?: (ratio: number) => void;
  isCancelled?: () => boolean;
}): Promise<RonchampEngine | null>;
