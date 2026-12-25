import * as THREE from 'three';
import { createMaterials } from '@/three/constructionLab/kit';
import { romanGroma, bronzeChisel, carpenterAdze } from '@/three/constructionLab/modelsTools';
import { treadwheelCrane, vaultCentering } from '@/three/constructionLab/modelsMachines';
import { createPantheonTextureLibrary, type PantheonTextureLibrary } from '@/three/pantheonTextures';
import { SURVEY, createAtticDrumGeometry, createCarvedCofferedDomeGeometry, createCarvedLowerDrumGeometry, createExteriorDomeAndStepRings } from '@/three/pantheonGeometry';
import { buildRotundaWall, buildBrickArches } from '@/three/pantheonDome';
import { buildPantheonPortico, buildPantheonRoof } from '@/three/pantheonPortico';
import { buildPantheonInterior } from '@/three/pantheonInterior';
import { buildPantheonPavement } from '@/three/pantheonPavement';
import type { PantheonMat, PantheonTag } from '@/three/pantheonDetails';
import type { BuilderMaterials } from './MaterialLibrary';

/**
 * AssetBridge — Links HARQ's existing surveyed Pantheon geometry, real photographic PBR maps
 * (`public/rodas/pbr/`, `public/assets/pantheon/`, `public/etsie-lab/`), and Construction Lab
 * 3D tools/machines (`romanGroma`, `bronzeChisel`, `carpenterAdze`, `treadwheelCrane`, `vaultCentering`)
 * directly into the first-person Pantheon Constructor without duplicating assets.
 */

export interface SurveyedPantheonLayers {
  root: THREE.Group;
  lowerDrum: THREE.Group;
  upperDrum: THREE.Group;
  dome: THREE.Group;
  portico: THREE.Group;
  interior: THREE.Group;
  pavement: THREE.Group;
}

export interface LibraryManifest {
  photoMapsLoaded: number;
  photoMapsTotal: number;
  constructionLabModels: string[];
  pantheonLibraryReady: boolean;
}

export class AssetBridge {
  private loader = new THREE.TextureLoader();
  private loadedTextures: THREE.Texture[] = [];
  readonly pantheonTexLib: PantheonTextureLibrary;
  readonly manifest: LibraryManifest = {
    photoMapsLoaded: 0,
    photoMapsTotal: 11,
    constructionLabModels: ['romanGroma', 'bronzeChisel', 'carpenterAdze', 'treadwheelCrane', 'vaultCentering'],
    pantheonLibraryReady: false,
  };

  constructor() {
    this.pantheonTexLib = createPantheonTextureLibrary();
    void this.pantheonTexLib.ready.then(() => {
      this.manifest.pantheonLibraryReady = true;
    });
  }

  private loadTex(relPath: string, isColor: boolean, rx = 2, ry = 2): Promise<THREE.Texture | null> {
    const url = `${import.meta.env.BASE_URL}${relPath}`;
    return new Promise((resolve) => {
      this.loader.load(
        url,
        (tex) => {
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.RepeatWrapping;
          tex.repeat.set(rx, ry);
          tex.anisotropy = 8;
          tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
          tex.needsUpdate = true;
          this.loadedTextures.push(tex);
          this.manifest.photoMapsLoaded += 1;
          resolve(tex);
        },
        undefined,
        () => resolve(null),
      );
    });
  }

