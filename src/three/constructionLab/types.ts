import * as THREE from 'three';
import type { Mats } from './kit';

export interface LabState {
  /** continuous simulation clock (seconds, advances only while playing) */
  t: number;
  /** current didactic phase 0..3 */
  phase: number;
  /** eased progress inside the current phase 0..1 */
  p: number;
  /** global progress across all 4 phases 0..1 */
  g: number;
}

export interface LabModel {
  root: THREE.Group;
  forces: THREE.Group;
  explode: { obj: THREE.Object3D; offset: THREE.Vector3; base?: THREE.Vector3 }[];
  update: (s: LabState) => void;
  view?: { pos: [number, number, number]; target: [number, number, number] };
}

export type LabBuilder = (M: Mats) => LabModel;

export function makeModel() {
  const root = new THREE.Group();
  const forces = new THREE.Group();
  root.add(forces);
  const explode: LabModel['explode'] = [];
  const ex = (obj: THREE.Object3D, x: number, y: number, z: number) => {
    explode.push({ obj, offset: new THREE.Vector3(x, y, z) });
    return obj;
  };
  return { root, forces, explode, ex };
}
