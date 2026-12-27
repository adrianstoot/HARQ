#!/usr/bin/env node
/**
 * node scripts/build-v5-footprints.mjs [OfflinedLandmarks3D-main.zip | models/]
 *
 * The source's ground_hole is where *terrain* is cut out, not necessarily
 * the walls. Extruding a hole to max Y would turn the Taj garden into a 74 m
 * block. Keep those outlines separate. Local detail tiles are height bands
 * sampled from the actual uncompressed GLB and contour lines from terrain.json.
 * These are map LODs, not cadastral surveys or replacements for the models.
 */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { unzipSync } from 'three/addons/libs/fflate.module.js';
import geodesy from 'geographiclib-geodesic';
import clipping from 'polygon-clipping';

const input = path.resolve(process.argv[2] || 'OfflinedLandmarks3D-main.zip');
const out = 'public/assets/v5';
const details = path.join(out, 'footprints');
const registry = JSON.parse(fs.readFileSync('src/data/v5OfflinedIndex.json', 'utf8')).items;
const radians = Math.PI/180;
const read = makeReader(input);
const atlas = [];
const precision = new Set(['Q37200', 'Q9141', 'Q48435', 'Q80290', 'Q798826']);
const credits = new Set();
const terrainSources = new Set();
let total = 0;
fs.mkdirSync(details, {recursive:true});

function makeReader(source) {
  if (!fs.statSync(source).isFile()) {
    const dir = fs.existsSync(path.join(source, 'models')) ? path.join(source,'models') : source;
    return (id, file) => fs.readFileSync(path.join(dir,id,file));
  }
  const records = unzipSync(fs.readFileSync(source), {
    filter: ({name}) => /(?:^|\/)models\/Q\d+\/(meta\.json|terrain\.json|model\.glb)$/.test(name),
  });
  const files = new Map(Object.entries(records).map(([name, bytes]) =>
    [name.split('/').slice(-2).join('/'), Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength)]));
  return (id, file) => files.get(id + '/' + file);
}

// glTF +Y up, +Z faces heading clockwise from north. At heading 0 +X is west.
// Source DEM rows are north to south and do not rotate with the model.
function transform(meta) {
  const {lat, lon} = meta.position;
  const c = Math.cos(meta.heading*radians), s = Math.sin(meta.heading*radians);
  const local = (x,z) => [-x*c+z*s, x*s+z*c];
  function project([east,north]) {
    const azimuth = Math.atan2(east, north)/radians;
    const dest = geodesy.Geodesic.WGS84.Direct(lat, lon, azimuth, Math.hypot(east,north));
    return [+dest.lon2.toFixed(7), +dest.lat2.toFixed(7)];
  }
  return {local, model: ([x,z]) => project(local(x,z)), project};
}

function area(ring) {
  let sum = 0;
  for (let i=0, j=ring.length-1; i<ring.length; j=i++) {
    sum += ring[j][0]*ring[i][1] - ring[j][1]*ring[i][0];
  }
  return sum/2;
}

// Douglas-Peucker simplification in local metres before conversion to WGS84.
function simplify(line, tolerance) {
  const output = [line[0]];
  function part(i,j) {
    const [x,y] = line[i], u = line[j][0]-x, v = line[j][1]-y;
    let split, d = tolerance*tolerance;
    for (let k=i+1;k<j;k++) {
      const px = line[k][0]-x, py = line[k][1]-y;
      const t = Math.max(0,Math.min(1,(px*u+py*v)/(u*u+v*v || 1)));
      const dist = (px-u*t)**2 + (py-v*t)**2;
      if (dist>d) { d=dist; split=k; }
    }
    if (split) { part(i,split); part(split,j); }
    else output.push(line[j]);
  }
  part(0,line.length-1);
  return output;
}

