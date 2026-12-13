import { portraitSculpture } from './pantheonSculpture';
import * as THREE from 'three';
import { SURVEY, createAtticBaseGroup, createCorinthianCapitalGroup, createEntasisShaftGeometry } from './pantheonGeometry';
import type { PantheonMat, PantheonTag } from './pantheonDetails';
import type { PantheonTextureLibrary } from './pantheonTextures';

type Group = THREE.Group;
type Mat = THREE.MeshStandardMaterial;
type Point = [number, number, number];
const { sin, cos, PI, exp } = Math;
const rad = PI / 180;
const R = SURVEY.rIn;
const H = SURVEY.hOrder;
const pair = [-1, 1];

// Coordinates in each bay are in metres, with +z towards the centre of the rotunda.
function bay(degrees: number, radius: number) {
  const group = new THREE.Group();
  group.position.set(sin(degrees * rad) * radius, 0, cos(degrees * rad) * radius);
  group.rotation.y = degrees * rad + PI;
  return group;
}

function mesh(g: Group, geo: THREE.BufferGeometry, mat: Mat, x: number, y: number, z: number) {
  const obj = new THREE.Mesh(geo, mat);
  obj.position.set(x, y, z);
  g.add(obj);
  return obj;
}

// Shared primitives stay instancable even for individual dentils, beads and flutes.
const cube = new THREE.BoxGeometry();
const orb = new THREE.SphereGeometry(1, 12, 8);
const disk = new THREE.CylinderGeometry(1, 1, 1, 40).rotateX(PI / 2);
const tube = new THREE.CylinderGeometry(1, 1, 1, 12);
function box(g: Group, m: Mat, w: number, h: number, d: number, x: number, y: number, z: number) {
  const b = mesh(g, cube, m, x, y, z);
  b.scale.set(w, h, d);
  return b;
}
function oval(g: Group, m: Mat, x: number, y: number, z: number, w: number, h: number, d: number) {
  const s = mesh(g, orb, m, x, y, z);
  s.scale.set(w, h, d);
  return s;
}
function rod(g: Group, m: Mat, a: Point, b: Point, r: number) {
  const delta = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const o = mesh(g, tube, m, (a[0]+b[0])/2, (a[1]+b[1])/2, (a[2]+b[2])/2);
  o.scale.set(r, delta.length(), r);
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
  return o;
}
function frame(g: Group, m: Mat, x: number, y: number, z: number, w: number, h: number, t: number, d: number) {
  for (const side of pair) {
    box(g, m, w, t, d, x, y+side*(h-t)/2, z+d/2);
    box(g, m, t, h-2*t, d, x+side*(w-t)/2, y, z+d/2);
  }
}
function inset(g: Group, rim: Mat, centre: Mat, x: number, y: number, z: number, w: number, h: number, t = .068) {
  box(g, centre, w-.02, h-.02, .052, x, y, z);
  frame(g, rim, x, y, z, w, h, t, .04);
}
function band(g: Group, m: Mat, radius: number, y0: number, y1: number, a: number, b: number, z = 0) {
  const n = Math.max(6, Math.ceil((b-a)*radius/48));
  const geo = new THREE.CylinderGeometry(radius, radius, y1-y0, n, 1, true, a*rad, (b-a)*rad);
  return mesh(g, geo, m, 0, (y0+y1)/2, z);
}
function turn(g: Group, m: Mat, radius: number, a: number, b: number, section: [number, number][], z = 0) {
  const geo = new THREE.LatheGeometry(section.map(([x, y]) => new THREE.Vector2(radius-x, y)),
    Math.ceil((b-a)*radius/50), a*rad, (b-a)*rad);
  // Keep the density of veining independent of sweep angle.
  const uv = geo.attributes.uv;
  for (let i=0; i<uv.count; i++) uv.setX(i, uv.getX(i)*(b-a)*rad*radius/3.5);
  return mesh(g, geo, m, 0, 0, z);
}
function extrude(g: Group, m: Mat, outline: THREE.Shape, depth: number, x: number, y: number, z: number) {
  const geometry = new THREE.ExtrudeGeometry(outline, { depth, bevelEnabled:false, curveSegments:32 });
  return mesh(g, geometry, m, x, y, z);
}
function arch(g: Group, m: Mat, r: number, thickness: number, depth: number, y: number, z: number) {
  const sh = new THREE.Shape();
  sh.absarc(0,0,r+thickness,0,PI,false);
  sh.lineTo(-r,0);
  sh.absarc(0,0,r,PI,0,true);
  sh.closePath();
  return extrude(g,m,sh,depth,0,y,z);
}

