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
  pbrClearPlateGlass,
  pbrMiesSteel,
  pbrRomanTravertine,
} from '@/three/shared/archvizPbr4K';
import { attachGeoreferencedBasePlane } from '@/three/shared/georeferencedBasePlane';
import type { ArchvizHotspot, ArchvizLayerDef, ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';

/**
 * ArchViz Pro 3D Architectural Studio:
 * Looshaus — Goldman & Salatsch Building (Michaelerplatz 3, Vienna, 1909–1911)
 * Architect: Adolf Loos · Site: Michaelerplatz facing the Imperial Hofburg (48.2081° N, 16.3666° E)
 *
 * Authentic Early Modernist Urban Manifesto ("The House Without Eyebrows"):
 * - Radical tripartite urban elevation opposite Emperor Franz Joseph’s Baroque Hofburg Palace:
 *   1) Two-story commercial base clad in lush dark green-veined Euboean Greek Cipollino marble,
 *      anchored by 4 monumental non-load-bearing monolithic Tuscan columns beneath a prominent
 *      copper-clad steel crossbeam and projecting English multi-pane mezzanine bay windows.
 *   2) Four stark, completely unornamented smooth white-plastered residential upper stories pierced
 *      by flush punched windows and Loos’s iconic compromise bronze flower boxes (Blumenkästen).
 *   3) Crisp patinated verdigris copper-clad Viennese mansard roof with dormer bays harmonizing
 *      with historic Ringstraße/Innere Stadt roofs.
 * - Pioneering reinforced-concrete interior frame enabling an open multi-level Goldman & Salatsch
 *   tailoring salon lined in mahogany cabinetry, mirrored piers, brass fittings & split-level stairs.
 */

export const LOOSHAUS_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Michaelerplatz (Viena), Palacio Imperial Hofburg y entorno', en: '01 · Michaelerplatz (Vienna), Imperial Hofburg & Baroque context' },
  { key: 'structure', es: '02 · Estructura pionera de hormigón armado y forjados libres', en: '02 · Pioneering reinforced-concrete skeleton & open-span floors' },
  { key: 'cipollinoBase', es: '03 · Zócalo en mármol Cipollino verde de Eubea y columnata toscana', en: '03 · Euboean green Cipollino marble base & Tuscan monolith columns' },
  { key: 'mezzanineBays', es: '04 · Viga de cobre estructural y miradores ingleses de entreplanta', en: '04 · Copper-clad steel lintel & projecting mezzanine bay windows' },
  { key: 'whiteShaft', es: '05 · Cuerpo residencial blanco («la casa sin cejas») y jardineras', en: '05 · Unornamented white residential shaft («no eyebrows») & flower boxes' },
  { key: 'copperRoof', es: '06 · Cubierta amansardada en cobre patinado y buhardillas', en: '06 · Patinated verdigris copper mansard roof & Viennese dormers' },
  { key: 'tailorInterior', es: '07 · Sastrería Goldman & Salatsch: caoba, latón y escalera interior', en: '07 · Goldman & Salatsch tailoring salon: mahogany, brass & stairs' },
];

