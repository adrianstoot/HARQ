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
import {
  buildCrownHallArchitecture,
  type CrownHallDoorHandle,
  type CrownHallMaterials,
} from './crownHallStructure';
import { buildCrownHallInterior } from './crownHallInterior';
import { buildCrownHallCampus } from './crownHallCampus';
import { CrownHallWalkEngine } from './crownHallWalk';

export { CROWN_HALL_HOTSPOTS, CROWN_HALL_LAYERS };

/**
 * Museum-Grade ArchViz Pro 3D Studio:
 * S. R. Crown Hall — IIT College of Architecture (Ludwig Mies van der Rohe, 1950–1956)
 *
 * Complete Real-World Chicago IIT Context + Interactive Architecture:
 *  - 46 real surveyed IFC/GIS building footprints & heights (OSM + City of Chicago Open Data) on real 2K Chicago orthophoto
 *  - Helmut Jahn Rowe Village, Rem Koolhaas Exelon Tube & MTCC, 21-story Galvin Tower, Siegel, Wishnick, Perlstein, Galvin Library & CTA "L"
 *  - 2K Clean-Cut Manicured Grass PBR + PantheonOptics 4x MSAA + 36-sample Contact AO + StudioSky + Live Planar Mirror Terrazzo
 *  - Automatic Proximity Opening Double Glass Entrance Doors (South & North) + Click-to-Toggle
 *  - Physical Wall, Core & Guardrail Collisions + Walkable 3-Level Elevation (Campus -> Floating Stairs -> Main Hall -> Basement Gallery!)
 */
export class CrownHallScene implements ArchvizSceneController {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly sectionBox: SectionBox;

  private engine: ArchvizPhotorealEngine;
  private pbr: ArchvizPhotoPbrLibrary;
  private walkEngine: CrownHallWalkEngine;
  private root = new THREE.Group();
  private monumentGroup = new THREE.Group();
  private layerGroups: Record<string, THREE.Group> = {};
  private scaleFigure: THREE.Group;
  private lawnMesh!: THREE.Mesh;
  private leafInstMesh!: THREE.InstancedMesh;
  private shrubInstMesh!: THREE.InstancedMesh;
  private floorReflector!: Reflector;
  private doors: CrownHallDoorHandle[] = [];
  private doorPickables: THREE.Object3D[] = [];
  private interiorLights: THREE.PointLight[] = [];
  private trofferMat!: THREE.MeshStandardMaterial;

  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private downPos = { x: 0, y: 0 };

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

    // 1) Crisp Real Chicago Partly-Cloudy Sky HDRI + 46 Real Surveyed 3D Chicago Campus Buildings!
    this.engine = new ArchvizPhotorealEngine(container, {
      skySpan: 92,
      exposure: 1.02,
      shadowExtent: 74,
      sunIntensity: 3.30,
      envIntensity: 0.46,
      initialSunNorm: 0.66,
      fogNear: 245,
      fogFar: 640,
      hdriPath: 'assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr',
    });
    this.renderer = this.engine.renderer;
    this.scene = this.engine.scene;

    // 2) Camera & Smooth Architectural OrbitControls — eye-level South-East Campus Promenade Hero matching real photography!
    this.camera = new THREE.PerspectiveCamera(38, w / h, 0.14, 900);
    this.camera.position.set(18.5, 3.1, 45.5);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.062;
    this.controls.target.set(0.0, 4.0, 12.0);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 1.6;
    this.controls.maxDistance = 285;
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
    // Crisp cool pale silver-cream travertine matching real Crown Hall floating treads (`media_1798801451391`, `1470984`)!
    travertineMat.color = new THREE.Color('#eae7df');

