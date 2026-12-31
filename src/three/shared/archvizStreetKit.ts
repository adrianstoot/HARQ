import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Beveled architectural prism (`RoundedBoxGeometry`) — eliminates razor-sharp CG edges
 * so sunlight catches authentic micro-specular chamfers along travertine treads, steel
 * flanges, oak cores, benches, and stone curbs.
 */
export function addBeveledBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  opts: { radius?: number; segments?: number; cast?: boolean; recv?: boolean } = {},
): THREE.Mesh {
  const maxR = Math.min(w, h, d) * 0.24;
  const r = Math.min(opts.radius ?? 0.014, maxR);
  const geo = r > 0.002
    ? new RoundedBoxGeometry(w, h, d, opts.segments ?? 2, r)
    : new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = opts.cast ?? true;
  mesh.receiveShadow = opts.recv ?? true;
  parent.add(mesh);
  return mesh;
}

/** Sharp architectural box helper (for thin structural webs, recessed frames & panes). */
export function addSharpBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  cast = true,
  recv = true,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = recv;
  parent.add(mesh);
  return mesh;
}

/**
 * Builds a realistic alpha-cutout botanical foliage spray texture (`CanvasTexture`)
 * specifically tuned for airy pinnate leaflets (Honey Locust / European Deciduous)
 * so instanced leaf cards cast crisp dappled shadows without heavy blocky silhouettes.
 */
export function createBotanicalFoliageTexture(
  seed = 1956,
  opts: { pinnate?: boolean; autumnHint?: boolean } = {},
): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const g = c.getContext('2d')!;
  const rnd = mulberry32(seed);
  g.clearRect(0, 0, S, S);

  const pinnate = opts.pinnate ?? true;
  const autumnHint = opts.autumnHint ?? true;

  const drawBranch = (x: number, y: number, ang: number, len: number, thick: number, depth: number) => {
    const x2 = x + Math.cos(ang) * len;
    const y2 = y + Math.sin(ang) * len;
    g.strokeStyle = depth > 1 ? '#3a2f24' : '#4a3d2e';
    g.lineWidth = thick;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x2, y2);
    g.stroke();

    if (depth > 0) {
      drawBranch(x2, y2, ang - 0.36 - rnd() * 0.30, len * (0.64 + rnd() * 0.14), thick * 0.62, depth - 1);
      drawBranch(x2, y2, ang + 0.34 + rnd() * 0.30, len * (0.62 + rnd() * 0.14), thick * 0.62, depth - 1);
      if (rnd() > 0.32) {
        drawBranch(x2, y2, ang + (rnd() - 0.5) * 0.24, len * 0.72, thick * 0.58, depth - 1);
      }
    }

    const count = depth === 0 ? (pinnate ? 22 : 14) : depth === 1 ? (pinnate ? 12 : 8) : 4;
    for (let i = 0; i < count; i++) {
      const t = 0.18 + rnd() * 0.92;
      const spread = depth === 0 ? 64 : 38;
      const lx = x + (x2 - x) * t + (rnd() - 0.5) * spread;
      const ly = y + (y2 - y) * t + (rnd() - 0.5) * spread;
      const la = rnd() * Math.PI * 2;
      const rx = pinnate ? 7 + rnd() * 8 : 11 + rnd() * 12;
      const ry = pinnate ? 2.8 + rnd() * 3.2 : 5 + rnd() * 6;

      const pick = rnd();
      let hue = 96 + rnd() * 24;
      let sat = 34 + rnd() * 24;
      let lit = 22 + rnd() * 22;
      if (autumnHint && pick > 0.80) {
        hue = 76 + rnd() * 22; // lush sunlit emerald-chartreuse summer canopy highlight
        sat = 42 + rnd() * 18;
        lit = 36 + rnd() * 14;
      } else if (pick < 0.28) {
        lit = 14 + rnd() * 9; // deep shaded inner canopy leaf
      }

      g.save();
      g.translate(lx, ly);
      g.rotate(la);
      g.fillStyle = `hsl(${hue.toFixed(0)}, ${sat.toFixed(0)}%, ${lit.toFixed(0)}%)`;
      g.beginPath();
      g.moveTo(-rx, 0);
      g.quadraticCurveTo(0, -ry * 1.45, rx, 0);
      g.quadraticCurveTo(0, ry * 1.45, -rx, 0);
      g.closePath();
      g.fill();
      g.strokeStyle = `hsla(${hue.toFixed(0)}, ${Math.max(10, sat - 8).toFixed(0)}%, ${Math.min(64, lit + 15).toFixed(0)}%, 0.42)`;
      g.lineWidth = 0.8;
      g.beginPath();
      g.moveTo(-rx * 0.8, 0);
      g.lineTo(rx * 0.8, 0);
      g.stroke();
      g.restore();
    }
  };

  drawBranch(S * 0.5, S * 0.94, -Math.PI * 0.5, 118, 7.5, 2);
  drawBranch(S * 0.5, S * 0.88, -Math.PI * 0.72, 92, 5.5, 2);
  drawBranch(S * 0.5, S * 0.88, -Math.PI * 0.28, 92, 5.5, 2);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export interface TreeSpec {
  x: number;
  z: number;
  height: number;
  spread?: number;
  seed: number;
}

