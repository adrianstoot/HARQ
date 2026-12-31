import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { setupPhysicalEnvironment, type EnvironmentHandle } from '@/core/EnvironmentSetup';
import { createPostFX, type PostFXHandle } from '@/core/PostFX';
import { SectionBox, type SectionBoxBounds, type SectionBoxState } from '@/modules/monument/SectionBox';
import { createArchitecturalScanMaterial } from '@/shaders/ScanMaterial';
import { disposeObject } from '@/utils/disposeScene';
import { buildSkyDome, createHumanScaleFigure } from '@/three/shared/archvizMaterials';
import {
  pbrArchConcrete,
  pbrChicagoAsphalt,
  pbrClearPlateGlass,
  pbrMiesSteel,
  pbrRomanTravertine,
} from '@/three/shared/archvizPbr4K';
import { attachGeoreferencedBasePlane } from '@/three/shared/georeferencedBasePlane';
import type { ArchvizHotspot, ArchvizLayerDef, ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';

/**
 * ArchViz Pro 3D Architectural Studio:
 * Monadnock Building — North Load-Bearing Half (53 W. Jackson Blvd, Chicago, 1889–1891)
 * Architects: Daniel H. Burnham & John Wellborn Root · Site: Dearborn St & Jackson Blvd (41.8777° N, -87.6295° W)
 *
 * Authentic Tallest Load-Bearing Brick Skyscraper Reconstruction (Chicago School Landmark):
 * - 16 stories (H = 65.5 m, 20.4 m × 60.0 m slab): absolute physical climax of load-bearing masonry
 *   construction before full steel-skeleton skyscrapers took over (demonstrated right next door in
 *   Holabird & Roche’s 1893 south addition).
 * - Astonishing 6-foot (1.83 m) thick battered purple-brown pressed-brick base walls sloping inward
 *   from the dark granite plinth, pierced by deeply splayed entrance arches & ground-floor shopfronts
 *   that visibly reveal the monumental wall thickness.
 * - Completely stripped of historicist ornament: chamfered sculptural corners, 16-story dark brick
 *   monolith modulated solely by rhythmic projecting vertical oriel bay windows (supported on concealed
 *   steel cantilever brackets) and flaring outward at the 16th story into an Egyptian cavetto parapet.
 * - Concealed internal iron/steel column-and-beam framework with diagonal wind-bracing portals +
 *   historic 60 m ground-floor Monadnock Arcade corridor in marble mosaic, mahogany & cast-iron stairs.
 */

export const MONADNOCK_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Chicago Loop: Dearborn St, Jackson Blvd y viaducto «L»', en: '01 · Chicago Loop: Dearborn St, Jackson Blvd & «L» elevated line' },
  { key: 'batteredBase', es: '02 · Zócalo en talud (muros portantes de ladrillo de 1,83 m)', en: '02 · Battered load-bearing brick base (1.83 m / 6 ft wall thickness)' },
  { key: 'ironSkeleton', es: '03 · Estructura interior metálica y arriostramiento contra viento', en: '03 · Internal cast/wrought-iron skeleton & diagonal wind bracing' },
  { key: 'masonryShaft', es: '04 · Fuste portante de 16 plantas en ladrillo marrón prensado', en: '04 · 16-story dark purple-brown pressed-brick masonry shaft (65.5 m)' },
  { key: 'bayWindows', es: '05 · Miradores verticales (bay-windows) y ventanas Chicago', en: '05 · Projecting vertical oriel bay windows & Chicago windows' },
  { key: 'cavettoCrown', es: '06 · Remate superior acampanado en gola egipcia (cavetto)', en: '06 · Outward-flaring Egyptian cavetto masonry parapet crown' },
  { key: 'lobbyInterior', es: '07 · Pasaje comercial interior, mosaico y escalera de fundición', en: '07 · Monadnock Arcade lobby, marble mosaic & cast-iron stair' },
];

