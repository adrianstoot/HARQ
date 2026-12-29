// Offline geometry, in metres. Chair and footstool dimensions and upholstery pattern:
// https://www.knoll.com/document/1352940812578/Knoll_Barcelonachair_Cutsheet.pdf
// https://www.knoll.com/product/barcelona-table/
import * as T from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { X, Z, furniture } from '../src/three/barcelona/plan.ts'

// Each cushion is a continuous skin. Concentrate samples at each welt and
// indent the panel junctions so the covered buttons sit below the crowns.
function cushion(put, w, d, columns, rows, y, z, tilt, straps) {
  const place = (mat, g) => put(mat, g.rotateX(tilt).translate(0, y, z))
  const h = .096
  const samples = [0, .027, .11, .26, .5, .74, .89, .973]
  const n = samples.length
  const at = (i, count) => (Math.floor(i / n) + samples[i % n]) / count
  const nx = columns * n, nz = rows * n
  const geometry = new T.BoxGeometry(w, h, d, nx, 2, nz)
  const p = geometry.attributes.position
  const bevel = new T.Vector3(.016, .016, .016)
  const hi = new T.Vector3(w/2, h/2, d/2).sub(bevel)
  const lo = hi.clone().negate()
  const v = new T.Vector3(), clamp = new T.Vector3()
  const skin = (i, j, py) => {
    const u = at(i, columns), t = at(j, rows)
    v.set(w * (u - .5), py, d * (t - .5))
    clamp.copy(v).clamp(lo, hi)
    v.sub(clamp).setLength(bevel.x).add(clamp)
    if (py > 0) {
      const du = Math.abs(u * columns - Math.round(u * columns))
      const dt = Math.abs(t * rows - Math.round(t * rows))
      const dimple = Math.exp(-42 * (du * du + dt * dt))
      const crown = Math.pow(Math.sin(Math.PI * du) * Math.sin(Math.PI * dt), .42)
      v.y += .013 * crown - .004 - .016 * dimple
    }
    return v.clone()
  }
  for (let k = 0; k < p.count; k++) {
    const i = Math.round((p.getX(k) / w + .5) * nx)
    const j = Math.round((p.getZ(k) / d + .5) * nz)
    const a = skin(i, j, p.getY(k))
    p.setXYZ(k, a.x, a.y, a.z)
  }
  geometry.computeVertexNormals()
  place('leather', geometry)

  // Fine welts follow exactly the same sampled surface as the pad.
  const welt = (pts) => place('seam', new T.TubeGeometry(
    new T.CatmullRomCurve3(pts), pts.length - 1, .00165, 5, false))
  for (let i = 0; i <= nx; i += n) {
    welt(Array.from({ length: nz + 1 }, (_, j) => skin(i, j, h/2)))
  }
  for (let j = 0; j <= nz; j += n) {
    welt(Array.from({ length: nx + 1 }, (_, i) => skin(i, j, h/2)))
  }
  for (let i = n; i < nx; i += n) {
    for (let j = n; j < nz; j += n) {
      const a = skin(i, j, h/2)
      place('leather', new T.SphereGeometry(.0105, 10, 6)
        .scale(1, .43, 1).translate(a.x, a.y + .004, a.z))
    }
  }
  // Belting tensioned from rail to rail underneath the seat and behind the back.
  for (let j = 0; j < straps; j++) {
    const offset = (j - (straps - 1) / 2) * (d - .076) / (straps - 1)
    place('seam', new T.BoxGeometry(w - .022, .006, .043).translate(0, -.05, offset))
    for (const sign of [-1, 1]) {
      place('chrome', new T.CylinderGeometry(.004, .004, .003, 8)
        .translate(sign * (w / 2 - .022), -.055, offset))
    }
  }
}

