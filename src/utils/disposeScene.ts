import * as THREE from 'three';

const TEXTURE_KEYS = [
  'map',
  'alphaMap',
  'aoMap',
  'bumpMap',
  'displacementMap',
  'emissiveMap',
  'envMap',
  'lightMap',
  'metalnessMap',
  'normalMap',
  'roughnessMap',
  'specularMap',
  'clearcoatMap',
  'clearcoatNormalMap',
  'clearcoatRoughnessMap',
  'sheenColorMap',
  'transmissionMap',
] as const;

export function disposeMaterial(material: THREE.Material, seenTextures?: Set<THREE.Texture>): void {
  const mat = material as THREE.Material & Record<string, unknown>;
  for (const key of TEXTURE_KEYS) {
    const tex = mat[key];
    if (tex instanceof THREE.Texture) {
      if (seenTextures) {
        if (seenTextures.has(tex)) continue;
        seenTextures.add(tex);
      }
      tex.dispose();
    }
  }
  material.dispose();
}

/**
 * Recursively disposes geometries, materials and all PBR textures under a Three.js node
 * to prevent VRAM leaks when switching between 3D monuments.
 * Deduplicates shared geometries, materials and textures so shared references are only disposed once.
 */
export function disposeObject(root: THREE.Object3D): void {
  const seenGeos = new Set<THREE.BufferGeometry>();
  const seenMats = new Set<THREE.Material>();
  const seenTextures = new Set<THREE.Texture>();
  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry && !seenGeos.has(mesh.geometry)) {
      seenGeos.add(mesh.geometry);
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of mats) {
        if (seenMats.has(mat)) continue;
        seenMats.add(mat);
        disposeMaterial(mat, seenTextures);
      }
    }
  });
  if (root.parent) {
    root.parent.remove(root);
  }
}
