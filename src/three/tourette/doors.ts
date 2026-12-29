import * as T from 'three'
import plan from './plan.json' with {type:'json'}
import {makeNavigation} from './navigation.ts'

const names:Record<string,string[]>={entry:['Entrada','Entrance'],church:['Iglesia','Church'],refectory:['Refectorio','Refectory'],chapter:['Capítulo','Chapter'],classroom:['Aula','Classroom'],oratory:['Oratorio','Oratory']}

export function conventDoors(){
  const root=new T.Group()
  const records=plan.doors.map(d=>({...d,angle:0,open:false,dx:0,dz:0}))
  const doorIds=records.map(d=>d.id)
  const palette=new Map<string,T.MeshStandardMaterial>()
  const parts:{mesh:T.InstancedMesh; offsets:number[]; ids:number[]}[]=[]
  // Store repeated panels, kick plates and metal hardware in a few shared draws.
  function part(m:string,filter:string, ...offsets:number[]){
    const ids=records.map((_,i)=>i).filter(i=>!filter||records[i].mat===filter)
    const material=palette.get(m)??new T.MeshStandardMaterial({name:m})
    palette.set(m,material)
    const g=new T.BoxGeometry()
    g.setAttribute('color',new T.BufferAttribute(new Uint8Array(g.attributes.position.count*3).fill(255),3,true))
    const mesh=new T.InstancedMesh(g,material,ids.length)
    mesh.userData={finish:m,doorIds:ids.map(i=>doorIds[i])}
    mesh.frustumCulled=false
    mesh.castShadow=mesh.receiveShadow=m!=='glass'
    root.add(mesh)
    parts.push({mesh,offsets,ids})
  }
  for(const mat of ['birch','glass','inox','red'])part(mat,mat,.5,.5,0,1,1,.047)
  part('steel','',.5,.034,0,1,.051,.056)
  for(const side of [-1,1]){
    part('black','',.91,-1.03,side*.037,-.044,-.19,.049)
    part('inox','',.858,-1.059,side*.064,-.15,-.023,.024)
  }
  for(const t of [.06,.94])part('red','glass',t,.5,0,-.045,1,.079)
  const dummy=new T.Object3D()
  function update(){
    for(const {mesh,offsets:[u,v,depth,w,h,thickness],ids} of parts){
      ids.forEach((i,j)=>{
        const d=records[i],angle=d.angle*d.swing*Math.PI*.5
        const a=d.alongZ?angle-Math.PI/2:-angle
        d.dx=Math.cos(a)*(d.w-.074)
        d.dz=-Math.sin(a)*(d.w-.074)
        dummy.position.set(d.x+(d.alongZ?0:.037)+u*d.dx+Math.sin(a)*depth,d.y+(v<0?-v:v*d.h),d.z+(d.alongZ?.037:0)+u*d.dz+Math.cos(a)*depth)
        dummy.rotation.set(0,a,0)
        dummy.scale.set(w<0?-w:w*(d.w-.074),h<0?-h:h*(d.h-.078),thickness)
        dummy.updateMatrix()
        mesh.setMatrixAt(j,dummy.matrix)
      })
      mesh.instanceMatrix.needsUpdate=true
      mesh.boundingSphere=null
    }
  }
  update()
  const hits=(x:number,z:number,y:number)=>root.visible&&records.some(d=>{
    if(d.y>y+1.65||d.y+d.h<y+.08)return false
    const a=x-d.x,b=z-d.z
    const t=T.MathUtils.clamp((a*d.dx+b*d.dz)/(d.dx*d.dx+d.dz*d.dz),0,1)
    return (a-t*d.dx)**2+(b-t*d.dz)**2<.166**2
  })
  let guided=false
  return {
    root,navigation:makeNavigation(hits),
    auto(value:boolean){
      guided=value
      if(!value)return
      for(const d of records)if(['church','entry','refectory'].includes(d.id)){d.open=true;d.angle=1}
      update()
    },
    toggle(id:string){
      const d=records.find(d=>d.id===id)
      if(!d||guided||!root.visible)return false
      d.open=!d.open
      return true
    },
    nearby(camera:T.Camera){
      if(!root.visible)return null
      const {x,y,z}=camera.position
      let min=2.45**2,found
      for(const d of records){
        if(Math.abs(y-d.y-1.54)>1)continue
        const dx=d.x+(d.alongZ?0:d.w/2)-x,dz=d.z+(d.alongZ?d.w/2:0)-z
        const dist=dx*dx+dz*dz
        if(dist>=min)continue
        const [es,en]=names[d.id]??['Celda '+d.id.slice(-3),'Cell '+d.id.slice(-3)]
        found={es,en,id:d.id,open:d.open};min=dist
      }
      return found??null
    },
    tick(dt:number,camera?:T.Camera){
      let changed=false
      for(const d of records){
        const t=+d.open
        if(d.angle===t)continue
        const before=d.angle
        d.angle=T.MathUtils.clamp(before+Math.sign(t-before)*dt*1.38,0,1)
        update()
        if(camera&&hits(camera.position.x,camera.position.z,camera.position.y-1.55)){
          d.angle=before
          update()
        }else changed=true
      }
      return changed
    },
    display(materials:Map<string,T.MeshStandardMaterial>,clay:T.MeshStandardMaterial|null,visible:boolean,offset:number){
      root.visible=visible;root.position.y=offset
      for(const {mesh} of parts){
        const key=mesh.userData.finish
        mesh.material=clay&&key!=='glass'?clay:materials.get(key)??palette.get(key)!
      }
    },
    dispose(){
      parts.forEach(({mesh})=>{mesh.geometry.dispose();mesh.dispose()})
      palette.forEach(m=>m.dispose())
      root.removeFromParent()
    }
  }
}