    // Crisp horizontal white Venetian blinds texture (mounted behind outer wing upper bays!)
    const blindCv = document.createElement('canvas');
    blindCv.width = 256;
    blindCv.height = 512;
    const bctx = blindCv.getContext('2d')!;
    bctx.fillStyle = '#e7e9eb';
    bctx.fillRect(0, 0, 256, 512);
    for (let y = 0; y < 512; y += 8) {
      bctx.fillStyle = '#f5f6f7';
      bctx.fillRect(0, y, 256, 4);
      bctx.fillStyle = '#b4bbc2';
      bctx.fillRect(0, y + 4, 256, 2);
      bctx.fillStyle = '#7e868e';
      bctx.fillRect(0, y + 6, 256, 1.5);
    }
    // Vertical blind lift cords
    bctx.fillStyle = 'rgba(130,136,142,0.55)';
    bctx.fillRect(58, 0, 3, 512);
    bctx.fillRect(196, 0, 3, 512);
    const blindTex = this.pbr.trackTexture(new THREE.CanvasTexture(blindCv));
    blindTex.colorSpace = THREE.SRGBColorSpace;
    blindTex.wrapS = blindTex.wrapT = THREE.RepeatWrapping;
    blindTex.repeat.set(6, 2);
    blindTex.anisotropy = 8;

    // Monocrystalline photovoltaic solar panel array texture matching real Crown Hall Google Earth roof (`media_1798801373427`)!
    const solarCv = document.createElement('canvas');
    solarCv.width = 512;
    solarCv.height = 256;
    const sctx = solarCv.getContext('2d')!;
    sctx.fillStyle = '#14233b';
    sctx.fillRect(0, 0, 512, 256);
    sctx.strokeStyle = '#6f87a6';
    sctx.lineWidth = 4;
    for (let x = 0; x <= 512; x += 64) { sctx.beginPath(); sctx.moveTo(x, 0); sctx.lineTo(x, 256); sctx.stroke(); }
    for (let y = 0; y <= 256; y += 64) { sctx.beginPath(); sctx.moveTo(0, y); sctx.lineTo(512, y); sctx.stroke(); }
    sctx.strokeStyle = 'rgba(170,198,230,0.32)';
    sctx.lineWidth = 1;
    for (let x = 16; x < 512; x += 16) { sctx.beginPath(); sctx.moveTo(x, 0); sctx.lineTo(x, 256); sctx.stroke(); }
    const solarTex = this.pbr.trackTexture(new THREE.CanvasTexture(solarCv));
    solarTex.colorSpace = THREE.SRGBColorSpace;
    solarTex.wrapS = solarTex.wrapT = THREE.RepeatWrapping;
    solarTex.repeat.set(3, 1);