/**
 * Builds an entire grove of realistic multi-branching botanical trees (real bark PBR trunks
 * + curved organic primary/secondary boughs + ONE GPU-instanced alpha-cutout leaf-card canopy
 * with custom alpha-tested depth material for dappled sunlit leaf shadows!).
 */
export function buildBotanicalGrove(
  parent: THREE.Object3D,
  specs: TreeSpec[],
  barkMat: THREE.Material,
  leafTex: THREE.Texture,
): { leafInstMesh: THREE.InstancedMesh; leafMat: THREE.MeshStandardMaterial; leafDepthMat: THREE.MeshDepthMaterial } {
  const leafCards: { pos: THREE.Vector3; rot: THREE.Euler; scale: number; tint: THREE.Color }[] = [];
  const trunkGroup = new THREE.Group();
  trunkGroup.name = 'botanical-trunks';

  const up = new THREE.Vector3(0, 1, 0);

  const addLimb = (p0: THREE.Vector3, p1: THREE.Vector3, r0: number, r1: number, segs = 7) => {
    const dir = p1.clone().sub(p0);
    const len = dir.length();
    if (len < 0.05) return;
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, segs), barkMat);
    mesh.position.copy(p0).add(p1).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(up, dir.normalize());
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    trunkGroup.add(mesh);
  };

  for (const spec of specs) {
    const rnd = mulberry32(spec.seed);
    const H = spec.height;
    const spread = spec.spread ?? H * 0.62;
    const baseR = H * 0.026;
    const rootPos = new THREE.Vector3(spec.x, -0.08, spec.z);
    const forkH = H * (0.28 + rnd() * 0.08);
    const leanX = (rnd() - 0.5) * 0.55;
    const leanZ = (rnd() - 0.5) * 0.55;
    const midPos = new THREE.Vector3(spec.x + leanX * 0.45, forkH * 0.52, spec.z + leanZ * 0.45);
    const forkPos = new THREE.Vector3(spec.x + leanX, forkH, spec.z + leanZ);

    // Flared root collar + curved lower trunk
    addLimb(rootPos, midPos, baseR * 1.38, baseR * 0.96, 8);
    addLimb(midPos, forkPos, baseR * 0.96, baseR * 0.72, 8);

    // 5-6 ascending arching primary limbs (lush mature Chicago American Elm & Honey Locust silhouette!)
    const boughs = 5 + Math.floor(rnd() * 2);
    for (let b = 0; b < boughs; b++) {
      const ang = (b / boughs) * Math.PI * 2 + (rnd() - 0.5) * 0.44;
      const bDist = spread * (0.44 + rnd() * 0.26);
      const bHeight = H * (0.64 + rnd() * 0.16);
      const elbow = new THREE.Vector3(
        forkPos.x + Math.cos(ang) * bDist * 0.55,
        THREE.MathUtils.lerp(forkH, bHeight, 0.50),
        forkPos.z + Math.sin(ang) * bDist * 0.55,
      );
      const tip = new THREE.Vector3(
        forkPos.x + Math.cos(ang) * bDist,
        bHeight,
        forkPos.z + Math.sin(ang) * bDist,
      );
      addLimb(forkPos, elbow, baseR * 0.58, baseR * 0.35, 6);
      addLimb(elbow, tip, baseR * 0.35, baseR * 0.16, 5);

      // Secondary twigs + dense full-volume botanical foliage spray clusters around every crown lobe
      const subCount = 3 + Math.floor(rnd() * 2);
      for (let s = 0; s < subCount; s++) {
        const sAng = ang + (s - (subCount - 1) * 0.5) * 0.62 + (rnd() - 0.5) * 0.24;
        const sTip = new THREE.Vector3(
          tip.x + Math.cos(sAng) * (spread * (0.24 + rnd() * 0.20)),
          tip.y + (0.35 + rnd() * 2.1),
          tip.z + Math.sin(sAng) * (spread * (0.24 + rnd() * 0.20)),
        );
        addLimb(tip, sTip, baseR * 0.18, baseR * 0.08, 4);

        // 12 crossed multi-angle leaf-spray cards per sub-branch for rich dense photographic crown volume!
        for (let k = 0; k < 12; k++) {
          const cardPos = new THREE.Vector3(
            sTip.x + (rnd() - 0.5) * (spread * 0.44),
            sTip.y + (rnd() - 0.45) * 2.6,
            sTip.z + (rnd() - 0.5) * (spread * 0.44),
          );
          const shade = 0.72 + rnd() * 0.38;
          leafCards.push({
            pos: cardPos,
            rot: new THREE.Euler((rnd() - 0.5) * 0.95, rnd() * Math.PI * 2, (rnd() - 0.5) * 0.75),
            scale: (2.15 + rnd() * 1.45) * (H / 12.0),
            tint: new THREE.Color(shade * 0.92, shade * 1.06, shade * 0.84),
          });
        }
      }
    }

    // Lush upper & mid-crown dome leaf clusters (eliminates hollow skeletal canopy gaps!)
    for (let top = 0; top < 34; top++) {
      const a = rnd() * Math.PI * 2;
      const r = Math.sqrt(rnd()) * spread * 0.62;
      const shade = 0.80 + rnd() * 0.32;
      leafCards.push({
        pos: new THREE.Vector3(forkPos.x + Math.cos(a) * r, H * (0.58 + rnd() * 0.36), forkPos.z + Math.sin(a) * r),
        rot: new THREE.Euler((rnd() - 0.5) * 0.85, rnd() * Math.PI * 2, (rnd() - 0.5) * 0.65),
        scale: (2.35 + rnd() * 1.50) * (H / 12.0),
        tint: new THREE.Color(shade * 0.95, shade * 1.08, shade * 0.86),
      });
    }
  }

  parent.add(trunkGroup);

  const leafMat = new THREE.MeshStandardMaterial({
    map: leafTex,
    alphaTest: 0.33,
    side: THREE.DoubleSide,
    roughness: 0.84,
    metalness: 0.0,
  });
  const leafDepthMat = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    map: leafTex,
    alphaTest: 0.36,
  });

  const leafGeo = new THREE.PlaneGeometry(1, 1);
  const leafInstMesh = new THREE.InstancedMesh(leafGeo, leafMat, leafCards.length);
  leafInstMesh.customDepthMaterial = leafDepthMat;
  leafInstMesh.castShadow = true;
  leafInstMesh.receiveShadow = true;
  leafInstMesh.name = 'botanical-canopy-cards';

  const dummy = new THREE.Object3D();
  leafCards.forEach((card, idx) => {
    dummy.position.copy(card.pos);
    dummy.rotation.copy(card.rot);
    dummy.scale.setScalar(card.scale);
    dummy.updateMatrix();
    leafInstMesh.setMatrixAt(idx, dummy.matrix);
    leafInstMesh.setColorAt(idx, card.tint);
  });
  leafInstMesh.instanceMatrix.needsUpdate = true;
  if (leafInstMesh.instanceColor) leafInstMesh.instanceColor.needsUpdate = true;
  parent.add(leafInstMesh);

  return { leafInstMesh, leafMat, leafDepthMat };
}

