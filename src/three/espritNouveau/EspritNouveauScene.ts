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
  pbrClearPlateGlass,
  pbrMiesSteel,
  pbrPrairieLawn,
  pbrRomanTravertine,
  pbrWhiteOakPanel,
} from '@/three/shared/archvizPbr4K';
import { attachGeoreferencedBasePlane } from '@/three/shared/georeferencedBasePlane';
import type { ArchvizHotspot, ArchvizLayerDef, ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';

/**
 * ArchViz Pro 3D Architectural Studio:
 * Pavillon de l'Esprit Nouveau — Exposition Internationale des Arts Décoratifs, Paris 1925
 * Architects: Le Corbusier & Pierre Jeanneret · Site: Behind the Grand Palais, Paris (48.8662° N, 2.3125° E)
 *
 * Authentic Purist Machine-à-Habiter & Urban Manifesto Reconstruction:
 * - Full-scale prototype Immeuble-Villa dwelling cell (12.2 × 10.4 × 6.4 m) lifted on a clean recessed
 *   base above the Parisian garden lawn behind the Grand Palais.
 * - East double-height living salon (6.0 m clear) fronted by an iconic 5×5-bay black industrial steel-sash
 *   window wall, sheer lower curtains, cantilevered white planter box & curved Purist mezzanine gallery.
 * - West double-height open-air hanging-garden loggia pierced by a TRUE circular concrete roof oculus
 *   (ExtrudeGeometry with circular Path hole) allowing a mature Parisian tree to grow straight through!
 * - Interior «équipement» replacing bourgeois furniture: modular casiers standard storage walls,
 *   Purist dining table, Thonet bentwood chairs & Le Corbusier / Ozenfant Purist canvas.
 * - Attached curved cylindrical Diorama Rotunda exhibiting the Plan Voisin (1925) cruciform skyscrapers
 *   & Contemporary City for 3 Million Inhabitants, plus Lipchitz’s Cubist sculpture on the front lawn.
 */

export const ESPRIT_NOUVEAU_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Jardín tras el Grand Palais y escultura de Lipchitz', en: '01 · Grand Palais garden, gravel walk & Lipchitz sculpture' },
  { key: 'cell', es: '02 · Célula «Immeuble-Villa» (caja purista en doble altura)', en: '02 · «Immeuble-Villa» double-height Purist concrete shell' },
  { key: 'loggia', es: '03 · Terraza-jardín colgante, óculo circular y árbol vivo', en: '03 · Hanging-garden loggia, circular oculus & living tree' },
  { key: 'glazing', es: '04 · Gran ventanal industrial metálico y cortinas', en: '04 · Industrial black steel-sash window wall & curtains' },
  { key: 'interior', es: '05 · «Équipement»: altillo curvo, casiers standard y salón', en: '05 · «Équipement»: curved mezzanine, casiers & salon' },
  { key: 'rotunda', es: '06 · Rotonda de los Dioramas (Plan Voisin · Ciudad 3M)', en: '06 · Curved Diorama Rotunda (Plan Voisin scale relief)' },
  { key: 'signage', es: '07 · Policromía purista y rotulación «L’ESPRIT NOUVEAU»', en: '07 · Purist architectural polychromy & «L’ESPRIT NOUVEAU» signage' },
];

