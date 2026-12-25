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

export function disposeMaterial(material: THREE.Material): void {
  const mat = material as THREE.Material & Record<string, unknown>;
  for (const key of TEXTURE_KEYS) {
    const tex = mat[key];
    if (tex instanceof THREE.Texture) tex.dispose();
  }
  material.dispose();
}

/**
 * Recursively disposes geometries, materials and all PBR textures under a Three.js node
 * to prevent VRAM leaks when switching between 3D monuments or exiting the Constructor.
 */
export function disposeObject(root: THREE.Object3D): void {
  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach(disposeMaterial);
      } else {
        disposeMaterial(mesh.material);
      }
    }
  });
  if (root.parent) {
    root.parent.remove(root);
  }
}
