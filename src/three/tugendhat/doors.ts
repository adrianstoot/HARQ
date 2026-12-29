import * as T from 'three'
import {makeNavigation} from './navigation.ts'
import plan from './plan.json' with {type:'json'}

export function villaDoors(){
  const root=new T.Group(),fallback=new T.MeshStandardMaterial()
  const parts:T.Mesh<T.BoxGeometry,T.MeshStandardMaterial>[]=[]
  const records=plan.doors.map((d,i)=>{
    const {x,z,y,w,h,axis,m}=d
    const id='villa-'+i,lower=m==='lower',glass=lower||m==='glass'
    const frame=new T.Group(),leaf=new T.Group()
    frame.position.set(x,y,z);frame.rotation.y=axis?-Math.PI/2:0
    root.add(frame);frame.add(leaf);leaf.position.x=-w/2
    function add(name:string,u:number,v:number,t:number,l:number,k:number,b:number){
      const geo=new T.BoxGeometry(l,k,b)
      geo.setAttribute('color',new T.BufferAttribute(new Float32Array(geo.attributes.position.count*3).fill(1),3))
      const attr=geo.attributes.uv
      for(let j=0;j<attr.count;j++)attr.setXY(j,attr.getY(j)*k*.5,attr.getX(j)*l)
      const mesh=new T.Mesh(geo,fallback)
      mesh.userData={doorId:id,finish:name}
      mesh.position.set(u,v,t);mesh.castShadow=name!=='glass'&&name!=='seal'
      mesh.receiveShadow=true
      parts.push(mesh);leaf.add(mesh);return mesh
    }
    const panel=add(glass?'glass':m,w/2,h/2,0,w-.048,h-.035,glass?.018:.059)
    if(glass){
      for(const u of [.033,w-.033])add('steel',u,h/2,0,.052,h,.067)
      for(const v of [.04,h-.04])add('steel',w/2,v,0,w,.079,.072)
    }
    const seam=lower?add('seal',w/2,h/2,0,.019,h,.022):null
    if(!lower)for(const k of [-1,1]){
      add('chrome',w-.122,.99,k*.045,.051,.157,.025)
      add('chrome',w-.122,1.043,k*.071,.036,.03,.067)
      add('chrome',w-.167,1.043,k*.104,.149,.025,.026)
    }
    if(seam)seam.visible=false
    panel.name=lower?'Vertical sash':'Pivoting leaf'
    return {...d,id,lower,leaf,seam,open:false,t:0}
  })
  let guided=false
  const hits=(x:number,z:number,y:number)=>records.some(d=>{
    if(d.lower||Math.abs(y-d.y)>.28)return false
    const u=(d.axis?z-d.z:x-d.x)+d.w*.5,v=d.axis?d.x-x:z-d.z
    const a=d.leaf.rotation.y,c=Math.cos(a),s=Math.sin(a)
    return Math.hypot(u-c*T.MathUtils.clamp(u*c-v*s,0,d.w),v+s*T.MathUtils.clamp(u*c-v*s,0,d.w))<.142
  })
  return {
    root,navigation:makeNavigation(hits),auto(value:boolean){guided=value},
    period(older:boolean){for(const d of records)if(d.seam)d.seam.visible=older},
    toggle(id:string){
      const d=records.find(d=>d.id===id)
      if(!d||guided)return false
      d.open=!d.open;return true
    },
    nearby(camera:T.Camera){
      const {x,y,z}=camera.position
      let nearest,dist=2.28
      for(const d of records){
        if(Math.abs(y-1.61-d.y)>1)continue
        const r=d.lower?Math.hypot(Math.max(0,Math.abs(x-d.x)-2.3),z-d.z):Math.hypot(x-d.x,z-d.z)
        if(r<dist){dist=r;nearest=d}
      }
      if(!nearest)return null
      return {id:nearest.id,es:nearest.lower?'Ventanal retráctil':'Puerta',en:nearest.lower?'Retractable window':'Door',open:nearest.open}
    },
    tick(dt:number,camera?:T.Camera){
      let changed=false
      for(const d of records){
        const {x,z,y}=camera?.position??{x:0,z:0,y:0}
        const near=camera&&Math.abs(y-1.61-d.y)<1&&Math.hypot(x-d.x,z-d.z)<2.13
        const target=guided&&!d.lower?Number(near??false):Number(d.open)
        if(d.t===target)continue
        const before=d.leaf.rotation.y
        const step=T.MathUtils.clamp(target-d.t,-dt*(d.lower?.38:1.55),dt*(d.lower?.38:1.55))
        const next=d.t+step,k=next*next*(3-2*next)
        if(d.lower)d.leaf.position.y=-3.19*k
        else{
          d.leaf.rotation.y=d.sign*k*1.564
          if(!guided&&near&&hits(x,z,d.y)){d.leaf.rotation.y=before;continue}
        }
        d.t=next;changed=true
      }
      return changed
    },
    display(materials:Map<string,T.MeshStandardMaterial>,clay:T.MeshStandardMaterial|null,visible:boolean,offset:number){
      root.visible=visible;root.position.y=offset
      for(const mesh of parts){
        const key=mesh.userData.finish
        mesh.material=clay&&key!=='glass'?clay:materials.get(key)??fallback
      }
    },
    dispose(){parts.forEach(m=>m.geometry.dispose());fallback.dispose();root.removeFromParent()}
  }
}
