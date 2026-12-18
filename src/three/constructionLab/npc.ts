import * as THREE from 'three';
import type { Mats, MatKey, Worker } from './kit';

/* ═══════════════════ HARQ · CONSTRUCTION LAB · HISTORICALLY ACCURATE 9-ERA NPCs ═══════════════════
 * Anatomically proportioned articulated builders & engineers dressed with historical fidelity
 * for every architectural era (I.1 Ancient Egypt → I.9 21st-c. Digital Fabrication).
 *
 * Compatible with existing animateWalk / animatePull / animateStrike helpers AND adds
 * upper/lower limb articulation (shoulders, elbows, knees, boots, tools, era headgear).
 */

export type EraCostumeId = 'I.1' | 'I.2' | 'I.3' | 'I.4' | 'I.5' | 'I.6' | 'I.7' | 'I.8' | 'I.9';

interface CostumePalette {
  skin: string;
  hair: string;
  top: string;
  bottom: string;
  belt: string;
  shoes: string;
  accent: string;
  hat?: 'nemes' | 'pilos' | 'coif' | 'berretta' | 'tricorn' | 'flatcap' | 'hardhat' | 'hardhat-hi-vis' | 'none';
  garment: 'kilt' | 'exomis' | 'roman-tunic' | 'medieval-apron' | 'renaissance' | 'baroque-coat' | 'industrial' | 'modern-work' | 'hi-vis';
  bareTorso?: boolean;
  bareLegs?: boolean;
}

const ERA_COSTUMES: Record<EraCostumeId, CostumePalette> = {
  'I.1': {
    // Ancient Egypt & Near East — pleated white linen shendyt kilt, bare bronze torso, broad collar, sandals
    skin: '#b67d54',
    hair: '#1b1817',
    top: '#b67d54',
    bottom: '#efe7d4',
    belt: '#c6933c',
    shoes: '#6e4c2e',
    accent: '#2a7f8e',
    hat: 'nemes',
    garment: 'kilt',
    bareTorso: true,
    bareLegs: true,
  },
  'I.2': {
    // Classical Greece — off-white/ochre belted exomis craftsman tunic, conical pilos felt cap, leather sandals
    skin: '#c9936d',
    hair: '#2b2019',
    top: '#e4d6ba',
    bottom: '#d7c6a6',
    belt: '#694122',
    shoes: '#5b391e',
    accent: '#a34832',
    hat: 'pilos',
    garment: 'exomis',
    bareLegs: true,
  },
  'I.3': {
    // Roman Empire — terracotta wool faber tunic, dark leather carpenter harness, caligae sandals
    skin: '#c48d68',
    hair: '#261d17',
    top: '#9c4332',
    bottom: '#8d3a2b',
    belt: '#4b2d1a',
    shoes: '#4a2b17',
    accent: '#d6b267',
    hat: 'none',
    garment: 'roman-tunic',
    bareLegs: true,
  },
  'I.4': {
    // Middle Ages — cathedral master mason tunic, heavy leather apron, linen coif hood, hose & boots
    skin: '#cfa17f',
    hair: '#3b2b1e',
    top: '#6e5c48',
    bottom: '#463f38',
    belt: '#3f2818',
    shoes: '#352216',
    accent: '#b89f7c',
    hat: 'coif',
    garment: 'medieval-apron',
  },
  'I.5': {
    // Renaissance — Florentine workshop doublet, white linen sleeves, soft velvet berretta cap, hose
    skin: '#d3a685',
    hair: '#2f2219',
    top: '#753130',
    bottom: '#3a342e',
    belt: '#3c2516',
    shoes: '#2d1c12',
    accent: '#e6decb',
    hat: 'berretta',
    garment: 'renaissance',
  },
  'I.6': {
    // Baroque — 17th-c. master builder frock coat (justaucorps), waistcoat, breeches, buckled shoes, tricorn
    skin: '#d5aa8a',
    hair: '#4a3d33',
    top: '#394657',
    bottom: '#2c3138',
    belt: '#54351d',
    shoes: '#1e1a18',
    accent: '#d5b36a',
    hat: 'tricorn',
    garment: 'baroque-coat',
  },
  'I.7': {
    // Industrial Revolution — Victorian ironworker shirt, wool trousers with braces, leather apron, flat cap, boots
    skin: '#d2a482',
    hair: '#2c231c',
    top: '#d6cfc2',
    bottom: '#383d46',
    belt: '#5c341d',
    shoes: '#241a15',
    accent: '#6f4226',
    hat: 'flatcap',
    garment: 'industrial',
  },
  'I.8': {
    // 20th-Century Modern — navy workwear overalls / steelworker denim, leather belt, yellow/alloy hard hat, boots
    skin: '#ce9e7b',
    hair: '#2a221c',
    top: '#324a63',
    bottom: '#28394c',
    belt: '#4b321f',
    shoes: '#2b2019',
    accent: '#eab308',
    hat: 'hardhat',
    garment: 'modern-work',
  },
  'I.9': {
    // 21st-Century Contemporary — technical trousers, reflective hi-vis neon safety vest, ANSI white hard hat, safety glasses
    skin: '#cc9c78',
    hair: '#221d1a',
    top: '#242933',
    bottom: '#1f2630',
    belt: '#181a1f',
    shoes: '#1c1917',
    accent: '#d9f935',
    hat: 'hardhat-hi-vis',
    garment: 'hi-vis',
  },
};

