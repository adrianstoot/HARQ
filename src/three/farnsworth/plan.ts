// HABS IL-1105 sheets 3, 4, 6, 7: https://www.loc.gov/resource/hhh.il0323.sheet/?sp=3
// The structural axes are local, +X towards the bedroom, +Z towards the river.
// Heights start at the foot of the stair. Loose furniture is interpretive.
export type Rect=[number,number,number,number]
export const floor=1.38, lower=.67, height=2.896, eye=1.56
export const slab:Rect=[-11.773,-4.369,11.773,4.369]
export const deck:Rect=[-18.47,4.57,-1.63,11.48]
export const entry=-5.029
export const bays=[-10.058,-3.353,3.353,10.058]
export const treads=[
  {top:deck[3],foot:12.95,lo:0,hi:lower,n:4},
  {top:slab[3],foot:6.54,lo:lower,hi:floor,n:5}
]
export const stairX=-6.705, stairWidth=3.658
export const wardrobe:Rect=[8.89,-.01,9.55,3.648]
export const core:Rect[]=[
  [.435,-3.08,7.94,-2.16],                 // pantry and worktop
  [.435,-2.18,.52,-1.201],[7.85,-2.18,7.94,-1.201],
  [.435,-.461,.52,.692],[7.85,-.461,7.94,.692],
  [.435,-.48,7.94,.34],                    // hearth and bath dado
  [2.91,-2.22,5.48,-.41],                  // service room
  [.533,-2.26,2.095,-1.55],[2.12,-2.16,2.88,-1.03],
  [5.51,-2.2,6.17,-.55],[6.23,-2.22,7.79,-1.53],
  [-.282,-.49,.447,-.434],[7.92,-.49,8.65,-.434] // leaves held open
]
export const furniture:Rect[]=[
  wardrobe,[9.55,.47,11.46,2.10],[9.55,2.13,10.04,2.63],
  [9.58,-2.74,10.42,-1.92], // bedside lounge chair
  [-3.88,-3.40,-1.45,-1.01], // dining
  [-3.46,2.57,-1.48,3.43],[-2.81,1.94,-2.12,2.57],
  [1.73,1.40,2.65,2.33],[1.73,2.60,2.65,3.53],
  [3.39,1.95,4.41,2.97],[5.49,1.36,6.43,3.39],
  [6.9,1.47,7.97,2.61],
  [-10.54,-3.56,-8.07,-1.04], // table under the roof
  [-5.065,-4.27,-4.73,-3.63],[-5.065,3.49,-4.73,4.23],
  [11.34,3.57,11.7,4.22],[11.34,-4.21,11.7,-3.51],
  [-4.16,3.91,-3.56,4.28],[2.94,3.91,3.75,4.28],[9.65,3.91,10.4,4.28],
  [-4.06,-4.28,-3.61,-3.91],[2.93,-4.28,3.74,-3.91],[9.64,-4.28,10.34,-3.91]
]
export const glazing:Rect[]=[
  [entry-.025,-4.34,entry+.025,-.914],[entry-.025,1.221,entry+.025,4.34],
  [entry,-4.34,11.73,-4.24],[entry,4.24,11.73,4.34],[11.67,-4.34,11.76,4.34],
  [entry-1.05,-.96,entry,-.88],[entry-1.05,1.18,entry,1.26]
]
export const inside=(x:number,z:number,[a,b,c,d]:Rect,margin=0)=>
  x>=a+margin&&x<=c-margin&&z>=b+margin&&z<=d-margin
export const distance=(x:number,z:number,[a,b,c,d]:Rect)=>
  Math.hypot(Math.max(0,a-x,x-c),Math.max(0,b-z,z-d))
const obstacle:Rect[]=[...core,...furniture,...glazing,[1.08,3.12,1.34,3.38],[-3.85,2.94,-3.59,3.20]]
const radius=.15
export function surface(x:number,z:number){
  if(Math.abs(x-stairX)<=stairWidth/2){
    for(const s of treads)if(z>=s.top&&z<=s.foot)
      return s.lo+(s.hi-s.lo)*(s.foot-z)/(s.foot-s.top)
  }
  if(inside(x,z,slab))return floor
  if(inside(x,z,deck))return lower
  return 0
}
export function walkable(x:number,z:number){
  if(x < -22 || x > 15.6 || z < -8.7 || z > 16.4)return false
  const side=Math.abs(x-stairX)
  for(const s of treads){
    if(z<s.top-radius||z>s.foot+radius)continue
    if(side<stairWidth/2-radius)return true
    if(side<stairWidth/2+radius)return false
  }
  if(inside(x,z,slab,radius))return !obstacle.some(r=>distance(x,z,r)<radius)
  if(inside(x,z,deck,radius))return true
  return !inside(x,z,slab,-.4)&&!inside(x,z,deck,-.4)
}