  /**
   * Progressively upgrades procedural PBR materials with real photographic maps from
   * `public/assets/pantheon/`, `public/rodas/pbr/`, and `public/etsie-lab/` (including AO via ARM green/red channels!).
   */
  async enhanceMaterialsWithLibrary(
    mats: BuilderMaterials,
    onProgress?: (ratio: number, label: string) => void,
  ): Promise<void> {
    const jobs: Array<() => Promise<void>> = [
      async () => {
        const brickDiff = await this.loadTex('assets/pantheon/red_brick_plaster_patch_02.jpg', true, 3, 2);
        if (brickDiff) {
          mats.opusTestaceum.map = brickDiff;
          mats.opusTestaceum.needsUpdate = true;
        }
      },
      async () => {
        const fineBrick = await this.loadTex('assets/pantheon/church_bricks_03.jpg', true, 1.4, 1.4);
        if (fineBrick) {
          mats.opusTestaceumFine.map = fineBrick;
          mats.opusTestaceumFine.needsUpdate = true;
        }
      },
      async () => {
        const cobble = await this.loadTex('assets/pantheon/cobblestone_square.jpg', true, 12, 10);
        if (cobble) {
          mats.cobblestone.map = cobble;
          mats.cobblestone.needsUpdate = true;
        }
      },
      async () => {
        const [concD, concN] = await Promise.all([
          this.loadTex('etsie-lab/gravel_embedded_concrete_Diffuse.jpg', true, 3, 3),
          this.loadTex('etsie-lab/gravel_embedded_concrete_nor_gl.jpg', false, 3, 3),
        ]);
        if (concD) mats.opusCaementicium.map = concD;
        if (concN) mats.opusCaementicium.normalMap = concN;
        mats.opusCaementicium.needsUpdate = true;
      },
      async () => {
        const [mD, mN, mArm] = await Promise.all([
          this.loadTex('rodas/pbr/marble-Diffuse.webp', true, 2, 2),
          this.loadTex('rodas/pbr/marble-nor_gl.webp', false, 2, 2),
          this.loadTex('rodas/pbr/marble-arm.webp', false, 2, 2),
        ]);
        if (mD) mats.travertine.map = mD;
        if (mN) mats.travertine.normalMap = mN;
        if (mArm) {
          mats.travertine.aoMap = mArm;
          mats.travertine.aoMapIntensity = 0.65;
          mats.travertine.roughnessMap = mArm;
        }
        mats.travertine.needsUpdate = true;
      },
      async () => {
        const [tD, tN, tArm] = await Promise.all([
          this.loadTex('rodas/pbr/timber-Diffuse.webp', true, 2, 1),
          this.loadTex('rodas/pbr/timber-nor_gl.webp', false, 2, 1),
          this.loadTex('rodas/pbr/timber-arm.webp', false, 2, 1),
        ]);
        if (tD) {
          mats.timberAged.map = tD;
          mats.timberAged.color.setHex(0xc8aa86);
        }
        if (tN) mats.timberAged.normalMap = tN;
        if (tArm) {
          mats.timberAged.aoMap = tArm;
          mats.timberAged.aoMapIntensity = 0.72;
          mats.timberAged.roughnessMap = tArm;
        }
        mats.timberAged.needsUpdate = true;
      },
      async () => {
        const [gD, gN, gArm] = await Promise.all([
          this.loadTex('rodas/pbr/ground-Diffuse.webp', true, 16, 16),
          this.loadTex('rodas/pbr/ground-nor_gl.webp', false, 16, 16),
          this.loadTex('rodas/pbr/ground-arm.webp', false, 16, 16),
        ]);
        if (gD) {
          mats.campusEarth.map = gD;
          mats.campusEarth.color.setHex(0xe8d9c0);
        }
        if (gN) mats.campusEarth.normalMap = gN;
        if (gArm) {
          mats.campusEarth.aoMap = gArm;
          mats.campusEarth.aoMapIntensity = 0.55;
        }
        mats.campusEarth.needsUpdate = true;
      },
      async () => {
        const [tileD, tileN, tileArm] = await Promise.all([
          this.loadTex('rodas/pbr/tile-Diffuse.webp', true, 4, 3),
          this.loadTex('rodas/pbr/tile-nor_gl.webp', false, 4, 3),
          this.loadTex('rodas/pbr/tile-arm.webp', false, 4, 3),
        ]);
        if (tileD) mats.terracottaTile.map = tileD;
        if (tileN) mats.terracottaTile.normalMap = tileN;
        if (tileArm) {
          mats.terracottaTile.aoMap = tileArm;
          mats.terracottaTile.aoMapIntensity = 0.6;
        }
        mats.terracottaTile.needsUpdate = true;
      },
      async () => {
        const plasterD = await this.loadTex('assets/pantheon/rough_plaster_03.jpg', true, 2, 2);
        if (plasterD) {
          mats.plasterRoman.map = plasterD;
          mats.plasterRoman.needsUpdate = true;
        }
      },
      async () => {
        const [barkD, barkN] = await Promise.all([
          this.loadTex('rodas/pbr/bark-Diffuse.webp', true, 1, 3),
          this.loadTex('rodas/pbr/bark-nor_gl.webp', false, 1, 3),
        ]);
        if (barkD) mats.bark.map = barkD;
        if (barkN) mats.bark.normalMap = barkN;
        mats.bark.needsUpdate = true;
      },
      async () => {
        const limeD = await this.loadTex('rodas/pbr/lime-Diffuse.webp', true, 2, 2);
        if (limeD) {
          mats.wetMortar.map = limeD;
          mats.wetMortar.needsUpdate = true;
        }
      },
    ];

    const labels = [
      'Cargando ladrillo romano (opus testaceum)…',
      'Vinculando bipedales de alta resolución…',
      'Aplicando empedrado del Campo de Marte…',
      'Cargando hormigón con árido de etsie-lab…',
      'Vinculando travertino y AO de biblioteca PBR…',
      'Vinculando roble envejecido y mapas de normales…',
      'Aplicando terreno real y rodadas…',
      'Vinculando tejas de terracota…',
      'Cargando estuco romano de fachada…',
      'Vinculando corteza de pinos piñoneros…',
      'Preparando cal hidráulica y herramientas…',
    ];

    // Parallelize all real PBR library upgrades for sub-3s loading!
    let done = 0;
    const total = jobs.length;
    await Promise.all(
      jobs.map((job, i) =>
        job().finally(() => {
          done += 1;
          onProgress?.(done / total, labels[i] ?? 'Cargando biblioteca…');
        }),
      ),
    );
  }