// Source holes use even/odd fill. Retain all islands and courtyards, ensure
// closed, consistently wound rings after the reflection from model X to ENU.
function polygonize(rings, project, tolerance) {
  const paths = [];
  for (const raw of rings) {
    const line = [...raw];
    if (line[0][0] !== line.at(-1)[0] || line[0][1] !== line.at(-1)[1]) line.push(line[0]);
    const reduced = simplify(line, tolerance);
    paths.push([(reduced.length >= 4 ? reduced : line)]);
  }
  if (!paths.length) return [];
  const polygons = clipping.xor(...paths);
  return polygons.flatMap(poly => {
    const mapped=poly.map(ring => {
      const points=ring.map(project).reverse();
      const clean=points.filter((p,i)=>!i || p[0]!==points[i-1][0] || p[1]!==points[i-1][1]);
      if (clean.length<4) return null;
      const [x,y]=clean[0];
      return Math.abs(area(clean.map(([a,b])=>[a-x,b-y])))>1e-14 ? clean : null;
    });
    return mapped[0] ? [mapped.filter(Boolean)] : [];
  });
}

// Return boundaries of occupied cells with interior on the same side of each
// directed edge. Prefer a right turn at diagonal joins to keep islands apart.
function contours(values, stride, threshold, mapCell, minCells) {
  const edges = new Map();
  const edge = (i,j) => {
    const pending = edges.get(i);
    if (pending) pending.push(j);
    else edges.set(i,[j]);
  };
  for (let i=stride+1;i<values.length-stride-1;i++) {
    if (values[i]<threshold) continue;
    if (values[i-stride]<threshold) edge(i,i+1);
    if (values[i+1]<threshold) edge(i+1,i+stride+1);
    if (values[i+stride]<threshold) edge(i+stride+1,i+stride);
    if (values[i-1]<threshold) edge(i+stride,i);
  }
  const rings = [];
  for (const start of edges.keys()) {
    let v=start, from;
    const ring=[];
    do {
      ring.push([v%stride, Math.floor(v/stride)]);
      const options=edges.get(v);
      const direction=v-from;
      const right=Math.abs(direction)===1 ? direction*stride : -direction/stride;
      const pick=options.length>1 ? Math.max(0,options.indexOf(v+right)) : 0;
      const next=options.splice(pick,1)[0];
      if (!options.length) edges.delete(v);
      from=v; v=next;
    } while (v!==start);
    if (Math.abs(area(ring))>=minCells) rings.push(ring.map(([x,y])=>mapCell(x,y)));
  }
  return rings;
}

function readMesh(buffer) {
  assert.equal(buffer.toString('ascii',0,4),'glTF');
  const end = 20 + buffer.readUInt32LE(12);
  const gltf=JSON.parse(buffer.toString('utf8',20,end));
  // These 173 originals have all vertices in the model's metric frame.
  assert(!gltf.nodes.some(n => n.translation || n.scale || n.rotation || n.matrix));
  const attr = (id, type, ArrayType) => {
    const a = gltf.accessors[id], view = gltf.bufferViews[a.bufferView];
    assert.equal(a.componentType,type);
    assert(!view.byteStride && !a.sparse);
    return new ArrayType(buffer.buffer, buffer.byteOffset+end+8+(view.byteOffset||0)+(a.byteOffset||0),
      a.count*(a.type==='SCALAR' ? 1 : 3));
  };
  return gltf.meshes.filter(m=>!/^seat_/.test(m.name)).flatMap(mesh=>mesh.primitives.map(p=>{
    assert.equal(p.mode ?? 4,4);
    const id=p.attributes.POSITION;
    return { p:attr(id,5126,Float32Array), indices:attr(p.indices,5125,Uint32Array),
      min:gltf.accessors[id].min, max:gltf.accessors[id].max };
  }));
}

