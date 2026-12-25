import * as THREE from 'three';
import { CORBUSIER_POLY, type CorbusierPbrKit } from './corbusierPbrKit';

export type CabanonLayerKey =
  | 'siteAndSea'
  | 'foundation'
  | 'exteriorShell'
  | 'interiorPlywood'
  | 'joineryOpenings'
  | 'roofStructure'
  | 'builtInFurniture'
  | 'sanitaryNook'
  | 'lightingFixtures'
  | 'modulorGrid';

export interface CorbusierElementMeta {
  id: string;
  name: string;
  tag: string;
  material: string;
  dimensions: string;
  description: string;
}

export interface OperableItem {
  id: string;
  label: string;
  open: boolean;
  apply: (t: number) => void;
}

export interface CabanonBuildResult {
  root: THREE.Group;
  layers: Record<CabanonLayerKey, THREE.Group>;
  operables: OperableItem[];
  interiorLights: THREE.PointLight[];
  seaMesh: THREE.Mesh;
  groundMesh: THREE.Mesh;
  updateAnimated: (elapsed: number) => void;
  dispose: () => void;
}

export const CABANON_ELEMENT_META: Record<string, CorbusierElementMeta> = {
  envelope: {
    id: 'envelope',
    name: 'Envolvente de Costeros de Pino con Corteza',
    tag: 'Prefabricación Córcega · 1952',
    material: 'Dosses de pin avec écorce fijadas sobre bastidor de madera',
    dimensions: 'Cuerpo principal 3,66 × 3,66 m + corredor 0,80 m · e = 0,14 m',
    description: 'Ejecutada en Córcega por el ebanista Charles Barberis y montada en Roquebrune-Cap-Martin en tres semanas. Los costeros rústicos de pino con corteza integran el refugio en el pinar mediterráneo.',
  },
  ceiling: {
    id: 'ceiling',
    name: 'Techo Policromo Modulor',
    tag: 'Serie Roja · 2,26 m exactos',
    material: 'Paneles de contrachapado lacado en policromía arquitectónica (amarillo, rojo, verde, blanco)',
    dimensions: 'Altura libre interior exacta 2,26 m (brazo alzado Modulor)',
    description: 'La retícula de color subdivide ópticamente la célula de 13,4 m² y eleva la percepción espacial de los 2,26 m de altura libre del Modulor.',
  },
  floor: {
    id: 'floor',
    name: 'Entarimado de Pino y Base Pilotada',
    tag: 'Estructura Ligera',
    material: 'Tablas machihembradas de pino sobre vigas de roble y dados de hormigón',
    dimensions: '13,4 m² útiles · cota interior +0,18 m sobre plataforma',
    description: 'El apoyo puntual sobre el terreno rocoso permite ventilar la cara inferior y mantener seco el entarimado junto al mar.',
  },
  roof: {
    id: 'roof',
    name: 'Cubierta a Un Agua de Fibrocemento / Zinc',
    tag: 'Drenaje Mediterráneo',
    material: 'Placas acanaladas con junta alzada, cabios vistos y canalón metálico',
    dimensions: 'Pendiente suave N→S · alero 0,48 m · h máx. 2,98 m',
    description: 'Alero profundo en fachada sur que protege las ventanas de 70×70 cm del sol de verano y deja entrar el sol bajo de invierno.',
  },
  windowSouth: {
    id: 'windowSouth',
    name: 'Ventana Cuadrada Sur y Postigo Espejado',
    tag: '70 × 70 cm · Vista al Cabo',
    material: 'Bastidor de roble, vidrio claro y postigo abatible lacado con espejo interior',
    dimensions: '70 × 70 cm · antepecho a 0,92 m',
    description: 'Encuadre calibrado como un objetivo fotográfico hacia el Mediterráneo y el Cabo Martin. El postigo permite oscurecer o reflejar luz hacia el interior.',
  },
  windowWest: {
    id: 'windowWest',
    name: 'Abertura Oeste y Aireador Vertical',
    tag: 'Ventilación Cruzada',
    material: 'Marco fijo de madera + hoja estrecha abatible lacada en rojo/ocre',
    dimensions: '70 × 70 cm + rendija 0,14 × 1,80 m',
    description: 'Asegura ventilación natural cruzada desde la brisa marina hasta la ladera del pinar incluso cuando la ventana sur está cerrada.',
  },
  entryDoor: {
    id: 'entryDoor',
    name: 'Puerta de Entrada del Corredor',
    tag: 'Acceso desde L’Étoile de Mer',
    material: 'Hoja maciza de pino y bastidor con herraje negro de forja',
    dimensions: '0,70 × 2,06 m · corredor interior 0,80 m',
    description: 'Conecta el Cabanon con la terraza compartida junto al restaurante de Thomas Rebutato y el camino costero hacia la Villa E-1027.',
  },
  table: {
    id: 'table',
    name: 'Mesa Abatible de Dibujo y Comedor',
    tag: 'Ergonomía Náutica',
    material: 'Tablero de roble macizo biselado con jabalcón abatible metálico',
    dimensions: '1,13 × 0,68 m · h = 0,70 m (Modulor)',
    description: 'Se abate contra la pared junto a la ventana oeste para despejar el paso central cuando se usa el refugio de noche.',
  },
  beds: {
    id: 'beds',
    name: 'Camas Perpendiculares Integradas',
    tag: 'Espacio Mínimo 13,4 m²',
    material: 'Estructura de contrachapado con cajoneras inferiores y colchonetas de lino',
    dimensions: '2 × (1,90 × 0,72 m) dispuestas en L',
    description: 'Las camas de Le Corbusier y su esposa Yvonne aprovechan dos paños completos del perímetro liberando un vacío central de circulación.',
  },
  stools: {
    id: 'stools',
    name: 'Taburetes-Caisson Modulor (LC14)',
    tag: 'Cajas de Embalaje · 1952',
    material: 'Roble y pino ensamblado en cola de milano con asidero troquelado',
    dimensions: '43 × 43 × 43 cm / 33 × 33 × 43 cm',
    description: 'Inspirados en una caja de whisky encontrada en la costa, funcionan indistintamente como asiento, mesilla o módulo de almacenaje.',
  },
  washbasin: {
    id: 'washbasin',
    name: 'Lavabo de Acero Esmaltado y Mural',
    tag: 'Higiene en Esquina',
    material: 'Cubeta cilíndrica esmaltada, grifería cromada y mural policromo de Le Corbusier',
    dimensions: 'Ø 0,40 m · h = 0,86 m (Modulor)',
    description: 'Integrado en el corredor sin compartimentar la célula, frente al mural pintado directamente por el arquitecto.',
  },
  sanitary: {
    id: 'sanitary',
    name: 'Nicho Sanitario Tras Mampara',
    tag: 'Privacidad Compacta',
    material: 'Tabique bajo de madera laminada, inodoro de porcelana y cisterna alta',
    dimensions: '0,86 × 0,82 m',
    description: 'Separado de la estancia principal mediante una cortina y media mampara que mantiene la continuidad del techo policromo.',
  },
  site: {
    id: 'site',
    name: 'Restanque de Roquebrune y Mar Mediterráneo',
    tag: '43,7601° N · 7,4628° E',
    material: 'Muros secos de caliza provenzal, grava, pinos carrascos y lámina marina',
    dimensions: 'Promenade Le Corbusier · Costa Azul',
    description: 'El Cabanon se posa sobre la terraza de piedra existente junto a la vía férrea y el acantilado que desciende hacia el Mediterráneo.',
  },
  modulor: {
    id: 'modulor',
    name: 'Retícula Áurea del Modulor',
    tag: 'Serie Roja 1,83 m / Azul 2,26 m',
    material: 'Proyección geométrica CAD de las cotas proporcionales',
    dimensions: '3,66 = 2 × 1,83 m · 2,26 m · 1,13 m · 0,86 m · 0,70 m · 0,43 m',
    description: 'Cada junta, ventana, altura de mesa, asiento y panel responde a la serie armónica del cuerpo humano de 1,83 m definida por Le Corbusier.',
  },
};

