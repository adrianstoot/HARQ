import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import { addBeveledBox, addSharpBox } from '@/three/shared/archvizStreetKit';
import { PENT_H, PYLON_COORDS, SLAB_H, SLAB_Y } from './wolkenbugelConstants';

export interface WolkenbugelMaterials {
  concrete: THREE.MeshStandardMaterial;
  deckConcrete: THREE.MeshStandardMaterial;
  darkSteel: THREE.MeshStandardMaterial;
  railSteel: THREE.MeshStandardMaterial;
  graniteTrim: THREE.MeshStandardMaterial;
  glass: THREE.MeshPhysicalMaterial;
  vermilion: THREE.MeshStandardMaterial;
  tramCream: THREE.MeshStandardMaterial;
  tramRed: THREE.MeshStandardMaterial;
  banner: THREE.MeshStandardMaterial;
  glowStrip: THREE.MeshStandardMaterial;
  beacon: THREE.MeshStandardMaterial;
}

export interface WolkenbugelArchResult {
  officeLights: THREE.PointLight[];
  elevatorCabs: { mesh: THREE.Group; phase: number }[];
  movingTrams: { grp: THREE.Group; axis: 'x' | 'z'; dir: 1 | -1; baseOffset: number; fixedCoord: number; speed: number }[];
}

