import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { X, Compass, Layers, Ruler, RotateCcw, ArrowUpRight, AlertTriangle, ShieldCheck, Box } from 'lucide-react';
import type { Language } from '@/types/harq';
import type { V5OfflinedLandmark } from '@/data/v5Data';
import { disposeObject } from '@/utils/disposeScene';
import { probeRenderBackend, formatBackendBadge, type BackendCapabilities } from '@/three/webgpuSupport';

import { StudioInstrument } from './StudioInstrument';
import type { LocalGLB } from './LocalModel';

interface V5ModelViewerProps {
  landmark: V5OfflinedLandmark | LocalGLB;
  lang: Language;
  onClose: () => void;
  onOpenHarqWork?: (workId: string) => void;
  onOpenHarq3D?: (workId: string) => void;
}

const PREF_KEY = 'harq_v5_preferred_version';

function readPreferredMap(): Record<string, 'harq' | 'offlined'> {
  try {
    return JSON.parse(localStorage.getItem(PREF_KEY) || '{}') as Record<string, 'harq' | 'offlined'>;
  } catch {
    return {};
  }
}

export const V5ModelViewer: React.FC<V5ModelViewerProps> = ({
  landmark,
  lang,
  onClose,
  onOpenHarqWork,
  onOpenHarq3D,
}) => {
  const es = lang === 'es';
  const mountRef = useRef<HTMLDivElement | null>(null);
  const clipPlaneRef = useRef<THREE.Plane>(new THREE.Plane(new THREE.Vector3(0, -1, 0), 1000));
  const modelBoundsRef = useRef<{ minY: number; maxY: number }>({ minY: 0, maxY: 50 });
  const scaleFigureRef = useRef<THREE.Group | null>(null);
  const modelGroupRef = useRef<THREE.Group | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const aimSun = useRef<((angle: number) => void) | null>(null);
  const [lightAngle, setLightAngle] = useState(49);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [dims, setDims] = useState<{ w: number; d: number; h: number } | null>(null);
  const [cutPct, setCutPct] = useState(100);
  const [explodePct, setExplodePct] = useState(0);
  const [xray, setXray] = useState(false);
  const [showScale, setShowScale] = useState(landmark.qid !== 'belem');
  const [backendCap, setBackendCap] = useState<BackendCapabilities | null>(null);
  const [preferred, setPreferred] = useState<'harq' | 'offlined'>(() => {
    const map = readPreferredMap();
    return map[landmark.harqWorkId || landmark.qid] ?? (landmark.harqHas3D ? 'harq' : 'offlined');
  });

  const local = 'buffer' in landmark;
  const [credit,setCredit] = useState(local ? landmark.credit : '');
  const curated = local || landmark.modelPath.startsWith('assets/v6/');
  const isGiza = landmark.qid === 'Q37200' || (!local && Boolean(landmark.desmontable));

  useEffect(() => {
    probeRenderBackend().then(setBackendCap).catch(() => {});
  }, []);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    let cancelled = false;
    setLoading(true);
    setProgress(0);
    setCutPct(100);
    setExplodePct(0);
    setLightAngle(49);
    setXray(false);
    setShowScale(landmark.qid !== 'belem');
    setError(null);

    const width = Math.max(el.clientWidth, 320);
    const height = Math.max(el.clientHeight, 1);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.localClippingEnabled = true;
    // Bake the sun's depth pass only when the model, section or exploded view changes.
    const detailed = local ? landmark.bytes > 5_000_000 : landmark.triangles > 400000;
    const gate=landmark.qid==='nara';
    const siteDetail=landmark.qid==='tiantan' || landmark.qid==='bangor' || gate;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    if (detailed) renderer.setPixelRatio(Math.min(1.25,devicePixelRatio));
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#100f0e');
    if (curated) {
      const strip = document.createElement('canvas');
      strip.width=2; strip.height=256;
      const ctx=strip.getContext('2d')!;
      const gradient=ctx.createLinearGradient(0,0,0,256);
      gradient.addColorStop(0,'#768d9d'); gradient.addColorStop(.54,'#ded4bf'); gradient.addColorStop(1,'#b3a184');
      ctx.fillStyle=gradient;ctx.fillRect(0,0,2,256);
      const backdrop=new THREE.CanvasTexture(strip);
      backdrop.colorSpace=THREE.SRGBColorSpace;
      scene.background=backdrop;
    }
    // Fog density is calibrated dynamically once the model bounding box loads so large plateaus (e.g. Giza 1.1 km) stay crisp.
    scene.fog = new THREE.FogExp2('#090b10', 0.00018);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.2, 24000);
    camera.position.set(120, 75, 130);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI * 0.495;
    controlsRef.current = controls;

    // Warm architectural key + cool sky bounce
    scene.add(new THREE.HemisphereLight('#ecf3ff', '#a99076', curated ? 1.53 : 1.14));
    const sun = new THREE.DirectionalLight('#ffecd2', 2.4);
    sun.position.set(180, 260, 140);
    sun.castShadow = true;
    sun.shadow.mapSize.set(width<650||detailed?1024:2048, width<650||detailed?1024:2048);
    scene.add(sun);
    const rim = new THREE.DirectionalLight('#6b8fb3', 0.6);
    rim.position.set(-140, 90, -160);
    scene.add(rim);

    // Subtle ground grid + compass north indicator
    const grid = new THREE.GridHelper(320, 32, '#c48a5a', '#1f2630');
    grid.position.y = -0.05;
    (grid.material as THREE.Material).opacity = 0.35;
    (grid.material as THREE.Material).transparent = true;
    scene.add(grid);

    // 1.75 m human scale silhouette (placed beside model bounding box)
    const fig = new THREE.Group();
    const figMat = new THREE.MeshStandardMaterial({ color: '#e4c587', roughness: 0.4, metalness: 0.1 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.05, 6, 12), figMat);
    body.position.y = 0.78;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), figMat);
    head.position.y = 1.61;
    fig.add(body, head);
    fig.visible = showScale;
    scene.add(fig);
    scaleFigureRef.current = fig;

    const resources = new THREE.LoadingManager();
    if(local) resources.setURLModifier(url => {
      if (/^(blob:|data:)/i.test(url)) return url;
      throw new Error('External GLB resources are disabled.');
    });
    const loader = new GLTFLoader(resources);
    const draco = new DRACOLoader();
    draco.setDecoderPath('./assets/v5/draco/');
    loader.setDRACOLoader(draco);
    loader.setMeshoptDecoder(MeshoptDecoder);

    const modelGroup = new THREE.Group();
    scene.add(modelGroup);
    modelGroupRef.current = modelGroup;

    const request = local ? loader.parseAsync(landmark.buffer, '') :
      loader.loadAsync('./'+landmark.modelPath, ev => {
        if (!cancelled && ev.total > 0) setProgress(Math.round((ev.loaded / ev.total) * 100));
      });
    request.then((gltf) => {
        if (cancelled) {
          disposeObject(gltf.scene);
          return;
        }
        const root = gltf.scene;
        // Apply true geographic heading from OfflinedLandmarks meta.json
        root.rotation.y = -(landmark.heading * Math.PI) / 180;
        root.updateMatrixWorld(true);

        const box = new THREE.Box3().setFromObject(root,gate);
        if (box.isEmpty() || !Number.isFinite(box.min.length()+box.max.length())) { disposeObject(root); throw new Error('Missing bounds'); }
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        // Seat model cleanly on Y=0 centered at XZ=0
        root.position.set(-center.x, -box.min.y, -center.z);
        root.updateMatrixWorld(true);
        root.traverse((child) => {
          const m = child as THREE.Mesh;
          if (!m.isMesh) return;
          m.castShadow = true;
          m.receiveShadow = true;
          m.userData.baseY = m.position.y;
          m.userData.relY = size.y > 0 ? Math.max(0, new THREE.Box3().setFromObject(m).getCenter(new THREE.Vector3()).y / size.y) : 0;
          const mats = Array.isArray(m.material) ? m.material : [m.material];
          mats.forEach((mat) => {
            mat.clippingPlanes = [clipPlaneRef.current];
            mat.clipShadows = true;
            mat.userData.beforeScan = { transparent: mat.transparent, opacity: mat.opacity };
            mat.side = THREE.DoubleSide;
          });
        });

        modelGroup.add(root);
        modelBoundsRef.current = { minY: 0, maxY: Math.max(size.y, 1) };
        clipPlaneRef.current.constant = Math.max(size.y, 1) + 2;
        setDims({
          w: Number(size.x.toFixed(1)),
          d: Number(size.z.toFixed(1)),
          h: Number(size.y.toFixed(1)),
        });

        fig.position.set(size.x * 0.52 + 3, 0, size.z * 0.25);

        const radius = Math.max(size.x, size.y, size.z, 12);
        // Focus on the building, not the surrounding terrain included in the mesh.
        const anchor = new THREE.Vector3(-center.x,-box.min.y,-center.z);
        const focusRange=siteDetail?(gate?38:landmark.qid==='tiantan'?90:65):radius;
        if(siteDetail) {
          sun.target.position.copy(anchor);scene.add(sun.target);
          fig.position.copy(anchor).add(new THREE.Vector3(landmark.qid==='tiantan'?10:2,0,gate?14:9));
        }
        // Adapt fog, far clip, sun/rim positions and grid to real 1:1 scale (handles 40 m temples and 1.1 km Giza plateau cleanly)
        camera.near = Math.max(0.2, radius * 0.0012);
        camera.far = Math.max(8000, radius * 16);
        camera.updateProjectionMatrix();
        scene.fog = new THREE.FogExp2('#090b10', 0.14 / Math.max(radius, 80));
        sun.position.set(focusRange * 1.4, Math.max(siteDetail?0:size.y * 2.2, focusRange * 1.1), focusRange * 1.2).add(sun.target.position);
        const orbit = focusRange * Math.hypot(1.4, 1.2);
        aimSun.current = (angle) => {
          const rad = THREE.MathUtils.degToRad(angle);
          sun.position.x = sun.target.position.x + orbit * Math.sin(rad);
          sun.position.z = sun.target.position.z + orbit * Math.cos(rad);
          renderer.shadowMap.needsUpdate = true;
          dirty = true;
        };
        aimSun.current(49);
        rim.position.set(-radius * 1.2, Math.max(size.y * 0.9, radius * 0.6), -radius * 1.2);
        const gridScale = Math.max(1, (radius * 2.2) / 320);
        grid.scale.set(gridScale, 1, gridScale);
        sun.shadow.normalBias = focusRange * 0.00045;
        sun.shadow.bias = -0.00018;
        // The default 10 m shadow camera clips almost every building.
        Object.assign(sun.shadow.camera, {left:-focusRange*.8, right:focusRange*.8, top:focusRange*.9, bottom:-focusRange*.9, near:focusRange*.1, far:focusRange*5});
        sun.shadow.camera.updateProjectionMatrix();
        if(curated) {
          grid.visible=false;
          const ground=new THREE.Mesh(new THREE.PlaneGeometry(radius*24,radius*24),
            new THREE.MeshStandardMaterial({ color:landmark.qid==='belem'?'#39676a':landmark.qid==='prambanan'?'#968675':'#b8ab96',roughness:landmark.qid==='belem' ? .39 : .93 }));
          // A neutral studio base. The waterfront uses shallower, horizontal ripples.
          const water=landmark.qid==='belem';
          ground.material.onBeforeCompile=shader=>{
            shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
              #include <color_fragment>
              vec2 p = (vec4(-vViewPosition,0.) * viewMatrix).xz + cameraPosition.xz;
              vec2 slab = p * vec2(.85,1.35);
              slab.x += .5*mod(floor(slab.y),2.);
              vec2 seam = abs(fract(slab+.5)-.5);
              vec2 footprint = max(fwidth(p)*vec2(.85,1.35),vec2(.001));
              vec2 grout = 1.-smoothstep(vec2(.007),.007+footprint,seam);
              float closeUp = 1.-smoothstep(.1,.45,max(footprint.x,footprint.y));
              float grain=fract(52.982 * fract(dot(floor(slab),vec2(.06711,.005837))));
              float marks=sin(2.4*p.x + sin(1.7*p.y)) * sin(11.*p.y+sin(.51*p.x));
              float broad=sin(.11*p.x+sin(.04*p.y))*sin(.08*p.y);
              diffuseColor.rgb *= 1. + broad*.045;
              ${water ? 'diffuseColor.rgb *= 1. + marks*.125 + .072*sin(p.y*8.+sin(2.7*p.x)+sin(p.x+p.y));'
                : 'diffuseColor.rgb *= 1. + (grain-.5)*.088 - max(grout.x,grout.y)*closeUp*.16;'}
            `);
          };
          ground.rotation.x=-Math.PI/2;
          ground.position.y=-.03;
          ground.receiveShadow=true;
          if(siteDetail && !gate) ground.visible=false;
          scene.add(ground);
          scene.fog=new THREE.FogExp2('#d3c7b4',(siteDetail ? .21:.175)/focusRange);
        }
        dirty=true;
        camera.position.set(radius * 1.12, Math.max(size.y * 0.85, radius * 0.52), radius * 1.2);
        if(curated){
          const horizontal= Math.max(size.x,size.z), tall=size.y>horizontal;
          const wide = landmark.qid==='jeronimos' || landmark.qid==='comercio';
          const distance=Math.max(horizontal*(wide ? 1.08 : 1.35),size.y*1.55,horizontal*1.53/camera.aspect);
          const angle=landmark.qid==='jeronimos' ? -.28 : landmark.qid==='comercio' ? .14 : .55;
          camera.position.set(distance*Math.sin(angle),size.y*(tall ? .5 : .4)+distance*(tall ? .075 : wide ? .43 : .5),distance*Math.cos(angle));
        }
        controls.target.set(0, size.y * (curated && size.y>Math.max(size.x,size.z) ? .5 : landmark.qid==='prambanan' ? .19 : .34), 0);
        if(siteDetail){
          const temple=landmark.qid==='tiantan';
          controls.target.copy(anchor).add(new THREE.Vector3(0,gate?12:temple?15:5,0));
          camera.position.copy(anchor).add(new THREE.Vector3(...(gate ? [16,8,47] : temple ? [36,36,73] : [21,25,42]) as [number,number,number]));
          const minAspect=gate ? 1.6 : 1;
          if(camera.aspect<minAspect) camera.position.lerp(controls.target,1-minAspect/camera.aspect);
          camera.near=.12;
          camera.updateProjectionMatrix();
        }
        controls.minDistance = curated ? 1.5 : Math.max(2, radius * 0.08);
        controls.maxDistance = radius * 6;
        controls.update();
        controls.saveState();
        setLoading(false);
      }).catch((err) => {
        if (cancelled) return;
        setError(es ? 'No se pudo decodificar el modelo 3D local.' : 'Could not decode local 3D model.');
        setLoading(false);
        console.warn('[V5ModelViewer]', err);
      });

    const onResize = () => {
      if (!el || cancelled) return;
      const w = Math.max(el.clientWidth, 1);
      const h = Math.max(el.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      dirty=true;
    };
    const viewport = new ResizeObserver(onResize);
    viewport.observe(el);

    let dirty=true, lastPose='';
    const invalidate=()=>{dirty=true};
    controls.addEventListener('change',invalidate);
    let rafId = 0;
    const tick = () => {
      if (cancelled) return;
      rafId = requestAnimationFrame(tick);
      controls.update();
      const pose = [clipPlaneRef.current.constant,scaleFigureRef.current?.visible,modelGroup.children[0]?.userData.update].join(':');
      if(lastPose!==pose || dirty){
        if(pose!==lastPose) renderer.shadowMap.needsUpdate=true;
        renderer.render(scene, camera);
        lastPose=pose; dirty=false;
      }
    };
    tick();

    return () => {
      cancelled = true;
      aimSun.current = null;
      cancelAnimationFrame(rafId);
      viewport.disconnect();
      controls.removeEventListener('change',invalidate);
      if(scene.background instanceof THREE.Texture)scene.background.dispose();
      controls.dispose();
      draco.dispose();
      disposeObject(scene);
      renderer.renderLists.dispose();
      renderer.dispose();
    };
  }, [landmark.qid, landmark.modelPath, landmark.heading, es]);

  // Live section cut slider
  useEffect(() => {
    const { minY, maxY } = modelBoundsRef.current;
    clipPlaneRef.current.constant = cutPct >= 99.5 ? maxY + 100 : minY + (maxY - minY) * (cutPct / 100);
  }, [cutPct]);

  // Live explode slider (separates sub-meshes vertically, ideal for Giza & multi-part landmarks)
  useEffect(() => {
    const root = modelGroupRef.current;
    if (!root) return;
    if(root.children[0]) root.children[0].userData.update=(root.children[0].userData.update??0)+1;
    const factor = explodePct / 100;
    root.traverse((child) => {
      const m = child as THREE.Mesh;
      if (!m.isMesh) return;
      const base = typeof m.userData.baseY === 'number' ? m.userData.baseY : 0;
      const rel = typeof m.userData.relY === 'number' ? m.userData.relY : 0;
      m.position.y = base + rel * factor * Math.max(modelBoundsRef.current.maxY * 0.65, 12);
    });
  }, [explodePct]);

  // Live X-ray wireframe toggle
  useEffect(() => {
    const root = modelGroupRef.current;
    if (!root) return;
    if(root.children[0]) root.children[0].userData.update=(root.children[0].userData.update??0)+1;
    root.traverse((child) => {
      const m = child as THREE.Mesh;
      if (!m.isMesh) return;
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      mats.forEach((mat) => {
        if ('wireframe' in mat) (mat as THREE.MeshStandardMaterial).wireframe = xray;
        mat.transparent = xray || mat.userData.beforeScan.transparent;
        mat.opacity = xray ? 0.45 : mat.userData.beforeScan.opacity;
        mat.needsUpdate = true;
      });
    });
  }, [xray]);

  useEffect(() => {
    if (scaleFigureRef.current) scaleFigureRef.current.visible = showScale;
  }, [showScale]);

  const setPref = (choice: 'harq' | 'offlined') => {
    setPreferred(choice);
    const key = landmark.harqWorkId || landmark.qid;
    const next = { ...readPreferredMap(), [key]: choice };
    try {
      localStorage.setItem(PREF_KEY, JSON.stringify(next));
    } catch {}
  };

  return (
    <div
      className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/75 backdrop-blur-md p-2 sm:p-5"
      data-visit-model={landmark.qid}
      role="dialog"
      aria-modal="true"
      aria-label={landmark.name}
      data-v5-model-viewer
    >
      <div className="relative flex flex-col w-full max-w-[1640px] h-[94dvh] max-h-[1120px] rounded-2xl border border-[#e4c587]/35 bg-[#0b0e14]/95 text-[#eae3d2] overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="hq-model-metadata flex items-start justify-between gap-3 px-4 py-3 border-b border-white/10">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono uppercase tracking-[0.18em] text-[#e4c587]">
              <span>{local ? 'GLB · Local' : landmark.modelPath.startsWith('assets/v6/') ? 'HARQ · 3D' : 'V5 · '+landmark.qid}</span>
              <span className="px-1.5 py-0.5 rounded border border-[#e4c587]/40 bg-[#e4c587]/10">
                {local ? (es ? 'Solo en este dispositivo' : 'On this device only') : landmark.license}
              </span>
              <span className="px-1.5 py-0.5 rounded border border-white/20 bg-white/5 text-white/80">
                {formatBackendBadge(backendCap, 'webgl2')}
              </span>
              {local ? null : landmark.rightsStatus === 'protected' ? (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-amber-400/40 bg-amber-500/15 text-amber-200">
                  <AlertTriangle size={10} /> {es ? 'Silueta protegida' : 'Protected silhouette'}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-emerald-400/35 bg-emerald-500/10 text-emerald-200">
                  <ShieldCheck size={10} /> {curated ? (es ? 'Licencia abierta' : 'Open licence') : es ? 'Dominio público' : 'Public domain'}
                </span>
              )}
              {isGiza && (
                <span className="px-1.5 py-0.5 rounded border border-[#e4c587]/50 bg-[#e4c587]/20 text-[#f3dfb1]">
                  {es ? 'Desmontable · Sección' : 'Detachable · Section'}
                </span>
              )}
            </div>
            <h2 className="mt-1 text-base sm:text-lg font-semibold tracking-wide truncate">{landmark.name}</h2>
            <p className="text-[11px] text-white/65 font-mono">
              {local ? <>{(landmark.bytes / 1048576).toFixed(2)} MB · {credit}</> : <>{landmark.lat.toFixed(5)}°, {landmark.lng.toFixed(5)}° · Azimut {landmark.heading.toFixed(1)}° ·{' '}
              {landmark.triangles.toLocaleString()} tris · {(landmark.bytes / 1048576).toFixed(2)} MB Draco ·{' '}
              {landmark.authors.join(', ')}</>}
              {dims ? ` · ${dims.w}×${dims.d}×${dims.h} m (1:1)` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={es ? 'Cerrar visor 3D' : 'Close 3D viewer'}
            className="shrink-0 w-11 h-11 rounded-full border border-white/20 bg-white/5 hover:bg-white/15 flex items-center justify-center"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 flex flex-col lg:flex-row min-h-0">
          {/* 3D Canvas */}
          <div className="relative flex-1 min-h-[260px] bg-[#090b10]">
            <div ref={mountRef} className="w-full h-full" />
            {loading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#090b10]/90 text-xs font-mono text-[#e4c587]">
                <Box size={22} className="animate-pulse" />
                <span>{local ? (es ? 'Abriendo GLB…' : 'Opening GLB…') : es ? `Cargando GLB Draco… ${progress}%` : `Loading Draco GLB… ${progress}%`}</span>
              </div>
            )}
            {error && (
              <div className="absolute inset-0 flex items-center justify-center p-4 text-xs font-mono text-rose-300 bg-[#090b10]/95">
                {error}
              </div>
            )}
            <div className="hq-model-actions absolute left-3 bottom-3 flex flex-wrap gap-1.5">
              <button
                type="button"
                aria-pressed={xray} disabled={loading || !!error}
                onClick={() => setXray((v) => !v)}
                className={`px-2.5 py-1.5 rounded-full text-[11px] font-mono border ${xray ? 'border-[#e4c587] bg-[#e4c587]/20 text-[#f3dfb1]' : 'border-white/20 bg-black/55 text-white/80'}`}
              >
                {es ? 'Rayos X' : 'X-Ray'}
              </button>
              <button
                type="button"
                aria-pressed={showScale} disabled={loading || !!error}
                onClick={() => setShowScale((v) => !v)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-mono border ${showScale ? 'border-[#e4c587] bg-[#e4c587]/20 text-[#f3dfb1]' : 'border-white/20 bg-black/55 text-white/80'}`}
              >
                <Ruler size={11} /> 1,75 m
              </button>
              <button
                type="button"
                onClick={() => {
                  setCutPct(100);
                  setExplodePct(0);
                  setLightAngle(49);
                  aimSun.current?.(49);
                  setXray(false);
                  setShowScale(landmark.qid !== 'belem');
                  controlsRef.current?.reset();
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-mono border border-white/20 bg-black/55 text-white/80 hover:border-white/40"
              >
                <RotateCcw size={11} /> Reset
              </button>
            </div>
          </div>

          {/* Right Technical Panel + v1/v2 Comparator */}
          <aside className="w-full max-h-[33dvh] lg:max-h-none lg:w-80 border-t lg:border-t-0 lg:border-l border-white/10 bg-[#0d1118]/90 p-3.5 overflow-y-auto flex flex-col gap-3 text-xs">
            <section className="hq-model-optics">
              <h3><Layers size={13} /> {isGiza ? (es ? 'Guiza · Despiece' : 'Giza · Assembly') : (es ? 'Estudio del modelo' : 'Model study')}</h3>
              <div>
                <StudioInstrument compact size={72} label={es ? 'Sección' : 'Section'} min={8}
                  unit="%" value={cutPct} onChange={setCutPct} disabled={loading || !!error} />
                <StudioInstrument compact size={72} label={es ? 'Despiece' : 'Explode'}
                  unit="%" value={explodePct} onChange={setExplodePct} disabled={loading || !!error} />
                <StudioInstrument compact size={72} label={es ? 'Luz' : 'Light'} max={360}
                  unit="°" value={lightAngle} disabled={loading || !!error}
                  onChange={(v) => { setLightAngle(v); aimSun.current?.(v); }} />
              </div>
            </section>

            {/* Comparator v1 HARQ vs v2 Offlined CC BY 4.0 (Non-destructive!) */}
            {!local && landmark.harqWorkId && !landmark.relatedOnly && (
              <div className="rounded-xl border border-[#e4c587]/35 bg-[#e4c587]/[0.06] p-3 space-y-2">
                <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#e4c587]">
                  {landmark.harqHas3D
                    ? es
                      ? 'Comparador v1 HARQ ↔ v2 Offlined'
                      : 'Comparator v1 HARQ ↔ v2 Offlined'
                    : es
                      ? 'Cruce no destructivo con ficha HARQ'
                      : 'Work record'}
                </div>
                <p className="text-[11px] text-white/80 leading-relaxed">
                  {landmark.harqWorkTitle}
                  {landmark.conflictDistanceM !== null ? ` · ${landmark.conflictDistanceM} m` : ''}
                  {landmark.harqHas3D
                    ? es
                      ? '. Ambos modelos se conservan; ninguno se borra.'
                      : '. Both models are kept; neither is deleted.'
                    : es
                      ? '. La ficha existente no tenía 3D; esta capa añade volumen CC BY 4.0.'
                      : '. Existing work had no 3D; this layer adds a CC BY 4.0 volume.'}
                </p>
                {landmark.harqHas3D && (
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPref('harq')}
                      className={`px-2 py-1.5 rounded-lg text-[10.5px] font-mono border ${preferred === 'harq' ? 'border-[#e4c587] bg-[#e4c587]/25 text-[#f6e4bc]' : 'border-white/15 bg-black/30 text-white/70'}`}
                    >
                      v1 HARQ {preferred === 'harq' ? '★' : ''}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPref('offlined')}
                      className={`px-2 py-1.5 rounded-lg text-[10.5px] font-mono border ${preferred === 'offlined' ? 'border-[#e4c587] bg-[#e4c587]/25 text-[#f6e4bc]' : 'border-white/15 bg-black/30 text-white/70'}`}
                    >
                      v2 CC BY {preferred === 'offlined' ? '★' : ''}
                    </button>
                  </div>
                )}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {onOpenHarqWork && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenHarqWork(landmark.harqWorkId!);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] border border-white/20 bg-white/5 hover:bg-white/15"
                    >
                      {es ? 'Abrir ficha' : 'Open record'} <ArrowUpRight size={11} />
                    </button>
                  )}
                  {landmark.harqHas3D && onOpenHarq3D && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenHarq3D(landmark.harqWorkId!);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] border border-[#e4c587]/50 bg-[#e4c587]/20 text-[#f6e4bc] hover:bg-[#e4c587]/30"
                    >
                      {es ? 'Abrir estudio v1' : 'Open v1 studio'} <ArrowUpRight size={11} />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Attribution & Sources (plain text, zero external links!) */}
            {local ? <label className="block text-xs text-white/80">
              {es ? 'Autor y créditos del archivo' : 'Author and file credits'}
              <textarea rows={3} value={credit} onChange={event=>setCredit(event.target.value)}
                className="w-full mt-2 rounded-lg bg-white/10 p-2 text-white"/>
            </label> :
            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3 space-y-1.5 text-[11px] text-white/70 leading-relaxed">
              <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.16em] text-white/60">
                <Compass size={11} /> {es ? 'Registro y licencia' : 'Registry & license'}
              </div>
              <div>
                <span className="text-white/50">{es ? 'Fuente:' : 'Source:'}</span> {landmark.modelPath.startsWith('assets/v6/') ? landmark.authors.join(' · ') : 'Offlined Landmarks 3D'} ·{' '}
                {landmark.license}
              </div>
              <div>
                <span className="text-white/50">{es ? 'Compresión:' : 'Compression:'}</span>{' '}
                {(landmark.origBytes / 1048576).toFixed(2)} MB → {(landmark.bytes / 1048576).toFixed(2)} MB (Draco)
              </div>
              {landmark.qid==='nara' && <p className="break-all text-[10px] text-white/75">© Tōdai-ji Nandaimon digital model contributors · Nekosuki<br/>github.com/flower-field-mage/todaiji-nandaimon<br/>creativecommons.org/licenses/by-sa/4.0/ · assets/v6/nara/NOTICE.md</p>}
              {landmark.notes && !/wiki|https?:|sketchfab/i.test(landmark.notes) && <p className="text-[10.5px] text-white/60 pt-1">{landmark.notes}</p>}
              {landmark.sourcesTitles.length > 0 && (
                <ul className="pt-1 space-y-0.5 text-[10px] text-white/50 list-disc pl-4">
                  {landmark.sourcesTitles.filter(st => !/wiki|https?:|sketchfab/i.test(st)).slice(0, 4).map((st, i) => (
                    <li key={i}>{st}</li>
                  ))}
                </ul>
              )}
            </div>}
          </aside>
        </div>
      </div>
    </div>
  );
};
