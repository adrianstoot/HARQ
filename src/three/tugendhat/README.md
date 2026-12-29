# Villa Tugendhat · Brno

El estudio de HARQ interpreta el edificio de Ludwig Mies van der Rohe para Grete y Fritz Tugendhat. El mobiliario y los tejidos se estudian a partir de los diseños de Mies, Lilly Reich y Sergius Ruegenberg.

## Referencias y alcance

- [El museo de la villa](https://www.vilatugendhat.cz/en/about-the-house/dum/) documenta la casa sobre la ladera, el programa, los materiales y las intervenciones. Las dos ventanas móviles corresponden al comedor y al grupo frente al ónice. El modelo limita la marcha en el borde del forjado cuando el vidrio desciende.
- [Expediente de inscripción de la UNESCO, pp. 9–10](https://whc.unesco.org/uploads/nominations/1052.pdf) documenta la retícula de 4,90 por 5,50 metros. Es la referencia de escala. El eje local Z positivo apunta al jardín, al suroeste. El estar define la cota 0. Las cotas de los otros dos niveles, la pendiente y los espesores son estimaciones para la navegación.
- [Plantas históricas de proyecto](https://archeyes.com/villa-tugendhat-in-brno-by-mies-van-der-rohe/) y [planos publicados por el museo](https://www.vilatugendhat.cz/wp-content/uploads/2021/11/osmDesetileti.pdf) orientan la posición de las alas, pantallas y escaleras. Para la lectura volumétrica se utilizaron también [ArchDaily](https://www.archdaily.com/157555/ad-classics-villa-tugendhat-mies-van-der-rohe) y la [vista externa de Web3D ArchiTrip](https://cdn.web3darchitrip.com/web3d/Villa_Tugendhat/index.html?loadMsg=1).
- [Informe de la restauración de 2010–2012](https://archiv.tugendhat.eu/data/tz_pdf/en/Villa_Tugendhat_PR_Restoration_Completed.pdf) y la historia publicada por el museo fundamentan la comparación parcial con 1985. Se aíslan el vidrio dividido, el zócalo de chapa y el PVC del estar. Ambas vistas mantienen la misma distribución de muebles, jardín y equipos para poder comparar acabados. Los identificadores internos de periodo comparten el conmutador de Berlín.
- La vegetación, las casas vecinas, las dependencias auxiliares, los equipos, los muebles y las vetas se interpretan. Para cotejar medidas constructivas se debe consultar el levantamiento del edificio. Los materiales emplean los mapas PBR locales de Savoye, Fallingwater y Barcelona, incluido el ónice de referencia. Se reutilizan las texturas de follaje de Ronchamp y Manhattan. La geometría se genera localmente. Los visores y las fotografías externos solo sirvieron como referencias.

## Reproducción

Ejecutar `node scripts/bake-tugendhat.mjs` en la raíz genera `public/assets/tugendhat/villa.bin`, `contact.png` y `src/three/tugendhat/plan.json`. La navegación comparte cotas y colisiones con el generador. Ejecutar `node --test tests/tugendhat.test.mjs` para comprobar los destinos, el trayecto, la envolvente móvil y los estados. Abrir `#/3d/villa-tugendhat` en la aplicación.