export const MONADNOCK_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'corner-dearborn',
    labelEs: 'Esquina Dearborn & Jackson: el gran monolito de ladrillo (3/4)',
    labelEn: 'Dearborn & Jackson corner: the monumental brick monolith (3/4)',
    pos: [52, 34, 68],
    lookAt: [0, 32, 0],
    detailEs: 'Último y más alto rascacielos portante de ladrillo jamás construido (16 plantas, 65,5 m): despojado de todo ornamento historicista, su masa en talud y sus miradores rítmicos inauguran la abstracción moderna.',
    detailEn: 'Tallest load-bearing brick skyscraper ever erected (16 stories, 65.5 m): stripped of historicist ornament, its battered base, undulating bay windows and flared parapet forge monumental abstraction.',
  },
  {
    id: 'battered-base',
    labelEs: 'Zócalo en talud y muros de 1,83 m de espesor (1,70 m)',
    labelEn: 'Battered masonry base & 1.83 m (6 ft) thick load-bearing piers (1.70 m)',
    pos: [24, 3.2, 42],
    lookAt: [4, 5.2, 24],
    detailEs: 'Para soportar el peso propio de 16 plantas sin esqueleto metálico exterior, los muros perimetrales alcanzan 1,83 metros de espesor en planta baja y se ahúsan suavemente en talud al ascender.',
    detailEn: 'Carrying the dead weight of 16 brick stories without an outer steel frame demanded 6-foot-thick load-bearing walls at street level tapering inward up the battered plinth.',
  },
  {
    id: 'bay-windows',
    labelEs: 'Ritmo ondulante de miradores verticales (bay-windows)',
    labelEn: 'Rhythmic projecting vertical oriel bay windows along Dearborn St',
    pos: [34, 34, 16],
    lookAt: [8, 34, 0],
    detailEs: 'John Wellborn Root sustituye los pilares decorativos por hileras verticales de miradores salientes sostenidos mediante ménsulas metálicas ocultas que inundan de luz las oficinas del Loop.',
    detailEn: 'John Wellborn Root replaces applied ornament with crisp undulating vertical bays supported by hidden steel brackets, flooding the deep Chicago Loop offices with daylight.',
  },
  {
    id: 'cavetto-crown',
    labelEs: 'Remate egipcio en gola acampanada (cavetto · +65,5 m)',
    labelEn: 'Sculptural Egyptian cavetto flaring masonry parapet (+65.5 m)',
    pos: [36, 68, 44],
    lookAt: [0, 58, 8],
    detailEs: 'En lugar de una cornisa clásica sobrepuesta, el propio muro de ladrillo oscuro se curva hacia afuera en el piso 16 evocando el perfil monolítico de los pilonos egipcios.',
    detailEn: 'Rejecting tacked-on classical cornices, the dark brick wall itself flares seamlessly outward at the 16th story in a pure Egyptian cavetto profile.',
  },
  {
    id: 'arcade-lobby',
    labelEs: 'Galería interior del Monadnock: mosaico, caoba y fundición',
    labelEn: 'Monadnock Arcade lobby: marble mosaic, mahogany & cast iron',
    pos: [0.0, 2.2, 23.5],
    lookAt: [0.0, 2.5, -12.0],
    detailEs: 'Un eje comercial continuo atraviesa longitudinalmente los 60 metros de la planta baja con suelos de mosaico de mármol, escaparates en caoba y escaleras ornamentales de hierro fundido.',
    detailEn: 'A luminous 60-meter interior shopping arcade runs straight through the ground floor lined with marble mosaic floors, mahogany storefronts and cast-iron stairs.',
  },
  {
    id: 'dearborn-canyon',
    labelEs: 'Cañón urbano de Dearborn Street y viaducto del tren elevado «L»',
    labelEn: 'Dearborn Street urban canyon & Chicago «L» elevated steel trestle',
    pos: [46, 20, -56],
    lookAt: [0, 28, -4],
    detailEs: 'Enclavado en el corazón del Chicago Loop junto al tren elevado de Van Buren Street, el edificio encarna el momento histórico exacto de transición hacia el rascacielos de acero moderno.',
    detailEn: 'Anchored in the Chicago Loop beside the Van Buren Street elevated “L” tracks, the Monadnock marks the exact tectonic watershed into the steel-frame skyscraper age.',
  },
  {
    id: 'aerial-loop',
    labelEs: 'Vista aérea del bloque: activa «Despiece» para ver el núcleo metálico',
    labelEn: 'Aerial view: toggle Exploded View to reveal the hidden iron frame',
    pos: [-64, 78, 72],
    lookAt: [0, 28, 0],
    detailEs: 'Lectura íntegra de la pastilla esbelta de 20,4 × 60 m en el Loop de Chicago; despliega las capas para separar la cáscara portante de ladrillo del entramado metálico interior.',
    detailEn: 'Complete urban reading of the slender 20.4 × 60 m Loop slab; activate Exploded View to separate the outer load-bearing brick shell from the internal iron wind-braced frame.',
  },
];

