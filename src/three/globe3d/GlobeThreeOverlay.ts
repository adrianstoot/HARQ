import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type * as maplibregl from 'maplibre-gl';

export type GlobeUnitKind =
  | 'caravel'
  | 'trireme'
  | 'galleon'
  | 'dhow'
  | 'caravan'
  | 'legion'
  | 'tercio'
  | 'cavalry'
  | 'hoplite'
  | 'line-infantry'
  | 'siege';

export type MonumentMiniKind =
  | 'pantheon'
  | 'colosseum'
  | 'parthenon'
  | 'hagia'
  | 'sainte-chapelle'
  | 'pyramid'
  | 'minaret'
  | 'teocalli'
  | 'citadel'
  | 'dome';

export interface OverlayArcInput {
  id: string;
  coords: [number, number][];
  /** 0..1 traveled ratio for glowing core vs faint planned arc. */
  progress?: number;
  color?: string;
  heightScale?: number;
  isMaritime?: boolean;
}

export interface OverlayUnitInput {
  id: string;
  kind: GlobeUnitKind;
  lng: number;
  lat: number;
  headingDeg?: number;
  scale?: number;
  accent?: string;
}

export interface OverlayBattleInput {
  id: string;
  lng: number;
  lat: number;
  kind: 'land' | 'naval' | 'siege';
  color?: string;
}

export interface OverlayMonumentInput {
  id: string;
  lng: number;
  lat: number;
  kind: MonumentMiniKind;
  accent?: string;
  scale?: number;
}

const DEG2RAD = Math.PI / 180;

function lngLatToVec3(lng: number, lat: number): THREE.Vector3 {
  const phi = (90 - lat) * DEG2RAD;
  const theta = lng * DEG2RAD;
  return new THREE.Vector3(
    Math.sin(phi) * Math.sin(theta),
    Math.cos(phi),
    Math.sin(phi) * Math.cos(theta),
  );
}

/** Infer recognizable 3D miniature silhouette from work ID / title string (real HARQ catalog items). */
export function inferMonumentKind(idOrTitle: string): MonumentMiniKind | null {
  const s = idOrTitle.toLowerCase();
  if (s.includes('panteon') || s.includes('pantheon')) return 'pantheon';
  if (s.includes('coliseo') || s.includes('colosseum') || s.includes('anfiteatro')) return 'colosseum';
  if (s.includes('partenon') || s.includes('parthenon') || s.includes('propileos') || s.includes('atenea')) return 'parthenon';
  if (s.includes('santa-sofia') || s.includes('hagia') || s.includes('suleymaniye') || s.includes('mezquita-azul')) return 'hagia';
  if (s.includes('sainte-chapelle') || s.includes('notre-dame') || s.includes('chartres') || s.includes('catedral')) return 'sainte-chapelle';
  if (s.includes('giza') || s.includes('keops') || s.includes('kefren') || s.includes('piramide') || s.includes('pyramid')) return 'pyramid';
  if (s.includes('hassan') || s.includes('koutoubia') || s.includes('giralda') || s.includes('kutubiyya') || s.includes('alminar')) return 'minaret';
  if (s.includes('tenochtitl') || s.includes('teotihuac') || s.includes('chichen') || s.includes('tikal') || s.includes('palenque')) return 'teocalli';
  if (s.includes('machu') || s.includes('cusco') || s.includes('cuzco') || s.includes('ollantay')) return 'citadel';
  if (s.includes('santa-constanza') || s.includes('san-pedro') || s.includes('brunelleschi') || s.includes('duomo') || s.includes('taj')) return 'dome';
  return null;
}

// ──────────────────── Procedural 3D Low-Poly PBR Strategy Models ────────────────────

function buildCaravel3D(): THREE.Group {
  const g = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x9b6238, roughness: 0.56, metalness: 0.08 });
  const deckMat = new THREE.MeshStandardMaterial({ color: 0xc28f5c, roughness: 0.62 });
  const sailMat = new THREE.MeshStandardMaterial({ color: 0xfff8e8, emissive: 0x3b2d18, emissiveIntensity: 0.25, roughness: 0.55, side: THREE.DoubleSide });
  const bronzeMat = new THREE.MeshStandardMaterial({ color: 0xebb96c, metalness: 0.52, roughness: 0.28 });
  const crossMat = new THREE.MeshStandardMaterial({ color: 0xd03838, emissive: 0x450b0b, emissiveIntensity: 0.3, roughness: 0.45, side: THREE.DoubleSide });

  // Sculpted tapered hull (forward = +Y in tangent north/heading basis before roll!)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(0, 1.35);
  hullShape.quadraticCurveTo(0.55, 0.75, 0.48, -0.5);
  hullShape.lineTo(0.32, -1.15);
  hullShape.lineTo(-0.32, -1.15);
  hullShape.lineTo(-0.48, -0.5);
  hullShape.quadraticCurveTo(-0.55, 0.75, 0, 1.35);
  const hull = new THREE.Mesh(
    new THREE.ExtrudeGeometry(hullShape, { depth: 0.56, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.05, bevelSegments: 2 }),
    hullMat,
  );
  hull.position.z = 0.04;
  g.add(hull);

  // Raised sterncastle & brass lantern
  const stern = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.65, 0.48), deckMat);
  stern.position.set(0, -0.82, 0.72);
  const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffd27a, emissive: 0xffaa3b, emissiveIntensity: 1.4 }));
  lantern.position.set(0, -1.14, 0.96);
  g.add(stern, lantern);

  // Bowsprit pointing forward (+Y)
  const bowsprit = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.95, 6), deckMat);
  bowsprit.position.set(0, 1.42, 0.72);
  bowsprit.rotation.x = -0.35;
  g.add(bowsprit);

  // Main mast + billowing curved square sail + red cross emblem
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 2.05, 6), deckMat);
  mast.rotation.x = Math.PI / 2;
  mast.position.set(0, 0.1, 1.42);
  const sail = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 1.05, 6, 4), sailMat);
  const posAttr = sail.geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < posAttr.count; i++) {
    const u = posAttr.getX(i) / 0.59;
    const v = posAttr.getY(i) / 0.525;
    posAttr.setZ(i, (1 - v * v * 0.45) * (1 - u * u * 0.25) * 0.28);
  }
  sail.geometry.computeVertexNormals();
  sail.rotation.x = Math.PI / 2;
  sail.position.set(0, 0.24, 1.56);
  sail.name = 'sail';
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.05, 0.58), crossMat);
  crossV.position.set(0, 0.5, 1.58);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.11), crossMat);
  crossH.position.set(0, 0.5, 1.58);
  g.add(mast, sail, crossV, crossH);

  // Fore mast + lateen mizzen sail
  const foreMast = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 1.38, 6), deckMat);
  foreMast.rotation.x = Math.PI / 2;
  foreMast.position.set(0, 0.78, 1.15);
  const foreSail = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.62, 4, 3), sailMat);
  foreSail.rotation.x = Math.PI / 2;
  foreSail.position.set(0, 0.88, 1.25);
  const pennant = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.56, 4), crossMat);
  pennant.rotation.x = -Math.PI / 2;
  pennant.position.set(0, -0.18, 2.48);
  const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), bronzeMat);
  finial.position.set(0, 0.1, 2.5);
  g.add(foreMast, foreSail, pennant, finial);

  return g;
}

