import React from 'react'
import {MaterialStudy,type Topic} from './FallingwaterStudy'
import {starts} from '@/three/berlin/navigation'
import plan from '@/three/berlin/plan.json'
const restoration='https://davidchipperfield.com/projects/neue-nationalgalerie-refurbishment'
const drawings='https://cdn.archilovers.com/projects/6f317b60-29f9-4371-8a5c-cf241e0f345d.pdf'
const interior='https://www.smb.museum/fileadmin/website/Presse/Pressematerial/2021/08/14_NNG_Reopening_Interior.pdf'
const entries:[string,string,string,string,string,string[],string?][]=[
  ['plaza','Explanada de granito','Granite terrace','La escalinata de Potsdamer Straße asciende a una plataforma que contiene otra planta del museo.','From Potsdamer Straße the steps rise onto a terrace containing a second museum level.',['home','granite','grip'],drawings],
  ['support','Pilar cruciforme','Cruciform column','Dos soportes por lado dejan en voladizo los 18 m de cada esquina. Mira cómo se estrechan antes de llegar al apoyo.','Two columns per side leave each corner cantilevered for 18 m. Look up to see the taper and the bearing.',['steel','flange','fascia']],
  ['portal','Puerta giratoria','Revolving door','Desde la terraza activa la puerta y avanza junto a su eje. La fachada queda retranqueada 7,20 m bajo el acero.','Activate the door and step alongside its spindle. The facade sits 7.20 m behind the roof edge.',['glass','black'],drawings],
  ['hall','Sala de cristal','Glass hall','Las cortinas translúcidas tamizan la luz. La sala se presenta despejada para estudiar las proporciones, sin exposición temporal.','Translucent curtains diffuse daylight. The hall is shown between temporary displays to reveal its proportions.',['drape','smoke'],interior],
  ['roofgrid','Retícula soldada','Welded grid','Dieciocho vanos de 3,60 m forman cada lado de la cubierta de 64,80 m. El entramado trabaja en dos direcciones.','Eighteen 3.60 m bays span each side of the 64.80 m roof. The steel grid works in two directions.',['membrane','lightwell','track','lamp'],drawings],
  ['marble','Núcleos de Tinos','Tinos cores','El veteado del mármol verde marca los dos conductos de instalaciones que atraviesan la sala.','Green marble marks the pair of service shafts in the hall.',['tinos','joint'],interior],
  ['chairs','Sillas Barcelona','Barcelona chairs','La curvatura del acero cromado sostiene los cojines de cuero. Las piezas acompañan las mesas bajas de vidrio.','Curved chrome frames support leather cushions alongside low glass tables.',['leather','chrome'],interior],
  ['stairs','Escalera sur','South stair','Baja por el tramo derecho y gira en el descansillo para llegar al vestíbulo inferior.','Descend on the right and turn at the landing to reach the lower foyer.',['rail'],drawings],
  ['foyer','Vestíbulo inferior','Lower foyer','La retícula de pilares reaparece bajo la plataforma. El eje central conduce al jardín.','Below the terrace, a regular grid of columns reappears. The central axis leads to the garden.',['polished'],drawings+'#page=3'],
  ['prints','Sala de obra gráfica','Print gallery','El gabinete de obra gráfica ocupa el extremo oriental, protegido de la luz directa.','The print room occupies the eastern end, protected from direct light.',['cream','ochre','red','green','blue']],
  ['cafe','Café','Café','Las superficies de madera y el mostrador definen el espacio de descanso junto a la escalera sur.','Timber surfaces and a counter define the rest area near the south staircase.',['walnut','brass'],interior],
  ['shop','Librería','Museum shop','La rehabilitación convirtió el antiguo depósito de esculturas en una librería.','The renovation turned the former sculpture store into a museum shop.',['oak','concrete'],drawings+'#page=3'],
  ['small','Sala intermedia','Small exhibition hall','El espacio se comprime antes de abrirse a la galería occidental.','The space narrows before opening to the west gallery.',['white','slate']],
  ['gallery','Sala de la colección','Collection gallery','Los tabiques expositivos y la moqueta articulan el recorrido. Las obras mostradas son composiciones de estudio.','Partitions and carpet articulate the route. The artworks are illustrative studies.',['carpet','plaster'],interior],
  ['garden','Jardín de esculturas','Sculpture garden','La fachada occidental abre la planta inferior al exterior dentro del recinto de granito.','The west facade opens the lower galleries to an outdoor room enclosed in granite.',['earth'],drawings+'#page=3'],
  ['pool','Estanque','Reflecting pool','La lámina de agua prolonga el muro de fondo entre los parterres.','The pool runs along the far wall between planting beds.',['pond'],drawings],
  ['calder','Terraza · Calder','Terrace · Calder','Interpretación de Têtes et Queue. Las chapas se recortan contra la esquina libre del pabellón.','Study of Têtes et Queue. The plates silhouette against the free corner of the pavilion.',['calder'],drawings],
  ['moore','Terraza · Moore','Terrace · Moore','Interpretación de The Archer en el ángulo opuesto de la terraza.','Study of The Archer on the opposite side of the terrace.',['bronze'],drawings]
]
const items:Topic[]=entries.map(([view,es,en,a,b,keys,url])=>({view,keys:keys.length?keys:[view],url:url??restoration,title:[es,en],detail:[a,b]}))
export const berlinPlaces=(es:boolean)=>entries.map(([id,n,t,a,b])=>{
  const {x,z,level}=starts[id]
  return {id,name:es?n:t,description:es?a:b,at:[x,level!+1,z] as [number,number,number]}
})
export function BerlinStudy({fox,...props}:Omit<React.ComponentProps<typeof MaterialStudy>,'place'|'source'|'items'>&{fox:boolean}){
  return <MaterialStudy {...props} place="BERLIN" source={url=>url===interior?'Staatliche Museen zu Berlin':'David Chipperfield Architects'} items={items}/>
}
export function BerlinMap({level,marker,pose}:{level:number;marker:React.RefObject<SVGGElement>;pose:string}){
  const y=[-5.6,0].reduce((a,b)=>Math.abs(a-level)<Math.abs(b-level)?a:b)
  return <svg className="mv-map" viewBox="-80 -58 150 122" aria-hidden>
    <path d="M61 -52V55" stroke="#766952" strokeWidth="4"/>
    {plan.floors.filter(r=>Math.abs(r[4]-y)<1.5).map(([x,z,a,b],i)=><rect key={i} x={x} y={z} width={a-x} height={b-z} fill="#d2c19e"/>)}
    {plan.walls.filter(r=>r[4]<y+1.48&&r[5]>y+.6).map(([x,z,a,b],i)=><rect key={i} x={x} y={z} width={Math.max(.4,a-x)} height={Math.max(.4,b-z)} fill="#40372e"/>)}
    {plan.stairs.filter(r=>r[4]<=y&&r[5]>=y||r[4]>=y&&r[5]<=y).map(([x,z,a,b],i)=><rect key={i} x={x} y={z} width={a-x} height={b-z} fill="#b26433"/>)}
    <text x="-74" y="62" fontSize="6" fill="#f3ddb0">{y>0?'+':''}{y} m</text>
    <g ref={marker} transform={pose}><path d="M0 -6L4 4L0 2L-4 4Z" stroke="#372712" strokeWidth=".66" fill="#fff"/></g>
  </svg>
}
