import * as T from 'three';
import { wood, hoops, rng, RINGS } from './joinery.js';

const es=new URLSearchParams(location.search).get('lang')==='es';
document.documentElement.lang=es?'es':'en';
const $=q=>document.querySelector(q), main=$('main'), slider=$('input');
$('#below').textContent=es?'Vista inferior':'Below';
$('#section').textContent=es?'Sección':'Section';
$('label span').textContent=es?'Separar':'Explode';
$('small').textContent=es?'Longfu · Estudio de 11 bandas a partir de 6 niveles · Sin carta celeste':'Longfu · 11 bands inspired by 6 tiers · Star chart omitted';

const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.05,30);
const gl=new T.WebGLRenderer({antialias:true,alpha:true});
gl.setPixelRatio(Math.min(1.7,devicePixelRatio));
main.append(gl.domElement);
const sun=new T.DirectionalLight('#fff0ce',2.45);
sun.position.set(1,-1.2,-2.9);
const lamp=new T.PointLight('#ffdeb6',4.5,4.7);
lamp.position.set(.2,.14,.08);
scene.add(sun,lamp,new T.AmbientLight('#e7e8fd',.93));
const groups=RINGS.map(()=>new T.Group());
scene.add(...groups);
const rand=rng(1452), tau=Math.PI*2;
const palette=['#ac3421','#185272','#17766b','#e8b363','#75271b','#f4e3b6','#153748','#54231b','#732815','#ca8140'];
const paint=palette.map(color=>new T.Color(color));
const woodFinish=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.6,metalness:.1});
// Flowith's joinery tags the vertices of each board with a band, seed, pigment and occlusion.
for(const geo of [wood(rand,.6),hoops(rand)]){
  const tags=geo.attributes.aD, c=new T.Color(), colors=new Float32Array(tags.count*3);
  for(let i=0;i<tags.count;i++){
    c.copy(paint[tags.getZ(i)] ?? paint[3]).multiplyScalar(tags.getW(i)*(.83+tags.getY(i)*.27)).toArray(colors,i*3);
  }
  geo.setAttribute('color',new T.BufferAttribute(colors,3));
  const indices=groups.map(()=>[]);
  for(let k=0;k<geo.index.count;k+=3){
    const a=geo.index.getX(k);
    indices[tags.getX(a)].push(a,geo.index.getX(k+1),geo.index.getX(k+2));
  }
  indices.forEach((list,i)=>{
    if(!list.length)return;
    const g=new T.BufferGeometry();
    for(const attr of ['position','normal','color'])g.setAttribute(attr,geo.attributes[attr]);
    g.setIndex(list);
    groups[i].add(new T.Mesh(g,woodFinish));
  });
}
// Simplified balconies with tapered corbels and projecting eaves. Dimensions are interpretive.
const cube=new T.BoxGeometry(), pivot=new T.Object3D();
const batched=groups.map(()=>[]);
function beam(group,a,r,z,depth,width,height,pig,tilt=0,offset=0){
  pivot.position.set(Math.cos(a)*r-Math.sin(a)*offset,Math.sin(a)*r+Math.cos(a)*offset,z);
  pivot.rotation.set(0,tilt,a,'ZYX');
  pivot.scale.set(depth,width,height);
  pivot.updateMatrix();
  batched[group].push([pivot.matrix.clone(),paint[pig].clone().multiplyScalar(.84+.23*rand())]);
}
function molding(k,r,z,t,pig){
  const mesh=new T.Mesh(new T.TorusGeometry(r,t,8,192),new T.MeshStandardMaterial({color:palette[pig],roughness:.44,metalness:.23}));
  mesh.position.z=z;groups[k].add(mesh);
}
function band(k,r0,r1,z0,z1,pig,n=128){
  const geo=new T.CylinderGeometry(r1,r0,z1-z0,n,1,true);
  geo.rotateX(Math.PI/2);
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({side:T.DoubleSide,color:palette[pig],roughness:.67}));
  mesh.position.z=(z0+z1)/2;
  groups[k].add(mesh);
}
for(const [k,r,inner,z,h,n] of [[0,1.872,1.618,0,.209,72],[3,1.55,1.35,.8,.24,64],[6,1.19,1.015,1.516,.15,48],[8,1.032,.764,1.825,.105,48]]){
  band(k,r,inner,z,z+h,1);
  for(let i=0;i<n;i++){
    const a=tau*i/n, pitch=tau*r/n;
    for(let j=0;j<4;j++){
      const v=(j+.5)/4, d=.025+(r-inner)/4;
      beam(k,a,r-v*(r-inner)-.013,z+h*v-.009,d,pitch*(j%2?.46:.74),h*.26,j===1?2:3);
      beam(k,a,r-v*(r-inner)-.018,z+h*v-.022,d*.84,pitch*.20,h*.23,4);
    }
  }
  molding(k,r,z,.022,3);molding(k,inner,z+h,.015,3);
}
for(const [k,r,z,h,n] of [[1,1.592,.209,.13,72],[2,1.53,.34,.47,32],[4,1.36,1.042,.372,24],[7,1.02,1.658,.174,32],[9,.738,1.922,.278,16]]){
  const inset=Math.min(.18,h*.48), top=z+h;
  band(k,r+inset,k===9?.626:r+inset,z,top, k===1?4:6,k===9?8:96);
  for(let i=0;i<n;i++){
    const a=tau*i/n, w=2*r*Math.tan(Math.PI/n);
    beam(k,a,r+.015,z+h*.47,.055,.039,h*.94,0);
    for(const t of [.09,.61,.8])beam(k,a,r+.01,z+t*h,.075,.061,.022,3);
    for(let j=0;j<3;j++){
      beam(k,a,r-.013-j*.015,top-h*(.33-j*.1),.101,w*(.43+.2*j),h*.075,j===1?0:3);
    }
    beam(k,a,r-.025,top-.021,.19,w*.99,.03,2);
    for(let j=-2;j<=2;j++){
      beam(k,a,r-.052,top-.035+.009*Math.abs(j),.13,w*.08,.018,j===0?3:1,-.12,j*w*.178);
    }
    beam(k,a,r,z+.038,.068,w,.024,3,0,w*.5);
    for(let j=1;j<=3;j++)beam(k,a,r+.014,z+.017,.028,.018,.062,0,0,w*j/4);
  }
  molding(k,r-.019,top,.021,3);molding(k,r,z,.013,3);
}
band(10,.62,.532,2.19,2.33,1);
const centre=new T.Mesh(new T.CircleGeometry(.54,96),new T.MeshStandardMaterial({side:T.DoubleSide,color:'#123758'}));
centre.position.z=2.33;groups[10].add(centre);
for(const [r,t,z] of [[.622,.02,2.21],[.531,.014,2.322],[.49,.005,2.321]])molding(10,r,z,t,3);
batched.forEach((parts,i)=>{
  if(!parts.length)return;
  const inst=new T.InstancedMesh(cube,new T.MeshStandardMaterial({roughness:.52,metalness:.1}),parts.length);
  parts.forEach(([m,c],n)=>{inst.setMatrixAt(n,m);inst.setColorAt(n,c)});
  groups[i].add(inst);
});