function buildTrireme3D(): THREE.Group {
  const g = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x6b3e24, roughness: 0.7 });
  const bronzeMat = new THREE.MeshStandardMaterial({ color: 0xd09b52, metalness: 0.86, roughness: 0.28 });
  const sailMat = new THREE.MeshStandardMaterial({ color: 0xede0c4, roughness: 0.7, side: THREE.DoubleSide });
  const redMat = new THREE.MeshStandardMaterial({ color: 0x8e2424, roughness: 0.55 });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(0.56, 2.25, 0.34), hullMat);
  hull.position.z = 0.2;
  const ram = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.78, 6), bronzeMat);
  ram.position.set(0, 1.44, 0.16);
  const deckStrip = new THREE.Mesh(new THREE.BoxGeometry(0.46, 2.0, 0.08), redMat);
  deckStrip.position.z = 0.39;
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 1.55, 6), hullMat);
  mast.rotation.x = Math.PI / 2;
  mast.position.set(0, 0.08, 1.05);
  const sail = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 0.86), sailMat);
  sail.rotation.x = Math.PI / 2;
  sail.position.set(0, 0.18, 1.15);
  sail.name = 'sail';
  // Dual bronze oar banks (animated rowing)
  const oarsL = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.4, 0.045), bronzeMat);
  oarsL.position.set(-0.48, 0, 0.16);
  oarsL.name = 'oarsL';
  const oarsR = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.4, 0.045), bronzeMat);
  oarsR.position.set(0.48, 0, 0.16);
  oarsR.name = 'oarsR';
  g.add(hull, ram, deckStrip, mast, sail, oarsL, oarsR);
  return g;
}

function buildGalleon3D(accentHex = '#c89b4b'): THREE.Group {
  const g = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x5c341d, roughness: 0.56, metalness: 0.1 });
  const trimMat = new THREE.MeshStandardMaterial({ color: accentHex, metalness: 0.72, roughness: 0.28 });
  const sailMat = new THREE.MeshStandardMaterial({ color: 0xfff8e6, emissive: 0x3a2b16, emissiveIntensity: 0.24, roughness: 0.52, side: THREE.DoubleSide });
  const crossMat = new THREE.MeshStandardMaterial({ color: 0xb82424, emissive: 0x420a0a, emissiveIntensity: 0.28, roughness: 0.45 });

  // Heavy double-deck galleon hull + high ornate sterncastle
  const hullShape = new THREE.Shape();
  hullShape.moveTo(0, 1.55);
  hullShape.quadraticCurveTo(0.64, 0.85, 0.56, -0.55);
  hullShape.lineTo(0.4, -1.32);
  hullShape.lineTo(-0.4, -1.32);
  hullShape.lineTo(-0.56, -0.55);
  hullShape.quadraticCurveTo(-0.64, 0.85, 0, 1.55);
  const hull = new THREE.Mesh(
    new THREE.ExtrudeGeometry(hullShape, { depth: 0.68, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.05, bevelSegments: 2 }),
    hullMat,
  );
  hull.position.z = 0.04;
  const gunStripe = new THREE.Mesh(new THREE.BoxGeometry(1.14, 1.45, 0.1), trimMat);
  gunStripe.position.set(0, 0.05, 0.44);
  const stern = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.72, 0.66), hullMat);
  stern.position.set(0, -0.94, 0.92);
  const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffd578, emissive: 0xffaa38, emissiveIntensity: 1.5 }));
  lantern.position.set(0, -1.32, 1.32);
  g.add(hull, gunStripe, stern, lantern);

  // 3 masts + billowing tiered sails
  const sails = new THREE.Group();
  sails.name = 'sail';
  for (const [yOff, h, w] of [[0.78, 1.65, 0.86], [0.02, 2.32, 1.24], [-0.74, 1.55, 0.72]]) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.052, h, 6), trimMat);
    mast.rotation.x = Math.PI / 2;
    mast.position.set(0, yOff, 0.5 + h * 0.5);
    const mainS = new THREE.Mesh(new THREE.PlaneGeometry(w, h * 0.48, 5, 3), sailMat);
    mainS.rotation.x = Math.PI / 2;
    mainS.position.set(0, yOff + 0.14, 0.65 + h * 0.48);
    sails.add(mainS);
    g.add(mast);
  }
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.64), crossMat);
  crossV.position.set(0, 0.24, 1.76);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.05, 0.12), crossMat);
  crossH.position.set(0, 0.24, 1.76);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.24), crossMat);
  flag.rotation.x = Math.PI / 2;
  flag.position.set(0, -0.22, 2.74);
  g.add(sails, crossV, crossH, flag);
  return g;
}

function buildDhow3D(accentHex = '#d9b468'): THREE.Group {
  const g = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x7c4a26, roughness: 0.62 });
  const trimMat = new THREE.MeshStandardMaterial({ color: accentHex, metalness: 0.65, roughness: 0.3 });
  const sailMat = new THREE.MeshStandardMaterial({ color: 0xfbf0d8, emissive: 0x36240f, emissiveIntensity: 0.2, roughness: 0.56, side: THREE.DoubleSide });
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x1b6e4b, roughness: 0.5, side: THREE.DoubleSide });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(0.58, 2.2, 0.38), hullMat);
  hull.position.z = 0.22;
  const prow = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.92, 5), trimMat);
  prow.position.set(0, 1.48, 0.44);
  prow.rotation.x = -0.32;
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 1.85, 6), hullMat);
  mast.rotation.x = Math.PI / 2;
  mast.position.set(0, 0.18, 1.12);

  // Sweeping triangular lateen sail
  const tri = new THREE.Shape();
  tri.moveTo(0, 0);
  tri.lineTo(1.55, 0.24);
  tri.lineTo(0.24, 1.38);
  tri.closePath();
  const lateen = new THREE.Mesh(new THREE.ShapeGeometry(tri), sailMat);
  lateen.rotation.x = Math.PI / 2;
  lateen.rotation.y = Math.PI / 2;
  lateen.position.set(0.08, -0.58, 0.58);
  lateen.name = 'sail';
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.22), greenMat);
  banner.rotation.x = Math.PI / 2;
  banner.position.set(0, -0.82, 1.1);
  g.add(hull, prow, mast, lateen, banner);
  return g;
}

