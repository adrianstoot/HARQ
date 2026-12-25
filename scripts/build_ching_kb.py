import pymupdf
import json
import os
import re

OUT_JSON = r"d:\JALAL\ETSA\HARQ\src\data\chingKnowledgeBase.json"
OUT_GLOSSARY = r"d:\JALAL\ETSA\HARQ\src\data\chingGlossary.json"

d1 = pymupdf.open(r"c:\Users\user\Downloads\Una historia universal de la arquitectura. Un análisis cronológico comparado a través de las culturas Vol 1. De las culturas primitivas al siglo XIV.pdf")
d2 = pymupdf.open(r"c:\Users\user\Downloads\Una historia universal de la arquitectura. Un análisis cronológico comparado a través de las culturas Vol 2. Del siglo XV a nuestros días.pdf")

def clean_text(s):
    s = re.sub(r'-\s*\n\s*', '', s)
    s = re.sub(r'\u00ad', '', s)
    s = re.sub(r'\s+', ' ', s)
    return s.strip()

def extract_cut_intro(doc, start_page_1based, span=3):
    chunks = []
    for p in range(start_page_1based - 1, min(len(doc), start_page_1based - 1 + span)):
        t = doc[p].get_text("text").strip()
        if len(t) > 120:
            chunks.append(clean_text(t))
    full = " ".join(chunks)
    # Grab crisp summary sentence chunk (~650 chars, cutting on sentence boundary)
    if len(full) > 700:
        cut = full[:700]
        last_dot = max(cut.rfind('. '), cut.rfind('.'))
        if last_dot > 350:
            full = cut[:last_dot + 1]
        else:
            full = cut + "…"
    return full

# Vol 1 chronological cuts directly from PDF TOC + real page openings
vol1_cuts = [
    ("primitivas", "Culturas primitivas", -10000, 16, "vol1"),
    ("3500-ac", "3500 a. C.", -3500, 20, "vol1"),
    ("2500-ac", "2500 a. C.", -2500, 40, "vol1"),
    ("1500-ac", "1500 a. C.", -1500, 68, "vol1"),
    ("800-ac", "800 a. C.", -800, 96, "vol1"),
    ("400-ac", "400 a. C.", -400, 124, "vol1"),
    ("0", "Año 0", 0, 160, "vol1"),
    ("200", "200 d. C.", 200, 200, "vol1"),
    ("400", "400 d. C.", 400, 238, "vol1"),
    ("600", "600 d. C.", 600, 268, "vol1"),
    ("800", "800 d. C.", 800, 298, "vol1"),
    ("1000", "1000 d. C.", 1000, 338, "vol1"),
    ("1200", "1200 d. C.", 1200, 390, "vol1"),
]

# Vol 2 chronological cuts directly from PDF TOC
vol2_cuts = [
    ("1400", "1400", 1400, 16, "vol2"),
    ("1600", "1600", 1600, 64, "vol2"),
    ("1700", "1700", 1700, 136, "vol2"),
    ("1800", "1800", 1800, 184, "vol2"),
    ("1900", "1900", 1900, 228, "vol2"),
    ("1950", "1950 – Contemporánea", 1950, 288, "vol2"),
]

# Extract printed sub-entries for Vol 1 from Índice pages 6-9
vol1_idx_text = "\n".join(d1[p].get_text("text") for p in range(5, 9))
# Build Vol 2 sub-entries directly from its rich 290-item PDF TOC!
v2_toc = d2.get_toc()

def parse_v2_entries(start_p, end_p):
    items = []
    cur_region = ""
    for lvl, title, pg in v2_toc:
        if pg < start_p or pg >= end_p:
            continue
        t = clean_text(title)
        if lvl == 3:
            cur_region = t
            items.append({"culture": cur_region, "title": t, "pdfPage": pg, "level": 3})
        elif lvl >= 4:
            items.append({"culture": cur_region, "title": t, "pdfPage": pg, "level": 4})
    return items

