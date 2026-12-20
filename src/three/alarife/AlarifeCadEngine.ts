import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  SPANISH_SOIL_PROFILES,
  type AlarifeAuditResult,
  type AlarifeDesignParams,
  type NeighborBlock,
  type UrbanOrdinanceSpec,
} from '@/data/alarifeNormativa';

/* ============================================================================
 * HARQ · EL ALARIFE · ARCHITECTURAL CAD 2D/3D & NORMATIVE ENVELOPE ENGINE
 * Renders:
 *  - Metric architectural drafting ground & urban street frontage
 *  - Real 3D neighboring buildings (preset blocks OR live OSM polygons)
 *  - Automated glowing normative setback axes, exclusion strips & 3D envelope
 *  - Parametric multi-story building with slabs, glass, mullions, balconies,
 *    DC/09 courtyard with inscribed Ø circle, structural column grid, and
 *    subterranean excavation + diaphragm wall + water table visualization!
 * ============================================================================ */

export type AlarifeCameraMode = '3d' | 'plan' | 'section';

export interface AlarifeLayerFlags {
  neighbors: boolean;
  envelope: boolean;
  setbacks: boolean;
  structure: boolean;
  excavation: boolean;
  labels: boolean;
}

function makeCadLabelSprite(text: string, bg: string, fg: string): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 76;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(6, 8, 372, 60, 14);
  ctx.fill();
  ctx.strokeStyle = fg;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = fg;
  ctx.font = '700 24px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 192, 40);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(6.8, 1.35, 1);
  return sp;
}