function tag(obj: THREE.Object3D, metaId: string) {
  obj.traverse((c) => {
    c.userData.corbusierId = metaId;
    if ((c as THREE.Mesh).isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });
}

function makeBox(
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  metaId?: string,
  uvScale?: [number, number],
) {
  const geo = new THREE.BoxGeometry(w, h, d);
  if (uvScale) {
    const [su, sv] = uvScale;
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const nrm = geo.attributes.normal as THREE.BufferAttribute;
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const nx = Math.abs(nrm.getX(i));
      const ny = Math.abs(nrm.getY(i));
      if (nx > 0.5) uv.setXY(i, (pos.getZ(i) + d * 0.5) / su, (pos.getY(i) + y) / sv);
      else if (ny > 0.5) uv.setXY(i, (pos.getX(i) + w * 0.5) / su, (pos.getZ(i) + d * 0.5) / sv);
      else uv.setXY(i, (pos.getX(i) + w * 0.5) / su, (pos.getY(i) + y) / sv);
    }
    uv.needsUpdate = true;
  }
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  if (metaId) m.userData.corbusierId = metaId;
  return m;
}

/** Realistic Mediterranean Aleppo maritime pine built from curved trunk + alpha-cutout canopy cards */
function buildMediterraneanPine(kit: CorbusierPbrKit, height: number, seed: number): THREE.Group {
  const g = new THREE.Group();
  const s = (n: number) => Math.sin(seed * 127.1 + n * 311.7) * 0.5 + 0.5;

  const trunkMat = new THREE.MeshStandardMaterial({
    map: kit.bark.map,
    normalMap: kit.bark.normalMap,
    roughnessMap: kit.bark.roughnessMap,
    roughness: 0.96,
    color: 0x9b826d,
  });
  const pts = [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3((s(1) - 0.5) * 0.7, height * 0.28, (s(2) - 0.5) * 0.7),
    new THREE.Vector3((s(3) - 0.5) * 1.15, height * 0.62, (s(4) - 0.5) * 1.05),
    new THREE.Vector3((s(5) - 0.5) * 1.4, height * 0.9, (s(6) - 0.5) * 1.2),
  ];
  const curve = new THREE.CatmullRomCurve3(pts);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.22 * (height / 7), 8, false), trunkMat);
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  g.add(trunk);

  // Secondary diverging limbs
  const top = pts[3];
  const limbMat = trunkMat;
  const leafMat = new THREE.MeshStandardMaterial({
    map: kit.pineNeedleMap,
    alphaTest: 0.38,
    side: THREE.DoubleSide,
    roughness: 0.88,
    metalness: 0.0,
    color: 0xaab89b,
  });

  const clusters = 7;
  for (let i = 0; i < clusters; i++) {
    const ang = (i / clusters) * Math.PI * 2 + s(i + 10) * 0.5;
    const rad = 1.15 + s(i + 20) * 1.45;
    const end = new THREE.Vector3(
      top.x + Math.cos(ang) * rad,
      top.y + (s(i + 30) - 0.35) * 0.9,
      top.z + Math.sin(ang) * rad,
    );
    const branchCurve = new THREE.CatmullRomCurve3([pts[2].clone().lerp(top, 0.55), end]);
    const limb = new THREE.Mesh(new THREE.TubeGeometry(branchCurve, 6, 0.06, 6, false), limbMat);
    limb.castShadow = true;
    g.add(limb);

    // Lush crossed layered needle cards (no spheres!)
    for (let c = 0; c < 9; c++) {
      const sz = 1.75 + s(i * 10 + c) * 0.95;
      const card = new THREE.Mesh(new THREE.PlaneGeometry(sz, sz), leafMat);
      card.position.set(
        end.x + (s(c * 3 + i) - 0.5) * 1.15,
        end.y + 0.05 + (s(c * 5 + i) - 0.35) * 0.65,
        end.z + (s(c * 7 + i) - 0.5) * 1.15,
      );
      card.rotation.set(
        (s(c + 1) - 0.5) * 1.4 + 0.45,
        s(c + 2 + i) * Math.PI * 2,
        (s(c + 3) - 0.5) * 0.9,
      );
      card.castShadow = true;
      card.receiveShadow = true;
      g.add(card);
    }
  }
  return g;
}

function buildCoastalShrub(kit: CorbusierPbrKit, radius: number, seed: number): THREE.Group {
  const g = new THREE.Group();
  const s = (n: number) => Math.sin(seed * 91.7 + n * 173.3) * 0.5 + 0.5;
  const mat = new THREE.MeshStandardMaterial({
    map: kit.shrubLeafMap,
    alphaTest: 0.4,
    side: THREE.DoubleSide,
    roughness: 0.92,
    color: 0xaab49b,
  });
  for (let i = 0; i < 6; i++) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(radius * 1.9, radius * 1.5), mat);
    p.position.set((s(i) - 0.5) * radius * 0.45, radius * 0.58, (s(i + 7) - 0.5) * radius * 0.45);
    p.rotation.set((s(i + 3) - 0.5) * 0.5, (i / 6) * Math.PI * 2, (s(i + 9) - 0.5) * 0.4);
    p.castShadow = true;
    p.receiveShadow = true;
    g.add(p);
  }
  return g;
}

