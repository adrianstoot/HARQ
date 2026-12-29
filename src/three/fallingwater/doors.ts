import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { createWalk } from './navigation.ts'

// HABS PA-5346 plan openings (metres). The West Terrace double bifold is
// documented at https://fallingwater.org/projects/world-heritage-preservation/
// Hardware, partition leaves and swing directions are interpretive.
type Opening={
  id:string; es:string; en:string
  x:number; y:number; z:number; width:number; height:number
  alongZ?:boolean; wood?:boolean; fold?:boolean; swing:number
}
const openings:Opening[]=[
  {id:'west',es:'Plegable del salón',en:'Living room bifold',x:-5.5,y:0,z:4.15,width:1.2,height:2.26,alongZ:true,fold:true,swing:-1},
  {id:'east',es:'Terraza del arroyo',en:'Creek terrace',x:4.9,y:0,z:1.1,width:1,height:2.26,alongZ:true,swing:1},
  {id:'kitchen',es:'Cocina',en:'Kitchen',x:-5.275,y:0,z:-7,width:1,height:2.26,alongZ:true,wood:true,swing:-1},
  {id:'bedroom',es:'Dormitorio principal',en:'Main bedroom',x:-4.65,y:2.72,z:-5.35,width:1.45,height:2.04,wood:true,swing:-1},
  {id:'terrace',es:'Terraza del dormitorio',en:'Bedroom terrace',x:-3.5,y:2.72,z:-.25,width:1.15,height:2.04,swing:-1},
  {id:'study',es:'Terraza del estudio',en:'Study terrace',x:-1.6,y:5.1,z:-5.25,width:1.1,height:2.08,swing:-1}
]
type Segment={x:number; z:number; dx:number; dz:number}
function distanceSq(s:Segment,x:number,z:number){
  const u=x-s.x,v=z-s.z
  const t=T.MathUtils.clamp((u*s.dx+v*s.dz)/(s.dx*s.dx+s.dz*s.dz),0,1)
  return (u-t*s.dx)**2+(v-t*s.dz)**2
}
type Material='glass'|'red'|'wood'|'brass'|'black'

// Merge frame profiles, hinges and handle components per moving leaf.
function fabrication(parent:T.Group,id:string,palette:Map<string,T.MeshStandardMaterial>){
  const stock=new Map<Material,T.BufferGeometry[]>()
  function part(m:Material,g:T.BufferGeometry,x:number,y:number,z:number){
    if(!stock.has(m))stock.set(m,[])
    stock.get(m)!.push(g.translate(x,y,z))
  }
  function box(m:Material,x:number,y:number,z:number,w:number,h:number,d:number){
    const g=new T.BoxGeometry(w,h,d)
    if(m==='wood'){
      const {uv}=g.attributes
      for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i)*h,uv.getX(i)*w+x)
    }
    part(m,g,x,y,z)
  }
  function pin(m:Material,x:number,y:number,z:number,r:number,h:number,axis:'x'|'y'|'z'){
    const g=new T.CylinderGeometry(r,r,h,12)
    if(axis==='x')g.rotateZ(Math.PI/2)
    if(axis==='z')g.rotateX(Math.PI/2)
    part(m,g,x,y,z)
  }
  function finish(){
    for(const [name,parts] of stock){
      const geometry=mergeGeometries(parts)
      const color=new Uint8Array(geometry.attributes.position.count*3).fill(255)
      geometry.setAttribute('color',new T.BufferAttribute(color,3,true))
      const mesh=new T.Mesh(geometry,palette.get(name))
      mesh.name='door · '+name
      mesh.userData.doorId=id
      mesh.userData.finish=name
      mesh.castShadow=mesh.receiveShadow=name!=='glass'
      parent.add(mesh)
      for(const part of parts)part.dispose()
    }
  }
  return {box,pin,finish}
}

