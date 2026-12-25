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
  pbrCastIron,
  pbrGlass,
  pbrSandstone,
  pbrStonePlaza,
} from '@/three/shared/archvizMaterials';
import type { ArchvizHotspot, ArchvizLayerDef, ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';

/**
 * ArchViz Pro 3D Studio: Glass Pavilion (Bruno Taut, Werkbund Exhibition, Cologne, 1914).
 * Exact 14-sided (tetradecagonal) concrete base, glowing Luxfer glass-block drum,
 * Paul Scheerbart poetic inscription frieze, concrete rib lattice & polychrome
 * faceted double-skin rhombic glass dome glowing over the interior water cascade.
 */

export const TAUT_LAYERS: ArchvizLayerDef[] = [
  { key: 'plaza', es: 'Explanada y arbolado', en: 'Plaza & trees' },
  { key: 'base', es: 'Zócalo tetradecagonal (14 lados)', en: '14-sided concrete drum' },
  { key: 'luxfer', es: 'Muros de bloques Luxfer', en: 'Luxfer glass-block walls' },
  { key: 'frieze', es: 'Friso de Paul Scheerbart', en: 'Scheerbart frieze' },
  { key: 'dome', es: 'Cúpula romboidal polícroma', en: 'Polychrome glass dome' },
  { key: 'cascade', es: 'Cascada interior de cristal', en: 'Interior water cascade' },
];

export const TAUT_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'dome',
    labelEs: 'Cúpula romboidal de doble vidrio',
    labelEn: 'Double-skin rhombic glass dome',
    pos: [12, 14, 14],
    lookAt: [0, 8.2, 0],
    detailEs: 'Piel cristalina facetada en progresión cromática expresionista (cobalto, esmeralda, ámbar y corona luminosa) sostenida por nervios de hormigón armado.',
    detailEn: 'Faceted double-glazed dome grading from cobalt through emerald to glowing amber ribs.',
  },
  {
    id: 'frieze',
    labelEs: 'Aforismos de Paul Scheerbart',
    labelEn: 'Paul Scheerbart inscription frieze',
    pos: [0.5, 6.2, 15.5],
    lookAt: [0, 5.2, 5.4],
    detailEs: 'Catorce paños alrededor del tambor exhiben versos del poeta del cristal: «El vidrio de colores destruye el odio», «La luz busca el cristal».',
    detailEn: 'Fourteen concrete frieze panels carry Scheerbart’s poetic aphorisms on colored glass.',
  },
  {
    id: 'luxfer',
    labelEs: 'Escaleras y muros de bloques Luxfer',
    labelEn: 'Luxfer glass-block drum',
    pos: [-11.5, 4.4, 11.5],
    lookAt: [-4.5, 3.2, 2.2],
    detailEs: 'Los 14 pilares de hormigón armado cierran tramos translúcidos de vidrio prensado que difunden la luz exterior hacia las rampas perimetrales.',
    detailEn: 'Fourteen reinforced-concrete piers frame translucent pressed glass-block bays.',
  },
  {
    id: 'cascade',
    labelEs: 'Cascada interior de agua y luz',
    labelEn: 'Illuminated interior water cascade',
    pos: [0, 3.6, 10.5],
    lookAt: [0, 2.0, -0.5],
    detailEs: 'Siete gradas de vidrio amarillo y azul canalizaban una lámina de agua iluminada desde abajo en el corazón místico del pabellón.',
    detailEn: 'Seven stepped glass tiers carried backlit water down the pavilion’s inner core.',
  },
  {
    id: 'plan',
    labelEs: 'Planta tetradecagonal (14 lados)',
    labelEn: 'Tetradecagonal 14-sided plan',
    pos: [0, 24, 12],
    lookAt: [0, 5, 0],
    detailEs: 'Geometría radial simétrica de 14 aristas que unifica basamento, tambor, friso y cúpula cristalina como un único organismo prismático.',
    detailEn: 'Unified 14-sided radial geometry linking plinth, piers, frieze, and crystalline crown.',
  },
];

function createScheerbartFriezeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#383d44';
  ctx.fillRect(0, 0, 2048, 128);
  ctx.strokeStyle = '#c49d56';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 10, 2040, 108);
  ctx.fillStyle = '#e8d7aa';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('DAS BUNTE GLAS ZERSTÖRT DEN HASS · LICHT WILL DURCH ALLES · GLAS BRINGT NEUE ZEIT', 1024, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

export class GlassPavilionScene implements ArchvizSceneController {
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
  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 14, THREE.FrontSide);
  private scanOrig = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
  private scanActive = false;
  private walking = false;
  private keys = new Set<string>();
  private touchMove = { x: 0, y: 0 };
  private raf = 0;
  private clock = new THREE.Clock();
  private disposed = false;
  private camGoal: { pos: THREE.Vector3; target: THREE.Vector3 } | null = null;
  private coreLight: THREE.PointLight;

  constructor(private container: HTMLElement) {
    const w = Math.max(320, container.clientWidth || window.innerWidth);
    const h = Math.max(240, container.clientHeight || window.innerHeight);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(w, h);
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#0c1220');
    this.scene.fog = new THREE.FogExp2('#131b2c', 0.0085);

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 240);
    this.camera.position.set(14.5, 9.2, 20.5);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(0, 5.2, 0);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 2.5;
    this.controls.maxDistance = 54;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.92,
      shadowMapSize: 2048,
      sunIntensity: 1.55,
    });
    this.env.sunLight.position.set(18, 22, 16);
    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);

    this.scene.add(buildSkyDome('mediterranean-dusk'));

    const concrete = pbrSandstone({ base: '#8e8a82', repeatX: 4, repeatY: 1, seed: 601 });
    const concreteDark = pbrSandstone({ base: '#62605b', repeatX: 2, repeatY: 1, seed: 602 });
    const plaza = pbrStonePlaza({ base: '#504e4b', repeatX: 10, repeatY: 10, seed: 603 });
    const ribMat = pbrCastIron(0x2d3138);
    const luxferMat = new THREE.MeshPhysicalMaterial({
      color: 0x7ac3d8,
      emissive: 0x206884,
      emissiveIntensity: 0.55,
      transparent: true,
      opacity: 0.72,
      roughness: 0.18,
      metalness: 0.15,
      clearcoat: 1.0,
    });
    const friezeMat = new THREE.MeshStandardMaterial({
      map: createScheerbartFriezeTexture(),
      roughness: 0.65,
      metalness: 0.12,
    });

    for (const def of TAUT_LAYERS) this.layerGroups[def.key] = new THREE.Group();

    // 1. Dark wet evening exhibition plaza & trees
    const ground = new THREE.Mesh(new THREE.BoxGeometry(66, 0.5, 66), plaza);
    ground.position.y = -0.25; ground.receiveShadow = true;
    this.layerGroups.plaza.add(ground);
    [[-16, 8, 8.2, 14], [-18, -10, 9.0, 27], [17, 7, 8.6, 39], [16, -11, 7.8, 48]].forEach(
      ([tx, tz, th, sd]) => this.layerGroups.plaza.add(createTree(tx, tz, th, sd, 0x2e422c)),
    );

    // 2. Tetradecagonal (14-sided) stepped concrete base & piers
    const sides = 14;
    const baseR = 5.6;
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(baseR + 0.6, baseR + 1.0, 1.35, sides), concreteDark);
    plinth.position.y = 0.675; plinth.castShadow = true; plinth.receiveShadow = true;
    const plinthUpper = new THREE.Mesh(new THREE.CylinderGeometry(baseR, baseR + 0.35, 0.55, sides), concrete);
    plinthUpper.position.y = 1.6; plinthUpper.receiveShadow = true;
    this.layerGroups.base.add(plinth, plinthUpper);

    // Curved front entry stair flight flanked by concrete wing walls
    for (let s = 0; s < 5; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(3.8 + (4 - s) * 0.2, 0.3, 0.55), concrete);
      step.position.set(0, 0.15 + s * 0.3, baseR + 2.0 - s * 0.35);
      step.castShadow = true; step.receiveShadow = true;
      this.layerGroups.base.add(step);
    }
    const drumY = 1.85;
    const drumH = 3.2;

    // 14 concrete perimeter piers framing the Luxfer walls
    for (let i = 0; i < sides; i++) {
      const ang = (i * Math.PI * 2) / sides;
      const pier = new THREE.Mesh(new THREE.BoxGeometry(0.38, drumH, 0.45), concrete);
      pier.position.set(Math.sin(ang) * baseR, drumY + drumH / 2, Math.cos(ang) * baseR);
      pier.rotation.y = ang;
      pier.castShadow = true;
      this.layerGroups.base.add(pier);
    }

    // 3. Glowing Luxfer glass-block drum cylinder
    const luxferDrum = new THREE.Mesh(new THREE.CylinderGeometry(baseR - 0.12, baseR - 0.12, drumH - 0.15, sides, 1, true), luxferMat);
    luxferDrum.position.y = drumY + drumH / 2;
    this.layerGroups.luxfer.add(luxferDrum);

    // Front glazed entrance recess arch
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.75, 0.42), concreteDark);
    doorFrame.position.set(0, drumY + 1.38, baseR + 0.15);
    const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.35, 0.2), pbrGlass(0xffe09c, 0.58));
    doorGlass.position.set(0, drumY + 1.18, baseR + 0.28);
    this.layerGroups.luxfer.add(doorFrame, doorGlass);

    // 4. Concrete ring frieze bearing Paul Scheerbart's aphorisms (seam rotated cleanly to rear -Z)
    const friezeY = drumY + drumH;
    const friezeBand = new THREE.Mesh(new THREE.CylinderGeometry(baseR + 0.22, baseR + 0.22, 0.88, sides, 1, true), friezeMat);
    friezeBand.position.y = friezeY + 0.44;
    friezeBand.rotation.y = Math.PI;
    const corniceRing = new THREE.Mesh(new THREE.CylinderGeometry(baseR + 0.42, baseR + 0.28, 0.35, sides), concrete);
    corniceRing.position.y = friezeY + 1.05; corniceRing.castShadow = true;
    this.layerGroups.frieze.add(friezeBand, corniceRing);

    // 5. Iconic Polychrome Faceted Rhombic Double-Skin Glass Dome (5 stepped colour tiers!)
    const domeBaseY = friezeY + 1.22;
    const tiers: Array<{ rBot: number; rTop: number; h: number; color: number; em: number }> = [
      { rBot: 5.55, rTop: 5.0, h: 1.35, color: 0x26549c, em: 0x103066 }, // cobalt blue
      { rBot: 5.0, rTop: 4.1, h: 1.4, color: 0x248c78, em: 0x0d5245 },   // emerald teal
      { rBot: 4.1, rTop: 2.9, h: 1.4, color: 0x7cb84c, em: 0x3b6e18 },   // chartreuse
      { rBot: 2.9, rTop: 1.55, h: 1.35, color: 0xe6a834, em: 0x996210 }, // warm amber
      { rBot: 1.55, rTop: 0.08, h: 1.25, color: 0xf6de8a, em: 0xb88f28 },// glowing golden crown
    ];
    let curY = domeBaseY;
    for (const tier of tiers) {
      const mat = new THREE.MeshPhysicalMaterial({
        color: tier.color,
        emissive: tier.em,
        emissiveIntensity: 0.72,
        transparent: true,
        opacity: 0.84,
        roughness: 0.14,
        metalness: 0.12,
        clearcoat: 1.0,
        flatShading: true,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(tier.rTop, tier.rBot, tier.h, sides, 1, false), mat);
      ring.position.y = curY + tier.h / 2;
      this.layerGroups.dome.add(ring);

      // Crisp dark concrete diagonal lattice wireframe ribs around each faceted tier
      const cage = new THREE.Mesh(
        new THREE.CylinderGeometry(tier.rTop + 0.03, tier.rBot + 0.03, tier.h, sides, 1, true),
        new THREE.MeshBasicMaterial({ color: 0x23272f, wireframe: true }),
      );
      cage.position.y = curY + tier.h / 2;
      this.layerGroups.dome.add(cage);

      // Horizontal ring rib between diamond rows
      const rib = new THREE.Mesh(new THREE.TorusGeometry(tier.rBot + 0.03, 0.06, 6, sides), ribMat);
      rib.rotation.x = Math.PI / 2; rib.position.y = curY;
      this.layerGroups.dome.add(rib);
      curY += tier.h;
    }

    // 6. Glowing interior 7-tier water cascade & warm/cyan jewel core lighting
    const cascadeMat = new THREE.MeshBasicMaterial({ color: 0x5cd3ff, transparent: true, opacity: 0.78 });
    for (let t = 0; t < 7; t++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(2.6 - t * 0.25, 0.26, 2.6 - t * 0.25), cascadeMat);
      step.position.set(0, 1.9 + t * 0.34, -0.35);
      this.layerGroups.cascade.add(step);
    }
    this.coreLight = new THREE.PointLight(0xffd27a, 24, 22, 1.4);
    this.coreLight.position.set(0, domeBaseY + 2.2, 0);
    this.layerGroups.dome.add(this.coreLight);

    Object.values(this.layerGroups).forEach((g) => this.monumentGroup.add(g));
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(4.8, 0, 8.2);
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
    this.layerGroups.luxfer.position.y = v * 1.4;
    this.layerGroups.frieze.position.y = v * 2.8;
    this.layerGroups.dome.position.y = v * 4.8;
  }

  setScaleVisible(v: boolean) { this.scaleFigure.visible = v; }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      this.camera.position.set(0, 1.72, 14.5);
      this.controls.target.set(0, 4.5, 0);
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
    this.camGoal = { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...(target ?? [0, 5.2, 0])) };
  }

  setSunAngle(hourNorm: number) { this.env.setSunAngle(hourNorm); }

  resetView() {
    this.camGoal = { pos: new THREE.Vector3(14.5, 9.2, 20.5), target: new THREE.Vector3(0, 5.2, 0) };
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
    const t = this.clock.elapsedTime;
    if (this.scanActive) this.scanMat.uniforms.uTime.value = t;
    // Gentle living interior glass pulse
    this.coreLight.intensity = 22 + Math.sin(t * 1.1) * 4;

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
        const move = new THREE.Vector3().addScaledVector(dir, fwd * 4.5 * dt).addScaledVector(right, strafe * 4.5 * dt);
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
