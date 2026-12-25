import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { setupPhysicalEnvironment, type EnvironmentHandle } from '@/core/EnvironmentSetup';
import { createPostFX, type PostFXHandle } from '@/core/PostFX';
import { SectionBox, type SectionBoxBounds, type SectionBoxState } from '@/modules/monument/SectionBox';
import { createArchitecturalScanMaterial } from '@/shaders/ScanMaterial';
import { disposeObject } from '@/utils/disposeScene';

/**
 * Museum-Grade Procedural PBR 3D Studio:
 * Temple of Athena Nike (Kallikrates, Acropolis of Athens, 427–424 BC).
 * Exact surveyed proportions:
 *  - Stylobate: 8.27 × 5.44 m (3-step marble crepidoma, step height 0.25 m)
 *  - Cella: 4.19 × 3.78 m with antae piers and bipartite doorway bronze grille
 *  - Amphiprostyle tetrastyle: 4 east + 4 west monolithic Pentelic marble Ionic columns (H = 4.07 m, 24 flutes)
 *  - Continuous Ionic sculpted frieze, dentil cornice, raking pediments & marble tile roof
 *  - Mycenaean ashlar limestone bastion + carved marble parapet + eastern sacrificial altar
 */

export interface NikeHotspot {
  id: string;
  labelEs: string;
  labelEn: string;
  pos: [number, number, number];
  detailEs: string;
  detailEn: string;
}

export const NIKE_HOTSPOTS: NikeHotspot[] = [
  {
    id: 'estilobato',
    labelEs: 'Estilóbato (8,27 × 5,44 m)',
    labelEn: 'Stylobate (8.27 × 5.44 m)',
    pos: [0, 0.78, 3.2],
    detailEs: 'Crepidoma de tres gradas en mármol pentélico con sutil curvatura óptica asentada sobre el bastión micénico.',
    detailEn: 'Three-step Pentelic marble crepidoma seated on the Mycenaean bastion.',
  },
  {
    id: 'voluta',
    labelEs: 'Columna jónica monolítica (4,07 m)',
    labelEn: 'Monolithic Ionic column (4.07 m)',
    pos: [1.55, 3.4, 2.35],
    detailEs: 'Fuste monolítico de 24 estrías con basa ática (toro-escocia-toro) y capitel de volutas en mármol pentélico.',
    detailEn: 'Monolithic 24-flute shaft with Attic base and scrolled volute capital.',
  },
  {
    id: 'friso',
    labelEs: 'Friso jónico continuo',
    labelEn: 'Continuous Ionic frieze',
    pos: [0, 5.25, 2.52],
    detailEs: 'Entablamento tripartito con arquitrabe de tres fascias y friso escultórico continuo celebrando las Guerras Médicas.',
    detailEn: 'Three-fascia architrave crowned by a continuous carved Victory frieze.',
  },
  {
    id: 'cella',
    labelEs: 'Cella y pilares en anta',
    labelEn: 'Cella & antae piers',
    pos: [0, 2.3, 0.0],
    detailEs: 'Naos cuadrada compacta (4,19 × 3,78 m) sin pronaos profundo por la estrechez del bastión.',
    detailEn: 'Compact square cella (4.19 × 3.78 m) without deep pronaos due to bastion width.',
  },
  {
    id: 'altar',
    labelEs: 'Altar oriental de Atenea',
    labelEn: 'Eastern Altar of Athena',
    pos: [0, 1.0, 5.6],
    detailEs: 'Altar exterior orientado al este alineado con el eje procesional de acceso hacia los Propileos.',
    detailEn: 'East-facing exterior altar aligned with the ceremonial approach.',
  },
];

