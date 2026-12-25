import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { setupPhysicalEnvironment, type EnvironmentHandle } from '@/core/EnvironmentSetup';
import { createPostFX, type PostFXHandle } from '@/core/PostFX';
import { SectionBox, type SectionBoxBounds, type SectionBoxState } from '@/modules/monument/SectionBox';
import { createArchitecturalScanMaterial } from '@/shaders/ScanMaterial';
import { disposeObject } from '@/utils/disposeScene';
import {
  buildSkyDome,
  createHumanScaleFigure,
  createTree,
  pbrBrick,
  pbrCastIron,
  pbrGlass,
  pbrGranite,
  pbrSandstone,
  pbrStonePlaza,
} from '@/three/shared/archvizMaterials';
import type { ArchvizHotspot, ArchvizLayerDef, ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';

/**
 * ArchViz Pro 3D Studio: Bauakademie (Karl Friedrich Schinkel, Berlin, 1831–1836).
 * Surveyed exact footprint: 46 × 46 m, uniform 8 × 8 structural bay grid, 4 storeys (~22.4 m tall).
 * Uses InstancedMesh for repeating structural pilasters, tripartite cast-iron windows,
 * segmental red-brick arch lintels & sculpted terracotta relief friezes on all 4 facades.
 */

export const BAUAKADEMIE_LAYERS: ArchvizLayerDef[] = [
  { key: 'plaza', es: 'Plaza Schinkelplatz', en: 'Schinkelplatz plaza' },
  { key: 'plinth', es: 'Zócalo y portales', en: 'Plinth & entry portals' },
  { key: 'grid', es: 'Retícula 8×8 de ladrillo', en: '8×8 brick structural grid' },
  { key: 'terracotta', es: 'Relieves de terracota', en: 'Terracotta relief friezes' },
  { key: 'windows', es: 'Ventanas tripartitas', en: 'Tripartite cast-iron windows' },
  { key: 'roof', es: 'Cornisa y cubierta', en: 'Cornice & roof parapet' },
];

export const BAUAKADEMIE_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'grid',
    labelEs: 'Retícula estructural 8×8 idéntica',
    labelEn: 'Uniform 8×8 structural grid',
    pos: [48, 16, 50],
    lookAt: [0, 10.5, 0],
    detailEs: 'Ocho crujías iguales en cada lado de 46 m. Schinkel elimina la jerarquía de fachadas clásicas anticipando el esqueleto moderno de Chicago y Mies.',
    detailEn: 'Eight uniform structural bays along all 46 m elevations foreshadowing the Chicago School frame.',
  },
  {
    id: 'windows',
    labelEs: 'Ventanas tripartitas de hierro fundido',
    labelEn: 'Tripartite cast-iron windows',
    pos: [12, 13, 40],
    lookAt: [5.5, 11.5, 22.8],
    detailEs: 'Grandes huecos adintelados en arco rebajado con carpintería metálica fina inspirados en las fábricas textiles de Manchester (1826).',
    detailEn: 'Wide segmental-arched openings with slender iron mullions inspired by Manchester mills.',
  },
  {
    id: 'terracotta',
    labelEs: 'Bandas de terracota esculpida',
    labelEn: 'Sculpted terracotta frieze bands',
    pos: [-12, 9.5, 38],
    lookAt: [-5.5, 8.2, 22.8],
    detailEs: 'Placas cerámicas narrando la historia del oficio de construir se incrustan bajo cada alféizar integrando escultura y fábrica.',
    detailEn: 'Ceramic relief panels depicting the craft of building sit cleanly beneath each window sill.',
  },
  {
    id: 'portals',
    labelEs: 'Portales pareados de acceso',
    labelEn: 'Paired main entry portals',
    pos: [2.5, 4.8, 37],
    lookAt: [0, 3.2, 23.0],
    detailEs: 'Doble portada centrada con jambas de terracota oscura en relieve y arco rebajado dando paso al vestíbulo de escaleras.',
    detailEn: 'Twin central doorways framed in dark sculpted terracotta beneath segmental brick arches.',
  },
  {
    id: 'cornice',
    labelEs: 'Cornisa de ménsulas y balaustrada',
    labelEn: 'Bracketed cornice & parapet',
    pos: [38, 28, 38],
    lookAt: [12, 20.5, 12],
    detailEs: 'Coronamiento horizontal continuo en ladrillo vidriado y piedra con acróteras de esquina que sustituye cualquier frontón clásico.',
    detailEn: 'Continuous horizontal brick-and-stone parapet replacing traditional classical pediments.',
  },
];

function createTerracottaFriezeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#8b3e28';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#c47b52';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 492, 108);
  for (let x = 28; x < 484; x += 56) {
    ctx.fillStyle = 'rgba(218,144,98,0.68)';
    ctx.beginPath(); ctx.ellipse(x + 18, 64, 14, 34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(60,22,12,0.55)'; ctx.lineWidth = 2; ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class BauakademieScene implements ArchvizSceneController {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly sectionBox: SectionBox;
  private env: EnvironmentHandle;
  private postFX: PostFXHandle;
  private root = new THREE.Group();
  private monumentGroup = new THREE.Group();
  private layerGroups: Record<string, THREE.Group> = {};
  private scaleFigure: THREE.Group;
  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 26, THREE.FrontSide);
  private scanOrig = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
  private scanActive = false;
  private walking = false;
  private keys = new Set<string>();
  private touchMove = { x: 0, y: 0 };
  private raf = 0;
  private clock = new THREE.Clock();
  private disposed = false;
  private camGoal: { pos: THREE.Vector3; target: THREE.Vector3 } | null = null;

  constructor(private container: HTMLElement) {
    const w = Math.max(320, container.clientWidth || window.innerWidth);
    const h = Math.max(240, container.clientHeight || window.innerHeight);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(w, h);
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#131b29');
    this.scene.fog = new THREE.FogExp2('#1c2636', 0.0052);

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.2, 340);
    this.camera.position.set(52, 22, 58);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(0, 10.5, 0);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 4.0;
    this.controls.maxDistance = 120;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.84,
      shadowMapSize: 2048,
      sunIntensity: 2.35,
    });
    this.env.sunLight.position.set(60, 44, 48);
    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);

    this.scene.add(buildSkyDome('berlin-morning'));

    const brick = pbrBrick({ base: '#9e4431', mortar: '#b8aa98', repeatX: 6, repeatY: 4, seed: 401 });
    const brickPierMat = pbrBrick({ base: '#8c3726', mortar: '#ab9c8a', repeatX: 1, repeatY: 4, seed: 402 });
    const granite = pbrGranite({ base: '#504b46', repeatX: 4, repeatY: 1, seed: 403 });
    const sandstone = pbrSandstone({ base: '#c4b191', repeatX: 2, repeatY: 1, seed: 404 });
    const plaza = pbrStonePlaza({ base: '#6f6b62', repeatX: 14, repeatY: 14, seed: 405 });
    const iron = pbrCastIron(0x23272c);
    const glass = pbrGlass(0x88adc4, 0.56);
    const friezeMat = new THREE.MeshStandardMaterial({
      map: createTerracottaFriezeTexture(),
      roughness: 0.72,
      metalness: 0.04,
    });
    const darkVoid = new THREE.MeshBasicMaterial({ color: 0x10141c });

    for (const def of BAUAKADEMIE_LAYERS) this.layerGroups[def.key] = new THREE.Group();

    const size = 46;
    const half = size / 2;
    const totalH = 22.0;

    // 1. Schinkelplatz ground plane & flanking Prussian trees
    const ground = new THREE.Mesh(new THREE.BoxGeometry(135, 0.6, 135), plaza);
    ground.position.y = -0.3; ground.receiveShadow = true;
    this.layerGroups.plaza.add(ground);
    [[-34, 24, 11.5, 11], [-36, -12, 12.2, 22], [35, 18, 10.8, 33], [36, -18, 11.8, 44]].forEach(
      ([tx, tz, th, sd]) => this.layerGroups.plaza.add(createTree(tx, tz, th, sd, 0x3f5437)),
    );

    // 2. Granite ground plinth & recessed core wall box + paired front portals
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(size + 0.8, 1.35, size + 0.8), granite);
    plinth.position.y = 0.675; plinth.castShadow = true; plinth.receiveShadow = true;
    this.layerGroups.plinth.add(plinth);
    const coreBox = new THREE.Mesh(new THREE.BoxGeometry(size - 0.7, totalH - 1.35, size - 0.7), brick);
    coreBox.position.y = 1.35 + (totalH - 1.35) / 2;
    coreBox.castShadow = true; coreBox.receiveShadow = true;
    this.layerGroups.grid.add(coreBox);

    // Paired central arched entry portals on South (+Z) facade
    for (const dx of [-3.2, 3.2]) {
      const pFrame = new THREE.Mesh(new THREE.BoxGeometry(3.8, 5.2, 0.65), friezeMat);
      pFrame.position.set(dx, 2.8, half + 0.08);
      const pDoor = new THREE.Mesh(new THREE.BoxGeometry(2.7, 4.4, 0.72), iron);
      pDoor.position.set(dx, 2.4, half + 0.1);
      this.layerGroups.plinth.add(pFrame, pDoor);
    }

    // 3. InstancedMesh 8×8 structural brick pilasters + stringcourses on all 4 facades
    const bays = 8;
    const bayW = size / bays; // 5.75 m per module
    const floorYs = [3.3, 8.6, 13.7, 18.6];
    const pierGeo = new THREE.BoxGeometry(1.12, totalH - 1.2, 0.72);
    const pierIM = new THREE.InstancedMesh(pierGeo, brickPierMat, (bays + 1) * 4);
    pierIM.castShadow = true; pierIM.receiveShadow = true;

    const winCount = bays * 4 * floorYs.length;
    const paneGeo = new THREE.BoxGeometry(3.9, 3.35, 0.18);
    const paneIM = new THREE.InstancedMesh(paneGeo, darkVoid, winCount);
    const glassGeo = new THREE.BoxGeometry(3.82, 3.25, 0.24);
    const glassIM = new THREE.InstancedMesh(glassGeo, glass, winCount);
    const sillGeo = new THREE.BoxGeometry(4.2, 0.24, 0.56);
    const sillIM = new THREE.InstancedMesh(sillGeo, sandstone, winCount);
    const mullionGeo = new THREE.BoxGeometry(0.14, 3.32, 0.34);
    const mullionIM = new THREE.InstancedMesh(mullionGeo, iron, winCount * 2);
    const friezeGeo = new THREE.BoxGeometry(4.0, 0.88, 0.28);
    const friezeIM = new THREE.InstancedMesh(friezeGeo, friezeMat, winCount);

    const dummy = new THREE.Object3D();
    let pi = 0, wi = 0, mi = 0;

    for (let side = 0; side < 4; side++) {
      const rotY = (side * Math.PI) / 2;
      const cos = Math.cos(rotY), sin = Math.sin(rotY);
      const place = (lx: number, ly: number, lz: number, target: THREE.Object3D) => {
        target.position.set(lx * cos + lz * sin, ly, -lx * sin + lz * cos);
        target.rotation.set(0, rotY, 0);
        target.updateMatrix();
      };

      // 9 vertical structural piers along each 46 m face
      for (let i = 0; i <= bays; i++) {
        const lx = -half + i * bayW;
        place(lx, 1.35 + (totalH - 1.2) / 2, half - 0.1, dummy);
        pierIM.setMatrixAt(pi++, dummy.matrix);
      }

      // 8 bays × 4 storeys of tripartite windows & terracotta friezes
      for (let b = 0; b < bays; b++) {
        const lx = -half + (b + 0.5) * bayW;
        for (let f = 0; f < floorYs.length; f++) {
          const ly = floorYs[f];
          place(lx, ly, half - 0.2, dummy);
          paneIM.setMatrixAt(wi, dummy.matrix);
          place(lx, ly, half - 0.14, dummy);
          glassIM.setMatrixAt(wi, dummy.matrix);
          place(lx, ly - 1.72, half + 0.04, dummy);
          sillIM.setMatrixAt(wi, dummy.matrix);
          // Terracotta narrative panel beneath upper-storey windows
          place(lx, ly - 2.32, half - 0.12, dummy);
          friezeIM.setMatrixAt(wi, dummy.matrix);
          // 2 delicate vertical iron mullions creating Schinkel's signature tripartite cadence
          for (const mx of [-0.95, 0.95]) {
            place(lx + mx, ly, half - 0.06, dummy);
            mullionIM.setMatrixAt(mi++, dummy.matrix);
          }
          wi++;
        }
      }
    }

    pierIM.instanceMatrix.needsUpdate = true;
    paneIM.instanceMatrix.needsUpdate = true;
    glassIM.instanceMatrix.needsUpdate = true;
    sillIM.instanceMatrix.needsUpdate = true;
    friezeIM.instanceMatrix.needsUpdate = true;
    mullionIM.instanceMatrix.needsUpdate = true;

    this.layerGroups.grid.add(pierIM);
    this.layerGroups.windows.add(paneIM, glassIM, sillIM, mullionIM);
    this.layerGroups.terracotta.add(friezeIM);

    // 4. Horizontal stringcourses between floors
    for (const fy of [6.05, 11.2, 16.25]) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(size + 0.36, 0.32, size + 0.36), sandstone);
      band.position.y = fy;
      this.layerGroups.grid.add(band);
    }

    // 5. Projecting Horizontal Cornice, Openwork Parapet & Roof Slabs
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(size + 1.4, 0.85, size + 1.4), sandstone);
    cornice.position.y = totalH + 0.42; cornice.castShadow = true; cornice.receiveShadow = true;
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(size + 0.5, 1.15, size + 0.5), brickPierMat);
    parapet.position.y = totalH + 1.35; parapet.castShadow = true;
    const innerRoof = new THREE.Mesh(new THREE.BoxGeometry(size - 2.6, 0.35, size - 2.6), granite);
    innerRoof.position.y = totalH + 0.95;
    // Recessed square Schinkel court skylight lightwell
    const courtGlass = new THREE.Mesh(new THREE.BoxGeometry(16, 0.5, 16), glass);
    courtGlass.position.y = totalH + 1.2;
    this.layerGroups.roof.add(cornice, parapet, innerRoof, courtGlass);

    Object.values(this.layerGroups).forEach((g) => this.monumentGroup.add(g));
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(10.5, 0, 27.5);
    this.root.add(this.scaleFigure);
    this.scene.add(this.root);

    this.sectionBox = new SectionBox(this.monumentGroup, this.renderer);
    this.scene.add(this.sectionBox.helperMesh);

    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    this.loop();
  }

  setLayerVisible(key: string, visible: boolean) {
    if (this.layerGroups[key]) this.layerGroups[key].visible = visible;
  }

  setExploded(v: number) {
    this.layerGroups.terracotta.position.y = v * 1.4;
    this.layerGroups.windows.position.y = v * 2.2;
    this.layerGroups.roof.position.y = v * 8.5;
  }

  setScaleVisible(v: boolean) { this.scaleFigure.visible = v; }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      this.camera.position.set(0, 1.72, 34);
      this.controls.target.set(0, 8, 0);
      this.controls.update();
    } else {
      this.resetView();
    }
  }

  setTouchMove(x: number, y: number) { this.touchMove = { x, y }; }

  setScanXRay(active: boolean) {
    if (this.scanActive === active) return;
    this.scanActive = active;
    if (active) {
      this.monumentGroup.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        this.scanOrig.set(m, m.material);
        m.material = this.scanMat;
      });
    } else {
      for (const [m, orig] of this.scanOrig.entries()) m.material = orig;
      this.scanOrig.clear();
    }
    this.sectionBox.reapplyToCurrentMaterials();
  }

  setSectionEnabled(on: boolean) { this.sectionBox.setEnabled(on); }
  setSectionBounds(patch: Partial<SectionBoxBounds>) { this.sectionBox.setBounds(patch); }
  setSectionInverted(inv: boolean) { this.sectionBox.setInverted(inv); }
  resetSection() { this.sectionBox.reset(); }
  getSectionState(): SectionBoxState { return this.sectionBox.getState(); }

  focusHotspot(pos: [number, number, number], target?: [number, number, number]) {
    this.camGoal = { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...(target ?? [0, 10.5, 0])) };
  }

  setSunAngle(hourNorm: number) { this.env.setSunAngle(hourNorm); }

  resetView() {
    this.camGoal = { pos: new THREE.Vector3(52, 22, 58), target: new THREE.Vector3(0, 10.5, 0) };
  }

  private onKeyDown = (e: KeyboardEvent) => { this.keys.add(e.code); };
  private onKeyUp = (e: KeyboardEvent) => { this.keys.delete(e.code); };
  private onResize = () => {
    if (this.disposed) return;
    const w = Math.max(320, this.container.clientWidth || window.innerWidth);
    const h = Math.max(240, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.postFX.resize(w, h);
  };

  private loop = () => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, this.clock.getDelta());
    if (this.scanActive) this.scanMat.uniforms.uTime.value = this.clock.elapsedTime;

    if (this.camGoal && !this.walking) {
      const k = 1 - Math.exp(-5 * dt);
      this.camera.position.lerp(this.camGoal.pos, k);
      this.controls.target.lerp(this.camGoal.target, k);
      if (this.camera.position.distanceTo(this.camGoal.pos) < 0.08) this.camGoal = null;
    }

    if (this.walking) {
      let fwd = 0, strafe = 0;
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) fwd += 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) fwd -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) strafe += 1;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) strafe -= 1;
      fwd += this.touchMove.y; strafe += this.touchMove.x;
      if (fwd !== 0 || strafe !== 0) {
        const dir = new THREE.Vector3(); this.camera.getWorldDirection(dir); dir.y = 0; dir.normalize();
        const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
        const move = new THREE.Vector3().addScaledVector(dir, fwd * 6.5 * dt).addScaledVector(right, strafe * 6.5 * dt);
        this.camera.position.add(move); this.controls.target.add(move);
        this.camera.position.y = 1.72;
      }
    }

    this.controls.update();
    this.postFX.composer.render();
  };

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    this.setScanXRay(false);
    this.scanMat.dispose();
    this.sectionBox.dispose();
    disposeObject(this.root);
    this.controls.dispose();
    this.postFX.dispose();
    this.env.dispose();
    this.renderer.renderLists.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