function buildCaravan3D(): THREE.Group {
  const g = new THREE.Group();
  const camelMat = new THREE.MeshStandardMaterial({ color: 0xba9668, roughness: 0.86 });
  const clothMat = new THREE.MeshStandardMaterial({ color: 0x9b302d, roughness: 0.65 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd9b05a, metalness: 0.8, roughness: 0.3 });

  for (const offset of [-0.65, 0, 0.65]) {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.48, 0.34), camelMat);
    body.position.set(0, offset, 0.38);
    const hump = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), clothMat);
    hump.position.set(0, offset, 0.62);
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.18), goldMat);
    pack.position.set(0, offset, 0.48);
    g.add(body, hump, pack);
  }
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.15, 6), goldMat);
  pole.rotation.x = Math.PI / 2;
  pole.position.set(0.18, 0.65, 0.92);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.24), clothMat);
  flag.rotation.x = Math.PI / 2;
  flag.position.set(0.18, 0.44, 1.32);
  g.add(pole, flag);
  return g;
}

/** Age-of-Empires style 3D Roman Legionary Squad: 4 armored soldiers, scuta shields, pila spears & Aquila */
function buildLegionStandard3D(accentHex = '#e0b768'): THREE.Group {
  const g = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({ color: accentHex, metalness: 0.84, roughness: 0.24 });
  const armorMat = new THREE.MeshStandardMaterial({ color: 0xbac2ce, metalness: 0.78, roughness: 0.32 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xa41f24, emissive: 0x350809, emissiveIntensity: 0.24, roughness: 0.5, side: THREE.DoubleSide });
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x342c24, roughness: 0.78 });

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.02, 0.14, 18), baseMat);
  plinth.rotation.x = Math.PI / 2;
  plinth.position.z = 0.07;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.045, 6, 20), goldMat);
  ring.position.z = 0.12;
  g.add(plinth, ring);

  // 4 armored Roman legionaries in 2x2 phalanx
  const slots: [number, number][] = [[-0.38, 0.3], [0.38, 0.3], [-0.38, -0.34], [0.38, -0.34]];
  slots.forEach(([sx, sy], idx) => {
    const soldier = new THREE.Group();
    soldier.name = `soldier_${idx}`;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.56, 8), armorMat);
    body.rotation.x = Math.PI / 2;
    body.position.z = 0.42;
    const tunic = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.22, 8), redMat);
    tunic.rotation.x = Math.PI / 2;
    tunic.position.z = 0.22;
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), goldMat);
    helm.position.z = 0.78;
    const crest = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.12), redMat);
    crest.position.z = 0.92;
    // Curved Roman Scutum shield with gold boss
    const scutum = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 0.52), redMat);
    scutum.position.set(0, 0.18, 0.44);
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), goldMat);
    boss.position.set(0, 0.22, 0.44);
    // Pilum spear pointing forward/up
    const spear = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 1.24, 5), goldMat);
    spear.rotation.x = Math.PI / 2 - 0.34;
    spear.position.set(0.14, 0.14, 0.76);
    soldier.add(body, tunic, helm, crest, scutum, boss, spear);
    soldier.position.set(sx, sy, 0);
    g.add(soldier);
  });

  // Tall Imperial Aquila Eagle Standard in the center
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.045, 2.05, 8), goldMat);
  pole.rotation.x = Math.PI / 2;
  pole.position.set(0, 0, 1.12);
  const vexillum = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.48), redMat);
  vexillum.rotation.x = Math.PI / 2;
  vexillum.position.set(0, -0.05, 1.62);
  vexillum.name = 'banner';
  const eagle = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), goldMat);
  eagle.position.set(0, 0, 2.2);
  eagle.scale.set(1.5, 0.7, 0.85);
  g.add(pole, vexillum, eagle);
  return g;
}

/** Spanish Tercio Pike-and-Shot formation: Steel Morions, 14-ft Pikes & Cross of Burgundy Banner */
function buildTercio3D(accentHex = '#e4c274'): THREE.Group {
  const g = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.82, roughness: 0.26 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b4222, roughness: 0.7 });
  const clothMat = new THREE.MeshStandardMaterial({ color: 0xfff7e6, roughness: 0.56, side: THREE.DoubleSide });
  const crossMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, emissive: 0x380808, emissiveIntensity: 0.28, roughness: 0.45 });
  const goldMat = new THREE.MeshStandardMaterial({ color: accentHex, metalness: 0.76, roughness: 0.28 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, 0.14, 16), new THREE.MeshStandardMaterial({ color: 0x262220, roughness: 0.8 }));
  base.rotation.x = Math.PI / 2;
  base.position.z = 0.07;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.94, 0.045, 6, 18), goldMat);
  ring.position.z = 0.12;
  g.add(base, ring);

  const slots: [number, number][] = [[-0.36, 0.28], [0.36, 0.28], [-0.36, -0.32], [0.36, -0.32]];
  slots.forEach(([sx, sy], idx) => {
    const u = new THREE.Group();
    u.name = `soldier_${idx}`;
    const cuirass = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.56, 8), steelMat);
    cuirass.rotation.x = Math.PI / 2;
    cuirass.position.z = 0.42;
    const morion = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), steelMat);
    morion.position.z = 0.78;
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 8), steelMat);
    brim.rotation.x = Math.PI / 2;
    brim.position.z = 0.74;
    const pike = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 1.75, 5), woodMat);
    pike.rotation.x = Math.PI / 2 - 0.52;
    pike.position.set(0.12, 0.44, 0.92);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.2, 4), steelMat);
    tip.rotation.x = -0.52;
    tip.position.set(0.12, 0.86, 1.66);
    u.add(cuirass, morion, brim, pike, tip);
    u.position.set(sx, sy, 0);
    g.add(u);
  });

  // Cross of Burgundy Standard
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 2.05, 6), goldMat);
  pole.rotation.x = Math.PI / 2;
  pole.position.set(0, -0.04, 1.08);
  const banner = new THREE.Group();
  banner.name = 'banner';
  banner.position.set(0, -0.06, 1.64);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.56), clothMat);
  flag.rotation.x = Math.PI / 2;
  const diagA = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.05, 0.09), crossMat);
  diagA.rotation.y = 0.58;
  const diagB = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.05, 0.09), crossMat);
  diagB.rotation.y = -0.58;
  banner.add(flag, diagA, diagB);
  g.add(pole, banner);
  return g;
}