// Orthographic z-buffer. Triangle heights are interpolated in metres; never
// estimate heights from a name, floor count, max-min (which includes skirts)
// or the extent of the surrounding gardens.
function rasterize(meshes, resolution) {
  const min = i=>Math.min(...meshes.map(m=>m.min[i]));
  const max = i=>Math.max(...meshes.map(m=>m.max[i]));
  const x0=min(0), z0=min(2), top=max(1);
  const unit=Math.max(max(0)-x0, max(2)-z0)/resolution;
  const stride=resolution+4;
  const values=new Float32Array(stride*stride);
  const mapCell=(x,y)=>[x0+(x-1.5)*unit, z0+(y-1.5)*unit];
  for (const {p,indices} of meshes) {
    for (let i=0;i<indices.length;i+=3) {
      const a=indices[i]*3, b=indices[i+1]*3, c=indices[i+2]*3;
      const x=(p[a]-x0)/unit+1.5, y=(p[a+2]-z0)/unit+1.5;
      const u=(p[b]-p[a])/unit, v=(p[b+2]-p[a+2])/unit;
      const r=(p[c]-p[a])/unit, s=(p[c+2]-p[a+2])/unit;
      const det=u*s-r*v;
      if (Math.abs(det)<1e-10) continue;
      const xmax=Math.floor(x+Math.max(0,u,r)), ymax=Math.floor(y+Math.max(0,v,s));
      const xmin=Math.ceil(x+Math.min(0,u,r)), ymin=Math.ceil(y+Math.min(0,v,s));
      for (let row=ymin;row<=ymax;row++) for (let col=xmin;col<=xmax;col++) {
        const f=((col-x)*s-(row-y)*r)/det, g=((row-y)*u-(col-x)*v)/det;
        if (f<-.00001 || g<-.00001 || f+g>1.00001) continue;
        const id=row*stride+col;
        const h=p[a+1]+f*(p[b+1]-p[a+1])+g*(p[c+1]-p[a+1]);
        if (h>values[id]) values[id]=h;
      }
    }
  }
  return {values,stride,unit,top,mapCell};
}

const feature = (type, coordinates, properties) => ({type:'Feature', properties, geometry:{type, coordinates}});
const rounded = x=>Math.round(x*100)/100;
function bands(qid, grid, geo) {
  const {values,stride,unit,top,mapCell} = grid;
  // Finer bands at tapering roofs and towers in the four study models.
  const detailed=precision.has(qid);
  const levels = qid==='Q37200' ? 32 : detailed ? 14 : 4;
  const features=[];
  let base=0;
  for (let level=1;level<=levels;level++) {
    const height=top*level/levels;
    const sample=top*(level-(level===1 ? .7 : .5))/levels;
    const rings=contours(values,stride,sample,mapCell,detailed?5:12);
    if (!rings.length) break;
    const coordinates=polygonize(rings,geo.model,unit*(detailed?1.05:1.55));
    if (!coordinates.length) break;
    features.push(feature('MultiPolygon',coordinates,
      {qid, kind:'volume', base:rounded(base), height:rounded(height)}));
    base=height;
  }
  // Spires narrower than a pixel retain the GLB peak instead of being clipped.
  if (features.length) features.at(-1).properties.height=rounded(top);
  return features;
}

// At Badaling the wall follows a mountain. The mesh top is 219 m above the
// gate datum, not a 219 m wall. Subtract the same DEM the model was seated on
// before tracing heights on MapLibre's flat base.
function aboveTerrain(grid, dem, geo) {
  const {c,n,x0,y0,off}=dem;
  const heights=Buffer.from(dem.h,'base64');
  const read=(x,y)=>heights.readInt16LE(2*(y*n+x))/10+off;
  const height=(east,north)=>{
    const u=(east-x0)/c, v=(y0-north)/c;
    const x=Math.floor(u), y=Math.floor(v), a=u-x, b=v-y;
    return (read(x,y)*(1-a)+read(x+1,y)*a)*(1-b)+(read(x,y+1)*(1-a)+read(x+1,y+1)*a)*b;
  };
  const datum = height(0,0);
  grid.top=0;
  for (let i=0;i<grid.values.length;i++) if (grid.values[i]>0) {
    const [x,z]=grid.mapCell(i%grid.stride+.5,Math.floor(i/grid.stride)+.5);
    grid.values[i]+=datum-height(...geo.local(x,z));
    grid.top=Math.max(grid.top,grid.values[i]);
  }
}

