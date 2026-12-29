import {VillaMap,VillaStudy,villaPlaces} from './TugendhatStudy'
import {starts as villaStops} from '@/three/tugendhat/navigation'
import {BuildingPeriods} from './BuildingPeriods'
import {BerlinMap,BerlinStudy,berlinPlaces} from './BerlinStudy'
import {starts as berlinStops} from '@/three/berlin/navigation'
import {TouretteMap,TouretteStudy,conventPlaces} from './TouretteStudy'
import {starts as conventStops} from '@/three/tourette/navigation'
import React, { useEffect, useRef, useState } from 'react'
import {MiesStudy} from './MiesStudy'
import { FallingwaterStudy } from './FallingwaterStudy'
import { BookOpen, DoorOpen, ArrowLeft, ArrowUpRight, Camera, ChevronDown, CircleDot, Footprints, Layers, Pause, Play, RotateCcw, Sun, Waves, X } from 'lucide-react'
import type { AppSettings, Work3DId } from '@/types/harq'
import type { Layer } from '@/three/atelier/builder'
import { VisitScene } from '@/three/visit/VisitScene'
import type { Mode } from '@/three/visit/Promenade'
import { starts } from '@/three/fallingwater/navigation'
import plan from '@/three/fallingwater/plan.json'
import {starts as foxStops} from '@/three/farnsworth/promenade'
import * as foxPlan from '@/three/farnsworth/plan'
import {barcelonaStops} from '@/three/barcelona/promenade'
import { panels,pools,platform } from '@/three/barcelona/plan'
import './modernVisit.css'

interface ModernVisitProps {
  settings: AppSettings
  onBackToCatalog: () => void
  onSwitchWork?: (id:Work3DId)=>void
}

