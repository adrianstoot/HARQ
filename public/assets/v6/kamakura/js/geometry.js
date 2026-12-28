// Modified for HARQ from Kamakura3D (Apache-2.0). Changes and credits in ../CREDITS.txt.
import * as T from './three.js'

export function random(seed) {
  return (a = 0, b = 1) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return a + (b - a) * (seed / 4294967296)
  }
}

export const { PI, sin, cos, sqrt, abs, min, max } = Math
export const clamp = T.MathUtils.clamp
export const mix = T.MathUtils.lerp
export const v = (x, y, z) => new T.Vector3(x, y, z)
export const tint = (color, brightness) => new T.Color(color).multiplyScalar(brightness)

export function paintedTexture(w, h, paint, color = true) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  paint(canvas.getContext('2d'), w, h)
  const map = new T.CanvasTexture(canvas)
  if (color) map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  return map
}

export function surface(roughness, metalness = 0, opts = {}, tile = 0, cast = true) {
  const m = new T.MeshStandardMaterial({ roughness, metalness, vertexColors: true, ...opts })
  m.userData = { tile, cast }
  return m
}

const unit = new T.BoxGeometry()
const round = new T.SphereGeometry(1, 12, 8)
const pipes = new Map()
const up = v(0, 1, 0)
const white = 0xffffff

// Accumulate static scenery directly in material-sized buffers. Planar UVs are
// in world metres so adjacent concrete panels do not restart the same pattern.
export class Batch {
  constructor(name) {
    this.name = name
    this.parts = new Map()
  }

  part(mat) {
    let part = this.parts.get(mat)
    if (!part) {
      part = { position: [], normal: [], color: [], uv: [], index: [] }
      this.parts.set(mat, part)
    }
    return part
  }

  geom(mat, color, geometry, center = [0, 0, 0], size = [1, 1, 1], rotation = [0, 0, 0]) {
    const part = this.part(mat)
    const base = part.position.length / 3
    const q = rotation.isQuaternion ? rotation : new T.Quaternion().setFromEuler(new T.Euler(...rotation))
    const matrix = new T.Matrix4().compose(v(...center), q, v(...size))
    const normalMatrix = new T.Matrix3().getNormalMatrix(matrix)
    const pos = v(), norm = v()
    const { position, normal, uv, color: colors } = geometry.attributes
    const tile = mat.userData.tile
    const c = new T.Color(color)
    for (let i = 0; i < position.count; i++) {
      pos.fromBufferAttribute(position, i).applyMatrix4(matrix)
      norm.fromBufferAttribute(normal, i).applyNormalMatrix(normalMatrix)
      part.position.push(pos.x, pos.y, pos.z)
      part.normal.push(norm.x, norm.y, norm.z)
      if (colors) part.color.push(c.r * colors.getX(i), c.g * colors.getY(i), c.b * colors.getZ(i))
      else part.color.push(c.r, c.g, c.b)
      if (tile) projectUV(part.uv, tile, norm, pos.x, pos.y, pos.z)
      else if (uv) part.uv.push(uv.getX(i), uv.getY(i))
      else part.uv.push(0, 0)
    }
    if (geometry.index) {
      for (const i of geometry.index.array) part.index.push(i + base)
    } else {
      for (let i = 0; i < position.count; i++) part.index.push(i + base)
    }
  }

  box(mat, color, center, size, rotation) {
    this.geom(mat, color, unit, center, size, rotation)
  }

  ball(mat, color, center, size, rotation) {
    this.geom(mat, color, round, center, size, rotation)
  }

  // Axis is local Y. The two radii allow the taper of old utility poles.
  bar(mat, color, a, b, r, top = r, segments = 8) {
    const ratio = top / r
    const key = `${segments}:${ratio}`
    if (!pipes.has(key)) pipes.set(key, new T.CylinderGeometry(ratio, 1, 1, segments))
    this.between(mat, color, a, b, pipes.get(key), r, r)
  }

  beam(mat, color, a, b, w, d = w) {
    this.between(mat, color, a, b, unit, w, d)
  }