/** 1024px Authentic Pressed Dark Purple-Brown Chicago Brick PBR (Burnham & Root Monadnock!) */
function createMonadnockBrickPbr(repeatX = 6, repeatY = 14): THREE.MeshStandardMaterial {
  let a = 2001 >>> 0;
  const rnd = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const S = 1024;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  // Dark brown-plum mortar joints matching the pressed brick seamlessly
  ctx.fillStyle = '#2c1b18';
  ctx.fillRect(0, 0, S, S);
  const rows = 28, cols = 10;
  const bh = S / rows, bw = S / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (bw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const v = rnd();
      const R = Math.round(74 + v * 28);
      const G = Math.round(42 + v * 16);
      const B = Math.round(37 + v * 14);
      ctx.fillStyle = `rgb(${R},${G},${B})`;
      ctx.fillRect(col * bw + off + 2, r * bh + 2, bw - 4, bh - 4);
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 12;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.84, metalness: 0.04 });
}

function createLoopNeighborMat(tint: string): THREE.MeshStandardMaterial {
  const c = document.createElement('canvas'); c.width = 512; c.height = 1024;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, 512, 1024);
  for (let r = 0; r < 16; r++) {
    for (let col = 0; col < 6; col++) {
      ctx.fillStyle = '#22272f';
      ctx.fillRect(22 + col * 80, 22 + r * 62, 48, 38);
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.78, metalness: 0.06 });
}

