import * as THREE from 'three';
import { disposeObject } from '@/utils/disposeScene';
import { createArchitecturalScanMaterial } from '@/shaders/ScanMaterial';
import type { BuilderMaterials } from '../engine/MaterialLibrary';
import type { AssetBridge, SurveyedPantheonLayers } from '../engine/AssetBridge';
import type { BuilderPhaseId } from '../types';

/**
 * Interactive 6-Phase Pantheon Builder (Campus Martius, 119–125 AD):
 * - Reuses HARQ's real surveyed Pantheon layers (AssetBridge) progressively by construction phase.
 * - Uses InstancedMesh for curved bipedales bricks (200), caementa tuff chunks (96), and survey stakes (32).
 * - Implements 3-level LOD on timber perimeter scaffolding.
 * - Interactive hero stations matching all reference views:
 *   0) Replanteo 43.3 m lime circle & stakes
 *   1) Annular foundation trench + shuttering + mortar/caementa
 *   2) Curved opus testaceum brick course + mortar trough + glowing golden/green ghost brick
 *   3) Interior Polyspaston winch + dynamic TubeGeometry hemp rope + swaying travertine cornice block
 *   4) Oak vault centering arch ribs with Roman numerals + glowing iron-spike mortise joint
 *   5) Interior Giallo Antico marble cladding + bronze anchors + brick backing + oculus reveal
 */

export class PantheonBuilder {
  readonly group = new THREE.Group();
  readonly surveyed: SurveyedPantheonLayers;
  private siteProps: ReturnType<AssetBridge['buildSiteLibraryProps']>;

  // Instanced meshes (zero draw-call bloat)
  private stakeInst: THREE.InstancedMesh;
  private caementaInst: THREE.InstancedMesh;
  private brickInst: THREE.InstancedMesh;
  private brickCountTotal = 160;
  private brickPlacedCount = 14;

  // Interactive station groups
  private phase0Group = new THREE.Group();
  private phase1Group = new THREE.Group();
  private phase2Group = new THREE.Group();
  private phase3CraneGroup = new THREE.Group();
  private phase4CenteringGroup = new THREE.Group();
  private phase5MarbleGroup = new THREE.Group();