type Place={id:string; name:string; at:[number,number,number]; description:string}
const points=(es:boolean,wright:boolean,fox:boolean):Place[]=>fox?[
  {id:'approach',name:es?'Llegada':'Approach',at:[-6.7,.3,12.19],description:es?'Sube los dos tramos de travertino. El primero alcanza la terraza descubierta y el segundo conduce al porche.':'Walk up two flights of travertine treads to the open terrace and the sheltered porch.'},
  {id:'terrace',name:es?'Terraza baja':'Lower terrace',at:[-13.92,.67,8.35],description:es?'La terraza inferior se desplaza respecto a la casa y deja visible el terreno bajo sus bordes.':'The lower terrace slips sideways past the house, revealing the meadow under its edges.'},
  {id:'porch',name:es?'Porche':'Porch',at:[-7.03,2.1,1.63],description:es?'La cubierta se prolonga sobre el porche. Las puertas de vidrio se han dejado abiertas para entrar desde la terraza.':'The roof extends over the porch. The glass doors are held open for the visit.'},
  {id:'living',name:es?'Estancia':'Living area',at:[3.92,2.04,2.46],description:es?'El mobiliario bajo permite ver la pradera desde el espacio entre el hogar y la fachada sur.':'Low furniture preserves a view of the meadow between the hearth and south glazing.'},
  {id:'fireplace',name:es?'Hogar':'Hearth',at:[4.15,1.91,.37],description:es?'La chimenea se encaja en el núcleo de madera. La cocina ocupa la cara opuesta, hacia el norte.':'The fireplace is set into the timber core, opposite the north-facing kitchen.'},
  {id:'kitchen',name:es?'Cocina':'Kitchen',at:[3.4,2.43,-2.62],description:es?'La encimera y los armarios lineales siguen la fachada de vidrio. El paso continúa hacia el dormitorio.':'A run of cabinets follows the glazing. The narrow passage continues to the sleeping area.'},
  {id:'dining',name:es?'Comedor':'Dining',at:[-2.67,2.17,-2.21],description:es?'Desde la entrada puedes rodear el núcleo en los dos sentidos. La mesa se sitúa junto a la esquina de vidrio.':'Circle the freestanding core in either direction. A table occupies the glazed corner.'},
  {id:'bedroom',name:es?'Dormitorio':'Sleeping area',at:[10.52,2,1.38],description:es?'Un armario independiza la cama sin llegar al techo. Por encima del mueble se mantiene la continuidad de la estancia.':'A freestanding wardrobe screens the bed while the ceiling continues overhead.'},
  {id:'bath',name:es?'Baño':'Bathroom',at:[6.67,2.46,-1.85],description:es?'Los dos baños se agrupan con las instalaciones y liberan el perímetro acristalado.':'Both bathrooms share the core with the services, leaving the glass perimeter free.'},
  {id:'detail',name:es?'Pilares exteriores':'External columns',at:[10.058,2.61,4.44],description:es?'Ocho perfiles de acero pintado sostienen los dos planos horizontales. Acércate a la unión entre el ala del pilar y el borde de la losa.':'Eight painted steel sections carry the horizontal planes. Examine the joint between column flange and edge channel.'},
  {id:'river',name:es?'Pradera y río Fox':'Fox River meadow',at:[-3,0,33],description:es?'Al sur, el terreno inundable suavemente inclinado conduce al río Fox. El arbolado y la ribera son interpretativos.':'The floodplain slopes towards the Fox River to the south. The planting and riverbank are interpretive.'}
]:wright?[
  {id:'falls',name:'Bear Run',at:[-5.8,-4.17,4.35],description:es?'El agua salva las repisas de arenisca bajo el salón. Cambia el caudal para ver cómo se abre la cortina y dónde rompe la espuma.':'Water spills over sandstone ledges beneath the living room. Change the flow to see the spray at the base of the falls.'},
  {id:'detail',name:es?'Voladizos':'Cantilevers',at:[-5.51,3.2,8.52],description:es?'El borde de hormigón prolonga el dormitorio sobre la terraza inferior. Desde el arroyo se aprecia el desplazamiento de las bandejas.':'The concrete edge carries the bedroom out above the lower terrace. The stream reveals the offset between the trays.'},
  {id:'hearth',name:es?'Hogar de piedra':'Stone hearth',at:[-5.55,7.36,-1.69],description:es?'La roca aflora entre las losas del salón. El recipiente rojo gira en torno a un brazo de hierro junto a la chimenea.':'A natural boulder emerges through the flagstones. The red kettle hangs on a swinging iron arm beside the fireplace.'},
  {id:'living',name:es?'Salón':'Living room',at:[-1.6,1.26,6.35],description:es?'Los asientos bajos de nogal siguen el perímetro. Las ventanas corridas dejan a la altura de los ojos una franja continua de bosque.':'Built-in walnut seating follows the perimeter. The ribbon windows frame the forest at eye level.'},
  {id:'water',name:es?'Escalera al agua':'Water stair',at:[4.52,-1.28,3.4],description:es?'La escalera suspendida atraviesa el suelo del salón y termina en una plataforma a pocos centímetros del arroyo.':'A suspended stair drops through the living room floor to a platform just above the stream.'},
  {id:'sitting',name:es?'Rincón de lectura':'Reading area',at:[-3.54,.78,5.64],description:es?'A la altura de los asientos, las ventanas enlazan las dos orientaciones del salón. Prueba la puerta plegable de la terraza oeste.':'At seat height, windows wrap the living room corner. Try opening the folding door to the west terrace.'},
  {id:'dining',name:es?'Comedor':'Dining area',at:[-2.85,1.08,-5.24],description:es?'La mesa se prolonga desde el aparador de nogal. Las baldas en voladizo repiten a escala doméstica el gesto de las terrazas.':'The table extends from the walnut sideboard. Cantilevered shelving echoes the terraces at a domestic scale.'},
  {id:'kitchen',name:es?'Cocina':'Kitchen',at:[-7.54,1.37,-7.2],description:es?'El pavimento rojo de piezas cuadradas señala el paso de la estancia familiar al espacio de servicio.':'Red square flooring marks the transition from family rooms to service spaces.'},
  {id:'bridge',name:es?'Desde el puente':'From the bridge',at:[13.69,1.2,3.8],description:es?'La escalera del salón queda suspendida sobre la corriente. Mira cómo se alinean los peldaños y los tirantes bajo la terraza.':'The living room stair hangs over the current. Look at the treads and hangers beneath the terrace.'},
  {id:'master',name:es?'Dormitorio principal':'Main bedroom',at:[-3.54,4.03,-.15],description:es?'El dormitorio se abre a una terraza de mayor profundidad que la habitación. La piedra del núcleo continúa a través de los niveles.':'The bedroom opens onto a terrace deeper than the room. The masonry core continues through the floors.'},
  {id:'bath',name:es?'Baño y corcho':'Cork bathroom',at:[.42,3.91,.1],description:es?'Por sugerencia de Edgar Kaufmann jr., se revistieron los baños con corcho. En el suelo se enceró para protegerlo del agua.':'At Edgar Kaufmann jr.’s suggestion, the bathrooms were lined with cork. The flooring was waxed to repel water.'},
  {id:'study',name:es?'Estudio':'Study',at:[-7.43,6.48,-4.12],description:es?'En la planta superior, el escritorio y los estantes de madera se ajustan al espacio entre los muros de piedra.':'On the top floor, the timber desk and shelves fit between the stone walls.'}
]:[
  {id:'entry',name:es?'Podio':'Podium',at:[12,.02,8.1],description:es?'Ocho peldaños paralelos al frente conducen a la plataforma de travertino.':'Eight steps parallel to the façade lead to the travertine platform.'},
  {id:'detail',name:es?'Salón de ónice':'Onyx hall',at:[14.1,1.7,-1.5],description:es?'El corte en espejo de la piedra hace que las vetas se prolonguen a ambos lados de la junta central.':'The bookmatched veining continues to either side of the central joint.'},
  {id:'court',name:es?'Patio del Alba':'Dawn courtyard',at:[25.07,1.58,-5.17],description:es?'El bronce de Georg Kolbe se refleja entre planos de mármol verde. La figura de la visita es una interpretación digital.':'The bronze by Georg Kolbe is reflected between green marble walls. The figure is a digital interpretation.'},
  {id:'morgen',name:es?'El Alba · Georg Kolbe':'Dawn · Georg Kolbe',at:[25.03,.86,-5.18],description:es?'Desde el borde del estanque, compara el bronce con su imagen en el agua y en el mármol pulido. Recreación digital de la escultura.':'Compare the bronze to its reflection in water and polished marble. The figure is a digital interpretation.'},
  {id:'column',name:es?'Pilar cruciforme':'Cruciform column',at:[6.91,1.3,3.27],description:es?'La sección en cruz se reviste de acero cromado. Al desplazarte, observa cómo cada cara capta una franja distinta del jardín.':'The cross section is clad in polished chrome. Each face catches a different slice of the garden.'},
  {id:'gallery',name:es?'Muro de luz':'Light wall',at:[5.5,1.6,-.54],description:es?'Dos planos de vidrio lechoso delimitan una cámara iluminada. Desde aquí se percibe el contraste con el mármol verde de los Alpes.':'Two milk glass screens enclose a light chamber. Compare their diffuse glow with the polished green Alpine marble.'},
  {id:'pool',name:es?'Estanque grande':'Large pool',at:[-14.52,-.065,4.81],description:es?'Mira el fondo de cantos rodados y baja el punto de vista hasta que el reflejo del edificio lo cubra. Puedes graduar la ondulación del agua.':'Look at the pebble bed, then lower your viewpoint until the reflection covers it. You can adjust the ripples.'},
  {id:'bench',name:es?'Banco de travertino':'Travertine bench',at:[-13.44,.42,-4.6],description:es?'El banco sigue el ritmo de las juntas del pavimento y acompaña el borde del estanque grande.':'The bench follows the pavement joints along the edge of the large pool.'}
]
const layerNames:Record<Layer,[string,string]>={
  site:['Entorno','Site'],structure:['Estructura','Structure'],envelope:['Cerramientos','Envelope'],
  roof:['Cubierta','Roof'],ornament:['Mobiliario y detalles','Furniture and details']
}
const initial={site:true,structure:true,envelope:true,roof:true,ornament:true}

