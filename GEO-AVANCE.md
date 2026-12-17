# HARQ · Coordenadas · 16 de diciembre de 2026

Trabajo local sobre c5bb1ea. GitHub, Pages y la carpeta de distribución se mantienen sin actualizar por indicación del usuario.

## Punto de partida para reanudar

En desarrollo, entrar en Globo 360° y pulsar Coordenadas junto al zoom o en la ubicación de una ficha. Buscar Torre Hassan y elegir 100 m. En la vista se puede seleccionar una obra o un punto, introducir grados decimales o metros UTM, hacer la conversión inversa, copiar valores e intercambiar un único punto GeoJSON. Las consultas son temporales y no modifican el catálogo.

El motor de src/geo/coordinates.ts trabaja con lat y lng numéricos de WORKS. Los campos muestran latitud y longitud. GeoJSON y Proj4js reciben longitud y latitud, en ese orden. Las conversiones locales cubren WGS 84 y los 120 sistemas UTM de ese datum. El fondo satelital del globo requiere conexión. La cuadrícula se limita al entorno del punto y su huso.

## Comprobaciones

- TypeScript mediante `npx tsc --noEmit`.
- Pruebas mediante `node --experimental-strip-types --test tests/coordinates.test.mjs` en Node 22.6 o posterior.
- Las 311 entradas del catálogo superaron la conversión de ida y vuelta. Las 11 obras de Rabat corresponden al huso 29N. Se probaron en Chrome la selección de puntos, las fichas, la cuadrícula, la conversión, el hemisferio sur y el rechazo de latitudes inválidas. Los fondos remotos se desactivaron durante esa prueba.
- Las coordenadas de 7 puntos de Rabat se contrastaron con OpenStreetMap mediante OpenFreeMap y las de 3 puertas con ATARAL. Queda por documentar la referencia puntual de la Torre Hassan. La precisión métrica de origen sigue sin certificar. El número de decimales solo indica el formato.
- Revisar las discrepancias entre las etiquetas de texto antiguas y los valores numéricos de erecteion, majencio, borobudur, tempietto, villa-rotonda, san-carlo, empire-state y burj-khalifa. Las fichas muestran el punto numérico. No se desplazaron las obras.

## Siguiente sesión

1. Continuar la fase I con verificación de fuentes y precisión por obra, referencias locales y catálogo EPSG ampliado. Completar la traducción del panel, ahora en español e inglés.
2. Fase II. Empezar por las huellas documentadas de Rabat. Distinguir el punto de referencia, el perímetro real y los ámbitos históricos interpretativos de Ciudades.
3. Fase III. Georreferenciar los planos históricos con puntos de control, fecha, fuente y errores de ajuste.
4. Después, mediciones, topografía, estudio solar e integración BIM. Conservar en la lista la revisión visual de Ciudades y la documentación pendiente del Códex.

Referencias técnicas disponibles en [Proj4js](https://proj4js.org/), [PROJ](https://proj.org/en/stable/operations/projections/utm.html) y [EPSG 32629](https://epsg.io/32629).
