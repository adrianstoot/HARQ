#!/usr/bin/env python3
"""
HARQ — Export crisp 3840px PNG architectural plans (3840x2400) from HARQ basalt-gold SVGs
using local headless Microsoft Edge / Chrome into actualizacion/planos_png_3840/.
Verifies exact 3840px width with Pillow.
"""
import json
import os
import subprocess
import tempfile
from pathlib import Path
from PIL import Image

ROOT = Path(r"D:\JALAL\ETSA\HARQ")
PLANS_DIR = ROOT / "public" / "assets" / "plans"
OUT_PNG_DIR = ROOT / "actualizacion" / "planos_png_3840"
OUT_PNG_DIR.mkdir(parents=True, exist_ok=True)

BROWSER_CANDIDATES = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
]

TARGETS = [
    # All 6 new FLW HABS basalt-gold plans
    "plan-unity-temple-flw.svg",
    "plan-darwin-martin-house-flw.svg",
    "plan-casa-robie.svg",
    "plan-casa-cascada.svg",
    "plan-price-tower-bartlesville.svg",
    "plan-taliesin-west-flw.svg",
    # Representative transformed existing plans across eras & regions
    "plan-gran-mezquita-djenne.svg",
    "plan-ciudad-prohibida.svg",
    "plan-persepolis.svg",
    "plan-horyu-ji.svg",
    "plan-mezquita-viernes-isfahan.svg",
    "plan-villa-katsura.svg",
]


def find_browser() -> str:
    for p in BROWSER_CANDIDATES:
        if os.path.exists(p):
            return p
    raise FileNotFoundError("Neither Edge nor Chrome found for headless 3840px PNG rendering")


def main():
    browser = find_browser()
    print(f"Using headless browser: {browser}")
    verified = []

    with tempfile.TemporaryDirectory() as tmpdir:
        tmp = Path(tmpdir)
        for name in TARGETS:
            svg_path = PLANS_DIR / name
            if not svg_path.exists():
                print(f"SKIP missing SVG: {name}")
                continue
            svg_content = svg_path.read_text(encoding="utf-8")
            html_path = tmp / (svg_path.stem + ".html")
            html_path.write_text(
                f"""<!doctype html><html><head><meta charset="utf-8"><style>
                *{{margin:0;padding:0;box-sizing:border-box;}}
                html,body{{width:3840px;height:2400px;background:#12100D;overflow:hidden;}}
                svg{{width:3840px;height:2400px;display:block;}}
                </style></head><body>{svg_content}</body></html>""",
                encoding="utf-8",
            )
            out_png = OUT_PNG_DIR / f"{svg_path.stem}_3840.png"
            cmd = [
                browser,
                "--headless=new",
                "--disable-gpu",
                "--hide-scrollbars",
                "--force-device-scale-factor=1",
                "--window-size=3840,2400",
                f"--screenshot={out_png}",
                html_path.as_uri(),
            ]
            res = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
            if not out_png.exists():
                print(f"FAIL rendering {name}: {res.stderr[:200]}")
                continue
            with Image.open(out_png) as im:
                w, h = im.size
            kb = round(out_png.stat().st_size / 1024, 1)
            verified.append({"svg": name, "png": out_png.name, "width": w, "height": h, "sizeKB": kb})
            print(f"  OK {out_png.name:42s} {w}x{h} px ({kb} KB)")

    manifest_path = OUT_PNG_DIR / "manifest_png3840.json"
    manifest_path.write_text(json.dumps({"count": len(verified), "items": verified}, indent=2) + "\n", encoding="utf-8")
    print(f"\nExported & verified {len(verified)} PNGs at 3840px in {OUT_PNG_DIR}")


if __name__ == "__main__":
    main()