// A staffage figure is built in the round, without billboards or camera-facing planes.
// The profiles and attributes distinguish the figures; these are interpretations of
// the originals, not casts or surveys. Units within this function are metres at 1:1.
function sculpture(stone: Mat, relief: Mat, gilt: Mat, pose: 'madonna'|'anne'|'agnes'|'rasio'|'anastasius'|'joseph') {
  const g = new THREE.Group();
  const mother = pose === 'madonna' || pose === 'anne';
  const child = mother || pose === 'joseph';
  const male = !mother && pose !== 'agnes';
  const sign = pose === 'anne' || pose === 'anastasius' ? -1 : 1;
  const bell = (v:number) => exp(-v*v);

  // Share vertices across a closed seam. Keep the two edges of the mantle independent.
  function skin(target: Group, rows: number, sides: number,
    point: (t: number, a: number) => [number, number, number, number], open=false) {
    const xyz:number[] = [], rgb:number[] = [], uv:number[] = [], idx:number[] = [];
    for (let j=0; j<=rows; j++) for (let k=0; k<sides; k++) {
      const t = j/rows, u = k/(open?sides-1:sides);
      const [x,y,z,shade] = point(t, u*2*PI);
      xyz.push(x,y,z);
      rgb.push(shade,shade,shade);
      uv.push(u,t);
      if (j === rows || (open && k===sides-1)) continue;
      const i = j*sides+k, next = j*sides+(k+1)%sides;
      idx.push(i,next,i+sides, next,next+sides,i+sides);
    }
    const geo = new THREE.BufferGeometry();
    geo.setIndex(idx);
    geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.computeVertexNormals();
    mesh(target,geo,relief,0,0,0);
  }
  // Contrapposto: unsupported leg bends forward and draws the diagonal mantle across the hip.
  skin(g,72,84,(t,a)=>{
    const sx = sin(a), cz = cos(a), front = Math.max(0,cz);
    const hip = bell((t-.53)/.155), knee = bell((t-.30)/.17), chest = bell((t-.85)/.115);
    const waist = bell((t-.7)/.10), shoulder = bell((t-.936)/.055);
    const neck = Math.max(0,t-.94)/.06;
    const w = (.22+.103*(1-t)**3+.035*hip-.04*waist+.04*chest+.042*shoulder)*(1-.70*neck);
    const d = (.16+.087*(1-t)**3+.022*hip-.022*waist+.053*chest)*(1-.64*neck);
    const shift = .038*hip-.035*knee+.013*chest;
    const taper = 1-neck*.92;
    const phase = a+.17*sin(5*t+.9)+.28*t*t+.06*sin(3*a+9*t);
    const arc = 40*(t+.11*cz-.106*sx*sign)+1.2*sin(12*t-1.6*sx);
    const fall = sin(15*phase)+.45*sin(23*phase-.6)+.17*sin(37*phase);
    const drape = sin(arc)+.43*sin(2*arc-.9);
    const fold = taper*(.02*fall*(1-.65*hip)+.022*front*drape*(hip+.6*chest));
    const kneeRelief = knee*front*bell((sx*sign-.42)/.37);
    const x = (w+fold)*sx+shift*sign;
    const z = (d+fold)*cz+.115*kneeRelief;
    const y = t*1.52+(.013+.011*sin(7*a)+.148*kneeRelief)*((1-t)**3);
    return [x,y,z,Math.min(1,.83+fold*8-.21*bell(t/.04)-.26*neck-.22*hip)];
  });
  // A second textile hangs between the supporting arm and the opposite
  // shoulder. Gravity pulls its hem into a series of catenary folds.
  const sweep=pose==='rasio' ? .92 : mother ? 1 : .79;
  skin(g,48,53,(t,a)=>{
    const u=a/PI-1, theta=1.77*u, across=sin(theta)*sign;
    const low=.211+.374*across+.328*across**2;
    const high=1.074+.155*across+.101*across**2;
    const y=(1-t)*low+t*high;
    const fold=sin(31*t+1.18*across+.6*sin(8*t+3*across))+.44*sin(63*t-2*across-.64);
    const weight=.69+.31*bell((t-.53)/.27);
    const edge=bell((t-.03)/.035)+bell((t-.972)/.038);
    const pleat=(.024*fold*weight+.014*edge)*sweep;
    const w=.265+.053*(1-t)**2-.042*bell((y-1.11)/.231);
    const x=(w+pleat)*sin(theta)+sign*(.037*bell((y-.85)/.31)-.035*bell((y-.45)/.24));
    const z=(.251+.074*(1-t)**3+pleat)*cos(theta)+.076*bell((y-.466)/.171)*bell(across/.45);
    return [x,y,z,Math.min(1,.734+pleat*8+.151*edge)];
  },true);
  // The rolled end of the pallium runs from the shoulder to the waist.
  skin(g,26,34,(t,a)=>{
    const u=a/PI-1;
    const x=sign*(-.154+.287*t+.072*u);
    const y=.96+.369*t-.078*u;
    const fold=.021*sin(10*u+1.3*sin(6*t))+.006*sin(20*u);
    const z=(.266-.028*t+fold)*Math.sqrt(Math.max(.04,1-(x/.342)**2))
      -.114*(bell(t/.118)+bell((t-1)/.11));
    return [x,y,z,.77+8*fold];
  },true);
  for (const s of pair) {
    const foot = oval(g,stone,.115*s,.044,.145,.066,.044,.146);
    foot.rotation.y = s*.27;
    for(let i=0;i<5;i++) oval(g,stone,(.118+.02*i)*s,.029,.283-i*.006,.014-.001*i,.016,.027);
  }
  rod(g,stone,[0,1.43,0],[.01*sign,1.61,.045],.084);
  function head(x:number, y:number, z:number, scale:number, yaw:number, veiled:boolean) {
    const h = new THREE.Group();
    h.position.set(x,y,z);
    h.rotation.set(.16,yaw,sign*.08);
    h.scale.setScalar(scale);
    g.add(h);
    skin(h,48,64,(t,a)=>{
      const sx = sin(a), cz = cos(a), f = Math.max(0,cz);
      const width = Math.sqrt(t*(1-t))*2;
      const xx = sx*(.083+.02*t-.015*bell((t-.11)/.122))*width;
      const nose = bell(xx/.016)*bell((t-.375)/.136);
      const eyes = bell((Math.abs(xx)-.038)/.024)*bell((t-.475)/.057);
      const lid = bell((Math.abs(xx)-.038)/.018)*bell((t-.454-.18*Math.abs(xx))/.019);
      const mouth = bell(xx/.028)*bell((t-.223-.128*Math.abs(xx))/.018);
      const lip = bell(xx/.028)*bell((t-.22)/.043);
      const brow = bell((t-.539-.48*Math.abs(xx))/.044);
      const chin = bell((t-.104)/.059);
      const zz = .112*width*cz+f*(.013*brow-.011*eyes+.042*nose-.005*mouth+.009*lip+.036*(1-t)+.014*chin);
      return [xx,(t-.5)*.251,zz,1-f*(.22*eyes+.51*lid+.47*mouth)-.21*t];
    });
    for (const s of pair) {
      oval(h,stone,s*.089,-.014,-.006,.014,.028,.016);
      oval(h,stone,s*.011,-.038,.136,.009,.007,.01);
    }
    oval(h,stone,0,.047,-.034,.106,.102,.107);
    for(let i=0;i<13;i++) {
      const a = i*PI/6.5;
      const curl = oval(h,stone,.089*sin(a),.057+.026*cos(a),.094*cos(a)-.019,.032,.044,.03);
      curl.rotation.z = .66*sin(3*a+.18);
      if(!veiled) oval(h,stone,.077*sin(a+.19),.089+.009*cos(a),.082*cos(a+.19)-.02,.024,.029,.025);
    }
    if (veiled) {
      skin(h,29,53,(t,a)=>{
        const ang = PI+(a-PI)*(.654+.346*t**4);
        const fold=sin(10*a+.8*t)+.64*sin(19*a+.85*t);
        const r = (.205-.067*t+.01*fold)*(1-.98*t**9);
        return [r*sin(ang),-.39+.547*t,r*cos(ang)-.06*(1-t),.81+.12*fold];
      },true);
    } else if (male && scale > .8) {
      for (let i=-3;i<=3;i++) {
        oval(h,stone,i*.019,-.097+i*i*.004,.089-i*i*.0027,.019,.057+.01*sin(i*3),.023).rotation.z = i*.109;
      }
    }
  }
  head(.019*sign,1.633,.04,1,child ? sign*.56 : -.37*sign,mother);

  // Model sleeves and wrists on a bent armature. Folds follow the elbow.
  for (const s of pair) {
    const outer = s === sign;
    const shoulder: Point = [s*.192,1.357,-.031];
    const elbow: Point = [s*(child?.269:.314),outer?1.086:1.142,.135];
    const hand: Point = child ? (outer?[s*.205,1.228,.294]:[sign*.11,1.335,.319])
      : outer ? [s*.124,1.073,.251] : [s*.46,1.386,.261];
    const curve = new THREE.CatmullRomCurve3([shoulder,elbow,hand].map(p=>new THREE.Vector3(...p)));
    const base = curve.computeFrenetFrames(24,false);
    const path = curve.getPoints(24);
    skin(g,24,24,(t,a)=>{
      const i=Math.round(t*24);
      const fold = .009*sin(6*a+t*3)+.01*cos(29*t-2*a);
      const radius = t<.76 ? .11-.035*t+fold+.021*bell((t-.69)/.063) : .093-.058*t;
      const p=path[i].clone().addScaledVector(base.normals[i],radius*cos(a)).addScaledVector(base.binormals[i],radius*sin(a));
      return [p.x,p.y,p.z,.8+fold*8];
    });
    const palm=new THREE.Group();
    palm.position.set(...hand);
    palm.rotation.z=outer?s*1.318:(child?s*1.055:-s*1.573);
    g.add(palm);
    oval(palm,stone,0,0,0,.044,.053,.029);
    for(let i=0;i<4;i++) oval(palm,stone,(i-1.5)*.015,.057,.003,.009,.036-.002*i,.012).rotation.x=.424;
    oval(palm,stone,.039,.022,.021,.014,.034,.014).rotation.z=-.42;
  }
  if(child) {
    const xx=.21*sign;
    head(xx,1.495,.26,.68,-.65*sign,false);
    skin(g,22,32,(t,a)=>{
      const fold=.01*sin(8*a+3*t)+.005*sin(14*a);
      const r=.081+.034*(1-t)**3+fold-.048*t**6;
      return [xx+r*sin(a),1.189+.254*t,.244+r*cos(a),.82+fold*11];
    });
    for (const s of pair) {
      const knee:Point=[xx+s*.066,1.203+s*.019,.325];
      const ankle:Point=[knee[0]-.033*sign,1.09+s*.022,.297];
      const reaching=s!==sign;
      const elbow:Point=[xx+s*.112,1.36,.253];
      const hand:Point=reaching?[.083*sign,1.468,.173]:[xx+s*.089,1.311,.337];
      rod(g,stone,[xx+s*.054,1.394,.25],elbow,.029);
      rod(g,stone,elbow,hand,.024);
      oval(g,stone,...elbow,.029,.031,.029);
      oval(g,stone,...hand,.024,.03,.021);
      rod(g,stone,[xx+s*.04,1.278,.244],knee,.042);
      oval(g,stone,...knee,.043,.042,.042);
      rod(g,stone,knee,ankle,.033);
      oval(g,stone,ankle[0],ankle[1],.32,.031,.024,.048);
    }
  } else {
    const x=-sign*.466;
    rod(g,gilt,[x,1.015,.264],[x,1.716,.264],.011);
    for(let k=0;k<8;k++) {
      const s=k%2===0?1:-1;
      oval(g,gilt,x+s*.026,1.482+k*.032,.264,.012,.08,.008).rotation.z=-s*.48;
    }
    if (pose==='agnes') {
      oval(g,stone,.262,.166,.022,.118,.165,.178);
      oval(g,stone,.296,.294,.15,.077,.081,.099);
      for(const s of pair) oval(g,stone,.296+s*.073,.31,.152,.051,.02,.025);
    }
  }
  return g;
}

