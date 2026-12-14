import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Language, ThemeMode, WorkItem } from '@/types/harq';
import worldCountriesData from '@/data/worldCountries.json';

interface WorldCountry {
  i: string; // ISO_A2
  n: string; // Name
  p: number[][][][]; // MultiPolygon outer rings: [poly][ring][pt(lng,lat)]
}

export type GlobeZoomTier = 'global' | 'country' | 'city';

export interface GlobeClusterNode {
  key: string;
  kind: 'country' | 'city' | 'work';
  lat: number;
  lng: number;
  label: string;
  sublabel?: string;
  works: WorkItem[];
  readyCount: number;
  pendingCount: number;
  work?: WorkItem;
}

export interface GlobeSceneOptions {
  theme: ThemeMode;
  lang: Language;
  works: WorkItem[];
  onSelectWork: (work: WorkItem) => void;
  onTierChange?: (tier: GlobeZoomTier, distance: number) => void;
}

const GLOBE_RADIUS = 1.0;

/** Convert geographic (lat, lng) in degrees to a 3D unit vector on Three.js SphereGeometry UV convention */
export function latLngToVec3(lat: number, lng: number, radius = GLOBE_RADIUS): THREE.Vector3 {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lng + 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  return new THREE.Vector3(x, y, z);
}

/** Great-circle angular distance in degrees between two (lat, lng) points */
function angularDeg(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const r1 = THREE.MathUtils.degToRad(lat1);
  const r2 = THREE.MathUtils.degToRad(lat2);
  const dLat = r2 - r1;
  const dLng = THREE.MathUtils.degToRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(r1) * Math.cos(r2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return THREE.MathUtils.radToDeg(2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a))));
}

export class GlobeScene {
  private container: HTMLElement;
  private overlayEl: HTMLDivElement;
  private leaderSvg: SVGSVGElement;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;

  private globeMesh: THREE.Mesh;
  private globeMat: THREE.MeshStandardMaterial;
  private borderLines: THREE.LineSegments | null = null;
  private atmoMesh: THREE.Mesh;
  private atmoMat: THREE.ShaderMaterial;
  private globeTex: THREE.CanvasTexture | null = null;

  private countries: WorldCountry[] = [];
  private works: WorkItem[] = [];
  private theme: ThemeMode;
  private lang: Language;
  private selectedWorkId: string | null = null;
  private opts: GlobeSceneOptions;

  private currentTier: GlobeZoomTier = 'global';
  private activeNodes: GlobeClusterNode[] = [];
  private nodeEls = new Map<string, HTMLButtonElement>();
  private nodePositions = new Map<string, THREE.Vector3>();

  private flyTween: {
    fromDir: THREE.Vector3;
    toDir: THREE.Vector3;
    fromDist: number;
    toDist: number;
    start: number;
    dur: number;
  } | null = null;

  private autoRotateIdle = false;
  private resizeObs: ResizeObserver;
  private disposed = false;

