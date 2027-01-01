import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import {
  addBeveledBox,
  addSharpBox,
  buildBotanicalGrove,
  createBotanicalFoliageTexture,
} from '@/three/shared/archvizStreetKit';
import { F1, F2, PAV_L, PAV_W, ROOF } from './republicPavilionConstants';

export interface RepublicPavilionMaterials {
  redSteel: THREE.MeshStandardMaterial;
  darkIron: THREE.MeshStandardMaterial;
  fibroWhite: THREE.MeshStandardMaterial;
  plasterWarm: THREE.MeshStandardMaterial;
  catalanBrick: THREE.MeshStandardMaterial;
  stonePlaza: THREE.MeshStandardMaterial;
  oak: THREE.MeshStandardMaterial;
  glass: THREE.MeshPhysicalMaterial;
  canvasAwning: THREE.MeshStandardMaterial;
  mercury: THREE.MeshPhysicalMaterial;
  renau: THREE.MeshStandardMaterial;
  guernica: THREE.MeshStandardMaterial;
  miro: THREE.MeshStandardMaterial;
  lampGlow: THREE.MeshStandardMaterial;
}

export interface RepublicPavilionArchResult {
  porchLights: THREE.PointLight[];
  calderMobilePivot: THREE.Group;
  patioLeafMesh: THREE.InstancedMesh;
}

