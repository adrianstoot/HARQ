import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { setupPhysicalEnvironment, type EnvironmentHandle } from '@/core/EnvironmentSetup';
import { createPostFX, type PostFXHandle } from '@/core/PostFX';
import { SectionBox, type SectionBoxBounds, type SectionBoxState } from '@/modules/monument/SectionBox';
import { createArchitecturalScanMaterial } from '@/shaders/ScanMaterial';
import { disposeObject } from '@/utils/disposeScene';
import { buildSkyDome, createHumanScaleFigure } from '@/three/shared/archvizMaterials';
import {
  createCaldwellHoneyLocust,
  pbrArchConcrete,
  pbrChicagoAsphalt,
  pbrClearPlateGlass,
  pbrMiesSteel,
  pbrPrairieLawn,
  pbrRomanTravertine,
} from '@/three/shared/archvizPbr4K';
import { attachGeoreferencedBasePlane } from '@/three/shared/georeferencedBasePlane';
import type { ArchvizHotspot, ArchvizLayerDef, ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';

/**
 * ArchViz Pro 3D Architectural Studio:
 * Vanna Venturi House ("Mother's House", Chestnut Hill, Philadelphia, 1962–1964)
 * Architect: Robert Venturi · Site: 8330 Millman Street, Philadelphia (40.0680° N, -75.2073° W)
 *
 * Authentic Founding Manifesto of Postmodernism ("Complexity and Contradiction in Architecture"):
 * - Compact ~170 m² (14.2 × 8.6 m) pale sage-green stucco wood-frame house set on an axial driveway
 *   in a wooded Chestnut Hill suburban clearing.
 * - Iconic Front "Billboard" Split-Gable Screen Facade (+Z): seemingly symmetrical triangular pediment
 *   cleft dramatically down its central axis, overlaid with a thin non-structural applied ornamental
 *   segmental arch & continuous dado molding, and subverted by mismatched functional windows (modern
 *   5-pane horizontal ribbon on the left vs. traditional oversized 4-pane square sash on the right).
 * - Competing Central Core: oversized monumental chimney pushed deliberately off-center behind the
 *   gable cleft, colliding spatially with the narrowing interior stair and Venturi’s famous
 *   second-floor "stair to nowhere."
 * - Rear Garden Elevation (-Z): crowned by a giant semicircular Palladian/Diocletian lunette clerestory
 *   over the upper studio & recessed balcony opening onto a bluestone garden patio.
 */

export const VANNA_VENTURI_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Claro arbolado de Chestnut Hill y calzada axial (Filadelfia)', en: '01 · Chestnut Hill wooded lawn & axial driveway (Philadelphia)' },
  { key: 'plinth', es: '02 · Basamento, forjado de suelo y patio trasero de pizarra', en: '02 · Foundation plinth, ground floor slab & rear bluestone patio' },
  { key: 'structure', es: '03 · Volumen principal, muros en estuco verde-gris y cubiertas', en: '03 · Main stucco volume, pitched roof planes & wood-frame shell' },
  { key: 'billboard', es: '04 · Fachada-pantalla: frontón partido, arco aplicado y huecos', en: '04 · Billboard front facade: split gable, applied arch & windows' },
  { key: 'coreStair', es: '05 · Chimenea descentrada, escalera y «escalera a ninguna parte»', en: '05 · Off-center monumental chimney, stair & «stair to nowhere»' },
  { key: 'rearLunette', es: '06 · Alzado posterior de jardín y gran luneto semicircular', en: '06 · Rear garden facade, giant lunette window & upper terrace' },
  { key: 'interior', es: '07 · Salón de doble altura, hogar central y mobiliario interior', en: '07 · Double-height living hall, hearth fireplace & warm interiors' },
];

