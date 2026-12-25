import * as THREE from 'three';
import type { CinematicId } from '../types';

export interface CinematicDef {
  id: CinematicId;
  titleEs: string;
  durationSec: number;
  captionEs: string;
  evaluate: (t: number, pos: THREE.Vector3, lookAt: THREE.Vector3) => void;
}

export const CINEMATICS: Record<CinematicId, CinematicDef> = {
  replanteo: {
    id: 'replanteo',
    titleEs: '1 · El Gran Círculo (43,3 m)',
    durationSec: 11,
    captionEs: 'Replanteo del Campo de Marte · Eje N–S con groma y circunferencia exacta de cal (43,30 m Ø).',
    evaluate: (t, pos, look) => {
      const a = -0.35 + t * Math.PI * 1.1;
      const r = THREE.MathUtils.lerp(72, 34, t);
      const y = THREE.MathUtils.lerp(42, 16, Math.sin(t * Math.PI * 0.65));
      pos.set(Math.sin(a) * r, y, 22 + Math.cos(a) * r);
      look.set(0, 6.5, 4);
    },
  },
  cimentacion: {
    id: 'cimentacion',
    titleEs: '2 · Zanja y Opus Caementicium',
    durationSec: 10,
    captionEs: 'Cimentación anular de 7,3 m × 4,5 m · Vertido de cal hidráulica, puzolana volcánica y toba.',
    evaluate: (t, pos, look) => {
      const a = t * 1.15;
      pos.set(Math.cos(a) * 38, THREE.MathUtils.lerp(18, 6.5, t), Math.sin(a) * 38);
      look.set(Math.cos(a + 0.55) * 24, 0.5, Math.sin(a + 0.55) * 24);
    },
  },
  columnas: {
    id: 'columnas',
    titleEs: '3 · Izado de Columnas de Asuán',
    durationSec: 11,
    captionEs: 'Pórtico octástilo · Monolitos de granito egipcio (11,8 m · ~60 t) alzados con ruedas polyspaston.',
    evaluate: (t, pos, look) => {
      pos.set(THREE.MathUtils.lerp(-24, 18, t), THREE.MathUtils.lerp(3.2, 19.5, t), THREE.MathUtils.lerp(66, 56, t));
      look.set(0, THREE.MathUtils.lerp(8.5, 16, t), 44);
    },
  },
  descimbre: {
    id: 'descimbre',
    titleEs: '4 · Descimbre y Luz del Óculo',
    durationSec: 12,
    captionEs: 'La cúpula entra en carga por primera vez · Un haz de luz mediterránea atraviesa el óculo de 8,9 m.',
    evaluate: (t, pos, look) => {
      const a = t * Math.PI * 0.9;
      pos.set(Math.sin(a) * 14, THREE.MathUtils.lerp(2.2, 9.5, t), Math.cos(a) * 14);
      look.set(0, THREE.MathUtils.lerp(42, 26, Math.pow(t, 1.4)), 0);
    },
  },
};

export class CinematicDirector {
  private active: CinematicDef | null = null;
  private elapsed = 0;
  private pos = new THREE.Vector3();
  private look = new THREE.Vector3();
  private transitionFromPos = new THREE.Vector3();
  private transitionToPos = new THREE.Vector3();
  private transitionLook = new THREE.Vector3();
  private transitionDur = 0;
  private transitionElapsed = 0;

  play(id: CinematicId) {
    this.active = CINEMATICS[id];
    this.transitionDur = 0;
    this.elapsed = 0;
  }

  /** Smooth spline transition glide between construction phases. */
  playPhaseTransition(fromPos: THREE.Vector3, toPos: [number, number, number], lookAt: [number, number, number], duration = 1.65) {
    this.active = null;
    this.transitionFromPos.copy(fromPos);
    this.transitionToPos.set(toPos[0], toPos[1], toPos[2]);
    this.transitionLook.set(lookAt[0], lookAt[1], lookAt[2]);
    this.transitionDur = duration;
    this.transitionElapsed = 0;
  }

  stop() {
    this.active = null;
    this.transitionDur = 0;
    this.elapsed = 0;
  }

  isActive() {
    return this.active !== null || this.transitionDur > 0;
  }

  getActive(): CinematicDef | null {
    return this.active;
  }

  update(dt: number, camera: THREE.PerspectiveCamera): boolean {
    if (this.transitionDur > 0) {
      this.transitionElapsed += dt;
      const t = Math.min(1, this.transitionElapsed / this.transitionDur);
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      camera.position.lerpVectors(this.transitionFromPos, this.transitionToPos, e);
      camera.position.y += Math.sin(e * Math.PI) * 3.8;
      camera.lookAt(this.transitionLook);
      if (t >= 1) this.transitionDur = 0;
      return true;
    }
    if (!this.active) return false;
    this.elapsed += dt;
    const t = Math.min(1, this.elapsed / this.active.durationSec);
    // Smooth cubic ease
    const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    this.active.evaluate(e, this.pos, this.look);
    camera.position.copy(this.pos);
    camera.lookAt(this.look);
    if (t >= 1) {
      this.active = null;
      return false;
    }
    return true;
  }
}
