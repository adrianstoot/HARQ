"""Cruce local de los índices y ficheros de 08_REPOSITORIOS_INVESTIGACION."""

import hashlib
import json
from collections import Counter, defaultdict


# Correspondencias comprobadas con los nombres de las fichas del núcleo.
ALIAS = {
    "almacenes-schocken-stuttgart": "almacenes-schocken",
    "catedral-santa-maria-tokio": "catedral-tokio",
    "centro-civico-seinajoki": "centro-seinajoki",
    "edificio-narkomfin": "narkomfin",
    "hangares-orly-freyssinet": "hangares-orly",
    "iglesia-san-francisco-pampulha": "iglesia-pampulha",
    "la-citta-nuova": "citta-nuova",
    "mercado-abastos-algeciras": "mercado-algeciras",
    "pabellon-cemento-maillart": "pabellon-cemento",
    "pabellon-de-vidrio": "pabellon-vidrio",
    "pabellon-esprit-nouveau": "esprit-nouveau",
    "pabellon-rayos-cosmicos": "rayos-cosmicos",
    "pabellon-suizo-paris": "pabellon-suizo",
    "palacio-soviets-le-corbusier": "palacio-soviets",
    "plan-obus-argel": "plan-argel",
    "restaurante-los-manantiales": "los-manantiales",
    "sede-diario-pravda-vesnin": "sede-pravda",
}
ROLES = {"imagen": "imagenes", "plano": "planos", "enlace": "enlaces"}


def _index(rows):
    # Los registros de grupo omiten el campo grupo. Conservar multiplicidades.
    return Counter(json.dumps({k: v for k, v in row.items() if k != "grupo"},
                              sort_keys=True, ensure_ascii=False) for row in rows)


def audit_media(records, fichas, repo_members, groups):
    """Cuenta el índice global una vez y contrasta sus copias sin abrir URL."""
    global_index, group_index = _index(records), _index(groups)
    matched = sum((global_index & group_index).values())
    duplicates = []
    if matched:
        duplicates.append({
            "tipo": "registros_repetidos_en_grupos",
            "cantidad": matched,
            "motivo": "Los campos coinciden salvo grupo. Se cuenta solo el índice global.",
        })

    hashes = {p: hashlib.sha256(data).hexdigest() for p, data in repo_members.items()}
    by_hash = defaultdict(list)
    for path in sorted(hashes):
        by_hash[hashes[path]].append(path)
    for digest, paths in by_hash.items():
        if len(paths) > 1:
            duplicates.append({"tipo": "archivos_identicos", "sha256": digest, "rutas": paths})

    by_work = {f["id"]: dict(imagenes=0, planos=0, enlaces=0, revisar_licencia=0)
               for f in fichas}
    resources, unlinked, conflicts = [], [], []
    urls = defaultdict(list)
    expected = set()
    totals = Counter()
    for number, row in enumerate(records, 1):
        original = row["obra_id"]
        work = original if original in by_work else ALIAS.get(original)
        if work not in by_work:
            work = None
            unlinked.append({"registro": number, "obra_id_original": original})

        role, location = row["tipo"], row["archivo_o_url"]
        local = role != "enlace"
        item = {
            **row, "registro": number, "obra_id_original": original, "obra_id": work,
            "rol": role, "revisar_licencia": local,
        }
        if local:
            paths = [location, f"{row['grupo']}/{location}"]
            expected.update(paths)
            available = {p: hashes[p] for p in paths if p in hashes}
            item["archivos_sha256"] = available
            if len(set(available.values())) > 1:
                conflicts.append({"registro": number, "archivos_sha256": available})
        else:
            urls[location].append(number)
        resources.append(item)
        key = ROLES[role]
        totals[key] += 1
        if work is not None:
            by_work[work][key] += 1
            by_work[work]["revisar_licencia"] += int(local)

    shared = {url: refs for url, refs in urls.items() if len(refs) > 1}
    for url, refs in shared.items():
        duplicates.append({
            "tipo": "url_compartida", "url": url, "registros": refs,
            "obras": [resources[n - 1]["obra_id"] for n in refs],
            "motivo": "Misma URL literal. Se conservan las asociaciones con cada obra.",
        })

    missing = sorted(expected - hashes.keys())
    extra = sorted(hashes.keys() - expected)
    return {
        "resumen": {
            "registros": len(records), "registros_grupos": len(groups),
            "coincidencias_indices": matched, "sin_vincular": len(unlinked),
            "obras_con_recursos": sum(any(counts.values()) for counts in by_work.values()),
            **{k: totals[k] for k in ROLES.values()},
            "revisar_licencia": totals["imagenes"] + totals["planos"],
            "url_unicas": len(urls), "url_compartidas": len(shared),
            "archivos": len(hashes), "sha256_unicos": len(by_hash),
            "copias_identicas": len(hashes) - len(by_hash),
            "archivos_faltantes": len(missing), "archivos_extra": len(extra),
            "copias_discrepantes": len(conflicts),
        },
        "criterio": (
            "Cantidades declaradas en registro_repositorios.json. Filas numeradas desde 1. "
            "Fuente y licencia se transcriben como créditos y condiciones declaradas. "
            "Revisar cada imagen y plano antes de reutilizarlos. Los enlaces son solo "
            "referencias. No se han verificado permisos ni destinos externos."
        ),
        "por_obra": by_work, "recursos": resources, "duplicados": duplicates,
        "sin_vincular": unlinked, "archivos_faltantes": missing,
        "archivos_extra": [{"ruta": p, "sha256": hashes[p]} for p in extra],
        "copias_discrepantes": conflicts,
        "solo_en_global": [json.loads(k) for k in (global_index - group_index).elements()],
        "solo_en_grupos": [json.loads(k) for k in (group_index - global_index).elements()],
    }
