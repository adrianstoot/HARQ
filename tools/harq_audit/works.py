"""Conservative suggestions only. Never copy coordinates or change the source catalogue."""
from collections import defaultdict, Counter
from difflib import SequenceMatcher
import re
import unicodedata

from package_data import checksum

# Reviewed HARQ2 -> HARQ correspondences, still subject to the location check.
ALIASES = {"pabellon-vidrio": "pabellon-vidrio-colonia", "centro-seinajoki": "centro-civico-seinajoki"}


def normalize(text):
    s = unicodedata.normalize("NFKD", text or "").casefold()
    return " ".join(re.findall(r"[a-z0-9]+", "".join(c for c in s if not unicodedata.combining(c))))


def base(text):
    return normalize(re.split(r"[(,;]", text, 1)[0])


def repetitions(rows):
    results = []
    for field in ("id", "titulo_localidad"):
        groups = defaultdict(list)
        for i, row in enumerate(rows, 1):
            if field == "id":
                key = row["id"]
            else:
                key = (base(row["nombre_es"]), base(row["ciudad"]), normalize(row["pais"]))
                if not all(key):
                    continue
            groups[key].append({"fila": i, "id": row["id"]})
        for key, items in groups.items():
            if key and len(items) > 1:
                results.append({"criterio": field, "clave": key, "filas": items})
    return results


def match_work(row, works):
    # A homonymous building in a different city is not a match. Keep collisions
    # on the identifier visible, even in the event of conflicting metadata.
    expected = ALIASES.get(row["id"], row["id"])
    found, uncertain = [], []
    for work in works:
        same_id = work["id"] in (row["id"], expected)
        same_place = (base(row["ciudad"]) == base(work["city"]) != "" and
                      normalize(row["pais"]) == normalize(work["country"]) != "")
        if not (same_id or same_place):
            continue
        if not same_place:
            uncertain.append((work, "Identificador coincidente con ubicación distinta o incompleta"))
            continue
        pairs = [(base(row.get("nombre_" + lang, "")), base(work["title"].get(lang, "")))
                 for lang in ("es", "en")]
        score = max((SequenceMatcher(None, a, b).ratio() for a, b in pairs if a and b), default=0)
        if same_id:
            if score < .5:
                uncertain.append((work, "El identificador coincide pero el título difiere"))
            else:
                method = "ID" if row["id"] == work["id"] else "Equivalencia revisada"
                found.append((work, method + ", ciudad y país"))
        elif score == 1:
            found.append((work, "Título, ciudad y país"))
        elif score >= .84:
            uncertain.append((work, "Título similar en la misma ciudad"))
    if len(found) == 1 and not uncertain:
        return "existente", found[0][0], found[0][1], []
    if found or uncertain:
        return "revisar", None, "Requiere contraste manual", [
            {"id": w["id"], "motivo": reason} for w, reason in found + uncertain]
    return "candidata", None, "Sin coincidencia en el catálogo actual", []


def category(status):
    text = normalize(status)
    if text.startswith("sistema"):
        return "sistema"
    if "no construido" in text:
        return "proyecto"
    if text.startswith("demolid"):
        return "desaparecida"
    if text.startswith("construida"):
        return "construida"
    return "revisar"


def author_links(credit, directory, linked_id=None):
    text = " " + normalize(credit) + " "
    links = []
    for author in directory:
        linked = author["id"] == linked_id
        name = normalize(author["name"])
        if author["id"] == "mies":
            name = "mies van der rohe"
        if linked or (name and " " + name + " " in text):
            links.append({**author, "origen": "catálogo" if linked else "nombre en créditos"})
    return links


def audit_works(rows, catalog, media, pictures):
    existing = catalog["obras"]
    internal = repetitions(rows)
    blocked = {item["fila"] for group in internal for item in group["filas"]}
    photos = {k: checksum(data) for k, data in pictures.items()}
    catalogue_duplicates = repetitions([
        {"id": w["id"], "nombre_es": w["title"]["es"], "pais": w["country"], "ciudad": w["city"]}
        for w in existing])
    result = []
    for i, row in enumerate(rows, 1):
        decision, work, evidence, suggestions = match_work(row, existing)
        if i in blocked:
            decision, evidence = "revisar", "Repetición dentro del lote de origen"
        kind = category(row["estado"])
        if kind == "sistema" and decision == "candidata":
            decision, evidence = "técnica", "Sistema constructivo sin emplazamiento único"
        author = author_links(row["arquitecto"], catalog["autores"], work and work.get("architectId"))
        local = media["por_obra"][row["id"]].copy()
        issues = []
        for field in ("imagen", "plano"):
            if not row.get(field):
                continue
            path = row[field]["archivo"]
            if path not in photos:
                issues.append("Falta el archivo " + path)
                continue
            local["imagenes" if field == "imagen" else "planos"] += 1
            local["revisar_licencia"] += 1

        date_conflict = False
        if work:
            def years(text):
                return re.findall(r"\b\d{4}\b", text)
            date_conflict = years(work["fecha"]) != years(row["fechas"])
            if date_conflict:
                issues.append("Contrastar las fechas antes de combinar las fichas")
            geo = "Conservar la ubicación del catálogo"
        elif kind in ("sistema", "proyecto"):
            geo = "Excluir del mapa de edificios construidos"
        elif not row["coordenadas"]:
            geo = "Localizar y verificar el emplazamiento"
        else:
            geo = "Validar las coordenadas del paquete"
        if not author:
            issues.append("Sin vínculo confirmado al Códex")
        if not local["imagenes"] and not local["planos"]:
            issues.append("Sin material gráfico local en este lote")
        if local["revisar_licencia"]:
            issues.append("Revisar créditos y condiciones de uso")
        if any("dimension" in normalize(p) for p in row["pendiente"]):
            issues.append("Verificar dimensiones")
        result.append({
            "fila": i, "id": row["id"], "nombre": row["nombre_es"], "decision": decision,
            "clase": kind, "motivo": evidence, "alternativas": suggestions,
            "harq": work, "codex": author, "mapa": geo, "fechas_distintas": date_conflict,
            "recursos": local, "revision": issues, "origen": row,
        })
    # Distinct spellings in one batch can still point to the same target.
    by_target = defaultdict(list)
    for item in result:
        if item["harq"]:
            by_target[item["harq"]["id"]].append(item)
    for key, items in by_target.items():
        if len(items) > 1:
            internal.append({"criterio": "mismo_destino", "clave": key,
                             "filas": [{"fila": x["fila"], "id": x["id"]} for x in items]})
            for item in items:
                item.update(decision="revisar", motivo="Varias fichas apuntan a la misma obra de HARQ")
    totals = Counter(x["decision"] for x in result)
    return {
        "resumen": {"catalogo": len(existing), "perfiles": len(catalog["autores"]), "lote": len(rows),
                    **{k: totals[k] for k in ("existente", "candidata", "técnica", "revisar")},
                    "por_clase": dict(Counter(x["clase"] for x in result)),
                    "fechas_distintas": sum(x["fechas_distintas"] for x in result),
                    "sin_coordenadas_origen": sum(not x["coordenadas"] for x in rows),
                    "con_vinculo_codex": sum(bool(x["codex"]) for x in result),
                    "con_graficos": sum(bool(x["recursos"]["imagenes"] or x["recursos"]["planos"]) for x in result)},
        "repeticiones_lote": internal, "repeticiones_catalogo": catalogue_duplicates,
        "sha256_graficos_nucleo": photos, "fichas": result,
    }
