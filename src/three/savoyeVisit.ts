import * as T from 'three';
import { doors, end, eye, floors, incline, route, routeHeight, start, turn } from './savoyePlan.ts';

export type Wall = [number,number,number,number,number,number,number];
export type TourState = 'idle'|'playing'|'paused';

export function decodePoissy(buffer:ArrayBuffer) {
  const size=new DataView(buffer).getUint32(0,true);
  const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,size))) as {
    version:number; entries:{key:string;count:number;indices:number}[]; blocks:Wall[]; doors:typeof doors
  };
  if(meta.version!==1 || JSON.stringify(meta.doors)!==JSON.stringify(doors)) throw Error('Rebuild poissy.bin');
  let offset=4+Math.ceil(size/4)*4;
  const batches=meta.entries.map(({key,count,indices})=>{
    const v=new DataView(buffer,offset,count*16);
    const pos=new Float32Array(count*3),norm=new Int8Array(count*3),uv=new Float32Array(count*2),rgb=new Uint8Array(count*3);
    for(let i=0;i<count;i++){
      const n=i*16;
      for(let j=0;j<3;j++){
        pos[i*3+j]=v.getInt16(n+j*2,true)*.001;
        norm[i*3+j]=v.getInt8(n+6+j);
        rgb[i*3+j]=v.getUint8(n+9);
      }
      uv[i*2]=v.getInt16(n+10,true)*.001;
      uv[i*2+1]=v.getInt16(n+12,true)*.001;
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.BufferAttribute(pos,3));
    geometry.setAttribute('normal',new T.BufferAttribute(norm,3,true));
    geometry.setAttribute('color',new T.BufferAttribute(rgb,3,true));
    geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
    offset+=count*16;
    geometry.setIndex(new T.BufferAttribute(new Uint32Array(buffer,offset,indices),1));
    offset+=indices*4;
    const [layer,element,material]=key.split('/');
    return {geometry,layer,element,material};
  });
  return {batches,blocks:meta.blocks};
}

const points=route.map(([x,z])=>new T.Vector3(x,0,z));
const path=new T.CatmullRomCurve3(points,false,'catmullrom',.16);
path.arcLengthDivisions=1200;
const length=path.getLength();
export const tourDuration=length/1.17;
export function tourPose(progress:number){
  const u=Math.max(0,Math.min(1,progress));
  const position=path.getPointAt(u);
  const {x,z}=position;
  // Resolve the floor by arclength, not wall-clock interpolation between look targets.
  const index=Math.floor(path.getUtoTmapping(u,0)*(route.length-1)+1e-8);
  const level=route[index][1]===start && route[index][0]<0 && z>=start
    ? route[index+1][2] : route[index][2];
  const y=routeHeight(x,z,level);
  position.y=y+eye;
  const dir=path.getPointAt(Math.min(1,u+.011)).sub(path.getPointAt(Math.max(0,u-.006))).normalize();
  const pitch=z<start && z>end ? .073 : z<end ? -.085 : -.025;
  dir.y=pitch;
  return {position,target:position.clone().addScaledVector(dir,2)};
}

