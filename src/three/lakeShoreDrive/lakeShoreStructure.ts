import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import { addBeveledBox, addSharpBox } from '@/three/shared/archvizStreetKit';
import { BAY, FL_H, LOBBY_H, LSD_TOWERS, PY, RES_FLOORS, SHAFT_H, TOP_Y } from './lakeShoreConstants';

export interface LakeShoreMaterials {
  miesBlack: THREE.MeshStandardMaterial;
  charcoalSteel: THREE.MeshStandardMaterial;
  brushedStainless: THREE.MeshStandardMaterial;
  travertine: THREE.MeshStandardMaterial;
  concreteCore: THREE.MeshStandardMaterial;
  towerGlass: THREE.MeshPhysicalMaterial;
  clearLobbyGlass: THREE.MeshPhysicalMaterial;
  drapeMat: THREE.MeshStandardMaterial;
  lobbyGlow: THREE.MeshStandardMaterial;
  unitGlow: THREE.MeshStandardMaterial;
}

export interface LakeShoreArchResult {
  lobbyLights: THREE.PointLight[];
}

/** Crisp Miesian Stainless/Black Lobby Address Plaque ("860" & "880") */
function createAddressNumberMat(pbr: ArchvizPhotoPbrLibrary, num: string): THREE.MeshStandardMaterial {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1b1e23';
  ctx.fillRect(0, 0, 512, 160);
  ctx.fillStyle = '#dce0e6';
  ctx.font = '700 84px "Helvetica Neue", "Arial", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(num + '  LAKE SHORE', 256, 84);
  const tex = pbr.trackTexture(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.34, metalness: 0.65 }));
}

/**
 * Builds Layers 2–7 of 860–880 North Lake Shore Drive (Ludwig Mies van der Rohe, 1948–1951):
 *  - Exact Trapezoidal Roman Travertine Lakefront Plaza Stylobate matching the real Chicago parcel!
 *  - Twin 26-story (82 m) identical steel-and-glass towers rotated 90° on their exact surveyed Chicago footprints
 *  - 6.4 m (21 ft) square structural bay grid, freestanding matte-black perimeter pilotis & Miesian re-entrant corners
 *  - Welded matte-black rolled-steel I-beam mullions every 1.6 m (InstancedMesh!) & horizontal steel spandrel plates
 *  - Reflective residential curtain glass + Mies's famous uniform light-grey apartment draperies (InstancedMesh!)
 *  - Recessed crystal-clear double-height lobbies with brushed-stainless elevator cores, luminous soffits & connecting steel canopy!
 */
