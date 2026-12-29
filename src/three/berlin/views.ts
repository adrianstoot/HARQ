import {starts} from './navigation'
import type {Visitor} from '../visit/Promenade'
type Pose=[[number,number,number],[number,number,number],number]
function eye({x,z,level=0,yaw,pitch}:Visitor):Pose{
  const y=level+1.61
  return [[x,y,z],[x-4*Math.sin(yaw),y+4*Math.tan(pitch),z-4*Math.cos(yaw)],67]
}
export const views:Record<string,Pose>={
  ...Object.fromEntries(Object.entries(starts).map(([id,p])=>[id,eye(p)])),
  orbit:[[-54.53,1.63,51.58],[-2,3.73,2],44],aerial:[[74,71,55],[-9,-1,3],55],
  chairs:[[-10,1.22,7.36],[-12.6,.65,9.95],58],
  hall:[[20,1.68,2.3],[-12,3,0],70],
  calder:[[-49,1.64,50],[-38,2.3,40],62],
  support:[[-20.2,1.57,35],[-13.65,5.12,31.7],70],
  pool:[[-67.6,-4.37,9],[-71,-4.6,-6.9],78],
  section:[[0,2,122],[0,2,0],35],elevation:[[0,3,130],[0,3,0],30],
  plan2d:[[0,142,.01],[0,0,0],50]
}