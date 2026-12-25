import * as THREE from 'three';
import type { PantheonTextureLibrary } from '@/three/pantheonTextures';

export type RomanRoleProp =
  | 'architect'
  | 'surveyor'
  | 'crane'
  | 'sculptor'
  | 'carpenter'
  | 'mason'
  | 'carrierBeam'
  | 'carrierBasket'
  | 'citizen';

export interface ArticulatedRomanNPC {
  group: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  headGroup: THREE.Group;
  walking: boolean;
  workAnim: 'none' | 'hammer' | 'talk';
  radius: number;
  angle: number;
  speed: number;
  phase: number;
}

const SKIN_TONES = [0xd4a682, 0xc89670, 0xddb28e, 0xb88462, 0xcf9f78];
const TUNIC_COLORS = [0x9c7f62, 0x7c5840, 0x5c6d7a, 0x8f7e65, 0x7a3830, 0x646b52, 0xa89476];

/**
 * Builds a true 3D articulated Roman humanoid character (1.72–1.80 m tall, soles strictly at y = 0).
 * Replaces flat 2D cardboard standees with grounded volumetric anatomy, draped tunics/togas,
 * Roman leather sandals, swinging legs/arms, real directional cast shadows, and 3D role props.
 */
export function buildRomanHumanoid(
  role: RomanRoleProp,
  seed: number,
  mats: {
    wood: THREE.Material;
    darkWood: THREE.Material;
    bronze: THREE.Material;
    marble: THREE.Material;
    iron: THREE.Material;
  },
): ArticulatedRomanNPC {
  const group = new THREE.Group();
  const isArchitect = role === 'architect';
  const skinMat = new THREE.MeshStandardMaterial({
    color: SKIN_TONES[seed % SKIN_TONES.length],
    roughness: 0.66,
    metalness: 0.02,
  });
  const garmentColor = isArchitect
    ? 0xede4d0
    : role === 'surveyor'
    ? 0x8d7658
    : role === 'sculptor'
    ? 0xd9d0be
    : role === 'crane'
    ? 0x6e6251
    : TUNIC_COLORS[seed % TUNIC_COLORS.length];

  const tunicMat = new THREE.MeshStandardMaterial({
    color: garmentColor,
    roughness: 0.88,
    metalness: 0.0,
  });
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x4b3120, roughness: 0.78 });
  const hairMat = new THREE.MeshStandardMaterial({
    color: isArchitect ? 0x9b9790 : seed % 3 === 0 ? 0x2c221b : 0x4a3525,
    roughness: 0.92,
  });
  const claviMat = new THREE.MeshStandardMaterial({ color: 0x7a1f24, roughness: 0.74 });

  // ── 1. LEGS & SANDALS (PIVOT AT HIP y = 0.82, SOLE EXACTLY AT y = 0.00!) ──
  const makeLeg = (xOff: number) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(xOff, 0.82, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.072, 0.42, 10), skinMat);
    thigh.position.y = -0.21;
    thigh.castShadow = true;
    const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.052, 0.34, 10), skinMat);
    calf.position.y = -0.56;
    calf.castShadow = true;
    // Calf strap wrap
    const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.06, 0.14, 10), leatherMat);
    wrap.position.y = -0.66;
    // Sandaled foot flat on y = -0.82 (world y = 0!)
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.075, 0.24), leatherMat);
    foot.position.set(0, -0.782, 0.045);
    foot.castShadow = true;
    legPivot.add(thigh, calf, wrap, foot);
    return legPivot;
  };
  const leftLeg = makeLeg(-0.11);
  const rightLeg = makeLeg(0.11);
  group.add(leftLeg, rightLeg);

  // ── 2. PELVIS, TUNIC SKIRT / TOGA & BELTED TORSO ──
  if (isArchitect) {
    // Full ankle-length draped Roman toga skirt
    const skirtProfile = [
      new THREE.Vector2(0.28, 0.1),
      new THREE.Vector2(0.27, 0.45),
      new THREE.Vector2(0.21, 0.84),
      new THREE.Vector2(0.22, 1.0),
    ];
    const togaSkirt = new THREE.Mesh(new THREE.LatheGeometry(skirtProfile, 16), tunicMat);
    togaSkirt.castShadow = true;
    togaSkirt.receiveShadow = true;
    group.add(togaSkirt);
  } else {
    const skirtProfile = [
      new THREE.Vector2(0.25, 0.56),
      new THREE.Vector2(0.23, 0.72),
      new THREE.Vector2(0.185, 0.88),
    ];
    const skirt = new THREE.Mesh(new THREE.LatheGeometry(skirtProfile, 14), tunicMat);
    skirt.castShadow = true;
    skirt.receiveShadow = true;
    group.add(skirt);
  }

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.185, 0.54, 14), tunicMat);
  torso.scale.set(1.06, 1, 0.78);
  torso.position.y = 1.15;
  torso.castShadow = true;
  torso.receiveShadow = true;
  group.add(torso);

  // Draped shoulder mantle & senatorial clavi / leather craftsman apron
  const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.225, 14, 10), isArchitect ? tunicMat : role === 'surveyor' ? leatherMat : tunicMat);
  shoulderCap.scale.set(1.18, 0.42, 0.82);
  shoulderCap.position.y = 1.38;
  shoulderCap.castShadow = true;
  group.add(shoulderCap);

  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.03, 6, 16), leatherMat);
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(1.05, 0.82, 1);
  belt.position.y = 0.92;
  group.add(belt);

  if (isArchitect) {
    const clavi = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.038, 6, 18, Math.PI * 1.15), claviMat);
    clavi.position.set(0.02, 1.24, 0.03);
    clavi.rotation.set(0.55, 0.35, -0.45);
    group.add(clavi);
  } else if (role === 'sculptor' || role === 'mason' || role === 'carpenter') {
    const apron = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.62, 0.05), leatherMat);
    apron.position.set(0, 0.84, 0.16);
    apron.castShadow = true;
    group.add(apron);
  }

  // ── 3. NECK, HEAD, NOSE, HAIR & BEARD ──
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.48, 0);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.072, 0.12, 10), skinMat);
  neck.position.y = 0.03;
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 14), skinMat);
  cranium.scale.set(0.88, 1.06, 0.96);
  cranium.position.y = 0.16;
  cranium.castShadow = true;
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.06, 5), skinMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 0.15, 0.12);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.132, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
  hair.scale.set(0.92, 1.02, 0.98);
  hair.position.set(0, 0.17, -0.015);
  headGroup.add(neck, cranium, nose, hair);

  if (isArchitect || role === 'crane' || role === 'mason' || seed % 2 === 1) {
    const beard = new THREE.Mesh(new THREE.SphereGeometry(0.076, 10, 8), hairMat);
    beard.scale.set(0.92, 0.72, 0.65);
    beard.position.set(0, 0.085, 0.072);
    headGroup.add(beard);
  }
  group.add(headGroup);

  // ── 4. ARTICULATED ARMS + REAL 3D PROPS ──
  const makeArm = (xOff: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(xOff, 1.35, 0);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.22, 10), tunicMat);
    sleeve.position.y = -0.1;
    sleeve.castShadow = true;
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.044, 0.34, 10), skinMat);
    arm.position.y = -0.34;
    arm.castShadow = true;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.046, 8, 8), skinMat);
    hand.position.y = -0.52;
    pivot.add(sleeve, arm, hand);
    return pivot;
  };
  const leftArm = makeArm(-0.255);
  const rightArm = makeArm(0.255);

  if (role === 'architect') {
    const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.36, 10), new THREE.MeshStandardMaterial({ color: 0xe6d4a8, roughness: 0.85 }));
    scroll.rotation.z = Math.PI / 2.2;
    scroll.position.set(0.0, -0.44, 0.14);
    rightArm.add(scroll);
    rightArm.rotation.x = -0.65;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.15, 8), mats.bronze);
    rod.position.set(-0.02, -0.35, 0.18);
    rod.rotation.x = 0.25;
    leftArm.add(rod);
    leftArm.rotation.x = -0.45;
  } else if (role === 'surveyor') {
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.85, 8), mats.wood);
    staff.position.set(0, -0.25, 0.15);
    rightArm.add(staff);
    rightArm.rotation.x = -0.55;
  } else if (role === 'sculptor' || role === 'mason' || role === 'carpenter') {
    const malletHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.34, 8), mats.darkWood);
    malletHandle.position.set(0, -0.48, 0.16);
    malletHandle.rotation.x = Math.PI / 2.4;
    const malletHead = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.15), role === 'mason' ? mats.iron : mats.wood);
    malletHead.position.set(0, -0.44, 0.31);
    rightArm.add(malletHandle, malletHead);
    rightArm.rotation.x = -0.8;
    leftArm.rotation.x = -0.6;
  } else if (role === 'carrierBeam') {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 2.2), mats.wood);
    beam.position.set(0.06, 0.14, 0);
    beam.castShadow = true;
    rightArm.add(beam);
    rightArm.rotation.x = -1.25;
    leftArm.rotation.x = -0.3;
  } else if (role === 'carrierBasket') {
    const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.28, 10), mats.wood);
    basket.position.set(-0.08, -0.46, 0.24);
    const stones = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), mats.marble);
    stones.position.set(-0.08, -0.32, 0.24);
    leftArm.add(basket, stones);
    leftArm.rotation.x = -0.7;
    rightArm.rotation.x = -0.6;
  } else if (role === 'crane') {
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.032, 6, 12), new THREE.MeshStandardMaterial({ color: 0xc2aa7c, roughness: 0.96 }));
    coil.position.set(0, -0.46, 0.1);
    leftArm.add(coil);
    leftArm.rotation.x = -0.45;
  }

  group.add(leftArm, rightArm);

  return {
    group,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    headGroup,
    walking: role === 'carrierBeam' || role === 'carrierBasket' || role === 'citizen',
    workAnim: role === 'sculptor' || role === 'mason' || role === 'carpenter' ? 'hammer' : isArchitect ? 'talk' : 'none',
    radius: 0,
    angle: 0,
    speed: 0,
    phase: seed * 1.37,
  };
}

