"""Copia las láminas revisadas de HARQ v3 sin recomprimir ni consultar la red.

Tras generar la auditoría, ejecutar python -B tools/harq_audit/plates.py paquete.zip
"""
import argparse
import json
from pathlib import Path
import re

from package_data import checksum, folder, read_json, read_package


ROOT = Path(__file__).resolve().parents[2]
AUDIT = ROOT / "auditoria-harq"
DEST = ROOT / "public" / "assets" / "harq2"
INDEX = ROOT / "src" / "data" / "harq2plates.json"

# Condiciones expresas revisadas. Se omiten las licencias NC y las
# estimaciones de dominio público por antigüedad.
LICENSES = {
    "Public domain", "CC0", "CC BY 4.0", "CC BY-SA 3.0", "CC BY-SA 3.0 de", "CC BY-SA 4.0",
    "CC BY 4.0 según ficha CSIC",
    "CC BY 4.0 ('Librement réutilisable (CC-BY-4.0)' en la ficha)",
    "CC BY-SA 2.0 (verificada en la ficha Flickr)",
    "CC BY-SA 3.0 (licencia indicada en el pie de figura de la revista)",
    "Dominio público (Public Domain Mark 1.0 según ficha Rijksmuseum)",
    "Public Domain Mark 1.0 — Staatliche Museen zu Berlin, Kunstbibliothek (foto: Dietmar Katz)",
    "Dominio público (Domena publiczna) — Dolnośląska Biblioteka Cyfrowa / Internet Archive, colección polishpublicdomain",
    "Gemeinfrei (dominio público) — campo Copyright del manifiesto IIIF de ALBERTINA Sammlungen Online",
}
# Conservar los avisos completos de la Library of Congress, sin asimilarlos a CC0.
LOC_NOTICES = {
    "Sin restricciones conocidas de publicación (Library of Congress)",
    "No known restrictions on publication (Library of Congress, Balthazar Korab collection; https://hdl.loc.gov/loc.pnp/res.598.kora)",
    "No known restrictions on images made by the U.S. Government (HABS/NPS, Library of Congress)",
}

# Selección por ruta del paquete, independiente del orden de las filas.
CORE = {
    "sistema-hennebique.jpg": "Sede de Hennebique · Rue Danton, París",
    "casa-robie.jpg": "Casa Robie · Exterior",
    "citta-nuova.png": "La Città Nuova · Vía peatonal con ascensores",
    "pabellon-vidrio.jpg": "Pabellón de Vidrio · Exterior, 1914",
    "monumento-tatlin.jpg": "Monumento a la III Internacional · Maqueta de 1919",
    "casa-ennis.jpg": "Casa Ennis · Vista frontal, 2005",
    "tribuna-lenin.jpg": "Tribuna para Lenin · El Lissitzky",
    "estribanubes.jpg": "Estribanubes · El Lissitzky, 1925",
    "club-russakov.jpg": "Club Russakov · Moscú",
    "pabellon-sovietico-1925.jpg": "Pabellón Soviético · París, 1925",
    "torre-einstein.jpg": "Torre Einstein · Potsdam, 2007",
    "planetario-jena.jpg": "Planetario de Jena · Exterior",
    "fabrica-van-nelle.jpg": "Fábrica Van Nelle · Vista este",
    "almacenes-schocken.jpg": "Almacenes Schocken · Stuttgart",
    "lafayette-park.jpg": "Lafayette Park · Exterior de la torre este",
    "museo-kimbell.jpg": "Museo Kimbell · Fort Worth",
}
REPOSITORIES = {
    "hipodromo-zarzuela_vista-tribuna_informes2011.jpg": "Vista de la tribuna",
    "hipodromo-zarzuela_cubierta-superior_informes2011.jpg": "Vista superior de la cubierta",
    "hipodromo-zarzuela_cubierta-central-numerada_informes2011.jpg": "Cubierta central con módulos numerados",
    "hipodromo-zarzuela_seccion-esquema-EN_informes2011.jpg": "Sección de la tribuna y la cubierta",
    "pabellon-esprit-nouveau_rijksmuseum_RP-F-2015-13-339_1925.jpg": "Pabellón de l’Esprit Nouveau · Lámina de 1925",
    "pabellon-suizo_elena-mazzanti_flickr-2963189559_CC-BY-SA-2.0.jpg": "Detalle de la fachada sur",
    "pabellon-philips_wouter-hagens_CC-BY-SA-3.0_1958.png": "Pabellón Philips · Julio de 1958",
    "hangares-orly_albert-kahn_A38923S_1923.jpg": "Hangar oeste en construcción, 1923",
    "hangares-orly_albert-kahn_A38926S_interior_1923.jpg": "Interior de un hangar en construcción, 1923",
    "terminal-twa_korab-loc-2018673417.jpg": "Terminal TWA · Exterior, 1956–1962",
    "terminal-twa_habs-ny6371_sheet12.jpg": "Planta del edificio principal · HABS 12",
    "terminal-twa_habs-ny6371_sheet13.jpg": "Alzados · HABS 13",
    "terminal-twa_habs-ny6371_sheet16.jpg": "Secciones · HABS 16",
    "neue-nationalgalerie_exterior-korab-loc-2020714529.jpg": "Exterior y escalinata",
    "neue-nationalgalerie_interior-korab-loc-2017650190.jpg": "Interior, 1968",
    "casa-ennis_exterior-korab-loc-2020714522.jpg": "Casa Ennis · Exterior",
    "casa-ennis_habs-ca1942_sheet1.jpg": "Alzado oeste y puertas de hierro forjado, 1969",
    "villa-karma_ALA785_innenperspektive.jpg": "Perspectiva interior y detalles de la ventana",
    "villa-karma_ALA425_halle-grundriss-schnitt.jpg": "Vestíbulo en planta y sección",
    "villa-karma_ALA777_grundriss-2stock.jpg": "Planta segunda acotada",
    "villa-karma_ALA780_axonometrie.jpg": "Axonometría y croquis del acceso al lago",
    "villa-karma_ALA758_halle-wandaufriss.jpg": "Alzado interior del vestíbulo",
    "casa-steiner_ALA2574_strassenseite.jpg": "Vista oblicua desde la calle",
    "casa-steiner_ALA2576_gartenfassade.jpg": "Fachada al jardín",
    "casa-steiner_ALA2579_musikzimmer.jpg": "Sala de música",
    "casa-steiner_ALA2582_diele-aufgang.jpg": "Vestíbulo y escalera a la planta superior",
    "casa-steiner_loos1931_abb39-40_strassen-gartenseite.jpg": "Fachadas a la calle y al jardín · Figs. 39 y 40",
    "casa-steiner_loos1931_abb41_gartenseite.jpg": "Fachada al jardín · Fig. 41",
    "casa-steiner_loos1931_abb42-43_grosser-wohnraum.jpg": "Sala de estar · Figs. 42 y 43",
    "casa-steiner_ALA678_einreichplan.jpg": "Plano para la solicitud de licencia",
    "casa-steiner_ALA5110-13_einreichplan-ansicht-schnitt-grundrisse.jpg": "Alzado, sección y plantas",
    "looshaus_loos1931_abb44_michaelerplatz.jpg": "Looshaus en la Michaelerplatz · Fig. 44",
    "looshaus_loos1931_abb45_aufgang.jpg": "Escalera de la tienda Goldman & Salatsch · Fig. 45",
    "looshaus_loos1931_abb46-47_1stock.jpg": "Primera planta · Figs. 46 y 47",
    "looshaus_loos1931_abb48-50_portal-treppen.jpg": "Portal y detalles de escalera · Figs. 48 a 50",
    "looshaus_ALA235_grundriss-parterre.jpg": "Planta baja",
    "looshaus_ALA237_mezzanin-galerie-grundriss.jpg": "Entresuelo y galería en planta",
    "looshaus_ALA230_grundriss-2stock.jpg": "Planta segunda",
    "looshaus_ALA351_grundriss-skizzen-details.jpg": "Planta, croquis y detalles",
    "schocken_smb-obj2013051_sechs-skizzen.jpg": "Seis croquis, 1926",
    "schocken_smb-obj1696200_vier-skizzen-fassaden.jpg": "Cuatro estudios de fachada, 1926",
    "schocken_smb-obj1683667_neun-skizzen-perspektiven.jpg": "Nueve variantes en perspectiva, 1926",
    "schocken_smb-obj1876303_zwei-skizzen.jpg": "Dos croquis, 1926",
    "schocken_smb-obj1683678_acht-skizzen-perspektiven.jpg": "Ocho perspectivas, 6 de junio de 1926",
}


