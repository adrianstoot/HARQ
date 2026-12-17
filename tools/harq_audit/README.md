# Auditoría local del lote HARQ v3

Desde la raíz del proyecto, con Python 3.10 o posterior, Node y las dependencias de desarrollo de HARQ ya instaladas, ejecuta en PowerShell

```powershell
python -B tools/harq_audit/run.py "$HOME\Downloads\Actualizacion HARQ_v3_partes.zip"
python -B -m unittest discover -s tools/harq_audit
```

La herramienta lee el catálogo y el Códex en memoria con esbuild. Examina los JSON y compara imágenes por SHA-256 sin abrir enlaces, copiar libros, extraer el ZIP ni editar la aplicación. Cada ejecución reemplaza los informes locales en `auditoria-harq/`, carpeta excluida de Git. No edites a mano los resultados generados.

## Consulta por lotes

1. Abre `informe.html` para filtrar y contrastar fichas. Para una revisión breve basta con `resumen.json` y `cola.json`.
2. Busca el ID de una ficha en `obras.json`. La clave `origen` conserva la ficha de partida, incluidos sus pendientes originales. `revision` tiene en cuenta también los recursos encontrados en el repositorio. Los datos de HARQ se guardan por separado.
3. En `recursos.json`, filtra por `obra_id` para obtener los documentos, sus fuentes y el identificador original. Los recuentos de repositorios proceden del índice general. Las discrepancias con los grupos y los archivos faltantes quedan registradas aparte. Los créditos y licencias son los declarados en la fuente.
4. Consulta `temas.json` para las épocas, técnicas y cronologías, `biblioteca.json` para los índices y `inventario.json` para comprobar el alcance del paquete.

## Criterios y límites

- Una coincidencia requiere ciudad y país compatibles, además de ID y título compatibles, una equivalencia revisada o el título normalizado coincidente. Una semejanza parcial solo propone revisión. Las coincidencias no se fusionan.
- Una candidatura puede ser un edificio, una obra desaparecida o un proyecto sin construir. Los sistemas se separan. Los créditos textuales del Códex sugieren vínculos y pueden incluir colaboradores.
- Los años distintos pueden referirse a hitos diferentes. Se conservan ambos textos. Las coordenadas existentes no se sustituyen.
- La auditoría compara copias exactas de archivos. Una versión recortada o recomprimida puede pasar inadvertida.
- En un ZIP dividido se examina solo el volumen final suministrado. Las entradas de otros discos quedan en `no_disponibles`. Para ampliar la revisión habrá que reunir las partes y usar un archivo consolidado. El cruce actual se aplica al esquema de las fichas del núcleo HARQ2. El catálogo de 353 obras requiere validar su esquema cuando esté disponible.
