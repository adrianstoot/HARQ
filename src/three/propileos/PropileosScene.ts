import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { setupPhysicalEnvironment, type EnvironmentHandle } from '@/core/EnvironmentSetup';
import { createPostFX, type PostFXHandle } from '@/core/PostFX';
import { SectionBox, type SectionBoxBounds, type SectionBoxState } from '@/modules/monument/SectionBox';
import { createArchitecturalScanMaterial } from '@/shaders/ScanMaterial';
import { disposeObject } from '@/utils/disposeScene';
import {
  buildSkyDome,
  createDoricColumn,
  createHumanScaleFigure,
  createIonicColumn,
  pbrMarble,
  pbrSandstone,
  pbrStonePlaza,
} from '@/three/shared/archvizMaterials';
import type { ArchvizHotspot, ArchvizLayerDef, ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';

/**
 * ArchViz Pro 3D Studio: Propylaea of the Acropolis (Mnesikles, Athens, 437–432 BC).
 * Surveyed proportions:
 *  - Stepped ascending Acropolis rock plinth & central Panathenaic Way marble ramp
 *  - Central gateway front: 21.3 m wide hexastyle Doric portico with widened central bay (3.85 m)
 *  - Inner passage flanked by twin rows of 3 slender Ionic columns supporting the high ceiling
 *  - Dark Eleusinian blue-grey limestone dado bands & gate-wall threshold
 *  - North wing Pinacoteca (gallery) & asymmetric truncated South wing toward Athena Nike
 */

export const PROPYLAEA_LAYERS: ArchvizLayerDef[] = [
  { key: 'rock', es: 'Roca y rampa Panatenaica', en: 'Rock & Panathenaic ramp' },
  { key: 'pinacoteca', es: 'Ala norte (Pinacoteca)', en: 'North Pinakotheke wing' },
  { key: 'south_wing', es: 'Ala sur truncada', en: 'Truncated south wing' },
  { key: 'doric_portico', es: 'Pórticos hexástilos dóricos', en: 'Hexastyle Doric porticoes' },
  { key: 'ionic_hall', es: 'Vestíbulo jónico interior', en: 'Interior Ionic hall' },
  { key: 'entablature', es: 'Entablamento y frontón', en: 'Entablature & pediment' },
];

export const PROPYLAEA_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'central_bay',
    labelEs: 'Intercolumnio central ensanchado (3,85 m)',
    labelEn: 'Widened central intercolumniation (3.85 m)',
    pos: [0, 5.2, 26.5],
    lookAt: [0, 4.4, 8.0],
    detailEs: 'Mnesicles ensancha el eje central para permitir el paso procesional de la Vía Panatenaica y refuerza los arquitrabes de mármol con barras de hierro.',
    detailEn: 'Widened central bay frames the Panathenaic Way using iron-reinforced marble architraves.',
  },
  {
    id: 'ionic',
    labelEs: 'Síntesis dórico exterior / jónico interior',
    labelEn: 'Exterior Doric / interior Ionic synthesis',
    pos: [0, 4.2, 11.2],
    lookAt: [-2.8, 5.8, 2.0],
    detailEs: 'Dos hileras de tres esbeltas columnas jónicas alcanzan la cubierta alta salvando el cambio de cota entre los pórticos dóricos occidental y oriental.',
    detailEn: 'Twin rows of tall slender Ionic shafts carry the elevated coffered marble ceiling.',
  },
  {
    id: 'pinacoteca',
    labelEs: 'Pinacoteca (ala norte)',
    labelEn: 'Pinakotheke (North Wing)',
    pos: [-22, 8.2, 24],
    lookAt: [-15.2, 4.6, 11.0],
    detailEs: 'Antecedente directo del museo público: cámara con pórtico in antis y sillares oscuros de piedra azul de Eleusis para enmarcar tablas pintadas.',
    detailEn: 'Early ancestor of the public art gallery with Doric in-antis porch and Eleusinian dado.',
  },
  {
    id: 'eleusis',
    labelEs: 'Piedra azul de Eleusis',
    labelEn: 'Dark Eleusinian limestone courses',
    pos: [-14, 3.8, 18.5],
    lookAt: [-9.5, 2.2, 9.2],
    detailEs: 'Contraste cromático deliberado entre el mármol pentélico dorado y las hiladas basales gris-azuladas de Eleusis.',
    detailEn: 'Deliberate tonal contrast between Pentelic marble walls and dark Eleusinian limestone bands.',
  },
  {
    id: 'south_wing',
    labelEs: 'Ala sur asimétrica',
    labelEn: 'Asymmetric south wing',
    pos: [24, 9.2, 22],
    lookAt: [14.0, 4.4, 11.5],
    detailEs: 'Proyectada inicialmente simétrica a la Pinacoteca, se acorta respetando el santuario sagrado de Atenea Niké en el bastión suroeste.',
    detailEn: 'Shortened asymmetrically to respect the sacred precinct of Athena Nike nearby.',
  },
];

