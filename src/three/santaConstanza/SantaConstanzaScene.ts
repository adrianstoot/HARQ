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
  pbrGranite,
  pbrMarble,
  pbrStonePlaza,
} from '@/three/shared/archvizMaterials';
import type { ArchvizHotspot, ArchvizLayerDef, ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';

/**
 * ArchViz Pro 3D Studio: Mausoleum of Santa Costanza (Via Nomentana, Rome, c. 337–351 AD).
 * Exact surveyed radial geometry:
 *  - Exterior brick rotunda drum: Ø 29 m (r = 14.5 m) with bi-apsidal entrance narthex
 *  - Inner luminous clerestory cylinder: Ø 11.5 m (r = 5.75 m) pierced by 12 glowing arched windows
 *  - 12 radially paired twin granite Composite columns (24 shafts) carrying the central arcade
 *  - Pitched Roman terracotta tiled ambulatory & central dome roofs
 *  - Central Imperial red porphyry sarcophagus altar beneath the domed light cylinder
 */

export const COSTANZA_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: 'Via Nomentana y cipreses', en: 'Site & Roman cypresses' },
  { key: 'narthex', es: 'Nártex biabsidal', en: 'Bi-apsidal narthex' },
  { key: 'outer_wall', es: 'Muro anular de ladrillo (Ø 29 m)', en: 'Outer brick ring (Ø 29 m)' },
  { key: 'columns', es: '12 pares de columnas radiales', en: '12 paired granite columns' },
  { key: 'drum', es: 'Tambor y 12 ventanales', en: 'Clerestory drum (12 windows)' },
  { key: 'roofs', es: 'Cubiertas de teja y cúpula', en: 'Tiled roofs & dome' },
];

export const COSTANZA_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'drum',
    labelEs: 'Tambor luminoso de 12 ventanales',
    labelEn: 'Clerestory drum with 12 windows',
    pos: [24, 15.5, 24],
    lookAt: [0, 12.2, 0],
    detailEs: 'El cilindro central (Ø 11,5 m) se eleva por encima del deambulatorio abriendo doce vanos en arco que inundan el eje vertical de luz romana.',
    detailEn: 'The elevated central cylinder (Ø 11.5 m) opens 12 arched windows flooding the core with daylight.',
  },
  {
    id: 'columns',
    labelEs: '12 pares de columnas compuestas',
    labelEn: '12 paired granite columns',
    pos: [0, 3.6, 9.8],
    lookAt: [0, 3.4, -2.5],
    detailEs: 'Veinticuatro fustes reutilizados de granito unidos radialmente por bloques de entablamento descargan el tambor sobre la bóveda anular.',
    detailEn: 'Twenty-four spolia granite shafts paired radially carry entablature blocks supporting the arcade.',
  },
  {
    id: 'outer',
    labelEs: 'Doble envolvente concéntrica (Ø 29 m)',
    labelEn: 'Double concentric shell (Ø 29 m)',
    pos: [-26, 9.8, 22],
    lookAt: [-6, 4.5, 0],
    detailEs: 'Muro cilíndrico de opus latericium de 3 m de espesor con nichos interiores semicirculares y rectangulares alternados en penumbra.',
    detailEn: 'Thick Roman brickwork ring housing alternating rectangular and semicircular shaded niches.',
  },
  {
    id: 'narthex',
    labelEs: 'Nártex biabsidal de acceso',
    labelEn: 'Bi-apsidal entrance narthex',
    pos: [12, 6.2, 27],
    lookAt: [0, 4.0, 16.5],
    detailEs: 'Vestíbulo rectangular transversal rematado por dos exedras semicirculares opuestas que articulaban el tránsito desde la basílica de Santa Inés.',
    detailEn: 'Transverse entrance vestibule terminated by twin semicircular exedrae.',
  },
  {
    id: 'sarcophagus',
    labelEs: 'Eje funerario y sarcófago de pórfido',
    labelEn: 'Central axis & porphyry sarcophagus',
    pos: [0, 2.2, 6.2],
    lookAt: [0, 1.4, -0.5],
    detailEs: 'Contraste paleocristiano entre el deambulatorio procesional en sombra (mosaicos vitivinícolas) y el foco solar central sobre la tumba imperial.',
    detailEn: 'Axial contrast between the mosaic-vaulted dark ambulatory and the sunlit central tomb.',
  },
];

