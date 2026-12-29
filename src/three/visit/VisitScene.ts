import {villaDoors} from '../tugendhat/doors'
import {starts as villaStops} from '../tugendhat/navigation'
import {views as villaViews} from '../tugendhat/views'
import {loadVilla} from '../tugendhat/model'
import {landscape as brno} from '../tugendhat/landscape'
import {museumOptics} from '../berlin/optics'
import {museumReflections} from '../berlin/reflections'
import {landscape as kulturforum} from '../berlin/landscape'
import {loadBerlin} from '../berlin/model'
import {views as berlinViews} from '../berlin/views'
import {starts as berlinStops} from '../berlin/navigation'
import {galleryDoors} from '../berlin/doors'
import {landscape as hillside} from '../tourette/landscape'
import {loadTourette} from '../tourette/model'
import {views as conventViews} from '../tourette/views'
import {starts as conventStops} from '../tourette/navigation'
import {conventDoors} from '../tourette/doors'
import * as T from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js'
import type { GraphicsQuality } from '@/types/harq'
import type { Layer } from '../atelier/builder'
import type { VisitModel } from './model'
import { loadPavilion } from '../barcelona/model'
import { barcelonaWalk, barcelonaStops } from '../barcelona/promenade'
import { loadFallingwater, interiorReflection } from '../fallingwater/model'
import { forest } from '../fallingwater/forest'
import { creek } from '../fallingwater/creek'
import { createDoors } from '../fallingwater/doors'
import { starts } from '../fallingwater/navigation'
import { loadFarnsworth } from '../farnsworth/model'
import { meadow } from '../farnsworth/meadow'
import { farnsworthWalk,starts as foxStops } from '../farnsworth/promenade'
import { landscape } from '../barcelona/landscape'
import { poolMirror, marbleMirror } from '../barcelona/water'
import { Promenade, type Mode } from './Promenade'
import { X, Z } from '../barcelona/plan'

