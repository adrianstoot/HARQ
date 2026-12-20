import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { PLYLoader } from 'three/examples/jsm/loaders/PLYLoader.js';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
  SPANISH_SLAB_COMPOSITES,
  SPANISH_WALL_COMPOSITES,
  STRUCTURAL_SECTIONS,
  type BimProjectAudit,
  type BimProjectState,
} from '@/data/alarifeBimData';
import type { ImportedLayerData } from '@/data/alarifeMultiFormatImporter';
import {
  getSpainWmsOverlay,
  type AlarifeBaseLayer,
  type UrbanContext2Km,
} from '@/data/spainUrbanContextApi';

/* ============================================================================
 * HARQ · ALARIFE · REVIT + ARCHICAD + GIS 2×2 KM 3D BIM ENGINE
 *  - True infinite GLSL multi-scale metric grid shader (zero edge cutoff!)
 *  - Infinite-feel zoom (0.4 m detail → 8,000 m regional city overview)
 *  - Google Maps 3D-style 2×2 km surrounding city (up to 2,200 buildings merged
 *    into a single batched textured facade/roof mesh = 60 FPS!)
 *  - Hierarchical 3D asphalt roads, parks, waterways + IGN/Catastro/PNOA/MDT ground
 *  - Native 3D loading of IFC/DXF/GeoJSON/LandXML/Topo + GLB/GLTF/OBJ/STL/PLY/FBX
 * ============================================================================ */