let yaw=.2, tilt=0,zoom=1,cut=false;
const cutPlane=new T.Plane(new T.Vector3(-1,0,0),0);
function draw(){
  const explode=slider.valueAsNumber/100;
  groups.forEach((g,i)=>g.position.z=i*.16*explode);
  const centreZ=1.05+explode*.8;
  const distance=(cut?6.55:6.16)/Math.min(1,camera.aspect)/zoom;
  camera.position.set(distance*Math.sin(tilt)*Math.cos(yaw),distance*Math.sin(tilt)*Math.sin(yaw),centreZ-distance*Math.cos(tilt));
  camera.up.set(-Math.cos(tilt)*Math.cos(yaw),-Math.cos(tilt)*Math.sin(yaw),-Math.sin(tilt));
  if(cut)camera.up.negate();
  camera.lookAt(0,0,centreZ);
  gl.render(scene,camera);
}
new ResizeObserver(()=>{
  const w=main.clientWidth,h=main.clientHeight;if(!w||!h)return;
  gl.setSize(w,h,false);camera.aspect=w/h;camera.far=48/Math.min(1,camera.aspect);camera.updateProjectionMatrix();draw();
}).observe(main);
function reset(section){
  cut=section;tilt=cut?1.38:0;yaw=cut ? .16 : .2;zoom=1;
  gl.clippingPlanes=cut?[cutPlane]:[];
  $('#below').setAttribute('aria-pressed',String(!cut));
  $('#section').setAttribute('aria-pressed',String(cut));
  draw();
}
$('#below').onclick=()=>reset(false);
$('#section').onclick=()=>reset(true);
slider.oninput=()=>{if(!cut&&tilt<.5&&slider.valueAsNumber>0)tilt=.86;draw()};
main.onwheel=e=>{e.preventDefault();zoom=T.MathUtils.clamp(zoom*Math.exp(-e.deltaY*.0012),.72,3.8);draw()};
const pts=new Map();
const span=()=>{const [a,b]=pts.values();return a&&b?Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)):0};
main.onpointerdown=e=>{main.setPointerCapture(e.pointerId);pts.set(e.pointerId,e)};
main.onpointermove=e=>{
  const last=pts.get(e.pointerId);if(!last)return;
  const d=span();pts.set(e.pointerId,e);
  if(d)zoom=T.MathUtils.clamp(zoom*span()/d,.72,3.8);
  else {yaw-=(e.clientX-last.clientX)*.008;tilt=T.MathUtils.clamp(tilt+(e.clientY-last.clientY)*.008,-1.58,1.58)}
  draw();
};
main.onlostpointercapture=e=>pts.delete(e.pointerId);
