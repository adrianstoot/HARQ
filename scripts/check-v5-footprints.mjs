#!/usr/bin/env node
// Offline integrity checks. Only the generator needs the upstream archive.
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const base = 'public/assets/v5/';
const registry = new Map(read('src/data/v5OfflinedIndex.json').items.map(m => [m.qid,m]));
const sites = read(base+'offlined-footprints.geojson').features;
const ids = new Set(sites.map(f => f.properties.qid));
assert.equal(ids.size, sites.length, 'Duplicate QID');
assert.equal(ids.size, registry.size, 'Missing sites');
let volumes = 0, contours = 0, bytes = 0;
const samePoint = (a,b) => a[0]===b[0] && a[1]===b[1];

function checkGeometry(geometry, site) {
  const polygon = geometry.type==='MultiPolygon';
  assert(polygon || geometry.type==='MultiLineString');
  assert(geometry.coordinates.length>0,site.qid);
  for (const shape of geometry.coordinates) {
    for (const [i,ring] of (polygon ? shape : [shape]).entries()) {
      assert(ring.length>=(polygon ? 4 : 2),site.qid);
      let area = 0;
      for (let j=0;j<ring.length;j++) {
        const [x,y] = ring[j];
        assert(Number.isFinite(x) && Number.isFinite(y),site.qid);
        assert(Math.abs(site.lat-y)<.2 && Math.abs(site.lng-x)<.4,site.qid+' extent');
        if (j>0) area+=(ring[j-1][0]-site.lng)*(y-site.lat)-(ring[j-1][1]-site.lat)*(x-site.lng);
      }
      if (polygon) {
        assert(samePoint(ring[0],ring.at(-1)), site.qid+' ring closure');
        assert(i===0 ? area>0 : area<0,site.qid+' winding');
      }
    }
  }
}

for (const site of sites) {
  const p = site.properties;
  const item=registry.get(p.qid);
  assert(item,p.qid);
  for (const key of ['heading','lat','lng']) assert.equal(p[key],item[key]);
  assert(['ground_hole','footprint'].includes(p.source));
  checkGeometry(site.geometry,p);
  const filename=base+'footprints/'+p.qid+'.geojson';
  bytes+=fs.statSync(filename).size;
  const tile=read(filename);
  let peak=0;
  for (const {geometry,properties} of tile.features) {
    checkGeometry(geometry,p);
    assert.equal(properties.qid,p.qid);
    if (properties.kind==='volume') {
      assert.equal(geometry.type,'MultiPolygon');
      assert.equal(properties.base,peak);
      assert(properties.height>properties.base,p.qid);
      peak=properties.height;
      volumes++;
    } else {
      assert.equal(properties.kind,'relief');
      assert.equal(geometry.type,'MultiLineString');
      assert(Number.isFinite(properties.elevation));
      contours++;
    }
  }
  assert(peak>0 && peak===p.height,p.qid+' height');
  if (p.qid==='Q798826') assert(peak<35,'Wall height must exclude the mountain');
}
for (const [qid,top] of [['Q48435',172.5],['Q9141',74.41],['Q37200',146.67]]) {
  assert.equal(sites.find(f=>f.properties.qid===qid)?.properties.height,top);
}
console.log('OK:',sites.length,'sites,',volumes,'height bands,',contours,'terrain levels,',bytes,'bytes of local detail');