function makeUrbanFacadeTex(light: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = light ? '#e8e2d8' : '#2a3444';
  ctx.fillRect(0, 0, 256, 256);
  // Subtle stucco noise
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(0,0,0,0.03)' : 'rgba(255,255,255,0.04)';
    ctx.fillRect((i * 73) % 256, (i * 41) % 256, 3, 2);
  }
  // Mediterranean apartment floor bands & architectural window grid
  const rows = 8;
  const cols = 8;
  const rh = 256 / rows;
  const cw = 256 / cols;
  for (let r = 0; r < rows; r++) {
    ctx.fillStyle = light ? 'rgba(120,112,102,0.22)' : 'rgba(15,23,42,0.35)';
    ctx.fillRect(0, r * rh, 256, 2.5);
    for (let col = 0; col < cols; col++) {
      ctx.fillStyle = light ? '#6d8399' : '#182b3f';
      ctx.fillRect(col * cw + 6, r * rh + 6, cw - 12, rh - 11);
      ctx.fillStyle = light ? 'rgba(255,255,255,0.35)' : 'rgba(125,211,252,0.18)';
      ctx.fillRect(col * cw + 7, r * rh + 7, (cw - 14) * 0.4, (rh - 13) * 0.45);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function makeInfiniteGridMat(paperLight: boolean): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uMinorColor: { value: new THREE.Color(paperLight ? '#94a3b8' : '#334155') },
      uMajorColor: { value: new THREE.Color(paperLight ? '#64748b' : '#475569') },
      uCamDist: { value: 45 },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      varying vec3 vWorldPos;
      uniform vec3 uMinorColor;
      uniform vec3 uMajorColor;
      uniform float uCamDist;
      float gridLine(vec2 p, float scale, float w) {
        vec2 coord = p / scale;
        vec2 g = abs(fract(coord - 0.5) - 0.5) / max(fwidth(coord), 1e-5);
        return 1.0 - min(min(g.x, g.y) / w, 1.0);
      }
      void main() {
        float lvl = floor(log2(max(uCamDist, 2.0) * 0.14));
        float s0 = pow(2.0, lvl);
        float s1 = s0 * 4.0;
        float minor = gridLine(vWorldPos.xz, s0, 1.05) * 0.34;
        float major = gridLine(vWorldPos.xz, s1, 1.35) * 0.62;
        float dist = length(vWorldPos.xz - cameraPosition.xz);
        float fade = 1.0 - smoothstep(uCamDist * 1.4, max(uCamDist * 6.5, 450.0), dist);
        float a = max(minor, major) * fade;
        if (a < 0.01) discard;
        vec3 col = major > minor ? uMajorColor : uMinorColor;
        gl_FragColor = vec4(col, a);
      }
    `,
  });
}

export class AlarifeBimEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private pmrem: THREE.PMREMGenerator;
  private envRT: THREE.WebGLRenderTarget;
  private hemiLight: THREE.HemisphereLight;
  private sunLight: THREE.DirectionalLight;
  private baseGroup = new THREE.Group();
  private urbanGroup = new THREE.Group();
  private contextGroup = new THREE.Group();
  private importedGroup = new THREE.Group();
  private modelGroup = new THREE.Group();

  private gridMat: THREE.ShaderMaterial;
  private facadeTex: THREE.CanvasTexture;
  private contextCacheKey = '';
  private urbanCacheKey = '';
  private importedCacheKey = '';
  private currentSpanM = 28;
  private wmsPlaneTex: THREE.Texture | null = null;
  private wmsCacheKey = '';
  private texLoader = new THREE.TextureLoader();

  private lastSyncArgs: {
    project: BimProjectState;
    audit: BimProjectAudit;
    showNeighbors: boolean;
    showNormGuides: boolean;
    mapUnderlay: AlarifeBaseLayer;
    ifcMode: boolean;
    urbanContext: UrbanContext2Km | null;
    showUrbanRoads: boolean;
    showUrbanGreen: boolean;
    showUrbanWater: boolean;
    showUrbanBuildings: boolean;
    importedLayers: ImportedLayerData[];
  } | null = null;

  private paperLight: boolean;
  private suspended = false;
  private disposed = false;
  private raf = 0;

  private desiredPos = new THREE.Vector3(24, 18, 28);
  private desiredTarget = new THREE.Vector3(0, 2.2, 0);
  private lerping = false;
  private resizeObs: ResizeObserver;

  constructor(container: HTMLElement, paperLight: boolean) {
    this.container = container;
    this.paperLight = paperLight;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = paperLight ? 1.05 : 1.14;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    this.container.appendChild(this.renderer.domElement);

    const w = Math.max(300, container.clientWidth);
    const h = Math.max(240, container.clientHeight);
    this.renderer.setSize(w, h, false);

    this.camera = new THREE.PerspectiveCamera(38, w / h, 0.25, 16000);
    this.camera.position.copy(this.desiredPos);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.09;
    this.controls.screenSpacePanning = true;
    this.controls.panSpeed = 1.4;
    this.controls.rotateSpeed = 0.85;
    this.controls.zoomToCursor = true;
    this.controls.maxPolarAngle = Math.PI * 0.51;
    this.controls.minDistance = 0.4;
    this.controls.maxDistance = 8000;
    this.controls.target.copy(this.desiredTarget);
    this.controls.addEventListener('start', () => { this.lerping = false; });

    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRT = this.pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;

    this.hemiLight = new THREE.HemisphereLight(0xd8ecff, paperLight ? 0xdad5c8 : 0x161d2b, paperLight ? 1.08 : 0.75);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff5e0, paperLight ? 1.85 : 2.15);
    this.sunLight.position.set(85, 130, 95);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    const sd = 85;
    this.sunLight.shadow.camera.left = -sd;
    this.sunLight.shadow.camera.right = sd;
    this.sunLight.shadow.camera.top = sd;
    this.sunLight.shadow.camera.bottom = -sd;
    this.sunLight.shadow.camera.far = 420;
    this.sunLight.shadow.bias = -0.0004;
    this.scene.add(this.sunLight);

    this.facadeTex = makeUrbanFacadeTex(paperLight);
    this.gridMat = makeInfiniteGridMat(paperLight);

    this.rebuildBase(paperLight);
    this.scene.add(this.baseGroup);
    this.scene.add(this.urbanGroup);
    this.scene.add(this.contextGroup);
    this.scene.add(this.importedGroup);
    this.scene.add(this.modelGroup);

    this.resizeObs = new ResizeObserver(() => this.handleResize());
    this.resizeObs.observe(this.container);
    this.loop();
  }

  private rebuildBase(paperLight: boolean) {
    this.clearGroup(this.baseGroup);
    this.scene.background = new THREE.Color(paperLight ? '#e8eff8' : '#0b1120');
    this.scene.fog = new THREE.FogExp2(paperLight ? 0xe8eff8 : 0x0b1120, 0.00028);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(18000, 18000),
      new THREE.MeshStandardMaterial({
        color: paperLight ? '#f4f6fa' : '#0f172a',
        roughness: 0.92,
        metalness: 0.02,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.09;
    floor.receiveShadow = true;
    this.baseGroup.add(floor);

    this.gridMat.dispose();
    this.gridMat = makeInfiniteGridMat(paperLight);
    const infGrid = new THREE.Mesh(new THREE.PlaneGeometry(16000, 16000), this.gridMat);
    infGrid.rotation.x = -Math.PI / 2;
    infGrid.position.y = -0.05;
    this.baseGroup.add(infGrid);
  }

  public setPaperLight(light: boolean) {
    this.paperLight = light;
    this.contextCacheKey = '';
    this.urbanCacheKey = '';
    this.facadeTex.dispose();
    this.facadeTex = makeUrbanFacadeTex(light);
    this.renderer.toneMappingExposure = light ? 1.05 : 1.14;
    this.hemiLight.intensity = light ? 1.08 : 0.75;
    this.rebuildBase(light);
    if (this.lastSyncArgs) {
      const a = this.lastSyncArgs;
      this.syncBimProject(
        a.project, a.audit, a.showNeighbors, a.showNormGuides, a.mapUnderlay, a.ifcMode,
        a.urbanContext, a.showUrbanRoads, a.showUrbanGreen, a.showUrbanWater, a.showUrbanBuildings, a.importedLayers,
      );
    }
  }

  public setSuspended(s: boolean) {
    this.suspended = s;
  }

  public zoomBy(factor: number) {
    const dir = new THREE.Vector3().subVectors(this.camera.position, this.controls.target);
    const dist = dir.length();
    const nextDist = Math.max(this.controls.minDistance, Math.min(this.controls.maxDistance, dist / factor));
    dir.normalize().multiplyScalar(nextDist);
    this.desiredPos.copy(this.controls.target).add(dir);
    this.desiredTarget.copy(this.controls.target);
    this.lerping = true;
  }

  public setViewPreset(
    mode: 'model3d' | 'section' | 'top' | 'city',
    spanM = 18,
    maxH = 12,
    streetDir: [number, number] = [0.7, 0.75],
  ) {
    this.currentSpanM = Math.max(24, spanM);
    const sd = Math.max(60, Math.min(480, this.currentSpanM * 1.15));
    this.sunLight.shadow.camera.left = -sd;
    this.sunLight.shadow.camera.right = sd;
    this.sunLight.shadow.camera.top = sd;
    this.sunLight.shadow.camera.bottom = -sd;
    this.sunLight.shadow.camera.far = Math.max(400, sd * 4);
    this.sunLight.shadow.camera.updateProjectionMatrix();

    if (mode === 'city') {
      this.desiredPos.set(620, 480, 760);
      this.desiredTarget.set(0, 0, 0);
      this.lerping = true;
      return;
    }

    const d = Math.max(24, spanM * 1.6);
    const len = Math.hypot(streetDir[0], streetDir[1]) || 1;
    const ux = streetDir[0] / len;
    const uz = streetDir[1] / len;
    const rightShiftX = -uz * spanM * 0.14;
    const rightShiftZ = ux * spanM * 0.14;
    if (mode === 'top') {
      this.desiredPos.set(spanM * 0.14, Math.max(28, spanM * 1.72), 0.1);
      this.desiredTarget.set(spanM * 0.14, 0, 0);
    } else if (mode === 'model3d') {
      this.desiredPos.set(
        ux * d * 0.95 - uz * d * 0.34 + rightShiftX,
        Math.max(18, d * 0.65, maxH * 1.8),
        uz * d * 0.95 + ux * d * 0.34 + rightShiftZ,
      );
      this.desiredTarget.set(rightShiftX, Math.max(2.0, maxH * 0.22), rightShiftZ);
    } else {
      this.desiredPos.set(ux * d * 1.3 + rightShiftX, Math.max(5.5, maxH * 0.45), uz * d * 1.3 + rightShiftZ);
      this.desiredTarget.set(rightShiftX, Math.max(2.0, maxH * 0.32), rightShiftZ);
    }
    this.lerping = true;
  }

  private clearGroup(grp: THREE.Group) {
    while (grp.children.length > 0) {
      const ch = grp.children[0];
      grp.remove(ch);
      ch.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        if (Array.isArray(m.material)) m.material.forEach((mm) => mm.dispose());
        else if (m.material && m.material !== this.gridMat) m.material.dispose();
      });
    }
  }

  private rebuildUrban2Km(
    urb: UrbanContext2Km | null,
    showRoads: boolean,
    showGreen: boolean,
    showWater: boolean,
    showBuildings: boolean,
  ) {
    this.clearGroup(this.urbanGroup);
    if (!urb) return;

    const mkShape = (pts: [number, number][]) => {
      const sh = new THREE.Shape();
      pts.forEach(([x, y], i) => {
        if (i === 0) sh.moveTo(x, -y); else sh.lineTo(x, -y);
      });
      sh.closePath();
      return sh;
    };

    // 1. Parks & Waterways
    if (showGreen || showWater) {
      const greenMat = new THREE.MeshStandardMaterial({ color: this.paperLight ? '#9ac299' : '#1e4233', roughness: 0.96, metalness: 0 });
      const waterMat = new THREE.MeshStandardMaterial({ color: this.paperLight ? '#6dbde0' : '#0f3f5c', roughness: 0.18, metalness: 0.25 });
      for (const a of urb.areas) {
        if (a.kind === 'green' && !showGreen) continue;
        if (a.kind === 'water' && !showWater) continue;
        try {
          const g = new THREE.ShapeGeometry(mkShape(a.polygon));
          g.rotateX(-Math.PI / 2);
          const m = new THREE.Mesh(g, a.kind === 'green' ? greenMat : waterMat);
          m.position.y = a.kind === 'water' ? -0.008 : -0.015;
          m.receiveShadow = true;
          this.urbanGroup.add(m);
        } catch {
          // skip degenerate polygon
        }
      }
    }

    // 2. Hierarchical 3D Asphalt Roads (merged cleanly into 1 mesh!)
    if (showRoads && urb.roads.length > 0) {
      const roadGeos: THREE.BufferGeometry[] = [];
      for (const rd of urb.roads) {
        if (roadGeos.length >= 18000) break;
        const hw = Math.max(1.2, rd.widthM * 0.5);
        for (let i = 0; i < rd.points.length - 1; i++) {
          const [x1, y1] = rd.points[i];
          const [x2, y2] = rd.points[i + 1];
          const dx = x2 - x1; const dy = y2 - y1;
          const len = Math.hypot(dx, dy);
          if (len < 0.8) continue;
          const g = new THREE.PlaneGeometry(len + hw * 0.5, rd.widthM);
          g.rotateX(-Math.PI / 2);
          g.rotateY(-Math.atan2(dy, dx));
          g.translate((x1 + x2) / 2, rd.kind === 'motorway' || rd.kind === 'primary' ? 0.025 : 0.015, (y1 + y2) / 2);
          roadGeos.push(g);
        }
      }
      if (roadGeos.length > 0) {
        const mergedRoad = mergeGeometries(roadGeos, false);
        roadGeos.forEach((g) => g.dispose());
        if (mergedRoad) {
          const rm = new THREE.Mesh(
            mergedRoad,
            new THREE.MeshStandardMaterial({ color: this.paperLight ? '#5f6b78' : '#1e2736', roughness: 0.9, metalness: 0.04 }),
          );
          rm.receiveShadow = true;
          this.urbanGroup.add(rm);
        }
      }
    }

    // 3. Google Maps 3D-style 2×2 km Buildings: 1 batched wall mesh (window facade texture) + 1 batched roof mesh (clean stone/terracotta!)
    if (showBuildings && urb.buildings.length > 0) {
      const bWallGeos: THREE.BufferGeometry[] = [];
      const bRoofGeos: THREE.BufferGeometry[] = [];
      for (const b of urb.buildings) {
        if (b.polygon.length < 3) continue;
        try {
          const h = Math.max(3, b.heightM);
          const sh = mkShape(b.polygon);
          // Flat roof cap (no window texture on rooftops!)
          const roofG = new THREE.ShapeGeometry(sh);
          roofG.rotateX(-Math.PI / 2);
          roofG.translate(0, h + 0.03, 0);
          bRoofGeos.push(roofG.index ? roofG.toNonIndexed() : roofG);
          if (roofG.index) roofG.dispose();

          // Textured vertical facades (walls only via clean quad strip)
          const pos: number[] = [];
          const norm: number[] = [];
          const uvs: number[] = [];
          const pts = b.polygon;
          const vRep = Math.max(0.25, h / 25.2); // 8 rows per tile ≈ 3.15 m per floor
          for (let i = 0; i < pts.length; i++) {
            const [x1, z1] = pts[i];
            const [x2, z2] = pts[(i + 1) % pts.length];
            const segLen = Math.hypot(x2 - x1, z2 - z1);
            if (segLen < 0.2) continue;
            const nx = (z2 - z1) / segLen;
            const nz = -(x2 - x1) / segLen;
            const uRep = segLen / 22;
            pos.push(
              x1, 0, z1, x2, 0, z2, x2, h, z2,
              x1, 0, z1, x2, h, z2, x1, h, z1,
            );
            for (let k = 0; k < 6; k++) norm.push(nx, 0, nz);
            uvs.push(
              0, 0, uRep, 0, uRep, vRep,
              0, 0, uRep, vRep, 0, vRep,
            );
          }
          if (pos.length > 0) {
            const wg = new THREE.BufferGeometry();
            wg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
            wg.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
            wg.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
            bWallGeos.push(wg);
          }
        } catch {
          // ignore degenerate building polygon
        }
      }
      if (bWallGeos.length > 0) {
        const mergedWalls = mergeGeometries(bWallGeos, false);
        bWallGeos.forEach((g) => g.dispose());
        if (mergedWalls) {
          const wm = new THREE.Mesh(
            mergedWalls,
            new THREE.MeshStandardMaterial({
              map: this.facadeTex,
              color: this.paperLight ? '#f4efe6' : '#859ab3',
              roughness: 0.78,
              metalness: 0.06,
              side: THREE.DoubleSide,
            }),
          );
          wm.castShadow = false;
          wm.receiveShadow = true;
          this.urbanGroup.add(wm);
        }
      }
      if (bRoofGeos.length > 0) {
        const mergedRoofs = mergeGeometries(bRoofGeos, false);
        bRoofGeos.forEach((g) => g.dispose());
        if (mergedRoofs) {
          const rm = new THREE.Mesh(
            mergedRoofs,
            new THREE.MeshStandardMaterial({
              color: this.paperLight ? '#ddd4c6' : '#313d52',
              roughness: 0.92,
              metalness: 0.02,
              side: THREE.DoubleSide,
            }),
          );
          rm.receiveShadow = true;
          this.urbanGroup.add(rm);
        }
      }
    }
  }

  private rebuildImportedLayers(layers: ImportedLayerData[]) {
    this.clearGroup(this.importedGroup);
    const mkShape = (pts: [number, number][]) => {
      const sh = new THREE.Shape();
      pts.forEach(([x, y], i) => {
        if (i === 0) sh.moveTo(x, -y); else sh.lineTo(x, -y);
      });
      sh.closePath();
      return sh;
    };

    for (const imp of layers) {
      if (!imp.visible) continue;
      if (imp.solids?.length) {
        for (const so of imp.solids) {
          if (so.polygon.length < 3) continue;
          try {
            const g = new THREE.ExtrudeGeometry(mkShape(so.polygon), { depth: Math.max(0.2, so.heightM), bevelEnabled: false });
            g.rotateX(-Math.PI / 2);
            const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: so.color, roughness: 0.65, metalness: 0.08, transparent: true, opacity: 0.9 }));
            m.position.y = so.baseZ;
            m.castShadow = true;
            m.receiveShadow = true;
            this.importedGroup.add(m);
          } catch { /* skip bad solid */ }
        }
      }
      if (imp.lines?.length) {
        for (const ln of imp.lines.slice(0, 1200)) {
          if (ln.points.length < 2) continue;
          const pts3 = ln.points.map(([x, y]) => new THREE.Vector3(x, 0.08, y));
          if (ln.closed) pts3.push(pts3[0].clone());
          const g = new THREE.BufferGeometry().setFromPoints(pts3);
          this.importedGroup.add(new THREE.Line(g, new THREE.LineBasicMaterial({ color: ln.color || '#0284c7' })));
        }
      }
      if (imp.topo?.points.length) {
        const tp = imp.topo;
        if (tp.faces?.length) {
          const verts: number[] = [];
          for (const [a, b, c] of tp.faces) {
            const pa = tp.points[a]; const pb = tp.points[b]; const pc = tp.points[c];
            if (!pa || !pb || !pc) continue;
            verts.push(pa[0], pa[2], pa[1], pb[0], pb[2], pb[1], pc[0], pc[2], pc[1]);
          }
          const g = new THREE.BufferGeometry();
          g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
          g.computeVertexNormals();
          const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#9c8c72', roughness: 0.9, side: THREE.DoubleSide, wireframe: false }));
          m.receiveShadow = true;
          this.importedGroup.add(m);
        } else {
          const arr: number[] = [];
          for (const [x, y, z] of tp.points) arr.push(x, z, y);
          const g = new THREE.BufferGeometry();
          g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
          this.importedGroup.add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#0284c7', size: 0.9 })));
        }
      }
      if (imp.mesh3d) {
        const { format, buffer } = imp.mesh3d;
        try {
          if (format === 'glb' || format === 'gltf') {
            new GLTFLoader().parse(buffer.slice(0), '', (gltf) => {
              if (!this.disposed) this.importedGroup.add(gltf.scene);
            });
          } else if (format === 'obj') {
            const txt = new TextDecoder().decode(buffer);
            this.importedGroup.add(new OBJLoader().parse(txt));
          } else if (format === 'stl') {
            const geo = new STLLoader().parse(buffer.slice(0));
            geo.computeVertexNormals();
            const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.65, metalness: 0.1 }));
            m.rotation.x = -Math.PI / 2;
            this.importedGroup.add(m);
          } else if (format === 'ply') {
            const geo = new PLYLoader().parse(buffer.slice(0));
            geo.computeVertexNormals();
            this.importedGroup.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.7 })));
          } else if (format === 'fbx') {
            const obj = new FBXLoader().parse(buffer.slice(0), '');
            this.importedGroup.add(obj);
          }
        } catch {
          // ignore malformed user file
        }
      }
    }
  }

  public syncBimProject(
    project: BimProjectState,
    audit: BimProjectAudit,
    showNeighbors: boolean,
    showNormGuides: boolean,
    mapUnderlay: AlarifeBaseLayer = 'none',
    ifcMode = false,
    urbanContext: UrbanContext2Km | null = null,
    showUrbanRoads = true,
    showUrbanGreen = true,
    showUrbanWater = true,
    showUrbanBuildings = true,
    importedLayers: ImportedLayerData[] = [],
  ) {
    this.lastSyncArgs = {
      project, audit, showNeighbors, showNormGuides, mapUnderlay, ifcMode,
      urbanContext, showUrbanRoads, showUrbanGreen, showUrbanWater, showUrbanBuildings, importedLayers,
    };

    this.clearGroup(this.modelGroup);
    const floorMap = new Map(project.floors.map((f) => [f.index, f]));

    const facadeMat = new THREE.MeshStandardMaterial({ color: '#e6e0d4', roughness: 0.72, metalness: 0.04 });
    const partitionMat = new THREE.MeshStandardMaterial({ color: '#d8dde6', roughness: 0.82, metalness: 0.02 });
    const concreteMat = new THREE.MeshStandardMaterial({ color: '#8f98a6', roughness: 0.78, metalness: 0.08 });
    const steelMat = new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.35, metalness: 0.82 });
    const roofMat = new THREE.MeshStandardMaterial({ color: '#9ca8b8', roughness: 0.7, metalness: 0.12 });
    const breachMat = new THREE.MeshStandardMaterial({ color: '#f43f5e', roughness: 0.55, metalness: 0.1 });
    const frameMat = new THREE.MeshStandardMaterial({ color: '#1b2230', roughness: 0.35, metalness: 0.78 });
    const doorWoodMat = new THREE.MeshStandardMaterial({ color: '#a17347', roughness: 0.62, metalness: 0.06 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8', transparent: true, opacity: 0.34, roughness: 0.08, metalness: 0.3,
    });
    const edgeMat = new THREE.LineBasicMaterial({
      color: this.paperLight ? '#334155' : '#94a3b8', transparent: true, opacity: 0.35,
    });

    const addBoxWithEdges = (w: number, h: number, d: number, mat: THREE.Material, parent: THREE.Object3D, px: number, py: number, pz: number) => {
      if (w <= 0.02 || h <= 0.02 || d <= 0.02) return;
      const geo = new THREE.BoxGeometry(w, h, d);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(px, py, pz);
      mesh.castShadow = true; mesh.receiveShadow = true;
      parent.add(mesh);
      const wire = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat);
      wire.position.set(px, py, pz);
      parent.add(wire);
    };

    for (const wall of project.walls) {
      const fl = floorMap.get(wall.floor);
      const baseElev = fl?.elevationM ?? 0;
      const comp = SPANISH_WALL_COMPOSITES.find((c) => c.id === wall.compositeId) ?? SPANISH_WALL_COMPOSITES[0];
      const dx = wall.x2 - wall.x1; const dz = wall.y2 - wall.y1;
      const len = Math.hypot(dx, dz);
      if (len < 0.08) continue;
      const wallGroup = new THREE.Group();
      wallGroup.position.set(wall.x1, baseElev, wall.y1);
      wallGroup.rotation.y = -Math.atan2(dz, dx);
      const mat = audit.outOfSetbackWallIds.has(wall.id) ? breachMat : comp.category === 'fachada' ? facadeMat : comp.category === 'estructura' ? concreteMat : partitionMat;
      const hosted = project.openings
        .filter((o) => o.wallId === wall.id && o.floor === wall.floor)
        .map((o) => ({ ...o, s0: Math.max(0.05, o.offsetT * len - o.widthM / 2), s1: Math.min(len - 0.05, o.offsetT * len + o.widthM / 2) }))
        .sort((a, b) => a.s0 - b.s0);

      let cursor = 0;
      for (const op of hosted) {
        if (op.s0 > cursor + 0.02) addBoxWithEdges(op.s0 - cursor, wall.heightM, comp.thicknessM, mat, wallGroup, cursor + (op.s0 - cursor) / 2, wall.heightM / 2, 0);
        const ow = Math.max(0.1, op.s1 - op.s0); const cx = (op.s0 + op.s1) / 2;
        if (op.sillM > 0.02) addBoxWithEdges(ow, op.sillM, comp.thicknessM, mat, wallGroup, cx, op.sillM / 2, 0);
        const topY = Math.min(wall.heightM, op.sillM + op.heightM);
        if (wall.heightM - topY > 0.02) addBoxWithEdges(ow, wall.heightM - topY, comp.thicknessM, mat, wallGroup, cx, topY + (wall.heightM - topY) / 2, 0);
        const frameT = 0.055; const oh = Math.max(0.2, topY - op.sillM); const cy = op.sillM + oh / 2;
        const jL = new THREE.Mesh(new THREE.BoxGeometry(frameT, oh, comp.thicknessM * 0.72), frameMat);
        jL.position.set(op.s0 + frameT / 2, cy, 0); wallGroup.add(jL);
        const jR = jL.clone(); jR.position.set(op.s1 - frameT / 2, cy, 0); wallGroup.add(jR);
        const hF = new THREE.Mesh(new THREE.BoxGeometry(ow, frameT, comp.thicknessM * 0.72), frameMat);
        hF.position.set(cx, topY - frameT / 2, 0); wallGroup.add(hF);
        if (op.kind === 'window') {
          const sF = hF.clone(); sF.position.set(cx, op.sillM + frameT / 2, 0); wallGroup.add(sF);
          const pane = new THREE.Mesh(new THREE.BoxGeometry(ow - frameT * 2, oh - frameT * 2, 0.025), glassMat);
          pane.position.set(cx, cy, 0); wallGroup.add(pane);
        } else {
          const pivot = new THREE.Group();
          pivot.position.set(op.s0 + frameT, op.sillM, 0);
          pivot.rotation.y = op.swingSign * 0.42;
          const leaf = new THREE.Mesh(new THREE.BoxGeometry(ow - frameT * 2, oh - frameT, 0.045), doorWoodMat);
          leaf.position.set((ow - frameT * 2) / 2, (oh - frameT) / 2, 0);
          pivot.add(leaf); wallGroup.add(pivot);
        }
        cursor = op.s1;
      }
      if (cursor < len - 0.02) addBoxWithEdges(len - cursor, wall.heightM, comp.thicknessM, mat, wallGroup, cursor + (len - cursor) / 2, wall.heightM / 2, 0);
      this.modelGroup.add(wallGroup);
    }

    for (const col of project.columns) {
      const fl = floorMap.get(col.floor);
      const sec = STRUCTURAL_SECTIONS.find((s) => s.id === col.sectionId) ?? STRUCTURAL_SECTIONS[0];
      const h = fl?.heightM ?? 3.2;
      addBoxWithEdges(sec.widthM, h, sec.depthM, sec.material === 'acero' ? steelMat : concreteMat, this.modelGroup, col.x, (fl?.elevationM ?? 0) + h / 2, col.y);
    }

    for (const bm of project.beams) {
      const fl = floorMap.get(bm.floor);
      const sec = STRUCTURAL_SECTIONS.find((s) => s.id === bm.sectionId) ?? STRUCTURAL_SECTIONS[4];
      const dx = bm.x2 - bm.x1; const dz = bm.y2 - bm.y1; const len = Math.hypot(dx, dz);
      if (len < 0.1) continue;
      const g = new THREE.Group();
      g.position.set(bm.x1, (fl?.elevationM ?? 0) + (fl?.heightM ?? 3.2) - sec.depthM / 2, bm.y1);
      g.rotation.y = -Math.atan2(dz, dx);
      addBoxWithEdges(len, sec.depthM, sec.widthM, sec.material === 'acero' ? steelMat : concreteMat, g, len / 2, 0, 0);
      this.modelGroup.add(g);
    }

    for (const sl of project.slabs) {
      if (sl.points.length < 3) continue;
      const fl = floorMap.get(sl.floor);
      const comp = SPANISH_SLAB_COMPOSITES.find((c) => c.id === sl.compositeId) ?? SPANISH_SLAB_COMPOSITES[0];
      const sh = new THREE.Shape();
      sl.points.forEach(([x, y], i) => { if (i === 0) sh.moveTo(x, -y); else sh.lineTo(x, -y); });
      sh.closePath();
      const geo = new THREE.ExtrudeGeometry(sh, { depth: comp.thicknessM, bevelEnabled: false });
      geo.rotateX(-Math.PI / 2);
      const mesh = new THREE.Mesh(geo, sl.kind === 'roof' ? roofMat : concreteMat);
      mesh.position.y = sl.kind === 'roof' ? (fl?.elevationM ?? 0) : (fl?.elevationM ?? 0) - comp.thicknessM;
      mesh.castShadow = true; mesh.receiveShadow = true;
      this.modelGroup.add(mesh);
      const wire = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat);
      wire.position.copy(mesh.position);
      this.modelGroup.add(wire);
    }

    // Cached 2×2 km urban context
    const nextUrbKey = `${urbanContext?.key ?? 'none'}|${showUrbanRoads}|${showUrbanGreen}|${showUrbanWater}|${showUrbanBuildings}|${this.paperLight}`;
    if (nextUrbKey !== this.urbanCacheKey) {
      this.urbanCacheKey = nextUrbKey;
      this.rebuildUrban2Km(urbanContext, showUrbanRoads, showUrbanGreen, showUrbanWater, showUrbanBuildings);
    }

    // Cached imported external BIM/CAD/Topo/3D files
    const nextImpKey = importedLayers.map((l) => `${l.id}:${l.visible ? 1 : 0}`).join('|');
    if (nextImpKey !== this.importedCacheKey) {
      this.importedCacheKey = nextImpKey;
      this.rebuildImportedLayers(importedLayers);
    }

    // Cached parcel, WMS plane & Catastro neighbors
    const p = project.parcel;
    const span = p.active ? Math.max(p.widthM, p.depthM) : 28;
    const nextCtxKey = [
      p.active ? 1 : 0, p.refcat, p.neighbors.length, p.maxCorniceM,
      p.setbackFrontM, p.setbackSideM, showNeighbors ? 1 : 0,
      showNormGuides ? 1 : 0, mapUnderlay, ifcMode ? 1 : 0,
      this.paperLight ? 1 : 0, audit.outOfSetbackWallIds.size,
      urbanContext ? `${urbanContext.buildings.length}:${urbanContext.roads.length}` : '0',
    ].join('|');

    if (nextCtxKey !== this.contextCacheKey) {
      this.contextCacheKey = nextCtxKey;
      this.clearGroup(this.contextGroup);
      if (p.active && p.polygon.length >= 3) {
        const mkPoly = (pts: [number, number][]) => {
          const sh = new THREE.Shape();
          pts.forEach(([x, y], i) => { if (i === 0) sh.moveTo(x, -y); else sh.lineTo(x, -y); });
          sh.closePath();
          return sh;
        };

        if (mapUnderlay !== 'none') {
          const halfSpanM = Math.max(urbanContext ? 1050 : 65, Math.min(1800, span * 1.4));
          const wmsKey = `${p.refcat}|${mapUnderlay}|${Math.round(halfSpanM)}`;
          const spec = getSpainWmsOverlay(p.lat, p.lng, halfSpanM, mapUnderlay, 1280);
          if (spec) {
            if (this.wmsCacheKey !== wmsKey) {
              this.wmsCacheKey = wmsKey;
              if (this.wmsPlaneTex) { this.wmsPlaneTex.dispose(); this.wmsPlaneTex = null; }
              this.texLoader.setCrossOrigin('anonymous');
              this.texLoader.load(spec.url, (tex) => {
                if (this.disposed || this.wmsCacheKey !== wmsKey) { tex.dispose(); return; }
                tex.colorSpace = THREE.SRGBColorSpace;
                this.wmsPlaneTex = tex;
                this.contextCacheKey = '';
                if (this.lastSyncArgs) {
                  const a = this.lastSyncArgs;
                  this.syncBimProject(
                    a.project, a.audit, a.showNeighbors, a.showNormGuides, a.mapUnderlay, a.ifcMode,
                    a.urbanContext, a.showUrbanRoads, a.showUrbanGreen, a.showUrbanWater, a.showUrbanBuildings, a.importedLayers,
                  );
                }
              });
            }
            if (this.wmsPlaneTex) {
              const mapMesh = new THREE.Mesh(
                new THREE.PlaneGeometry(spec.worldW, spec.worldD),
                new THREE.MeshBasicMaterial({ map: this.wmsPlaneTex, transparent: true, opacity: mapUnderlay === 'pnoa' ? 0.9 : 0.68, depthWrite: false }),
              );
              mapMesh.rotation.x = -Math.PI / 2;
              mapMesh.position.y = -0.03;
              this.contextGroup.add(mapMesh);
            }
          }
        }

        const parcelGeo = new THREE.ExtrudeGeometry(mkPoly(p.polygon), { depth: 0.14, bevelEnabled: false });
        parcelGeo.rotateX(-Math.PI / 2);
        const pMesh = new THREE.Mesh(
          parcelGeo,
          new THREE.MeshStandardMaterial({
            color: ifcMode ? (this.paperLight ? '#bae6fd' : '#163042') : (this.paperLight ? '#fef3c7' : '#2c2517'),
            roughness: 0.85,
            transparent: true,
            opacity: mapUnderlay !== 'none' ? 0.42 : 0.72,
          }),
        );
        pMesh.position.y = 0.03;
        this.contextGroup.add(pMesh);
        const pWire = new THREE.LineSegments(new THREE.EdgesGeometry(parcelGeo), new THREE.LineBasicMaterial({ color: ifcMode ? '#0284c7' : '#c48f2d' }));
        pWire.position.y = 0.05;
        this.contextGroup.add(pWire);

        if (showNormGuides && audit.buildablePolygon.length >= 3) {
          const ok = audit.outOfSetbackWallIds.size === 0 && audit.maxDrawnHeightM <= p.maxCorniceM + 0.05;
          const envColor = ok ? '#0284c7' : '#e11d48';
          const envGeo = new THREE.ExtrudeGeometry(mkPoly(audit.buildablePolygon), { depth: p.maxCorniceM, bevelEnabled: false });
          envGeo.rotateX(-Math.PI / 2);
          this.contextGroup.add(new THREE.LineSegments(new THREE.EdgesGeometry(envGeo), new THREE.LineBasicMaterial({ color: envColor, transparent: true, opacity: 0.8 })));
          this.contextGroup.add(new THREE.Mesh(envGeo, new THREE.MeshBasicMaterial({ color: envColor, transparent: true, opacity: 0.06, depthWrite: false, side: THREE.DoubleSide })));
        }

        if (showNeighbors && p.neighbors.length > 0) {
          const nbMat = new THREE.MeshStandardMaterial({
            color: ifcMode ? (this.paperLight ? '#b8d7e8' : '#244761') : (this.paperLight ? '#d9e2ec' : '#2c374b'),
            roughness: 0.72,
            metalness: ifcMode ? 0.1 : 0.05,
          });
          const nbEdgeMat = new THREE.LineBasicMaterial({
            color: ifcMode ? (this.paperLight ? '#0369a1' : '#7dd3fc') : (this.paperLight ? '#475569' : '#94a3b8'),
            transparent: true, opacity: ifcMode ? 0.52 : 0.42,
          });
          const heavy = p.neighbors.length > 40;
          for (const nb of p.neighbors) {
            let geom: THREE.BufferGeometry;
            let px = nb.x, py = nb.heightM / 2, pz = nb.z;
            if (nb.polygon && nb.polygon.length >= 3) {
              geom = new THREE.ExtrudeGeometry(mkPoly(nb.polygon), { depth: nb.heightM, bevelEnabled: false });
              geom.rotateX(-Math.PI / 2);
              px = 0; py = 0; pz = 0;
            } else {
              geom = new THREE.BoxGeometry(nb.w, nb.heightM, nb.d);
            }
            const m = new THREE.Mesh(geom, nbMat);
            m.position.set(px, py, pz);
            m.castShadow = !heavy; m.receiveShadow = true;
            this.contextGroup.add(m);
            const w = new THREE.LineSegments(new THREE.EdgesGeometry(geom, 24), nbEdgeMat);
            w.position.set(px, py, pz);
            this.contextGroup.add(w);
          }
        }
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
      if (this.camera.position.distanceTo(this.desiredPos) < 0.06) this.lerping = false;
    }
    this.controls.update();
    const camDist = this.camera.position.distanceTo(this.controls.target);
    this.gridMat.uniforms.uCamDist.value = camDist;
    this.renderer.render(this.scene, this.camera);
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.resizeObs.disconnect();
    this.clearGroup(this.modelGroup);
    this.clearGroup(this.contextGroup);
    this.clearGroup(this.urbanGroup);
    this.clearGroup(this.importedGroup);
    this.clearGroup(this.baseGroup);
    this.facadeTex.dispose();
    this.gridMat.dispose();
    if (this.wmsPlaneTex) this.wmsPlaneTex.dispose();
    this.envRT.dispose();
    this.pmrem.dispose();
    this.controls.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