export class PropileosScene implements ArchvizSceneController {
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
    this.scene.background = new THREE.Color('#0c1320');
    this.scene.fog = new THREE.FogExp2('#152033', 0.0062);

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.2, 300);
    this.camera.position.set(28, 13.5, 38);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(-1.5, 5.2, 4.0);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 3.0;
    this.controls.maxDistance = 96;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.85,
      shadowMapSize: 2048,
      sunIntensity: 2.25,
    });
    this.env.sunLight.position.set(38, 22, 26);
    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);

    this.scene.add(buildSkyDome('mediterranean-dusk'));

    const marble = pbrMarble({ base: '#ddd0b8', repeatX: 3, repeatY: 2, roughness: 0.56, seed: 801 });
    const eleusis = pbrSandstone({ base: '#50565f', repeatX: 3, repeatY: 1, seed: 802 });
    const rockMat = pbrSandstone({ base: '#786e5d', repeatX: 6, repeatY: 3, seed: 803 });
    const plaza = pbrStonePlaza({ base: '#6b655a', repeatX: 12, repeatY: 12, seed: 804 });

    for (const def of PROPYLAEA_LAYERS) this.layerGroups[def.key] = new THREE.Group();

    const addBox = (grp: THREE.Group, w0: number, h0: number, d0: number, x: number, y: number, z: number, mat: THREE.Material) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w0, h0, d0), mat);
      m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; grp.add(m); return m;
    };

    // 1. Acropolis sloping plateau rock + stepped crepidoma + central Panathenaic ramp
    addBox(this.layerGroups.rock, 86, 1.2, 74, 0, -0.6, 4, plaza);
    addBox(this.layerGroups.rock, 46, 1.6, 26, -1.5, 0.8, 3, rockMat);
    // Rising central platform stepping toward east (-Z)
    for (let s = 0; s < 4; s++) {
      addBox(this.layerGroups.rock, 23.0, 0.35, 16.5 - s * 2.2, 0, 1.78 + s * 0.35, 2.5 - s * 1.1, marble);
    }
    // Stepped marble Panathenaic Way approach rising proudly across the plinth edge up to the central bay
    for (let s = 0; s < 6; s++) {
      const h = (s + 1) * 0.28;
      const z = 19.6 - s * 1.45;
      addBox(this.layerGroups.rock, 4.2, h, 1.55, 0, h / 2, z, marble);
    }
    // Flat connecting marble threshold bridging plinth top straight into central gateway bay
    addBox(this.layerGroups.rock, 4.2, 0.14, 4.6, 0, 1.67, 11.4, marble);
    // Low marble cheek walls framing the Panathenaic ramp
    for (const wx of [-2.25, 2.25]) {
      addBox(this.layerGroups.rock, 0.32, 1.72, 10.5, wx, 0.86, 15.2, eleusis);
    }
    const styY = 1.6;

    // 2. Central Gateway Outer West & Inner East Hexastyle Doric Porticoes (21.3 m wide!)
    const colXs = [-8.6, -5.85, -2.55, 2.55, 5.85, 8.6]; // widened central 5.1 m center-to-center bay!
    for (const cx of colXs) {
      const colW = createDoricColumn(8.4, 0.78, 0.62, marble);
      colW.position.set(cx, styY, 9.2);
      this.layerGroups.doric_portico.add(colW);

      const colE = createDoricColumn(8.4, 0.78, 0.62, marble);
      colE.position.set(cx, styY + 1.4, -7.8);
      this.layerGroups.doric_portico.add(colE);
    }
    // Side walls framing the gateway hall with dark Eleusinian limestone dado
    for (const sx of [-10.2, 10.2]) {
      addBox(this.layerGroups.doric_portico, 1.25, 1.35, 18.2, sx, styY + 0.68, 0.7, eleusis);
      addBox(this.layerGroups.doric_portico, 1.25, 8.2, 18.2, sx, styY + 5.45, 0.7, marble);
    }
    // Cross gate-wall (5 ceremonial doorways, widened central gate)
    addBox(this.layerGroups.doric_portico, 7.6, 1.35, 1.4, -6.4, styY + 0.68, -2.4, eleusis);
    addBox(this.layerGroups.doric_portico, 7.6, 1.35, 1.4, 6.4, styY + 0.68, -2.4, eleusis);
    addBox(this.layerGroups.doric_portico, 20.4, 2.8, 1.4, 0, styY + 8.1, -2.4, marble);

    // 3. Interior Ionic Hall: Twin rows of 3 slender Ionic columns supporting the high vestibule
    for (const rx of [-2.85, 2.85]) {
      for (const rz of [5.8, 2.6, -0.4]) {
        const ic = createIonicColumn(9.4, 0.52, 0.42, marble);
        ic.position.set(rx, styY, rz);
        this.layerGroups.ionic_hall.add(ic);
      }
    }

    // 4. North Wing Pinacoteca (art gallery chamber with tristyle-in-antis Doric porch)
    addBox(this.layerGroups.pinacoteca, 11.4, 1.45, 10.6, -15.6, styY + 0.72, 11.8, eleusis);
    addBox(this.layerGroups.pinacoteca, 11.2, 6.2, 10.4, -15.6, styY + 4.55, 11.8, marble);
    for (const px of [-18.2, -15.6, -13.0]) {
      const pc = createDoricColumn(6.1, 0.52, 0.41, marble);
      pc.position.set(px, styY + 1.4, 17.5);
      this.layerGroups.pinacoteca.add(pc);
    }
    addBox(this.layerGroups.pinacoteca, 11.8, 1.4, 11.8, -15.6, styY + 8.2, 12.2, marble);
    const pRoof = new THREE.Shape();
    pRoof.moveTo(-6.1, 0); pRoof.lineTo(6.1, 0); pRoof.lineTo(0, 1.65); pRoof.closePath();
    const pMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(pRoof, { depth: 11.6, bevelEnabled: false }), marble);
    pMesh.position.set(-15.6, styY + 8.9, 6.4); pMesh.castShadow = true;
    this.layerGroups.pinacoteca.add(pMesh);

    // 5. Truncated Asymmetric South Wing (respecting Athena Nike sanctuary bastion)
    addBox(this.layerGroups.south_wing, 8.2, 1.45, 8.6, 14.0, styY + 0.72, 11.4, eleusis);
    addBox(this.layerGroups.south_wing, 8.0, 6.2, 2.2, 14.0, styY + 4.55, 8.2, marble);
    for (const px of [11.6, 14.0, 16.4]) {
      const sc = createDoricColumn(6.1, 0.52, 0.41, marble);
      sc.position.set(px, styY + 1.4, 14.6);
      this.layerGroups.south_wing.add(sc);
    }
    addBox(this.layerGroups.south_wing, 8.6, 1.35, 8.2, 14.0, styY + 8.2, 11.4, marble);

    // 6. Central Doric Entablature, Triglyph Frieze & Raking Marble Pediments
    const entY = styY + 8.4;
    // Continuous side entablatures sealing the pitched roof cleanly onto the flanking walls
    for (const sx of [-10.2, 10.2]) {
      addBox(this.layerGroups.entablature, 1.5, 1.9, 19.2, sx, entY + 0.85, 0.7, marble);
    }
    addBox(this.layerGroups.entablature, 21.8, 1.25, 2.2, 0, entY + 0.62, 9.2, marble);
    addBox(this.layerGroups.entablature, 21.8, 1.25, 2.2, 0, entY + 0.62, -7.8, marble);
    addBox(this.layerGroups.entablature, 22.4, 0.45, 2.6, 0, entY + 1.48, 9.2, marble);
    // Triglyph rhythm across front central architrave
    for (let i = 0; i < 13; i++) {
      const tx = -9.6 + i * 1.6;
      addBox(this.layerGroups.entablature, 0.42, 0.72, 0.16, tx, entY + 0.85, 10.34, eleusis);
    }
    const cPed = new THREE.Shape();
    cPed.moveTo(-11.0, 0); cPed.lineTo(11.0, 0); cPed.lineTo(0, 2.75); cPed.closePath();
    const roofExtrude = new THREE.Mesh(new THREE.ExtrudeGeometry(cPed, { depth: 18.6, bevelEnabled: false }), marble);
    roofExtrude.position.set(0, entY + 1.7, -8.5);
    roofExtrude.castShadow = true; roofExtrude.receiveShadow = true;
    this.layerGroups.entablature.add(roofExtrude);

    Object.values(this.layerGroups).forEach((g) => this.monumentGroup.add(g));
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(4.5, 0.4, 18.2);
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
    this.layerGroups.pinacoteca.position.x = -v * 5.0;
    this.layerGroups.south_wing.position.x = v * 5.0;
    this.layerGroups.ionic_hall.position.y = v * 2.5;
    this.layerGroups.entablature.position.y = v * 6.5;
  }

  setScaleVisible(v: boolean) { this.scaleFigure.visible = v; }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      this.camera.position.set(0, 3.0, 22);
      this.controls.target.set(0, 5.2, 0);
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
    this.camGoal = { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...(target ?? [-1.5, 5.2, 4.0])) };
  }

  setSunAngle(hourNorm: number) { this.env.setSunAngle(hourNorm); }

  resetView() {
    this.camGoal = { pos: new THREE.Vector3(28, 13.5, 38), target: new THREE.Vector3(-1.5, 5.2, 4.0) };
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
        const move = new THREE.Vector3().addScaledVector(dir, fwd * 6.0 * dt).addScaledVector(right, strafe * 6.0 * dt);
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
