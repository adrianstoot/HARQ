import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import { addBeveledBox, addSharpBox } from '@/three/shared/archvizStreetKit';
import {
  ACOUSTIC_COURTYARDS,
  ELLIPTICAL_CORES,
  FLOOR_Y,
  PLINTH_SIZE,
  STACK_H,
  TIMBER_STACKS,
} from './swissPavilionConstants';

export interface SwissPavilionMaterials {
  larch: THREE.MeshStandardMaterial;
  larchSpacer: THREE.MeshStandardMaterial;
  galvSteel: THREE.MeshStandardMaterial;
  springSteel: THREE.MeshStandardMaterial;
  charcoalCore: THREE.MeshStandardMaterial;
  asphaltFloor: THREE.MeshStandardMaterial;
  concrete: THREE.MeshStandardMaterial;
  darkOakStage: THREE.MeshStandardMaterial;
  swissRed: THREE.MeshStandardMaterial;
  chrome: THREE.MeshStandardMaterial;
  leather: THREE.MeshStandardMaterial;
  wineBottleGreen: THREE.MeshPhysicalMaterial;
  wineBottleAmber: THREE.MeshPhysicalMaterial;
  barGlass: THREE.MeshPhysicalMaterial;
  glow: THREE.MeshStandardMaterial;
  darkVoid: THREE.MeshStandardMaterial;
}

export interface SwissPavilionArchResult {
  stageLights: THREE.PointLight[];
  wortkoerperMats: THREE.MeshBasicMaterial[];
}

/**
 * Generates a TRUE 3D HELICAL COIL SPRING geometry (`THREE.TubeGeometry` along a 6.5-turn spiral helix)
 * representing Jürg Conzett's iconic preloaded steel compression springs crowning every post-tensioning rod!
 */
function createTrueHelicalSpringGeometry(): THREE.TubeGeometry {
  const turns = 6.5;
  const pts: THREE.Vector3[] = [];
  const totalPts = 72;
  const radius = 0.088;
  const height = 0.44;
  for (let i = 0; i <= totalPts; i++) {
    const t = i / totalPts;
    const ang = t * turns * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(ang) * radius, (t - 0.5) * height, Math.sin(ang) * radius));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, 64, 0.017, 7, false);
}

/**
 * Creates a translucent luminous calligraphic light-projection texture representing
 * Plinio Bachmann & Karoline Gruber's iconic «Wortkörper» Swiss multilingual text projections
 * cast across Zumthor's raw stacked larch walls in German, French, Italian & Romansh!
 */
function createWortkoerperProjectionMat(
  pbr: ArchvizPhotoPbrLibrary,
  lines: string[],
): THREE.MeshBasicMaterial {
  const cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 512;
  const ctx = cv.getContext('2d')!;
  ctx.clearRect(0, 0, 1024, 512);

  // Subtle soft projector cone halo behind calligraphy
  const grad = ctx.createRadialGradient(512, 256, 30, 512, 256, 490);
  grad.addColorStop(0, 'rgba(255, 248, 232, 0.20)');
  grad.addColorStop(0.7, 'rgba(255, 244, 218, 0.06)');
  grad.addColorStop(1, 'rgba(255, 244, 218, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(255, 245, 220, 0.85)';
  ctx.shadowBlur = 12;
  ctx.fillStyle = 'rgba(255, 252, 242, 0.92)';

  const stepY = 400 / Math.max(1, lines.length);
  lines.forEach((line, idx) => {
    const y = 96 + idx * stepY;
    ctx.font = idx === 0 ? 'italic 44px Georgia, serif' : '300 32px Georgia, serif';
    ctx.fillText(line, 512, y);
  });

  const tex = pbr.trackTexture(new THREE.CanvasTexture(cv));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  return pbr.trackMaterial(new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    opacity: 0.56,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  }));
}

/**
 * Builds Layers 2–7 of Peter Zumthor's Swiss Sound Box («Klangkörper», Expo 2000 Hannover)
 * using real photographic CC0 PBR materials, true 3D spiral coil springs, Wortkörper poetic
 * projections, cantilevered folded rainwater gutters & illuminated Swiss Wine Bar cores!
 */
