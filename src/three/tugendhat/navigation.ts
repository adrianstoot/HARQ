import type {Navigation,Visitor} from '../visit/Promenade'
import plan from './plan.json' with {type:'json'}
const view=(x:number,z:number,level:number,yaw:number,pitch=-3):Visitor=>({x,z,level,yaw:yaw*Math.PI/180,pitch:pitch*Math.PI/180})
export const starts:Record<string,Visitor>={
  street:view(-10.56,-13.55,3.7,-124),entry:view(-1.3,-9.41,3.7,168),
  stairs:view(-2.01,-4.58,3.7,84,-24),suite:view(-1.47,4.76,3.7,4,-9),
  terrace:view(3.43,4.89,3.7,-52),hall:view(-1.98,-2.8,0,-133),
  dining:view(-1.41,6.18,0,20,-7),onyx:view(3.05,5.96,0,-41,-5),
  salon:view(11.57,5.82,0,52,-7),study:view(10.98,-1.23,0,56,-12),
  glass:view(5.89,6.11,0,166),winter:view(11.66,4.42,0,-24),kitchen:view(-10.59,1.3,0,50,-7),opal:view(-7.23,1.828,0,18,-6),
  balcony:view(-11.49,10.48,0,-54),garden:view(5.71,21.01,-4.472,10,14),
  motor:view(8.18,3.66,-3.26,130,-8)
}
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
  // Match elevation to the continuous walking line through the ten winders.
  const dx=x+4.9,dz=z+5.5,r=Math.hypot(dx,dz)
  if(dx<0&&r>.24&&r<1.78){
    const y=3.7*(7+10*Math.atan2(-dx,-dz)/Math.PI)/22
    if(Math.abs(y-from)<.22)return y
  }
  if(z>=11.87&&z<40&&Math.abs(x)<18&&(z>12.2||x>-1.28)){
    const y=-3.322-.164*Math.max(0,z-14)
    if(Math.abs(y-from)<.18)return y
  }
  for(const s of plan.stairs){
    if(!contains(s,x,z))continue
    const [a,b,c,d,lo,hi,along]=s
    const h=lo+(hi-lo)*(along?(z-b)/(d-b):(x-a)/(c-a))
    if(Math.abs(h-from)<.15)return h
  }
  if(z>=7.32&&z<12&&x>=-1.28&&x<14.51&&Math.abs(from+3.26)<.204)return -3.26
  if(z>=7.34&&z<9.43&&x>=-7.11&&x<-.4&&Math.abs(from+3.26)<.2)return -3.26
  let y:number|undefined
  for(const f of plan.floors)if(contains(f,x,z,.002)&&Math.abs(f[4]-from)<.225)y=Math.max(y??-99,f[4])
  if(y!==undefined)return y
}


const stops=[
  view(-9,-12,3.7,-117),view(-1.51,-9,3.7,-180),view(-1.51,-6.27,3.7,-182),
  view(-1.51,-4.51,3.7,-270,-16),view(-3.39,-4.51,3.7,-270,-24),
  ...Array.from({length:11},(_,i)=>{
    const a=i*Math.PI/10
    return view(-4.9-.99*Math.sin(a),-5.5+.99*Math.cos(a),3.7*(17-i)/22,-270-18*i,-24)
  }),
  view(-2.87,-6.49,0,-450,-14),view(-2.24,-6.49,0,-540),
  view(-2.24,-2.66,0,-507),view(1.71,-1.22,0,-510),view(2.84,2.4,0,-454,-10),
  view(3.25,5.94,0,-402,-6),view(.5,6.06,0,-320),view(-2.42,5.94,0,-360),
  view(-6.48,4.38,0,-270),view(-8.57,4.38,0,-181),view(-9.45,10.67,0,-100),
  view(-7.35,10.67,0,-90,-16),view(-1.23,10.67,-3.26,-90,-18),
  view(-.57,10.67,-3.26,-180),view(-.57,14,-3.322,-180),
  view(2,20,-4.306,-342,10),view(3,22,-4.634,-350,11)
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
  return {guideAt,duration:lengths[lengths.length-1]/1.65,position:p=>[p.x,(p.level??0)+1.61,p.z],
    move:(p,dx,dz)=>{
      let {x,z,level=0}=p
      const step=(u:number,v:number)=>{
        const h=ground(u,v,level)
        if(h!==undefined&&!blocked(u,v,h)&&!door(u,v,h)){x=u;z=v;level=h}
      }
      const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.04))
      for(let j=0;j<n;j++){
        step(x+dx/n,z);step(x,z+dz/n)
      }
      return {...p,x,z,level}
    }}
}
