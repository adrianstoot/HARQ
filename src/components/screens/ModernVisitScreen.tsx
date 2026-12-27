import React, { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowUpRight, Camera, ChevronDown, CircleDot, Footprints, Layers, Pause, Play, RotateCcw, Sun, Waves, X } from 'lucide-react'
import type { AppSettings, Work3DId } from '@/types/harq'
import type { Layer } from '@/three/atelier/builder'
import { VisitScene } from '@/three/visit/VisitScene'
import type { Mode } from '@/three/visit/Promenade'
import { starts } from '@/three/fallingwater/navigation'
import plan from '@/three/fallingwater/plan.json'
import { panels,pools,platform } from '@/three/barcelona/plan'
import './modernVisit.css'

interface ModernVisitProps {
  settings: AppSettings
  onBackToCatalog: () => void
  onSwitchWork?: (id:Work3DId)=>void
}

type Place={id:string; name:string; at:[number,number,number]; description:string}
const points=(es:boolean,wright:boolean):Place[]=>wright?[
  {id:'falls',name:'Bear Run',at:[-5.8,-4.17,4.35],description:es?'El agua salva las repisas de arenisca bajo el salón. Cambia el caudal para ver cómo se abre la cortina y dónde rompe la espuma.':'Water spills over sandstone ledges beneath the living room. Change the flow to see the spray at the base of the falls.'},
  {id:'detail',name:es?'Voladizos':'Cantilevers',at:[-5.51,3.2,8.52],description:es?'El borde de hormigón prolonga el dormitorio sobre la terraza inferior. Desde el arroyo se aprecia el desplazamiento de las bandejas.':'The concrete edge carries the bedroom out above the lower terrace. The stream reveals the offset between the trays.'},
  {id:'hearth',name:es?'Hogar de piedra':'Stone hearth',at:[-5.55,7.36,-1.69],description:es?'La roca aflora entre las losas del salón. El recipiente rojo gira en torno a un brazo de hierro junto a la chimenea.':'A natural boulder emerges through the flagstones. The red kettle hangs on a swinging iron arm beside the fireplace.'},
  {id:'living',name:es?'Salón':'Living room',at:[-1.6,1.26,6.35],description:es?'Los asientos bajos de nogal siguen el perímetro. Las ventanas corridas dejan a la altura de los ojos una franja continua de bosque.':'Built-in walnut seating follows the perimeter. The ribbon windows frame the forest at eye level.'},
  {id:'water',name:es?'Escalera al agua':'Water stair',at:[4.52,-1.28,3.4],description:es?'La escalera suspendida atraviesa el suelo del salón y termina en una plataforma a pocos centímetros del arroyo.':'A suspended stair drops through the living room floor to a platform just above the stream.'},
  {id:'master',name:es?'Dormitorio principal':'Main bedroom',at:[-3.54,4.03,-.15],description:es?'El dormitorio se abre a una terraza de mayor profundidad que la habitación. La piedra del núcleo continúa a través de los niveles.':'The bedroom opens onto a terrace deeper than the room. The masonry core continues through the floors.'},
  {id:'study',name:es?'Estudio':'Study',at:[-7.43,6.48,-4.12],description:es?'En la planta superior, el escritorio y los estantes de madera se ajustan al espacio entre los muros de piedra.':'On the top floor, the timber desk and shelves fit between the stone walls.'}
]:[
  {id:'entry',name:es?'Podio':'Podium',at:[12,.02,8.1],description:es?'Ocho peldaños paralelos al frente conducen a la plataforma de travertino.':'Eight steps parallel to the façade lead to the travertine platform.'},
  {id:'detail',name:es?'Salón de ónice':'Onyx hall',at:[14.1,1.7,-1.5],description:es?'El corte en espejo de la piedra hace que las vetas se prolonguen a ambos lados de la junta central.':'The bookmatched veining continues to either side of the central joint.'},
  {id:'court',name:'Morgen',at:[25.07,1.58,-5.17],description:es?'El bronce de Georg Kolbe se refleja entre planos de mármol verde. La figura de la visita es una interpretación digital.':'The bronze by Georg Kolbe is reflected between green marble walls. The figure is a digital interpretation.'},
  {id:'bench',name:es?'Banco de travertino':'Travertine bench',at:[-13.44,.42,-4.6],description:es?'El banco sigue el ritmo de las juntas del pavimento y acompaña el borde del estanque grande.':'The bench follows the pavement joints along the edge of the large pool.'}
]
const layerNames:Record<Layer,[string,string]>={
  site:['Entorno','Site'],structure:['Estructura','Structure'],envelope:['Cerramientos','Envelope'],
  roof:['Cubierta','Roof'],ornament:['Mobiliario y detalles','Furniture and details']
}
const initial={site:true,structure:true,envelope:true,roof:true,ornament:true}