export function nearSegment(x:number,z:number,[a,b,c,d,lo,hi,r]:Wall,y:number){
  if(y+.26>=hi||y+1.78<=lo)return false;
  const t=T.MathUtils.clamp(((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2||1),0,1);
  return (x-a-t*(c-a))**2+(z-b-t*(d-b))**2 < (r+.154)**2;
}

export function walkSurface(x:number,z:number,current:number){
  if(Math.abs(x)<1.56 && z<start && z>=turn){
    if(z>end && Math.abs(x)<.2)return null;
    const a=incline(0,x,z),b=incline(1,x,z);
    if(Math.abs(current-a)<.32)return a;
    if(Math.abs(current-b)<.32)return b;
    if(current>.35 || a<1.98)return null;
  }
  if(x>=-5.02&&x<-1.89&&z>.38&&z<2.72){
    const dx=x+3.02,dz=z-1.55;
    const r=Math.hypot(Math.max(0,dx),dz);
    if(r<.18||r>1.02)return null;
    const i=dx<0?(dz>0?(x+5.02)/.4:20-(x+5.02)/.4):5+Math.atan2(dx,dz)*10/Math.PI;
    for(let k=0;k<2;k++){
      const y=floors[k]+(floors[k+1]-floors[k])*i/20;
      if(Math.abs(current-y)<.34)return y;
    }
    return null;
  }
  if(current<.35)return Math.abs(x)<7&&z<7&&z>-9.6?floors[0]:.025;
  if(Math.abs(x)>9.17||Math.abs(z)>10.43)return null;
  if(Math.abs(current-floors[1])<.3)return floors[1];
  if(Math.abs(current-floors[2])<.3){
    if((x>0&&z<4.75&&z>-5.35)||(x<-6.24&&z>1.8&&z<4.75))return null;
    return floors[2];
  }
  return null;
}

export class SavoyeWalk {
  walls:Wall[]=[];
  active=false;
  private keys=new Set<string>();
  private abort=new AbortController();
  private yaw=0;
  private pitch=0;
  private camera:T.PerspectiveCamera;
  private pad=[0,0];
  private doorWalls:()=>Wall[];
  constructor(canvas:HTMLCanvasElement,camera:T.PerspectiveCamera,doorWalls:()=>Wall[],exit:()=>void){
    this.camera=camera;this.doorWalls=doorWalls;
    const signal=this.abort.signal;
    let pointer=-1;
    window.addEventListener('keydown',e=>{
      if(!this.active||e.altKey||e.ctrlKey||e.metaKey||e.target instanceof HTMLInputElement)return;
      if(e.code==='Escape')exit();
      if(/^(Key[WASD]|Shift|Arrow)/.test(e.code)){this.keys.add(e.code);e.preventDefault()}
    },{signal});
    window.addEventListener('keyup',e=>this.keys.delete(e.code),{signal});
    window.addEventListener('blur',()=>{this.keys.clear();this.move(0,0)},{signal});
    canvas.addEventListener('pointerdown',e=>{
      if(!this.active)return;
      pointer=e.pointerId;canvas.setPointerCapture(pointer);
    },{signal});
    canvas.addEventListener('pointermove',e=>{
      if(this.active&&e.pointerId===pointer){
        this.yaw-=e.movementX*.004;
        this.pitch=T.MathUtils.clamp(this.pitch-e.movementY*.004,-1.45,1.45);
      }
    },{signal});
    canvas.addEventListener('lostpointercapture',()=>{pointer=-1},{signal});
  }
  move(side:number,forward:number){this.pad=[side,forward]}
  setWalking(active:boolean){
    this.active=active;
    this.keys.clear();this.move(0,0);
    if(active){
      const p=this.camera.position;
      const y=walkSurface(p.x,p.z,p.y-eye);
      if(y===null || Math.abs(p.x)>30||Math.abs(p.z)>31 || Math.abs(p.y-eye-y)>.6){
        p.set(1.3,eye+.025,13.4); this.camera.lookAt(0,eye,5);
      }else p.y=y+eye;
      const euler=new T.Euler().setFromQuaternion(this.camera.quaternion,'YXZ');
      this.yaw=euler.y;this.pitch=euler.x;
    }
  }
  tick(dt:number){
    if(!this.active)return;
    const key=(a:string,b:string)=>Number(this.keys.has(a)||this.keys.has(b));
    const dx=key('KeyD','ArrowRight')-key('KeyA','ArrowLeft')+this.pad[0];
    const dz=key('KeyS','ArrowDown')-key('KeyW','ArrowUp')-this.pad[1];
    this.camera.rotation.set(this.pitch,this.yaw,0,'YXZ');
    if(!dx&&!dz)return;
    const delta=new T.Vector3(dx,0,dz).normalize().applyAxisAngle(new T.Vector3(0,1,0),this.yaw)
      .multiplyScalar(dt*(key('ShiftLeft','ShiftRight')?3.45:1.55));
    const p=this.camera.position, obstacles=this.doorWalls();
    for(const axis of ['x','z'] as const){
      const old=p[axis];
      p[axis]=T.MathUtils.clamp(old+delta[axis],-31,31);
      const y=walkSurface(p.x,p.z,p.y-eye);
      if(y===null||this.walls.some(w=>nearSegment(p.x,p.z,w,y))||obstacles.some(w=>nearSegment(p.x,p.z,w,y)))p[axis]=old;
      else p.y=y+eye;
    }
  }
  dispose(){this.abort.abort()}
}
