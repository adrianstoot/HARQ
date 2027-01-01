import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import { addBeveledBox, addSharpBox } from '@/three/shared/archvizStreetKit';
import { FL_H, FLOORS, HALF, ROOF_Y, TOWER_W } from './pravdaConstants';

export interface PravdaMaterials {
  steel: THREE.MeshStandardMaterial;
  lightSteel: THREE.MeshStandardMaterial;
  slab: THREE.MeshStandardMaterial;
  graniteCurb: THREE.MeshStandardMaterial;
  oak: THREE.MeshStandardMaterial;
  brick: THREE.MeshStandardMaterial;
  glass: THREE.MeshPhysicalMaterial;
  vermilion: THREE.MeshStandardMaterial;
  sign: THREE.MeshStandardMaterial;
  agitprop: THREE.MeshStandardMaterial;
  clockFace: THREE.MeshStandardMaterial;
  lampGlow: THREE.MeshStandardMaterial;
  searchLens: THREE.MeshStandardMaterial;
  searchBeam: THREE.MeshBasicMaterial;
  tramCream: THREE.MeshStandardMaterial;
  tramRed: THREE.MeshStandardMaterial;
}

/** 1924 Constructivist Rotating Rooftop Agitprop Board («ПРАВДА · ТЕЛЕГРАММЫ · РАДИО · 1924») */
export function createAgitpropBoardTexture(pbr: ArchvizPhotoPbrLibrary): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 680;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#bd2218';
  ctx.fillRect(0, 0, 1024, 680);
  // Crisp Constructivist black & cream diagonal/grid bars (Vesnin / Rodchenko graphic style)
  ctx.fillStyle = '#181a1e';
  ctx.fillRect(0, 0, 1024, 96);
  ctx.fillRect(0, 560, 1024, 120);
  ctx.fillStyle = '#f2ece0';
  ctx.fillRect(28, 124, 968, 18);
  ctx.fillRect(28, 514, 968, 14);
  ctx.fillStyle = '#f4efe4';
  ctx.font = '900 180px "Arial Black", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ПРАВДА', 512, 326);
  ctx.font = '800 50px "Arial Black", "Segoe UI", sans-serif';
  ctx.fillStyle = '#f4efe4';
  ctx.fillText('ЛЕНИНГРАД · МОСКВА · 1924', 512, 50);
  ctx.fillStyle = '#e8c474';
  ctx.font = '800 54px "Arial Black", "Segoe UI", sans-serif';
  ctx.fillText('ТЕЛЕГРАММЫ · РАДИО · ПРЕССА', 512, 622);
  const tex = pbr.trackTexture(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Soft vertical fade alpha texture for the volumetric rooftop searchlight beam (ZERO hard cutoff!) */
export function createSearchlightBeamAlpha(pbr: ArchvizPhotoPbrLibrary): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  // UV v=1 is top of cylinder (far sky end -> black / 0 alpha), v=0 is bottom (lens -> bright)
  grad.addColorStop(0.0, '#000000');
  grad.addColorStop(0.35, '#2a2a2a');
  grad.addColorStop(0.75, '#999999');
  grad.addColorStop(1.0, '#ffffff');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 512);
  const tex = pbr.trackTexture(new THREE.CanvasTexture(c));
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export interface PravdaArchResult {
  roomLights: THREE.PointLight[];
  elevatorCab: THREE.Group;
  rotatingBoard: THREE.Group;
  searchlightHead: THREE.Group;
  clockMinuteHand: THREE.Object3D;
}