function mat(color: string, roughness = 0.82, metalness = 0.02, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
}

function addMesh(parent: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(geo, m);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/**
 * Builds an anatomically proportioned, historically clothed articulated artisan/engineer
 * standing cleanly on y = 0 (total natural height ~1.76 units before scale).
 */
export function buildEraWorker(
  parent: THREE.Object3D,
  M: Mats,
  x = 0,
  y = 0,
  z = 0,
  rotY = 0,
  scale = 0.56,
  outfitHint?: MatKey,
  eraOverride?: EraCostumeId,
): Worker {
  const era: EraCostumeId = eraOverride ?? (M.era as EraCostumeId) ?? 'I.1';
  const cfg = ERA_COSTUMES[era] ?? ERA_COSTUMES['I.1'];

  // Subtle individual skin & cloth variation by position so crews don't look like clones
  const hash = Math.abs(Math.sin(x * 12.9898 + z * 78.233)) % 1;
  const skinColor = new THREE.Color(cfg.skin).offsetHSL(0, (hash - 0.5) * 0.04, (hash - 0.5) * 0.06);
  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.62, metalness: 0.02 });
  const hairMat = mat(cfg.hair, 0.88);
  const topMat = outfitHint === 'clothDark' && era === 'I.8'
    ? mat('#2c3c4f', 0.86)
    : mat(cfg.top, 0.88);
  const bottomMat = mat(cfg.bottom, 0.9);
  const beltMat = mat(cfg.belt, 0.65, 0.08);
  const shoeMat = mat(cfg.shoes, 0.72, 0.05);
  const accentMat = mat(cfg.accent, cfg.garment === 'hi-vis' ? 0.45 : 0.78, cfg.garment === 'hi-vis' ? 0.05 : 0.1);

  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  g.scale.setScalar(scale);
  parent.add(g);

  // ── PELVIS / HIPS (y = 0.90) ──
  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.9, 0);
  g.add(pelvis);

  // Sculpted upper torso pivot (so animatePull / animateStrike bends naturally at the waist!)
  const torso = new THREE.Group();
  torso.position.set(0, 0.04, 0);
  pelvis.add(torso);

  // Hip block / lower tunic base
  addMesh(pelvis, new THREE.CylinderGeometry(0.165, 0.175, 0.18, 16), bottomMat, 0, -0.02, 0);

  // ── LEGS (articulated hip -> thigh -> knee -> calf -> foot/boot) ──
  const makeLeg = (side: -1 | 1) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.095, 0.88, 0);
    g.add(leg);

    const upperMat = cfg.bareLegs ? skinMat : bottomMat;
    const lowerMat = cfg.bareLegs ? skinMat : (cfg.garment === 'baroque-coat' ? mat('#e6dfd0', 0.85) : bottomMat);

    // Thigh
    addMesh(leg, new THREE.CapsuleGeometry(0.068, 0.30, 6, 12), upperMat, 0, -0.22, 0);
    // Knee joint
    addMesh(leg, new THREE.SphereGeometry(0.062, 10, 8), lowerMat, 0, -0.43, 0.01);
    // Calf / Shin
    addMesh(leg, new THREE.CapsuleGeometry(0.056, 0.30, 6, 12), lowerMat, 0, -0.63, -0.005);

    // Foot / Boot / Sandal grounded cleanly at y = -0.88 (world y = 0)
    if (cfg.bareLegs) {
      // Bare foot + leather sandal sole & straps
      addMesh(leg, new THREE.BoxGeometry(0.105, 0.032, 0.22), shoeMat, 0, -0.864, 0.045);
      addMesh(leg, new THREE.BoxGeometry(0.09, 0.055, 0.17), skinMat, 0, -0.825, 0.035);
      addMesh(leg, new THREE.TorusGeometry(0.052, 0.012, 6, 12), shoeMat, 0, -0.80, 0.04).rotation.x = Math.PI / 2;
    } else {
      // Sculpted leather work boot with sole & heel
      addMesh(leg, new THREE.CylinderGeometry(0.062, 0.065, 0.14, 12), shoeMat, 0, -0.78, 0);
      addMesh(leg, new THREE.BoxGeometry(0.115, 0.08, 0.24), shoeMat, 0, -0.84, 0.05);
      addMesh(leg, new THREE.BoxGeometry(0.122, 0.025, 0.25), mat('#141416', 0.9), 0, -0.868, 0.05);
    }
    return leg;
  };
  const legL = makeLeg(-1);
  const legR = makeLeg(1);

  // ── SCULPTED CHEST / TORSO + ERA GARMENT ──
  const chestMat = cfg.bareTorso ? skinMat : topMat;
  // Tapered athletic chest (wider at shoulders, narrower at waist)
  const chestMesh = addMesh(torso, new THREE.CylinderGeometry(0.20, 0.155, 0.46, 16), chestMat, 0, 0.24, 0);
  chestMesh.scale.set(1.06, 1, 0.72);
  // Rounded shoulder yoke
  const yoke = addMesh(torso, new THREE.CapsuleGeometry(0.115, 0.23, 6, 12), chestMat, 0, 0.46, 0);
  yoke.rotation.z = Math.PI / 2;
  yoke.scale.set(1, 1, 0.78);

  // Belt & brass buckle
  const belt = addMesh(pelvis, new THREE.CylinderGeometry(0.175, 0.178, 0.075, 16), beltMat, 0, 0.04, 0);
  belt.scale.set(1.06, 1, 0.78);
  addMesh(pelvis, new THREE.BoxGeometry(0.07, 0.065, 0.03), M.gold, 0, 0.04, 0.14);

  // Era-specific garment details
  if (cfg.garment === 'kilt') {
    // Ancient Egypt: pleated shendyt kilt wrap + colorful beaded usekh collar
    const kilt = addMesh(pelvis, new THREE.CylinderGeometry(0.175, 0.22, 0.40, 16), bottomMat, 0, -0.17, 0);
    kilt.scale.set(1.05, 1, 0.8);
    // Front pleated apron flap
    addMesh(pelvis, new THREE.BoxGeometry(0.14, 0.36, 0.03), mat('#f6f0e0', 0.9), 0, -0.16, 0.16);
    // Broad usekh collar around neck/shoulders
    const collar = addMesh(torso, new THREE.TorusGeometry(0.155, 0.038, 8, 20), accentMat, 0, 0.47, 0.01);
    collar.rotation.x = Math.PI / 2;
    collar.scale.set(1.05, 0.82, 0.7);
    const collarGold = addMesh(torso, new THREE.TorusGeometry(0.185, 0.018, 6, 20), M.gold, 0, 0.455, 0.01);
    collarGold.rotation.x = Math.PI / 2;
    collarGold.scale.set(1.05, 0.82, 0.7);
  } else if (cfg.garment === 'exomis') {
    // Classical Greece: knee-length belted wool tunic with diagonal shoulder strap
    const skirt = addMesh(pelvis, new THREE.CylinderGeometry(0.18, 0.23, 0.42, 16), bottomMat, 0, -0.17, 0);
    skirt.scale.set(1.05, 1, 0.82);
    // Decorative terracotta Greek hem trim
    const trim = addMesh(pelvis, new THREE.CylinderGeometry(0.224, 0.232, 0.045, 16), accentMat, 0, -0.355, 0);
    trim.scale.set(1.05, 1, 0.82);
    // Diagonal exomis chest strap
    const strap = addMesh(torso, new THREE.BoxGeometry(0.08, 0.50, 0.28), accentMat, -0.04, 0.26, 0);
    strap.rotation.z = -0.38;
  } else if (cfg.garment === 'roman-tunic') {
    // Imperial Roman faber: belted russet wool tunic + leather cross-strap & waist pouch
    const skirt = addMesh(pelvis, new THREE.CylinderGeometry(0.18, 0.225, 0.42, 16), bottomMat, 0, -0.17, 0);
    skirt.scale.set(1.05, 1, 0.82);
    const strap = addMesh(torso, new THREE.BoxGeometry(0.055, 0.52, 0.29), beltMat, 0.02, 0.26, 0);
    strap.rotation.z = 0.42;
    addMesh(pelvis, new THREE.BoxGeometry(0.11, 0.14, 0.08), beltMat, 0.18, -0.02, 0.06);
  } else if (cfg.garment === 'medieval-apron') {
    // Medieval mason: long belted wool tunic + heavy leather apron over knees
    const skirt = addMesh(pelvis, new THREE.CylinderGeometry(0.18, 0.22, 0.36, 14), topMat, 0, -0.15, 0);
    skirt.scale.set(1.05, 1, 0.82);
    addMesh(torso, new THREE.BoxGeometry(0.26, 0.44, 0.03), mat('#5a3922', 0.78), 0, 0.22, 0.145);
    addMesh(pelvis, new THREE.BoxGeometry(0.28, 0.46, 0.03), mat('#5a3922', 0.78), 0, -0.18, 0.16);
  } else if (cfg.garment === 'renaissance') {
    // Renaissance Florentine doublet with crisp linen collar & short peplum
    const peplum = addMesh(pelvis, new THREE.CylinderGeometry(0.18, 0.23, 0.24, 14), topMat, 0, -0.08, 0);
    peplum.scale.set(1.06, 1, 0.8);
    addMesh(torso, new THREE.TorusGeometry(0.11, 0.028, 8, 16), accentMat, 0, 0.51, 0).rotation.x = Math.PI / 2;
    // Vertical brass buttons down doublet
    for (let i = 0; i < 4; i++) {
      addMesh(torso, new THREE.SphereGeometry(0.015, 8, 6), M.gold, 0, 0.14 + i * 0.095, 0.148);
    }
  } else if (cfg.garment === 'baroque-coat') {
    // Baroque frock coat with lapels & gold waistcoat front
    const coat = addMesh(pelvis, new THREE.CylinderGeometry(0.185, 0.26, 0.46, 16), topMat, 0, -0.19, 0);
    coat.scale.set(1.06, 1, 0.82);
    addMesh(torso, new THREE.BoxGeometry(0.14, 0.40, 0.035), accentMat, 0, 0.25, 0.142);
    addMesh(torso, new THREE.BoxGeometry(0.08, 0.14, 0.04), mat('#f2ece1', 0.85), 0, 0.44, 0.145); // cravat
  } else if (cfg.garment === 'industrial') {
    // 19th-c. Victorian steelworker: rolled-sleeve work shirt + leather suspenders + heavy blacksmith apron
    addMesh(torso, new THREE.BoxGeometry(0.045, 0.44, 0.29), accentMat, -0.10, 0.26, 0);
    addMesh(torso, new THREE.BoxGeometry(0.045, 0.44, 0.29), accentMat, 0.10, 0.26, 0);
    addMesh(pelvis, new THREE.BoxGeometry(0.28, 0.44, 0.03), accentMat, 0, -0.17, 0.155);
  } else if (cfg.garment === 'modern-work') {
    // 20th-c. Modern workwear: chest tool pocket, overalls straps & utility belt
    addMesh(torso, new THREE.BoxGeometry(0.05, 0.44, 0.29), mat('#24364a', 0.85), -0.10, 0.26, 0);
    addMesh(torso, new THREE.BoxGeometry(0.05, 0.44, 0.29), mat('#24364a', 0.85), 0.10, 0.26, 0);
    addMesh(torso, new THREE.BoxGeometry(0.12, 0.11, 0.03), mat('#1e2d3e', 0.85), 0.08, 0.30, 0.145);
    addMesh(pelvis, new THREE.BoxGeometry(0.11, 0.12, 0.07), beltMat, -0.18, 0.02, 0.05);
  } else if (cfg.garment === 'hi-vis') {
    // 21st-c. Contemporary engineer: neon hi-vis reflective vest + silver retro-reflective stripes + safety badge
    const vest = addMesh(torso, new THREE.CylinderGeometry(0.212, 0.17, 0.43, 16), accentMat, 0, 0.24, 0);
    vest.scale.set(1.06, 1, 0.74);
    const reflMat = new THREE.MeshStandardMaterial({
      color: '#e2e8f0',
      roughness: 0.22,
      metalness: 0.85,
      emissive: '#94a3b8',
      emissiveIntensity: 0.35,
    });
    // Horizontal & vertical retro-reflective bands
    const band1 = addMesh(torso, new THREE.CylinderGeometry(0.195, 0.185, 0.045, 16), reflMat, 0, 0.13, 0);
    band1.scale.set(1.08, 1, 0.76);
    const band2 = addMesh(torso, new THREE.CylinderGeometry(0.208, 0.20, 0.045, 16), reflMat, 0, 0.27, 0);
    band2.scale.set(1.08, 1, 0.76);
    addMesh(torso, new THREE.BoxGeometry(0.042, 0.44, 0.31), reflMat, -0.11, 0.26, 0);
    addMesh(torso, new THREE.BoxGeometry(0.042, 0.44, 0.31), reflMat, 0.11, 0.26, 0);
  }

  // ── NECK & SCULPTED HEAD WITH FACIAL STRUCTURE & ERA HEADGEAR ──
  const head = new THREE.Group();
  head.position.set(0, 0.56, 0);
  torso.add(head);

  // Neck
  addMesh(head, new THREE.CylinderGeometry(0.056, 0.068, 0.11, 12), skinMat, 0, 0.03, 0);
  // Cranium + slight jaw taper
  const skull = addMesh(head, new THREE.SphereGeometry(0.128, 18, 14), skinMat, 0, 0.175, 0.005);
  skull.scale.set(0.92, 1.08, 0.98);
  // Subtle nose bridge & brow ridge for sculptural realism (no cartoon eyes!)
  addMesh(head, new THREE.BoxGeometry(0.028, 0.055, 0.045), skinMat, 0, 0.17, 0.125);
  addMesh(head, new THREE.BoxGeometry(0.13, 0.025, 0.04), skinMat, 0, 0.205, 0.105);
  // Ears
  addMesh(head, new THREE.SphereGeometry(0.026, 8, 8), skinMat, -0.118, 0.17, 0);
  addMesh(head, new THREE.SphereGeometry(0.026, 8, 8), skinMat, 0.118, 0.17, 0);

  // Hair cap
  const hairCap = addMesh(head, new THREE.SphereGeometry(0.132, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat, 0, 0.185, -0.01);
  hairCap.scale.set(0.94, 1.05, 1.02);

  // Era-authentic Headgear & Beards
  if (cfg.hat === 'nemes') {
    // Ancient Egyptian linen work headcloth (khat) draped behind ears
    const khat = addMesh(head, new THREE.SphereGeometry(0.142, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), mat('#ebe2ce', 0.9), 0, 0.19, -0.015);
    khat.scale.set(1.02, 1.06, 1.12);
    const band = addMesh(head, new THREE.TorusGeometry(0.126, 0.016, 8, 20), accentMat, 0, 0.22, 0.005);
    band.rotation.x = Math.PI / 2 - 0.12;
  } else if (cfg.hat === 'pilos') {
    // Classical Greek conical felt workman's cap (pilos) + sculpted Greek beard
    addMesh(head, new THREE.ConeGeometry(0.132, 0.18, 16), mat('#9e8669', 0.95), 0, 0.31, -0.01);
    const beard = addMesh(head, new THREE.SphereGeometry(0.088, 12, 10), hairMat, 0, 0.095, 0.055);
    beard.scale.set(1.0, 0.85, 0.78);
  } else if (cfg.hat === 'coif') {
    // Medieval linen mason's coif tied under chin
    const coif = addMesh(head, new THREE.SphereGeometry(0.138, 16, 12), mat('#dfd6c3', 0.92), 0, 0.185, -0.018);
    coif.scale.set(0.96, 1.06, 1.02);
  } else if (cfg.hat === 'berretta') {
    // Renaissance Florentine soft craftsman cap
    const cap = addMesh(head, new THREE.CylinderGeometry(0.155, 0.13, 0.09, 16), topMat, 0, 0.285, -0.01);
    cap.rotation.z = 0.12;
  } else if (cfg.hat === 'tricorn') {
    // Baroque tricorn workshop hat
    const brim = addMesh(head, new THREE.CylinderGeometry(0.22, 0.21, 0.025, 3), mat('#24262b', 0.88), 0, 0.265, 0);
    brim.rotation.y = Math.PI;
    addMesh(head, new THREE.CylinderGeometry(0.12, 0.135, 0.10, 14), mat('#24262b', 0.88), 0, 0.31, 0);
  } else if (cfg.hat === 'flatcap') {
    // 19th-c. Victorian flat newsboy cap
    const crown = addMesh(head, new THREE.SphereGeometry(0.145, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.45), mat('#3a3632', 0.9), 0, 0.24, -0.01);
    crown.scale.set(1.05, 0.65, 1.2);
    addMesh(head, new THREE.CylinderGeometry(0.11, 0.12, 0.018, 12, 1, false, -Math.PI * 0.5, Math.PI), mat('#2a2623', 0.88), 0, 0.245, 0.085);
  } else if (cfg.hat === 'hardhat' || cfg.hat === 'hardhat-hi-vis') {
    // Modern ANSI industrial safety hard hat with front brim & top stiffening ridge
    const shellColor = cfg.hat === 'hardhat-hi-vis' ? '#f8fafc' : '#facc15';
    const shellMat = new THREE.MeshStandardMaterial({ color: shellColor, roughness: 0.26, metalness: 0.08 });
    const dome = addMesh(head, new THREE.SphereGeometry(0.146, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), shellMat, 0, 0.225, -0.005);
    dome.scale.set(1.0, 0.96, 1.1);
    // Front safety visor brim
    const brim = addMesh(head, new THREE.CylinderGeometry(0.155, 0.162, 0.016, 18), shellMat, 0, 0.228, 0.025);
    brim.scale.set(0.98, 1, 1.16);
    // Top stiffening rib
    addMesh(head, new THREE.BoxGeometry(0.036, 0.04, 0.24), shellMat, 0, 0.355, -0.005);
    if (cfg.hat === 'hardhat-hi-vis') {
      // Protective wrap-around polycarbonate safety glasses
      const glassMat = new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.55 });
      addMesh(head, new THREE.BoxGeometry(0.18, 0.048, 0.04), glassMat, 0, 0.19, 0.115);
    }
  }

  // ── ARMS (articulated shoulder -> sleeve/upper arm -> elbow -> forearm -> hand/glove) ──
  const makeArm = (side: -1 | 1) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.235, 0.44, 0);
    torso.add(arm);

    const hasLongSleeves = cfg.garment === 'renaissance' || cfg.garment === 'baroque-coat' || cfg.garment === 'modern-work' || cfg.garment === 'hi-vis';
    const hasShortSleeves = cfg.garment === 'roman-tunic' || cfg.garment === 'medieval-apron' || cfg.garment === 'industrial' || (cfg.garment === 'exomis' && side === -1);
    const upperArmMat = cfg.garment === 'renaissance' ? accentMat : (hasLongSleeves || hasShortSleeves ? topMat : skinMat);
    const foreArmMat = hasLongSleeves ? (cfg.garment === 'renaissance' ? accentMat : topMat) : skinMat;
    const handMat = cfg.garment === 'hi-vis' || cfg.garment === 'modern-work' ? mat('#2b2f38', 0.8) : skinMat;

    // Shoulder deltoid
    addMesh(arm, new THREE.SphereGeometry(0.068, 10, 8), upperArmMat, 0, 0, 0);
    // Upper arm
    addMesh(arm, new THREE.CapsuleGeometry(0.054, 0.22, 6, 10), upperArmMat, side * 0.015, -0.15, 0);
    // Elbow + slightly bent forearm for realistic natural posture
    const forearm = new THREE.Group();
    forearm.position.set(side * 0.02, -0.29, 0);
    forearm.rotation.x = -0.28;
    arm.add(forearm);
    addMesh(forearm, new THREE.SphereGeometry(0.048, 8, 8), foreArmMat, 0, 0, 0);
    addMesh(forearm, new THREE.CapsuleGeometry(0.044, 0.22, 6, 10), foreArmMat, 0, -0.14, 0);
    // Sculpted hand / protective glove
    const hand = addMesh(forearm, new THREE.BoxGeometry(0.055, 0.095, 0.075), handMat, 0, -0.29, 0.01);
    hand.rotation.x = 0.1;
    return arm;
  };
  const armL = makeArm(-1);
  const armR = makeArm(1);

  return { g, torso, armL, armR, legL, legR, head };
}