/** Mounted Cavalry Formation (Morocco / Andalusian / Ottoman / Imperial Dragoons) */
function buildCavalry3D(accentHex = '#e6c16c'): THREE.Group {
  const g = new THREE.Group();
  const horseMat = new THREE.MeshStandardMaterial({ color: 0x694228, roughness: 0.72 });
  const whiteHorse = new THREE.MeshStandardMaterial({ color: 0xe6dccb, roughness: 0.65 });
  const robeMat = new THREE.MeshStandardMaterial({ color: 0x1e6b4e, emissive: 0x092418, emissiveIntensity: 0.2, roughness: 0.55 });
  const goldMat = new THREE.MeshStandardMaterial({ color: accentHex, metalness: 0.78, roughness: 0.26 });
  const crimsonMat = new THREE.MeshStandardMaterial({ color: 0xb0262c, roughness: 0.5, side: THREE.DoubleSide });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.14, 16), new THREE.MeshStandardMaterial({ color: 0x2c231c, roughness: 0.8 }));
  base.rotation.x = Math.PI / 2;
  base.position.z = 0.07;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.045, 6, 18), goldMat);
  ring.position.z = 0.12;
  g.add(base, ring);

  [[-0.34, 0.12, whiteHorse], [0.34, -0.14, horseMat]].forEach(([hx, hy, hMat], idx) => {
    const rider = new THREE.Group();
    rider.name = `soldier_${idx}`;
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.76, 0.34), hMat as THREE.Material);
    body.position.set(0, 0, 0.44);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.36), hMat as THREE.Material);
    neck.position.set(0, 0.36, 0.68);
    neck.rotation.x = -0.35;
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.46, 7), robeMat);
    torso.rotation.x = Math.PI / 2;
    torso.position.set(0, -0.02, 0.82);
    const turban = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), goldMat);
    turban.position.set(0, -0.02, 1.12);
    const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.05, 12), goldMat);
    shield.rotation.z = Math.PI / 2;
    shield.position.set(-0.2, 0.06, 0.82);
    const lance = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 1.68, 5), goldMat);
    lance.rotation.x = Math.PI / 2 - 0.38;
    lance.position.set(0.2, 0.26, 1.08);
    rider.add(body, neck, torso, turban, shield, lance);
    rider.position.set(hx as number, hy as number, 0);
    g.add(rider);
  });

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 2.0, 6), goldMat);
  pole.rotation.x = Math.PI / 2;
  pole.position.set(0, -0.25, 1.1);
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.46), crimsonMat);
  banner.rotation.x = Math.PI / 2;
  banner.position.set(0, -0.27, 1.66);
  banner.name = 'banner';
  const crescent = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.035, 6, 12, Math.PI * 1.45), goldMat);
  crescent.position.set(0, -0.25, 2.15);
  g.add(pole, banner, crescent);
  return g;
}

/** Classical Greek Hoplite Phalanx: Round Bronze Aspis Shields, Corinthian Crests & Dory Spears */
function buildHoplite3D(accentHex = '#e6c274'): THREE.Group {
  const g = new THREE.Group();
  const bronzeMat = new THREE.MeshStandardMaterial({ color: accentHex, metalness: 0.85, roughness: 0.24 });
  const blueMat = new THREE.MeshStandardMaterial({ color: 0x20528c, emissive: 0x0b1f3a, emissiveIntensity: 0.25, roughness: 0.5, side: THREE.DoubleSide });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x3b352c, roughness: 0.8 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.02, 0.14, 18), stoneMat);
  base.rotation.x = Math.PI / 2;
  base.position.z = 0.07;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.045, 6, 18), bronzeMat);
  ring.position.z = 0.12;
  g.add(base, ring);

  const slots: [number, number][] = [[-0.38, 0.26], [0.38, 0.26], [-0.38, -0.32], [0.38, -0.32]];
  slots.forEach(([sx, sy], idx) => {
    const u = new THREE.Group();
    u.name = `soldier_${idx}`;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.56, 8), bronzeMat);
    body.rotation.x = Math.PI / 2;
    body.position.z = 0.42;
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), bronzeMat);
    helm.position.z = 0.78;
    const plume = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 0.15), blueMat);
    plume.position.z = 0.94;
    // Iconic round bronze Hoplon / Aspis shield
    const aspis = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 14), bronzeMat);
    aspis.position.set(0, 0.22, 0.46);
    const spear = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 1.56, 5), bronzeMat);
    spear.rotation.x = Math.PI / 2 - 0.45;
    spear.position.set(0.14, 0.34, 0.86);
    u.add(body, helm, plume, aspis, spear);
    u.position.set(sx, sy, 0);
    g.add(u);
  });
  return g;
}

/** Early-Modern Imperial Line Infantry + Wheeled Bronze Field Cannon (France / Britain) */
function buildLineInfantry3D(accentHex = '#e4c274'): THREE.Group {
  const g = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: 0x1d3b72, emissive: 0x0b1630, emissiveIntensity: 0.24, roughness: 0.55 });
  const goldMat = new THREE.MeshStandardMaterial({ color: accentHex, metalness: 0.82, roughness: 0.26 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x3a404c, metalness: 0.72, roughness: 0.36 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x734625, roughness: 0.72 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.14, 16), new THREE.MeshStandardMaterial({ color: 0x242830, roughness: 0.8 }));
  base.rotation.x = Math.PI / 2;
  base.position.z = 0.07;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.045, 6, 18), goldMat);
  ring.position.z = 0.12;
  g.add(base, ring);

  // Bronze Field Cannon with twin spoked wheels
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 0.92, 10), goldMat);
  barrel.position.set(0, 0.28, 0.44);
  const wheelL = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 6, 12), woodMat);
  wheelL.rotation.y = Math.PI / 2;
  wheelL.position.set(-0.24, 0.18, 0.32);
  const wheelR = wheelL.clone();
  wheelR.position.x = 0.24;
  g.add(barrel, wheelL, wheelR);

  // 2 Flanking Fusiliers with shakos & bayoneted muskets
  [[-0.46, -0.24], [0.46, -0.24]].forEach(([sx, sy], idx) => {
    const u = new THREE.Group();
    u.name = `soldier_${idx}`;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.56, 8), coatMat);
    body.rotation.x = Math.PI / 2;
    body.position.z = 0.42;
    const shako = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.11, 0.24, 8), ironMat);
    shako.rotation.x = Math.PI / 2;
    shako.position.z = 0.82;
    const musket = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 1.18, 5), ironMat);
    musket.rotation.x = Math.PI / 2 - 0.32;
    musket.position.set(0.14, 0.2, 0.72);
    u.add(body, shako, musket);
    u.position.set(sx, sy, 0);
    g.add(u);
  });
  return g;
}