/** Josep Renau 1937 Republican Graphic Photomural Facade Texture */
export function createRenauFacadeTexture(pbr: ArchvizPhotoPbrLibrary): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#ebe5d8';
  ctx.fillRect(0, 0, 1024, 512);
  // Crisp corrugated fibro-cement vertical ribs
  ctx.fillStyle = 'rgba(92,88,80,0.09)';
  for (let x = 0; x < 1024; x += 10) ctx.fillRect(x, 0, 4, 512);

  // Authentic Second Spanish Republic tricolor emblem & bold «ESPAÑA» Constructivist typography
  ctx.fillStyle = '#9c261f';
  ctx.fillRect(36, 40, 434, 152);
  ctx.fillStyle = '#d4a63a';
  ctx.fillRect(36, 192, 434, 24);
  ctx.fillStyle = '#4e3268';
  ctx.fillRect(36, 216, 434, 24);

  // Lower-left documentary graphic bars (Misiones Pedagógicas & Cultura Popular)
  ctx.fillStyle = '#24272c';
  ctx.fillRect(36, 266, 434, 200);
  ctx.fillStyle = '#d6d0c2';
  ctx.fillRect(60, 294, 160, 144);
  ctx.fillStyle = '#9c261f';
  ctx.fillRect(240, 294, 206, 62);
  ctx.fillStyle = '#d4a63a';
  ctx.fillRect(240, 376, 206, 62);

  ctx.fillStyle = '#f3eee2';
  ctx.font = '900 84px "Arial Black", "Helvetica Neue", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ESPAÑA', 253, 118);
  ctx.font = '800 32px "Helvetica Neue", sans-serif';
  ctx.fillText('ARTE · PAZ', 343, 326);
  ctx.fillStyle = '#1b1d20';
  ctx.fillText('MISIONES', 343, 408);

  const panels = [
    { x: 502, y: 40, w: 230, h: 200, col: '#26292e', txt: 'CULTURA' },
    { x: 756, y: 40, w: 232, h: 200, col: '#92261e', txt: '1937' },
    { x: 502, y: 266, w: 486, h: 200, col: '#1f2328', txt: 'REPÚBLICA ESPAÑOLA' },
  ];
  for (const p of panels) {
    ctx.fillStyle = p.col;
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = '#eee8da';
    ctx.font = '800 36px "Helvetica Neue", sans-serif';
    ctx.fillText(p.txt, p.x + p.w / 2, p.y + p.h / 2);
  }
  ctx.strokeStyle = 'rgba(34,36,40,0.42)';
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, 1000, 488);

  const tex = pbr.trackTexture(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Respectful Monochrome Cubist Architectural Study Tribute for Picasso’s Guernica (exact 7.77 × 3.49 m proportion) */
export function createGuernicaStudyTexture(pbr: ArchvizPhotoPbrLibrary): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 460;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#18191b';
  ctx.fillRect(0, 0, 1024, 460);

  // Iconic central pyramidal light composition & fractured monochrome Cubist planes
  ctx.fillStyle = '#dbd8cf';
  ctx.beginPath();
  ctx.moveTo(512, 32);
  ctx.lineTo(792, 432);
  ctx.lineTo(248, 432);
  ctx.closePath();
  ctx.fill();

  const polys: { col: string; pts: [number, number][] }[] = [
    { col: '#2c2e32', pts: [[38, 38], [272, 48], [220, 422], [34, 422]] },
    { col: '#7d7f82', pts: [[260, 110], [492, 66], [462, 342], [220, 310]] },
    { col: '#ece8de', pts: [[430, 86], [588, 86], [562, 212], [418, 226]] },
    { col: '#3a3d42', pts: [[560, 150], [742, 104], [762, 382], [530, 392]] },
    { col: '#bab8b0', pts: [[745, 70], [982, 58], [962, 342], [755, 310]] },
    { col: '#151619', pts: [[340, 260], [520, 214], [612, 416], [310, 426]] },
  ];
  for (const p of polys) {
    ctx.fillStyle = p.col;
    ctx.beginPath();
    p.pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
    ctx.fill();
  }
  // Radiant upper eye-bulb motif
  ctx.fillStyle = '#f6f3ea';
  ctx.beginPath();
  ctx.ellipse(425, 82, 56, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#18191b';
  ctx.beginPath();
  ctx.arc(425, 82, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#101113';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(120, 380);
  ctx.lineTo(425, 82);
  ctx.lineTo(860, 390);
  ctx.moveTo(220, 160);
  ctx.lineTo(760, 240);
  ctx.stroke();

  const tex = pbr.trackTexture(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Joan Miró «El Segador» (1937) Bold Catalan Primary-Color Mural Study */
export function createMiroReaperTexture(pbr: ArchvizPhotoPbrLibrary): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 768;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#dcd3bc';
  ctx.fillRect(0, 0, 512, 768);
  ctx.fillStyle = '#24528a';
  ctx.fillRect(28, 36, 456, 260);
  ctx.fillStyle = '#c42b22';
  ctx.beginPath();
  ctx.arc(256, 360, 145, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e0b238';
  ctx.beginPath();
  ctx.arc(345, 170, 72, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#141518';
  ctx.lineWidth = 22;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(110, 660);
  ctx.quadraticCurveTo(256, 320, 400, 650);
  ctx.moveTo(150, 240);
  ctx.quadraticCurveTo(260, 120, 380, 290);
  ctx.stroke();
  const tex = pbr.trackTexture(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

const UP_Y = new THREE.Vector3(0, 1, 0);

function addStrut(
  grp: THREE.Group,
  p1: THREE.Vector3,
  p2: THREE.Vector3,
  sw: number,
  sd: number,
  mat: THREE.Material,
) {
  const dir = new THREE.Vector3().subVectors(p2, p1);
  const len = dir.length();
  if (len < 0.01) return;
  const m = new THREE.Mesh(new THREE.BoxGeometry(sw, len, sd), mat);
  m.position.copy(p1).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(UP_Y, dir.normalize());
  m.castShadow = true;
  m.receiveShadow = true;
  grp.add(m);
}

/**
 * Builds Layers 2–7 of Josep Lluís Sert & Luis Lacasa's 1937 Spanish Republic Pavilion:
 *  - 3-story exposed red-oxide steel frame on open pilotis (28.0 × 11.2 × 11.2 m)
 *  - Prefabricated corrugated fibro-cement enclosure, Catalan red brick core & Josep Renau photomural facade
 *  - Shaded Mediterranean patio-auditorium with draped canvas awning strips, timber stage & real botanical chestnut tree
 *  - West cantilevered stair & sweeping East walkable exterior exit ramp
 *  - Authentic 1937 Masterpieces: Picasso's Guernica (exact 7.77 × 3.49 m), live kinetic Calder Mercury Fountain,
 *    Joan Miró's «El Segador» mural & Julio González's «La Montserrat» forged iron statue!
 */
export function buildRepublicPavilionArchitecture(
  layers: Record<string, THREE.Group>,
  pbr: ArchvizPhotoPbrLibrary,
  mats: RepublicPavilionMaterials,
): RepublicPavilionArchResult {
  const porchLights: THREE.PointLight[] = [];

  // =========================================================================
  // LAYER 2: STRUCTURE — RED-OXIDE EXPOSED STEEL FRAME & OPEN PILOTIS PORCH
  // =========================================================================
  const struct = layers.structure;
  addBeveledBox(struct, PAV_L + 0.65, 0.22, PAV_W + 0.65, 0, 0.11, 0, mats.stonePlaza, { radius: 0.015, cast: false });

  const colXs = [-13.8, -9.2, -4.6, 0, 4.6, 9.2, 13.8];
  const colZs = [-5.4, 0, 5.4];
  for (const cx of colXs) {
    for (const cz of colZs) {
      addBeveledBox(struct, 0.22, ROOF, 0.22, cx, ROOF / 2 + 0.18, cz, mats.redSteel, { radius: 0.01 });
      addSharpBox(struct, 0.34, 0.08, 0.34, cx, 0.25, cz, mats.darkIron);
    }
  }
  for (const fy of [F1, F2, ROOF]) {
    addBeveledBox(struct, PAV_L + 0.32, 0.34, 0.24, 0, fy, 5.4, mats.redSteel, { radius: 0.01 });
    addBeveledBox(struct, PAV_L + 0.32, 0.34, 0.24, 0, fy, -5.4, mats.redSteel, { radius: 0.01 });
    addBeveledBox(struct, 0.24, 0.34, PAV_W + 0.24, -13.8, fy, 0, mats.redSteel, { radius: 0.01 });
    addBeveledBox(struct, 0.24, 0.34, PAV_W + 0.24, 13.8, fy, 0, mats.redSteel, { radius: 0.01 });
  }
  // Cantilevered rationalist roof slab & crisp red-oxide drip fascia
  addBeveledBox(struct, PAV_L + 1.5, 0.26, PAV_W + 2.5, 0, ROOF + 0.14, 0.65, mats.fibroWhite, { radius: 0.015 });
  addSharpBox(struct, PAV_L + 1.58, 0.18, 0.14, 0, ROOF + 0.25, 6.95, mats.redSteel);
  addBeveledBox(struct, PAV_L, 0.24, PAV_W, 0, F1 + 0.12, 0, mats.fibroWhite, { radius: 0.01 });
  addBeveledBox(struct, PAV_L, 0.24, PAV_W, 0, F2 + 0.12, 0, mats.fibroWhite, { radius: 0.01 });

  // =========================================================================
  // LAYER 3: ENVELOPE — FIBRO-CEMENT PANELS, CATALAN BRICK & RENAU PHOTOMURAL
  // =========================================================================
  const envGrp = layers.envelope;
  // Shaded pilotis porch rear North wall (hosting Guernica!) & West Catalan brick service core
  addBeveledBox(envGrp, 18.8, F1 - 0.08, 0.32, -0.5, F1 / 2 + 0.16, -5.25, mats.fibroWhite, { radius: 0.01 });
  addBeveledBox(envGrp, 5.2, F1 - 0.08, 5.6, -11.2, F1 / 2 + 0.16, -2.5, mats.catalanBrick, { radius: 0.015 });

  // Upper 2 stories South Main Facade: Josep Renau Constructivist Photomural billboard (X ∈ [-13.8..+2.0])!
  addBeveledBox(envGrp, 16.0, ROOF - F1 - 0.18, 0.18, -5.8, (F1 + ROOF) / 2, 5.42, mats.fibroWhite, { radius: 0.01 });
  addSharpBox(envGrp, 15.5, 6.45, 0.10, -5.8, (F1 + ROOF) / 2, 5.51, mats.darkIron);
  const renauMesh = new THREE.Mesh(new THREE.PlaneGeometry(15.2, 6.2), mats.renau);
  renauMesh.position.set(-5.8, (F1 + ROOF) / 2, 5.58);
  envGrp.add(renauMesh);

  // Right half of South Facade (X ∈ [+2.2..+13.8]): Crisp horizontal ribbon glazing on Levels 1 & 2!
  addBeveledBox(envGrp, 11.6, 1.15, 0.18, 8.0, F1 + 0.65, 5.38, mats.fibroWhite, { radius: 0.01 });
  addBeveledBox(envGrp, 11.6, 1.25, 0.18, 8.0, F2 + 0.55, 5.38, mats.fibroWhite, { radius: 0.01 });
  addSharpBox(envGrp, 11.4, 2.25, 0.05, 8.0, F1 + 2.38, 5.36, mats.glass, false, false);
  addSharpBox(envGrp, 11.4, 2.25, 0.05, 8.0, F2 + 2.30, 5.36, mats.glass, false, false);
  for (let mx = 3.2; mx <= 13.4; mx += 1.7) {
    addSharpBox(envGrp, 0.058, 2.30, 0.09, mx, F1 + 2.38, 5.38, mats.darkIron);
    addSharpBox(envGrp, 0.058, 2.30, 0.09, mx, F2 + 2.30, 5.38, mats.darkIron);
  }
  // North, East, and glazed West stairwell facade
  addBeveledBox(envGrp, PAV_L, ROOF - F1, 0.22, 0, (F1 + ROOF) / 2, -5.38, mats.fibroWhite, { radius: 0.01 });
  addBeveledBox(envGrp, 0.22, ROOF - F1, PAV_W, 13.88, (F1 + ROOF) / 2, 0, mats.fibroWhite, { radius: 0.01 });
  addSharpBox(envGrp, 0.05, ROOF - F1 - 0.2, PAV_W - 0.4, -13.82, (F1 + ROOF) / 2, 0, mats.glass, false, false);
  for (let wz = -4.0; wz <= 4.01; wz += 2.0) {
    addSharpBox(envGrp, 0.09, ROOF - F1 - 0.1, 0.06, -13.82, (F1 + ROOF) / 2, wz, mats.darkIron);
  }

  // =========================================================================
  // LAYER 4: PATIO — MEDITERRANEAN AUDITORIUM, TENSIONED AWNING & BOTANICAL TREE
  // =========================================================================
  const patio = layers.patio;
  addBeveledBox(patio, 18.6, 0.16, 12.6, -5.0, 0.08, 11.9, mats.stonePlaza, { radius: 0.015, cast: false });
  // Catalan brick courtyard enclosure walls with crisp stone coping cap
  addBeveledBox(patio, 0.36, 2.6, 12.8, -14.0, 1.35, 11.8, mats.catalanBrick, { radius: 0.015 });
  addBeveledBox(patio, 0.44, 0.10, 12.9, -14.0, 2.68, 11.8, mats.stonePlaza, { radius: 0.01 });
  addBeveledBox(patio, 9.6, 1.4, 0.36, -9.2, 0.75, 18.1, mats.catalanBrick, { radius: 0.015 });
  addBeveledBox(patio, 9.7, 0.10, 0.44, -9.2, 1.48, 18.1, mats.stonePlaza, { radius: 0.01 });

  // Wooden Popular-Cinema / Cultural Stage & 4 Rows of Oak Auditorium Benches
  addBeveledBox(patio, 7.6, 0.48, 3.2, -9.2, 0.36, 16.0, mats.oak, { radius: 0.015 });
  for (let r = 0; r < 4; r++) {
    addBeveledBox(patio, 8.8, 0.44, 0.46, -5.5, 0.34, 8.8 + r * 1.45, mats.oak, { radius: 0.012 });
  }

  // Retractable Cream-Canvas Awning suspended on Red Steel Masts & Taut Tension Cables
  const mastZ = 17.8;
  for (const mx of [-13.6, -6.5, 0.6]) {
    addBeveledBox(patio, 0.16, 6.2, 0.16, mx, 3.1, mastZ, mats.redSteel, { radius: 0.01 });
    addStrut(patio, new THREE.Vector3(mx, 6.1, 5.5), new THREE.Vector3(mx, 6.0, mastZ), 0.032, 0.032, mats.darkIron);
  }
  // 5 Gently Catenary Draped Cream-Canvas Awning Strips filtering Mediterranean sun into the patio!
  for (let s = 0; s < 5; s++) {
    const sz = 7.0 + s * 2.15;
    const stripGeo = new THREE.PlaneGeometry(14.2, 1.72, 24, 4);
    stripGeo.rotateX(-Math.PI / 2);
    const pa = stripGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pa.count; i++) {
      const px = pa.getX(i);
      const pz = pa.getZ(i);
      // Natural fabric catenary sag between the 3 steel support cables
      const localSpan = ((px + 7.1) % 7.1) / 7.1 - 0.5;
      const sag = -0.14 * (1 - 4 * localSpan * localSpan) - 0.05 * Math.cos(pz * 2.0);
      pa.setY(i, sag);
    }
    stripGeo.computeVertexNormals();
    const strip = new THREE.Mesh(stripGeo, mats.canvasAwning);
    strip.position.set(-6.5, 5.96, sz);
    strip.castShadow = true;
    strip.receiveShadow = true;
    patio.add(strip);
  }

  // REAL Botanical Mature Chestnut Tree growing inside the Catalan brick tree-well framing the West patio!
  const treeRing = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.16, 0.34, 24), mats.catalanBrick);
  treeRing.position.set(-16.6, 0.24, 15.2);
  treeRing.castShadow = true;
  patio.add(treeRing);
  const patioBark = pbr.createTreeBark(1.4, 3.2);
  const patioLeafTex = pbr.trackTexture(createBotanicalFoliageTexture(1937, { pinnate: false, autumnHint: false }));
  const { leafInstMesh: patioLeafMesh, leafMat, leafDepthMat } = buildBotanicalGrove(
    patio,
    [{ x: -16.6, z: 15.2, height: 10.2, spread: 6.0, seed: 877 }],
    patioBark,
    patioLeafTex,
  );
  pbr.trackMaterial(leafMat);
  pbr.trackMaterial(leafDepthMat);

  // =========================================================================
  // LAYER 5: CIRCULATION — CANTILEVERED WEST STAIR & WALKABLE EAST EXIT RAMP!
  // =========================================================================
  const circ = layers.circulation;
  const nSt = 20;
  for (let i = 0; i < nSt; i++) {
    const t = i / (nSt - 1);
    addBeveledBox(circ, 1.85, 0.08, 0.32, -15.2, 0.25 + t * (F1 - 0.25), 5.0 - t * 8.2, mats.oak, { radius: 0.008 });
  }
  addStrut(circ, new THREE.Vector3(-16.1, 0.2, 5.0), new THREE.Vector3(-16.1, F1, -3.2), 0.22, 0.08, mats.redSteel);
  addStrut(circ, new THREE.Vector3(-16.1, 1.25, 5.0), new THREE.Vector3(-16.1, F1 + 1.05, -3.2), 0.05, 0.05, mats.darkIron);
  for (let bi = 0; bi <= 6; bi++) {
    const bt = bi / 6;
    const by = 0.25 + bt * (F1 - 0.25);
    addSharpBox(circ, 0.04, 1.04, 0.04, -16.1, by + 0.52, 5.0 - bt * 8.2, mats.darkIron);
  }
  addBeveledBox(circ, 2.4, 0.20, 2.8, -15.1, F1 + 0.08, -4.4, mats.fibroWhite, { radius: 0.01 });

  // Sweeping Cantilevered Exterior Exit Ramp (Level 2 +7.7 m -> Barcelona esplanade +0.22 m)
  // Upper Level 2 cantilevered landing deck + glazed steel exit double-door opening onto the ramp!
  addBeveledBox(circ, 2.55, 0.24, 2.65, 15.15, F2 + 0.08, -4.85, mats.fibroWhite, { radius: 0.012 });
  addSharpBox(circ, 0.14, 2.45, 1.85, 13.98, F2 + 1.38, -4.85, mats.darkIron); // exit doorway frame
  addSharpBox(circ, 0.16, 2.28, 1.62, 14.00, F2 + 1.36, -4.85, mats.glass, false, false); // glazed exit door panes
  addSharpBox(circ, 0.16, 2.28, 0.06, 14.02, F2 + 1.36, -4.85, mats.darkIron); // center meeting stile
  // Upper landing perimeter safety guardrails + vertical stanchions
  addSharpBox(circ, 2.55, 0.05, 0.05, 15.15, F2 + 1.12, -6.12, mats.darkIron);
  addSharpBox(circ, 2.55, 0.035, 0.035, 15.15, F2 + 0.62, -6.12, mats.darkIron);
  addSharpBox(circ, 0.05, 0.05, 2.65, 16.36, F2 + 1.12, -4.85, mats.darkIron);
  addSharpBox(circ, 0.035, 0.035, 2.65, 16.36, F2 + 0.62, -4.85, mats.darkIron);
  for (const [bx, bz] of [[14.05, -6.12], [15.20, -6.12], [16.36, -6.12], [16.36, -4.85], [16.36, -3.65]] as const) {
    addSharpBox(circ, 0.045, 1.04, 0.045, bx, F2 + 0.60, bz, mats.darkIron);
  }

  const rampStart = new THREE.Vector3(15.2, F2 + 0.05, -3.6);
  const rampEnd = new THREE.Vector3(15.2, 0.22, 14.8);
  addStrut(circ, rampStart, rampEnd, 2.18, 0.24, mats.fibroWhite);
  // Slender red-oxide steel support stanchions with crisp mounting capital saddles & baseplates!
  for (const frac of [0.22, 0.52, 0.80]) {
    const pt = new THREE.Vector3().lerpVectors(rampStart, rampEnd, frac);
    addBeveledBox(circ, 0.16, pt.y - 0.10, 0.16, pt.x + 0.72, (pt.y - 0.10) / 2, pt.z, mats.redSteel, { radius: 0.008 });
    addSharpBox(circ, 0.28, 0.08, 0.28, pt.x + 0.72, 0.04, pt.z, mats.darkIron);
    addSharpBox(circ, 0.42, 0.10, 0.36, pt.x + 0.72, pt.y - 0.12, pt.z, mats.redSteel);
  }
  for (const rx of [-1.04, 1.04]) {
    addStrut(
      circ,
      rampStart.clone().add(new THREE.Vector3(rx, 1.02, 0)),
      rampEnd.clone().add(new THREE.Vector3(rx, 1.02, 0)),
      0.055, 0.055, mats.darkIron,
    );
    addStrut(
      circ,
      rampStart.clone().add(new THREE.Vector3(rx, 0.52, 0)),
      rampEnd.clone().add(new THREE.Vector3(rx, 0.52, 0)),
      0.035, 0.035, mats.darkIron,
    );
    // 14 crisp vertical iron balusters anchoring the twin handrails solidly into the concrete ramp deck!
    for (let bi = 0; bi <= 13; bi++) {
      const bf = bi / 13;
      const bp = new THREE.Vector3().lerpVectors(rampStart, rampEnd, bf);
      addSharpBox(circ, 0.042, 1.04, 0.042, bp.x + rx, bp.y + 0.51, bp.z, mats.darkIron);
    }
  }

  // =========================================================================
  // LAYER 6: ARTWORKS — GUERNICA, KINETIC CALDER MERCURY FOUNTAIN, MIRÓ & GONZÁLEZ!
  // =========================================================================
  const art = layers.artworks;

  // 1) PABLO PICASSO’S GUERNICA (EXACT REAL SCALE: 7.77 × 3.49 m!)
  addBeveledBox(art, 7.98, 3.68, 0.10, -2.2, 2.22, -5.02, mats.darkIron, { radius: 0.01 });
  const guernicaMesh = new THREE.Mesh(new THREE.PlaneGeometry(7.77, 3.49), mats.guernica);
  guernicaMesh.position.set(-2.2, 2.22, -4.95);
  art.add(guernicaMesh);
  const gLight = new THREE.PointLight('#fff0d2', 8.5, 16, 1.7);
  gLight.position.set(-2.2, 3.65, -2.5);
  art.add(gLight);
  porchLights.push(gLight);

  // 2) ALEXANDER CALDER’S KINETIC MERCURY FOUNTAIN (Liquid Silver Mercury Pool + Animated Crimson Mobile!)
  const cx = -2.2, cz = 1.6;
  const basinOuter = new THREE.Mesh(new THREE.CylinderGeometry(1.78, 1.78, 0.56, 40), mats.fibroWhite);
  basinOuter.position.set(cx, 0.42, cz);
  basinOuter.castShadow = true;
  basinOuter.receiveShadow = true;
  art.add(basinOuter);
  const basinRim = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.075, 10, 40), mats.fibroWhite);
  basinRim.rotation.x = Math.PI / 2;
  basinRim.position.set(cx, 0.70, cz);
  art.add(basinRim);
  const mercuryPool = new THREE.Mesh(new THREE.CylinderGeometry(1.58, 1.58, 0.10, 40), mats.mercury);
  mercuryPool.position.set(cx, 0.67, cz);
  art.add(mercuryPool);

  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.12, 2.38, 16), mats.darkIron);
  spout.position.set(cx - 0.55, 1.65, cz - 0.2);
  spout.castShadow = true;
  art.add(spout);
  for (let t = 0; t < 3; t++) {
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.54 - t * 0.08, 0.36, 0.12, 24), mats.darkIron);
    tray.position.set(cx - 0.25 + t * 0.36, 2.25 - t * 0.52, cz);
    tray.rotation.z = -0.22;
    tray.castShadow = true;
    art.add(tray);
    // Shimmering liquid silver mercury ribbon cascading between trays!
    addSharpBox(art, 0.068, 0.58, 0.068, cx - 0.04 + t * 0.36, 1.92 - t * 0.52, cz, mats.mercury, false, false);
  }
  // LIVE ANIMATED CALDER KINETIC MOBILE PIVOT (sways gently as mercury hits the balancing rod!)
  const calderMobilePivot = new THREE.Group();
  calderMobilePivot.position.set(cx - 0.55, 2.76, cz - 0.2);
  addStrut(calderMobilePivot, new THREE.Vector3(0, 0, 0), new THREE.Vector3(1.52, -0.14, 0.54), 0.028, 0.028, mats.darkIron);
  addStrut(calderMobilePivot, new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.62, 0.18, -0.22), 0.026, 0.026, mats.darkIron);
  const paddleMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({
    color: '#c42419',
    roughness: 0.36,
    metalness: 0.20,
    side: THREE.DoubleSide,
  }));
  const paddle = new THREE.Mesh(new THREE.CircleGeometry(0.34, 24), paddleMat);
  paddle.position.set(1.52, -0.34, 0.54);
  calderMobilePivot.add(paddle);
  const counterBall = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), mats.darkIron);
  counterBall.position.set(-0.62, 0.18, -0.22);
  calderMobilePivot.add(counterBall);
  art.add(calderMobilePivot);

  // 3) JOAN MIRÓ’S «EL SEGADOR» (THE REAPER) monumental stairwell mural!
  const miroMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 5.4), mats.miro);
  miroMesh.rotation.y = -Math.PI / 2;
  miroMesh.position.set(-11.4, F1 + 3.4, -0.5);
  art.add(miroMesh);

  // 4) JULIO GONZÁLEZ’S «LA MONTSERRAT» forged iron sculpture guarding the East porch entry!
  const gx = 6.2, gz = 3.2;
  addBeveledBox(art, 0.94, 0.72, 0.94, gx, 0.56, gz, mats.stonePlaza, { radius: 0.015 });
  addBeveledBox(art, 0.42, 1.48, 0.36, gx, 1.66, gz, mats.darkIron, { radius: 0.02 });
  const gHead = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 14), mats.darkIron);
  gHead.position.set(gx, 2.52, gz);
  gHead.castShadow = true;
  art.add(gHead);

  // =========================================================================
  // LAYER 7: INTERIOR — 1ST & 2ND FLOOR GALLERIES, PARTITIONS & LIGHTING
  // =========================================================================
  const interior = layers.interior;
  for (const fy of [F1 + 0.24, F2 + 0.24]) {
    for (const px of [-6.5, 0.5, 7.5]) {
      addBeveledBox(interior, 0.16, 2.8, 5.8, px, fy + 1.4, -0.6, mats.fibroWhite, { radius: 0.01 });
    }
    addSharpBox(interior, 16.0, 0.10, 0.45, 2.0, fy + 3.15, 1.2, mats.lampGlow, false, false);
    const pl = new THREE.PointLight('#ffe0a2', 6.8, 22, 1.8);
    pl.position.set(4.0, fy + 2.5, 1.2);
    interior.add(pl);
    porchLights.push(pl);
  }

  return { porchLights, calderMobilePivot, patioLeafMesh };
}
