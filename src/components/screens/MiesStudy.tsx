import React from 'react'
import { MaterialStudy, type Topic } from './FallingwaterStudy'

const foundation='https://miesbcn.com/the-pavilion/'
const plan='https://www.loc.gov/resource/hhh.il0323.sheet/?sp=3'
const habs='https://www.loc.gov/item/il0323/'
const flood='https://www.nps.gov/articles/000/the-farnsworth-house.htm'
const bcn:Topic[]=[
  {keys:['home'],view:'aerial',url:foundation,title:['Dos estanques, una plataforma','Two pools, one podium'],
    detail:['Mies van der Rohe y Lilly Reich proyectaron el pabellón alemán para la Exposición de 1929. El edificio que se visita hoy es la reconstrucción de 1986. Sigue el giro entre la escalera y la sala.','Mies van der Rohe and Lilly Reich designed the German pavilion for the 1929 exhibition. Today’s pavilion was rebuilt in 1986. Trace the turn from the stairs to the hall.']},
  {keys:['travertine','joint','oak'],view:'bench',url:foundation,title:['Travertino romano','Roman travertine'],
    detail:['Las juntas del pavimento dibujan una retícula que continúa desde el borde del agua hasta el espacio cubierto. Compara el ritmo del banco y el del muro que lo acompaña.','Paving joints trace a grid from the water’s edge into the hall. Compare the rhythm of the bench with the wall behind it.']},
  {keys:['chrome','plaster','zinc','membrane'],view:'column',url:foundation,title:['Pilar cruciforme','Cruciform column'],
    detail:['Desactiva los cerramientos en Capas. Se distinguen dos filas de cuatro pilares de acero. El revestimiento cromado refleja fragmentos del jardín y de los muros desplazados.','Hide the envelope under Layers to see two rows of four steel columns. Chrome cladding reflects pieces of the garden and the offset walls.']},
  {keys:['onyx'],view:'detail',url:foundation,title:['Ónice del Atlas','Atlas onyx'],
    detail:['La veta dorada cambia de dirección al abrir las placas en espejo. En la visita se interpreta ese corte sobre un dibujo de piedra generado para el modelo.','Golden veining reverses across the bookmatched slabs. The pattern is an interpretation made for this model.']},
  {keys:['alpine','milk','aqua','smoke','clear','gasket'],view:'gallery',url:foundation,title:['Luz y mármol alpino','Light and Alpine marble'],
    detail:['El vidrio opalino difunde la luz. El mármol verde de los Alpes la devuelve en un reflejo más definido. Rodea el extremo libre del muro para comparar ambas superficies.','Opal glass diffuses light while Alpine marble gives a more defined reflection. Walk around the end of the screen and compare the two.']},
  {keys:['leather','seam','velvet','rug','charcoal'],view:'detail',url:foundation,title:['La silla Barcelona','Barcelona chair'],
    detail:['Observa el cruce del bastidor de acero, las cinchas del respaldo y los botones del cuero. La alfombra delimita una estancia sin levantar otro muro.','Inspect the steel frame, back straps and leather buttons. The rug marks out a room without adding a wall.']},
  {keys:['tinos','bronze','basalt'],view:'morgen',url:foundation,title:['El Alba y el mármol griego','Dawn and Greek marble'],
    detail:['La figura de Georg Kolbe aparece frente al mármol verde de Tinos. Observa cómo cambia su silueta al acercarte por el borde del estanque. El bronce está remodelado a mano para la visita.','Georg Kolbe’s figure stands against green Tinos marble. Follow its silhouette along the pool edge. The bronze is a hand-modelled interpretation.']},
  {keys:['pool','pebbles'],view:'court',url:foundation,title:['Reflejo rasante','Grazing reflection'],
    detail:['Desde arriba se distingue el lecho. Al bajar la mirada hasta casi rozar la superficie, el reflejo gana intensidad. Prueba a dejar la ondulación a cero.','From above you can see the bed. Lower the camera close to the surface and the reflection grows stronger. Try setting the ripples to zero.']}
]
const house:Topic[]=[
  {keys:['home'],view:'aerial',url:habs,title:['La casa de Edith Farnsworth','Edith Farnsworth House'],
    detail:['Edith Farnsworth encargó a Mies van der Rohe un refugio de fin de semana en Plano. Las vistas siguen los planos HABS. El mobiliario y la vegetación son interpretativos.','Edith Farnsworth commissioned a weekend retreat in Plano. This model follows HABS drawings, with interpretive furnishings and planting.']},
  {keys:['steel','plaster','gravel','joint'],view:'detail',url:habs,title:['Ocho pilares exteriores','Eight exterior columns'],
    detail:['El acero blanco dibuja el borde de las losas. Sigue cada pilar exterior desde el terreno hasta la cubierta y busca el vuelo que queda al final.','White steel traces the slab edges. Follow a column from the ground to the roof and look for the cantilever at the end.']},
  {keys:['travertine'],view:'terrace',url:plan,title:['Dos tramos de travertino','Two travertine flights'],
    detail:['La primera escalera desemboca en una plataforma descubierta. La segunda alcanza el porche, donde la cubierta anticipa el espacio interior.','The first stair leads to the open deck. The second reaches the porch, where the roof anticipates the interior.']},
  {keys:['clear','linen'],view:'porch',url:habs,title:['El límite de vidrio','The glass perimeter'],
    detail:['La línea del vidrio se retrasa respecto al extremo de la cubierta. Compara los reflejos con la trama opaca de los pliegues de las cortinas.','The glass is set back from the roof edge. Compare its reflections with the opaque folds of the curtains.']},
  {keys:['wood','teak','enamel','chrome'],view:'kitchen',url:plan,title:['El núcleo de servicios','Service core'],
    detail:['En el plano, la cocina mira al norte y el hogar al sur. Los dos baños ocupan los extremos. La madera de primavera del original se aproxima aquí con una textura de chapa teñida.','The kitchen faces north and the hearth south, with bathrooms at either end. A tinted veneer texture approximates the original primavera wood.']},
  {keys:['black','brass','leather','glow','rug','seam','green','ochre','charcoal'],view:'living',url:plan,title:['Habitar la planta libre','Living in the open plan'],
    detail:['Prueba a rodear el núcleo central. Los asientos, las alfombras y el armario exento delimitan el estar y el dormitorio.','Circle the core. Seating, rugs and the freestanding wardrobe distinguish the living and sleeping areas.']},
  {keys:['fox'],view:'river',url:flood,title:['La llanura inundable','The floodplain'],
    detail:['La estructura elevada deja pasar el agua bajo la vivienda. Las crecidas del Fox han llegado a superar el piso principal. La visita representa el río en condiciones normales.','The raised structure allows water to pass underneath. Fox River floods have exceeded floor level. This visit shows the river under normal conditions.']}
]
export function MiesStudy({fox,...props}:Omit<React.ComponentProps<typeof MaterialStudy>,'place'|'source'|'items'>&{fox:boolean}){
  return <MaterialStudy {...props} items={fox?house:bcn} place={fox?'PLANO':'MONTJUÏC'}
    source={url=>url===foundation?'Fundació Mies':url===flood?'National Park Service':'HABS IL-1105'}/>
}