/** Exact CAD millimeter-accurate ArchViz Pro model of Le Cabanon (Roquebrune-Cap-Martin, 1951–52).
 *  Coordinate system: Y up, +Z = South (Mediterranean sea view), -Z = North (hillside & entry path),
 *  +X = East (neighboring L'Étoile de Mer terrace), -X = West (toward Eileen Gray's Villa E-1027).
 *  Inner square Modulor room: 3.66 m × 3.66 m (x ∈ [-1.83, +1.83], z ∈ [-1.83, +1.83]).
 *  Floor interior level: y = 0.22 m. Exact Modulor ceiling height: 2.26 m → y = 2.48 m.
 */
export function buildLeCabanon(kit: CorbusierPbrKit): CabanonBuildResult {
  const root = new THREE.Group();
  const layers: Record<CabanonLayerKey, THREE.Group> = {
    siteAndSea: new THREE.Group(),
    foundation: new THREE.Group(),
    exteriorShell: new THREE.Group(),
    interiorPlywood: new THREE.Group(),
    joineryOpenings: new THREE.Group(),
    roofStructure: new THREE.Group(),
    builtInFurniture: new THREE.Group(),
    sanitaryNook: new THREE.Group(),
    lightingFixtures: new THREE.Group(),
    modulorGrid: new THREE.Group(),
  };
  for (const [k, g] of Object.entries(layers)) {
    g.name = `cabanon_${k}`;
    root.add(g);
  }
  layers.modulorGrid.visible = false;

  const operables: OperableItem[] = [];
  const interiorLights: THREE.PointLight[] = [];
  const disposables: (THREE.BufferGeometry | THREE.Material)[] = [];
  const track = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };

  // Materials (with exact physical repeats + DoubleSide on cut shell walls)
  const barkMat = track(new THREE.MeshStandardMaterial({
    map: kit.pineBarkSiding.map,
    bumpMap: kit.pineBarkSiding.bumpMap,
    bumpScale: 0.038,
    roughnessMap: kit.pineBarkSiding.roughnessMap,
    roughness: 0.94,
    metalness: 0.0,
    side: THREE.DoubleSide,
  }));
  const plywoodMat = track(new THREE.MeshStandardMaterial({
    map: kit.interiorPlywood.map,
    bumpMap: kit.interiorPlywood.bumpMap,
    bumpScale: 0.008,
    roughnessMap: kit.interiorPlywood.roughnessMap,
    roughness: 0.62,
    side: THREE.DoubleSide,
  }));
  const floorMat = track(new THREE.MeshStandardMaterial({
    map: kit.pineFloorPlanks.map,
    bumpMap: kit.pineFloorPlanks.bumpMap,
    bumpScale: 0.012,
    roughnessMap: kit.pineFloorPlanks.roughnessMap,
    roughness: 0.56,
  }));
  const oakMat = track(new THREE.MeshStandardMaterial({
    map: kit.oakJoinery.map,
    bumpMap: kit.oakJoinery.bumpMap,
    bumpScale: 0.009,
    roughnessMap: kit.oakJoinery.roughnessMap,
    roughness: 0.52,
    color: 0xd9b88c,
  }));
  const roofMat = track(new THREE.MeshStandardMaterial({
    map: kit.zincStandingSeam.map,
    bumpMap: kit.zincStandingSeam.bumpMap,
    bumpScale: 0.025,
    roughnessMap: kit.zincStandingSeam.roughnessMap,
    roughness: 0.52,
    metalness: 0.48,
    color: 0xb6bec2,
  }));
  const dryWallMat = track(new THREE.MeshStandardMaterial({
    map: kit.limestoneDryWall.map,
    bumpMap: kit.limestoneDryWall.bumpMap,
    bumpScale: 0.045,
    roughnessMap: kit.limestoneDryWall.roughnessMap,
    roughness: 0.94,
  }));
  const concreteMat = track(new THREE.MeshStandardMaterial({
    map: kit.concreteWall.map,
    normalMap: kit.concreteWall.normalMap,
    roughnessMap: kit.concreteWall.roughnessMap,
    roughness: 0.88,
    color: 0xc2bdb2,
  }));
  const gravelMat = track(new THREE.MeshStandardMaterial({
    map: kit.gravelPath.map,
    normalMap: kit.gravelPath.normalMap,
    roughnessMap: kit.gravelPath.roughnessMap,
    roughness: 0.96,
    color: 0xcabfa6,
  }));
  const hillsideMat = track(new THREE.MeshStandardMaterial({
    map: kit.meadowGrass.map,
    normalMap: kit.meadowGrass.normalMap,
    roughnessMap: kit.meadowGrass.roughnessMap,
    roughness: 0.96,
    color: 0x8f8e68,
  }));
  const darkMetalMat = track(new THREE.MeshStandardMaterial({
    color: CORBUSIER_POLY.steelBlack,
    roughness: 0.36,
    metalness: 0.82,
  }));
  const chromeMat = track(new THREE.MeshStandardMaterial({
    color: 0xd9dee2,
    roughness: 0.14,
    metalness: 0.96,
  }));
  const enamelMat = track(new THREE.MeshStandardMaterial({
    color: CORBUSIER_POLY.enamelWhite,
    roughness: 0.18,
    metalness: 0.08,
  }));
  const linenMat = track(new THREE.MeshStandardMaterial({
    map: kit.linenWeave.map,
    bumpMap: kit.linenWeave.bumpMap,
    bumpScale: 0.008,
    roughness: 0.9,
    color: 0xe6dac2,
  }));
  const linenAccentMat = track(new THREE.MeshStandardMaterial({
    map: kit.linenWeave.map,
    bumpMap: kit.linenWeave.bumpMap,
    bumpScale: 0.008,
    roughness: 0.88,
    color: 0xc29346,
  }));
  const glassMat = track(new THREE.MeshPhysicalMaterial({
    color: 0xe6f2f5,
    transparent: true,
    opacity: 0.28,
    roughness: 0.05,
    metalness: 0.0,
    reflectivity: 0.9,
    ior: 1.5,
  }));
  const mirrorMat = track(new THREE.MeshStandardMaterial({
    color: 0xdce6ea,
    roughness: 0.04,
    metalness: 0.98,
  }));

  const polyMat = (hex: number) =>
    track(new THREE.MeshStandardMaterial({ color: hex, roughness: 0.56, metalness: 0.02 }));

  // ─────────────────────── EXACT MODULOR CONSTANTS (METERS) ───────────────────────
  const HX = 1.83;       // half of 3.66 m main square
  const HZ = 1.83;       // half of 3.66 m main square
  const CORR_X0 = -2.63; // west/entry corridor adds 0.80 m on the north-west entry side
  const WALL_T = 0.14;
  const FY = 0.22;       // finished interior wood floor elevation
  const CH = 2.26;       // exact Modulor ceiling height!
  const CY = FY + CH;    // 2.48 m

  // ─────────────────────── 01 · SITE, RESTANQUE & MEDITERRANEAN SEA ───────────────────────
  const terrace = makeBox(15.5, 1.4, 9.6, gravelMat, 0.2, -0.7, -0.9, 'site');
  layers.siteAndSea.add(terrace);

  // Coastal Mediterranean limestone hillside (PolyHaven leafy_grass with warm olive-scrub tint)
  const cliffGeo = new THREE.PlaneGeometry(140, 96, 48, 36);
  cliffGeo.rotateX(-Math.PI / 2);
  const cp = cliffGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < cp.count; i++) {
    const x = cp.getX(i);
    const z = cp.getZ(i);
    let y = -0.05;
    if (z > 3.7) {
      y = -0.05 - Math.pow((z - 3.7) * 0.26, 1.25) * 2.15 + Math.sin(x * 0.2 + z * 0.22) * 0.42;
    } else if (z < -5.5) {
      y = -0.05 + Math.pow((-5.5 - z) * 0.22, 1.18) * 1.9 + Math.cos(x * 0.16) * 0.38;
    } else if (Math.abs(x) > 7.6) {
      y = -0.05 + Math.sin(z * 0.22 + x * 0.1) * 0.32 - Math.max(0, z + 1) * 0.08;
    }
    cp.setY(i, y);
  }
  cliffGeo.computeVertexNormals();
  const groundMesh = new THREE.Mesh(cliffGeo, hillsideMat);
  groundMesh.receiveShadow = true;
  groundMesh.userData.corbusierId = 'site';
  layers.siteAndSea.add(groundMesh);

  // Dry-stone retaining walls framing the Promenade Le Corbusier terrace (world-scaled limestone blocks)
  layers.siteAndSea.add(
    makeBox(15.8, 1.7, 0.56, dryWallMat, 0.2, -0.58, 3.85, 'site', [5.0, 1.8]), // south parapet edge
    makeBox(15.8, 1.35, 0.58, dryWallMat, 0.2, 0.65, -5.65, 'site', [5.0, 1.8]), // north hillside wall
    makeBox(0.55, 0.62, 9.5, dryWallMat, -7.45, 0.25, -0.9, 'site', [5.0, 1.8]),   // west low wall toward E-1027
  );
  // Subtle dry-stone coping stones along south terrace
  for (let i = -7; i <= 7; i += 1.4) {
    layers.siteAndSea.add(makeBox(1.36, 0.1, 0.66, concreteMat, i + 0.2, 0.31, 3.85, 'site'));
  }

  // Animated Mediterranean Sea plane clearly visible beyond the cliff terrace (+Z)
  const seaGeo = new THREE.PlaneGeometry(260, 180, 56, 36);
  seaGeo.rotateX(-Math.PI / 2);
  const seaMat = track(new THREE.MeshPhysicalMaterial({
    color: 0x0b4c75,
    roughness: 0.24,
    metalness: 0.08,
    envMapIntensity: 0.42,
    reflectivity: 0.72,
    clearcoat: 0.45,
    clearcoatRoughness: 0.16,
  }));
  const seaMesh = new THREE.Mesh(seaGeo, seaMat);
  seaMesh.position.set(0, -2.35, 72);
  seaMesh.receiveShadow = true;
  seaMesh.userData.corbusierId = 'site';
  layers.siteAndSea.add(seaMesh);

  // Coastal path stepping stones to the north-west entrance
  for (let i = 0; i < 6; i++) {
    layers.siteAndSea.add(makeBox(0.62, 0.06, 0.5, concreteMat, -3.5 - i * 0.72, 0.02, -1.6 + Math.sin(i * 0.6) * 0.22, 'site'));
  }

  // Aleppo Maritime Pines flanking (not blocking entrance!) with visible canopies
  const pinePositions: [number, number, number, number, number][] = [
    [-8.6, 0.0, -4.4, 5.2, 11],
    [6.6, 0.0, -3.8, 5.6, 23],
    [7.2, -0.25, 2.2, 4.9, 37],
    [-8.2, -0.2, 2.9, 4.7, 41],
    [4.4, 0.0, -7.8, 6.2, 53],
    [-3.2, 0.1, -8.2, 5.8, 67],
  ];
  for (const [x, y, z, h, seed] of pinePositions) {
    const p = buildMediterraneanPine(kit, h, seed);
    p.position.set(x, y, z);
    layers.siteAndSea.add(p);
  }
  const shrubPositions: [number, number, number, number, number][] = [
    [-4.1, 0.0, 2.9, 0.72, 3],
    [-3.1, 0.0, 3.15, 0.55, 8],
    [3.4, 0.0, 2.8, 0.85, 14],
    [4.4, 0.0, 2.65, 0.62, 19],
    [-3.6, 0.0, -3.9, 0.68, 25],
    [3.0, 0.0, -4.1, 0.74, 31],
    [1.8, 0.0, -4.6, 0.52, 42],
  ];
  for (const [x, y, z, r, seed] of shrubPositions) {
    const sh = buildCoastalShrub(kit, r, seed);
    sh.position.set(x, y, z);
    layers.siteAndSea.add(sh);
  }

  // Subtle exterior wood deck porch outside entrance door
  layers.foundation.add(makeBox(1.4, 0.12, 1.32, oakMat, -3.28, 0.12, -1.25, 'floor'));
  layers.foundation.add(makeBox(0.45, 0.1, 1.1, concreteMat, -4.15, 0.05, -1.25, 'floor'));

  // ─────────────────────── 02 · FOUNDATION PIERS & UNDER-FRAME ───────────────────────
  for (const px of [-2.48, -1.78, 0.0, 1.78]) {
    for (const pz of [-1.72, 0.0, 1.72]) {
      if (px === -2.48 && pz > 0.2) continue;
      layers.foundation.add(makeBox(0.24, 0.22, 0.24, concreteMat, px, 0.03, pz, 'floor'));
    }
  }
  // Structural oak floor joists supporting the prefabricated cell
  for (let z = -1.72; z <= 1.72; z += 0.86) {
    const xLen = z > -0.15 ? 3.82 : 4.62;
    const xCtr = z > -0.15 ? 0 : -0.4;
    layers.foundation.add(makeBox(xLen, 0.12, 0.12, oakMat, xCtr, 0.14, z, 'floor'));
  }

  // Finished Modulor floor slabs (main 3.66 × 3.66 m + entry corridor)
  layers.interiorPlywood.add(makeBox(3.66, 0.04, 3.66, floorMat, 0, FY - 0.02, 0, 'floor'));
  layers.interiorPlywood.add(makeBox(0.84, 0.04, 2.02, floorMat, -2.23, FY - 0.02, -0.82, 'floor'));

  // ─────────────────────── 03 · EXTERIOR BARK-EDGED SHELL & INTERIOR PLYWOOD ───────────────────────
  const outerH = CH + 0.12;
  const addWallSeg = (
    w: number, h: number, d: number, x: number, y: number, z: number,
    outOnly = false,
  ) => {
    const ext = makeBox(w, h, d, barkMat, x, y, z, 'envelope', [2.6, 1.85]);
    layers.exteriorShell.add(ext);
    if (!outOnly) {
      const iw = w > d ? w - 0.02 : 0.03;
      const id = d >= w ? d - 0.02 : 0.03;
      const ox = d >= w ? (x < 0 ? WALL_T * 0.5 : -WALL_T * 0.5) : 0;
      const oz = w > d ? (z < 0 ? WALL_T * 0.5 : -WALL_T * 0.5) : 0;
      layers.interiorPlywood.add(makeBox(iw, h - 0.04, id, plywoodMat, x + ox, y, z + oz, 'envelope', [2.2, 2.26]));
    }
  };

  // NORTH WALL (solid hillside wall, full length from corridor -2.63 to east +1.83)
  addWallSeg(4.74, outerH, WALL_T, -0.4, FY + outerH * 0.5, -HZ - WALL_T * 0.5);
  // Extra upper clerestory gable fill on north sealing up to mono-slope roof underside
  layers.exteriorShell.add(makeBox(4.74, 0.42, WALL_T, barkMat, -0.4, CY + 0.27, -HZ - WALL_T * 0.5, 'envelope', [2.6, 1.85]));
  // Triangular sloped spandrel wedges sealing east, west-main, and west-corridor walls watertight up to the mono-slope rafters
  const roofYAt = (z: number) => (CY + 0.30) - z * Math.sin(0.095);
  const wallTopY = FY + outerH;
  const addGableWedge = (zStart: number, zEnd: number, xPos: number) => {
    const sh = new THREE.Shape();
    sh.moveTo(zStart, wallTopY - 0.03);
    sh.lineTo(zEnd, wallTopY - 0.03);
    sh.lineTo(zEnd, roofYAt(zEnd) + 0.02);
    sh.lineTo(zStart, roofYAt(zStart) + 0.02);
    sh.closePath();
    const gGeo = new THREE.ExtrudeGeometry(sh, { depth: WALL_T, bevelEnabled: false });
    gGeo.rotateY(Math.PI / 2); // maps shape X->-Z, so mirror Z coords carefully via negative scale or map directly
    const pos = gGeo.attributes.position as THREE.BufferAttribute;
    const uv = gGeo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      // shape X was written along -Z by rotateY(pi/2); flip Z sign so zStart/zEnd land accurately
      const zz = -pos.getZ(i);
      pos.setZ(i, zz);
      uv.setXY(i, (zz + HZ) / 2.6, pos.getY(i) / 1.85);
    }
    uv.needsUpdate = true;
    gGeo.computeVertexNormals();
    const wm = new THREE.Mesh(gGeo, barkMat);
    wm.position.set(xPos - WALL_T * 0.5, 0, 0);
    wm.castShadow = true;
    wm.receiveShadow = true;
    wm.userData.corbusierId = 'envelope';
    layers.exteriorShell.add(wm);
  };
  addGableWedge(-HZ - WALL_T, HZ + WALL_T, HX + WALL_T * 0.5);
  addGableWedge(-HZ - WALL_T, 0.18 + WALL_T, CORR_X0 - WALL_T * 0.5);
  addGableWedge(0.18, HZ + WALL_T, -HX - WALL_T * 0.5);
  // Corridor south return top header up to mono-slope roof underside
  const corrRetTop = roofYAt(0.18 + WALL_T * 0.5) + 0.02;
  if (corrRetTop > wallTopY) {
    layers.exteriorShell.add(makeBox(0.94, corrRetTop - wallTopY + 0.04, WALL_T, barkMat, -2.23, (corrRetTop + wallTopY) * 0.5, 0.18 + WALL_T * 0.5, 'envelope', [2.6, 1.85]));
  }

  // EAST WALL (full 3.66 m against L'Étoile de Mer)
  addWallSeg(WALL_T, outerH, 3.66 + WALL_T * 2, HX + WALL_T * 0.5, FY + outerH * 0.5, 0);

  // SOUTH WALL (facing Mediterranean sea) — with exact 0.70 × 0.70 m window opening at x ∈ [-0.55, +0.15], y ∈ [FY+0.92, FY+1.62]
  const wS0 = -0.55, wS1 = 0.15, wY0 = FY + 0.92, wY1 = FY + 1.62;
  addWallSeg(wS0 - (-HX - WALL_T), outerH, WALL_T, (-HX - WALL_T + wS0) * 0.5, FY + outerH * 0.5, HZ + WALL_T * 0.5);
  addWallSeg((HX + WALL_T) - wS1, outerH, WALL_T, (wS1 + HX + WALL_T) * 0.5, FY + outerH * 0.5, HZ + WALL_T * 0.5);
  addWallSeg(wS1 - wS0, wY0 - FY, WALL_T, (wS0 + wS1) * 0.5, (FY + wY0) * 0.5, HZ + WALL_T * 0.5);
  addWallSeg(wS1 - wS0, FY + outerH - wY1, WALL_T, (wS0 + wS1) * 0.5, (wY1 + FY + outerH) * 0.5, HZ + WALL_T * 0.5);

  // WEST WALL (main room segment z ∈ [+0.18, +1.83]) — with exact 0.70 × 0.70 m window opening + 0.14 × 1.80 m vertical vent slot
  const wwZ0 = 0.55, wwZ1 = 1.25;
  addWallSeg(WALL_T, outerH, wwZ0 - 0.18, -HX - WALL_T * 0.5, FY + outerH * 0.5, (0.18 + wwZ0) * 0.5);
  addWallSeg(WALL_T, outerH, (HZ + WALL_T) - wwZ1, -HX - WALL_T * 0.5, FY + outerH * 0.5, (wwZ1 + HZ + WALL_T) * 0.5);
  addWallSeg(WALL_T, wY0 - FY, wwZ1 - wwZ0, -HX - WALL_T * 0.5, (FY + wY0) * 0.5, (wwZ0 + wwZ1) * 0.5);
  addWallSeg(WALL_T, FY + outerH - wY1, wwZ1 - wwZ0, -HX - WALL_T * 0.5, (wY1 + FY + outerH) * 0.5, (wwZ0 + wwZ1) * 0.5);

  // Corridor south return closing the L-entry nook (z = +0.18, x ∈ [-2.63, -1.83])
  addWallSeg(0.94, outerH, WALL_T, -2.23, FY + outerH * 0.5, 0.18 + WALL_T * 0.5);
  // Corridor outer west wall (x = -2.63) with entry door opening z ∈ [-1.62, -0.92], height 2.06 m
  addWallSeg(WALL_T, outerH, (-1.62) - (-HZ - WALL_T), CORR_X0 - WALL_T * 0.5, FY + outerH * 0.5, (-HZ - WALL_T - 1.62) * 0.5);
  addWallSeg(WALL_T, outerH, (0.18 + WALL_T) - (-0.92), CORR_X0 - WALL_T * 0.5, FY + outerH * 0.5, (-0.92 + 0.18 + WALL_T) * 0.5);
  addWallSeg(WALL_T, outerH - 2.06, 0.70, CORR_X0 - WALL_T * 0.5, FY + 2.06 + (outerH - 2.06) * 0.5, -1.27);

  // Corner vertical oak trim battens covering exterior log butt ends
  for (const [cx, cz] of [
    [HX + WALL_T, HZ + WALL_T],
    [HX + WALL_T, -HZ - WALL_T],
    [-HX - WALL_T, HZ + WALL_T],
    [CORR_X0 - WALL_T, -HZ - WALL_T],
    [CORR_X0 - WALL_T, 0.18 + WALL_T],
  ]) {
    layers.exteriorShell.add(makeBox(0.11, outerH + 0.08, 0.11, oakMat, cx, FY + outerH * 0.5, cz, 'envelope'));
  }

  // Iconic **polychrome ceiling grid** at exact Modulor height 2.26 m
  const ceilingPanels: [number, number, number, number, number][] = [
    [-0.92, -0.92, 1.82, 1.82, CORBUSIER_POLY.ivory],
    [0.92, -0.92, 1.82, 1.82, CORBUSIER_POLY.ochreYellow],
    [-0.92, 0.92, 1.82, 1.82, CORBUSIER_POLY.vermilionRed],
    [0.92, 0.92, 1.82, 1.82, CORBUSIER_POLY.sageGreen],
  ];
  for (const [cx, cz, cw, cd, col] of ceilingPanels) {
    layers.interiorPlywood.add(makeBox(cw, 0.045, cd, polyMat(col), cx, CY + 0.02, cz, 'ceiling'));
  }
  // White ceiling panel over entry corridor + dark oak Modulor cross-battens
  layers.interiorPlywood.add(makeBox(0.84, 0.045, 2.02, polyMat(CORBUSIER_POLY.ivory), -2.23, CY + 0.02, -0.82, 'ceiling'));
  layers.interiorPlywood.add(makeBox(3.66, 0.055, 0.055, oakMat, 0, CY - 0.01, 0, 'ceiling'));
  layers.interiorPlywood.add(makeBox(0.055, 0.055, 3.66, oakMat, 0, CY - 0.01, 0, 'ceiling'));

  // Low timber baseboard plinths
  layers.interiorPlywood.add(
    makeBox(3.64, 0.09, 0.025, oakMat, 0, FY + 0.045, -HZ + 0.02, 'floor'),
    makeBox(0.025, 0.09, 3.64, oakMat, HX - 0.02, FY + 0.045, 0, 'floor'),
  );

  // ─────────────────────── 04 · JOINERY, WINDOWS & OPERABLE SHUTTERS ───────────────────────
  // South Window (70 × 70 cm) jambs + clear glass + hinged mirrored polychrome shutter
  const addWindowFrame = (x: number, y: number, z: number, rotateY: number, metaId: string) => {
    const fg = new THREE.Group();
    fg.position.set(x, y, z);
    fg.rotation.y = rotateY;
    fg.add(
      makeBox(0.76, 0.05, 0.18, oakMat, 0, -0.35, 0, metaId),
      makeBox(0.76, 0.05, 0.18, oakMat, 0, 0.35, 0, metaId),
      makeBox(0.05, 0.72, 0.18, oakMat, -0.35, 0, 0, metaId),
      makeBox(0.05, 0.72, 0.18, oakMat, 0.35, 0, 0, metaId),
      makeBox(0.68, 0.68, 0.014, glassMat, 0, 0, 0, metaId),
    );
    layers.joineryOpenings.add(fg);
  };
  addWindowFrame((wS0 + wS1) * 0.5, (wY0 + wY1) * 0.5, HZ + WALL_T * 0.5, 0, 'windowSouth');
  addWindowFrame(-HX - WALL_T * 0.5, (wY0 + wY1) * 0.5, (wwZ0 + wwZ1) * 0.5, Math.PI / 2, 'windowWest');

  // Operable South Shutter (swings INWARD against the room wall, mirrored face reflecting sea light!)
  const southShutterPivot = new THREE.Group();
  southShutterPivot.position.set(wS0 + 0.03, (wY0 + wY1) * 0.5, HZ - 0.02);
  southShutterPivot.add(
    makeBox(0.68, 0.68, 0.035, polyMat(CORBUSIER_POLY.ultramarine), 0.34, 0, 0, 'windowSouth'),
    makeBox(0.56, 0.56, 0.01, mirrorMat, 0.34, 0, -0.022, 'windowSouth'),
    makeBox(0.025, 0.11, 0.04, darkMetalMat, 0.62, 0, -0.03, 'windowSouth'),
  );
  layers.joineryOpenings.add(southShutterPivot);
  operables.push({
    id: 'shutter-south',
    label: 'Postigo Espejado Sur',
    open: true,
    apply: (t) => { southShutterPivot.rotation.y = THREE.MathUtils.lerp(0.0, Math.PI * 0.72, t); },
  });
  southShutterPivot.rotation.y = Math.PI * 0.72;

  // Operable West Shutter (vermilion lacquered ventilation leaf)
  const westShutterPivot = new THREE.Group();
  westShutterPivot.position.set(-HX + 0.02, (wY0 + wY1) * 0.5, wwZ0 + 0.03);
  westShutterPivot.add(
    makeBox(0.035, 0.68, 0.68, polyMat(CORBUSIER_POLY.vermilionRed), 0, 0, 0.34, 'windowWest'),
    makeBox(0.04, 0.11, 0.025, darkMetalMat, 0.03, 0, 0.62, 'windowWest'),
  );
  layers.joineryOpenings.add(westShutterPivot);
  operables.push({
    id: 'shutter-west',
    label: 'Postigo Rojo Oeste',
    open: true,
    apply: (t) => { westShutterPivot.rotation.y = THREE.MathUtils.lerp(0.0, Math.PI * 0.65, t); },
  });
  westShutterPivot.rotation.y = Math.PI * 0.65;

  // Operable Entry Door (solid pine with forged iron pull handle)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(CORR_X0 - 0.01, FY, -1.62);
  doorPivot.add(
    makeBox(0.055, 2.04, 0.68, oakMat, 0, 1.02, 0.34, 'entryDoor'),
    makeBox(0.09, 0.14, 0.025, darkMetalMat, -0.055, 1.02, 0.59, 'entryDoor'),
    makeBox(0.09, 0.14, 0.025, darkMetalMat, 0.055, 1.02, 0.59, 'entryDoor'),
  );
  layers.joineryOpenings.add(doorPivot);
  operables.push({
    id: 'entry-door',
    label: 'Puerta Principal',
    open: true,
    apply: (t) => { doorPivot.rotation.y = THREE.MathUtils.lerp(0, -Math.PI * 0.52, t); },
  });
  doorPivot.rotation.y = -Math.PI * 0.52;

  // Entry door frame jambs
  layers.joineryOpenings.add(
    makeBox(0.18, 2.08, 0.045, oakMat, CORR_X0 - WALL_T * 0.5, FY + 1.04, -1.62, 'entryDoor'),
    makeBox(0.18, 2.08, 0.045, oakMat, CORR_X0 - WALL_T * 0.5, FY + 1.04, -0.92, 'entryDoor'),
    makeBox(0.18, 0.055, 0.76, oakMat, CORR_X0 - WALL_T * 0.5, FY + 2.06, -1.27, 'entryDoor'),
  );

  // ─────────────────────── 05 · MONO-SLOPE ROOF & EXPOSED RAFTERS ───────────────────────
  const roofPivot = new THREE.Group();
  roofPivot.position.set(-0.4, CY + 0.3, 0);
  const roofSlope = 0.095; // gently slopes south (+Z lower)
  roofPivot.rotation.x = roofSlope;
  // Corrugated Eternit/zinc roof sheet with generous Mediterranean overhang
  roofPivot.add(makeBox(5.68, 0.075, 4.78, roofMat, 0, 0.12, 0, 'roof'));
  // Standing seam ribs across roof length for crisp specular sun highlights
  for (let rx = -2.7; rx <= 2.71; rx += 0.45) {
    roofPivot.add(makeBox(0.032, 0.055, 4.78, darkMetalMat, rx, 0.175, 0, 'roof'));
  }
  // Exposed timber rafters (*chevrons*) visible beneath the eaves
  for (let rx = -2.55; rx <= 2.56; rx += 0.64) {
    roofPivot.add(makeBox(0.08, 0.15, 4.66, oakMat, rx, 0.02, 0, 'roof'));
  }
  // Bargeboards & south rainwater gutter + downspout
  roofPivot.add(
    makeBox(5.72, 0.14, 0.045, oakMat, 0, 0.08, 2.38, 'roof'),
    makeBox(5.72, 0.14, 0.045, oakMat, 0, 0.08, -2.38, 'roof'),
    makeBox(0.045, 0.14, 4.78, oakMat, -2.84, 0.08, 0, 'roof'),
    makeBox(0.045, 0.14, 4.78, oakMat, 2.84, 0.08, 0, 'roof'),
    makeBox(5.74, 0.07, 0.09, darkMetalMat, 0, 0.02, 2.43, 'roof'),
  );
  layers.roofStructure.add(roofPivot);
  // Vertical zinc downspout anchored tightly against SE cabin corner + splash stone
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.52, 10), darkMetalMat);
  pipe.position.set(1.98, 1.32, 1.98);
  pipe.castShadow = true;
  pipe.userData.corbusierId = 'roof';
  layers.roofStructure.add(
    pipe,
    makeBox(0.24, 0.06, 0.24, concreteMat, 1.98, 0.03, 1.98, 'roof'),
    makeBox(0.05, 0.04, 0.42, darkMetalMat, 1.98, 2.53, 2.2, 'roof'),
  );

  // ─────────────────────── 06 · BUILT-IN MODULOR FURNITURE ───────────────────────
  // Bed 1 (along East wall, Le Corbusier's bunk)
  const buildBed = (bx: number, bz: number, rotY: number) => {
    const bg = new THREE.Group();
    bg.position.set(bx, FY, bz);
    bg.rotation.y = rotY;
    // Storage drawer plinth base
    bg.add(
      makeBox(1.88, 0.36, 0.74, oakMat, 0, 0.18, 0, 'beds'),
      makeBox(0.04, 0.24, 0.72, polyMat(CORBUSIER_POLY.charcoal), -0.94, 0.16, 0, 'beds'),
      makeBox(1.84, 0.14, 0.71, linenMat, 0, 0.42, 0, 'beds'),
    );
    // Cylindrical bolster pillow
    const bolster = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.66, 14), linenAccentMat);
    bolster.rotation.x = Math.PI / 2;
    bolster.position.set(0.76, 0.54, 0);
    bolster.castShadow = true;
    bolster.userData.corbusierId = 'beds';
    bg.add(bolster);
    layers.builtInFurniture.add(bg);
  };
  buildBed(1.42, -0.78, Math.PI / 2); // east wall N-S
  buildBed(0.84, 1.42, 0);            // south wall E-W (Yvonne's bunk)

  // Fold-down drafting & dining table on West wall (operable!)
  const tablePivot = new THREE.Group();
  tablePivot.position.set(-HX + 0.04, FY + 0.7, 0.9);
  tablePivot.add(
    makeBox(0.68, 0.036, 1.13, oakMat, 0.34, 0, 0, 'table'),
    makeBox(0.04, 0.66, 0.04, darkMetalMat, 0.6, -0.34, -0.45, 'table'),
    makeBox(0.04, 0.66, 0.04, darkMetalMat, 0.6, -0.34, 0.45, 'table'),
  );
  layers.builtInFurniture.add(tablePivot);
  operables.push({
    id: 'fold-table',
    label: 'Mesa Abatible Modulor',
    open: true,
    apply: (t) => { tablePivot.rotation.z = THREE.MathUtils.lerp(-Math.PI * 0.48, 0, t); },
  });

  // Iconic LC14 Tabouret-Caisson box stools (43 × 43 × 43 cm & 33 × 33 × 43 cm)
  const addStool = (x: number, z: number, sz: number, col = 0xc99f6d) => {
    const sg = new THREE.Group();
    sg.position.set(x, FY, z);
    const m = polyMat(col);
    sg.add(
      makeBox(sz, 0.43, sz, oakMat, 0, 0.215, 0, 'stools'),
      makeBox(sz * 0.32, 0.06, 0.025, m, 0, 0.32, sz * 0.505, 'stools'),
      makeBox(sz * 0.32, 0.06, 0.025, m, 0, 0.32, -sz * 0.505, 'stools'),
    );
    layers.builtInFurniture.add(sg);
  };
  addStool(-0.78, 0.72, 0.43, 0x5f4224);
  addStool(-0.56, 1.38, 0.33, 0x5f4224);
  addStool(-0.1, -0.18, 0.43, 0x5f4224);

  // Built-in wall storage boxes & colorful niche shelves on North wall
  layers.builtInFurniture.add(
    makeBox(1.52, 0.42, 0.34, oakMat, 0.0, FY + 1.84, -HZ + 0.19, 'beds'),
    makeBox(0.5, 0.38, 0.02, polyMat(CORBUSIER_POLY.ultramarine), -0.5, FY + 1.84, -HZ + 0.365, 'beds'),
    makeBox(0.5, 0.38, 0.02, polyMat(CORBUSIER_POLY.ivory), 0.0, FY + 1.84, -HZ + 0.365, 'beds'),
    makeBox(0.5, 0.38, 0.02, polyMat(CORBUSIER_POLY.vermilionRed), 0.5, FY + 1.84, -HZ + 0.365, 'beds'),
    // Low desk shelf / wardrobe beside entry corridor
    makeBox(0.52, 1.72, 0.62, plywoodMat, -1.52, FY + 0.86, -1.48, 'beds'),
  );

  // Corridor framed Le Corbusier polychrome mural (exact accent facing entry!)
  const muralMat = track(new THREE.MeshStandardMaterial({
    map: kit.muralPolychrome,
    roughness: 0.72,
  }));
  const mural = makeBox(0.025, 1.68, 0.84, muralMat, -1.86, FY + 1.18, -0.45, 'washbasin');
  layers.builtInFurniture.add(mural);

  // Corner cylindrical white enameled washbasin + curved gooseneck chrome faucet & framed mirror
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.17, 0.16, 20), enamelMat);
  basin.position.set(-1.55, FY + 0.84, -0.55);
  basin.castShadow = true;
  basin.userData.corbusierId = 'washbasin';
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.8, 12), chromeMat);
  ped.position.set(-1.55, FY + 0.4, -0.55);
  const spoutCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.74, FY + 0.9, -0.55),
    new THREE.Vector3(-1.72, FY + 1.04, -0.55),
    new THREE.Vector3(-1.61, FY + 1.05, -0.55),
    new THREE.Vector3(-1.59, FY + 0.98, -0.55),
  ]);
  const faucet = new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 10, 0.011, 8, false), chromeMat);
  const mirFrame = makeBox(0.026, 0.58, 0.42, oakMat, -1.8, FY + 1.38, -0.55, 'washbasin');
  const mir = makeBox(0.03, 0.5, 0.34, mirrorMat, -1.795, FY + 1.38, -0.55, 'washbasin');
  layers.builtInFurniture.add(basin, ped, faucet, mirFrame, mir);

  // ─────────────────────── 07 · SANITARY NOOK (BEHIND PARTITION) ───────────────────────
  layers.sanitaryNook.add(
    makeBox(0.045, 1.68, 0.94, plywoodMat, -1.06, FY + 0.84, -1.32, 'sanitary'),
    makeBox(0.38, 0.42, 0.54, enamelMat, -0.52, FY + 0.21, -1.48, 'sanitary'),
    makeBox(0.4, 0.05, 0.44, oakMat, -0.52, FY + 0.43, -1.46, 'sanitary'),
    makeBox(0.32, 0.34, 0.18, enamelMat, -0.52, FY + 1.24, -1.72, 'sanitary'),
  );

  // ─────────────────────── 08 · INTERIOR ENAMEL PENDANT & WARM LIGHTING ───────────────────────
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.42, 8), darkMetalMat);
  cord.position.set(-0.22, CY - 0.21, 0.25);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.12, 18, 1, true), polyMat(CORBUSIER_POLY.ochreYellow));
  shade.position.set(-0.22, CY - 0.42, 0.25);
  const bulbMat = track(new THREE.MeshStandardMaterial({ color: 0xffe4b2, emissive: 0xffc878, emissiveIntensity: 1.4 }));
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), bulbMat);
  bulb.position.set(-0.22, CY - 0.44, 0.25);
  layers.lightingFixtures.add(cord, shade, bulb);

  const mainLight = new THREE.PointLight(0xffdfb0, 1.4, 8.5, 1.6);
  mainLight.position.set(-0.22, CY - 0.56, 0.25);
  layers.lightingFixtures.add(mainLight);
  interiorLights.push(mainLight);

  const corridorLight = new THREE.PointLight(0xffd29b, 0.7, 5.0, 1.7);
  corridorLight.position.set(-2.22, CY - 0.38, -0.82);
  layers.lightingFixtures.add(corridorLight);
  interiorLights.push(corridorLight);

  // ─────────────────────── 09 · GOLDEN 3D MODULOR CAD PROPORTION GRID ───────────────────────
  const goldLineMat = track(new THREE.LineBasicMaterial({ color: 0xf2cf7e, transparent: true, opacity: 0.85 }));
  const addLine = (a: [number, number, number], b: [number, number, number]) => {
    const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...a), new THREE.Vector3(...b)]);
    disposables.push(geo);
    const l = new THREE.Line(geo, goldLineMat);
    l.userData.corbusierId = 'modulor';
    layers.modulorGrid.add(l);
  };
  // Exact 3.66 × 3.66 × 2.26 m wireframe cage + 1.83 m mid-axis + 1.13 m navel height
  const gPts = [-HX, 0, HX];
  for (const x of gPts) {
    addLine([x, FY, -HZ], [x, FY, HZ]);
    addLine([x, CY, -HZ], [x, CY, HZ]);
    addLine([x, FY, -HZ], [x, CY, -HZ]);
    addLine([x, FY, HZ], [x, CY, HZ]);
  }
  for (const z of gPts) {
    addLine([-HX, FY, z], [HX, FY, z]);
    addLine([-HX, CY, z], [HX, CY, z]);
    addLine([-HX, FY + 1.13, z], [HX, FY + 1.13, z]);
    addLine([-HX, FY + 1.83, z], [HX, FY + 1.83, z]);
  }
  // Golden-section diagonal regulators across south facade
  addLine([-HX, FY, HZ + 0.22], [HX, CY, HZ + 0.22]);
  addLine([HX, FY, HZ + 0.22], [-HX, CY, HZ + 0.22]);

  // Tag groups & shadows
  tag(layers.exteriorShell, 'envelope');
  tag(layers.foundation, 'floor');

  // Sea wave base vertex cache for live Mediterranean shimmer
  const baseSeaY = Float32Array.from(
    { length: (seaGeo.attributes.position as THREE.BufferAttribute).count },
    (_, i) => (seaGeo.attributes.position as THREE.BufferAttribute).getY(i),
  );

  const updateAnimated = (elapsed: number) => {
    const attr = seaGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < attr.count; i++) {
      const x = attr.getX(i);
      const z = attr.getZ(i);
      attr.setY(i, baseSeaY[i] + Math.sin(x * 0.14 + elapsed * 1.1) * 0.14 + Math.cos(z * 0.18 + elapsed * 0.85) * 0.11);
    }
    attr.needsUpdate = true;
    seaGeo.computeVertexNormals();
  };

  const dispose = () => {
    root.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        (o as THREE.Mesh).geometry?.dispose();
      }
    });
    for (const d of disposables) d.dispose();
  };

  return {
    root,
    layers,
    operables,
    interiorLights,
    seaMesh,
    groundMesh,
    updateAnimated,
    dispose,
  };
}
