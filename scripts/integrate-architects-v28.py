#!/usr/bin/env python3
"""
HARQ — Benchmark Integration of High-Resolution Architect Portraits & Work Plates (28-dic-2026)
- Non-destructive: keeps ALL 82 existing files in public/assets/codex/portraits/ untouched.
- Processes verified high-res portraits & emblematic works from:
    01_graves_sin_portada/
    02_bajas/
    03_medias/
  into public/assets/codex/portraits/v28/*.webp (max 2200px long edge, NEVER upscaled, EXIF-corrected, TIFF->WebP).
- Generates:
    src/data/architectMedia.ts (extended Portrait metadata + preserved 'Archivo previo' conflict layer)
    src/data/architectWorksMediaV28.json (high-res work plates & credits for architect works)
    actualizacion/architects-benchmark-registry.json & .md (BEFORE vs AFTER audit + honest pending list)
"""
import csv
import json
import os
import re
from pathlib import Path
from PIL import Image, ImageOps

Image.MAX_IMAGE_PIXELS = 300_000_000

ROOT = Path(r"D:\JALAL\ETSA\HARQ")
SRC_BASE = ROOT / "Actualizacion arquitectos" / "harq-arquitectos-benchmark-28dic"
PORTRAITS_DIR = ROOT / "public" / "assets" / "codex" / "portraits"
OUT_V28 = PORTRAITS_DIR / "v28"
OUT_V28.mkdir(parents=True, exist_ok=True)
ACTUALIZACION_DIR = ROOT / "actualizacion"
ACTUALIZACION_DIR.mkdir(parents=True, exist_ok=True)

MAX_LONG_EDGE = 2200
WEBP_QUALITY = 86


def clean_str(val: str | None) -> str:
    if not val:
        return ""
    s = re.sub(r"\s+", " ", val.strip())
    return s


def slug_from_name(name: str) -> str:
    n = name.lower().strip()
    mapping = {
        "ictino y calicrates": "ictino-calicrates",
        "mnesicles": "mnesicles",
        "policleto el joven": "policleto-joven",
        "antemio e isidoro": "antemio-isidoro",
        "jorn utzon": "utzon",
        "eric vo toan": "vo-toan",
        "henri labrouste": "labrouste",
        "kisho kurokawa": "kurokawa",
        "aldo rossi": "rossi",
        "john wellborn root": "burnham-root",
        "konstantin melnikov": "melnikov",
        "alison y peter smithson": "smithson",
    }
    if n in mapping:
        return mapping[n]
    raise KeyError(f"Unmapped 01 architect name: {name}")


def author_id_from_file(fn: str) -> str:
    stem = Path(fn).stem
    stem = re.sub(r"-[23]$", "", stem)
    return stem


def process_image(src_path: Path, out_stem: str) -> dict:
    """Convert image to crisp WebP (<=2200px long edge, never upscaled). Returns dimensions & file size."""
    out_file = OUT_V28 / f"{out_stem}.webp"
    with Image.open(src_path) as im:
        im = ImageOps.exif_transpose(im)
        orig_w, orig_h = im.size
        long_edge = max(orig_w, orig_h)
        if long_edge > MAX_LONG_EDGE:
            scale = MAX_LONG_EDGE / float(long_edge)
            new_w = max(1, round(orig_w * scale))
            new_h = max(1, round(orig_h * scale))
        else:
            new_w, new_h = orig_w, orig_h
        if not out_file.exists():
            if im.mode not in ("RGB", "RGBA"):
                im = im.convert("RGB")
            elif im.mode == "RGBA":
                bg = Image.new("RGB", im.size, (18, 16, 13))
                bg.paste(im, mask=im.split()[3])
                im = bg
            if (new_w, new_h) != (orig_w, orig_h):
                im = im.resize((new_w, new_h), Image.Resampling.LANCZOS)
            im.save(out_file, "WEBP", quality=WEBP_QUALITY, method=5)
    size_kb = round(out_file.stat().st_size / 1024, 1)
    return {
        "rel_file": f"v28/{out_stem}.webp",
        "width": new_w,
        "height": new_h,
        "origWidth": orig_w,
        "origHeight": orig_h,
        "sizeKB": size_kb,
    }


def parse_existing_architect_media() -> tuple[dict, dict]:
    ts_path = ROOT / "src" / "data" / "architectMedia.ts"
    txt = ts_path.read_text(encoding="utf-8")
    portraits: dict[str, list[dict]] = {}
    biographies: dict[str, list[str]] = {}

    m_p = re.search(r"export const PORTRAITS: Record<string, Portrait\[\]> = \{(.*?)\n\};", txt, re.S)
    for line in m_p.group(1).splitlines():
        line = line.strip()
        if not line or line.startswith("//"):
            continue
        m = re.match(r'^"([^"]+)":\s*(\[.*\]),?$', line)
        if m:
            portraits[m.group(1)] = json.loads(m.group(2))

    m_b = re.search(r"export const BIOGRAPHIES: Record<string, string\[\]> = \{(.*?)\n\};", txt, re.S)
    for line in m_b.group(1).splitlines():
        line = line.strip()
        if not line or line.startswith("//"):
            continue
        m = re.match(r'^"([^"]+)":\s*(\[.*\]),?$', line)
        if m:
            biographies[m.group(1)] = json.loads(m.group(2))
    return portraits, biographies


def measure_existing(rel_file: str) -> tuple[int, int]:
    p = PORTRAITS_DIR / rel_file
    if not p.exists():
        return (0, 0)
    try:
        with Image.open(p) as im:
            return im.size
    except Exception:
        return (0, 0)


