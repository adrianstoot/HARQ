import * as T from 'three'
import plan from './plan.json' with {type:'json'}
import type {Navigation,Visitor} from '../visit/Promenade'
const {walls,floors,stairs}=plan

// Flight coordinates come from the same extents that cut the upper floors.
// Both storeys sample the same incline, so reversing mid-flight is continuous.
function flightAt(x:number,z:number,level:number){
  return stairs.find((s,i)=> (level===i||level===i+1) &&
    x>=Math.min(s.x0,s.x1)&&x<=Math.max(s.x0,s.x1)&&z>=s.z0&&z<=s.z1)
}

// The open stair is suspended from the slab over Bear Run. Its walking
// surface is smoothed between noses to keep the horizon stable.
export function elevation(x:number,z:number,level=0){
  if(!level&&x>=1.55&&x<5.55&&z>2.51&&z<4.27)return -2.75*Math.min(1,(x-1.55)/3.2)
  const s=flightAt(x,z,level)
  if(s)return s.lo+(s.hi-s.lo)*(x-s.x0)/(s.x1-s.x0)
  return [0,2.72,5.1][level]
}
export function clear(x:number,z:number,level=0){
  const y=elevation(x,z,level)
  if(y<0)return x<5.42&&z>2.67&&z<4.14
  const flight=flightAt(x,z,level)
  if(flight)return z>flight.z0+.15 && z<flight.z1-.15
  if(stairs.some((s,i)=> level===i+1 && z>s.z0-.15 && z<s.z1+.15 &&
    x>Math.min(s.x0,s.x1) && x<Math.max(s.x0,s.x1)))return false
  if(!level&&x>1.38&&x<5.03&&z>=2.31&&z<=4.54&&(z<=2.67||z>=4.14))return false
  if(!floors.some(([a,b,c,d,h])=>h===y&&x>=a&&x<=c&&z>=b&&z<=d))return false
  return !walls.some(([a,b,c,d,lo,hi])=>lo<y+1.62&&hi>y+.12&&x>a-.17&&x<c+.17&&z>b-.17&&z<d+.17)
}
export const route=[
  [3.48,-3.07],[2.55,-2.16],[.45,-1.67],[-1.42,-1.94],[-1.75,-1.4],[-1.25,-.1],
  [-.3,1.63],[.05,3.38],[1.21,3.42],[3.4,3.43],[5.02,3.44]
]
const curve=new T.CatmullRomCurve3(route.map(([x,z])=>new T.Vector3(x,0,z)))
const look=[[0,116,-6],[.21,80,-6],[.32,68,-13],[.47,133,-6],[.59,181,-5],
  [.69,255,-26],[.84,269,-28],[.95,276,-9],[1,308,-4]]
export function guideAt(t:number){
  const {x,z}=curve.getPointAt(t)
  const k=look.findIndex(([at])=>at>=t)
  const a=look[Math.max(0,k-1)],b=look[k],s=T.MathUtils.smoothstep(t,a[0],b[0])
  return {x,z,yaw:T.MathUtils.degToRad(T.MathUtils.lerp(a[1],b[1],s)),
    pitch:T.MathUtils.degToRad(T.MathUtils.lerp(a[2],b[2],s)),level:0}
}
export const starts:Record<string,Visitor>={
  living:guideAt(0),
  hearth:{x:-.54,z:-1.7,level:0,yaw:1.32,pitch:-.16},
  water:guideAt(.98),
  terrace:{x:-7.48,z:4.15,level:0,yaw:1.9,pitch:-.23},
  master:{x:-3.56,z:-1.84,level:1,yaw:.22,pitch:-.13},
  upper:{x:-3.15,z:5.82,level:1,yaw:.05,pitch:0},
  study:{x:-6.74,z:-5.91,level:2,yaw:.55,pitch:-.22}
}
export const wrightWalk:Navigation={
  duration:36,guideAt,
  position:({x,z,level})=>[x,1.55+elevation(x,z,level),z],
  move:(p,dx,dz)=>{
    let {x,z,level=0}=p
    const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.05))
    for(let i=0;i<n;i++){
      const a=x+dx/n,b=z+dz/n
      if(clear(a,z,level)&&Math.abs(elevation(a,z,level)-elevation(x,z,level))<.08){
        x=a
        const s=flightAt(x,z,level)
        if(s)level=stairs.indexOf(s)+Number((x-s.x0)/(s.x1-s.x0)>=.5)
      }
      if(clear(x,b,level)&&Math.abs(elevation(x,b,level)-elevation(x,z,level))<.08)z=b
    }
    return {...p,x,z,level}
  }
}
