import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SectionBox, type SectionBoxBounds, type SectionBoxState } from '@/modules/monument/SectionBox';
import { createArchitecturalScanMaterial } from '@/shaders/ScanMaterial';
import { disposeObject } from '@/utils/disposeScene';
import { createHumanScaleFigure } from '@/three/shared/archvizMaterials';
import { ArchvizPhotorealEngine } from '@/three/shared/archvizPhotorealEngine';
import { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import type { ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';
import { ESPRIT_NOUVEAU_HOTSPOTS, ESPRIT_NOUVEAU_LAYERS } from './espritNouveauConstants';
import {
  buildEspritNouveauArchitecture,
  createEspritSignTexture,
  createPuristCanvasTexture,
  createPuristRugTexture,
  type EspritNouveauMaterials,
} from './espritNouveauStructure';
import { buildEspritNouveauCampus } from './espritNouveauCampus';
import { EspritNouveauWalkEngine } from './espritNouveauWalk';

export { ESPRIT_NOUVEAU_HOTSPOTS, ESPRIT_NOUVEAU_LAYERS };

/**
 * Museum-Grade ArchViz Pro 3D Architectural Studio:
 * Pavillon de l'Esprit Nouveau — Exposition Internationale des Arts Décoratifs, Paris 1925
 * Architects: Le Corbusier & Pierre Jeanneret · Grand Palais Park Clearing, Paris (48.86552° N, 2.31125° E)
 *
 * Full Photoreal ArchViz Pro Upgrade:
 *  - ArchvizPhotorealEngine (PantheonOptics 4× MSAA + 36-sample contact AO + StudioSky + 4096² soft shadows + HDRI sky)
 *  - Villa Savoye-grade white lime plaster PBR (`white_plaster_02` + triplanar weathering), Salubra burnt-sienna & slate-blue polychromy,
 *    honed Venetian terrazzo (`terrazzo_tiles`), 2K `clean_cut_grass`, pale Parisian limestone walk & rolled matte-black industrial steel
 *  - True circular roof oculus (`ExtrudeGeometry` with Path hole) pierced by a REAL botanical multi-branched tree (`buildBotanicalGrove`)
 *  - Full Purist «équipement» interior (curved mezzanine, open-riser stair, casiers standard, Thonet bentwood chairs, Berber rug,
 *    Le Corbusier & Fernand Léger canvases) + Curved Diorama Rotunda with Plan Voisin cruciform skyscraper relief
 *  - 53 Real Surveyed Paris Grand Palais / Palais de la Découverte GIS Buildings over 2K Esri Orthophoto + Lipchitz Cubist Sculpture
 *  - Physical Walk Collision Engine (`EspritNouveauWalkEngine`) entering the oculus terrace & double-height Purist salon
 */
export class EspritNouveauScene implements ArchvizSceneController {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly sectionBox: SectionBox;

  private engine: ArchvizPhotorealEngine;
  private pbr: ArchvizPhotoPbrLibrary;
  private walkEngine = new EspritNouveauWalkEngine();
  private root = new THREE.Group();
  private monumentGroup = new THREE.Group();
  private layerGroups: Record<string, THREE.Group> = {};
  private scaleFigure: THREE.Group;
  private groundMesh!: THREE.Mesh;
  private leafInstMesh!: THREE.InstancedMesh;
  private oculusLeafMesh!: THREE.InstancedMesh;
  private interiorLights: THREE.PointLight[] = [];
  private lampGlowMat!: THREE.MeshStandardMaterial;

  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 10, THREE.FrontSide);
  private scanOrig = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
  private scanActive = false;
  private walking = false;
  private keys = new Set<string>();
  private touchMove = { x: 0, y: 0 };
  private movingUntil = 0;
  private raf = 0;
  private clock = new THREE.Clock();
  private disposed = false;
  private camGoal: { pos: THREE.Vector3; target: THREE.Vector3 } | null = null;

  constructor(private container: HTMLElement) {
    const w = Math.max(320, container.clientWidth || window.innerWidth);
    const h = Math.max(240, container.clientHeight || window.innerHeight);

    this.engine = new ArchvizPhotorealEngine(container, {
      skySpan: 78,
      exposure: 0.98,
      shadowExtent: 42,
      sunIntensity: 3.30,
      envIntensity: 0.54,
      initialSunNorm: 0.63, // Warm Parisian SW afternoon sun grazing the white Purist stucco, oculus loggia & Lipchitz sculpture!
      fogNear: 225,
      fogFar: 600,
      hdriPath: 'assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr',
    });
    this.renderer = this.engine.renderer;
    this.scene = this.engine.scene;

    this.camera = new THREE.PerspectiveCamera(39, w / h, 0.12, 850);
    this.camera.position.set(-16.8, 4.6, 20.5);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.062;
    this.controls.target.set(-1.4, 3.2, -0.4);
    this.controls.maxPolarAngle = Math.PI * 0.78;
    this.controls.minDistance = 1.8;
    this.controls.maxDistance = 190;
    this.controls.addEventListener('change', () => { this.movingUntil = performance.now() + 180; });
    this.controls.addEventListener('start', () => { this.camGoal = null; });
    this.controls.update();

    this.pbr = new ArchvizPhotoPbrLibrary(this.engine.skyAtlas, () => {
      this.engine.markDirty();
    });

    this.lampGlowMat = this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
      color: '#fff2d0',
      emissive: new THREE.Color('#ffd380'),
      emissiveIntensity: 1.35,
      roughness: 0.25,
    }));

    const mats: EspritNouveauMaterials = {
      whiteStucco: this.pbr.createPigmentMaterial(
        '#efebe2',
        'assets/savoye/white_plaster_02_nor_gl.jpg',
        'assets/savoye/white_plaster_02_Rough.jpg',
        3, 2,
        { roughness: 0.74, metalness: 0.0, normalScale: new THREE.Vector2(0.32, 0.32) },
        { scale: 0.26, amount: 0.08, streakAmount: 0.04, baseDirtHeight: 0.42, baseDirtStrength: 0.12, skyBounce: 0.94, cacheId: 'en-white-plaster' },
      ),
      rotundaStucco: this.pbr.createPigmentMaterial(
        '#ded8cc',
        'assets/savoye/white_plaster_02_nor_gl.jpg',
        'assets/savoye/white_plaster_02_Rough.jpg',
        6, 2,
        { roughness: 0.78, metalness: 0.0, normalScale: new THREE.Vector2(0.36, 0.36) },
        { scale: 0.24, amount: 0.10, streakAmount: 0.05, baseDirtHeight: 0.45, baseDirtStrength: 0.14, skyBounce: 0.92, cacheId: 'en-rot-plaster' },
      ),
      siennaStucco: this.pbr.createPigmentMaterial(
        '#9c543e',
        'assets/savoye/white_plaster_02_nor_gl.jpg',
        'assets/savoye/white_plaster_02_Rough.jpg',
        2, 2,
        { roughness: 0.80, metalness: 0.0, normalScale: new THREE.Vector2(0.30, 0.30) },
        { scale: 0.28, amount: 0.07, streakAmount: 0.03, baseDirtHeight: 0.35, baseDirtStrength: 0.10, skyBounce: 0.90, cacheId: 'en-sienna' },
      ),
      slateBlueStucco: this.pbr.createPigmentMaterial(
        '#5a7080',
        'assets/savoye/white_plaster_02_nor_gl.jpg',
        'assets/savoye/white_plaster_02_Rough.jpg',
        2, 2,
        { roughness: 0.80, metalness: 0.0, normalScale: new THREE.Vector2(0.30, 0.30) },
        { scale: 0.28, amount: 0.07, streakAmount: 0.03, baseDirtHeight: 0.35, baseDirtStrength: 0.10, skyBounce: 0.90, cacheId: 'en-slate' },
      ),
      blackSteel: this.pbr.createPaintedSteel('#1e2228', { roughness: 0.36, metalness: 0.72, cacheId: 'en-steel' }),
      oak: this.pbr.createWhiteOak(3, 2, '#c89b64'),
      terrazzo: this.pbr.createVenetianTerrazzo(6, 5),
      glass: this.pbr.createClearPlateGlass({ opacity: 0.28, color: '#94b6c8' }),
      curtain: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
        color: '#f0eadf',
        roughness: 0.92,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
      })),
      puristArt1: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ map: createPuristCanvasTexture(this.pbr, 1), roughness: 0.62 })),
      puristArt2: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ map: createPuristCanvasTexture(this.pbr, 2), roughness: 0.62 })),
      rugMat: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ map: createPuristRugTexture(this.pbr), roughness: 0.94 })),
      signMat: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ map: createEspritSignTexture(this.pbr, "L'ESPRIT NOUVEAU · 1925"), roughness: 0.50 })),
      rotundaSignMat: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ map: createEspritSignTexture(this.pbr, 'DIORAMA · PLAN VOISIN'), roughness: 0.50 })),
      lampGlow: this.lampGlowMat,
      lawnAccent: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#5c7c46', roughness: 0.92 })),
    };

    for (const def of ESPRIT_NOUVEAU_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    const campusRes = buildEspritNouveauCampus(this.layerGroups.site, this.pbr, mats);
    this.groundMesh = campusRes.groundMesh;
    this.leafInstMesh = campusRes.leafInstMesh;

    const archRes = buildEspritNouveauArchitecture(this.layerGroups, this.pbr, mats);
    this.interiorLights = archRes.interiorLights;
    this.oculusLeafMesh = archRes.oculusLeafMesh;

    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'esprit-nouveau-pavilion';
    for (const [key, grp] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(grp);
      else buildingGroup.add(grp);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(-1.2, 0.0, 9.2);
    this.root.add(this.scaleFigure);
    this.scene.add(this.root);

    this.sectionBox = new SectionBox(this.monumentGroup, this.renderer);
    this.scene.add(this.sectionBox.helperMesh);

    this.engine.markDirty();
    window.addEventListener('resize', this.onResize);
    document.addEventListener('keydown', this.onKeyDown, { capture: true });
    document.addEventListener('keyup', this.onKeyUp, { capture: true });
    this.loop();
  }

  setLayerVisible(key: string, visible: boolean) {
    if (this.layerGroups[key]) {
      this.layerGroups[key].visible = visible;
      this.engine.markDirty();
    }
  }

  setExploded(v: number) {
    this.layerGroups.cell.position.set(0, 0, 0);
    this.layerGroups.interior.position.set(v * 2.4, v * 1.6, 0);
    this.layerGroups.glazing.position.set(0, v * 1.8, v * 4.0);
    this.layerGroups.loggia.position.set(0, v * 4.6, 0);
    this.layerGroups.rotunda.position.set(-v * 4.8, v * 1.4, 0);
    this.layerGroups.signage.position.set(0, v * 3.0, -v * 2.4);
    this.engine.markDirty();
  }

  setScaleVisible(v: boolean) {
    this.scaleFigure.visible = v;
  }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      this.camera.fov = 56;
      this.camera.updateProjectionMatrix();
      this.controls.maxPolarAngle = Math.PI * 0.85;
      this.controls.minDistance = 0.5;
      this.camera.position.set(-2.8, 1.85, 8.6);
      this.controls.target.set(-2.6, 3.6, 0.2);
      this.controls.update();
      (document.activeElement as HTMLElement | null)?.blur?.();
    } else {
      this.camera.fov = 39;
      this.camera.updateProjectionMatrix();
      this.controls.maxPolarAngle = Math.PI * 0.78;
      this.controls.minDistance = 1.8;
      this.resetView();
    }
  }

  setTouchMove(x: number, y: number) {
    this.touchMove = { x, y };
  }

  setScanXRay(active: boolean) {
    if (this.scanActive === active) return;
    this.scanActive = active;
    if (active) {
      this.monumentGroup.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh || m.name.startsWith('georef-base-')) return;
        this.scanOrig.set(m, m.material);
        m.material = this.scanMat;
      });
    } else {
      for (const [m, orig] of this.scanOrig.entries()) m.material = orig;
      this.scanOrig.clear();
    }
    this.sectionBox.reapplyToCurrentMaterials();
  }

  setSectionEnabled(on: boolean) {
    this.sectionBox.setEnabled(on);
    this.engine.markDirty();
  }
  setSectionBounds(patch: Partial<SectionBoxBounds>) { this.sectionBox.setBounds(patch); }
  setSectionInverted(inv: boolean) { this.sectionBox.setInverted(inv); }
  resetSection() {
    this.sectionBox.reset();
    this.engine.markDirty();
  }
  getSectionState(): SectionBoxState { return this.sectionBox.getState(); }

  focusHotspot(pos: [number, number, number], target?: [number, number, number]) {
    this.camera.fov = 39;
    this.camera.updateProjectionMatrix();
    this.camGoal = {
      pos: new THREE.Vector3(...pos),
      target: new THREE.Vector3(...(target ?? [-1.4, 3.2, -0.4])),
    };
    this.movingUntil = performance.now() + 900;
  }

  setSunAngle(hourNorm: number) {
    this.engine.setSunAngle(hourNorm);
    const dayArc = Math.sin(THREE.MathUtils.clamp(hourNorm, 0.05, 0.95) * Math.PI);
    const dusk = Math.max(0, 1 - dayArc * 1.15);
    this.lampGlowMat.emissiveIntensity = 1.3 + dusk * 2.0;
    for (const pl of this.interiorLights) {
      pl.intensity = 7.5 + dusk * 15.0;
    }
  }

  resetView() {
    this.camera.fov = 39;
    this.camera.updateProjectionMatrix();
    this.camGoal = {
      pos: new THREE.Vector3(-16.8, 4.6, 20.5),
      target: new THREE.Vector3(-1.4, 3.2, -0.4),
    };
    this.movingUntil = performance.now() + 900;
  }

  private onKeyDown = (e: KeyboardEvent) => {
    this.keys.add(e.code);
    if (e.key) this.keys.add(e.key.toLowerCase());
    if (this.walking && ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
    }
  };
  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
    if (e.key) this.keys.delete(e.key.toLowerCase());
  };

  private onResize = () => {
    if (this.disposed) return;
    const w = Math.max(320, this.container.clientWidth || window.innerWidth);
    const h = Math.max(240, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.engine.resize(w, h);
  };

  private loop = () => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, this.clock.getDelta());
    if (this.scanActive) this.scanMat.uniforms.uTime.value = this.clock.elapsedTime;

    if (this.camGoal && !this.walking) {
      const k = 1 - Math.exp(-5.4 * dt);
      this.camera.position.lerp(this.camGoal.pos, k);
      this.controls.target.lerp(this.camGoal.target, k);
      if (this.camera.position.distanceTo(this.camGoal.pos) < 0.06) this.camGoal = null;
    }

    if (this.walking) {
      let fwd = 0;
      let strafe = 0;
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp') || this.keys.has('w')) fwd += 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown') || this.keys.has('s')) fwd -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight') || this.keys.has('d')) strafe += 1;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft') || this.keys.has('a')) strafe -= 1;
      fwd += this.touchMove.y;
      strafe += this.touchMove.x;
      if (fwd !== 0 || strafe !== 0) {
        const dir = new THREE.Vector3();
        this.camera.getWorldDirection(dir);
        dir.y = 0;
        dir.normalize();
        const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
        const nextX = this.camera.position.x + (dir.x * fwd + right.x * strafe) * 4.4 * dt;
        const nextZ = this.camera.position.z + (dir.z * fwd + right.z * strafe) * 4.4 * dt;
        const res = this.walkEngine.resolve(this.camera.position.x, this.camera.position.z, nextX, nextZ, this.camera.position.y);
        const dx = res.x - this.camera.position.x;
        const dy = res.y - this.camera.position.y;
        const dz = res.z - this.camera.position.z;
        this.camera.position.set(res.x, res.y, res.z);
        this.controls.target.x += dx;
        this.controls.target.y += dy;
        this.controls.target.z += dz;
        this.movingUntil = performance.now() + 180;
      }
    } else if (this.camera.position.y < 1.1) {
      this.camera.position.y = 1.1;
    }

    this.controls.update();
    const moving = performance.now() < this.movingUntil || !!this.camGoal || this.walking;
    this.engine.render(this.camera, {
      groundMesh: this.groundMesh,
      sectionActive: this.sectionBox.getState().enabled,
      scanActive: this.scanActive,
      inside: false,
      moving,
      hideDuringSkyBake: [this.leafInstMesh, this.oculusLeafMesh, this.sectionBox.helperMesh],
    });
  };

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this.onResize);
    document.removeEventListener('keydown', this.onKeyDown, { capture: true });
    document.removeEventListener('keyup', this.onKeyUp, { capture: true });
    this.setScanXRay(false);
    this.scanMat.dispose();
    this.sectionBox.dispose();
    disposeObject(this.root);
    this.pbr.dispose();
    this.controls.dispose();
    this.engine.dispose();
  }
}
