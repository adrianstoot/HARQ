#!/usr/bin/env python3
"""
HARQ — Convert all 21 verified Frank Lloyd Wright work covers (04_flw_referencia)
to crisp WebP in public/assets/works/wright-v28/ (<=2200px long edge, NEVER upscaled).
"""
import csv
import json
import re
from pathlib import Path
from PIL import Image, ImageOps

Image.MAX_IMAGE_PIXELS = 300_000_000

ROOT = Path(r"D:\JALAL\ETSA\HARQ")
FLW_DIR = ROOT / "Actualizacion arquitectos" / "harq-arquitectos-benchmark-28dic" / "04_flw_referencia"
OUT_DIR = ROOT / "public" / "assets" / "works" / "wright-v28"
OUT_DIR.mkdir(parents=True, exist_ok=True)
ACT_DIR = ROOT / "actualizacion"
ACT_DIR.mkdir(parents=True, exist_ok=True)

MAX_LONG_EDGE = 2200
WEBP_QUALITY = 86


def clean_author(raw: str, filename: str) -> str:
    s = re.sub(r"\s+", " ", (raw or "").strip())
    if "Timothy A. Gonsalves" in s:
        return "Timothy A. Gonsalves"
    if not s and filename == "larkin-building-buffalo.jpg":
        return "Fotografía histórica de archivo (1906)"
    return s or "Archivo verificado"


def main():
    records = []
    total_kb = 0.0
    with open(FLW_DIR / "registro_imagenes.csv", encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            work_id = row["id_obra"].strip()
            obra = row["obra"].strip()
            fn = row["archivo"].strip()
            src_path = FLW_DIR / "imagenes_obras" / fn
            if not src_path.exists():
                raise FileNotFoundError(f"Missing FLW image: {src_path}")
            stem = Path(fn).stem
            out_path = OUT_DIR / f"{stem}.webp"

            with Image.open(src_path) as im:
                im = ImageOps.exif_transpose(im)
                orig_w, orig_h = im.size
                if im.mode not in ("RGB", "RGBA"):
                    im = im.convert("RGB")
                elif im.mode == "RGBA":
                    bg = Image.new("RGB", im.size, (18, 16, 13))
                    bg.paste(im, mask=im.split()[3])
                    im = bg
                long_edge = max(orig_w, orig_h)
                if long_edge > MAX_LONG_EDGE:
                    scale = MAX_LONG_EDGE / float(long_edge)
                    new_w = max(1, round(orig_w * scale))
                    new_h = max(1, round(orig_h * scale))
                    im = im.resize((new_w, new_h), Image.Resampling.LANCZOS)
                else:
                    # NEVER upscale (keeps Larkin 630x504 native historical photo honest)
                    new_w, new_h = orig_w, orig_h
                im.save(out_path, "WEBP", quality=WEBP_QUALITY, method=5)

            kb = round(out_path.stat().st_size / 1024, 1)
            total_kb += kb
            author = clean_author(row.get("autor", ""), fn)
            rec = {
                "id_obra": work_id,
                "obra": obra,
                "src": f"assets/works/wright-v28/{stem}.webp",
                "archivo": f"{stem}.webp",
                "autor": author,
                "licencia": row.get("licencia", "").strip(),
                "tituloCommons": row.get("titulo_commons", "").strip().replace("File:", ""),
                "anchoOriginal": orig_w,
                "altoOriginal": orig_h,
                "anchoWeb": new_w,
                "altoWeb": new_h,
                "sizeKB": kb,
                "nota": "Fotografía histórica de 1906 (edificio demolido en 1950); mantenida en 630×504 sin escalar." if work_id == "larkin-building-buffalo" else "",
            }
            records.append(rec)
            print(f"  {work_id:30s} {orig_w}x{orig_h} -> {new_w}x{new_h} ({kb} KB) | {author} | {rec['licencia']}")

    out_json = ACT_DIR / "flw-images-v28.json"
    out_json.write_text(json.dumps(records, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"\nProcessed {len(records)} FLW covers -> {total_kb/1024:.2f} MB total in public/assets/works/wright-v28/")


if __name__ == "__main__":
    main()