export class MonadnockScene implements ArchvizSceneController {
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
  private lobbyLights: THREE.PointLight[] = [];
  private glowMat!: THREE.MeshStandardMaterial;
  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 68, THREE.FrontSide);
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
    this.scene.background = new THREE.Color('#222e3d');
    this.scene.fog = new THREE.FogExp2('#b4c2ce', 0.0012);

    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.25, 760);
    this.camera.position.set(52, 34, 68);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(0, 32, 0);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 2.5;
    this.controls.maxDistance = 260;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.96,
      shadowMapSize: 2048,
      sunIntensity: 2.85,
      envIntensity: 0.72,
    });
    this.env.sunLight.position.set(78, 92, 72);
    this.env.sunLight.shadow.camera.left = -64;
    this.env.sunLight.shadow.camera.right = 64;
    this.env.sunLight.shadow.camera.top = 86;
    this.env.sunLight.shadow.camera.bottom = -46;
    this.env.sunLight.shadow.camera.far = 290;
    this.env.sunLight.shadow.camera.updateProjectionMatrix();

    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);
    this.scene.add(buildSkyDome('berlin-morning'));

    for (const def of MONADNOCK_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    // Authentic Chicago Loop Monadnock Material Palette!
    const brickShaftMat = createMonadnockBrickPbr(6, 14);
    const brickBaseMat = createMonadnockBrickPbr(5, 3);
    const granitePlinthMat = pbrArchConcrete({ base: '#4a413e', repeatX: 6, repeatY: 2, roughness: 0.74, tieHoles: false, seed: 2002 });
    const castIronMat = pbrMiesSteel({ color: '#212326', repeatX: 2, repeatY: 4, roughness: 0.38, metalness: 0.80, seed: 2003 });
    const woodSashMat = new THREE.MeshStandardMaterial({ color: '#38221a', roughness: 0.56 });
    const mahoganyMat = new THREE.MeshStandardMaterial({ color: '#542218', roughness: 0.32, metalness: 0.08 });
    const mosaicFloorMat = pbrRomanTravertine({ repeatX: 8, repeatY: 22, seed: 2004 });
    const sidewalkMat = pbrArchConcrete({ base: '#aba79f', repeatX: 12, repeatY: 16, roughness: 0.84, tieHoles: false, seed: 2005 });
    const asphaltMat = pbrChicagoAsphalt({ repeatX: 16, repeatY: 18, seed: 2006 });
    const clearGlassMat = pbrClearPlateGlass();
    const officeGlassMat = new THREE.MeshStandardMaterial({
      color: '#253340',
      roughness: 0.14,
      metalness: 0.54,
      envMapIntensity: 1.5,
    });
    this.glowMat = new THREE.MeshStandardMaterial({
      color: '#fff2cc',
      emissive: new THREE.Color('#ffd07a'),
      emissiveIntensity: 1.4,
      roughness: 0.3,
    });

    const addBox = (
      grp: THREE.Group,
      bw: number, bh: number, bd: number,
      x: number, y: number, z: number,
      mat: THREE.Material,
      cast = true, recv = true,
    ) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mat);
      m.position.set(x, y, z);
      m.castShadow = cast;
      m.receiveShadow = recv;
      grp.add(m);
      return m;
    };

    // =========================================================================
    // LAYER 1: SITE — CHICAGO LOOP (DEARBORN ST, JACKSON BLVD & ELEVATED "L")
    // =========================================================================
    const site = this.layerGroups.site;
    const satBase = attachGeoreferencedBasePlane(this.scene, 'monadnock-building');
    if (satBase) site.add(satBase);

    // Loop streets (Dearborn St +X, Jackson Blvd +Z, Plymouth Ct -X, Van Buren St -Z) + granite sidewalks
    addBox(site, 260, 0.28, 280, 0, -0.15, 0, asphaltMat, false, true);
    addBox(site, 27.0, 0.16, 68.0, 0, 0.08, 0, sidewalkMat, false, true);

    // Iconic Chicago Elevated "L" Steel Railway Viaduct spanning Van Buren Street South (-Z = -48)!
    addBox(site, 160, 1.35, 7.6, 0, 6.2, -48, castIronMat, true, true);
    for (let tx = -64; tx <= 64; tx += 14) {
      addBox(site, 0.65, 6.0, 0.65, tx, 3.0, -45.0, castIronMat, true, true);
      addBox(site, 0.65, 6.0, 0.65, tx, 3.0, -51.0, castIronMat, true, true);
    }

    // Neighboring Chicago Loop Historic Skyscrapers (set back across Federal Center Plaza & Jackson Blvd for clean 3/4 sightline!)
    const terraCottaMat = createLoopNeighborMat('#b9ad9b');
    const loopBrickMat = createLoopNeighborMat('#8e6456');
    const loopSteelMat = createLoopNeighborMat('#3b4048');
    addBox(site, 34, 62, 56, 86, 31, -18, loopSteelMat, true, true);    // Mies Federal Center across open Federal Plaza (+X)
    addBox(site, 28, 54, 48, -54, 27, -6, terraCottaMat, true, true);   // West Loop masonry block across Plymouth Ct
    addBox(site, 44, 48, 28, -32, 24, 82, loopBrickMat, true, true);    // North-West block across Jackson Blvd
    addBox(site, 22, 60, 32, 0, 30, -82, terraCottaMat, true, true);    // Fisher Building across Van Buren St

    // =========================================================================
    // MONADNOCK BUILDING DIMENSIONS (16 STORIES · H = 65.5 m!)
    //   Footprint at ground: W = 21.8 m (X) × L = 60.8 m (Z)
    //   Shaft above battered base: W = 20.4 m (X) × L = 59.4 m (Z), tapering smoothly to 19.6 × 58.6 m at 15F!
    // =========================================================================
    const Y0 = 0.16;
    const BASE_H = 8.4; // Ground (5.0 m) + Mezzanine (3.4 m) battered base!
    const SHAFT_H = 51.0; // Stories 3 through 15 (13 × 3.92 m)
    const TOP_SHAFT = Y0 + BASE_H + SHAFT_H; // 59.56 m
    const CROWN_H = 5.95; // 16th-story Egyptian cavetto flare -> 65.51 m EXACT!

    // =========================================================================
    // LAYER 2: BATTERED LOAD-BEARING BRICK BASE (1.83 m / 6 FT THICK WALLS!)
    // =========================================================================
    const base = this.layerGroups.batteredBase;
    // Heavy dark red-granite street plinth
    addBox(base, 22.4, 1.05, 61.4, 0, Y0 + 0.525, 0, granitePlinthMat, true, true);

    // Sculptural Battered Brick Base stepped in 4 fine tapering courses from 22.0×61.0 m inward to 20.5×59.5 m!
    const batterTiers = 4;
    for (let t = 0; t < batterTiers; t++) {
      const frac = t / (batterTiers - 1);
      const tw = 22.0 - frac * 1.5;
      const td = 61.0 - frac * 1.5;
      const th = (BASE_H - 0.9) / batterTiers;
      const ty = Y0 + 1.0 + t * th + th / 2;
      // Leave open central 4.6 m Arcade Portal at North (+Z) & South (-Z) ground floors so you can walk inside!
      if (t < 2) {
        addBox(base, (tw - 4.6) / 2, th + 0.04, td, -(tw + 4.6) / 4, ty, 0, brickBaseMat, true, true);
        addBox(base, (tw - 4.6) / 2, th + 0.04, td, (tw + 4.6) / 4, ty, 0, brickBaseMat, true, true);
      } else {
        addBox(base, tw, th + 0.04, td, 0, ty, 0, brickBaseMat, true, true);
      }
    }
    // Deeply splayed 1.8 m monumental Dearborn Street & Jackson Blvd ground-floor shopfront embrasures!
    for (const side of [-1, 1]) {
      for (let bz = -24; bz <= 24; bz += 8.0) {
        addBox(base, 0.35, 3.8, 4.6, side * 10.85, Y0 + 3.0, bz, woodSashMat, true, true);
        addBox(base, 0.40, 3.4, 4.2, side * 10.88, Y0 + 3.0, bz, clearGlassMat, false, false);
        addBox(base, 0.35, 2.3, 4.2, side * 10.40, Y0 + 6.7, bz, woodSashMat);
        addBox(base, 0.40, 2.0, 3.8, side * 10.42, Y0 + 6.7, bz, officeGlassMat, false, false);
      }
    }
    // Deep monumental North Jackson Blvd & South Van Buren Arcade Portal surrounds (showing 1.83 m wall thickness!)
    for (const sz of [-1, 1]) {
      addBox(base, 5.2, 4.6, 2.0, 0, Y0 + 2.3, sz * 29.8, granitePlinthMat, true, true);
      addBox(base, 3.8, 3.9, 2.2, 0, Y0 + 2.0, sz * 29.8, clearGlassMat, false, false);
    }

    // =========================================================================
    // LAYER 3: HIDDEN INTERNAL IRON/STEEL WIND-BRACED SKELETON
    // =========================================================================
    const skel = this.layerGroups.ironSkeleton;
    const dm = new THREE.Object3D();
    const skelMatrices: THREE.Matrix4[] = [];
    // Internal 4×7 cast-iron column grid straddling the central arcade cleanly (never blocking the ground corridor!)
    for (const cx of [-6.4, -2.55, 2.55, 6.4]) {
      for (let cz = -24; cz <= 24; cz += 8.0) {
        dm.position.set(cx, Y0 + (BASE_H + SHAFT_H) / 2, cz);
        dm.rotation.set(0, 0, 0);
        dm.scale.set(0.45, BASE_H + SHAFT_H, 0.45);
        dm.updateMatrix();
        skelMatrices.push(dm.matrix.clone());
      }
    }
    for (let fl = 2; fl <= 15; fl++) {
      const fy = Y0 + BASE_H + (fl - 2) * (SHAFT_H / 13);
      dm.position.set(0, fy, 0);
      dm.scale.set(17.8, 0.34, 56.8);
      dm.updateMatrix();
      skelMatrices.push(dm.matrix.clone());
    }
    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const skelInst = new THREE.InstancedMesh(unitBox, castIronMat, skelMatrices.length);
    skelMatrices.forEach((m, i) => skelInst.setMatrixAt(i, m));
    skelInst.instanceMatrix.needsUpdate = true;
    skel.add(skelInst);

    // =========================================================================
    // LAYER 4: 16-STORY LOAD-BEARING DARK PURPLE-BROWN PRESSED BRICK SHAFT
    //   Subtly tapered masonry monolith with Burnham & Root's chamfered corners!
    // =========================================================================
    const shaft = this.layerGroups.masonryShaft;
    // Build main masonry core subtly tapering from 20.4×59.4 m at 3F to 19.8×58.8 m at 15F
    addBox(shaft, 20.2, SHAFT_H, 59.2, 0, Y0 + BASE_H + SHAFT_H / 2, 0, brickShaftMat, true, true);
    // Subtle chamfered corner brick piers articulating the sculptural bevel up all 13 shaft stories
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, SHAFT_H, 8), brickShaftMat);
        ch.position.set(sx * 9.85, Y0 + BASE_H + SHAFT_H / 2, sz * 29.35);
        ch.castShadow = true; ch.receiveShadow = true;
        shaft.add(ch);
      }
    }

    // =========================================================================
    // LAYER 5: ICONIC UNDULATING PROJECTING ORIEL BAY WINDOWS & CHICAGO WINDOWS!
    //   5 continuous vertical projecting brick-and-glass bays on East/West (Dearborn & Plymouth),
    //   2 continuous vertical bays on North/South (Jackson & Van Buren) using blazing InstancedMesh!
    // =========================================================================
    const bays = this.layerGroups.bayWindows;
    const brickBayMats: THREE.Matrix4[] = [];
    const glassBayMats: THREE.Matrix4[] = [];
    const sashBayMats: THREE.Matrix4[] = [];

    const FLOORS_SHAFT = 13; // Stories 3..15
    const FL_H = SHAFT_H / FLOORS_SHAFT; // 3.92 m

    // 1) East (+X Dearborn St) & West (-X Plymouth Ct): 5 projecting vertical oriel bay columns + 6 flat window bays!
    const ewOrielZ = [-20.0, -10.0, 0.0, 10.0, 20.0];
    const ewFlatZ = [-25.0, -15.0, -5.0, 5.0, 15.0, 25.0];
    for (const side of [-1, 1]) {
      // Continuous vertical projecting oriel bay spines (protruding 1.05 m proud of the brick wall!)
      for (const oz of ewOrielZ) {
        // Splayed dark brick spandrel bands & vertical oriel bay side piers per floor
        for (let f = 0; f < FLOORS_SHAFT; f++) {
          const fy = Y0 + BASE_H + f * FL_H;
          // Brick spandrel apron projecting out at floor slab level
          dm.position.set(side * 10.55, fy + 0.55, oz);
          dm.rotation.set(0, 0, 0);
          dm.scale.set(1.15, 1.15, 3.8);
          dm.updateMatrix();
          brickBayMats.push(dm.matrix.clone());
          // Tall 3-sided projecting Chicago bay window glass
          dm.position.set(side * 10.60, fy + 2.35, oz);
          dm.scale.set(1.08, 2.45, 3.4);
          dm.updateMatrix();
          glassBayMats.push(dm.matrix.clone());
          // Crisp dark-wood vertical bay mullions framing front & splayed facets
          for (const dz of [-1.25, 0.0, 1.25]) {
            dm.position.set(side * 11.16, fy + 2.35, oz + dz);
            dm.scale.set(0.10, 2.50, 0.12);
            dm.updateMatrix();
            sashBayMats.push(dm.matrix.clone());
          }
        }
        // Sculptural brick corbel console supporting the bottom of each 13-story oriel bay!
        addBox(bays, 1.1, 1.3, 3.6, side * 10.45, Y0 + BASE_H - 0.5, oz, brickBaseMat, true, true);
      }
      // Deeply recessed flat Chicago punched windows alternating cleanly between the projecting bays!
      for (const fz of ewFlatZ) {
        for (let f = 0; f < FLOORS_SHAFT; f++) {
          const fy = Y0 + BASE_H + f * FL_H + 2.35;
          dm.position.set(side * 10.12, fy, fz);
          dm.scale.set(0.16, 2.35, 2.45);
          dm.updateMatrix();
          glassBayMats.push(dm.matrix.clone());
          dm.position.set(side * 10.22, fy, fz);
          dm.scale.set(0.08, 2.38, 0.10);
          dm.updateMatrix();
          sashBayMats.push(dm.matrix.clone());
        }
      }
    }

    // 2) North (+Z Jackson Blvd) & South (-Z Van Buren St): 2 vertical projecting oriel bays + central flat window!
    const nsOrielX = [-5.2, 5.2];
    const nsFlatX = [0.0];
    for (const side of [-1, 1]) {
      for (const ox of nsOrielX) {
        for (let f = 0; f < FLOORS_SHAFT; f++) {
          const fy = Y0 + BASE_H + f * FL_H;
          dm.position.set(ox, fy + 0.55, side * 30.05);
          dm.scale.set(3.8, 1.15, 1.15);
          dm.updateMatrix();
          brickBayMats.push(dm.matrix.clone());
          dm.position.set(ox, fy + 2.35, side * 30.10);
          dm.scale.set(3.4, 2.45, 1.08);
          dm.updateMatrix();
          glassBayMats.push(dm.matrix.clone());
          for (const dx of [-1.25, 0.0, 1.25]) {
            dm.position.set(ox + dx, fy + 2.35, side * 30.66);
            dm.scale.set(0.12, 2.50, 0.10);
            dm.updateMatrix();
            sashBayMats.push(dm.matrix.clone());
          }
        }
        addBox(bays, 3.6, 1.3, 1.1, ox, Y0 + BASE_H - 0.5, side * 29.95, brickBaseMat, true, true);
      }
      for (const fx of nsFlatX) {
        for (let f = 0; f < FLOORS_SHAFT; f++) {
          const fy = Y0 + BASE_H + f * FL_H + 2.35;
          dm.position.set(fx, fy, side * 29.62);
          dm.scale.set(2.8, 2.35, 0.16);
          dm.updateMatrix();
          glassBayMats.push(dm.matrix.clone());
          dm.position.set(fx, fy, side * 29.72);
          dm.scale.set(0.10, 2.38, 0.08);
          dm.updateMatrix();
          sashBayMats.push(dm.matrix.clone());
        }
      }
    }

    const brickBayInst = new THREE.InstancedMesh(unitBox, brickBaseMat, brickBayMats.length);
    brickBayInst.castShadow = true; brickBayInst.receiveShadow = true;
    brickBayMats.forEach((m, i) => brickBayInst.setMatrixAt(i, m));
    brickBayInst.instanceMatrix.needsUpdate = true;
    bays.add(brickBayInst);

    const glassBayInst = new THREE.InstancedMesh(unitBox, officeGlassMat, glassBayMats.length);
    glassBayMats.forEach((m, i) => glassBayInst.setMatrixAt(i, m));
    glassBayInst.instanceMatrix.needsUpdate = true;
    bays.add(glassBayInst);

    const sashBayInst = new THREE.InstancedMesh(unitBox, woodSashMat, sashBayMats.length);
    sashBayMats.forEach((m, i) => sashBayInst.setMatrixAt(i, m));
    sashBayInst.instanceMatrix.needsUpdate = true;
    bays.add(sashBayInst);

    // =========================================================================
    // LAYER 6: EGYPTIAN CAVETTO FLARING MASONRY PARAPET CROWN (16TH STORY · +65.5 m!)
    // =========================================================================
    const crown = this.layerGroups.cavettoCrown;
    // 16th-story attic window band + dramatic outward-curving Egyptian cavetto flare built from 5 smooth stepped brick tiers!
    addBox(crown, 20.1, 2.6, 59.1, 0, TOP_SHAFT + 1.3, 0, brickBaseMat, true, true);
    for (const side of [-1, 1]) {
      for (let wz = -24; wz <= 24; wz += 4.8) {
        addBox(crown, 0.16, 1.85, 2.0, side * 10.08, TOP_SHAFT + 1.35, wz, officeGlassMat, false, false);
      }
      for (const wx of [-6.0, 0.0, 6.0]) {
        addBox(crown, 2.2, 1.85, 0.16, wx, TOP_SHAFT + 1.35, side * 29.58, officeGlassMat, false, false);
      }
    }
    // Outward-flaring Egyptian Cavetto Curve (quadratic flare from 20.2×59.2 m out to 22.8×61.8 m!)
    const flareSteps = 6;
    const flareH = CROWN_H - 2.6;
    for (let i = 0; i < flareSteps; i++) {
      const t = (i + 1) / flareSteps;
      const expand = t * t * 2.6;
      const sh = flareH / flareSteps;
      const sy = TOP_SHAFT + 2.6 + i * sh + sh / 2;
      addBox(crown, 20.2 + expand, sh + 0.04, 59.2 + expand, 0, sy, 0, brickBaseMat, true, true);
    }
    // Razor-crisp dark metal coping cap & recessed rooftop mechanical bulkhead
    addBox(crown, 23.0, 0.24, 62.0, 0, TOP_SHAFT + CROWN_H, 0, castIronMat, true, true);
    addBox(crown, 10.5, 3.2, 22.0, 0, TOP_SHAFT + CROWN_H + 1.6, 0, brickBaseMat, true, true);

    // =========================================================================
    // LAYER 7: MONADNOCK ARCADE LOBBY INTERIOR (MOSAIC, MAHOGANY & CAST IRON!)
    // =========================================================================
    const lobby = this.layerGroups.lobbyInterior;
    // Continuous 58 m marble mosaic arcade floor spine running North–South between Jackson & Van Buren!
    addBox(lobby, 5.2, 0.12, 58.0, 0, Y0 + 0.06, 0, mosaicFloorMat, false, true);
    // Warm mahogany interior shopfront walls lining both sides of the arcade spine cleanly inside the 4.6 m brick portal!
    addBox(lobby, 0.22, 4.4, 56.0, -2.18, Y0 + 2.25, 0, mahoganyMat, true, true);
    addBox(lobby, 0.22, 4.4, 56.0, 2.18, Y0 + 2.25, 0, mahoganyMat, true, true);
    // Luminous coffered Victorian arcade ceiling & warm amber pendant globes
    addBox(lobby, 4.3, 0.14, 56.0, 0, Y0 + 4.45, 0, this.glowMat, false, false);
    // Iconic ornamental cantilevered cast-iron/marble stair with slim stringers & brass rail rising along the arcade!
    for (let s = 0; s < 14; s++) {
      addBox(lobby, 1.35, 0.14, 0.34, 1.35, Y0 + 0.30 + s * 0.30, 8.0 - s * 0.34, castIronMat, true, true);
    }
    addBox(lobby, 0.08, 4.3, 4.8, 0.68, Y0 + 2.2, 5.8, castIronMat, false, false);
    for (const lz of [-18, 0, 16]) {
      const pl = new THREE.PointLight('#ffe0a4', 10.0, 24, 1.7);
      pl.position.set(0, Y0 + 3.6, lz);
      lobby.add(pl);
      this.lobbyLights.push(pl);
    }

    // Separate Chicago Loop Site from Monadnock Building so SectionBox wraps ONLY Burnham & Root's monolith!
    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'monadnock-building';
    for (const [key, g] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(g);
      else buildingGroup.add(g);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    // Human scale figure standing on Jackson Blvd sidewalk emphasizing the 65.5 m brick wall scale (1.75 m)
    this.scaleFigure = createHumanScaleFigure(6.2, Y0, 32.5);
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

  /** Tectonic Exploded View exposing the concealed iron skeleton inside the load-bearing masonry walls! */
  setExploded(v: number) {
    this.layerGroups.batteredBase.position.set(0, 0, 0);
    this.layerGroups.ironSkeleton.position.set(-v * 18.0, v * 2.0, 0);
    this.layerGroups.masonryShaft.position.set(0, v * 4.0, 0);
    this.layerGroups.bayWindows.position.set(v * 14.0, v * 4.0, 0);
    this.layerGroups.cavettoCrown.position.set(0, v * 12.0, 0);
    this.layerGroups.lobbyInterior.position.set(0, 0, v * 14.0);
  }

  setScaleVisible(v: boolean) {
    this.scaleFigure.visible = v;
  }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      this.camera.position.set(0, 1.9, 34);
      this.controls.target.set(0, 2.6, 8);
      this.controls.update();
    } else {
      this.resetView();
    }
  }

  setTouchMove(x: number, y: number) {
    this.touchMove = { x, y };
  }

  setScanXRay(active: boolean) {
    if (this.scanActive === active) return;
    this.scanActive = active;
    if (active) {
      this.monumentGroup.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh || m.name.startsWith('georef-base-')) return;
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
      target: new THREE.Vector3(...(target ?? [0, 31, 0])),
    };
  }

  setSunAngle(hourNorm: number) {
    this.env.setSunAngle(hourNorm);
    const dusk = Math.max(0, 1 - Math.sin(Math.max(0.05, Math.min(0.95, hourNorm)) * Math.PI) * 1.15);
    this.glowMat.emissiveIntensity = 1.4 + dusk * 2.2;
    for (const pl of this.lobbyLights) pl.intensity = 10.0 + dusk * 18.0;
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(52, 34, 68),
      target: new THREE.Vector3(0, 32, 0),
    };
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
      const k = 1 - Math.exp(-7.5 * dt);
      this.camera.position.lerp(this.camGoal.pos, k);
      this.controls.target.lerp(this.camGoal.target, k);
      if (this.camera.position.distanceTo(this.camGoal.pos) < 0.08) this.camGoal = null;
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
        const dir = new THREE.Vector3();
        this.camera.getWorldDirection(dir);
        dir.y = 0;
        dir.normalize();
        const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
        const move = new THREE.Vector3()
          .addScaledVector(dir, fwd * 6.0 * dt)
          .addScaledVector(right, strafe * 6.0 * dt);
        this.camera.position.add(move);
        this.controls.target.add(move);
        this.camera.position.y = 1.9;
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
