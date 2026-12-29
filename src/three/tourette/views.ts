import type {Visitor} from '../visit/Promenade'
import {starts} from './navigation'
type P=[number,number,number]
type Pose=[P,P,number]
function eye({x,z,level,yaw,pitch}:Visitor):Pose{
  const y=level!+1.55
  return [[x,y,z],[x-3*Math.sin(yaw),y+3*Math.tan(pitch),z-3*Math.cos(yaw)],67]
}
export const views:Record<string,Pose>={
  ...Object.fromEntries(Object.entries(starts).map(([id,p])=>[id,eye(p)])),
  orbit:[[-66,-5.7,52],[-5,.18,4],43],
  aerial:[[58,61,-63],[0,-1,-3],51],
  valley:[[-52,-8,40],[-7,-1,7],47],
  approach:[[39,1.64,-11],[20,1,-4],59],
  church:[[-17,-2.88,-27.95],[5.3,-.24,-27.95],62],
  crypt:[[1.05,-5.2,-35.15],[8.65,-3.15,-38.5],71],
  cell:[[-17.13,5.27,8.48],[-21.74,4.85,9.12],73],
  refectory:[[-15.04,-3.07,-8.71],[-19.42,-3.09,2.1],68],
  oratory:[[13.76,1.3,9.58],[10.61,2.52,9.58],79],
  roof:[[-15.9,10.6,18.3],[-16,10.1,-13],55],
  section:[[0,1.66,108],[0,1.66,-2],27],
  elevation:[[-126,0,0],[0,0,0],34],plan2d:[[0,129,-4.99],[0,0,-5],42]
}