export const ESPRIT_NOUVEAU_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'exterior',
    labelEs: 'Célula purista, óculo y rotonda (vista histórica 3/4)',
    labelEn: 'Purist cell, oculus loggia & rotunda (historic 3/4 view)',
    pos: [-15.5, 4.4, 18.2],
    lookAt: [-1.2, 3.2, -0.4],
    detailEs: 'Encuadre clásico de la fotografía de 1925 tras el Grand Palais: la célula habitable blanca, el árbol atravesando la losa perforada, la rotonda curva del Plan Voisin y la escultura de Lipchitz.',
    detailEn: 'Classic 1925 archival view behind the Grand Palais: white Immeuble-Villa cell, living tree piercing the circular roof oculus, curved Diorama rotunda, and Lipchitz sculpture.',
  },
  {
    id: 'oculus-tree',
    labelEs: 'Terraza colgante y óculo circular con árbol (1,70 m)',
    labelEn: 'Hanging-garden terrace & tree piercing oculus (1.70 m)',
    pos: [-3.2, 1.85, 8.8],
    lookAt: [-3.0, 4.1, -0.5],
    detailEs: 'En lugar de talar el árbol existente en la parcela, Le Corbusier perfora limpiamente la cubierta con un óculo circular, convirtiendo la terraza en jardín suspendido.',
    detailEn: 'Refusing to fell the mature site tree, Le Corbusier punched a crisp circular oculus straight through the loggia slab, merging dwelling and nature.',
  },
  {
    id: 'salon',
    labelEs: 'Salón de doble altura, altillo curvo y «casiers standard»',
    labelEn: 'Double-height salon, curved mezzanine & «casiers standard»',
    pos: [3.2, 2.2, 3.8],
    lookAt: [3.0, 2.8, -3.5],
    detailEs: 'Espacio diáfano de 6 m de altura bañado por el ventanal industrial, con el balcón curvo superior en voladizo y el mobiliario industrializado («équipement») frente al Art Déco.',
    detailEn: '6 m high Purist living space flooded by industrial steel glazing, featuring the swooping white mezzanine gallery and modular standardized storage equipment.',
  },
  {
    id: 'window-wall',
    labelEs: 'Ventanal industrial de acero 5×5 y jardinera en voladizo',
    labelEn: '5×5 industrial steel window wall & cantilevered planter',
    pos: [10.8, 3.4, 12.2],
    lookAt: [3.2, 3.2, 4.8],
    detailEs: 'Carpintería estandarizada de fábrica aplicada por primera vez a la vivienda burguesa parisina, rematada abajo por la jardinera prismática blanca en voladizo.',
    detailEn: 'Factory-grade standard steel window frames adapted boldly to domestic housing, anchored below by the cantilevered prismatic concrete flower box.',
  },
  {
    id: 'rotunda',
    labelEs: 'Rotonda de los Dioramas: maqueta del Plan Voisin (1925)',
    labelEn: 'Diorama Rotunda: Plan Voisin cruciform city relief (1925)',
    pos: [-16.8, 5.2, 7.6],
    lookAt: [-9.8, 2.8, -1.8],
    detailEs: 'Anexo cilíndrico curvo conectado a la vivienda donde Le Corbusier expuso los dioramas de 100 m² de la Ciudad Contemporánea de 3 Millones y el Plan Voisin para París.',
    detailEn: 'Curved cylindrical annex housing Le Corbusier’s 100 m² urban dioramas of the Contemporary City for 3 Million Inhabitants and the radical Plan Voisin for Paris.',
  },
  {
    id: 'polychromy',
    labelEs: 'Policromía purista (siena, azul pizarra y blanco cal)',
    labelEn: 'Purist polychromy (burnt sienna, slate blue & chalk white)',
    pos: [-0.8, 3.2, 5.2],
    lookAt: [-3.4, 3.4, -4.6],
    detailEs: 'Le Corbusier combinaba planos blancos luminosos con paredes en tierra de siena y azul grisáceo para modular la profundidad óptica de la logia.',
    detailEn: 'Le Corbusier balanced chalk-white planes with muted burnt-sienna and slate-blue walls inside the loggia to calibrate architectural depth and light.',
  },
  {
    id: 'plan-cell',
    labelEs: 'Planta cenital: célula habitable + logia perforada + rotonda',
    labelEn: 'Aerial view: living cell + oculus loggia + diorama rotunda',
    pos: [-2, 34, 18],
    lookAt: [-2.0, 2.0, -0.5],
    detailEs: 'Síntesis cristalina entre la escala doméstica (célula prototipo apilable en bloques Immeubles-Villas) y la escala metropolitana (rotonda urbana del Plan Voisin).',
    detailEn: 'Crystalline synthesis uniting the standardized stackable domestic cell with the curved urban manifesto rotunda behind the Grand Palais.',
  },
];

