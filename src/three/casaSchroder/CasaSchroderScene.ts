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
  pbrEnamel,
  pbrGlass,
  pbrStonePlaza,
  pbrStucco,
  pbrTimber,
} from '@/three/shared/archvizMaterials';
import type { ArchvizHotspot, ArchvizLayerDef, ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';

/**
 * ArchViz Pro 3D Studio: Rietveld Schröder House (Utrecht, 1924).
 * Exact De Stijl manifesto composition on Prins Hendriklaan 50:
 *  - Attached dark Dutch brick rowhouse neighbor context on the left/north side
 *  - Ground floor recessed brick/grey stucco rooms + iconic blue entrance door + warm yellow fascia
 *  - Upper piano nobile open loft with vanishing L-corner window, interior sliding tracks & glowing interior warmth
 *  - Independent sliding white/grey cantilevered balcony slabs & parapet planes
 *  - Glossy steel/timber primary structural lines (Rietveld red, cobalt blue, cadmium yellow, jet black)
 *  - Floating flat roof slab with stepped glass lantern skylight
 */

export const SCHRODER_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: 'Medianera de ladrillo y jardín', en: 'Brick neighbor & garden' },
  { key: 'ground', es: 'Planta baja y acceso', en: 'Ground floor & entry' },
  { key: 'upper', es: 'Planta superior y esquina L', en: 'Upper loft & L-corner window' },
  { key: 'planes', es: 'Planos flotantes y balcones', en: 'Floating cantilevered planes' },
  { key: 'primary', es: 'Líneas primarias De Stijl', en: 'De Stijl primary accents' },
  { key: 'roof', es: 'Cubierta y lucernario', en: 'Roof slab & skylight' },
];

export const SCHRODER_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'corner',
    labelEs: 'Ventana en esquina sin montante',
    labelEn: 'Mullion-free corner window',
    pos: [10.2, 5.2, 10.2],
    lookAt: [3.2, 4.3, 3.2],
    detailEs: 'Al abrir ambas hojas acristaladas de la esquina superior, el ángulo estructural desaparece por completo fundiendo el salón con Utrecht.',
    detailEn: 'When both upper glazed casements swing open, the structural corner vanishes completely.',
  },
  {
    id: 'planes',
    labelEs: 'Planos deslizantes en voladizo',
    labelEn: 'Floating cantilevered planes',
    pos: [14.5, 4.8, 12.0],
    lookAt: [1.5, 4.0, 2.0],
    detailEs: 'Balcones, petos y losas blancas/grises se prolongan más allá de sus apoyos rompiendo la caja arquitectónica cerrada.',
    detailEn: 'Balcony parapets and slabs overshoot their supports to shatter the enclosed masonry box.',
  },
  {
    id: 'primary',
    labelEs: 'Acentos lineales primarios',
    labelEn: 'Primary De Stijl linework',
    pos: [11.5, 3.2, 13.5],
    lookAt: [1.8, 3.4, 3.4],
    detailEs: 'Perfiles de acero y carpintería pintados en rojo, azul, amarillo y negro separan visualmente la estructura del cerramiento.',
    detailEn: 'Red, blue, yellow, and black steel beams and trims visually articulate planes from lines.',
  },
  {
    id: 'loft',
    labelEs: 'Planta superior mutable',
    labelEn: 'Transformable upper loft',
    pos: [-1.5, 8.8, 11.2],
    lookAt: [0.8, 4.2, 0.5],
    detailEs: 'Una sola planta diáfana de día divisible mediante tabiques correderos sobre guías en cuatro estancias nocturnas.',
    detailEn: 'Daytime open floorplan subdivided by sliding partitions into four night rooms.',
  },
  {
    id: 'neighbor',
    labelEs: 'Contraste con la medianera',
    labelEn: 'Rowhouse neighbor contrast',
    pos: [-13.5, 5.2, 12.5],
    lookAt: [-4.5, 4.0, 0.0],
    detailEs: 'Adosada radicalmente a la hilera holandesa de ladrillo tradicional, afirmando el manifiesto neoplasticista frente a la ciudad decimonónica.',
    detailEn: 'Directly attached to traditional Dutch brick rowhouses, dramatizing the avant-garde rupture.',
  },
];

