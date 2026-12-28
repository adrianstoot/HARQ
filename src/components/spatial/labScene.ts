import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { disposeObject } from '@/utils/disposeScene';

export const initial = {
  bearing: 22, pitch: 13, zoom: 100, section: 100, explode: 0, xray: 0,
  azimuth: 122, sun: 40, fill: 62, shade: 68, roughness: 0, speed: 0,
};
export type Controls = typeof initial;
export function preset(id:string) {
  return {...initial,pitch:id==='nara'?10:id==='taipei'?8:id==='tiantan'?16:28,bearing:id==='jeronimos'?-16:id==='comercio'?9:22,zoom:id==='prambanan'?86:id==='taipei'?91:100};
}
const rad = Math.PI/180;
type Layer={object:THREE.Object3D; meshes:{node:THREE.Mesh;low:number;high:number}[];top:THREE.Plane;bottom:THREE.Plane};

/** Four true horizontal cuts. Vertices aren't stretched, and cloned layers share all buffers. */
export function labScene(host:HTMLDivElement, id:string, light:boolean, reduced:boolean, ready:(state:'ready'|'error')=>void) {
  const renderer = new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.8));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.localClippingEnabled=true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.19;
  host.appendChild(renderer.domElement);
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(34,1,.04,100);
  const sky=new THREE.HemisphereLight(0xfffaf4,0xb6b8bf,1.8);
  const sun=new THREE.DirectionalLight(0xffefd7,3.8);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1536,1536);
  Object.assign(sun.shadow.camera,{left:-5,right:5,bottom:-5,top:5,near:.2,far:26});
  sun.shadow.normalBias=.008;sun.shadow.bias=-.00022;
  const rim=new THREE.DirectionalLight(0xd0e6ff,1.35);
  rim.position.set(-5,5,-4);
  scene.add(sky,sun,sun.target,rim);
  const floor=new THREE.Mesh(new THREE.CircleGeometry(5.5,96),new THREE.ShadowMaterial({opacity:.4}));
  floor.rotation.x=-Math.PI/2;floor.position.y=-.018;floor.receiveShadow=true;
  scene.add(floor);
  const turntable=new THREE.Group();
  scene.add(turntable);
  const grid=new THREE.Group();
  scene.add(grid);
  const pen=new THREE.LineBasicMaterial({color:light?0x44566b:0xd9cbb1,transparent:true,opacity:.37});
  for(const radius of [3.16,3.32,3.7]){
    const points=Array.from({length:192},(_,i)=>new THREE.Vector3(Math.cos(i*Math.PI/96)*radius,0,Math.sin(i*Math.PI/96)*radius));
    grid.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(points),pen));
  }
  const lines:number[]=[];
  for(let i=0;i<180;i++){
    const a=2*i*rad;
    for(const r of [3.36,i%15===0?3.68:i%5===0?3.58:3.47])lines.push(r*Math.sin(a),0,r*Math.cos(a));
  }
  grid.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(lines,3)),pen));

  const loader=new GLTFLoader();
  const draco=new DRACOLoader().setDecoderPath('./assets/v5/draco/');
  loader.setDRACOLoader(draco);
  const layers:Layer[]=[];
  const materials=new Map<THREE.MeshStandardMaterial,{opacity:number;transparent:boolean;rough:number;depth:boolean}>();
  let height=0,width=0,request=0,dead=false,dirty=true,last=0,animating=false;
  let goal=preset(id);
  const current={...goal};
  const fields=Object.keys(goal) as (keyof Controls)[];
  const draw=()=>{
    if(!dead&&!request&&!document.hidden)request=requestAnimationFrame(render);
  };
  function render(now:number){
    request=0;
    if(dead||document.hidden||!layers.length)return;
    // On software rendering, converge to the input instead of queueing frames.
    const slow=animating&&now-last>90;
    const dt=Math.min(.08,(now-last)*.001);last=now;
    let moving=false;
    for(const k of fields){
      const diff=goal[k]-current[k];
      const change=!!diff;
      if(change&&!['bearing','pitch','zoom','fill','roughness'].includes(k))dirty=true;
      if(reduced||slow||Math.abs(diff)<.075)current[k]=goal[k];
      else{current[k]+=diff*(1-Math.exp(-dt*17));moving=true}
    }
    const c=current;
    if(c.speed>0){turntable.rotation.y+=dt*rad*c.speed;dirty=true}
    const gap=c.explode*.006;
    const targetY=(height+gap*3)/2;
    const elev=c.pitch*rad,bearing=c.bearing*rad;
    const fit=Math.max(2.4,height*.5+gap*1.8,width*.53/Math.min(1,camera.aspect));
    const dist=fit/Math.tan(camera.fov*rad/2)*1.13*100/c.zoom;
    camera.position.set(dist*Math.cos(elev)*Math.sin(bearing),targetY+dist*Math.sin(elev),dist*Math.cos(elev)*Math.cos(bearing));
    camera.lookAt(0,targetY,0);
    const az=c.azimuth*rad,alt=c.sun*rad;
    sun.position.set(10*Math.cos(alt)*Math.sin(az),10*Math.sin(alt)+targetY,10*Math.cos(alt)*Math.cos(az));
    sun.target.position.y=targetY;
    sky.intensity=c.fill*.034;
    floor.material.opacity=c.shade*.007;
    sun.shadow.intensity=c.shade*.01;
    layers.forEach(({object,top,bottom,meshes},i)=>{
      const split=gap>.0001;
      object.visible=(i===0||split)&&i*25<c.section;
      object.position.y=i*gap;
      const limit=Math.min(split?(i+1)/4:1,c.section/100);
      // Reject whole meshes before submitting a section pass to the GPU.
      if(object.visible)for(const {node,low,high} of meshes){
        node.visible=high>=height*i/4-.001&&low<=height*limit+.001;
      }
      top.constant=height*limit+object.position.y+(limit===1?.01:0);
      bottom.constant=-height*i/4-object.position.y+(i===0?.01:0);
    });
    materials.forEach((base,m)=>{
      const alpha=base.transparent||c.xray>.01;
      if(m.transparent!==alpha){m.transparent=alpha;m.needsUpdate=true}
      m.opacity=base.opacity*(1-c.xray*.0088);
      m.depthWrite=c.xray>.01?false:base.depth;
      m.roughness=THREE.MathUtils.clamp(base.rough+c.roughness/100,.02,1);
    });
    if(dirty){renderer.shadowMap.needsUpdate=true;dirty=false}
    renderer.render(scene,camera);
    animating=moving||c.speed>0;
    if(animating)draw();
  }
  const resize=new ResizeObserver(()=>{
    const w=host.clientWidth,h=host.clientHeight;
    if(w&&h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();draw()}
  });
  resize.observe(host);
  document.addEventListener('visibilitychange',draw);
  // Avoid starting the decoder twice during StrictMode's mount check.
  queueMicrotask(async()=>{
    if(dead)return;
    try{
      const {scene:source}=await loader.loadAsync('./assets/v6/'+id+'/model.glb');
      if(dead){disposeObject(source);return}
      const outside:THREE.Mesh[]=[];
      // Keep the named timber hall and the three complete terraces. Adjacent walls,
      // altars and service buildings belong to the full visit.
      const site=id==='tiantan'?source.getObjectByName('Tiantan'):undefined;
      if(site?.children.some(group=>group.name.startsWith('祈年殿'))){
        for(const group of [...site.children]){
          if(group.name.startsWith('祈年殿')||/^祈谷坛.*[上中下]成/.test(group.name))continue;
          group.visible=false;
          scene.add(group);
        }
      }
      source.updateMatrixWorld(true);
      source.traverse(node=>{
        if(!(node instanceof THREE.Mesh))return;
        if(id==='nara'&&node.material.name?.includes('砂利'))outside.push(node);
        // Tiantan's 1.7 km site surrounds the Hall of Prayer at the local origin.
        // Include its full circular podium; leave the landscape to the full visit.
        if(id==='tiantan'){
          node.geometry.computeBoundingBox();
          const local=node.geometry.boundingBox!;
          const nearHall=(box:THREE.Box3)=>Math.max(-box.min.x,box.max.x,-box.min.z,box.max.z)<=57;
          if(node instanceof THREE.InstancedMesh){
            // A batch can share one material between the central hall and distant walls.
            const matrix=new THREE.Matrix4(),color=new THREE.Color();
            let kept=0;
            for(let j=0;j<node.count;j++){
              node.getMatrixAt(j,matrix);
              if(!nearHall(local.clone().applyMatrix4(matrix).applyMatrix4(node.matrixWorld)))continue;
              if(kept!==j){
                node.setMatrixAt(kept,matrix);
                if(node.instanceColor){node.getColorAt(j,color);node.setColorAt(kept,color)}
              }
              ++kept;
            }
            node.count=kept;
            if(kept){node.computeBoundingBox();node.computeBoundingSphere()}
            else outside.push(node);
          }else if(!nearHall(local.clone().applyMatrix4(node.matrixWorld)))outside.push(node);
        }
        node.castShadow=node.receiveShadow=true;
      });
      // Keep the surroundings available in the visit. The lab frames the gate alone.
      outside.forEach(n=>{n.removeFromParent();n.visible=false;scene.add(n)});
      const bounds=new THREE.Box3().setFromObject(source,true);
      const size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
      const scale=4.8/Math.max(size.x,size.y,size.z);
      if(!Number.isFinite(scale)||scale<=0){disposeObject(source);throw Error('Empty model')}
      height=size.y*scale;width=Math.max(size.x,size.z)*scale;
      const normalized=new THREE.Group();
      normalized.add(source);
      normalized.scale.setScalar(scale);
      normalized.position.set(-center.x,-bounds.min.y,-center.z).multiplyScalar(scale);
      for(let i=0;i<4;i++){
        const top=new THREE.Plane(new THREE.Vector3(0,-1,0)),bottom=new THREE.Plane(new THREE.Vector3(0,1,0));
        const object=new THREE.Group();
        object.add(i?normalized.clone():normalized);
        const clones=new Map<THREE.MeshStandardMaterial,THREE.MeshStandardMaterial>();
        function slab(m:THREE.MeshStandardMaterial){
          const cached=clones.get(m);if(cached)return cached;
          const instance=i?m.clone():m;
          clones.set(m,instance);
          instance.clippingPlanes=[top,bottom];instance.clipShadows=true;
          materials.set(instance,{opacity:m.opacity,rough:m.roughness??1,transparent:m.transparent,depth:m.depthWrite});
          return instance;
        }
        object.updateMatrixWorld(true);
        const meshes:Layer['meshes']=[];
        object.traverse(n=>{
          if(!(n instanceof THREE.Mesh))return;
          const box=new THREE.Box3().setFromObject(n);
          meshes.push({node:n,low:box.min.y,high:box.max.y});
          n.material=Array.isArray(n.material)?n.material.map(slab):slab(n.material);
        });
        turntable.add(object);layers.push({object,meshes,top,bottom});
      }
      draw();ready('ready');
    }catch(error){if(!dead){console.error(error);ready('error')}}
  });
  return {
    display(day:boolean,still:boolean){
      if(day!==light){light=day;pen.color.set(day?0x44566b:0xd9cbb1);draw()}
      reduced=still;
    },
    set(next:Controls,reset=false){goal={...next};if(reset){turntable.rotation.y=0;dirty=true}draw()},
    dispose(){
      dead=true;resize.disconnect();document.removeEventListener('visibilitychange',draw);
      cancelAnimationFrame(request);draco.dispose();sun.shadow.dispose();disposeObject(scene);
      renderer.dispose();renderer.domElement.remove();
    }
  };
}