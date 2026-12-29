import React from 'react'
import {MaterialStudy,type Topic} from './FallingwaterStudy'
import {starts} from '@/three/berlin/navigation'
import plan from '@/three/berlin/plan.json'
const restoration='https://davidchipperfield.com/projects/neue-nationalgalerie-refurbishment'
const drawings='https://cdn.archilovers.com/projects/6f317b60-29f9-4371-8a5c-cf241e0f345d.pdf'
const interior='https://www.smb.museum/fileadmin/website/Presse/Pressematerial/2021/08/14_NNG_Reopening_Interior.pdf'
const detail='https://www.fsbna.com/magazine/renovation-new-national-gallery-chipperfield'
const spk='https://www.spkmagazin.de/en/new-neue-nationalgalerie-from-the-outside-in-part-2.html'
const cloakroom='https://blog.smb.museum/der-besucheranstieg-hat-einen-haken-die-neugestaltung-der-garderobe-in-der-neuen-nationalgalerie/'
const entries:[string,string,string,string,string,string[],string?][]=[
  ['plaza','Explanada de granito','Granite terrace','La escalinata de Potsdamer Straße asciende a una plataforma que contiene otra planta del museo.','From Potsdamer Straße the steps rise onto a terrace containing a second museum level.',['home','granite','grip'],drawings],
  ['support','Pilar cruciforme','Cruciform column','Dos soportes por lado dejan en voladizo los 18 m de cada esquina. Mira cómo se estrechan antes de llegar al apoyo.','Two columns per side leave each corner cantilevered for 18 m. Look up to see the taper and the bearing.',['steel','flange','fascia']],
  ['portal','Puerta giratoria','Revolving door','Desde la terraza activa la puerta y avanza junto a su eje. La fachada queda retranqueada 7,20 m bajo el acero.','Activate the door and step alongside its spindle. The facade sits 7.20 m behind the roof edge.',['glass','black'],drawings],
  ['jointPost','Junta de dilatación','Expansion joint','Tres montantes por fachada absorben dilataciones. El vidrio laminado de seguridad conserva el ritmo original. Detalle esquemático.','Three posts per façade accommodate expansion. Laminated safety glass retains the original rhythm. Schematic detail.',['jointPost'],detail],
  ['hall','Sala de cristal','Glass hall','Las cortinas translúcidas tamizan la luz. La sala se presenta despejada para estudiar las proporciones, sin exposición temporal.','Translucent curtains diffuse daylight. The hall is shown between temporary displays to reveal its proportions.',['drape','smoke'],interior],
  ['roofgrid','Retícula soldada','Welded grid','Dieciocho vanos de 3,60 m forman cada lado de la cubierta de 64,80 m. El entramado trabaja en dos direcciones.','Eighteen 3.60 m bays span each side of the 64.80 m roof. The steel grid works in two directions.',['membrane','lightwell','track','lamp'],drawings],
  ['marble','Núcleos de Tinos','Tinos cores','El veteado del mármol verde marca los dos conductos de instalaciones que atraviesan la sala.','Green marble marks the pair of service shafts in the hall.',['tinos','joint'],interior],
  ['chairs','Sillas Barcelona','Barcelona chairs','La curvatura del acero cromado sostiene los cojines de cuero. Las piezas acompañan las mesas bajas de vidrio.','Curved chrome frames support leather cushions alongside low glass tables.',['leather','chrome'],interior],
  ['desk','Taquilla de la sala','Hall ticket desk','El antiguo guardarropa de la sala superior acoge la venta de entradas. El roble mantiene la continuidad con el interior de Mies.','The former upper cloakroom now houses ticket sales. Oak retains a connection with the original interior.',['oak'],cloakroom],
  ['stairs','Escalera sur','South stair','Baja por el tramo derecho y gira en el descansillo para llegar al vestíbulo inferior.','Descend on the right and turn at the landing to reach the lower foyer.',['rail'],drawings],
  ['foyer','Vestíbulo inferior','Lower foyer','La retícula de pilares reaparece bajo la plataforma. El eje central conduce al jardín.','Below the terrace, a regular grid of columns reappears. The central axis leads to the garden.',['polished'],drawings+'#page=3'],
  ['prints','Sala de obra gráfica','Print gallery','El gabinete de obra gráfica ocupa el extremo oriental, protegido de la luz directa.','The print room occupies the eastern end, protected from direct light.',['cream','ochre','red','green','blue']],
  ['cloak','Guardarropa','Cloakroom','El nuevo guardarropa ocupa el antiguo depósito de pintura. Las taquillas y el mostrador dejan libre el recorrido de las salas.','The cloakroom now occupies the painting store. Lockers and a counter keep circulation through the galleries clear.',['jointStorage'],spk],
  ['cafe','Café','Café','La cafetería atendida sustituye al autoservicio original. El mobiliario ilustra el cambio de uso.','The staffed café replaces the original self-service arrangement. Furnishings illustrate the change of use.',['walnut','brass'],spk],
  ['shop','Librería','Museum shop','La rehabilitación convirtió el antiguo depósito de esculturas en una librería.','The renovation turned the former sculpture store into a museum shop.',['concrete'],spk],
  ['small','Sala intermedia','Small exhibition hall','El espacio se comprime antes de abrirse a la galería occidental.','The space narrows before opening to the west gallery.',['white','slate']],
  ['gallery','Sala de la colección','Collection gallery','Los tabiques expositivos y la moqueta articulan el recorrido. La selección ilustrativa procede del Met de Nueva York.','Partitions and carpet articulate the route. The illustrative selection comes from The Met in New York.',['carpet','plaster'],interior],
  ['garden','Jardín de esculturas','Sculpture garden','La fachada occidental abre la planta inferior al exterior dentro del recinto de granito.','The west facade opens the lower galleries to an outdoor room enclosed in granite.',['earth'],drawings+'#page=3'],
  ['pool','Estanque','Reflecting pool','La lámina de agua prolonga el muro de fondo entre los parterres.','The pool runs along the far wall between planting beds.',['pond'],drawings],
  ['calder','Terraza · Calder','Terrace · Calder','Interpretación de Têtes et Queue. Las chapas se recortan contra la esquina libre del pabellón.','Study of Têtes et Queue. The plates silhouette against the free corner of the pavilion.',['calder'],drawings],
  ['moore','Terraza · Moore','Terrace · Moore','Interpretación de The Archer en el ángulo opuesto de la terraza.','Study of The Archer on the opposite side of the terrace.',['bronze'],drawings]
]
// The original arrangement is documented by room use. Object positions
// within the stores are illustrative, not an inventory of the 1968 collection.
const former:Record<string,[string,string,string,string]>={
  jointPost:['Montante original','Original mullion','El vidrio simple se alojaba en perfiles de acero. Los movimientos térmicos del conjunto contribuyeron a la rotura de paños.','Single glazing was fitted into the steel frame. Thermal movement contributed to broken panes.'],
  desk:['Guardarropa superior','Upper cloakroom','Las prendas se entregaban en la gran sala de vidrio. Las perchas ilustran el uso original de los mostradores.','Coats were handed in upstairs in the glass hall. The hangers illustrate the original use of the counters.'],
  shop:['Depósito de esculturas','Sculpture store','Espacio de reserva, sin acceso público en 1968. Las cajas ilustran su uso antes de convertirse en librería.','Closed to visitors in 1968. The crates illustrate how the space was used before it became a bookshop.'],
  cloak:['Depósito de pintura','Painting store','Almacén de obras antes del traslado de las reservas. Los bastidores son una interpretación del uso de la sala.','Storage for the collection before the depot moved. The picture racks are an interpretation.'],
  cafe:['Sala de refrigerios','Refreshment room','En los primeros años los visitantes se servían en máquinas expendedoras. Su diseño es orientativo.','Early visitors used vending machines. Their design here is illustrative.']
}
const version=(original:boolean)=>entries.map((row):typeof row=>{
  const [id,,,,,keys,url]=row
  return original&&former[id]?[id,...former[id],keys,url]:row
})
const items=(original:boolean):Topic[]=>version(original).map(([view,es,en,a,b,keys,url])=>({view,keys:keys.length?keys:[view],url:url??restoration,title:[es,en],detail:[a,b]}))
export const berlinPlaces=(es:boolean,original=false)=>version(original).map(([id,n,t,a,b])=>{
  const {x,z,level}=starts[id]
  return {id,name:es?n:t,description:es?a:b,at:[x,level!+1,z] as [number,number,number]}
})
export function BerlinStudy({fox,original=false,...props}:Omit<React.ComponentProps<typeof MaterialStudy>,'place'|'source'|'items'>&{fox:boolean;original?:boolean}){
  return <MaterialStudy {...props} place="BERLIN" source={url=>url===detail?'FSB':url===spk?'SPK':url===interior||url===cloakroom?'Staatliche Museen zu Berlin':'David Chipperfield Architects'} items={items(original)}/>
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
