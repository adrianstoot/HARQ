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
  pbrBrick,
  pbrGlass,
  pbrMarble,
  pbrSandstone,
  pbrStonePlaza,
  pbrStucco,
} from '@/three/shared/archvizMaterials';
import type { ArchvizHotspot, ArchvizLayerDef, ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';

/**
 * ArchViz Pro 3D Studio: Ospedale degli Innocenti Loggia (Filippo Brunelleschi, Florence, 1419–1445).
 * Exact surveyed 10 × 10 braccia modular geometry (≈ 5.84 m bay × 9 semicircular arches = 52.56 m):
 *  - Grey Pietra Serena Corinthian arcade & flanking fluted Corinthian pilasters
 *  - Crisp pure white Florentine stucco wall contrast (intonaco)
 *  - 10 cobalt-blue & ivory Andrea della Robbia glazed terracotta tondi in spandrels
 *  - 9 sail-vaulted cubic bays recessed behind the loggia with wooden portal doors
 *  - Piano nobile with 9 pedimented windows aligned cleanly to every arch axis
 *  - 9-step Piazza della Santissima Annunziata granite plinth stair & Florentine tile roof
 */

export const INOCENTES_LAYERS: ArchvizLayerDef[] = [
  { key: 'plaza', es: 'Plaza y escalinata (9 gradas)', en: 'Piazza & 9-step stair' },
  { key: 'arcade', es: 'Logia (9 arcos de pietra serena)', en: '9-arch Pietra Serena arcade' },
  { key: 'vaults', es: '9 bóvedas vaídas y muro fondo', en: '9 sail vaults & back wall' },
  { key: 'tondi', es: '10 tondos de Della Robbia', en: '10 Della Robbia tondi' },
  { key: 'piano_nobile', es: 'Planta noble y ventanas', en: 'Piano nobile & windows' },
  { key: 'roof', es: 'Cubierta de teja toscana', en: 'Tuscan tiled roof' },
];

export const INOCENTES_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'module',
    labelEs: 'Módulo cúbico 10×10 braccia (5,84 m)',
    labelEn: '10×10 braccia cubic module (5.84 m)',
    pos: [32, 11.5, 42],
    lookAt: [0, 5.5, 0],
    detailEs: 'La luz entre columnas, la profundidad de la logia y la altura hasta la imposta responden exactamente a la misma medida modular de 10 braccia florentinas.',
    detailEn: 'Arch span, loggia depth, and column height all follow an exact 1:1 10-braccia cube.',
  },
  {
    id: 'pietra_serena',
    labelEs: 'Contraste pietra serena / estuco',
    labelEn: 'Pietra Serena / white stucco contrast',
    pos: [-12, 6.2, 22],
    lookAt: [-6, 4.2, 3.0],
    detailEs: 'Brunelleschi dibuja en el espacio el esqueleto constructivo en piedra gris de las canteras de Fiesole sobre planos neutros encalados.',
    detailEn: 'Grey Fiesole sandstone frames the tectonic skeleton against pure white lime plaster.',
  },
  {
    id: 'tondi',
    labelEs: 'Tondos cerámicos de Della Robbia',
    labelEn: 'Della Robbia glazed terracotta tondi',
    pos: [5.8, 7.6, 15.5],
    lookAt: [5.8, 6.9, 3.2],
    detailEs: 'Diez medallones azul cobalto y blanco marfil instalados en las enjutas por Andrea della Robbia simbolizando la acogida de los expósitos.',
    detailEn: 'Ten cobalt-and-ivory glazed terracotta medallions occupy the spandrels between arches.',
  },
  {
    id: 'windows',
    labelEs: 'Ejes verticales y ventanas con frontón',
    labelEn: 'Vertical axial pedimented windows',
    pos: [16, 12.2, 26],
    lookAt: [6, 10.6, 2.8],
    detailEs: 'Cada ventana rectangular con frontón triangular descansa sobre la cornisa-entablamento exactamente en el eje clave de su arco inferior.',
    detailEn: 'Pedimented piano nobile windows align mathematically over the keystone of each arch.',
  },
  {
    id: 'vaults',
    labelEs: 'Nueve bóvedas vaídas interiores',
    labelEn: 'Nine interior sail vaults',
    pos: [-18, 2.8, 5.2],
    lookAt: [0, 5.0, 0],
    detailEs: 'Cada campata cuadrada del pórtico se cubre mediante una cúpula rebajada cortada por cuatro planos verticales (bóveda vaída) en penumbra.',
    detailEn: 'Each square bay carries a smooth sail vault casting quiet rhythmic shadows across the wall.',
  },
];

function createTondoTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1d4f8a';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#efe9dc';
  ctx.lineWidth = 20;
  ctx.beginPath(); ctx.arc(128, 128, 110, 0, Math.PI * 2); ctx.stroke();
  // Subtle ivory swaddled infant silhouette emblem (Della Robbia motif)
  ctx.fillStyle = '#ece5d6';
  ctx.beginPath(); ctx.arc(128, 86, 22, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(128, 152, 26, 48, 0, 0, Math.PI * 2); ctx.fill();
  // Arms out motif
  ctx.lineWidth = 10; ctx.strokeStyle = '#ece5d6';
  ctx.beginPath(); ctx.moveTo(86, 124); ctx.lineTo(170, 124); ctx.stroke();
  // Soft inner shading ring
  ctx.strokeStyle = 'rgba(20,40,80,0.28)'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(128, 128, 92, 0, Math.PI * 2); ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class HospitalInocentesScene implements ArchvizSceneController {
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
  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 20, THREE.FrontSide);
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
    this.scene.fog = new THREE.FogExp2('#1c2435', 0.0052);

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.2, 340);
    this.camera.position.set(34, 13.5, 48);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(0, 6.2, 0);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 3.0;
    this.controls.maxDistance = 120;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.84,
      shadowMapSize: 2048,
      sunIntensity: 2.35,
    });
    this.env.sunLight.position.set(42, 26, 30);
    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);

    this.scene.add(buildSkyDome('mediterranean-dusk'));

    const pietra = pbrSandstone({ base: '#787b7e', repeatX: 2, repeatY: 1, seed: 901 });
    const stucco = pbrStucco({ color: '#ece6da', repeatX: 4, repeatY: 2, roughness: 0.8, seed: 902 });
    const roofTile = pbrBrick({ base: '#964930', mortar: '#693221', repeatX: 8, repeatY: 3, seed: 903 });
    const plaza = pbrStonePlaza({ base: '#787164', repeatX: 14, repeatY: 14, seed: 904 });
    const marble = pbrMarble({ base: '#dad1bf', repeatX: 1, repeatY: 1, seed: 905 });
    const wood = new THREE.MeshStandardMaterial({ color: 0x4b3523, roughness: 0.72 });
    const glass = pbrGlass(0x283440, 0.82);
    const tondoMat = new THREE.MeshStandardMaterial({ map: createTondoTexture(), roughness: 0.24, metalness: 0.12 });

    for (const def of INOCENTES_LAYERS) this.layerGroups[def.key] = new THREE.Group();

    const addBox = (grp: THREE.Group, w0: number, h0: number, d0: number, x: number, y: number, z: number, mat: THREE.Material) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w0, h0, d0), mat);
      m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; grp.add(m); return m;
    };

    const bays = 9;
    const bayW = 5.84;
    const totalW = bays * bayW; // 52.56 m
    const stepH = 1.8;
    const frontZ = 3.2;

    // 1. Piazza della Santissima Annunziata pavement & 9 continuous wide granite steps
    addBox(this.layerGroups.plaza, 130, 0.5, 110, 0, -0.25, 0, plaza);
    for (let s = 0; s < 9; s++) {
      addBox(this.layerGroups.plaza, totalW + 7.2, 0.2, 13.5 - s * 0.42, 0, 0.1 + s * 0.2, 1.8 - s * 0.21, pietra);
    }

    // 2. Iconic 9-bay Pietra Serena semicircular arcade (extruded wall with 9 arch cutouts!)
    const wallShape = new THREE.Shape();
    const archH = 5.8;
    const totalArcadeH = 8.4;
    const archR = bayW * 0.43; // ≈ 2.51 m radius
    wallShape.moveTo(-totalW / 2 - 1.6, 0);
    wallShape.lineTo(totalW / 2 + 1.6, 0);
    wallShape.lineTo(totalW / 2 + 1.6, totalArcadeH);
    wallShape.lineTo(-totalW / 2 - 1.6, totalArcadeH);
    wallShape.closePath();

    for (let i = 0; i < bays; i++) {
      const cx = -totalW / 2 + (i + 0.5) * bayW;
      const hole = new THREE.Path();
      hole.moveTo(cx - archR, 0);
      hole.lineTo(cx - archR, archH - 0.1);
      hole.absarc(cx, archH - 0.1, archR, Math.PI, 0, true);
      hole.lineTo(cx + archR, 0);
      hole.closePath();
      wallShape.holes.push(hole);
    }
    const spandrel = new THREE.Mesh(
      new THREE.ExtrudeGeometry(wallShape, { depth: 0.58, bevelEnabled: false, curveSegments: 20 }),
      stucco,
    );
    spandrel.position.set(0, stepH, frontZ - 0.29);
    spandrel.castShadow = true; spandrel.receiveShadow = true;
    this.layerGroups.arcade.add(spandrel);

    // 10 slender Corinthian Pietra Serena columns + flanking end pilasters + archivolts
    for (let i = 0; i <= bays; i++) {
      const cx = -totalW / 2 + i * bayW;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 5.1, 16), pietra);
      col.position.set(cx, stepH + 2.55, frontZ); col.castShadow = true; col.receiveShadow = true;
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.35, 0.76), pietra);
      base.position.set(cx, stepH + 0.175, frontZ);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.45, 0.74), pietra);
      cap.position.set(cx, stepH + 5.32, frontZ);
      this.layerGroups.arcade.add(col, base, cap);

      // Transverse arch rib connecting column back to loggia wall
      addBox(this.layerGroups.arcade, 0.36, 0.42, bayW, cx, stepH + 5.75, frontZ - bayW / 2, pietra);
    }
    // End giant fluted Pietra Serena pilasters framing the entire 9-bay composition
    for (const sx of [-totalW / 2 - 1.2, totalW / 2 + 1.2]) {
      addBox(this.layerGroups.arcade, 0.95, 8.6, 0.82, sx, stepH + 4.3, frontZ + 0.05, pietra);
    }

    // Semicircular Pietra Serena archivolt trim rings
    for (let i = 0; i < bays; i++) {
      const cx = -totalW / 2 + (i + 0.5) * bayW;
      const archTrim = new THREE.Mesh(new THREE.TorusGeometry(archR, 0.14, 8, 22, Math.PI), pietra);
      archTrim.position.set(cx, stepH + archH - 0.1, frontZ + 0.32);
      this.layerGroups.arcade.add(archTrim);
    }

    // 3. Loggia interior back wall, doorways, floor & 9 domed sail vaults
    addBox(this.layerGroups.vaults, totalW + 3.2, totalArcadeH + 0.2, 6.2, 0, stepH + totalArcadeH / 2, frontZ - 9.0, stucco);
    // Loggia floor paving
    addBox(this.layerGroups.vaults, totalW + 3.2, 0.24, 6.2, 0, stepH + 0.12, frontZ - 3.1, marble);
    for (let i = 0; i < bays; i++) {
      const cx = -totalW / 2 + (i + 0.5) * bayW;
      // 9 sail vault hemispherical domes inside each cubic bay
      const vault = new THREE.Mesh(new THREE.SphereGeometry(bayW * 0.62, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.4), stucco);
      vault.position.set(cx, stepH + 5.65, frontZ - bayW / 2);
      vault.scale.set(1, 0.42, 1);
      this.layerGroups.vaults.add(vault);
      // Recessed timber door/window accents on back wall
      if (i % 2 === 1 || i === 4) {
        addBox(this.layerGroups.vaults, 1.9, 3.6, 0.24, cx, stepH + 1.8, frontZ - 5.88, wood);
        addBox(this.layerGroups.vaults, 2.25, 0.28, 0.32, cx, stepH + 3.74, frontZ - 5.84, pietra);
      }
    }

    // 4. Ten Andrea della Robbia Cobalt-Blue Glazed Terracotta Tondi (upright CircleGeometry face + rim!)
    for (let i = 0; i <= bays; i++) {
      const cx = -totalW / 2 + i * bayW;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.14, 28), marble);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(cx, stepH + 6.95, frontZ + 0.3);
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.66, 28), tondoMat);
      face.position.set(cx, stepH + 6.95, frontZ + 0.38);
      this.layerGroups.tondi.add(rim, face);
    }

    // 5. Piano Nobile: continuous full-depth stringcourse + crisp white facade + 9 pedimented windows
    const pnY = stepH + totalArcadeH;
    const pnH = 6.2;
    addBox(this.layerGroups.piano_nobile, totalW + 4.0, 0.65, 13.0, 0, pnY + 0.28, frontZ - 5.9, pietra);
    addBox(this.layerGroups.piano_nobile, totalW + 3.2, pnH, 12.2, 0, pnY + 0.52 + pnH / 2, frontZ - 5.9, stucco);

    for (let i = 0; i < bays; i++) {
      const cx = -totalW / 2 + (i + 0.5) * bayW;
      const wy = pnY + 3.25;
      addBox(this.layerGroups.piano_nobile, 1.78, 2.75, 0.26, cx, wy, frontZ + 0.26, pietra);
      addBox(this.layerGroups.piano_nobile, 1.42, 2.38, 0.32, cx, wy, frontZ + 0.28, glass);
      addBox(this.layerGroups.piano_nobile, 2.15, 0.24, 0.42, cx, wy - 1.44, frontZ + 0.32, pietra);
      // Classical triangular window pediment
      const wPed = new THREE.Shape();
      wPed.moveTo(-1.12, 0); wPed.lineTo(1.12, 0); wPed.lineTo(0, 0.62); wPed.closePath();
      const wPedMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(wPed, { depth: 0.32, bevelEnabled: false }), pietra);
      wPedMesh.position.set(cx, wy + 1.42, frontZ + 0.16);
      this.layerGroups.piano_nobile.add(wPedMesh);
    }

    // 6. Deep Florentine Eave Cornice & Pitched Tuscan Terracotta Tile Roof
    const rY = pnY + 0.52 + pnH;
    addBox(this.layerGroups.roof, totalW + 4.8, 0.55, 14.2, 0, rY + 0.28, frontZ - 5.8, pietra);
    const roofSlope = new THREE.Shape();
    roofSlope.moveTo(-7.6, 0); roofSlope.lineTo(7.6, 0); roofSlope.lineTo(0, 2.75); roofSlope.closePath();
    const rMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(roofSlope, { depth: totalW + 5.2, bevelEnabled: false }), roofTile);
    rMesh.rotation.y = Math.PI / 2;
    rMesh.position.set(-(totalW + 5.2) / 2, rY + 0.55, frontZ - 5.8);
    rMesh.castShadow = true; rMesh.receiveShadow = true;
    this.layerGroups.roof.add(rMesh);

    Object.values(this.layerGroups).forEach((g) => this.monumentGroup.add(g));
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(6.2, stepH, frontZ + 1.6);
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
    this.layerGroups.tondi.position.z = v * 4.5;
    this.layerGroups.vaults.position.z = -v * 4.5;
    this.layerGroups.piano_nobile.position.y = v * 5.2;
    this.layerGroups.roof.position.y = v * 10.5;
  }

  setScaleVisible(v: boolean) { this.scaleFigure.visible = v; }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      this.camera.position.set(-18, 3.5, 1.5);
      this.controls.target.set(6, 3.8, 1.5);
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
    this.camGoal = { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...(target ?? [0, 6.2, 0])) };
  }

  setSunAngle(hourNorm: number) { this.env.setSunAngle(hourNorm); }

  resetView() {
    this.camGoal = { pos: new THREE.Vector3(34, 13.5, 48), target: new THREE.Vector3(0, 6.2, 0) };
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