export class CasaSchroderScene implements ArchvizSceneController {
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
  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 10, THREE.FrontSide);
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
    this.scene.fog = new THREE.FogExp2('#1c2333', 0.009);

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 220);
    this.camera.position.set(13.8, 5.8, 15.6);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(0.2, 3.3, 0.5);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 2.2;
    this.controls.maxDistance = 48;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.78,
      shadowMapSize: 2048,
      sunIntensity: 2.15,
    });
    this.env.sunLight.position.set(22, 16, 18);
    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);

    this.scene.add(buildSkyDome('mediterranean-dusk'));

    const white = pbrStucco({ color: '#ece9e2', roughness: 0.78, seed: 201 });
    const lightGrey = pbrStucco({ color: '#b7b9bc', roughness: 0.82, seed: 202 });
    const darkGrey = pbrStucco({ color: '#585b60', roughness: 0.82, seed: 203 });
    const black = pbrEnamel('#17191c', 0.36);
    const red = pbrEnamel('#c62a20', 0.28);
    const blue = pbrEnamel('#1f4e90', 0.3);
    const yellow = pbrEnamel('#e2b622', 0.28);
    const dutchBrick = pbrBrick({ base: '#6f2f23', mortar: '#9e9688', repeatX: 3, repeatY: 3, seed: 204 });
    const plaza = pbrStonePlaza({ base: '#6b675e', repeatX: 8, repeatY: 8, seed: 205 });
    const glass = pbrGlass(0xb2d1e6, 0.38);
    const oak = pbrTimber('#8b6944', 2, 2, 206);
    const grass = new THREE.MeshStandardMaterial({ color: 0x3f5438, roughness: 0.96 });

    for (const def of SCHRODER_LAYERS) this.layerGroups[def.key] = new THREE.Group();

    const addBox = (grp: THREE.Group, w0: number, h0: number, d0: number, x: number, y: number, z: number, mat: THREE.Material) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w0, h0, d0), mat);
      m.position.set(x, y, z);
      m.castShadow = true; m.receiveShadow = true;
      grp.add(m);
      return m;
    };

    // 1. Site: Prins Hendriklaan pavement, small Dutch garden & attached brick rowhouse neighbor
    const ground = new THREE.Mesh(new THREE.BoxGeometry(56, 0.4, 48), plaza);
    ground.position.set(0, -0.2, 0); ground.receiveShadow = true;
    this.layerGroups.site.add(ground);
    const garden = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.08, 12.5), grass);
    garden.position.set(7.2, 0.04, 3.0); garden.receiveShadow = true;
    this.layerGroups.site.add(garden);
    // Attached traditional Dutch brick rowhouse on left (-X)
    addBox(this.layerGroups.site, 6.2, 7.2, 8.6, -7.2, 3.6, -0.2, dutchBrick);
    addBox(this.layerGroups.site, 6.4, 0.32, 8.85, -7.2, 7.36, -0.2, darkGrey);
    // Traditional Dutch brick neighbor windows with white sash frames & dark interiors
    for (const wy of [2.1, 4.9]) {
      for (const wx of [-8.4, -5.8]) {
        addBox(this.layerGroups.site, 1.24, 1.84, 0.14, wx, wy, 4.11, white);
        addBox(this.layerGroups.site, 1.06, 1.66, 0.18, wx, wy, 4.12, new THREE.MeshBasicMaterial({ color: 0x161b22 }));
        addBox(this.layerGroups.site, 1.06, 0.08, 0.22, wx, wy + 0.18, 4.14, white);
        addBox(this.layerGroups.site, 0.08, 1.66, 0.22, wx, wy, 4.14, white);
      }
    }
    this.layerGroups.site.add(createTree(11.5, -5.2, 6.8, 31, 0x3b5034));
    this.layerGroups.site.add(createTree(-11.8, 6.2, 7.2, 42, 0x45583a));

    // 2. Ground floor (0.0 – 3.1 m): recessed grey/dark base volumes + blue entry door
    addBox(this.layerGroups.ground, 8.2, 0.24, 9.0, 0, 0.12, 0, darkGrey);
    addBox(this.layerGroups.ground, 7.2, 2.86, 7.6, -0.35, 1.67, -0.4, darkGrey);
    // Recessed white studio wall on right front
    addBox(this.layerGroups.ground, 2.4, 2.86, 0.28, 2.05, 1.67, 3.35, white);
    // Iconic deep blue entrance door + small step
    addBox(this.layerGroups.ground, 1.02, 2.25, 0.18, -1.6, 1.38, 3.45, blue);
    addBox(this.layerGroups.ground, 1.5, 0.16, 0.8, -1.6, 0.2, 3.9, lightGrey);
    // Ground floor large east corner glazing flush inside frame + warm interior backdrop
    const glowMat = new THREE.MeshBasicMaterial({ color: 0xf4c37e, transparent: true, opacity: 0.34 });
    addBox(this.layerGroups.ground, 0.08, 1.98, 2.08, 3.05, 1.65, 1.85, glowMat);
    addBox(this.layerGroups.ground, 0.08, 2.1, 2.2, 3.28, 1.65, 1.85, glass);
    addBox(this.layerGroups.ground, 0.1, 2.12, 0.1, 3.3, 1.65, 0.78, black);
    addBox(this.layerGroups.ground, 0.1, 2.12, 0.1, 3.3, 1.65, 2.92, black);
    // Warm ground floor interior oak floor slab
    addBox(this.layerGroups.ground, 6.9, 0.14, 7.2, -0.35, 0.3, -0.4, oak);

    // 3. Upper piano nobile (3.1 – 6.2 m): open loft with signature L-corner glass window
    const upY = 3.1;
    // Floor slab extending beneath balconies
    addBox(this.layerGroups.upper, 8.4, 0.26, 8.6, 0.15, upY + 0.13, 0.0, lightGrey);
    // Interior solid back & west partition walls
    addBox(this.layerGroups.upper, 0.24, 2.95, 7.2, -3.75, upY + 1.6, -0.5, white);
    addBox(this.layerGroups.upper, 6.6, 2.95, 0.24, -0.45, upY + 1.6, -3.98, white);
    // South & East partial solid walls leaving the NE corner completely glazed!
    addBox(this.layerGroups.upper, 3.6, 2.95, 0.24, -1.9, upY + 1.6, 3.35, white);
    addBox(this.layerGroups.upper, 0.24, 2.95, 3.2, 3.55, upY + 1.6, -2.35, lightGrey);
    // Famous warm interior glow + De Stijl interior sliding partitions (grey/yellow/blue hint)
    addBox(this.layerGroups.upper, 6.2, 0.08, 6.4, -0.3, upY + 0.3, -0.4, oak);
    addBox(this.layerGroups.upper, 0.14, 2.55, 2.1, -0.2, upY + 1.55, -1.4, red);
    addBox(this.layerGroups.upper, 2.1, 2.55, 0.14, 0.9, upY + 1.55, -0.8, yellow);
    const warmLight = new THREE.PointLight(0xffcb80, 9.0, 14, 1.5);
    warmLight.position.set(1.6, upY + 2.2, 1.4);
    this.layerGroups.upper.add(warmLight);

    // Vanishing L-corner window glazing (NO corner structural column!)
    addBox(this.layerGroups.upper, 3.6, 2.45, 0.08, 1.75, upY + 1.55, 3.32, glass);
    addBox(this.layerGroups.upper, 0.08, 2.45, 4.1, 3.55, upY + 1.55, 1.32, glass);
    // Delicate black mullions framing the openable sashes (leaving the exact corner airy)
    addBox(this.layerGroups.upper, 0.09, 2.48, 0.12, 0.55, upY + 1.55, 3.35, black);
    addBox(this.layerGroups.upper, 0.09, 2.48, 0.12, 2.1, upY + 1.55, 3.35, black);
    addBox(this.layerGroups.upper, 0.12, 2.48, 0.09, 3.55, upY + 1.55, 0.45, black);
    addBox(this.layerGroups.upper, 0.12, 2.48, 0.09, 3.55, upY + 1.55, 1.95, black);
    // Iconic horizontal corner sill & upper guide track
    addBox(this.layerGroups.upper, 3.7, 0.12, 0.24, 1.75, upY + 0.34, 3.36, black);
    addBox(this.layerGroups.upper, 0.24, 0.12, 4.15, 3.58, upY + 0.34, 1.32, black);

    // 4. Independent floating white & grey cantilevered balcony planes
    // Projecting tall vertical white corner screen plane (front-left)
    addBox(this.layerGroups.planes, 0.22, 3.65, 2.9, -2.55, 4.75, 4.15, white);
    // Front cantilevered balcony slab & white parapet
    addBox(this.layerGroups.planes, 3.6, 0.18, 1.45, -0.35, 3.22, 4.25, lightGrey);
    addBox(this.layerGroups.planes, 3.4, 1.05, 0.16, -0.35, 3.84, 4.88, white);
    // East cantilevered wide balcony slab & grey parapet
    addBox(this.layerGroups.planes, 1.8, 0.18, 5.1, 4.45, 3.22, -0.3, white);
    addBox(this.layerGroups.planes, 0.18, 1.05, 4.8, 5.26, 3.84, -0.3, lightGrey);
    // Projecting east lower privacy wing wall
    addBox(this.layerGroups.planes, 2.8, 3.35, 0.22, 4.55, 1.67, -2.85, lightGrey);
    // Overshooting vertical grey side fin
    addBox(this.layerGroups.planes, 0.2, 6.95, 1.6, 3.72, 3.5, -3.9, darkGrey);

    // 5. Iconic Primary De Stijl Steel & Timber Linear Beams (Red, Blue, Yellow, Black)
    addBox(this.layerGroups.primary, 0.18, 0.18, 6.2, 4.18, 6.25, 0.4, red);     // east red steel eave beam
    addBox(this.layerGroups.primary, 5.2, 0.18, 0.18, 0.8, 4.95, 4.98, yellow);  // front floating yellow bar
    addBox(this.layerGroups.primary, 0.18, 2.15, 0.18, 5.28, 4.35, 2.12, yellow);// east yellow corner post
    addBox(this.layerGroups.primary, 0.2, 3.45, 0.2, -0.35, 1.72, 4.9, red);     // front vertical red support
    addBox(this.layerGroups.primary, 0.18, 0.24, 3.4, -3.82, 4.65, 2.55, blue);  // west upper blue rail
    addBox(this.layerGroups.primary, 2.95, 0.16, 0.16, 2.25, 2.95, 3.65, blue);  // lower transom blue beam
    addBox(this.layerGroups.primary, 0.22, 3.22, 0.22, 3.38, 1.61, 3.38, black); // lower corner stanchion stops below upper L-corner window!
    addBox(this.layerGroups.primary, 0.16, 2.95, 0.16, 2.1, 4.65, 2.1, black);    // recessed interior steel column preserving mullion-free corner

    // 6. Floating Overshooting Flat Roof Slabs & Central Stepped Lantern Skylight
    addBox(this.layerGroups.roof, 9.6, 0.22, 9.4, 0.35, 6.45, 0.05, darkGrey);
    addBox(this.layerGroups.roof, 6.8, 0.18, 5.4, -0.35, 6.72, -0.5, white);
    // Raised stairwell skylight lantern box
    addBox(this.layerGroups.roof, 2.6, 1.05, 2.6, -0.8, 7.25, -0.6, lightGrey);
    addBox(this.layerGroups.roof, 2.4, 0.82, 0.08, -0.8, 7.25, 0.72, glass);
    addBox(this.layerGroups.roof, 3.0, 0.14, 3.0, -0.8, 7.82, -0.6, black);

    Object.values(this.layerGroups).forEach((g) => this.monumentGroup.add(g));
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(4.6, 0, 6.4);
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
    this.layerGroups.upper.position.y = v * 1.4;
    this.layerGroups.planes.position.x = v * 1.5;
    this.layerGroups.planes.position.z = v * 1.5;
    this.layerGroups.primary.position.z = v * 2.4;
    this.layerGroups.roof.position.y = v * 3.8;
  }

  setScaleVisible(v: boolean) { this.scaleFigure.visible = v; }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      this.camera.position.set(5.5, 1.72, 11.2);
      this.controls.target.set(0.5, 3.2, 0.5);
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
    this.camGoal = { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...(target ?? [0.2, 3.3, 0.5])) };
  }

  setSunAngle(hourNorm: number) { this.env.setSunAngle(hourNorm); }

  resetView() {
    this.camGoal = { pos: new THREE.Vector3(13.8, 5.8, 15.6), target: new THREE.Vector3(0.2, 3.3, 0.5) };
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
        const move = new THREE.Vector3().addScaledVector(dir, fwd * 4.2 * dt).addScaledVector(right, strafe * 4.2 * dt);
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