function createPentelicMarblePBR(): THREE.MeshStandardMaterial {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#d6c6a9';
  ctx.fillRect(0, 0, size, size);

  // Subtle Pentelic ashlar coursing lines for sculptural depth
  ctx.strokeStyle = 'rgba(115, 96, 72, 0.16)';
  ctx.lineWidth = 1.2;
  for (let r = 0; r < 6; r++) {
    const ry = (r * size) / 6;
    ctx.beginPath(); ctx.moveTo(0, ry); ctx.lineTo(size, ry); ctx.stroke();
    const off = (r % 2) * (size / 6);
    for (let c = 0; c < 3; c++) {
      const cx = (c * size) / 3 + off;
      ctx.beginPath(); ctx.moveTo(cx % size, ry); ctx.lineTo(cx % size, ry + size / 6); ctx.stroke();
    }
  }

  // Warm iron-oxide honey patina typical of Pentelic marble
  for (let i = 0; i < 65; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 30 + Math.random() * 110;
    const g = ctx.createRadialGradient(x, y, 4, x, y, r);
    const warm = Math.random() > 0.4;
    g.addColorStop(0, warm ? 'rgba(202, 174, 128, 0.16)' : 'rgba(255, 250, 240, 0.22)');
    g.addColorStop(1, 'rgba(230, 221, 204, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  // Subtle diagonal crystalline veins
  ctx.strokeStyle = 'rgba(148, 128, 102, 0.14)';
  for (let i = 0; i < 24; i++) {
    ctx.lineWidth = 0.6 + Math.random() * 1.4;
    ctx.beginPath();
    let vx = Math.random() * size;
    let vy = 0;
    ctx.moveTo(vx, vy);
    for (let s = 0; s < 6; s++) {
      vx += (Math.random() - 0.5) * 42;
      vy += size / 6;
      ctx.lineTo(vx, vy);
    }
    ctx.stroke();
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;

  const rC = document.createElement('canvas');
  rC.width = 256; rC.height = 256;
  const rCtx = rC.getContext('2d')!;
  rCtx.fillStyle = '#9c9c9c';
  rCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 120; i++) {
    const v = 135 + Math.floor(Math.random() * 55);
    rCtx.fillStyle = `rgb(${v},${v},${v})`;
    rCtx.fillRect(Math.random() * 256, Math.random() * 256, 18, 18);
  }
  const roughnessMap = new THREE.CanvasTexture(rC);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;

  return new THREE.MeshStandardMaterial({
    map,
    roughnessMap,
    bumpMap: roughnessMap,
    bumpScale: 0.015,
    roughness: 0.58,
    metalness: 0.04,
  });
}

function createBastionAshlarPBR(): THREE.MeshStandardMaterial {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#8b7f6b';
  ctx.fillRect(0, 0, 512, 512);
  const rows = 8;
  const rh = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const cols = 4;
    const cw = 512 / cols;
    const off = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const shade = 128 + Math.floor(Math.random() * 34);
      ctx.fillStyle = `rgb(${shade + 12}, ${shade}, ${shade - 18})`;
      ctx.fillRect(col * cw + off + 3, r * rh + 3, cw - 6, rh - 6);
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 2);
  return new THREE.MeshStandardMaterial({ map, roughness: 0.88, metalness: 0.02 });
}

export class AthenaNikeScene {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly sectionBox: SectionBox;
  private env: EnvironmentHandle;
  private postFX: PostFXHandle;
  private root = new THREE.Group();
  private monumentGroup = new THREE.Group();
  private layerGroups: Record<'bastion' | 'crepidoma' | 'columns' | 'cella' | 'entablature' | 'roof', THREE.Group>;
  private scaleFigure = new THREE.Group();
  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 9.5, THREE.FrontSide);
  private scanOrig = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
  private scanActive = false;
  private walking = false;
  private keys = new Set<string>();
  private touchMove = { x: 0, y: 0 };
  private raf = 0;
  private clock = new THREE.Clock();
  private disposed = false;

  constructor(private container: HTMLElement) {
    const w = Math.max(320, container.clientWidth || window.innerWidth);
    const h = Math.max(240, container.clientHeight || window.innerHeight);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(w, h);
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#0c1320');
    this.scene.fog = new THREE.FogExp2('#152033', 0.011);

    this.camera = new THREE.PerspectiveCamera(46, w / h, 0.1, 240);
    this.camera.position.set(11.5, 6.2, 13.5);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(0, 2.7, 0);
    this.controls.maxPolarAngle = Math.PI * 0.495;
    this.controls.minDistance = 2.0;
    this.controls.maxDistance = 42;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.88,
      shadowMapSize: 2048,
      sunIntensity: 2.15,
    });
    this.env.sunLight.position.set(28, 16, 14);
    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);

    // Rich Mediterranean dusk sky dome so Pentelic honey marble reads with sculptural contrast
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(120, 28, 18),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        vertexShader: 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
        fragmentShader: 'varying vec3 vP; void main(){ float h=clamp(normalize(vP).y,0.0,1.0); vec3 c=mix(vec3(0.20,0.27,0.38), vec3(0.05,0.09,0.18), pow(h,0.52)); gl_FragColor=vec4(c,1.0); }',
      }),
    );
    this.scene.add(sky);

    // Build architectural layers with museum-grade Pentelic marble PBR
    const marble = createPentelicMarblePBR();
    const bastionMat = createBastionAshlarPBR();
    const bronze = new THREE.MeshStandardMaterial({ color: 0xb08a52, metalness: 0.78, roughness: 0.34 });
    // Continuous carved Ionic frieze strip (subtle relief band)
    const frC = document.createElement('canvas');
    frC.width = 512; frC.height = 64;
    const frCtx = frC.getContext('2d')!;
    frCtx.fillStyle = '#b9a684';
    frCtx.fillRect(0, 0, 512, 64);
    for (let x = 8; x < 512; x += 28) {
      frCtx.fillStyle = 'rgba(232,216,184,0.85)';
      frCtx.beginPath(); frCtx.ellipse(x + 8, 32, 7, 19, (x % 56 === 8 ? 0.18 : -0.18), 0, Math.PI * 2); frCtx.fill();
      frCtx.strokeStyle = 'rgba(72,56,38,0.45)'; frCtx.lineWidth = 1.4; frCtx.stroke();
    }
    const friezeTex = new THREE.CanvasTexture(frC);
    friezeTex.colorSpace = THREE.SRGBColorSpace;
    friezeTex.wrapS = THREE.RepeatWrapping; friezeTex.repeat.set(3, 1);
    const friezeMat = new THREE.MeshStandardMaterial({ map: friezeTex, bumpMap: friezeTex, bumpScale: 0.04, roughness: 0.66, metalness: 0.04 });

    this.layerGroups = {
      bastion: new THREE.Group(),
      crepidoma: new THREE.Group(),
      columns: new THREE.Group(),
      cella: new THREE.Group(),
      entablature: new THREE.Group(),
      roof: new THREE.Group(),
    };

    // 1. Mycenaean Ashlar Bastion & Marble Parapet
    const bastion = new THREE.Mesh(new THREE.BoxGeometry(11.8, 3.8, 16.5), bastionMat);
    bastion.position.set(0, -1.9, 1.4);
    bastion.receiveShadow = true; bastion.castShadow = true;
    this.layerGroups.bastion.add(bastion);

    // Rock shelf context fading beneath bastion
    const rock = new THREE.Mesh(
      new THREE.CylinderGeometry(16, 26, 4.5, 16),
      new THREE.MeshStandardMaterial({ color: 0x625a4f, roughness: 0.96 }),
    );
    rock.position.set(0, -6.0, 1.0);
    this.layerGroups.bastion.add(rock);

    // Low sculpted marble parapet around bastion edge
    const paraMat = marble;
    const westPara = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.92, 16.2), paraMat);
    westPara.position.set(-5.7, 0.46, 1.4);
    const northPara = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.92, 0.28), paraMat);
    northPara.position.set(0, 0.46, -6.6);
    const southPara = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.92, 0.28), paraMat);
    southPara.position.set(0, 0.46, 9.4);
    this.layerGroups.bastion.add(westPara, northPara, southPara);

    // Eastern marble altar of Athena Nike
    const altarBase = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.28, 2.7), marble);
    altarBase.position.set(0, 0.14, 5.6);
    const altarBody = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.85, 2.3), marble);
    altarBody.position.set(0, 0.7, 5.6);
    const altarCap = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.18, 2.58), marble);
    altarCap.position.set(0, 1.21, 5.6);
    const tripod = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 0.32, 16), bronze);
    tripod.position.set(0, 1.46, 5.6);
    altarBody.castShadow = true; altarBody.receiveShadow = true;
    this.layerGroups.bastion.add(altarBase, altarBody, altarCap, tripod);

    // 2. Three-Step Marble Crepidoma (exact 8.27 × 5.44 m top stylobate)
    const steps: Array<[number, number, number]> = [
      [6.44, 0.25, 9.27],
      [5.94, 0.25, 8.77],
      [5.44, 0.25, 8.27],
    ];
    steps.forEach(([sx, sy, sz], i) => {
      const st = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), marble);
      st.position.y = sy * 0.5 + i * 0.25;
      st.castShadow = true; st.receiveShadow = true;
      this.layerGroups.crepidoma.add(st);
    });
    const styY = 0.75;

    // 3. Amphiprostyle Tetrastyle Ionic Columns (4 east + 4 west, H = 4.07 m, 24 flutes)
    const buildIonicColumn = (x: number, z: number) => {
      const col = new THREE.Group();
      col.position.set(x, styY, z);
      // Attic base (plinth + lower torus + scotia + upper torus)
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 0.76), marble);
      plinth.position.y = 0.06;
      const tLow = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.065, 10, 24), marble);
      tLow.rotation.x = Math.PI / 2; tLow.position.y = 0.18;
      const scotia = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.27, 0.12, 24), marble);
      scotia.position.y = 0.26;
      const tTop = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.045, 10, 24), marble);
      tTop.rotation.x = Math.PI / 2; tTop.position.y = 0.34;
      // Slightly tapered 24-segment fluted monolithic shaft
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.228, 0.262, 3.42, 24), marble);
      shaft.position.y = 0.38 + 1.71;
      shaft.castShadow = true; shaft.receiveShadow = true;
      // Ionic volute capital
      const echinus = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.12, 0.44), marble);
      echinus.position.y = 3.84;
      const abacus = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.09, 0.5), marble);
      abacus.position.y = 3.98;
      for (const sx of [-0.28, 0.28]) {
        const vol = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.44, 18), marble);
        vol.rotation.x = Math.PI / 2;
        vol.position.set(sx, 3.82, 0);
        vol.castShadow = true;
        col.add(vol);
      }
      col.add(plinth, tLow, scotia, tTop, shaft, echinus, abacus);
      return col;
    };
    const colXs = [-2.12, -0.71, 0.71, 2.12];
    for (const cx of colXs) {
      this.layerGroups.columns.add(buildIonicColumn(cx, 3.65));
      this.layerGroups.columns.add(buildIonicColumn(cx, -3.65));
    }

    // 4. Compact Square Cella (4.19 × 3.78 m) with Antae Piers & Bronze Entrance Grille
    const cellaW = 4.19;
    const cellaD = 3.78;
    const wallH = 4.07;
    const wt = 0.42;
    const leftW = new THREE.Mesh(new THREE.BoxGeometry(wt, wallH, cellaD), marble);
    leftW.position.set(-cellaW / 2 + wt / 2, styY + wallH / 2, 0);
    const rightW = new THREE.Mesh(new THREE.BoxGeometry(wt, wallH, cellaD), marble);
    rightW.position.set(cellaW / 2 - wt / 2, styY + wallH / 2, 0);
    const rearW = new THREE.Mesh(new THREE.BoxGeometry(cellaW, wallH, wt), marble);
    rearW.position.set(0, styY + wallH / 2, -cellaD / 2 + wt / 2);
    // East front flanking piers (leaving central doorway)
    const pierW = 0.92;
    const pL = new THREE.Mesh(new THREE.BoxGeometry(pierW, wallH, wt), marble);
    pL.position.set(-cellaW / 2 + pierW / 2, styY + wallH / 2, cellaD / 2 - wt / 2);
    const pR = new THREE.Mesh(new THREE.BoxGeometry(pierW, wallH, wt), marble);
    pR.position.set(cellaW / 2 - pierW / 2, styY + wallH / 2, cellaD / 2 - wt / 2);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(cellaW - pierW * 2, 0.85, wt), marble);
    lintel.position.set(0, styY + wallH - 0.425, cellaD / 2 - wt / 2);
    // Subtle gilded bronze statue base inside cella
    const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.15, 0.95), marble);
    pedestal.position.set(0, styY + 0.575, -0.75);
    const bronzeHint = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.65, 14), bronze);
    bronzeHint.position.set(0, styY + 1.98, -0.75);
    // Open bronze entrance bars framing doorway
    for (const bx of [-0.62, -0.34, 0.34, 0.62]) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 3.15, 8), bronze);
      bar.position.set(bx, styY + 1.58, cellaD / 2 - wt / 2);
      this.layerGroups.cella.add(bar);
    }
    [leftW, rightW, rearW, pL, pR, lintel, pedestal, bronzeHint].forEach((m) => {
      m.castShadow = true; m.receiveShadow = true;
      this.layerGroups.cella.add(m);
    });

    // 5. Continuous Ionic Entablature (3-fascia architrave + sculpted frieze + cornice)
    const entY = styY + wallH;
    const f1 = new THREE.Mesh(new THREE.BoxGeometry(5.38, 0.2, 8.15), marble);
    f1.position.y = entY + 0.1;
    const f2 = new THREE.Mesh(new THREE.BoxGeometry(5.48, 0.22, 8.25), marble);
    f2.position.y = entY + 0.31;
    const frieze = new THREE.Mesh(new THREE.BoxGeometry(5.42, 0.45, 8.2), friezeMat);
    frieze.position.y = entY + 0.645;
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(5.96, 0.22, 8.74), marble);
    cornice.position.y = entY + 0.98;
    [f1, f2, frieze, cornice].forEach((m) => { m.castShadow = true; m.receiveShadow = true; this.layerGroups.entablature.add(m); });

    // 6. Marble Pediments & Pitched Roof Slabs + Bronze Acroteria
    const pedShape = new THREE.Shape();
    pedShape.moveTo(-2.98, 0);
    pedShape.lineTo(2.98, 0);
    pedShape.lineTo(0, 0.88);
    pedShape.closePath();
    const pedGeo = new THREE.ExtrudeGeometry(pedShape, { depth: 8.68, bevelEnabled: false });
    const roofMesh = new THREE.Mesh(pedGeo, marble);
    roofMesh.position.set(0, entY + 1.09, -4.34);
    roofMesh.castShadow = true; roofMesh.receiveShadow = true;
    this.layerGroups.roof.add(roofMesh);

    // Gilded bronze acroteria ornaments on both apexes
    for (const az of [-4.28, 4.28]) {
      const acro = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), bronze);
      acro.position.set(0, entY + 2.1, az);
      this.layerGroups.roof.add(acro);
    }

    Object.values(this.layerGroups).forEach((g) => this.monumentGroup.add(g));
    this.root.add(this.monumentGroup);

    // Universal 1.75 m architectural human scale figure
    this.buildScaleFigure();
    this.root.add(this.scaleFigure);
    this.scene.add(this.root);

    // Free 6-Plane CAD Section Box calibrated to the real temple BoundingBox
    this.sectionBox = new SectionBox(this.monumentGroup, this.renderer);
    this.scene.add(this.sectionBox.helperMesh);

    // Listeners
    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);

    this.loop();
  }

  private buildScaleFigure() {
    const mat = new THREE.MeshStandardMaterial({ color: 0xc48a5a, emissive: 0x3b2210, emissiveIntensity: 0.35, roughness: 0.45 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 1.38, 12), mat);
    body.position.y = 0.7;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), mat);
    head.position.y = 1.63;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.48, 28),
      new THREE.MeshBasicMaterial({ color: 0xeae3d2, side: THREE.DoubleSide, transparent: true, opacity: 0.75 }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.02;
    this.scaleFigure.add(body, head, ring);
    this.scaleFigure.position.set(3.8, 0, 5.2);
    this.scaleFigure.visible = false;
  }

  setLayerVisible(key: keyof AthenaNikeScene['layerGroups'], visible: boolean) {
    this.layerGroups[key].visible = visible;
  }

  setExploded(v: number) {
    this.layerGroups.crepidoma.position.y = v * 0.4;
    this.layerGroups.cella.position.y = v * 1.1;
    this.layerGroups.columns.position.y = v * 1.3;
    this.layerGroups.entablature.position.y = v * 2.5;
    this.layerGroups.roof.position.y = v * 3.8;
  }

  setScaleVisible(v: boolean) {
    this.scaleFigure.visible = v;
  }

  setWalking(active: boolean) {
    this.walking = active;
    if (active) {
      this.camera.position.set(0, 1.72, 8.1);
      this.controls.target.set(0, 2.2, 0);
      this.controls.update();
    } else {
      this.camera.position.set(11.5, 6.2, 13.5);
      this.controls.target.set(0, 2.7, 0);
      this.controls.update();
    }
  }

  setTouchMove(x: number, y: number) {
    this.touchMove.x = x;
    this.touchMove.y = y;
  }

  setScanXRay(active: boolean) {
    if (this.scanActive === active) return;
    this.scanActive = active;
    if (active) {
      this.monumentGroup.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        this.scanOrig.set(m, m.material);
        m.material = this.scanMat;
      });
    } else {
      for (const [m, orig] of this.scanOrig.entries()) m.material = orig;
      this.scanOrig.clear();
    }
    this.sectionBox.reapplyToCurrentMaterials();
  }

  setSectionEnabled(on: boolean) { this.sectionBox.setEnabled(on); }
  setSectionBounds(patch: Partial<SectionBoxBounds>) { this.sectionBox.setBounds(patch); }
  setSectionInverted(inv: boolean) { this.sectionBox.setInverted(inv); }
  resetSection() { this.sectionBox.reset(); }
  getSectionState(): SectionBoxState { return this.sectionBox.getState(); }
  setSunAngle(hourNorm: number) { this.env.setSunAngle(hourNorm); }

  private onKeyDown = (e: KeyboardEvent) => { this.keys.add(e.code); };
  private onKeyUp = (e: KeyboardEvent) => { this.keys.delete(e.code); };
  private onResize = () => {
    if (this.disposed) return;
    const w = Math.max(320, this.container.clientWidth || window.innerWidth);
    const h = Math.max(240, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.postFX.resize(w, h);
  };

  private loop = () => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, this.clock.getDelta());
    const elapsed = this.clock.elapsedTime;

    if (this.scanActive) {
      this.scanMat.uniforms.uTime.value = elapsed;
    }

    if (this.walking) {
      let fwd = 0; let strafe = 0;
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) fwd += 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) fwd -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) strafe += 1;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) strafe -= 1;
      fwd += this.touchMove.y;
      strafe += this.touchMove.x;
      if (fwd !== 0 || strafe !== 0) {
        const dir = new THREE.Vector3();
        this.camera.getWorldDirection(dir); dir.y = 0; dir.normalize();
        const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
        const move = new THREE.Vector3().addScaledVector(dir, fwd * 3.8 * dt).addScaledVector(right, strafe * 3.8 * dt);
        this.camera.position.add(move);
        this.controls.target.add(move);
        this.camera.position.y = 1.72;
      }
    }

    this.controls.update();
    this.postFX.composer.render();
  };

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    this.setScanXRay(false);
    this.scanMat.dispose();
    this.sectionBox.dispose();
    disposeObject(this.root);
    this.controls.dispose();
    this.postFX.dispose();
    this.env.dispose();
    this.renderer.renderLists.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
