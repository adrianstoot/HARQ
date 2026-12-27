import * as T from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js'
import type { GraphicsQuality } from '@/types/harq'
import type { Layer } from '../atelier/builder'
import type { VisitModel } from './model'
import { loadPavilion } from '../barcelona/model'
import { barcelonaWalk } from '../barcelona/promenade'
import { loadFallingwater, livingRoomReflection } from '../fallingwater/model'
import { forest } from '../fallingwater/forest'
import { creek } from '../fallingwater/creek'
import { wrightWalk, starts } from '../fallingwater/navigation'
import { landscape } from '../barcelona/landscape'
import { poolMirror } from '../barcelona/water'
import { Promenade, type Mode } from './Promenade'
import { X, Z } from '../barcelona/plan'

type Point=[number,number,number]
type Pose=[Point,Point,number]
const at=(x:number,y:number,z:number):Point=>[X(x),y,Z(z)]
const barcelona:Record<string,Pose>={
  orbit:[at(8,1.12,16.75),at(27,1.26,9.3),35],
  aerial:[at(50,21,41),at(27,.75,6),46],
  detail:[at(37.3,1.39,10.94),at(39.8,1.14,6.2),55],
  court:[at(46.25,1.25,8.35),at(49,1.03,2.4),47],
  bench:[at(21.3,1.45,5.87),at(8,1.32,2.66),50],
  entry:[at(41.8,1.17,19.5),at(34.85,1.16,10.4),51],
  section:[[0,1.1,89],[0,1.1,0],24],
  plan2d:[[0,83,.001],[0,0,0],26],
  elevation:[[0,1.1,98],[0,1.1,0],23]
}
const house:Record<string,Pose>={
  orbit:[[-27,-.55,20.5],[-3.65,.18,2.8],43],
  aerial:[[-22,19,30],[0,.8,0],47],
  detail:[[-17,-1,7.7],[-4,1.3,1.3],57],
  falls:[[-16,-3.3,12],[-5.8,-4.75,4.7],43],
  living:[[2.81,1.52,-2.14],[-3.8,1.06,.22],64],
  hearth:[[-.54,1.43,-1.7],[-4.7,.96,-2.77],56],
  water:[[.05,1.42,3.54],[3.3,-.13,3.5],64],
  master:[[-3.77,4.14,-1.08],[-2.88,3.72,-3.69],61],
  upper:[[-3.22,4.21,6.85],[-3.33,4,.13],56],
  study:[[-6.43,6.55,-5.27],[-7.45,6.05,-7.96],63],
  section:[[0,2.3,59],[0,2.3,0],23],
  plan2d:[[0,54,.001],[0,0,0],26],
  elevation:[[0,2.3,65],[0,2.3,0],23]
}
const gap:Record<Layer,number>={site:0,ornament:1.55,structure:3.2,envelope:6.5,roof:10.1}
type Marker=(x:number,z:number,angle:number,t:number,mode:Mode,floor:number)=>void
export class VisitScene {
  private scene=new T.Scene()
  private camera=new T.PerspectiveCamera(42,1,.034,320)
  private renderer:T.WebGLRenderer
  private orbit:OrbitControls
  private sun=new T.DirectionalLight()
  private sky=new T.HemisphereLight(0xfffbf4,0xb09d80,.78)
  private water?:ReturnType<typeof poolMirror>
  private garden:ReturnType<typeof landscape>
  private observer:ResizeObserver
  private abort=new AbortController()
  private model?:VisitModel
  private hdr?:T.Texture
  private probe?:T.WebGLCubeRenderTarget
  private floorMirror?:ReturnType<typeof livingRoomReflection>
  private dirty=true
  private view='orbit'
  private cut:number|null=null
  private frame=0
  private last=0
  private hour=11.5
  private reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  private flight?:{time:number;from:T.Vector3;aim:T.Vector3;to:T.Vector3;target:T.Vector3;fov:number}
  private tweenFov=35
  private river?:ReturnType<typeof creek>
  private flow=1
  onRender?:()=>void
  setFlow(flow:number){this.flow=flow;this.dirty=true}
  private poses:Record<string,Pose>
  private mobile:boolean
  private ultra:boolean
  private lastRipple=0
  private pendingShadow=true
  private hydrated=false
  private lift=0
  private clay=false
  private layers:Record<Layer,boolean>={site:true,structure:true,envelope:true,roof:true,ornament:true}
  readonly ready:Promise<void>
  readonly tour:Promenade