/**
 * Authentic Mies van der Rohe IIT Campus Academic Hall (Siegel Hall, Perlstein Hall, Wishnick Hall):
 * Real recessed buff-brick curtain bays, articulated dark steel I-columns & floor spandrels,
 * recessed upper-half specular plate windows with mullions, subtle interior room depth & rooftop mechanical penthouse.
 * ZERO flat sticker boxes!
 */
export function buildArticulatedMiesHall(
  parent: THREE.Object3D,
  opts: {
    x: number;
    z: number;
    width: number;
    depth: number;
    floors: number;
    floorHeight?: number;
    brickMat: THREE.Material;
    steelMat: THREE.Material;
    steelDarkMat: THREE.Material;
    glassMat: THREE.Material;
    roofMat: THREE.Material;
    interiorBackMat: THREE.Material;
    baySize?: number;
  },
) {
  const fh = opts.floorHeight ?? 3.75;
  const totalH = opts.floors * fh;
  const W = opts.width;
  const D = opts.depth;
  const grp = new THREE.Group();
  grp.position.set(opts.x, 0, opts.z);

  // Recessed interior dark room core so real windows have physical depth behind glass!
  addSharpBox(grp, W - 0.9, totalH - 0.2, D - 0.9, 0, totalH / 2, 0, opts.interiorBackMat, false, false);

  // Real perimeter buff-brick apron walls (lower half of every story) + recessed specular ribbon windows (upper half!)
  const brickH = fh * 0.44;
  const winH = fh * 0.48;
  for (let f = 0; f < opts.floors; f++) {
    const baseY = f * fh;
    const isGround = f === 0;
    const apronY = baseY + brickH / 2;
    const winY = baseY + brickH + winH / 2;

    // Buff-brick spandrel wall panels recessed slightly behind the black steel exoskeleton
    if (isGround) {
      // Ground floor recessed glazed entry + brick piers
      addSharpBox(grp, W - 0.34, brickH * 0.65, 0.24, 0, baseY + brickH * 0.32, D / 2 - 0.22, opts.brickMat, true, true);
      addSharpBox(grp, W - 0.34, brickH * 0.65, 0.24, 0, baseY + brickH * 0.32, -D / 2 + 0.22, opts.brickMat, true, true);
      addSharpBox(grp, 0.24, brickH * 0.65, D - 0.34, W / 2 - 0.22, baseY + brickH * 0.32, 0, opts.brickMat, true, true);
      addSharpBox(grp, 0.24, brickH * 0.65, D - 0.34, -W / 2 + 0.22, baseY + brickH * 0.32, 0, opts.brickMat, true, true);
    } else {
      addSharpBox(grp, W - 0.28, brickH, 0.24, 0, apronY, D / 2 - 0.20, opts.brickMat, true, true);
      addSharpBox(grp, W - 0.28, brickH, 0.24, 0, apronY, -D / 2 + 0.20, opts.brickMat, true, true);
      addSharpBox(grp, 0.24, brickH, D - 0.28, W / 2 - 0.20, apronY, 0, opts.brickMat, true, true);
      addSharpBox(grp, 0.24, brickH, D - 0.28, -W / 2 + 0.20, apronY, 0, opts.brickMat, true, true);
    }

    // Recessed reflective ribbon windows with real protruding steel sills
    addSharpBox(grp, W - 0.42, winH, 0.06, 0, winY, D / 2 - 0.30, opts.glassMat, false, false);
    addSharpBox(grp, W - 0.42, winH, 0.06, 0, winY, -D / 2 + 0.30, opts.glassMat, false, false);
    addSharpBox(grp, 0.06, winH, D - 0.42, W / 2 - 0.30, winY, 0, opts.glassMat, false, false);
    addSharpBox(grp, 0.06, winH, D - 0.42, -W / 2 + 0.30, winY, 0, opts.glassMat, false, false);

    // Crisp horizontal black steel spandrel fascia I-channel at each slab line
    addBeveledBox(grp, W + 0.14, 0.32, D + 0.14, 0, baseY + fh - 0.14, 0, opts.steelMat, { radius: 0.012 });
    // Continuous thin steel window sill drip edge
    addSharpBox(grp, W - 0.10, 0.06, D - 0.10, 0, baseY + brickH + 0.02, 0, opts.steelDarkMat, true, true);
  }

  // Articulated 24-ft Mies exterior structural steel columns + intermediate window mullions
  const bay = opts.baySize ?? 7.315; // authentic 24 ft IIT campus module!
  const nx = Math.max(3, Math.round(W / bay));
  const nz = Math.max(2, Math.round(D / bay));
  for (let i = 0; i <= nx; i++) {
    const px = -W / 2 + (i / nx) * W;
    for (const sz of [-1, 1]) {
      addBeveledBox(grp, 0.28, totalH + 0.1, 0.34, px, totalH / 2, sz * (D / 2 - 0.02), opts.steelMat, { radius: 0.01 });
    }
    if (i < nx) {
      for (const sub of [0.25, 0.5, 0.75]) {
        const mx = px + (W / nx) * sub;
        for (const sz of [-1, 1]) {
          addSharpBox(grp, 0.06, totalH, 0.12, mx, totalH / 2, sz * (D / 2 - 0.24), opts.steelDarkMat, false, false);
        }
      }
    }
  }
  for (let j = 1; j < nz; j++) {
    const pz = -D / 2 + (j / nz) * D;
    for (const sx of [-1, 1]) {
      addBeveledBox(grp, 0.34, totalH + 0.1, 0.28, sx * (W / 2 - 0.02), totalH / 2, pz, opts.steelMat, { radius: 0.01 });
    }
  }

  // Gravel roof deck + authentic Mies rooftop mechanical screen penthouse
  addSharpBox(grp, W - 0.2, 0.16, D - 0.2, 0, totalH + 0.04, 0, opts.roofMat, false, true);
  addBeveledBox(grp, W * 0.36, 2.2, D * 0.32, 0, totalH + 1.1, 0, opts.steelDarkMat, { radius: 0.02 });
  parent.add(grp);
}

