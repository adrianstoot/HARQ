import * as T from 'three'
export type Mode='orbit'|'walk'|'guided'|'paused'
export type Visitor={x:number;z:number;yaw:number;pitch:number;level?:number}
export type Navigation={
  guideAt:(t:number)=>Visitor
  position:(pose:Visitor)=>[number,number,number]
  move:(pose:Visitor,dx:number,dz:number)=>Visitor
  duration:number
}
export class Promenade {
  mode:Mode='orbit'
  progress=0
  private keys=new Set<string>()
  private drag?:{x:number;y:number;id:number}
  private pose:Visitor
  private events=new AbortController()
  constructor(canvas:HTMLCanvasElement,private camera:T.PerspectiveCamera,
    private nav:Navigation,private notify:(state:Visitor,t:number,mode:Mode)=>void,private leave:()=>void){
    this.pose=nav.guideAt(0)
    const {signal}=this.events
    const reset=()=>{this.keys.clear();this.drag=undefined}
    window.addEventListener('blur',reset,{signal})
    window.addEventListener('keydown',e=>{
      if(this.mode==='orbit')return
      if(e.key==='Escape'){this.leave();return}
      if(this.mode!=='walk'||e.altKey||e.ctrlKey||e.metaKey||!['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.code))return
      if((e.target as Element)?.matches('input,select,textarea'))return
      e.preventDefault()
      this.keys.add(e.code)
    },{signal})
    window.addEventListener('keyup',e=>this.keys.delete(e.code),{signal})
    canvas.addEventListener('pointerdown',e=>{
      if(this.mode!=='walk')return
      canvas.setPointerCapture(e.pointerId)
      this.drag={x:e.clientX,y:e.clientY,id:e.pointerId}
    },{signal})
    canvas.addEventListener('pointermove',e=>{
      if(this.mode!=='walk'||this.drag?.id!==e.pointerId)return
      this.pose.yaw-=(e.clientX-this.drag.x)*.0042
      this.pose.pitch=T.MathUtils.clamp(this.pose.pitch-(e.clientY-this.drag.y)*.0042,-1.34,1.34)
      this.drag.x=e.clientX
      this.drag.y=e.clientY
      this.apply()
    },{signal})
    canvas.addEventListener('lostpointercapture',()=>{this.drag=undefined},{signal})
  }
  press(key:string,down:boolean){if(down)this.keys.add(key);else this.keys.delete(key)}
  set(mode:Mode,progress?:number,spawn?:Visitor){
    this.keys.clear()
    this.drag=undefined
    if(mode!=='orbit'){
      if(this.mode==='orbit')this.progress=0
      this.progress=progress??this.progress
      if(mode!=='walk'||this.mode==='orbit')this.pose=this.nav.guideAt(this.progress)
    }
    if(spawn)this.pose=spawn
    this.mode=mode
    if(mode!=='orbit')this.apply()
  }
  private apply(){
    const {yaw,pitch}=this.pose
    this.camera.position.set(...this.nav.position(this.pose))
    this.camera.rotation.set(pitch,yaw,0,'YXZ')
    this.notify(this.pose,this.progress,this.mode)
  }
  tick(dt:number){
    if(this.mode==='guided'){
      this.progress=Math.min(1,this.progress+dt/this.nav.duration)
      if(this.progress===1)this.mode='paused'
      this.pose=this.nav.guideAt(this.progress)
      this.apply()
    }else if(this.mode==='walk'&&this.keys.size){
      const on=(key:string,arrow:string)=>Number(this.keys.has(key)||this.keys.has(arrow))
      const f=on('KeyW','ArrowUp')-on('KeyS','ArrowDown'),r=on('KeyD','ArrowRight')-on('KeyA','ArrowLeft')
      const d=dt*1.82/Math.max(1,Math.hypot(r,f))
      const {yaw}=this.pose, s=Math.sin(yaw),c=Math.cos(yaw)
      this.pose=this.nav.move(this.pose,(r*c-f*s)*d,(-f*c-r*s)*d)
      this.apply()
    }
  }
  dispose(){this.events.abort()}
}