/** Constructivist Cyrillic Newspaper Signboard Texture («ЛЕНИНГРАДСКАЯ ПРАВДА») */
export function createPravdaSignTexture(pbr: ArchvizPhotoPbrLibrary): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 192;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#15181d';
  ctx.fillRect(0, 0, 1024, 192);
  ctx.strokeStyle = '#dbd4c6';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 1008, 176);
  ctx.fillStyle = '#c42419';
  ctx.fillRect(16, 16, 56, 160);
  ctx.fillStyle = '#f4ece0';
  ctx.font = '900 56px "Arial Black", "Helvetica Neue", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ЛЕНИНГРАДСКАЯ ПРАВДА', 542, 98);
  const tex = pbr.trackTexture(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Crisp 1.75 m Public Station Clock Dial Texture (hands rendered in 3D for live motion!) */
export function createClockDialTexture(pbr: ArchvizPhotoPbrLibrary): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const R = S / 2;
  ctx.fillStyle = '#f4ede0';
  ctx.beginPath(); ctx.arc(R, R, R - 4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#1c2026';
  ctx.lineWidth = 18;
  ctx.beginPath(); ctx.arc(R, R, R - 14, 0, Math.PI * 2); ctx.stroke();

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const isCard = i % 3 === 0;
    const r0 = isCard ? R - 78 : R - 56;
    const r1 = R - 24;
    ctx.strokeStyle = isCard ? '#c42419' : '#1c2026';
    ctx.lineWidth = isCard ? 18 : 9;
    ctx.beginPath();
    ctx.moveTo(R + Math.cos(a) * r0, R + Math.sin(a) * r0);
    ctx.lineTo(R + Math.cos(a) * r1, R + Math.sin(a) * r1);
    ctx.stroke();
  }
  const tex = pbr.trackTexture(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Builds Layers 2–7 of the Vesnin Brothers' 1924 Leningradskaya Pravda Micro-Tower:
 *  - Exposed 6 × 6 m structural steel skeleton + diagonal wind-bracing X-straps + cantilevered 4th & 6th floor galleries
 *  - Externalized 24.8 m panoramic glass elevator tower with LIVE animated glowing vermilion lift cab + internal steel stair
 *  - 6 vertically stacked transparent editorial programs (newsstand kiosk, press library, editorial desks, rooftop dispatch)
 *  - Illuminated «ЛЕНИНГРАДСКАЯ ПРАВДА» wrap-around banners, live 3D public station clock, rotating rooftop bulletin board,
 *    tapered steel lattice radio mast & sweeping sky searchlight with volumetric cone!
 */
export function buildPravdaArchitecture(
  layers: Record<string, THREE.Group>,
  mats: PravdaMaterials,
): PravdaArchResult {
  const roomLights: THREE.PointLight[] = [];
  const upY = new THREE.Vector3(0, 1, 0);

  const addStrut = (
    grp: THREE.Group,
    p1: THREE.Vector3,
    p2: THREE.Vector3,
    sw: number,
    sd: number,
    mat: THREE.Material,
  ) => {
    const dir = new THREE.Vector3().subVectors(p2, p1);
    const len = dir.length();
    if (len < 0.01) return;
    const m = new THREE.Mesh(new THREE.BoxGeometry(sw, len, sd), mat);
    m.position.copy(p1).addScaledVector(dir, 0.5);
    m.quaternion.setFromUnitVectors(upY, dir.normalize());
    m.castShadow = true;
    m.receiveShadow = true;
    grp.add(m);
  };

  // =========================================================================
  // LAYER 2: STRUCTURE — EXACT 6.0 × 6.0 m EXPOSED STEEL SKELETON (6 STORIES)
  // =========================================================================
  const struct = layers.structure;
  addBeveledBox(struct, 6.45, 0.30, 6.45, 0, 0.15, 0, mats.graniteCurb, { radius: 0.02 });

  const colPts: [number, number][] = [
    [-HALF, -HALF], [0, -HALF], [HALF, -HALF],
    [-HALF, 0],                 [HALF, 0],
    [-HALF, HALF],  [0, HALF],  [HALF, HALF],
  ];
  for (const [cx, cz] of colPts) {
    const isCorner = Math.abs(cx) === HALF && Math.abs(cz) === HALF;
    const hCol = isCorner ? ROOF_Y + 3.4 : ROOF_Y;
    addBeveledBox(struct, isCorner ? 0.28 : 0.20, hCol, isCorner ? 0.28 : 0.20, cx, 0.28 + hCol / 2, cz, mats.steel, { radius: 0.01 });
  }

  for (let f = 1; f <= FLOORS; f++) {
    const fy = 0.28 + f * FL_H;
    addBeveledBox(struct, TOWER_W + 0.26, 0.32, 0.26, 0, fy, HALF, mats.steel, { radius: 0.01 });
    addBeveledBox(struct, TOWER_W + 0.26, 0.32, 0.26, 0, fy, -HALF, mats.steel, { radius: 0.01 });
    addBeveledBox(struct, 0.26, 0.32, TOWER_W + 0.26, HALF, fy, 0, mats.steel, { radius: 0.01 });
    addBeveledBox(struct, 0.26, 0.32, TOWER_W + 0.26, -HALF, fy, 0, mats.steel, { radius: 0.01 });
  }
  const gantryY = 0.28 + ROOF_Y + 3.4;
  addBeveledBox(struct, TOWER_W + 0.28, 0.28, 0.28, 0, gantryY, HALF, mats.steel, { radius: 0.01 });
  addBeveledBox(struct, TOWER_W + 0.28, 0.28, 0.28, 0, gantryY, -HALF, mats.steel, { radius: 0.01 });
  addBeveledBox(struct, 0.28, 0.28, TOWER_W + 0.28, HALF, gantryY, 0, mats.steel, { radius: 0.01 });
  addBeveledBox(struct, 0.28, 0.28, TOWER_W + 0.28, -HALF, gantryY, 0, mats.steel, { radius: 0.01 });

  // Diagonal Steel Wind-Bracing X-Straps in South-West bays
  for (let f = 1; f < FLOORS - 1; f++) {
    const y0 = 0.28 + f * FL_H;
    const y1 = y0 + FL_H;
    addStrut(struct, new THREE.Vector3(-HALF + 0.1, y0, HALF - 0.18), new THREE.Vector3(0, y1, HALF - 0.18), 0.11, 0.08, mats.steel);
    addStrut(struct, new THREE.Vector3(0, y0, HALF - 0.18), new THREE.Vector3(-HALF + 0.1, y1, HALF - 0.18), 0.11, 0.08, mats.steel);
  }

  // Cantilevered 4th-Floor Press Balcony (East)
  const b4Y = 0.28 + 4 * FL_H;
  addBeveledBox(struct, 2.2, 0.20, 3.4, HALF + 1.05, b4Y, 1.3, mats.steel, { radius: 0.01 });
  addSharpBox(struct, 2.2, 0.05, 0.05, HALF + 1.05, b4Y + 1.05, 2.96, mats.steel);
  addSharpBox(struct, 2.2, 0.05, 0.05, HALF + 1.05, b4Y + 1.05, -0.36, mats.steel);
  addSharpBox(struct, 0.05, 0.05, 3.36, HALF + 2.12, b4Y + 1.05, 1.3, mats.steel);
  for (const bz of [-0.36, 1.3, 2.96]) addSharpBox(struct, 0.05, 1.05, 0.05, HALF + 2.12, b4Y + 0.52, bz, mats.steel);

  // 6th-Floor Wrap-Around Steel Broadcast Gallery (South & East)
  const b5Y = 0.28 + 5 * FL_H;
  addBeveledBox(struct, TOWER_W + 2.6, 0.22, 1.55, 0.5, b5Y, HALF + 0.72, mats.steel, { radius: 0.01 });
  addBeveledBox(struct, 1.55, 0.22, TOWER_W + 1.55, HALF + 0.72, b5Y, 0.0, mats.steel, { radius: 0.01 });
  addSharpBox(struct, TOWER_W + 2.6, 0.05, 0.05, 0.5, b5Y + 1.08, HALF + 1.46, mats.steel);
  addSharpBox(struct, TOWER_W + 2.6, 0.04, 0.04, 0.5, b5Y + 0.56, HALF + 1.46, mats.steel);
  addSharpBox(struct, 0.05, 0.05, TOWER_W + 2.2, HALF + 1.46, b5Y + 1.08, 0.35, mats.steel);
  for (let px = -2.8; px <= 4.4; px += 1.44) addSharpBox(struct, 0.05, 1.08, 0.05, px, b5Y + 0.54, HALF + 1.46, mats.steel);

  // =========================================================================
  // LAYER 3: ELEVATOR — EXTERNALIZED PANORAMIC GLASS SHAFT (ANIMATED CAB!) & OPEN STAIR
  // =========================================================================
  const elev = layers.elevator;
  const ex = -4.25, ez = 1.7, ew = 2.3, eh = 24.8;
  for (const dx of [-ew / 2, ew / 2]) {
    for (const dz of [-ew / 2, ew / 2]) {
      addSharpBox(elev, 0.16, eh, 0.16, ex + dx, 0.28 + eh / 2, ez + dz, mats.steel);
    }
  }
  for (let sy = 2.6; sy <= eh; sy += 2.6) {
    addSharpBox(elev, ew + 0.08, 0.12, 0.12, ex, sy, ez + ew / 2, mats.steel);
    addSharpBox(elev, ew + 0.08, 0.12, 0.12, ex, sy, ez - ew / 2, mats.steel);
    addSharpBox(elev, 0.12, 0.12, ew + 0.08, ex - ew / 2, sy, ez, mats.steel);
  }
  addSharpBox(elev, ew - 0.12, eh - 0.4, ew - 0.12, ex, 0.28 + eh / 2, ez, mats.glass, false, false);
  addBeveledBox(elev, ew + 0.24, 0.46, ew + 0.24, ex, 0.28 + eh + 0.22, ez, mats.steel, { radius: 0.02 });
  addSharpBox(elev, 0.08, eh - 0.6, 0.08, ex, 0.28 + eh / 2, ez - 0.85, mats.lightSteel);
  addSharpBox(elev, 0.08, eh - 0.6, 0.08, ex, 0.28 + eh / 2, ez + 0.85, mats.lightSteel);

  // LIVE ANIMATED VERMILION & LUMINOUS GLASS LIFT CAB!
  const elevatorCab = new THREE.Group();
  elevatorCab.position.set(ex, 11.4, ez);
  addBeveledBox(elevatorCab, 1.78, 2.48, 1.78, 0, 0, 0, mats.vermilion, { radius: 0.02 });
  addSharpBox(elevatorCab, 1.56, 1.56, 1.84, 0, 0.14, 0, mats.lampGlow, false, false);
  addSharpBox(elevatorCab, 1.84, 1.56, 1.56, 0, 0.14, 0, mats.lampGlow, false, false);
  elev.add(elevatorCab);

  // Internal Open-Riser Diagonal Steel Staircase across all 6 floors
  for (let f = 0; f < FLOORS - 1; f++) {
    const yBase = 0.30 + f * FL_H;
    const even = f % 2 === 0;
    const steps = 14;
    for (let st = 0; st < steps; st++) {
      const t = st / (steps - 1);
      const sx = even ? -2.2 + t * 3.6 : 1.4 - t * 3.6;
      const sy = yBase + 0.22 + t * (FL_H - 0.32);
      addSharpBox(elev, 0.28, 0.05, 1.15, sx, sy, -1.75, mats.steel);
    }
    addStrut(
      elev,
      new THREE.Vector3(even ? -2.25 : 1.45, yBase + 0.15, -1.18),
      new THREE.Vector3(even ? 1.45 : -2.25, yBase + FL_H - 0.1, -1.18),
      0.12, 0.05, mats.steel,
    );
  }

  // =========================================================================
  // LAYER 4: ENVELOPE — INDUSTRIAL STEEL-SASH CURTAIN GLAZING & NEWSSTAND
  // =========================================================================
  const envGrp = layers.envelope;
  addSharpBox(envGrp, TOWER_W - 0.24, ROOF_Y - 0.3, TOWER_W - 0.24, 0, 0.28 + ROOF_Y / 2, 0, mats.glass, false, false);

  const mulGeo = new THREE.BoxGeometry(0.055, ROOF_Y - 0.4, 0.055);
  const mulPts: [number, number][] = [];
  for (const m of [-2.0, -1.0, 1.0, 2.0]) {
    mulPts.push([m, HALF - 0.08], [m, -HALF + 0.08], [HALF - 0.08, m], [-HALF + 0.08, m]);
  }
  const mulInst = new THREE.InstancedMesh(mulGeo, mats.steel, mulPts.length);
  const dm = new THREE.Object3D();
  mulPts.forEach(([mx, mz], idx) => {
    dm.position.set(mx, 0.28 + ROOF_Y / 2, mz);
    dm.updateMatrix();
    mulInst.setMatrixAt(idx, dm.matrix);
  });
  mulInst.instanceMatrix.needsUpdate = true;
  envGrp.add(mulInst);

  for (let f = 0; f < FLOORS; f++) {
    for (const hFrac of [0.34, 0.68]) {
      const ty = 0.28 + (f + hFrac) * FL_H;
      addSharpBox(envGrp, TOWER_W - 0.1, 0.05, 0.06, 0, ty, HALF - 0.08, mats.steel, false, false);
      addSharpBox(envGrp, TOWER_W - 0.1, 0.05, 0.06, 0, ty, -HALF + 0.08, mats.steel, false, false);
      addSharpBox(envGrp, 0.06, 0.05, TOWER_W - 0.1, HALF - 0.08, ty, 0, mats.steel, false, false);
      addSharpBox(envGrp, 0.06, 0.05, TOWER_W - 0.1, -HALF + 0.08, ty, 0, mats.steel, false, false);
    }
  }
  addBeveledBox(envGrp, 3.85, 0.16, 1.48, 1.2, 3.35, HALF + 0.72, mats.steel, { radius: 0.01 });
  addBeveledBox(envGrp, 1.48, 0.16, 3.45, HALF + 0.72, 3.35, 1.2, mats.steel, { radius: 0.01 });
  // Authentic 1924 Constructivist glazed double steel entrance door with brushed pull bars & kickplate!
  const dx = 1.65, dz = HALF + 0.02;
  addSharpBox(envGrp, 1.56, 0.10, 0.12, dx, 2.74, dz, mats.steel); // head transom
  addSharpBox(envGrp, 0.09, 2.70, 0.12, dx - 0.74, 1.40, dz, mats.steel); // left jamb
  addSharpBox(envGrp, 0.09, 2.70, 0.12, dx + 0.74, 1.40, dz, mats.steel); // right jamb
  addSharpBox(envGrp, 0.07, 2.62, 0.10, dx, 1.38, dz, mats.steel); // center meeting stile
  addSharpBox(envGrp, 1.42, 0.44, 0.09, dx, 0.30, dz, mats.steel); // lower steel kickplate
  addSharpBox(envGrp, 1.42, 0.06, 0.09, dx, 1.26, dz, mats.steel); // mid push-rail
  addSharpBox(envGrp, 1.38, 2.12, 0.04, dx, 1.60, dz, mats.glass, false, false); // clear door glazing
  addSharpBox(envGrp, 0.032, 0.68, 0.032, dx - 0.11, 1.26, dz + 0.09, mats.lightSteel); // left pull bar
  addSharpBox(envGrp, 0.032, 0.68, 0.032, dx + 0.11, 1.26, dz + 0.09, mats.lightSteel); // right pull bar

  // =========================================================================
  // LAYER 5: INTERIOR — VERTICAL PROGRAM: KIOSK, LIBRARY & EDITORIAL FLOORS
  // =========================================================================
  const interior = layers.interior;
  for (let f = 0; f <= FLOORS; f++) {
    const fy = 0.30 + f * FL_H;
    addSharpBox(interior, TOWER_W - 0.28, 0.22, TOWER_W - 0.28, 0, fy, 0, mats.slab, true, true);
  }
  addBeveledBox(interior, 3.6, 1.05, 0.85, -0.4, 0.92, 1.75, mats.oak, { radius: 0.015 });
  addSharpBox(interior, 3.2, 0.45, 0.42, -0.4, 1.65, 1.85, mats.lampGlow, false, false);

  const f2Y = 0.30 + FL_H;
  addBeveledBox(interior, 4.6, 2.6, 0.45, 0, f2Y + 1.4, -2.55, mats.oak, { radius: 0.015 });
  addBeveledBox(interior, 3.4, 0.78, 1.25, 0.2, f2Y + 0.48, 0.8, mats.oak, { radius: 0.015 });

  for (const fl of [2, 3, 4]) {
    const fy = 0.30 + fl * FL_H;
    addBeveledBox(interior, 3.8, 0.76, 1.15, 0.2, fy + 0.48, 1.1, mats.oak, { radius: 0.015 });
    addBeveledBox(interior, 2.8, 0.76, 0.95, 0.6, fy + 0.48, -0.4, mats.oak, { radius: 0.015 });
    addSharpBox(interior, 3.8, 0.08, 0.55, 0, fy + FL_H - 0.24, 0.5, mats.lampGlow, false, false);
    const pl = new THREE.PointLight('#ffd58c', 6.0, 14, 1.8);
    pl.position.set(0.2, fy + 2.3, 0.4);
    interior.add(pl);
    roomLights.push(pl);
  }
  const f5Y = 0.30 + 5 * FL_H;
  addBeveledBox(interior, 4.4, FL_H - 0.2, 4.4, -0.5, f5Y + FL_H / 2, -0.5, mats.brick, { radius: 0.02 });

  // =========================================================================
  // LAYER 6: MEDIA — «ЛЕНИНГРАДСКАЯ ПРАВДА» SIGNBOARD, LIVE CLOCK & ROTATING BOARD
  // =========================================================================
  const media = layers.media;
  const signY = b5Y + 0.45;
  addBeveledBox(media, 6.94, 1.26, 0.16, 0.5, signY, HALF + 1.56, mats.steel, { radius: 0.01 });
  const sFace = new THREE.Mesh(new THREE.PlaneGeometry(6.72, 1.10), mats.sign);
  sFace.position.set(0.5, signY, HALF + 1.66);
  media.add(sFace);

  addBeveledBox(media, 0.16, 1.26, 6.54, HALF + 1.56, signY, 0.2, mats.steel, { radius: 0.01 });
  const eFace = new THREE.Mesh(new THREE.PlaneGeometry(6.32, 1.10), mats.sign);
  eFace.rotation.y = Math.PI / 2;
  eFace.position.set(HALF + 1.66, signY, 0.2);
  media.add(eFace);

  // Live 1.75 m Public Station Clock with physical 3D moving minute & hour hands!
  const clockY = b5Y + 2.35;
  const clockDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.28, 32), mats.steel);
  clockDrum.rotation.x = Math.PI / 2;
  clockDrum.position.set(-1.35, clockY, HALF + 0.25);
  clockDrum.castShadow = true;
  media.add(clockDrum);
  const clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.86, 32), mats.clockFace);
  clockFace.position.set(-1.35, clockY, HALF + 0.40);
  media.add(clockFace);

  // 3D hour hand + live rotating minute hand
  const hourPivot = new THREE.Group();
  hourPivot.position.set(-1.35, clockY, HALF + 0.42);
  hourPivot.rotation.z = 0.85;
  addSharpBox(hourPivot, 0.07, 0.48, 0.025, 0, 0.18, 0, mats.steel, false, false);
  media.add(hourPivot);

  const clockMinuteHand = new THREE.Group();
  clockMinuteHand.position.set(-1.35, clockY, HALF + 0.44);
  addSharpBox(clockMinuteHand, 0.045, 0.68, 0.025, 0, 0.28, 0, mats.vermilion, false, false);
  media.add(clockMinuteHand);

  // LIVE ROTATING Constructivist Agitprop Bulletin Frame on Rooftop Gantry («ПРАВДА · 1924»)!
  const rotatingBoard = new THREE.Group();
  rotatingBoard.position.set(-1.6, 0.28 + ROOF_Y + 2.1, -1.4);
  addSharpBox(rotatingBoard, 0.14, 3.8, 0.14, 0, -0.3, 0, mats.lightSteel);
  addBeveledBox(rotatingBoard, 3.04, 2.04, 0.14, 0, 0.2, 0, mats.steel, { radius: 0.02 });
  const agFront = new THREE.Mesh(new THREE.PlaneGeometry(2.90, 1.90), mats.agitprop);
  agFront.position.set(0, 0.2, 0.08);
  rotatingBoard.add(agFront);
  const agBack = new THREE.Mesh(new THREE.PlaneGeometry(2.90, 1.90), mats.agitprop);
  agBack.rotation.y = Math.PI;
  agBack.position.set(0, 0.2, -0.08);
  rotatingBoard.add(agBack);
  media.add(rotatingBoard);

  // =========================================================================
  // LAYER 7: CROWN — LATTICE RADIO MAST, SWEEPING SEARCHLIGHT & LOUDSPEAKERS
  // =========================================================================
  const crown = layers.crown;
  const mBaseY = gantryY;
  const mH = 10.4;
  const mBays = 6;
  const mBayH = mH / mBays;
  const mCx = -0.6, mCz = -0.4;
  const mastPt = (lvl: number, sx: number, sz: number) => {
    const f = lvl / mBays;
    const r = 1.05 * (1 - f * 0.72);
    return new THREE.Vector3(mCx + sx * r, mBaseY + lvl * mBayH, mCz + sz * r);
  };
  const mCorners: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (const [sx, sz] of mCorners) addStrut(crown, mastPt(0, sx, sz), mastPt(mBays, sx, sz), 0.11, 0.11, mats.steel);
  for (let l = 0; l < mBays; l++) {
    for (let c = 0; c < 4; c++) {
      const [sx0, sz0] = mCorners[c];
      const [sx1, sz1] = mCorners[(c + 1) % 4];
      const a0 = mastPt(l, sx0, sz0), b0 = mastPt(l, sx1, sz1);
      const a1 = mastPt(l + 1, sx0, sz0), b1 = mastPt(l + 1, sx1, sz1);
      addStrut(crown, a0, b0, 0.07, 0.07, mats.steel);
      addStrut(crown, a0, b1, 0.06, 0.06, mats.steel);
      addStrut(crown, b0, a1, 0.06, 0.06, mats.steel);
    }
  }
  addSharpBox(crown, 3.6, 0.06, 0.06, mCx, mBaseY + mH - 0.8, mCz, mats.lightSteel);
  addSharpBox(crown, 0.06, 0.06, 2.8, mCx, mBaseY + mH - 1.6, mCz, mats.lightSteel);
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 2.2, 8), mats.lightSteel);
  spire.position.set(mCx, mBaseY + mH + 1.1, mCz);
  crown.add(spire);

  // SWEEPING ROOFTOP CONSTRUCTIVIST SKY SEARCHLIGHT WITH SMOOTH COAXIAL VOLUMETRIC BEAM!
  const slX = 1.9, slY = gantryY + 0.14, slZ = 1.9;
  addBeveledBox(crown, 0.92, 0.36, 0.92, slX, slY + 0.18, slZ, mats.steel, { radius: 0.02 });
  const searchlightHead = new THREE.Group();
  searchlightHead.position.set(slX, slY + 0.90, slZ);
  addSharpBox(searchlightHead, 0.12, 1.10, 0.12, -0.52, 0, 0, mats.steel);
  addSharpBox(searchlightHead, 0.12, 1.10, 0.12, 0.52, 0, 0, mats.steel);
  // Single coaxial tilt pivot so drum, lens, and fading volumetric beam ALWAYS point in the exact same skyward direction!
  const tiltPivot = new THREE.Group();
  tiltPivot.position.set(0, 0.42, 0);
  tiltPivot.rotation.x = 0.62;
  const slDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.96, 24), mats.steel);
  slDrum.castShadow = true;
  tiltPivot.add(slDrum);
  const slRim = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.055, 10, 24), mats.lightSteel);
  slRim.rotation.x = Math.PI / 2;
  slRim.position.y = 0.48;
  tiltPivot.add(slRim);
  const slLens = new THREE.Mesh(new THREE.CircleGeometry(0.61, 24), mats.searchLens);
  slLens.rotation.x = -Math.PI / 2;
  slLens.position.y = 0.49;
  tiltPivot.add(slLens);
  // Open-ended expanding light cone fading smoothly to zero alpha along its length!
  const slBeam = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 0.58, 17.5, 28, 1, true), mats.searchBeam);
  slBeam.position.y = 0.49 + 8.75;
  tiltPivot.add(slBeam);
  searchlightHead.add(tiltPivot);
  crown.add(searchlightHead);

  // Acoustic Broadcast Loudspeakers on the 6th-Floor Gallery Corner
  for (const ang of [0.35, 1.15]) {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.62, 16, 1, true), mats.vermilion);
    horn.position.set(HALF + 1.38, b5Y + 1.38, HALF + 1.38);
    horn.rotation.set(Math.PI / 2.2, 0, -ang);
    crown.add(horn);
  }

  return { roomLights, elevatorCab, rotatingBoard, searchlightHead, clockMinuteHand };
}
