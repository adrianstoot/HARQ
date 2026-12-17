"""Generate a private, reproducible HARQ2 review. No database or website writes."""
import argparse
from collections import Counter, defaultdict
from pathlib import Path
import json

from indexes import library, thematic
from media import audit_media
from package_data import catalog, checksum, folder, read_package, unique_suffix
from works import audit_works

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "auditoria-harq"


def asset_matches(pictures):
    # Filter by size before reading files from the app. No thumbnail matches.
    source = defaultdict(list)
    sizes = {len(raw) for raw in pictures.values()}
    for path, raw in pictures.items():
        source[checksum(raw)].append(path)
    matches = []
    for path in sorted((ROOT / "public").rglob("*")):
        if path.suffix.lower() not in {".jpg", ".jpeg", ".png"} or not path.is_file():
            continue
        if path.stat().st_size in sizes:
            digest = checksum(path.read_bytes())
            if digest in source:
                matches.append({"archivo_harq": path.relative_to(ROOT).as_posix(),
                                "paquete": source[digest], "sha256": digest})
    return matches


def audit(path):
    docs, pictures, manifest = read_package(path)
    app = catalog()
    rows = unique_suffix(docs, "fichas_harq2.json")
    groups = [row for group in "ABCD" for row in unique_suffix(docs, f"grupo{group}/registro.json")]
    media = audit_media(unique_suffix(docs, "registro_repositorios.json"), rows,
                        folder(pictures, "08_REPOSITORIOS_INVESTIGACION"), groups)
    works = audit_works(rows, app, media, folder(pictures, "07_HARQ2_UPV_NUCLEO"))
    media["coincidencias_public"] = asset_matches(pictures)
    media["resumen"]["coincidencias_public"] = len(media["coincidencias_public"])
    books = library(docs)
    themes = thematic(docs, pictures, app)

    queue = defaultdict(list)
    for row in works["fichas"]:
        item = {"id": row["id"], "fila": row["fila"], "clase": row["clase"],
                "id_harq": row["harq"]["id"] if row["harq"] else None}
        queue[row["decision"]].append(item)
        if row["fechas_distintas"]:
            queue["contrastar_fechas"].append({**item, "catalogo": row["harq"]["fecha"],
                                             "paquete": row["origen"]["fechas"]})
    candidates = Counter(x["clase"] for x in queue.get("candidata", []))
    summary = {
        "paquete": manifest["paquete"], "parte": manifest["parte"],
        "archivos_no_disponibles": len(manifest["no_disponibles"]),
        "json_analizados": len(docs), "obras": works["resumen"], "candidatas_por_clase": dict(candidates),
        "repeticiones_lote": len(works["repeticiones_lote"]),
        "repeticiones_catalogo": len(works["repeticiones_catalogo"]),
        "repositorios": media["resumen"], "biblioteca": books["resumen"], "temas": themes["resumen"],
    }
    return {"resumen": summary, "cola": queue, "obras": works, "recursos": media,
            "biblioteca": books, "temas": themes, "inventario": manifest}


def render(results):
    page = Path(__file__).with_name("report.html").read_text(encoding="utf-8")
    # Keep inputs entirely within a data block. All displayed text uses textContent.
    content = {"summary": results["resumen"], "rows": results["obras"]["fichas"],
               "resources": results["recursos"]["recursos"],
               "eras": [dict(origen=x["era"], **x["harq"]) for x in results["temas"]["tecnicas"]]}
    payload = json.dumps(content, ensure_ascii=False, allow_nan=False).replace("<", "\\u003c")
    return page.replace("__AUDIT_JSON__", payload)


def main():
    parser = argparse.ArgumentParser(description="Audita los JSON del paquete HARQ v3 sin importarlos.")
    parser.add_argument("zip", type=Path, help="Paquete v3 o su parte final .zip")
    args = parser.parse_args()
    results = audit(args.zip)
    files = {name + ".json": json.dumps(value, ensure_ascii=False, indent=2, allow_nan=False) + "\n"
             for name, value in results.items()}
    files["informe.html"] = render(results)
    if OUTPUT.resolve().parent != ROOT or OUTPUT.is_symlink():
        raise ValueError("La carpeta de resultados debe pertenecer al proyecto")
    OUTPUT.mkdir(exist_ok=True)
    for name, content in files.items():
        file = OUTPUT / name
        if file.is_symlink():
            raise ValueError(f"El archivo de destino es un enlace: {name}")
        file.write_text(content, encoding="utf-8", newline="\n")
    print(json.dumps(results["resumen"], ensure_ascii=True, indent=2))
    print(OUTPUT / "informe.html")


if __name__ == "__main__":
    main()
