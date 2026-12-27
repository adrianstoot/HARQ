// Run with Node >=22.18: node scripts/test-voyage-progress.mjs
// For land/sea validation also run node scripts/build-voyage-lanes.mjs --check.
import assert from 'node:assert/strict';
import input from '../public/assets/geo/conquistadores/rutas.json' with {type:'json'};
import {computeRouteStats, arrivalWorks, distanceKm, positionAt, voyageLines} from '../src/data/voyage.ts';

assert.equal(input.routes.length,27);
assert.ok(Math.abs(distanceKm([0,0],[1,0])-111.31949)<.001);
let water = 0;
for (const route of input.routes) {
  const stats = computeRouteStats(route);
  assert.ok(stats.distance > 0);
  assert.equal(stats.legKm.reduce((a,b)=>a+b),stats.totalKm);
  assert.equal(stats.stopProgress.at(-1),1);
  assert.equal(stats.validWps.length,route.waypoints.filter(w=>w.coordinates).length);
  assert.equal(voyageLines(stats,0).features.length,0);
  assert.equal(voyageLines(stats,1,1450).features.length,0);
  for (const [i,l] of stats.legs.entries()) {
    if (l.sea) water++;
    if (i) assert.deepEqual(l.points[0],stats.legs[i-1].points.at(-1),route.id);
    assert.ok(l.end>=l.begin);
    assert.ok(distanceKm(positionAt(stats,stats.stopProgress[i+1]).xy,l.points.at(-1))<.001);
  }
  for(const f of voyageLines(stats).features) {
    const coords=f.geometry.coordinates;
    for(let i=1;i<coords.length;i++) assert.ok(Math.abs(coords[i][0]-coords[i-1][0])<1,route.id);
  }
  for(let i=0;i<=1000;i++) {
    const head=positionAt(stats,i/1000);
    assert.ok(head.xy.every(Number.isFinite));
    assert.ok(Number.isFinite(head.headingDeg));
    if(route.type.startsWith('mar')) assert.ok(head.sea);
  }
}
assert.equal(water,64);
const work={lat:15,lng:0,yearSort:1470,dateLabel:{es:'1470–1480'}};
assert.deepEqual(arrivalWorks([work,{...work,lat:16},{...work,conservationState:'lost'},
  {...work,dateLabel:{es:'1470–1500'}},{...work,yearSort:1600}],
  {date:'1492-01-01',coordinates:[0,15]}),[{work,km:0}]);
console.log('PASS · 27 routes · 64 sea legs · WGS84 · antimeridian · dated and nearby arrivals');