/** Animated Siege Catapult / Onager on 4 wooden wheels with swinging throwing arm */
function buildSiege3D(accentHex = '#e4c274'): THREE.Group {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x7a4c28, roughness: 0.72 });
  const ironMat = new THREE.MeshStandardMaterial({ color: accentHex, metalness: 0.74, roughness: 0.32 });
  const fireMat = new THREE.MeshStandardMaterial({ color: 0xff8b3d, emissive: 0xff4518, emissiveIntensity: 1.4 });

  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.38, 0.24), woodMat);
  frame.position.z = 0.32;
  for (const [wx, wy] of [[-0.48, 0.42], [0.48, 0.42], [-0.48, -0.42], [0.48, -0.42]]) {
    const w = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.055, 6, 12), woodMat);
    w.rotation.y = Math.PI / 2;
    w.position.set(wx, wy, 0.24);
    g.add(w);
  }
  const beamL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.76), woodMat);
  beamL.position.set(-0.34, 0.25, 0.68);
  const beamR = beamL.clone();
  beamR.position.x = 0.34;
  const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.14, 0.14), ironMat);
  crossBeam.position.set(0, 0.25, 1.04);

  const arm = new THREE.Group();
  arm.name = 'arm';
  arm.position.set(0, -0.1, 0.42);
  const spar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.24, 0.1), woodMat);
  spar.position.set(0, -0.48, 0.34);
  spar.rotation.x = 0.56;
  const stone = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), fireMat);
  stone.position.set(0, -0.96, 0.66);
  arm.add(spar, stone);

  g.add(frame, beamL, beamR, crossBeam, arm);
  return g;
}

function buildMonumentMini3D(kind: MonumentMiniKind, accentHex = '#d5ad64'): THREE.Group {
  const g = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: 0xf2e6cc, emissive: 0x261f14, emissiveIntensity: 0.22, roughness: 0.52, metalness: 0.06 });
  const roof = new THREE.MeshStandardMaterial({ color: accentHex, emissive: accentHex, emissiveIntensity: 0.16, roughness: 0.34, metalness: 0.28 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x7c6f5e, emissive: 0x1a1510, emissiveIntensity: 0.18, roughness: 0.58 });

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.16, 18), dark);
  plinth.rotation.x = Math.PI / 2;
  plinth.position.z = 0.08;
  g.add(plinth);

  if (kind === 'pantheon') {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.74, 18), stone);
    drum.rotation.x = Math.PI / 2; drum.position.z = 0.53;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.68, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), roof);
    dome.rotation.x = Math.PI / 2; dome.position.z = 0.86;
    const portico = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.44, 0.54), stone);
    portico.position.set(0, -0.66, 0.42);
    g.add(drum, dome, portico);
  } else if (kind === 'colosseum') {
    const outer = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.88, 0.66, 20, 1, true), stone);
    outer.rotation.x = Math.PI / 2; outer.scale.set(1, 1, 0.76); outer.position.z = 0.49;
    outer.material = new THREE.MeshStandardMaterial({ color: 0xf2e6cc, emissive: 0x261f14, emissiveIntensity: 0.22, roughness: 0.55, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.16, 6, 20), roof);
    ring.scale.set(1, 0.76, 1); ring.position.z = 0.78;
    g.add(outer, ring);
  } else if (kind === 'parthenon') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.78, 0.2), stone);
    base.position.z = 0.26;
    const cella = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.58, 0.48), stone);
    cella.position.z = 0.6;
    const ped = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.38, 4), roof);
    ped.rotation.z = Math.PI / 2; ped.rotation.y = Math.PI / 4; ped.scale.set(0.5, 1, 0.36); ped.position.z = 1.02;
    g.add(base, cella, ped);
  } else if (kind === 'hagia') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.06, 0.66), stone);
    body.position.z = 0.48;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.54, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), roof);
    dome.rotation.x = Math.PI / 2; dome.position.z = 0.8;
    for (const [mx, my] of [[-0.64, -0.64], [0.64, -0.64], [-0.64, 0.64], [0.64, 0.64]]) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.48, 8), stone);
      m.rotation.x = Math.PI / 2; m.position.set(mx, my, 0.86);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.28, 8), roof);
      cap.rotation.x = Math.PI / 2; cap.position.set(mx, my, 1.72);
      g.add(m, cap);
    }
    g.add(body, dome);
  } else if (kind === 'sainte-chapelle') {
    const nave = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.18, 0.96), stone);
    nave.position.z = 0.64;
    const roofM = new THREE.Mesh(new THREE.ConeGeometry(0.46, 1.24, 4), new THREE.MeshStandardMaterial({ color: 0x2c3648, roughness: 0.45 }));
    roofM.rotation.x = Math.PI / 2; roofM.rotation.z = Math.PI / 4; roofM.scale.set(0.9, 1.4, 0.9); roofM.position.z = 1.24;
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.09, 1.05, 8), roof);
    spire.rotation.x = Math.PI / 2; spire.position.z = 2.02;
    g.add(nave, roofM, spire);
  } else if (kind === 'pyramid') {
    const p1 = new THREE.Mesh(new THREE.ConeGeometry(0.76, 1.12, 4), stone);
    p1.rotation.x = Math.PI / 2; p1.rotation.y = Math.PI / 4; p1.position.set(0, 0.14, 0.72);
    const p2 = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.68, 4), roof);
    p2.rotation.x = Math.PI / 2; p2.rotation.y = Math.PI / 4; p2.position.set(-0.56, -0.34, 0.5);
    g.add(p1, p2);
  } else if (kind === 'minaret') {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 1.48), stone);
    tower.position.z = 0.9;
    const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.4), stone);
    lantern.position.z = 1.84;
    const jamour = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), roof);
    jamour.position.z = 2.18;
    g.add(tower, lantern, jamour);
  } else if (kind === 'teocalli' || kind === 'citadel') {
    for (let i = 0; i < 4; i++) {
      const s = 1.16 - i * 0.22;
      const tier = new THREE.Mesh(new THREE.BoxGeometry(s, s, 0.24), i === 3 ? roof : stone);
      tier.position.z = 0.28 + i * 0.24;
      g.add(tier);
    }
    const temple = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.26), dark);
    temple.position.z = 1.24;
    g.add(temple);
  } else {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.64, 0.52, 14), stone);
    base.rotation.x = Math.PI / 2; base.position.z = 0.42;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.56, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), roof);
    dome.rotation.x = Math.PI / 2; dome.position.z = 0.68;
    g.add(base, dome);
  }
  return g;
}

// ──────────────────── Main Three.js Overlay Controller ────────────────────