function doorway(spec:Opening,palette:Map<string,T.MeshStandardMaterial>){
  const frame=new T.Group()
  const {x,y,z,width,height,wood,alongZ,fold,id}=spec
  frame.name=spec.en
  frame.position.set(x,y,z)
  frame.rotation.y=alongZ?-Math.PI/2:0
  const m=wood?'wood':'red'
  const fixed=fabrication(frame,id,palette)
  const jamb=wood?.068:.036
  const span=width-2*jamb
  const h=height-.05
  for(const u of [jamb/2,width-jamb/2])fixed.box(m,u,height/2,0,jamb,height,wood?.17:.082)
  fixed.box(m,width/2,height-.021,0,span,.042,wood?.17:.082)
  fixed.box('brass',width/2,.006,0,span,.012,.062)
  if(fold)for(const e of [-1,1])fixed.box('black',width/2,h+.004,.021*e,span,.012,.007)
  fixed.finish()
  const count=fold?4:1
  const w=span/count
  const links=Array.from({length:count},(_,i)=>{
    const leaf=new T.Group()
    frame.add(leaf)
    const {box,pin,finish}=fabrication(leaf,id,palette)
    if(wood){
      box('wood',w*.5,h*.5+.009,0,w-.008,h-.02,.046)
      for(const side of [-1,1]){
        box('wood',w*.5,.135,.026*side,w-.02,.19,.006)
        box('brass',w*.5,.039,.028*side,w-.02,.012,.007)
      }
    }else{
      const stile=fold?.024:.042
      for(const u of [stile/2,w-stile/2])box('red',u,h*.5+.006,0,stile-.002,h-.018,.04)
      for(const [v,t] of [[.059,.09],[h-.025,.037],[1.016,fold?.019:.029]]){
        box('red',w/2,v,0,w-2*stile,t,.041)
      }
      box('glass',w/2,h*.5+.03,0,w-2*stile,h-.154,.006)
      for(const u of [stile,w-stile])box('black',u,h*.5+.03,.004,.004,h-.154,.009)
    }
    for(const v of [.18,h*.5,h-.16]){
      pin('brass',.006,v,.025*(i%2===0?-1:1),.008,.082,'y')
    }
    if(!fold||i===1||i===2){
      const u=fold?(i===1?w-.025:.025):w-.048
      for(const side of [-1,1]){
        box('brass',u,1.016,.025*side,.039,.145,.01)
        pin('brass',u,1.016,.052*side,.013,.055,'z')
        pin('brass',u, .977,.035*side,.01,.015,'z')
        if(fold)pin('brass',u,1.016,.078*side,.009,.145,'y')
        else pin('brass',u-.05,1.016,.078*side,.012,.13,'x')
      }
    }
    finish()
    return {leaf,line:{x:0,z:0,dx:0,dz:0}}
  })

  // Both outer pivots of the folding door remain fixed. Equal-and-opposite
  // rotations keep the two inner leaders on the head track. Collision
  // segments are transformed by the same joint angles as the visible leaves.
  let progress=0,open=false
  function pose(t:number){
    const angle=T.MathUtils.smoothstep(t,0,1)*spec.swing*Math.PI*(fold?.464:.5)
    for(let i=0;i<links.length;i++){
      const {leaf,line}=links[i]
      const right=fold&&i>1,reverse=fold&&(i===1||i===2)
      const a=reverse?-angle:angle
      const du=w*Math.cos(a),dv=-w*Math.sin(a)
      const u=right?width-jamb-(4-i)*du:jamb+i*du
      const v=i%2===0?0:-dv
      leaf.position.set(u,0,v)
      leaf.rotation.y=a
      line.x=x+(alongZ?-v:u)
      line.z=z+(alongZ?u:v)
      line.dx=alongZ?-dv:du
      line.dz=alongZ?du:dv
    }
  }
  pose(0)
  const touches=(px:number,pz:number)=>links.some(({line})=>distanceSq(line,px,pz)<.196**2)
  const center=new T.Vector3(x+(alongZ?0:width*.5),y+1.25,z+(alongZ?width*.5:0))
  return {
    frame,center,spec,
    get open(){return open},
    toggle(){open=!open},
    blocks(px:number,pz:number,py:number){
      return py<y+height&&py+1.7>y&&touches(px,pz)
    },
    tick(dt:number,camera?:T.Camera){
      const target=open?1:0
      const dir=Math.sign(target-progress)
      if(!dir)return false
      // Substeps prevent a fast closing door skipping over the visitor.
      const previous=progress
      const delta=Math.min(Math.abs(target-progress),Math.max(0,dt)/(fold?.84:.68))
      const steps=Math.ceil(delta/.023)
      for(let i=0;i<steps;i++){
        const next=i===steps-1?previous+dir*delta:progress+dir*delta/steps
        pose(next)
        if(camera&&Math.abs(camera.position.y-(y+1.55))<1&&touches(camera.position.x,camera.position.z)){
          pose(progress)
          break
        }
        progress=next
      }
      return progress!==previous
    }
  }
}

export function createDoors(){
  const root=new T.Group()
  root.name='Fallingwater · operable doors'
  const palette=new Map<string,T.MeshStandardMaterial>()
  for(const [key,color] of Object.entries({red:0x953929,wood:0x71442d,brass:0xbd8848,black:0x302523,glass:0x83a4b2})){
    const glass=key==='glass'
    palette.set(key,new T.MeshStandardMaterial({color,transparent:glass,opacity:glass?.26:1,depthWrite:!glass,
      metalness:key==='brass'?.76:.17,roughness:glass?.09:.38}))
  }
  const doors=openings.map(spec=>doorway(spec,palette))
  root.add(...doors.map(d=>d.frame))
  function toggle(id:string){
    const door=doors.find(d=>d.spec.id===id)
    if(!door||!root.visible)return false
    door.toggle()
    return true
  }
  return {
    root,toggle,
    display(materials:Map<string,T.MeshStandardMaterial>,clay:T.MeshStandardMaterial|null,visible:boolean,offset:number){
      root.visible=visible
      root.position.y=offset
      root.traverse(obj=>{
        if(obj instanceof T.Mesh){
          const key=obj.userData.finish
          obj.material=clay&&key!=='glass'?clay:materials.get(key)??palette.get(key)
        }
      })
    },
    navigation:createWalk((x,z,y)=>root.visible&&doors.some(door=>door.blocks(x,z,y))),
    nearby(camera:T.Camera){
      if(!root.visible)return null
      let candidate:typeof doors[number]|undefined,nearest=2.25**2
      for(const door of doors){
        if(Math.abs(camera.position.y-door.center.y)>.96)continue
        const d=door.center.distanceToSquared(camera.position)
        if(d<nearest){candidate=door;nearest=d}
      }
      if(!candidate)return null
      const {id,es,en}=candidate.spec
      return {id,es,en,open:candidate.open}
    },
    tick(dt:number,camera?:T.Camera){
      let changed=false
      for(const door of doors)if(door.tick(dt,camera))changed=true
      return changed
    },
    dispose(){
      root.traverse(obj=>{if(obj instanceof T.Mesh)obj.geometry.dispose()})
      palette.forEach(mat=>mat.dispose())
      root.removeFromParent()
    }
  }
}
