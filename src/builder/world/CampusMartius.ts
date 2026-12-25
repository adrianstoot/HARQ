import * as THREE from 'three';
import { buildRomanHumanoid, buildAmphoraCluster, buildLimeMortarPit, buildColumnStagingYard, type ArticulatedRomanNPC } from '@/three/builder/romanSiteProps';
import type { BuilderMaterials } from '../engine/MaterialLibrary';

/**
 * Accurate c. 125 AD Campus Martius surrounding environment (NO Tiber river behind Pantheon!):
 * - South: Thermae Agrippae (brick baths & arched wall behind the rotunda)
 * - East: Saepta Julia colonnade, terracotta roof, market stalls with linen awnings & timber palisade
 * - North: Cobblestone approach plaza, circular travertine fountain, 2 domed lime kilns (smoke),
 *          brick/lime/sand storage yards, timber ox carts & sledge
 * - West: Stadium Domitiani flank & Ring 1 Roman terracotta insulae with balconies & laundry
 * - Vegetation: Multi-branch InstancedMesh Pinus pinea + layered cypresses (alpha-mapped foliage,
 *               ZERO smooth cones/spheres!) + GLSL wind-displaced dry grass blades
 * - Grounded articulated 3D Roman crew NPCs (`y = 0`)
 */

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class CampusMartius {
  readonly group = new THREE.Group();
  readonly kilnSmokeOrigins: Array<[number, number, number]> = [
    [-46, 4.4, 34],
    [-53, 4.4, 42],
  ];
  private npcs: ArticulatedRomanNPC[] = [];
  private crewGroup = new THREE.Group();
  private cartsGroup = new THREE.Group();
  private grassUniforms = { uTime: { value: 0 } };
  private fountainDrops: THREE.Points | null = null;
  private movingCarts: Array<{ group: THREE.Group; curve: THREE.CatmullRomCurve3; t: number; speed: number }> = [];
  private torches: Array<{ light: THREE.PointLight; flame: THREE.Mesh; phase: number }> = [];
  private lodGroups: THREE.LOD[] = [];
  private interiorCulled = false;
  private baseEarthColor = new THREE.Color(0xffffff);
  private earthMatRef: THREE.MeshStandardMaterial;

  constructor(mats: BuilderMaterials) {
    this.earthMatRef = mats.campusEarth;
    this.baseEarthColor.copy(mats.campusEarth.color);
    this.buildTerrainAndPlaza(mats);
    this.buildThermaeAgrippaeSouth(mats);
    this.buildSaeptaJuliaEast(mats);
    this.buildNorthernPalisadeAndYards(mats);
    this.buildFountain(mats);
    this.buildInsulaeRingWestAndEast(mats);
    this.buildDistantRomanHills(mats);
    this.buildDistantTiberWest(mats);
    this.buildMediterraneanVegetation(mats);
    this.buildRomanCrew(mats);
    this.buildCartsAndOxen(mats);
    this.buildNightTorches(mats);
  }

  private buildTerrainAndPlaza(mats: BuilderMaterials) {
    // Wide compacted Campus Martius dusty earth (no flat green plane!)
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(520, 520), mats.campusEarth);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.group.add(ground);

    // Northern cobblestone ceremonial approach plaza in front of Pantheon pronaos (z = 48..102)
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(58, 0.08, 62), mats.cobblestone);
    plaza.position.set(0, -0.01, 79);
    plaza.receiveShadow = true;
    this.group.add(plaza);

    // Subtle stone curb framing eastern approach road along Saepta Julia
    const road = new THREE.Mesh(new THREE.BoxGeometry(16, 0.06, 128), mats.cobblestone);
    road.position.set(39, 0.0, 28);
    road.receiveShadow = true;
    this.group.add(road);

    // Slightly raised earth embankment around construction perimeter
    const dustRing = new THREE.Mesh(new THREE.RingGeometry(27.5, 42, 48), mats.campusEarth);
    dustRing.rotation.x = -Math.PI / 2;
    dustRing.position.y = 0.025;
    dustRing.receiveShadow = true;
    this.group.add(dustRing);
  }

  /** SOUTH (directly behind rotunda): Thermae Agrippae massive Roman brick walls & arched niches. */
  private buildThermaeAgrippaeSouth(mats: BuilderMaterials) {
    const g = new THREE.Group();
    g.position.set(0, 0, -48);
    const mainHall = new THREE.Mesh(new THREE.BoxGeometry(68, 20, 18), mats.opusTestaceum);
    mainHall.position.y = 10;
    mainHall.castShadow = true;
    mainHall.receiveShadow = true;
    g.add(mainHall);

    // Curved bath exedra / Arco della Ciambella predecessor massing
    const apse = new THREE.Mesh(
      new THREE.CylinderGeometry(13.5, 13.5, 22, 24, 1, false, 0, Math.PI),
      mats.opusTestaceum,
    );
    apse.rotation.y = Math.PI;
    apse.position.set(0, 11, 8.8);
    apse.castShadow = true;
    apse.receiveShadow = true;
    g.add(apse);

    const cornice = new THREE.Mesh(new THREE.BoxGeometry(70, 1.35, 19.6), mats.travertine);
    cornice.position.y = 20.4;
    cornice.castShadow = true;
    g.add(cornice);

    // Terracotta pitched roof wings
    for (const sx of [-21, 21]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(26, 15, 22), mats.opusTestaceum);
      wing.position.set(sx, 7.5, -14);
      wing.castShadow = true;
      wing.receiveShadow = true;
      const roof = new THREE.Mesh(new THREE.BoxGeometry(27, 1.4, 23), mats.terracottaTile);
      roof.position.set(sx, 15.6, -14);
      g.add(wing, roof);
    }
    this.group.add(g);
  }

  /** EAST: Saepta Julia marble colonnade + terracotta roof + lively linen market stalls. */
  private buildSaeptaJuliaEast(mats: BuilderMaterials) {
    const g = new THREE.Group();
    g.position.set(52, 0, 16);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(8, 13.5, 92), mats.travertine);
    backWall.position.set(7.5, 6.75, 0);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    g.add(backWall);

    const stylobate = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.9, 94), mats.travertine);
    stylobate.position.set(0, 0.45, 0);
    stylobate.receiveShadow = true;
    g.add(stylobate);

    const colGeo = new THREE.CylinderGeometry(0.42, 0.50, 9.2, 16);
    const capGeo = new THREE.BoxGeometry(1.12, 0.55, 1.12);
    for (let z = -42; z <= 42; z += 5.2) {
      const col = new THREE.Mesh(colGeo, mats.travertine);
      col.position.set(-2.4, 5.5, z);
      col.castShadow = true;
      col.receiveShadow = true;
      const cap = new THREE.Mesh(capGeo, mats.travertine);
      cap.position.set(-2.4, 10.35, z);
      g.add(col, cap);
    }

    const entab = new THREE.Mesh(new THREE.BoxGeometry(12.2, 1.85, 95), mats.travertine);
    entab.position.set(1.2, 11.55, 0);
    entab.castShadow = true;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(13.6, 1.1, 96), mats.terracottaTile);
    roof.position.set(1.5, 13.1, 0);
    roof.rotation.z = -0.18;
    roof.castShadow = true;
    g.add(entab, roof);

    // Market stalls with linen awnings facing west towards the construction road
    for (let z = -22; z <= 36; z += 11.5) {
      g.add(this.createMarketStall(mats, -8.5, z, Math.PI / 2));
    }
    this.group.add(g);
  }

  private createMarketStall(mats: BuilderMaterials, x: number, z: number, rotY: number) {
    const s = new THREE.Group();
    s.position.set(x, 0, z);
    s.rotation.y = rotY;
    for (const [px, pz, h] of [[-1.6, -1.1, 2.7], [1.6, -1.1, 2.7], [-1.6, 1.1, 2.15], [1.6, 1.1, 2.15]] as const) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, h, 8), mats.timberAged);
      post.position.set(px, h / 2, pz);
      post.castShadow = true;
      s.add(post);
    }
    const awning = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.6), mats.linenAwning);
    awning.position.set(0, 2.48, 0);
    awning.rotation.x = -Math.PI / 2 + 0.24;
    awning.castShadow = true;
    const counter = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.92, 0.92), mats.timberFresh);
    counter.position.set(0, 0.46, 0.35);
    counter.castShadow = true;
    counter.receiveShadow = true;
    s.add(awning, counter);
    // Ceramic baskets / amphorae on counter
    for (let i = -1; i <= 1; i++) {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.11, 0.28, 10), mats.terracottaTile);
      pot.position.set(i * 0.72, 1.06, 0.35);
      s.add(pot);
    }
    return s;
  }

  /** Northern timber palisade, 2 domed lime kilns (`calx`), brick & lime storage yards. */
  private buildNorthernPalisadeAndYards(mats: BuilderMaterials) {
    // Timber plank construction fence separating plaza/road from active pit
    const postGeo = new THREE.BoxGeometry(0.38, 2.85, 0.14);
    const segPositions: Array<[number, number, number]> = [];
    for (let x = 22; x <= 31; x += 0.42) segPositions.push([x, 54, 0]);
    for (let z = 6; z <= 54; z += 0.42) segPositions.push([31.2, z, Math.PI / 2]);
    for (let x = -36; x <= -20; x += 0.42) segPositions.push([x, 54, 0]);

    const palisade = new THREE.InstancedMesh(postGeo, mats.timberAged, segPositions.length);
    palisade.castShadow = true;
    palisade.receiveShadow = true;
    const dummy = new THREE.Object3D();
    const rand = seeded(404);
    segPositions.forEach(([x, z, ry], i) => {
      dummy.position.set(x, 1.38 + (rand() - 0.5) * 0.12, z);
      dummy.rotation.set((rand() - 0.5) * 0.03, ry + (rand() - 0.5) * 0.05, (rand() - 0.5) * 0.03);
      dummy.scale.set(1, 0.92 + rand() * 0.16, 1);
      dummy.updateMatrix();
      palisade.setMatrixAt(i, dummy.matrix);
    });
    this.group.add(palisade);

    // 2 Domed Roman lime kilns (NW yard — emitting real GPU smoke!)
    this.kilnSmokeOrigins.forEach(([kx, , kz]) => {
      const k = new THREE.Group();
      k.position.set(kx, 0, kz);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.1, 2.5, 18), mats.opusTestaceum);
      base.position.y = 1.25;
      base.castShadow = true;
      base.receiveShadow = true;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(2.6, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), mats.opusTestaceum);
      dome.position.y = 2.45;
      dome.castShadow = true;
      const flue = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.95, 1.4, 14), mats.opusTestaceum);
      flue.position.y = 4.55;
      const ember = new THREE.Mesh(
        new THREE.CircleGeometry(0.58, 12),
        new THREE.MeshBasicMaterial({ color: 0xff6e1f }),
      );
      ember.rotation.x = -Math.PI / 2;
      ember.position.y = 5.2;
      k.add(base, dome, flue, ember);
      this.group.add(k);
    });

    // Neat stacked piles of Roman bipedales bricks & sand mounds in work yard
    for (const [sx, sz] of [[-29, 39], [-24, 43], [26.5, 44], [25.5, 36]]) {
      const stack = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.15, 1.65), mats.opusTestaceumFine);
      stack.position.set(sx, 0.57, sz);
      stack.castShadow = true;
      stack.receiveShadow = true;
      this.group.add(stack);
    }

    // Lime mortar pit + amphorae + spare column drums
    const mortarPit = buildLimeMortarPit(mats.timberAged, mats.wetMortar);
    mortarPit.position.set(-34, 0, 29);
    this.group.add(mortarPit);

    const fakeLib = { terracottaTile: { map: mats.terracottaTile.map } } as unknown as Parameters<typeof buildAmphoraCluster>[0];
    const amphorae = buildAmphoraCluster(fakeLib);
    amphorae.position.set(27.5, 0, 48.5);
    this.group.add(amphorae);

    const yard = buildColumnStagingYard(mats.graniteGrey, mats.travertine, mats.timberAged);
    yard.position.set(-36, 0, 14);
    this.group.add(yard);

    // Plaza market stalls on left (West side of north forecourt)
    this.group.add(this.createMarketStall(mats, -18, 60, 0.12));
    this.group.add(this.createMarketStall(mats, -24, 58, 0.18));
    this.group.add(this.createMarketStall(mats, 19, 62, -0.14));
  }

  /** Circular travertine Roman plaza fountain with animated spray drops (NE corner of plaza). */
  private buildFountain(mats: BuilderMaterials) {
    const g = new THREE.Group();
    g.position.set(21, 0, 74);
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.4, 0.95, 28), mats.travertine);
    basin.position.y = 0.47;
    basin.castShadow = true;
    basin.receiveShadow = true;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(4.15, 0.24, 10, 32), mats.travertine);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.95;
    const water = new THREE.Mesh(
      new THREE.CircleGeometry(3.95, 28),
      new THREE.MeshPhysicalMaterial({ color: 0x3b6e78, roughness: 0.08, metalness: 0.05, clearcoat: 1.0, transparent: true, opacity: 0.9 }),
    );
    water.rotation.x = -Math.PI / 2;
    water.position.y = 0.86;
    const spoutBase = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.65, 1.9, 14), mats.travertine);
    spoutBase.position.y = 1.4;
    const upperBowl = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 0.55, 0.42, 18), mats.travertine);
    upperBowl.position.y = 2.35;
    g.add(basin, rim, water, spoutBase, upperBowl);

    const drops = new Float32Array(90 * 3);
    for (let i = 0; i < 90; i++) {
      const a = Math.random() * Math.PI * 2;
      const t = Math.random();
      drops[i * 3] = Math.cos(a) * t * 1.45;
      drops[i * 3 + 1] = 2.6 + Math.sin(t * Math.PI) * 1.3 - t * 1.6;
      drops[i * 3 + 2] = Math.sin(a) * t * 1.45;
    }
    const dg = new THREE.BufferGeometry();
    dg.setAttribute('position', new THREE.BufferAttribute(drops, 3));
    this.fountainDrops = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xe6f4ff, size: 0.14, transparent: true, opacity: 0.72 }));
    g.add(this.fountainDrops);
    this.group.add(g);
  }

  /** Ring 1 Roman terracotta insulae (west flank, north street framing & east backdrop). */
  private buildInsulaeRingWestAndEast(mats: BuilderMaterials) {
    const blocks: Array<[number, number, number, number, number, number]> = [
      // [x, z, w, h, d, rotY]
      [-40, 74, 18, 16, 22, 0.04],
      [-40, 98, 16, 14, 18, 0.0],
      [-62, 18, 16, 17, 36, 0.0],
      [-64, -22, 18, 15, 28, 0.05],
      [34, 86, 14, 15, 20, -0.04],
      [38, 110, 18, 17, 16, 0.0],
      [-14, 112, 24, 14, 15, 0.0],
      [16, 114, 22, 13, 14, 0.02],
      [74, 48, 18, 16, 26, 0.0],
      [78, -28, 22, 14, 24, 0.08],
    ];
    for (const [x, z, w, h, d, ry] of blocks) {
      const b = new THREE.Group();
      b.position.set(x, 0, z);
      b.rotation.y = ry;
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.plasterRoman);
      body.position.y = h / 2;
      body.castShadow = true;
      body.receiveShadow = true;
      const lower = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 4.2, d + 0.16), mats.opusTestaceum);
      lower.position.y = 2.1;
      const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 1.2, 1.3, d + 1.2), mats.terracottaTile);
      roof.position.y = h + 0.6;
      roof.castShadow = true;
      // Timber balconies facing plaza
      const bal = new THREE.Mesh(new THREE.BoxGeometry(w * 0.48, 0.25, 1.4), mats.timberAged);
      bal.position.set(0, h * 0.56, d / 2 + 0.65);
      // Warm shuttered windows
      for (let floor = 1; floor < 3; floor++) {
        for (let wx = -w * 0.3; wx <= w * 0.3 + 0.01; wx += w * 0.3) {
          const win = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.85), mats.ironForged);
          win.position.set(wx, floor * 4.2 + 2.4, d / 2 + 0.1);
          b.add(win);
        }
      }
      b.add(body, lower, roof, bal);
      // 3-tier LOD wrapping distant insulae (LOD0 full -> LOD1 simple -> LOD2 silhouette)
      const lod = new THREE.LOD();
      lod.position.set(x, 0, z);
      b.position.set(0, 0, 0);
      b.rotation.set(0, ry, 0);
      const mid = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.plasterRoman);
      mid.position.y = h / 2;
      mid.rotation.y = ry;
      const far = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.plasterRoman);
      far.position.y = h / 2;
      far.rotation.y = ry;
      lod.addLevel(b, 0);
      lod.addLevel(mid, 55);
      lod.addLevel(far, 110);
      this.lodGroups.push(lod);
      this.group.add(lod);
    }
  }

  /**
   * Distant Tiber River horizon silhouette strictly 640+ m WEST (never behind the Pantheon!).
   */
  private buildDistantTiberWest(mats: BuilderMaterials) {
    const tiber = new THREE.Mesh(
      new THREE.PlaneGeometry(58, 720),
      new THREE.MeshPhysicalMaterial({ color: 0x3b5868, roughness: 0.22, metalness: 0.12, transparent: true, opacity: 0.72 }),
    );
    tiber.rotation.x = -Math.PI / 2;
    tiber.position.set(-640, -1.8, 0);
    tiber.name = 'tiber-far-west-640m';
    this.group.add(tiber);

    const farBank = new THREE.Mesh(new THREE.BoxGeometry(120, 26, 720), mats.campusEarth);
    farBank.position.set(-730, 8, 0);
    this.group.add(farBank);
  }

  /** Flickering Roman iron braziers / construction torches activated automatically at night. */
  private buildNightTorches(mats: BuilderMaterials) {
    const spots: Array<[number, number, number]> = [
      [-10, 0, 52], [10, 0, 52], [28, 0, 44], [-28, 0, 38], [21, 0, 68], [0, 0, 36],
    ];
    spots.forEach(([x, y, z], i) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 2.35, 8), mats.ironForged);
      post.position.set(x, y + 1.18, z);
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.14, 0.24, 10), mats.ironForged);
      bowl.position.set(x, y + 2.38, z);
      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.2, 0.56, 8),
        new THREE.MeshBasicMaterial({ color: 0xffa43d }),
      );
      flame.position.set(x, y + 2.75, z);
      flame.visible = false;
      const light = new THREE.PointLight(0xff9942, 0, 24, 1.5);
      light.position.set(x, y + 2.95, z);
      this.group.add(post, bowl, flame, light);
      this.torches.push({ light, flame, phase: i * 1.9 });
    });
  }

  /** Soft distant Roman hills (Janiculum / Pincian / Capitoline silhouette) — NO river behind Pantheon. */
  private buildDistantRomanHills(mats: BuilderMaterials) {
    const hillMat = new THREE.MeshStandardMaterial({
      color: 0x867d62,
      roughness: 0.98,
      normalMap: mats.campusEarth.normalMap,
    });
    const peaks: Array<[number, number, number, number]> = [
      [-150, -145, 78, 34],
      [-55, -185, 92, 42],
      [95, -165, 86, 36],
      [175, -55, 74, 28],
      [-175, 45, 88, 32],
      [165, 110, 82, 30],
    ];
    for (const [x, z, r, h] of peaks) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), hillMat);
      m.position.set(x, -4, z);
      m.scale.set(1.25, h / r, 0.95);
      this.group.add(m);
    }
  }

  /** Realistic multi-branch InstancedMesh Pinus pinea + layered cypresses (NO smooth cones/spheres!) + wind grass. */
  private buildMediterraneanVegetation(mats: BuilderMaterials) {
    const rand = seeded(909);

    const pineSpots: Array<[number, number, number]> = [
      [-39, 10, 1.05], [-46, -12, 1.18], [-52, -38, 1.25], [38, -36, 1.12],
      [48, -58, 1.22], [-18, -76, 1.16], [18, -72, 1.0], [66, -10, 0.96],
      [-74, 62, 1.24], [62, 82, 1.06], [12, 134, 1.15], [-26, 132, 1.08],
      [-86, -64, 1.32], [86, -72, 1.26],
    ];

    const trunkGeo = new THREE.CylinderGeometry(0.32, 0.54, 10.5, 9);
    const pineTrunks = new THREE.InstancedMesh(trunkGeo, mats.bark, pineSpots.length);
    pineTrunks.castShadow = true;

    const cardGeo = new THREE.PlaneGeometry(4.4, 2.5);
    const cardsPerPine = 14;
    const pineCards = new THREE.InstancedMesh(cardGeo, mats.pineFoliage, pineSpots.length * cardsPerPine);
    pineCards.castShadow = true;

    const dummy = new THREE.Object3D();
    let cardIdx = 0;
    pineSpots.forEach(([x, z, sc], i) => {
      const h = 10.5 * sc;
      dummy.position.set(x, h * 0.48, z);
      dummy.rotation.set((rand() - 0.5) * 0.08, rand() * Math.PI * 2, (rand() - 0.5) * 0.08);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      pineTrunks.setMatrixAt(i, dummy.matrix);

      // Umbrella layered radiating alpha-mapped foliage cards (NOT a sphere or cone!)
      for (let c = 0; c < cardsPerPine; c++) {
        const ring = c < 9 ? 1.0 : 0.45;
        const a = (c / (c < 9 ? 9 : 5)) * Math.PI * 2 + rand() * 0.5;
        const r = (1.6 + rand() * 1.9) * ring * sc;
        dummy.position.set(x + Math.cos(a) * r, h + (c < 9 ? rand() * 1.4 : 1.7 + rand() * 0.9) * sc, z + Math.sin(a) * r);
        dummy.rotation.set(Math.PI / 2 + (rand() - 0.5) * 0.65, rand() * Math.PI * 2, (rand() - 0.5) * 0.45);
        const cs = (0.95 + rand() * 0.6) * sc;
        dummy.scale.set(cs, cs, cs);
        dummy.updateMatrix();
        pineCards.setMatrixAt(cardIdx++, dummy.matrix);
      }
    });
    this.group.add(pineTrunks, pineCards);

    // Tall irregular Roman cypresses (alpha-mapped overlapping crossed cards)
    const cypressSpots: Array<[number, number, number]> = [
      [-32, -52, 1.0], [-28, -56, 1.15], [32, -52, 1.08], [36, -48, 0.92],
      [62, 6, 1.0], [62, 22, 1.14], [-58, 44, 1.04], [-60, 52, 0.95],
      [48, 92, 1.06], [-48, 86, 1.18],
    ];
    const cypGeo = new THREE.PlaneGeometry(2.4, 9.8);
    const cypCards = new THREE.InstancedMesh(cypGeo, mats.cypressFoliage, cypressSpots.length * 3);
    cypCards.castShadow = true;
    let ci = 0;
    cypressSpots.forEach(([x, z, sc]) => {
      for (let k = 0; k < 3; k++) {
        dummy.position.set(x, 4.9 * sc, z);
        dummy.rotation.set((rand() - 0.5) * 0.06, (k * Math.PI) / 3 + rand() * 0.2, (rand() - 0.5) * 0.04);
        dummy.scale.set(sc * (0.9 + k * 0.05), sc, sc);
        dummy.updateMatrix();
        cypCards.setMatrixAt(ci++, dummy.matrix);
      }
    });
    this.group.add(cypCards);

    // GLSL wind-displaced dry Mediterranean grass tufts (strictly on earthen margins, NEVER on stone cobbles!)
    const grassGeo = new THREE.PlaneGeometry(0.46, 0.52, 1, 3);
    grassGeo.translate(0, 0.26, 0);
    const grassMat = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
      uniforms: this.grassUniforms,
      vertexShader: /* glsl */ `
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 p = position;
          float sway = sin(uTime * 1.9 + instanceMatrix[3][0] * 0.4 + instanceMatrix[3][2] * 0.3) * 0.11;
          p.x += sway * uv.y * uv.y;
          gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          // Shape quad into 3 natural tapered blades (zero square paper chips!)
          float b1 = step(abs(vUv.x - 0.22), mix(0.11, 0.01, vUv.y));
          float b2 = step(abs(vUv.x - 0.50), mix(0.13, 0.01, pow(vUv.y, 0.85)));
          float b3 = step(abs(vUv.x - 0.78), mix(0.10, 0.01, vUv.y * 1.12));
          float blade = max(max(b1, b2), b3);
          if (blade < 0.5) discard;
          vec3 col = mix(vec3(0.20, 0.19, 0.10), vec3(0.42, 0.39, 0.22), vUv.y);
          gl_FragColor = vec4(col, 0.92);
        }
      `,
    });
    const grassSpots: Array<[number, number, number]> = [];
    for (let i = 0; i < 650 && grassSpots.length < 280; i++) {
      const a = rand() * Math.PI * 2;
      const r = 34 + rand() * 52;
      const gx = Math.cos(a) * r;
      const gz = Math.sin(a) * r;
      // Exclude paved northern plaza & Via Lata approach road
      if (Math.abs(gx) < 30 && gz > 18 && gz < 88) continue;
      if (Math.abs(gx) < 12 && gz > -20) continue;
      grassSpots.push([gx, gz, 0.65 + rand() * 0.75]);
    }
    const grass = new THREE.InstancedMesh(grassGeo, grassMat, grassSpots.length);
    grassSpots.forEach(([gx, gz, gs], i) => {
      dummy.position.set(gx, 0, gz);
      dummy.rotation.set(0, rand() * Math.PI * 2, 0);
      dummy.scale.set(gs, gs, gs);
      dummy.updateMatrix();
      grass.setMatrixAt(i, dummy.matrix);
    });
    this.group.add(grass);
  }

  /** Grounded 3D articulated Roman crew NPCs using existing `buildRomanHumanoid`. */
  private buildRomanCrew(mats: BuilderMaterials) {
    const matPack = {
      wood: mats.timberAged,
      darkWood: mats.bark,
      bronze: mats.bronzeAged,
      marble: mats.travertine,
      iron: mats.ironForged,
    };
    const roster: Array<{ role: Parameters<typeof buildRomanHumanoid>[0]; x: number; z: number; ry: number; walk?: boolean; radius?: number; angle?: number; speed?: number }> = [
      { role: 'architect', x: 1.5, z: 58.2, ry: 0.25 },
      { role: 'surveyor', x: -3.2, z: 56.5, ry: 0.6 },
      { role: 'mason', x: 24.5, z: 40.2, ry: -1.1 },
      { role: 'carpenter', x: -24.5, z: 36.4, ry: 0.9 },
      { role: 'sculptor', x: -32.2, z: 16.5, ry: 1.5 },
      { role: 'crane', x: -28.0, z: 24.0, ry: 0.4 },
      { role: 'carrierBrick' as Parameters<typeof buildRomanHumanoid>[0], x: 35, z: 32, ry: 0, walk: true, radius: 38, angle: 0.5, speed: 0.032 },
      { role: 'carrierBeam', x: 0, z: 0, ry: 0, walk: true, radius: 34, angle: 1.4, speed: 0.038 },
      { role: 'carrierBasket', x: 0, z: 0, ry: 0, walk: true, radius: 36, angle: 3.1, speed: -0.028 },
      { role: 'citizen', x: 18, z: 70, ry: -1.2 },
      { role: 'citizen', x: -12, z: 66, ry: 0.9 },
      { role: 'citizen', x: 36, z: 52, ry: -2.4 },
    ];
    roster.forEach((r, idx) => {
      const safeRole = r.role === ('carrierBrick' as unknown) ? 'carrierBasket' : r.role;
      const npc = buildRomanHumanoid(safeRole, idx + 3, matPack);
      npc.group.position.set(r.x, 0, r.z);
      npc.group.rotation.y = r.ry;
      npc.walking = Boolean(r.walk);
      npc.radius = r.radius ?? 0;
      npc.angle = r.angle ?? 0;
      npc.speed = r.speed ?? 0;
      this.npcs.push(npc);
      this.crewGroup.add(npc.group);
    });
    this.group.add(this.crewGroup);
    // Clean Museum Default: hide primitive procedural crew until user toggles "Obra viva"
    this.crewGroup.visible = false;
  }

  /** Wooden Roman supply carts & oxen travelling along Campus Martius CatmullRom splines! */
  private buildCartsAndOxen(mats: BuilderMaterials) {
    const buildCartMesh = (cargoMat: THREE.Material) => {
      const c = new THREE.Group();
      const bed = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.22, 3.3), mats.timberAged);
      bed.position.y = 0.88;
      bed.castShadow = true;
      bed.receiveShadow = true;
      for (const sx of [-0.95, 0.95]) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.14, 16), mats.timberAged);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(sx * 1.12, 0.68, 0);
        wheel.castShadow = true;
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.65, 3.2), mats.timberFresh);
        rail.position.set(sx, 1.32, 0);
        rail.castShadow = true;
        c.add(wheel, rail);
      }
      const cargo = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.72, 2.2), cargoMat);
      cargo.position.y = 1.35;
      cargo.castShadow = true;
      // Simplified yoked ox pair pulling the cart
      for (const oxX of [-0.46, 0.46]) {
        const ox = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.82, 1.48), new THREE.MeshStandardMaterial({ color: 0xb99d7a, roughness: 0.9 }));
        ox.position.set(oxX, 0.92, 2.85);
        ox.castShadow = true;
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.36, 0.44), new THREE.MeshStandardMaterial({ color: 0xab8e6b, roughness: 0.9 }));
        head.position.set(oxX, 1.18, 3.68);
        c.add(ox, head);
      }
      c.add(bed, cargo);
      return c;
    };

    const routeA = new THREE.CatmullRomCurve3([
      new THREE.Vector3(38.5, 0, -24),
      new THREE.Vector3(38.5, 0, 26),
      new THREE.Vector3(34.5, 0, 58),
      new THREE.Vector3(16.0, 0, 62),
      new THREE.Vector3(34.5, 0, 58),
      new THREE.Vector3(38.5, 0, 26),
    ], true);

    const routeB = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-42, 0, 58),
      new THREE.Vector3(-18, 0, 66),
      new THREE.Vector3(6, 0, 65),
      new THREE.Vector3(-18, 0, 66),
      new THREE.Vector3(-34, 0, 42),
    ], true);

    const c1 = buildCartMesh(mats.opusTestaceumFine);
    const c2 = buildCartMesh(mats.travertine);
    this.cartsGroup.add(c1, c2);
    this.movingCarts.push(
      { group: c1, curve: routeA, t: 0.12, speed: 0.018 },
      { group: c2, curve: routeB, t: 0.56, speed: 0.015 },
    );

    // Parked timber wagon by north staging yard
    const parked = buildCartMesh(mats.opusCaementicium);
    parked.position.set(25.5, 0, 32.0);
    parked.rotation.y = 0.42;
    this.cartsGroup.add(parked);
    this.group.add(this.cartsGroup);
    // Clean Museum Default: hide simplified box-oxen carts until user toggles "Obra viva"
    this.cartsGroup.visible = false;
  }

  /** Toggle primitive Roman crew & supply carts (off by default for museum-grade architectural view). */
  setCrewAndCartsVisible(visible: boolean) {
    this.crewGroup.visible = visible;
    this.cartsGroup.visible = visible;
  }

  /** Culls outer Campus Martius moving carts, fountain drops & distant LODs when strictly inside the rotunda. */
  setInteriorCulling(inside: boolean) {
    if (this.interiorCulled === inside) return;
    this.interiorCulled = inside;
    for (const mc of this.movingCarts) mc.group.visible = !inside;
    for (const lod of this.lodGroups) lod.visible = !inside;
    if (this.fountainDrops) this.fountainDrops.visible = !inside;
  }

  applyEnvironmentState(isNight: boolean, mudDarkness: number, lodBias: 'ultra' | 'balanced' | 'performance') {
    this.earthMatRef.color.copy(this.baseEarthColor).multiplyScalar(mudDarkness);
    this.earthMatRef.roughness = mudDarkness < 0.85 ? 0.54 : 0.94;
    for (const t of this.torches) {
      t.flame.visible = isNight;
      t.light.intensity = isNight ? 18 : 0;
    }
    const mult = lodBias === 'ultra' ? 1.4 : lodBias === 'balanced' ? 1.0 : 0.6;
    for (const lod of this.lodGroups) {
      lod.levels[1].distance = 55 * mult;
      lod.levels[2].distance = 110 * mult;
    }
  }

  update(dt: number, elapsed: number, deliveryProgress = -1) {
    this.grassUniforms.uTime.value = elapsed;

    // Ox-carts gliding on Campus Martius supply splines
    this.movingCarts.forEach((mc, idx) => {
      mc.t = idx === 0 && deliveryProgress >= 0 ? deliveryProgress % 1 : (mc.t + dt * mc.speed) % 1;
      const p = mc.curve.getPointAt(mc.t);
      const tan = mc.curve.getTangentAt(mc.t);
      mc.group.position.copy(p);
      mc.group.rotation.y = Math.atan2(tan.x, tan.z);
    });

    // Flickering torchlights when night falls
    for (const t of this.torches) {
      if (t.flame.visible) {
        const flick = 0.85 + Math.sin(elapsed * 14 + t.phase) * 0.18;
        t.light.intensity = 18 * flick;
        t.flame.scale.set(1, flick, 1);
      }
    }

    // Gentle animated spray inside northern fountain
    if (this.fountainDrops) {
      const pos = this.fountainDrops.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        let y = pos.getY(i) - dt * 1.9;
        if (y < 0.9) y = 2.6 + (i % 5) * 0.22;
        pos.setY(i, y);
      }
      pos.needsUpdate = true;
    }

    // Articulated Roman NPCs swinging limbs & walking perimeter
    for (const npc of this.npcs) {
      const t = elapsed * 2.4 + npc.phase;
      if (npc.walking && npc.radius > 0) {
        npc.angle += npc.speed * dt;
        const nx = Math.cos(npc.angle) * npc.radius;
        const nz = 12 + Math.sin(npc.angle) * npc.radius * 0.85;
        const dir = npc.speed >= 0 ? 1 : -1;
        npc.group.position.set(nx, 0, nz);
        npc.group.rotation.y = Math.atan2(-Math.sin(npc.angle) * dir, Math.cos(npc.angle) * 0.85 * dir);
        const swing = Math.sin(t * 2.1) * 0.42;
        npc.leftLeg.rotation.x = swing;
        npc.rightLeg.rotation.x = -swing;
        npc.leftArm.rotation.x = -swing * 0.55;
      } else if (npc.workAnim === 'hammer') {
        npc.rightArm.rotation.x = -0.85 + Math.sin(t * 2.6) * 0.58;
        npc.headGroup.rotation.x = 0.14 + Math.sin(t * 1.3) * 0.06;
      } else {
        npc.headGroup.rotation.y = Math.sin(elapsed * 0.7 + npc.phase) * 0.26;
      }
    }
  }

  dispose() {
    this.group.traverse((o) => {
      if ((o as THREE.Mesh).geometry) (o as THREE.Mesh).geometry.dispose();
    });
  }
}