export function buildSwissPavilionArchitecture(
  layers: Record<string, THREE.Group>,
  pbr: ArchvizPhotoPbrLibrary,
  mats: SwissPavilionMaterials,
): SwissPavilionArchResult {
  const dm = new THREE.Object3D();
  const tmpCol = new THREE.Color();
  const stageLights: THREE.PointLight[] = [];
  const wortkoerperMats: THREE.MeshBasicMaterial[] = [];

  // =========================================================================
  // LAYER 2: SLAB — MASTIC ASPHALT FLOOR (52.2 × 52.2 m), SLEEPERS & LINEAR DRAINS
  // =========================================================================
  const slab = layers.slab;
  addBeveledBox(slab, PLINTH_SIZE, 0.16, PLINTH_SIZE, 0, FLOOR_Y - 0.08, 0, mats.asphaltFloor, { radius: 0.015, cast: false });

  // Galvanized steel L-profile perimeter edge curb wrapping the Gussasphalt deck
  const halfP = PLINTH_SIZE / 2;
  addBeveledBox(slab, PLINTH_SIZE + 0.16, 0.18, 0.12, 0, FLOOR_Y - 0.07, halfP + 0.04, mats.galvSteel, { radius: 0.008 });
  addBeveledBox(slab, PLINTH_SIZE + 0.16, 0.18, 0.12, 0, FLOOR_Y - 0.07, -halfP - 0.04, mats.galvSteel, { radius: 0.008 });
  addBeveledBox(slab, 0.12, 0.18, PLINTH_SIZE + 0.16, halfP + 0.04, FLOOR_Y - 0.07, 0, mats.galvSteel, { radius: 0.008 });
  addBeveledBox(slab, 0.12, 0.18, PLINTH_SIZE + 0.16, -halfP - 0.04, FLOOR_Y - 0.07, 0, mats.galvSteel, { radius: 0.008 });

  // Unreinforced concrete sleeper strip foundations + galvanized linear floor rain-slot channels!
  for (const s of TIMBER_STACKS) {
    const bw = s.axis === 'x' ? s.len + 0.24 : s.thick + 0.22;
    const bd = s.axis === 'x' ? s.thick + 0.22 : s.len + 0.24;
    addBeveledBox(slab, bw, 0.16, bd, s.cx, FLOOR_Y + 0.07, s.cz, mats.concrete, { radius: 0.012 });

    // Twin linear galvanized slotted drain grates catching rainwater dripping from overhead gutters
    for (const side of [-1, 1]) {
      const gx = s.axis === 'z' ? s.cx + side * 1.48 : s.cx;
      const gz = s.axis === 'x' ? s.cz + side * 1.48 : s.cz;
      addSharpBox(slab, s.axis === 'x' ? s.len : 0.18, 0.018, s.axis === 'z' ? s.len : 0.18, gx, FLOOR_Y + 0.006, gz, mats.galvSteel, false, true);
      addSharpBox(slab, s.axis === 'x' ? s.len - 0.08 : 0.05, 0.022, s.axis === 'z' ? s.len - 0.08 : 0.05, gx, FLOOR_Y + 0.009, gz, mats.darkVoid, false, false);
    }
  }

  // =========================================================================
  // LAYER 3: STACKS — 12 DRY-STACKED SWISS LARCH & DOUGLAS FIR BATTERIES (38 COURSES!)
  // Real photographic `larch_timber` CC0 PBR + physical 8.2 cm daylight gaps + Querlatten spacers!
  // =========================================================================
  const stacksGrp = layers.stacks;
  const COURSES = 38;
  const BEAM_H = 0.146;
  const GAP_H = 0.082;
  const PITCH = BEAM_H + GAP_H; // 0.228 m -> 38 courses = 8.664 m + 0.29 m footing = 8.954 m!

  interface BeamInst {
    x: number; y: number; z: number;
    sx: number; sy: number; sz: number;
    rotY: number;
    r: number; g: number; b: number;
  }
  const beamList: BeamInst[] = [];
  const spacerList: BeamInst[] = [];

  for (let si = 0; si < TIMBER_STACKS.length; si++) {
    const s = TIMBER_STACKS[si];
    for (let c = 0; c < COURSES; c++) {
      const cy = FLOOR_Y + 0.15 + c * PITCH + BEAM_H / 2;
      // 3 parallel rows of 20×10/26×15 cm stacked larch/Douglas fir planks across the 1.48 m wall width
      for (let ri = 0; ri < 3; ri++) {
        const off = (ri - 1) * 0.49;
        // Authentic sawmill staggered plank end offsets (makes the silhouettes read as hand-stacked timber!)
        const hash = Math.sin((si + 1) * 19.7 + (c + 1) * 37.3 + (ri + 1) * 11.1) * 43758.5453;
        const frac = hash - Math.floor(hash);
        const endJitter = (frac - 0.5) * 0.22;
        const lenTrim = (frac - 0.5) * 0.14;
        // Subtle natural variation between golden Swiss larch & slightly warmer/paler Douglas fir logs!
        const warmShift = 0.84 + frac * 0.26;
        const r = Math.min(1.12, warmShift * 1.03);
        const g = Math.min(1.08, warmShift * 0.96);
        const b = Math.min(1.02, warmShift * 0.86);

        if (s.axis === 'z') {
          beamList.push({ x: s.cx + off, y: cy, z: s.cz + endJitter, sx: 0.26, sy: BEAM_H, sz: s.len + lenTrim, rotY: 0, r, g, b });
        } else {
          beamList.push({ x: s.cx + endJitter, y: cy, z: s.cz + off, sx: s.len + lenTrim, sy: BEAM_H, sz: 0.26, rotY: 0, r, g, b });
        }
      }

      // Transverse air-drying cross-spacer battens («Querlatten», 45×100 mm) sitting physically inside EVERY air gap!
      if (c < COURSES - 1) {
        const sy = cy + BEAM_H / 2 + GAP_H / 2;
        const nSpacers = Math.max(5, Math.floor(s.len / 2.2));
        for (let k = 0; k <= nSpacers; k++) {
          const along = -s.len / 2 + 0.42 + (k / nSpacers) * (s.len - 0.84);
          if (s.axis === 'z') {
            spacerList.push({ x: s.cx, y: sy, z: s.cz + along, sx: s.thick + 0.08, sy: GAP_H, sz: 0.12, rotY: 0, r: 0.92, g: 0.86, b: 0.76 });
          } else {
            spacerList.push({ x: s.cx + along, y: sy, z: s.cz, sx: 0.12, sy: GAP_H, sz: s.thick + 0.08, rotY: 0, r: 0.92, g: 0.86, b: 0.76 });
          }
        }
      }
    }
  }

  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const beamMesh = new THREE.InstancedMesh(unitBox, mats.larch, beamList.length);
  beamMesh.castShadow = true;
  beamMesh.receiveShadow = true;
  beamList.forEach((b, idx) => {
    dm.position.set(b.x, b.y, b.z);
    dm.rotation.set(0, b.rotY, 0);
    dm.scale.set(b.sx, b.sy, b.sz);
    dm.updateMatrix();
    beamMesh.setMatrixAt(idx, dm.matrix);
    tmpCol.setRGB(b.r, b.g, b.b);
    beamMesh.setColorAt(idx, tmpCol);
  });
  beamMesh.instanceMatrix.needsUpdate = true;
  if (beamMesh.instanceColor) beamMesh.instanceColor.needsUpdate = true;
  stacksGrp.add(beamMesh);

  const spacerMesh = new THREE.InstancedMesh(unitBox, mats.larchSpacer, spacerList.length);
  spacerMesh.castShadow = true;
  spacerMesh.receiveShadow = true;
  spacerList.forEach((sp, idx) => {
    dm.position.set(sp.x, sp.y, sp.z);
    dm.rotation.set(0, 0, 0);
    dm.scale.set(sp.sx, sp.sy, sp.sz);
    dm.updateMatrix();
    spacerMesh.setMatrixAt(idx, dm.matrix);
  });
  spacerMesh.instanceMatrix.needsUpdate = true;
  stacksGrp.add(spacerMesh);

  // Authentic «Wortkörper» Poetic Calligraphic Light Projections (Bachmann & Gruber) on corridor walls!
  const wortSpecs: { x: number; y: number; z: number; rotY: number; w: number; h: number; lines: string[] }[] = [
    {
      x: 5.02, y: 4.5, z: 12.2, rotY: -Math.PI / 2, w: 6.4, h: 3.2,
      lines: ['Klangkörper Schweiz', 'Hören · Sehen · Riechen', 'Lärche & Douglasie · Expo 2000'],
    },
    {
      x: -3.62, y: 4.6, z: -6.2, rotY: Math.PI / 2, w: 6.2, h: 3.1,
      lines: ['La lumière traverse le bois', 'Bois empilé sans clous ni colle', 'Son · Air · Silence'],
    },
    {
      x: -13.82, y: 4.4, z: 14.5, rotY: Math.PI / 2, w: 5.8, h: 2.9,
      lines: ['Legno · Vento · Risonanza', 'Il profumo della foresta svizzera', 'Peter Zumthor · Jürg Conzett'],
    },
    {
      x: 14.62, y: 4.5, z: -2.0, rotY: -Math.PI / 2, w: 6.0, h: 3.0,
      lines: ['Tuns e glisch en il lain', 'Klangraum · Lichtraum', 'Pavillon Suisse · Hannover'],
    },
  ];
  for (const wp of wortSpecs) {
    const wMat = createWortkoerperProjectionMat(pbr, wp.lines);
    wortkoerperMats.push(wMat);
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(wp.w, wp.h), wMat);
    plane.position.set(wp.x, wp.y, wp.z);
    plane.rotation.y = wp.rotY;
    plane.renderOrder = 3;
    stacksGrp.add(plane);
  }

  // =========================================================================
  // LAYER 4: TENSION — JÜRG CONZETT POST-TENSIONING RODS, YOKES & TRUE 3D HELICAL COIL SPRINGS!
  // =========================================================================
  const tensionGrp = layers.tension;
  const rodPositions: { x: number; z: number; axis: 'x' | 'z' }[] = [];
  for (const s of TIMBER_STACKS) {
    const nRods = Math.max(3, Math.floor(s.len / 3.2));
    for (let k = 0; k <= nRods; k++) {
      const along = -s.len / 2 + 0.55 + (k / nRods) * (s.len - 1.1);
      rodPositions.push({
        x: s.axis === 'x' ? s.cx + along : s.cx,
        z: s.axis === 'z' ? s.cz + along : s.cz,
        axis: s.axis,
      });
    }
  }

  const rodGeo = new THREE.CylinderGeometry(0.022, 0.022, STACK_H + 0.65, 8);
  const coilSpringGeo = createTrueHelicalSpringGeometry();
  const yokeGeo = new THREE.BoxGeometry(1.88, 0.14, 0.26);
  const shoeGeo = new THREE.BoxGeometry(1.84, 0.14, 0.24);
  const washerGeo = new THREE.CylinderGeometry(0.115, 0.115, 0.036, 12);
  const hexNutGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.065, 6);

  const rodInst = new THREE.InstancedMesh(rodGeo, mats.galvSteel, rodPositions.length * 2);
  const springInst = new THREE.InstancedMesh(coilSpringGeo, mats.springSteel, rodPositions.length * 2);
  const washerInst = new THREE.InstancedMesh(washerGeo, mats.galvSteel, rodPositions.length * 4);
  const nutInst = new THREE.InstancedMesh(hexNutGeo, mats.chrome, rodPositions.length * 2);
  const yokeInst = new THREE.InstancedMesh(yokeGeo, mats.galvSteel, rodPositions.length);
  const shoeInst = new THREE.InstancedMesh(shoeGeo, mats.galvSteel, rodPositions.length);

  for (const inst of [rodInst, springInst, yokeInst, shoeInst]) {
    inst.castShadow = true;
    inst.receiveShadow = true;
  }

  rodPositions.forEach((rp, i) => {
    const rotY = rp.axis === 'x' ? Math.PI / 2 : 0;
    // Top galvanized compression steel H-yoke bridging across the 1.48 m timber stack
    dm.position.set(rp.x, STACK_H + 0.08, rp.z);
    dm.rotation.set(0, rotY, 0);
    dm.scale.set(1, 1, 1);
    dm.updateMatrix();
    yokeInst.setMatrixAt(i, dm.matrix);

    // Bottom galvanized clamping shoe anchored to concrete sleeper footing
    dm.position.set(rp.x, FLOOR_Y + 0.16, rp.z);
    dm.updateMatrix();
    shoeInst.setMatrixAt(i, dm.matrix);

    for (let sideIdx = 0; sideIdx < 2; sideIdx++) {
      const side = sideIdx === 0 ? -0.82 : 0.82;
      const rx = rp.axis === 'z' ? rp.x + side : rp.x;
      const rz = rp.axis === 'x' ? rp.z + side : rp.z;

      // Full-height vertical threaded stainless post-tensioning rod
      dm.position.set(rx, STACK_H / 2 + 0.36, rz);
      dm.rotation.set(0, 0, 0);
      dm.scale.set(1, 1, 1);
      dm.updateMatrix();
      rodInst.setMatrixAt(i * 2 + sideIdx, dm.matrix);

      // TRUE 3D HELICAL SPIRAL COIL SPRING seated atop the compression yoke!
      dm.position.set(rx, STACK_H + 0.37, rz);
      dm.updateMatrix();
      springInst.setMatrixAt(i * 2 + sideIdx, dm.matrix);

      // Bottom & top bearing washer plates cradling the coil spring
      dm.position.set(rx, STACK_H + 0.16, rz);
      dm.updateMatrix();
      washerInst.setMatrixAt(i * 4 + sideIdx * 2, dm.matrix);

      dm.position.set(rx, STACK_H + 0.59, rz);
      dm.updateMatrix();
      washerInst.setMatrixAt(i * 4 + sideIdx * 2 + 1, dm.matrix);

      // Top stainless hex post-tensioning lock nut
      dm.position.set(rx, STACK_H + 0.64, rz);
      dm.updateMatrix();
      nutInst.setMatrixAt(i * 2 + sideIdx, dm.matrix);
    }
  });
  for (const inst of [rodInst, springInst, washerInst, nutInst, yokeInst, shoeInst]) {
    inst.instanceMatrix.needsUpdate = true;
    tensionGrp.add(inst);
  }

  // =========================================================================
  // LAYER 5: GUTTERS — CANTILEVERED FOLDED GALVANIZED RAINWATER TROUGHS & DOWNSPOUTS
  // =========================================================================
  const gutters = layers.gutters;
  for (const s of TIMBER_STACKS) {
    const gh = STACK_H - 0.16;
    if (s.axis === 'z') {
      for (const side of [-1, 1]) {
        const gx = s.cx + side * 1.18;
        // Folded U-section galvanized sheet-steel rainwater trough cantilevering over the corridor!
        addSharpBox(gutters, 0.92, 0.045, s.len, gx, gh, s.cz, mats.galvSteel);
        addSharpBox(gutters, 0.045, 0.24, s.len, gx + side * 0.45, gh + 0.12, s.cz, mats.galvSteel);
        addSharpBox(gutters, 0.045, 0.16, s.len, gx - side * 0.45, gh + 0.08, s.cz, mats.galvSteel);
        // Slender galvanized cantilever support brackets spaced every ~4.5 m
        for (let bz = -s.len / 2 + 1.5; bz <= s.len / 2 - 1.2; bz += 4.5) {
          addSharpBox(gutters, 1.02, 0.05, 0.05, s.cx + side * 0.96, gh - 0.05, s.cz + bz, mats.springSteel);
        }
      }
      // Vertical galvanized rainwater downspout pipe dropping directly into the floor slot drain!
      const dsX = s.cx + (s.cx < 0 ? 1.48 : -1.48);
      const dsZ = s.cz + s.len / 2 - 0.45;
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, gh - FLOOR_Y, 10), mats.galvSteel);
      pipe.position.set(dsX, FLOOR_Y + (gh - FLOOR_Y) / 2, dsZ);
      pipe.castShadow = true;
      gutters.add(pipe);
    } else {
      for (const side of [-1, 1]) {
        const gz = s.cz + side * 1.18;
        addSharpBox(gutters, s.len, 0.045, 0.92, s.cx, gh, gz, mats.galvSteel);
        addSharpBox(gutters, s.len, 0.24, 0.045, s.cx, gh + 0.12, gz + side * 0.45, mats.galvSteel);
        addSharpBox(gutters, s.len, 0.16, 0.045, s.cx, gh + 0.08, gz - side * 0.45, mats.galvSteel);
        for (let bx = -s.len / 2 + 1.5; bx <= s.len / 2 - 1.2; bx += 4.5) {
          addSharpBox(gutters, 0.05, 0.05, 1.02, s.cx + bx, gh - 0.05, s.cz + side * 0.96, mats.springSteel);
        }
      }
      const dsX = s.cx + s.len / 2 - 0.45;
      const dsZ = s.cz + (s.cz < 0 ? 1.48 : -1.48);
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, gh - FLOOR_Y, 10), mats.galvSteel);
      pipe.position.set(dsX, FLOOR_Y + (gh - FLOOR_Y) / 2, dsZ);
      pipe.castShadow = true;
      gutters.add(pipe);
    }
  }

  // =========================================================================
  // LAYER 6: CORES — 3 FREESTANDING ELLIPTICAL CHARCOAL SERVICE CORES (3.85 m)
  // Vertically ribbed dark oiled cladding, galvanized coping, illuminated Swiss Wine Bar & wine shelving!
  // =========================================================================
  const cores = layers.cores;
  for (const core of ELLIPTICAL_CORES) {
    const grp = new THREE.Group();
    grp.position.set(core.cx, FLOOR_Y, core.cz);
    grp.rotation.y = core.rotY;

    // Smooth elliptical dark charcoal drum
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, core.h, 40), mats.charcoalCore);
    drum.scale.set(core.rx, 1, core.rz);
    drum.position.y = core.h / 2;
    drum.castShadow = true;
    drum.receiveShadow = true;
    grp.add(drum);

    // Fine vertical architectural dark timber/steel batten ribs wrapping the elliptical facade!
    const ribCount = 32;
    for (let r = 0; r < ribCount; r++) {
      const a = (r / ribCount) * Math.PI * 2;
      // Leave the serving bar aperture clean on the front (+Z) side
      if (core.hasBar && Math.sin(a) > 0.68 && Math.abs(Math.cos(a)) < 0.72) continue;
      const px = Math.cos(a) * (core.rx + 0.025);
      const pz = Math.sin(a) * (core.rz + 0.025);
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.045, core.h - 0.14, 0.055), mats.darkVoid);
      rib.position.set(px, core.h / 2, pz);
      rib.rotation.y = -a;
      grp.add(rib);
    }

    // Galvanized steel recessed roof deck & perimeter drip coping on top of the 3.85 m elliptical pavilion
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.025, 1.025, 0.13, 40), mats.galvSteel);
    cap.scale.set(core.rx, 1, core.rz);
    cap.position.y = core.h + 0.05;
    cap.castShadow = true;
    grp.add(cap);

    // Subtle galvanized rooftop ventilation louver box
    addBeveledBox(grp, core.rx * 0.45, 0.34, core.rz * 0.35, 0, core.h + 0.24, -0.4, mats.galvSteel, { radius: 0.02 });

    if (core.hasBar) {
      const bw = core.rx * 1.28;
      // Project bar housing cleanly proud of the curved elliptical drum (ZERO z-fighting!)
      const fz = core.rz + 0.06;
      // Crisp recessed charcoal steel bar portal frame & projecting canopy hood
      addBeveledBox(grp, bw + 0.28, 1.76, 0.46, 0, 1.88, fz - 0.06, mats.charcoalCore, { radius: 0.015 });
      // Warm backlit luminous gold-white bar backdrop sitting cleanly proud of frame (`fz + 0.18`)
      addSharpBox(grp, bw - 0.04, 1.44, 0.04, 0, 1.84, fz + 0.18, mats.glow, false, false);
      // Horizontal glass bottle shelves + real instanced Swiss wine bottles cleanly in front (`fz + 0.30`)!
      for (const sy of [1.46, 1.94]) {
        addSharpBox(grp, bw - 0.12, 0.026, 0.24, 0, sy, fz + 0.30, mats.chrome, false, false);
        const nBottles = Math.max(6, Math.floor((bw - 0.4) / 0.28));
        for (let bi = 0; bi < nBottles; bi++) {
          const bx = -(bw - 0.5) / 2 + (bi / (nBottles - 1)) * (bw - 0.5);
          const bMat = bi % 3 === 0 ? mats.wineBottleAmber : mats.wineBottleGreen;
          const bBody = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.22, 8), bMat);
          bBody.position.set(bx, sy + 0.12, fz + 0.30);
          grp.add(bBody);
          const bNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.020, 0.09, 8), bMat);
          bNeck.position.set(bx, sy + 0.26, fz + 0.30);
          grp.add(bNeck);
        }
      }
      // Subtle warm bar pendant lamps hanging under the soffit hood
      for (const lx of [-bw * 0.30, 0, bw * 0.30]) {
        addSharpBox(grp, 0.015, 0.30, 0.015, lx, 2.48, fz + 0.36, mats.charcoalCore, false, false);
        const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.11, 10), mats.glow);
        bulb.position.set(lx, 2.30, fz + 0.36);
        grp.add(bulb);
      }
      // Brushed stainless-steel cantilevered Swiss wine bar counter
      addBeveledBox(grp, bw + 0.28, 0.085, 0.72, 0, 1.06, fz + 0.42, mats.chrome, { radius: 0.01 });
      // Crisp Swiss red architectural square with white Swiss cross badge mounted cleanly proud of drum!
      const badgeX = core.rx * 0.46;
      addBeveledBox(grp, 0.48, 0.48, 0.06, badgeX, 3.12, fz + 0.14, mats.swissRed, { radius: 0.006 });
      addSharpBox(grp, 0.26, 0.085, 0.07, badgeX, 3.12, fz + 0.148, mats.chrome, false, false);
      addSharpBox(grp, 0.085, 0.26, 0.07, badgeX, 3.12, fz + 0.148, mats.chrome, false, false);

      // 5 Architectural chrome & black leather bar stools facing counter
      for (let b = -2; b <= 2; b++) {
        const sx = b * 0.76;
        const sz = fz + 1.16;
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.72, 10), mats.chrome);
        leg.position.set(sx, 0.36, sz);
        leg.castShadow = true;
        grp.add(leg);
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.22, 0.03, 14), mats.chrome);
        base.position.set(sx, 0.015, sz);
        grp.add(base);
        const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.17, 0.065, 14), mats.leather);
        seat.position.set(sx, 0.73, sz);
        seat.castShadow = true;
        grp.add(seat);
      }

      // Warm bar illumination point light spilling across the dark mastic asphalt
      const barLight = new THREE.PointLight('#ffd492', 7.5, 16, 1.8);
      barLight.position.set(0, 2.3, fz + 1.2);
      grp.add(barLight);
      stageLights.push(barLight);
    }

    cores.add(grp);
  }

  // =========================================================================
  // LAYER 7: INTERIOR — 3 OPEN-AIR ACOUSTIC COURTYARDS, STAGES & SOLID LARCH BENCHES
  // =========================================================================
  const interior = layers.interior;
  for (const [cx, cz] of ACOUSTIC_COURTYARDS) {
    // Elevated dark-oak acoustic concert platform with beveled trim & steel shadow reveal
    addBeveledBox(interior, 4.8, 0.26, 3.4, cx, FLOOR_Y + 0.16, cz, mats.darkOakStage, { radius: 0.015 });
    addSharpBox(interior, 4.5, 0.08, 3.1, cx, FLOOR_Y + 0.04, cz, mats.darkVoid, true, true);

    // 2 Minimalist black-steel & oak musician stands + 2 low performance stools
    for (const bx of [-1.25, 1.25]) {
      const standPole = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 1.12, 8), mats.charcoalCore);
      standPole.position.set(cx + bx, FLOOR_Y + 0.85, cz - 0.55);
      standPole.castShadow = true;
      interior.add(standPole);
      const desk = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.34, 0.028), mats.darkOakStage);
      desk.position.set(cx + bx, FLOOR_Y + 1.40, cz - 0.52);
      desk.rotation.x = -0.45;
      desk.castShadow = true;
      interior.add(desk);

      // Musician stool
      const mStool = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.48, 12), mats.charcoalCore);
      mStool.position.set(cx + bx, FLOOR_Y + 0.53, cz + 0.28);
      mStool.castShadow = true;
      interior.add(mStool);
    }

    // Two heavy solid-stacked Swiss larch Zumthor listening benches facing the stage!
    for (const bz of [3.1, 4.5]) {
      addBeveledBox(interior, 3.8, 0.18, 0.48, cx, FLOOR_Y + 0.40, cz + bz, mats.larch, { radius: 0.014 });
      for (const lx of [-1.45, 1.45]) {
        addBeveledBox(interior, 0.22, 0.31, 0.44, cx + lx, FLOOR_Y + 0.16, cz + bz, mats.larchSpacer, { radius: 0.01 });
      }
    }

    // Linear recessed architectural floor uplight washing warmly up the 9 m stacked timber!
    addBeveledBox(interior, 0.90, 0.05, 0.22, cx, FLOOR_Y + 0.025, cz - 2.1, mats.glow, { radius: 0.008, cast: false });
    const pl = new THREE.PointLight('#ffcf84', 8.2, 24, 1.65);
    pl.position.set(cx, 2.8, cz);
    interior.add(pl);
    stageLights.push(pl);
  }

  return { stageLights, wortkoerperMats };
}
