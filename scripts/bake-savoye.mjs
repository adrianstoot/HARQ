// node scripts/bake-savoye.mjs (Node 24). Local metric mesh, split by material,
// inspection layer and element. Vertex ambient accessibility is baked below.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { writeFileSync } from 'node:fs';
import { floors, start, end, turn, incline, doors } from '../src/three/savoyePlan.ts';
const [G,P,R] = floors, pi=Math.PI;
const groups=new Map(), blocks=[], bounds=[];
let layer, tag;
function part(l,t){ layer=l;tag=t }
function emit(g,m,x=0,y=0,z=0,a=0){
  if (a) g.rotateY(a);
  g.translate(x,y,z);
  const k=[layer,tag,m].join('/');
  if(!groups.has(k))groups.set(k,[]);
  groups.get(k).push(g);
  return g;
}
function box(m,x,y,z,w,h,d,a=0,round=0){
  const seg = s=>s>1.8 ? Math.ceil(s/.46) : 1;
  const g=round ? new RoundedBoxGeometry(w,h,d,2,round) : new T.BoxGeometry(w,h,d,seg(w),seg(h),seg(d));
  if(tag!=='car' && Math.abs(Math.sin(a*2))<.001 && !['glass','chrome','leaf'].includes(m) && w*h*d>.025) {
    const [u,v]=Math.abs(Math.sin(a))>.5?[d,w]:[w,d];
    bounds.push([x-u/2,y-h/2,z-v/2,x+u/2,y+h/2,z+v/2]);
  }
  return emit(g,m,x,y,z,a)
}
function cyl(m,x,y,z,r,h,rt=r,n=24){return emit(new T.CylinderGeometry(rt,r,h,n),m,x,y,z)}
function pipe(m,pts,r=.018){
  const path = new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
  emit(new T.TubeGeometry(path,pts.length===2?1:pts.length*5,r,10,false),m);
}
function wall(x,z,X,Z,b,t,m='chalk',d=.13){
  const len=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x);
  box(m,(x+X)/2,(b+t)/2,(z+Z)/2,len,t-b,d,a);
  if(t-b>.35) blocks.push([x,z,X,Z,b,t,d/2]);
}
function column(x,z,h){
  cyl('chalk',x,h/2,z,.156,h,.15,36);
  cyl('zinc',x,.09,z,.173,.18);
  blocks.push([x,z,x,z,0,h,.16])
}
part('pilotisGrid','pilotis');
for(let x of [-9.34,-4.75,0,4.75,9.34])for(let z of [-9.5,-4.75,0,4.75,9.5]){
  if(x===0 && (z===0||z===-4.75||z===9.5||z===4.75))continue;
  column(x,z, Math.abs(x)<9 && x!==0 && !(x>0&&z<=0&&z>=-4.75) ? R-.25:P-.25)
}
part('groundCurve','groundCurve');
// Tangential glazing with a break at the steel pivot door.
for(const s of [-1,1]){
  const p=t=>[s*6.92*Math.sin(t),7.01*Math.cos(t)];
  const edge=Math.asin(.83/6.92);
  const limit=s===1?Math.acos(1.78/7.01):pi/2;
  for(let i=0;i<20;i++){
    const a=edge+(limit-edge)*i/20,b=edge+(limit-edge)*(i+1)/20;
    const A=p(a),B=p(b);
    wall(...A,...B,G,.26,'sage',.17);
    wall(...A,...B,.26,3.2,'glass',.016);
    for(let y of [.27,.94,1.66,2.38,3.15])wall(...A,...B,y,y+.035,'iron',.055);
    box('iron',... [A[0],1.7,A[1]],.042,2.96,.07,s*a)
  }
}
wall(-.83,6.96,.83,6.96,2.48,3.2,'iron');
wall(-6.92,0,-6.92,-9.6,G,3.2,'sage');
wall(-6.92,-9.6,6.92,-9.6,G,3.2,'sage');
wall(6.92,-9.6,6.92,-4.07,G,3.2,'sage');
wall(6.92,-4.07,6.92,1.8,2.53,3.2,'sage');
wall(6.69,1.78,6.92,1.78,G,3.2,'sage');
wall(1.59,2.9,4.94,4.9,G,3.2,'sage');
wall(1.59,2.9,1.59,-8.15,G,1.08,'chalk');
wall(-6.9,-1,-4,-1,G,3.2);
wall(-6.9,-5.5,-3.8,-5.5,G,3.2);
wall(-2.8,-5.5,-1.6,-5.5,G,3.2);
wall(-3.8,-5.5,-2.8,-5.5,2.29,3.2);
box('iron',0,.091,6.05,1.48,.022,.78);
cyl('china',-1.6,.47,4.66,.15,.78,.095);
cyl('china',-1.6,.91,4.66,.14,.21,.33);
cyl('chrome',-1.6,1.02,4.66,.031,.009);
pipe('chrome',[[-1.6,1,4.39],[-1.6,1.19,4.39],[-1.6,1.2,4.53],[-1.6,1.15,4.55]],.016);