function MapInset({wright,fox,level,marker,pose}:{wright:boolean;fox:boolean;level:number;marker:React.RefObject<SVGGElement>;pose:string}){
  if(fox)return <svg className="mv-map" viewBox="-23 -10 40 28" aria-hidden>
    {[foxPlan.slab,foxPlan.deck,...foxPlan.core,...foxPlan.furniture,...foxPlan.glazing].map(([x,z,a,b],i)=>
      <rect key={i} x={x} y={z} width={Math.max(.14,a-x)} height={Math.max(.14,b-z)} fill={i<2?'#dfc99e':'#564838'}/>)}
    {foxPlan.treads.map(s=><rect key={s.top} x={foxPlan.stairX-foxPlan.stairWidth/2} y={s.top} width={foxPlan.stairWidth} height={s.foot-s.top} fill="#bba079"/>)}
    <g ref={marker} transform={pose}><path d="M0 -1.7L1.18 1.12L0 .72L-1.18 1.12Z" stroke="#291305" strokeWidth=".17" fill="#fff6df"/></g>
  </svg>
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

function ModernVisitBase({wright,fox=false,convent=false,berlin=false,tug=false,settings,onBackToCatalog}:ModernVisitProps & {wright:boolean;fox?:boolean;convent?:boolean;berlin?:boolean;tug?:boolean}){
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
  const [near,setNear]=useState<{id:string;open:boolean;es:string;en:string}|null>(null)
  const [surface,setSurface]=useState('home')
  const [period,setPeriod]=useState<'mies'|'dca'>('dca')
  const original=period==='mies'
  const [hour,setHour]=useState(tug?10:berlin?19.3:11.5)
  const [flow,setFlow]=useState(1)
  const [photo,setPhoto]=useState<'ready'|'busy'|'failed'>('ready')
  const [clay,setClay]=useState(false)
  const [lift,setLift]=useState(0)
  const [cut,setCut]=useState(1)
  const [layers,setLayers]=useState(initial)
  const walking=mode==='walk', touring=mode==='guided'||mode==='paused'
  const Study=tug?VillaStudy:berlin?BerlinStudy:convent?TouretteStudy:wright?FallingwaterStudy:MiesStudy
  const destinations=tug?villaStops:berlin?berlinStops:convent?conventStops:wright?starts:fox?foxStops:barcelonaStops
  const places=tug?villaPlaces(es,original):berlin?berlinPlaces(es,original):convent?conventPlaces(es):points(es,wright,fox)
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
      },()=>{sc.visit('orbit');setMode('orbit');setPreset('orbit')},wright,fox,convent,berlin,tug)
    }catch(error){console.error(error);setStatus('error');return ()=>node.replaceChildren()}
    setNear(null)
    sc.onDoor=setNear
    scene.current=sc
    sc.ready.then(()=>{if(live)setStatus('ready')}).catch(error=>{
      if(live){console.error(error);setStatus('error')}
    })
    return ()=>{live=false;sc.dispose();scene.current=null}
  },[wright,fox,convent,berlin,tug,settings.graphicsQuality,attempt])
  useEffect(()=>{
    const sc=scene.current
    if(!sc||status!=='ready')return
    sc.setLayers(layers,lift,clay,cut===1?null:cut)
    sc.sunlight(hour)
  },[layers,lift,clay,cut,hour,status])
  useEffect(()=>{
    const sc=scene.current
    if(!sc||panel!=='study')return
    sc.inspect=setSurface
    return ()=>{sc.inspect=undefined}
  },[panel,wright,status])
  useEffect(()=>{scene.current?.setFlow(flow)},[flow,status])
  useEffect(()=>{
    const sc=scene.current
    if(!sc||status!=='ready'||!pins||mode!=='orbit')return
    const nodes=Array.from(pinGroup.current!.children) as HTMLElement[]
    const anchors=tug?villaPlaces(es,original):berlin?berlinPlaces(es,original):convent?conventPlaces(es):points(es,wright,fox)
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
  },[status,pins,mode,es,wright,fox,convent,berlin,tug,original,preset])

  useEffect(()=>{
    if(berlin&&status==='ready')scene.current?.setBerlinPeriod(period)
  },[period,berlin,status])
  function compareRoom(){
    const stops=tug?['dining','glass','salon']:['shop','cloak','cafe','desk','jointPost']
    restore()
    show(stops[(stops.indexOf(preset)+1)%stops.length])
  }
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
      if(!wright&&m==='walk')spawn=fox?({river:'porch',detail:'approach'}[preset]??preset):preset
      if(wright&&m==='walk'){
        const nearby:Record<string,string>={falls:'water',bridge:'water',detail:'terrace'}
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
      a.download=(tug?'Villa-Tugendhat':berlin?'Neue-Nationalgalerie':convent?'La-Tourette':wright?'Fallingwater':fox?'Farnsworth':'Barcelona')+(tug?(original?'-1985':'-2012'):berlin?(original?'-1968':'-2021'):'')+'-'+preset+'-'+size+'.png'
      a.click()
      window.setTimeout(()=>URL.revokeObjectURL(url),15000)
      setPhoto('ready')
      setPanel('')
    }catch{setPhoto('failed')}
  }
  const label=es?'Paseo guiado':'Guided walk'
  const walkLabel=es?'Recorrer':'Walk'
  return <div className={"mv-visit fw-visit"+(tug?" mv-brno":"")+(convent||berlin?" lc-convent":"")+(panel==="study"?" fw-inspect":"")}>
    <div ref={host} className="mv-stage"/>
    <div className="mv-head">
      <button onClick={onBackToCatalog}><ArrowLeft size={15}/>{es?'Obras':'Works'}</button>
      <h1>{tug?'Villa Tugendhat':berlin?'Neue Nationalgalerie':convent?'Sainte-Marie de La Tourette':fox?(es?'Casa Farnsworth':'Edith Farnsworth House'):wright?(es?'Casa de la Cascada':'Fallingwater'):(es?'Pabellón de Barcelona':'Barcelona Pavilion')}</h1>
      <p>{tug?'Ludwig Mies van der Rohe · Brno · 1930':berlin?(original?'Ludwig Mies van der Rohe · 1968':(es?'Mies · Reforma Chipperfield · 2021':'Mies · Chipperfield restoration · 2021')):convent?'Le Corbusier · Iannis Xenakis · Éveux · 1953–1960':fox?'Mies van der Rohe · Plano, Illinois · 1945–1951':wright?'Frank Lloyd Wright · Bear Run · 1935–1939':'Mies van der Rohe · Lilly Reich · 1929 / 1986'}</p>
    </div>
    {status!=='ready'?<div className="mv-loading" role="status">
      <span>{status==='loading'?(es?'Preparando la visita…':'Preparing your visit…'):(es?'No se ha podido cargar el modelo.':'Unable to load model.')}</span>
      {status==='error'&&<button onClick={()=>retry(n=>n+1)}>{es?'Reintentar':'Retry'}</button>}
    </div>:<>
      {berlin&&!panel&&<BuildingPeriods<'mies'|'dca'>
        label={es?'Estado del edificio':'Building phase'}
        selected={period} select={setPeriod}
        options={tug?[
          {id:'mies',year:'1985',name:es?'Reforma':'Alterations',title:es?'Comparación parcial de acabados de 1985':'Selected finishes from 1985'},
          {id:'dca',year:'2012',name:es?'Restauración':'Restoration',title:es?'Restauración de 2010–2012':'2010–2012 restoration'}
        ]:[
          {id:'mies',year:'1968',name:'Mies',title:es?'Edificio original · recreación interpretativa':'Original building · interpretive model'},
          {id:'dca',year:'2021',name:'Chipperfield',title:es?'Rehabilitación de David Chipperfield Architects':'Restored by David Chipperfield Architects'}
        ]}
        jump={mode==='orbit'?{label:es?'Comparar salas':'Compare rooms',go:compareRoom}:undefined}
      />}
      <div className="mv-tools">
        <button aria-label={es?'Estudio constructivo':'Construction study'} title={es?'Estudio constructivo':'Construction study'} aria-pressed={panel==='study'} onClick={()=>{setPins(false);toggle('study')}}><BookOpen/><span>{es?'Estudio':'Study'}</span></button>
        {mode==='orbit'&&<button onClick={()=>{setPins(!pins);setPanel('')}} aria-pressed={pins}><CircleDot/>{es?'Puntos':'Points'}</button>}
        <button aria-pressed={panel==='layers'} aria-label={es?'Capas':'Layers'} onClick={()=>toggle('layers')}><Layers/></button>
        <button aria-pressed={panel==='sun'} aria-label={es?'Luz solar':'Sunlight'} onClick={()=>toggle('sun')}><Sun/></button>
        {!berlin&&!convent&&<button aria-pressed={panel==='flow'} aria-label={wright?(es?'Caudal':'Flow'):(es?'Ondulación del agua':'Water ripples')} onClick={()=>toggle('flow')}><Waves/></button>}
        <button aria-pressed={panel==='photo'} aria-label={es?'Fotografía':'Photography'} onClick={()=>toggle('photo')}><Camera/></button>
      </div>
      {(wright||convent||berlin)&&near&&walking&&panel!=='study'&&<div className="fw-door">
        <button onClick={()=>scene.current?.toggleDoor(near.id)}><DoorOpen/>
          {es?(near.open?'Cerrar':'Abrir'):(near.open?'Close':'Open')} · {es?near.es:near.en} <kbd>E</kbd>
        </button>
      </div>}
      {panel&&<aside className={'mv-panel'+(panel==='study'?' fw-sheet':'')}>
        {panel==='study'&&<Study {...(berlin?{original}:{})} fox={fox} es={es} surface={surface} onPick={setSurface} onView={id=>{restore();show(id)}} onClose={()=>setPanel('')}/>}
        {panel==='photo'&&<div className="mv-shot">
          <strong>{es?'Fotografía sin interfaz':'Clean photograph'}</strong>
          {[1920,3840].map(size=><button key={size} disabled={photo==='busy'} onClick={()=>capture(size)}><Camera/>PNG · {size} px</button>)}
          {photo==='busy'&&<output>{es?'Renderizando…':'Rendering…'}</output>}
          {photo==='failed'&&<output>{es?'No se pudo guardar. Prueba con 1920 px.':'Capture failed. Try 1920 px.'}</output>}
        </div>}
        {panel==='sun'&&berlin&&<div className="ber-time">{[[9,es?'Mañana':'Morning'],[14,es?'Día':'Day'],[18,es?'Tarde':'Evening'],[19.3,es?'Hora azul':'Blue hour']].map(([time,name])=><button key={time} aria-pressed={hour===time} onClick={()=>setHour(Number(time))}>{name}</button>)}</div>}
        {panel==='sun'&&<label>{es?'Luz solar':'Sunlight'} · {Math.floor(hour)}:{String(Math.round(hour%1*60)).padStart(2,'0')}
          <input type="range" min="6.5" max="19.5" step=".1" value={hour} onChange={e=>setHour(+e.target.value)}/></label>}
        {panel==='flow'&&<label>{wright?(es?'Bear Run · Caudal':'Bear Run · Flow'):(es?'Ondulación':'Ripples')} · {Math.round(flow*100)}%
          <input type="range" min={wright?.3:0} max="1.4" step=".05" value={flow} onChange={e=>setFlow(+e.target.value)}/></label>}
        {panel==='layers'&&<>
          <label>{es?'Despiece':'Explode'}<input type="range" min="0" max="1" step=".01" value={lift} onChange={e=>setLift(+e.target.value)}/></label>
          <label>{es?'Corte horizontal':'Horizontal cut'}<input type="range" min=".03" max="1" step=".01" value={cut} onChange={e=>setCut(+e.target.value)}/></label>
          {(Object.keys(layers) as Layer[]).map(k=><label key={k}><input type="checkbox" checked={layers[k]} onChange={()=>setLayers({...layers,[k]:!layers[k]})}/>{layerNames[k][es?0:1]}</label>)}
          <label><input type="checkbox" checked={clay} onChange={()=>setClay(!clay)}/>{es?'Maqueta':'Clay model'}</label>
          <button onClick={restore}><RotateCcw/>{es?'Restablecer':'Reset'}</button>
        </>}
      </aside>}
      {pins&&mode==='orbit'&&<div ref={pinGroup} className="mv-pins">
        {places.map((p,i)=><button key={p.id} title={p.name} aria-label={p.name} onClick={()=>show(p.id)}>{String(i+1).padStart(2,'0')}<span>{p.name}</span></button>)}
      </div>}
      {current&&mode==='orbit'&&panel!=='study'&&<aside className="mv-place">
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
          <label className="mv-select"><select aria-label={es?'Destinos':'Destinations'} value="" onChange={e=>{visit('walk',undefined,e.target.value);e.currentTarget.blur()}}>
            <option value="" disabled>{es?'Destinos':'Destinations'}</option>
            {Object.keys(destinations).map(k=><option value={k} key={k}>{k==='west'?(es?'Puerta plegable':'Folding door'):views[k]??(es?'Terraza oeste':'West terrace')}</option>)}
          </select><ChevronDown/></label>
          <span className="mv-keys">WASD · {es?'Arrastra para mirar':'Drag to look'}{(wright||convent||berlin)&&(es?' · E Puertas':' · E Doors')}</span>
          <button onClick={()=>visit('guided',0)}><Play/>{label}</button>
        </>}
        {mode!=='orbit'&&<button onClick={()=>show('orbit')}><X/>{es?'Salir':'Exit'}</button>}
      </nav>
      {mode!=='orbit'&&convent&&<TouretteMap level={level} marker={marker} pose={pose.current}/>}
      {mode!=='orbit'&&tug&&<VillaMap level={level} marker={marker} pose={pose.current}/>}
      {mode!=='orbit'&&berlin&&!tug&&<BerlinMap level={level} marker={marker} pose={pose.current}/>}
      {mode!=='orbit'&&!convent&&!berlin&&<MapInset marker={marker} wright={wright} fox={fox} level={level} pose={pose.current}/>}
      {walking&&<div className="mv-pad">{['W','A','S','D'].map((k,i)=>
        <button key={k} aria-label={k} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);scene.current?.tour.press('Key'+k,true)}} onLostPointerCapture={()=>scene.current?.tour.press('Key'+k,false)}>{['↑','←','↓','→'][i]}</button>)}</div>}
    </>}
  </div>
}

export const Farnsworth3DScreen=(props:ModernVisitProps)=><ModernVisitBase {...props} wright={false} fox/>
export const Barcelona3DScreen=(props:ModernVisitProps)=><ModernVisitBase {...props} wright={false}/>
export const Fallingwater3DScreen=(props:ModernVisitProps)=><ModernVisitBase {...props} wright/>

export const Tourette3DScreen=(props:ModernVisitProps)=><ModernVisitBase {...props} wright={false} convent/>

export const Berlin3DScreen=(props:ModernVisitProps)=><ModernVisitBase {...props} wright={false} berlin/>
export const Tugendhat3DScreen=(props:ModernVisitProps)=><ModernVisitBase {...props} wright={false} berlin tug/>