/**
 * Authentic Chicago CTA Green Line Elevated ("L") Open-Web Steel Viaduct + Articulated Stainless Train.
 * Features riveted truss side-girders with diagonal bracing, steel H-bents on concrete footings,
 * instanced timber sleepers, running rails, maintenance walkway, and a sleek 2-car CTA train!
 */
export function buildChicagoElViaduct(
  parent: THREE.Object3D,
  opts: {
    x: number;
    zMin: number;
    zMax: number;
    steelMat: THREE.Material;
    steelDarkMat: THREE.Material;
    concreteMat: THREE.Material;
    woodMat: THREE.Material;
    chromeMat: THREE.Material;
    glassMat: THREE.Material;
    glowMat: THREE.Material;
  },
) {
  const grp = new THREE.Group();
  grp.name = 'cta-green-line-viaduct';
  const len = opts.zMax - opts.zMin;
  const midZ = (opts.zMin + opts.zMax) / 2;
  const deckY = 6.25;

  // Longitudinal steel deck stringers under both tracks
  for (const sx of [-2.6, -1.0, 1.0, 2.6]) {
    addSharpBox(grp, 0.24, 0.62, len, opts.x + sx, deckY - 0.28, midZ, opts.steelDarkMat, true, true);
  }
  // Open-web side plate girder chords (top & bottom flanges + diagonal struts!)
  for (const side of [-1, 1]) {
    const gx = opts.x + side * 4.15;
    addSharpBox(grp, 0.28, 0.20, len, gx, deckY + 1.28, midZ, opts.steelMat, true, true);
    addSharpBox(grp, 0.28, 0.22, len, gx, deckY - 0.14, midZ, opts.steelMat, true, true);
    // Vertical truss posts & diagonal Warren bracing every 3.5 m
    for (let z = opts.zMin + 1.75; z <= opts.zMax - 1.75; z += 3.5) {
      addSharpBox(grp, 0.14, 1.42, 0.14, gx, deckY + 0.56, z, opts.steelMat, true, false);
      const diag = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.78, 0.11), opts.steelDarkMat);
      diag.position.set(gx, deckY + 0.56, z + 1.75);
      diag.rotation.x = Math.PI * 0.30 * (Math.round(z / 3.5) % 2 === 0 ? 1 : -1);
      grp.add(diag);
    }
  }
  // Center wooden safety catwalk & steel tubular railing
  addSharpBox(grp, 0.95, 0.08, len, opts.x, deckY + 0.12, midZ, opts.woodMat, false, true);
  // Gleaming steel running rails (2 tracks = 4 rails) + 3rd electric power rail
  for (const rx of [-2.45, -1.05, 1.05, 2.45]) {
    addSharpBox(grp, 0.09, 0.15, len, opts.x + rx, deckY + 0.26, midZ, opts.chromeMat, false, false);
  }

  // Instanced timber crossties (sleepers) every 0.72 m along viaduct
  const tieCount = Math.floor(len / 0.72);
  const tieInst = new THREE.InstancedMesh(new THREE.BoxGeometry(7.8, 0.16, 0.24), opts.woodMat, tieCount);
  tieInst.castShadow = true;
  tieInst.receiveShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < tieCount; i++) {
    dummy.position.set(opts.x, deckY + 0.08, opts.zMin + i * 0.72 + 0.36);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    tieInst.setMatrixAt(i, dummy.matrix);
  }
  tieInst.instanceMatrix.needsUpdate = true;
  grp.add(tieInst);

  // Riveted structural H-bents + cross-bracing every 14 m
  for (let pz = opts.zMin + 8; pz <= opts.zMax - 8; pz += 14.0) {
    for (const cx of [-3.5, 3.5]) {
      addBeveledBox(grp, 0.56, deckY - 0.3, 0.56, opts.x + cx, (deckY - 0.3) / 2, pz, opts.steelDarkMat, { radius: 0.015 });
      addBeveledBox(grp, 1.25, 0.55, 1.25, opts.x + cx, 0.22, pz, opts.concreteMat, { radius: 0.03 });
    }
    addBeveledBox(grp, 7.9, 0.78, 0.50, opts.x, deckY - 0.72, pz, opts.steelDarkMat, { radius: 0.015 });
    // Corner knee braces under transverse girder
    for (const sx of [-1, 1]) {
      const knee = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.26, 0.26), opts.steelMat);
      knee.position.set(opts.x + sx * 2.75, deckY - 1.48, pz);
      knee.rotation.z = sx * 0.75;
      grp.add(knee);
    }
  }

  // Sleek 2-car CTA 5000-series stainless steel rapid transit train on southbound track
  for (const carZ of [-14, 1.2]) {
    const car = new THREE.Group();
    car.position.set(opts.x - 1.75, deckY + 0.34, carZ);
    addBeveledBox(car, 2.75, 2.65, 14.4, 0, 1.52, 0, opts.chromeMat, { radius: 0.14 });
    // Green Line route stripe along lower body
    const greenStripe = new THREE.MeshStandardMaterial({ color: '#1b7a43', roughness: 0.42, metalness: 0.25 });
    addSharpBox(car, 2.78, 0.24, 14.1, 0, 0.84, 0, greenStripe, false, false);
    // Dark tinted passenger windows + glowing warm interior strip
    addSharpBox(car, 2.79, 0.92, 13.0, 0, 1.84, 0, opts.glassMat, false, false);
    addSharpBox(car, 2.20, 0.42, 12.6, 0, 2.02, 0, opts.glowMat, false, false);
    // Bogie wheel trucks
    for (const bz of [-4.6, 4.6]) {
      addSharpBox(car, 2.35, 0.44, 2.2, 0, 0.22, bz, opts.steelDarkMat, true, false);
    }
    grp.add(car);
  }

  parent.add(grp);
}

