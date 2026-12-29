import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { OBJExporter } from 'three/examples/jsm/exporters/OBJExporter.js';
import { STLExporter } from 'three/examples/jsm/exporters/STLExporter.js';
import { USDZExporter } from 'three/examples/jsm/exporters/USDZExporter.js';
import { fabricate } from './atelier/fabric';
import { models as atelierModels } from './atelier/AtelierScene';
import type { StudioRender } from './StudioRender';

export type ExportFormat3D = 'glb' | 'obj' | 'stl' | 'usdz';

export const EXPORT_FORMAT_META: {
  id: ExportFormat3D;
  ext: string;
  label: string;
  badge: { es: string; en: string };
  desc: { es: string; en: string };
}[] = [
  {
    id: 'glb',
    ext: '.glb',
    label: 'GLB (glTF 2.0)',
    badge: { es: 'Recomendado', en: 'Recommended' },
    desc: { es: 'Blender, Rhino 8, SketchUp, Unreal, Unity · Mantiene materiales y capas', en: 'Blender, Rhino 8, SketchUp, Unreal, Unity · Keeps materials & layers' },
  },
  {
    id: 'obj',
    ext: '.obj',
    label: 'OBJ (Wavefront)',
    badge: { es: 'CAD / BIM', en: 'CAD / BIM' },
    desc: { es: 'Archicad, Revit, AutoCAD, Rhino, 3ds Max · Intercambio universal', en: 'Archicad, Revit, AutoCAD, Rhino, 3ds Max · Universal CAD interchange' },
  },
  {
    id: 'stl',
    ext: '.stl',
    label: 'STL (3D Mesh)',
    badge: { es: 'Impresión 3D', en: '3D Printing' },
    desc: { es: 'Bambu Studio, PrusaSlicer, Cura · Listo para maqueta física 3D', en: 'Bambu Studio, PrusaSlicer, Cura · Ready for 3D scale maquettes' },
  },
  {
    id: 'usdz',
    ext: '.usdz',
    label: 'USDZ (Apple AR)',
    badge: { es: 'Realidad Aumentada', en: 'Apple AR' },
    desc: { es: 'iPhone, iPad, macOS, VisionOS · Vista AR Quick Look con un toque', en: 'iPhone, iPad, macOS, VisionOS · One-tap AR Quick Look' },
  },
];

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(url);
  }, 1500);
}

/**
 * Strip unexportable runtime helpers (lights, cameras, sprites, invisible clipping helpers)
 * and clone cleanly into an export-safe Three.js Group.
 */
