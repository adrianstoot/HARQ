import {MarchingCubes} from 'three/examples/jsm/objects/MarchingCubes.js'
import {seat, table} from './barcelona-furniture.mjs'

// Public sculpture is interpreted in the round. Coordinates follow the physical
// footprints (rather than the key numbers) on Chipperfield's terrace plan.
export function art({T,emit,layer,box,block}) {
  layer('ornament')
  const pi=Math.PI
  const local=(x,y,z,a=0)=>(m,g,f=1)=>emit(m,g.rotateY(a).translate(x,y,z),f)

  // Two Knoll Barcelona chairs and a glass table, assembled from the same
  // curved strips and individually tufted leather pads as in HARQ's pavilion.
  const lounge=(x,z,a=0)=>(m,g)=>local(x,0,z,a)(
    ({seam:'black',charcoal:'black',clear:'glass'})[m]??m,g)
  for(const s of [-1,1]){
    const x=-12.6+s*1.14
    seat(lounge(x,9.95,pi+s*.28),false)
    block(x-.4,9.51,x+.4,10.39,0,.76)
  }
  table(lounge(-12.6,9.82))
  block(-13.11,9.31,-12.09,10.33,0,.44)

  // The museum documents the Knoll Saphir sheer on three sides only.
  // Full-height wave heading with more relaxation and flare at the hem.
  for(const a of [0,pi/2,pi]){
    const put=local(0,0,0,a)
    put('steel',new T.BoxGeometry(49.43,.04,.06).translate(0,8.36,-24.68))
    for(const s of [-1,1]){
      const span=a===pi/2?9.08:7.05
      const folds=Math.round(span/.34),nx=folds*8,ny=6
      const g=new T.PlaneGeometry(1,1,nx,ny),p=g.attributes.position
      for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
        const u=i/nx,v=j/ny
        const theta=2*pi*folds*u+.12*v*Math.sin(32*u)+.31*Math.sin(17*u)
        const x=s*(24.58-span/2)+(u-.5)*(span+.18*v*v)
        const y=8.34-8.29*v+.014*v*Math.cos(theta+.12)
        const z=-24.68+(.139+.02*v)*Math.sin(theta)+.027*v*Math.cos(21*u)
        p.setXYZ(i+j*(nx+1),x,y,z)
      }
      g.computeVertexNormals()
      put('drape',g)
    }
  }

  // A. Calder, Têtes et queue. A pair of forked folded steel plates, discs,
  // cross webs and a third upturned tail. The plinth-free feet touch the plaza.
  // Overall envelope after the museum's 2021 list of works, 5.50 × 4.70 × 3.30 m.
  const calder=local(-39.6,0,42.8,-pi/4)
  function sheet(points,x,z,a,thickness=.038){
    const path=new T.Shape(points.map(([u,v])=>new T.Vector2(u,v)))
    const g=new T.ExtrudeGeometry(path,{depth:thickness,bevelSegments:1,
      bevelThickness:.002,bevelSize:.002,curveSegments:2})
    calder('calder',g.translate(0,0,-thickness/2).rotateY(a).translate(x,.002,z))
  }
  function fork(x,z,a,h,w,lean,tilt){
    const piece=(g)=>calder('calder',g.rotateY(a).translate(x,0,z))
    sheet([[-w,0],[-w+.12,0],[lean*.6-.08,h*.38],[lean*.6+.09,h*.38],
      [w-.12,0],[w,0],[lean+.26,h*.67],[lean+.10,h-.06],
      [lean-.09,h-.06],[lean-.32,h*.67]],x,z,a)
    piece(new T.CylinderGeometry(.405,.405,.051,48)
      .rotateX(pi/2+tilt).translate(lean,h,.04))
    for(const side of [-1,1]){
      // Inclined return flanges catch a fine edge highlight along each leg.
      const vx=lean-side*(w-.036)
      piece(new T.BoxGeometry(.033,Math.hypot(vx,h),.086)
        .rotateZ(-Math.atan2(vx,h)).translate(lean-vx/2,h/2,.016))
      for(let i=0;i<9;i++){
        const y=h*(.41+i*.052)
        piece(new T.CylinderGeometry(.017,.017,.056,6).rotateX(pi/2)
          .translate(lean*y/h+side*.082,y,0))
      }
    }
  }
  fork(-.42,1.29,.055,4.14,1.19,-.04,.02)
  fork(.67,-.72,.92,4.86,1.57,.51,1.02)
  sheet([[-1.42,0],[-1.26,0],[.46,2.52],[.79,4.62],[-.01,3.54],
    [-1.22,3.22],[-1.56,3.86],[-1.54,5.48],[-1.76,4.24],[-1.78,3.71],
    [-1.31,2.78],[-.72,2.11]],-.11,-.16,.22)
  sheet([[-1.56,0],[-1.45,0],[-.23,1.43],[.38,1.63],[1.13,0],
    [1.21,0],[1.01,3.82],[-.27,3.08],[-1.15,3.57]],-.28,.16,-1.23)
  block(-41.12,41.28,-38.08,44.32,0,5.5)

  // Smooth signed fields allow the bronze casts to read as continuous curved
  // surfaces rather than overlapping primitives. Only the baked mesh ships.
  const oval=(x,y,z,w,h,d)=>(Math.hypot(x/w,y/h,z/d)-1)*Math.min(w,h,d)
  function blend(a,b,r){
    const h=Math.max(0,1-Math.abs(a-b)/r)
    return Math.min(a,b)-h*h*r*.25
  }
  function cast(put,field,extent,n,brightness=1){
    const obj=new MarchingCubes(n,new T.MeshBasicMaterial(),false,false,20000)
    obj.isolation=0
    const f=i=>(2*i/n-1)*extent
    for(let k=0;k<n;k++)for(let j=0;j<n;j++)for(let i=0;i<n;i++)
      obj.setCell(i,j,k,-field(f(i),f(j),f(k)))
    obj.update()
    const g=new T.BufferGeometry()
    for(const name of ['position','normal']){
      const source=obj.geometry.attributes[name]
      g.setAttribute(name,new T.BufferAttribute(source.array.slice(0,obj.count*3),3))
    }
    obj.geometry.dispose()
    obj.material.dispose()
    g.normalizeNormals()
    put('bronze',g.scale(extent,extent,extent),brightness)
  }
  const moore=local(37.8,0,-43.2,-.63)
  moore('black',new T.CylinderGeometry(1.43,1.43,.34,64).translate(0,.17,0))
  moore('steel',new T.CylinderGeometry(1.437,1.437,.019,64).translate(0,.336,0))
  block(36.42,-44.58,39.18,-41.82,0,3.25)
  // H. Moore, Three Way Piece No. 2. A low bow-shaped disc meets three cropped
  // masses on a circular painted steel base.
  cast(local(37.8,1.80,-43.2,-.63),(x,y,z)=>{
    const bow=oval(x+.94-.32*y,y,z-.02, .72,1.49,.47)
    const hub=oval(x+.22,y+.07,z,.91,.65,.76)
    const upper=oval(x-.56,y-.53*x-.38,z+.17,.89,.49,.59)
    const arm=oval(x-.92,y+.20-.16*x,z-.13,1.23,.48,.56)
    const base=oval(x-.71+.29*y,y+.93,z+.19,.68,1.06,.7)
    const hollow=oval(x+.53,y-.92,z,.62,.47,1.16)
    let d=blend(blend(bow,hub,.34),upper,.32)
    d=blend(blend(d,base,.26),arm,.4)
    d=-blend(-d,hollow,.18)
    return Math.max(d,-1.49-y,y-1.42,x+.27*z-1.71,x-.64*y-1.97)
  },2.35,44)

  // Two small studies on the garden's existing sculpture pads. Movable
  // pieces are indicative of the collection, not an inventory of an exhibition.
  for(const [x,z,w,d] of [[-65.4,-12.2,1.02,2.97],[-65.4,12.2,1.02,2.97]]){
    box('granite',x,-5.47,z,w,.26,d)
    block(x-w/2,z-d/2,x+w/2,z+d/2,-5.6,-2)
  }
  for(let i=0;i<3;i++){
    const h=[1.93,2.44,1.52][i]
    cast(local(-65.4,-5.34+h/2,-13.08+i*.88,i*.73),(x,y,z)=>{
      const t=y/h
      return oval(x-.18*Math.sin(t*5+i),y,z-.11*Math.sin(t*4),
        .19+.08*Math.sin(9*t+i),h/2,.33)
    },1.61,22,.58)
  }
  cast(local(-65.4,-4.59,12.2,-pi/2),(x,y,z)=>{
    const base=oval(x+.1,y+.57,z,1.21,.23,.41)
    const body=oval(x+.48+.44*y,y,z,.54,.75,.48)
    const arch=oval(x-.63,y+.23+.31*x,z,.53,.42,.29)
    return Math.max(-y-.8,blend(blend(base,body,.18),arch,.2))
  },1.7,30,.63)
}