  // Dynamic visual feedback handles
  private mortarBedMesh!: THREE.Mesh;
  private brickGhostMesh!: THREE.Mesh;
  private brickGhostMat!: THREE.MeshBasicMaterial;
  private brickGhostWire!: THREE.LineSegments;
  private craneBoomGroup = new THREE.Group();
  private craneBlockGroup = new THREE.Group();
  private craneDrum!: THREE.Mesh;
  private craneRopeMesh: THREE.Mesh | null = null;
  private craneRopeMat: THREE.MeshStandardMaterial;
  private marbleSlabMesh!: THREE.Mesh;
  private marbleGlowWire!: THREE.LineSegments;
  private centeringGlowWire!: THREE.LineSegments;
  private scaffoldLod: THREE.LOD;
  private foundationMortarPlane!: THREE.Mesh;
  private xrayActive = false;
  private xrayOrigMats = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
  private xrayCompressionMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 44, THREE.FrontSide);
  private xrayTensionMat = createArchitecturalScanMaterial('#8eb8c8', 0.65, 0, 44, THREE.DoubleSide);
  private xrayHoopMat = createArchitecturalScanMaterial('#ebe4d6', 0.65, 0, 44, THREE.FrontSide);
  private scaleFigure = new THREE.Group();
  private oculusRayMat: THREE.ShaderMaterial | null = null;
  private oculusDust: THREE.Points | null = null;
  private oculusGroup = new THREE.Group();
  private xrayStartElapsed = 0;

  // Work world anchor coordinates for VFX bursts
  readonly anchorBrick = new THREE.Vector3(-1.4, 14.3, 24.4);
  readonly anchorFoundation = new THREE.Vector3(21.5, 0.35, 13.0);
  readonly anchorCrane = new THREE.Vector3(-4.6, 14.8, -0.5);
  readonly anchorCentering = new THREE.Vector3(0.0, 24.4, 7.2);
  readonly anchorMarble = new THREE.Vector3(-16.8, 6.1, 13.5);

  constructor(private mats: BuilderMaterials, bridge: AssetBridge) {
    this.craneRopeMat = mats.hempRope;

    // 1. Surveyed real Pantheon geometry
    this.surveyed = bridge.buildSurveyedPantheon();
    this.group.add(this.surveyed.root);

    // 2. Museum-grade Construction Lab props
    this.siteProps = bridge.buildSiteLibraryProps();
    this.group.add(
      this.siteProps.gromaStation,
      this.siteProps.treadwheelCraneBig,
      this.siteProps.vaultCenteringRig,
      this.siteProps.chiselBench,
      this.siteProps.adzeStation,
    );

    // 3. Three-tier LOD exterior timber scaffolding ring
    this.scaffoldLod = this.buildScaffoldingLOD();
    this.group.add(this.scaffoldLod);

    // 4. Instanced meshes
    this.stakeInst = this.buildSurveyStakes();
    this.caementaInst = this.buildCaementaBatch();
    this.brickInst = this.buildCurvedBrickCourse();

    // 5. Phase-specific interactive stations
    this.buildPhase0Replanteo();
    this.buildScaleFigure175();
    this.buildOculusGodRay();
    this.buildPhase1Foundation();
    this.buildPhase2BrickStation();
    this.buildPhase3CraneStation();
    this.buildPhase4CenteringStation();
    this.buildPhase5MarbleStation();

    this.group.add(
      this.phase0Group,
      this.phase1Group,
      this.phase2Group,
      this.phase3CraneGroup,
      this.phase4CenteringGroup,
      this.phase5MarbleGroup,
    );

    this.applyPhaseVisibility(0, [0.25, 0, 0, 0, 0, 0], false);
  }

  private buildScaffoldingLOD(): THREE.LOD {
    const lod = new THREE.LOD();
    const high = new THREE.Group();
    const postGeo = new THREE.CylinderGeometry(0.11, 0.13, 21.5, 6);
    const ledgerGeo = new THREE.BoxGeometry(0.16, 0.14, 5.2);
    const posts: THREE.Vector3[] = [];
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      posts.push(new THREE.Vector3(Math.sin(a) * 29.4, 10.75, Math.cos(a) * 29.4));
    }
    const postInst = new THREE.InstancedMesh(postGeo, this.mats.timberAged, posts.length);
    const dummy = new THREE.Object3D();
    posts.forEach((p, i) => {
      dummy.position.copy(p);
      dummy.rotation.set(0, (i / 24) * Math.PI * 2, 0);
      dummy.updateMatrix();
      postInst.setMatrixAt(i, dummy.matrix);
    });
    high.add(postInst);

    // Horizontal walkway planks at 3 tiers on north/east facades
    for (let i = 0; i < 16; i++) {
      const a = -1.2 + (i / 15) * 2.4;
      for (const y of [7.5, 14.2, 19.6]) {
        const plank = new THREE.Mesh(ledgerGeo, this.mats.timberFresh);
        plank.position.set(Math.sin(a) * 28.9, y, Math.cos(a) * 28.9);
        plank.rotation.y = a + Math.PI / 2;
        plank.castShadow = true;
        high.add(plank);
      }
    }

    // 3-tier LOD exterior timber scaffolding ring (hide mid ring until >110 m so no floating torus!)
    const mid = new THREE.Group();
    const far = new THREE.Group();
    lod.addLevel(high, 0);
    lod.addLevel(mid, 120);
    lod.addLevel(far, 180);
    return lod;
  }

  private buildSurveyStakes(): THREE.InstancedMesh {
    const geo = new THREE.CylinderGeometry(0.06, 0.04, 1.15, 6);
    const inst = new THREE.InstancedMesh(geo, this.mats.timberFresh, 32);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      dummy.position.set(Math.sin(a) * 21.65, 0.52, Math.cos(a) * 21.65);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.castShadow = true;
    this.phase0Group.add(inst);
    return inst;
  }

  private buildCaementaBatch(): THREE.InstancedMesh {
    const geo = new THREE.DodecahedronGeometry(0.32, 0);
    const inst = new THREE.InstancedMesh(geo, this.mats.opusCaementicium, 96);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      const r = 22.8 + ((i * 37) % 100) / 100 * 3.8;
      dummy.position.set(Math.sin(a) * r, -0.1 + ((i * 19) % 10) * 0.06, Math.cos(a) * r);
      dummy.rotation.set(i * 0.7, i * 1.1, i * 0.3);
      const s = 0.7 + ((i * 13) % 10) * 0.08;
      dummy.scale.set(s, s * 0.7, s);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.receiveShadow = true;
    this.phase1Group.add(inst);
    return inst;
  }

  private buildCurvedBrickCourse(): THREE.InstancedMesh {
    // Authentic triangular Roman brick (bipedalis halved diagonally)
    const tri = new THREE.Shape();
    tri.moveTo(-0.28, -0.16);
    tri.lineTo(0.28, -0.16);
    tri.lineTo(0.0, 0.24);
    tri.closePath();
    const geo = new THREE.ExtrudeGeometry(tri, { depth: 0.075, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 1 });
    geo.rotateX(-Math.PI / 2);

    const inst = new THREE.InstancedMesh(geo, this.mats.opusTestaceumFine, this.brickCountTotal);
    inst.castShadow = true;
    inst.receiveShadow = true;
    this.updateBrickCourseMatrices(inst, this.brickPlacedCount);
    this.phase2Group.add(inst);
    return inst;
  }

  private updateBrickCourseMatrices(inst: THREE.InstancedMesh, visibleCount: number) {
    const dummy = new THREE.Object3D();
    for (let i = 0; i < this.brickCountTotal; i++) {
      const course = Math.floor(i / 40);
      const idx = i % 40;
      const a = -0.78 + (idx / 39) * 1.56 + (course % 2) * 0.019;
      const r = 24.4;
      const y = 14.08 + course * 0.095;
      if (i < visibleCount) {
        dummy.position.set(Math.sin(a) * r, y, Math.cos(a) * r);
        dummy.rotation.set(0, a + (course % 2 === 0 ? 0 : Math.PI), 0);
        dummy.scale.set(1, 1, 1);
      } else {
        dummy.position.set(0, -999, 0);
        dummy.scale.set(0.001, 0.001, 0.001);
      }
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  }

  private buildPhase0Replanteo() {
    // 43.3 m white-lime ground survey circle + central bronze stake + cross cord lines
    const limeMat = new THREE.MeshBasicMaterial({ color: 0xf4eee0, side: THREE.DoubleSide });
    const innerRing = new THREE.Mesh(new THREE.RingGeometry(21.45, 21.85, 96), limeMat);
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.y = 0.08;
    const outerRing = new THREE.Mesh(new THREE.RingGeometry(27.65, 28.05, 96), limeMat);
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.y = 0.08;
    const centerStake = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.07, 1.45, 12), this.mats.bronzeAged);
    centerStake.position.set(0, 0.72, 0);
    const axisNS = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.02, 58), limeMat);
    axisNS.position.set(0, 0.12, 0);
    const axisEW = new THREE.Mesh(new THREE.BoxGeometry(58, 0.02, 0.09), limeMat);
    axisEW.position.set(0, 0.12, 0);
    this.phase0Group.add(innerRing, outerRing, centerStake, axisNS, axisEW);
  }

  private buildPhase1Foundation() {
    // Annular foundation shuttering walls + rising wet hydraulic concrete ring
    const ringGeo = new THREE.RingGeometry(21.4, 28.6, 64);
    ringGeo.rotateX(-Math.PI / 2);
    this.foundationMortarPlane = new THREE.Mesh(ringGeo, this.mats.opusCaementicium);
    this.foundationMortarPlane.position.y = 0.12;
    this.foundationMortarPlane.receiveShadow = true;

    const shutterOut = new THREE.Mesh(
      new THREE.CylinderGeometry(28.65, 28.65, 1.05, 48, 1, true),
      this.mats.timberAged,
    );
    shutterOut.position.y = 0.45;
    shutterOut.material = this.mats.timberAged.clone();
    shutterOut.material.side = THREE.DoubleSide;

    const shutterIn = new THREE.Mesh(
      new THREE.CylinderGeometry(21.35, 21.35, 1.05, 48, 1, true),
      shutterOut.material,
    );
    shutterIn.position.y = 0.45;
    this.phase1Group.add(this.foundationMortarPlane, shutterOut, shutterIn);
  }

  private buildPhase2BrickStation() {
    // Curved interior bricklayer scaffold deck + wooden mortar trough with steel trowel
    const deck = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.24, 3.6), this.mats.timberAged);
    deck.position.set(-2.6, 13.78, 22.8);
    deck.rotation.y = -0.14;
    deck.castShadow = true;
    deck.receiveShadow = true;

    // Railings
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 9.6, 8), this.mats.timberFresh);
    rail.rotation.z = Math.PI / 2;
    rail.rotation.y = -0.14;
    rail.position.set(-2.6, 14.9, 21.2);
    this.phase2Group.add(deck, rail);

    // Timber mortar mixing box on right side of view
    const box = new THREE.Group();
    box.position.set(0.35, 13.98, 22.8);
    box.rotation.y = -0.25;
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.36, 0.85), this.mats.timberAged);
    base.position.y = 0.18;
    const mortarFill = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.12, 0.72), this.mats.wetMortar);
    mortarFill.position.y = 0.34;
    const trowel = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.015, 0.24), this.mats.steelTool);
    trowel.position.set(0.12, 0.42, 0.06);
    trowel.rotation.set(0.2, 0.5, 0.3);
    box.add(base, mortarFill, trowel);
    this.phase2Group.add(box);

    // Active 20 mm wet mortar bed under ghost slot
    this.mortarBedMesh = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.04, 0.56), this.mats.wetMortar);
    this.mortarBedMesh.position.set(-1.4, 14.22, 24.4);
    this.mortarBedMesh.visible = false;
    this.phase2Group.add(this.mortarBedMesh);

    // Delicate architectural drafting ghost brick slot (zero neon glare)
    const gGeo = new THREE.BoxGeometry(0.58, 0.095, 0.46);
    this.brickGhostMat = new THREE.MeshBasicMaterial({
      color: 0xc48a5a,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });
    this.brickGhostMesh = new THREE.Mesh(gGeo, this.brickGhostMat);
    this.brickGhostMesh.position.set(-1.4, 14.28, 24.4);
    this.brickGhostWire = new THREE.LineSegments(
      new THREE.EdgesGeometry(gGeo),
      new THREE.LineBasicMaterial({ color: 0xc48a5a, transparent: true, opacity: 0.52 }),
    );
    this.brickGhostMesh.add(this.brickGhostWire);
    this.phase2Group.add(this.brickGhostMesh);
  }

  private buildPhase3CraneStation() {
    // Timber winch deck placed in wide open rotunda interior floor — zero wall clipping!
    const deck = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.3, 4.2), this.mats.timberAged);
    deck.position.set(1.2, 0.15, 7.6);
    deck.castShadow = true;
    deck.receiveShadow = true;
    this.phase3CraneGroup.add(deck);

    // Heavy wooden winch drum with coiled rope rings visible in foreground
    this.craneDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 1.4, 18), this.mats.timberAged);
    this.craneDrum.rotation.z = Math.PI / 2;
    this.craneDrum.position.set(-1.6, 1.25, 6.0);
    this.craneDrum.castShadow = true;
    const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.81, 0.81, 0.86, 18), this.mats.hempRope);
    coil.rotation.z = Math.PI / 2;
    this.craneDrum.add(coil);
    this.phase3CraneGroup.add(this.craneDrum);

    // Boom pivot towering cleanly into the open rotunda drum space
    this.craneBoomGroup.position.set(-2.4, 0.0, 2.2);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 14.5, 10), this.mats.timberAged);
    mast.position.set(0, 7.25, 0);
    const boom = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.38, 10.6), this.mats.timberAged);
    boom.position.set(1.2, 12.2, -3.4);
    boom.rotation.set(0.36, -0.25, 0);
    this.craneBoomGroup.add(mast, boom);
    this.phase3CraneGroup.add(this.craneBoomGroup);

    // Carved travertine cornice block suspended in center on iron tongs with golden target wire
    this.craneBlockGroup.position.set(-0.6, 4.2, -2.5);
    const stone = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.15, 1.45), this.mats.travertine);
    stone.castShadow = true;
    const molding = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.34, 1.65), this.mats.travertine);
    molding.position.y = 0.62;
    const glow = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(2.44, 1.62, 1.74)),
      new THREE.LineBasicMaterial({ color: 0xc48a5a, transparent: true, opacity: 0.4 }),
    );
    const tongs = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.06, 8, 18, Math.PI), this.mats.ironForged);
    tongs.position.y = 0.98;
    this.craneBlockGroup.add(stone, molding, glow, tongs);
    this.phase3CraneGroup.add(this.craneBlockGroup);

    // Bronze dowel pins on receiving travertine plinth inside rotunda
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.2, 2.0), this.mats.opusTestaceum);
    pillar.position.set(-0.6, 1.1, -2.5);
    pillar.receiveShadow = true;
    for (const dx of [-0.55, 0.55]) {
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.45, 8), this.mats.bronzeAged);
      pin.position.set(-0.6 + dx, 2.42, -2.5);
      this.phase3CraneGroup.add(pin);
    }
    this.phase3CraneGroup.add(pillar);
  }

  private buildPhase4CenteringStation() {
    // Timber scaffold crossing high inside dome springing (y = 21.65 m)
    const deck = new THREE.Mesh(new THREE.BoxGeometry(12, 0.25, 4.2), this.mats.timberAged);
    deck.position.set(-2.2, 21.55, 13.6);
    this.phase4CenteringGroup.add(deck);

    // Curved oak centering arch ribs intersecting overhead (like Phase V reference!)
    for (const ry of [-0.35, 0.35]) {
      const rib = new THREE.Mesh(
        new THREE.TorusGeometry(11.6, 0.36, 10, 40, Math.PI),
        this.mats.timberAged,
      );
      rib.position.set(0, 21.2, 7.2);
      rib.rotation.y = ry;
      rib.castShadow = true;
      this.phase4CenteringGroup.add(rib);
    }

    // Glowing mortise-and-tenon joint + iron spike waiting to be driven
    const jointGeo = new THREE.BoxGeometry(0.95, 0.72, 0.65);
    const joint = new THREE.Mesh(jointGeo, this.mats.timberFresh);
    joint.position.copy(this.anchorCentering);
    this.centeringGlowWire = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1.06, 0.82, 0.76)),
      new THREE.LineBasicMaterial({ color: 0xc48a5a, transparent: true, opacity: 0.42 }),
    );
    joint.add(this.centeringGlowWire);
    this.phase4CenteringGroup.add(joint);
  }

  private buildPhase5MarbleStation() {
    // Low freestanding stone mason workbench + Giallo Antico panel mounted flush for inspection (never clips columns!)
    const stand = new THREE.Group();
    stand.position.set(0, 0, -6.5);

    const wall = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.6, 0.55), this.mats.opusTestaceum);
    wall.position.set(0, 2.2, -0.35);
    wall.castShadow = true;
    wall.receiveShadow = true;

    const installedLeft = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.45, 0.09), this.mats.pavonazzetto);
    installedLeft.position.set(-1.9, 2.55, -0.02);
    const porphyryBand = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.34, 0.1), this.mats.porphyry);
    porphyryBand.position.set(0, 3.38, -0.02);

    this.marbleSlabMesh = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.38, 0.1), this.mats.gialloAntico);
    this.marbleSlabMesh.position.set(0.2, 2.45, 0.04);
    this.marbleGlowWire = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(2.3, 1.48, 0.16)),
      new THREE.LineBasicMaterial({ color: 0xc48a5a, transparent: true, opacity: 0.45 }),
    );
    this.marbleSlabMesh.add(this.marbleGlowWire);

    for (const [dx, dy] of [[-0.85, 0.72], [0.85, 0.72], [-0.85, -0.72], [0.85, -0.72]]) {
      const clip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.18), this.mats.bronzeAged);
      clip.position.set(0.2 + dx, 2.45 + dy, 0.08);
      stand.add(clip);
    }

    stand.add(wall, installedLeft, porphyryBand, this.marbleSlabMesh);
    this.phase5MarbleGroup.add(stand);
  }

  /** Rebuilds the live TubeGeometry rope from boom tip to crane block every frame when visible. */
  private updateCraneRope(boomTip: THREE.Vector3, blockTop: THREE.Vector3, swayDeg: number) {
    if (this.craneRopeMesh) {
      this.phase3CraneGroup.remove(this.craneRopeMesh);
      this.craneRopeMesh.geometry.dispose();
    }
    const mid = boomTip.clone().lerp(blockTop, 0.5);
    mid.x += Math.sin(THREE.MathUtils.degToRad(swayDeg)) * 0.45;
    const curve = new THREE.CatmullRomCurve3([boomTip, mid, blockTop]);
    const geo = new THREE.TubeGeometry(curve, 12, 0.045, 6, false);
    this.craneRopeMesh = new THREE.Mesh(geo, this.craneRopeMat);
    this.phase3CraneGroup.add(this.craneRopeMesh);
  }

  applyPhaseVisibility(activePhase: BuilderPhaseId, phaseRatios: number[], timelapseAll = false) {
    const done0 = phaseRatios[0] >= 1 || activePhase >= 1 || timelapseAll;
    const done1 = phaseRatios[1] >= 1 || activePhase >= 2 || timelapseAll;
    const done2 = phaseRatios[2] >= 1 || activePhase >= 3 || timelapseAll;
    const done3 = phaseRatios[3] >= 1 || activePhase >= 4 || timelapseAll;
    const done4 = phaseRatios[4] >= 1 || activePhase >= 5 || timelapseAll;

    this.surveyed.lowerDrum.visible = done1 || phaseRatios[2] > 0.08 || activePhase >= 2;
    this.surveyed.upperDrum.visible = done2 || phaseRatios[2] > 0.45 || activePhase >= 3;
    this.surveyed.portico.visible = done3 || phaseRatios[3] > 0.35 || activePhase >= 4;
    this.surveyed.dome.visible = done4 || phaseRatios[4] > 0.5 || activePhase >= 5;
    this.surveyed.interior.visible = activePhase >= 3 || phaseRatios[5] > 0.1 || timelapseAll;
    this.surveyed.pavement.visible = activePhase >= 3 || done2;

    this.phase0Group.visible = activePhase === 0 && !timelapseAll;
    this.phase1Group.visible = activePhase === 1 || (!done1 && activePhase === 0);
    this.phase2Group.visible = activePhase === 2;
    this.phase3CraneGroup.visible = activePhase === 3;
    this.phase4CenteringGroup.visible = activePhase === 4;
    this.phase5MarbleGroup.visible = activePhase === 5;
    this.siteProps.vaultCenteringRig.visible = activePhase === 4;
    // Only show outer timber scaffolding ring once drum walls are actively being raised!
    this.scaffoldLod.visible = activePhase >= 2 && (!timelapseAll || activePhase < 5);

    // Progressive rise on brick courses & foundation
    this.foundationMortarPlane.position.y = -0.35 + (phaseRatios[1] ?? 0) * 0.6;
    const targetBricks = Math.min(this.brickCountTotal, Math.max(14, Math.round(14 + (phaseRatios[2] ?? 0) * (this.brickCountTotal - 14))));
    if (targetBricks !== this.brickPlacedCount) {
      this.brickPlacedCount = targetBricks;
      this.updateBrickCourseMatrices(this.brickInst, this.brickPlacedCount);
    }

    // Keep unused stakes ref active cleanly
    this.stakeInst.visible = !done0 || activePhase === 0;
    this.caementaInst.visible = activePhase === 1;
  }

  updateInteractiveFeedback(opts: {
    elapsed: number;
    activePhase: BuilderPhaseId;
    mortarBedReady: boolean;
    brickYawErrorDeg: number;
    craneHeight: number;
    craneBoomDeg: number;
    ropeSwayDeg: number;
    marbleJointMm: number;
  }) {
    this.siteProps.update(opts.elapsed);

    // Phase III ghost brick alignment feedback (gold -> bright green within ±2 mm!)
    if (opts.activePhase === 2) {
      this.mortarBedMesh.visible = opts.mortarBedReady;
      const tolMm = Math.abs(opts.brickYawErrorDeg) * 0.85;
      const ok = tolMm <= 2.0;
      this.brickGhostMat.color.setHex(ok ? 0x57e389 : 0xf4bf57);
      (this.brickGhostWire.material as THREE.LineBasicMaterial).color.setHex(ok ? 0x8ff0a4 : 0xffe084);
      this.brickGhostMesh.rotation.y = THREE.MathUtils.degToRad(opts.brickYawErrorDeg * 3.0);
      this.brickGhostMat.opacity = 0.25 + Math.sin(opts.elapsed * 4.2) * 0.08;
    }

    // Phase IV Polyspaston crane winch, boom & live rope TubeGeometry inside open rotunda
    if (opts.activePhase === 3) {
      this.craneBoomGroup.rotation.y = THREE.MathUtils.degToRad(opts.craneBoomDeg - 8);
      this.craneDrum.rotation.x = opts.craneHeight * Math.PI * 5;
      const yBlock = THREE.MathUtils.lerp(3.2, 8.8, opts.craneHeight);
      const swayX = Math.sin(THREE.MathUtils.degToRad(opts.ropeSwayDeg)) * 0.35;
      this.craneBlockGroup.position.set(-0.6 + swayX, yBlock, -2.5);
      const boomTip = new THREE.Vector3(-0.6, 13.8, -2.5);
      const blockTop = new THREE.Vector3(-0.6 + swayX, yBlock + 0.96, -2.5);
      this.updateCraneRope(boomTip, blockTop, opts.ropeSwayDeg);
    }

    // Phase V subtle golden pulse on centering joint
    if (opts.activePhase === 4) {
      const m = this.centeringGlowWire.material as THREE.LineBasicMaterial;
      m.opacity = 0.65 + Math.sin(opts.elapsed * 4.0) * 0.3;
    }

    // Phase VI marble joint color feedback (2 mm optimal = green/gold)
    if (opts.activePhase === 5) {
      const ok = Math.abs(opts.marbleJointMm - 2.0) <= 0.4;
      (this.marbleGlowWire.material as THREE.LineBasicMaterial).color.setHex(ok ? 0x8ff0a4 : 0xffe082);
    }

    // Show volumetric sunlight cone + dust motes through open oculus in interior phases
    this.oculusGroup.visible = opts.activePhase >= 3;
    if (this.oculusRayMat && this.oculusGroup.visible) {
      this.oculusRayMat.uniforms.uTime.value = opts.elapsed;
    }
    if (this.oculusDust && this.oculusGroup.visible) {
      this.oculusDust.rotation.y = opts.elapsed * 0.04;
    }

    // Drive GLSL architectural scanline shader uniformly at 60 FPS (animated wipe from floor to oculus on enable)
    if (this.xrayActive) {
      if (this.xrayStartElapsed === 0) this.xrayStartElapsed = opts.elapsed;
      const tLocal = opts.elapsed - this.xrayStartElapsed;
      // Fast upward sweep (0 -> 1 in 0.9s), then continuous calm pulse
      const wipeTime = tLocal < 0.9 ? (tLocal / 0.9) * 4.5 : 4.5 + (tLocal - 0.9);
      this.xrayCompressionMat.uniforms.uTime.value = wipeTime;
      this.xrayTensionMat.uniforms.uTime.value = wipeTime;
      this.xrayHoopMat.uniforms.uTime.value = wipeTime;
    } else {
      this.xrayStartElapsed = 0;
    }
  }

  /**
   * Real-time Structural Load X-Ray / Stress Heatmap toggle (Compression / Hoop Tension / Relieving Arches).
   */
  setStructuralXRay(active: boolean) {
    if (this.xrayActive === active) return;
    this.xrayActive = active;
    if (active) {
      this.surveyed.root.traverse((obj) => {
        const m = obj as THREE.Mesh;
        if (!m.isMesh) return;
        this.xrayOrigMats.set(m, m.material);
        const parent = m.parent;
        if (parent === this.surveyed.dome) {
          // Upper dome cap = compression (red-amber), lower haunches / hoop ring = cyan tension
          m.material = this.xrayTensionMat;
        } else if (parent === this.surveyed.upperDrum) {
          m.material = this.xrayHoopMat;
        } else {
          m.material = this.xrayCompressionMat;
        }
      });
    } else {
      for (const [m, orig] of this.xrayOrigMats.entries()) {
        m.material = orig;
      }
      this.xrayOrigMats.clear();
    }
  }

  private buildScaleFigure175() {
    const mat = new THREE.MeshStandardMaterial({
      color: 0xf4cf7c,
      emissive: 0x4d340d,
      emissiveIntensity: 0.45,
      roughness: 0.45,
      metalness: 0.2,
      transparent: true,
      opacity: 0.88,
    });
    // Exact 1.75 m architectural scale silhouette (feet at y=0, crown at y=1.75)
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.38, 12), mat);
    body.position.y = 0.72;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 12), mat);
    head.position.y = 1.625;
    const shoulders = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.28, 6, 10), mat);
    shoulders.rotation.z = Math.PI / 2;
    shoulders.position.y = 1.36;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.46, 0.52, 32),
      new THREE.MeshBasicMaterial({ color: 0xffe49e, side: THREE.DoubleSide, transparent: true, opacity: 0.78 }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.03;
    // Vertical 1.75 m ruler tick bar
    const ruler = new THREE.Mesh(new THREE.BoxGeometry(0.025, 1.75, 0.025), mat);
    ruler.position.set(0.38, 0.875, 0);
    this.scaleFigure.add(body, head, shoulders, ring, ruler);
    this.scaleFigure.position.set(4.2, 0.0, 12.0);
    this.scaleFigure.visible = false;
    this.group.add(this.scaleFigure);
  }

  /** Volumetric sunlight shaft (GLSL Fresnel god-ray) + drifting dust motes through Pantheon oculus. */
  private buildOculusGodRay() {
    const geo = new THREE.CylinderGeometry(4.25, 11.4, 43.2, 32, 1, true);
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color('#ffe2aa') },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vUv = uv;
          vNormal = normalize(normalMatrix * normal);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vViewDir = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uColor;
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          float edge = pow(abs(dot(normalize(vNormal), normalize(vViewDir))), 1.65);
          float vertFade = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.82, vUv.y);
          float shimmer = 0.92 + sin(uTime * 0.6 + vUv.y * 9.0) * 0.08;
          float alpha = edge * vertFade * shimmer * 0.24;
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
    });
    const shaft = new THREE.Mesh(geo, mat);
    shaft.position.set(2.4, 21.6, 3.8);
    shaft.rotation.z = -0.11;
    shaft.rotation.x = 0.16;
    this.oculusRayMat = mat;

    // 90 sunlit dust motes suspended strictly inside the oculus column
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const h = Math.random() * 38 + 2;
      const r = Math.random() * (3.2 + (40 - h) * 0.14);
      const a = Math.random() * Math.PI * 2;
      positions[i * 3] = Math.cos(a) * r + (40 - h) * 0.08;
      positions[i * 3 + 1] = h;
      positions[i * 3 + 2] = Math.sin(a) * r + (40 - h) * 0.1;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 64;
    pCanvas.height = 64;
    const pCtx = pCanvas.getContext('2d');
    if (pCtx) {
      const grad = pCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
      grad.addColorStop(0, 'rgba(255,244,210,1)');
      grad.addColorStop(0.45, 'rgba(255,232,175,0.55)');
      grad.addColorStop(1, 'rgba(255,232,175,0)');
      pCtx.fillStyle = grad;
      pCtx.fillRect(0, 0, 64, 64);
    }
    const dustMap = new THREE.CanvasTexture(pCanvas);
    const pMat = new THREE.PointsMaterial({
      color: 0xffefc9,
      map: dustMap,
      size: 0.34,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.oculusDust = new THREE.Points(pGeo, pMat);
    this.oculusGroup.add(shaft, this.oculusDust);
    this.oculusGroup.visible = false;
    this.group.add(this.oculusGroup);
  }

  setScaleFigureVisible(active: boolean) {
    this.scaleFigure.visible = active;
  }

  dispose() {
    this.setStructuralXRay(false);
    this.xrayCompressionMat.dispose();
    this.xrayTensionMat.dispose();
    this.xrayHoopMat.dispose();
    this.craneRopeMesh?.geometry.dispose();
    disposeObject(this.group);
  }
}