part('floorSlabs','slabs');
// The same cut-outs apply to structure and finish, including the bathroom skylight.
function deck(x,X,z,Z,y,m,holes=[]){
  let rects=[[x,X,z,Z]];
  for(let [a,b,c,d] of holes)rects=rects.flatMap(([l,r,t,u])=>{
    if(b<=l||a>=r||d<=t||c>=u)return [[l,r,t,u]];
    return [[l,a,t,u],[b,r,t,u],[Math.max(l,a),Math.min(r,b),t,c],[Math.max(l,a),Math.min(r,b),d,u]].filter(([x,X,z,Z])=>X-x>.001&&Z-z>.001)
  });
  for(const [a,b,c,d] of rects){
    box('chalk',(a+b)/2,y-.14,(c+d)/2,b-a,.22,d-c);
    box(m,(a+b)/2,y-.015,(c+d)/2,b-a,.03,d-c)
  }
}
deck(-6.92,6.92,-9.6,0,G,'tile');
emit(new T.CylinderGeometry(6.92,6.92,.1,80,1,false,-pi/2,pi), 'tile',0,G-.05,0);
const core=[[-1.56,1.56,turn,start],[-5.02,-1.89,.38,2.72]];
deck(-9.5,9.5,4.75,10.75,P,'ochre');
deck(-9.5,9.5,-10.75,-5.35,P,'oak',core);
deck(-9.5,0,-5.35,4.75,P,'oak',core);
deck(0,9.5,-5.35,4.75,P,'paving',core);
deck(-9.5,9.5,-10.75,10.75,R,'paving',[...core,[0,9.5,-5.35,4.75],[-4.36,-2.35,-4.9,-3.28],[-9.5,-6.24,1.8,4.75]]);
// Concrete edge beam around open terrace.
box('chalk',9.38,R-.125,-.3,.24,.25,10.1);
box('chalk',4.75,R-.125,4.63,9.5,.25,.24);
box('chalk',5.53,R-.125,-5.23,7.94,.25,.24);
box('chalk',-9.38,R-.125,3.275,.24,.25,2.95);

