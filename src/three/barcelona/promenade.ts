import * as T from 'three'
import type {Navigation} from '../visit/Promenade'
import { X, Z, route, walkable, surface, eye, unit } from './plan'

export const path = new T.CatmullRomCurve3(route.map(([x,z])=>new T.Vector3(x,0,z)))
// Yaw and pitch keyframes along arc length. Pause the gaze on the Alpine slab,
// the seating group and finally Kolbe, rather than looking at the next waypoint.
const angles=[
  [0,84,5],[.09,85,-2],[.19,77,-5],[.25,62,-4],[.31,26,0],
  [.38,-64,-2],[.46,-88,-3],[.54,-60,-5],[.61,-41,-9],[.68,0,-12],
  [.721,24,-10],[.80,-61,-3],[.85,-23,-5],[.93,-26,-5],[1,-54,-9]
]
export function guideAt(t:number){
  const {x,z}=path.getPointAt(t)
  const k=angles.findIndex(p=>p[0]>=t)
  const a=angles[Math.max(0,k-1)], b=angles[k]
  const f=T.MathUtils.smoothstep(t,a[0],b[0])
  return {x,z,yaw:T.MathUtils.degToRad(T.MathUtils.lerp(a[1],b[1],f)),
    pitch:T.MathUtils.degToRad(T.MathUtils.lerp(a[2],b[2],f))}
}
export function move(x:number,z:number,dx:number,dz:number){
  // Test axes separately to slide along the wall. Only small changes in
  // level are permitted: the stair remains the way onto the raised podium.
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.055))
  for(let i=0;i<steps;i++){
    const nx=x+dx/steps,nz=z+dz/steps
    if(walkable(nx,z)&&Math.abs(surface(nx,z)-surface(x,z))<.075)x=nx
    if(walkable(x,nz)&&Math.abs(surface(x,nz)-surface(x,z))<.075)z=nz
  }
  return {x,z}
}
export const barcelonaWalk:Navigation={
  guideAt,duration:48,
  position:({x,z})=>[X(x),surface(x,z)+eye,Z(z)],
  move:(p,dx,dz)=>({...p,...move(p.x,p.z,dx/unit,dz/unit)})
}
