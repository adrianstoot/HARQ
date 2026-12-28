import React,{useEffect,useRef,useState} from 'react';
import { createPortal } from 'react-dom';
import { Compass, RotateCcw, X } from 'lucide-react';
import type { Map as Atlas } from 'maplibre-gl';
import { InstrumentDial } from './InstrumentDial';

export type CameraPort = Pick<Atlas,'getCenter'|'getBearing'|'getPitch'|'getZoom'|'getMinZoom'|'getMaxZoom'|'getMaxPitch'|'jumpTo'|'on'|'off'>;
type Props={ es:boolean; camera:()=>CameraPort|null; time?:{year:number;min:number;max:number;change:(year:number)=>void} };

function read(map:CameraPort){
  const pos=map.getCenter().wrap();
  return {lat:pos.lat.toFixed(4),lng:pos.lng.toFixed(4),bearing:Math.round(map.getBearing()),pitch:Math.round(map.getPitch()),zoom:+map.getZoom().toFixed(2)};
}
export function AtlasInstruments({es,camera,time}:Props){
  const [map,connect]=useState<CameraPort|null>(null);
  const [pose,setPose]=useState<ReturnType<typeof read>>();
  const trigger=useRef<HTMLButtonElement>(null);
  const panel=useRef<HTMLElement>(null);
  const title=es?'Instrumentos del atlas':'Atlas instruments';
  function close(){connect(null);trigger.current?.focus({preventScroll:true})}
  useEffect(()=>{
    if(!map)return;
    const sync=()=>setPose(read(map));
    const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}};
    const outside=(e:PointerEvent)=>{
      if(!panel.current?.contains(e.target as Node)&&!trigger.current?.contains(e.target as Node)&&
        !(e.target as HTMLElement)?.closest('.maplibregl-canvas'))connect(null);
    };
    map.on('move',sync);
    window.addEventListener('keydown',key,true);
    window.addEventListener('pointerdown',outside,true);
    panel.current?.querySelector<HTMLElement>('[role=slider]')?.focus({preventScroll:true});
    return ()=>{
      map.off('move',sync);
      window.removeEventListener('keydown',key,true);
      window.removeEventListener('pointerdown',outside,true);
    };
  },[map]);
  return <>
    <button ref={trigger} className="v7-compass v7-metal" type="button" aria-expanded={!!map} title={title} aria-label={title} onClick={()=>{
      const active=camera();
      if(map||!active){close();return}
      setPose(read(active));connect(active);
    }}><Compass size={17}/></button>
    {map&&pose&&createPortal(
      <aside className="v7-survey" aria-label={title} ref={panel}>
        <header><span>{pose.lat}° &nbsp; {pose.lng}°</span>
          <button type="button" className="v7-metal" title={es?'Orientar al norte':'Face north'} aria-label={es?'Orientar al norte':'Face north'} onClick={()=>map.jumpTo({pitch:0,bearing:0})}><RotateCcw size={15}/></button>
          <button type="button" className="v7-metal" aria-label={es?'Cerrar':'Close'} onClick={close}><X size={16}/></button>
        </header>
        <div>
          <InstrumentDial size={81} label={es?'Rumbo':'Bearing'} value={pose.bearing} min={-180} max={180} unit="°" onChange={bearing=>map.jumpTo({bearing})}/>
          <InstrumentDial size={81} label={es?'Inclinación':'Pitch'} value={pose.pitch} max={map.getMaxPitch()} unit="°" onChange={pitch=>map.jumpTo({pitch})}/>
          <InstrumentDial size={81} label="Zoom" value={pose.zoom} min={map.getMinZoom()} max={map.getMaxZoom()} step={.05} onChange={zoom=>map.jumpTo({zoom})}/>
          {time&&<InstrumentDial size={81} label={time.year<0?(es?'Año a. C.':'Year BC'):(es?'Año':'Year')} value={time.year} display={String(Math.abs(time.year))} min={time.min} max={time.max} onChange={time.change}/>}
        </div>
      </aside>,document.body)}
  </>;
}