"""Read the supplied HARQ v3 package in memory. Never unpack or run its contents."""
from collections import Counter
import hashlib
import io
import json
from pathlib import Path
import subprocess
import zipfile


def catalog():
    snapshot = subprocess.run(
        ["node", str(Path(__file__).with_name("catalog.mjs"))],
        stdout=subprocess.PIPE, check=True,
    )
    return json.loads(snapshot.stdout)


def checksum(content):
    return hashlib.sha256(content).hexdigest()


def read_json(raw):
    def unique(pairs):
        obj = dict(pairs)
        if len(obj) != len(pairs):
            raise ValueError("Se repite una clave dentro de un objeto JSON")
        return obj
    return json.loads(raw.decode("utf-8-sig"), object_pairs_hook=unique)


def read_package(path):
    docs, pictures, pending, inventory = {}, {}, [], []
    budget = 320 * 1024**2
    nested = {
        "HARQ_imperios_2D_3D.zip", "HARQ_tecnicas_construccion.zip",
        "HARQ_tecnicas_imagenes_cientificas.zip",
        "HARQ_dataset_valencia_espana.zip", "HARQ_suplemento_imagenes_47.zip",
    }

    def scan(z, prefix="", last_disk=0):
        nonlocal budget
        for item in z.infolist():
            if item.is_dir():
                continue
            name = item.filename.replace("\\", "/").removeprefix("Actualizacion HARQ/")
            key = prefix + name
            if item.volume != last_disk or item.header_offset < 0:
                pending.append({"archivo": key, "volumen": item.volume + 1})
                continue
            is_json = name.lower().endswith(".json")
            is_picture = name.lower().endswith((".png", ".jpg", ".jpeg")) and key.startswith(("04_", "07_", "08_"))
            is_package = not prefix and name.split("/")[-1] in nested
            if not (is_json or is_picture or is_package):
                continue
            budget -= item.file_size
            if budget < 0 or (is_json and item.file_size > 32 * 1024**2):
                raise ValueError("Límite local de lectura superado en " + key)
            if key in docs or key in pictures:
                raise ValueError("Ruta repetida en el paquete: " + key)
            raw = z.read(item)  # includes the CRC check for each file read
            if is_package:
                with zipfile.ZipFile(io.BytesIO(raw)) as child:
                    scan(child, key + "!/")
            elif is_json:
                obj = read_json(raw)
                docs[key] = obj
                inventory.append({"archivo": key, "bytes": len(raw), "sha256": checksum(raw),
                                  "tipo": "lista" if isinstance(obj, list) else "objeto",
                                  "elementos_raiz": len(obj)})
            else:
                pictures[key] = raw

    with zipfile.ZipFile(path) as archive:
        # Split ZIPs expose the complete directory even when only the last disk
        # is present. Header offsets on earlier disks must never be read here.
        disk = max((x.volume for x in archive.infolist()), default=0)
        scan(archive, last_disk=disk)

    manifest = {"paquete": path.name, "parte": disk + 1, "json": inventory,
                "no_disponibles": pending, "anterior_por_volumen": dict(Counter(x["volumen"] for x in pending))}
    return docs, pictures, manifest


def unique_suffix(files, suffix):
    found = [v for k, v in files.items() if k.endswith("/" + suffix)]
    if len(found) != 1:
        raise ValueError(f"Se esperaba una única entrada para {suffix}, se encontraron {len(found)}")
    return found[0]


def folder(files, top):
    return {k.split("/", 1)[1]: v for k, v in files.items() if k.startswith(top + "/")}