def kind_badge(kind: str, extra_subject: str = "") -> tuple[str, str]:
    table = {
        "obra_sin_retrato": (
            "Obra emblemática · Sin retrato documentado",
            "Emblematic work · No documented portrait",
        ),
        "obra_sin_retrato_libre": (
            "Obra emblemática · Sin retrato libre ≥2000 px",
            "Emblematic work · No free ≥2000px portrait",
        ),
        "obra_retrato_pendiente": (
            "Obra emblemática · Retrato libre ≥2000 px pendiente",
            "Emblematic work · Free ≥2000px portrait pending",
        ),
        "obra_emblematica": (
            "Obra emblemática",
            "Emblematic work",
        ),
        "estatua": ("Estatua conmemorativa", "Memorial statue"),
        "busto": ("Busto histórico", "Historical bust"),
        "medalla": ("Medalla / relieve", "Medal / relief portrait"),
        "grabado": ("Grabado histórico", "Historical engraving"),
        "dibujo": ("Dibujo de retrato", "Portrait drawing"),
        "pintura": ("Retrato pintado", "Painted portrait"),
        "duo": ("Retrato en dúo", "Dual portrait"),
        "retrato_interino": (
            "Retrato interino (<2000 px)",
            "Interim portrait (<2000px)",
        ),
        "archivo_previo": (
            "Archivo previo conservado",
            "Preserved previous archive",
        ),
    }
    return table.get(kind, ("", ""))


def normalize_media_kind(raw_tipo: str) -> str:
    t = raw_tipo.lower().strip()
    if "estatua" in t:
        return "estatua"
    if "busto" in t:
        return "busto"
    if "medalla" in t:
        return "medalla"
    if "grabado" in t:
        return "grabado"
    if "dibujo" in t:
        return "dibujo"
    if "pintad" in t or "pintura" in t:
        return "pintura"
    if "duo" in t or "dúo" in t:
        return "duo"
    return "retrato"