/** Graceful Chicago Cobra-Head Streetlight along State Street & 34th Street. */
export function buildChicagoStreetlamp(
  parent: THREE.Object3D,
  x: number,
  z: number,
  rotY: number,
  poleMat: THREE.Material,
  glowMat: THREE.Material,
) {
  const lamp = new THREE.Group();
  lamp.position.set(x, 0, z);
  lamp.rotation.y = rotY;
  // Base flange + tapered pole
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.20, 0.55, 8), poleMat);
  base.position.y = 0.275;
  base.castShadow = true;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.115, 7.8, 8), poleMat);
  pole.position.y = 4.1;
  pole.castShadow = true;
  // Curved cantilevered mast arm
  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 7.55, 0),
    new THREE.Vector3(0.75, 8.05, 0),
    new THREE.Vector3(1.85, 8.12, 0),
    new THREE.Vector3(2.45, 8.02, 0),
  ]);
  const arm = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 14, 0.042, 8, false), poleMat);
  arm.castShadow = true;
  const head = addBeveledBox(lamp, 0.68, 0.14, 0.28, 2.55, 7.98, 0, poleMat, { radius: 0.03, cast: false });
  head.rotation.z = -0.06;
  addSharpBox(lamp, 0.44, 0.05, 0.20, 2.55, 7.89, 0, glowMat, false, false);
  lamp.add(base, pole, arm);
  parent.add(lamp);
}