/** Builds realistic curved terracotta Roman amphorae cluster using LatheGeometry. */
export function buildAmphoraCluster(textures: PantheonTextureLibrary): THREE.Group {
  const g = new THREE.Group();
  const clayMat = new THREE.MeshStandardMaterial({
    color: 0xb97450,
    map: textures.terracottaTile.map,
    roughness: 0.86,
  });
  const pts = [
    new THREE.Vector2(0.03, 0.0),
    new THREE.Vector2(0.11, 0.12),
    new THREE.Vector2(0.24, 0.42),
    new THREE.Vector2(0.22, 0.65),
    new THREE.Vector2(0.085, 0.82),
    new THREE.Vector2(0.095, 1.0),
    new THREE.Vector2(0.13, 1.04),
  ];
  const geo = new THREE.LatheGeometry(pts, 14);
  for (const [dx, dz, ry, sc] of [[0, 0, 0, 1.0], [0.5, 0.25, 0.6, 0.92], [-0.4, 0.35, -0.4, 0.86], [0.15, -0.48, 1.2, 0.95]]) {
    const a = new THREE.Mesh(geo, clayMat);
    a.position.set(dx, 0, dz);
    a.rotation.y = ry;
    a.scale.setScalar(sc);
    a.castShadow = true;
    a.receiveShadow = true;
    g.add(a);
  }
  return g;
}

