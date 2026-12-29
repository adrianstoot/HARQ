import React from 'react'
import { ArrowUpRight, Crosshair, X } from 'lucide-react'

const history='https://fallingwater.org/preservation-history/'
const facts='https://fallingwater.org/media-resources/fallingwater-facts/'
const archive='https://www.loc.gov/item/pa1690/'
export type Topic={keys:string[]; title:[string,string]; detail:[string,string]; view:string; url:string}
const topics:Topic[]=[
  {keys:['home'],view:'living',url:facts,title:['La casa de los Kaufmann','The Kaufmann home'],
    detail:['Edgar J. y Liliane Kaufmann y su hijo Edgar jr. compartieron este refugio de fin de semana en Bear Run. Wright lo proyectó en 1935. En 1963 Edgar jr. confió la casa a la Western Pennsylvania Conservancy.',
      'Edgar J. and Liliane Kaufmann and their son Edgar jr. shared this weekend retreat on Bear Run. Wright designed it in 1935. In 1963 Edgar jr. entrusted the house to the Western Pennsylvania Conservancy.']},
  {keys:['ochre'],view:'detail',url:history,title:['Hormigón en voladizo','Cantilevered concrete'],
    detail:['El peso de la terraza flexiona las vigas hacia abajo. Cerca del apoyo, la cara superior trabaja a tracción. Para frenar la deformación se anclaron tendones a los pilares y se tensaron junto a tres vigas principales del salón.',
      'The terrace bends the beams downwards. Near the support, the top face is in tension. To arrest deflection, steel tendons were anchored to the piers and tensioned alongside three primary living room beams.']},
  {keys:['sandstone','mortar'],view:'hearth',url:history,title:['Arenisca de Pottsville','Pottsville sandstone'],
    detail:['Las piedras de una cantera cercana sobresalen hasta unos 10 cm del mortero. Sus sombras reproducen en el muro los estratos de la garganta. En el hogar se distingue el afloramiento natural.',
      'Locally quarried stones project up to about four inches beyond the mortar. Their shadows echo the rock ledges of the ravine. Look for exposed bedrock at the hearth.']},
  {keys:['flag','rock'],view:'living',url:history,title:['Losas y roca viva','Flagstone and bedrock'],
    detail:['Las lajas se ajustan a la roca del hogar y siguen hacia la terraza. La cera del interior devuelve la luz de las ventanas. En 2001 se numeraron 557 piezas del salón para levantarlas y recolocarlas tras el refuerzo.',
      'The paving fits around the hearth boulder and continues onto the terrace. Interior wax reflects the window light. In 2001, 557 stones were numbered for removal and reassembly after structural work.']},
  {keys:['glass','red','black','brass','bronze'],view:'upper',url:facts,title:['Acero y vidrio','Steel and glass'],
    detail:['El acero pintado en rojo Cherokee dibuja una trama fina bajo el borde ocre del hormigón. Abre la puerta plegable de la terraza oeste y observa cómo se recoge el cerramiento en los extremos.',
      'Cherokee red steel profiles trace a fine grid beneath the light ochre concrete edge. Open the west terrace folding door to see how its leaves stack at the jambs.']},
  {keys:['wood','book','glow'],view:'study',url:archive,title:['Nogal y mobiliario fijo','Walnut and built-ins'],
    detail:['El nogal negro enlaza estantes, camas y escritorios a medida. Sigue la veta horizontal en el mobiliario y compara su dirección con las hiladas del muro. Los planos y fotografías HABS documentan estas piezas.',
      'Black walnut connects fitted shelves, beds and desks. Trace the horizontal grain of the joinery and compare it with the masonry courses. The HABS survey records this furniture.']},
  {keys:['linen','ochreCloth','rust','rug','leather','orange','cream','blue','green'],view:'sitting',url:archive,title:['El salón a ras de ventana','The living room at sill level'],
    detail:['Los asientos bajos dejan la vista libre hacia el bosque. Las texturas de lino, el tapizado y los objetos que ves son interpretaciones para esta visita. Compara el conjunto con las fotografías del archivo.',
      'Low seating keeps the view to the woods open. Linen, upholstery and loose objects are interpretations for this visit. Compare the room with the archival photographs.']},
  {keys:['quarry','grout'],view:'kitchen',url:history,title:['El suelo de cocina','The kitchen floor'],
    detail:['En la cocina se eligieron baldosas de nueve pulgadas para facilitar la limpieza. En 1988 se reprodujeron el formato y el rojo del pavimento original con vinilo.',
      'Nine-inch kitchen tiles made cleaning easier. In 1988, replacement vinyl tiles matched the original format and red colour.']},
  {keys:['cork','enamel','mirror','chrome'],view:'bath',url:history,title:['Corcho en el baño','Cork in the bathroom'],
    detail:['Edgar Kaufmann jr. sugirió sustituir la piedra fría bajo los pies. Las baldosas de corcho amortiguan el ruido. En los suelos recibieron cera y en los muros se conservaron al natural.',
      'Edgar Kaufmann jr. suggested a warmer alternative to stone underfoot. Cork tiles absorb sound. The floors were waxed while the wall tiles kept their natural finish.']},
  {keys:['stream'],view:'water',url:archive,title:['Una escalera suspendida','A suspended stair'],
    detail:['Desde el salón, sigue los tirantes de acero hasta los peldaños de hormigón. El último descanso queda sobre Bear Run. Prueba a cambiar el caudal para leer la diferencia entre la corriente y el remanso.',
      'Follow the steel hangers from the living room to the concrete steps. The landing hovers over Bear Run. Adjust the flow to compare the current with the plunge pool.']}
]
export function MaterialStudy({es,surface,onPick,onView,onClose,items:topics,place,source}:{
  items:Topic[];place:string;source?:(url:string)=>string;
  es:boolean;surface:string;onPick:(key:string)=>void;onView:(view:string)=>void;onClose:()=>void
}){
  const n=es?0:1, item=topics.find(t=>t.keys.includes(surface))??topics[0]
  return <section className="fw-notes">
    <button className="mv-close" onClick={onClose} aria-label={es?'Cerrar':'Close'}><X/></button>
    <small>{place}　 /　{String(topics.indexOf(item)+1).padStart(2,'0')} · {topics.length}</small>
    <h2 aria-live="polite">{item.title[n]}</h2>
    <p>{item.detail[n]}</p>
    <div className="fw-links">
      <button onClick={()=>onView(item.view)}>{es?'Ver detalle':'View detail'} <ArrowUpRight/></button>
      <a href={item.url} target="_blank" rel="noreferrer">{source?source(item.url):item.url===archive?'HABS PA-5346':'Fallingwater.org'} ↗</a>
    </div>
    <select aria-label={es?'Tema de estudio':'Study topic'} value={item.keys[0]} onChange={e=>onPick(e.target.value)}>
      {topics.map(t=><option key={t.keys[0]} value={t.keys[0]}>{t.title[n]}</option>)}
    </select>
    <div className="fw-probe"><Crosshair size={15}/>{es?'Toca una superficie del modelo':'Select a surface on the model'}</div>
  </section>
}

export function FallingwaterStudy(props:Omit<React.ComponentProps<typeof MaterialStudy>,'place'|'source'|'items'>){
  return <MaterialStudy {...props} items={topics} place="BEAR RUN"/>
}
