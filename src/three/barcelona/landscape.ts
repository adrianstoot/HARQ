import * as T from 'three'
import { X, Z, rise, unit } from './plan'

// Garden outline and position of the hillside access follow the Fundació's
// Plano Entorno. The planting and terrain elevations are interpretations.
export function landscape(invalidate: () => void) {
  const root = new T.Group()
  root.name = 'Montjuïc'
  let seed = 1929, disposed = false
  const random = () => ((seed = Math.imul(1664525, seed) + 1013904223 | 0) >>> 0) / 4294967296
  const loader = new T.TextureLoader()
  const textures: T.Texture[] = []
  function texture(path: string) {
    const map = loader.load('assets/' + path, () => { if (!disposed) invalidate() })
    map.wrapS = map.wrapT = T.RepeatWrapping
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    textures.push(map)
    return map
  }
  function add(mesh: T.Mesh, cast = false) {
    mesh.castShadow = cast
    mesh.receiveShadow = true
    root.add(mesh)
  }
  const lawn = texture('savoye/leafy_grass_Diffuse.jpg')
  const paving = texture('savoye/concrete_pavers_Diffuse.jpg')
  const grass = new T.MeshStandardMaterial({map:lawn, vertexColors:true, roughness:1})
  const plaza = new T.MeshStandardMaterial({map:paving, roughness:.88, color:0xffe6c6})
  const grade = (z:number) => -rise + T.MathUtils.clamp((Z(0) - z) / (7*unit),0,1)*rise
    + T.MathUtils.clamp((Z(-7) - z) / (13*unit),0,1)*3.44
  function surface(x1:number,z1:number,x2:number,z2:number,green:boolean) {
    const width=x2-x1, depth=z2-z1
    const g = new T.PlaneGeometry(width,depth,Math.ceil(width),Math.ceil(depth)).rotateX(-Math.PI/2)
    const {position:p,uv}=g.attributes, tint:number[]=[]
    for(let i=0;i<p.count;i++){
      const x=p.getX(i)+(x1+x2)/2, z=p.getZ(i)+(z1+z2)/2
      p.setXYZ(i,x,green?grade(z)-.018:-rise,z)
      const period=green?4.6:3.3
      uv.setXY(i,x/period,z/period)
      const k=.74+.1*Math.sin(x*1.35+z*.55)+.13*random()
      tint.push(k*.82,k,k*.73)
    }
    if(green) g.setAttribute('color',new T.Float32BufferAttribute(tint,3))
    g.computeVertexNormals()
    add(new T.Mesh(g,green?grass:plaza))
  }
  surface(-85,-85,85,Z(11),true)
  surface(-85,Z(11),85,85,false)
  // The cut in the podium is open at grade, with the forecourt extending
  // across the entire base of the stair. Curbs and risers share a draw call.
  const blocks:T.Matrix4[]=[]
  const pose=new T.Object3D()
  function stone(x:number,y:number,z:number,w:number,h:number,d:number){
    pose.position.set(x,y,z)
    pose.scale.set(w,h,d)
    pose.updateMatrix()
    blocks.push(pose.matrix.clone())
  }
  for(let i=-21;i<21;i++){
    stone(2*i+1,-rise+.025,Z(18.5),1.992,.05,.22)
    if(i>14 || i< -14)stone(2*i+1,-rise+.06,Z(11),1.993,.15,.17)
  }
  const flight=13*unit/3, tread=(flight-1.42)/8
  for(let i=0;i<3;i++){
    const z=Z(-7)-i*flight, y=3.48*i/3
    for(let j=0;j<8;j++){
      const top=y+3.48*(j+1)/24
      stone(X(29),top-.38,z-tread*(j+.5),3.25,.76,tread-.002)
    }
    stone(X(29),y+1.16-.38,z-flight+.71,3.25,.76,1.42)
  }
  const kerbs=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({color:0xc2b39e}),blocks.length)
  blocks.forEach((m,i)=>kerbs.setMatrixAt(i,m))
  add(kerbs,true)

  // Distant tree belt and crossed silhouettes at the edge of the clearing.
  // UVs inset within the 4x3 tree atlas to keep adjacent crowns out of mipmaps.
  const forest=texture('ronchamp/datos/forest.webp')
  const trees=new T.MeshBasicMaterial({map:forest, vertexColors:true, alphaTest:.39, side:T.DoubleSide, toneMapped:false})
  const pos:number[]=[], uv:number[]=[], color:number[]=[], ids:number[]=[]
  function tree(x:number,z:number,height:number,near:boolean) {
    const cell=Math.floor(random()*12), k=.65+random()*.31
    const orientation=Math.atan2(-x,-z)
    for(let i=0;i<(near?2:1);i++){
      const a=orientation+i*Math.PI/2, start=pos.length/3
      for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
        const s=(u-.5)*height, t=k*(.65+.35*v)
        pos.push(x+s*Math.cos(a),grade(z)+(v-.092)*height,z-s*Math.sin(a))
        uv.push((cell%4+.008+u*.984)/4,(Math.floor(cell/4)+.008+v*.984)/3)
        color.push(t*.96,t,t*.78)
      }
      ids.push(start,start+1,start+2,start,start+2,start+3)
    }
  }
  for(let i=0;i<155;i++){
    const a=2.39996*i, d=43+random()*20
    tree(Math.cos(a)*d,Math.sin(a)*d,9+random()*12,false)
  }
  for(const [x,z,h] of [
    [-10,5,11],[-8,-2,14],[-9,-9,12],[-4,-13,15],[2,-14,12],[8,-16,11],
    [13,-16,15],[17,-12,9],[22,-14,8],[35,-15,14],[40,-13,12],[47,-13,13],
    [50,-8,10],[56,-5,9],[59,-12,13],[64,-3,15],[67,3,14],[65,8,11],[59,17,10]
  ])tree(X(x),Z(z),h,true)
  const belt=new T.BufferGeometry()
  belt.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  belt.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  belt.setAttribute('color',new T.Float32BufferAttribute(color,3))
  belt.setIndex(ids)
  add(new T.Mesh(belt,trees),true)

  // Clipped bushes. Perturb vertices from their local coordinates so that
  // coincident seam vertices move together, including at the silhouette.
  const crown=new T.IcosahedronGeometry(1,4)
  const p=crown.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i), y=p.getY(i), z=p.getZ(i)
    const r=1+.07*Math.sin(24*x+11*z)*Math.sin(31*y-13*x)
    p.setXYZ(i,x*r,Math.min(.73,y)*r,z*r)
  }
  crown.computeVertexNormals()
  const shrubs = new T.InstancedMesh(crown,new T.MeshStandardMaterial({map:lawn,roughness:1}),130)
  let count=0
  function bush(x:number,z:number,r:number,h:number){
    pose.position.set(x,grade(z)+h*.27,z)
    pose.rotation.y=random()*6.28
    pose.scale.set(r,h,r*.95)
    pose.updateMatrix()
    shrubs.setMatrixAt(count,pose.matrix)
    shrubs.setColorAt(count++,new T.Color(.35+random()*.28,.51+random()*.23,.26+random()*.23))
  }
  for(let i=0;i<21;i++){
    bush(X(52.6+i*.57),Z(10.3),.65,.91)
    bush(X(-4.3-i*.55),Z(10.3),.7,1.07)
  }
  for(let i=0;i<64;i++){
    const x=random()*66-33
    if(Math.abs(x-X(29))>4.1)bush(x,Z(-12-random()*6),1+random()*1.8,1+random()*1.6)
  }
  shrubs.count=count
  add(shrubs,true)
  return {root,dispose(){
    disposed=true
    for(const map of textures)map.dispose()
    root.traverse(obj=>{
      if(!(obj instanceof T.Mesh))return
      if(obj instanceof T.InstancedMesh)obj.dispose()
      obj.geometry.dispose()
      obj.material.dispose()
    })
  }}
}
