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
  pbrBronze,
  pbrGildedGold,
  pbrGlass,
  pbrSandstone,
  pbrStonePlaza,
  pbrStucco,
} from '@/three/shared/archvizMaterials';
import type { ArchvizHotspot, ArchvizLayerDef, ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';

/**
 * ArchViz Pro 3D Studio: Vienna Secession Building (Joseph Maria Olbrich, 1897–1898).
 * Highlights:
 *  - Pure white battered Secessionist exhibition hall & monumental entrance pylons
 *  - Inscribed frieze: "DER ZEIT IHRE KUNST / DER KUNST IHRE FREIHEIT" + VER SACRUM
 *  - Openwork gilded bronze laurel-leaf dome ("Goldenes Krauthappel") built with InstancedMesh (~520 golden leaves)
 *  - Recessed gilded foliate entrance portal, twin bronze tripod basins & wide limestone steps
 *  - Rear glass-roofed flexible gallery wing with skylight clerestory
 */

export const SEZESSION_LAYERS: ArchvizLayerDef[] = [
  { key: 'plaza', es: 'Plaza y escalinata', en: 'Plaza & grand steps' },
  { key: 'pylons', es: 'Pilonos y portal dorado', en: 'Pylons & gilded portal' },
  { key: 'gallery', es: 'Sala cúbica expositiva', en: 'Exhibition hall cube' },
  { key: 'frieze', es: 'Friso y lema secesionista', en: 'Secession frieze & motto' },
  { key: 'dome', es: 'Cúpula calada de laureles', en: 'Gilded laurel dome' },
  { key: 'skylight', es: 'Lucernarios de sala', en: 'Skylight gallery roof' },
];

export const SEZESSION_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'dome',
    labelEs: 'Cúpula calada de laureles dorados',
    labelEn: 'Gilded laurel-leaf dome',
    pos: [9.5, 16.5, 17.5],
    lookAt: [0, 14.2, 4.2],
    detailEs: 'Esfera metálica hueca cubierta por miles de hojas de laurel en bronce dorado, conocida popularmente como «el repollo dorado».',
    detailEn: 'Openwork metallic sphere clad in thousands of gilded bronze laurel leaves.',
  },
  {
    id: 'motto',
    labelEs: 'Lema «A cada época su arte…»',
    labelEn: 'Secession motto inscription',
    pos: [0, 10.6, 17.8],
    lookAt: [0, 9.8, 5.2],
    detailEs: '«Der Zeit ihre Kunst, der Kunst ihre Freiheit» grabado en oro sobre el dintel de acceso como manifiesto de independencia creativa.',
    detailEn: '“To every age its art, to art its freedom” inscribed in gold above the portal.',
  },
  {
    id: 'portal',
    labelEs: 'Portal rehundido y relieve foliar',
    labelEn: 'Recessed foliate portal',
    pos: [0, 3.2, 13.8],
    lookAt: [0, 3.4, 4.8],
    detailEs: 'Dos pilonos ataludados en blanco puro enmarcan el zaguán sombreado ornamentado con coronas y guirnaldas vegetales doradas.',
    detailEn: 'Pure white battered pylons frame the recessed portal adorned with gilded wreaths.',
  },
  {
    id: 'hall',
    labelEs: 'Cubos blancos ciegos y luz cenital',
    labelEn: 'Windowless white cubes & skylights',
    pos: [-22, 8.8, 12],
    lookAt: [-6, 5.2, -3.5],
    detailEs: 'Muros continuos sin ventanas pensados como «cubo blanco» pionero con iluminación cenital y tabiques móviles (sede del Friso de Beethoven).',
    detailEn: 'Continuous windowless exhibition volumes foreshadowing the modern white-cube museum.',
  },
  {
    id: 'steps',
    labelEs: 'Escalinata ceremonial y trípodes',
    labelEn: 'Ceremonial stair & bronze tripods',
    pos: [12.5, 3.0, 18.2],
    lookAt: [0, 1.4, 9.2],
    detailEs: 'Basamento escalonado en piedra caliza flanqueado por cuencos-trípode de bronce que elevan el pabellón sobre el bulevar de la Karlsplatz.',
    detailEn: 'Stepped limestone plinth flanked by bronze basins elevating the pavilion above Karlsplatz.',
  },
];

