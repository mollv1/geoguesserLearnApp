"""Erzeugt content/regions/XX.json aus Natural Earth (gemeinfrei). Nur nötig, wenn ein neues Land dazukommt.

pip install pyshp shapely
curl -O https://naturalearth.s3.amazonaws.com/10m_cultural/ne_10m_admin_1_states_provinces.zip   # entpacken
python3 scripts/region-shapes.py ORDNER_MIT_SHP content/regions
"""
import collections, json, os, sys
import shapefile
from shapely import coverage_simplify
from shapely.geometry import MultiPolygon, box, shape
from shapely.ops import unary_union

SRC, OUT = sys.argv[1], sys.argv[2]
LANDS = "IN US CA AU JP MX AR BR RU ID TR ZA FR DE IT ES TH CL NZ MY KR".split()
# In diesen Ländern sind Provinzen zu klein zum Antippen, darum grössere Einheiten.
GROUPED = {"IT", "ES"}
# Hauptgebiet: Weit entfernte Inseln und Überseegebiete fehlen auf der Regionenkarte.
WINDOW = {"FR": (-6, 41, 10, 52), "NZ": (165, -48, 179, -34), "AU": (112, -44, 154, -10), "CL": (-76.5, -56.5, -66, -17), "ES": (-19, 27, 5, 44), "US": (-180, 18, -66, 72), "ZA": (16, -35, 33, -22), "EC": (-82, -6, -75, 2)}
SKIP = {"RU-CR", "RU-SEV", "UA-43", "UA-40", "US-DC"}
NAMES = {"IT": {"Valle d'Aosta": "Aostatal", "Piemonte": "Piemont", "Lombardia": "Lombardei", "Trentino-Alto Adige": "Trentino-Südtirol", "Veneto": "Venetien", "Friuli-Venezia Giulia": "Friaul-Julisch Venetien", "Liguria": "Ligurien", "Toscana": "Toskana", "Umbria": "Umbrien", "Marche": "Marken", "Lazio": "Latium", "Abruzzo": "Abruzzen", "Campania": "Kampanien", "Puglia": "Apulien", "Apulia": "Apulien", "Calabria": "Kalabrien", "Sicily": "Sizilien", "Sicilia": "Sizilien", "Sardegna": "Sardinien"},
         "ES": {"Foral de Navarra": "Navarra", "País Vasco": "Baskenland", "Aragón": "Aragonien", "Cataluña": "Katalonien", "Andalucía": "Andalusien", "Galicia": "Galicien", "Castilla y León": "Kastilien-León", "Castilla-La Mancha": "Kastilien-La Mancha", "Valenciana": "Valencia", "Canary Is.": "Kanaren", "Islas Baleares": "Balearen"}}

reader = shapefile.Reader(next(os.path.join(SRC, f) for f in os.listdir(SRC) if f.endswith(".shp")), encoding="utf-8")
lands = collections.defaultdict(lambda: collections.defaultdict(list)); names = {}
for item in reader.iterShapeRecords():
    d = item.record.as_dict(); cc, code = d["iso_a2"], d["iso_3166_2"]
    code = {"RU-MOS": "RU-MOW", "RU-MOW": "RU-MOS"}.get(code, code)  # in der Quelle vertauscht
    if cc not in LANDS or code in SKIP or "~" in code: continue
    geo = shape(item.shape.__geo_interface__).buffer(0)
    if cc in WINDOW: geo = geo.intersection(box(*WINDOW[cc]))
    if geo.is_empty: continue
    if cc in GROUPED:
        name = NAMES[cc].get(d["region"], d["region"]); code = f"{cc}-{name}"
    else: name = d["name_de"] or d["name"]
    lands[cc][code].append(geo); names[code] = name

os.makedirs(OUT, exist_ok=True)
for cc, regions in lands.items():
    codes = sorted(regions); shapes = [unary_union(regions[c]) for c in codes]
    x0, y0, x1, y1 = unary_union(shapes).bounds; tol = max(y1 - y0, min(x1 - x0, 60)) / 700
    rows = []
    for code, geo in zip(codes, coverage_simplify(shapes, tol)):
        parts = sorted(geo.geoms if isinstance(geo, MultiPolygon) else [geo], key=lambda p: -p.area)
        parts = [p for i, p in enumerate(parts) if i == 0 or p.area > tol * tol * 12][:40]
        rows.append({"code": code, "name": names[code], "polys": [[[[round(x, 2), round(y, 2)] for x, y in p.exterior.coords][::-1 if p.exterior.is_ccw else 1]] for p in parts]})
    path = f"{OUT}/{cc}.json"
    json.dump(rows, open(path, "w"), ensure_ascii=False, separators=(",", ":"))
    print(cc, len(rows), os.path.getsize(path) // 1024, "KB", ", ".join(f"{r['code']}={r['name']}" for r in rows) if len(rows) < 60 else "")