def select(pictures, works, resources):
    core = folder(pictures, "07_HARQ2_UPV_NUCLEO")
    repo = folder(pictures, "08_REPOSITORIOS_INVESTIGACION")
    fichas = {item["id"]: item["origen"] for item in works["fichas"]}
    media = {item["archivo_o_url"]: item for item in resources["recursos"] if item["tipo"] != "enlace"}
    index, files = {}, {}

    def add(work, row, name, data, digest, label, plan=False):
        if work not in fichas or not re.fullmatch(r"[a-z0-9-]+", work) or row["licencia"] not in LICENSES | LOC_NOTICES:
            raise ValueError(f"Revisar la ficha y licencia de {name}")
        suffix = Path(name).suffix
        signature = {".jpg": b"\xff\xd8\xff", ".png": b"\x89PNG\r\n\x1a\n"}[suffix]
        if checksum(data) != digest or not data.startswith(signature):
            raise ValueError(f"El archivo no coincide con la auditoría: {name}")
        filename, _ = files.setdefault(digest, (f"{work}-{digest[:16]}{suffix}", data))
        credit = " · ".join(row[k] for k in ("autor", "titulo_original", "licencia", "fuente") if row.get(k))
        index.setdefault(work, []).append(dict(src="assets/harq2/" + filename, plan=plan, credit=credit, label=label))

    for name, label in CORE.items():
        work = Path(name).stem
        img = fichas[work]["imagen"]
        path = "imagenes/" + name
        if img["archivo"] != path:
            raise ValueError(f"Ha cambiado la imagen de {work}")
        add(work, img, name, core[path], works["sha256_graficos_nucleo"][path], label)
    for name, label in REPOSITORIES.items():
        path = "imagenes/" + name if "imagenes/" + name in media else "planos/" + name
        row = media[path]
        add(row["obra_id"], row, name, repo[path], row["archivos_sha256"][path], label, row["tipo"] == "plano")
    return index, files


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("zip", type=Path)
    args = parser.parse_args()
    _, pictures, _ = read_package(args.zip)
    works = read_json((AUDIT / "obras.json").read_bytes())
    resources = read_json((AUDIT / "recursos.json").read_bytes())
    index, files = select(pictures, works, resources)
    DEST.mkdir(parents=True, exist_ok=True)
    for digest, (name, data) in files.items():
        path = DEST / name
        if not path.exists():
            path.write_bytes(data)
        if checksum(path.read_bytes()) != digest:
            raise ValueError(f"Contenido diferente en {path}")
    INDEX.write_text(json.dumps(index, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    print(f"{len(index)} obras con {len(files)} archivos únicos")


if __name__ == "__main__":
    main()