  constructor(private host:HTMLElement,quality:GraphicsQuality,mark:Marker,escape:()=>void,private wright:boolean){
    this.poses=wright?house:barcelona
    this.mobile=host.clientWidth<760
    this.ultra=quality==='ultra'
    const renderer=this.renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
    renderer.toneMapping=T.ACESFilmicToneMapping
    renderer.toneMappingExposure=1.03
    renderer.shadowMap.enabled=true
    renderer.shadowMap.autoUpdate=false
    renderer.shadowMap.type=T.PCFSoftShadowMap
    host.appendChild(renderer.domElement)
    const sun=this.sun
    sun.castShadow=true
    const resolution=this.mobile?1536:(this.ultra?4096:3072)
    sun.shadow.mapSize.set(resolution,resolution)
    Object.assign(sun.shadow.camera,{left:-34,right:34,top:25,bottom:-25,near:3,far:138})
    sun.shadow.camera.updateProjectionMatrix()
    sun.shadow.bias=-.00013
    sun.shadow.normalBias=.018
    if(wright){
      this.river=creek(this.invalidate)
      const glow=new T.PointLight(0xffe6c6,2.6,6)
      glow.position.set(-1.228,1.61,-2.814)
      this.scene.add(this.river.root,glow)
    }else this.water=poolMirror(renderer,this.mobile?640:this.ultra?1536:1024)
    this.scene.background=new T.Color(0xb2cfe1)
    this.scene.fog=new T.FogExp2(0xd1d7d2,.0052)
    this.garden=(wright?forest:landscape)(this.invalidate)
    this.scene.add(sun,sun.target,this.sky,this.garden.root)
    if(this.water)this.scene.add(this.water)
    this.orbit=new OrbitControls(this.camera,renderer.domElement)
    this.orbit.enableDamping=true
    this.orbit.dampingFactor=.105
    this.orbit.minDistance=.2
    this.orbit.maxDistance=142
    this.orbit.maxPolarAngle=Math.PI*(wright?.63:.522)
    this.orbit.addEventListener('change',()=>{this.dirty=true})
    this.orbit.addEventListener('start',()=>{this.flight=undefined})
    this.tour=new Promenade(renderer.domElement,this.camera,wright?wrightWalk:barcelonaWalk,(p,t,m)=>{
      mark(p.x,p.z,-p.yaw*180/Math.PI,t,m,p.level??0)
      this.dirty=true
    },escape)
    this.resize()
    this.observer=new ResizeObserver(this.resize)
    this.observer.observe(host)
    this.preset('orbit',false)
    this.sunlight(this.hour)
    this.ready=this.load()
  }

  private async load(){
    const {signal}=this.abort
    new RGBELoader().loadAsync('assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr').then(hdr=>{
      if(signal.aborted){hdr.dispose();return}
      hdr.mapping=T.EquirectangularReflectionMapping
      this.scene.environment=this.hdr=hdr
      this.scene.environmentIntensity=this.wright?.32:.34
      this.sunlight(this.hour)
      this.update()
    }).catch(()=>{ /* Keep the fallback sky if the optional HDR is unavailable. */ })
    this.model=await (this.wright?loadFallingwater:loadPavilion)(signal)
    if(signal.aborted){this.model.dispose();return}
    this.scene.add(this.model.root)
    if(this.wright&&!this.mobile)this.floorMirror=livingRoomReflection(this.model.materials.get('flag')!)
    this.hydrated=true
    this.update()
    this.draw(performance.now())
  }

