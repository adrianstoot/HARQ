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
  createHorizonApron,
  createHumanScaleFigure,
  createRecessedWindow,
  createTree,
  pbrBronze,
  pbrCopperPatina,
  pbrGildedGold,
  pbrGlass,
  pbrGranite,
  pbrSandstone,
  pbrStonePlaza,
} from '@/three/shared/archvizMaterials';
import type { ArchvizHotspot, ArchvizLayerDef, ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';

/**
 * ArchViz Pro 3D Studio: Neue Wache (Karl Friedrich Schinkel, Berlin, 1816–1818).
 * With Tessenow 1931 interior circular oculus reform & Unter den Linden context.
 */

export const NEUE_WACHE_LAYERS: ArchvizLayerDef[] = [
  { key: 'plaza', es: 'Plaza y arbolado', en: 'Plaza & lindens' },
  { key: 'pylons', es: 'Torreones de esquina', en: 'Corner pylons' },
  { key: 'walls', es: 'Bloque y cámara memorial', en: 'Main hall & chamber' },
  { key: 'portico', es: 'Pórtico hexástilo dórico', en: 'Hexastyle Doric portico' },
  { key: 'entablature', es: 'Triglifos y frontón', en: 'Triglyph frieze & pediment' },
  { key: 'roof', es: 'Cubierta y óculo (1931)', en: 'Roof & Tessenow oculus' },
];

export const NEUE_WACHE_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'portico',
    labelEs: 'Pórtico hexástilo dórico',
    labelEn: 'Hexastyle Doric portico',
    pos: [12, 5.2, 16.5],
    lookAt: [0, 3.8, 7.6],
    detailEs: 'Seis columnas dóricas estriadas sin basa de arenisca de Silesia que reinterpretan el templo clásico como guardia cívica prusiana.',
    detailEn: 'Six baseless fluted Silesian sandstone Doric columns anchoring the civic facade.',
  },
  {
    id: 'fronton',
    labelEs: 'Friso de triglifos y frontón',
    labelEn: 'Triglyph frieze & pediment',
    pos: [0.5, 8.8, 17.5],
    lookAt: [0, 8.1, 7.4],
    detailEs: 'Entablamento dórico de rigor arqueológico coronado por tímpano con relieve en bronce dorado de la Victoria de Schadow/Schinkel.',
    detailEn: 'Strict Doric entablature crowned by a gilded-bronze Victory pediment relief.',
  },
  {
    id: 'torreones',
    labelEs: 'Cuatro torreones macizos',
    labelEn: 'Four battered corner pylons',
    pos: [-16, 7.2, 14],
    lookAt: [-6.8, 4.6, 5.4],
    detailEs: 'Volúmenes ciegos de esquina inspirados en el castrum romano, reforzando la gravitas defensiva y simetría cúbica.',
    detailEn: 'Blind corner bastions recalling a Roman castrum, projecting slightly from the cube.',
  },
  {
    id: 'oculo',
    labelEs: 'Óculo zenital (reforma Tessenow 1931)',
    labelEn: 'Central oculus (Tessenow 1931)',
    pos: [8.5, 16.5, 9.5],
    lookAt: [0, 8.8, -1.0],
    detailEs: 'Abertura circular real de 3,8 m en la cubierta de cobre patinado que baña en luz natural vertical el bloque memorial interior.',
    detailEn: 'Open 3.8 m circular oculus in the patinated roof illuminating the central memorial slab.',
  },
  {
    id: 'umbral',
    labelEs: 'Umbral y eje ceremonial',
    labelEn: 'Ceremonial threshold',
    pos: [0, 2.2, 11.8],
    lookAt: [0, 2.4, 0],
    detailEs: 'Tres gradas de granito conducen al gran portal de bronce hacia la cámara oscura de piedra iluminada exclusivamente desde arriba.',
    detailEn: 'Three granite steps lead through recessed bronze doors to the zenith-lit stone chamber.',
  },
];

