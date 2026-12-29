// Interpreted grid from fig. 3 and fig. 19, Takasago & Tsuji (2007).
// https://www.jstage.jst.go.jp/article/aija/72/615/72_KJ00004578066/_article
// Site and landscape: https://miesbcn.com/wp-content/uploads/2016/01/Plano-Entorno.pdf
// Plan coordinates in bays. Y = 0 is the finished pavement. +Z points to the plaza.
export const unit = 1.09
export const rise = 1.30
export const height = 3.03
export const eye = 1.61
export const X = (i:number) => (i-26)*unit
export const Z = (j:number) => (j-7)*unit
export const pools = [[1,7,21,16],[47,1,51,12]]
export const stairs = {left:36,right:39,top:13,bottom:16,count:8}
export const colX = [26,26+19/3,26+38/3,45]
export const colZ = [3,10]
export type Panel = [string,number,number,number,number,number]
// finish, start and end on grid, thickness in metres
export const panels: Panel[] = [
  ['travertine',.92,-5.05,.92,16.09,.18],
  ['travertine',1,16.08,8,16.08,.18],
  ['travertine',1,-5.05,9,-5.05,.18],
  ['travertine',9,-5.13,9,.05,.18],
  ['travertine',6.55,2,26.45,2,.18],
  ['alpine',25.17,9.65,33.79,9.65,.21],
  ['onyx',37.14,5.63,42.28,5.63,.19],
  ['tinos',37.55,.91,51.18,.91,.2],
  ['tinos',51.09,1,51.09,12,.2],
  ['tinos',41.28,12.09,51.18,12.09,.2],
  ['smoke',30,3.33,40,3.33,.038],
  ['milk',31,3.33,31,9.65,.035],
  ['milk',32,3.33,32,9.65,.035],
  ['clear',39.7,1,39.7,3.33,.035],
  ['aqua',44.65,2.83,44.65,10.17,.038],
  ['clear',30,12,41.28,12,.035],
  ['smoke',1,.05,7.36,.05,.035],
  ['clear',8.4,.05,9,.05,.035],
  ['travertine',1,-3,3.02,-3,.10],
  ['travertine',4.08,-3,9,-3,.10],
  ['travertine',5.13,-5,5.13,-3,.10]
]
export type Rect = [number,number,number,number]
export const furniture: Rect[] = [
  [6.64,2.44,20.64,3.06],[35.9,6.17,37.4,7.24],
  [38.82,6.36,39.59,7.17],[40.07,6.36,40.84,7.17],
  [38.82,7.53,39.59,8.06],[40.07,7.53,40.84,8.06],
  [37.6,11.38,41.2,12]
]
export const inside=(x:number,z:number,[a,b,c,d]:number[],pad=0)=>
  x>a-pad && x<c+pad && z>b-pad && z<d+pad
export const platform:Rect[]=[[0,0,39,17],[39,0,52,13],[0,-6,10,0],[25,-7,33,0]]
export function surface(x:number,z:number){
  if (inside(x,z,[36,13,39,16])) return -rise*(x-36)/3
  return platform.some(rect=>inside(x,z,rect,.00001)) ? 0 : -rise
}
const obstacles:Rect[]=[...furniture,[2.69,-1.47,6.18,-.86],[1.2,-2.93,4.66,-2.63]]
export function walkable(x:number,z:number){
  if(x < -3 || x>55 || z < -6.9 || z>22) return false
  if(z<0 && (x>10 && x<25 || x>33 || (x<10&&z< -6))) return false
  if(pools.some(p=>inside(x,z,p,.14))) return false
  if(obstacles.some(r=>inside(x,z,r,.14))) return false
  if(colX.some(cx=>colZ.some(cz=>Math.hypot(x-cx,z-cz)<.25))) return false
  for(const [,a,b,c,d,t] of panels) if(inside(x,z,[a,b,c,d],.14+t/(unit*2))) return false
  return true
}
// Stop points along the actual circulation sequence, including the lateral stair.
export const route = [
  [41.3,14.55],[39,14.55],[36,14.55],[32.1,14.2],[28.6,13.2],[26.8,11.7],
  [29.15,10.94],[32,10.97],[34.12,10.51],[35.42,9.52],
  [37.88,9.51],[40.28,9.55],[42.45,9.53],[43.40,10.83],[44.99,11.15],
  [46.31,10.58],[46.37,8.27],[46.31,5.55],[46.15,4.19]
]