function relief(qid, dem, geo) {
  const {c,n,x0,y0,off,source,attribution}=dem;
  terrainSources.add(attribution);
  const heights=Buffer.from(dem.h,'base64');
  assert.equal(heights.length,n*n*2);
  const radius = precision.has(qid) ? 750 : 340;
  const half=Math.min(Math.floor(radius/c), (n-1)/2);
  const stride=2*half+3, origin=(n-1)/2-half-1;
  const values = new Float32Array(stride*stride).fill(-Infinity);
  let min=Infinity, max=-Infinity;
  for (let y=1;y<stride-1;y++) for (let x=1;x<stride-1;x++) {
    const h=heights.readInt16LE(2*((y+origin)*n+x+origin));
    if (h===-32768) continue;
    const metres=h/10+off;
    values[y*stride+x]=metres;
    min=Math.min(min,metres); max=Math.max(max,metres);
  }
  const step = Math.max(5,Math.ceil((max-min)/(precision.has(qid)?55:30))*5);
  const mapCell=(x,y)=>[x0+(origin+x-.5)*c,y0-(origin+y-.5)*c];
  const output=[];
  for (let elevation=Math.ceil(min/step)*step;elevation<max;elevation+=step) {
    const lines=[];
    for (const ring of contours(values,stride,elevation,mapCell,8)) {
      let segment=[];
      const emit=()=>{
        if(segment.length>=5) lines.push(simplify(segment,c*1.25).map(geo.project));
        segment=[];
      };
      for (const point of [...ring,ring[0]]) {
        if(Math.max(Math.abs(point[0]),Math.abs(point[1]))>=half*c) emit();
        else segment.push(point);
      }
      emit();
    }
    if(lines.length) output.push(feature('MultiLineString',lines,{kind:'relief',qid,elevation,source}));
  }
  return output;
}

const save = (file,features)=> {
  const json=JSON.stringify({type:'FeatureCollection',features});
  fs.writeFileSync(file, json+'\n');
  return Buffer.byteLength(json)+1;
};
for (const item of registry) {
  const qid=item.qid;
  assert(/^Q\d+$/.test(qid));
  const meta=JSON.parse(read(qid,'meta.json'));
  assert.equal(meta.id,qid);
  assert.equal(meta.license,'CC-BY-4.0');
  assert.equal(item.heading,meta.heading);
  assert.equal(item.lat,meta.position.lat);
  assert.equal(item.lng,meta.position.lon);
  for (const author of meta.authors) credits.add(author.name+' '+author.url);
  const geo=transform(meta);
  const rings = meta.ground_hole?.length ? meta.ground_hole : [meta.footprint];
  assert(rings.length && rings.every(r=>r?.length>=3), qid);
  const grid=rasterize(readMesh(read(qid,'model.glb')),precision.has(qid)?(qid==='Q798826'?1280:560):200);
  const dem=JSON.parse(read(qid,'terrain.json'));
  if(qid==='Q798826') aboveTerrain(grid,dem,geo);
  const coordinates=polygonize(rings,geo.model,.42);
  assert(coordinates.length>0, qid);
  const props={qid,name:item.name,lat:item.lat,lng:item.lng,heading:item.heading,height:rounded(grid.top),
    source:meta.ground_hole?.length?'ground_hole':'footprint'};
  atlas.push(feature('MultiPolygon',coordinates,props));
  const buildings=bands(qid,grid,geo);
  if (!buildings.length) console.warn(qid,'outline only: no measurable above-datum roof');
  const topography=relief(qid,dem,geo);
  total+=save(path.join(details,qid+'.geojson'),[...buildings,...topography]);
}
const main=save(path.join(out,'offlined-footprints.geojson'),atlas);
fs.writeFileSync(path.join(details,'CREDITS.txt'),[
  'Offlined Landmarks 3D · https://github.com/Aruvaro-Chulvi/OfflinedLandmarks3D',
  ...credits, 'Model meshes CC BY 4.0 https://creativecommons.org/licenses/by/4.0/',
  'Metadata CC0 1.0 https://creativecommons.org/publicdomain/zero/1.0/',
  'HARQ converted terrain cut-outs to WGS84, sampled the model silhouettes',
  'into simplified height bands and traced contour lines from the local DEM.',
  'Source locations © OpenStreetMap contributors ODbL 1.0 https://www.openstreetmap.org/copyright',
  ...terrainSources, 'https://github.com/tilezen/joerd/blob/master/docs/attribution.md',
].join('\n')+'\n');
console.log(atlas.length,'outlines,',main,'bytes +',total,'bytes of local detail (on demand)');