export class NeueWacheScene implements ArchvizSceneController {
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
  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.6, 0, 12, THREE.FrontSide);
  private scanOrig = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
  private scanActive = false;
  private walking = false;
  private keys = new Set<string>();
  private touchMove = { x: 0, y: 0 };
  private raf = 0;
  private clock = new THREE.Clock();
  private disposed = false;
  private camGoal: { pos: THREE.Vector3; target: THREE.Vector3 } | null = null;
  private sunRayMesh: THREE.Mesh;

  constructor(private container: HTMLElement) {
    const w = Math.max(320, container.clientWidth || window.innerWidth);
    const h = Math.max(240, container.clientHeight || window.innerHeight);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(w, h);
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#131b29');
    this.scene.fog = new THREE.FogExp2('#1c2636', 0.0085);

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 260);
    this.camera.position.set(16.5, 6.8, 22.8);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(0, 4.2, 1.0);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 2.5;
    this.controls.maxDistance = 60;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.84,
      shadowMapSize: 2048,
      sunIntensity: 2.35,
    });
    this.env.sunLight.position.set(30, 17, 16);
    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);

    this.scene.add(buildSkyDome('berlin-morning'));

    const sandstone = pbrSandstone({ base: '#ccb794', repeatX: 3, repeatY: 2, seed: 101 });
    const sandstoneDark = pbrSandstone({ base: '#b8a280', repeatX: 2, repeatY: 2, seed: 102 });
    const granite = pbrGranite({ base: '#504c47', repeatX: 2, repeatY: 2 });
    const plazaMat = pbrStonePlaza({ repeatX: 8, repeatY: 8, base: '#6e6a62', seed: 103 });
    const bronze = pbrBronze(0x4a3d2d, 0.34);
    const gold = pbrGildedGold(0xd5ac56);
    const copper = pbrCopperPatina(0x567c6f);
    const glass = pbrGlass(0x7ca2ba, 0.48);
    const grass = new THREE.MeshStandardMaterial({ color: 0x45583a, roughness: 0.95 });

    for (const def of NEUE_WACHE_LAYERS) this.layerGroups[def.key] = new THREE.Group();

    // 1. Plaza, atmospheric horizon apron, crepidoma steps, lawn borders, bollards & Unter den Linden trees
    const ground = new THREE.Mesh(new THREE.BoxGeometry(68, 0.6, 60), plazaMat);
    ground.position.set(0, -0.3, 0);
    ground.receiveShadow = true;
    this.layerGroups.plaza.add(ground);
    this.layerGroups.plaza.add(createHorizonApron(0x7c8696, -0.34, 200));

    for (const sx of [-19, 19]) {
      const lawn = new THREE.Mesh(new THREE.BoxGeometry(14, 0.14, 34), grass);
      lawn.position.set(sx, 0.05, -2);
      lawn.receiveShadow = true;
      this.layerGroups.plaza.add(lawn);
    }
    // Granite approach bollards flanking entrance axis
    for (const bx of [-7.5, -4.5, 4.5, 7.5]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.85, 10), granite);
      post.position.set(bx, 0.425, 14.2);
      post.castShadow = true;
      this.layerGroups.plaza.add(post);
    }
    // Prussian linden trees framing the flanks without blocking the hero 3/4 view
    [[-19.5, 5.5, 7.6, 1], [-21.5, -5.0, 8.2, 2], [-18.5, -14.5, 7.4, 3], [21.5, -1.5, 7.8, 4], [20.5, -12.5, 8.4, 5], [-12.5, -20.0, 8.0, 6]].forEach(
      ([tx, tz, th, sd]) => this.layerGroups.plaza.add(createTree(tx, tz, th, sd, 0x3f5436)),
    );

    // 3 granite steps across front & plinth base
    for (let i = 0; i < 3; i++) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(17.6 - i * 0.6, 0.24, 21.8 - i * 0.6), granite);
      st.position.set(0, 0.12 + i * 0.24, 1.0);
      st.castShadow = true; st.receiveShadow = true;
      this.layerGroups.walls.add(st);
    }
    const baseY = 0.72;

    // 2. Four battered corner bastion pylons
    const pylonH = 9.25;
    const pylonPositions: Array<[number, number]> = [
      [-6.8, 5.4], [6.8, 5.4], [-6.8, -7.8], [6.8, -7.8],
    ];
    for (const [px, pz] of pylonPositions) {
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(3.4, pylonH, 3.4), sandstoneDark);
      pylon.position.set(px, baseY + pylonH / 2, pz);
      pylon.castShadow = true; pylon.receiveShadow = true;
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.66, 1.15, 3.66), granite);
      plinth.position.set(px, baseY + 0.575, pz);
      plinth.castShadow = true;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(3.75, 0.42, 3.75), sandstone);
      cap.position.set(px, baseY + pylonH + 0.21, pz);
      cap.castShadow = true;
      this.layerGroups.pylons.add(pylon, plinth, cap);
    }

    // 3. Main hollow cube walls enclosing the dark granite Memorial Chamber
    const wallH = 8.9;
    const wallT = 1.25;
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(11.6, wallH, wallT), sandstone);
    backWall.position.set(0, baseY + wallH / 2, -7.8);
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(wallT, wallH, 12.6), sandstone);
    sideL.position.set(-6.4, baseY + wallH / 2, -1.2);
    const sideR = new THREE.Mesh(new THREE.BoxGeometry(wallT, wallH, 12.6), sandstone);
    sideR.position.set(6.4, baseY + wallH / 2, -1.2);
    // Front wall flanking monumental bronze portal
    const fL = new THREE.Mesh(new THREE.BoxGeometry(4.1, wallH, wallT), sandstone);
    fL.position.set(-3.75, baseY + wallH / 2, 4.9);
    const fR = new THREE.Mesh(new THREE.BoxGeometry(4.1, wallH, wallT), sandstone);
    fR.position.set(3.75, baseY + wallH / 2, 4.9);
    const fTop = new THREE.Mesh(new THREE.BoxGeometry(3.5, 3.1, wallT), sandstone);
    fTop.position.set(0, baseY + wallH - 1.55, 4.9);

    // Tall recessed panelled bronze double doors + arched transom grille
    const portalFrame = new THREE.Mesh(new THREE.BoxGeometry(3.65, 5.95, 0.35), bronze);
    portalFrame.position.set(0, baseY + 2.975, 4.5);
    const doorPanelMat = pbrBronze(0x2c241b, 0.42);
    const doorBacking = new THREE.Mesh(new THREE.BoxGeometry(2.86, 4.4, 0.24), doorPanelMat);
    doorBacking.position.set(0, baseY + 2.2, 4.66);
    const centerSeam = new THREE.Mesh(new THREE.BoxGeometry(0.08, 4.42, 0.28), bronze);
    centerSeam.position.set(0, baseY + 2.2, 4.68);
    // Coffered classical door panels (2 leaves × 3 tiers)
    for (const dx of [-0.72, 0.72]) {
      for (const dy of [0.95, 2.2, 3.45]) {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.88, 0.08), bronze);
        panel.position.set(dx, baseY + dy, 4.82);
        this.layerGroups.walls.add(panel);
      }
    }
    const transom = createRecessedWindow(2.9, 1.35, 0.25, bronze, glass, 3, 1);
    transom.position.set(0, baseY + 5.15, 5.38);

    // Subtle side windows in Prussian classical cadence
    for (const wz of [-4.2, -1.2, 1.8]) {
      for (const sx of [-7.05, 7.05]) {
        const win = createRecessedWindow(1.3, 2.3, 0.22, bronze, glass, 2, 3);
        win.position.set(sx, baseY + 4.4, wz);
        win.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
        this.layerGroups.walls.add(win);
      }
    }

    // Interior dark granite memorial floor & central block under Tessenow oculus
    const chamberFloor = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.16, 12.2), granite);
    chamberFloor.position.set(0, baseY + 0.08, -1.4);
    const altarSlab = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.9, 1.9), granite);
    altarSlab.position.set(0, baseY + 0.52, -1.4);
    altarSlab.receiveShadow = true; altarSlab.castShadow = true;
    const memorialSculpt = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 1.15, 14), bronze);
    memorialSculpt.position.set(0, baseY + 1.54, -1.4);
    memorialSculpt.castShadow = true;

    [backWall, sideL, sideR, fL, fR, fTop, portalFrame, chamberFloor].forEach((m) => {
      m.castShadow = true; m.receiveShadow = true;
      this.layerGroups.walls.add(m);
    });
    this.layerGroups.walls.add(doorBacking, centerSeam, transom, altarSlab, memorialSculpt);

    // Soft daylight volumetric beam dropping straight through the Tessenow oculus
    this.sunRayMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.85, 2.75, 8.9, 28, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xffe4b5,
        transparent: true,
        opacity: 0.08,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.sunRayMesh.position.set(0, baseY + 4.5, -1.4);
    this.layerGroups.roof.add(this.sunRayMesh);

    // 4. Hexastyle Baseless Doric Portico (6 fluted columns across front)
    const porticoColH = 6.75;
    const colXs = [-5.1, -3.06, -1.02, 1.02, 3.06, 5.1];
    for (const cx of colXs) {
      const col = createDoricColumn(porticoColH, 0.52, 0.41, sandstone);
      col.position.set(cx, baseY, 8.45);
      this.layerGroups.portico.add(col);
    }
    // Portico ceiling soffit
    const soffit = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.35, 4.4), sandstoneDark);
    soffit.position.set(0, baseY + porticoColH + 0.17, 6.8);
    soffit.castShadow = true; soffit.receiveShadow = true;
    this.layerGroups.portico.add(soffit);

    // 5. Full Doric Entablature (architrave + triglyphs/metopes + mutule cornice) + Pediment
    const entY = baseY + porticoColH;
    const architrave = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.72, 4.1), sandstone);
    architrave.position.set(0, entY + 0.36, 7.6);
    const frieze = new THREE.Mesh(new THREE.BoxGeometry(12.25, 0.78, 4.05), sandstoneDark);
    frieze.position.set(0, entY + 1.11, 7.6);
    // Crisp projecting triglyphs across front facade
    for (let i = 0; i < 11; i++) {
      const tx = -5.5 + i * 1.1;
      const trig = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.74, 0.14), sandstone);
      trig.position.set(tx, entY + 1.11, 9.66);
      trig.castShadow = true;
      this.layerGroups.entablature.add(trig);
    }
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(13.0, 0.34, 4.65), sandstone);
    cornice.position.set(0, entY + 1.67, 7.6);

    // Triangular pediment with crisp recessed tympanum frame & sculpted Victoria emblem
    const pedShape = new THREE.Shape();
    pedShape.moveTo(-6.35, 0);
    pedShape.lineTo(6.35, 0);
    pedShape.lineTo(0, 1.82);
    pedShape.closePath();
    const ped = new THREE.Mesh(new THREE.ExtrudeGeometry(pedShape, { depth: 4.1, bevelEnabled: false }), sandstone);
    ped.position.set(0, entY + 1.84, 5.55);
    ped.castShadow = true; ped.receiveShadow = true;

    // Recessed darker stone tympanum triangle for real sculptural shadow
    const tympShape = new THREE.Shape();
    tympShape.moveTo(-5.35, 0.14);
    tympShape.lineTo(5.35, 0.14);
    tympShape.lineTo(0, 1.56);
    tympShape.closePath();
    const tymp = new THREE.Mesh(new THREE.ShapeGeometry(tympShape), sandstoneDark);
    tymp.position.set(0, entY + 1.84, 9.67);
    this.layerGroups.entablature.add(tymp);

    // Projecting raking cornice mouldings framing the tympanum
    const slopeLen = Math.hypot(6.65, 1.9);
    const slopeAng = Math.atan2(1.9, 6.65);
    for (const sx of [-1, 1]) {
      const rake = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.2, 0.45), sandstone);
      rake.position.set(sx * 3.25, entY + 2.8, 9.75);
      rake.rotation.z = -sx * slopeAng;
      rake.castShadow = true;
      this.layerGroups.entablature.add(rake);
    }

    // Subtle classical Victoria relief silhouette (central winged figure + wreath + flanking relief)
    const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.055, 8, 20), gold);
    wreath.position.set(0, entY + 2.52, 9.74);
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 0.56, 8), gold);
    torso.position.set(0, entY + 2.5, 9.74);
    const reliefMat = pbrSandstone({ base: '#c9b38e', repeatX: 1, repeatY: 1, seed: 204 });
    for (const sx of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.18, 0.07), gold);
      wing.position.set(sx * 0.42, entY + 2.66, 9.72);
      wing.rotation.z = sx * 0.34;
      this.layerGroups.entablature.add(wing);
      // Draped neoclassical relief figures flanking Victoria
      const fig1 = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.16, 0.72, 10), reliefMat);
      fig1.position.set(sx * 1.45, entY + 2.38, 9.71);
      const fig2 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.42, 0.09), reliefMat);
      fig2.position.set(sx * 2.55, entY + 2.24, 9.71);
      fig2.rotation.z = -sx * 0.18;
      this.layerGroups.entablature.add(fig1, fig2);
    }
    this.layerGroups.entablature.add(wreath, torso);

    // Perimeter upper cornice wrapping the cube
    const sideEntL = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 13.5), sandstone);
    sideEntL.position.set(-6.45, baseY + wallH + 0.55, -1.2);
    const sideEntR = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 13.5), sandstone);
    sideEntR.position.set(6.45, baseY + wallH + 0.55, -1.2);
    const backEnt = new THREE.Mesh(new THREE.BoxGeometry(13.8, 1.1, 1.4), sandstone);
    backEnt.position.set(0, baseY + wallH + 0.55, -7.85);
    [architrave, frieze, cornice, sideEntL, sideEntR, backEnt].forEach((m) => {
      m.castShadow = true; m.receiveShadow = true;
      this.layerGroups.entablature.add(m);
    });
    this.layerGroups.entablature.add(ped);

    // 6. Patinated Copper Roof Slab with Real Open Circular Oculus (Ø 3.8 m)
    const roofShape = new THREE.Shape();
    roofShape.moveTo(-6.7, -6.5);
    roofShape.lineTo(6.7, -6.5);
    roofShape.lineTo(6.7, 6.5);
    roofShape.lineTo(-6.7, 6.5);
    roofShape.closePath();
    const oculusHole = new THREE.Path();
    oculusHole.absarc(0, 0, 1.9, 0, Math.PI * 2, true);
    roofShape.holes.push(oculusHole);
    const roofSlab = new THREE.Mesh(
      new THREE.ExtrudeGeometry(roofShape, { depth: 0.48, bevelEnabled: false }),
      copper,
    );
    roofSlab.rotation.x = Math.PI / 2;
    roofSlab.position.set(0, baseY + wallH + 0.35, -1.4);
    roofSlab.castShadow = true; roofSlab.receiveShadow = true;

    const oculusRim = new THREE.Mesh(new THREE.TorusGeometry(1.94, 0.16, 12, 36), bronze);
    oculusRim.rotation.x = Math.PI / 2;
    oculusRim.position.set(0, baseY + wallH + 0.38, -1.4);
    this.layerGroups.roof.add(roofSlab, oculusRim);

    Object.values(this.layerGroups).forEach((g) => this.monumentGroup.add(g));
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(6.2, 0, 11.4);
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
    this.layerGroups.pylons.position.y = v * 0.6;
    this.layerGroups.walls.position.y = v * 0.9;
    this.layerGroups.portico.position.z = v * 2.2;
    this.layerGroups.entablature.position.y = v * 2.6;
    this.layerGroups.roof.position.y = v * 4.4;
  }

  setScaleVisible(v: boolean) { this.scaleFigure.visible = v; }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      this.camera.position.set(0, 1.72, 16.5);
      this.controls.target.set(0, 2.8, 0);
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
        if (!m.isMesh || m === this.sunRayMesh) return;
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
    this.camGoal = {
      pos: new THREE.Vector3(...pos),
      target: new THREE.Vector3(...(target ?? [0, 4.0, 0])),
    };
  }

  setSunAngle(hourNorm: number) { this.env.setSunAngle(hourNorm); }

  resetView() {
    this.camGoal = { pos: new THREE.Vector3(16.5, 6.8, 22.8), target: new THREE.Vector3(0, 4.2, 1.0) };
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
