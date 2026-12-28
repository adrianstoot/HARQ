import type { Map as Atlas, StyleSpecification } from 'maplibre-gl';
import { setWorkerUrl } from 'maplibre-gl';
import worker from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import type { FeatureCollection, LineString } from 'geojson';
import { feature } from 'topojson-client';
import overview from 'world-atlas/land-110m.json';
import coastline from 'world-atlas/land-10m.json?url';

// Deep links do not necessarily load GlobeScene before a simulation.
setWorkerUrl(worker);

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const glide = (t: number) => t*t*(3-2*t);
export const duration = (ms: number) => reducedMotion() ? 0 : ms;

const grid: FeatureCollection<LineString> = {type:'FeatureCollection', features:[]};
for (let lng=-180; lng<180; lng+=15) {
  grid.features.push({type:'Feature', properties:{}, geometry:{type:'LineString',coordinates:[[lng,-84],[lng,84]]}});
}
for (let lat=-75; lat<=75; lat+=15) {
  grid.features.push({type:'Feature', properties:{}, geometry:{type:'LineString',coordinates:
    Array.from({length:73},(_,i)=>[-180+i*5,lat])}});
}

/** The same borderless Natural Earth coastline used to validate the sea lanes.
 * Delivered as a local Vite asset only when a simulation is opened. */
const initialLand = feature(overview, overview.objects.land);

export function historicalStyle(): StyleSpecification {
  return {
    version:8, projection:{type:'globe'},
    sources:{
      coast:{type:'geojson',data:initialLand,tolerance:.1,attribution:'Natural Earth'},
      grid:{type:'geojson',data:grid},
    },
    layers:[
      {id:'sea', type:'background',paint:{'background-color':'#0e2935'}},
      {id:'shelf',source:'coast',type:'line', paint:{'line-color':'#3e9393','line-width':20,'line-blur':18,'line-opacity':.26}},
      {id:'land',source:'coast',type:'fill',paint:{'fill-color':'#4a5047'}},
      {id:'shore',source:'coast',type:'line',paint:{'line-color':'#ddca9e','line-width':.85,'line-opacity':.64}},
      {id:'graticule',source:'grid',type:'line',paint:{'line-color':'#cfe8e8','line-width':.7,'line-opacity':.15}},
    ],
  };
}

export function paintCoast(map: Atlas) {
  const target = map.getSource<import('maplibre-gl').GeoJSONSource>('coast');
  const request = new AbortController();
  map.once('remove',()=>request.abort());
  void fetch(coastline, {signal:request.signal}).then(response => {
    if (!response.ok) throw Error(response.statusText);
    return response.json();
  }).then(data=>{
    if (request.signal.aborted) return;
    const source = map.getSource<import('maplibre-gl').GeoJSONSource>('coast');
    if (source && source === target) source.setData(feature(data,data.objects.land));
  }).catch((e:unknown)=>{if (!request.signal.aborted) console.warn('HARQ · Natural Earth',e);});
}

/** Accessible horizontal selection for archive strips, preserving native
 * range-input and map controls. */
export function navigateStrip(e: React.KeyboardEvent<HTMLElement>) {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  const buttons = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'));
  if (!buttons.length) return;
  e.preventDefault();
  const next = buttons[(buttons.indexOf(e.target as HTMLButtonElement)+(e.key === 'ArrowLeft'?-1:1)+buttons.length)%buttons.length];
  next.focus({preventScroll:true});
  next.click();
  next.scrollIntoView({block:'nearest',inline:'center',behavior:reducedMotion()?'instant':'smooth'});
}