  /** Instantiates real museum-grade Construction Lab tools & machines for the active work site. */
  buildSiteLibraryProps(): {
    gromaStation: THREE.Group;
    treadwheelCraneBig: THREE.Group;
    vaultCenteringRig: THREE.Group;
    chiselBench: THREE.Group;
    adzeStation: THREE.Group;
    update: (t: number) => void;
  } {
    const labMats = createMaterials('#e4c587', 'I.3');

    const groma = romanGroma(labMats);
    groma.root.scale.setScalar(1.0);
    groma.root.position.set(5.2, 0, 56.5);
    groma.root.rotation.y = -0.35;
    groma.forces.visible = false;
    // Hide the rectangular lab sand plinth so the groma stands directly on Campus Martius cobbles!
    groma.root.children.forEach((child) => {
      const m = child as THREE.Mesh;
      if (m.isMesh && m.geometry?.type === 'ExtrudeGeometry' && Math.abs(m.position.y - 0.03) < 0.05) {
        m.visible = false;
      }
    });

    const crane = treadwheelCrane(labMats);
    crane.root.scale.setScalar(2.65);
    crane.root.position.set(-30, 0, 29);
    crane.root.rotation.y = 0.72;
    crane.forces.visible = false;

    const centering = vaultCentering(labMats);
    centering.root.scale.setScalar(2.0);
    centering.root.position.set(0, 21.4, -2);
    centering.root.visible = false; // Shown only during Phase V Centering!
    centering.forces.visible = false;

    const chisel = bronzeChisel(labMats);
    chisel.root.scale.setScalar(0.95);
    chisel.root.position.set(-29.5, 0, 19.5);
    chisel.root.rotation.y = 0.9;
    chisel.forces.visible = false;

    const adze = carpenterAdze(labMats);
    adze.root.scale.setScalar(0.95);
    adze.root.position.set(-25.0, 0, 39.2);
    adze.root.rotation.y = -0.6;
    adze.forces.visible = false;

    return {
      gromaStation: groma.root,
      treadwheelCraneBig: crane.root,
      vaultCenteringRig: centering.root,
      chiselBench: chisel.root,
      adzeStation: adze.root,
      update: (t: number) => {
        const cyc = (t * 0.08) % 1;
        groma.update({ t, phase: 1, p: cyc, g: cyc });
        crane.update({ t, phase: 1 + (Math.floor(t * 0.14) % 2), p: (t * 0.14) % 1, g: (t * 0.14) % 1 });
        centering.update({ t, phase: 1, p: cyc, g: cyc });
        chisel.update({ t, phase: 1, p: (t * 0.35) % 1, g: (t * 0.35) % 1 });
        adze.update({ t, phase: 1, p: (t * 0.35) % 1, g: (t * 0.35) % 1 });
      },
    };
  }

