import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { registerHooks } from 'node:module';

// Node's TS loader needs explicit extensions for the local data modules.
const hook = registerHooks({
  resolve(name, context, next) {
    if (context.parentURL?.includes('/src/data/') && /^\.\/\w+$/.test(name)) {
      return next(name + '.ts', context);
    }
    return next(name, context);
  },
});
const { cityDirectory } = await import('../src/data/cityVisits.ts');
const { modernVisits, pastVisits, studySites } = await import('../src/data/visits.ts');
const { parseHashToVisit, visitToHash } = await import('../src/components/layout/useArchiveNavigation.ts');
hook.deregister();

const directory = cityDirectory([]);
const stops = directory.flatMap(c => c.stops);
test('Cities exposes every ready landing exactly once and on its own globe', () => {
  const ids = [...modernVisits, ...pastVisits].map(v=>v.id).concat('rodas','guiza');
  assert.deepEqual(stops.map(s=>s.id).sort(),ids.sort());
  assert.equal(new Set(ids).size,ids.length);
  for (const stop of stops) {
    assert.equal(stop.past, ['rodas','guiza', ...pastVisits.map(c=>c.id)].includes(stop.id));
    assert.ok(existsSync(new URL('../public/'+stop.image,import.meta.url)),stop.image);
  }
});
test('Cities groups several periods and visits without replacing an editorial atlas', () => {
  const atlas={id:'lisboa',name:{es:'Lisboa',en:'Lisbon'},country:{es:'Portugal',en:'Portugal'}};
  const merged=cityDirectory([atlas]);
  const lisboa=merged.find(c=>c.id==='lisboa');
  assert.equal(lisboa.atlas,atlas);
  assert.deepEqual(lisboa.stops.map(s=>s.id).sort(),['belem','comercio','jeronimos']);
  const ny=directory.find(c=>c.stops.some(s=>s.id==='manhattan'));
  assert.ok(ny.stops.some(s=>s.id==='penn' && s.past));
  const beijing=directory.find(c=>c.stops.some(s=>s.id==='forbidden-city'));
  assert.ok(beijing.stops.some(s=>s.id==='tiantan'));
});
test('Atelier has local geometry, covers, and round trips through the atlas router',()=>{
  assert.equal(studySites.length,7);
  for (const site of studySites){
    const landing=modernVisits.find(s=>s.id===site.id);
    assert.ok(landing,site.id);
    for(const path of [landing.bundleUrl,'assets/v6/'+site.id+'/cover.jpg']){
      assert.ok(existsSync(new URL('../public/'+path,import.meta.url)),path);
    }
    for (const route of [{page:'atelier',site:site.id},{page:'globe',visitId:site.id}]) {
      assert.deepEqual(parseHashToVisit(visitToHash(route)),route);
    }
  }
});
test('Ancient globe retains local land silhouettes with optional elevation only',async()=>{
  const { ancientBasemap } = await import('../src/components/screens/ancientPhysical.ts');
  for(const local of [true,false]){
    const {sources,layers}=ancientBasemap('/HARQ/',local);
    assert.deepEqual(Object.keys(sources),local?['antique-land']:['antique-land','antique-elevation']);
    assert.equal(sources['antique-land'].data,'/HARQ/assets/geo/world-countries-pick.json');
    assert.deepEqual(layers.map(l=>l.type),local?['background','fill']:['background','fill','color-relief','hillshade']);
    assert.equal(layers[1].source,'antique-land');
    assert.equal(layers[1].paint['fill-antialias'],false);
    assert.equal(layers[1].paint['fill-outline-color'],undefined);
    assert.equal(typeof layers[1].paint['fill-color'],'string');
  }
});