part('rampAndStair','ramp');
// Shear instead of rotating the slab. Ends remain vertical and level across
// the full joint, even when the direction reverses.
for(let level=0;level<2;level++){
  const half=(floors[level]+floors[level+1])/2;
  for(let x of [.75,-.75]){
    const y=z=>incline(level,x,z);
    function run(m,c,w,lo,hi){
      const g=new T.BoxGeometry(w,hi-lo,start-end,3,1,36);
      const p=g.attributes.position;
      for(let i=0;i<p.count;i++){
        const z=p.getZ(i)+(start+end)/2;
        p.setXYZ(i,p.getX(i)+c,p.getY(i)+y(z)+(lo+hi)/2,z)
      }
      g.computeVertexNormals();emit(g,m)
    }
    run('chalk',x,1.5,-.202,-.025);
    run(level?'paving':'slate',x,1.48,-.025,0);
    const outer=2*x;
    run('chalk',outer,.105,-.18,.92);
    run('zinc',outer,.114,.92,.945);
    run('slate',outer-Math.sign(x)*.06,.014,0,.088);
    run('chalk',0,.09,-.18,.86);
    for(const a of [outer-Math.sign(x)*.102,Math.sign(x)*.095]){
      const mat=level?'enamel':'iron';
      pipe(mat,[[a,y(end)+.974,end],[a,y(start)+.974,start]],.022);
      for(let j=0;j<=6;j++){
        const z=end+(start-end)*j/6;
        cyl(mat,a,y(z)+.89,z,.012,.17);
      }
    }
  }
  deck(-1.56,1.56,turn,end,half,level?'paving':'slate');
  wall(-1.54,turn,1.54,turn,half-.23,half+.96);
  for(let x of [-1.5,1.5])wall(x,turn,x,end,half-.22,half+.94);
  // Fill the spine between opposite slopes, leaving the return completely clear.
  const shape=new T.Shape([new T.Vector2(end,half),new T.Vector2(start,floors[level+1]),new T.Vector2(start,floors[level])]);
  emit(new T.ExtrudeGeometry(shape,{depth:.085,bevelEnabled:false}).rotateY(-pi/2),'chalk',.042,0,0);
}
for(let x of [-1.58,1.58]){
  wall(x,turn,x,start,P,P+.96,'chalk',.07);
  if(x<0)wall(x,turn,x,start,R,R+.68,'chalk',.07)
}
wall(-1.5,turn,1.5,turn,P-.25,P+.93);
wall(-1.5,turn,1.5,turn,R-.25,R);
for(const s of [-1,1]){
  wall(1.565*s,end,1.565*s,turn,P-.25,P);
  wall(1.565*s,end,1.565*s,turn,R-.25,R);
}
wall(-1.5,turn,1.5,turn,R,R+.8);
wall(0,start,1.55,start,R,R+.88);
box('zinc',.775,R+.894,start,1.55,.028,.16);
wall(-1.55,start,0,start,G,1.0);
box('zinc',-.775,1.012,start,1.55,.024,.15);
part('ribbonWindows','ribbonWindow');
for(let x of [1.565,-1.565]){
  // Glazed return extends from the vestibule to the underside of the open-air flight.
  const h=z=>incline(1,x,z)-.23;
  for(let j=0;j<8;j++){
    const a=end+j*(start-end)/8,b=end+(j+1)*(start-end)/8;
    const low=x>0?1.08:P;
    const top=Math.min(h(a),h(b));
    if(top<=low)continue;
    wall(x,a,x,b,low,top,'glass',.014);
    box('iron',x,(top+low)/2,a,.065,top-low,.046);
    for(let y=low+.24;y<top;y+=.31)wall(x,a,x,b,y,y+.024,'iron',.047)
  }
}
part('rampAndStair','stair');
// Two tangents and a half-turn, treads extruded from curved wedge footprints.
for(let level=0;level<2;level++){
  const step=(floors[level+1]-floors[level])/20;
  const point=(i,r)=>{
    if(i<=5)return [-5.02+i*.4,1.55+r];
    if(i>=15)return [-3.02-(i-15)*.4,1.55-r];
    const a=(i-5)*pi/10;return [-3.02+Math.sin(a)*r,1.55+Math.cos(a)*r]
  };
  for(let i=0;i<20;i++){
    const y=floors[level]+(i+1)*step;
    const poly=[point(i,.085),point(i,1.1),point(i+1,1.1),point(i+1,.085)].map(([x,z])=>new T.Vector2(x,-z));
    emit(new T.ExtrudeGeometry(new T.Shape(poly),{depth:.26,bevelEnabled:false}).rotateX(-pi/2),'chalk',0,y-.26,0);
  }
  for(const r of [.085,1.1]){
    const path=[];
    for(let i=0;i<=60;i++){
      const [x,z]=point(i/3,r),y=floors[level]+step*i/3;
      path.push([x,y+1,z]);
      if(i){
        const [u,v]=point((i-1)/3,r);
        // Continuous sloped fascia, with vertical end faces at each joint.
        const g=new T.BoxGeometry(Math.hypot(x-u,z-v),1.08,.064);
        const vertices=g.attributes.position;
        for(let j=0;j<vertices.count;j++)if(vertices.getX(j)<0)vertices.setY(j,vertices.getY(j)-step/3);
        g.computeVertexNormals();
        emit(g,'chalk',(x+u)/2,y+.35,(z+v)/2,Math.atan2(v-z,x-u));
        blocks.push([u,v,x,z,y-.19,y+.89,.032]);
      }
    }
    pipe('iron',path,.024)
  }
}

