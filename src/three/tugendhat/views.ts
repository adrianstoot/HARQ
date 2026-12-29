import {starts} from './navigation'
import type {Visitor} from '../visit/Promenade'
type Pose=[[number,number,number],[number,number,number],number]
function eye({x,z,level=0,yaw,pitch}:Visitor):Pose{
  const y=level+1.61
  return [[x,y,z],[x-4*Math.sin(yaw),y+4*Math.tan(pitch),z-4*Math.cos(yaw)],67]
}
export const views:Record<string,Pose>={
  ...Object.fromEntries(Object.entries(starts).map(([id,p])=>[id,eye(p)])),
  orbit:[[6.34,-2.74,39.2],[1.14,1.07,5.4],36],aerial:[[26,27,34],[-3,1,0],49],
  section:[[-3,1,48],[-3,1,0],34],elevation:[[-3,1,54],[-3,1,0],30],
  plan2d:[[-3,42,.01],[-3,0,0],43]
}