  // Capture the actual glade once from the edge of the living room. Reuse
  // the probe for steel-framed glazing and the stream, never per frame.
  private reflectSite(){
    if(!this.river||!this.hdr||this.probe||!this.model||this.clay||this.cut!==null||
        this.lift||!this.river.root.visible||Object.values(this.layers).includes(false))return
    const target=new T.WebGLCubeRenderTarget(128,{type:this.renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType})
    const probe=new T.CubeCamera(.12,120,target)
    probe.position.set(-3.3,1.73,6.94)
    this.model.root.visible=false
    try {
      probe.update(this.renderer,this.scene)
    } finally {
      this.model.root.visible=true
    }
    this.probe=target
    const glass=this.model.materials.get('glass')!
    glass.envMap=target.texture
    glass.envMapIntensity=1.6
    glass.needsUpdate=true
    this.river.root.traverse(node=>{
      if(node instanceof T.Mesh && (node.name==='Upper run'||node.name==='Plunge pool')){
        node.material.envMap=target.texture
        node.material.envMapIntensity=.92
        node.material.needsUpdate=true
      }
    })
  }

  // Re-render at the requested long edge, preserving the current framing.
  // toBlob snapshots the drawing buffer before the live viewport is restored.
  snapshot(longEdge:number):Promise<Blob>{
    const renderer=this.renderer,canvas=renderer.domElement
    const aspect=this.camera.aspect
    const width=Math.round(longEdge*Math.min(1,aspect))
    const height=Math.round(longEdge*Math.min(1,1/aspect))
    const size=renderer.getSize(new T.Vector2()),ratio=renderer.getPixelRatio()
    try{
      renderer.setDrawingBufferSize(width,height,1)
      if(canvas.width!==width||canvas.height!==height)throw new Error('Unsupported output size')
      this.floorMirror?.update(renderer,this.scene,this.camera,this.pendingShadow)
      renderer.render(this.scene,this.camera)
      return new Promise((resolve,reject)=>canvas.toBlob(blob=>{
        if(blob)resolve(blob)
        else reject(new Error('PNG encoding failed'))
      },'image/png'))
    }finally{
      renderer.setDrawingBufferSize(size.x,size.y,ratio)
      this.dirty=true
    }
  }

