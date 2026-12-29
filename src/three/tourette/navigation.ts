import type {Navigation,Visitor} from '../visit/Promenade'
import plan from './plan.json' with {type:'json'}
import {grade} from './grade.ts'

const view=(x:number,z:number,level:number,yaw:number,pitch=-4):Visitor=>({x,z,level,yaw:yaw*Math.PI/180,pitch:pitch*Math.PI/180})
export const starts:Record<string,Visitor>={
  approach:view(33.84,-5,0,90,4),hall:view(19,-5,0,105),oratory:view(13.71,9.52,0,90,12),
  library:view(-3,25.32,0,113),classroom:view(-17.54,6.17,0,166),
  passage:view(-15.65,-8,3.9,175),cell:view(-17.36,8.63,3.9,102,-12),
  loggia:view(-23.69,8.52,3.9,86,-6),roof:view(-15.67,19.1,9,8),
  atrium:view(-3.79,1.93,-4.5,0),refectory:view(-15.02,-8.84,-4.5,144),
  chapter:view(-15.46,13.43,-4.5,151),church:view(-16.5,-27.95,-4.5,-90,12),
  altar:view(8.79,-27.93,-3.48,90,5),sacristy:view(8.85,-20.71,-3.48,90,15),
  crypt:view(1.05,-35.15,-6.75,-66,18),kitchen:view(-15.61,8.14,-9,143),
  valley:view(-35,36,grade(-35,36),-38,17)
}
// Height is part of the visitor pose. The crypt, nave and tunnel share X/Z.
const contains=([x,z,a,b]:number[],u:number,v:number,pad=0)=>u>=x-pad&&u<=a+pad&&v>=z-pad&&v<=b+pad
const index=new Map<number,number[][]>()
const key=(x:number,z:number)=>Math.floor(x/4)*256+Math.floor(z/4)
for(const wall of plan.walls){
  const [x,z,a,b]=wall
  for(let i=Math.floor((x-.3)/4);i<=Math.floor((a+.3)/4);i++)
    for(let j=Math.floor((z-.3)/4);j<=Math.floor((b+.3)/4);j++){
      const k=i*256+j,list=index.get(k)??[]
      list.push(wall);index.set(k,list)
    }
}
export function blocked(x:number,z:number,y:number){
  return index.get(key(x,z))?.some(r=>r[4]<y+1.79&&r[5]>y+.088&&contains(r,x,z,.138))??false
}
export function ground(x:number,z:number,from:number){
  if(Math.abs(x)>46||z< -51||z>47)return
  for(const s of plan.stairs){
    if(!contains(s,x,z))continue
    const [a,b,c,d,lo,hi,along]=s
    const h=lo+(hi-lo)*(along?(z-b)/(d-b):(x-a)/(c-a))
    if(Math.abs(h-from)<.15)return h
  }
  let y:number|undefined
  for(const f of plan.floors)if(contains(f,x,z,.002)&&Math.abs(f[4]-from)<.225)y=Math.max(y??-99,f[4])
  if(y!==undefined)return y
  if(x>30.99||x< -26||z>34||z< -45.6||x>25&&Math.abs(z+5)>1.65){
    const g=grade(x,z)
    if(Math.abs(g-from)<.15)return g
  }
}
const stops=[
  starts.approach,view(27,-5,0,90),view(19,-5,0,95),view(16,-5,0,177),
  view(15.72,7.2,0,147),view(15.72,10,0,143),view(15.72,22.94,0,171),
  view(15.72,25.37,0,105),view(1,25.37,0,120),view(-11,25.37,0,88),
  view(-16.29,25.37,0,8),view(-16.29,9,0,17),view(-16.29,3.86,0,85,-18),
  view(-16.9,3.86,0,90,-20),view(-21.08,3.86,-2.25,89,-14),
  view(-21.89,3.86,-2.25,18),view(-21.89,1.84,-2.25,-75,-12),
  view(-21.08,1.84,-2.25,-90,-21),view(-16.9,1.84,-4.5,-89,-14),
  view(-15.06,1.84,-4.5,-18),view(-15.06,-2,-4.5,64),view(-15.06,-3.8,-4.5,76),
  view(-15.06,-3.8,-4.5,-90),view(-9,-3.8,-4.5,-107),view(-3.8,-3.8,-4.5,-12),
  view(-3.8,-15,-4.5,8),view(-3.8,-23.48,-4.5,0,8),view(-3.8,-27.95,-4.5,76,13),
  view(-3.8,-27.95,-4.5,-88,16),view(-1.85,-27.95,-4.5,-90,1),
  view(0,-27.95,-3.48,-90,1),view(2.48,-27.95,-3.48,-90,5),view(2.48,-27.95,-3.48,-43,27)
]
const lengths=[0]
for(let i=1;i<stops.length;i++){
  const a=stops[i-1],b=stops[i]
  lengths.push(lengths[i-1]+Math.hypot(a.x-b.x,a.z-b.z)+Math.abs(a.yaw-b.yaw)*1.77)
}
export function guideAt(t:number):Visitor{
  const dist=Math.max(0,Math.min(t,1))*lengths[lengths.length-1]
  let i=1
  while(i<stops.length-1&&dist>lengths[i])i++
  const a=stops[i-1],b=stops[i],k=(dist-lengths[i-1])/(lengths[i]-lengths[i-1]),ease=k*k*(3-2*k)
  const mix=(l:number,r:number,m=k)=>l+(r-l)*m
  return {x:mix(a.x,b.x),z:mix(a.z,b.z),level:mix(a.level!,b.level!),yaw:mix(a.yaw,b.yaw,ease),pitch:mix(a.pitch,b.pitch,ease)}
}
export function makeNavigation(door:(x:number,z:number,y:number)=>boolean):Navigation{
  return {guideAt,duration:lengths[lengths.length-1]/1.61,position:p=>[p.x,(p.level??0)+1.55,p.z],
    move:(p,dx,dz)=>{
      let {x,z,level=0}=p
      const step=(u:number,v:number)=>{
        const h=ground(u,v,level)
        if(h!==undefined&&!blocked(u,v,h)&&!door(u,v,h)){x=u;z=v;level=h}
      }
      const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.04))
      for(let j=0;j<n;j++){step(x+dx/n,z);step(x,z+dz/n)}
      return {...p,x,z,level}
    }}
}
