# HARQ · Sainte-Marie de La Tourette

Visita de estudio de la obra de Le Corbusier en Éveux. Desde el puente, el recorrido pasa por las alas de estudio, baja al refectorio y cruza el patio hacia la iglesia. Las celdas, las logias, la cubierta, la sacristía y la cripta se pueden explorar libremente.

## Referencias

- [Fondation Le Corbusier, Couvent Sainte-Marie de La Tourette](https://www.fondationlecorbusier.fr/oeuvre-architecture/realisations-couvent-sainte-marie-de-la-tourette-eveux-sur-larbresle-france-1953-1960/). Programa, vida en comunidad, implantación en la pendiente, claustro y relación de las alas con la iglesia.
- [Plantas y secciones reproducidas por Design Practice Group, p. 4](https://designpracticegroup.com/wp-content/uploads/2025/12/switzerlandkompendium.pdf#page=4). Proporciones, posición de escaleras y pasos, disposición de las alas y organización de las plantas.
- [Le Couvent de La Tourette, Éditions Parenthèses, extracto](https://archilio.fr/wp-content/uploads/2018/11/p047_le_couvent_de_la_tourette__lea_eur_corbusier_.pdf#page=16). Lectura en sección, niveles y espacios de culto.

## Interpretación y límites

La geometría se construye en metros con la entrada como cota local cero. X crece hacia la parte alta del terreno y la iglesia se encuentra en el lado Z negativo. Las dimensiones se han interpretado a partir de dibujos publicados. No se dispone de un levantamiento láser. Las celdas se repiten con mobiliario tipo. La cadencia del acristalamiento de Xenakis, los equipos de servicio, la carpintería, la vegetación y el relieve son aproximaciones. Se simplifican dependencias auxiliares, espesores y detalles ocultos. La luz y los colores ayudan a leer los espacios y no constituyen una simulación fotométrica calibrada.

## Materiales y reproducción

Las texturas proceden de las bibliotecas de HARQ. Los créditos de los mapas se conservan en [Kamakura](../v6/kamakura/CREDITS.txt), [Villa Savoye](../savoye/CREDITS.md) y [Fallingwater](../fallingwater/pbr/CREDITS.md). Se superponen tablas de encofrado, huellas de tirantes, juntas y variaciones de rugosidad. Los materiales son análogos a los del edificio. No son muestras tomadas in situ. Se reutiliza el generador de vegetación de los jardines de HARQ.

Desde la raíz del proyecto, ejecutar `node scripts/bake-tourette.mjs` para regenerar la malla comprimida, la oclusión, los mapas de contacto y la planta de navegación en la misma operación. Comprobar los itinerarios, las puertas y la coherencia de los recursos con `node --test tests/tourette.test.mjs`.