# Parse glossary terms from Vol 1 (p. 430-439) and Vol 2 (p. 360-367)
def parse_glossary(doc, start_p, end_p, vol_tag):
    terms = []
    raw = "\n".join(doc[p].get_text("text") for p in range(start_p - 1, end_p))
    # Entries typically start with a capitalized word followed by multiple spaces or \u2003
    blocks = re.split(r'\n(?=[A-ZÁÉÍÓÚÑ][^\n]{1,42}(?:\u2003|\s{2,}))', raw)
    for b in blocks:
        m = re.match(r'^([A-ZÁÉÍÓÚÑ][^\u2003\n]{1,45}?)(?:\u2003|\s{2,})(.+)$', b.strip(), re.S)
        if not m:
            continue
        term = clean_text(m.group(1))
        defn = clean_text(m.group(2))
        if len(term) < 3 or len(defn) < 25 or term.lower() in ('glosario', 'índice'):
            continue
        if len(defn) > 360:
            defn = defn[:357].rsplit(' ', 1)[0] + '…'
        terms.append({"term": term, "definition": defn, "volume": vol_tag})
    return terms

glossary_v1 = parse_glossary(d1, 430, 439, "Vol. 1")
glossary_v2 = parse_glossary(d2, 360, 367, "Vol. 2")
seen_terms = set()
glossary = []
for g in glossary_v1 + glossary_v2:
    key = g["term"].lower()
    if key not in seen_terms:
        seen_terms.add(key)
        glossary.append(g)

# Extract Vol 1 page-level section headers for each cut
v1_entries_map = {}
for idx, (cid, label, year, sp, vol) in enumerate(vol1_cuts):
    ep = vol1_cuts[idx + 1][3] if idx + 1 < len(vol1_cuts) else 430
    found = []
    seen = set()
    for p in range(sp - 1, ep - 1):
        txt = d1[p].get_text("text")
        for line in txt.splitlines():
            ln = line.strip()
            # Match typical Ching Vol 1 headings (all-caps or short proper titles)
            if 5 <= len(ln) <= 64 and not re.search(r'\d{3,}', ln) and re.match(r'^[A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑa-záéíóúñü\s:,\-–—·’\'()]+$', ln):
                if ln.isupper() and len(ln.split()) <= 6 and ln not in seen and not any(x in ln for x in ('ÍNDICE', 'FIGURA', 'TABLA', 'VOLUMEN', 'HISTORIA UNIVERSAL', 'PLANTA', 'SECCIÓN', 'ALZADO', 'CORTE')):
                    seen.add(ln)
                    found.append({"title": ln.title(), "pdfPage": p + 1})
    v1_entries_map[cid] = found[:24]

# Extract architectural synthesis & real excerpts per cut
cuts_out = []
all_cuts = [
    (c, d1, vol1_cuts[i + 1][3] if i + 1 < len(vol1_cuts) else 430)
    for i, c in enumerate(vol1_cuts)
] + [
    (c, d2, vol2_cuts[i + 1][3] if i + 1 < len(vol2_cuts) else 360)
    for i, c in enumerate(vol2_cuts)
]

for (cid, label, year, sp, vol), doc, ep in all_cuts:
    intro = extract_cut_intro(doc, sp, 3)
    subs = v1_entries_map[cid] if vol == "vol1" else parse_v2_entries(sp, ep)
    cuts_out.append({
        "id": cid,
        "label": label,
        "year": year,
        "volume": vol,
        "pages": ep - sp,
        "excerpt": intro,
        "entriesCount": len(subs),
        "entries": subs[:28],
    })

kb = {
    "source": "Francis D. K. Ching, Mark Jarzombek & Vikramaditya Prakash — Una historia universal de la arquitectura (Vol. 1 y Vol. 2)",
    "totalPagesAnalyzed": len(d1) + len(d2),
    "timeCutsCount": len(cuts_out),
    "glossaryCount": len(glossary),
    "cuts": cuts_out,
}

with open(OUT_JSON, "w", encoding="utf-8") as f:
    json.dump(kb, f, ensure_ascii=False, indent=2)
with open(OUT_GLOSSARY, "w", encoding="utf-8") as f:
    json.dump(glossary[:260], f, ensure_ascii=False, indent=2)

print(f"SAVED {OUT_JSON}: {len(cuts_out)} cuts, {os.path.getsize(OUT_JSON)//1024} KB")
print(f"SAVED {OUT_GLOSSARY}: {len(glossary[:260])} terms (of {len(glossary)} extracted), {os.path.getsize(OUT_GLOSSARY)//1024} KB")
d1.close()
d2.close()
