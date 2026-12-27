import { useEffect, useRef, useState, type RefObject } from 'react';
import type { GeoJSONSource, Map as Atlas } from 'maplibre-gl';
import { type computeRouteStats, positionAt, voyageLines } from '@/data/voyage';
import { duration, glide, reducedMotion } from '@/geo/voyageAtlas';
import type { GlobeThreeOverlay } from '@/three/globe3d/GlobeThreeOverlay';

type Stats = ReturnType<typeof computeRouteStats>;
export const rates = [0,1,4,16] as const;
type Rate = (typeof rates)[number];

export function useVoyage(
  stats: Stats | null, suspended: boolean,
  mapRef: RefObject<Atlas | null>, overlayRef: RefObject<GlobeThreeOverlay | null>,
) {
  const [speed, setSpeed] = useState<Rate>(()=>reducedMotion()?0:1);
  const [follow, setFollow] = useState(false);
  const [progress,setProgress] = useState(0);
  const [stop,setStop] = useState(0);
  const cursor = useRef(0);
  const update = useRef<(p:number)=>void>(()=>{});
  const select = (p:number,i?:number) => {
    cursor.current = p;
    setProgress(p);
    setStop(i ?? Math.max(0,(stats?.stopProgress.filter(v=>v<=p).length ?? 1)-1));
    update.current(p);
  };
  const play = (rate: Rate) => {
    if (rate && cursor.current>=1) select(0);
    setSpeed(rate);
  };
  const seek = (p:number) => {
    setSpeed(0);
    select(p);
  };
  const visit = (i:number) => {
    if (!stats?.validWps[i]) return;
    setSpeed(0);
    setFollow(false);
    select(stats.stopProgress[i],i);
    mapRef.current?.flyTo({center:stats.validWps[i].coordinates,zoom:5.2,duration:duration(950),easing:glide});
  };

  useEffect(()=>{
    cursor.current=0;
    setStop(0);
    setProgress(0);
  },[stats]);

  useEffect(()=>{
    const map=mapRef.current, overlay=overlayRef.current;
    if (!map || !stats?.legs.length) return;
    let last = 0, lastPaint = -Infinity, raf = 0;
    const draw = (p:number, now?:number) => {
      const head=positionAt(stats,p);
      if (!head) return;
      const [lng,lat] = head.xy;
      overlay?.setUnits([{
        id:'active-voyage',kind:head.sea?'caravel':'legion',lng,lat,
        headingDeg:head.headingDeg, scale:head.sea?1.18:.97,accent:'#d9af72',
      }]);
      // Keep motion continuous while bounding MapLibre worker traffic.
      if (now == null || now-lastPaint>=90 || p>=1) {
        (map.getSource('wd-conq-trail') as GeoJSONSource|undefined)?.setData(voyageLines(stats,p));
        lastPaint=now ?? -Infinity;
        setProgress(p);
        if (now != null) setStop(p>=1 ? stats.validWps.length-1 : head.index);
      }
      if (follow && !map.isMoving()) map.jumpTo({center:head.xy});
    };
    update.current=draw;
    const renderNow = ()=>draw(cursor.current);
    const loop = (now:number) => {
      const dt = last ? Math.min(.09,(now-last)/1000) : 0;
      last=now;
      const p = Math.min(1,cursor.current+dt*speed/Math.max(28,stats.legs.length*4));
      cursor.current=p;
      draw(p,now);
      if (p>=1) setSpeed(0);
      else raf=requestAnimationFrame(loop);
    };
    const begin = () => {
      if (follow) {
        const head = positionAt(stats,cursor.current);
        if (head) map.easeTo({center:head.xy,zoom:Math.max(map.getZoom(),3.4),pitch:36,easing:glide,duration:duration(650)});
      }
      renderNow();
      if (speed && !suspended) raf=requestAnimationFrame(loop);
    };
    if (map.getSource('wd-conq-trail')) begin();
    else map.once('load',begin);
    return ()=>{
      map.off('load',begin);
      cancelAnimationFrame(raf);
      update.current=()=>{};
    };
  },[stats,speed,suspended,follow,mapRef,overlayRef]);

  useEffect(()=>{
    const overlay=overlayRef.current;
    return ()=>{ overlay?.setUnits([]); };
  },[stats,overlayRef]);

  useEffect(()=>{
    if (!stats || suspended) return;
    const shortcut=(e:KeyboardEvent)=>{
      if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || (e.target as HTMLElement)?.closest('input,textarea,select,[contenteditable]')) return;
      if (e.key===' ' && !(e.target as HTMLElement)?.closest('button')) {e.preventDefault();play(speed?0:1);}
      if (e.key==='PageUp'||e.key==='PageDown') {e.preventDefault();visit(stop+(e.key==='PageUp'?-1:1));}
    };
    window.addEventListener('keydown',shortcut);
    return ()=>window.removeEventListener('keydown',shortcut);
  });
  return {speed,follow,setFollow,progress,stop,seek,play,visit};
}