export class AlarifeCadEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private pmrem: THREE.PMREMGenerator;
  private envRT: THREE.WebGLRenderTarget;

  private sunLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private rootGroup = new THREE.Group();
  private gridGroup = new THREE.Group();
  private dark: boolean;
  private suspended = false;
  private disposed = false;
  private raf = 0;

  private desiredPos = new THREE.Vector3(34, 28, 38);
  private desiredTarget = new THREE.Vector3(0, 5, 0);
  private lerping = false;

  private resizeObs: ResizeObserver;

  constructor(container: HTMLElement, dark: boolean) {
    this.container = container;
    this.dark = dark;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = dark ? 1.12 : 1.04;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    this.container.appendChild(this.renderer.domElement);

    const w = Math.max(300, container.clientWidth);
    const h = Math.max(240, container.clientHeight);
    this.renderer.setSize(w, h, false);

    this.camera = new THREE.PerspectiveCamera(38, w / h, 0.2, 420);
    this.camera.position.copy(this.desiredPos);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.075;
    this.controls.maxPolarAngle = Math.PI * 0.56;
    this.controls.minDistance = 8;
    this.controls.maxDistance = 175;
    this.controls.target.copy(this.desiredTarget);
    this.controls.addEventListener('start', () => { this.lerping = false; });

    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRT = this.pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;

    this.hemiLight = new THREE.HemisphereLight(dark ? 0xcadfff : 0xffffff, dark ? 0x1e2430 : 0xd5d2c8, dark ? 0.72 : 1.0);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff4dc, dark ? 2.1 : 1.9);
    this.sunLight.position.set(36, 48, 28);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 180;
    const sd = 58;
    this.sunLight.shadow.camera.left = -sd;
    this.sunLight.shadow.camera.right = sd;
    this.sunLight.shadow.camera.top = sd;
    this.sunLight.shadow.camera.bottom = -sd;
    this.sunLight.shadow.bias = -0.0004;
    this.scene.add(this.sunLight);

    this.buildBaseGrid(dark);
    this.scene.add(this.gridGroup);
    this.scene.add(this.rootGroup);

    this.resizeObs = new ResizeObserver(() => this.handleResize());
    this.resizeObs.observe(this.container);
    this.loop();
  }

  private buildBaseGrid(dark: boolean) {
    this.gridGroup.clear();
    this.scene.fog = new THREE.FogExp2(dark ? 0x0b0f17 : 0xe9ecee, 0.0048);

    const groundMat = new THREE.MeshStandardMaterial({
      color: dark ? '#111622' : '#dfe3e8',
      roughness: 0.92,
      metalness: 0.04,
      transparent: true,
      opacity: 0.88,
    });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.04;
    ground.receiveShadow = true;
    this.gridGroup.add(ground);

    // Major 5m + minor 1m CAD grid
    const gridMajor = new THREE.GridHelper(140, 28, dark ? 0x475569 : 0x94a3b8, dark ? 0x1e293b : 0xcbd5e1);
    gridMajor.position.y = -0.02;
    this.gridGroup.add(gridMajor);
  }

  public setTheme(dark: boolean) {
    this.dark = dark;
    this.renderer.toneMappingExposure = dark ? 1.12 : 1.04;
    this.hemiLight.intensity = dark ? 0.72 : 1.0;
    this.buildBaseGrid(dark);
  }

  public setSuspended(s: boolean) {
    this.suspended = s;
  }

  public setCameraMode(mode: AlarifeCameraMode, parcelW: number, parcelD: number, heightM: number) {
    const span = Math.max(parcelW, parcelD, 22);
    if (mode === '3d') {
      this.desiredPos.set(span * 1.45, Math.max(22, heightM * 1.25), span * 1.55);
      this.desiredTarget.set(0, Math.min(9, heightM * 0.32), 0);
    } else if (mode === 'plan') {
      this.desiredPos.set(0.01, Math.max(46, span * 2.15), 0.15);
      this.desiredTarget.set(0, 0, 0);
    } else {
      // Section / Elevation view aligned to street side showing cornice + excavation depth!
      this.desiredPos.set(span * 1.9, Math.max(6, heightM * 0.32), 0.1);
      this.desiredTarget.set(0, Math.max(3, heightM * 0.28), 0);
    }
    this.lerping = true;
  }

  private clearRoot() {
    while (this.rootGroup.children.length > 0) {
      const ch = this.rootGroup.children[0];
      this.rootGroup.remove(ch);
      ch.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const mat = mesh.material;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else if (mat) mat.dispose();
      });
    }
  }

  public updateScene(
    design: AlarifeDesignParams,
    ord: UrbanOrdinanceSpec,
    neighbors: NeighborBlock[],
    audit: AlarifeAuditResult,
    layers: AlarifeLayerFlags,
  ) {
    this.clearRoot();
    const dark = this.dark;

    // Update sun direction from solar hour (8..20h)
    const sunAngle = ((design.sunHour - 6) / 12) * Math.PI;
    const sunElev = Math.max(0.22, Math.sin(sunAngle) * 1.1);
    this.sunLight.position.set(
      Math.cos(sunAngle) * -55,
      Math.sin(sunElev) * 65,
      26 + Math.sin(sunAngle) * 18,
    );

    const pW = design.parcelW;
    const pD = design.parcelD;

    // 1. URBAN STREET FRONTAGE (+Z side of parcel)
    const streetW = ord.streetWidthM;
    const streetMat = new THREE.MeshStandardMaterial({ color: dark ? '#181e29' : '#8b939e', roughness: 0.9 });
    const street = new THREE.Mesh(new THREE.BoxGeometry(110, 0.04, streetW), streetMat);
    street.position.set(0, -0.02, pD / 2 + 2.2 + streetW / 2);
    street.receiveShadow = true;
    this.rootGroup.add(street);

    const sidewalkMat = new THREE.MeshStandardMaterial({ color: dark ? '#2a3242' : '#cfd5de', roughness: 0.85 });
    const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(110, 0.08, 2.2), sidewalkMat);
    sidewalk.position.set(0, 0.01, pD / 2 + 1.1);
    sidewalk.receiveShadow = true;
    this.rootGroup.add(sidewalk);

    // Street center dashed lane markings
    const laneMat = new THREE.MeshBasicMaterial({ color: '#d4af6a', transparent: true, opacity: 0.55 });
    for (let lx = -45; lx <= 45; lx += 7) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.16), laneMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(lx, 0.01, pD / 2 + 2.2 + streetW / 2);
      this.rootGroup.add(dash);
    }

    // 2. PARCEL BASE & GOLD CAD BOUNDARY
    const parcelFillMat = new THREE.MeshStandardMaterial({
      color: dark ? '#1b2434' : '#e5dec9',
      roughness: 0.86,
      transparent: layers.excavation,
      opacity: layers.excavation ? 0.34 : 0.95,
    });
    const parcelPad = new THREE.Mesh(new THREE.PlaneGeometry(pW, pD), parcelFillMat);
    parcelPad.rotation.x = -Math.PI / 2;
    parcelPad.position.y = 0.02;
    parcelPad.receiveShadow = true;
    this.rootGroup.add(parcelPad);

    const parcelOutlineGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(pW, 0.06, pD));
    const parcelOutline = new THREE.LineSegments(
      parcelOutlineGeo,
      new THREE.LineBasicMaterial({ color: '#d4af6a' }),
    );
    parcelOutline.position.y = 0.05;
    this.rootGroup.add(parcelOutline);

    // 3. AUTOMATED NORMATIVE SETBACK AXES & EXCLUSION ZONES
    const envW = audit.buildableEnvW;
    const envD = audit.buildableEnvD;
    // Envelope center in local parcel coords: +Z is front street
    const envCenterZ = pD / 2 - ord.setbackFrontM - envD / 2;

    if (layers.setbacks) {
      const exclMat = new THREE.MeshBasicMaterial({
        color: '#f59e0b',
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
      });
      // Front setback strip
      if (ord.setbackFrontM > 0.1) {
        const frontStrip = new THREE.Mesh(new THREE.PlaneGeometry(pW, ord.setbackFrontM), exclMat);
        frontStrip.rotation.x = -Math.PI / 2;
        frontStrip.position.set(0, 0.045, pD / 2 - ord.setbackFrontM / 2);
        this.rootGroup.add(frontStrip);
      }
      // Back setback / patio manzana strip
      const backDepth = Math.max(ord.setbackBackM, pD - ord.setbackFrontM - envD);
      if (backDepth > 0.1) {
        const backStrip = new THREE.Mesh(new THREE.PlaneGeometry(pW, backDepth), exclMat);
        backStrip.rotation.x = -Math.PI / 2;
        backStrip.position.set(0, 0.045, -pD / 2 + backDepth / 2);
        this.rootGroup.add(backStrip);
      }
      // Side setbacks
      if (ord.setbackSideM > 0.1) {
        for (const side of [-1, 1]) {
          const sStrip = new THREE.Mesh(new THREE.PlaneGeometry(ord.setbackSideM, pD), exclMat);
          sStrip.rotation.x = -Math.PI / 2;
          sStrip.position.set(side * (pW / 2 - ord.setbackSideM / 2), 0.045, 0);
          this.rootGroup.add(sStrip);
        }
      }

      // Glowing Cyan Buildable Footprint Axis Lines on Ground
      const axisPts = [
        new THREE.Vector3(-envW / 2, 0.09, envCenterZ - envD / 2),
        new THREE.Vector3(envW / 2, 0.09, envCenterZ - envD / 2),
        new THREE.Vector3(envW / 2, 0.09, envCenterZ + envD / 2),
        new THREE.Vector3(-envW / 2, 0.09, envCenterZ + envD / 2),
        new THREE.Vector3(-envW / 2, 0.09, envCenterZ - envD / 2),
      ];
      const axisGeo = new THREE.BufferGeometry().setFromPoints(axisPts);
      const axisLine = new THREE.Line(
        axisGeo,
        new THREE.LineDashedMaterial({ color: '#38bdf8', dashSize: 0.7, gapSize: 0.35 }),
      );
      axisLine.computeLineDistances();
      this.rootGroup.add(axisLine);
    }

    // 4. 3D AUTOMATED LEGAL BUILDABLE ENVELOPE (ENVOLVENTE NORMATIVA MÁXIMA)
    if (layers.envelope) {
      const envColor = audit.allCompliant ? '#38bdf8' : '#f43f5e';
      const envBoxGeo = new THREE.BoxGeometry(envW, ord.maxCorniceHeightM, envD);
      const envFill = new THREE.Mesh(
        envBoxGeo,
        new THREE.MeshBasicMaterial({
          color: envColor,
          transparent: true,
          opacity: audit.allCompliant ? 0.065 : 0.11,
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
      );
      envFill.position.set(0, ord.maxCorniceHeightM / 2, envCenterZ);
      this.rootGroup.add(envFill);

      const envWire = new THREE.LineSegments(
        new THREE.EdgesGeometry(envBoxGeo),
        new THREE.LineBasicMaterial({ color: envColor, transparent: true, opacity: 0.85 }),
      );
      envWire.position.set(0, ord.maxCorniceHeightM / 2, envCenterZ);
      this.rootGroup.add(envWire);

      // Optional 45° recessed attic envelope above cornice
      if (ord.atticAllowed) {
        const attGeo = new THREE.BoxGeometry(Math.max(3, envW - 1.5), 3.2, Math.max(3, envD - 3.5));
        const attWire = new THREE.LineSegments(
          new THREE.EdgesGeometry(attGeo),
          new THREE.LineBasicMaterial({ color: '#d4af6a', transparent: true, opacity: 0.55 }),
        );
        attWire.position.set(0, ord.maxCorniceHeightM + 1.6, envCenterZ - 1.5);
        this.rootGroup.add(attWire);
      }
    }

    // 5. REAL 3D NEIGHBORING BUILDINGS (EDIFICIOS COLINDANTES)
    if (layers.neighbors) {
      const neighMat = new THREE.MeshStandardMaterial({
        color: dark ? '#2a3344' : '#cbd3de',
        roughness: 0.82,
        metalness: 0.08,
        transparent: true,
        opacity: 0.78,
      });
      const neighEdgeMat = new THREE.LineBasicMaterial({
        color: dark ? '#64748b' : '#475569',
        transparent: true,
        opacity: 0.48,
      });

      const neighFrontMat = new THREE.MeshStandardMaterial({
        color: dark ? '#2a3344' : '#cbd3de',
        roughness: 0.82,
        metalness: 0.08,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      });

      for (const nb of neighbors) {
        let geom: THREE.BufferGeometry;
        let px = nb.x;
        let py = nb.heightM / 2;
        let pz = nb.z;
        if (nb.polygon && nb.polygon.length >= 3) {
          const shape = new THREE.Shape();
          nb.polygon.forEach(([x, z], idx) => {
            if (idx === 0) shape.moveTo(x, -z);
            else shape.lineTo(x, -z);
          });
          shape.closePath();
          geom = new THREE.ExtrudeGeometry(shape, { depth: nb.heightM, bevelEnabled: false });
          geom.rotateX(-Math.PI / 2);
          px = 0;
          py = 0;
          pz = 0;
        } else {
          geom = new THREE.BoxGeometry(nb.w, nb.heightM, nb.d);
        }
        const isAcrossStreet = nb.z > pD / 2 + 8;
        const mesh = new THREE.Mesh(geom, isAcrossStreet ? neighFrontMat : neighMat);
        mesh.position.set(px, py, pz);
        mesh.castShadow = !isAcrossStreet;
        mesh.receiveShadow = true;
        this.rootGroup.add(mesh);

        const wire = new THREE.LineSegments(new THREE.EdgesGeometry(geom), neighEdgeMat);
        wire.position.set(px, py, pz);
        this.rootGroup.add(wire);
      }
    }

    // 6. PARAMETRIC PROPOSED BUILDING (EDIFICIO PROYECTADO EN CAD 3D)
    const bW = design.buildingW;
    const bD = design.buildingD;
    const bCenterX = -pW / 2 + design.offsetLeftM + bW / 2;
    const bCenterZ = pD / 2 - design.offsetFrontM - bD / 2;

    const slabMat = new THREE.MeshStandardMaterial({
      color: dark ? '#d8d5cc' : '#f1efe8',
      roughness: 0.65,
      metalness: 0.08,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: audit.allCompliant ? '#38bdf8' : '#fb7185',
      transparent: true,
      opacity: 0.34,
      roughness: 0.12,
      metalness: 0.18,
      transmission: 0.25,
    });
    const mullionMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.78, roughness: 0.32 });
    const colMat = new THREE.MeshStandardMaterial({ color: '#d4af6a', roughness: 0.52, metalness: 0.25 });

    const slabThick = 0.35;
    const floorToFloorTyp = design.typicalFloorH + slabThick;

    const makeFloorShape = (w: number, d: number, patioD: number): THREE.Shape => {
      const sh = new THREE.Shape();
      sh.moveTo(-w / 2, -d / 2);
      sh.lineTo(w / 2, -d / 2);
      sh.lineTo(w / 2, d / 2);
      sh.lineTo(-w / 2, d / 2);
      sh.closePath();
      if (patioD > 1.2 && patioD < Math.min(w, d) - 2.4) {
        const hole = new THREE.Path();
        const hs = patioD / 2;
        hole.moveTo(-hs, -hs);
        hole.lineTo(hs, -hs);
        hole.lineTo(hs, hs);
        hole.lineTo(-hs, hs);
        hole.closePath();
        sh.holes.push(hole);
      }
      return sh;
    };

    const floorShape = makeFloorShape(bW, bD, design.courtyardDiamM);
    const slabGeo = new THREE.ExtrudeGeometry(floorShape, { depth: slabThick, bevelEnabled: false });
    slabGeo.rotateX(-Math.PI / 2);

    let yCursor = 0;
    for (let fl = 0; fl < design.floors; fl++) {
      const fh = fl === 0 ? design.groundFloorH : floorToFloorTyp;
      const bodyH = fh - slabThick;

      // Architectural floor slab
      const slab = new THREE.Mesh(slabGeo, slabMat);
      slab.position.set(bCenterX, yCursor + bodyH, bCenterZ);
      slab.castShadow = true; slab.receiveShadow = true;
      this.rootGroup.add(slab);

      // Glazed facade volume for this level
      const glassGeo = new THREE.ExtrudeGeometry(floorShape, { depth: bodyH, bevelEnabled: false });
      glassGeo.rotateX(-Math.PI / 2);
      const glass = new THREE.Mesh(glassGeo, glassMat);
      glass.position.set(bCenterX, yCursor, bCenterZ);
      this.rootGroup.add(glass);

      const edge = new THREE.LineSegments(
        new THREE.EdgesGeometry(slabGeo),
        new THREE.LineBasicMaterial({ color: dark ? '#f8fafc' : '#1e293b', transparent: true, opacity: 0.45 }),
      );
      edge.position.set(bCenterX, yCursor + bodyH, bCenterZ);
      this.rootGroup.add(edge);

      // Cantilevered balconies on street front (+Z) for upper floors
      if (fl > 0 && design.balconyProjectionM > 0.1) {
        const balcSlab = new THREE.Mesh(new THREE.BoxGeometry(bW - 0.6, 0.22, design.balconyProjectionM), slabMat);
        balcSlab.position.set(bCenterX, yCursor + 0.11, bCenterZ + bD / 2 + design.balconyProjectionM / 2);
        balcSlab.castShadow = true;
        this.rootGroup.add(balcSlab);
        const rail = new THREE.Mesh(
          new THREE.BoxGeometry(bW - 0.65, design.balconyEnclosed ? bodyH : 1.05, 0.08),
          glassMat,
        );
        rail.position.set(
          bCenterX,
          yCursor + (design.balconyEnclosed ? bodyH / 2 : 0.62),
          bCenterZ + bD / 2 + design.balconyProjectionM - 0.05,
        );
        this.rootGroup.add(rail);
      }

      yCursor += fh;
    }

    // Recessed Penthouse (Ático retranqueado)
    if (design.hasAttic) {
      const aW = Math.max(4, bW - 1.6);
      const aD = Math.max(4, bD - 3.5);
      const aBody = new THREE.Mesh(new THREE.BoxGeometry(aW, design.typicalFloorH, aD), glassMat);
      aBody.position.set(bCenterX, yCursor + design.typicalFloorH / 2, bCenterZ - 1.4);
      this.rootGroup.add(aBody);
      const aRoof = new THREE.Mesh(new THREE.BoxGeometry(aW + 0.4, 0.34, aD + 0.4), slabMat);
      aRoof.position.set(bCenterX, yCursor + design.typicalFloorH + 0.17, bCenterZ - 1.4);
      aRoof.castShadow = true;
      this.rootGroup.add(aRoof);
      // Penthouse terrace parapet
      const para = new THREE.Mesh(new THREE.BoxGeometry(bW, 1.05, 0.18), mullionMat);
      para.position.set(bCenterX, yCursor + 0.52, bCenterZ + bD / 2 - 0.12);
      this.rootGroup.add(para);
    }

    // DC/09 Courtyard Inscribed Circle Check (Ø) on ground floor!
    if (design.courtyardDiamM > 1.0) {
      const patioCheck = audit.checks.find((c) => c.id === 'dc09-patio');
      const patioColor = patioCheck?.status === 'fail' ? '#f43f5e' : '#4ade80';
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(design.courtyardDiamM / 2 - 0.14, design.courtyardDiamM / 2, 48),
        new THREE.MeshBasicMaterial({ color: patioColor, side: THREE.DoubleSide }),
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(bCenterX, 0.12, bCenterZ);
      this.rootGroup.add(ring);
    }

    // 7. STRUCTURAL CONCRETE COLUMN GRID (RETÍCULA DE PILARES)
    if (layers.structure) {
      const nx = Math.max(2, Math.round(bW / design.gridSpanM) + 1);
      const nz = Math.max(2, Math.round(bD / design.gridSpanM) + 1);
      const colH = audit.corniceHeightM + (design.basements > 0 ? audit.excavationDepthM : 0);
      const colY = (audit.corniceHeightM - (design.basements > 0 ? audit.excavationDepthM : 0)) / 2;
      const colGeo = new THREE.BoxGeometry(0.42, colH, 0.42);
      for (let ix = 0; ix < nx; ix++) {
        for (let iz = 0; iz < nz; iz++) {
          const cx = bCenterX - bW / 2 + 0.35 + (ix / (nx - 1)) * (bW - 0.7);
          const cz = bCenterZ - bD / 2 + 0.35 + (iz / (nz - 1)) * (bD - 0.7);
          // Skip pillars inside courtyard hole
          if (
            design.courtyardDiamM > 1.2 &&
            Math.abs(cx - bCenterX) < design.courtyardDiamM / 2 - 0.25 &&
            Math.abs(cz - bCenterZ) < design.courtyardDiamM / 2 - 0.25
          ) {
            continue;
          }
          const col = new THREE.Mesh(colGeo, colMat);
          col.position.set(cx, colY, cz);
          this.rootGroup.add(col);
        }
      }
    }

    // 8. SUBTERRANEAN EXCAVATION PIT, DIAPHRAGM WALLS & WATER TABLE (CTE DB-SE-C)
    if (layers.excavation) {
      const excD = audit.excavationDepthM;
      const soil = SPANISH_SOIL_PROFILES[design.soilId];
      const pitW = bW + 0.8;
      const pitD = bD + 0.8;

      // Soil cut strata box below grade
      const soilCut = new THREE.Mesh(
        new THREE.BoxGeometry(pitW, excD, pitD),
        new THREE.MeshStandardMaterial({
          color: soil.colorHex,
          transparent: true,
          opacity: 0.28,
          roughness: 0.92,
          side: THREE.DoubleSide,
        }),
      );
      soilCut.position.set(bCenterX, -excD / 2, bCenterZ);
      this.rootGroup.add(soilCut);

      // Retaining concrete diaphragm wall wireframe (pantalla)
      const wallEdge = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(pitW, excD, pitD)),
        new THREE.LineBasicMaterial({ color: '#f59e0b' }),
      );
      wallEdge.position.set(bCenterX, -excD / 2, bCenterZ);
      this.rootGroup.add(wallEdge);

      // Foundation mat slab at excavation bottom
      const matSlab = new THREE.Mesh(
        new THREE.BoxGeometry(pitW, 0.55, pitD),
        new THREE.MeshStandardMaterial({ color: '#78828f', roughness: 0.85 }),
      );
      matSlab.position.set(bCenterX, -excD + 0.28, bCenterZ);
      this.rootGroup.add(matSlab);

      // Glowing blue water table plane (Nivel freático)
      if (design.waterTableM <= 16) {
        const wtPlane = new THREE.Mesh(
          new THREE.PlaneGeometry(pW + 10, pD + 10),
          new THREE.MeshBasicMaterial({
            color: '#0ea5e9',
            transparent: true,
            opacity: audit.hitsWaterTable ? 0.34 : 0.16,
            side: THREE.DoubleSide,
          }),
        );
        wtPlane.rotation.x = -Math.PI / 2;
        wtPlane.position.set(0, -design.waterTableM, 0);
        this.rootGroup.add(wtPlane);
      }
    }

    // 9. CAD DIMENSION CALLOUT SPRITES
    if (layers.labels) {
      const sParcel = makeCadLabelSprite(`SOLAR ${pW}×${pD} m (${audit.parcelAreaM2} m²)`, 'rgba(13,17,26,0.88)', '#d4af6a');
      sParcel.position.set(0, 1.4, pD / 2 + 3.2);
      this.rootGroup.add(sParcel);

      const sCornice = makeCadLabelSprite(
        `CORNISA ${audit.corniceHeightM} m / MÁX ${ord.maxCorniceHeightM} m`,
        'rgba(13,17,26,0.9)',
        audit.corniceHeightM <= ord.maxCorniceHeightM + 0.05 ? '#38bdf8' : '#fb7185',
      );
      sCornice.position.set(bCenterX + bW / 2 + 4.2, ord.maxCorniceHeightM, bCenterZ);
      this.rootGroup.add(sCornice);

      if (ord.setbackFrontM > 0.1) {
        const sFront = makeCadLabelSprite(`RETRANQUEO VIAL ≥ ${ord.setbackFrontM} m`, 'rgba(13,17,26,0.88)', '#fbbf24');
        sFront.position.set(-pW * 0.28, 1.2, pD / 2 - ord.setbackFrontM / 2);
        this.rootGroup.add(sFront);
      }
      if (ord.setbackSideM > 0.1) {
        const sSide = makeCadLabelSprite(`LINDERO ≥ ${ord.setbackSideM} m`, 'rgba(13,17,26,0.88)', '#fbbf24');
        sSide.position.set(-pW / 2 + ord.setbackSideM / 2, 1.2, 0);
        this.rootGroup.add(sSide);
      }
      if (layers.excavation && design.basements > 0) {
        const sExc = makeCadLabelSprite(`EXCAVACIÓN -${audit.excavationDepthM} m (${audit.excavationBankM3} m³)`, 'rgba(13,17,26,0.9)', '#38bdf8');
        sExc.position.set(bCenterX - bW / 2 - 4.5, -audit.excavationDepthM / 2, bCenterZ);
        this.rootGroup.add(sExc);
      }
    }
  }

  private handleResize() {
    if (this.disposed) return;
    const w = Math.max(300, this.container.clientWidth);
    const h = Math.max(240, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  private loop = () => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.loop);
    if (this.suspended) return;

    if (this.lerping) {
      this.camera.position.lerp(this.desiredPos, 0.1);
      this.controls.target.lerp(this.desiredTarget, 0.1);
      if (this.camera.position.distanceTo(this.desiredPos) < 0.08) {
        this.lerping = false;
      }
    }
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.resizeObs.disconnect();
    this.clearRoot();
    this.envRT.dispose();
    this.pmrem.dispose();
    this.controls.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