function MapInset({wright,level,marker,pose}:{wright:boolean;level:number;marker:React.RefObject<SVGGElement>;pose:string}){
  const y=[0,2.72,5.1][level]
  const rectangles=wright?plan.floors.filter(f=>f[4]===y):platform
  return <svg className="mv-map" viewBox={wright?'-19 -16 36 27':'-2 -8 56 27'} aria-hidden>
    {rectangles.map(([x,z,a,b],i)=><rect key={i} x={x} y={z} width={a-x} height={b-z} fill="#b9a887"/>)}
    {wright?<>
      {plan.walls.filter(f=>f[4]<y+1.6&&f[5]>y+.2).map(([x,z,a,b],i)=><rect key={i} x={x} y={z} width={Math.max(.18,a-x)} height={Math.max(.18,b-z)} fill="#42382d"/>)}
      {level===0&&<path d="M1.5 2.45h3.5v2H1.5Z" fill="#326e77"/>}
    </>:<>
      {panels.map(([,x,z,a,b],i)=><path key={i} d={'M'+x+' '+z+'L'+a+' '+b} stroke="#443e35" strokeWidth=".38"/>)}
      {pools.map(([x,z,a,b],i)=><rect key={i} x={x} y={z} width={a-x} height={b-z} fill="#326e77"/>)}
    </>}
    <g ref={marker} transform={pose}><path d="M0 -1.7L1.18 1.12L0 .72L-1.18 1.12Z" stroke="#291305" strokeWidth=".17" fill="#fff6df"/></g>
  </svg>
}