export function buildLakeShoreArchitecture(
  layers: Record<string, THREE.Group>,
  pbr: ArchvizPhotoPbrLibrary,
  mats: LakeShoreMaterials,
): LakeShoreArchResult {
  const lobbyLights: THREE.PointLight[] = [];
  const dm = new THREE.Object3D();

  // =========================================================================
  // LAYER 2: PLAZA — EXACT TRAPEZOIDAL ROMAN TRAVERTINE LAKEFRONT STYLOBATE!
  // =========================================================================
  const plaza = layers.plaza;
  const lotShape = new THREE.Shape();
  // Real surveyed trapezoid: West = DeWitt (-19.2), North = Delaware (-38.5), South = Chestnut (+32.5), East = diagonal Lake Shore Dr!
  lotShape.moveTo(-19.2, 38.5);
  lotShape.lineTo(11.5, 38.5);
  lotShape.lineTo(32.5, -32.5);
  lotShape.lineTo(-19.2, -32.5);
  lotShape.closePath();

  const plinthGeo = new THREE.ExtrudeGeometry(lotShape, { depth: PY, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 });
  plinthGeo.rotateX(-Math.PI / 2);
  // World-space planar travertine UVs so ashlar blocks scale crisply without distortion!
  const pPos = plinthGeo.attributes.position;
  const pUv = plinthGeo.attributes.uv;
  for (let i = 0; i < pPos.count; i++) {
    pUv.setXY(i, pPos.getX(i) * 0.14, pPos.getZ(i) * 0.14);
  }
  const plinthMesh = new THREE.Mesh(plinthGeo, mats.travertine);
  plinthMesh.castShadow = true;
  plinthMesh.receiveShadow = true;
  plaza.add(plinthMesh);

  // Broad Roman Travertine ceremonial steps descending diagonally toward Lake Shore Drive promenade
  const stepAngle = Math.atan2(21.0, 71.0); // Exact parcel diagonal (~16.5°)
  const stepGroup = new THREE.Group();
  stepGroup.position.set(22.5, 0, -2.5);
  stepGroup.rotation.y = stepAngle;
  addBeveledBox(stepGroup, 2.8, 0.22, 26.0, 1.4, 0.11, 0, mats.travertine, { radius: 0.01 });
  addBeveledBox(stepGroup, 1.9, 0.22, 26.0, 0.95, 0.33, 0, mats.travertine, { radius: 0.01 });
  addBeveledBox(stepGroup, 1.0, 0.22, 26.0, 0.50, 0.55, 0, mats.travertine, { radius: 0.01 });
  plaza.add(stepGroup);

  // =========================================================================
  // LAYERS 3–7: TWIN ORTHOGONAL 26-STORY TOWERS (860 E–W & 880 N–S)
  // =========================================================================
  const struct = layers.structure;
  const cwGrp = layers.curtainwall;
  const glazGrp = layers.glazing;
  const lobbyGrp = layers.lobbies;
  const intGrp = layers.interior;

  const spandrelMats: THREE.Matrix4[] = [];
  const mulMatrices: THREE.Matrix4[] = [];
  const drapeMatrices: THREE.Matrix4[] = [];
  const unitGlowMatrices: THREE.Matrix4[] = [];

  let dSeed = 1951;
  const dRnd = () => {
    dSeed = (dSeed * 1664525 + 1013904223) >>> 0;
    return dSeed / 4294967296;
  };

  for (const tw of LSD_TOWERS) {
    const twW = tw.nx * BAY;
    const twD = tw.nz * BAY;
    const midY = PY + LOBBY_H + SHAFT_H / 2;

    // LAYER 3: STRUCTURE — 6.4 m Perimeter Matte-Black Steel Pilotis & Concrete Elevator Core
    for (let ix = 0; ix <= tw.nx; ix++) {
      for (let iz = 0; iz <= tw.nz; iz++) {
        const isPerim = ix === 0 || ix === tw.nx || iz === 0 || iz === tw.nz;
        if (!isPerim) continue;
        const px = tw.cx - twW / 2 + ix * BAY;
        const pz = tw.cz - twD / 2 + iz * BAY;
        addBeveledBox(struct, 0.72, LOBBY_H + 0.3, 0.72, px, PY + LOBBY_H / 2, pz, mats.miesBlack, { radius: 0.02 });
        addSharpBox(struct, 0.80, 0.14, 0.80, px, PY + 0.07, pz, mats.charcoalSteel);
      }
    }
    addSharpBox(struct, twW * 0.44, SHAFT_H - 1.5, twD * 0.44, tw.cx, midY, tw.cz, mats.concreteCore);

    // LAYER 4: CURTAIN WALL — Horizontal Steel Spandrel Plates & Welded Rolled-Steel I-Beam Mullions
    for (let f = 0; f <= RES_FLOORS; f++) {
      const fy = PY + LOBBY_H + f * FL_H;
      dm.position.set(tw.cx, fy, tw.cz);
      dm.rotation.set(0, 0, 0);
      dm.scale.set(twW + 0.14, 0.74, twD + 0.14);
      dm.updateMatrix();
      spandrelMats.push(dm.matrix.clone());
    }

    const subX = tw.nx * 4;
    const subZ = tw.nz * 4;
    for (let i = 0; i <= subX; i++) {
      const mx = tw.cx - twW / 2 + (i / subX) * twW;
      const isCol = i % 4 === 0;
      for (const side of [-1, 1]) {
        dm.position.set(mx, midY, tw.cz + side * (twD / 2 + 0.14));
        dm.rotation.set(0, 0, 0);
        dm.scale.set(isCol ? 0.56 : 0.16, SHAFT_H + 0.8, isCol ? 0.48 : 0.28);
        dm.updateMatrix();
        mulMatrices.push(dm.matrix.clone());
      }
    }
    for (let j = 1; j < subZ; j++) {
      const mz = tw.cz - twD / 2 + (j / subZ) * twD;
      const isCol = j % 4 === 0;
      for (const side of [-1, 1]) {
        dm.position.set(tw.cx + side * (twW / 2 + 0.14), midY, mz);
        dm.rotation.set(0, 0, 0);
        dm.scale.set(isCol ? 0.48 : 0.28, SHAFT_H + 0.8, isCol ? 0.56 : 0.16);
        dm.updateMatrix();
        mulMatrices.push(dm.matrix.clone());
      }
    }

    // Authentic Miesian Re-Entrant Corner Detail (signature steel angle notch on all 4 corners of BOTH towers!)
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const cx = tw.cx + sx * (twW / 2 + 0.04);
        const cz = tw.cz + sz * (twD / 2 + 0.04);
        addSharpBox(cwGrp, 0.22, SHAFT_H + 0.8, 0.72, cx + sx * 0.10, midY, cz - sz * 0.12, mats.miesBlack);
        addSharpBox(cwGrp, 0.72, SHAFT_H + 0.8, 0.22, cx - sx * 0.12, midY, cz + sz * 0.10, mats.miesBlack);
      }
    }

    // LAYER 5: GLAZING — Reflective Residential Glass, Uniform Light-Grey Draperies & Recessed Crystal Lobby!
    addSharpBox(glazGrp, twW - 0.14, SHAFT_H, twD - 0.14, tw.cx, midY, tw.cz, mats.towerGlass, false, false);

    // Mies's famous uniform pale-grey apartment draperies (varied open/partial/closed widths inside clear glass!)
    for (let f = 0; f < RES_FLOORS; f++) {
      const fy = PY + LOBBY_H + f * FL_H + FL_H * 0.52;
      for (let i = 0; i < subX; i++) {
        for (const side of [-1, 1]) {
          const r = dRnd();
          if (r < 0.30) continue;
          const dw = r < 0.68 ? 0.68 : 1.38;
          const mx = tw.cx - twW / 2 + (i + 0.5) * (twW / subX);
          dm.position.set(mx, fy, tw.cz + side * (twD / 2 - 0.24));
          dm.rotation.set(0, 0, 0);
          dm.scale.set(dw, FL_H - 0.85, 0.05);
          dm.updateMatrix();
          drapeMatrices.push(dm.matrix.clone());
        }
      }
      for (let j = 0; j < subZ; j++) {
        for (const side of [-1, 1]) {
          const r = dRnd();
          if (r < 0.30) continue;
          const dw = r < 0.68 ? 0.68 : 1.38;
          const mz = tw.cz - twD / 2 + (j + 0.5) * (twD / subZ);
          dm.position.set(tw.cx + side * (twW / 2 - 0.24), fy, mz);
          dm.rotation.set(0, Math.PI / 2, 0);
          dm.scale.set(dw, FL_H - 0.85, 0.05);
          dm.updateMatrix();
          drapeMatrices.push(dm.matrix.clone());
        }
      }
    }

    // Recessed crystal-clear ground-floor lobby glazing + slim stainless/aluminum doorway mullions!
    const lW = twW - 5.2;
    const lD = twD - 5.2;
    addSharpBox(glazGrp, lW, LOBBY_H - 0.2, lD, tw.cx, PY + LOBBY_H / 2, tw.cz, mats.clearLobbyGlass, false, false);
    for (let x = -lW / 2; x <= lW / 2 + 0.05; x += 2.6) {
      addSharpBox(glazGrp, 0.06, LOBBY_H - 0.2, 0.08, tw.cx + x, PY + LOBBY_H / 2, tw.cz + lD / 2, mats.brushedStainless);
      addSharpBox(glazGrp, 0.06, LOBBY_H - 0.2, 0.08, tw.cx + x, PY + LOBBY_H / 2, tw.cz - lD / 2, mats.brushedStainless);
    }
    for (let z = -lD / 2; z <= lD / 2 + 0.05; z += 2.6) {
      addSharpBox(glazGrp, 0.08, LOBBY_H - 0.2, 0.06, tw.cx + lW / 2, PY + LOBBY_H / 2, tw.cz + z, mats.brushedStainless);
      addSharpBox(glazGrp, 0.08, LOBBY_H - 0.2, 0.06, tw.cx - lW / 2, PY + LOBBY_H / 2, tw.cz + z, mats.brushedStainless);
    }

    // LAYER 6: LOBBIES — Brushed-Stainless Elevator Cores with Recessed Elevator Doors, Luminous Soffit & Address Plaque!
    const coreW = twW * 0.42;
    const coreD = twD * 0.42;
    addBeveledBox(lobbyGrp, coreW, LOBBY_H - 0.50, coreD, tw.cx, PY + (LOBBY_H - 0.50) / 2, tw.cz, mats.brushedStainless, { radius: 0.02 });
    // Crisp recessed dark-steel elevator doors & illuminated floor indicators on BOTH faces of each stainless core!
    if (tw.id === '860') {
      for (const dx of [-3.2, -1.1, 1.1, 3.2]) {
        for (const side of [-1, 1]) {
          addSharpBox(lobbyGrp, 1.18, 2.38, 0.08, tw.cx + dx, PY + 1.20, tw.cz + side * (coreD / 2 + 0.02), mats.charcoalSteel);
          addSharpBox(lobbyGrp, 0.42, 0.12, 0.05, tw.cx + dx, PY + 2.58, tw.cz + side * (coreD / 2 + 0.03), mats.lobbyGlow, false, false);
        }
      }
    } else {
      for (const dz of [-3.2, -1.1, 1.1, 3.2]) {
        for (const side of [-1, 1]) {
          addSharpBox(lobbyGrp, 0.08, 2.38, 1.18, tw.cx + side * (coreW / 2 + 0.02), PY + 1.20, tw.cz + dz, mats.charcoalSteel);
          addSharpBox(lobbyGrp, 0.05, 0.12, 0.42, tw.cx + side * (coreW / 2 + 0.03), PY + 2.58, tw.cz + dz, mats.lobbyGlow, false, false);
        }
      }
    }
    // Continuous glowing white lobby soffit cleanly BELOW the Floor 2 steel spandrel (-0.42 m)!
    addSharpBox(lobbyGrp, twW - 0.6, 0.12, twD - 0.6, tw.cx, PY + LOBBY_H - 0.46, tw.cz, mats.lobbyGlow, false, false);
    // Address lintel plaque centered cleanly between structural pilotis facing the central travertine court!
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.72), createAddressNumberMat(pbr, tw.id));
    if (tw.id === '860') {
      plaque.rotation.y = Math.PI;
      plaque.position.set(tw.cx + 3.2, PY + 3.25, tw.cz - lD / 2 - 0.06);
    } else {
      plaque.rotation.y = Math.PI / 2;
      plaque.position.set(tw.cx + lW / 2 + 0.06, PY + 3.25, tw.cz + 3.2);
    }
    lobbyGrp.add(plaque);

    const pl = new THREE.PointLight('#ffe4ae', 12.5, 36, 1.7);
    pl.position.set(tw.cx + (tw.id === '880' ? 5.5 : 0), PY + 4.8, tw.cz + (tw.id === '860' ? -5.5 : 0));
    lobbyGrp.add(pl);
    lobbyLights.push(pl);

    // LAYER 7: INTERIOR — Warm Illuminated Residential Floor Bands & Crisp Black-Steel Mechanical Penthouse
    for (let f = 1; f < RES_FLOORS; f += 2) {
      dm.position.set(tw.cx, PY + LOBBY_H + f * FL_H + 1.9, tw.cz);
      dm.rotation.set(0, 0, 0);
      dm.scale.set(twW - 2.2, 0.36, twD - 2.2);
      dm.updateMatrix();
      unitGlowMatrices.push(dm.matrix.clone());
    }
    addBeveledBox(intGrp, twW + 0.36, 0.62, twD + 0.36, tw.cx, TOP_Y + 0.28, tw.cz, mats.miesBlack, { radius: 0.025 });
    addSharpBox(intGrp, twW * 0.54, 3.8, twD * 0.54, tw.cx, TOP_Y + 2.2, tw.cz, mats.charcoalSteel);
  }

  // Commit InstancedMeshes across BOTH towers for blistering 60 FPS!
  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const spandrelInst = new THREE.InstancedMesh(unitBox, mats.charcoalSteel, spandrelMats.length);
  spandrelInst.castShadow = true;
  spandrelInst.receiveShadow = true;
  spandrelMats.forEach((m, i) => spandrelInst.setMatrixAt(i, m));
  spandrelInst.instanceMatrix.needsUpdate = true;
  cwGrp.add(spandrelInst);

  const mulInst = new THREE.InstancedMesh(unitBox, mats.miesBlack, mulMatrices.length);
  mulInst.castShadow = true;
  mulInst.receiveShadow = true;
  mulMatrices.forEach((m, i) => mulInst.setMatrixAt(i, m));
  mulInst.instanceMatrix.needsUpdate = true;
  cwGrp.add(mulInst);

  const drapeInst = new THREE.InstancedMesh(unitBox, mats.drapeMat, drapeMatrices.length);
  drapeMatrices.forEach((m, i) => drapeInst.setMatrixAt(i, m));
  drapeInst.instanceMatrix.needsUpdate = true;
  glazGrp.add(drapeInst);

  const glowInst = new THREE.InstancedMesh(unitBox, mats.unitGlow, unitGlowMatrices.length);
  unitGlowMatrices.forEach((m, i) => glowInst.setMatrixAt(i, m));
  glowInst.instanceMatrix.needsUpdate = true;
  intGrp.add(glowInst);

  // Iconic Sleek Low Matte-Black Steel Connecting Canopy Walkway bridging Tower 880 (z=-3.6) & Tower 860 (z=+10.2)!
  addBeveledBox(lobbyGrp, 5.2, 0.22, 14.4, -3.2, PY + 3.42, 3.3, mats.miesBlack, { radius: 0.015 });
  addSharpBox(lobbyGrp, 4.6, 0.08, 13.8, -3.2, PY + 3.28, 3.3, mats.lobbyGlow, false, false);
  for (const cx of [-5.5, -0.9]) {
    for (const cz of [-2.4, 3.3, 9.0]) {
      addSharpBox(lobbyGrp, 0.14, 3.4, 0.14, cx, PY + 1.7, cz, mats.miesBlack);
    }
  }

  return { lobbyLights };
}