export const LOOSHAUS_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'michaelerplatz',
    labelEs: 'Alzado a Michaelerplatz: zócalo Cipollino y «casa sin cejas» (3/4)',
    labelEn: 'Michaelerplatz elevation: Cipollino base & «house without eyebrows» (3/4)',
    pos: [24, 14.5, 34],
    lookAt: [0, 12.0, 0],
    detailEs: 'Frente a la pomposa fachada barroca del Palacio Imperial Hofburg, Adolf Loos opone la nobleza táctil del mármol Cipollino verde en el zócalo comercial a la severidad blanca sin molduras de las viviendas.',
    detailEn: 'Directly opposite the Baroque Hofburg Palace, Adolf Loos plays sumptuous green Cipollino marble on the commercial base off stark, molding-free white residential upper stories.',
  },
  {
    id: 'tuscan-colonnade',
    labelEs: 'Columnata toscana monolítica en Cipollino y viga de cobre (1,70 m)',
    labelEn: 'Monolithic Cipollino Tuscan colonnade & copper beam (1.70 m)',
    pos: [5.5, 2.5, 19.5],
    lookAt: [0, 4.2, 8.0],
    detailEs: 'Cuatro columnas monolíticas de mármol griego traídas por Loos de Eubea flanquean el acceso. Sobre ellas, una viga de acero forrada de cobre declara con honestidad que la carga recae en el hormigón armado.',
    detailEn: 'Four un-fluted monolith columns quarried by Loos in Euboea frame the entry beneath a copper-clad steel beam honestly expressing the reinforced-concrete frame behind.',
  },
  {
    id: 'mezzanine-bays',
    labelEs: 'Detalle de entreplanta: miradores de sastrería y jardineras de bronce',
    labelEn: 'Mezzanine detail: English bow bay windows & bronze flower boxes',
    pos: [-13.5, 8.2, 22.0],
    lookAt: [-1.0, 8.8, 9.8],
    detailEs: 'Los elegantes miradores cuadriculados de tradición inglesa iluminan la entreplanta de sastrería, mientras las célebres jardineras de bronce fueron el compromiso exigido por el Ayuntamiento de Viena.',
    detailEn: 'Crisp English-inspired multi-pane bow windows illuminate the tailoring mezzanine, capped by the bronze window boxes required by Vienna’s city authorities to end the 1910 scandal.',
  },
  {
    id: 'tailor-salon',
    labelEs: 'Interior de Goldman & Salatsch: caoba, latón y escalera Raumplan',
    labelEn: 'Goldman & Salatsch interior: mahogany, brass & Raumplan stair',
    pos: [6.2, 2.3, 6.2],
    lookAt: [-2.0, 3.2, -3.5],
    detailEs: 'Gracias al esqueleto de hormigón armado, la planta baja se despliega sin muros de carga en un luminoso salón revestido en caoba oscura, espejos, suelo de mármol y entreplantas escalonadas.',
    detailEn: 'Enabled by Vienna’s pioneering concrete frame, the open-span bespoke tailor’s showroom unfolds in glossy dark mahogany cabinetry, marble paving and split-level mezzanine stairs.',
  },
  {
    id: 'hofburg-dialogue',
    labelEs: 'Diálogo urbano: frente al Palacio Imperial Hofburg (Michaelertrakt)',
    labelEn: 'Urban clash: facing the Baroque Imperial Hofburg across the square',
    pos: [-26, 15.0, 38],
    lookAt: [2, 11.0, 4],
    detailEs: 'Se cuenta que el emperador Francisco José evitaba salir del Hofburg por Michaelerplatz para no ver la fachada desnuda de Loos, hoy reconocida como piedra fundacional de la arquitectura moderna europea.',
    detailEn: 'Legend holds Emperor Franz Joseph avoided exiting the Hofburg via Michaelerplatz rather than face Loos’s stark facade—today revered as a cornerstone of European modernism.',
  },
  {
    id: 'copper-mansard',
    labelEs: 'Remate urbano: cubierta amansardada en cobre verde patinado',
    labelEn: 'Viennese skyline crown: patinated verdigris copper mansard roof',
    pos: [22, 26.0, 26],
    lookAt: [0, 21.5, 0],
    detailEs: 'Lejos de destruir la ciudad histórica, Loos adapta la cornisa y la mansarda de cobre verde a la altura exacta de los palacios barrocos vecinos en la esquina de Herrengasse y Kohlmarkt.',
    detailEn: 'Far from rejecting historic Vienna, Loos aligns the cornice and patinated green-copper mansard smoothly with neighboring Baroque town palaces along Herrengasse and Kohlmarkt.',
  },
  {
    id: 'aerial-square',
    labelEs: 'Vista cenital de Michaelerplatz: esquina estratégica en la Innere Stadt',
    labelEn: 'Aerial view of Michaelerplatz: pivotal corner of Vienna’s Innere Stadt',
    pos: [30, 44, 42],
    lookAt: [0, 10, 4],
    detailEs: 'Implantación urbana magistral en esquina trapezoidal resolviendo la transición entre la gran plaza imperial del Hofburg y las calles históricas del centro de Viena.',
    detailEn: 'Masterful urban corner composition mediating the transition between the grand imperial forecourt of the Hofburg and Vienna’s historic Innere Stadt streets.',
  },
];

