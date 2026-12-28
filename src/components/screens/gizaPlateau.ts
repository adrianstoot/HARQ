import { MercatorCoordinate, type Map as Globe, type CustomLayerInterface } from 'maplibre-gl';
import { Box3, Camera, Color, DirectionalLight, HemisphereLight, Matrix4, Mesh, MeshStandardMaterial,
  PlaneGeometry, Scene, Vector3, WebGLRenderer, type Object3D } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

// Q37200 uses metres west, up and north relative to the centre of Khufu.
// The archive supplies a matching elevation grid, sampled north to south.
type Terrain = { lat:number; lon:number; n:number; c:number; off:number; h:string; x0:number; y0:number };
function plateau(d:Terrain) {
  const values = new DataView(Uint8Array.from(atob(d.h), a=>a.charCodeAt(0)).buffer);
  const grid = new PlaneGeometry(1,1,d.n-1,d.n-1);
  const positions=grid.attributes.position;
  const sample=(x:number,y:number)=>values.getInt16(2*(y*d.n+x),true)/10+d.off;
  const u=-d.x0/d.c, v=(d.y0-128)/d.c; // ground_at in the source metadata
  const i=Math.floor(u), j=Math.floor(v);
  const row=(y:number)=>sample(i,y)*(1-u+i)+sample(i+1,y)*(u-i);
  const datum = row(j)*(1-v+j)+row(j+1)*(v-j);
  for(let y=0;y<d.n;y++) for(let x=0;x<d.n;x++){
    const edge=Math.min(x,y,d.n-1-x,d.n-1-y);
    const t=Math.min(1,edge/13);
    const east=d.x0+x*d.c, north=d.y0-y*d.c;
    // The DEM smooths the pit around the Sphinx. Match its modelled floor
    // locally, tapering back into the survey beyond the enclosure.
    const inset=Math.max(Math.abs(east-320)-46, Math.abs(north+432)-28);
    const pit=Math.min(1,Math.max(0,1-inset/35));
    const surface=sample(x,y)-datum-1.6;
    const h=(surface+pit*Math.min(0,-40-surface))*t*t*(3-2*t);
    positions.setXYZ(y*d.n+x,-east,h,north);
  }
  grid.computeVertexNormals();
  const stone = new MeshStandardMaterial({ color: new Color('#cead7c'),roughness:1,transparent:true });
  stone.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 p = vViewPosition.xz;
      diffuseColor.a *= 1.-smoothstep(935.,1199.,max(abs(p.x),abs(p.y)));
      float beds = sin(p.y*.045 + 1.8*sin(p.x*.024)) * sin(.062*p.x+.016*p.y);
      float sand = fract(52.982 * fract(dot(floor(p*2.), vec2(.06711,.005837))));
      diffuseColor.rgb *= 1.0 + .055*beds + .065*(sand-.5);
    `);
  };
  const floor = new Mesh(grid,stone);
  floor.receiveShadow=true;
  return floor;
}
function dispose(root:Object3D) {
  root.traverse(o=>{
    if (!(o instanceof Mesh)) return;
    o.geometry.dispose();
    for(const material of [o.material].flat()) material.dispose();
  });
}

export function gizaPlateau(map:Globe, ready:(ok:boolean)=>void): CustomLayerInterface {
  const camera = new Camera(), scene = new Scene(), transform = new Matrix4();
  const abort = new AbortController();
  const draco = new DRACOLoader().setDecoderPath(import.meta.env.BASE_URL+'assets/v5/draco/');
  const loader = new GLTFLoader().setDRACOLoader(draco);
  const sun = new DirectionalLight('#ffecd3',2.25);
  let renderer:WebGLRenderer, loaded=false;
  async function load() {
    const get=async (suffix:string)=>{
      const r=await fetch(import.meta.env.BASE_URL+'assets/v5/offlined/models/Q37200'+suffix,{signal:abort.signal});
      if(!r.ok) throw Error(r.statusText);
      return r;
    };
    const [bytes,d] = await Promise.all([get('.glb').then(r=>r.arrayBuffer()), get('-terrain.json').then(r=>r.json() as Promise<Terrain>)]);
    if(abort.signal.aborted) return;
    const model = (await loader.parseAsync(bytes,'')).scene;
    if(abort.signal.aborted) return dispose(model);
    const o = MercatorCoordinate.fromLngLat([d.lon,d.lat]);
    const m = o.meterInMercatorCoordinateUnits();
    transform.makeBasis(new Vector3(-m,0,0),new Vector3(0,0,m),new Vector3(0,-m,0)).setPosition(o.x,o.y,0);
    model.traverse(o=>{if(o instanceof Mesh) o.castShadow=o.receiveShadow=true;});
    scene.add(model,plateau(d),new HemisphereLight('#fff8e7','#ba956b',1.24),sun,sun.target);
    new Box3().setFromObject(model).getCenter(sun.target.position);
    sun.position.copy(sun.target.position).add(new Vector3(1050,770,-170));
    sun.castShadow=true;
    const size=map.getCanvas().clientWidth<700 ? 1024 : 2048;
    sun.shadow.mapSize.set(size,size);
    Object.assign(sun.shadow.camera,{left:-790,right:790,top:790,bottom:-790,near:250,far:2400});
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.bias=-.0003;
    sun.shadow.normalBias=.52;
    loaded=true;
    ready(true);
    map.triggerRepaint();
  }
  return {
    id:'awg-giza',type:'custom',renderingMode:'3d',
    onAdd(_,gl){
      renderer=new WebGLRenderer({canvas:map.getCanvas(),context:gl});
      renderer.autoClear=false;
      renderer.shadowMap.enabled=true;
      renderer.shadowMap.autoUpdate=false;
      renderer.shadowMap.needsUpdate=true;
      load().catch(()=>{if(!abort.signal.aborted) ready(false)}).finally(()=>draco.dispose());
    },
    render(_gl,opts){
      if(!loaded||map.getZoom()<13.1)return;
      camera.projectionMatrix.fromArray(opts.defaultProjectionData.mainMatrix).multiply(transform);
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      renderer.resetState();
      renderer.render(scene,camera);
    },
    onRemove(){
      abort.abort();
      sun.shadow.dispose();
      dispose(scene);
      renderer.dispose();
    },
  };
}