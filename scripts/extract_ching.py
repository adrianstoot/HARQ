import fitz
import json
import os
import re

out_dir = r"d:\JALAL\ETSA\HARQ\scripts\ching_extract"
os.makedirs(out_dir, exist_ok=True)

books = [
    ("vol1", r"c:\Users\user\Downloads\Una historia universal de la arquitectura. Un análisis cronológico comparado a través de las culturas Vol 1. De las culturas primitivas al siglo XIV.pdf"),
    ("vol2", r"c:\Users\user\Downloads\Una historia universal de la arquitectura. Un análisis cronológico comparado a través de las culturas Vol 2. Del siglo XV a nuestros días.pdf"),
]

summary = {}
for key, path in books:
    doc = fitz.open(path)
    toc = doc.get_toc()
    info = {
        "pages": len(doc),
        "toc_count": len(toc),
        "toc": [{"level": t[0], "title": t[1].strip(), "page": t[2]} for t in toc[:400]],
        "sample_pages": [],
        "text_chars_sample": 0,
    }
    # Check first 20 pages for printed index / preface if TOC is empty or sparse
    for i in range(min(22, len(doc))):
        txt = doc[i].get_text("text").strip()
        info["text_chars_sample"] += len(txt)
        if txt:
            info["sample_pages"].append({"page": i + 1, "preview": txt[:1400]})
    summary[key] = info
    with open(os.path.join(out_dir, f"{key}_toc.json"), "w", encoding="utf-8") as f:
        json.dump(info, f, ensure_ascii=False, indent=2)
    print(f"{key}: pages={len(doc)} toc={len(toc)} sample_chars={info['text_chars_sample']}")
    # Also dump headings across the whole book quickly if text layer exists
    if info["text_chars_sample"] > 500:
        full_index = []
        for i in range(len(doc)):
            txt = doc[i].get_text("text")
            if not txt:
                continue
            lines = [ln.strip() for ln in txt.splitlines() if ln.strip()]
            head = " | ".join(lines[:3])[:220]
            # Look for chronological year cuts (e.g., 3500 a.C., 1200, 1400, 1600, 1800...)
            if head:
                full_index.append({"p": i + 1, "h": head, "len": len(txt)})
        with open(os.path.join(out_dir, f"{key}_page_heads.json"), "w", encoding="utf-8") as f:
            json.dump(full_index, f, ensure_ascii=False)
        print(f"  -> saved {len(full_index)} page headers")
    doc.close()