part('pianoNobileWalls','facade');
for(const s of [-1,1]){
  for(const [b,t,m,d] of [[P-.25,P+1.05,'chalk',.224],[P+2.29,R+.22,'chalk',.224],[R+.22,R+.25,'zinc',.25]]){
    wall(-9.5,s*10.64,9.5,s*10.64,b,t,m,d);
    wall(s*9.39,-10.54,s*9.39,10.54,b,t,m,d)
  }
  for(const t of [-1,1]){
    box('chalk',s*9.39,P+1.67,t*9.94,.22,1.24,1.3);
    box('chalk',s*8.95,P+1.67,t*10.64,1.1,1.24,.22)
  }
}
part('ribbonWindows','ribbonWindow');
function windows(x,z,X,Z,n){
  const u=(X-x)/n,v=(Z-z)/n,b=P+1.05,t=b+1.24;
  wall(x,z,X,Z,b,t,'glass',.018);
  wall(x,z,X,Z,b,b+.035,'zinc',.34);
  for(const y of [b+.05,t-.02])wall(x,z,X,Z,y,y+.035,'iron',.09);
  for(let i=0;i<=n;i++){
    box('iron',x+u*i,b+.62,z+v*i,.054,1.24,.054);
    if(i%2)box('enamel',x+u*i+.042,b+.62,z+v*i+.042,.041,1.24,.041)
  }
}
windows(-8.4,10.59,8.4,10.59,14);
windows(-8.4,-10.59,4.75,-10.59,11);
windows(-9.34,-9.3,-9.34,1.8,9);
windows(-9.34,4.75,-9.34,9.3,4);
windows(9.34,-9.3,9.34,-5.35,3);
windows(9.34,4.75,9.34,9.3,4);
part('pianoNobileWalls','salon');
const C=R-.25;
wall(-4.75,4.75,-4.75,8.11,P,C);
wall(-4.75,9.12,-4.75,10.6,P,C);
wall(-4.75,8.11,-4.75,9.12,P+2.21,C);
wall(-9.35,4.75,-6.2,4.75,P,C);
wall(-5.23,4.75,-1.72,4.75,P,C);
wall(-6.2,4.75,-5.23,4.75,P+2.21,C);
wall(0,4.75,1.6,4.75,P,C);
wall(9.04,4.75,9.35,4.75,P,C);
wall(5.32,4.8,9.04,4.8,P,C,'glass',.025);
for(let x of [1.6,5.32,7.18,9.04])box('iron',x,P+1.5,4.8,.065,3,.1);
for(let y of [P+.04,P+.73,C-.07])box('iron',7.18,y,4.8,3.72,.075,.09);
wall(9.19,4.81,9.19,9.33,P,C,'rose');
wall(-6.24,1.8,-6.24,4.75,P,C,'glass',.03);
wall(-9.35,1.8,-6.24,1.8,P,C);
wall(-5.72,-1.5,-5.72,1.8,P,C);
wall(-5.72,-6.25,-5.72,-2.5,P,C);
wall(-5.72,-10.6,-5.72,-7.25,P,C);
for(let z of [-1.5,-6.25])wall(-5.72,z,-5.72,z-1,P+2.21,C);
wall(-9.35,-5.55,-5.72,-5.55,P,C,'blue');
wall(-4.77,-5.65,-1.56,-5.65,P,C);
wall(-5.72,-5.65,-4.77,-5.65,P+2.21,C);
wall(1.56,-5.35,9.35,-5.35,P,C,'glass',.02);
for(let i=0;i<7;i++)box('iron',1.57+i*1.29,P+1.5,-5.35,.055,3,.08);
wall(4.75,-10.6,4.75,-5.35,P,C,'sage');
part('pianoNobileWalls','bath');
wall(-3.7,-2.24,-1.56,-2.24,P,C,'tile');
wall(-4.7,-2.24,-3.7,-2.24,P+2.21,C);
wall(-4.77,-5.65,-4.77,-2.24,P,C,'tile');
wall(-4.77,-2.24,-4.7,-2.24,P,C);
box('tile',-3.15,P+.005,-3.93,3.04,.01,3.23);
// Mirror above washstand, ceramic splashback, towels and bent spout.
box('chrome',-2.67,P+1.53,-5.552,.77,.94,.037,0,.015);
box('smoke',-2.67,P+1.53,-5.527,.738,.908,.016);
pipe('chrome',[[-3.77,P+.56,-4.72],[-3.77,P+.84,-4.72],[-3.77,P+.87,-4.5],[-3.77,P+.8,-4.46]],.022);
pipe('chrome',[[-2.67,P+.93,-5.29],[-2.67,P+1.04,-5.29],[-2.67,P+1.05,-5.12],[-2.67,P+.99,-5.12]],.015);
for(let i=0;i<3;i++)box('linen',-2.06,P+1.04+i*.094,-2.64,.52,.087,.33,0,.042);
pipe('chrome',[[-4.67,P+1.2,-4.89],[-4.57,P+1.2,-4.89],[-4.57,P+1.2,-4.13],[-4.67,P+1.2,-4.13]],.014);
box('linen',-4.555,P+.85,-4.5,.075,.705,.45,0,.033);
for(const x of [-4.36,-2.35])wall(x,-4.9,x,-3.28,R-.25,R+.28,'chalk');
for(const z of [-4.9,-3.28])wall(-4.36,z,-2.35,z,R-.25,R+.28);
box('glass',-3.355,R+.305,-4.09,2.1,.035,1.72);
for(let i=0;i<=4;i++)box('zinc',-4.39+i*.52,R+.325,-4.09,.038,.045,1.76);
part('solariumWalls','solarium');
// Tangential wind screens flank the unglazed landscape frame.
function screen(points){
  const c=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)));
  const pts=c.getPoints(85), section=new T.Shape();
  const sides=[-1,1].map(s=>pts.map((p,i)=>{
    const d=c.getTangent(i/85);return new T.Vector2(p.x+s*.11*d.z,-p.z+s*.11*d.x)
  }));
  section.setFromPoints([...sides[0],...sides[1].reverse()]);
  emit(new T.ExtrudeGeometry(section,{depth:2.75,bevelEnabled:false}).rotateX(-pi/2),'chalk',0,R,0);
  for(let i=1;i<pts.length;i++)blocks.push([pts[i-1].x,pts[i-1].z,pts[i].x,pts[i].z,R,R+2.75,.11])
}
screen([[-2.15,9.15],[-4.5,9.93],[-7.13,9.52],[-8.75,8.06],[-8.93,6.45],[-7.5,5.34],[-5.48,5.29]]);
screen([[4.72,9.15],[4.72,10.48],[6.68,10.26],[7.87,8.55],[7.48,6.32],[5.28,5.34]]);
wall(.12,9.15,4.72,9.15,R,R+2.75,'chalk',.22);
wall(-2.15,9.15,.12,9.15,R,R+1.07,'chalk',.22);
wall(-2.15,9.15,.12,9.15,R+2.22,R+2.75,'chalk',.22);
box('zinc',-1.01,R+1.09,9.14,2.28,.032,.37);
wall(-5.44,.17,-1.76,.17,R,R+1.2);
wall(-1.76,.17,-1.76,2.9,R,R+1.2);
wall(-1.76,2.9,-5.44,2.9,R,R+1.2);
wall(.12,4.82,3.63,4.82,R,R+.96);
wall(-1.56,start,-1.56,turn,R,R+.96);
wall(1.56,turn,1.56,-5.35,R,R+.96);
wall(1.56,-5.35,9.35,-5.35,R,R+.96);
cyl('chalk',3.3,8.15,5.86,.24,2.9);
cyl('zinc',3.3,9.63,5.86,.265,.07);
for(const x of [-6.25,-3.65,5.4]){
  box('chalk',x,R+.19,-8.84,1.14,.38,.84);
  box('zinc',x,R+.395,-8.84,1.17,.034,.87);
  box('glass',x,R+.43,-8.84,1.06,.04,.76)
}
part('interiorsFurniture','salon');
// Joinery, folding linen, reading lamps, bent tubular steel chairs.
part('interiorsFurniture','bedroom');
function bed(x,z,w){
  blocks.push([x,z-.98+w/2,x,z+.98-w/2,P,P+.68,w/2]);
  box('walnut',x,P+.23,z,w+.06,.23,2.08,0,.035);
  box('linen',x,P+.43,z,w,.24,2,0,.10);
  box('canvas',x,P+.57,z+.24,w+.025,.13,1.54,0,.06);
  box('rust',x,P+.64,z+.67,w+.03,.025,.38,0,.012);
  for(const a of [-1,1]){
    box('linen',x+a*w*.23,P+.59,z-.72,w*.44,.17,.48,0,.08);
    for(const b of [-1,1])cyl('iron',x+a*(w*.5-.09),P+.08,z+b*.92,.038,.16);
  }
  const side=x+w*.5+.38;
  box('walnut',side,P+.31,z-.64,.56,.58,.52,0,.014);
  for(let i=0;i<3;i++){
    box('oak',side,P+.14+i*.174,z-.37,.52,.163,.025);
    box('chrome',side,P+.14+i*.174,z-.346,.12,.02,.025)
  }
  cyl('iron',side,P+.625,z-.62,.12,.038);
  cyl('chrome',side,P+.79,z-.62,.012,.34);
  cyl('linen',side,P+1,z-.62,.16,.22,.11)
}
bed(-7.93,-8.6,1.18);bed(-7.87,-3.7,1.1);bed(-3.04,-9.33,1.72);
part('interiorsFurniture','salon');
for(let x of [-8.98,-6.48,-4.94,1.14,4.3]){
  for(let i=0;i<12;i++){
    const a=pi*i/2;
    box('linen',x+i*.042,P+1.46,10.19+.044*Math.sin(a),.111,2.84,.016,Math.cos(a+.78)*.99)
  }
}
function chair(x,z,s){
  box('walnut',x,P+.46,z,.46,.05,.44,0,.024);
  box('walnut',x,P+.81,z+s*.21,.48,.21,.045,0,.02);
  for(const a of [-.21,.21])pipe('chrome',[[x+a,P+.85,z+s*.22],[x+a,P+.49,z+s*.22],[x+a,P+.44,z-s*.18],[x+a,P+.06,z-s*.19],[x+a,P+.025,z+s*.18]],.014);
}
box('walnut',-2.27,P+.755,8.29,2.93,.064,1.08,0,.025);
for(let i=-1;i<=1;i++)for(let s of [-1,1]){
  const x=-2.27+i*.91;
  chair(x,8.29+s*.94,s);
  cyl('china',x,P+.8,8.29+s*.32,.139,.02);
  cyl('glass',x+.27,P+.86,8.29+s*.22,.043,.15);
  if(i)cyl('iron',x,P+.36,8.29+s*.39,.036,.72)
}
part('interiorsFurniture','kitchen');
for(let x of [-8.84,-8.04,-7.24,-6.44,-5.64]){
  box('enamel',x,P+.45,10,.79,.9,.76);
  box('sage',x,P+.46,9.605,.76,.76,.035);
  box('chrome',x,P+.76,9.564,.25,.02,.04);
}
box('tile',-7.24,P+.936,10,4.12,.072,.85);
for(let i=0;i<2;i++){
  const x=-6.93+i*.65;
  box('zinc',x,P+.98,10,.58,.022,.49,0,.011);
  box('slate',x,P+.995,10,.51,.015,.42);
  pipe('chrome',[[x,P+1,10.28],[x,P+1.34,10.28],[x,P+1.37,10.02],[x,P+1.27,10.02]],.021)
}
box('enamel',-7.21,P+.45,7.41,.94,.9,2.29);
box('zinc',-7.21,P+.91,7.41,.99,.039,2.32);
for(let i=0;i<4;i++){
  box('sage',-6.73,P+.45,6.56+.56*i,.03,.77,.535);
  box('chrome',-6.697,P+.76,6.56+.56*i,.035,.02,.22);
  cyl('chrome',-6.845,P+.96,6.63+.2*i,.044,.058);
}
for(const x of [-7.44,-7.02])for(const z of [6.82,7.32])cyl('iron',x,P+.936,z,.154,.032);
for(let j=0;j<3;j++){
  box('oak',-8.98,P+1.25+j*.38,7.27,.46,.04,3.24);
  for(let i=0;i<8;i++)cyl(i%3?'china':'rust',-8.94,P+1.36+j*.38,6.1+i*.315,.089,.18,.102)
}
part('interiorsFurniture','salon');
for(let i=0;i<37;i++)box('enamel',4.72+i*.1,P+.43,10.26,.066,.72,.16,0,.022);
part('interiorsFurniture','terrace');
box('chalk',3.52,P+.26,-3.77,2.5,.52,2.07);
box('soil',3.52,P+.533,-3.77,2.28,.03,1.85);
box('chalk',4.82,P+.43,3.6,2.04,.86,.89);
box('glass',4.82,P+.88,3.6,1.86,.05,.74);
box('chalk',6.82,P+.76,-1.44,2.15,.09,.92);
for(let x of [6.01,7.63])box('chalk',x,P+.37,-1.44,.13,.74,.81);
for(let i=0;i<=12;i++)box('zinc',-1.69,P+.96,3.36+i*.1,.035,.038,.04);

