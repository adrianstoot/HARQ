// Modified for HARQ from Kamakura3D (Apache-2.0). Changes and credits in ../CREDITS.txt.
import * as T from './three.js'
import { LightProbeGridWebGL } from './three.js'
import { sunlight } from './layout.js'
import { v } from './geometry.js'

// The probes store bounced radiance only. Keeping sky/direct sun separate
// lets the moving train receive spatially varying fill and cast live shadows.
export function probeVolume() {
  const volume = new LightProbeGridWebGL(40, 15, 56, 13, 5, 19)
  volume.position.set(0, 3.75, 2)
  volume.updateBoundingBox()
  return volume
}

export async function loadProbes() {
  const grid = probeVolume()
  const { x, y, z } = grid.resolution
  const depth = (z + 2) * 7
  const res = await fetch('bounces.bin')
  if (!res.ok) throw new Error(`GI atlas: ${res.status}`)
  const bytes = await res.arrayBuffer()
  if (bytes.byteLength !== x * y * depth * 8) throw new Error('GI atlas size does not match this scene.')
  const texture = new T.Data3DTexture(new Uint16Array(bytes), x, y, depth)
  texture.type = T.HalfFloatType
  texture.minFilter = texture.magFilter = T.LinearFilter
  texture.needsUpdate = true
  grid.texture = texture
  return grid
}

export function illuminate(renderer, scene, coast, mobile) {
  const sun = new T.DirectionalLight(0xffd398, 7.65)
  sun.position.copy(sunlight).multiplyScalar(80)
  sun.castShadow = true
  sun.shadow.camera.layers.enable(1)
  sun.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 512 : 1024)
  Object.assign(sun.shadow.camera, { left: -27, right: 27, top: 16, bottom: -11, near: 1, far: 162 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias = -.000065
  sun.shadow.normalBias = .012
  sun.shadow.radius = 1.65
  scene.add(sun.target, sun)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true

  // A local HDR reflection capture includes the sunlit street, windows,
  // foliage and ocean instead of reflecting an empty sky below the horizon.
  const hemisphere = new T.HemisphereLight(0xd2e3ff, 0xffdbb4, .88)
  scene.add(hemisphere)
  coast.capture(true)
  const pmrem = new T.PMREMGenerator(renderer)
  const env = pmrem.fromScene(scene, 0, .15, 3800, { size: 128, position: v(0, 2.2, .2) })
  pmrem.dispose()
  coast.capture(false)
  scene.environment = env.texture
  scene.environmentIntensity = .76
  hemisphere.intensity = .24

  // Snap the key's orthographic projection. Small head movements shouldn't
  // move shadows a fraction of a texel across every cable and sleeper.
  return (camera, trafficChanged) => {
    const x = Math.round(camera.position.x / 14) * 14
    const z = Math.round(camera.position.z / 24) * 24
    if (sun.target.position.x !== x || sun.target.position.z !== z) {
      sun.target.position.set(x, z * .13, z)
      sun.position.copy(sun.target.position).addScaledVector(sunlight, 80)
      renderer.shadowMap.needsUpdate = true
    }
    if (trafficChanged) renderer.shadowMap.needsUpdate = true
  }
}
