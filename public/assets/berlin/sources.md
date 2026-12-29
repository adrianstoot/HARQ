# HARQ · Neue Nationalgalerie, Berlín

Esta visita compara el edificio de Ludwig Mies van der Rohe de 1968 y su rehabilitación por David Chipperfield Architects, reabierta en 2021. La geometría está construida en metros en un sistema local, con la explanada como cota cero, Potsdamer Straße al este y el jardín al oeste.

## Comparación histórica

El selector cambia el equipamiento sin mover la cámara. «Comparar salas» pasa por cinco puntos. La estructura, las rutas de visita, el entorno urbano, el jardín y las obras expuestas se mantienen como referencia común. La versión de 1968 es una interpretación de los usos originales, no un registro de la inauguración. Para facilitar la comparación, la simulación permite entrar en zonas que entonces estaban reservadas al personal.

| Punto | 1968 | 2021 |
| --- | --- | --- |
| Reserva de escultura | Cajas de transporte | Librería |
| Reserva de pintura | Bastidores de almacenamiento | Guardarropa y taquillas |
| Sala de refrigerios | Máquinas expendedoras | Cafetería con mostrador |
| Sala superior | Guardarropa | Atención al visitante |
| Montante de fachada | Perfil original | Junta de dilatación |

Las fechas documentan el uso y la intervención. El aspecto y la colocación de bastidores, equipos, mobiliario y herrajes son ilustrativos. Las juntas de la fachada se representan esquemáticamente. La comparación no simula las prestaciones térmicas o mecánicas de los vidrios.

## Referencias

- [La rehabilitación en ArchDaily, fotografías de Simon Menges](https://www.archdaily.com/960604/neue-nationalgalerie-david-chipperfield-architects). Referencia visual para la retícula, el revestimiento de roble, la luz y los espacios de visita.
- [Stiftung Preußischer Kulturbesitz, New Neue Nationalgalerie, parte 2](https://www.spkmagazin.de/en/new-neue-nationalgalerie-from-the-outside-in-part-2.html). Cambios de uso, almacenes, librería y máquinas del café.
- [Staatliche Museen zu Berlin, historia del guardarropa](https://blog.smb.museum/der-besucheranstieg-hat-einen-haken-die-neugestaltung-der-garderobe-in-der-neuen-nationalgalerie/) y [accesibilidad](https://blog.smb.museum/keine-schranken-barrierefreier-zugang-zur-neuen-nationalgalerie/).
- [FSB, intervención en la fachada y la carpintería](https://www.fsbna.com/magazine/renovation-new-national-gallery-chipperfield). Tres montantes con juntas por fachada y acristalamiento laminado.

- [Plantas y secciones de la rehabilitación, David Chipperfield Architects Berlin para el Bundesamt für Bauwesen und Raumordnung](https://cdn.archilovers.com/projects/6f317b60-29f9-4371-8a5c-cf241e0f345d.pdf). Se han usado como referencia de escala, distribución y cotas las láminas 1, 3 y 6. Las medidas interpoladas a partir de los dibujos son aproximadas.
- [Proyecto de rehabilitación y fotografías de referencia](https://davidchipperfield.com/projects/neue-nationalgalerie-refurbishment). Intervenciones sobre la envolvente, los servicios y los espacios de visita.
- [Staatliche Museen zu Berlin, Furniture and Interior](https://www.smb.museum/fileadmin/website/Presse/Pressematerial/2021/08/14_NNG_Reopening_Interior.pdf). Sillas Barcelona, textiles y acabados.
- [Staatliche Museen zu Berlin, espacios exteriores](https://blog.smb.museum/ein-haus-im-gruenen-die-freianlagen-der-neuen-nationalgalerie/). Jardín, arbolado y terraza.
- [Alexander Calder, Têtes et Queue](https://www.smb.museum/fileadmin/website/Presse/Pressematerial/2021/08/08_NNG_210818_Calder_Listofworks.pdf) y [Henry Moore, The Archer](https://www.museum-der-1000-orte.de/kunstwerke/kunstwerk/der-bogenschutze-three-way-piece-no-2-the-archer). Las formas de la terraza son interpretaciones volumétricas para el estudio de la escala.

## Materiales y alcance

- [Granite Tile, Charlotte Baglioni / Poly Haven](https://polyhaven.com/a/granite_tile), [CC0](https://polyhaven.com/license). Mapas de color, normal OpenGL y rugosidad de 2K en escritorio y 1K en móvil, modulados por pieza para la explanada y el pavimento interior.
- [Qwantani Dusk 1 (Pure Sky), Poly Haven](https://polyhaven.com/a/qwantani_dusk_1_puresky), CC0. Radiancia de cielo para reflejos e iluminación con ajuste local de color.
- [The Metropolitan Museum of Art, Open Access](https://www.metmuseum.org/about-the-met/policies-and-documents/open-access). Selección de 51 imágenes de dominio público, con [autores, títulos y enlaces de procedencia](paintings/credits.json).
- La visita comparte la biblioteca de texturas de HARQ para el mármol verde, el yeso, la madera, los tejidos y la vegetación. La versión compacta reduce el peso de los materiales. Las texturas son muestras visuales análogas a las del edificio.
- El modelo y las sombras de contacto se generan con `node scripts/bake-berlin.mjs`. Las puertas giratorias, la luz, los reflejos y parte del paisaje funcionan en tiempo real.
- La visita cubre los espacios públicos principales. El entorno urbano, la vegetación, los mecanismos, las escaleras, la posición de cada mueble y algunos encuentros constructivos se han simplificado. Las imágenes del Met ilustran un montaje posible, sin reproducir una exposición concreta de la colección de Berlín. La iluminación es interpretativa y la geometría carece de precisión de levantamiento para ejecución de obra.