// Citroën 2 CV. Period prop, separate from the architectural reconstruction.
// Local +Z points forward. The axle spacing and rounded roof drive the profile.
part('poissySite','car');
const car=new T.Matrix4().makeRotationY(.31);
car.setPosition(8.11,.025,3.94);
blocks.push([7.73,2.78,8.48,5.1,0,1.62,.8]);
for(const [x,z,u,v,r] of [
  [-3.34,8.29,-1.2,8.29,.71],[-7.21,6.67,-7.21,8.14,.47],[-8.9,10,-5.6,10,.42],
  [-3.8,-4.02,-2.86,-4.02,.8],[2.99,-3.77,4.02,-3.77,1],[4.29,3.6,5.41,3.6,.45],
  [6.22,-1.44,7.42,-1.44,.45],[4.45,7.3,5.44,7.3,.46],[7.02,9.2,7.02,9.2,.48],
  [8.78,6.12,8.78,7.41,.41]
])blocks.push([x,z,u,v,P,P+1,r]);
const mark=new Map(Array.from(groups,([k,v])=>[k,v.length]));
function oval(m,x,y,z,w,h,d){
  emit(new T.SphereGeometry(1,32,18).scale(w,h,d),m,x,y,z)
}
function coach(m,sections){
  const vertices=[],idx=[];
  for(const [z,y,w,rise] of sections)for(let i=0;i<=24;i++){
    const a=pi*i/24;
    vertices.push(Math.cos(a)*w,y+Math.pow(Math.sin(a),.52)*rise,z)
  }
  for(let j=1;j<sections.length;j++)for(let i=0;i<24;i++){
    const a=j*25+i; idx.push(a-25,a-24,a,a-25,a,a-1)
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(vertices.length/3*2),2));
  g.setIndex(idx);g.computeVertexNormals();emit(g,m)
}
box('iron',0,.305,0,1.31,.16,3.54,0,.07);
box('paint',0,.65,-.255,1.38,.66,2.77,0,.156);
coach('paint',[[-1.85,.43,.48,.12],[-1.74,.44,.61,.41],[-1.42,.57,.67,.47],[-1.12,.83,.68,.26],[.71,.83,.664,.24],[1.22,.7,.5,.31],[1.66,.58,.41,.32],[1.83,.48,.35,.30]]);
coach('softTop',[[-1.72,.76,.55,.09],[-1.43,1.08,.56,.15],[-1.19,1.32,.56,.12],[-.85,1.49,.562,.1],[-.48,1.55,.566,.085],[.06,1.57,.571,.07],[.46,1.52,.588,.07]]);
emit(new T.BoxGeometry(1.15,.539,.038).rotateX(-.48),'smoke',0,1.292,.597);
for(const s of [-1,1]){
  box('walnut',s*.29,1.14,-.38,.49,.43,.128,0,.063);
  pipe('iron',[[s*.48,1.055,.758],[s*.21,1.19,.67]],.012);
  pipe('iron',[[s*.21-.155,1.19,.67],[s*.21+.155,1.19,.67]],.014);
}
emit(new T.TorusGeometry(.164,.015,8,36).rotateX(-.58),'iron',.31,1.114,.31);
for(const s of [-1,1]){
  const side=[[s*.66,1.03,.73],[s*.593,1.54,.456],[s*.568,1.57,-.27],[s*.572,1.48,-.88],[s*.618,1.03,-1.48]];
  pipe('paint',side,.036);
  pipe('chrome',[[s*.67,1.028,.77],[s*.68,1.03,-1.43]],.014);
  for(let i=0;i<4;i++){
    const pts=[side[i],side[i+1],[s*.665,1.025,side[i+1][2]],[s*.665,1.025,side[i][2]]];
    const g=new T.BufferGeometry().setFromPoints(pts.map(p=>new T.Vector3(...p)));
    g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();emit(g,'smoke')
  }
  for(const z of [.74,-.08,-.83]){
    pipe('paint',[[s*.585,z<-.8?1.47:1.55,z-.025],[s*.68,1.01,z]],.027);
    pipe('iron',[[s*.691,.986,z],[s*.691,.37,z]],.005)
  }
  pipe('chrome',[[s*.625,1.28,.573],[s*.624,1.28,-.076]],.01);
  for(const z of [0,-.7])box('chrome',s*.706,.94,z,.035,.028,.132,0,.014);
  for(const z of [1.22,-1.18]){
    oval('paint',s*.593,.613,z,.215,.19,.585);
    const wheel=(r,h,dx,m)=>emit(new T.CylinderGeometry(r,r,h,48).rotateZ(pi/2),m,s*dx,.31,z);
    wheel(.308,.14,.666,'rubber');wheel(.207,.159,.666,'enamel');wheel(.144,.17,.666,'iron');
    oval('chrome',s*.758,.31,z,.045,.112,.112);
    for(let i=0;i<12;i++){
      const a=i*pi/6;
      oval('rubber',s*.748,.31+.176*Math.cos(a),z+.176*Math.sin(a),.006,.014,.014)
    }
    const arch=Array.from({length:22},(_,i)=>[s*.774,.31+.35*Math.sin(i*pi/21),z+.37*Math.cos(i*pi/21)]);
    pipe('paint',arch,.047);
  }
  pipe('chrome',[[s*.38,.72,1.49],[s*.529,.912,1.465]],.02);
  oval('paint',s*.53,.896,1.469,.113,.113,.148);
  oval('chrome',s*.53,.896,1.57,.105,.105,.057);
  oval('lamp',s*.53,.896,1.593,.093,.093,.046);
  pipe('chrome',[[s*.67,1.05,.635],[s*.807,1.216,.571]],.012);
  oval('chrome',s*.813,1.231,.571,.072,.062,.025);
  box('iron',s*.55,.36,1.887,.052,.175,.057,0,.02);
  box('rust',s*.489,.58,-1.73,.133,.107,.041);
  box('walnut',s*.31,.729,.19,.53,.717,.126,0,.061);
}
for(const z of [-1.84,1.88])box('chrome',0,.328,z,1.5,.09,.078,0,.038);
box('iron',0,.62,1.821,.641,.404,.048,0,.024);
for(let i=0;i<10;i++)box('zinc',0,.464+i*.034,1.854,.61-i*.009,.011,.013);
for(let i=0;i<2;i++)for(let s of [-1,1])pipe('chrome',[[s*.124,.572+i*.085,1.874],[0,.65+i*.085,1.874]],.015);
for(let i=-6;i<=6;i++)pipe('paint',[[i*.041,.897,1.67],[i*.047,1.008,1.203],[i*.053,1.07,.811]],.008);
for(const [k,v] of groups)for(const g of v.slice(mark.get(k)||0))g.applyMatrix4(car);

