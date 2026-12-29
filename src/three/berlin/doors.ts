import * as T from 'three'
import {makeNavigation} from './navigation.ts'
import plan from './plan.json' with {type:'json'}

// Four wings rotate together. The angle of the occupied sector follows
// the pedestrian around the central spindle, in either direction.
export function galleryDoors(){
  const root=new T.Group()
  const finish=new T.MeshStandardMaterial()
  const parts:T.Mesh<T.BoxGeometry,T.MeshStandardMaterial>[]=[]
  const records=plan.doors.map(({x,z},i)=>{
    const rotor=new T.Group(),id='door-'+i
    rotor.position.set(x,0,z)
    root.add(rotor)
    function add(name:string,u:number,y:number,w:number,h:number,a:number){
      const mesh=new T.Mesh(new T.BoxGeometry(w,h,.046),finish)
      mesh.userData={doorId:id,finish:name}
      mesh.position.set(Math.cos(a)*u,y,-Math.sin(a)*u)
      mesh.rotation.y=a
      parts.push(mesh);rotor.add(mesh)
    }
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2
      add('glass',.54,1.3,1.06,2.52,a)
      for(const y of [.093,1.06,2.508])add('black',.535,y,1.071,.068,a)
      for(const u of [.035,1.06])add('steel',u,1.28,.062,2.5,a)
    }
    return {x,z,rotor,id,open:false}
  })
  let guided=false
  const hits=(x:number,z:number,y:number)=>y>-.5&&records.some(d=>{
    const dx=Math.abs(x-d.x),dz=Math.abs(z-d.z)
    return dx<.97&&dz<.85&&((!guided&&!d.open)||dz>.65||dx<.17&&dz<.19)
  })
  return {
    root,navigation:makeNavigation(hits),auto(value:boolean){guided=value},
    toggle(id:string){
      const d=records.find(d=>d.id===id)
      if(!d||guided)return false
      d.open=!d.open;return true
    },
    nearby(camera:T.Camera){
      const {x,y,z}=camera.position
      const d=records.find(p=>Math.hypot(x-p.x,z-p.z)<3.05&&Math.abs(y-1.6)<1)
      if(!d)return null
      return {id:d.id,es:'Puerta giratoria',en:'Revolving door',open:d.open}
    },
    tick(dt:number,camera?:T.Camera){
      let changed=false
      for(const d of records){
        const {x,z,y}=camera?.position??{x:0,z:0,y:0}
        const dx=x-d.x,dz=z-d.z,r=Math.hypot(dx,dz)
        const inside=camera&&Math.abs(y-1.6)<1&&r<1.38
        if(inside&&r<1.1)d.open=true
        const follow=inside&&(d.open||guided)
        const target=follow?Math.PI/4-Math.atan2(dz,dx):d.open||guided?Math.PI/4:0
        const diff=target-d.rotor.rotation.y
        const path=diff-Math.round(diff/(Math.PI/2))*(Math.PI/2)
        if(Math.abs(path)<.0001)continue
        d.rotor.rotation.y+=follow?path:T.MathUtils.clamp(path,-dt*2,dt*2)
        changed=true
      }
      return changed
    },
    display(materials:Map<string,T.MeshStandardMaterial>,clay:T.MeshStandardMaterial|null,visible:boolean,offset:number){
      root.visible=visible;root.position.y=offset
      for(const mesh of parts){
        const key=mesh.userData.finish
        mesh.material=clay&&key!=='glass'?clay:materials.get(key)??finish
      }
    },
    dispose(){parts.forEach(m=>m.geometry.dispose());finish.dispose();root.removeFromParent()}
  }
}