export class GlobeThreeOverlay {
  private map: maplibregl.Map;
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private pmrem: THREE.PMREMGenerator;
  private envRT: THREE.WebGLRenderTarget;
  private camera: THREE.OrthographicCamera;
  private arcGroup = new THREE.Group();
  private unitGroup = new THREE.Group();
  private battleGroup = new THREE.Group();
  private monumentGroup = new THREE.Group();
  private unitMeshes = new Map<string, { group: THREE.Group; kind: GlobeUnitKind; data: OverlayUnitInput }>();
  private monumentMeshes = new Map<string, { group: THREE.Group; data: OverlayMonumentInput; birthTime: number }>();
  private battleMeshes = new Map<string, { group: THREE.Group; ringA: THREE.Mesh; ringB: THREE.Mesh; data: OverlayBattleInput; phase: number }>();
  private arcs: OverlayArcInput[] = [];
  private arcCacheKey = '';
  private arcBeads: Array<{ curve: THREE.CatmullRomCurve3; bead: THREE.Mesh; phase: number }> = [];
  private tradeWindsActive = false;
  private tradeWindsPts: THREE.Points | null = null;
  private tradeWindSeeds: Array<{ lng: number; lat: number; speed: number; phase: number }> = [];
  private raf = 0;
  private disposed = false;
  private startMs = performance.now();
  private width = 1;
  private height = 1;
  private resizeObs: ResizeObserver;