export const VANNA_VENTURI_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'front-billboard',
    labelEs: 'Fachada-pantalla frontal: el manifiesto posmoderno (3/4)',
    labelEn: 'Front billboard facade: the Postmodern manifesto (3/4)',
    pos: [12.5, 5.2, 20.5],
    lookAt: [0, 4.2, 0],
    detailEs: 'Respuesta irónica de Venturi al «menos es más» de Mies: una silueta infantil de frontón partido en estuco verde-gris es contradicha por el arco plano aplicado, la chimenea descentrada y ventanas disímiles.',
    detailEn: 'Venturi’s witty reply to Mies’s “less is more”: an archetypal split-gable house silhouette in pale sage stucco is subverted by an applied flat arch, off-center chimney and mismatched windows.',
  },
  {
    id: 'axial-entry',
    labelEs: 'Eje simétrico roto: porche hundido, dintel y arco ornamental',
    labelEn: 'Subverted axial entry: recessed porch, lintel & applied arch',
    pos: [0.0, 2.5, 16.0],
    lookAt: [0.0, 4.4, 3.0],
    detailEs: 'Al acercarse frontalmente por la calzada axial, el vacío negro del porche obliga a entrar de costado mientras la moldura de arco meramente simbólica cruza la viga horizontal sin función portante.',
    detailEn: 'Approaching along the axial driveway, the deep recessed porch forces an oblique entry while the thin non-structural applied arch crosses the lintel purely as historical sign.',
  },
  {
    id: 'living-hearth',
    labelEs: 'Interior: salón, chimenea protagonista y escalera comprimida (1,70 m)',
    labelEn: 'Interior: living room, competing hearth & compacted stair (1.70 m)',
    pos: [-2.1, 1.85, -3.3],
    lookAt: [0.1, 2.1, 0.2],
    detailEs: 'En el corazón de la casa, el volumen desmesurado de la chimenea compite físicamente con la escalera, estrechando los peldaños en una lección magistral de complejidad espacial interior.',
    detailEn: 'At the core of the house, the oversized fireplace mass competes directly with the staircase, pinching the steps in a tactile lesson of spatial complexity and contradiction.',
  },
  {
    id: 'stair-nowhere',
    labelEs: 'Planta alta: «la escalera a ninguna parte» y gran luneto',
    labelEn: 'Upper studio: the famous «stair to nowhere» & giant lunette',
    pos: [4.4, 4.9, -2.8],
    lookAt: [0.4, 5.1, -0.6],
    detailEs: 'Ironía manierista célebre en la historia de la arquitectura: un tramo de escalera asciende desde el estudio superior hacia un muro ciego junto al ventanal semicircular del jardín.',
    detailEn: 'Celebrated Mannerist irony: a dead-end wooden stair flight climbs cleanly from the second-floor study into a blank wall beside the monumental semicircular garden lunette.',
  },
  {
    id: 'rear-garden',
    labelEs: 'Alzado posterior: gran luneto palladiano y terraza de pizarra',
    labelEn: 'Rear garden elevation: giant Palladian lunette & bluestone patio',
    pos: [-11.5, 4.6, -18.5],
    lookAt: [0, 4.2, -1.5],
    detailEs: 'La fachada trasera se abre hacia el bosque de Chestnut Hill mediante puertas acristaladas y una colosal ventana termal semicircular que baña de luz el estudio superior.',
    detailEn: 'The rear elevation opens peacefully to the Chestnut Hill woods with tall French doors and a giant semicircular Diocletian lunette flooding the upper study with light.',
  },
  {
    id: 'gable-cleft',
    labelEs: 'Hendidura del frontón partido y chimenea descentrada',
    labelEn: 'Split-gable cleft & deliberately off-center chimney mass',
    pos: [8.5, 10.2, 14.0],
    lookAt: [0.3, 6.8, 1.2],
    detailEs: 'En vez de rematar en un vértice cerrado, la cubierta a dos aguas se parte en el eje para dejar emerger el bloque masivo de la chimenea desplazado deliberadamente hacia la derecha.',
    detailEn: 'Instead of closing in a classic peak, the twin roof slopes split open down the middle so the oversized chimney rises conspicuously off-axis behind the screen.',
  },
  {
    id: 'aerial-site',
    labelEs: 'Vista aérea: claridad del claro suburbano de Filadelfia',
    labelEn: 'Aerial view: house perched in its Chestnut Hill woodland clearing',
    pos: [22, 24, 24],
    lookAt: [0, 3.0, 0],
    detailEs: 'Implantación compacta de 170 m² al final de una calzada rectilínea rodeada de pradera y arbolado denso en Chestnut Hill, proyectada por Robert Venturi para su madre Vanna.',
    detailEn: 'Compact 170 m² house poised at the end of a straight driveway inside a serene Chestnut Hill lawn clearing, designed by Robert Venturi for his mother Vanna.',
  },
];

/** 1024px Pale Sage-Green Chestnut Hill Stucco PBR (Iconic Vanna Venturi House Exterior!) */
function createVenturiStuccoPbr(baseHex = '#a9b2a1', seed = 1601): THREE.MeshStandardMaterial {
  let a = seed >>> 0;
  const rnd = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const S = 1024;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 160; i++) {
    const x = rnd() * S, y = rnd() * S, r = 20 + rnd() * 88;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, rnd() > 0.5 ? 'rgba(245,248,238,0.08)' : 'rgba(54,62,50,0.08)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
  }
  for (let i = 0; i < 10000; i++) {
    const v = rnd() > 0.5 ? 245 : 40;
    ctx.fillStyle = `rgba(${v},${v},${v},0.035)`;
    ctx.fillRect(rnd() * S, rnd() * S, 2, 2);
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 12;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.88, metalness: 0.02 });
}

