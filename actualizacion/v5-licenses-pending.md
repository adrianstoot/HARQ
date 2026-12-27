# Auditoría de licencias V5 — Pendientes y verificadas

Regla dura V5: **ningún asset sin licencia explícita verificada o con referencia a Sketchfab se integra en `public/` ni en `src/`.**

## Verificados e integrados
- **OfflinedLandmarks3D** (Álvaro C. Chulvi) — Código MIT · **173 modelos GLB CC BY 4.0** (354.9 MB → 29.46 MB Draco, 9.12 MB previews). Nota: 136 `public_domain`, 37 `protected` (etiquetados en registro e interfaz).
- **placeforge-landmark** (Bishrul Haq) — **MIT** — instalado como herramienta interna en `tools/placeforge/`.
- **forbidden-city-3d** (Keye) — **MIT** — escena única offline 8,29 MB en `public/assets/v5/cities/forbidden-city/`.
- **alexandria-mouseion** (Ethan Mollick) — **MIT** — ciudad caminable 3D compilada sin los 105 MB de PDFs/textos.
- **astra-worlds-2026-kowloon-1989** (Daniil Malai) — **MIT** — ciudad caminable `r3` compilada sin demo MP4/GIF.
- **manhattan-free-roam** — **MIT** (código) · **CC BY 4.0** (Tripo) · **CC0** (ambientCG) · **ODbL** (OSM) — adelgazado sin `xmas/` (148 MB) ni `docs/` (76 MB).

## Retenidos / Pendientes (NO integrados en `public/`)
| Recurso | Zip MB | Raw MB | Licencia encontrada | Motivo exacto |
|---|---:|---:|---|---|
| `athens-406bce-checkpoint-2026-12-19.zip` | 1.083,48 | 1.159,65 | MIT (raíz) | Peso extremo (8.326 archivos). Pendiente auditoría interna y adelgazado |
| `sagrada-familia-main.zip` | 186,72 | 208,61 | Sin LICENSE raíz; `CREDITS.md` cita **Sketchfab** | Bloqueado por regla dura no-Sketchfab y falta de licencia raíz (cubierto vía Offlined Q48435 CC BY 4.0) |
| `constantinople-main.zip` | 169,72 | 280,65 | Sin LICENSE raíz (solo `CREDITS.md`) | Falta licencia explícita de código/arquitectura propia |
| `babylon-ishtar-gate-main.zip` | 64,59 | 68,08 | MIT (raíz) | En espera de verificación de terceros y adelgazado V5 |
| `Chronoscape-ThreeJs-main.zip` | 397,45 | 422,49 | Código MIT · **Contenido CC BY-NC 4.0** | Restricción No-Comercial + 422,5 MB (1.171 GLBs) |
| `GIZA-main.zip` | 2,51 | 3,46 | **Sin archivo LICENSE raíz** | Falta licencia explícita (cubierto vía Offlined Q37200 CC BY 4.0 con visor desmontable) |
| `3dtajmahal-main.zip` | 9,14 | 10,28 | **Sin archivo LICENSE raíz** (solo créditos CC0 terceros) | Falta licencia explícita de malla/código propio (cubierto vía Offlined Q9141 CC BY 4.0) |

## Solo referencia (NO integrados)
- `vitrine-main.zip` (MIT), `fable51-worlds-main.zip` (MIT), `awesome-gpt-6.3-astra-main.zip` (CC0), `awesome-gpt-6.3-astra-blender-main.zip` (CC0)
- Sin licencia raíz verificada: `FormaPulse-main.zip`, `SkyFire-Descent-Astra-main.zip`, `living-world-atlas-main.zip`, `dubai-in-code-master.zip`