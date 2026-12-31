import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { SectionBox, type SectionBoxBounds, type SectionBoxState } from '@/modules/monument/SectionBox';
import { createArchitecturalScanMaterial } from '@/shaders/ScanMaterial';
import { disposeObject } from '@/utils/disposeScene';
import { createHumanScaleFigure } from '@/three/shared/archvizMaterials';
import { ArchvizPhotorealEngine } from '@/three/shared/archvizPhotorealEngine';
import { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import type { ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';
import {
  CROWN_HALL_HOTSPOTS,
  CROWN_HALL_LAYERS,
  HALF_L,
  HALF_W,
  MAIN_Y,
  TERRACE_Y,
  TERRACE_Z,
} from './crownHallConstants';
import { buildCrownHallArchitecture, type CrownHallMaterials } from './crownHallStructure';
import { buildCrownHallInterior } from './crownHallInterior';
import { buildCrownHallCampus } from './crownHallCampus';

export { CROWN_HALL_HOTSPOTS, CROWN_HALL_LAYERS };

/**
 * Photo-Matched Museum-Grade ArchViz Pro 3D Studio:
 * S. R. Crown Hall — IIT College of Architecture (Ludwig Mies van der Rohe, 1950–1956)
 *
 * Calibrated directly against real IIT Chicago photography:
 *  - Real Poly Haven CC0 1K–2K photographic PBR maps + PantheonOptics 4x MSAA + 36-sample Contact AO + StudioSky
 *  - Live Fresnel Planar Mirror Reflection (`Reflector`) over 2K Venetian terrazzo floor
 *  - Real floor stairwell cutout voids descending into illuminated lower gallery
 *  - Seamless pure-white acoustic plaster ceiling with architectural downlights (zero fake ceiling grid bars)
 *  - Smooth-outer / frosted-inner dual glazing catching crisp sky & tree reflections + golden honey oak cores
 *  - Thick floating monolithic Roman travertine stairs, concrete perimeter apron & towering 15–18 m Chicago trees
 */
export class CrownHallScene implements ArchvizSceneController {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly sectionBox: SectionBox;

  private engine: ArchvizPhotorealEngine;
  private pbr: ArchvizPhotoPbrLibrary;
  private root = new THREE.Group();
  private monumentGroup = new THREE.Group();
  private layerGroups: Record<string, THREE.Group> = {};
  private scaleFigure: THREE.Group;
  private lawnMesh!: THREE.Mesh;
  private leafInstMesh!: THREE.InstancedMesh;
  private shrubInstMesh!: THREE.InstancedMesh;
  private floorReflector!: Reflector;
  private interiorLights: THREE.PointLight[] = [];
  private trofferMat!: THREE.MeshStandardMaterial;

  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, -2, 12, THREE.FrontSide);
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

    // 1) Crisp Sunny Chicago Daylight ArchViz Photoreal Engine
    this.engine = new ArchvizPhotorealEngine(container, {
      skySpan: 86,
      exposure: 1.02,
      shadowExtent: 66,
      sunIntensity: 3.30,
      envIntensity: 0.46,
      initialSunNorm: 0.66, // Radiant afternoon Chicago sun raking South travertine stairs & plate girders
      fogNear: 155,
      fogFar: 420,
    });
    this.renderer = this.engine.renderer;
    this.scene = this.engine.scene;

    // 2) Camera & Smooth Architectural OrbitControls
    this.camera = new THREE.PerspectiveCamera(38, w / h, 0.14, 620);
    this.camera.position.set(32.0, 4.6, 51.0);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.062;
    this.controls.target.set(-2.0, 4.1, 2.0);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 1.6;
    this.controls.maxDistance = 195;
    this.controls.addEventListener('change', () => { this.movingUntil = performance.now() + 180; });
    this.controls.addEventListener('start', () => { this.camGoal = null; });
    this.controls.update();

    // 3) Real Photographic CC0 PBR Material Library wired to 12-direction StudioSky occlusion
    this.pbr = new ArchvizPhotoPbrLibrary(this.engine.skyAtlas, () => {
      this.engine.markDirty();
    });

    const trofferMat = this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
      color: '#fffbf2',
      emissive: new THREE.Color('#ffe5b4'),
      emissiveIntensity: 1.65,
      roughness: 0.20,
    }));
    this.trofferMat = trofferMat;

    const travertineMat = this.pbr.createRomanTravertine(3, 2);
    travertineMat.color = new THREE.Color('#ece0c8'); // luminous pale honed cream Roman travertine!

    const mats: CrownHallMaterials = {
      steel: this.pbr.createPaintedSteel('#343a44', { roughness: 0.34, metalness: 0.56, cacheId: 'ch-steel' }),
      steelDark: this.pbr.createPaintedSteel('#242932', { roughness: 0.40, metalness: 0.50, cacheId: 'ch-steel-dark' }),
      travertine: travertineMat,
      terrazzo: this.pbr.createVenetianTerrazzo(18, 10),
      brassInlay: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
        color: '#bfa66f',
        metalness: 0.55,
        roughness: 0.52,
        envMapIntensity: 0.42,
      })),
      // Radiant golden-honey quarter-sawn white oak matching real Crown Hall interior photographs!
      whiteOak: this.pbr.createWhiteOak(2, 1, '#f4c784'),
      oakReveal: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#5c3c1e', roughness: 0.78 })),
      concrete: this.pbr.createConcrete(6, 2, '#c8c4bc'),
      roofBallast: this.pbr.createRoofBallast(14, 8),
      // Seamless pure luminous white sprayed acoustic plaster ceiling
      acousticCeiling: this.pbr.createPigmentMaterial(
        '#f6f4ee',
        'assets/savoye/white_plaster_02_nor_gl.jpg',
        'assets/savoye/white_plaster_02_Rough.jpg',
        12, 8,
        {
          roughness: 0.90,
          normalScale: new THREE.Vector2(0.14, 0.14),
          emissive: new THREE.Color('#fff9ee'),
          emissiveIntensity: 0.20, // subtle soft architectural daylight bounce across white acoustic plaster!
        },
      ),
      clearGlass: this.pbr.createClearPlateGlass({ opacity: 0.29, color: '#8ab0c4' }),
      frostedGlass: this.pbr.createSandblastedGlass({ opacity: 0.54, color: '#8fa3a6' }),
      basementGlass: this.pbr.createReflectiveWindowGlass('#1a242c'),
      chrome: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
        color: '#e8edf2',
        metalness: 0.96,
        roughness: 0.10,
        envMapIntensity: 1.9,
      })),
      leather: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
        color: '#1b1a19',
        roughness: 0.34,
        metalness: 0.06,
        envMapIntensity: 1.1,
      })),
      birchTop: this.pbr.createWhiteOak(1, 1, '#e8cfa6'),
      boardWhite: this.pbr.createPigmentMaterial(
        '#f2efe8',
        'assets/savoye/white_plaster_02_nor_gl.jpg',
        'assets/savoye/white_plaster_02_Rough.jpg',
        2, 2, { roughness: 0.84 },
      ),
      troffer: trofferMat,
      basementWall: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
        color: '#ece6da',
        emissive: new THREE.Color('#fff0d2'),
        emissiveIntensity: 0.32,
        roughness: 0.86,
      })),
      basementGlow: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
        color: '#f0dfbe',
        emissive: new THREE.Color('#ffd38c'),
        emissiveIntensity: 0.62,
        roughness: 0.70,
      })),
      darkVoid: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
        color: '#111418',
        roughness: 0.96,
      })),
    };

    // 4) Initialize all 7 architectural layers
    for (const def of CROWN_HALL_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    // 5) Build Modular Campus, Tectonic Architecture & Universal Space Interior
    const campusRes = buildCrownHallCampus(this.scene, this.layerGroups.site, this.pbr, mats);
    this.lawnMesh = campusRes.lawnMesh;
    this.leafInstMesh = campusRes.leafInstMesh;
    this.shrubInstMesh = campusRes.shrubInstMesh;

    const archRes = buildCrownHallArchitecture(this.layerGroups, mats);
    this.interiorLights = archRes.interiorLights;
    this.floorReflector = archRes.floorReflector;

    buildCrownHallInterior(this.layerGroups.interior, mats);

    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'crown-hall-building';
    for (const [key, grp] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(grp);
      else buildingGroup.add(grp);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(4.6, TERRACE_Y, TERRACE_Z + 0.6);
    this.root.add(this.scaleFigure);
    this.scene.add(this.root);

    // 6) Calibrated Free 6-Plane CAD Section Box
    this.sectionBox = new SectionBox(this.monumentGroup, this.renderer);
    this.scene.add(this.sectionBox.helperMesh);

    this.engine.markDirty();
    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    this.loop();
  }

  setLayerVisible(key: string, visible: boolean) {
    if (this.layerGroups[key]) {
      this.layerGroups[key].visible = visible;
      this.engine.markDirty();
    }
  }

  setExploded(v: number) {
    this.layerGroups.basement.position.y = -v * 3.2;
    this.layerGroups.plinth.position.y = 0;
    this.layerGroups.interior.position.y = v * 2.2;
    this.layerGroups.curtainwall.position.y = v * 5.4;
    this.layerGroups.roof.position.y = v * 9.2;
    this.layerGroups.portals.position.y = v * 13.8;
    this.floorReflector.visible = v < 0.02 && !this.scanActive;
    this.engine.markDirty();
  }

  setScaleVisible(v: boolean) {
    this.scaleFigure.visible = v;
  }

  private getFloorHeightAt(x: number, z: number): number {
    if (Math.abs(x) <= HALF_L - 0.3 && Math.abs(z) <= HALF_W - 0.3) return MAIN_Y;
    if (Math.abs(x) <= 4.4 && z > HALF_W - 0.3 && z <= HALF_W + 2.65) {
      const f = THREE.MathUtils.clamp((z - HALF_W) / 2.6, 0, 1);
      return THREE.MathUtils.lerp(MAIN_Y, TERRACE_Y, f);
    }
    if (Math.abs(x) <= 7.2 && z > HALF_W + 2.6 && z <= HALF_W + 9.4) return TERRACE_Y;
    if (Math.abs(x) <= 4.4 && z > HALF_W + 9.4 && z <= HALF_W + 12.1) {
      const f = THREE.MathUtils.clamp((z - (HALF_W + 9.4)) / 2.6, 0, 1);
      return THREE.MathUtils.lerp(TERRACE_Y, 0.04, f);
    }
    return 0.04;
  }

  private isInsideHall(): boolean {
    const p = this.camera.position;
    return Math.abs(p.x) < HALF_L - 0.2 && Math.abs(p.z) < HALF_W - 0.2 && p.y > MAIN_Y - 0.2 && p.y < 7.4;
  }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      this.camera.fov = 56;
      this.camera.updateProjectionMatrix();
      this.camera.position.set(0, MAIN_Y + 1.70, 14.4);
      this.controls.target.set(0, MAIN_Y + 1.70, 4.0);
      this.controls.update();
    } else {
      this.camera.fov = 38;
      this.camera.updateProjectionMatrix();
      this.resetView();
    }
  }

  setTouchMove(x: number, y: number) {
    this.touchMove = { x, y };
  }

  setScanXRay(active: boolean) {
    if (this.scanActive === active) return;
    this.scanActive = active;
    this.floorReflector.visible = !active;
    if (active) {
      this.monumentGroup.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh || m === this.floorReflector || m.name.startsWith('georef-base-')) return;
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
    this.floorReflector.visible = !on && !this.scanActive;
    this.engine.markDirty();
  }

  setSectionBounds(patch: Partial<SectionBoxBounds>) {
    this.sectionBox.setBounds(patch);
  }

  setSectionInverted(inv: boolean) {
    this.sectionBox.setInverted(inv);
  }

  resetSection() {
    this.sectionBox.reset();
    this.floorReflector.visible = !this.scanActive;
    this.engine.markDirty();
  }

  getSectionState(): SectionBoxState {
    return this.sectionBox.getState();
  }

  focusHotspot(pos: [number, number, number], target?: [number, number, number]) {
    const insideTarget = Math.abs(pos[0]) < HALF_L - 0.5 && Math.abs(pos[2]) < HALF_W - 0.5 && pos[1] < 7.2;
    this.camera.fov = insideTarget ? 54 : 38;
    this.camera.updateProjectionMatrix();
    this.camGoal = {
      pos: new THREE.Vector3(...pos),
      target: new THREE.Vector3(...(target ?? [0, 4.4, 0])),
    };
    this.movingUntil = performance.now() + 900;
  }

  setSunAngle(hourNorm: number) {
    this.engine.setSunAngle(hourNorm);
    const dayArc = Math.sin(THREE.MathUtils.clamp(hourNorm, 0.05, 0.95) * Math.PI);
    const duskFactor = Math.max(0, 1 - dayArc * 1.15);
    this.trofferMat.emissiveIntensity = 1.45 + duskFactor * 1.85;
    for (const pl of this.interiorLights) {
      pl.intensity = 8.4 + duskFactor * 11.5;
    }
  }

  resetView() {
    this.camera.fov = 38;
    this.camera.updateProjectionMatrix();
    this.camGoal = {
      pos: new THREE.Vector3(32.0, 4.6, 51.0),
      target: new THREE.Vector3(-2.0, 4.1, 2.0),
    };
    this.movingUntil = performance.now() + 900;
  }

  private onKeyDown = (e: KeyboardEvent) => { this.keys.add(e.code); };
  private onKeyUp = (e: KeyboardEvent) => { this.keys.delete(e.code); };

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
    const now = performance.now();
    const dt = Math.min(0.05, this.clock.getDelta());
    if (this.scanActive) this.scanMat.uniforms.uTime.value = this.clock.elapsedTime;

    if (this.camGoal && !this.walking) {
      const k = 1 - Math.exp(-5.4 * dt);
      this.camera.position.lerp(this.camGoal.pos, k);
      this.controls.target.lerp(this.camGoal.target, k);
      this.movingUntil = now + 120;
      if (this.camera.position.distanceTo(this.camGoal.pos) < 0.05) this.camGoal = null;
    }

    if (this.walking) {
      let fwd = 0;
      let strafe = 0;
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) fwd += 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) fwd -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) strafe += 1;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) strafe -= 1;
      fwd += this.touchMove.y;
      strafe += this.touchMove.x;
      if (fwd !== 0 || strafe !== 0) {
        this.movingUntil = now + 140;
        const dir = new THREE.Vector3();
        this.camera.getWorldDirection(dir);
        dir.y = 0;
        dir.normalize();
        const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
        const move = new THREE.Vector3()
          .addScaledVector(dir, fwd * 6.5 * dt)
          .addScaledVector(right, strafe * 6.5 * dt);
        this.camera.position.add(move);
        this.controls.target.add(move);
        const floorY = this.getFloorHeightAt(this.camera.position.x, this.camera.position.z);
        const targetEyeY = floorY + 1.70;
        const dy = (targetEyeY - this.camera.position.y) * Math.min(1, dt * 10);
        this.camera.position.y += dy;
        this.controls.target.y += dy;
      }
    }

    this.controls.update();

    const moving = now < this.movingUntil || !!this.camGoal || this.walking;
    this.engine.render(this.camera, {
      groundMesh: this.lawnMesh,
      sectionActive: this.sectionBox.getState().enabled,
      scanActive: this.scanActive,
      inside: this.isInsideHall(),
      moving,
      hideDuringSkyBake: [this.leafInstMesh, this.shrubInstMesh, this.floorReflector, this.sectionBox.helperMesh],
    });
  };

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    this.setScanXRay(false);
    this.floorReflector.dispose();
    this.scanMat.dispose();
    this.sectionBox.dispose();
    disposeObject(this.root);
    this.pbr.dispose();
    this.controls.dispose();
    this.engine.dispose();
  }
}