/** Builds lime-mortar mixing trough (opus caementicium prep pit) with wet slaked lime surface. */
export function buildLimeMortarPit(woodMat: THREE.Material, limeMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const wallN = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.58, 0.22), woodMat);
  wallN.position.set(0, 0.29, -1.5);
  const wallS = wallN.clone();
  wallS.position.z = 1.5;
  const wallE = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.58, 3.2), woodMat);
  wallE.position.set(2.1, 0.29, 0);
  const wallW = wallE.clone();
  wallW.position.x = -2.1;
  const lime = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 2.8), limeMat);
  lime.rotation.x = -Math.PI / 2;
  lime.position.y = 0.42;
  [wallN, wallS, wallE, wallW].forEach((m) => { m.castShadow = true; m.receiveShadow = true; g.add(m); });
  g.add(lime);
  return g;
}

/** Spare marble column drums & travertine blocks waiting on timber rollers. */
export function buildColumnStagingYard(marbleMat: THREE.Material, travMat: THREE.Material, woodMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.8, 10), woodMat);
    roller.rotation.z = Math.PI / 2;
    roller.position.set(0, 0.14, -3.2 + i * 3.0);
    g.add(roller);
  }
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.72, 11.4, 24), marbleMat);
  shaft.rotation.x = Math.PI / 2;
  shaft.position.set(0, 0.96, -0.2);
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  g.add(shaft);
  for (let b = 0; b < 4; b++) {
    const ashlar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.75, 1.05), travMat);
    ashlar.position.set(2.4 + (b % 2) * 1.65, 0.375 + Math.floor(b / 2) * 0.75, -1.0 + (b % 2) * 0.4);
    ashlar.castShadow = true;
    ashlar.receiveShadow = true;
    g.add(ashlar);
  }
  return g;
}