def main():
    existing_portraits, biographies = parse_existing_architect_media()

    # Record BEFORE stats across all 81 CODEX architects
    codex_ts = (ROOT / "src" / "data" / "codex.ts").read_text(encoding="utf-8")
    # Extract only CODEX_DIRECTORY author IDs (first 81 before LE_CORBUSIER_PROFILE)
    m_dir = re.search(r"export const CODEX_DIRECTORY.*?=\s*\[(.*?)\n\];", codex_ts, re.S)
    all_architect_ids = re.findall(r"id:\s*'([^']+)'", m_dir.group(1))
    print(f"CODEX_DIRECTORY architects: {len(all_architect_ids)}")

    before_stats = {
        "totalArchitects": len(all_architect_ids),
        "noPortraitEntry": 0,
        "under500": 0,
        "from500to999": 0,
        "from1000to1999": 0,
        "ge2000": 0,
        "totalFiles": 0,
    }
    existing_dims: dict[str, tuple[int, int]] = {}
    for aid in all_architect_ids:
        if aid == "le-corbusier":
            # Le Corbusier uses LE_CORBUSIER_PROFILE.portrait
            lc_p = ROOT / "public" / "assets" / "codex" / "le-corbusier-portrait.jpg"
            w, h = Image.open(lc_p).size if lc_p.exists() else (0, 0)
            existing_dims["le-corbusier-portrait.jpg"] = (w, h)
            mx = max(w, h)
            if mx >= 2000:
                before_stats["ge2000"] += 1
            elif mx >= 1000:
                before_stats["from1000to1999"] += 1
            elif mx >= 500:
                before_stats["from500to999"] += 1
            else:
                before_stats["under500"] += 1
            continue
        entries = existing_portraits.get(aid, [])
        if not entries:
            before_stats["noPortraitEntry"] += 1
            continue
        primary_mx = 0
        for idx, e in enumerate(entries):
            w, h = measure_existing(e["file"])
            existing_dims[e["file"]] = (w, h)
            before_stats["totalFiles"] += 1
            if idx == 0:
                primary_mx = max(w, h)
        if primary_mx >= 2000:
            before_stats["ge2000"] += 1
        elif primary_mx >= 1000:
            before_stats["from1000to1999"] += 1
        elif primary_mx >= 500:
            before_stats["from500to999"] += 1
        else:
            before_stats["under500"] += 1

    # Helper to enrich old preserved portrait entry
    def make_prev_entry(old: dict, label_prefix: str = "") -> dict:
        w, h = existing_dims.get(old["file"], measure_existing(old["file"]))
        subj = old.get("subject")
        prev_label = f"{subj} · Archivo previo" if subj else (f"{label_prefix} · Archivo previo" if label_prefix else "Archivo previo")
        return {
            "file": old["file"],
            "source": old["source"],
            "credit": old["credit"],
            "license": old["license"],
            "subject": prev_label,
            "width": w,
            "height": h,
            "origWidth": w,
            "origHeight": h,
            "kind": "archivo_previo",
            "badgeEs": f"Archivo previo conservado ({w}×{h} px)",
            "badgeEn": f"Preserved prior archive ({w}×{h} px)",
            "isArchivePrev": True,
        }

    # Start with annotated copies of existing portraits
    new_portraits: dict[str, list[dict]] = {}
    for aid, entries in existing_portraits.items():
        enriched = []
        for e in entries:
            w, h = existing_dims.get(e["file"], measure_existing(e["file"]))
            item = dict(e)
            item["width"] = w
            item["height"] = h
            item["origWidth"] = w
            item["origHeight"] = h
            item["kind"] = "retrato"
            enriched.append(item)
        new_portraits[aid] = enriched

    processed_log = []
    pending_log = []
    works_enrichment: dict[str, list[dict]] = {}

    # Strict 1:1 mapping of benchmark work photos to exact matching HARQ work IDs (never mismatched buildings!)
    work_file_to_harq_id = {
        "ictino-calicrates_partenon.jpg": "partenon",
        "ictino-calicrates_columnata.jpg": "partenon",
        "mnesicles_propileos.jpg": "propileos",
        "mnesicles_propileos2.jpg": "propileos",
        "policleto_teatro-epidauro.jpg": "teatro-epidauro",
        "policleto_teatro-epidauro2.jpg": "teatro-epidauro",
        "antemio-isidoro_santa-sofia.jpg": "santa-sofia",
        "antemio-isidoro_nave-fossati.jpg": "santa-sofia",
        "utzon_opera-sidney.jpg": "opera-sidney",
        "vo-toan_mausoleo-mohammed-v.jpg": "mausoleo-mohammed-v",
        "vo-toan_mausoleo-columnas.jpg": "mausoleo-mohammed-v",
        "labrouste_sainte-genevieve-sala-lectura.jpg": "sainte-genevieve",
        "kurokawa_nakagin.jpg": "nakagin-capsule",
        "root_monadnock.jpg": "monadnock-building",
        "root_monadnock2.jpg": "monadnock-building",
        "smithson_robin-hood-gardens.jpg": "robin-hood-gardens",
        "max-berg_obra_centennial-hall_pexels.jpg": "pabellon-centenario-breslavia",
        "brinkman-vlugt_obra_van-nelle_pexels.jpg": "fabrica-van-nelle",
        "gehry_obra_guggenheim-bilbao_pexels.jpg": "guggenheim-bilbao",
        "piano_obra_centre-pompidou_pexels.jpg": "centro-pompidou",
        "sinan_obra_suleymaniye_pexels.jpg": "mezquita-suleymaniye",
    }

    # ------------------------------------------------------------------
    # LAYER 1: 01_graves_sin_portada (12 architects, 27 files)
    # ------------------------------------------------------------------
    dir01 = SRC_BASE / "01_graves_sin_portada"
    rows01_by_aid: dict[str, list[dict]] = {}
    with open(dir01 / "REGISTRO.csv", encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            aid = slug_from_name(row["arquitecto"])
            rows01_by_aid.setdefault(aid, []).append(row)

    # Order preference within 01 for each architect
    def priority_01(tipo: str, archivo: str) -> int:
        if tipo == "retrato":
            return 0
        if tipo.startswith("portada_obra"):
            return 1
        if tipo == "retrato_recorte":
            return 2
        if tipo == "obra_adicional":
            return 3
        if tipo == "obra_adicional2":
            return 4
        if "interino" in tipo:
            return 5
        return 6

    root_entries_from_01: list[dict] = []

    for aid, rows in rows01_by_aid.items():
        rows.sort(key=lambda r: priority_01(r["tipo"], r["archivo"]))
        built_entries: list[dict] = []
        old_entries = existing_portraits.get(aid, [])

        for row in rows:
            fn = row["archivo"].strip()
            src_path = dir01 / "imagenes" / fn
            if not src_path.exists():
                src_path = dir01 / fn
            if not src_path.exists():
                print(f"WARN missing 01 file: {src_path}")
                continue
            stem = "01_" + Path(fn).stem
            meta = process_image(src_path, stem)
            tipo = row["tipo"].strip()
            autor = clean_str(row["autor"])
            if len(autor) > 110:
                autor = autor.split(" (")[0].strip()
            lic = clean_str(row["licencia"])
            src_title = clean_str(row["titulo_commons"]).replace("File:", "")
            desc = clean_str(row["descripcion"])

            # Add to work gallery enrichment if mapped
            if fn in work_file_to_harq_id:
                wid = work_file_to_harq_id[fn]
                works_enrichment.setdefault(wid, []).append({
                    "src": "assets/codex/portraits/" + meta["rel_file"],
                    "archivo": Path(meta["rel_file"]).name,
                    "autor": autor or "Archivo verificado",
                    "licencia": lic,
                    "tituloCommons": src_title or fn,
                    "anchoOriginal": meta["origWidth"],
                    "altoOriginal": meta["origHeight"],
                })

            if tipo == "retrato":
                kind = "retrato"
                b_es, b_en = ("Retrato verificado · Alta resolución", "Verified high-resolution portrait")
                if aid == "burnham-root":
                    subj = "John Wellborn Root (grabado 1896)"
                else:
                    subj = "Retrato principal"
            elif tipo == "retrato_recorte":
                kind = "grabado"
                b_es, b_en = ("Grabado frontispicio · Recorte", "Frontispiece engraving · Cropped")
                subj = "John Wellborn Root (recorte)"
            elif tipo == "portada_obra_sin_retrato" or tipo == "portada_obra_sin_retrato_documentado":
                kind = "obra_sin_retrato"
                b_es, b_en = kind_badge("obra_sin_retrato")
                subj = desc[:56] if desc else "Obra emblemática"
            elif tipo == "portada_obra_sin_retrato_libre":
                kind = "obra_sin_retrato_libre"
                b_es, b_en = kind_badge("obra_sin_retrato_libre")
                subj = "Ópera de Sídney (Obra emblemática)"
            elif tipo == "portada_obra_retrato_libre_pendiente":
                kind = "obra_retrato_pendiente"
                b_es, b_en = kind_badge("obra_retrato_pendiente")
                subj = desc[:56] if desc else "Obra emblemática"
            elif "interino" in tipo:
                kind = "retrato_interino"
                b_es, b_en = kind_badge("retrato_interino")
                subj = "Retrato interino (Team 10)" if aid == "smithson" else "Retrato interino"
            else:
                kind = "obra_emblematica"
                b_es, b_en = kind_badge("obra_emblematica")
                subj = desc[:56] if desc else "Obra adicional"
                # Special clean subjects for primary emblematic covers where no portada_obra row exists (Rossi, Melnikov, Smithson)
                if aid == "rossi" and fn == "rossi_gallaratese.jpg":
                    kind = "obra_retrato_pendiente"
                    b_es, b_en = kind_badge("obra_retrato_pendiente")
                    subj = "Monte Amiata · Gallaratese"
                elif aid == "rossi" and fn == "rossi_iba-kochstrasse.jpg":
                    subj = "IBA Kochstraße · Berlín"
                elif aid == "melnikov" and fn == "melnikov_casa.jpg":
                    kind = "obra_retrato_pendiente"
                    b_es, b_en = kind_badge("obra_retrato_pendiente")
                    subj = "Casa Melnikov · Moscú"
                elif aid == "smithson" and fn == "smithson_garden-building-oxford.jpg":
                    kind = "obra_retrato_pendiente"
                    b_es, b_en = kind_badge("obra_retrato_pendiente")
                    subj = "Garden Building · Oxford"
                elif aid == "smithson" and fn == "smithson_robin-hood-gardens.jpg":
                    subj = "Robin Hood Gardens · Londres"
                elif aid == "kurokawa" and fn == "kurokawa_van-gogh-wing.jpg":
                    subj = "Ala Van Gogh · Ámsterdam"
                elif aid == "labrouste":
                    subj = "Biblioteca Sainte-Geneviève"
                elif aid == "ictino-calicrates":
                    subj = "Columnata del Partenón"
                elif aid == "mnesicles":
                    subj = "Propileos · Vista interior"
                elif aid == "policleto-joven":
                    subj = "Teatro de Epidauro · Graderío"
                elif aid == "antemio-isidoro":
                    subj = "Santa Sofía · Nave (Fossati)"
                elif aid == "utzon":
                    subj = "Planetstaden · Lund"
                elif aid == "vo-toan":
                    subj = "Mausoleo Mohammed V · Galería"
                elif aid == "burnham-root":
                    subj = "Monadnock Building"

            # Make human-friendly Spanish subjects for portada_obra entries
            pretty_portada = {
                "ictino-calicrates_partenon.jpg": "Partenón · Acrópolis de Atenas",
                "mnesicles_propileos.jpg": "Propileos · Acrópolis de Atenas",
                "policleto_teatro-epidauro.jpg": "Teatro de Epidauro",
                "antemio-isidoro_santa-sofia.jpg": "Santa Sofía · Estambul",
                "utzon_opera-sidney.jpg": "Ópera de Sídney",
                "vo-toan_mausoleo-mohammed-v.jpg": "Mausoleo de Mohammed V · Rabat",
                "kurokawa_nakagin.jpg": "Nakagin Capsule Tower · Tokio",
            }
            if fn in pretty_portada:
                subj = pretty_portada[fn]

            entry = {
                "file": meta["rel_file"],
                "source": src_title or fn,
                "credit": autor or "Archivo verificado",
                "license": lic,
                "subject": subj,
                "width": meta["width"],
                "height": meta["height"],
                "origWidth": meta["origWidth"],
                "origHeight": meta["origHeight"],
                "kind": kind,
                "badgeEs": b_es,
                "badgeEn": b_en,
            }
            built_entries.append(entry)
            processed_log.append({
                "batch": "01_graves_sin_portada",
                "architectId": aid,
                "src": fn,
                "out": meta["rel_file"],
                "orig": f"{meta['origWidth']}x{meta['origHeight']}",
                "final": f"{meta['width']}x{meta['height']}",
                "sizeKB": meta["sizeKB"],
                "kind": kind,
                "author": autor,
                "license": lic,
            })

        # For Smithson, put the 4068x4068 Garden Building first as sharpest primary cover
        if aid == "smithson":
            built_entries.sort(key=lambda x: 0 if "garden-building" in x["file"] else (1 if "robin-hood" in x["file"] else 2))

        if aid == "burnham-root":
            # Keep Root entries aside; we'll merge with Burnham from 03_medias below
            root_entries_from_01 = built_entries
        else:
            # Preserve old HARQ portraits as non-destructive 'Archivo previo' chips
            for old in old_entries:
                built_entries.append(make_prev_entry(old))
            new_portraits[aid] = built_entries

        # Log honest pending portrait status for emblematic-work-only grave architects
        if aid in ("utzon", "kurokawa", "rossi", "melnikov", "smithson"):
            pending_log.append({
                "architectId": aid,
                "batch": "01_graves_sin_portada",
                "status": "obra_emblematica_activa_retrato_pendiente",
                "reason": "Sin retrato libre >=2000 px en Wikimedia/museos; portada cubierta con obra emblemática >=2000 px etiquetada y archivo previo conservado.",
            })

    # ------------------------------------------------------------------
    # LAYER 2: 02_bajas (10 covered, 7 pending)
    # ------------------------------------------------------------------
    dir02 = SRC_BASE / "02_bajas"
    mansart_from_02 = None
    piano_obra_from_02 = None
    brinkman_obra_from_02 = None

    with open(dir02 / "REGISTRO_BAJAS.csv", encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            arch_name = row["arquitecto"].strip()
            actual = row["archivo_actual"].strip()
            aid = author_id_from_file(actual)
            estado = row["estado"].strip()
            nuevo = row["archivo_nuevo"].strip()

            if not estado.startswith("DESCARGADO") or not nuevo:
                pending_log.append({
                    "architectId": aid,
                    "architect": arch_name,
                    "batch": "02_bajas",
                    "currentFile": actual,
                    "currentDim": row["tamano_actual"].strip(),
                    "status": estado,
                    "reason": clean_str(row["notas"]),
                })
                continue

            src_path = dir02 / "imagenes" / nuevo
            if not src_path.exists():
                src_path = dir02 / nuevo
            if not src_path.exists():
                print(f"WARN missing 02 file: {src_path}")
                continue
            stem = "02_" + Path(nuevo).stem
            meta = process_image(src_path, stem)
            tipo = row["tipo"].strip()
            autor = clean_str(row["autor"])
            lic = clean_str(row["licencia"])
            fuente_txt = clean_str(row["fuente"])
            notas = clean_str(row["notas"])

            if nuevo in work_file_to_harq_id:
                wid = work_file_to_harq_id[nuevo]
                works_enrichment.setdefault(wid, []).append({
                    "src": "assets/codex/portraits/" + meta["rel_file"],
                    "archivo": Path(meta["rel_file"]).name,
                    "autor": autor or "Archivo verificado",
                    "licencia": lic,
                    "tituloCommons": fuente_txt or nuevo,
                    "anchoOriginal": meta["origWidth"],
                    "altoOriginal": meta["origHeight"],
                })

            is_obra = tipo.lower().startswith("obra")
            if is_obra:
                kind = "obra_sin_retrato" if aid == "apolodoro-damasco" else "obra_retrato_pendiente"
                b_es, b_en = kind_badge(kind)
                if aid == "apolodoro-damasco":
                    b_es = "Grabado histórico · Columna de Trajano (busto previo conservado)"
                    b_en = "Historical engraving · Trajan's Column (prior bust preserved)"
                subj_map = {
                    "max-berg": "Centennial Hall · Breslavia",
                    "brinkman-vlugt": "Fábrica Van Nelle · Róterdam",
                    "apolodoro-damasco": "Columna de Trajano (grabado Met)",
                    "gehry": "Museo Guggenheim Bilbao",
                    "piano-rogers": "Centre Pompidou · París",
                    "sinan": "Mezquita de Süleymaniye · Estambul",
                }
                subj = subj_map.get(aid, tipo)
            else:
                kind = "grabado" if "grabado" in tipo.lower() else "retrato"
                b_es, b_en = kind_badge(kind) if kind != "retrato" else ("Retrato verificado · Rijksmuseum", "Verified portrait · Rijksmuseum")
                subj_map = {
                    "borromini": "Francesco Borromini (Rijksmuseum)",
                    "rietveld": "Gerrit Rietveld (Rijksmuseum)",
                    "bramante": "Donato Bramante (grabado Rijksmuseum)",
                    "le-vau-mansart": "Jules Hardouin-Mansart (Rijksmuseum)",
                }
                subj = subj_map.get(aid, arch_name)

            entry = {
                "file": meta["rel_file"],
                "source": fuente_txt or nuevo,
                "credit": autor or "Rijksmuseum / Colección pública",
                "license": lic,
                "subject": subj,
                "width": meta["width"],
                "height": meta["height"],
                "origWidth": meta["origWidth"],
                "origHeight": meta["origHeight"],
                "kind": kind,
                "badgeEs": b_es,
                "badgeEn": b_en,
            }
            if aid == "bramante":
                entry["noteEs"] = "Hoja de grabado completa del Rijksmuseum (con márgenes editoriales originales; sin escalar)."
                entry["noteEn"] = "Full Rijksmuseum engraving sheet (original plate margins preserved; not upscaled)."

            processed_log.append({
                "batch": "02_bajas",
                "architectId": aid,
                "src": nuevo,
                "out": meta["rel_file"],
                "orig": f"{meta['origWidth']}x{meta['origHeight']}",
                "final": f"{meta['width']}x{meta['height']}",
                "sizeKB": meta["sizeKB"],
                "kind": kind,
                "author": autor,
                "license": lic,
            })

            if actual == "le-vau-mansart-2.jpg":
                mansart_from_02 = entry
            elif actual == "piano-rogers.jpg":
                piano_obra_from_02 = entry
            elif actual == "brinkman-vlugt-2.jpg":
                brinkman_obra_from_02 = entry
            else:
                old_list = existing_portraits.get(aid, [])
                built = [entry]
                # Check if borromini also has alternative engraving borromini_retrato2_rijksmuseum.jpg
                bor2 = dir02 / "imagenes" / "borromini_retrato2_rijksmuseum.jpg"
                if aid == "borromini" and bor2.exists():
                    meta2 = process_image(bor2, "02_borromini_retrato2_rijksmuseum")
                    built.append({
                        "file": meta2["rel_file"],
                        "source": "Rijksmuseum RP-P-2020-2814",
                        "credit": "Anónimo · Rijksmuseum",
                        "license": "Public Domain Mark / CC0",
                        "subject": "Borromini · Grabado alt. (Rijksmuseum)",
                        "width": meta2["width"],
                        "height": meta2["height"],
                        "origWidth": meta2["origWidth"],
                        "origHeight": meta2["origHeight"],
                        "kind": "grabado",
                        "badgeEs": "Grabado histórico alternativo",
                        "badgeEn": "Alternative historical engraving",
                    })
                for old in old_list:
                    built.append(make_prev_entry(old))
                new_portraits[aid] = built
                if is_obra and aid != "apolodoro-damasco":
                    pending_log.append({
                        "architectId": aid,
                        "architect": arch_name,
                        "batch": "02_bajas",
                        "status": "obra_emblematica_activa_retrato_pendiente",
                        "reason": "Sin retrato libre >=2000 px localizado; cubierta con obra emblemática >=2000 px etiquetada y retrato previo conservado.",
                    })

    # ------------------------------------------------------------------
    # LAYER 3: 03_medias (44 downloaded & verified, 2 located, 12 pending)
    # ------------------------------------------------------------------
    dir03 = SRC_BASE / "03_medias"
    medias_by_file: dict[str, dict] = {}
    with open(dir03 / "REGISTRO_MEDIAS.csv", encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            arch_name = row["arquitecto"].strip()
            harq_file = row["archivo_harq"].strip()
            aid = author_id_from_file(harq_file)
            estado = row["estado"].strip()
            desc_file = row["archivo_descargado"].strip()

            if estado != "descargada_verificada" or not desc_file:
                pending_log.append({
                    "architectId": aid,
                    "architect": arch_name,
                    "batch": "03_medias",
                    "currentFile": harq_file,
                    "currentDim": row["dim_harq"].strip(),
                    "status": estado,
                    "reason": clean_str(row["notas"]) or "Sin versión libre >=2000 px descargada en esta pasada.",
                })
                continue

            src_path = dir03 / desc_file
            if not src_path.exists():
                print(f"WARN missing 03 file: {src_path}")
                continue
            stem = "03_" + Path(desc_file).stem
            meta = process_image(src_path, stem)
            kind = normalize_media_kind(row["tipo"])
            b_es, b_en = kind_badge(kind)
            if kind == "retrato":
                b_es, b_en = ("Retrato alta resolución", "High-resolution portrait")
            autor = clean_str(row["autor"]) or "Wikimedia Commons"
            lic = clean_str(row["licencia"]) or "Public domain"
            src_title = clean_str(row["titulo_commons"]) or harq_file
            same_portrait = row["mismo_retrato"].strip().lower().startswith("probable mismo")

            # Find existing subject if partner architect
            old_match = None
            for oe in existing_portraits.get(aid, []):
                if oe["file"] == harq_file:
                    old_match = oe
                    break

            entry = {
                "file": meta["rel_file"],
                "source": src_title,
                "credit": autor,
                "license": lic,
                "width": meta["width"],
                "height": meta["height"],
                "origWidth": meta["origWidth"],
                "origHeight": meta["origHeight"],
                "kind": kind,
                "badgeEs": b_es,
                "badgeEn": b_en,
            }
            if old_match and old_match.get("subject"):
                entry["subject"] = old_match["subject"]
            if aid == "wang-shu":
                entry["noteEs"] = "Nota de verificación: el archivo de origen lleva '2027' en el título de Commons; fecha real de toma pendiente de confirmación."
                entry["noteEn"] = "Verification note: source Commons filename states '2027'; actual capture year pending confirmation."

            medias_by_file[harq_file] = {
                "aid": aid,
                "entry": entry,
                "same_portrait": same_portrait,
                "old_match": old_match,
            }
            processed_log.append({
                "batch": "03_medias",
                "architectId": aid,
                "src": desc_file,
                "out": meta["rel_file"],
                "orig": f"{meta['origWidth']}x{meta['origHeight']}",
                "final": f"{meta['width']}x{meta['height']}",
                "sizeKB": meta["sizeKB"],
                "kind": kind,
                "author": autor,
                "license": lic,
            })

    # Assemble multi-partner and single-author entries cleanly without losing any prior portrait!
    # 1) Multi-partner special merges:
    # le-vau-mansart: slot 1 (Le Vau from 03), slot 2 (Mansart from 02), slot 3 (Le Nôtre from 03) + previous archive chips if different
    lvm_list = []
    if "le-vau-mansart.jpg" in medias_by_file:
        e = medias_by_file["le-vau-mansart.jpg"]["entry"]
        e["subject"] = "Louis Le Vau"
        lvm_list.append(e)
    if mansart_from_02:
        lvm_list.append(mansart_from_02)
    if "le-vau-mansart-3.jpg" in medias_by_file:
        e = medias_by_file["le-vau-mansart-3.jpg"]["entry"]
        e["subject"] = "André Le Nôtre"
        lvm_list.append(e)
    for old in existing_portraits.get("le-vau-mansart", []):
        if old["file"] in ("le-vau-mansart.jpg", "le-vau-mansart-2.jpg"):
            lvm_list.append(make_prev_entry(old))
    new_portraits["le-vau-mansart"] = lvm_list

    # burnham-root: Burnham from 03 + Root from 01 + Monadnock + archived prev
    br_list = []
    if "burnham-root.png" in medias_by_file:
        e = medias_by_file["burnham-root.png"]["entry"]
        e["subject"] = "Daniel Burnham"
        br_list.append(e)
    br_list.extend(root_entries_from_01)
    for old in existing_portraits.get("burnham-root", []):
        br_list.append(make_prev_entry(old))
    new_portraits["burnham-root"] = br_list

    # brinkman-vlugt: Van Nelle emblematic work (>=2000) first, then preserved old portraits of Brinkman & Van der Vlugt
    if brinkman_obra_from_02:
        bv_list = [brinkman_obra_from_02]
        for old in existing_portraits.get("brinkman-vlugt", []):
            bv_list.append(make_prev_entry(old))
        new_portraits["brinkman-vlugt"] = bv_list

    # piano-rogers: Richard Rogers (>=2000 portrait from 03) + Centre Pompidou (>=2000 emblematic work from 02) + old Renzo Piano & Richard Rogers preserved!
    pr_list = []
    if "piano-rogers-2.jpg" in medias_by_file:
        e = medias_by_file["piano-rogers-2.jpg"]["entry"]
        e["subject"] = "Richard Rogers"
        pr_list.append(e)
    if piano_obra_from_02:
        pr_list.append(piano_obra_from_02)
    for old in existing_portraits.get("piano-rogers", []):
        pr_list.append(make_prev_entry(old))
    if pr_list:
        new_portraits["piano-rogers"] = pr_list

    # herzog-de-meuron: both partners upgraded in 03_medias
    hdm_list = []
    for fn in ("herzog-de-meuron-2.jpg", "herzog-de-meuron-3.jpg"):
        if fn in medias_by_file:
            hdm_list.append(medias_by_file[fn]["entry"])
    for old in existing_portraits.get("herzog-de-meuron", []):
        if old["file"] == "herzog-de-meuron-2.jpg":
            hdm_list.append(make_prev_entry(old))
    if hdm_list:
        new_portraits["herzog-de-meuron"] = hdm_list

    # snohetta: Craig Dykers upgraded in 03_medias, Kjetil Trædal Thorsen kept until downloaded
    sn_list = []
    if "snohetta-3.jpg" in medias_by_file:
        sn_list.append(medias_by_file["snohetta-3.jpg"]["entry"])
    for old in existing_portraits.get("snohetta", []):
        if old["file"] == "snohetta-2.jpg":
            w, h = existing_dims.get(old["file"], (0, 0))
            o2 = dict(old)
            o2.update({"width": w, "height": h, "origWidth": w, "origHeight": h, "kind": "retrato", "badgeEs": f"Retrato ({w}×{h} px · mejora ≥2000 pendiente)", "badgeEn": f"Portrait ({w}×{h} px · ≥2000px pending)"})
            sn_list.append(o2)
        else:
            sn_list.append(make_prev_entry(old))
    if sn_list:
        new_portraits["snohetta"] = sn_list

    # Remaining single-file 03_medias updates
    special_handled = {"le-vau-mansart", "burnham-root", "brinkman-vlugt", "piano-rogers", "herzog-de-meuron", "snohetta"}
    for harq_file, info in medias_by_file.items():
        aid = info["aid"]
        if aid in special_handled:
            continue
        entry = info["entry"]
        old_match = info["old_match"]
        built = [entry]
        # Keep previous HARQ portrait as conflict-layer chip whenever subject/framing differs
        if old_match and not info["same_portrait"]:
            built.append(make_prev_entry(old_match))
        new_portraits[aid] = built

    # Compute AFTER stats across all 81 CODEX architects
    after_stats = {
        "totalArchitects": len(all_architect_ids),
        "noPortraitEntry": 0,
        "under500": 0,
        "from500to999": 0,
        "from1000to1999": 0,
        "ge2000": 0,
        "ge2000Portraits": 0,
        "ge2000EmblematicWorks": 0,
        "preservedPrevLayers": 0,
        "newV28Files": len(processed_log),
        "totalV28MB": round(sum(p["sizeKB"] for p in processed_log) / 1024, 2),
    }

    architect_summary = []
    for aid in all_architect_ids:
        if aid == "le-corbusier":
            w, h = existing_dims.get("le-corbusier-portrait.jpg", (0, 0))
            mx = max(w, h)
            if mx >= 2000:
                after_stats["ge2000"] += 1
            elif mx >= 1000:
                after_stats["from1000to1999"] += 1
            elif mx >= 500:
                after_stats["from500to999"] += 1
            else:
                after_stats["under500"] += 1
            architect_summary.append({"id": aid, "file": "le-corbusier-portrait.jpg", "origMax": mx, "kind": "retrato"})
            continue

        entries = new_portraits.get(aid, [])
        if not entries:
            after_stats["noPortraitEntry"] += 1
            architect_summary.append({"id": aid, "file": None, "origMax": 0, "kind": "none"})
            continue

        primary = entries[0]
        orig_mx = max(primary.get("origWidth", primary.get("width", 0)), primary.get("origHeight", primary.get("height", 0)))
        if orig_mx >= 2000:
            after_stats["ge2000"] += 1
            if str(primary.get("kind", "")).startswith("obra"):
                after_stats["ge2000EmblematicWorks"] += 1
            else:
                after_stats["ge2000Portraits"] += 1
        elif orig_mx >= 1000:
            after_stats["from1000to1999"] += 1
        elif orig_mx >= 500:
            after_stats["from500to999"] += 1
        else:
            after_stats["under500"] += 1

        after_stats["preservedPrevLayers"] += sum(1 for e in entries if e.get("isArchivePrev"))
        architect_summary.append({
            "id": aid,
            "file": primary["file"],
            "orig": f"{primary.get('origWidth',0)}x{primary.get('origHeight',0)}",
            "delivered": f"{primary.get('width',0)}x{primary.get('height',0)}",
            "kind": primary.get("kind"),
            "variants": len(entries),
        })

    # Write src/data/architectMedia.ts
    ts_lines = [
        "/** Source titles resolve to verified local archive credits with creator, resolution and licensing terms (no external links). */",
        "export type PortraitKind =",
        "  | 'retrato'",
        "  | 'obra_emblematica'",
        "  | 'obra_sin_retrato'",
        "  | 'obra_sin_retrato_libre'",
        "  | 'obra_retrato_pendiente'",
        "  | 'estatua'",
        "  | 'busto'",
        "  | 'medalla'",
        "  | 'grabado'",
        "  | 'dibujo'",
        "  | 'pintura'",
        "  | 'duo'",
        "  | 'retrato_interino'",
        "  | 'archivo_previo';",
        "",
        "export interface Portrait {",
        "  file: string;",
        "  source: string;",
        "  credit: string;",
        "  license: string;",
        "  subject?: string;",
        "  width?: number;",
        "  height?: number;",
        "  origWidth?: number;",
        "  origHeight?: number;",
        "  kind?: PortraitKind;",
        "  badgeEs?: string;",
        "  badgeEn?: string;",
        "  noteEs?: string;",
        "  noteEn?: string;",
        "  isArchivePrev?: boolean;",
        "}",
        "",
        "export const PORTRAITS: Record<string, Portrait[]> = {",
    ]
    # Preserve deterministic order following CODEX_DIRECTORY
    ordered_keys = [aid for aid in all_architect_ids if aid in new_portraits]
    for k in new_portraits:
        if k not in ordered_keys:
            ordered_keys.append(k)
    for k in ordered_keys:
        ts_lines.append(f'  {json.dumps(k, ensure_ascii=False)}: {json.dumps(new_portraits[k], ensure_ascii=False)},')
    ts_lines.append("};")
    ts_lines.append("")
    ts_lines.append("export const BIOGRAPHIES: Record<string, string[]> = {")
    for k, v in biographies.items():
        ts_lines.append(f'  {json.dumps(k, ensure_ascii=False)}: {json.dumps(v, ensure_ascii=False)},')
    ts_lines.append("};")
    ts_lines.append("")

    (ROOT / "src" / "data" / "architectMedia.ts").write_text("\n".join(ts_lines), encoding="utf-8")

    # Write work media enrichment JSON
    (ROOT / "src" / "data" / "architectWorksMediaV28.json").write_text(
        json.dumps(works_enrichment, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    # Write registry JSON & Markdown in actualizacion/
    registry = {
        "generatedAt": "2026-12-28",
        "sourcePackage": "Actualizacion arquitectos/harq-arquitectos-benchmark-28dic",
        "before": before_stats,
        "after": after_stats,
        "processedFilesCount": len(processed_log),
        "processedFiles": processed_log,
        "pendingCount": len(pending_log),
        "pending": pending_log,
        "architectSummary": architect_summary,
    }
    (ACTUALIZACION_DIR / "architects-benchmark-registry.json").write_text(
        json.dumps(registry, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    md_lines = [
        "# HARQ — Registro de Integración Benchmark de Arquitectos (28-dic-2026)",
        "",
        "## Conteos ANTES vs DESPUÉS (81 arquitectos en `CODEX_DIRECTORY`)",
        "",
        "| Métrica | ANTES | DESPUÉS |",
        "|---|---:|---:|",
        f"| Arquitectos totales en Codex | {before_stats['totalArchitects']} | {after_stats['totalArchitects']} |",
        f"| Sin portada propia | {before_stats['noPortraitEntry']} | {after_stats['noPortraitEntry']} |",
        f"| Portada < 500 px (graves / bajas) | {before_stats['under500']} | {after_stats['under500']} |",
        f"| Portada 500–999 px (medias) | {before_stats['from500to999']} | {after_stats['from500to999']} |",
        f"| Portada 1000–1999 px | {before_stats['from1000to1999']} | {after_stats['from1000to1999']} |",
        f"| **Portada verificada ≥ 2000 px (origen)** | **{before_stats['ge2000']}** | **{after_stats['ge2000']}** ({after_stats['ge2000Portraits']} retratos + {after_stats['ge2000EmblematicWorks']} obras emblemáticas etiquetadas) |",
        f"| Capas de conflicto (`Archivo previo` conservado) | 0 | {after_stats['preservedPrevLayers']} |",
        f"| Nuevos archivos WebP optimizados en `portraits/v28/` | 0 | {after_stats['newV28Files']} ({after_stats['totalV28MB']} MB) |",
        "",
        f"## Pendientes honestos ({len(pending_log)} registros)",
        "",
        "| ID | Lote | Estado | Motivo |",
        "|---|---|---|---|",
    ]
    for p in pending_log:
        md_lines.append(f"| `{p['architectId']}` | {p['batch']} | {p['status']} | {p['reason']} |")
    (ACTUALIZACION_DIR / "architects-benchmark-registry.md").write_text("\n".join(md_lines) + "\n", encoding="utf-8")

    print("\n=== ARCHITECTS BENCHMARK SUMMARY ===")
    print("BEFORE:", json.dumps(before_stats, ensure_ascii=False))
    print("AFTER :", json.dumps(after_stats, ensure_ascii=False))
    print(f"Work galleries enriched: {len(works_enrichment)} works ({sum(len(v) for v in works_enrichment.values())} plates)")
    print(f"Pending honest items logged: {len(pending_log)}")


if __name__ == "__main__":
    main()