type Point=[number,number,number]
type Pose=[Point,Point,number]
const at=(x:number,y:number,z:number):Point=>[X(x),y,Z(z)]
const barcelona:Record<string,Pose>={
  orbit:[at(8,1.12,16.75),at(27,1.26,9.3),35],
  aerial:[at(50,21,41),at(27,.75,6),46],
  detail:[at(36.57,1.29,10.82),at(39.18,1.27,5.87),52],
  court:[at(46.25,1.25,8.35),at(49,1.03,2.4),47],
  morgen:[at(46.37,1.31,4.46),at(49,1.24,2.25),47],
  gallery:[at(27.6,1.42,6.4),at(31.3,1.44,4.87),62],
  column:[at(34.75,1.38,11.06),at(32.33,1.43,10),56],
  pool:[at(21.88,1.13,11.55),at(10.47,.65,9.9),60],
  bench:[at(21.3,1.45,5.87),at(8,1.32,2.66),50],
  entry:[at(41.8,1.17,19.5),at(34.85,1.16,10.4),51],
  section:[[0,1.1,89],[0,1.1,0],24],
  plan2d:[[0,83,.001],[0,0,0],26],
  elevation:[[0,1.1,98],[0,1.1,0],23]
}
const house:Record<string,Pose>={
  orbit:[[-27,.14,20.5],[-3.14,.36,2.8],48],
  aerial:[[-22,24,24],[0,.8,0],47],
  detail:[[-17,-1,7.7],[-4,1.3,1.3],57],
  falls:[[-17,-3.25,12.3],[-5.8,-4.91,4.7],47],
  living:[[.34,1.33,-.77],[-3.24,.92,2.27],65],
  sitting:[[.39,1.16,1.84],[-3.13,.77,4.87],63],
  dining:[[-.56,1.38,-2.98],[-3.21,1,-5.61],59],
  kitchen:[[-6.26,1.58,-5.32],[-7.59,1.03,-7.9],61],
  bridge:[[14.2,1.11,9.85],[2.65,-.67,3.98],49],
  hearth:[[-.54,1.43,-1.7],[-4.7,.96,-2.77],56],
  water:[[.05,1.42,3.54],[3.3,-.13,3.5],64],
  master:[[-4.8,4.07,-1.17],[-1.85,3.52,-3.26],54],
  bath:[[.198,4.07,-1.245],[.52,3.57,-2.71],70],
  upper:[[-3.22,4.21,6.85],[-3.33,4,.13],56],
  study:[[-6.43,6.55,-5.27],[-7.45,6.05,-7.96],63],
  section:[[0,2.3,59],[0,2.3,0],23],
  plan2d:[[0,54,.001],[0,0,0],26],
  elevation:[[0,2.3,65],[0,2.3,0],23]
}
const plano:Record<string,Pose>={
  orbit:[[-24.16,2.32,25.44],[-3.14,2.01,2.74],38],
  aerial:[[-9.25,34,20.2],[-3.7,1.3,3.8],42],
  detail:[[15.04,1.77,9.75],[8.6,2.42,3.8],50],
  river:[[-7.03,2.81,3.28],[-3.4,1.8,33],57],
  approach:[[-5.65,1.62,19.5],[-5.45,2.12,3.65],49],
  terrace:[[-13.73,2.21,10.38],[-5.49,2.49,2.87],54],
  porch:[[-10.86,2.8,2.63],[-4.5,2.75,.12],56],
  living:[[7.94,2.61,3.57],[3.6,2.28,1.75],66],
  dining:[[-4.47,2.74,.34],[-2.32,2.23,-2.16],60],
  kitchen:[[1.99,2.96,-3.91],[4.04,2.68,-2.48],69],
  bedroom:[[10.86,2.77,-1.49],[10.27,2.13,1.6],62],
  fireplace:[[4.89,2.55,3.73],[4.12,2.37,0],62],
  bath:[[7.41,2.8,-.81],[6.58,2.31,-2.05],73],
  section:[[0,2.23,60],[0,2.23,0],22],
  plan2d:[[-3.4,57,4.2],[-3.4,0,4.199],26],
  elevation:[[-3,2.2,62],[-3,2.2,0],22]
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
  private polished?:ReturnType<typeof marbleMirror>
  private basinTick?:(t:number,flow:number)=>void
  private garden:ReturnType<typeof brno>|ReturnType<typeof kulturforum>|ReturnType<typeof landscape> | ReturnType<typeof forest>
  private doors?:ReturnType<typeof createDoors>|ReturnType<typeof conventDoors>|ReturnType<typeof galleryDoors>|ReturnType<typeof villaDoors>
  private lastDoor=''
  onDoor?:(door:ReturnType<ReturnType<typeof createDoors>['nearby']>)=>void
  inspect?: (surface:string)=>void
  private observer:ResizeObserver
  private abort=new AbortController()
  private model?:VisitModel
  private optics?:ReturnType<typeof museumOptics>
  private hdr?:T.Texture
  private probe?:T.WebGLCubeRenderTarget
  private interiorMirror?:ReturnType<typeof interiorReflection>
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

  constructor(private host:HTMLElement,quality:GraphicsQuality,mark:Marker,escape:()=>void,private wright:boolean,private fox=false,private convent=false,private berlin=false,private tug=false){
    if(berlin){
      this.camera.far=540
      this.hour=tug?10:19.3
    }
    this.poses=tug?villaViews:berlin?berlinViews:convent?conventViews:wright?house:fox?plano:barcelona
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
    if(convent)Object.assign(sun.shadow.camera,{left:-54,right:54,top:50,bottom:-50,near:.5,far:213})
    if(tug)Object.assign(sun.shadow.camera,{left:-32,right:32,top:26,bottom:-26,near:.5,far:222})
    else if(berlin)Object.assign(sun.shadow.camera,{left:-78,right:78,top:69,bottom:-69,near:.5,far:235})
    sun.shadow.camera.updateProjectionMatrix()
    sun.shadow.bias=-.00013
    sun.shadow.normalBias=.018
    if(berlin){
      this.doors=tug?villaDoors():galleryDoors()
      this.scene.add(this.doors.root)
      this.bindHouse(renderer.domElement)
    }else if(convent){
      this.doors=conventDoors()
      this.scene.add(this.doors.root)
      this.bindHouse(renderer.domElement)
      for(const [color,x,y,z,intensity,reach] of [
        [0xffe7b9,5.25,.04,-28,85,7.8],[0xff4131,9,-2.9,-38,52,7.8],
        [0x658ffa,.26,-3.1,-37,35,6.6],[0xffefcf,5,-2,-37.5,64,7],
        [0xffefd6,10.43,3.37,9.64,14,6],[0xffdec0,1.05,-4.32,-26,5,7]
      ]){
        const light=new T.PointLight(color,intensity,reach)
        light.position.set(x,y,z)
        this.scene.add(light)
      }
    }else if(wright){
      this.river=creek(this.invalidate,this.mobile)
      this.doors=createDoors()
      this.scene.add(this.doors.root)
      this.bindHouse(renderer.domElement)
      const glow=new T.PointLight(0xffe6c6,2.6,6)
      glow.position.set(-1.228,1.61,-2.814)
      // Warm spill from the dining and study lamps. Short ranges keep
      // light off the decks beyond the glazing.
      const bedside=new T.PointLight(0xffcd86,1.5,2.5)
      bedside.position.set(-1.14,3.69,-3.87)
      const reading=new T.PointLight(0xffcd86,2.4,2.9)
      reading.position.set(-7.93,6.21,-8.01)
      const dining=new T.PointLight(0xffdbac,2.8,3.8)
      dining.position.set(-2.81,2.08,-5.14)
      this.scene.add(this.river.root,glow,reading,dining,bedside)
    }else{
      this.bindHouse(renderer.domElement)
      this.water=poolMirror(renderer,this.mobile?576:this.ultra?1536:1024,fox)
      if(fox){
        for(const [x,z,height] of [[9.81,2.381,2.28],[1.21,3.25,2.66],[-3.72,3.07,2.66]]){
          const lamp=new T.PointLight(0xffdfae,1.65,2.8)
          lamp.position.set(x,height,z)
          this.scene.add(lamp)
        }
      }else if(!this.mobile){
        this.polished=marbleMirror(renderer,this.ultra?896:600)
        this.scene.add(this.polished)
      }
    }
    this.scene.background=new T.Color(0xb2cfe1)
    this.scene.fog=new T.FogExp2(0xd1d7d2,this.berlin?.0033:.0052)
    this.garden=(tug?brno:berlin?kulturforum:convent?hillside:wright?forest:fox?meadow:landscape)(this.invalidate)
    this.scene.add(sun,sun.target,this.sky,this.garden.root)
    if(this.water)this.scene.add(this.water)
    this.orbit=new OrbitControls(this.camera,renderer.domElement)
    this.orbit.enableDamping=true
    this.orbit.dampingFactor=.105
    this.orbit.minDistance=.2
    this.orbit.maxDistance=berlin?185:142
    this.orbit.maxPolarAngle=Math.PI*(berlin?.58:convent?.72:wright?.63:.522)
    this.orbit.addEventListener('change',()=>{this.dirty=true})
    this.orbit.addEventListener('start',()=>{this.flight=undefined})
    this.tour=new Promenade(renderer.domElement,this.camera,this.doors?.navigation??(fox?farnsworthWalk:barcelonaWalk),(p,t,m)=>{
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

  // Only short, stationary taps are picks. Orbit drags and two-finger
  // gestures must never activate a latch. A nearer opaque wall wins the ray.
  private bindHouse(canvas:HTMLCanvasElement) {
    const {signal}=this.abort
    let start:{x:number;y:number;id:number}|undefined
    const reset=()=>{start=undefined}
    canvas.addEventListener('pointerdown',e=>{
      start=e.isPrimary&&e.button===0?{x:e.clientX,y:e.clientY,id:e.pointerId}:undefined
    },{signal})
    canvas.addEventListener('pointercancel',reset,{signal})
    canvas.addEventListener('pointermove',e=>{
      if(start&&Math.hypot(start.x-e.clientX,start.y-e.clientY)>6)reset()
    },{signal})
    canvas.addEventListener('pointerup',e=>{
      if(start?.id!==e.pointerId||!this.model||(!this.doors&&!this.inspect))return
      reset()
      const box=canvas.getBoundingClientRect()
      const ray=new T.Raycaster()
      ray.setFromCamera(new T.Vector2((e.clientX-box.left)/box.width*2-1,1-2*(e.clientY-box.top)/box.height),this.camera)
      const candidates:T.Object3D[]=this.model.pieces.filter(p=>p.node.visible).map(p=>p.node)
      if(this.doors?.root.visible)candidates.push(this.doors.root)
      if(this.inspect&&this.water?.visible)candidates.push(this.water)
      if(this.inspect&&this.river?.root.visible)candidates.push(...this.river.root.children.filter(n=>n instanceof T.Mesh))
      const hit=ray.intersectObjects(candidates,true).find(h=>
        this.renderer.clippingPlanes.every(plane=>plane.distanceToPoint(h.point)>=0))
      if(!hit)return
      const {finish,doorIds}=hit.object.userData
      const doorId=doorIds?.[hit.instanceId??0]??hit.object.userData.doorId
      if(this.inspect){
        const piece=this.model.pieces.find(p=>p.node===hit.object)
        const surface=finish??piece?.finish.name
        this.inspect(surface??(['Pottsville','Gorge'].includes(hit.object.name)?'rock':'stream'))
      }else if(doorId&&(this.tour.mode==='orbit'||hit.distance<3)){
        this.toggleDoor(doorId)
      }
    },{signal})
    window.addEventListener('keydown',e=>{
      if(e.code!=='KeyE'||e.repeat||e.altKey||e.ctrlKey||e.metaKey||this.tour.mode!=='walk'||
        (e.target as Element)?.matches('input,select,textarea,[contenteditable]'))return
      this.toggleDoor()
    },{signal})
  }
  toggleDoor(id?:string){
    const target=id??this.doors?.nearby(this.camera)?.id
    if(target&&this.doors?.toggle(target)){this.invalidate();this.refreshDoor()}
  }
  private refreshDoor(){
    if(!this.doors)return
    const near=this.tour.mode==='walk'?this.doors.nearby(this.camera):null
    const key=near?near.id+near.open:''
    if(key!==this.lastDoor){this.lastDoor=key;this.onDoor?.(near)}
  }

  private async load(){
    const {signal}=this.abort
    new RGBELoader().loadAsync(this.berlin&&!this.tug?'assets/berlin/twilight.hdr':'assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr').then(hdr=>{
      if(signal.aborted){hdr.dispose();return}
      hdr.mapping=T.EquirectangularReflectionMapping
      this.scene.environment=this.hdr=hdr
      this.scene.environmentIntensity=this.wright?.26:this.fox?.29:.25
      this.sunlight(this.hour)
      this.update()
    }).catch(()=>{ /* Keep the fallback sky if the optional HDR is unavailable. */ })
    if(this.tug)this.model=await loadVilla(signal,this.mobile)
    else if(this.berlin)this.model=await loadBerlin(signal,this.mobile)
    else if(this.convent)this.model=await loadTourette(signal,this.mobile)
    else if(this.wright)this.model=await loadFallingwater(signal,this.mobile)
    else if(this.fox)this.model=await loadFarnsworth(signal,this.mobile)
    else{
      const pavilion=await loadPavilion(signal,this.mobile)
      this.basinTick=pavilion.tick
      this.model=pavilion
    }
    if(signal.aborted){this.model.dispose();return}
    this.scene.add(this.model.root)
    if(this.berlin&&!this.mobile){
      if(!this.tug||this.ultra)this.interiorMirror=museumReflections(this.model,this.tug)
      this.optics=museumOptics(this.renderer,this.ultra)
    }
    if(this.wright&&!this.mobile)this.interiorMirror=interiorReflection(this.model.materials.get('flag')!,this.model.materials.get('mirror')!)
    this.hydrated=true
    this.update()
    this.draw(performance.now())
  }

  // Capture the actual glade once from the edge of the living room. Reuse
  // the probe for steel-framed glazing and the stream, never per frame.
  private reflectSite(){
    if(!this.hdr||this.probe||!this.model||this.clay||this.cut!==null||
        this.lift||!this.garden.root.visible||Object.values(this.layers).includes(false))return
    const target=new T.WebGLCubeRenderTarget(128,{type:this.renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType})
    const probe=new T.CubeCamera(.12,120,target)
    if(this.tug)probe.position.set(6.54,1.51,3.98)
    else if(this.berlin)probe.position.set(-23.6,2.1,22.2)
    else if(this.convent)probe.position.set(-25,-1,7)
    else if(this.river)probe.position.set(-3.3,1.73,6.94)
    else if(this.fox)probe.position.set(-2.28,2.91,2.25)
    else probe.position.set(X(35.3),1.32,Z(7.7))
    if(this.doors)this.doors.root.visible=false
    this.model.root.visible=!this.wright
    try {
      probe.update(this.renderer,this.scene)
    } finally {
      if(this.doors)this.doors.root.visible=true
      this.model.root.visible=true
    }
    this.probe=target
    if(!this.river){
      for(const key of this.berlin?['glass','chrome','smoke','tinos','steel','flange','fascia','polished','pond']:this.convent?['inox','glass']:['chrome','smoke','clear','aqua','bronze','alpine','tinos','onyx','travertine']){
        const m=this.model.materials.get(key)
        if(!m)continue
        m.envMap=target.texture
        m.envMapIntensity=key==='chrome'?.73:key==='bronze'?.56:this.berlin?(key==='glass'?1.93:.65):this.convent?1.13:.56
        m.needsUpdate=true
      }
      return
    }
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

  private renderView(){
    if(this.optics&&this.garden.root.visible&&!this.lift&&this.cut===null)
      this.optics.render(this.scene,this.camera)
    else this.renderer.render(this.scene,this.camera)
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
      this.interiorMirror?.update(renderer,this.scene,this.camera,this.pendingShadow)
      this.renderView()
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
  private period:'mies'|'dca'='dca'
  setBerlinPeriod(period:'mies'|'dca'){
    if(!this.berlin||period===this.period)return
    this.period=period
    if(this.doors&&'period' in this.doors)this.doors.period(period==='mies')
    this.update()
  }
  private update(){
    const section=this.view==='section',plan=this.view==='plan2d'
    const clip=this.cut!==null
    this.renderer.clippingPlanes=clip?[new T.Plane(new T.Vector3(0,-1,0),this.tug?this.cut!*12-4:this.berlin?this.cut!*17-6:this.convent?this.cut!*24-10:this.cut!*(this.wright?10:this.fox?4.94:3.65))]:
      section?[new T.Plane(new T.Vector3(0,0,-1),this.tug?3.16:this.berlin?0:this.convent?-3:this.wright?-.9:this.fox?0:Z(7.55))]:
      plan?[new T.Plane(new T.Vector3(0,-1,0),this.convent?1.27:this.fox?2.54:1.22)]:[]
    const studio=section||plan||this.clay||this.view==='elevation'
    this.scene.background=studio?new T.Color(0xe4e0d9):(this.hdr??new T.Color(0xbad5e3))
    this.garden.root.visible=!studio&&this.layers.site
    if(this.model)this.doors?.display(this.model.materials,this.clay?this.model.clay:null,this.layers.envelope,gap.envelope*this.lift)
    this.scene.fog=studio?null:new T.FogExp2(0xd1d7d2,this.berlin?.00243:.0052)
    if(this.berlin)this.sunlight(this.hour)
    if(this.water)this.water.visible=this.layers.site&&!studio
    if(this.river)this.river.root.visible=this.layers.site&&!studio
    for(const {node,layer,finish} of this.model?.pieces??[]){
      node.visible=this.layers[layer]&&(!node.userData.phase||node.userData.phase===this.period)
      const contact=finish.userData.contactStrength
      if(contact)contact.value=Number(this.layers.ornament&&!this.lift)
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
    this.sun.position.set(-Math.cos(phase)*56,7+high*(this.wright?42:45),25+high*9)
    if(this.convent)this.sun.position.set(-58*Math.cos(phase)*1.48-28,16+high*56,48+high*13)
    if(this.berlin)this.sun.position.set(Math.cos(phase)*102,12+high*78,64)
    if(this.tug)this.sun.position.set(Math.cos(phase)*109+31,12+high*78,84)
    this.sun.color.set(0xffb875).lerp(new T.Color(0xfff6e8),Math.sqrt(high))
    this.sun.intensity=1.06+(this.wright?2.16:1.79)*high
    this.sky.intensity=.41+high*(this.wright?.36:.43)
    this.scene.backgroundIntensity=.28+high*.38
    if(this.berlin){
      const dusk=1-T.MathUtils.smoothstep(high,0,.39)
      this.sun.intensity=(1.34+1.62*high)*(1-.96*dusk)
      this.sun.position.y=Math.max(9,high*78)
      this.sky.color.set(0xfffbf4).lerp(new T.Color(0x9abff9),dusk)
      this.sky.groundColor.set(0xb09d80).lerp(new T.Color(0x6f7691),dusk)
      this.sky.intensity=.62+.24*high
      this.scene.environmentIntensity=.39-.18*dusk
      this.scene.backgroundIntensity=.60-.295*dusk
      this.scene.backgroundRotation.y=.28
      this.scene.environmentRotation.y=.28
      if(this.scene.fog)this.scene.fog.color.set(0xd5dfe6).lerp(new T.Color(0x99a9b5),dusk)
      if('dusk' in this.garden)this.garden.dusk(dusk,this.hdr??null)
      for(const [key,m] of this.model?.materials??[]){
        if(m.userData.dusk)m.userData.dusk.value=dusk
        if(key==='lamp')m.emissiveIntensity=2.2+3*dusk
      }
    }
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
    if(this.doors&&'auto' in this.doors)this.doors.auto(false)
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
    if(this.doors&&'auto' in this.doors)this.doors.auto(mode==='guided'||mode==='paused')
    const start=spawn?(this.tug?villaStops:this.berlin?berlinStops:this.convent?conventStops:this.wright?starts:this.fox?foxStops:barcelonaStops)[spawn]:undefined
    this.tour.set(mode,progress,start?{...start}:undefined)
    this.tweenFov=mode==='walk'?68:61
    this.fit()
    if(exitingOrbit)this.update()
    if(this.berlin)this.refreshDoor()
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
    if(this.doors?.tick(dt,this.tour.mode==='walk'||this.berlin&&this.tour.mode!=='orbit'?this.camera:undefined)){
      if(this.tug)this.dirty=true
      else this.invalidate()
    }
    this.refreshDoor()
    if(this.flight){
      const f=this.flight,t=T.MathUtils.smoothstep(time-f.time,0,860)
      this.camera.position.lerpVectors(f.from,f.to,t)
      this.orbit.target.lerpVectors(f.aim,f.target,t)
      this.tweenFov=T.MathUtils.lerp(f.fov,this.poses[this.view][2],t)
      this.fit()
      if(t===1)this.flight=undefined
    }
    if(this.orbit.enabled)this.orbit.update()
    const animated=!this.reduced&&(this.river?.root.visible||this.flow>0&&this.water?.visible&&this.tour.mode!=='paused')
    if(this.dirty||animated&&time-this.lastRipple>(this.wright?(this.mobile?49:29):(this.mobile?85:46))){
      if('tick' in this.garden)this.garden.tick(this.reduced?0:time*.001)
      if(this.polished){
        const {x,y,z}=this.camera.position
        this.polished.visible=!!this.water?.visible&&this.layers.envelope&&!this.lift&&this.cut===null&&
          x>14.1&&x<27.24&&y>0&&y<6.2&&z<7&&z>-8
      }
      if(!this.mobile&&this.garden.root.visible)this.reflectSite()
      if(this.pendingShadow)this.renderer.shadowMap.needsUpdate=true
      if(this.river)this.river.tick(this.reduced?0:time*.001,this.flow)
      if(this.water){
        if(this.pendingShadow){
          this.water.userData.refresh()
          this.polished?.userData.refresh()
        }
        const t=this.reduced?0:time*.001
        const u=(this.water.material as T.ShaderMaterial).uniforms
        u.seconds.value=t
        u.flow.value=this.flow
        this.basinTick?.(t,this.flow)
      }
      this.interiorMirror?.update(this.renderer,this.scene,this.camera,this.pendingShadow)
      this.renderView()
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
    this.doors?.dispose()
    this.river?.dispose()
    this.water?.geometry.dispose()
    this.water?.dispose()
    this.polished?.geometry.dispose()
    this.polished?.dispose()
    this.model?.dispose()
    this.garden.dispose()
    this.hdr?.dispose()
    this.probe?.dispose()
    this.optics?.dispose()
    this.interiorMirror?.dispose()
    this.sun.shadow.dispose()
    this.renderer.renderLists.dispose()
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }
}