function makeInscriptionTexture(textTop: string, textBottom: string): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 192;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#efe9dc';
  ctx.fillRect(0, 0, 1024, 192);
  ctx.strokeStyle = '#7e5c1b';
  ctx.lineWidth = 8;
  ctx.strokeRect(14, 14, 996, 164);
  ctx.fillStyle = '#5c4110';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText(textTop, 512, 70);
  ctx.font = 'bold 50px Georgia, serif';
  ctx.fillText(textBottom, 512, 130);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class SezessionScene implements ArchvizSceneController {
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
  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 18, THREE.FrontSide);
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
    this.scene.background = new THREE.Color('#131926');
    this.scene.fog = new THREE.FogExp2('#1c2434', 0.0075);

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 280);
    this.camera.position.set(22.5, 11.4, 38.0);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(0, 8.6, 1.5);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 3.0;
    this.controls.maxDistance = 76;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.78,
      shadowMapSize: 2048,
      sunIntensity: 2.25,
    });
    this.env.sunLight.position.set(32, 20, 22);
    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);

    this.scene.add(buildSkyDome('mediterranean-dusk'));

    const white = pbrStucco({ color: '#f0ece2', roughness: 0.78, seed: 301 });
    const stone = pbrSandstone({ base: '#c9c1b2', repeatX: 3, repeatY: 1, seed: 302 });
    const plaza = pbrStonePlaza({ base: '#706c64', repeatX: 10, repeatY: 10, seed: 303 });
    const gold = pbrGildedGold(0xdfba5c);
    const bronze = pbrBronze(0x4a3d2d, 0.34);
    const glass = pbrGlass(0xb8d4e6, 0.42);
    const leafDark = new THREE.MeshStandardMaterial({ color: 0x3f5438, roughness: 0.9 });

    for (const def of SEZESSION_LAYERS) this.layerGroups[def.key] = new THREE.Group();

    const addBox = (grp: THREE.Group, w0: number, h0: number, d0: number, x: number, y: number, z: number, mat: THREE.Material) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w0, h0, d0), mat);
      m.position.set(x, y, z);
      m.castShadow = true; m.receiveShadow = true;
      grp.add(m);
      return m;
    };

    // 1. Karlsplatz plaza, wide steps, plinth, bronze basins & Vienna park trees
    addBox(this.layerGroups.plaza, 80, 0.5, 72, 0, -0.25, 0, plaza);
    // Low limestone perimeter plinth base
    addBox(this.layerGroups.plaza, 25.5, 1.35, 28.5, 0, 0.675, -1.5, stone);
    // Wide ceremonial entrance staircase (6 steps)
    for (let i = 0; i < 6; i++) {
      addBox(this.layerGroups.plaza, 8.6 + (5 - i) * 0.4, 0.22, 1.4, 0, 0.11 + i * 0.22, 12.2 - i * 0.45, stone);
    }
    // Flanking bronze tripod planters & golden hedges
    for (const sx of [-5.8, 5.8]) {
      addBox(this.layerGroups.plaza, 2.2, 1.2, 2.2, sx, 1.85, 10.6, stone);
      const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.52, 0.55, 18), bronze);
      basin.position.set(sx, 2.75, 10.6); basin.castShadow = true;
      const shrub = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 1), leafDark);
      shrub.position.set(sx, 3.35, 10.6); shrub.scale.set(1.1, 0.72, 1.1);
      this.layerGroups.plaza.add(basin, shrub);
    }
    [[-21, 9, 8.8, 12], [-22, -6, 9.6, 17], [21, 8, 8.6, 23], [22, -7, 9.4, 29]].forEach(
      ([tx, tz, th, sd]) => this.layerGroups.plaza.add(createTree(tx, tz, th, sd, 0x42563a)),
    );

    const baseY = 1.35;

    // 2. Monumental Front Entrance Pylons (4 battered corner buttresses framing recessed portal)
    addBox(this.layerGroups.pylons, 4.8, 12.2, 3.6, -4.7, baseY + 6.1, 6.2, white);
    addBox(this.layerGroups.pylons, 4.8, 12.2, 3.6, 4.7, baseY + 6.1, 6.2, white);
    // Flanking lower wing blocks left & right
    addBox(this.layerGroups.pylons, 5.8, 8.6, 5.6, -9.2, baseY + 4.3, 4.8, white);
    addBox(this.layerGroups.pylons, 5.8, 8.6, 5.6, 9.2, baseY + 4.3, 4.8, white);
    // Recessed portal canopy, dark bronze double entrance doors & gilded foliate wreath frame
    addBox(this.layerGroups.pylons, 5.6, 5.2, 2.4, 0, baseY + 7.2, 6.0, white);
    addBox(this.layerGroups.pylons, 3.6, 4.6, 0.28, 0, baseY + 2.3, 4.85, bronze);
    const doorSeam = new THREE.Mesh(new THREE.BoxGeometry(0.1, 4.6, 0.34), gold);
    doorSeam.position.set(0, baseY + 2.3, 4.88);
    this.layerGroups.pylons.add(doorSeam);
    // Flanking gilded decorative pilasters around doorway
    for (const dx of [-2.25, 2.25]) {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.38, 5.4, 0.22), gold);
      pil.position.set(dx, baseY + 2.7, 5.1);
      this.layerGroups.pylons.add(pil);
    }
    const archWreath = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.14, 10, 28, Math.PI), gold);
    archWreath.position.set(0, baseY + 4.5, 5.05);
    this.layerGroups.pylons.add(archWreath);

    // 3. Rear Pure White Exhibition Hall Cube (windowless modern white-cube gallery)
    addBox(this.layerGroups.gallery, 23.2, 8.4, 18.8, 0, baseY + 4.2, -5.8, white);
    // Subtle corner vertical golden accent strips on side facades
    for (const sx of [-11.65, 11.65]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 7.6, 0.42), gold);
      strip.position.set(sx, baseY + 4.1, 2.6);
      this.layerGroups.gallery.add(strip);
      const backStrip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 7.6, 0.42), gold);
      backStrip.position.set(sx, baseY + 4.1, -14.2);
      this.layerGroups.gallery.add(backStrip);
    }

    // 4. Secessionist Golden Frieze, Upper Laurel Wreaths & Inscribed Motto Plaque (sized cleanly inside pylon gap!)
    const mottoTex = makeInscriptionTexture('DER ZEIT IHRE KUNST', 'DER KUNST IHRE FREIHEIT');
    const mottoMat = new THREE.MeshStandardMaterial({ map: mottoTex, roughness: 0.52, metalness: 0.1 });
    const mottoPlate = new THREE.Mesh(new THREE.BoxGeometry(4.45, 0.96, 0.14), mottoMat);
    mottoPlate.position.set(0, baseY + 8.35, 7.28);
    this.layerGroups.frieze.add(mottoPlate);

    // Decorative golden bands & circular laurel wreaths on pylon crowns
    for (const sx of [-4.7, 4.7]) {
      addBox(this.layerGroups.frieze, 5.0, 0.24, 3.85, sx, baseY + 12.2, 6.2, gold);
      const wRing = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.12, 8, 22), gold);
      wRing.position.set(sx, baseY + 10.6, 8.05);
      this.layerGroups.frieze.add(wRing);
    }
    // Perimeter gold cornice molding around wings and gallery cube
    addBox(this.layerGroups.frieze, 23.7, 0.34, 19.3, 0, baseY + 8.45, -5.8, stone);
    addBox(this.layerGroups.frieze, 6.0, 0.2, 5.8, -9.2, baseY + 8.65, 4.8, gold);
    addBox(this.layerGroups.frieze, 6.0, 0.2, 5.8, 9.2, baseY + 8.65, 4.8, gold);

    // 5. Iconic Gilded Openwork Laurel Dome ("Goldenes Krauthappel") — InstancedMesh!
    const domeCenter = new THREE.Vector3(0, baseY + 13.8, 5.2);
    const domeR = 4.35;
    // Inner structural golden lattice wireframe
    const innerCage = new THREE.Mesh(
      new THREE.IcosahedronGeometry(domeR * 0.9, 2),
      new THREE.MeshStandardMaterial({ color: 0xb98d34, metalness: 0.9, roughness: 0.28, wireframe: true }),
    );
    innerCage.position.copy(domeCenter);
    this.layerGroups.dome.add(innerCage);

    // Subtle open filigree inner sphere so the golden laurel cage reads airy & sculpted
    const darkCore = new THREE.Mesh(
      new THREE.IcosahedronGeometry(domeR * 0.62, 1),
      new THREE.MeshStandardMaterial({ color: 0x6b4f1a, metalness: 0.88, roughness: 0.36, wireframe: true }),
    );
    darkCore.position.copy(domeCenter);
    this.layerGroups.dome.add(darkCore);

    // 760 instanced faceted gilded laurel leaves arranged on a Fibonacci sphere!
    const leafCount = 760;
    const leafGeo = new THREE.OctahedronGeometry(0.32, 0);
    leafGeo.scale(1.25, 0.42, 0.85);
    const leaves = new THREE.InstancedMesh(leafGeo, gold, leafCount);
    leaves.castShadow = true;
    const dummy = new THREE.Object3D();
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < leafCount; i++) {
      const y = 1 - (i / (leafCount - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const rad = domeR * (0.94 + ((i * 37) % 10) * 0.011);
      const px = Math.cos(theta) * r * rad;
      const py = y * rad;
      const pz = Math.sin(theta) * r * rad;
      dummy.position.set(domeCenter.x + px, domeCenter.y + py, domeCenter.z + pz);
      dummy.lookAt(domeCenter.x + px * 2, domeCenter.y + py * 2, domeCenter.z + pz * 2);
      dummy.rotateZ((i % 5) * 0.45);
      dummy.updateMatrix();
      leaves.setMatrixAt(i, dummy.matrix);
    }
    leaves.instanceMatrix.needsUpdate = true;
    this.layerGroups.dome.add(leaves);

    // 6. Glazed Skylight Gallery Roof Bays
    for (const bx of [-6.8, 0, 6.8]) {
      const skyRoof = new THREE.Mesh(
        new THREE.CylinderGeometry(2.55, 2.55, 14.5, 4, 1),
        glass,
      );
      skyRoof.rotation.x = Math.PI / 2;
      skyRoof.rotation.y = Math.PI / 4;
      skyRoof.scale.set(1.0, 1.0, 0.52);
      skyRoof.position.set(bx, baseY + 8.7, -5.8);
      this.layerGroups.skylight.add(skyRoof);
      addBox(this.layerGroups.skylight, 0.25, 1.15, 14.8, bx, baseY + 9.45, -5.8, stone);
    }

    Object.values(this.layerGroups).forEach((g) => this.monumentGroup.add(g));
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(4.2, 0, 14.6);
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
    this.layerGroups.pylons.position.z = v * 2.5;
    this.layerGroups.frieze.position.z = v * 3.8;
    this.layerGroups.dome.position.y = v * 5.2;
    this.layerGroups.skylight.position.y = v * 3.4;
  }

  setScaleVisible(v: boolean) { this.scaleFigure.visible = v; }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      this.camera.position.set(0, 1.72, 20.5);
      this.controls.target.set(0, 6.2, 3.0);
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
    this.camGoal = { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...(target ?? [0, 6.8, 1.5])) };
  }

  setSunAngle(hourNorm: number) { this.env.setSunAngle(hourNorm); }

  resetView() {
    this.camGoal = { pos: new THREE.Vector3(22.5, 11.4, 38.0), target: new THREE.Vector3(0, 8.6, 1.5) };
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
        const move = new THREE.Vector3().addScaledVector(dir, fwd * 4.8 * dt).addScaledVector(right, strafe * 4.8 * dt);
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