  constructor(map: maplibregl.Map) {
    this.map = map;
    const container = map.getContainer();
    if (getComputedStyle(container).position === 'static') {
      container.style.position = 'relative';
    }

    this.canvas = document.createElement('canvas');
    this.canvas.setAttribute('data-harq-globe-3d-overlay', 'true');
    this.canvas.style.cssText =
      'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:4;';
    container.appendChild(this.canvas);

    this.width = Math.max(1, container.clientWidth);
    this.height = Math.max(1, container.clientHeight);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(this.width, this.height, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    this.scene = new THREE.Scene();
    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRT = this.pmrem.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRT.texture;
    roomEnv.dispose();
    this.camera = new THREE.OrthographicCamera(0, this.width, 0, this.height, -2000, 2000);
    this.camera.position.z = 1000;

    // Bright front-angled sun + ambient + hemisphere bounce so every metallic/stone piece gleams!
    const amb = new THREE.AmbientLight(0xfff4df, 0.92);
    const sun = new THREE.DirectionalLight(0xfff3db, 3.2);
    sun.position.set(280, -240, 1200);
    const rim = new THREE.DirectionalLight(0xa8ccf4, 1.35);
    rim.position.set(-260, 260, 600);
    const fill = new THREE.HemisphereLight(0xd4e6fa, 0x6b5842, 1.15);
    this.scene.add(amb, sun, rim, fill, this.arcGroup, this.monumentGroup, this.battleGroup, this.unitGroup);

    this.resizeObs = new ResizeObserver(() => this.resize());
    this.resizeObs.observe(container);
    this.tick();
  }

  private resize() {
    if (this.disposed) return;
    const container = this.map.getContainer();
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    if (w === this.width && h === this.height) return;
    this.width = w;
    this.height = h;
    this.renderer.setSize(w, h, false);
    this.camera.right = w;
    this.camera.bottom = h;
    this.camera.updateProjectionMatrix();
  }

  public setArcs(arcs: OverlayArcInput[]) {
    this.arcs = arcs;
  }

  /** Toggle drifting Atlantic trade-wind GPU particles for Nuevo Mundo maritime voyages. */
  public setTradeWinds(active: boolean) {
    this.tradeWindsActive = active;
    if (active && !this.tradeWindsPts) {
      const count = 90;
      const positions = new Float32Array(count * 3);
      this.tradeWindSeeds = [];
      for (let i = 0; i < count; i++) {
        // Deterministic pseudo-random spread across the Atlantic trade-wind belt (Iberia/Canaries → Caribbean)
        const s1 = Math.sin(i * 12.9898) * 43758.5453;
        const r1 = s1 - Math.floor(s1);
        const s2 = Math.sin(i * 78.233 + 1.4) * 43758.5453;
        const r2 = s2 - Math.floor(s2);
        this.tradeWindSeeds.push({
          lng: -70 + r1 * 62,
          lat: 12 + r2 * 24,
          speed: 0.08 + (i % 5) * 0.025,
          phase: (i * 0.13) % 1,
        });
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.PointsMaterial({
        color: 0xaed4ff,
        size: 3.1,
        transparent: true,
        opacity: 0.44,
        depthWrite: false,
      });
      this.tradeWindsPts = new THREE.Points(geo, mat);
      this.scene.add(this.tradeWindsPts);
    }
    if (this.tradeWindsPts) this.tradeWindsPts.visible = active;
  }

  public setUnits(units: OverlayUnitInput[]) {
    const keep = new Set<string>();
    for (const u of units) {
      keep.add(u.id);
      const existing = this.unitMeshes.get(u.id);
      if (existing && existing.kind === u.kind) {
        existing.data = u;
        continue;
      }
      if (existing) {
        this.unitGroup.remove(existing.group);
        this.disposeSubtree(existing.group);
      }
      const mesh =
        u.kind === 'caravel'
          ? buildCaravel3D()
          : u.kind === 'galleon'
            ? buildGalleon3D(u.accent ?? '#e0b768')
            : u.kind === 'dhow'
              ? buildDhow3D(u.accent ?? '#e0b768')
              : u.kind === 'trireme'
                ? buildTrireme3D()
                : u.kind === 'caravan'
                  ? buildCaravan3D()
                  : u.kind === 'tercio'
                    ? buildTercio3D(u.accent ?? '#e4c274')
                    : u.kind === 'cavalry'
                      ? buildCavalry3D(u.accent ?? '#e6c16c')
                      : u.kind === 'hoplite'
                        ? buildHoplite3D(u.accent ?? '#e6c274')
                        : u.kind === 'line-infantry'
                          ? buildLineInfantry3D(u.accent ?? '#e4c274')
                          : u.kind === 'siege'
                            ? buildSiege3D(u.accent ?? '#e4c274')
                            : buildLegionStandard3D(u.accent ?? '#e0b768');
      this.unitGroup.add(mesh);
      this.unitMeshes.set(u.id, { group: mesh, kind: u.kind, data: u });
    }
    for (const [id, item] of this.unitMeshes.entries()) {
      if (!keep.has(id)) {
        this.unitGroup.remove(item.group);
        this.disposeSubtree(item.group);
        this.unitMeshes.delete(id);
      }
    }
  }

  public setBattles(battles: OverlayBattleInput[]) {
    const keep = new Set<string>();
    battles.forEach((b, idx) => {
      keep.add(b.id);
      const existing = this.battleMeshes.get(b.id);
      if (existing) {
        existing.data = b;
        return;
      }
      const grp = new THREE.Group();
      const col = new THREE.Color(b.color ?? (b.kind === 'naval' ? '#6cb2ff' : '#d65b45'));
      const ringGeo = new THREE.RingGeometry(0.6, 0.86, 28);
      const ringA = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }));
      const ringB = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false }));
      const beacon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.24, 2.2, 8, 1, true),
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.36, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }),
      );
      beacon.rotation.x = Math.PI / 2;
      beacon.position.z = 1.1;
      grp.add(ringA, ringB, beacon);
      this.battleGroup.add(grp);
      this.battleMeshes.set(b.id, { group: grp, ringA, ringB, data: b, phase: idx * 0.43 });
    });
    for (const [id, item] of this.battleMeshes.entries()) {
      if (!keep.has(id)) {
        this.battleGroup.remove(item.group);
        this.disposeSubtree(item.group);
        this.battleMeshes.delete(id);
      }
    }
  }

  public setMonuments(monuments: OverlayMonumentInput[]) {
    const keep = new Set<string>();
    const now = performance.now();
    for (const m of monuments) {
      keep.add(m.id);
      const existing = this.monumentMeshes.get(m.id);
      if (existing) {
        existing.data = m;
        continue;
      }
      const mesh = buildMonumentMini3D(m.kind, m.accent ?? '#c48a5a');
      this.monumentGroup.add(mesh);
      this.monumentMeshes.set(m.id, { group: mesh, data: m, birthTime: now });
    }
    for (const [id, item] of this.monumentMeshes.entries()) {
      if (!keep.has(id)) {
        this.monumentGroup.remove(item.group);
        this.disposeSubtree(item.group);
        this.monumentMeshes.delete(id);
      }
    }
  }

  /** Builds a local screen-space 3D tangent matrix anchored accurately onto the MapLibre globe surface. */
  private placeOnGlobe(
    group: THREE.Group,
    lng: number,
    lat: number,
    scalePx: number,
    centerVec: THREE.Vector3,
    headingDeg = 0,
    zBoost = 0,
  ): boolean {
    const pVec = lngLatToVec3(lng, lat);
    const dot = pVec.dot(centerVec);
    if (dot < 0.14) {
      group.visible = false;
      return false;
    }
    const p0 = this.map.project([lng, lat]);
    if (p0.x < -120 || p0.x > this.width + 120 || p0.y < -120 || p0.y > this.height + 120) {
      group.visible = false;
      return false;
    }
    const d = 0.08;
    const pE = this.map.project([lng + d, lat]);
    const pN = this.map.project([lng, lat + d]);
    const east = new THREE.Vector3(pE.x - p0.x, pE.y - p0.y, 0);
    const north = new THREE.Vector3(pN.x - p0.x, pN.y - p0.y, 0);
    if (east.lengthSq() < 1e-6 || north.lengthSq() < 1e-6) {
      group.visible = false;
      return false;
    }
    east.normalize();
    north.normalize();
    // Screen Y points downward, so Up vector emerging toward camera has positive Z
    const up = new THREE.Vector3().crossVectors(north, east).normalize();
    if (up.z < 0) up.negate();
    north.crossVectors(east, up).normalize();

    const m = new THREE.Matrix4().makeBasis(east, north, up);
    group.visible = true;
    group.position.set(p0.x, p0.y, zBoost);
    group.quaternion.setFromRotationMatrix(m);
    if (headingDeg !== 0) {
      const qYaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -headingDeg * DEG2RAD);
      group.quaternion.multiply(qYaw);
    }
    const limbScale = Math.min(1, (dot - 0.14) / 0.25);
    group.scale.setScalar(scalePx * limbScale);
    return true;
  }

  private rebuildArcsFrame(centerVec: THREE.Vector3, elapsed: number) {
    if (this.arcs.length === 0) {
      if (this.arcGroup.children.length > 0) {
        while (this.arcGroup.children.length > 0) this.disposeSubtree(this.arcGroup.children.pop()!);
        this.arcBeads = [];
        this.arcCacheKey = '';
      }
      return;
    }

    const c = this.map.getCenter();
    const zoom = this.map.getZoom();
    const key = [
      c.lng.toFixed(2),
      c.lat.toFixed(2),
      zoom.toFixed(2),
      this.map.getBearing().toFixed(1),
      this.map.getPitch().toFixed(1),
      this.arcs.map((a) => `${a.id}:${Math.round((a.progress ?? 0.5) * 125)}:${a.coords.length}`).join('|'),
    ].join(';');

    if (key !== this.arcCacheKey) {
      this.arcCacheKey = key;
      while (this.arcGroup.children.length > 0) {
        this.disposeSubtree(this.arcGroup.children.pop()!);
      }
      this.arcBeads = [];

      this.arcs.forEach((arc, arcIdx) => {
        if (arc.coords.length < 2) return;
        const pts3D: THREE.Vector3[] = [];
        const n = arc.coords.length;
        const step = Math.max(1, Math.floor(n / 42));
        const liftBase = (arc.heightScale ?? (arc.isMaritime ? 26 : 16)) * Math.max(0.55, Math.min(1.6, zoom / 2.6));
        for (let i = 0; i < n; i += step) {
          const [lng, lat] = arc.coords[i];
          if (lngLatToVec3(lng, lat).dot(centerVec) < 0.08) continue;
          const p = this.map.project([lng, lat]);
          const frac = i / Math.max(1, n - 1);
          pts3D.push(new THREE.Vector3(p.x, p.y, Math.sin(frac * Math.PI) * liftBase));
        }
        const [lEnd, aEnd] = arc.coords[n - 1];
        if (lngLatToVec3(lEnd, aEnd).dot(centerVec) >= 0.08) {
          const pe = this.map.project([lEnd, aEnd]);
          pts3D.push(new THREE.Vector3(pe.x, pe.y, 0));
        }
        if (pts3D.length < 2) return;

        const curve = new THREE.CatmullRomCurve3(pts3D);
        const baseColor = new THREE.Color(arc.color ?? '#c48a5a');

        const planGeo = new THREE.TubeGeometry(curve, Math.min(54, pts3D.length * 2), 1.35, 6, false);
        this.arcGroup.add(new THREE.Mesh(planGeo, new THREE.MeshBasicMaterial({ color: baseColor, transparent: true, opacity: 0.28, depthWrite: false })));

        const prog = Math.max(0.02, Math.min(1, arc.progress ?? 0.5));
        const subPts = pts3D.slice(0, Math.max(2, Math.round(pts3D.length * prog)));
        if (subPts.length >= 2) {
          const subCurve = new THREE.CatmullRomCurve3(subPts);
          const litGeo = new THREE.TubeGeometry(subCurve, Math.min(48, subPts.length * 2), 2.35, 7, false);
          this.arcGroup.add(new THREE.Mesh(litGeo, new THREE.MeshBasicMaterial({
            color: baseColor.clone().lerp(new THREE.Color('#fff2cf'), 0.45),
            transparent: true,
            opacity: 0.88,
            depthWrite: false,
          })));
        }

        const bead = new THREE.Mesh(
          new THREE.SphereGeometry(3.2, 8, 6),
          new THREE.MeshBasicMaterial({ color: 0xfff5d6, transparent: true, opacity: 0.85, depthWrite: false }),
        );
        this.arcGroup.add(bead);
        this.arcBeads.push({ curve, bead, phase: (arcIdx * 0.23) % 1 });
      });
    }

    // Slide cached traveling spark beads smoothly at 60 FPS with zero TubeGeometry allocations
    for (const entry of this.arcBeads) {
      const pPos = entry.curve.getPointAt((elapsed * 0.28 + entry.phase) % 1);
      entry.bead.position.copy(pPos);
    }
  }

  private updateTradeWindsFrame(centerVec: THREE.Vector3, elapsed: number) {
    if (!this.tradeWindsActive || !this.tradeWindsPts) return;
    const attr = this.tradeWindsPts.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < this.tradeWindSeeds.length; i++) {
      const s = this.tradeWindSeeds[i];
      const flow = (elapsed * s.speed + s.phase) % 1;
      // Trade winds sweep WSW from Iberia/Canaries across the Atlantic
      const lng = s.lng - flow * 24;
      const lat = s.lat - flow * 6.5;
      if (lngLatToVec3(lng, lat).dot(centerVec) < 0.14) {
        attr.setXYZ(i, -9999, -9999, -9999);
        continue;
      }
      const p = this.map.project([lng, lat]);
      attr.setXYZ(i, p.x, p.y, 6);
    }
    attr.needsUpdate = true;
  }

  private tick = () => {
    if (this.disposed) return;
    this.raf = window.requestAnimationFrame(this.tick);
    const elapsed = (performance.now() - this.startMs) / 1000;
    const center = this.map.getCenter();
    const centerVec = lngLatToVec3(center.lng, center.lat);
    const zoom = this.map.getZoom();
    const zoomScale = Math.max(10, Math.min(28, 7.5 + zoom * 3.6));

    // 1. Dynamic 3D elevated arcs (cached geometry) + Atlantic trade-wind GPU particles
    this.rebuildArcsFrame(centerVec, elapsed);
    this.updateTradeWindsFrame(centerVec, elapsed);

    // 2. Pop-up 3D miniature landmarks with spring scale-in + screen-space anti-overlap declutter
    const now = performance.now();
    const placedPts: Array<[number, number]> = [];
    for (const item of this.monumentMeshes.values()) {
      const age = Math.min(1, (now - item.birthTime) / 520);
      const spring = 1 - Math.pow(1 - age, 3);
      const s = zoomScale * 0.62 * (item.data.scale ?? 0.92) * spring;
      const pp = this.map.project([item.data.lng, item.data.lat]);
      if (placedPts.some(([px, py]) => Math.hypot(pp.x - px, pp.y - py) < 38)) {
        item.group.visible = false;
        continue;
      }
      if (this.placeOnGlobe(item.group, item.data.lng, item.data.lat, s, centerVec, 0, 2)) {
        placedPts.push([pp.x, pp.y]);
      }
    }

    // 3. Battle shockwave beacons pulsing smoothly
    for (const b of this.battleMeshes.values()) {
      const visible = this.placeOnGlobe(b.group, b.data.lng, b.data.lat, zoomScale * 1.15, centerVec, 0, 4);
      if (!visible) continue;
      const tA = (elapsed * 0.72 + b.phase) % 1;
      const tB = (elapsed * 0.72 + b.phase + 0.5) % 1;
      b.ringA.scale.setScalar(0.5 + tA * 2.1);
      (b.ringA.material as THREE.MeshBasicMaterial).opacity = (1 - tA) * 0.9;
      b.ringB.scale.setScalar(0.5 + tB * 2.1);
      (b.ringB.material as THREE.MeshBasicMaterial).opacity = (1 - tB) * 0.75;
    }

    // 4. 3D sailing fleets, marching infantry, cavalry, siege catapults & desert caravans
    for (const u of this.unitMeshes.values()) {
      const s = zoomScale * (u.data.scale ?? 1.15);
      const visible = this.placeOnGlobe(u.group, u.data.lng, u.data.lat, s, centerVec, u.data.headingDeg ?? 0, 8);
      if (!visible) continue;
      if (u.kind === 'caravel' || u.kind === 'trireme' || u.kind === 'galleon' || u.kind === 'dhow') {
        const sail = u.group.getObjectByName('sail');
        if (sail) sail.scale.set(1, 1 + Math.sin(elapsed * 2.8) * 0.06, 1 + Math.sin(elapsed * 2.2) * 0.14);
        const oarsL = u.group.getObjectByName('oarsL');
        const oarsR = u.group.getObjectByName('oarsR');
        if (oarsL && oarsR) {
          const stroke = Math.sin(elapsed * 5.2) * 0.24;
          oarsL.rotation.z = stroke;
          oarsR.rotation.z = -stroke;
        }
        u.group.rotateX(Math.sin(elapsed * 2.1) * 0.07);
        u.group.rotateY(Math.cos(elapsed * 1.7) * 0.06);
      } else if (u.kind === 'siege') {
        const arm = u.group.getObjectByName('arm');
        if (arm) {
          const cycle = (elapsed * 1.15) % 1;
          arm.rotation.x = cycle < 0.72 ? -cycle * 0.65 : -0.47 + ((cycle - 0.72) / 0.28) * 0.92;
        }
      } else {
        // Marching step bobbing & fluttering standard for legions, tercios, cavalry, hoplites & infantry
        for (let i = 0; i < 4; i++) {
          const soldier = u.group.getObjectByName(`soldier_${i}`);
          if (soldier) soldier.position.z = Math.abs(Math.sin(elapsed * 5.6 + i * 1.1)) * 0.11;
        }
        const banner = u.group.getObjectByName('banner');
        if (banner) banner.rotation.z = Math.sin(elapsed * 4.2) * 0.14;
      }
    }

    this.renderer.render(this.scene, this.camera);
  };

  private disposeSubtree(obj: THREE.Object3D) {
    obj.traverse((child) => {
      const m = child as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      const mat = m.material;
      if (Array.isArray(mat)) mat.forEach((mt) => mt.dispose());
      else if (mat) mat.dispose();
    });
  }

  public dispose() {
    if (this.disposed) return;
    this.disposed = true;
    window.cancelAnimationFrame(this.raf);
    this.resizeObs.disconnect();
    this.disposeSubtree(this.scene);
    this.scene.environment = null;
    this.envRT.dispose();
    this.pmrem.dispose();
    this.renderer.renderLists.dispose();
    this.renderer.dispose();
    this.canvas.remove();
  }
}