export class SantaConstanzaScene implements ArchvizSceneController {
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
  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 22, THREE.FrontSide);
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
    this.scene.fog = new THREE.FogExp2('#1c2435', 0.0065);

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.2, 320);
    this.camera.position.set(27.5, 13.8, 33.0);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(0, 6.2, 1.5);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 2.0;
    this.controls.maxDistance = 88;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.86,
      shadowMapSize: 2048,
      sunIntensity: 2.4,
    });
    this.env.sunLight.position.set(34, 24, 22);
    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);

    this.scene.add(buildSkyDome('mediterranean-dusk'));

    const romanBrick = pbrBrick({ base: '#a65d42', mortar: '#c6b79f', repeatX: 4, repeatY: 2, seed: 701 });
    const romanBrickExtrude = pbrBrick({ base: '#a65d42', mortar: '#c6b79f', repeatX: 0.22, repeatY: 0.22, seed: 701 });
    const roofTile = pbrBrick({ base: '#8c422c', mortar: '#6b3220', repeatX: 5, repeatY: 3, seed: 702 });
    const granite = pbrGranite({ base: '#5f5b58', repeatX: 1, repeatY: 2, roughness: 0.36, seed: 703 });
    const marble = pbrMarble({ base: '#ddd2bf', repeatX: 2, repeatY: 2, seed: 704 });
    const porphyry = new THREE.MeshStandardMaterial({ color: 0x5c222a, roughness: 0.28, metalness: 0.14 });
    const plaza = pbrStonePlaza({ base: '#767063', repeatX: 10, repeatY: 10, seed: 705 });
    const winGlow = new THREE.MeshStandardMaterial({
      color: 0xffdf9e,
      emissive: 0xc28a38,
      emissiveIntensity: 0.48,
      roughness: 0.25,
    });
    const darkDoor = new THREE.MeshStandardMaterial({ color: 0x261d17, roughness: 0.72 });

    for (const def of COSTANZA_LAYERS) this.layerGroups[def.key] = new THREE.Group();

    // 1. Via Nomentana stone forecourt & Roman pines/cypresses
    const ground = new THREE.Mesh(new THREE.BoxGeometry(96, 0.5, 96), plaza);
    ground.position.y = -0.25; ground.receiveShadow = true;
    this.layerGroups.site.add(ground);
    [[-24, 14, 11.5, 11], [-22, -16, 12.2, 22], [24, 12, 10.8, 33], [22, -18, 11.8, 44]].forEach(
      ([tx, tz, th, sd]) => this.layerGroups.site.add(createTree(tx, tz, th, sd, 0x3b4e34)),
    );

    // Subtle interior travertine mosaic floor disc
    const floorDisc = new THREE.Mesh(new THREE.CylinderGeometry(14.0, 14.0, 0.22, 36), marble);
    floorDisc.position.y = 0.11; floorDisc.receiveShadow = true;
    this.layerGroups.site.add(floorDisc);

    // Central red porphyry imperial sarcophagus beneath oculus drum
    const sarcBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.4, 1.5), marble);
    sarcBase.position.y = 0.4;
    const sarcBody = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.2, 1.25), porphyry);
    sarcBody.position.y = 1.2; sarcBody.castShadow = true;
    const sarcLid = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 2.28, 12, 1, false, 0, Math.PI), porphyry);
    sarcLid.rotation.z = Math.PI / 2; sarcLid.position.y = 1.8;
    this.layerGroups.site.add(sarcBase, sarcBody, sarcLid);

    // 2. Outer thick Roman brickwork ring (Ø 29 m -> r = 14.5 m, height = 7.4 m, hollowed via Ring/Extrude!)
    const outerShape = new THREE.Shape();
    outerShape.absarc(0, 0, 14.5, 0, Math.PI * 2, false);
    const innerHole = new THREE.Path();
    innerHole.absarc(0, 0, 11.6, 0, Math.PI * 2, true);
    outerShape.holes.push(innerHole);
    const outerWall = new THREE.Mesh(
      new THREE.ExtrudeGeometry(outerShape, { depth: 7.4, bevelEnabled: false, curveSegments: 48 }),
      romanBrickExtrude,
    );
    outerWall.rotation.x = Math.PI / 2;
    outerWall.position.y = 7.4;
    outerWall.castShadow = true; outerWall.receiveShadow = true;
    this.layerGroups.outer_wall.add(outerWall);

    // Exterior decorative brick pilasters & recessed arch bays around the ring
    for (let i = 0; i < 16; i++) {
      const ang = (i * Math.PI * 2) / 16;
      const butt = new THREE.Mesh(new THREE.BoxGeometry(0.95, 7.6, 0.72), pbrBrick({ base: '#9e5338', mortar: '#c4b59c', repeatX: 0.6, repeatY: 2, seed: 711 }));
      butt.position.set(Math.sin(ang) * 14.58, 3.8, Math.cos(ang) * 14.58);
      butt.rotation.y = ang;
      butt.castShadow = true;
      this.layerGroups.outer_wall.add(butt);
    }

    // 3. Bi-apsidal front entrance narthex (transverse hall + twin semicircular exedrae)
    const narBody = new THREE.Mesh(new THREE.BoxGeometry(11.8, 7.2, 5.4), romanBrick);
    narBody.position.set(0, 3.6, 16.4); narBody.castShadow = true; narBody.receiveShadow = true;
    this.layerGroups.narthex.add(narBody);
    for (const sx of [-5.9, 5.9]) {
      const apse = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 2.65, 6.8, 18), romanBrick);
      apse.position.set(sx, 3.4, 16.4); apse.castShadow = true;
      const apseRoof = new THREE.Mesh(new THREE.SphereGeometry(2.8, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), roofTile);
      apseRoof.scale.set(1, 0.45, 1); apseRoof.position.set(sx, 6.8, 16.4);
      this.layerGroups.narthex.add(apse, apseRoof);
    }
    // Triple arched entrance portico facade
    for (const dx of [-3.1, 0, 3.1]) {
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.75, 4.2, 0.35), darkDoor);
      door.position.set(dx, 2.1, 19.06);
      const arch = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.36, 16, 1, false, 0, Math.PI), darkDoor);
      arch.rotation.z = Math.PI / 2; arch.rotation.y = Math.PI / 2;
      arch.position.set(dx, 4.2, 19.06);
      this.layerGroups.narthex.add(door, arch);
    }
    const narRoof = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.45, 5.9), roofTile);
    narRoof.position.set(0, 7.4, 16.4);
    this.layerGroups.narthex.add(narRoof);

    // 4. Twelve Radially Paired Twin Granite Composite Columns (24 shafts!) carrying central ring
    for (let i = 0; i < 12; i++) {
      const ang = (i * Math.PI * 2) / 12;
      for (const r of [5.45, 6.85]) {
        const px = Math.sin(ang) * r;
        const pz = Math.cos(ang) * r;
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 4.8, 16), granite);
        shaft.position.set(px, 2.65, pz); shaft.castShadow = true; shaft.receiveShadow = true;
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.46, 0.76), marble);
        cap.position.set(px, 5.2, pz);
        this.layerGroups.columns.add(shaft, cap);
      }
      // Radial entablature tie block spanning each pair of columns
      const ent = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 2.2), marble);
      ent.position.set(Math.sin(ang) * 6.15, 5.75, Math.cos(ang) * 6.15);
      ent.rotation.y = ang;
      this.layerGroups.columns.add(ent);
    }

    // 5. Inner Luminous Clerestory Drum (Ø 11.5 m -> r = 5.75 m, rising to y = 16.8 m) with 12 arched glowing windows
    const drumShape = new THREE.Shape();
    drumShape.absarc(0, 0, 6.65, 0, Math.PI * 2, false);
    const drumHole = new THREE.Path();
    drumHole.absarc(0, 0, 5.65, 0, Math.PI * 2, true);
    drumShape.holes.push(drumHole);
    const drum = new THREE.Mesh(
      new THREE.ExtrudeGeometry(drumShape, { depth: 10.6, bevelEnabled: false, curveSegments: 36 }),
      romanBrickExtrude,
    );
    drum.rotation.x = Math.PI / 2;
    drum.position.y = 16.6;
    drum.castShadow = true; drum.receiveShadow = true;
    this.layerGroups.drum.add(drum);

    // 12 Clerestory glowing arched windows framed with crisp stone mullions
    for (let i = 0; i < 12; i++) {
      const ang = (i * Math.PI * 2) / 12 + Math.PI / 12;
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.55, 2.95, 0.35), winGlow);
      win.position.set(Math.sin(ang) * 6.68, 12.6, Math.cos(ang) * 6.68);
      win.rotation.y = ang;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.82, 3.12, 0.24), marble);
      frame.position.set(Math.sin(ang) * 6.62, 12.56, Math.cos(ang) * 6.62);
      frame.rotation.y = ang;
      const mull = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.0, 0.4), darkDoor);
      mull.position.set(Math.sin(ang) * 6.72, 12.6, Math.cos(ang) * 6.72);
      mull.rotation.y = ang;
      const arch = new THREE.Mesh(new THREE.CylinderGeometry(0.77, 0.77, 0.38, 14, 1, false, 0, Math.PI), winGlow);
      arch.rotation.z = Math.PI / 2; arch.rotation.y = ang + Math.PI / 2;
      arch.position.set(Math.sin(ang) * 6.68, 14.08, Math.cos(ang) * 6.68);
      this.layerGroups.drum.add(frame, win, mull, arch);
    }

    // 6. Roman Terracotta Tiled Conical Ambulatory Roof + Central Low Conical Dome Cap
    const ambRoof = new THREE.Mesh(new THREE.CylinderGeometry(6.95, 15.05, 3.0, 48, 1, true), roofTile);
    ambRoof.position.y = 8.9; ambRoof.castShadow = true; ambRoof.receiveShadow = true;
    const ambSoffit = new THREE.Mesh(new THREE.RingGeometry(5.65, 14.5, 48), marble);
    ambSoffit.rotation.x = Math.PI / 2; ambSoffit.position.y = 7.38;
    const mainRoof = new THREE.Mesh(new THREE.ConeGeometry(7.35, 3.4, 36), roofTile);
    mainRoof.position.y = 18.3; mainRoof.castShadow = true; mainRoof.receiveShadow = true;
    const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.4, 10), marble);
    finial.position.y = 20.5;
    this.layerGroups.roofs.add(ambRoof, ambSoffit, mainRoof, finial);

    Object.values(this.layerGroups).forEach((g) => this.monumentGroup.add(g));
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(6.2, 0, 21.5);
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
    this.layerGroups.narthex.position.z = v * 5.2;
    this.layerGroups.columns.position.y = v * 2.0;
    this.layerGroups.drum.position.y = v * 5.8;
    this.layerGroups.roofs.position.y = v * 10.5;
  }

  setScaleVisible(v: boolean) { this.scaleFigure.visible = v; }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      this.camera.position.set(0, 1.72, 24.5);
      this.controls.target.set(0, 3.0, 0);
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
    this.camGoal = { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...(target ?? [0, 6.2, 1.5])) };
  }

  setSunAngle(hourNorm: number) { this.env.setSunAngle(hourNorm); }

  resetView() {
    this.camGoal = { pos: new THREE.Vector3(27.5, 13.8, 33.0), target: new THREE.Vector3(0, 6.2, 1.5) };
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
        const move = new THREE.Vector3().addScaledVector(dir, fwd * 5.2 * dt).addScaledVector(right, strafe * 5.2 * dt);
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