  between(mat, color, a, b, shape, w, d) {
    const start = v(...a)
    const end = v(...b)
    const delta = end.clone().sub(start)
    const h = delta.length()
    if (h < .00001) return
    const q = new T.Quaternion().setFromUnitVectors(up, delta.normalize())
    this.geom(mat, color, shape, start.lerp(end, .5).toArray(), [w, h, d], q)
  }

  // CCW face. Optional per-corner tint and UVs are used for baked wear,
  // drainage stains, gradients, and signs cut out of a single canvas atlas.
  quad(mat, color, a, b, c, d, uvs) {
    const part = this.part(mat)
    const base = part.position.length / 3
    const n = v(...b).sub(v(...a)).cross(v(...d).sub(v(...a))).normalize()
    const corners = [a, b, c, d]
    const col = new T.Color()
    for (let i = 0; i < 4; i++) {
      const p = corners[i]
      col.set(Array.isArray(color) ? color[i] : color)
      part.position.push(...p)
      part.normal.push(n.x, n.y, n.z)
      part.color.push(col.r, col.g, col.b)
      if (uvs) part.uv.push(uvs[2 * i], uvs[2 * i + 1])
      else if (mat.userData.tile) projectUV(part.uv, mat.userData.tile, n, ...p)
      else part.uv.push(i === 1 || i === 2 ? 1 : 0, i < 2 ? 0 : 1)
    }
    part.index.push(base, base + 1, base + 2, base, base + 2, base + 3)
  }

  finish() {
    const group = new T.Group()
    group.name = this.name
    for (const [material, part] of this.parts) {
      const g = new T.BufferGeometry()
      for (const attr of ['position', 'normal', 'color', 'uv']) {
        g.setAttribute(attr, new T.Float32BufferAttribute(part[attr], attr === 'uv' ? 2 : 3))
      }
      g.setIndex(part.index)
      g.computeBoundingSphere()
      const mesh = new T.Mesh(g, material)
      mesh.name = `${this.name} / ${material.name || material.type}`
      mesh.castShadow = material.userData.cast !== false
      mesh.receiveShadow = true
      mesh.renderOrder = material.userData.order || 0
      group.add(mesh)
    }
    this.parts.clear()
    return group
  }
}

function projectUV(uv, tile, n, x, y, z) {
  if (abs(n.y) > .68) uv.push(x / tile, -z / tile)
  else if (abs(n.z) > abs(n.x)) uv.push(x / tile, y / tile)
  else uv.push(-z / tile, y / tile)
}

export function instances(parent, geometry, material, count, init, shadows = true) {
  const mesh = new T.InstancedMesh(geometry, material, count)
  const transform = new T.Object3D()
  const color = new T.Color()
  for (let i = 0; i < count; i++) {
    color.set(white)
    init(transform, color, i)
    transform.updateMatrix()
    mesh.setMatrixAt(i, transform.matrix)
    mesh.setColorAt(i, color)
  }
  mesh.castShadow = shadows
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}

// A 324 m rail, road or power line has a nearly useless bounding sphere.
// Test the thin world boxes of the big batches as well. Layer 1 lets them
// keep casting shadows behind the viewer even when culled from the lens.
export function staticVisibility(scene) {
  const entries = []
  const frustum = new T.Frustum(), vp = new T.Matrix4()
  scene.updateMatrixWorld(true)
  scene.traverse(obj => {
    if (!obj.isMesh || !obj.frustumCulled) return
    if (!obj.isInstancedMesh && obj.geometry.attributes.position.count < 1500) return
    const box = new T.Box3().setFromObject(obj).expandByScalar(.61)
    obj.layers.enable(1)
    entries.push({ obj, box })
  })
  return camera => {
    camera.updateMatrixWorld()
    vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    frustum.setFromProjectionMatrix(vp)
    for (const { obj, box } of entries) {
      if (frustum.intersectsBox(box)) obj.layers.enable(0)
      else obj.layers.disable(0)
    }
  }
}