/** Purist Still-Life Painting Canvas (Le Corbusier / Ozenfant 1925 palette) */
function createPuristCanvasTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 384;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#e8e2d4';
  ctx.fillRect(0, 0, 512, 384);
  // Purist interlocking geometric silhouettes (carafe, guitar, architectural planes)
  ctx.fillStyle = '#9e533e';
  ctx.fillRect(42, 48, 195, 288);
  ctx.fillStyle = '#4c6579';
  ctx.fillRect(210, 82, 240, 220);
  ctx.fillStyle = '#d4b572';
  ctx.beginPath(); ctx.arc(195, 210, 82, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2ede0';
  ctx.fillRect(255, 118, 68, 184);
  ctx.strokeStyle = '#1b1d20';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(325, 200, 62, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeRect(42, 48, 428, 288);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Archival Sign Lintel Texture («L’ESPRIT NOUVEAU · 1925») */
function createEspritSignTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 160;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#ece6d8';
  ctx.fillRect(0, 0, 1024, 160);
  ctx.fillStyle = '#1a1c1f';
  ctx.font = '700 66px "Helvetica Neue", "Arial", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText("L'ESPRIT NOUVEAU · 1925", 512, 84);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Grand Palais Beaux-Arts Limestone Colonnade Backdrop Texture */
function createGrandPalaisTex(): THREE.MeshStandardMaterial {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#ddd5c5';
  ctx.fillRect(0, 0, 1024, 512);
  // Classical cornice & entablature
  ctx.fillStyle = '#eee7d9';
  ctx.fillRect(0, 16, 1024, 34);
  ctx.fillRect(0, 446, 1024, 66);
  // Giant Ionic/Corinthian recessed portico bays
  for (let i = 0; i < 8; i++) {
    const x = 36 + i * 124;
    ctx.fillStyle = '#756e62';
    ctx.fillRect(x + 28, 72, 68, 368);
    ctx.fillStyle = '#ebe3d3';
    ctx.fillRect(x, 66, 30, 380);
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 1);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.80, metalness: 0.02 });
}