  /** Builds HARQ's real surveyed Pantheon architectural layers (1 unit = 1 m). */
  buildSurveyedPantheon(): SurveyedPantheonLayers {
    const root = new THREE.Group();
    const lowerDrum = new THREE.Group();
    const upperDrum = new THREE.Group();
    const dome = new THREE.Group();
    const portico = new THREE.Group();
    const interior = new THREE.Group();
    const pavement = new THREE.Group();
    const hadrianic = new THREE.Group();
    const baroque = new THREE.Group();

    const pbrMat: PantheonMat = (_id, texSet, opts = {}) => {
      const mat = new THREE.MeshStandardMaterial({
        color: opts.color ?? 0xffffff,
        roughness: opts.roughness ?? 0.68,
        metalness: opts.metalness ?? 0.04,
        side: opts.side ?? THREE.FrontSide,
      });
      if (opts.map) mat.map = opts.map;
      else if (texSet?.map) mat.map = texSet.map;
      if (texSet?.bumpMap) {
        mat.bumpMap = texSet.bumpMap;
        mat.bumpScale = opts.bumpScale ?? 0.02;
      }
      if (texSet?.roughnessMap) mat.roughnessMap = texSet.roughnessMap;
      return mat;
    };

    const tag: PantheonTag = (obj, _id, cast = true, receive = true) => {
      obj.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) {
          o.castShadow = cast;
          o.receiveShadow = receive;
        }
      });
      return obj;
    };

    // Real carved drums + exterior brickwork + relieving arches
    const lowerGeo = createCarvedLowerDrumGeometry();
    const upperGeo = createAtticDrumGeometry();
    const { facade, cornices } = buildRotundaWall(SURVEY, lowerGeo, upperGeo);
    const archesGeo = buildBrickArches(SURVEY);

    const wallBrickMat = pbrMat('drum', this.pantheonTexLib.opusTestaceum, { roughness: 0.9, bumpScale: 0.032 });
    const wallCorniceMat = pbrMat('drum', this.pantheonTexLib.travertine, { roughness: 0.72, bumpScale: 0.02 });

    const lowerMesh = new THREE.Mesh(lowerGeo, wallBrickMat);
    lowerMesh.castShadow = true;
    lowerMesh.receiveShadow = true;
    lowerDrum.add(lowerMesh);

    const upperMesh = new THREE.Mesh(upperGeo, wallBrickMat);
    upperMesh.castShadow = true;
    upperMesh.receiveShadow = true;
    upperDrum.add(upperMesh);

    const outerBrick = new THREE.Mesh(facade, wallBrickMat);
    outerBrick.castShadow = true;
    outerBrick.receiveShadow = true;
    upperDrum.add(outerBrick);

    const outerStone = new THREE.Mesh(cornices, wallCorniceMat);
    outerStone.castShadow = true;
    outerStone.receiveShadow = true;
    upperDrum.add(outerStone);

    const archesMesh = new THREE.Mesh(archesGeo, pbrMat('arches', this.pantheonTexLib.erodedBrick, { roughness: 0.92 }));
    archesMesh.castShadow = true;
    upperDrum.add(archesMesh);

    // Coffered interior dome + exterior step rings + lead roof dome
    const { ribsAndCrownGeo, cofferStepsGeo } = createCarvedCofferedDomeGeometry();
    const domeMat = pbrMat('dome', this.pantheonTexLib.concreteStucco, { roughness: 0.84, bumpScale: 0.022 });
    const domeRibs = new THREE.Mesh(ribsAndCrownGeo, domeMat);
    const domeCoffers = new THREE.Mesh(cofferStepsGeo, pbrMat('dome', this.pantheonTexLib.concreteStucco, { color: 0xd9cfc0, roughness: 0.88 }));
    domeRibs.receiveShadow = true;
    domeCoffers.receiveShadow = true;

    const { stepRingsGeo, risersGeo, leadSaucerGeo, oculusMetalGeo, oculusRevealGeo } = createExteriorDomeAndStepRings();
    const stepMat = pbrMat('dome', this.pantheonTexLib.travertine, { roughness: 0.84 });
    const leadMat = pbrMat('dome', this.pantheonTexLib.leadRoof, { roughness: 0.56, metalness: 0.35 });
    const bronzeMat = pbrMat('dome', this.pantheonTexLib.bronzeAged, { roughness: 0.36, metalness: 0.82 });
    const stepRings = new THREE.Mesh(stepRingsGeo, stepMat);
    const risers = new THREE.Mesh(risersGeo, stepMat);
    const leadSaucer = new THREE.Mesh(leadSaucerGeo, leadMat);
    const oculusMetal = new THREE.Mesh(oculusMetalGeo, bronzeMat);
    const oculusReveal = new THREE.Mesh(oculusRevealGeo, wallBrickMat);
    [stepRings, risers, leadSaucer].forEach((m) => { m.castShadow = true; m.receiveShadow = true; });
    dome.add(domeRibs, domeCoffers, stepRings, risers, leadSaucer, oculusMetal, oculusReveal);

    // Real octastyle granite portico & marble pediment roof
    const layerMap: Record<import('@/types/harq').PantheonLayerKey, THREE.Group> = {
      roofTiles: portico,
      roofBattens: portico,
      roofTrusses: portico,
      porticoOrder: portico,
      drumWalls: upperDrum,
      interiorOrder: interior,
      relievingArches: upperDrum,
      domeShell: dome,
      domeCoffers: dome,
      floorPlan: pavement,
      analyticSphere: new THREE.Group(),
    };
    buildPantheonPortico(layerMap, this.pantheonTexLib, pbrMat, tag);
    buildPantheonRoof(layerMap, this.pantheonTexLib, pbrMat, tag);
    buildPantheonInterior(interior, hadrianic, baroque, this.pantheonTexLib, pbrMat, tag);
    interior.add(hadrianic);
    buildPantheonPavement(pavement, this.pantheonTexLib, pbrMat, tag);

    root.add(lowerDrum, upperDrum, dome, portico, interior, pavement);
    return { root, lowerDrum, upperDrum, dome, portico, interior, pavement };
  }

  dispose() {
    this.loadedTextures.forEach((t) => t.dispose());
    this.loadedTextures = [];
    this.pantheonTexLib.dispose();
  }
}