// Painted details are drawn once at load time. The panels vary in robes,
// figure placement and ground; they evoke the iconography, not facsimiles.
function paintedPanel(variation:number) {
  const cvs=document.createElement('canvas');
  cvs.width=384;
  cvs.height=552;
  const c=cvs.getContext('2d')!;
  const byzantine=variation===0;
  c.scale(2,2);
  const gold='#eac382', goldLight='#ffebae', umber='#291510';
  const madder=variation%2===0;
  const ground=c.createRadialGradient(93,92,9,92,112,166);
  ground.addColorStop(0,byzantine?'#ffe18a':'#c89156');
  ground.addColorStop(.58,byzantine?'#c79335':'#684836');
  ground.addColorStop(1,byzantine?'#885119':'#161519');
  c.fillStyle=ground;
  c.fillRect(0,0,192,276);
  function path(d:string, fill:string|CanvasGradient|null, line=umber, weight=1) {
    const p=new Path2D(d);
    if(fill) { c.fillStyle=fill; c.fill(p); }
    if(weight>0) { c.strokeStyle=line; c.lineWidth=weight; c.stroke(p); }
  }
  const ellipse=(x:number,y:number,w:number,h:number,fill:string)=>{
    c.beginPath();
    c.ellipse(x,y,w,h,0,0,PI*2);
    c.fillStyle=fill;
    c.fill();
  };
  const halo=(x:number,y:number,r:number)=>{
    ellipse(x,y,r+3,r+3,'#713412');
    ellipse(x,y,r+2,r+2,goldLight);
    ellipse(x,y,r+1,r+1,'#975727');
    ellipse(x,y,r,r,'#e5af53');
    for(let i=0;i<48;i++) {
      const a=i*PI/24;
      ellipse(x+(r-2)*sin(a),y+(r-2)*cos(a),.75,.75,goldLight);
    }
  };
  const face=(x:number,y:number,s:number,angle:number)=>{
    c.save();
    c.translate(x,y);
    c.rotate(angle);
    c.scale(s,s);
    const complexion=c.createRadialGradient(-5,-10,2,-5,-11,32);
    complexion.addColorStop(0,'#ffdea2');
    complexion.addColorStop(.64,'#cb874e');
    complexion.addColorStop(1,'#61341d');
    path('M-16 -23 Q0 -33 17 -16 Q14 1 11 8 Q4 24 -4 23 Q-21 17 -19 0Z',complexion);
    path('M-18 -9 Q-11 -15 -5 -8 M-1 -8 Q7 -14 12 -9 M-4 -9 L-7 5 L-3 6',null,'#65341c',1.45);
    path('M-17 -5 Q-11 -9 -6 -4 Q-12 -1 -17 -5 M-1 -4 Q6 -10 12 -6 Q7 -2 -1 -4','#e4c59b');
    for(const xx of [-12,4]) {
      ellipse(xx,-5,2,2.4,umber);
      ellipse(xx-.5,-6,.43,.47,'#ffc886');
    }
    path('M-11 11 Q-6 8 2 11 Q-4 16 -11 11','#8a3627','#663126',.48);
    path('M-13 3 L-12 5 M-2 -3 L-3 4 M0 3 L4 1 M-7 17 L-3 18',null,'#f8c784',.86);
    c.restore();
  };
  c.save();
  if(variation%2) { c.translate(192,0); c.scale(-1,1); }
  if(!byzantine) {
    for(let j=0;j<5;j++) {
      ellipse(36*j,20+15*cos(j*2.7),39,12,'#c7af8659');
      ellipse(10+36*j,254+14*sin(j),33,21,'#c6af8554');
    }
  }
  c.translate(0,byzantine?12:0);
  halo(78,75,47);
  const robe=c.createLinearGradient(23,110,128,196);
  robe.addColorStop(0,madder?'#604343':'#41505d');
  robe.addColorStop(.53,madder?'#8f3731':'#284362');
  robe.addColorStop(1,madder?'#361620':'#162131');
  path('M9 269 Q5 162 44 131 L50 84 Q45 43 79 42 Q113 39 113 95 Q134 142 154 153 L185 270Z',robe);
  path('M40 143 Q66 120 58 76 Q64 50 86 55 Q102 57 112 88 L100 121 L134 143',null,gold,2.4);
  path('M42 146 Q73 120 60 76 Q63 53 89 58 M27 240 Q21 168 56 154 M26 232 Q29 172 66 151 M51 257 L79 184 M102 104 Q80 137 41 143 M37 166 Q58 169 89 149',null,'#c49d72',1.3);
  path('M51 130 L68 115 L89 97 L112 151 L68 167Z',madder?'#24373e':'#772a27');
  face(81,84,1.08,-.29);
  halo(131,132,34);
  path('M82 220 L105 144 Q144 145 151 172 L160 239 L122 212 L92 237Z',madder?'#b98b49':'#e5c27c');
  for(let i=0;i<5;i++) {
    c.save(); c.translate(i*5,0);
    path('M91 211 L110 172 L112 156 M119 186 L127 211',null,'#84552e',1.19);
    c.restore();
  }
  ellipse(131,127,19,21,'#693317');
  face(130,134,.78,.36);
  path('M122 163 Q111 161 89 130 Q82 116 80 121 Q80 135 86 138 L113 176Z','#d7945d');
  path('M44 195 Q62 180 109 175 Q127 173 117 181 L94 192 L54 213Z','#c7864e');
  path('M43 198 Q75 165 82 182 Q70 194 74 203 L33 235',robe,gold,1.38);
  path('M99 181 L117 177 M100 185 L114 181 M81 121 L87 133',null,'#693118',.67);
  path('M139 203 Q149 191 161 195 L181 229 Q137 252 96 222 L72 237 L61 211Z',robe,gold,1);
  path('M78 217 Q121 218 159 203 M94 239 Q146 261 172 239',null,'#bc9971',1.7);
  c.restore();
  if(byzantine) {
    c.fillStyle='#762d1c';
    c.font='bold 14px Georgia, serif';
    c.fillText('ΜΡ',9,66);
    c.fillText('ΘΥ',148,66);
  }
  c.strokeStyle='#382317';
  c.lineWidth=9;
  c.strokeRect(0,0,192,276);
  c.strokeStyle=gold; c.lineWidth=1;
  c.strokeRect(5,5,182,266);
  const pixels=c.getImageData(0,0,cvs.width,cvs.height);
  let seed=54733;
  for(let i=0;i<pixels.data.length;i+=4) {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const glaze=.79+.35*seed/4294967296;
    for(let k=0;k<3;k++) pixels.data[i+k]*=glaze;
  }
  c.putImageData(pixels,0,0);
  return cvs;
}