export class EspritNouveauScene implements ArchvizSceneController {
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
  private lampGlowMat!: THREE.MeshStandardMaterial;
  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 9, THREE.FrontSide);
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
    this.scene.background = new THREE.Color('#202b38');
    this.scene.fog = new THREE.FogExp2('#b5c3d0', 0.0024);

    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.12, 420);
    this.camera.position.set(-15.5, 4.4, 18.2);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(-1.2, 3.2, -0.4);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 1.8;
    this.controls.maxDistance = 120;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.94,
      shadowMapSize: 2048,
      sunIntensity: 2.65,
      envIntensity: 0.66,
    });
    this.env.sunLight.position.set(34, 38, 30);
    this.env.sunLight.shadow.camera.left = -26;
    this.env.sunLight.shadow.camera.right = 26;
    this.env.sunLight.shadow.camera.top = 26;
    this.env.sunLight.shadow.camera.bottom = -22;
    this.env.sunLight.shadow.camera.far = 140;
    this.env.sunLight.shadow.camera.updateProjectionMatrix();

    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);
    this.scene.add(buildSkyDome('berlin-morning'));

    for (const def of ESPRIT_NOUVEAU_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    // High-Res 1024px Procedural PBR Materials (Authentic Le Corbusier 1925 Purist Palette!)
    const whiteStuccoMat = pbrArchConcrete({ base: '#eeeadf', repeatX: 3, repeatY: 2, roughness: 0.72, tieHoles: false, seed: 701 });
    const rotundaStuccoMat = pbrArchConcrete({ base: '#dedad0', repeatX: 6, repeatY: 2, roughness: 0.76, tieHoles: false, seed: 702 });
    const siennaMat = pbrArchConcrete({ base: '#9e5c45', repeatX: 2, repeatY: 2, roughness: 0.78, tieHoles: false, seed: 703 });
    const slateBlueMat = pbrArchConcrete({ base: '#5f7382', repeatX: 2, repeatY: 2, roughness: 0.78, tieHoles: false, seed: 704 });
    const blackSteelMat = pbrMiesSteel({ color: '#1b1d20', repeatX: 2, repeatY: 2, roughness: 0.36, metalness: 0.80, seed: 705 });
    const oakMat = pbrWhiteOakPanel({ repeatX: 3, repeatY: 2, panelsX: 4, tint: '#ad8454', seed: 706 });
    const tileFloorMat = pbrRomanTravertine({ repeatX: 6, repeatY: 6, seed: 707 });
    tileFloorMat.color = new THREE.Color('#c7bfb0');
    const gravelWalkMat = pbrRomanTravertine({ repeatX: 16, repeatY: 16, seed: 708 });
    gravelWalkMat.color = new THREE.Color('#c4baa6');
    gravelWalkMat.roughness = 0.90;
    const lawnMat = pbrPrairieLawn({ repeatX: 12, repeatY: 12, seed: 709 });
    const glassMat = pbrClearPlateGlass();
    const curtainMat = new THREE.MeshStandardMaterial({
      color: '#ece6da',
      roughness: 0.88,
      transparent: true,
      opacity: 0.74,
      side: THREE.DoubleSide,
    });
    const puristArtMat = new THREE.MeshStandardMaterial({ map: createPuristCanvasTex(), roughness: 0.62 });
    const signMat = new THREE.MeshStandardMaterial({ map: createEspritSignTex(), roughness: 0.52 });
    this.lampGlowMat = new THREE.MeshStandardMaterial({
      color: '#fff2d0',
      emissive: new THREE.Color('#ffd380'),
      emissiveIntensity: 1.35,
      roughness: 0.28,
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
    // LAYER 1: SITE — GRAND PALAIS GARDEN, GRAVEL WALK & LIPCHITZ SCULPTURE
    // =========================================================================
    const site = this.layerGroups.site;
    const satBase = attachGeoreferencedBasePlane(this.scene, 'esprit-nouveau');
    if (satBase) site.add(satBase);

    // Crushed limestone Paris expo walkway & lush manicured garden lawn wrapping the pavilion
    addBox(site, 140, 0.22, 140, 0, -0.14, 0, gravelWalkMat, false, true);
    addBox(site, 42, 0.08, 34, -2, 0.01, -2, lawnMat, false, true);

    // Low wrought-iron Parisian park hoop edging separating lawn from front gravel promenade (Z = +15 m)
    addBox(site, 42, 0.28, 0.06, -2, 0.14, 15.0, blackSteelMat);

    // Jacques Lipchitz’s Cubist White Limestone Sculpture on Pedestal (exact spot from 1925 archival photo!)
    const scX = -6.2, scZ = 9.4;
    addBox(site, 1.05, 0.42, 1.05, scX, 0.24, scZ, tileFloorMat);
    // Abstract Cubist monolithic vertical torso + intersecting geometric planes
    addBox(site, 0.62, 1.55, 0.46, scX, 1.22, scZ, whiteStuccoMat);
    addBox(site, 0.48, 0.72, 0.56, scX + 0.14, 1.48, scZ + 0.08, whiteStuccoMat);
    const scHead = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 14), whiteStuccoMat);
    scHead.scale.set(0.85, 1.18, 0.92);
    scHead.position.set(scX - 0.04, 2.22, scZ);
    scHead.castShadow = true;
    site.add(scHead);

    // Beaux-Arts Grand Palais Portico Backdrop behind the mature Parisian trees (~36 m North-West!)
    const gpMat = createGrandPalaisTex();
    addBox(site, 56, 16.5, 18, -16, 8.25, -36, gpMat, true, true);
    addBox(site, 58, 1.1, 19.2, -16, 16.8, -36, whiteStuccoMat, true, true);
    addBox(site, 48, 3.6, 12, -16, 19.0, -36, glassMat, false, false); // iconic Grand Palais vaulted glass nave hint!

    // Mature Parisian Chestnut trees framing the plot (keeping the classic 3/4 view crystal clear!)
    for (const [tx, tz, th, sd] of [
      [-18, -12, 13.5, 751], [-22, 2, 12.8, 752], [14, -14, 13.2, 753],
      [15, 6, 12.2, 754], [4, -18, 13.0, 755],
    ] as [number, number, number, number][]) {
      site.add(createCaldwellHoneyLocust(tx, tz, th, sd));
    }

    // =========================================================================
    // LAYER 2: CELL — PURE WHITE PURIST «IMMEUBLE-VILLA» DOUBLE-HEIGHT BOX
    // =========================================================================
    const cell = this.layerGroups.cell;
    // Footprint: X ∈ [-6.0, +6.2] (12.2 m wide), Z ∈ [-5.2, +5.2] (10.4 m deep), Y = 0.36 to 6.60 m!
    const FY = 0.36; // Elevated slightly on crisp recessed shadow base
    const ROOF_Y = 6.32;
    const PARAPET_H = 0.36;

    // Recessed concrete ground footings & main continuous floor slab (12.2 × 10.4 m)
    addBox(cell, 11.4, 0.34, 9.6, 0.1, 0.17, 0, blackSteelMat, true, true);
    addBox(cell, 12.2, 0.24, 10.4, 0.1, FY, 0, whiteStuccoMat, true, true);

    // East Living Cell Enclosure Walls (X ∈ [0.0, +6.2], Z ∈ [-5.2, +5.2]):
    // East solid white outer wall (with a crisp Purist horizontal strip window on the upper bedroom level!)
    addBox(cell, 0.28, 2.8, 10.4, 6.06, FY + 1.4, 0, whiteStuccoMat);
    addBox(cell, 0.28, 1.45, 10.4, 6.06, FY + 5.35, 0, whiteStuccoMat);
    addBox(cell, 0.28, 1.85, 2.2, 6.06, FY + 3.7, -4.1, whiteStuccoMat);
    addBox(cell, 0.28, 1.85, 2.2, 6.06, FY + 3.7, 4.1, whiteStuccoMat);
    // North rear wall (Z = -5.06 m, spanning full 12.2 m width!)
    addBox(cell, 12.2, ROOF_Y - FY, 0.28, 0.1, (FY + ROOF_Y) / 2, -5.06, whiteStuccoMat);
    // West flank wall of the hanging-garden loggia (X = -5.86 m) with clean door passage to the Diorama Rotunda!
    addBox(cell, 0.28, ROOF_Y - FY, 4.2, -5.86, (FY + ROOF_Y) / 2, 3.1, whiteStuccoMat);
    addBox(cell, 0.28, ROOF_Y - FY, 2.4, -5.86, (FY + ROOF_Y) / 2, -4.0, whiteStuccoMat);
    addBox(cell, 0.28, 2.6, 3.8, -5.86, ROOF_Y - 1.3, -0.9, whiteStuccoMat);

    // Roof Slab over East Living Cell (X ∈ [0.0, +6.2], Z ∈ [-5.2, +5.2])
    addBox(cell, 6.2, 0.34, 10.4, 3.1, ROOF_Y + 0.12, 0, whiteStuccoMat);
    // Crisp continuous Purist roof fascia edge running across the full 12.2 m front elevation!
    addBox(cell, 12.2, PARAPET_H + 0.24, 0.26, 0.1, ROOF_Y + 0.18, 5.07, whiteStuccoMat);
    // Low continuous white front spandrel beam under the living-room window + iconic CANTILEVERED WHITE PLANTER BOX!
    addBox(cell, 6.2, 0.92, 0.26, 3.1, FY + 0.46, 5.07, whiteStuccoMat);
    addBox(cell, 2.45, 0.74, 0.88, 1.9, FY + 0.48, 5.56, whiteStuccoMat);

    // =========================================================================
    // LAYER 3: LOGGIA — HANGING GARDEN, TRUE CIRCULAR ROOF OCULUS & LIVING TREE!
    // =========================================================================
    const loggia = this.layerGroups.loggia;

    // TRUE Extruded Concrete Roof Slab over the West Hanging-Garden Loggia (X ∈ [-6.0, 0.0], Z ∈ [-5.2, +5.2])
    // WITH A REAL CIRCULAR OCULUS HOLE (radius = 1.90 m centered at X = -3.0, Z = +0.5)!
    const loggiaShape = new THREE.Shape();
    // Shape XY maps to world (X, -Z) after rotateX(-PI/2)
    loggiaShape.moveTo(-6.0, -5.2);
    loggiaShape.lineTo(0.0, -5.2);
    loggiaShape.lineTo(0.0, 5.2);
    loggiaShape.lineTo(-6.0, 5.2);
    loggiaShape.closePath();

    const oculusHole = new THREE.Path();
    // World Z = +0.5 -> shape Y = -0.5
    oculusHole.absarc(-3.0, -0.5, 1.92, 0, Math.PI * 2, true);
    loggiaShape.holes.push(oculusHole);

    const oculusGeo = new THREE.ExtrudeGeometry(loggiaShape, { depth: 0.36, bevelEnabled: false, curveSegments: 40 });
    oculusGeo.rotateX(-Math.PI / 2);
    const oculusSlab = new THREE.Mesh(oculusGeo, whiteStuccoMat);
    oculusSlab.position.y = ROOF_Y - 0.04;
    oculusSlab.castShadow = true;
    oculusSlab.receiveShadow = true;
    loggia.add(oculusSlab);

    // Hanging-garden tiled floor + raised circular soil ring + MATURE PARISIAN TREE SHOOTING THROUGH THE OCULUS!!
    addBox(loggia, 5.7, 0.06, 10.0, -2.95, FY + 0.14, 0, tileFloorMat, false, true);
    const planterRim = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.38, 24), whiteStuccoMat);
    planterRim.position.set(-3.0, FY + 0.32, 0.5);
    loggia.add(planterRim);
    // The legendary preserved Parisian site tree piercing cleanly straight up through the 1.92 m circular oculus!
    const oculusTree = createCaldwellHoneyLocust(-3.0, 0.5, 12.6, 777);
    loggia.add(oculusTree);

    // Open-air loggia front low parapet wall & slim horizontal steel rail (matching 1925 photo!)
    addBox(loggia, 6.0, 0.88, 0.24, -3.0, FY + 0.44, 5.08, whiteStuccoMat);
    addBox(loggia, 6.0, 0.045, 0.045, -3.0, FY + 1.24, 5.08, blackSteelMat);
    addBox(loggia, 0.045, 0.42, 0.045, -3.0, FY + 1.04, 5.08, blackSteelMat);

    // Minimalist outdoor patio table & two bentwood chairs enjoying the hanging garden
    const pTab = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.05, 20), whiteStuccoMat);
    pTab.position.set(-1.6, FY + 0.84, 3.0);
    pTab.castShadow = true;
    loggia.add(pTab);
    const pLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.22, 0.72, 12), blackSteelMat);
    pLeg.position.set(-1.6, FY + 0.48, 3.0);
    loggia.add(pLeg);

    // =========================================================================
    // LAYER 4: GLAZING — ICONIC 5×5 INDUSTRIAL STEEL WINDOW WALL & CURTAINS
    // =========================================================================
    const glaz = this.layerGroups.glazing;
    const winBot = FY + 0.92;
    const winTop = ROOF_Y - 0.04;
    const winH = winTop - winBot; // 5.00 m tall double-height industrial glazing!
    const winMidY = (winBot + winTop) / 2;

    // 1) Front South Double-Height Steel-Sash Curtain Wall (X ∈ [0.0, +6.0], Z = +5.04 m)
    addBox(glaz, 5.9, winH, 0.05, 3.0, winMidY, 5.04, glassMat, false, false);
    // Outer heavy black steel frame + 5 vertical bays × 5 horizontal industrial panes!
    addBox(glaz, 6.04, 0.12, 0.14, 3.0, winBot, 5.04, blackSteelMat);
    addBox(glaz, 6.04, 0.12, 0.14, 3.0, winTop, 5.04, blackSteelMat);
    for (let i = 0; i <= 5; i++) {
      const wx = 0.04 + (i / 5) * 5.92;
      addBox(glaz, i === 0 || i === 5 ? 0.11 : 0.055, winH, 0.12, wx, winMidY, 5.04, blackSteelMat);
    }
    for (let j = 1; j < 5; j++) {
      const wy = winBot + (j / 5) * winH;
      addBox(glaz, 5.96, j === 2 ? 0.09 : 0.045, 0.10, 3.0, wy, 5.04, blackSteelMat);
    }
    // Sheer white pleated Purist curtains tucked across the lower 2 bays (signature detail from 1925 photo!)
    addBox(glaz, 5.76, winH * 0.39, 0.06, 3.0, winBot + winH * 0.195, 4.86, curtainMat, false, false);

    // 2) Full-Height Interior Glass Partition separating East Living Salon from West Hanging Garden (X = 0.0)
    addBox(glaz, 0.05, ROOF_Y - FY - 0.12, 10.0, 0.0, (FY + ROOF_Y) / 2, 0, glassMat, false, false);
    for (let z = -5.0; z <= 5.0; z += 1.66) {
      addBox(glaz, 0.09, ROOF_Y - FY, 0.07, 0.0, (FY + ROOF_Y) / 2, z, blackSteelMat);
    }
    for (const ty of [FY + 1.8, FY + 3.4, FY + 4.8]) {
      addBox(glaz, 0.09, 0.06, 10.1, 0.0, ty, 0, blackSteelMat);
    }
    // East elevation horizontal upper strip window
    addBox(glaz, 0.05, 1.8, 6.0, 6.06, FY + 3.7, 0, glassMat, false, false);

    // =========================================================================
    // LAYER 5: INTERIOR — CURVED MEZZANINE, «CASIERS STANDARD» & PURIST SALON
    // =========================================================================
    const interior = this.layerGroups.interior;
    // Smooth travertine/tile salon floor
    addBox(interior, 5.85, 0.06, 10.0, 3.02, FY + 0.14, 0, tileFloorMat, false, true);

    // 1) Curved Purist Mezzanine Balcony hovering over the rear half of the living room (Y = FY + 2.95 m!)
    const mezY = FY + 2.95;
    addBox(interior, 5.85, 0.22, 4.6, 3.02, mezY, -2.7, whiteStuccoMat, true, true);
    // Iconic swooping curved white balcony parapet overlooking the double-height living room
    const mezRail = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 1.02, 28, 1, true, -0.65, 1.3), whiteStuccoMat);
    mezRail.position.set(3.0, mezY + 0.56, -2.9);
    mezRail.castShadow = true;
    interior.add(mezRail);
    addBox(interior, 5.8, 0.05, 0.05, 3.0, mezY + 1.08, -0.42, blackSteelMat);

    // 2) Modular «Casiers Standard» Built-In Industrial Storage Units dividing dining & entry!
    addBox(interior, 2.8, 2.25, 0.58, 4.4, FY + 1.28, -0.4, whiteStuccoMat);
    addBox(interior, 2.68, 2.05, 0.06, 4.4, FY + 1.28, -0.09, oakMat);
    addBox(interior, 0.04, 2.15, 0.62, 3.7, FY + 1.28, -0.4, blackSteelMat);
    addBox(interior, 0.04, 2.15, 0.62, 5.1, FY + 1.28, -0.4, blackSteelMat);

    // 3) Purist Salon Furniture: tubular steel dining table, Thonet chairs, rug & Purist still-life canvas!
    addBox(interior, 2.1, 0.06, 1.05, 2.4, FY + 0.88, 2.2, whiteStuccoMat);
    for (const [lx, lz] of [[1.45, 1.75], [3.35, 1.75], [1.45, 2.65], [3.35, 2.65]]) {
      addBox(interior, 0.04, 0.72, 0.04, lx, FY + 0.50, lz, blackSteelMat);
    }
    // 4 Minimalist dark Thonet-style chairs around the Purist table
    for (const [cx, cz] of [[1.9, 1.3], [2.9, 1.3], [1.9, 3.1], [2.9, 3.1]]) {
      addBox(interior, 0.44, 0.44, 0.44, cx, FY + 0.36, cz, blackSteelMat);
      addBox(interior, 0.44, 0.84, 0.05, cx, FY + 0.56, cz + (cz > 2 ? 0.2 : -0.2), blackSteelMat);
    }
    // Framed Le Corbusier / Ozenfant Purist Canvas hung prominently on the East interior wall!
    const canvasMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), puristArtMat);
    canvasMesh.rotation.y = -Math.PI / 2;
    canvasMesh.position.set(5.86, FY + 2.35, 2.2);
    interior.add(canvasMesh);

    // Warm diffused architectural uplighting inside the double-height salon
    const salonLight = new THREE.PointLight('#ffdf9e', 7.5, 18, 1.8);
    salonLight.position.set(3.0, FY + 4.4, 1.4);
    interior.add(salonLight);
    this.interiorLights.push(salonLight);
    addBox(interior, 0.65, 0.14, 0.65, 3.0, ROOF_Y - 0.12, 1.8, this.lampGlowMat, false, false);

    // =========================================================================
    // LAYER 6: ROTUNDA — CURVED DIORAMA ANNEX & PLAN VOISIN SCALE RELIEF!
    // =========================================================================
    const rot = this.layerGroups.rotunda;
    const rx = -10.4, rz = -1.6, rRad = 4.2, rH = 5.55;

    // White glazed connector bridge linking the West loggia cleanly into the curved Diorama Rotunda!
    addBox(rot, 2.8, 3.6, 3.0, -6.9, FY + 1.8, -1.2, whiteStuccoMat);

    // Iconic Curved Cylindrical Stucco Diorama Rotunda (matching left side of 1925 photo!)
    const rotDrum = new THREE.Mesh(new THREE.CylinderGeometry(rRad, rRad, rH, 44), rotundaStuccoMat);
    rotDrum.position.set(rx, FY + rH / 2 - 0.12, rz);
    rotDrum.castShadow = true;
    rotDrum.receiveShadow = true;
    rot.add(rotDrum);
    // Horizontal expansion bands & crisp roof coping ring on the curved drum (visible in archival photo!)
    for (const bandY of [FY + 1.6, FY + 3.4, FY + rH - 0.2]) {
      const band = new THREE.Mesh(new THREE.CylinderGeometry(rRad + 0.05, rRad + 0.05, 0.08, 44), blackSteelMat);
      band.position.set(rx, bandY, rz);
      rot.add(band);
    }
    // Clerestory lantern ring illuminating the Plan Voisin diorama inside
    const lantern = new THREE.Mesh(new THREE.CylinderGeometry(rRad * 0.65, rRad * 0.65, 0.65, 32), glassMat);
    lantern.position.set(rx, FY + rH + 0.22, rz);
    rot.add(lantern);
    const lCap = new THREE.Mesh(new THREE.CylinderGeometry(rRad * 0.68, rRad * 0.68, 0.18, 32), whiteStuccoMat);
    lCap.position.set(rx, FY + rH + 0.62, rz);
    rot.add(lCap);

    // Exterior Exhibition Scale Relief Model of Le Corbusier’s Plan Voisin (1925) displayed on an outdoor plinth beside the rotunda!
    const pvX = -9.6, pvZ = 4.6;
    addBox(rot, 3.2, 0.85, 2.4, pvX, FY + 0.28, pvZ, whiteStuccoMat);
    addBox(rot, 3.0, 0.08, 2.2, pvX, FY + 0.74, pvZ, lawnMat);
    // 6 Iconic Cruciform Glass Skyscrapers of the Plan Voisin in miniature architectural scale!
    for (const px of [-0.9, 0, 0.9]) {
      for (const pz of [-0.55, 0.55]) {
        addBox(rot, 0.34, 0.72, 0.10, pvX + px, FY + 1.12, pvZ + pz, whiteStuccoMat);
        addBox(rot, 0.10, 0.72, 0.34, pvX + px, FY + 1.12, pvZ + pz, whiteStuccoMat);
      }
    }

    // =========================================================================
    // LAYER 7: SIGNAGE — PURIST POLYCHROMY & «L’ESPRIT NOUVEAU» LETTERING
    // =========================================================================
    const sig = this.layerGroups.signage;
    // Authentic Le Corbusier architectural polychromy inside the hanging-garden loggia:
    // Burnt sienna earth accent wall at rear of loggia + slate blue-grey side reveal!
    addBox(sig, 5.7, ROOF_Y - FY - 0.14, 0.08, -2.95, (FY + ROOF_Y) / 2, -4.88, siennaMat);
    addBox(sig, 0.08, ROOF_Y - FY - 0.14, 4.1, -5.68, (FY + ROOF_Y) / 2, 3.1, slateBlueMat);
    // Crisp «L’ESPRIT NOUVEAU · 1925» architectural fascia placard over the rear loggia lintel!
    const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.68), signMat);
    signMesh.position.set(-2.95, FY + 3.05, -4.80);
    sig.add(signMesh);

    // Separate pavilion layers from the 140 m Grand Palais garden so SectionBox wraps ONLY the Esprit Nouveau!
    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'esprit-nouveau-pavilion';
    for (const [key, g] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(g);
      else buildingGroup.add(g);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    // Human scale figure standing on the Parisian garden walkway observing the oculus tree
    this.scaleFigure = createHumanScaleFigure(-1.2, 0.0, 8.8);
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

  /** Purist Tectonic Exploded View: concrete shell → salon équipement → rotunda → glazing → oculus loggia roof → polychromy! */
  setExploded(v: number) {
    this.layerGroups.cell.position.set(0, 0, 0);
    this.layerGroups.interior.position.set(v * 2.2, v * 1.4, 0);
    this.layerGroups.glazing.position.set(0, v * 1.6, v * 3.8);
    this.layerGroups.loggia.position.set(0, v * 4.4, 0);
    this.layerGroups.rotunda.position.set(-v * 4.5, v * 1.2, 0);
    this.layerGroups.signage.position.set(0, v * 2.8, -v * 2.2);
  }

  setScaleVisible(v: boolean) {
    this.scaleFigure.visible = v;
  }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      this.camera.position.set(-3.0, 1.82, 8.6);
      this.controls.target.set(0.5, 2.6, -1.2);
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
      target: new THREE.Vector3(...(target ?? [-1.2, 3.2, -0.4])),
    };
  }

  setSunAngle(hourNorm: number) {
    this.env.setSunAngle(hourNorm);
    const dusk = Math.max(0, 1 - Math.sin(Math.max(0.05, Math.min(0.95, hourNorm)) * Math.PI) * 1.15);
    this.lampGlowMat.emissiveIntensity = 1.2 + dusk * 2.2;
    for (const pl of this.interiorLights) {
      pl.intensity = 6.5 + dusk * 14.0;
    }
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(-15.5, 4.4, 18.2),
      target: new THREE.Vector3(-1.2, 3.2, -0.4),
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
      const k = 1 - Math.exp(-5.2 * dt);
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
          .addScaledVector(dir, fwd * 5.2 * dt)
          .addScaledVector(right, strafe * 5.2 * dt);
        this.camera.position.add(move);
        this.controls.target.add(move);
        this.camera.position.y = 1.82;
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