/** 1024px Rich Dark Euboean Green Cipollino Marble PBR (Signature Looshaus Commercial Base!) */
function createEuboeanCipollinoPbr(): THREE.MeshStandardMaterial {
  let a = 1901 >>> 0;
  const rnd = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const S = 1024;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  // Rich deep forest/emerald-jade base with dramatic undulating cream-white & dark serpentine strata!
  ctx.fillStyle = '#2d4c3b';
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 82; i++) {
    const y0 = rnd() * S;
    const isLight = rnd() > 0.42;
    ctx.strokeStyle = isLight ? 'rgba(218,228,214,0.34)' : 'rgba(18,34,24,0.46)';
    ctx.lineWidth = 3 + rnd() * 14;
    ctx.beginPath();
    ctx.moveTo(0, y0);
    for (let x = 0; x <= S; x += 64) {
      const wv = Math.sin(x * 0.012 + i * 0.9) * (18 + rnd() * 20) + Math.cos(x * 0.022 - i) * 7;
      ctx.lineTo(x, y0 + wv);
    }
    ctx.stroke();
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 2);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 12;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.16, metalness: 0.10, envMapIntensity: 1.45 });
}

/** Viennese Granite Cobblestone Plaza Paving PBR (Michaelerplatz!) */
function createViennaCobblePbr(): THREE.MeshStandardMaterial {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#4f5256';
  ctx.fillRect(0, 0, S, S);
  const rows = 20, cols = 16;
  const rw = S / cols, rh = S / rows;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (rw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const sh = ((r * 13 + col * 29) % 7) * 6 - 18;
      ctx.fillStyle = `rgb(${112 + sh},${110 + sh},${106 + sh})`;
      ctx.fillRect(col * rw + off + 2, r * rh + 2, rw - 4, rh - 4);
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(18, 18);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.84, metalness: 0.04 });
}

