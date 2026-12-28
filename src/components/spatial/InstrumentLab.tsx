import React,{useEffect,useRef,useState} from 'react';
import {RotateCcw,MapPin,Move3d,Sun,Box,ChevronRight,ChevronLeft} from 'lucide-react';
import {studySites as studies} from '@/data/visits';
import {InstrumentDial} from './InstrumentDial';
import {labScene,preset,type Controls} from './labScene';
import './lab.css';


const credits:Record<string,string> = { nara:'CREDITS.txt',taipei:'CREDITS.txt',prambanan:'CREDITS.md',tiantan:'LICENSE-CONTENT.en.md' };
const instruments:[keyof Controls,string,string,number,number,string][]=[
  ['bearing','Órbita','Orbit',-180,180,'°'],['pitch','Elevación','Elevation',1,89,'°'],['zoom','Escala','Zoom',55,280,'%'],
  ['section','Sección','Section',1,100,'%'],['explode','Despiece','Explode',0,100,'%'],['xray','Rayos X','X-ray',0,100,'%'],
  ['azimuth','Azimut','Azimuth',0,360,'°'],['sun','Altura solar','Sun angle',4,88,'°'],['fill','Ambiente','Fill',0,100,'%'],
  ['shade','Sombra','Shadow',0,100,'%'],['roughness','Rugosidad Δ','Roughness Δ',-100,100,'%'],['speed','Giro','Spin',0,36,'°/s'],
];
type Props={site?:string;onSelect:(id:string)=>void;suspended:boolean;es:boolean;light:boolean;reduced:boolean;onVisit:(id:string)=>void};
type Scene=ReturnType<typeof labScene>;
const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,Math.round(v)));