/** Warm American Oak Interior Flooring Texture */
function createOakFloorPbr(): THREE.MeshStandardMaterial {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#9c7850';
  ctx.fillRect(0, 0, S, S);
  const planks = 12;
  const pw = S / planks;
  for (let i = 0; i < planks; i++) {
    const sh = ((i * 19) % 5) * 6 - 12;
    ctx.fillStyle = `rgb(${156 + sh},${118 + sh},${78 + sh})`;
    ctx.fillRect(i * pw + 1, 0, pw - 2, S);
    ctx.fillStyle = 'rgba(48,30,14,0.35)';
    ctx.fillRect(i * pw, 0, 1.5, S);
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(4, 3);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.52, metalness: 0.04 });
}

export class VannaVenturiScene implements ArchvizSceneController {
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
  private interiorLights: THREE.PointLight[] = [];
  private emberMat!: THREE.MeshStandardMaterial;
  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 12, THREE.FrontSide);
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
    this.scene.background = new THREE.Color('#283a4e');
    this.scene.fog = new THREE.FogExp2('#c6d4df', 0.0020);

    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.2, 480);
    this.camera.position.set(12.5, 5.2, 20.5);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(0, 4.2, 0);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 1.6;
    this.controls.maxDistance = 140;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.96,
      shadowMapSize: 2048,
      sunIntensity: 2.85,
      envIntensity: 0.72,
    });
    this.env.sunLight.position.set(34, 42, 38);
    this.env.sunLight.shadow.camera.left = -28;
    this.env.sunLight.shadow.camera.right = 28;
    this.env.sunLight.shadow.camera.top = 24;
    this.env.sunLight.shadow.camera.bottom = -24;
    this.env.sunLight.shadow.camera.far = 140;
    this.env.sunLight.shadow.camera.updateProjectionMatrix();

    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);
    this.scene.add(buildSkyDome('berlin-morning'));

    for (const def of VANNA_VENTURI_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    // Authentic Chestnut Hill Materials (Pale Sage-Green Stucco, Crisp White Trim, Bluestone, Dark Asphalt Roof, Oak!)
    const sageStuccoMat = createVenturiStuccoPbr('#a7b1a0', 1601);
    const whiteTrimMat = new THREE.MeshStandardMaterial({ color: '#f1eee6', roughness: 0.65, metalness: 0.04 });
    const interiorPlasterMat = new THREE.MeshStandardMaterial({ color: '#ece7dc', roughness: 0.85, metalness: 0.02 });
    const roofShingleMat = pbrChicagoAsphalt({ repeatX: 6, repeatY: 6, seed: 1602 });
    const drivewayMat = pbrChicagoAsphalt({ repeatX: 4, repeatY: 14, seed: 1603 });
    const bluestoneMat = pbrArchConcrete({ base: '#6b757e', repeatX: 5, repeatY: 5, roughness: 0.76, tieHoles: false, seed: 1604 });
    const concreteMat = pbrArchConcrete({ base: '#b5b1a8', repeatX: 4, repeatY: 2, roughness: 0.84, tieHoles: false, seed: 1605 });
    const oakMat = createOakFloorPbr();
    const darkTrimMat = pbrMiesSteel({ color: '#2b2d30', repeatX: 1, repeatY: 1, roughness: 0.44, metalness: 0.55, seed: 1606 });
    const lawnMat = pbrPrairieLawn({ repeatX: 16, repeatY: 16, seed: 1607 });
    const hearthStoneMat = pbrRomanTravertine({ repeatX: 3, repeatY: 3, seed: 1608 });
    const clearGlassMat = pbrClearPlateGlass();
    const darkPorchMat = new THREE.MeshStandardMaterial({ color: '#282d29', roughness: 0.86 });
    this.emberMat = new THREE.MeshStandardMaterial({
      color: '#ff9038',
      emissive: new THREE.Color('#ff5e18'),
      emissiveIntensity: 1.8,
      roughness: 0.4,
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
    // LAYER 1: SITE — CHESTNUT HILL WOODED LAWN & AXIAL DRIVEWAY
    // =========================================================================
    const site = this.layerGroups.site;
    const satBase = attachGeoreferencedBasePlane(this.scene, 'vanna-venturi');
    if (satBase) site.add(satBase);

    // Sweeping Pennsylvania suburban lawn
    addBox(site, 190, 0.30, 190, 0, -0.16, 0, lawnMat, false, true);
    // Iconic axial driveway arriving straight at the symmetrical split-gable facade from Millman Street (+Z)!
    addBox(site, 5.2, 0.10, 46.0, 0, 0.02, 27.5, drivewayMat, false, true);
    addBox(site, 12.0, 0.10, 7.6, 0, 0.03, 9.2, drivewayMat, false, true); // Forecourt turnaround pad
    addBox(site, 180, 0.12, 10.0, 0, -0.01, 52.0, drivewayMat, false, true); // Millman St

    // Lush Chestnut Hill Pennsylvania Woodland Perimeter (completely clear of front/rear camera corridors!)
    for (const [tx, tz, th, sd] of [
      [-18, 8, 12.2, 1621], [-22, -4, 13.0, 1622], [-17, -14, 11.4, 1623],
      [-26, 20, 11.8, 1624], [19, 10, 12.4, 1625], [22, -2, 13.2, 1626],
      [18, -15, 11.6, 1627], [25, 22, 12.0, 1628], [-6, -24, 12.8, 1629],
      [8, -25, 12.0, 1630], [-14, 30, 11.2, 1631], [15, 32, 11.5, 1632],
    ] as [number, number, number, number][]) {
      site.add(createCaldwellHoneyLocust(tx, tz, th, sd));
    }

    // =========================================================================
    // LAYER 2: PLINTH — FOUNDATION SLAB, PORCH STEPS & REAR BLUESTONE PATIO
    // =========================================================================
    const plinth = this.layerGroups.plinth;
    const W = 14.2; // X ∈ [-7.1, +7.1]
    const D = 8.6;  // Z ∈ [-4.3, +4.3]
    const FY = 0.42;
    addBox(plinth, W + 0.3, FY, D + 0.3, 0, FY / 2, 0, concreteMat, true, true);
    // Broad axial front bluestone entry steps rising into the shadowed porch
    addBox(plinth, 4.6, 0.20, 1.5, 0, 0.10, D / 2 + 0.75, bluestoneMat, true, true);
    addBox(plinth, 4.6, 0.20, 0.85, 0, 0.30, D / 2 + 0.42, bluestoneMat, true, true);
    // Rear bluestone garden patio opening off the double-height living room & dining alcove (-Z)
    addBox(plinth, 11.2, 0.24, 4.8, 0, 0.12, -D / 2 - 2.3, bluestoneMat, true, true);

    // =========================================================================
    // LAYER 3: STRUCTURE — SIDE STUCCO WALLS, INTERIOR DECK & PITCHED ROOFS
    // =========================================================================
    const struct = this.layerGroups.structure;
    const EAVE_H = 5.15;
    const PEAK_H = 8.55;
    const WALL_T = 0.36;

    // West & East Side Walls (pale sage-green stucco with crisp side functional windows)
    addBox(struct, WALL_T, EAVE_H, D - 0.5, -W / 2 + WALL_T / 2, FY + EAVE_H / 2, 0, sageStuccoMat, true, true);
    addBox(struct, WALL_T, EAVE_H, D - 0.5, W / 2 - WALL_T / 2, FY + EAVE_H / 2, 0, sageStuccoMat, true, true);
    // Crisp side window frames on East & West flanks
    addBox(struct, 0.42, 1.25, 2.2, -W / 2 + 0.14, FY + 2.1, -1.0, whiteTrimMat);
    addBox(struct, 0.44, 1.08, 2.0, -W / 2 + 0.14, FY + 2.1, -1.0, clearGlassMat, false, false);
    addBox(struct, 0.42, 1.65, 1.4, W / 2 - 0.14, FY + 2.2, -0.8, whiteTrimMat);
    addBox(struct, 0.44, 1.48, 1.2, W / 2 - 0.14, FY + 2.2, -0.8, clearGlassMat, false, false);

    // Second-floor studio slab (partial mezzanine leaving the central living hall dramatic double-height!)
    addBox(struct, W - 0.8, 0.28, 4.4, 0, FY + 3.10, -1.8, oakMat, true, true);
    addBox(struct, 4.6, 0.28, 3.6, -4.4, FY + 3.10, 2.0, oakMat, true, true);
    addBox(struct, 4.6, 0.28, 3.6, 4.4, FY + 3.10, 2.0, oakMat, true, true);

    // Iconic Split-Gable Pitched Roof Slopes (sloping smoothly up from EAVE_H at ±7.1 to PEAK_H leaving central cleft open!)
    const buildRoofSlope = (side: -1 | 1) => {
      const dx = W / 2 - 0.95; // Stops 0.95 m short of center apex to express the iconic cleft!
      const dy = PEAK_H - EAVE_H;
      const slopeLen = Math.hypot(dx, dy) + 0.35;
      const ang = Math.atan2(dy, dx);
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.28, D + 0.2), roofShingleMat);
      mesh.position.set(side * (0.95 + dx / 2), FY + EAVE_H + dy / 2, -0.1);
      mesh.rotation.z = -side * ang;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      struct.add(mesh);
    };
    buildRoofSlope(-1);
    buildRoofSlope(1);

    // =========================================================================
    // LAYER 4: ICONIC FRONT "BILLBOARD" SPLIT-GABLE FACADE (+Z)
    //   Genuine recessed porch pocket, true central cleft, applied segmental arch,
    //   continuous dado rail, left 5-pane ribbon window & right 4-pane square window!
    // =========================================================================
    const bill = this.layerGroups.billboard;
    const FZ = D / 2 - WALL_T / 2;
    const PORCH_HW = 2.15; // Porch spans X ∈ [-2.15, +2.15]
    const CLEFT_HW = 0.98; // Split-gable cleft spans X ∈ [-0.98, +0.98]

    // Left Front Wall Wing (X ∈ [-7.1, -2.15]) with genuine 5-pane horizontal ribbon window hole (Y ∈ [1.55, 2.70], X ∈ [-6.35, -2.75])!
    addBox(bill, 4.95, 1.55, WALL_T, -4.625, FY + 0.775, FZ, sageStuccoMat, true, true);     // Sill band below ribbon
    addBox(bill, 4.95, 2.45, WALL_T, -4.625, FY + 2.70 + 1.225, FZ, sageStuccoMat, true, true); // Upper band to eaves
    addBox(bill, 0.75, 1.15, WALL_T, -6.725, FY + 2.125, FZ, sageStuccoMat, true, true);     // Left corner pier
    addBox(bill, 0.60, 1.15, WALL_T, -2.45, FY + 2.125, FZ, sageStuccoMat, true, true);      // Porch-side pier
    // 5-Pane Modernist Ribbon Window (white wood frame + 4 crisp vertical muntins + clear glass!)
    addBox(bill, 3.60, 1.15, 0.08, -4.55, FY + 2.125, FZ, clearGlassMat, false, false);
    addBox(bill, 3.66, 0.09, 0.24, -4.55, FY + 1.58, FZ + 0.04, whiteTrimMat);
    addBox(bill, 3.66, 0.09, 0.24, -4.55, FY + 2.68, FZ + 0.04, whiteTrimMat);
    for (let i = 0; i <= 5; i++) {
      addBox(bill, 0.07, 1.15, 0.20, -6.35 + (i * 3.60) / 5, FY + 2.125, FZ + 0.04, whiteTrimMat);
    }

    // Right Front Wall Wing (X ∈ [+2.15, +7.1]) with genuine traditional oversized 4-pane square window (Y ∈ [1.05, 3.15], X ∈ [+3.55, +5.65])!
    addBox(bill, 4.95, 1.05, WALL_T, 4.625, FY + 0.525, FZ, sageStuccoMat, true, true);      // Low sill band
    addBox(bill, 4.95, 2.00, WALL_T, 4.625, FY + 3.15 + 1.00, FZ, sageStuccoMat, true, true); // Upper band to eaves
    addBox(bill, 1.40, 2.10, WALL_T, 2.85, FY + 2.10, FZ, sageStuccoMat, true, true);        // Porch-side pier
    addBox(bill, 1.45, 2.10, WALL_T, 6.375, FY + 2.10, FZ, sageStuccoMat, true, true);       // Right corner pier
    // Oversized 4-Pane Square Sash Window (crisp white cross-mullions!)
    addBox(bill, 2.10, 2.10, 0.08, 4.60, FY + 2.10, FZ, clearGlassMat, false, false);
    addBox(bill, 2.18, 0.10, 0.24, 4.60, FY + 1.08, FZ + 0.04, whiteTrimMat);
    addBox(bill, 2.18, 0.10, 0.24, 4.60, FY + 3.12, FZ + 0.04, whiteTrimMat);
    addBox(bill, 0.10, 2.14, 0.24, 3.55, FY + 2.10, FZ + 0.04, whiteTrimMat);
    addBox(bill, 0.10, 2.14, 0.24, 5.65, FY + 2.10, FZ + 0.04, whiteTrimMat);
    addBox(bill, 0.08, 2.08, 0.18, 4.60, FY + 2.10, FZ + 0.04, whiteTrimMat); // Vertical cross bar
    addBox(bill, 2.08, 0.08, 0.18, 4.60, FY + 2.10, FZ + 0.04, whiteTrimMat); // Horizontal cross bar

    // Horizontal Porch Lintel Bridging the Shadowed Entry Void (X ∈ [-2.15, +2.15], Y ∈ [3.15, 5.15])!
    addBox(bill, PORCH_HW * 2 + 0.2, 2.00, WALL_T, 0, FY + 4.15, FZ, sageStuccoMat, true, true);

    // Recessed Shadowed Porch Enclosure Pocket (side walls & angled dark entry door wall inset 2.0 m!)
    addBox(bill, 0.26, 3.18, 2.0, -PORCH_HW, FY + 1.59, FZ - 1.0, sageStuccoMat, true, true);
    addBox(bill, 0.26, 3.18, 2.0, PORCH_HW, FY + 1.59, FZ - 1.0, sageStuccoMat, true, true);
    addBox(bill, PORCH_HW * 2 + 0.2, 0.22, 2.1, 0, FY + 3.18, FZ - 1.0, darkPorchMat, true, true);
    addBox(bill, PORCH_HW * 2, 3.15, 0.26, 0, FY + 1.575, FZ - 2.0, darkPorchMat, true, true);
    // Crisp recessed entry door & tall glass sidelight tucked inside the shadowed porch
    addBox(bill, 1.05, 2.35, 0.12, -0.75, FY + 1.18, FZ - 1.84, whiteTrimMat, true, true);
    addBox(bill, 0.85, 2.35, 0.08, 0.45, FY + 1.18, FZ - 1.84, clearGlassMat, false, false);

    // ICONIC SPLIT-GABLE TRIANGULAR PEDIMENT HALVES (Extruded cleanly on left & right of central cleft!)
    const buildGableHalf = (side: -1 | 1) => {
      const s = new THREE.Shape();
      s.moveTo(side * (W / 2), 0);
      s.lineTo(side * CLEFT_HW, 0);
      s.lineTo(side * CLEFT_HW, PEAK_H - EAVE_H);
      s.closePath();
      const geo = new THREE.ExtrudeGeometry(s, { depth: WALL_T, bevelEnabled: false });
      const m = new THREE.Mesh(geo, sageStuccoMat);
      m.position.set(0, FY + EAVE_H, FZ - WALL_T / 2);
      m.castShadow = true;
      m.receiveShadow = true;
      bill.add(m);
    };
    buildGableHalf(-1);
    buildGableHalf(1);

    // SIGNATURE VENTURI APPLIED ORNAMENT: Thin Horizontal Dado Molding + Applied Segmental Arch!
    addBox(bill, W + 0.12, 0.13, 0.12, 0, FY + 3.22, FZ + WALL_T / 2 + 0.05, whiteTrimMat, true, true);
    // Applied Ornamental Segmental Arch spanning across the central lintel (purely symbolic Mannerist relief!)
    const archPts: THREE.Vector3[] = [];
    const archR = 3.1;
    const archSpan = 0.72; // radians half-angle
    for (let i = 0; i <= 24; i++) {
      const t = -archSpan + (i / 24) * archSpan * 2;
      archPts.push(new THREE.Vector3(Math.sin(t) * archR, Math.cos(t) * archR - Math.cos(archSpan) * archR, 0));
    }
    const archCurve = new THREE.CatmullRomCurve3(archPts);
    const archMesh = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 28, 0.075, 8, false), whiteTrimMat);
    archMesh.position.set(0, FY + 3.30, FZ + WALL_T / 2 + 0.06);
    archMesh.castShadow = true;
    bill.add(archMesh);

    // =========================================================================
    // LAYER 5: COMPETING CENTRAL CORE — OFF-CENTER CHIMNEY & "STAIR TO NOWHERE"!
    // =========================================================================
    const core = this.layerGroups.coreStair;
    // Oversized monumental chimney mass shifted intentionally +0.34 m off-axis behind the split-gable cleft!
    const CHIM_X = 0.34;
    const CHIM_Z = 0.45;
    addBox(core, 2.35, 10.2, 1.55, CHIM_X, FY + 5.1, CHIM_Z, sageStuccoMat, true, true);
    // Dark metal flue cap crowning the chimney tower above the split gable
    addBox(core, 2.48, 0.16, 1.68, CHIM_X, FY + 10.25, CHIM_Z, darkTrimMat, true, true);
    // Interior fireplace hearth surround & glowing firebox opening toward the rear living hall (-Z)
    addBox(core, 2.1, 1.35, 0.42, CHIM_X, FY + 0.68, CHIM_Z - 0.76, hearthStoneMat, true, true);
    addBox(core, 1.25, 0.88, 0.46, CHIM_X, FY + 0.48, CHIM_Z - 0.80, darkPorchMat, false, false);
    addBox(core, 0.72, 0.24, 0.26, CHIM_X, FY + 0.22, CHIM_Z - 0.78, this.emberMat, false, false);

    // Main Competing Staircase wrapping tightly past the chimney mass up to the 2nd-floor study!
    for (let s = 0; s < 14; s++) {
      const sy = FY + 0.22 + s * 0.22;
      const sx = -1.65 + (s < 7 ? 0 : (s - 7) * 0.12);
      const sz = 1.65 - s * 0.26;
      const wStep = s < 6 ? 1.15 : 0.88; // Venturi's celebrated narrowing tread!
      addBox(core, wStep, 0.12, 0.28, sx, sy, sz, oakMat, true, true);
    }
    // THE FAMOUS "STAIR TO NOWHERE" (2nd-floor dead-end flight climbing straight to a blank upper stucco wall!)
    for (let s = 0; s < 9; s++) {
      const sy = FY + 3.30 + s * 0.23;
      const sx = 1.35;
      const sz = 0.25 - s * 0.26;
      addBox(core, 0.92, 0.12, 0.28, sx, sy, sz, oakMat, true, true);
    }
    // Crisp white wooden rail beside the stair to nowhere
    addBox(core, 0.08, 1.8, 2.2, 0.88, FY + 4.4, -0.85, whiteTrimMat, true, true);

    // =========================================================================
    // LAYER 6: REAR GARDEN FACADE (-Z) & GIANT SEMICIRCULAR LUNETTE WINDOW
    // =========================================================================
    const rear = this.layerGroups.rearLunette;
    const RZ = -D / 2 + WALL_T / 2;
    // Lower ground-floor rear garden piers & tall French doors opening onto the bluestone patio
    addBox(rear, 3.2, 3.15, WALL_T, -5.5, FY + 1.575, RZ, sageStuccoMat, true, true);
    addBox(rear, 3.2, 3.15, WALL_T, 5.5, FY + 1.575, RZ, sageStuccoMat, true, true);
    addBox(rear, 7.8, 3.10, 0.08, 0, FY + 1.55, RZ, clearGlassMat, false, false);
    for (let rx = -3.8; rx <= 3.8; rx += 1.52) {
      addBox(rear, 0.09, 3.12, 0.20, rx, FY + 1.56, RZ, whiteTrimMat);
    }
    // Upper Rear Wall & Gable extruded as ONE seamless shape cleanly hugging the semicircular Diocletian lunette (R = 2.55 m)!
    addBox(rear, W, 0.65, WALL_T, 0, FY + 3.45, RZ, sageStuccoMat, true, true);
    const upperRearShape = new THREE.Shape();
    const lunBase = 3.78;
    const lunR = 2.55;
    upperRearShape.moveTo(-W / 2, 0);
    upperRearShape.lineTo(-lunR, 0);
    // Trace semicircular arch cutout clockwise from left (-lunR, 0) over top (0, +lunR) to right (+lunR, 0)
    for (let i = 0; i <= 28; i++) {
      const a = Math.PI - (i / 28) * Math.PI;
      upperRearShape.lineTo(Math.cos(a) * lunR, Math.sin(a) * lunR);
    }
    upperRearShape.lineTo(W / 2, 0);
    upperRearShape.lineTo(W / 2, EAVE_H - lunBase);
    upperRearShape.lineTo(0, PEAK_H - lunBase - 0.12);
    upperRearShape.lineTo(-W / 2, EAVE_H - lunBase);
    upperRearShape.closePath();
    const rearUpperMesh = new THREE.Mesh(
      new THREE.ExtrudeGeometry(upperRearShape, { depth: WALL_T, bevelEnabled: false }),
      sageStuccoMat,
    );
    rearUpperMesh.position.set(0, FY + lunBase, RZ - WALL_T / 2);
    rearUpperMesh.castShadow = true;
    rearUpperMesh.receiveShadow = true;
    rear.add(rearUpperMesh);

    // Semicircular Lunette Clerestory Glass & White Radial Mullions (signature rear elevation!)
    const lunetteShape = new THREE.Shape();
    lunetteShape.absarc(0, 0, lunR, 0, Math.PI, false);
    lunetteShape.closePath();
    const lunetteGlass = new THREE.Mesh(new THREE.ShapeGeometry(lunetteShape, 28), clearGlassMat);
    lunetteGlass.position.set(0, FY + lunBase, RZ);
    lunetteGlass.rotation.y = Math.PI;
    rear.add(lunetteGlass);
    // Crisp white semicircular arch frame & 2 vertical Diocletian mullions dividing the lunette into 3 panes!
    const lunArcPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI;
      lunArcPts.push(new THREE.Vector3(Math.cos(a) * (lunR + 0.02), Math.sin(a) * (lunR + 0.02), 0));
    }
    const lunFrame = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lunArcPts), 28, 0.10, 8, false), whiteTrimMat);
    lunFrame.position.set(0, FY + lunBase, RZ - 0.06);
    rear.add(lunFrame);
    addBox(rear, lunR * 2 + 0.12, 0.12, 0.24, 0, FY + lunBase + 0.02, RZ - 0.04, whiteTrimMat);
    addBox(rear, 0.10, 2.38, 0.20, -0.88, FY + lunBase + 1.19, RZ - 0.04, whiteTrimMat);
    addBox(rear, 0.10, 2.38, 0.20, 0.88, FY + lunBase + 1.19, RZ - 0.04, whiteTrimMat);

    // =========================================================================
    // LAYER 7: INTERIOR — DOUBLE-HEIGHT LIVING HALL, DINING ALCOVE & WARM LIGHT
    // =========================================================================
    const intGrp = this.layerGroups.interior;
    // Warm American oak ground floor across living, dining & bedrooms
    addBox(intGrp, W - 0.8, 0.08, D - 0.8, 0, FY + 0.04, 0, oakMat, false, true);
    // Curved plaster dining partition wall (Venturi's playful diagonal/curved interior geometry!)
    const diningCurve = new THREE.Mesh(
      new THREE.CylinderGeometry(2.0, 2.0, 3.0, 20, 1, true, Math.PI * 0.2, Math.PI * 0.55),
      interiorPlasterMat,
    );
    diningCurve.material.side = THREE.DoubleSide;
    diningCurve.position.set(-4.6, FY + 1.5, -1.6);
    intGrp.add(diningCurve);
    // Modernist dining table, living sofa & built-in wooden bookcase in the double-height living hall
    const sofaMat = new THREE.MeshStandardMaterial({ color: '#6b5b4e', roughness: 0.78 });
    addBox(intGrp, 2.2, 0.44, 0.90, -2.4, FY + 0.26, -2.4, sofaMat, true, true);
    addBox(intGrp, 1.4, 0.72, 0.95, -5.2, FY + 0.40, 1.2, oakMat, true, true);
    addBox(intGrp, 2.4, 2.2, 0.34, 4.4, FY + 1.15, -3.7, oakMat, true, true);

    // Warm domestic hearth & living-room point lights
    const plMain = new THREE.PointLight('#ffe0a8', 9.0, 18, 1.7);
    plMain.position.set(-1.5, FY + 3.6, -1.8);
    intGrp.add(plMain);
    this.interiorLights.push(plMain);

    const plUpper = new THREE.PointLight('#ffe5b8', 7.0, 14, 1.7);
    plUpper.position.set(0.2, FY + 5.6, -1.6);
    intGrp.add(plUpper);
    this.interiorLights.push(plUpper);

    // Separate Site from Vanna Venturi House so SectionBox wraps ONLY the house cleanly!
    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'vanna-venturi-house';
    for (const [key, g] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(g);
      else buildingGroup.add(g);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    // Human scale figure standing beside the axial front steps (1.75 m)
    this.scaleFigure = createHumanScaleFigure(3.4, 0.05, 6.2);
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
    this.layerGroups.plinth.position.set(0, 0, 0);
    this.layerGroups.structure.position.set(0, v * 3.5, 0);
    this.layerGroups.billboard.position.set(0, v * 1.5, v * 6.5);
    this.layerGroups.coreStair.position.set(0, v * 5.0, 0);
    this.layerGroups.rearLunette.position.set(0, v * 1.5, -v * 6.5);
    this.layerGroups.interior.position.set(0, v * 0.5, 0);
  }

  setScaleVisible(v: boolean) {
    this.scaleFigure.visible = v;
  }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      this.camera.position.set(0, 1.75, 12.0);
      this.controls.target.set(0, 3.0, 2.0);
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
      target: new THREE.Vector3(...(target ?? [0, 4.2, 0])),
    };
  }

  setSunAngle(hourNorm: number) {
    this.env.setSunAngle(hourNorm);
    const dusk = Math.max(0, 1 - Math.sin(Math.max(0.05, Math.min(0.95, hourNorm)) * Math.PI) * 1.15);
    this.emberMat.emissiveIntensity = 1.6 + dusk * 2.4;
    for (const pl of this.interiorLights) pl.intensity = 8.0 + dusk * 16.0;
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(12.5, 5.2, 20.5),
      target: new THREE.Vector3(0, 4.2, 0),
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
          .addScaledVector(dir, fwd * 4.5 * dt)
          .addScaledVector(right, strafe * 4.5 * dt);
        this.camera.position.add(move);
        this.controls.target.add(move);
        this.camera.position.y = 1.75;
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