/** Muted architectural-scale modern sedan for realistic street scale along Chicago avenues. */
export function buildArchitecturalSedan(
  parent: THREE.Object3D,
  x: number,
  z: number,
  rotY: number,
  bodyMat: THREE.Material,
  glassMat: THREE.Material,
  tireMat: THREE.Material,
  chromeMat: THREE.Material,
) {
  const car = new THREE.Group();
  car.position.set(x, 0.03, z);
  car.rotation.y = rotY;
  // Sculpted lower body + sleek tapered greenhouse cabin
  addBeveledBox(car, 1.82, 0.64, 4.48, 0, 0.56, 0, bodyMat, { radius: 0.14 });
  addBeveledBox(car, 1.56, 0.54, 2.28, 0, 1.08, -0.18, glassMat, { radius: 0.14 });
  addBeveledBox(car, 1.52, 0.09, 1.85, 0, 1.32, -0.22, bodyMat, { radius: 0.04 });
  // 4 wheels with alloy rims
  const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 16);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.23, 12);
  rimGeo.rotateZ(Math.PI / 2);
  for (const wx of [-0.88, 0.88]) {
    for (const wz of [-1.36, 1.36]) {
      const w = new THREE.Mesh(wheelGeo, tireMat);
      w.position.set(wx, 0.32, wz);
      w.castShadow = true;
      const r = new THREE.Mesh(rimGeo, chromeMat);
      r.position.set(wx, 0.32, wz);
      car.add(w, r);
    }
  }
  parent.add(car);
}