    const mats: CrownHallMaterials = {
      steel: this.pbr.createPaintedSteel('#3a424d', { roughness: 0.34, metalness: 0.56, cacheId: 'ch-steel' }),
      steelDark: this.pbr.createPaintedSteel('#252b34', { roughness: 0.40, metalness: 0.50, cacheId: 'ch-steel-dark' }),
      stainless: this.pbr.createPigmentMaterial(
        '#cfd6de',
        'assets/v6/kamakura/surfaces/metal-n.webp',
        'assets/v6/kamakura/surfaces/metal-r.webp',
        4, 4,
        { roughness: 0.22, metalness: 0.88, envMapIntensity: 1.75 },
      ),
      travertine: travertineMat,
      terrazzo: this.pbr.createVenetianTerrazzo(18, 10),
      brassInlay: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
        color: '#bfa66f',
        metalness: 0.55,
        roughness: 0.52,
        envMapIntensity: 0.42,
      })),
      whiteOak: this.pbr.createWhiteOak(2, 1, '#f4c784'),
      oakReveal: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#5c3c1e', roughness: 0.78 })),
      concrete: this.pbr.createConcrete(6, 2, '#c8c4bc'),
      roofBallast: this.pbr.createRoofBallast(14, 8),
      roofMembrane: this.pbr.createSidewalkConcrete(12, 8, '#dad6ce'),
      solarPanel: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
        map: solarTex,
        roughness: 0.14,
        metalness: 0.42,
        envMapIntensity: 1.85,
      })),
      venetianBlinds: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
        map: blindTex,
        roughness: 0.74,
        metalness: 0.08,
        side: THREE.DoubleSide,
      })),
      acousticCeiling: this.pbr.createPigmentMaterial(
        '#f6f4ee',
        'assets/savoye/white_plaster_02_nor_gl.jpg',
        'assets/savoye/white_plaster_02_Rough.jpg',
        12, 8,
        {
          roughness: 0.90,
          normalScale: new THREE.Vector2(0.14, 0.14),
          emissive: new THREE.Color('#fff9ee'),
          emissiveIntensity: 0.20,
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

    // 5) Build Real 46-Building IFC/GIS Chicago Campus, Tectonic Architecture & Walkable Interior/Basement
    const campusRes = buildCrownHallCampus(this.scene, this.layerGroups.site, this.pbr, mats);
    this.lawnMesh = campusRes.lawnMesh;
    this.leafInstMesh = campusRes.leafInstMesh;
    this.shrubInstMesh = campusRes.shrubInstMesh;

    const archRes = buildCrownHallArchitecture(this.layerGroups, mats);
    this.interiorLights = archRes.interiorLights;
    this.floorReflector = archRes.floorReflector;
    this.doors = archRes.doors;
    this.doorPickables = archRes.doorPickables;

    buildCrownHallInterior(this.layerGroups.interior, mats);

    // 6) Physical Walk Collision & 3-Level Stair Engine linked live to Proximity Doors!
    this.walkEngine = new CrownHallWalkEngine(
      () => (this.doors.find((d) => d.portal === 'south')?.progress ?? 0) > 0.32,
      () => (this.doors.find((d) => d.portal === 'north')?.progress ?? 0) > 0.32,
    );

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

    // 7) Calibrated Free 6-Plane CAD Section Box
    this.sectionBox = new SectionBox(this.monumentGroup, this.renderer);
    this.scene.add(this.sectionBox.helperMesh);

    const domEl = this.renderer.domElement;
    domEl.addEventListener('pointerdown', this.onPointerDown);
    domEl.addEventListener('pointerup', this.onPointerUp);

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

  private isInsideHall(): boolean {
    const p = this.camera.position;
    return Math.abs(p.x) < HALF_L - 0.2 && Math.abs(p.z) < HALF_W - 0.2 && p.y > -1.8 && p.y < 7.4;
  }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      // Begin walk on the wide South hovering terrace aligned directly with the RIGHT brushed-stainless double-door portal (x = +1.52 m)!
      this.camera.fov = 56;
      this.camera.updateProjectionMatrix();
      this.controls.maxPolarAngle = Math.PI * 0.85;
      this.controls.minDistance = 0.4;
      this.camera.position.set(1.52, TERRACE_Y + 1.70, TERRACE_Z + 1.2);
      this.controls.target.set(1.52, TERRACE_Y + 1.70, TERRACE_Z - 3.0);
      this.walkEngine.syncFloorFromY(TERRACE_Y);
      this.controls.update();
      (document.activeElement as HTMLElement | null)?.blur?.();
    } else {
      this.camera.fov = 38;
      this.camera.updateProjectionMatrix();
      this.controls.maxPolarAngle = Math.PI * 0.494;
      this.controls.minDistance = 1.6;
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
      pos: new THREE.Vector3(18.5, 3.1, 45.5),
      target: new THREE.Vector3(0.0, 4.0, 12.0),
    };
    this.movingUntil = performance.now() + 900;
  }

  /** Clicking directly on any South or North glazed entrance door leaf latches/toggles the double doors! */
  private onPointerDown = (e: PointerEvent) => {
    this.downPos = { x: e.clientX, y: e.clientY };
  };

  private onPointerUp = (e: PointerEvent) => {
    if (Math.hypot(e.clientX - this.downPos.x, e.clientY - this.downPos.y) > 5) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.doorPickables, true);
    if (hits.length > 0) {
      const portal = hits[0].object.userData.crownDoorPortal as 'south' | 'north' | undefined;
      const d = this.doors.find((item) => item.portal === portal);
      if (d) {
        d.manualLatch = !d.manualLatch;
        this.movingUntil = performance.now() + 900;
      }
    }
  };

  /** Automatic Proximity Door Opener (BOTH left & right brushed-stainless double doors swing smoothly 86° outwards when approaching within 5.8 m!). */
  private updateDoors(dt: number): boolean {
    let anyMoving = false;
    const camP = this.camera.position;
    const maxAngle = THREE.MathUtils.degToRad(86);

    for (const d of this.doors) {
      const portalZ = d.sideSign * (HALF_W - 0.03);
      const dist = Math.hypot(camP.x, camP.z - portalZ);
      const verticalNear = Math.abs(camP.y - (MAIN_Y + 1.5)) < 4.5;
      const near = verticalNear && dist < (d.progress > 0.25 ? 8.2 : 6.8);
      const target = (near || d.manualLatch) ? 1 : 0;
      if (Math.abs(target - d.progress) > 0.002) {
        anyMoving = true;
        d.progress += (target - d.progress) * Math.min(1, dt * 5.8);
        const angle = d.progress * maxAngle;
        for (const pair of d.pairs) {
          pair.leftPivot.rotation.y = -d.sideSign * angle;
          pair.rightPivot.rotation.y = d.sideSign * angle;
        }
      }
    }
    return anyMoving;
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
    const now = performance.now();
    const dt = Math.min(0.05, this.clock.getDelta());
    if (this.scanActive) this.scanMat.uniforms.uTime.value = this.clock.elapsedTime;

    const doorsMoving = this.updateDoors(dt);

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
      if (this.keys.has('KeyW') || this.keys.has('w') || this.keys.has('ArrowUp')) fwd += 1;
      if (this.keys.has('KeyS') || this.keys.has('s') || this.keys.has('ArrowDown')) fwd -= 1;
      if (this.keys.has('KeyD') || this.keys.has('d') || this.keys.has('ArrowRight')) strafe += 1;
      if (this.keys.has('KeyA') || this.keys.has('a') || this.keys.has('ArrowLeft')) strafe -= 1;
      fwd += this.touchMove.y;
      strafe += this.touchMove.x;
      if (fwd !== 0 || strafe !== 0) {
        this.movingUntil = now + 140;
        const dir = new THREE.Vector3();
        this.camera.getWorldDirection(dir);
        dir.y = 0;
        dir.normalize();
        const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
        const speed = 5.4 * dt;
        const reqDx = (dir.x * fwd + right.x * strafe) * speed;
        const reqDz = (dir.z * fwd + right.z * strafe) * speed;

        // Physical architectural wall/door/core/guardrail collision solver!
        const solved = this.walkEngine.resolveMove(this.camera.position, reqDx, reqDz);
        const appliedDx = solved.x - this.camera.position.x;
        const appliedDz = solved.z - this.camera.position.z;
        this.camera.position.x = solved.x;
        this.camera.position.z = solved.z;
        this.controls.target.x += appliedDx;
        this.controls.target.z += appliedDz;

        const floorY = this.walkEngine.getFloorHeightAt(this.camera.position.x, this.camera.position.z);
        const targetEyeY = floorY + 1.70;
        const dy = (targetEyeY - this.camera.position.y) * Math.min(1, dt * 10);
        this.camera.position.y += dy;
        this.controls.target.y += dy;
      }
    }

    this.controls.update();

    const moving = now < this.movingUntil || !!this.camGoal || this.walking || doorsMoving;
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
    const domEl = this.renderer.domElement;
    domEl.removeEventListener('pointerdown', this.onPointerDown);
    domEl.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('resize', this.onResize);
    document.removeEventListener('keydown', this.onKeyDown, { capture: true });
    document.removeEventListener('keyup', this.onKeyUp, { capture: true });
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