// Sources for the clockwise order and programme: Churches of Rome, Santa Maria
// ad Martyres (plan, nos. 4–18); Desgodetz, Les édifices antiques de Rome,
// ch. I, pls. XVIII–XX, for the attic profiles and aedicule composition.
export function buildPantheonInterior(
  L: Group, hadrianic: Group, baroque: Group, textures: PantheonTextureLibrary,
  pbrMat: PantheonMat, tag: PantheonTag,
) {
  function palette(id:string) {
    const stone=(t:typeof textures.marbleWhite, color=0xffffff, roughness=.47)=>
      pbrMat(id,t,{color,roughness,bumpScale:.013});
    return {
      white: stone(textures.marbleWhite,0xfff5e9),
      cream: stone(textures.travertine,0xffecdf,.63),
      grey: stone(textures.pavonazzetto),
      gold: stone(textures.gialloAntico),
      pink: stone(textures.breccia),
      green: stone(textures.serpentino),
      red: stone(textures.porphyry,0xfbe0dd),
      black: stone(textures.neroAntico),
      dark: pbrMat(id,null,{color:0x1b1411,roughness:.96}),
      gilt: pbrMat(id,textures.marbleWhite,{color:0xffbe55,roughness:.37,metalness:.55,bumpScale:.008}),
    };
  }
  const main=palette('niches'), shrine=palette('aediculae'), attic=palette('attic');
  const marble=pbrMat('aediculae',textures.marbleWhite,{roughness:.58,bumpScale:.003});
  const carved=pbrMat('aediculae',textures.marbleWhite,{roughness:.58,bumpScale:.003});
  carved.vertexColors=true;
  const capStone=pbrMat('niches',textures.marbleWhite,{color:0xf4e7d2,roughness:.66,bumpScale:.016});
  const capShrine=pbrMat('aediculae',textures.marbleWhite,{color:0xf4e7d2,roughness:.66,bumpScale:.016});
  const walnut=pbrMat('niches',textures.timberCedar,{color:0x633626,roughness:.49,bumpScale:.018});
  const bronze=pbrMat('niches',textures.bronzeAged,{roughness:.62,metalness:.45,bumpScale:.021});
  const lapis=pbrMat('niches',textures.neroAntico,{color:0x557ec1,roughness:.42,bumpScale:.009});
  const yellow=pbrMat('niches',textures.gialloAntico,{color:0xd9aa66,roughness:.6,bumpScale:.013});
  const recess=pbrMat('attic',textures.travertine,{color:0x9ca3af,roughness:.85,bumpScale:.032});
  const shadow=pbrMat('aediculae',textures.breccia,{color:0x665d57,roughness:.85,bumpScale:.029});
  const sideShade=pbrMat('niches',textures.neroAntico,{color:0x847361,roughness:.88,bumpScale:.034});
  const alabaster=pbrMat('attic',textures.pavonazzetto,{color:0xc9c5bf,roughness:.66,bumpScale:.021});
  const fluted=createEntasisShaftGeometry(8.95,.562,.487,true);
  const smooth=createEntasisShaftGeometry(3.82,.271,.232,false);

  // The axis is shared by the abacus, shaft and plinth. Neither entablature
  // floats above its capitals, even when the layer is exploded.
  const bigBase=createAtticBaseGroup(.562,.54,main.white);
  const bigTop=createCorinthianCapitalGroup(.487,1.21,capStone);
  const smallBase=createAtticBaseGroup(.271,.268,shrine.white);
  const smallTop=createCorinthianCapitalGroup(.232,.592,capShrine);
  function column(g: Group, x: number, y: number, z: number, m: Mat, small=false) {
    const base=(small?smallBase:bigBase).clone();
    const top=(small?smallTop:bigTop).clone();
    base.position.set(x,y,z);
    top.position.set(x,y+(small?4.088:9.49),z);
    mesh(g,small?smooth:fluted,m,x,y+(small?.268:5.015),z);
    g.add(base,top);
  }
  function pilaster(g: Group, x: number, z: number, m:Mat) {
    box(g,m,1.15,9.33,.4,x,4.99,z);
    for(let i=-3;i<=3;i++) {
      const flute=mesh(g,tube,m,x+i*.148,5,z+.196);
      flute.scale.set(.047,8.82,.054);
    }
    for(const [w,h,y,d] of [[1.48,.21,.105,.63],[1.35,.14,.28,.59],[1.27,.14,.42,.53],[1.24,.14,9.446,.5],[1.58,.22,10.59,.66]]) {
      box(g,main.white,w,h,d,x,y,z);
    }
    const cap=bigTop.clone();
    cap.position.set(x,9.49,z+.015);
    cap.scale.z=.45;
    g.add(cap);
  }

  // The raking cornice is an arc of constant radius on curved pediments.
  // Three concentric returns create the projecting sima and recessed tympanum.
  function pediment(g: Group, m: typeof main, y: number, w: number, h: number, depth: number, round: boolean) {
    const r=(w*w/4+h*h)/(2*h), alpha=Math.asin(w/(2*r));
    const sh=new THREE.Shape();
    sh.moveTo(-w/2,0);
    sh.lineTo(w/2,0);
    if(round) sh.absarc(0,h-r,r,PI/2-alpha,PI/2+alpha,false);
    else sh.lineTo(0,h);
    sh.closePath();
    extrude(g,m.green,sh,depth,0,y,0);
    const slope=Math.atan2(h,w/2);
    const pieces:[number,number,number,Mat][]=[
      [0,.064,.03,m.black], [.065,.072,.062,m.cream], [.137,.039,.096,m.grey],
      [.176,.09,.135,m.white], [.266,.034,.146,m.cream],
    ];
    for(const [offset,t,front,mat] of pieces) {
      if(round) {
        const path=new THREE.Shape();
        path.absarc(0,0,r+offset+t,PI/2-alpha,PI/2+alpha,false);
        path.absarc(0,0,r+offset,PI/2+alpha,PI/2-alpha,true);
        path.closePath();
        extrude(g,mat,path,depth+front,0,y+h-r,0);
      } else {
        for(const s of pair) {
          const beam=box(g,mat,w/(2*cos(slope))+.075,t,depth+front,s*w/4,y+h/2+(offset+t/2)/cos(slope),(depth+front)/2);
          beam.rotation.z=-s*slope;
        }
      }
    }
    box(g,m.white,w+.34,.118,depth+.19,0,y+.024,(depth+.19)/2);
    box(g,m.cream,w+.21,.066,depth+.12,0,y-.067,(depth+.12)/2);
  }

  const panels=new Map<string,Mat>();
  const panelPlane=new THREE.PlaneGeometry(1,1);
  function painting(id:string, key:string, draw:()=>HTMLCanvasElement) {
    const name=id+key;
    const material=panels.get(name);
    if(material) return material;
    const map=new THREE.CanvasTexture(draw());
    map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=8;
    const paint=pbrMat(id,null,{map,roughness:.68,side:THREE.FrontSide});
    paint.addEventListener('dispose',()=>map.dispose());
    panels.set(name,paint);
    return paint;
  }
  function lettering(g:Group,id:string,lines:string[],color:string,background:string,
    y:number,z:number,w:number,h:number) {
    const paint=painting(id,lines.join('|'),()=>{
      const cv=document.createElement('canvas');
      cv.width=1024;
      cv.height=Math.max(64,Math.round(h/w*cv.width));
      const c=cv.getContext('2d')!;
      c.fillStyle=background;
      c.fillRect(0,0,cv.width,cv.height);
      c.textAlign='center';
      c.textBaseline='middle';
      c.fillStyle=color;
      const row=cv.height/lines.length;
      c.font='bold '+Math.floor(row*.61)+'px Georgia, serif';
      lines.forEach((s,i)=>c.fillText(s,cv.width/2,row*(i+.48),cv.width*.94));
      return cv;
    });
    mesh(g,panelPlane,paint,0,y,z).scale.set(w,h,1);
  }

  function icon(g:Group, m:typeof main, x:number, y:number, z:number, size:number, variant=0) {
    const panel=new THREE.Group();
    g.add(panel);
    panel.position.set(x,y,z);
    panel.scale.setScalar(size);
    inset(panel,m.gilt,variant===0?yellow:m.dark,0,0,0,1.2,1.62,.08);
    frame(panel,m.black,0,0,.026,1.06,1.48,.024,.021);
    frame(panel,m.gilt,0,0,.027,.985,1.405,.018,.018);
    const dial=variant===0 ? 0 : 1+variant%2;
    const image=painting(m===shrine?'aediculae':'niches','icon'+dial,()=>paintedPanel(dial));
    mesh(panel,panelPlane,image,0,0,.033).scale.set(.956,1.375,1);
    for(let i=0;i<4;i++) {
      const s=i%2===0?1:-1;
      const t=i<2?1:-1;
      oval(panel,m.cream,s*.544,t*.749,.047,.03,.03,.015);
    }
  }

  // The exposed brick core lies behind sections of opus sectile. Align these
  // facing panels with the actual chord ends of each excavated bay.
  const halfOpen=[Math.asin(3.65/R)/rad,11.8,12.2,11.8,12.6,11.8,12.2,11.8];
  const pierDress=new THREE.Group();
  for(let i=0;i<8;i++) {
    const a=45*i+halfOpen[i]-.16, b=45*(i+1)-halfOpen[(i+1)%8]+.16;
    band(pierDress,main.pink,R-.083,0,10.76,a,b);
    band(pierDress,main.cream,R-.112,.05,1.65,a,b);
    band(pierDress,main.grey,R-.121,9.21,10.71,a,b);
    for(const y of [.23,1.67,6.76,9.17]) {
      band(pierDress,main.green,R-.168,y-.061,y+.061,a,b);
      band(pierDress,main.white,R-.15,y+.061,y+.123,a,b);
    }
    for(let j=-2;j<=2;j++) {
      const plaque=bay(22.5+45*i+j*3.53,R-.16);
      inset(plaque,main.cream,main.pink,0,9.961,.011,1.275,1.26,.044);
      if(j%2===0) {
        mesh(plaque,disk,main.grey,0,9.96,.053).scale.set(.53,.53,.024);
        mesh(plaque,disk,main.black,0,9.96,.066).scale.set(.482,.482,.017);
        mesh(plaque,disk,main.pink,0,9.96,.079).scale.set(.432,.432,.014);
      }
      pierDress.add(plaque);
    }
    for(const s of pair) {
      const side=bay(22.5+45*i+s*7.26,R-.151);
      inset(side,main.green,main.grey,0,1.054,.02,1.031,1.04);
      inset(side,main.cream,main.black,0,3.985,.022,1.04,3.57);
      inset(side,main.green,main.pink,0,6.114,.024,1.038,.62,.045);
      inset(side,main.green,main.gold,0,7.99,.024,1.288,2.073);
      mesh(side,disk,main.grey,0,8.205,.068).scale.set(.535,.535,.022);
      mesh(side,disk,main.green,0,8.205,.085).scale.set(.467,.467,.02);
      mesh(side,disk,main.pink,0,8.205,.103).scale.set(.395,.395,.018);
      if(i===5||i===6) {
        mesh(side,disk,main.white,0,5.51,.123).scale.set(.548,.67,.092);
        mesh(side,disk,main.cream,0,5.51,.167).scale.set(.457,.578,.095);
        mesh(side,disk,main.grey,0,5.51,.206).scale.set(.414,.534,.043);
        if(s===1) {
          // Marble portrait medallions flanking the memorials.
          const bust=new THREE.Group();
          bust.position.set(0,5.47,.252);
          bust.rotation.y=i===5?-.44:.61;
          side.add(bust);
          oval(bust,main.white,0,-.213,0,.309,.151,.117);
          oval(bust,main.white,0,-.113,.016,.105,.169,.103);
          oval(bust,main.white,0,.102,.018,.137,.199,.137);
          oval(bust,main.white,0,.078,.152,.025,.062,.032).rotation.x=-.3;
          oval(bust,main.white,0,.008,.137,.043,.011,.021);
          for(const j of pair) {
            oval(bust,main.cream,.052*j,.111,.145,.024,.009,.012);
            oval(bust,main.white,.052*j,.139,.146,.039,.013,.018).rotation.z=-.106*j;
          }
          for(let j=0;j<20;j++) {
            const a=j*PI/10;
            oval(bust,main.white,.128*sin(a),.127+.088*cos(a),.12*cos(a)-.018,.036,.089,.045).rotation.z=.22*sin(4*a);
          }
          for(const d of pair) {
            box(bust,main.cream,.398,.062,.06,d*.071,-.214,.094).rotation.z=.44*d;
          }
        }
      }
      pierDress.add(side);
    }
  }
  L.add(tag(pierDress,'niches'));

  // The paired frontons beside the entrance and main apse are triangular.
  // In the coordinate system of the viewer, left on entering is -X.
  const figures = ['nicholas','coronation','anne','anastasius','rasio','madonna','agnes','assumption'] as const;
  figures.forEach((figure,i)=>{
    const g=bay(22.5+45*i,R-.191);
    const m=shrine;
    const round=[1,2,5,6].includes(i);
    const shaft=round?m.red:m.gold;
    const raphael=figure==='madonna';
    g.name=figure;
    box(g,m.grey,4.31,.246,1.68,0,.123,.735);
    box(g,m.cream,4.13,.118,1.524,0,.305,.703);
    box(g,m.white,4.013,1.746,1.288,0,1.219,.593);
    inset(g,m.green,m.pink,0,1.217,1.228,3.836,1.586,.066);
    for(const s of pair) inset(g,m.white,m.grey,s*1.413,1.212,1.268,.748,1.386,.079);
    if(raphael) {
      box(g,m.dark,2.143,1.43,.05,0,1.23,1.296);
      box(g,m.white,1.994,.778,.751,0,.898,1.36);
      box(g,m.cream,2.09,.098,.8,0,1.305,1.36);
      box(g,m.white,2.052,.124,.753,0,.462,1.36);
      inset(g,m.cream,m.white,0,.898,1.724,1.819,.67,.046);
      lettering(g,'aediculae',['OSSA ET CINERES','RAPHAELIS SANCTII VRBINATIS',
        'ILLE HIC EST RAPHAEL TIMVIT QVO SOSPITE VINCI','RERVM MAGNA PARENS ET MORIENTE MORI'],
        '#58483a','#e4d7bd',.898,1.754,1.709,.56);
      for(let j=-11;j<=11;j++) rod(g,bronze,[j*.094,.386,1.855],[j*.094,1.87,1.855],.011);
      for(const y of [.443,1.613,1.812]) box(g,bronze,2.185,.046,.054,0,y,1.862);
    } else {
      inset(g,m.white,m.red,0,1.215,1.271,1.92,1.342);
      inset(g,m.gold,m.grey,0,1.215,1.309,1.681,1.105,.048);
      mesh(g,disk,m.green,0,1.212,1.353).scale.set(.459,.459,.021);
      mesh(g,disk,m.pink,0,1.212,1.372).scale.set(.412,.412,.016);
    }
    for(const [w,h,y,d,mat] of [
      [4.091,.089,2.109,1.459,m.cream],[4.219,.118,2.207,1.62,m.white],
      [4.281,.073,2.301,1.712,m.green],[4.342,.133,2.402,1.74,m.white],
    ] as const) box(g,mat,w,h,d,0,y,d/2-.078);
    box(g,m.grey,3.832,4.71,.221,0,4.799,.07);
    inset(g,m.cream,shadow,0,4.744,.169,2.521,4.363,.1);
    frame(g,m.black,0,4.744,.193,2.272,4.111,.083,.086);
    frame(g,m.cream,0,4.744,.212,2.423,4.301,.201,.321);
    frame(g,m.gilt,0,4.744,.209,2.337,4.182,.041,.068);
    frame(g,m.cream,0,4.744,.218,2.264,4.108,.088,.164);
    frame(g,m.white,0,4.744,.286,2.389,4.259,.032,.126);
    frame(g,m.gold,0,4.744,.529,2.434,4.308,.061,.031);
    frame(g,m.grey,0,4.744,.529,2.279,4.169,.05,.024);
    // Paired torus and fillet running up each side of the recess.
    for (const s of pair) {
      rod(g,m.white,[s*1.059,2.71,.533],[s*1.059,6.773,.533],.027);
      rod(g,m.cream,[s*1.175,2.71,.541],[s*1.175,6.773,.541],.016);
    }
    for(const s of pair) {
      column(g,s*1.511,2.468,1.131,shaft,true);
      box(g,shaft,.412,4.541,.28,s*1.534,4.803,.282);
    }
    if(figure==='nicholas'||figure==='assumption'||figure==='coronation') {
      icon(g,m,0,4.742,.248,1.683,i+1);
    } else {
      const statue=textures.portraits[figure] ? portraitSculpture(figure,textures.portraits[figure],pbrMat) : sculpture(marble,carved,m.gilt,figure);
      statue.position.set(0,2.802,.846);
      statue.scale.setScalar(raphael?1.852:1.831);
      statue.rotation.y=raphael?-.076:figure==='anne'?.135:0;
      g.add(statue);
      box(g,m.grey,1.595,.178,1.194,0,2.562,.815);
      box(g,m.white,1.472,.158,1.112,0,2.724,.815);
    }
    box(g,m.white,4.064,.213,1.622,0,7.245,.722);
    box(g,m.cream,4.208,.082,1.702,0,7.386,.761);
    box(g,m.green,4.006,.37,1.61,0,7.608,.711);
    box(g,m.white,4.242,.119,1.741,0,7.852,.761);
    for(let j=-10;j<=10;j++) box(g,m.cream,.131,.126,.159,j*.195,7.788,1.604);
    pediment(g,m,8.001,4.158,.818,1.635,round);
    L.add(tag(g,'aediculae'));
  });


  function candelabrum(g:Group, x:number, y:number, z:number, height:number, arms=false) {
    const cand=new THREE.Group();
    g.add(cand);
    cand.position.set(x,y,z);
    cand.scale.setScalar(height);
    const shape=[[.09,0],[.09,.025],[.071,.037],[.061,.081],[.032,.094],[.04,.12],
      [.03,.136],[.017,.245],[.045,.29],[.027,.34],[.017,.362],[.017,.5],[.036,.531],
      [.023,.566],[.056,.595],[.056,.614],[0,.614]];
    mesh(cand,new THREE.LatheGeometry(shape.map(([a,b])=>new THREE.Vector2(a,b)),16),main.gilt,0,0,0);
    rod(cand,main.white,[0,.615,0],[0,1,0],.019);
    if(arms) for(let j=0;j<6;j++) {
      const xx=.153*cos(j*PI/3), zz=.153*sin(j*PI/3);
      rod(cand,main.gilt,[0,.36,0],[xx,.451,zz],.009);
      rod(cand,main.gilt,[xx,.45,zz],[xx,.523,zz],.017);
      rod(cand,main.white,[xx,.52,zz],[xx,.708,zz],.012);
    }
  }

  // The six side chapels are set into the drum. The royal tombs occupy the
  // two curved bays. The four oblique chapels each have three recesses.
  for(const deg of [45,90,135,225,270,315]) {
    const g=bay(deg,21.14);
    const round=deg%90===0, m=main;
    for(const s of pair) {
      column(g,s*1.63,0,-.074,round?m.grey:m.gold);
      pilaster(g,s*4.74,.092,round?m.grey:m.gold);
    }
    box(g,m.cream,8.973,.246,4.76,0,10.82,-1.915);
    for(let i=-3;i<=3;i++) for(let j=0;j<3;j++) {
      box(g,m.gold,1.076,.103,1.062,i*1.213,10.674,-j*1.188-.555);
      box(g,m.cream,.94,.06,.923,i*1.213,10.601,-j*1.188-.555);
    }
    if(round) {
      const wall=band(g,m.gold,4.262,.013,10.735,90,270,-.143);
      wall.scale.z=.86;
      band(g,m.grey,4.198,.016,1.661,90,270,-.143).scale.z=.86;
      band(g,m.cream,4.197,8.936,9.189,90,270,-.143).scale.z=.86;
      const royal=deg===90?bronze:m.cream;
      box(g,m.black,5.639,6.949,.69,0,3.713,-2.337);
      inset(g,bronze,royal,0,4.04,-1.991,5.471,5.484,.229);
      frame(g,m.gilt,0,4.04,-1.971,5.141,5.155,.054,.053);
      if(deg===90) lettering(g,'niches',['VITTORIO EMANUELE II','PADRE DELLA PATRIA'],
        '#ccad77','#423124',4.125,-1.959,4.483,.94);
      else lettering(g,'niches',['UMBERTO I','RE D’ITALIA'],'#54402f','#dac4a1',4.125,-1.959,3.682,1.171);
      box(g,bronze,5.707,.178,.92,0,6.991,-2.322);
      box(g,royal,5.553,.341,1.619,0,.187,-2.002);
      box(g,m.cream,4.586,1.033,1.487,0,.942,-1.91);
      box(g,bronze,4.821,.137,1.578,0,1.518,-1.91);
      mesh(g,disk,m.gilt,0,1.003,-1.145).scale.set(.394,.394,.071);
      for(const s of pair) {
        box(g,bronze,.354,5.91,.735,s*2.636,4.038,-2.012);
        box(g,m.gilt,.054,5.61,.043,s*2.575,4.078,-1.641);
        for(let i=0;i<8;i++) {
          const feather=oval(g,bronze,s*(.314+.13*i),7.315+.059*i,-2.128,.128,.294,.079);
          feather.rotation.z=-s*.939;
        }
      }
      mesh(g,disk,m.gilt,0,7.387,-2.074).scale.set(.306,.379,.073);
      box(g,m.red,.475,.561,.073,0,7.375,-2.014);
      box(g,m.white,.459,.093,.049,0,7.395,-1.956);
      box(g,m.white,.087,.552,.049,0,7.368,-1.956);
      // The lamp is suspended from the coffered soffit, clear of the inscription.
      rod(g,bronze,[0,10.667,-.06],[0,6.389,-.06],.018);
      oval(g,m.gilt,0,6.298,-.06,.231,.113,.231);
      oval(g,m.red,0,6.151,-.06,.093,.135,.093);
    } else {
      const back=deg===225 ? pbrMat('niches',textures.opusTestaceum,{color:0xbba68e,roughness:.89,bumpScale:.053}) : m.gold;
      box(g,back,8.831,10.72,.085,0,5.362,-3.491);
      for(const s of pair) box(g,m.cream,.105,10.689,3.61,s*4.309,5.343,-1.782);
      for(let j=-1;j<=1;j++) {
        const x=j*2.793;
        inset(g,m.cream,sideShade,x,4.327,-3.442,2.42,5.533,.122);
        frame(g,m.black,x,4.327,-3.416,2.236,5.317,.123,.169);
        frame(g,m.gold,x,4.327,-3.411,2.495,5.618,.132,.21);
        if(j!==0) {
          if(deg!==225) icon(g,m,x,4.472,-3.327,1.478,j+3);
          box(g,m.cream,2.056,.117,.354,x,2.504,-3.221);
        }
      }
      box(g,m.grey,8.499,1.549,.183,0,.782,-3.306);
      box(g,m.cream,3.5,1.498,1.146,0,.769,-2.194);
      inset(g,m.gold,m.pink,0,.757,-1.618,3.181,1.158);
      box(g,m.white,3.712,.145,1.315,0,1.589,-2.162);
      if(deg===225) {
        box(g,walnut,.139,3.383,.164,0,4.023,-3.139);
        box(g,walnut,1.893,.146,.153,0,4.913,-3.114);
        oval(g,m.cream,0,4.184,-2.974,.198,.463,.119);
        oval(g,m.cream,0,4.704,-2.951,.102,.142,.118).rotation.z=-.442;
        for(const s of pair) {
          rod(g,m.cream,[s*.107,4.481,-2.961],[s*.748,4.908,-3.002],.055);
          rod(g,m.cream,[s*.091,3.86,-2.95],[s*.044,3.073,-2.981],.063);
        }
        oval(g,m.grey,0,3.972,-2.94,.214,.16,.14).rotation.z=.216;
        for(const s of pair) candelabrum(g,s*3.351,.014,-.919,3.685,true);
      } else if(deg===315) {
        const joseph=sculpture(marble,carved,m.gilt,'joseph');
        joseph.position.set(0,1.658,-2.775);
        joseph.scale.setScalar(1.481);
        g.add(joseph);
      } else icon(g,m,0,4.4,-3.314,1.725,deg===45?1:2);
      for(const s of pair) candelabrum(g,s*1.343,1.665,-2.03,1.119);
      if(deg===135) {
        for(let i=-11;i<=11;i++) rod(g,bronze,[i*.154,0,-.807],[i*.154,1.618,-.807],.018);
        for(const y of [.123,1.385,1.528]) box(g,bronze,3.528,.054,.067,0,y,-.807);
      }
    }
    L.add(tag(g,'niches'));
  }

  // From bottom up: fascias, astragal, porphyry frieze, ovolo, dentils,
  // modillions, corona and cymatium. The same order returns into the sanctuary.
  function entablature(g:Group,radius:number,a:number,b:number,z=0) {
    const m=main;
    const k=z===0?1:.475;
    const moulding=(path:[number,number][])=>turn(g,m.white,radius,a,b,path.map(([r,y])=>[r*k,y]),z);
    moulding([[.008,10.699],[.702,10.699],[.702,10.858],[.754,10.876],
      [.754,11.021],[.817,11.045],[.817,11.256],[.89,11.279],[.91,11.329],
      [.917,11.386],[.925,11.419],[.958,11.445],[.958,11.495],[.749,11.495]]);
    band(g,m.red,radius-.782*k,11.489,12.063,a,b,z);
    moulding([[.756,12.048],[.832,12.048],[.921,12.071],[.944,12.133],
      [.971,12.162],[.997,12.198],[1.022,12.218],[1.022,12.347],[1.14,12.347],
      [1.14,12.402],[1.094,12.424],[1.094,12.539],[1.459,12.539],[1.459,12.626],
      [1.491,12.65],[1.498,12.695],[1.547,12.742],[1.547,H],[0,H]]);
    const n=Math.round((b-a)*rad*(radius-1.11)/.429);
    for(let j=0;j<n;j++) {
      const angle=(a+(j+.5)*(b-a)/n)*rad;
      box(g,m.cream,.215,.157,.306*k,(radius-1.232*k)*sin(angle),12.463,(radius-1.232*k)*cos(angle)+z).rotation.y=angle;
      for(const side of pair) {
        const theta=angle+side*rad*(b-a)/n/4;
        box(g,m.white,.132,.126,.115*k,(radius-1.065*k)*sin(theta),12.287,(radius-1.065*k)*cos(theta)+z).rotation.y=theta;
      }
    }
  }
  const mainOrder=new THREE.Group();
  entablature(mainOrder,R,9.76,168.12);
  entablature(mainOrder,R,191.88,350.24);
  L.add(tag(mainOrder,'niches'));

  // The spandrels seal the rectangular recesses in the masonry of the attic.
  function axialArch(g:Group,r:number,distance:number) {
    const w=r+.948, top=20.697-H;
    const sh=new THREE.Shape();
    sh.moveTo(-w,0);
    sh.lineTo(-r,0);
    sh.absarc(0,0,r,PI,0,true);
    sh.lineTo(w,0);
    sh.lineTo(w,top);
    sh.lineTo(-w,top);
    sh.closePath();
    extrude(g,main.pink,sh,.873,0,H,-distance-.873);
    arch(g,main.cream,r,.684,.187,H,-distance-.123);
    for(const [offset,width,d,mat] of [
      [0,.119,.23,main.white],[.119,.094,.188,main.grey],[.213,.103,.155,main.white],
      [.316,.067,.185,main.cream],[.383,.09,.241,main.white],[.473,.138,.152,main.gold],
      [.611,.061,.16,main.green],[.672,.116,.113,main.cream],
    ] as const) arch(g,mat,r+offset,width,d,H,-distance-.019);
    for(const s of pair) {
      inset(g,main.green,main.grey,s*(r+.535),15.757,-distance+.003,.683,5.796,.067);
      inset(g,main.black,main.pink,s*(r+.547),19.449,-distance+.003,.724,.931,.065);
      inset(g,main.green,main.grey,s*(r/2+.116),19.449,-distance+.003,r-.197,.967,.085);
      box(g,main.white,1.577,.232,1.801,s*(r+.443),12.686,-distance+.04);
      box(g,main.red,1.244,.557,1.49,s*(r+.443),11.768,-distance-.016);
      box(g,main.white,1.49,.227,1.597,s*(r+.443),10.809,-distance+.038);
      box(g,main.cream,1.32,.481,1.459,s*(r+.443),11.156,-distance+.044);
      box(g,main.cream,1.498,.454,1.518,s*(r+.443),12.298,-distance+.041);
    }
  }
  const entrance=bay(0,0);
  axialArch(entrance,3.55,21.1);
  arch(entrance,main.cream,3.55,.148,6.75,H,-27.85);
  for(let i=0;i<5;i++) arch(entrance,main.grey,3.513,.037,.164,H,-27.641+i*1.552);
  const lunette=new THREE.Shape();
  lunette.absarc(0,0,3.561,0,PI,false);
  lunette.closePath();
  extrude(entrance,main.cream,lunette,.118,0,H,-27.749);
  for(const s of pair) {
    pilaster(entrance,s*4.028,-20.908,main.grey);
    box(entrance,main.pink,.118,12.783,6.472,s*3.583,6.391,-24.568);
    box(entrance,main.grey,.316,1.401,6.526,s*3.472,.704,-24.537);
    box(entrance,main.white,.272,.354,6.552,s*3.45,12.617,-24.55);
    box(entrance,main.red,.161,.557,6.456,s*3.477,11.773,-24.58);
    for(let k=0;k<3;k++) {
      const wall=new THREE.Group();
      wall.rotation.y=-s*PI/2;
      wall.position.set(3.518*s,0,-22.482-k*2.087);
      inset(wall,main.green,main.grey,0,6.037,0,1.876,8.849,.076);
      inset(wall,main.cream,main.pink,0,6.037,.038,1.682,8.661,.055);
      entrance.add(wall);
    }
  }
  L.add(tag(entrance,'niches'));


  const apse=bay(180,0);
  const conchZ=-21.64, conchR=4.25;
  axialArch(apse,conchR,20.9);
  for(const s of pair) column(apse,s*4.682,0,-20.71,main.grey);
  band(apse,main.pink,4.418,0,10.785,90,270,conchZ);
  band(apse,main.cream,4.359,0,1.928,90,270,conchZ);
  for(const y of [2.043,9.331]) band(apse,main.green,4.345,y-.073,y+.073,90,270,conchZ);
  for(let i=-2;i<=2;i++) {
    const panel=bay(180+i*34,4.194);
    panel.position.z+=conchZ;
    inset(panel,main.green,main.cream,0,5.675,.019,2.411,7.144,.079);
    inset(panel,main.grey,main.pink,0,5.675,.061,2.184,6.892,.097);
    if(i===0) {
      inset(panel,main.black,main.gold,0,6.452,.109,1.669,2.128,.104);
      icon(panel,main,0,6.452,.172,1.162);
    }
    apse.add(panel);
  }
  entablature(apse,4.428,90,270,conchZ);
  // A spherical quadrant, concave toward the crossing. Three courses of
  // gilt octagons with alternating blue grounds and cross-shaped interstices.
  mesh(apse,new THREE.SphereGeometry(conchR,64,28,PI,PI,0,PI/2),yellow,0,H,conchZ);
  arch(apse,main.cream,conchR,.158,.759,H,conchZ-.006);
  const octagon=new THREE.CylinderGeometry(1,1,1,8,1,false,PI/8).rotateX(PI/2);
  const origin=new THREE.Vector3(0,H,conchZ);
  for(const [j,n,elevation,size] of [[0,7,13,.756],[1,6,36,.689],[2,4,58,.551],[3,2,76,.408]]) {
    for(let i=0;i<2*n-1;i++) {
      const t=(i+1)*PI/(2*n), p=elevation*rad;
      const relief=new THREE.Group();
      relief.position.set(conchR*cos(p)*cos(t),H+conchR*sin(p),conchZ-conchR*cos(p)*sin(t));
      relief.lookAt(origin);
      relief.scale.setScalar(size);
      apse.add(relief);
      if(i%2===0) {
        mesh(relief,octagon,main.black,0,0,.083).scale.set(.998,.998,.039);
        mesh(relief,octagon,main.gilt,0,0,.108).scale.set(.94,.94,.037);
        mesh(relief,octagon,(i/2+j)%2?lapis:bronze,0,0,.135).scale.set(.79,.79,.035);
        for(let k=0;k<8;k++) {
          const a=k*PI/4;
          oval(relief,main.gilt,.359*sin(a),.359*cos(a),.169,.093,.239,.062).rotation.z=-a;
        }
        oval(relief,main.cream,0,0,.171,.139,.139,.084);
      } else {
        for(const m of [main.black,main.gilt]) {
          const t=m===main.black?.214:.141;
          const d=m===main.black?.075:.112;
          box(relief,m,.571,t,.037,0,0,d);
          box(relief,m,t,1.083,.037,0,0,d+.004);
        }
      }
    }
  }

  // Tiered walnut choir with individual recessed panels and carved finials.
  for(let i=-7;i<=7;i++) {
    const stall=bay(180+i*10.36,3.686);
    stall.position.z+=conchZ;
    box(stall,walnut,.707,3.394,.25,0,1.711,.012);
    inset(stall,bronze,walnut,0,2.254,.149,.554,1.739,.066);
    box(stall,walnut,.676,.113,.681,0,.813,.282);
    box(stall,walnut,.667,.816,.489,0,.41,.327);
    for(const s of pair) {
      box(stall,walnut,.063,3.319,.246,s*.305,1.765,.193);
      box(stall,walnut,.059,.513,.643,s*.293,1.051,.473);
      oval(stall,bronze,s*.301,3.46,.21,.062,.141,.064);
    }
    box(stall,walnut,.727,.11,.343,0,3.319,.081);
    oval(stall,walnut,0,3.402,.107,.223,.181,.094);
    oval(stall,main.gilt,0,3.522,.154,.034,.067,.042);
    apse.add(stall);
  }
  box(apse,main.cream,8.339,.159,4.882,0,.079,-20.237);
  box(apse,main.white,8.047,.139,4.507,0,.224,-20.372);
  box(apse,main.grey,7.697,.147,4.109,0,.362,-20.475);
  box(apse,main.cream,4.119,1.289,1.247,0,1.082,-21.491);
  inset(apse,main.red,main.grey,0,1.095,-20.871,3.816,.939);
  box(apse,main.white,4.422,.144,1.413,0,1.767,-21.496);
  for(const s of pair) for(let j=0;j<3;j++) candelabrum(apse,s*(.725+j*.554),1.839,-21.44,2.374-j*.13);
  rod(apse,main.gilt,[0,1.839,-21.417],[0,4.647,-21.417],.047);
  rod(apse,main.gilt,[-.371,4.104,-21.417],[.371,4.104,-21.417],.047);
  box(apse,bronze,2.887,1.087,1.098,0,.975,-18.919);
  box(apse,main.gilt,3.143,.136,1.245,0,1.543,-18.919);
  frame(apse,main.gilt,0,.976,-18.368,2.799,.987,.043,.041);
  for(let j=-9;j<=9;j++) {
    const x=j*.138, y=.91+.047*sin(j*2.9);
    oval(apse,main.gilt,x,y,-18.353,.081,.278,.043).rotation.z=.23*cos(j*2.3);
    oval(apse,main.gilt,x,y+.297,-18.33,.047,.061,.041);
    for (const s of pair) {
      rod(apse,main.gilt,[x,y+.067,-18.318],[x+s*.094,y+.279,-18.304],.014);
      rod(apse,bronze,[x,y-.171,-18.315],[x+s*.043,y+.014,-18.308],.011);
    }
  }
  L.add(tag(apse,'niches'));

  // The six open attic recesses have actual reveals in the upper drum.
  // Eight blind bays above the piers maintain the original visual rhythm.
  const fascia=new THREE.Group();
  turn(fascia,attic.white,R,0,360,[[0,20.402],[.164,20.402],[.184,20.507],[.252,20.532],
    [.252,20.588],[.295,20.611],[.31,20.734],[.387,20.774],[.406,20.864],
    [.525,20.902],[.525,21.044],[.667,21.058],[.684,21.158],[.709,21.235],
    [.918,21.242],[.918,21.344],[.987,21.403],[.988,21.562],[1.046,21.65],[0,21.65]]);
  band(fascia,attic.green,R-.336,20.61,20.739,0,360);
  band(fascia,attic.cream,R-.526,20.922,21.026,0,360);
  for(let i=0;i<478;i++) {
    const a=2*PI*i/478;
    box(fascia,attic.cream,.143,.138,.166,(R-.772)*sin(a),21.179,(R-.772)*cos(a)).rotation.y=a;
  }
  const spans=[[11.18,166.21],[193.79,348.82]];
  for(const [a,b] of spans) {
    band(fascia,attic.pink,R-.079,H,13.576,a,b);
    band(fascia,attic.green,R-.128,13.336,13.496,a,b);
    band(fascia,attic.cream,R-.118,19.721,20.509,a,b);
    band(fascia,attic.green,R-.143,20.139,20.235,a,b);
    let cursor=a;
    for(let angle=Math.ceil(a/45)*45;angle<b;angle+=45) {
      band(fascia,attic.pink,R-.082,13.522,19.745,cursor,angle-3.03);
      cursor=angle+3.03;
    }
    band(fascia,attic.pink,R-.082,13.522,19.745,cursor,b);
  }
  L.add(tag(fascia,'attic'));
  L.add(hadrianic,baroque);
  for(let i=1;i<16;i++) {
    if(i===8) continue;
    const theta=i*22.5;
    const open=i%2===0;
    for(const ancient of [true,false]) {
      const g=bay(theta,R-.182);
      const m=attic;
      const y=ancient?16.782:16.521, h=ancient?3.783:4.202;
      const back=open?-1.309:-.039;
      const depth=-back+.278;
      frame(g,m.cream,0,y,back,2.567,h+.393,.217,depth);
      if(open) {
        box(g,m.dark,2.208,h+.046,.067,0,y,back+.013);
      } else {
        // Deeply shadowed upper return characteristic of the blind panel.
        box(g,recess,2.208,h+.046,.067,0,y,back+.013);
        box(g,alabaster,2.146,h*.704,.043,0,y-h*.148,back+.061);
        box(g,m.black,2.128,.162,.083,0,y+h*.454,back+.089);
        box(g,m.grey,2.128,.043,.081,0,y+h*.203,back+.079);
      }
      // The slab above and below each opening masks the full-height structural recess.
      if(open) {
        const bottom=y-h/2, top=y+h/2;
        box(g,m.pink,2.418,bottom-H,.491,0,(bottom+H)/2,-.235);
        box(g,m.pink,2.418,20.444-top,.491,0,(20.444+top)/2,-.235);
      }
      frame(g,m.white,0,y,.047,2.897,h+.771,.184,.302);
      frame(g,m.grey,0,y,.132,2.666,h+.549,.083,.249);
      frame(g,m.white,0,y,.105,2.457,h+.335,.074,.221);
      box(g,m.white,3.107,.12,.438,0,y-h/2-.397,.228);
      if(!ancient) {
        pediment(g,m,y+h/2+.496,3.184,.582,.362,false);
        inset(g,m.green,m.grey,0,19.846,.045,3.436,.473,.064);
      } else {
        box(g,m.cream,3.277,.174,.519,0,y+h/2+.434,.221);
        inset(g,m.red,m.grey,0,19.738,.034,3.298,.854,.083);
        inset(g,m.green,m.cream,0,13.653,.049,3.672,1.06,.049);
        for(const s of pair) {
          box(g,m.red,.341,5.212,.281,s*1.637,16.824,.14);
          box(g,m.white,.459,.171,.35,s*1.637,14.243,.146);
          box(g,m.cream,.494,.234,.389,s*1.637,19.318,.153);
          box(g,m.white,.566,.117,.415,s*1.637,19.489,.174);
        }
        for(let j=-3;j<=3;j++) box(g,m.gold,.039,h,.041,j*.272,y,.072);
        for(let j=-6;j<=6;j++) box(g,m.gold,2.115,.037,.041,0,y+j*.286,.075);
        for(let j=-2;j<=2;j++) {
          mesh(g,disk,m.red,j*.532,19.735,.081).scale.set(.209,.209,.017);
          mesh(g,disk,m.white,j*.532,19.735,.094).scale.set(.131,.131,.02);
        }
      }
      // Terenzio's partial restitution occupies the south-west stretch, to
      // the viewer's right of the high altar, including two latticed windows.
      const restored=i===5||i===6;
      if(ancient) hadrianic.add(g);
      if(ancient && restored) baroque.add(g.clone());
      else if(!ancient && !restored) baroque.add(g);
    }

    if(i===7 || i===15) continue;
    const mid=theta+11.25;
    const panel=bay(mid,R-.344);
    // Broad framed panels of the Posi attic, including the upper horizontal field.
    inset(panel,attic.green,attic.cream,0,16.846,0,4.714,5.425,.143);
    frame(panel,attic.white,0,16.846,.026,4.473,5.198,.138,.132);
    frame(panel,attic.black,0,16.846,.049,4.194,4.919,.118,.074);
    frame(panel,attic.cream,0,16.846,.082,3.984,4.716,.078,.099);
    inset(panel,attic.green,attic.pink,0,16.846,.084,3.847,4.577,.074);
    inset(panel,attic.green,attic.grey,0,19.863,.018,4.691,.461,.057);
    const original=bay(mid,R-.339);
    inset(original,attic.green,attic.grey,0,13.671,.003,4.841,1.051,.047);
    for(const side of pair) {
      box(original,attic.red,.37,4.896,.217,side*1.034,16.767,.117);
      box(original,attic.white,.516,.189,.33,side*1.034,14.326,.124);
      box(original,attic.cream,.511,.241,.296,side*1.034,19.299,.133);
      box(original,attic.white,.582,.137,.332,side*1.034,19.452,.158);
    }
    for(let k=-1;k<=1;k++) {
      const x=k*1.797;
      inset(original,attic.white,attic.green,x,16.819,.012,1.394,4.684,.066);
      inset(original,attic.gold,attic.pink,x,16.819,.051,1.184,4.489,.058);
      inset(original,attic.green,attic.grey,x,16.83,.091,.921,2.488,.069);
      for(const y of [15.091,18.555,19.856]) {
        mesh(original,disk,attic.red,x,y,.113).scale.set(.378,.378,.037);
        mesh(original,disk,attic.pink,x,y,.151).scale.set(.283,.283,.046);
      }
    }
    hadrianic.add(original);
    baroque.add(i===5?original.clone():panel);
  }
  tag(hadrianic,'attic');
  tag(baroque,'attic');
}

