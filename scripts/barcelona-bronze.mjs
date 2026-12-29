import {cast} from './barcelona-cast.mjs'
import { BufferGeometry, Float32BufferAttribute, Vector3 } from 'three'

// Original small-scale interpretation of the gesture of Kolbe's Morgen.
// Each section is [centre X,Y,Z, lateral radius, depth radius] in millimetres.
// The figure looks along +Z and stands on Y = 0. Placement belongs to the site.
export function bronze(emit) {
  const volumes=[]
  let join=true
  function form(sections, sides = 16, shape, up = [1, 0, 0]) {
    const positions = [], uv = [], indices = []
    const centres = sections.map(row => new Vector3(...row))
    // Transport the ellipse frame along the gesture so that it follows the elbow
    // without twisting as the arm passes the vertical.
    const across = new Vector3(...up)
    for (let i = 0; i < sections.length; ++i) {
      const axis = new Vector3().subVectors(centres[Math.min(i + 1, sections.length - 1)],
        centres[Math.max(0, i - 1)]).normalize()
      const front = new Vector3().crossVectors(across, axis).normalize()
      across.crossVectors(axis, front).normalize()
      for (let j = 0; j < sides; ++j) {
        const a = j * Math.PI * 2 / sides
        const point = centres[i].clone()
          .addScaledVector(across, Math.cos(a) * sections[i][3])
          .addScaledVector(front, Math.sin(a) * sections[i][4])
        shape?.(point, i, a)
        positions.push(point.x * .001, point.y * .001, point.z * .001)
        uv.push(j / sides, i / (sections.length - 1))
        if (i > 0) {
          const b = i * sides + j, c = i * sides + (j + 1) % sides
          indices.push(b - sides, b, c, b - sides, c, c - sides)
        }
      }
    }
    const last = (sections.length - 1) * sides
    for (let i = 1; i < sides - 1; i++) {
      indices.push(0, i, i + 1, last, last + i + 1, last + i)
    }
    const g = new BufferGeometry()
    g.setAttribute('position', new Float32BufferAttribute(positions, 3))
    g.setAttribute('uv', new Float32BufferAttribute(uv, 2))
    g.setIndex(indices)
    g.computeVertexNormals()
    if(join)volumes.push(g)
    else emit(g)
  }

  // Weight on the right foot, the other knee projected forward.
  form([
    [-84,29,-67,28,30],[-84,70,-67,33,40],[-83,100,-65,30,37],
    [-81,171,-58,36,47],[-84,257,-56,51,62],[-88,318,-50,55,64],
    [-88,375,-38,47,51],[-86,411,-25,46,48],[-85,455,-15,54,55],
    [-85,490,-14,50,53],[-87,540,-12,56,65],[-89,609,-12,72,80],
    [-89,682,-18,85,91],[-87,761,-27,91,99],[-83,830,-31,88,102],
    [-80,876,-34,73,92],[-74,909,-36,43,59]
  ],20)
  form([
    [109,36,13,28,31],[109,87,16,30,40],[104,133,26,30,39],
    [91,200,40,38,47],[73,274,53,52,60],[64,324,72,54,61],
    [60,381,99,47,53],[51,427,117,49,51],[51,462,129,53,54],
    [54,497,123,52,61],[60,555,105,66,74],[64,636,78,79,85],
    [71,705,49,85,91],[69,764,24,91,102],[65,827,9,83,98],
    [52,881,-1,62,81],[40,910,-9,41,58]
  ],20)
  for (const sign of [-1, 1]) {
    const x = sign < 0 ? -84 : 109, z = sign < 0 ? -67 : 13
    form([
      [x,27,z-51,13,18],[x,33,z-39,29,33],[x,47,z-5,36,49],
      [x+sign*4,48,z+29,37,48],[x+sign*7,38,z+75,40,35],
      [x+sign*15,25,z+120,48,26],[x+sign*19,20,z+153,42,19],
      [x+sign*15,15,z+169,27,13],[x+sign*8,13,z+177,15,8]
    ],16,p=>{ p.y = Math.max(0,p.y) })
  }

  // Twist the trunk away from the loaded hip and incline the shoulder line.
  form([
    [-7,749,-9,32,45],[-7,774,-8,89,85],[-6,807,-9,146,112],
    [-16,864,-13,171,119],[-22,915,-11,162,112],[-16,967,-8,140,99],
    [-12,1011,-12,127,93],[0,1052,-20,113,88],[11,1093,-29,113,92],
    [17,1146,-32,122,101],[24,1197,-30,133,106],[27,1249,-29,137,107],
    [30,1292,-27,139,102],[34,1338,-26,153,87],[37,1377,-24,160,79],
    [35,1402,-22,125,65],[35,1425,-22,69,55],[37,1457,-16,48,52],
    [39,1483,-9,48,55],[40,1516,2,47,53]
  ],32,(p,i,a)=>{
    p.y += Math.cos(a) * (i < 6 ? -9 : i < 17 ? 16 : 0)
    p.z += Math.cos(a) * (i < 8 ? 12 : -18)
    if (i >= 9 && i <= 13 && Math.sin(a)>0) {
      const x=p.x-[17,24,27,30,34][i-9]
      p.z += Math.exp(-(((Math.abs(x)-65)/44)**2))*[3,21,34,19,4][i-9]
    }
  })

  // Head, tilted up and turned to the extended hand. Brow, cheeks and nose
  // are sculpted into the section contour so that the silhouette stays intact.
  join=false
  const head = [
    [0,-103,57,15,13],[0,-96,43,32,31],[0,-82,29,45,46],
    [0,-65,16,54,61],[0,-60,13,55,67],[0,-55,11,57,65],
    [0,-47,8,59,70],[0,-40,5,62,72],[0,-31,2,65,74],
    [0,-17,-2,69,76],[0,-5,-5,70,76],[0,7,-6,72,82],
    [0,24,-8,72,83],[0,47,-10,69,80],[0,69,-12,58,68],
    [0,86,-14,42,46],[0,96,-16,22,25],[0,99,-16,8,10]
  ]
  function turn(p) {
    p.applyAxisAngle(new Vector3(1,0,0),-.36)
      .applyAxisAngle(new Vector3(0,1,0),-.54)
      .add(new Vector3(44,1561,7))
  }
  form(head,72,(p,i,a)=>{
    if (Math.sin(a)>0) {
      const ridge = [0,0,0,0,0,0,3,16,19,14,9,4,0][i] ?? 0
      p.z += ridge * Math.exp(-((p.x/12)**2))
      if (i===5) p.z+=4*Math.exp(-((p.x/18)**2))
      if (i===9) p.z+=2.8*Math.exp(-(((Math.abs(p.x)-29)/12)**2))
      if (i===10) p.z -= 7*Math.exp(-(((Math.abs(p.x)-29)/19)**2))
      if (i===8) p.z += 5*Math.exp(-(((Math.abs(p.x)-33)/18)**2))
    }
    turn(p)
  })
  for (const s of [-1,1]) form([
    [s*65,-44,-10,5,8],[s*70,-28,-11,8,13],
    [s*70,-12,-14,9,15],[s*68,-3,-16,5,11]
  ],10,turn)
  form([
    [0,-67,-60,26,17],[0,-50,-65,47,30],[0,-18,-60,65,46],
    [0,12,-47,74,63],[0,40,-24,76,82],[0,59,-14,70,82],
    [0,77,-16,61,73],[0,94,-19,42,50],[0,103,-23,18,21]
  ],32,(p,i,a)=>{
    const groove = Math.sin(a*9 + i*.12)
    p.x+=1.8*groove
    p.z+=2.4*groove
    turn(p)
  })
  form([
    [0,-63,-86,16,14],[0,-53,-98,32,26],[0,-37,-104,39,32],
    [0,-12,-103,38,34],[0,6,-96,27,19]
  ],14,turn)

  join=true
  // One arm shields the face, the other reaches above the head. Palms and
  // individual fingers follow a common wrist frame, with a slight natural curl.
  form([
    [-70,1346,0,45,42],[-99,1365,1,57,57],[-141,1396,8,55,55],
    [-188,1438,25,48,47],[-237,1484,45,43,46],[-276,1520,67,37,39],
    [-305,1547,87,33,35],[-312,1569,104,35,34],[-295,1594,120,36,35],
    [-266,1610,137,39,41],[-223,1626,157,36,37],[-171,1641,175,29,31],
    [-112,1658,190,22,25],[-73,1666,201,19,24]
  ],16)
  form([
    [148,1372,-38,48,44],[179,1405,-47,60,55],[201,1447,-49,55,53],
    [230,1506,-45,46,45],[252,1561,-32,41,43],[270,1613,-15,34,36],
    [276,1652,2,33,34],[271,1688,23,36,37],[247,1730,50,37,37],
    [209,1776,81,31,32],[172,1816,108,24,26],[147,1841,124,23,19]
  ],16)
  emit(cast(volumes))
  join=false
  function hand(origin,direction,widthAxis) {
    const d = new Vector3(...direction).normalize()
    const n = new Vector3(...widthAxis).cross(d).normalize()
    const w = d.clone().cross(n)
    const section = (l,offset,curl,rx,rz) => [
      ...new Vector3(...origin).addScaledVector(d,l).addScaledVector(w,offset)
        .addScaledVector(n,curl).toArray(),rx,rz]
    form([section(-13,0,0,24,18),section(9,0,0,27,17),section(38,1,1,36,17),
      section(68,0,4,36,14),section(83,-2,7,32,11)],14,undefined,w.toArray())
    for(let i=0;i<4;i++){
      const offset = (i-1.5)*17
      const len = [81,89,82,66][i]
      form([section(70,offset,5,9,11),section(92,offset*1.1,10,9,9),
        section(76+len*.6,offset*1.22,19,8,8),section(70+len,offset*1.35,31,6.6,6.6),
        section(76+len,offset*1.35,34,4,4)],8,undefined,w.toArray())
    }
    form([section(15,-19,3,12,13),section(38,-37,9,13,13),
      section(63,-51,20,10,10),section(83,-58,29,8,8),
      section(90,-59,32,5,5)],10,undefined,w.toArray())
  }
  hand([-73,1666,201],[1,.09,.13],[0,1,-.38])
  hand([147,1841,124],[-.81,.59,.19],[.62,.8,.2])
}