/** Authentic Constructivist Rooftop Signboard Texture («ВОЛКЕНБЮГЕЛЬ · 1925») */
export function createWolkenBannerTexture(pbr: ArchvizPhotoPbrLibrary): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 192;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1b1e22';
  ctx.fillRect(0, 0, 1024, 192);
  ctx.fillStyle = '#c42419';
  ctx.fillRect(0, 0, 152, 192);
  ctx.fillStyle = '#efe8d8';
  ctx.font = '900 84px "Arial Black", "Helvetica Neue", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ВОЛКЕНБЮГЕЛЬ', 588, 98);
  const tex = pbr.trackTexture(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Builds Layers 2–7 of El Lissitzky & Emil Roth's Wolkenbügel (1924–1925):
 *  - Layer 2: Grooved steel tramways, 3 LIVE animated vintage 1920s Moscow electric tramcars & subterranean Metro canopy
 *  - Layer 3: 3 Monumental 50 m board-formed concrete & glass elevator piers with 6 LIVE animated glowing Constructivist lift cabs
 *  - Layer 4: Elevated L-shaped 3-story riveted steel X-braced bridge trusses (+50 to +64 m) + coffered underside wind bracing
 *  - Layer 5: Sky-mirror plate-glass curtain walls, instanced steel mullions & +64 m rooftop balustrade terrace
 *  - Layer 6: 3 suspended concrete office decks, drafting tables, interior partitions & warm linear lighting
 *  - Layer 7: Constructivist «ВОЛКЕНБЮГЕЛЬ» rooftop signboard, vermilion penthouse bands & pulsing red aviation beacons
 */
export function buildWolkenbugelArchitecture(
  layers: Record<string, THREE.Group>,
  mats: WolkenbugelMaterials,
): WolkenbugelArchResult {
  const officeLights: THREE.PointLight[] = [];
  const elevatorCabs: { mesh: THREE.Group; phase: number }[] = [];
  const movingTrams: WolkenbugelArchResult['movingTrams'] = [];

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
  // LAYER 2: TRANSIT — GROOVED TRAM TRACKS, ANIMATED 1920s MOSCOW TRAMCARS & METRO
  // =========================================================================
  const transit = layers.transit;
  for (const off of [-3.2, -1.7, 1.7, 3.2]) {
    addSharpBox(transit, 240, 0.05, 0.14, 0, 0.025, off + 6, mats.railSteel, false, true);
    addSharpBox(transit, 0.14, 0.05, 240, off + 2, 0.025, 0, mats.railSteel, false, true);
  }

  const buildMoscowTram = (
    axis: 'x' | 'z',
    dir: 1 | -1,
    baseOffset: number,
    fixedCoord: number,
    speed: number,
  ) => {
    const tg = new THREE.Group();
    if (axis === 'x') {
      tg.position.set(baseOffset, 0.08, fixedCoord);
      tg.rotation.y = dir > 0 ? 0 : Math.PI;
    } else {
      tg.position.set(fixedCoord, 0.08, baseOffset);
      tg.rotation.y = dir > 0 ? -Math.PI / 2 : Math.PI / 2;
    }
    addSharpBox(tg, 11.2, 0.72, 2.35, 0, 0.56, 0, mats.darkSteel);
    addBeveledBox(tg, 11.6, 1.15, 2.52, 0, 1.38, 0, mats.tramRed, { radius: 0.04 });
    addBeveledBox(tg, 11.4, 1.25, 2.46, 0, 2.54, 0, mats.tramCream, { radius: 0.03 });
    addSharpBox(tg, 10.6, 0.96, 2.50, 0, 2.54, 0, mats.glass, false, false);
    for (let w = -4.5; w <= 4.5; w += 1.5) {
      addSharpBox(tg, 0.12, 1.15, 2.52, w, 2.54, 0, mats.tramCream);
    }
    addBeveledBox(tg, 11.8, 0.28, 2.58, 0, 3.28, 0, mats.darkSteel, { radius: 0.03 });
    addBeveledBox(tg, 7.6, 0.24, 1.45, 0, 3.52, 0, mats.tramCream, { radius: 0.02 });
    addStrut(tg, new THREE.Vector3(0, 3.62, 0), new THREE.Vector3(0.8, 5.15, 0), 0.05, 0.05, mats.railSteel);
    addStrut(tg, new THREE.Vector3(0, 3.62, 0), new THREE.Vector3(-0.8, 5.15, 0), 0.05, 0.05, mats.railSteel);
    addSharpBox(tg, 0.08, 0.06, 1.6, 0, 5.18, 0, mats.railSteel);
    addSharpBox(tg, 0.12, 0.34, 0.34, 5.82, 1.32, 0, mats.glowStrip, false, false);
    transit.add(tg);
    movingTrams.push({ grp: tg, axis, dir, baseOffset, fixedCoord, speed });
  };
  buildMoscowTram('x', 1, -24, 8.45, 4.2);
  buildMoscowTram('x', -1, 34, 3.55, 3.6);
  buildMoscowTram('z', 1, 24, 4.45, 3.4);

  // Overhead catenary poles & steel power wires
  for (const px of [-46, -12, 22, 56]) {
    addSharpBox(transit, 0.22, 7.2, 0.22, px, 3.6, 13.5, mats.darkSteel);
    addSharpBox(transit, 0.12, 0.12, 14.5, px, 6.2, 6.5, mats.darkSteel);
  }
  addSharpBox(transit, 180, 0.04, 0.04, 0, 5.45, 8.45, mats.darkSteel, false, false);
  addSharpBox(transit, 180, 0.04, 0.04, 0, 5.45, 3.55, mats.darkSteel, false, false);

  // Subterranean Moscow Metro Entry Canopy integrated into Pylon A (-32, -16)!
  addBeveledBox(transit, 12.6, 0.34, 5.2, -32, 4.4, -7.2, mats.darkSteel, { radius: 0.02 });
  addBeveledBox(transit, 11.4, 0.22, 3.6, -32, 0.14, -7.2, mats.deckConcrete, { radius: 0.02, cast: false });
  addBeveledBox(transit, 3.4, 0.88, 0.20, -32, 4.98, -4.65, mats.vermilion, { radius: 0.02 });

  // =========================================================================
  // LAYER 3: PYLONS — 3 MONUMENTAL 50 m CONCRETE & GLASS VERTICAL TRANSIT PIERS
  // =========================================================================
  const pylons = layers.pylons;
  PYLON_COORDS.forEach((p, idx) => {
    const totalH = SLAB_Y + SLAB_H + PENT_H;
    addBeveledBox(pylons, 11.4, 1.4, 15.2, p.x, 0.7, p.z, mats.graniteTrim, { radius: 0.03 });

    for (const fx of [-4.1, 4.1]) {
      for (const fz of [-5.8, 5.8]) {
        addBeveledBox(pylons, 2.2, totalH, 2.6, p.x + fx, totalH / 2, p.z + fz, mats.concrete, { radius: 0.04 });
      }
    }
    addSharpBox(pylons, 2.6, totalH, 6.2, p.x, totalH / 2, p.z, mats.concrete);

    // Full-height transparent glazed elevator shafts
    addSharpBox(pylons, 5.8, SLAB_Y + SLAB_H, 13.8, p.x, (SLAB_Y + SLAB_H) / 2, p.z, mats.glass, false, false);
    addSharpBox(pylons, 9.8, SLAB_Y + SLAB_H, 9.0, p.x, (SLAB_Y + SLAB_H) / 2, p.z, mats.glass, false, false);

    // Steel floor-landing transoms every 4.2 m up the 50 m shafts
    for (let ly = 4.2; ly < SLAB_Y; ly += 4.2) {
      addSharpBox(pylons, 10.4, 0.24, 14.2, p.x, ly, p.z, mats.darkSteel);
    }

    // Twin LIVE ANIMATED GLOWING CONSTRUCTIVIST LIFT CABS ascending/descending inside each glazed pier!
    for (const side of [-1, 1]) {
      const cab = new THREE.Group();
      cab.position.set(p.x, 26.0, p.z + side * 4.4);
      addBeveledBox(cab, 2.2, 3.3, 2.2, 0, 0, 0, mats.vermilion, { radius: 0.03 });
      addSharpBox(cab, 2.0, 2.3, 2.32, 0, 0.1, 0, mats.glowStrip, false, false);
      pylons.add(cab);
      elevatorCabs.push({ mesh: cab, phase: idx * 2.1 + (side > 0 ? 0 : Math.PI) });
    }

    // Mechanical lift-motor penthouse crowning each pylon (+64 to +69.8 m)
    addBeveledBox(pylons, 10.6, PENT_H, 14.4, p.x, SLAB_Y + SLAB_H + PENT_H / 2, p.z, mats.concrete, { radius: 0.04 });
    addBeveledBox(pylons, 11.1, 0.48, 14.9, p.x, totalH + 0.22, p.z, mats.darkSteel, { radius: 0.02 });
  });

  // =========================================================================
  // LAYER 4: STRUCTURE — ELEVATED L-SHAPED X-BRACED STEEL BRIDGE TRUSSES (+50 TO +64 m)
  // =========================================================================
  const struct = layers.structure;
  const buildTrussBar = (
    x0: number, x1: number,
    z0: number, z1: number,
    axis: 'x' | 'z',
    bayCount: number,
  ) => {
    const len = axis === 'x' ? x1 - x0 : z1 - z0;
    const wid = axis === 'x' ? z1 - z0 : x1 - x0;
    const cx = (x0 + x1) / 2;
    const cz = (z0 + z1) / 2;
    const yBot = SLAB_Y;
    const yTop = SLAB_Y + SLAB_H;
    const yMid1 = SLAB_Y + SLAB_H / 3;
    const yMid2 = SLAB_Y + (SLAB_H * 2) / 3;

    for (const side of [-wid / 2, wid / 2]) {
      for (const cy of [yBot, yTop]) {
        if (axis === 'x') addBeveledBox(struct, len + 0.8, 0.96, 0.96, cx, cy, cz + side, mats.darkSteel, { radius: 0.03 });
        else addBeveledBox(struct, 0.96, 0.96, len + 0.8, cx + side, cy, cz, mats.darkSteel, { radius: 0.03 });
      }
      for (const cy of [yMid1, yMid2]) {
        if (axis === 'x') addSharpBox(struct, len, 0.45, 0.56, cx, cy, cz + side, mats.darkSteel);
        else addSharpBox(struct, 0.56, 0.45, len, cx + side, cy, cz, mats.darkSteel);
      }
    }

    const bayLen = len / bayCount;
    for (let i = 0; i <= bayCount; i++) {
      const s = (axis === 'x' ? x0 : z0) + i * bayLen;
      for (const side of [-wid / 2, wid / 2]) {
        if (axis === 'x') addSharpBox(struct, 0.72, SLAB_H, 0.72, s, (yBot + yTop) / 2, cz + side, mats.darkSteel);
        else addSharpBox(struct, 0.72, SLAB_H, 0.72, cx + side, (yBot + yTop) / 2, s, mats.darkSteel);
      }
      if (axis === 'x') addSharpBox(struct, 0.65, 0.88, wid, s, yBot, cz, mats.darkSteel);
      else addSharpBox(struct, wid, 0.88, 0.65, cx, yBot, s, mats.darkSteel);

      if (i < bayCount) {
        const sNext = s + bayLen;
        for (const side of [-wid / 2, wid / 2]) {
          const p00 = axis === 'x' ? new THREE.Vector3(s, yBot, cz + side) : new THREE.Vector3(cx + side, yBot, s);
          const p01 = axis === 'x' ? new THREE.Vector3(sNext, yBot, cz + side) : new THREE.Vector3(cx + side, yBot, sNext);
          const p10 = axis === 'x' ? new THREE.Vector3(s, yTop, cz + side) : new THREE.Vector3(cx + side, yTop, s);
          const p11 = axis === 'x' ? new THREE.Vector3(sNext, yTop, cz + side) : new THREE.Vector3(cx + side, yTop, sNext);
          addStrut(struct, p00, p11, 0.42, 0.36, mats.darkSteel);
          addStrut(struct, p10, p01, 0.42, 0.36, mats.darkSteel);
        }
        const u00 = axis === 'x' ? new THREE.Vector3(s, yBot - 0.1, cz - wid / 2) : new THREE.Vector3(cx - wid / 2, yBot - 0.1, s);
        const u01 = axis === 'x' ? new THREE.Vector3(sNext, yBot - 0.1, cz + wid / 2) : new THREE.Vector3(cx + wid / 2, yBot - 0.1, sNext);
        const u10 = axis === 'x' ? new THREE.Vector3(s, yBot - 0.1, cz + wid / 2) : new THREE.Vector3(cx + wid / 2, yBot - 0.1, s);
        const u11 = axis === 'x' ? new THREE.Vector3(sNext, yBot - 0.1, cz - wid / 2) : new THREE.Vector3(cx - wid / 2, yBot - 0.1, sNext);
        addStrut(struct, u00, u01, 0.28, 0.28, mats.darkSteel);
        addStrut(struct, u10, u11, 0.28, 0.28, mats.darkSteel);
      }
    }
    for (const endS of [axis === 'x' ? x0 : z0, axis === 'x' ? x1 : z1]) {
      const e00 = axis === 'x' ? new THREE.Vector3(endS, yBot, cz - wid / 2) : new THREE.Vector3(cx - wid / 2, yBot, endS);
      const e01 = axis === 'x' ? new THREE.Vector3(endS, yBot, cz + wid / 2) : new THREE.Vector3(cx + wid / 2, yBot, endS);
      const e10 = axis === 'x' ? new THREE.Vector3(endS, yTop, cz - wid / 2) : new THREE.Vector3(cx - wid / 2, yTop, endS);
      const e11 = axis === 'x' ? new THREE.Vector3(endS, yTop, cz + wid / 2) : new THREE.Vector3(cx + wid / 2, yTop, endS);
      addStrut(struct, e00, e11, 0.36, 0.36, mats.darkSteel);
      addStrut(struct, e10, e01, 0.36, 0.36, mats.darkSteel);
    }
  };

  buildTrussBar(-68, 66, -25, -7, 'x', 11);
  buildTrussBar(-41, -23, -7, 55, 'z', 5);

  // =========================================================================
  // LAYER 5: ENVELOPE — 3-STORY SKY-MIRROR CURTAIN WALL & ROOF TERRACE
  // =========================================================================
  const envGrp = layers.envelope;
  addSharpBox(envGrp, 133.2, SLAB_H - 1.1, 17.2, -1, SLAB_Y + SLAB_H / 2, -16, mats.glass, false, false);
  addSharpBox(envGrp, 17.2, SLAB_H - 1.1, 61.6, -32, SLAB_Y + SLAB_H / 2, 24, mats.glass, false, false);

  const mullionGeo = new THREE.BoxGeometry(0.14, SLAB_H - 1.0, 0.14);
  const mullPos: [number, number][] = [];
  for (let x = -66; x <= 64; x += 3.05) mullPos.push([x, -24.6], [x, -7.4]);
  for (let z = -5; z <= 53; z += 3.1) mullPos.push([-40.6, z], [-23.4, z]);
  const mullInst = new THREE.InstancedMesh(mullionGeo, mats.darkSteel, mullPos.length);
  const dm = new THREE.Object3D();
  mullPos.forEach(([mx, mz], idx) => {
    dm.position.set(mx, SLAB_Y + SLAB_H / 2, mz);
    dm.updateMatrix();
    mullInst.setMatrixAt(idx, dm.matrix);
  });
  mullInst.instanceMatrix.needsUpdate = true;
  envGrp.add(mullInst);

  addBeveledBox(envGrp, 134.2, 0.44, 18.2, -1, SLAB_Y + SLAB_H + 0.18, -16, mats.deckConcrete, { radius: 0.03 });
  addBeveledBox(envGrp, 18.2, 0.44, 62.2, -32, SLAB_Y + SLAB_H + 0.18, 24, mats.deckConcrete, { radius: 0.03 });
  const rY = SLAB_Y + SLAB_H + 1.35;
  addSharpBox(envGrp, 134.0, 0.10, 0.10, -1, rY, -24.9, mats.darkSteel);
  addSharpBox(envGrp, 134.0, 0.10, 0.10, -1, rY, -7.1, mats.darkSteel);
  addSharpBox(envGrp, 0.10, 0.10, 18.0, -67.9, rY, -16, mats.darkSteel);
  addSharpBox(envGrp, 0.10, 0.10, 18.0, 65.9, rY, -16, mats.darkSteel);
  addSharpBox(envGrp, 0.10, 0.10, 62.0, -40.9, rY, 24, mats.darkSteel);
  addSharpBox(envGrp, 0.10, 0.10, 62.0, -23.1, rY, 24, mats.darkSteel);
  addSharpBox(envGrp, 18.0, 0.10, 0.10, -32, rY, 54.9, mats.darkSteel);

  // =========================================================================
  // LAYER 6: INTERIOR — 3 SUSPENDED OFFICE PLATES & LINEAR LIGHTING
  // =========================================================================
  const interior = layers.interior;
  const floors = [SLAB_Y + 0.45, SLAB_Y + SLAB_H / 3 + 0.1, SLAB_Y + (SLAB_H * 2) / 3 + 0.1];
  for (const fy of floors) {
    addSharpBox(interior, 132.8, 0.36, 16.8, -1, fy, -16, mats.deckConcrete, true, true);
    addSharpBox(interior, 16.8, 0.36, 61.2, -32, fy, 24, mats.deckConcrete, true, true);
    addSharpBox(interior, 124.0, 0.12, 1.4, -1, fy + 3.85, -16, mats.glowStrip, false, false);
    addSharpBox(interior, 1.4, 0.12, 54.0, -32, fy + 3.85, 24, mats.glowStrip, false, false);
  }
  for (const xPart of [-52, -12, 12, 48]) {
    addSharpBox(interior, 0.24, 3.8, 9.5, xPart, SLAB_Y + 6.8, -16, mats.graniteTrim);
  }
  for (const lx of [-48, 0, 48]) {
    const pl = new THREE.PointLight('#ffdf9e', 14.0, 52, 1.65);
    pl.position.set(lx, SLAB_Y + 7.2, -16);
    interior.add(pl);
    officeLights.push(pl);
  }

  // =========================================================================
  // LAYER 7: GRAPHICS — ROOFTOP «ВОЛКЕНБЮГЕЛЬ» SIGN & AVIATION BEACONS
  // =========================================================================
  const gfx = layers.graphics;
  addBeveledBox(gfx, 36.2, 4.44, 0.46, 0, SLAB_Y + SLAB_H + 3.2, -7.4, mats.darkSteel, { radius: 0.02 });
  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(35.2, 3.9), mats.banner);
  signFace.position.set(0, SLAB_Y + SLAB_H + 3.2, -7.14);
  gfx.add(signFace);
  const signBack = new THREE.Mesh(new THREE.PlaneGeometry(35.2, 3.9), mats.banner);
  signBack.rotation.y = Math.PI;
  signBack.position.set(0, SLAB_Y + SLAB_H + 3.2, -7.66);
  gfx.add(signBack);

  for (const p of PYLON_COORDS) {
    const topY = SLAB_Y + SLAB_H + PENT_H;
    addBeveledBox(gfx, 10.9, 0.88, 14.7, p.x, topY - 1.1, p.z, mats.vermilion, { radius: 0.02 });
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 7.5, 10), mats.darkSteel);
    mast.position.set(p.x, topY + 3.75, p.z);
    gfx.add(mast);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 12), mats.beacon);
    beacon.position.set(p.x, topY + 7.65, p.z);
    gfx.add(beacon);
  }

  return { officeLights, elevatorCabs, movingTrams };
}
