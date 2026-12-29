import * as T from 'three'
import {eye,surface,walkable} from './plan.ts'
import type {Navigation, Visitor} from '../visit/Promenade'

const rad=T.MathUtils.degToRad
function view(x:number,z:number,yaw:number,pitch=-6):Visitor{
  return {x,z,yaw:rad(yaw),pitch:rad(pitch)}
}
export const starts:Record<string,Visitor>={
  approach:view(-.48,15.92,16,3),terrace:view(-12.42,10.25,-44,3),
  porch:view(-9.57,2.52,-74,-3),dining:view(-4.44,.05,-32,-11),
  living:view(-.52,3.55,-71,-8),fireplace:view(4.96,3.29,14,-13),
  bedroom:view(10.98,-1.34,162,-17),bath:view(7.46,-.883,43,-17),
  kitchen:view(-.7,-3.66,-107,-10)
}
// Heading keyframes stay on a continuous branch of the circle while the
// walker rounds the freestanding core. Arc lengths keep the gait uniform.
const stops=[
  starts.approach,view(-4.21,15.67,1,3),view(-6.48,14.61,-18,2),
  view(-6.705,12.95,-15,-5),view(-6.705,11.44,-20,-6),view(-6.705,9.2,-28,2),
  view(-6.705,6.54,-8,-7),view(-6.705,4.36,-11,-3),view(-7.09,2.3,-24,-4),
  view(-6.88,.5,-72,-5),view(-5.71,.14,-92,-4),view(-4.2,.11,-68,-5),
  view(-2.51,.39,-43,-8),view(-1.06,1.08,-100,-6),view(.32,1.31,-129,-13),
  view(1.48,.93,-110,-12),view(3.21,.95,-117,-14),view(4.875,1.44,-151,-13),
  view(4.936,2.94,-225,-10),view(4.55,3.62,-331,-13),view(5.68,3.826,-369,-7),
  view(7.58,3.744,-410,-9),view(8.43,2.93,-411,-7),view(8.533,.77,-384,-8),
  view(8.626,.017,-405,-8),view(8.897,-.32,-437,-10),view(9.29,-.51,-511,-16),
  view(9.48,-1.17,-552,-15),view(8.85,-1.946,-608,-8),
  view(8.572,-3.38,-606,-9),view(7.76,-3.642,-608,-12),
  view(4.3,-3.69,-603,-12),view(1.06,-3.74,-597,-10),
  view(-.54,-3.53,-580,-9),view(-.963,-2.36,-569,-12),
  view(-.876,-.554,-535,-7),view(-.84,1.445,-494,-7),view(-.555,3.483,-438,-9)
]
const path=new T.CatmullRomCurve3(stops.map(({x,z})=>new T.Vector3(x,0,z)))
path.arcLengthDivisions=1200
export function guideAt(t:number):Visitor {
  const u=path.getUtoTmapping(T.MathUtils.clamp(t,0,1),0)
  const {x,z}=path.getPoint(u)
  const i=Math.min(stops.length-2,Math.floor(u*(stops.length-1)))
  const f=T.MathUtils.smoothstep(u*(stops.length-1)-i,0,1)
  const a=stops[i],b=stops[i+1]
  return {x,z,yaw:T.MathUtils.lerp(a.yaw,b.yaw,f),pitch:T.MathUtils.lerp(a.pitch,b.pitch,f)}
}
export const farnsworthWalk:Navigation={
  duration:67,guideAt,position:({x,z})=>[x,eye+surface(x,z),z],
  move:(p,dx,dz)=>{
    let {x,z}=p
    const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.04))
    for(let i=0;i<n;i++){
      const a=x+dx/n,b=z+dz/n
      if(walkable(a,z)&&Math.abs(surface(a,z)-surface(x,z))<.055)x=a
      if(walkable(x,b)&&Math.abs(surface(x,b)-surface(x,z))<.055)z=b
    }
    return {...p,x,z}
  }
}