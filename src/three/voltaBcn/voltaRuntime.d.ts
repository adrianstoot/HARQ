import type * as THREE from 'three';

export interface VoltaModelMeta {
  id: string;
  name: string;
  about?: string;
  kind?: string;
  at?: [number, number];
}

export interface VoltaModelModule {
  meta: VoltaModelMeta;
  build(k: unknown, detail?: number): Promise<unknown> | unknown;
  FILM?: { on: boolean };
}

export interface VoltaCompiledPart {
  joint: string;
  slot: string;
  geo: THREE.BufferGeometry;
  mat: THREE.Material;
  tint?: unknown;
}

export interface VoltaCompiledModel {
  id?: string;
  meta?: VoltaModelMeta;
  list: VoltaCompiledPart[];
  joints: Record<string, { at: [number, number, number]; rot?: [number, number, number]; parent?: string }>;
  animate?: (J: Record<string, THREE.Object3D>, t: number, s: Record<string, unknown>) => void;
  state?: Record<string, unknown>;
}

export interface VoltaSingleObject extends THREE.Object3D {
  meshes: THREE.Mesh[];
  J: Record<string, THREE.Object3D>;
  tick: (t: number, s?: Record<string, unknown>) => void;
}
