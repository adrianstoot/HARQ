import * as THREE from 'three';
import type {
  AbramsParams,
  CompressionParams,
  SteelTestParams,
} from '@/data/concreteSteelData';

export interface LabRuntimeParams {
  abrams: AbramsParams;
  compression: CompressionParams;
  steel: SteelTestParams;
  /** Optional active dosage mix synced from the Bloque B Dosage Calculator */
  dosageKg?: {
    cement: number;
    water: number;
    sand: number;
    gravel: number;
    admixture: number;
    wcRatio: number;
    designation: string;
  };
}

export type InteractiveStationId =
  | 'cement'
  | 'sand'
  | 'gravel'
  | 'water'
  | 'mixer'
  | 'pour'
  | 'vibrate'
  | 'result';

export const INTERACTIVE_STATION_ORDER: InteractiveStationId[] = [
  'cement',
  'sand',
  'gravel',
  'water',
  'mixer',
  'pour',
  'vibrate',
  'result',
];

export interface ExplodableEntry {
  obj: THREE.Object3D;
  basePos: THREE.Vector3;
  offset: THREE.Vector3;
}

export interface LabControlDescriptor {
  id: string;
  label: string;
  active: boolean;
  accent?: 'gold' | 'cyan' | 'emerald' | 'orange';
}

export interface Concrete3DModel {
  root: THREE.Group;
  concreteMeshes: THREE.Mesh[]; // Become semi-transparent in X-Ray mode to reveal rebar/aggregates
  forceGroup: THREE.Group;      // Stress/force/dimension arrows toggled by showForces
  explodables: ExplodableEntry[];
  /** Optional clickable stations map for interactive 3D Raycaster mode */
  interactiveStations?: Map<InteractiveStationId, THREE.Object3D>;
  /** Optional handler invoked when the user triggers a step in Interactive Lab mode */
  setInteractiveStep?: (stepIndex: number) => void;
  /** Optional replay helper to re-run the current step's physical animation */
  replayInteractiveStep?: (stepIndex: number) => void;
  /** Optional hover highlight for interactive stations */
  setHoveredStation?: (id: InteractiveStationId | null) => void;
  /** Optional dynamic first-person / action camera rig during active operations */
  getCameraRig?: () => { pos: THREE.Vector3; target: THREE.Vector3 } | null;
  /** Optional interactive machine controls (used by Manufacturing 6 stages) */
  controls?: LabControlDescriptor[];
  triggerControl?: (controlId: string) => void;
  getControlState?: () => Record<string, boolean>;
  update: (t: number, dt: number, phaseProgress: number, params: LabRuntimeParams) => void;
}
