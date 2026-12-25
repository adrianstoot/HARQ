# HARQ — Interactive Architecture Archive

**HARQ** — *Let's rebuild the world*. Un **Archivo Interactivo de Arquitectura** bilingüe (Español / Inglés) diseñado para la exploración, la educación y la investigación arquitectónica, con **25 obras arquitectónicas en 3D interactivo**, análisis constructivo por capas, secciones, plantas 2D, incidencia solar, recorrido libre en primera persona y **Códex de Grandes Maestros** (incluyendo monográfico interactivo de **Le Corbusier** con Sistema Dom-Ino, 5 Puntos, Modulor y **Villa Savoye 3D**).

- **Acceso público en vivo (GitHub Pages):** https://adrianstoot.github.io/HARQ/

## Archivo 3D incluido (25 obras interactivas)

### 7 Estudios Mini-CAD Monográficos Multicapa
1. **Partenón de Atenas** (`447–432 a.C.`) — Refinamientos ópticos de Penrose en tiempo real (`0×–10×`), policromía original, ruina y corte constructivo.
2. **Panteón de Roma** (`118–125 d.C.`) — Óculo solar, artesonados, arcos de descarga, comparativa del ático adrianeo vs. s. XVIII y texturas PBR.
3. **Coliseo / Anfiteatro Flavio** (`72–80 d.C.`) — 4 órdenes superpuestos, bóvedas radiales, hipogeo subterráneo y velarium.
4. **Domus Romana** — Casa pompeiana con variantes tipológicas, atrio, impluvium, tablinum y peristilo.
5. **Teatro Romano vs. Teatro Griego (Epidauro)** — Scaenae Frons, cavea semicircular `180°` frente a `210°` griega.
6. **Termas Imperiales de Caracalla** (`212–216 d.C.`) — Bóvedas de arista, cúpula solar del Caldarium e *hypocaustum* 3D excavado.
7. **Santa Sofía de Constantinopla** (`532–562 d.C.`) — Pechinas esféricas exactas, cúpula nervada de 40 ventanas, diagrama 3D de empujes y transformación otomana con 4 minaretes.

### 18 Obras del Atelier 3D (Vol. I & Vol. II)
- **Movimiento Moderno y Contemporáneo:** **Villa Savoye** (Le Corbusier), **Pabellón de Barcelona** (Mies van der Rohe), **Casa de la Cascada** (F. L. Wright), **Villa Mairea** (Alvar Aalto), **Edificio Narkomfin** (M. Ginzburg) y **Museo Guggenheim Bilbao** (F. Gehry).
- **Antigüedad, Edad Media, Renacimiento, Barroco e Industrial:** Erecteión, Basílica de Majencio, Mezquita de Córdoba, Alhambra, Notre-Dame de París, Santa María del Fiore (Brunelleschi), Tempietto de Bramante, Plaza del Capitolio, Villa Rotonda, San Carlo alle Quattro Fontane, Palacio de Versalles y Crystal Palace.

## Desarrollo local

```bash
npm install
npm run dev      # Web local en http://localhost:5179
npm run build    # Compilación de producción (dist/)
npm run desktop  # Aplicación de escritorio Electron
```

### Rodas en Mundo Antiguo

Abre [Rodas en el servidor de desarrollo](http://localhost:5179/?ciudad=rodas) o selecciona **Mundo Antiguo → Rodas**. Desde la ficha puedes entrar por mar o a pie. En el mapa, elige un punto y pulsa **Recorrer 3D**. El minimapa y la tecla M permiten cambiar de destino dentro del recorrido.

La primera ejecución de `npm run dev` o `npm run build` necesita Git y conexión para obtener la [distribución de Rodas](https://github.com/adrianstoot/rodas/tree/e27dddf0d6290f79d36af8daf22a664bb6101881) de unos 173 MB. El script `scripts/prepare-rodas.mjs` conserva la revisión en `tmp/rodas-source` y copia sus archivos y créditos a `public/rodas`. Al servir ambos documentos desde el mismo origen, HARQ puede leer la posición de salida. El recorrido necesita WebGL 2 y se descarga en el navegador solo al entrar.

El atlas carga primero `ciudad.glb` e `isla.glb` y después las naves, la arboleda, las rocas y los detalles. Los GLB de `public/assets/rodas` usan Meshopt. Contienen la geometría estática de la escena, con vegetación separada y una transición al relieve de la isla. El alfa identifica el material en pasos de 24. Los canales RGB guardan el color base, salvo en el bronce del Coloso, donde codifican la normal suavizada de la superficie. `bahia.bin` es un campo de distancias de 512 × 512 muestras de dos metros que da color a las aguas someras. La iluminación del atlas se calcula por separado del recorrido.

Las imágenes proceden de las cámaras 2, 3, 7 y 9. La película silenciada `llegada.mp4` se renderizó con el motor de Rodas. Se reproduce durante la carga hasta que el lienzo 3D está listo. El ahorro de datos y la preferencia de movimiento reducido la sustituyen por una foto. La opción **Llegada en barco** permite hacer la travesía interactiva. El itinerario usa las vistas 3 a 10 y la vista 2 es aérea. Al cambiar de revisión, comprueba las rutas de precarga, los destinos, el acceso a `window.rodas` y la alineación del modelo.

`src/geo/rhodes.ts` vincula el Coloso local (−103, 58 en X/Z) al punto de catálogo de Mandraki y orienta la salida del puerto hacia el noreste. Las distancias locales se transforman en metros sobre WGS 84 / UTM 35N (EPSG:32635). La orientación y el [emplazamiento del Coloso](https://www.worldhistory.org/Colossus_of_Rhodes/) son hipotéticos. Mundo Antiguo usa [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) para el relieve, sin capas de fotografías, tráfico o cartografía urbana. El terreno del puerto se adapta a la reconstrucción y enlaza con las cotas del entorno. No representa una restitución arqueológica de la costa. Consulta los [créditos del relieve](public/assets/geo/terrain-credits.txt) y los créditos del recorrido en `public/rodas/CREDITOS.txt`.