export class LooshausScene implements ArchvizSceneController {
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
  private shopLights: THREE.PointLight[] = [];
  private glowMat!: THREE.MeshStandardMaterial;
  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 28, THREE.FrontSide);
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
    this.scene.background = new THREE.Color('#273547');
    this.scene.fog = new THREE.FogExp2('#c8d2dc', 0.0014);

    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.25, 620);
    this.camera.position.set(24, 14.5, 34);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(0, 12.0, 0);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 2.0;
    this.controls.maxDistance = 180;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.96,
      shadowMapSize: 2048,
      sunIntensity: 2.85,
      envIntensity: 0.72,
    });
    this.env.sunLight.position.set(52, 62, 56);
    this.env.sunLight.shadow.camera.left = -46;
    this.env.sunLight.shadow.camera.right = 46;
    this.env.sunLight.shadow.camera.top = 44;
    this.env.sunLight.shadow.camera.bottom = -38;
    this.env.sunLight.shadow.camera.far = 210;
    this.env.sunLight.shadow.camera.updateProjectionMatrix();

    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);
    this.scene.add(buildSkyDome('berlin-morning'));

    for (const def of LOOSHAUS_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    // Authentic Viennese Looshaus Material Palette!
    const cipollinoMat = createEuboeanCipollinoPbr();
    const whitePlasterMat = pbrArchConcrete({ base: '#f0ece2', repeatX: 5, repeatY: 3, roughness: 0.84, tieHoles: false, seed: 1902 });
    const verdigrisCopperMat = pbrMiesSteel({ color: '#4c7666', repeatX: 4, repeatY: 2, roughness: 0.36, metalness: 0.72, seed: 1903 });
    const darkBronzeMat = pbrMiesSteel({ color: '#3b3025', repeatX: 2, repeatY: 2, roughness: 0.34, metalness: 0.82, seed: 1904 });
    const brassMat = pbrMiesSteel({ color: '#cca452', repeatX: 1, repeatY: 1, roughness: 0.24, metalness: 0.88, seed: 1905 });
    const mahoganyMat = new THREE.MeshStandardMaterial({ color: '#582319', roughness: 0.28, metalness: 0.08 });
    const marbleFloorMat = pbrRomanTravertine({ repeatX: 8, repeatY: 8, seed: 1906 });
    const cobbleMat = createViennaCobblePbr();
    const concreteMat = pbrArchConcrete({ base: '#aba79e', repeatX: 4, repeatY: 4, roughness: 0.84, tieHoles: false, seed: 1907 });
    const clearGlassMat = pbrClearPlateGlass();
    const darkWinGlassMat = new THREE.MeshStandardMaterial({
      color: '#202b36',
      roughness: 0.14,
      metalness: 0.52,
      envMapIntensity: 1.5,
    });
    const whiteFrameMat = new THREE.MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.62 });
    const foliageMat = new THREE.MeshStandardMaterial({ color: '#2b522c', roughness: 0.86 });
    const flowerAccentMat = new THREE.MeshStandardMaterial({ color: '#b83c36', roughness: 0.82 });
    this.glowMat = new THREE.MeshStandardMaterial({
      color: '#fff2d0',
      emissive: new THREE.Color('#ffd380'),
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
    // LAYER 1: SITE — MICHAELERPLATZ VIENNA, BAROQUE HOFBURG & INNERE STADT
    // =========================================================================
    const site = this.layerGroups.site;
    const satBase = attachGeoreferencedBasePlane(this.scene, 'looshaus');
    if (satBase) site.add(satBase);

    // Granite-cobbled Michaelerplatz square & sidewalks
    addBox(site, 220, 0.28, 220, 0, -0.14, 0, cobbleMat, false, true);
    addBox(site, 36, 0.14, 28, 0, 0.07, 1.5, marbleFloorMat, false, true); // Looshaus perimeter granite sidewalk

    // Central Michaelerplatz archaeological elliptical kerb rim (famous Viennese plaza landmark!)
    const excRim = new THREE.Mesh(new THREE.TorusGeometry(6.8, 0.28, 10, 32), marbleFloorMat);
    excRim.rotation.x = Math.PI / 2;
    excRim.scale.set(1.4, 1.0, 0.85);
    excRim.position.set(0, 0.16, 26.5);
    site.add(excRim);

    // Baroque Vienna Neighboring Palaces flanking Herrengasse (-X) & Kohlmarkt (+X) + Hofburg Opposite (+Z)!
    const baroqueCreamMat = pbrArchConcrete({ base: '#dfd3bc', repeatX: 6, repeatY: 4, roughness: 0.84, tieHoles: false, seed: 1910 });
    const baroqueOchreMat = pbrArchConcrete({ base: '#d9c298', repeatX: 6, repeatY: 4, roughness: 0.84, tieHoles: false, seed: 1911 });
    // Hofburg Imperial Palace (Michaelertrakt) rising grandly opposite across Michaelerplatz (Z = +62)!
    addBox(site, 84, 24, 18, 0, 12, 62, baroqueCreamMat, true, true);
    const hofDome = new THREE.Mesh(new THREE.SphereGeometry(9.5, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), verdigrisCopperMat);
    hofDome.scale.set(1.0, 1.25, 1.0);
    hofDome.position.set(0, 23.5, 58);
    site.add(hofDome);
    // Neighboring Ringstraße/Innere Stadt corner blocks across Herrengasse (-X) & Kohlmarkt (+X)
    addBox(site, 26, 22, 34, -36, 11, -2, baroqueOchreMat, true, true);
    addBox(site, 26, 21, 34, 38, 10.5, -2, baroqueCreamMat, true, true);
    addBox(site, 36, 20, 22, 0, 10, -34, baroqueOchreMat, true, true);

    // =========================================================================
    // LOOSHAUS CORE DIMENSIONS: W = 26.0 m (X ∈ [-13, +13]), D = 20.0 m (Z ∈ [-10, +10])
    //   Base (Cipollino Commercial): Y ∈ [0.14, 8.80 m] (Ground H=5.4 m + Mezzanine H=3.26 m)
    //   Upper Residential White Shaft: Y ∈ [8.80, 20.80 m] (4 stories × 3.0 m = 12.0 m)
    //   Copper Mansard Crown: Y ∈ [20.80, 25.40 m]
    // =========================================================================
    const W = 26.0;
    const D = 20.0;
    const Y0 = 0.14;
    const BASE_TOP = 8.80;
    const SHAFT_TOP = 20.80;

    // =========================================================================
    // LAYER 2: PIONEERING REINFORCED-CONCRETE STRUCTURAL SKELETON
    // =========================================================================
    const struct = this.layerGroups.structure;
    // Open-span reinforced-concrete columns & floor plates enabling the column-free Goldman & Salatsch shop!
    for (const fy of [Y0, 5.45, BASE_TOP, 11.8, 14.8, 17.8, SHAFT_TOP]) {
      addBox(struct, W - 0.5, 0.28, D - 0.5, 0, fy, 0, concreteMat, true, true);
    }
    for (const cx of [-9.5, -3.5, 3.5, 9.5]) {
      for (const cz of [-6.5, 0.0, 6.2]) {
        addBox(struct, 0.52, SHAFT_TOP - Y0, 0.52, cx, (Y0 + SHAFT_TOP) / 2, cz, concreteMat, true, true);
      }
    }

    // =========================================================================
    // LAYER 3: EUBOEAN GREEN CIPOLLINO MARBLE BASE & 4 TUSCAN MONOLITH COLUMNS!
    // =========================================================================
    const base = this.layerGroups.cipollinoBase;
    const FZ = D / 2 - 0.22; // Front Michaelerplatz face Z = +9.78
    // Solid Cipollino Marble Flanking Piers on Michaelerplatz (framing central 13.6 m recessed portico X ∈ [-6.8, +6.8])!
    addBox(base, 6.2, BASE_TOP - Y0, 0.55, -9.9, (Y0 + BASE_TOP) / 2, FZ, cipollinoMat, true, true);
    addBox(base, 6.2, BASE_TOP - Y0, 0.55, 9.9, (Y0 + BASE_TOP) / 2, FZ, cipollinoMat, true, true);
    // Cipollino Marble Upper Mezzanine Entablature Frieze spanning all 26 m above the colonnade (Y ∈ [5.55, 8.80])
    addBox(base, W, BASE_TOP - 5.55, 0.58, 0, (5.55 + BASE_TOP) / 2, FZ, cipollinoMat, true, true);
    // Side Elevations (West Herrengasse & East Kohlmarkt) clad continuously in rich green Cipollino marble!
    addBox(base, 0.52, BASE_TOP - Y0, D, -W / 2 + 0.26, (Y0 + BASE_TOP) / 2, 0, cipollinoMat, true, true);
    addBox(base, 0.52, BASE_TOP - Y0, D, W / 2 - 0.26, (Y0 + BASE_TOP) / 2, 0, cipollinoMat, true, true);
    addBox(base, W, BASE_TOP - Y0, 0.52, 0, (Y0 + BASE_TOP) / 2, -D / 2 + 0.26, cipollinoMat, true, true);

    // 4 MONUMENTAL MONOLITHIC EUBOEAN CIPOLLINO TUSCAN-DORIC COLUMNS (Signature Michaelerplatz Frontage!)
    for (const cx of [-4.95, -1.65, 1.65, 4.95]) {
      // Square dark granite plinth + classical torus base
      addBox(base, 1.02, 0.24, 1.02, cx, Y0 + 0.12, FZ + 0.08, darkBronzeMat, true, true);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.43, 4.68, 24), cipollinoMat);
      col.position.set(cx, Y0 + 0.24 + 2.34, FZ + 0.08);
      col.castShadow = true; col.receiveShadow = true;
      base.add(col);
      // Crisp Tuscan echinus & square abacus supporting the copper-clad steel beam
      const ech = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.38, 0.18, 24), cipollinoMat);
      ech.position.set(cx, Y0 + 5.01, FZ + 0.08);
      base.add(ech);
      addBox(base, 0.98, 0.16, 0.98, cx, Y0 + 5.18, FZ + 0.08, cipollinoMat, true, true);
    }

    // Ground-floor Recessed Bespoke Tailor Display Shopfronts behind the Cipollino Colonnade & Side Arches!
    addBox(base, 13.6, 5.2, 0.10, 0, Y0 + 2.6, FZ - 1.85, clearGlassMat, false, false);
    for (let mx = -6.4; mx <= 6.4; mx += 1.6) {
      addBox(base, 0.09, 5.2, 0.16, mx, Y0 + 2.6, FZ - 1.85, darkBronzeMat);
    }
    // Side street showroom display windows along West (-X) & East (+X) Cipollino flanks
    for (const side of [-1, 1]) {
      const fx = side * (W / 2 + 0.04);
      for (const wz of [-5.8, -1.2, 3.8]) {
        addBox(base, 0.14, 3.6, 3.2, fx, Y0 + 2.1, wz, darkBronzeMat);
        addBox(base, 0.18, 3.3, 2.9, fx, Y0 + 2.1, wz, clearGlassMat, false, false);
      }
    }

    // =========================================================================
    // LAYER 4: COPPER-CLAD STRUCTURAL CROSSBEAM & ENGLISH MEZZANINE BAY WINDOWS
    // =========================================================================
    const bays = this.layerGroups.mezzanineBays;
    // Loos's famous prominent Copper-Clad Steel Crossbeam directly above the Tuscan capitals!
    addBox(bays, 15.2, 0.44, 0.72, 0, 5.52, FZ + 0.12, verdigrisCopperMat, true, true);
    // Crisp stone-and-copper cornice separating the Cipollino commercial podium from the white residential shaft!
    addBox(bays, W + 0.7, 0.32, D + 0.7, 0, BASE_TOP + 0.06, 0, marbleFloorMat, true, true);

    // Projecting Multi-Pane English-Style Mezzanine Bay Windows ("Erker" — 5 across Michaelerplatz, 3 per side!)
    const buildBowWindow = (x: number, y: number, z: number, wBay: number, hBay: number, axis: 'Z' | 'X', sign: number) => {
      const depth = 0.56;
      if (axis === 'Z') {
        addBox(bays, wBay, hBay, depth, x, y, z + sign * (depth / 2), darkBronzeMat, true, true);
        addBox(bays, wBay - 0.16, hBay - 0.16, depth + 0.06, x, y, z + sign * (depth / 2), this.glowMat, false, false);
        // Fine white/bronze English sash grid across the projecting bay face
        for (let i = 1; i <= 3; i++) {
          addBox(bays, 0.05, hBay, 0.08, x - wBay / 2 + (i * wBay) / 4, y, z + sign * (depth + 0.04), whiteFrameMat);
        }
        addBox(bays, wBay, 0.06, 0.08, x, y, z + sign * (depth + 0.04), whiteFrameMat);
      } else {
        addBox(bays, depth, hBay, wBay, x + sign * (depth / 2), y, z, darkBronzeMat, true, true);
        addBox(bays, depth + 0.06, hBay - 0.16, wBay - 0.16, x + sign * (depth / 2), y, z, this.glowMat, false, false);
        for (let i = 1; i <= 3; i++) {
          addBox(bays, 0.08, hBay, 0.05, x + sign * (depth + 0.04), y, z - wBay / 2 + (i * wBay) / 4, whiteFrameMat);
        }
        addBox(bays, 0.08, 0.06, wBay, x + sign * (depth + 0.04), y, z, whiteFrameMat);
      }
    };
    for (const bx of [-9.9, -4.95, 0.0, 4.95, 9.9]) {
      buildBowWindow(bx, 7.15, D / 2, 2.55, 2.15, 'Z', 1);
    }
    for (const side of [-1, 1]) {
      for (const bz of [-5.8, -0.8, 4.2]) {
        buildBowWindow(side * (W / 2), 7.15, bz, 2.45, 2.15, 'X', side);
      }
    }

    // =========================================================================
    // LAYER 5: UNORNAMENTED WHITE RESIDENTIAL SHAFT ("THE HOUSE WITHOUT EYEBROWS")
    //   4 stark smooth lime-rendered stories (Y ∈ [8.80, 20.80]) + bronze Blumenkästen!
    // =========================================================================
    const shaft = this.layerGroups.whiteShaft;
    const SHAFT_H = SHAFT_TOP - BASE_TOP; // 12.0 m
    // Pure unornamented white prismatic upper housing block (zero window pediments, zero pilasters!)
    addBox(shaft, W, SHAFT_H, D, 0, BASE_TOP + SHAFT_H / 2, 0, whitePlasterMat, true, true);

    // Proudly offset crisp dark multi-pane punched windows (so they sit cleanly proud of white plaster — zero z-fighting!)
    const addFlushLoosWindow = (x: number, y: number, z: number, axis: 'Z' | 'X', sign: number, withFlowerBox: boolean) => {
      const ww = 1.62, wh = 1.92;
      if (axis === 'Z') {
        const fz = z + sign * 0.04;
        addBox(shaft, ww, wh, 0.08, x, y, fz, darkWinGlassMat, false, false);
        // Fine white Viennese casement cross-mullions (zero eyebrow moldings!)
        addBox(shaft, ww + 0.08, 0.06, 0.12, x, y + wh / 2, fz + sign * 0.02, whiteFrameMat);
        addBox(shaft, ww + 0.08, 0.06, 0.12, x, y - wh / 2, fz + sign * 0.02, whiteFrameMat);
        addBox(shaft, 0.06, wh, 0.12, x - ww / 2, y, fz + sign * 0.02, whiteFrameMat);
        addBox(shaft, 0.06, wh, 0.12, x + ww / 2, y, fz + sign * 0.02, whiteFrameMat);
        addBox(shaft, 0.05, wh, 0.11, x, y, fz + sign * 0.02, whiteFrameMat);
        addBox(shaft, ww, 0.05, 0.11, x, y + 0.35, fz + sign * 0.02, whiteFrameMat);
        if (withFlowerBox) {
          // Loos's legendary compromise Bronze Flower Box (Blumenkasten) beneath the 2nd-floor windows!
          addBox(shaft, ww + 0.24, 0.28, 0.36, x, y - wh / 2 - 0.18, fz + sign * 0.20, darkBronzeMat, true, true);
          addBox(shaft, ww + 0.14, 0.22, 0.28, x, y - wh / 2 + 0.02, fz + sign * 0.22, foliageMat, false, false);
          addBox(shaft, ww * 0.65, 0.12, 0.20, x, y - wh / 2 + 0.14, fz + sign * 0.24, flowerAccentMat, false, false);
        }
      } else {
        const fx = x + sign * 0.04;
        addBox(shaft, 0.08, wh, ww, fx, y, z, darkWinGlassMat, false, false);
        addBox(shaft, 0.12, 0.06, ww + 0.08, fx + sign * 0.02, y + wh / 2, z, whiteFrameMat);
        addBox(shaft, 0.12, 0.06, ww + 0.08, fx + sign * 0.02, y - wh / 2, z, whiteFrameMat);
        addBox(shaft, 0.12, wh, 0.06, fx + sign * 0.02, y, z - ww / 2, whiteFrameMat);
        addBox(shaft, 0.12, wh, 0.06, fx + sign * 0.02, y, z + ww / 2, whiteFrameMat);
        addBox(shaft, 0.11, wh, 0.05, fx + sign * 0.02, y, z, whiteFrameMat);
        addBox(shaft, 0.11, 0.05, ww, fx + sign * 0.02, y + 0.35, z, whiteFrameMat);
        if (withFlowerBox) {
          addBox(shaft, 0.36, 0.28, ww + 0.24, fx + sign * 0.20, y - wh / 2 - 0.18, z, darkBronzeMat, true, true);
          addBox(shaft, 0.28, 0.22, ww + 0.14, fx + sign * 0.22, y - wh / 2 + 0.02, z, foliageMat, false, false);
        }
      }
    };

    const frontWinX = [-10.2, -6.8, -3.4, 0.0, 3.4, 6.8, 10.2];
    const sideWinZ = [-6.8, -3.4, 0.0, 3.4, 6.8];
    for (let fl = 0; fl < 4; fl++) {
      const wy = BASE_TOP + 1.55 + fl * 2.95;
      const hasBox = fl === 0; // Iconic bronze flower boxes lining the 1st residential floor above the marble podium!
      for (const wx of frontWinX) {
        addFlushLoosWindow(wx, wy, D / 2, 'Z', 1, hasBox);
        addFlushLoosWindow(wx, wy, -D / 2, 'Z', -1, false);
      }
      for (const wz of sideWinZ) {
        addFlushLoosWindow(-W / 2, wy, wz, 'X', -1, hasBox);
        addFlushLoosWindow(W / 2, wy, wz, 'X', 1, hasBox);
      }
    }

    // =========================================================================
    // LAYER 6: PATINATED VERDIGRIS COPPER VIENNESE MANSARD ROOF & DORMERS
    // =========================================================================
    const roof = this.layerGroups.copperRoof;
    // Projecting classical cornice molding crowning the bare white shaft
    addBox(roof, W + 0.9, 0.42, D + 0.9, 0, SHAFT_TOP + 0.20, 0, whitePlasterMat, true, true);
    // Tapered green-patinated copper mansard roof (4-sided frustum prism!)
    const mansardH = 4.2;
    const mansardGeo = new THREE.CylinderGeometry(1.0, 1.18, mansardH, 4);
    mansardGeo.rotateY(Math.PI / 4);
    const mansard = new THREE.Mesh(mansardGeo, verdigrisCopperMat);
    mansard.scale.set(W * 0.61, 1.0, D * 0.61);
    mansard.position.set(0, SHAFT_TOP + 0.40 + mansardH / 2, 0);
    mansard.castShadow = true;
    mansard.receiveShadow = true;
    roof.add(mansard);
    // Copper-framed attic dormer windows projecting cleanly from the green mansard slope
    for (const dx of [-6.8, 0.0, 6.8]) {
      addBox(roof, 1.9, 1.75, 1.2, dx, SHAFT_TOP + 2.0, D / 2 - 0.9, verdigrisCopperMat, true, true);
      addBox(roof, 1.4, 1.35, 1.28, dx, SHAFT_TOP + 2.0, D / 2 - 0.85, darkWinGlassMat, false, false);
    }

    // =========================================================================
    // LAYER 7: GOLDMAN & SALATSCH TAILORING SALON INTERIOR (MAHOGANY & BRASS!)
    // =========================================================================
    const shop = this.layerGroups.tailorInterior;
    // Polished marble ground showroom floor & mahogany wainscoting + mirrored pilasters!
    addBox(shop, W - 1.2, 0.12, D - 1.2, 0, Y0 + 0.08, 0, marbleFloorMat, false, true);
    addBox(shop, W - 1.6, 4.8, 0.24, 0, Y0 + 2.5, -D / 2 + 1.0, mahoganyMat, true, true);
    addBox(shop, 0.24, 4.8, D - 3.0, -W / 2 + 1.0, Y0 + 2.5, -0.5, mahoganyMat, true, true);
    addBox(shop, 0.24, 4.8, D - 3.0, W / 2 - 1.0, Y0 + 2.5, -0.5, mahoganyMat, true, true);
    // Bespoke oak/mahogany tailoring display counters & brass vitrine frames
    for (const cx of [-6.5, 0.0, 6.5]) {
      addBox(shop, 3.6, 0.95, 1.1, cx, Y0 + 0.62, 1.5, mahoganyMat, true, true);
      addBox(shop, 3.65, 0.08, 1.15, cx, Y0 + 1.12, 1.5, brassMat);
    }
    // Sweeping Split-Level Raumplan Mezzanine Staircase rising from the rear showroom!
    for (let s = 0; s < 16; s++) {
      addBox(shop, 2.8, 0.16, 0.34, -1.5, Y0 + 0.35 + s * 0.30, -2.5 - s * 0.32, marbleFloorMat, true, true);
    }
    // Coffered luminous showroom ceiling & warm golden interior lighting
    addBox(shop, 14.0, 0.14, 12.0, 0, 5.25, 0, this.glowMat, false, false);
    for (const [lx, lz] of [[-5.0, 3.5], [5.0, 3.5], [0.0, -2.5]] as [number, number][]) {
      const pl = new THREE.PointLight('#ffe2a8', 11.0, 22, 1.65);
      pl.position.set(lx, 4.4, lz);
      shop.add(pl);
      this.shopLights.push(pl);
    }

    // Separate Michaelerplatz Site from Looshaus so SectionBox tightly frames ONLY Adolf Loos's building!
    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'looshaus-vienna';
    for (const [key, g] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(g);
      else buildingGroup.add(g);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    // Human scale figure standing on Michaelerplatz sidewalk before the Tuscan Cipollino columns (1.75 m)
    this.scaleFigure = createHumanScaleFigure(3.2, 0.14, 12.5);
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
    this.layerGroups.structure.position.set(0, 0, 0);
    this.layerGroups.cipollinoBase.position.set(0, 0, v * 6.0);
    this.layerGroups.mezzanineBays.position.set(0, v * 1.5, v * 10.0);
    this.layerGroups.whiteShaft.position.set(0, v * 6.0, 0);
    this.layerGroups.copperRoof.position.set(0, v * 12.0, 0);
    this.layerGroups.tailorInterior.position.set(-v * 8.0, 0, 0);
  }

  setScaleVisible(v: boolean) {
    this.scaleFigure.visible = v;
  }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      this.camera.position.set(0, 1.85, 16.5);
      this.controls.target.set(0, 3.8, 4.0);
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
      target: new THREE.Vector3(...(target ?? [0, 12.0, 0])),
    };
  }

  setSunAngle(hourNorm: number) {
    this.env.setSunAngle(hourNorm);
    const dusk = Math.max(0, 1 - Math.sin(Math.max(0.05, Math.min(0.95, hourNorm)) * Math.PI) * 1.15);
    this.glowMat.emissiveIntensity = 1.4 + dusk * 2.2;
    for (const pl of this.shopLights) pl.intensity = 10.5 + dusk * 18.0;
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(24, 14.5, 34),
      target: new THREE.Vector3(0, 12.0, 0),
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
      if (this.camera.position.distanceTo(this.camGoal.pos) < 0.06) this.camGoal = null;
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
          .addScaledVector(dir, fwd * 5.0 * dt)
          .addScaledVector(right, strafe * 5.0 * dt);
        this.camera.position.add(move);
        this.controls.target.add(move);
        this.camera.position.y = 1.85;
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