// Voxelise solid architectural surfaces and integrate 24 cosine-weighted rays
// per vertex. Store the result with the geometry so movement needs no CPU bake.
const grid=new Uint8Array(224*120*244);
const address=(x,y,z)=>Math.floor(x*10+112)+224*(Math.floor(z*10+122)+244*Math.floor(y*10));
for(const [x,y,z,X,Y,Z] of bounds)
 for(let a=x+.035;a<X;a+=.08)for(let b=y+.035;b<Y;b+=.08)for(let c=z+.035;c<Z;c+=.08)grid[address(a,b,c)]=1;
const rays=Array.from({length:48},(_,i)=>{
 const y=(i+.5)/24-1,r=Math.sqrt(1-y*y);return [r*Math.cos(i*2.4),y,r*Math.sin(i*2.4)]
});
function ao(x,y,z,nx,ny,nz){
 let light=0,total=0;
 for(const [dx,dy,dz] of rays){
  const dot=dx*nx+dy*ny+dz*nz;if(dot<=0)continue;
  total+=dot;
  for(let t=.08;t<2.1;t+=.085+t*.18){
    if(grid[address(x+nx*.115+dx*t,y+ny*.115+dy*t,z+nz*.115+dz*t)]){
      light+=dot*(1-t/2.1);break;
    }
  }
 }
 return Math.round(255*(1-.83*light/(total||1)))
}
const chunks=[],entries=[];
for(const [key,meshes] of groups){
 const count=meshes.reduce((n,g)=>n+g.attributes.position.count,0);
 const indices=[],data=Buffer.alloc(count*16);
 let v=0;
 for(const g of meshes){
  const {position:p,normal:n,uv}=g.attributes;
  for(let i=0;i<(g.index?.count??p.count);i++)indices.push(v+(g.index?g.index.getX(i):i));
  for(let i=0;i<p.count;i++,v++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i);
   const off=v*16;
   for(const [j,f] of [x,y,z].entries())data.writeInt16LE(Math.round(f*1000),off+j*2);
   for(const [j,f] of [nx,ny,nz].entries())data.writeInt8(Math.round(f*127),off+6+j);
   data[off+9]=key.endsWith('/glass')?255:ao(x,y,z,nx,ny,nz);
   const u=Math.abs(nx)>.7?z:x,w=Math.abs(ny)>.7?z:y;
   data.writeInt16LE(Math.round(u*1000),off+10);
   data.writeInt16LE(Math.round(w*1000),off+12);
  }
 }
 entries.push({key,count,indices:indices.length});
 chunks.push(data,Buffer.from(new Uint32Array(indices).buffer))
}
const header=Buffer.from(JSON.stringify({version:1,entries,blocks,doors}));
const prefix=Buffer.alloc(4);prefix.writeUInt32LE(header.length);
const payload=Buffer.concat([prefix,header,Buffer.alloc((4-header.length%4)%4),...chunks]);
writeFileSync('public/assets/savoye/poissy.bin',payload);
console.log(payload.length,entries.length,'batches',entries.reduce((n,e)=>n+e.indices/3,0),'triangles')
