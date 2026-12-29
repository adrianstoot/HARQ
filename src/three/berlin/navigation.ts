import type {Navigation,Visitor} from '../visit/Promenade'
import plan from './plan.json' with {type:'json'}
const view=(x:number,z:number,level:number,yaw:number,pitch=-3):Visitor=>({x,z,level,yaw:yaw*Math.PI/180,pitch:pitch*Math.PI/180})
export const starts:Record<string,Visitor>={
  plaza:view(58,4,-1.05,90,7),calder:view(-47,49,0,-40,8),support:view(-24,36,0,-36,27),
  jointPost:view(25.95,.31,0,65,21),portal:view(26.65,5.4,0,90),hall:view(19,1,0,91,5),roofgrid:view(2,-1,0,132,46),
  marble:view(-5,5,0,138,9),chairs:view(-10,7.36,0,135,-14),stairs:view(12.58,8.24,0,180,-29),
  foyer:view(7,0,-5.6,90),prints:view(23,1,-5.6,165),cafe:view(-6.76,24.4,-5.6,176),
  desk:view(8.66,6.54,0,180,-2),cloak:view(7.81,-22.11,-5.6,2),shop:view(6,23,-5.6,198),small:view(-13,0,-5.6,43),
  gallery:view(-32,0,-5.6,59),garden:view(-57.2,0,-5.6,52),
  pool:view(-67.4,7,-5.6,27),moore:view(32,-37,0,-39,8)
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
  for(const s of plan.stairs){
    if(!contains(s,x,z))continue
    const [a,b,c,d,lo,hi,along]=s
    const h=lo+(hi-lo)*(along?(z-b)/(d-b):(x-a)/(c-a))
    if(Math.abs(h-from)<.15)return h
  }
  let y:number|undefined
  for(const f of plan.floors)if(contains(f,x,z,.002)&&Math.abs(f[4]-from)<.225)y=Math.max(y??-99,f[4])
  if(y!==undefined)return y
}

// Stair runs have a landing at the intermediate level, never a vertical teleport.
const stops=[
  view(58,5.4,-1.05,90,7),view(54,5.4,-1.05,90,6),view(50.4,5.4,0,90,6),
  view(30,5.4,0,90,13),view(26,5.4,0,90),view(25,5.76,0,90),
  view(24.05,6.03,0,90),view(23.1,5.76,0,90),view(20,5.4,0,90,5),
  view(12.6,5.4,0,90,14),view(12.6,5.4,0,180,-13),
  view(12.6,10.8,0,180,-27),view(12.6,15.3,-2.8,180,-22),
  view(12.6,16.31,-2.8,270,-8),view(15,16.31,-2.8,360,-18),
  view(15,15.3,-2.8,360,-26),view(15,10.8,-5.6,360,-6),
  view(15,0,-5.6,408),view(12,0,-5.6,450),view(-11,0,-5.6,411),
  view(-21,0,-5.6,463),view(-32,0,-5.6,502),view(-39,0,-5.6,450),
  view(-50,0,-5.6,466),view(-60,0,-5.6,450,4),view(-65,0,-5.6,382,3)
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
        // Steer a straight approach around the spindle inside the drum.
        for(const d of plan.doors){
          const dist=Math.abs(x-d.x),side=z-d.z
          if(level===0&&dist<.95&&Math.abs(side)<.41&&(x-d.x)*dx<0&&Math.abs(dx)>Math.abs(dz))
            step(x,z+(side<0?-1:1)*Math.min(.41-Math.abs(side),.84*Math.abs(dx/n)))
        }
        step(x+dx/n,z);step(x,z+dz/n)
      }
      return {...p,x,z,level}
    }}
}