function ModernVisitBase({wright,settings,onBackToCatalog}:ModernVisitProps & {wright:boolean}){
  const es=settings.lang==='es'
  const host=useRef<HTMLDivElement>(null)
  const scene=useRef<VisitScene|null>(null)
  const marker=useRef<SVGGElement>(null)
  const pose=useRef('')
  const pinGroup=useRef<HTMLDivElement>(null)
  const scrub=useRef<HTMLInputElement>(null)
  const [status,setStatus]=useState<'loading'|'ready'|'error'>('loading')
  const [attempt,retry]=useState(0)
  const [preset,setPreset]=useState('orbit')
  const [mode,setMode]=useState<Mode>('orbit')
  const [level,setLevel]=useState(0)
  const [pins,setPins]=useState(false)
  const [panel,setPanel]=useState('')
  const [hour,setHour]=useState(11.5)
  const [flow,setFlow]=useState(1)
  const [photo,setPhoto]=useState<'ready'|'busy'|'failed'>('ready')
  const [clay,setClay]=useState(false)
  const [lift,setLift]=useState(0)
  const [cut,setCut]=useState(1)
  const [layers,setLayers]=useState(initial)
  const walking=mode==='walk', touring=mode==='guided'||mode==='paused'
  const places=points(es,wright)
  const current=places.find(p=>p.id===preset)
  const views:Record<string,string>={
    orbit:es?'Vista general':'Overview',aerial:es?'Vista aérea':'Aerial view',
    ...Object.fromEntries(places.map(p=>[p.id,p.name])),
    ...(wright?{upper:es?'Terraza superior':'Upper terrace'}:{}),
    section:es?'Sección':'Section',plan2d:es?'Planta':'Plan',elevation:es?'Alzado':'Elevation'
  }
  useEffect(()=>{
    let live=true
    const node=host.current!
    setStatus('loading')
    setMode('orbit')
    setPreset('orbit')
    setPanel('')
    let sc:VisitScene
    try{
      sc=new VisitScene(node,settings.graphicsQuality,(x,z,a,t,m,floor)=>{
        pose.current='translate('+x+' '+z+') rotate('+a+')'
        marker.current?.setAttribute('transform',pose.current)
        if(scrub.current)scrub.current.value=String(t)
        setLevel(floor)
        if(m==='paused')setMode('paused')
      },()=>{sc.visit('orbit');setMode('orbit');setPreset('orbit')},wright)
    }catch(error){console.error(error);setStatus('error');return ()=>node.replaceChildren()}
    scene.current=sc
    sc.ready.then(()=>{if(live)setStatus('ready')}).catch(error=>{
      if(live){console.error(error);setStatus('error')}
    })
    return ()=>{live=false;sc.dispose();scene.current=null}
  },[wright,settings.graphicsQuality,attempt])
  useEffect(()=>{
    const sc=scene.current
    if(!sc||status!=='ready')return
    sc.setLayers(layers,lift,clay,cut===1?null:cut)
    sc.sunlight(hour)
  },[layers,lift,clay,cut,hour,status])
  useEffect(()=>{scene.current?.setFlow(flow)},[flow,status])
  useEffect(()=>{
    const sc=scene.current
    if(!sc||status!=='ready'||!pins||mode!=='orbit')return
    const nodes=Array.from(pinGroup.current!.children) as HTMLElement[]
    const anchors=points(es,wright)
    sc.onRender=()=>{
      const occupied:{x:number;y:number}[]=[]
      nodes.forEach((node,i)=>{
        const {x,y,visible}=sc.project(anchors[i].at)
        node.hidden=!visible||occupied.some(p=>Math.hypot((p.x-x)*innerWidth/100,(p.y-y)*innerHeight/100)<44)
        if(!node.hidden){node.style.left=x+'%';node.style.top=y+'%';occupied.push({x,y})}
      })
    }
    sc.onRender()
    return ()=>{sc.onRender=undefined}
  },[status,pins,mode,es,wright,preset])

  function restore(){setLayers(initial);setLift(0);setCut(1);setClay(false)}
  function show(id:string){
    setPanel('')
    setMode('orbit')
    setPreset(id)
    setCut(1)
    if(id!=='orbit'&&id!=='aerial')setPins(false)
    scene.current?.preset(id)
  }
  function visit(m:Mode,t?:number,spawn?:string){
    if(mode==='orbit'){
      restore()
      setPins(false)
      if(wright&&m==='walk'){
        const nearby:Record<string,string>={falls:'water',detail:'terrace'}
        spawn=nearby[preset]??preset
      }
    }
    setPanel('');setPreset('orbit');setMode(m)
    scene.current?.visit(m,t,spawn)
  }
  const toggle=(id:string)=>setPanel(p=>p===id?'':id)
  async function capture(size:number){
    if(!scene.current||photo==='busy')return
    setPhoto('busy')
    try{
      const file=await scene.current.snapshot(size)
      const url=URL.createObjectURL(file)
      const a=document.createElement('a')
      a.href=url
      a.download=(wright?'Fallingwater':'Barcelona')+'-'+preset+'-'+size+'.png'
      a.click()
      window.setTimeout(()=>URL.revokeObjectURL(url),15000)
      setPhoto('ready')
      setPanel('')
    }catch{setPhoto('failed')}
  }
  const label=es?'Paseo guiado':'Guided walk'
  const walkLabel=es?'Recorrer':'Walk'
  return <div className="mv-visit">
    <div ref={host} className="mv-stage"/>
    <div className="mv-head">
      <button onClick={onBackToCatalog}><ArrowLeft size={15}/>{es?'Obras':'Works'}</button>
      <h1>{wright?(es?'Casa de la Cascada':'Fallingwater'):(es?'Pabellón de Barcelona':'Barcelona Pavilion')}</h1>
      <p>{wright?'Frank Lloyd Wright · Bear Run · 1935–1939':'Mies van der Rohe · Lilly Reich · 1929 / 1986'}</p>
    </div>
    {status!=='ready'?<div className="mv-loading" role="status">
      <span>{status==='loading'?(es?'Preparando la visita…':'Preparing your visit…'):(es?'No se ha podido cargar el modelo.':'Unable to load model.')}</span>
      {status==='error'&&<button onClick={()=>retry(n=>n+1)}>{es?'Reintentar':'Retry'}</button>}
    </div>:<>
      <div className="mv-tools">
        {mode==='orbit'&&<button onClick={()=>{setPins(!pins);setPanel('')}} aria-pressed={pins}><CircleDot/>{es?'Puntos':'Points'}</button>}
        <button aria-pressed={panel==='layers'} aria-label={es?'Capas':'Layers'} onClick={()=>toggle('layers')}><Layers/></button>
        <button aria-pressed={panel==='sun'} aria-label={es?'Luz solar':'Sunlight'} onClick={()=>toggle('sun')}><Sun/></button>
        {wright&&<button aria-pressed={panel==='flow'} aria-label={es?'Caudal':'Flow'} onClick={()=>toggle('flow')}><Waves/></button>}
        <button aria-pressed={panel==='photo'} aria-label={es?'Fotografía':'Photography'} onClick={()=>toggle('photo')}><Camera/></button>
      </div>
      {panel&&<aside className="mv-panel">
        {panel==='photo'&&<div className="mv-shot">
          <strong>{es?'Fotografía sin interfaz':'Clean photograph'}</strong>
          {[1920,3840].map(size=><button key={size} disabled={photo==='busy'} onClick={()=>capture(size)}><Camera/>PNG · {size} px</button>)}
          {photo==='busy'&&<output>{es?'Renderizando…':'Rendering…'}</output>}
          {photo==='failed'&&<output>{es?'No se pudo guardar. Prueba con 1920 px.':'Capture failed. Try 1920 px.'}</output>}
        </div>}
        {panel==='sun'&&<label>{es?'Luz solar':'Sunlight'} · {Math.floor(hour)}:{String(Math.round(hour%1*60)).padStart(2,'0')}
          <input type="range" min="6.5" max="19.5" step=".1" value={hour} onChange={e=>setHour(+e.target.value)}/></label>}
        {panel==='flow'&&<label>Bear Run · {es?'Caudal':'Flow'} · {Math.round(flow*100)}%
          <input type="range" min=".3" max="1.4" step=".05" value={flow} onChange={e=>setFlow(+e.target.value)}/></label>}
        {panel==='layers'&&<>
          <label>{es?'Despiece':'Explode'}<input type="range" min="0" max="1" step=".01" value={lift} onChange={e=>setLift(+e.target.value)}/></label>
          <label>{es?'Corte horizontal':'Horizontal cut'}<input type="range" min=".03" max="1" step=".01" value={cut} onChange={e=>setCut(+e.target.value)}/></label>
          {(Object.keys(layers) as Layer[]).map(k=><label key={k}><input type="checkbox" checked={layers[k]} onChange={()=>setLayers({...layers,[k]:!layers[k]})}/>{layerNames[k][es?0:1]}</label>)}
          <label><input type="checkbox" checked={clay} onChange={()=>setClay(!clay)}/>{es?'Maqueta':'Clay model'}</label>
          <button onClick={restore}><RotateCcw/>{es?'Restablecer':'Reset'}</button>
        </>}
      </aside>}
      {pins&&mode==='orbit'&&<div ref={pinGroup} className="mv-pins">
        {places.map((p,i)=><button key={p.id} title={p.name} aria-label={p.name} onClick={()=>show(p.id)}>0{i+1}<span>{p.name}</span></button>)}
      </div>}
      {current&&mode==='orbit'&&<aside className="mv-place">
        <button className="mv-close" onClick={()=>show('orbit')} aria-label={es?'Cerrar':'Close'}><X/></button>
        <h2>{current.name}</h2><p>{current.description}</p>
        <button onClick={()=>visit('walk')}><Footprints/>{walkLabel}<ArrowUpRight/></button>
      </aside>}
      <nav className="mv-dock">
        {mode==='orbit'&&<>
          <label className="mv-select"><select aria-label={es?'Vistas':'Views'} value={preset} onChange={e=>show(e.target.value)}>
            {Object.entries(views).map(([key,title])=><option key={key} value={key}>{title}</option>)}
          </select><ChevronDown/></label>
          <button className="mv-primary" onClick={()=>visit('guided',0)}><Play/>{label}</button>
          <button onClick={()=>visit('walk')}><Footprints/>{walkLabel}</button>
          <button className="mv-reset" aria-label={es?'Restablecer vista':'Reset view'} onClick={()=>{restore();show('orbit')}}><RotateCcw/></button>
        </>}
        {touring&&<>
          <button className="mv-primary" aria-label={mode==='guided'?(es?'Pausa':'Pause'):(es?'Reanudar':'Resume')} onClick={()=>visit(mode==='guided'?'paused':'guided',scene.current?.tour.progress===1?0:undefined)}>{mode==='guided'?<Pause/>:<Play/>}</button>
          <input aria-label={label} ref={scrub} type="range" min="0" max="1" defaultValue="0" step=".001" onChange={e=>visit('paused',+e.target.value)}/>
          <button onClick={()=>visit('walk')}><Footprints/>{walkLabel}</button>
        </>}
        {walking&&<>
          {wright&&<label className="mv-select"><select aria-label={es?'Destinos':'Destinations'} value="" onChange={e=>{visit('walk',undefined,e.target.value);e.currentTarget.blur()}}>
            <option value="" disabled>{es?'Destinos':'Destinations'}</option>
            {Object.keys(starts).map(k=><option value={k} key={k}>{views[k]??(es?'Terraza oeste':'West terrace')}</option>)}
          </select><ChevronDown/></label>}
          <span className="mv-keys">WASD · {es?'Arrastra para mirar':'Drag to look'}</span>
          <button onClick={()=>visit('guided',0)}><Play/>{label}</button>
        </>}
        {mode!=='orbit'&&<button onClick={()=>show('orbit')}><X/>{es?'Salir':'Exit'}</button>}
      </nav>
      {mode!=='orbit'&&<MapInset marker={marker} wright={wright} level={level} pose={pose.current}/>}
      {walking&&<div className="mv-pad">{['W','A','S','D'].map((k,i)=>
        <button key={k} aria-label={k} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);scene.current?.tour.press('Key'+k,true)}} onLostPointerCapture={()=>scene.current?.tour.press('Key'+k,false)}>{['↑','←','↓','→'][i]}</button>)}</div>}
    </>}
  </div>
}

export const Barcelona3DScreen=(props:ModernVisitProps)=><ModernVisitBase {...props} wright={false}/>
export const Fallingwater3DScreen=(props:ModernVisitProps)=><ModernVisitBase {...props} wright/>
