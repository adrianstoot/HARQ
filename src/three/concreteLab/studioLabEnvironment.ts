import * as THREE from 'three';
import type { ConcreteLabMats } from './materials';

/* ============================================================================
 * HARQ · PHOTOREALISTIC ARCHITECTURAL CONCRETE & MATERIALS TESTING LABORATORY
 * Full enclosed industrial-university testing lab (ETSIE / Eduardo Torroja
 * style): epoxy-sealed concrete floor with expansion joints & yellow safety
 * bay markings, ceramic wainscot & board-formed concrete walls, steel-mullion
 * daylight windows, overhead I-beam trusses + linear LED bars, stainless lab
 * benches, UNE-EN sieve stack, curing tank, cylinder specimen rack, gantry
 * crane rail, and floating studio dust motes.
 * ============================================================================ */

function rngFactory(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeFloorTexture(dark: boolean): { map: THREE.CanvasTexture; rough: THREE.CanvasTexture } {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d')!;

  const rc = document.createElement('canvas');
  rc.width = 512;
  rc.height = 512;
  const rctx = rc.getContext('2d')!;

  const rng = rngFactory(99104);
  ctx.fillStyle = dark ? '#242933' : '#c6c9ce';
  ctx.fillRect(0, 0, 1024, 1024);
  rctx.fillStyle = '#909090';
  rctx.fillRect(0, 0, 512, 512);

  // Subtle industrial troweled epoxy-concrete mottling
  for (let i = 0; i < 420; i++) {
    const x = rng() * 1024;
    const y = rng() * 1024;
    const r = 24 + rng() * 88;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const bright = rng() > 0.5;
    g.addColorStop(0, dark
      ? (bright ? 'rgba(65,74,90,0.09)' : 'rgba(12,15,20,0.12)')
      : (bright ? 'rgba(235,237,240,0.16)' : 'rgba(148,154,164,0.12)'));
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);

    const rv = Math.floor(110 + rng() * 85);
    rctx.fillStyle = `rgba(${rv},${rv},${rv},0.22)`;
    rctx.beginPath();
    rctx.arc(x * 0.5, y * 0.5, r * 0.5, 0, Math.PI * 2);
    rctx.fill();
  }

  // Fine mineral grain speckles
  for (let i = 0; i < 16000; i++) {
    const x = rng() * 1024;
    const y = rng() * 1024;
    const v = dark ? Math.floor(28 + rng() * 42) : Math.floor(165 + rng() * 55);
    ctx.fillStyle = `rgba(${v},${v + 2},${v + 5},0.25)`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Expansion joint saw-cut grid (2x2 slabs per tile)
  ctx.strokeStyle = dark ? 'rgba(8,10,14,0.75)' : 'rgba(92,98,108,0.48)';
  ctx.lineWidth = 3;
  for (const p of [0, 512]) {
    ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, 1024); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(1024, p); ctx.stroke();
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(4, 4);
  map.anisotropy = 8;
  map.colorSpace = THREE.SRGBColorSpace;

  const rough = new THREE.CanvasTexture(rc);
  rough.wrapS = rough.wrapT = THREE.RepeatWrapping;
  rough.repeat.set(4, 4);
  rough.anisotropy = 4;

  return { map, rough };
}

function makeHazardStripeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#e5a920';
  ctx.fillRect(0, 0, 256, 64);
  ctx.fillStyle = '#14171d';
  for (let x = -64; x < 320; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 18, 0);
    ctx.lineTo(x + 42, 64);
    ctx.lineTo(x + 24, 64);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeLabWallSignTexture(title: string, subtitle: string, accent: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#11161f';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 236);
  ctx.fillStyle = accent;
  ctx.fillRect(10, 10, 492, 46);
  ctx.fillStyle = '#0c0f14';
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillText('HARQ · LABORATORIO DE MATERIALES', 28, 41);
  ctx.fillStyle = '#f1f5f9';
  ctx.font = '700 32px system-ui, sans-serif';
  ctx.fillText(title, 28, 118);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 20px monospace';
  ctx.fillText(subtitle, 28, 164);
  ctx.fillStyle = accent;
  ctx.font = '600 17px monospace';
  ctx.fillText('RD 470/2021 · UNE-EN 12350 · UNE-EN 12390 · ISO 6892', 28, 218);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeTileWallTexture(dark: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = dark ? '#202631' : '#d5d8de';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = dark ? 'rgba(10,13,18,0.65)' : 'rgba(130,138,148,0.45)';
  ctx.lineWidth = 2;
  for (let y = 0; y <= 512; y += 64) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
  }
  for (let x = 0; x <= 512; x += 128) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface StudioLabEnvHandle {
  group: THREE.Group;
  update: (t: number) => void;
  dispose: () => void;
}

export function buildStudioLabEnvironment(dark: boolean, mats: ConcreteLabMats): StudioLabEnvHandle {
  const group = new THREE.Group();
  const ownedGeos: THREE.BufferGeometry[] = [];
  const ownedMats: THREE.Material[] = [];
  const ownedTex: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => { ownedGeos.push(g); return g; };
  const trackMat = <T extends THREE.Material>(m: T): T => { ownedMats.push(m); return m; };
  const trackTex = <T extends THREE.Texture>(t: T): T => { ownedTex.push(t); return t; };

  const ROOM_W = 20;
  const ROOM_D = 18;
  const ROOM_H = 6.4;

  // 1. EPOXY-SEALED INDUSTRIAL CONCRETE LABORATORY FLOOR
  const floorTex = makeFloorTexture(dark);
  trackTex(floorTex.map);
  trackTex(floorTex.rough);
  const floorMat = trackMat(new THREE.MeshStandardMaterial({
    map: floorTex.map,
    roughnessMap: floorTex.rough,
    roughness: dark ? 0.44 : 0.56,
    metalness: dark ? 0.14 : 0.06,
  }));
  const floor = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(ROOM_W, ROOM_D)), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.002;
  floor.receiveShadow = true;
  group.add(floor);

  // Subtle recessed stainless drainage grate along the rear work bay
  const grateMat = trackMat(new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.85, roughness: 0.35 }));
  const grate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.5, 0.012, 0.24)), grateMat);
  grate.position.set(0, 0.004, -4.4);
  grate.receiveShadow = true;
  group.add(grate);

  // Yellow-black industrial safety perimeter marking around central testing bay (8.8 x 6.4 m)
  const hazardTex = trackTex(makeHazardStripeTexture());
  const hazardMat = trackMat(new THREE.MeshStandardMaterial({
    map: hazardTex,
    roughness: 0.62,
    metalness: 0.08,
  }));
  const bayW = 9.2;
  const bayD = 6.6;
  const stripThick = 0.11;
  const stripes: [number, number, number, number][] = [
    [0, -bayD / 2, bayW, stripThick],
    [0, bayD / 2, bayW, stripThick],
    [-bayW / 2, 0, stripThick, bayD],
    [bayW / 2, 0, stripThick, bayD],
  ];
  for (const [sx, sz, sw, sd] of stripes) {
    const s = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(sw, sd)), hazardMat);
    s.rotation.x = -Math.PI / 2;
    s.position.set(sx, 0.004, sz);
    s.receiveShadow = true;
    group.add(s);
  }

  // Subtle technical work-bay pad + floor scale reticle
  const padMat = trackMat(new THREE.MeshStandardMaterial({
    color: dark ? '#1a202b' : '#b7bcc4',
    roughness: 0.65,
    metalness: 0.16,
  }));
  const pad = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(bayW - 0.28, bayD - 0.28)), padMat);
  pad.rotation.x = -Math.PI / 2;
  pad.position.y = 0.001;
  pad.receiveShadow = true;
  group.add(pad);

  // 2. ARCHITECTURAL LABORATORY WALLS (CERAMIC WAINSCOT + BOARD-FORMED CONCRETE)
  const wainscotTex = trackTex(makeTileWallTexture(dark));
  const wainscotMat = trackMat(new THREE.MeshStandardMaterial({
    map: wainscotTex,
    roughness: 0.42,
    metalness: 0.08,
  }));
  const upperWallMat = trackMat(new THREE.MeshStandardMaterial({
    color: dark ? '#1a1f28' : '#d8dce2',
    roughness: 0.88,
    metalness: 0.04,
  }));
  const dadoMat = trackMat(new THREE.MeshStandardMaterial({
    color: dark ? '#3a4252' : '#7b8494',
    metalness: 0.72,
    roughness: 0.32,
  }));

  const addWall = (w: number, px: number, pz: number, rotY: number) => {
    const wg = new THREE.Group();
    wg.position.set(px, 0, pz);
    wg.rotation.y = rotY;

    const lower = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 2.2, 0.22)), wainscotMat);
    lower.position.y = 1.1;
    lower.receiveShadow = true;
    wg.add(lower);

    const dado = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.08, 0.27)), dadoMat);
    dado.position.y = 2.22;
    wg.add(dado);

    const upper = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, ROOM_H - 2.24, 0.22)), upperWallMat);
    upper.position.y = 2.24 + (ROOM_H - 2.24) / 2;
    upper.receiveShadow = true;
    wg.add(upper);

    // Concrete structural wall pilasters every 4.5 m
    for (let x = -w / 2 + 1; x <= w / 2 - 1; x += 4.5) {
      const pil = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, ROOM_H, 0.42)), mats.concreteBoard);
      pil.position.set(x, ROOM_H / 2, 0.14);
      pil.receiveShadow = true;
      wg.add(pil);
    }
    group.add(wg);
  };

  addWall(ROOM_W, 0, -ROOM_D / 2, 0);                 // Back wall (North)
  addWall(ROOM_D, -ROOM_W / 2, 0, Math.PI / 2);      // Left wall (West)
  addWall(ROOM_D, ROOM_W / 2, 0, -Math.PI / 2);      // Right wall (East)
  addWall(ROOM_W, 0, ROOM_D / 2, Math.PI);           // Front wall (behind camera, encloses 360 orbit!)

  // 3. STEEL-MULLION DAYLIGHT WINDOWS ON LEFT WALL + GLOWING SKY PANELS
  const windowGlowMat = trackMat(new THREE.MeshBasicMaterial({
    color: dark ? '#8bb8e8' : '#eef6ff',
  }));
  const frameMat = trackMat(new THREE.MeshStandardMaterial({
    color: '#1b2028',
    metalness: 0.78,
    roughness: 0.35,
  }));
  for (const wz of [-4.5, 0, 4.5]) {
    const winGroup = new THREE.Group();
    winGroup.position.set(-ROOM_W / 2 + 0.16, 3.9, wz);
    winGroup.rotation.y = Math.PI / 2;
    const pane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.2, 2.1)), windowGlowMat);
    winGroup.add(pane);
    // Steel frame border + mullions
    const topF = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.34, 0.09, 0.12)), frameMat);
    topF.position.y = 1.05; winGroup.add(topF);
    const botF = topF.clone(); botF.position.y = -1.05; winGroup.add(botF);
    for (const mx of [-1.62, -0.54, 0.54, 1.62]) {
      const mull = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 2.15, 0.12)), frameMat);
      mull.position.x = mx; winGroup.add(mull);
    }
    const trans = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.24, 0.05, 0.1)), frameMat);
    trans.position.y = 0.25; winGroup.add(trans);
    group.add(winGroup);
  }

  // 4. CEILING STEEL I-BEAM TRUSSES, GANTRY CRANE RAIL & INDUSTRIAL LED BARS
  const ceilingMat = trackMat(new THREE.MeshStandardMaterial({
    color: dark ? '#11151d' : '#c9ced6',
    roughness: 0.9,
  }));
  const ceiling = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(ROOM_W, ROOM_D)), ceilingMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = ROOM_H;
  group.add(ceiling);

  const ledTubeMat = trackMat(new THREE.MeshBasicMaterial({ color: '#eef7ff' }));
  for (let z = -6; z <= 6; z += 4) {
    const beam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(ROOM_W - 0.5, 0.26, 0.16)), frameMat);
    beam.position.set(0, ROOM_H - 0.18, z);
    group.add(beam);

    // Suspended linear LED industrial light fixture
    for (const lx of [-3.6, 3.6]) {
      const housing = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.08, 0.22)), frameMat);
      housing.position.set(lx, ROOM_H - 0.65, z);
      group.add(housing);
      const tube = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.48, 0.04, 0.14)), ledTubeMat);
      tube.position.set(lx, ROOM_H - 0.70, z);
      group.add(tube);
    }
  }

  // Overhead yellow industrial laboratory gantry crane girder
  const gantryMat = trackMat(new THREE.MeshStandardMaterial({
    color: '#d99b1e',
    metalness: 0.45,
    roughness: 0.4,
  }));
  const gantryGirder = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(ROOM_W - 1.2, 0.34, 0.24)), gantryMat);
  gantryGirder.position.set(0, ROOM_H - 1.25, -3.5);
  group.add(gantryGirder);
  const trolley = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.65, 0.28, 0.44)), frameMat);
  trolley.position.set(2.2, ROOM_H - 1.48, -3.5);
  group.add(trolley);

  // 5. LABORATORY SIGNAGE BOARDS ON BACK WALL
  const sign1Tex = trackTex(makeLabWallSignTexture('ENSAYOS DE HORMIGÓN', 'CONTROL DE CALIDAD · DOSIFICACIÓN · ROTURA', '#d4af6a'));
  const sign1 = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(3.1, 1.55)),
    trackMat(new THREE.MeshStandardMaterial({ map: sign1Tex, roughness: 0.35, metalness: 0.1 })),
  );
  sign1.position.set(-4.2, 3.55, -ROOM_D / 2 + 0.14);
  group.add(sign1);

  const sign2Tex = trackTex(makeLabWallSignTexture('ACERO Y ESTRUCTURAS', 'B400S · B500S · B500SD · ELU / ELS', '#38bdf8'));
  const sign2 = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(3.1, 1.55)),
    trackMat(new THREE.MeshStandardMaterial({ map: sign2Tex, roughness: 0.35, metalness: 0.1 })),
  );
  sign2.position.set(4.2, 3.55, -ROOM_D / 2 + 0.14);
  group.add(sign2);

  // 6. PERIPHERAL REAL LAB EQUIPMENT (BACK & RIGHT WALLS)
  const stainlessMat = trackMat(new THREE.MeshStandardMaterial({
    color: '#b8c3d0',
    metalness: 0.86,
    roughness: 0.24,
  }));

  // 6a. Rear Stainless Steel Lab Workbench + UNE Brass Sieves Stack + Glass Beakers
  const bench = new THREE.Group();
  bench.position.set(-4.4, 0, -7.7);
  const benchTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.8, 0.07, 1.05)), stainlessMat);
  benchTop.position.y = 0.92;
  benchTop.castShadow = true; benchTop.receiveShadow = true;
  bench.add(benchTop);
  const shelf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.6, 0.04, 0.9)), stainlessMat);
  shelf.position.y = 0.28;
  bench.add(shelf);
  for (const lx of [-1.75, 1.75]) {
    for (const lz of [-0.42, 0.42]) {
      const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.9, 0.06)), frameMat);
      leg.position.set(lx, 0.45, lz);
      bench.add(leg);
    }
  }
  // Stacked UNE-EN 933-1 brass granulometry sieves
  for (let i = 0; i < 6; i++) {
    const sieve = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.16, 0.075, 24)), mats.brassGold);
    sieve.position.set(-1.1, 0.995 + i * 0.076, 0.05);
    bench.add(sieve);
  }
  // Glass graduated cylinders on bench
  for (let i = 0; i < 3; i++) {
    const cyl = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.045, 0.32 + i * 0.07, 16)), mats.acrylicGlass);
    cyl.position.set(0.35 + i * 0.22, 1.12 + i * 0.035, -0.1);
    bench.add(cyl);
  }
  // Laboratory drying oven on right side of bench
  const oven = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.75, 0.65, 0.65)), trackMat(new THREE.MeshStandardMaterial({ color: '#d9dde3', roughness: 0.38, metalness: 0.35 })));
  oven.position.set(1.25, 1.28, -0.05);
  bench.add(oven);
  const ovenWindow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.32, 0.04)), frameMat);
  ovenWindow.position.set(1.25, 1.32, 0.28);
  bench.add(ovenWindow);
  group.add(bench);

  // 6b. Specimen Storage Rack loaded with Cured Concrete Cylinders Ø150×300 mm (Back Right)
  const rack = new THREE.Group();
  rack.position.set(4.5, 0, -7.85);
  for (const rx of [-1.5, 0, 1.5]) {
    for (const rz of [-0.36, 0.36]) {
      const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.055, 2.25, 0.055)), frameMat);
      post.position.set(rx, 1.125, rz);
      rack.add(post);
    }
  }
  const specGeo = trackGeo(new THREE.CylinderGeometry(0.085, 0.085, 0.32, 16));
  for (let level = 0; level < 4; level++) {
    const y = 0.24 + level * 0.54;
    const pl = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.12, 0.04, 0.78)), stainlessMat);
    pl.position.y = y;
    rack.add(pl);
    for (let s = 0; s < 8; s++) {
      if ((s + level) % 5 === 0) continue;
      const spec = new THREE.Mesh(specGeo, mats.concreteBoard);
      spec.position.set(-1.28 + s * 0.36, y + 0.18, (s % 2 === 0 ? -0.14 : 0.14));
      rack.add(spec);
    }
  }
  group.add(rack);

  // 6c. Humid Curing Tank ("Cámara Húmeda 20°C · HR≥95%") on Right Wall
  const tank = new THREE.Group();
  tank.position.set(8.6, 0, -2.0);
  const tankWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.4, 0.95, 3.2)), mats.concreteBoard);
  tankWall.position.y = 0.475;
  tank.add(tankWall);
  const waterSurf = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.16, 2.96)), mats.waterFluid);
  waterSurf.rotation.x = -Math.PI / 2;
  waterSurf.position.y = 0.88;
  tank.add(waterSurf);
  for (let i = 0; i < 6; i++) {
    const subSpec = new THREE.Mesh(specGeo, mats.concreteFresh);
    subSpec.position.set(-0.2 + (i % 2) * 0.4, 0.65, -0.95 + Math.floor(i / 2) * 0.85);
    tank.add(subSpec);
  }
  group.add(tank);

  // 7. FLOATING AMBIENT LABORATORY DUST MOTES (VFX DEPTH)
  const dustCount = 140;
  const dustPos = new Float32Array(dustCount * 3);
  const dustRng = rngFactory(31415);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (dustRng() - 0.5) * 14;
    dustPos[i * 3 + 1] = 0.4 + dustRng() * 4.8;
    dustPos[i * 3 + 2] = (dustRng() - 0.5) * 12;
  }
  const dustGeo = trackGeo(new THREE.BufferGeometry());
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = trackMat(new THREE.PointsMaterial({
    color: dark ? '#d4af6a' : '#8094b0',
    size: 0.032,
    transparent: true,
    opacity: dark ? 0.32 : 0.22,
    depthWrite: false,
  }));
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  group.add(dustPoints);

  const update = (t: number) => {
    dustPoints.rotation.y = t * 0.012;
    dustPoints.position.y = Math.sin(t * 0.35) * 0.08;
  };

  const dispose = () => {
    ownedGeos.forEach((g) => g.dispose());
    ownedMats.forEach((m) => m.dispose());
    ownedTex.forEach((t) => t.dispose());
  };

  return { group, update, dispose };
}
