import React from 'react'
import {MaterialStudy,type Topic} from './FallingwaterStudy'
import {starts} from '@/three/tourette/navigation'
import plan from '@/three/tourette/plan.json'
const flc='https://www.fondationlecorbusier.fr/oeuvre-architecture/realisations-couvent-sainte-marie-de-la-tourette-eveux-sur-larbresle-france-1953-1960/'
const plans='https://designpracticegroup.com/wp-content/uploads/2025/12/switzerlandkompendium.pdf#page=4'
const section='https://archilio.fr/wp-content/uploads/2018/11/p047_le_couvent_de_la_tourette__lea_eur_corbusier_.pdf#page=16'
const entries:[string,string,string,string,string,string[],string?][]=[
  ['valley','Ladera y pilotis','Slope and pilotis','Sigue la línea horizontal de la cubierta. Hacia el valle, los pilares liberan la planta inferior y dejan pasar el terreno bajo las alas.','Trace the horizontal roofline. As the ground falls, concrete supports lift the wings above the meadow.',['home','beton','brut'],plans],
  ['approach','Puente de entrada','Entrance bridge','El puente enlaza el camino alto con la planta de estudio. En Recorrer, toca la puerta o pulsa E para entrar.','The bridge connects the upper path to the study floor. In Walk mode, tap the door or press E to enter.',['steel']],
  ['hall','Vestíbulo','Entrance hall','Gira hacia el sur. La circulación interior sigue el borde del patio y da acceso al oratorio.','Turn south. The passage follows the edge of the courtyard past the oratory.',['white']],
  ['oratory','Oratorio','Oratory','Busca la luz cenital. La pirámide recorta una abertura cuadrada sobre este pequeño espacio de oración.','Look up. The truncated pyramid frames a square of sky above this intimate space for prayer.',['frost']],
  ['library','Biblioteca','Library','Las estanterías bajas dejan leer la continuidad de la sala. El mobiliario se interpreta a partir del programa.','Low shelves preserve long views through the room. Furniture is an interpretation of its use.',['book','oak'],plans],
  ['classroom','Aula del ala oeste','West classroom','Observa cómo cambia la densidad de los montantes al desplazarte junto a las ventanas.','See how the spacing of the mullions changes as you move along the windows.',['black']],
  ['passage','Corredor de celdas','Cell passage','Las dos plantas de habitación miran al exterior. Una franja de luz sobre el patio orienta el camino hasta cada celda.','Rooms on both residential floors face out. A ribbon window looking onto the courtyard lights the passage.',['floor']],
  ['cell','Celda · Modulor','Cell · Modulor','Desde la puerta se suceden el lavabo, el armario, la cama y el puesto de trabajo junto a la logia. Compara los dos anchos de celda.','Follow the sequence from basin and wardrobe to bed and desk by the loggia. Compare the two cell widths.',['birch','linen','walnut']],
  ['loggia','Logia individual','Private loggia','El vuelo de la losa y las paredes laterales enmarcan el paisaje y protegen el hueco de la celda.','The projecting slab and side walls frame the landscape and shelter the window.',['green','orange']],
  ['roof','Terraza de meditación','Meditation terrace','El parapeto alto acota la vista del valle. La cubierta ofrece otra forma de paseo al aire libre.','The tall parapet limits views of the valley. The roof provides another open-air promenade.',['roof','gravel']],
  ['atrium','Cruce de los conductos','Crossing of the passages','Las galerías acristaladas atraviesan el patio en cruz y conectan la vida común con la iglesia.','Glazed corridors cross the courtyard, linking communal life to the church.',['inox'],plans],
  ['refectory','Refectorio · Xenakis','Refectory · Xenakis','Los paños ondulatorios alternan luces estrechas y anchas. El ritmo de esta reconstrucción aproxima el dibujo de fachada.','The undulating glass screens alternate narrow and wide bays. This model approximates their rhythm.',['glass']],
  ['chapter','Sala capitular','Chapter room','El capítulo y el refectorio comparten la planta inferior del ala oeste.','The chapter room and refectory share the lower floor of the west wing.',['lamp'],plans],
  ['church','Iglesia · Coro','Church · Choir','Las filas de asientos enfrentadas se sitúan en la penumbra. Las ranuras de color acompañan la mirada hacia el altar.','Opposing rows of choir stalls sit in shadow. Coloured slits draw the eye towards the altar.',['slate','red'],section],
  ['altar','Altar mayor','High altar','Sobre el basamento oscuro destaca la mesa clara. Al norte se abre la cripta y al sur la sacristía.','A pale altar stands on a dark base. The crypt opens to the north and the sacristy to the south.',['altar'],section],
  ['sacristy','Sacristía','Sacristy','Pequeñas perforaciones inclinadas iluminan la estancia. Baja por la escalera para pasar bajo el santuario.','Small angled scoops light the room. Take the stairs to pass under the sanctuary.',['glowGold','yellow'],section],
  ['crypt','Cripta · Cañones de luz','Crypt · Light cannons','Tres grandes captadores inclinados dirigen luz hacia los altares. El color procede de la reflexión sobre sus superficies interiores.','Three large angled scoops direct daylight to the altars. Their painted surfaces tint the reflected light.',['glowBlue','glowRed','blue'],section],
  ['kitchen','Cocina','Kitchen','Bajo el comedor se sitúa el nivel de servicio. Su distribución y equipamiento son aproximados.','The service level sits below the dining room. Its layout and equipment are approximate.',[],section]
]
const items:Topic[]=entries.map(([view,es,en,a,b,keys,url])=>({view,keys:keys.length?keys:[view],url:url??flc,title:[es,en],detail:[a,b]}))
export const conventPlaces=(es:boolean)=>entries.map(([id,n,t,a,b])=>{
  const {x,z,level}=starts[id]
  return {id,name:es?n:t,description:es?a:b,at:[x,level!+1,z] as [number,number,number]}
})
export function TouretteStudy({fox,...props}:Omit<React.ComponentProps<typeof MaterialStudy>,'place'|'source'|'items'>&{fox:boolean}){
  return <MaterialStudy {...props} place="ÉVEUX" source={url=>url===flc?'Fondation Le Corbusier':url===plans?'Design Practice Group':'Éditions Parenthèses'} items={items}/>
}
export function TouretteMap({level,marker,pose}:{level:number;marker:React.RefObject<SVGGElement>;pose:string}){
  const y=[-9,-6.75,-4.5,0,3.9,6.45,9].reduce((a,b)=>Math.abs(a-level)<Math.abs(b-level)?a:b)
  return <svg className="mv-map" viewBox="-50 -48 104 92" aria-hidden>
    <path d="M33 -46V42" stroke="#766952" strokeWidth="4"/>
    {plan.floors.filter(r=>Math.abs(r[4]-y)<1.5).map(([x,z,a,b],i)=><rect key={i} x={x} y={z} width={a-x} height={b-z} fill="#d2c19e"/>)}
    {plan.walls.filter(r=>r[4]<y+1.48&&r[5]>y+.6).map(([x,z,a,b],i)=><rect key={i} x={x} y={z} width={Math.max(.4,a-x)} height={Math.max(.4,b-z)} fill="#40372e"/>)}
    {plan.stairs.filter(r=>r[4]<=y&&r[5]>=y||r[4]>=y&&r[5]<=y).map(([x,z,a,b],i)=><rect key={i} x={x} y={z} width={a-x} height={b-z} fill="#b26433"/>)}
    <text x="-47" y="40" fontSize="6" fill="#f3ddb0">{y>0?'+':''}{y} m</text>
    <g ref={marker} transform={pose}><path d="M0 -4L3 3L0 2L-3 3Z" stroke="#372712" strokeWidth=".66" fill="#fff"/></g>
  </svg>
}