  private invalidate=()=>{this.dirty=true;this.pendingShadow=true}
  private update(){
    const section=this.view==='section',plan=this.view==='plan2d'
    const clip=this.cut!==null
    this.renderer.clippingPlanes=clip?[new T.Plane(new T.Vector3(0,-1,0),this.cut!*(this.wright?10:3.65))]:
      section?[new T.Plane(new T.Vector3(0,0,-1),this.wright?-.9:Z(7.55))]:
      plan?[new T.Plane(new T.Vector3(0,-1,0),1.22)]:[]
    const studio=section||plan||this.clay||this.view==='elevation'
    this.scene.background=studio?new T.Color(0xe4e0d9):(this.hdr??new T.Color(0xbad5e3))
    this.garden.root.visible=!studio
    this.scene.fog=studio?null:new T.FogExp2(0xd1d7d2,.0052)
    if(this.water)this.water.visible=this.layers.site&&!studio
    if(this.river)this.river.root.visible=this.layers.site&&!studio
    for(const {node,layer,finish} of this.model?.pieces??[]){
      node.visible=this.layers[layer]
      node.position.y=gap[layer]*this.lift
      node.material=this.clay&&!finish.transparent?this.model!.clay:finish
    }
    this.invalidate()
  }
  setLayers(layers:Record<Layer,boolean>,lift:number,clay:boolean,cut:number|null){
    this.layers=layers;this.lift=lift;this.clay=clay;this.cut=cut
    this.update()
  }
  sunlight(hour:number){
    this.hour=hour
    const phase=(hour-6.5)*Math.PI/13
    const high=Math.max(0,Math.sin(phase))
    this.sun.position.set(-Math.cos(phase)*56,7+high*(this.wright?30:45),25+high*9)
    this.sun.color.set(0xffb875).lerp(new T.Color(0xfff6e8),Math.sqrt(high))
    this.sun.intensity=1.06+1.79*high
    this.sky.intensity=.41+high*.43
    this.scene.backgroundIntensity=.28+high*.38
    this.invalidate()
  }
  project(point:Point){
    const p=new T.Vector3(...point).project(this.camera)
    return {x:(1+p.x)*50,y:(1-p.y)*50,visible:p.z<1&&p.z>0&&Math.abs(p.x)<.94&&Math.abs(p.y)<.8}
  }
  getExportRoot(){return this.model?.root??null}
  private fit(){
    const a=this.camera.aspect
    const scale=this.tour.mode==='orbit'?(this.view==='plan2d'||this.view==='elevation'||this.view==='section'?1.68:1.30):1
    this.camera.fov=Math.min(105,360/Math.PI*Math.atan(Math.tan(this.tweenFov*Math.PI/360)*Math.max(1,scale/a)))
    this.camera.updateProjectionMatrix()
  }
  private resize=()=>{
    const w=this.host.clientWidth,h=this.host.clientHeight
    if(!w||!h)return
    this.camera.aspect=w/h
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,this.ultra?2:1.45,Math.sqrt((this.ultra?5500000:2850000)/(w*h))))
    this.renderer.setSize(w,h)
    this.fit()
    this.dirty=true
  }
  preset(name:string,animate=true){
    if(!this.poses[name])return
    const visiting=this.tour.mode!=='orbit'
    this.tour.set('orbit')
    this.orbit.enabled=true
    this.view=name
    const [eye,target,fov]=this.poses[name]
    this.flight=undefined
    if(animate&&!this.reduced&&!visiting&&['orbit','aerial','falls','entry','bench'].includes(name)&&this.camera.position.length()>12){
      this.flight={time:performance.now(),from:this.camera.position.clone(),aim:this.orbit.target.clone(),
        to:new T.Vector3(...eye),target:new T.Vector3(...target),fov:this.tweenFov}
    }else{
      this.camera.position.set(...eye)
      this.orbit.target.set(...target)
      this.tweenFov=fov
      this.fit()
      this.orbit.update()
    }
    this.update()
  }
  visit(mode:Mode,progress?:number,spawn?:string){
    if(mode==='orbit'){this.preset('orbit',false);return}
    const exitingOrbit=this.tour.mode==='orbit'
    this.view='orbit'
    this.flight=undefined
    this.orbit.enabled=false
    const start=this.wright&&spawn?starts[spawn]:undefined
    this.tour.set(mode,progress,start?{...start}:undefined)
    this.tweenFov=mode==='walk'?68:61
    this.fit()
    if(exitingOrbit)this.update()
  }

  private draw=(time:number)=>{
    if(this.abort.signal.aborted||!this.hydrated)return
    const dt=Math.max(0,Math.min(.1,(time-this.last)/1000))
    this.last=time
    if(document.hidden){
      this.frame=requestAnimationFrame(this.draw)
      return
    }
    this.tour.tick(dt)
    if(this.flight){
      const f=this.flight,t=T.MathUtils.smoothstep(time-f.time,0,860)
      this.camera.position.lerpVectors(f.from,f.to,t)
      this.orbit.target.lerpVectors(f.aim,f.target,t)
      this.tweenFov=T.MathUtils.lerp(f.fov,this.poses[this.view][2],t)
      this.fit()
      if(t===1)this.flight=undefined
    }
    if(this.orbit.enabled)this.orbit.update()
    const animated=!this.reduced&&(this.river?.root.visible||this.ultra&&this.water?.visible&&!this.mobile&&this.tour.mode!=='paused')
    if(this.dirty||animated&&time-this.lastRipple>(this.wright?(this.mobile?49:29):80)){
      if(this.wright&&!this.mobile&&this.garden.root.visible)this.reflectSite()
      if(this.pendingShadow)this.renderer.shadowMap.needsUpdate=true
      if(this.river)this.river.tick(this.reduced?0:time*.001,this.flow)
      if(!this.reduced&&this.water)(this.water.material as T.ShaderMaterial).uniforms.seconds.value=time*.001
      this.floorMirror?.update(this.renderer,this.scene,this.camera,this.pendingShadow)
      this.renderer.render(this.scene,this.camera)
      this.onRender?.()
      this.pendingShadow=false
      this.dirty=false
      this.lastRipple=time
    }
    this.frame=requestAnimationFrame(this.draw)
  }
  dispose(){
    this.abort.abort()
    cancelAnimationFrame(this.frame)
    this.observer.disconnect()
    this.tour.dispose()
    this.orbit.dispose()
    this.river?.dispose()
    this.water?.geometry.dispose()
    this.water?.dispose()
    this.model?.dispose()
    this.garden.dispose()
    this.hdr?.dispose()
    this.probe?.dispose()
    this.floorMirror?.dispose()
    this.sun.shadow.dispose()
    this.renderer.renderLists.dispose()
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }
}
