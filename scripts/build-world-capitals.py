"""Build the compact globe layer from Natural Earth populated places (public domain).

Usage: python scripts/build-world-capitals.py path/to/ne_10m_populated_places.geojson
Source: https://github.com/nvkelso/natural-earth-vector
"""
import json
import sys
from pathlib import Path

# UN members, observer states, plus Kosovo and Taiwan for geographic coverage.
COUNTRIES = set("""AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI CV KH CM CA CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KP KR KW KG LA LV LB LS LR LY LI LT LU MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG MK NO OM PK PW PA PG PY PE PH PL PT QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA SS ES LK SD SR SE CH SY TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VA VE VN YE ZM ZW PS XK TW""".split())

# Capitals or seats missing from, or superseded in, the Natural Earth release.
# Coordinates are WGS84 latitude, longitude. Roles distinguish multiple seats.
OVERRIDES = [
    ("BJ", "Porto-Novo", 6.483311, 2.616626, "capital"),
    ("BI", "Gitega", -3.426007, 29.843594, "capital"),
    ("GQ", "Ciudad de la Paz", 1.5925, 10.82361, "capital"),
    ("TZ", "Dodoma", -6.183306, 35.750004, "capital"),
    ("LK", "Sri Jayawardenepura Kotte", 6.900004, 79.949993, "capital"),
    ("LK", "Colombo", 6.932, 79.858, "government"),
    ("CI", "Yamoussoukro", 6.8276, -5.2893, "capital"),
    ("CI", "Abidjan", 5.322, -4.042, "government"),
    ("KZ", "Astana", 51.181, 71.428, "capital"),
    ("IL", "Jerusalem", 31.778408, 35.206626, "government"),
    ("PW", "Ngerulmud", 7.5006, 134.6242, "capital"),
    ("NR", "Yaren", -0.5477, 166.9209, "government"),
    ("KI", "South Tarawa", 1.329, 172.975, "capital"),
    ("PS", "East Jerusalem", 31.782, 35.235, "claimed"),
    ("SZ", "Lobamba", -26.466668, 31.199997, "legislative"),
    ("SZ", "Mbabane", -26.317, 31.133, "government"),
    ("SS", "Juba", 4.85, 31.6, "capital"),
    ("ZA", "Pretoria", -25.705, 28.227, "government"),
    ("ZA", "Cape Town", -33.918, 18.433, "legislative"),
    ("ZA", "Bloemfontein", -29.12, 26.23, "judicial"),
    ("BO", "Sucre", -19.040971, -65.259516, "capital"),
    ("BO", "La Paz", -16.496028, -68.151931, "government"),
    ("MY", "Kuala Lumpur", 3.169, 101.698, "capital"),
    ("MY", "Putrajaya", 2.91402, 101.701947, "government"),
    ("NL", "Amsterdam", 52.352, 4.915, "capital"),
    ("NL", "The Hague", 52.07998, 4.31126, "government"),
    ("PS", "Ramallah", 31.902945, 35.206209, "government"),
]

source = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
places = {}
for feature in source["features"]:
    p = feature["properties"]
    places.setdefault(p.get("ISO_A2"), []).append(p)
override_codes = {r[0] for r in OVERRIDES}
rows = []
for feature in source["features"]:
    p = feature["properties"]
    code = p.get("ISO_A2")
    if p.get("NAME") == "Pristina" and code == "-99":
        code = "XK"
    if p.get("ADM0CAP") != 1 or code not in COUNTRIES or code in override_codes:
        continue
    names = {lang: p.get("NAME_" + lang.upper()) or p.get("NAME_EN") or p["NAME"]
             for lang in ("es", "en", "fr", "pt", "de", "ar", "zh")}
    rows.append({"code": code, "lat": round(p["LATITUDE"], 6),
                 "lng": round(p["LONGITUDE"], 6), "role": "capital", "name": names,
                 "priority": max(0, p.get("POP_MAX") or 0)})

translations = {
    "Jerusalem": ["Jerusalén", "Jerusalem", "Jérusalem", "Jerusalém", "Jerusalem", "القدس", "耶路撒冷"],
    "Yamoussoukro": ["Yamusukro", "Yamoussoukro", "Yamoussoukro", "Yamoussoukro", "Yamoussoukro", "ياموسوكرو", "亚穆苏克罗"],
    "Abidjan": ["Abiyán", "Abidjan", "Abidjan", "Abidjan", "Abidjan", "أبيدجان", "阿比让"],
    "Astana": ["Astaná", "Astana", "Astana", "Astana", "Astana", "أستانا", "阿斯塔纳"],
    "East Jerusalem": ["Jerusalén Este", "East Jerusalem", "Jérusalem-Est", "Jerusalém Oriental", "Ostjerusalem", "القدس الشرقية", "东耶路撒冷"],
    "Cape Town": ["Ciudad del Cabo", "Cape Town", "Le Cap", "Cidade do Cabo", "Kapstadt", "كيب تاون", "开普敦"],
    "The Hague": ["La Haya", "The Hague", "La Haye", "Haia", "Den Haag", "لاهاي", "海牙"],
    "South Tarawa": ["Tarawa Sur", "South Tarawa", "Tarawa-Sud", "Tarawa do Sul", "Süd-Tarawa", "تاراوا الجنوبية", "南塔拉瓦"],
    "Bloemfontein": ["Bloemfontein", "Bloemfontein", "Bloemfontein", "Bloemfontein", "Bloemfontein", "بلومفونتين", "布隆方丹"],
}
for code, name, lat, lng, role in OVERRIDES:
    nearby = min(places.get(code, []), key=lambda p: (p["LATITUDE"] - lat) ** 2 + (p["LONGITUDE"] - lng) ** 2, default=None)
    if nearby and (nearby["LATITUDE"] - lat) ** 2 + (nearby["LONGITUDE"] - lng) ** 2 < 0.0064:
        labels = [nearby.get("NAME_" + lang.upper()) or name for lang in ("es", "en", "fr", "pt", "de", "ar", "zh")]
    else:
        labels = [name] * 7
    labels = translations.get(name, labels)
    rows.append({"code": code, "lat": lat, "lng": lng, "role": role, "priority": 100000,
                 "name": dict(zip(("es", "en", "fr", "pt", "de", "ar", "zh"), labels))})

missing = COUNTRIES - {r["code"] for r in rows}
if missing:
    raise SystemExit(f"Missing countries: {sorted(missing)}")
rows.sort(key=lambda r: (r["code"], r["role"], r["name"]["en"]))
out = Path("src/data/worldCapitals.json")
out.write_text(json.dumps(rows, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
print(f"{len(rows)} seats across {len(COUNTRIES)} country codes -> {out}")
