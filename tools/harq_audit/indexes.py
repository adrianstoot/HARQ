"""Classify the auxiliary indexes without promoting references to works."""
from collections import Counter, defaultdict
import re
from package_data import checksum, unique_suffix
from works import normalize

# The course numbering is offset and later changes volume in the app.
ERAS = {
    "I.1": "antiguedad-oriental", "I.2": "grecia", "I.3": "roma",
    "I.4": "edad-media", "I.5": "renacimiento", "I.6": "barroco",
    "I.7": "industrial-vanguardias", "I.8": "movimiento-moderno", "I.9": "contemporanea",
}


def library(docs):
    first = unique_suffix(docs, "libros_indice.json")
    second = unique_suffix(docs, "libros_nuevos_indice.json")
    books = [{"grupo": "índice inicial", **row} for row in first["libros"]]
    remaining = list(second)
    repeated = 0
    for group in ("clasicos", "construccion", "teoricos"):
        for row in unique_suffix(docs, group + ".json"):
            if row in remaining:
                remaining.remove(row)
                repeated += 1
            books.append({"grupo": group, **row})
    books.extend({"grupo": "solo en el índice general", **row} for row in remaining)
    # Index strings include whole years. Neither these nor the remaining
    # candidate headings constitute verified independent catalogue entries.
    lc = []
    for volume, entries in first["oeuvre_complete_proyectos"].items():
        for label in entries:
            date = bool(re.fullmatch(r"\d{4}(?:\s*[/–-]\s*\d{2,4})?", label.strip()))
            lc.append({"volumen": volume, "texto": label, "solo_fecha": date})
    by_title = defaultdict(list)
    for book in books:
        by_title[normalize(book["titulo"])].append(book.get("id") or book.get("archivo"))
    toc = first["historia_toc"]
    return {
        "resumen": {"libros": len(books), "copias_de_indices": repeated,
                    "entradas_historia": sum(map(len, toc.values())),
                    "entradas_oeuvre": len(lc), "solo_fecha": sum(x["solo_fecha"] for x in lc)},
        "titulos_a_revisar": [v for v in by_title.values() if len(v) > 1],
        "libros": books, "historia": toc, "indice_oeuvre": lc,
    }


def thematic(docs, pictures, catalog):
    eras = {x["id"]: x for x in catalog["epocas"]}
    images = unique_suffix(docs, "registro_imagenes.json")
    groups = defaultdict(list)
    for img in images:
        code = img["era"].split("_")[0].replace("I", "I.")
        if code not in ERAS:
            raise ValueError(f"Época desconocida en imágenes: {code}")
        raw = unique_suffix(pictures, img["archivo"])
        groups[code].append({**img, "sha256": checksum(raw), "revisar_licencia": True})
    techniques, totals = [], Counter()
    for entry in unique_suffix(docs, "tecnicas.json"):
        code = entry["era"].split()[0]
        techniques.append({**entry, "harq": eras[ERAS[code]], "archivos": groups.pop(code, [])})
        for key in ("herramientas", "maquinas_elevacion", "sistemas", "materiales", "obras_ejemplo"):
            totals[key] += len(entry[key])
    if groups:
        raise ValueError("Hay imágenes de épocas sin ficha técnica")

    periods = unique_suffix(docs, "imperios.json")
    stages = [s for period in periods for s in period["etapas"]]
    for stage in stages:
        stage["fechas_numericas"] = all(isinstance(stage[key], int) for key in ("desde", "hasta"))
        stage["geometria_incluida"] = bool(stage.get("geometry") or stage.get("geometria"))
    return {
        "resumen": {"epocas": len(techniques), **totals, "imagenes_tecnicas": len(images),
                    "cronologias": len(periods), "etapas": len(stages),
                    "fechas_por_normalizar": sum(not s["fechas_numericas"] for s in stages),
                    "con_geometria": sum(s["geometria_incluida"] for s in stages)},
        "tecnicas": techniques, "cronologias": periods,
    }
