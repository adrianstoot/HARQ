# Reglas de registro y presupuestos HARQ (Fase 6)

Toda obra, ciudad, imagen o modelo 3D nuevo entra al repositorio **solo** si cumple:

1. **Identidad y coordenadas:** `id` único en minúsculas con guiones, sin duplicados; `lat`/`lng` verificados y finitos, o `null` explícito si no existe emplazamiento exacto.
2. **Procedencia y licencia:** `author`, `source` y `license` documentados y libres de copyright restrictivo. Prohibidos enlaces externos (Sketchfab, 3D Warehouse, Wikipedia directa, iframes externos).
3. **Imágenes:** formato WebP o AVIF preferente (JPG solo si es original pendiente); lado largo recomendado ≥ **1600 px** para hero/ficha y ≥ **640 px** para tarjetas/carruseles. Ningún placeholder genérico.
4. **Planos:** plano real documentado o redibujo esquemático etiquetado (`HARQ CAD`), con escala/autor/licencia registrados en `actualizacion/plans-registry.json`. Si no existe plano libre, marcar como pendiente.
5. **Presupuestos:**
   - Bundle inicial `atlas-*.js`: alerta > **1,7 MB** raw.
   - Chunk JS individual: alerta > **1,8 MB** raw.
   - `public/`: alerta blanda > **800 MB** (límite GitHub Pages ~1 GB; binarios `.bin/.ktx2/.hdr/.mp4` candidatos a Cloudflare R2).
   - Listas > **50 elementos**: paginadas, con «Mostrar más» o virtualizadas.
6. **Validación antes de publicar:** `npx tsc --noEmit`, `npm run test:integrity`, `npm run build` y `npm run check:budgets` en verde.
