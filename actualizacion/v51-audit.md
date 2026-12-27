# HARQ 5.1 · Fase 0

Base 9ef60e6 · Vite en 127.0.0.1:4179 · Chromium con SwiftShader · apertura desde #/globo → Atlas V5. Los fotogramas cuentan callbacks del navegador en una muestra durante el arranque. No equivalen a FPS sostenidos en GPU.

| Selección | Resultado observado | HTTP 4xx/5xx y errores de consola observados | Problema |
|---|---|---|---|
| Manhattan | Abre A Manhattan Winter en West 50th St, 2 canvas, 68 recursos | 0 | 27 callbacks en 2,42 s. Respuesta lenta al salir. |
| Ciudad Prohibida | Arranca Night of the Undead, 2 canvas | 0 | 1 callback en 2,61 s. Juego ficticio, no sirve de reconstrucción documental. |
| Kowloon 1989 | Llega a la apertura de tiendas, 1 canvas | 0 | 5 callbacks en 2,52 s. Una captura excedió 40 s. Controles inferiores en conflicto. |
| Alejandría | Enter Alexandria abre la calle principal, 1 canvas | 0 | Sin callback en la muestra de 5,17 s. Arranque costoso. |
| Gran Pirámide Q37200 | Visor local Draco y sección | 0 | Ofrece estudio v1 sin ruta dedicada |
| Sagrada Família Q48435 | Visor local Draco | 0 | Mismo falso positivo. Procedencia sin depurar. |
| Taj Mahal Q9141 | Visor local Draco | 0 | Mismo falso positivo |

No se confirmó pantalla negra permanente. Las muestras cubren el inicio y no todos los niveles ni todos los archivos bajo demanda. La espera de captura y los bloqueos del proceso gráfico limitan la prueba de salida en los cuatro recorridos.

## Navegación y presentación

- En #/globo la lista V5 mezcla Alejandría y Kowloon con escenarios actuales. El registro combina banderas de disponibilidad falsas con excepciones en dos componentes. El retorno recorta el zoom.
- Atlas, visor, comparador y envoltorio de recorrido conservan superficies frías, botones rectangulares y etiquetas de 9–10 px. El comparador deja vacío el lado actual. Hay controles opuestos en móvil.
- En la ficha de obra falta el acceso directo al modelo con atribución. Los 80 cruces son relaciones de catálogo, no 80 identidades verificadas. Hay asociaciones por proximidad, por ejemplo Fontana di Trevi con el Panteón. La disponibilidad del estudio debe depender de una ruta de visor válida para ese monumento.
- Revisar también el menú global, catálogo, fichas, ciudades, códice, quiz, campañas y cronología con el mismo sistema que la portada.
