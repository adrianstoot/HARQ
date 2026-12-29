import React from 'react'
import {MaterialStudy,type Topic} from './FallingwaterStudy'
import {starts} from '@/three/tugendhat/navigation'
import plan from '@/three/tugendhat/plan.json'
const restoration='https://www.vilatugendhat.cz/en/about-the-house/dum/'
const drawings='https://whc.unesco.org/uploads/nominations/1052.pdf'
const version=(former:boolean):[string,string,string,string,string,string[],string?][]=>[
  ['street','Černopolní · Acceso','Černopolní · Approach','Entra por la planta de dormitorios. La ladera oculta el salón y las instalaciones. Las dimensiones secundarias y el entorno se han aproximado a partir de planos y fotos.','Enter at bedroom level. The slope conceals the living and mechanical floors. Secondary dimensions and surroundings are approximations based on plans and photos.',['home','plaster'],drawings],
  ['entry','Entrada de vidrio curvo','Curved glass entrance','La pantalla de vidrio opalino sigue el giro de la escalera. Pulsa E junto a la puerta.','The milky glass follows the turn of the staircase. Press E near the door.',['milk']],
  ['stairs','Escalera de travertino','Travertine stairs','El travertino une vestíbulo, peldaños y terrazas. Sigue la curva hasta que se abra la vista al jardín.','Travertine links the entrance, stair treads and terraces. Follow the curve until the garden appears.',['travertine']],
  ['suite','Dormitorio de Grete','Grete’s room','Los dormitorios de los padres se abren a la terraza superior. El mobiliario es una interpretación.','The parents’ rooms open onto the upper terrace. The furniture is an interpretation.',['oak']],
  ['terrace','Terraza infantil','Children’s terrace','El banco curvo y la pérgola delimitan el espacio de juego sobre la cubierta del salón.','A curved bench and pergola define the play area above the living room.',['awning']],
  ['hall','Pilares cruciformes','Cruciform columns','La retícula de acero de 4,90 × 5,50 m libera los cerramientos. Busca el reflejo del jardín en las fundas cromadas.','The 4.90 × 5.50 m steel frame frees the walls. Look for the garden reflected in the chrome casings.',['chrome'],drawings],
  ['dining','Comedor · Macasar','Dining · Macassar',former?'En 1985 un zócalo de veta horizontal compensó la altura de la nueva chapa. El suelo era de PVC.':'El ébano recuperado vuelve a envolver la mesa. Cambia a 1985 y compara la dirección de la veta en la base.',former?'In 1985 a horizontal veneer plinth made up for shorter panels. PVC covered the floor.':'Recovered ebony once again wraps around the table. Switch to 1985 to compare the direction of grain at the base.',['macassar','skirt','pear','pvc']],
  ['onyx','Muro de ónice','Onyx wall','El tabique separa el estar del despacho sin tocar la fachada. El veteado del modelo es representativo.','The partition separates the sitting area and study without meeting the façade. Stone veining is illustrative.',['onyx']],
  ['salon','Butacas y tejidos','Chairs and textiles','Acero, cuero verde, terciopelo rojo y lana definen áreas de estancia. Mies trabajó con Lilly Reich y Sergius Ruegenberg.','Steel, green leather, ruby velvet and wool define seating areas. Mies worked with Lilly Reich and Sergius Ruegenberg.',['green','silver','ruby','rug','leather','tableGlass','lino']],
  ['study','Biblioteca','Library','Detrás del ónice, las estanterías y la mesa organizan el despacho junto al jardín de invierno.','Behind the onyx, shelving and a desk define the study beside the winter garden.',['rust','lamp']],
  ['glass','Ventanas retráctiles','Retractable windows',former?'La junta central de silicona unía dos vidrios. Pulsa E junto al ventanal para bajarlo.':'En el salón y el comedor dos paños bajan al sótano. Pulsa E junto al vidrio. En 1985 cada paño tenía una junta central.',former?'A silicone joint joined two panes. Press E beside the window to lower it.':'Two panes descend into the basement. Press E at the window. In 1985 each pane had a central joint.',['glass','seal']],
  ['winter','Jardín de invierno','Winter garden','Las plantas se alojan en una franja acristalada junto al salón y la biblioteca.','A glazed strip beside the living room and library shelters plants.',['terracotta','silk']],
  ['opal','Vidrio retroiluminado','Illuminated glass','El vidrio opalino oculta la luz eléctrica y da al rincón detrás del comedor una iluminación difusa.','An illuminated glass screen gives the smaller seating area behind the dining room a soft light.',['glow','charcoal']],
  ['kitchen','Cocina','Kitchen','El ala de servicio conecta con el comedor por un paso independiente. Los equipos se muestran de forma esquemática.','The service wing has a separate passage to the dining room. Appliances are schematic.',['porcelain']],
  ['balcony','Bajada al jardín','Garden stairs','Sal desde el comedor y baja la escalera exterior de travertino.','Leave the dining room and descend the exterior travertine stairs.',['steel']],
  ['garden','Fachada suroeste','Southwest façade','Desde el césped se leen las tres plantas y el escalonamiento de las terrazas.','The three levels and the stepping terraces are visible from the lawn.',['cement']],
  ['motor','Sala de motores','Machine room','Los motores recogen las ventanas en el nivel inferior. Se han simplificado los cables y tambores.','Motors retract the windows into the lower level. Cables and drums are schematic.',['joint']]
]
const items=(original:boolean):Topic[]=>version(original).map(([view,es,en,a,b,keys,url])=>({view,keys:keys.length?keys:[view],url:url??restoration,title:[es,en],detail:[a,b]}))
export const villaPlaces=(es:boolean,original=false)=>version(original).map(([id,n,t,a,b])=>{
  const {x,z,level}=starts[id]
  return {id,name:es?n:t,description:es?a:b,at:[x,level!+1,z] as [number,number,number]}
})
export function VillaStudy({fox,original=false,...props}:Omit<React.ComponentProps<typeof MaterialStudy>,'place'|'source'|'items'>&{fox:boolean;original?:boolean}){
  return <MaterialStudy {...props} place="BRNO" source={url=>url===drawings?'UNESCO':'Vila Tugendhat'} items={items(original)}/>
}
export function VillaMap({level,marker,pose}:{level:number;marker:React.RefObject<SVGGElement>;pose:string}){
  const y=[-3.26,0,3.7].reduce((a,b)=>Math.abs(a-level)<Math.abs(b-level)?a:b)
  return <svg className="mv-map" viewBox="-26 -21 48 52" aria-hidden>
    <path d="M-25 -17H22" stroke="#766952" strokeWidth="4"/>
    {plan.floors.filter(r=>Math.abs(r[4]-y)<1.5).map(([x,z,a,b],i)=><rect key={i} x={x} y={z} width={a-x} height={b-z} fill="#d2c19e"/>)}
    {plan.walls.filter(r=>r[4]<y+1.48&&r[5]>y+.6).map(([x,z,a,b],i)=><rect key={i} x={x} y={z} width={Math.max(.4,a-x)} height={Math.max(.4,b-z)} fill="#40372e"/>)}
    {plan.stairs.filter(r=>r[4]<=y&&r[5]>=y||r[4]>=y&&r[5]<=y).map(([x,z,a,b],i)=><rect key={i} x={x} y={z} width={a-x} height={b-z} fill="#b26433"/>)}
    <text x="-22" y="25" fontSize="2.8" fill="#f3ddb0">{y>0?'+':''}{y} m</text>
    <g ref={marker} transform={pose}><path d="M0 -2L1.33 1.33L0 .76L-1.33 1.33Z" stroke="#372712" strokeWidth=".25" fill="#fff"/></g>
  </svg>
}