  constructor(container: HTMLElement, opts: GlobeSceneOptions) {
    this.container = container;
    this.opts = opts;
    this.theme = opts.theme;
    this.lang = opts.lang;
    this.works = opts.works;

    const w = container.clientWidth || 960;
    const h = container.clientHeight || 640;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(w, h);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    container.appendChild(this.renderer.domElement);

    // SVG layer for ultra-crisp spiderfy hairline leaders (strictly below UI HUD z-20/z-30!)
    this.leaderSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    Object.assign(this.leaderSvg.style, {
      position: 'absolute',
      inset: '0',
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
      overflow: 'hidden',
      zIndex: '4',
    });
    container.appendChild(this.leaderSvg);

    // Crisp retina HTML marker overlay (60fps GPU translate3d updates, strictly below UI HUD z-20/z-30!)
    this.overlayEl = document.createElement('div');
    Object.assign(this.overlayEl.style, {
      position: 'absolute',
      inset: '0',
      pointerEvents: 'none',
      overflow: 'hidden',
      zIndex: '5',
    });
    container.appendChild(this.overlayEl);

    this.camera = new THREE.PerspectiveCamera(36, w / h, 0.04, 100);
    // Initial editorial framing: Europe & Mediterranean centerpiece at global distance
    const initDir = latLngToVec3(41.5, 11.0, 1).normalize();
    this.camera.position.copy(initDir.multiplyScalar(3.35));

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enablePan = false;
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.065;
    this.controls.minDistance = 1.15;
    this.controls.maxDistance = 4.65;
    this.controls.zoomSpeed = 0.85;
    this.controls.rotateSpeed = 0.55;
    this.controls.addEventListener('start', () => {
      this.flyTween = null;
      this.autoRotateIdle = false;
    });

    // Architectural studio lighting (pure monochrome daylight + soft fill)
    const amb = new THREE.AmbientLight(0xffffff, 0.88);
    const key = new THREE.DirectionalLight(0xffffff, 1.35);
    key.position.set(4.5, 3.2, 5.2);
    const rim = new THREE.DirectionalLight(0xdbeafe, 0.52);
    rim.position.set(-5.0, -1.8, -4.0);
    this.scene.add(amb, key, rim);

    // Base Earth Sphere
    const sphereGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 96, 64);
    this.globeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.78,
      metalness: 0.06,
    });
    this.globeMesh = new THREE.Mesh(sphereGeo, this.globeMat);
    this.scene.add(this.globeMesh);

    // Delicate silver-platinum atmospheric Fresnel rim halo (Apple monochrome aesthetic)
    this.atmoMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(this.theme === 'dark' ? 0xd4d4d8 : 0x52525b) },
        uStrength: { value: this.theme === 'dark' ? 0.42 : 0.22 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uStrength;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          float rim = pow(clamp(0.66 - dot(vNormal, vViewDir), 0.0, 1.0), 3.0);
          gl_FragColor = vec4(uColor, rim * uStrength);
        }
      `,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });
    this.atmoMesh = new THREE.Mesh(new THREE.SphereGeometry(GLOBE_RADIUS * 1.06, 64, 48), this.atmoMat);
    this.scene.add(this.atmoMesh);

    this.countries = worldCountriesData as WorldCountry[];
    this.applyThemeBackground();
    this.renderCartographyTexture();
    this.build3DVectorCoastlines();
    this.rebuildClusters(true);

    this.resizeObs = new ResizeObserver(() => this.resize());
    this.resizeObs.observe(container);
    this.renderer.setAnimationLoop(this.loop);
  }

  private applyThemeBackground() {
    const dark = this.theme === 'dark';
    this.scene.background = new THREE.Color(dark ? 0x06070a : 0xf2f3f6);
    this.atmoMat.uniforms.uColor.value.setHex(dark ? 0xe4e4e7 : 0x52525b);
    this.atmoMat.uniforms.uStrength.value = dark ? 0.38 : 0.18;
    if (this.borderLines) {
      const mat = this.borderLines.material as THREE.LineBasicMaterial;
      mat.color.setHex(dark ? 0xd4d4d8 : 0x27272a);
      mat.opacity = dark ? 0.34 : 0.32;
    }
  }

  private renderCartographyTexture() {
    const W = 4096;
    const H = 2048;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d')!;
    const dark = this.theme === 'dark';

    // 1. Refined architectural ocean base
    const oceanGrad = ctx.createLinearGradient(0, 0, 0, H);
    if (dark) {
      oceanGrad.addColorStop(0, '#090b10');
      oceanGrad.addColorStop(0.5, '#0c0f15');
      oceanGrad.addColorStop(1, '#090b10');
    } else {
      oceanGrad.addColorStop(0, '#dfe3ea');
      oceanGrad.addColorStop(0.5, '#e8ebef');
      oceanGrad.addColorStop(1, '#dfe3ea');
    }
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. Subtle architectural lat/lng graticule (every 15 deg)
    ctx.strokeStyle = dark ? 'rgba(255,255,255,0.055)' : 'rgba(15,23,42,0.065)';
    ctx.lineWidth = 1.2;
    for (let lng = -180; lng <= 180; lng += 15) {
      const x = ((lng + 180) / 360) * W;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let lat = -75; lat <= 75; lat += 15) {
      const y = ((90 - lat) / 180) * H;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    // Equator hairline accent
    ctx.strokeStyle = dark ? 'rgba(255,255,255,0.11)' : 'rgba(15,23,42,0.13)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, H / 2);
    ctx.lineTo(W, H / 2);
    ctx.stroke();

    // 3. Real Natural Earth 110m countries (crisp monochrome landmass fill + borders)
    if (this.countries.length > 0) {
      // Highlight countries that contain at least 1 indexed architectural work slightly brighter
      const activeIsos = new Set(this.works.map((w) => w.countryCode));

      for (const c of this.countries) {
        const hasWorks = activeIsos.has(c.i);
        ctx.fillStyle = dark
          ? hasWorks
            ? '#2a2f3a'
            : '#1a1e26'
          : hasWorks
            ? '#ffffff'
            : '#f5f6f8';
        ctx.strokeStyle = dark
          ? hasWorks
            ? 'rgba(244,244,245,0.34)'
            : 'rgba(212,212,216,0.18)'
          : hasWorks
            ? 'rgba(24,24,27,0.42)'
            : 'rgba(24,24,27,0.20)';
        ctx.lineWidth = hasWorks ? 1.8 : 1.1;

        for (const poly of c.p) {
          ctx.beginPath();
          for (const ring of poly) {
            if (ring.length < 2) continue;
            for (let k = 0; k < ring.length; k++) {
              const x = ((ring[k][0] + 180) / 360) * W;
              const y = ((90 - ring[k][1]) / 180) * H;
              if (k === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.closePath();
          }
          ctx.fill();
          ctx.stroke();
        }
      }
    }

    if (this.globeTex) this.globeTex.dispose();
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    tex.needsUpdate = true;
    this.globeTex = tex;
    this.globeMat.map = tex;
    this.globeMat.needsUpdate = true;
  }

  private build3DVectorCoastlines() {
    if (this.borderLines) {
      this.scene.remove(this.borderLines);
      this.borderLines.geometry.dispose();
      (this.borderLines.material as THREE.Material).dispose();
      this.borderLines = null;
    }

    const verts: number[] = [];
    const r = GLOBE_RADIUS * 1.0018;
    for (const c of this.countries) {
      for (const poly of c.p) {
        for (const ring of poly) {
          for (let k = 0; k < ring.length - 1; k++) {
            const [lngA, latA] = ring[k];
            const [lngB, latB] = ring[k + 1];
            // Skip antimeridian wrap jumps
            if (Math.abs(lngB - lngA) > 150) continue;
            const a = latLngToVec3(latA, lngA, r);
            const b = latLngToVec3(latB, lngB, r);
            verts.push(a.x, a.y, a.z, b.x, b.y, b.z);
          }
        }
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    const dark = this.theme === 'dark';
    const mat = new THREE.LineBasicMaterial({
      color: dark ? 0xd4d4d8 : 0x27272a,
      transparent: true,
      opacity: dark ? 0.34 : 0.32,
    });
    this.borderLines = new THREE.LineSegments(geo, mat);
    this.scene.add(this.borderLines);
  }

  private getTierForDistance(dist: number): GlobeZoomTier {
    if (dist > 2.85) return 'global';
    if (dist > 1.72) return 'country';
    return 'city';
  }

  /**
   * 3-Tier Progressive Semantic Clustering:
   * - global  (dist > 2.85): 1 clean count badge per country, UNLESS works in a large country are >10 deg (~1,100 km) apart
   * - country (1.72..2.85):  expands into cities; single-work cities show their exact Green/Red work pin immediately
   * - city    (dist <= 1.72): unpacks every individual work onto its real GPS pin (with screen-space micro-spiderfy if colliding)
   */
  private computeClusters(tier: GlobeZoomTier): GlobeClusterNode[] {
    const nodes: GlobeClusterNode[] = [];

    if (tier === 'global') {
      // Group by countryCode, splitting distant regions (> 10 deg apart in huge countries like China/USA/Russia)
      const byCountry = new Map<string, WorkItem[]>();
      for (const w of this.works) {
        const list = byCountry.get(w.countryCode) ?? [];
        list.push(w);
        byCountry.set(w.countryCode, list);
      }

      byCountry.forEach((items, cc) => {
        const subGroups: WorkItem[][] = [];
        for (const item of items) {
          let placed = false;
          for (const g of subGroups) {
            const ref = g[0];
            if (angularDeg(ref.lat, ref.lng, item.lat, item.lng) <= 10.5) {
              g.push(item);
              placed = true;
              break;
            }
          }
          if (!placed) subGroups.push([item]);
        }

        subGroups.forEach((group, gIdx) => {
          const avgLat = group.reduce((s, x) => s + x.lat, 0) / group.length;
          const avgLng = group.reduce((s, x) => s + x.lng, 0) / group.length;
          const ready = group.filter((x) => x.hasFull3DStudio).length;
          const pending = group.length - ready;
          if (group.length === 1) {
            const w = group[0];
            nodes.push({
              key: `g-work-${w.id}`,
              kind: 'work',
              lat: w.lat,
              lng: w.lng,
              label: w.country[this.lang],
              sublabel: w.title[this.lang],
              works: group,
              readyCount: ready,
              pendingCount: pending,
              work: w,
            });
          } else {
            nodes.push({
              key: `g-country-${cc}-${gIdx}`,
              kind: 'country',
              lat: avgLat,
              lng: avgLng,
              label: group[0].country[this.lang],
              works: group,
              readyCount: ready,
              pendingCount: pending,
            });
          }
        });
      });
    } else if (tier === 'country') {
      // Group by metropolitan proximity (<= 0.75 deg ~ 80 km) within each country so e.g. Paris/Versailles/Poissy or Rome stay clean until city zoom!
      const byCountry = new Map<string, WorkItem[]>();
      for (const w of this.works) {
        const list = byCountry.get(w.countryCode) ?? [];
        list.push(w);
        byCountry.set(w.countryCode, list);
      }

      byCountry.forEach((items, cc) => {
        const metroGroups: WorkItem[][] = [];
        for (const item of items) {
          let placed = false;
          for (const g of metroGroups) {
            if (angularDeg(g[0].lat, g[0].lng, item.lat, item.lng) <= 0.75) {
              g.push(item);
              placed = true;
              break;
            }
          }
          if (!placed) metroGroups.push([item]);
        }

        metroGroups.forEach((group, mIdx) => {
          const avgLat = group.reduce((s, x) => s + x.lat, 0) / group.length;
          const avgLng = group.reduce((s, x) => s + x.lng, 0) / group.length;
          const ready = group.filter((x) => x.hasFull3DStudio).length;
          const pending = group.length - ready;
          if (group.length === 1) {
            const w = group[0];
            nodes.push({
              key: `c-work-${w.id}`,
              kind: 'work',
              lat: w.lat,
              lng: w.lng,
              label: w.city[this.lang],
              sublabel: w.title[this.lang],
              works: group,
              readyCount: ready,
              pendingCount: pending,
              work: w,
            });
          } else {
            // Prefer capital/major hub name when Paris is in the metro group
            const primary = group.find((x) => x.city.es === 'París' || x.city.es === 'Roma' || x.city.es === 'Atenas') ?? group[0];
            nodes.push({
              key: `c-city-${cc}-${mIdx}`,
              kind: 'city',
              lat: avgLat,
              lng: avgLng,
              label: primary.city[this.lang],
              works: group,
              readyCount: ready,
              pendingCount: pending,
            });
          }
        });
      });
    } else {
      // Exact individual monuments
      for (const w of this.works) {
        const ready = w.hasFull3DStudio ? 1 : 0;
        nodes.push({
          key: `w-${w.id}`,
          kind: 'work',
          lat: w.lat,
          lng: w.lng,
          label: w.title[this.lang],
          sublabel: w.city[this.lang],
          works: [w],
          readyCount: ready,
          pendingCount: 1 - ready,
          work: w,
        });
      }
    }

    return nodes;
  }

  private rebuildClusters(force = false) {
    const dist = this.camera.position.length();
    const nextTier = this.getTierForDistance(dist);
    if (!force && nextTier === this.currentTier) return;
    this.currentTier = nextTier;
    this.opts.onTierChange?.(nextTier, dist);

    this.activeNodes = this.computeClusters(nextTier);
    this.overlayEl.innerHTML = '';
    this.nodeEls.clear();
    this.nodePositions.clear();

    const dark = this.theme === 'dark';

    for (const node of this.activeNodes) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.style.position = 'absolute';
      btn.style.left = '0';
      btn.style.top = '0';
      btn.style.pointerEvents = 'auto';
      btn.style.cursor = 'pointer';
      btn.style.willChange = 'transform, opacity';
      btn.style.transition = 'opacity 180ms ease';

      if (node.kind === 'work' && node.work) {
        const isReady = Boolean(node.work.hasFull3DStudio);
        const isSel = this.selectedWorkId === node.work.id;
        const dotColor = isReady ? '#22c55e' : '#ef4444';
        const ringGlow = isReady
          ? '0 0 0 3px rgba(34,197,94,0.28), 0 0 14px rgba(34,197,94,0.55)'
          : '0 0 0 3px rgba(239,68,68,0.26), 0 0 12px rgba(239,68,68,0.45)';
        const showTitle = nextTier !== 'global' || this.works.length <= 6;
        const baseTitle = node.label.split('(')[0].trim();
        const shortLabel =
          nextTier === 'city' && baseTitle.length > 28
            ? `${baseTitle.slice(0, 27).replace(/\s+\S*$/, '')}…`
            : baseTitle;

        btn.title = node.sublabel ? `${node.sublabel} — ${node.label}` : node.label;
        btn.className = 'group flex items-center gap-1.5 focus:outline-none';
        btn.innerHTML = `
          <span data-dot="1" style="
            width:${isSel ? 14 : 11}px;
            height:${isSel ? 14 : 11}px;
            border-radius:9999px;
            background:${dotColor};
            border:2px solid ${dark ? '#09090b' : '#ffffff'};
            box-shadow:${ringGlow};
            display:inline-block;
            flex-shrink:0;
            transition:transform 160ms ease;
          " class="group-hover:scale-125"></span>
          <span data-pill="1" style="
            padding:2.5px 8px;
            border-radius:9999px;
            font-size:10.5px;
            font-weight:600;
            letter-spacing:0.01em;
            white-space:nowrap;
            backdrop-filter:blur(10px);
            background:${isSel ? (dark ? 'rgba(255,255,255,0.96)' : 'rgba(9,9,11,0.94)') : (dark ? 'rgba(9,10,14,0.86)' : 'rgba(255,255,255,0.94)')};
            color:${isSel ? (dark ? '#09090b' : '#ffffff') : (dark ? '#f4f4f5' : '#09090b')};
            border:1px solid ${isSel ? dotColor : (dark ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.14)')};
            box-shadow:0 4px 14px rgba(0,0,0,0.32);
          ">${showTitle ? shortLabel : `${node.label} · 1`}</span>
        `;
        btn.onclick = (ev) => {
          ev.stopPropagation();
          this.selectedWorkId = node.work!.id;
          this.flyTo(node.work!.lat, node.work!.lng, Math.min(this.camera.position.length(), 1.52));
          this.rebuildClusters(true);
          this.opts.onSelectWork(node.work!);
        };
      } else {
        // Country or City Cluster Badge with split Green / Red status ring
        const count = node.works.length;
        const greenPct = Math.round((node.readyCount / Math.max(1, count)) * 100);
        const ringBg =
          node.readyCount > 0 && node.pendingCount > 0
            ? `conic-gradient(#22c55e 0% ${greenPct}%, #ef4444 ${greenPct}% 100%)`
            : node.readyCount > 0
              ? '#22c55e'
              : '#ef4444';

        btn.className = 'group flex items-center gap-1.5 focus:outline-none';
        btn.innerHTML = `
          <span style="
            padding:2px;
            border-radius:9999px;
            background:${ringBg};
            box-shadow:0 4px 18px rgba(0,0,0,0.42);
            display:inline-flex;
            align-items:center;
            justify-content:center;
            transition:transform 180ms ease;
          " class="group-hover:scale-110">
            <span style="
              min-width:${node.kind === 'country' ? 26 : 24}px;
              height:${node.kind === 'country' ? 26 : 24}px;
              padding:0 6px;
              border-radius:9999px;
              background:${dark ? '#0a0b0f' : '#ffffff'};
              color:${dark ? '#ffffff' : '#09090b'};
              font-size:11px;
              font-weight:700;
              font-family:ui-monospace,SFMono-Regular,Menlo,monospace;
              display:inline-flex;
              align-items:center;
              justify-content:center;
            ">${count}</span>
          </span>
          <span style="
            padding:3px 9px;
            border-radius:9999px;
            font-size:10.5px;
            font-weight:600;
            letter-spacing:0.02em;
            white-space:nowrap;
            backdrop-filter:blur(10px);
            background:${dark ? 'rgba(9,10,14,0.82)' : 'rgba(255,255,255,0.92)'};
            color:${dark ? '#f4f4f5' : '#09090b'};
            border:1px solid ${dark ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.14)'};
            box-shadow:0 4px 14px rgba(0,0,0,0.25);
          ">${node.label}</span>
        `;
        btn.onclick = (ev) => {
          ev.stopPropagation();
          const targetDist = node.kind === 'country' ? 2.18 : 1.32;
          this.flyTo(node.lat, node.lng, targetDist);
        };
      }

      this.overlayEl.appendChild(btn);
      this.nodeEls.set(node.key, btn);
      this.nodePositions.set(node.key, latLngToVec3(node.lat, node.lng, GLOBE_RADIUS * 1.006));
    }
  }

  private updateOverlayProjection() {
    const w = this.container.clientWidth || 1;
    const h = this.container.clientHeight || 1;
    const camPos = this.camera.position;
    const camDir = camPos.clone().normalize();
    const dist = camPos.length();

    // Dynamic tier transition as user zooms smoothly
    const tier = this.getTierForDistance(dist);
    if (tier !== this.currentTier) {
      this.rebuildClusters(true);
    }

    // Scale rotation sensitivity gently with zoom level for precision city navigation
    this.controls.rotateSpeed = THREE.MathUtils.clamp((dist - 1.05) * 0.28, 0.08, 0.6);

    interface Projected {
      key: string;
      sx: number;
      sy: number;
      ax: number;
      ay: number;
      visible: boolean;
      zOrder: number;
      alignLeft: boolean; // true = pill extends LEFT from dot (cartographic fan!)
    }

    const projected: Projected[] = [];
    const tmp = new THREE.Vector3();

    for (const node of this.activeNodes) {
      const worldPt = this.nodePositions.get(node.key);
      if (!worldPt) continue;
      const normal = worldPt.clone().normalize();
      const dot = normal.dot(camDir);
      // Horizon occlusion cutoff (accounts for perspective horizon at distance d: cos(theta) = R / d)
      const horizonCos = Math.min(0.92, (GLOBE_RADIUS / Math.max(1.02, dist)) * 0.88);
      if (dot < horizonCos) {
        projected.push({ key: node.key, sx: 0, sy: 0, ax: 0, ay: 0, visible: false, zOrder: 0, alignLeft: false });
        continue;
      }
      tmp.copy(worldPt).project(this.camera);
      const sx = (tmp.x * 0.5 + 0.5) * w;
      const sy = (-tmp.y * 0.5 + 0.5) * h;
      const onScreen = sx > -140 && sx < w + 140 && sy > 66 && sy < h - 24 && tmp.z < 1;
      projected.push({ key: node.key, sx, sy, ax: sx, ay: sy, visible: onScreen, zOrder: Math.round(dot * 100), alignLeft: false });
    }

    // Cartographic radial spiderfy ONLY at City Zoom (dist <= 1.72) so dense hubs (Rome 7, Athens 2) fan outward cleanly without EVER moving countries/cities at far zoom!
    const leaders: string[] = [];
    if (this.currentTier === 'city') {
      const vis = projected.filter((p) => p.visible);
      const threshold = 44;
      const visited = new Set<number>();

      for (let i = 0; i < vis.length; i++) {
        if (visited.has(i)) continue;
        const cluster = [i];
        visited.add(i);
        for (let j = i + 1; j < vis.length; j++) {
          if (visited.has(j)) continue;
          if (Math.hypot(vis[j].ax - vis[i].ax, vis[j].ay - vis[i].ay) < threshold) {
            cluster.push(j);
            visited.add(j);
          }
        }
        if (cluster.length > 1) {
          const cx = cluster.reduce((s, idx) => s + vis[idx].ax, 0) / cluster.length;
          const cy = cluster.reduce((s, idx) => s + vis[idx].ay, 0) / cluster.length;
          const radX = Math.min(135, 62 + cluster.length * 10);
          const radY = Math.min(115, 50 + cluster.length * 9);
          const strokeColor = this.theme === 'dark' ? 'rgba(255,255,255,0.34)' : 'rgba(9,9,11,0.30)';
          cluster.forEach((idx, k) => {
            const angle = -Math.PI * 0.72 + (k / cluster.length) * Math.PI * 2;
            const dx = Math.cos(angle) * radX;
            const dy = Math.sin(angle) * radY;
            vis[idx].sx = cx + dx;
            vis[idx].sy = cy + dy;
            vis[idx].alignLeft = dx < -8;
            leaders.push(
              `<line x1="${vis[idx].ax.toFixed(1)}" y1="${vis[idx].ay.toFixed(1)}" x2="${vis[idx].sx.toFixed(1)}" y2="${vis[idx].sy.toFixed(1)}" stroke="${strokeColor}" stroke-width="1" stroke-dasharray="2 2" />` +
                `<circle cx="${vis[idx].ax.toFixed(1)}" cy="${vis[idx].ay.toFixed(1)}" r="2.2" fill="${strokeColor}" />`,
            );
          });
        }
      }
    }

    this.leaderSvg.innerHTML = leaders.join('');

    for (const p of projected) {
      const el = this.nodeEls.get(p.key);
      if (!el) continue;
      if (!p.visible) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
      } else {
        el.style.opacity = '1';
        el.style.pointerEvents = 'auto';
        el.style.zIndex = String(1 + Math.min(10, Math.floor(p.zOrder / 10)));
        el.style.flexDirection = p.alignLeft ? 'row-reverse' : 'row';
        el.style.transform = p.alignLeft
          ? `translate3d(${p.sx.toFixed(1)}px, ${p.sy.toFixed(1)}px, 0) translate(calc(-100% + 7px), -50%)`
          : `translate3d(${p.sx.toFixed(1)}px, ${p.sy.toFixed(1)}px, 0) translate(-7px, -50%)`;
      }
    }
  }

  // ───────────────────────────── PUBLIC API ─────────────────────────────

  public setWorks(works: WorkItem[]) {
    this.works = works;
    this.renderCartographyTexture();
    this.rebuildClusters(true);
  }

  public setTheme(theme: ThemeMode) {
    if (this.theme === theme) return;
    this.theme = theme;
    this.applyThemeBackground();
    this.renderCartographyTexture();
    this.rebuildClusters(true);
  }

  public setLang(lang: Language) {
    if (this.lang === lang) return;
    this.lang = lang;
    this.rebuildClusters(true);
  }

  public setSelectedWorkId(id: string | null) {
    this.selectedWorkId = id;
    this.rebuildClusters(true);
  }

  public flyTo(lat: number, lng: number, targetDist = 2.15) {
    const fromDist = this.camera.position.length();
    const fromDir = this.camera.position.clone().normalize();
    const toDir = latLngToVec3(lat, lng, 1).normalize();
    this.flyTween = {
      fromDir,
      toDir,
      fromDist,
      toDist: THREE.MathUtils.clamp(targetDist, this.controls.minDistance, this.controls.maxDistance),
      start: performance.now(),
      dur: 820,
    };
  }

  public zoomBy(factor: number) {
    const cur = this.camera.position.length();
    const next = THREE.MathUtils.clamp(cur * factor, this.controls.minDistance, this.controls.maxDistance);
    const dir = this.camera.position.clone().normalize();
    this.flyTween = {
      fromDir: dir,
      toDir: dir.clone(),
      fromDist: cur,
      toDist: next,
      start: performance.now(),
      dur: 340,
    };
  }

  public resetGlobalView() {
    this.selectedWorkId = null;
    this.flyTo(41.5, 11.0, 3.35);
    this.rebuildClusters(true);
  }

  private resize() {
    if (this.disposed) return;
    const w = this.container.clientWidth || 800;
    const h = this.container.clientHeight || 600;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private loop = () => {
    if (this.disposed) return;

    if (this.flyTween) {
      const f = Math.min(1, (performance.now() - this.flyTween.start) / this.flyTween.dur);
      const ease = f < 0.5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2;
      // Spherical linear interpolation (SLERP) around the globe surface!
      const q = new THREE.Quaternion().setFromUnitVectors(this.flyTween.fromDir, this.flyTween.toDir);
      const qStep = new THREE.Quaternion().slerpQuaternions(new THREE.Quaternion(), q, ease);
      const dir = this.flyTween.fromDir.clone().applyQuaternion(qStep).normalize();
      const dist = THREE.MathUtils.lerp(this.flyTween.fromDist, this.flyTween.toDist, ease);
      this.camera.position.copy(dir.multiplyScalar(dist));
      if (f >= 1) this.flyTween = null;
    } else if (this.autoRotateIdle) {
      this.camera.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.0008);
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    this.updateOverlayProjection();
  };

  public dispose() {
    this.disposed = true;
    this.renderer.setAnimationLoop(null);
    this.resizeObs.disconnect();
    this.controls.dispose();
    this.globeTex?.dispose();
    this.globeMesh.geometry.dispose();
    this.globeMat.dispose();
    this.atmoMesh.geometry.dispose();
    this.atmoMat.dispose();
    if (this.borderLines) {
      this.borderLines.geometry.dispose();
      (this.borderLines.material as THREE.Material).dispose();
    }
    this.renderer.dispose();
    this.renderer.domElement.remove();
    this.leaderSvg.remove();
    this.overlayEl.remove();
  }
}