export default function InstrumentLab({site,onSelect,suspended,es,light,reduced,onVisit}:Props) {
  const index=Math.max(0,studies.findIndex(s=>s.id===site));
  const study=studies[index];
  const [values,set]=useState(()=>preset(study.id));
  const [retry,reload]=useState(0);
  const [bank,switchBank]=useState(0);
  const [status,update]=useState<'ready'|'loading'|'error'>('loading');
  const host=useRef<HTMLDivElement>(null);
  const api=useRef<Scene|null>(null);
  const tab=useRef<HTMLButtonElement>(null);
  const touches=useRef(new Map<number,{x:number;y:number}>());
  useEffect(()=>{
    if(suspended)return;
    update('loading');
    try{api.current=labScene(host.current!,study.id,light,reduced,update)}
    catch{update('error')}
    return ()=>{api.current?.dispose();api.current=null;touches.current.clear()};
  },[study.id,suspended,retry]);
  useEffect(()=>{api.current?.set(values);api.current?.display(light,reduced)},[values,study.id,light,reduced,suspended,retry]);
  useEffect(()=>{tab.current?.scrollIntoView({block:'nearest',inline:'center',behavior:reduced?'instant':'smooth'})},[index,reduced]);
  function change(i:number){
    const target=(studies.length+i)%studies.length;
    if(target===index)return;
    onSelect(studies[target].id);set(preset(studies[target].id));
  }
  const bankName=bank?(es?'Luz y materia':'Light & material'):(es?'Geometría':'Geometry');
  function column(side:number){
    const start=bank*6+side*3;
    return <div className={'v7-bank v7-bank-'+side}>
      {instruments.slice(start,start+3).map(([field,name,label,min,max,unit])=>
        <InstrumentDial key={field} size={100} label={es?name:label} min={min} max={max} value={values[field]} unit={unit}
          onChange={v=>set(old=>({...old,[field]:v}))}/>)}
    </div>;
  }
  return <section className="v7-lab" aria-label="Atelier 3D">
    <header>
      <div className="v7-lab-title"><small>ATELIER 3D &nbsp; / &nbsp; 0{index+1} — 0{studies.length}</small><h1>{study.title}</h1></div>
      <div className="v7-switch">{[es?'Geometría':'Geometry',es?'Luz y materia':'Light & material'].map((title,i)=>
        <button type="button" className="v7-metal" aria-pressed={bank===i} onClick={()=>switchBank(i)} key={title}>
          {i?<Sun size={16}/>:<Box size={16}/>}{title}</button>)}</div>
      <div className="v7-lab-actions">
        <button type="button" className="v7-metal" aria-label={es?'Restablecer':'Reset'} title={es?'Restablecer':'Reset'}
          onClick={()=>{const base=preset(study.id);api.current?.set(base,true);set(base)}}><RotateCcw size={16}/></button>
        <button type="button" className="v7-metal" onClick={()=>onVisit(study.id)}><MapPin size={16}/>{es?'Aterrizar':'Land'}</button>
      </div>
    </header>
    <div className="v7-desk" role="group" aria-label={bankName}>
      {column(0)}
      <div className="v7-stage">
        <div className="v7-stage-view" ref={host} role="img" aria-label={study.title}
          onWheel={e=>{if(!e.ctrlKey&&!e.metaKey)set(v=>({...v,zoom:clamp(v.zoom-e.deltaY*.1,55,280)}))}}
          onPointerDown={e=>{if(e.button!==0)return;e.currentTarget.setPointerCapture(e.pointerId);touches.current.set(e.pointerId,{x:e.clientX,y:e.clientY})}}
          onLostPointerCapture={e=>touches.current.delete(e.pointerId)}
          onPointerMove={e=>{
            const last=touches.current.get(e.pointerId);if(!last)return;
            const x=e.clientX,y=e.clientY;
            const second=Array.from(touches.current.entries()).find(([id])=>id!==e.pointerId)?.[1];
            if(second){
              const d=Math.hypot(x-second.x,y-second.y)-Math.hypot(last.x-second.x,last.y-second.y);
              set(v=>({...v,zoom:clamp(v.zoom+d,55,280)}));
            }else{
              set(v=>({...v,bearing:Math.round((v.bearing-(x-last.x)*.59+540)%360-180),pitch:clamp(v.pitch+(y-last.y)*.55,1,89)}));
            }
            touches.current.set(e.pointerId,{x,y})
          }}/>
        {status!=='ready'&&<div role="status" className="v7-loading">{status==='error'?<button className="v7-metal" onClick={()=>reload(v=>v+1)}>{es?'Reintentar carga del modelo':'Retry loading model'}</button>:(es?'Preparando modelo…':'Preparing model…')}</div>}
        <div className="v7-info"><span>{study.lat.toFixed(4)}° &nbsp; {study.lng.toFixed(4)}°</span><span title={es?"Triángulos del archivo original":"Full model triangle count"}>{study.model!.tris.toLocaleString(es?'es':'en')} △</span></div>
        <div className="v7-drag"><Move3d size={15}/>{es?'Arrastra para girar · Rueda o pellizco para acercar':'Drag to orbit · Scroll or pinch to zoom'}</div>
      </div>
      {column(1)}
    </div>
    <div className="v7-reel">
      <button type="button" className="v7-metal" aria-label={es?'Anterior':'Previous'} onClick={()=>change(index-1)}><ChevronLeft size={17}/></button>
      <div>{studies.map((s,i)=><button type="button" key={s.id} aria-label={s.title} title={s.title} ref={i===index?tab:null}
          aria-pressed={i===index} onClick={()=>change(i)}>
        <img src={'./assets/v6/'+s.id+'/cover.jpg'} alt=""/>
      </button>)}</div>
      <button type="button" className="v7-metal" aria-label={es?'Siguiente':'Next'} onClick={()=>change(index+1)}><ChevronRight size={17}/></button>
    </div>
    <footer><span>{es?'Cortes analíticos por altura · Luz de estudio':'Analytical height slices · Studio lighting'}</span>
      <a href={'./assets/v6/'+study.id+'/'+(credits[study.id]??'LICENSE')} target="_blank" rel="noreferrer">{study.author} · {study.license} ↗</a>
    </footer>
  </section>;
}