function prepareCleanMeshGroup(source: THREE.Object3D): THREE.Group {
  const out = new THREE.Group();
  out.name = source.name || 'HARQ_Model';
  source.updateWorldMatrix(true, true);

  source.traverse((node) => {
    if (!(node instanceof THREE.Mesh) || !node.visible) return;
    if (!node.geometry || !node.geometry.attributes?.position) return;

    const geom = node.geometry.clone();
    geom.applyMatrix4(node.matrixWorld);

    const srcMat = Array.isArray(node.material) ? node.material[0] : node.material;
    const color = srcMat && 'color' in srcMat && srcMat.color instanceof THREE.Color
      ? srcMat.color.clone()
      : new THREE.Color(0xd6cbb8);
    const roughness = srcMat && 'roughness' in srcMat && typeof srcMat.roughness === 'number' ? srcMat.roughness : 0.72;
    const metalness = srcMat && 'metalness' in srcMat && typeof srcMat.metalness === 'number' ? srcMat.metalness : 0.08;
    const transparent = Boolean(srcMat && 'transparent' in srcMat && srcMat.transparent);
    const opacity = srcMat && 'opacity' in srcMat && typeof srcMat.opacity === 'number' ? srcMat.opacity : 1;

    const cleanMat = new THREE.MeshStandardMaterial({
      name: srcMat?.name || 'material',
      color,
      roughness,
      metalness,
      transparent,
      opacity,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geom, cleanMat);
    mesh.name = node.name || node.parent?.name || 'element';
    out.add(mesh);
  });

  // Normalize bottom of bounding box cleanly to Y = 0 and center XZ
  const box = new THREE.Box3().setFromObject(out);
  if (!box.isEmpty()) {
    const center = box.getCenter(new THREE.Vector3());
    out.position.set(-center.x, -box.min.y, -center.z);
    out.updateMatrixWorld(true);
  }
  return out;
}

function disposeGroup(group: THREE.Group) {
  group.traverse((n) => {
    if (n instanceof THREE.Mesh) {
      n.geometry?.dispose();
      if (Array.isArray(n.material)) n.material.forEach((m) => m.dispose());
      else n.material?.dispose();
    }
  });
}

/**
 * Export any live Three.js Object3D directly into GLB, OBJ, STL, or USDZ and download it.
 */
export async function exportObject3D(
  source: THREE.Object3D,
  workId: string,
  format: ExportFormat3D
): Promise<void> {
  const clean = prepareCleanMeshGroup(source);
  const baseName = `HARQ-${workId}`;
  try {
    if (format === 'glb') {
      const exporter = new GLTFExporter();
      const buffer = await new Promise<ArrayBuffer>((resolve, reject) => {
        exporter.parse(
          clean,
          (res) => resolve(res as ArrayBuffer),
          (err) => reject(err),
          { binary: true }
        );
      });
      triggerDownload(new Blob([buffer], { type: 'model/gltf-binary' }), `${baseName}.glb`);
    } else if (format === 'obj') {
      const exporter = new OBJExporter();
      const text = exporter.parse(clean);
      triggerDownload(new Blob([text], { type: 'text/plain;charset=utf-8' }), `${baseName}.obj`);
    } else if (format === 'stl') {
      const exporter = new STLExporter();
      const bin = exporter.parse(clean, { binary: true }) as DataView;
      const copy = new Uint8Array(bin.byteLength);
      copy.set(new Uint8Array(bin.buffer, bin.byteOffset, bin.byteLength));
      triggerDownload(new Blob([copy.buffer], { type: 'application/octet-stream' }), `${baseName}.stl`);
    } else if (format === 'usdz') {
      const exporter = new USDZExporter();
      const arrayBuf = await exporter.parseAsync(clean);
      const copy = new Uint8Array(arrayBuf.byteLength);
      copy.set(arrayBuf);
      triggerDownload(new Blob([copy.buffer], { type: 'model/vnd.usdz+zip' }), `${baseName}.usdz`);
    }
  } finally {
    disposeGroup(clean);
  }
}

/**
 * Headless on-demand export for ANY of the 25 modeled HARQ works (used by the Downloads tab).
 * Uses dynamic imports for the 7 flagship builders so the initial bundle stays lean.
 */
export async function exportWorkModelById(workId: string, format: ExportFormat3D): Promise<void> {
  const { isVoltaBcnWorkId, VOLTA_BCN_REGISTRY } = await import('./voltaBcn/registry');
  if (isVoltaBcnWorkId(workId)) {
    const spec = VOLTA_BCN_REGISTRY[workId];
    const [{ compile, ensureRuntimeTextures, single }, mod] = await Promise.all([
      import('./voltaBcn/runtime/kit.js'),
      spec.loader(),
    ]);
    ensureRuntimeTextures();
    const compiled = await compile(mod, 0);
    const obj = single(compiled);
    if (spec.resetSiteJoint && obj.J?.site) {
      obj.J.site.position.set(0, 0, 0);
      obj.J.site.rotation.set(0, 0, 0);
    }
    const group = new THREE.Group();
    group.name = workId;
    group.rotation.y = spec.studioYaw;
    group.add(obj);
    group.updateMatrixWorld(true);
    try {
      await exportObject3D(group, workId, format);
    } finally {
      disposeGroup(group);
    }
    return;
  }
  if (workId === 'villa-tugendhat' || workId === 'neue-nationalgalerie' || workId === 'la-tourette' || workId === 'pabellon-barcelona' || workId === 'casa-farnsworth' || workId === 'casa-cascada') {
    const visit = workId === 'villa-tugendhat' ? await (await import('./tugendhat/model')).loadVilla()
      : workId === 'neue-nationalgalerie' ? await (await import('./berlin/model')).loadBerlin()
      : workId === 'la-tourette'
      ? await (await import('./tourette/model')).loadTourette()
      : workId === 'casa-farnsworth'
      ? await (await import('./farnsworth/model')).loadFarnsworth()
      : workId === 'casa-cascada'
      ? await (await import('./fallingwater/model')).loadFallingwater()
      : await (await import('./barcelona/model')).loadPavilion();
    const doors = workId === 'villa-tugendhat' ? (await import('./tugendhat/doors')).villaDoors()
      : workId === 'neue-nationalgalerie' ? (await import('./berlin/doors')).galleryDoors()
      : workId === 'la-tourette' ? (await import('./tourette/doors')).conventDoors() : null
    if (doors) {
      doors.display(visit.materials, null, true, 0)
      visit.root.add(doors.root)
    }
    try {
      await exportObject3D(visit.root, workId, format);
    } finally {
      doors?.dispose();
      visit.dispose();
    }
    return;
  }
  // 1) 17 Atelier procedural models (pure CPU build — zero WebGL context needed!)
  if (workId !== 'villa-savoye' && Object.prototype.hasOwnProperty.call(atelierModels, workId)) {
    const stubStudio = {
      texture: () => new THREE.DataTexture(new Uint8Array([220, 214, 204, 255]), 1, 1),
    } as unknown as StudioRender;
    const built = fabricate(atelierModels[workId], stubStudio);
    try {
      await exportObject3D(built.root, workId, format);
    } finally {
      disposeGroup(built.root);
    }
    return;
  }

  // 2) 7 Flagship 3D Studio scenes (instantiate briefly into hidden offscreen container, export, dispose)
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:-9999px;top:-9999px;width:64px;height:64px;opacity:0;pointer-events:none;';
  document.body.appendChild(host);

  let sceneObj: { getExportRoot: () => THREE.Object3D; dispose: () => void } | null = null;
  try {
    const opts = {
      quality: 'balanced' as const,
      theme: 'dark' as const,
      onSelect: () => {},
      onHover: () => {},
    };
    if (workId === 'panteon') {
      const { PantheonScene } = await import('./PantheonScene');
      sceneObj = new PantheonScene(host, opts);
    } else if (workId === 'partenon') {
      const { ParthenonScene } = await import('./ParthenonScene');
      sceneObj = new ParthenonScene(host, opts);
    } else if (workId === 'coliseo') {
      const { ColosseumScene } = await import('./ColosseumScene');
      sceneObj = new ColosseumScene(host, opts);
    } else if (workId === 'domus') {
      const { DomusScene } = await import('./DomusScene');
      sceneObj = new DomusScene(host, opts);
    } else if (workId === 'teatro') {
      const { TheatreScene } = await import('./TheatreScene');
      sceneObj = new TheatreScene(host, opts);
    } else if (workId === 'termas') {
      const { ThermaeScene } = await import('./ThermaeScene');
      sceneObj = new ThermaeScene(host, opts);
    } else if (workId === 'santa-sofia') {
      const { HagiaScene } = await import('./HagiaScene');
      sceneObj = new HagiaScene(host, opts);
    } else if (workId === 'villa-savoye') {
      const { VillaSavoyeScene } = await import('./VillaSavoyeScene');
      const villa = new VillaSavoyeScene(host, { theme: 'dark' });
      sceneObj = villa;
      await villa.ready;
    }
    if (!sceneObj) throw new Error(`No 3D model available for ${workId}`);
    await exportObject3D(sceneObj.getExportRoot(), workId, format);
  } finally {
    sceneObj?.dispose();
    host.remove();
  }
}