// Outline a flat steel strip at constant thickness along its centreline.
// The small rolling bevel catches the specular highlights at the bends.
function band(put, x, points) {
  const curve = new T.CatmullRomCurve3(points.map(([z,y]) => new T.Vector3(-z,y,0)))
  const outer = [], inner = []
  for (let i = 0; i <= 24; i++) {
    const p = curve.getPoint(i/24), t = curve.getTangent(i/24)
    outer.push(new T.Vector2(p.x - t.y*.006, p.y + t.x*.006))
    inner.push(new T.Vector2(p.x + t.y*.006, p.y - t.x*.006))
  }
  const outline = new T.Shape([...outer, ...inner.reverse()])
  const bar = new T.ExtrudeGeometry(outline, {
    depth: .029, bevelSize: .0012, bevelThickness: .0012, bevelSegments: 1
  })
  const strip = mergeVertices(bar.rotateY(Math.PI / 2).translate(x - .0145, 0, 0))
  // Earcut can leave hairline triangles along the straight parts of the cap.
  const faces = [], ids = strip.index.array
  const triangle = new T.Triangle()
  for (let i = 0; i < ids.length; i += 3) {
    const a = ids[i], b = ids[i+1], c = ids[i+2]
    triangle.setFromAttributeAndIndices(strip.attributes.position, a, b, c)
    if (triangle.getArea() > 1e-8) faces.push(a,b,c)
  }
  put('chrome', strip.setIndex(faces))
}

export function seat(put, stool) {
  const width = stool ? .61 : .749
  if (stool) {
    cushion(put, width, .586, 4, 4, .319, 0, 0, 9)
  } else {
    cushion(put, width, .555, 5, 4, .33, .104, -.162, 9)
    cushion(put, width, .478, 5, 4, .525, -.252, 1.22, 8)
  }
  const foot = stool ? .272 : .324
  for (const sign of [-1, 1]) {
    const x = sign * (width / 2 - .022)
    if (stool) {
      for (const s of [-1, 1]) band(put, x, [
        [s*foot,.021], [s*.225,.071], [s*.06,.135], [-s*.137,.19], [-s*.265,.266]
      ])
      band(put, x, [[-.265,.266],[0,.261],[.265,.266]])
    } else {
      band(put, x, [
        [-foot,.021], [-.265,.078], [-.084,.163], [.08,.238], [.227,.304], [.345,.316]
      ])
      band(put, x, [
        [foot,.021], [.275,.076], [.07,.155], [-.143,.256], [-.255,.373],
        [-.315,.545], [-.373,.714]
      ])
      band(put, x, [[-.199,.231], [.075,.267], [.345,.316]])
    }
    for (const s of [-1,1]) {
      put('charcoal', new T.BoxGeometry(.033,.009,.028).translate(x,.011,s*foot))
    }
  }
  const rails = stool ? [[-.26,.266],[.26,.266]] : [[-.373,.714],[-.195,.23],[.345,.316]]
  for (const [z,y] of rails) {
    put('chrome', new T.BoxGeometry(width - .04,.014,.026).translate(0,y,z))
  }
}

export function table(put) {
  put('clear', new T.BoxGeometry(1.016,.019,1.016).translate(0,.422,0))
  for (const sign of [-1,1]) {
    const bar = (mat, g) => put(mat, g.rotateY(sign * Math.PI / 4))
    bar('chrome', new T.BoxGeometry(1.09,.035,.014).translate(0,.392,0))
    for (const s of [-1,1]) {
      bar('chrome', new T.BoxGeometry(.035,.369,.014).translate(.527*s,.19,0))
      bar('charcoal', new T.BoxGeometry(.035,.006,.014).translate(.527*s,.003,0))
      bar('charcoal', new T.CylinderGeometry(.009,.009,.003,12).translate(.516*s,.411,0))
    }
  }
}

export function furniture3D(emit) {
  for (const [index, [a,b,c,d]] of furniture.entries()) {
    if (index < 1 || index > 5) continue
    const x = X((a+c)/2), z = Z((b+d)/2)
    const carpet = .012
    const put = (mat, g) => emit(mat, g.translate(x, carpet - (index === 1 ? 0 : .0065), z))
    if (index === 1) table(put)
    else seat(put, index >= 4)
  }
}
