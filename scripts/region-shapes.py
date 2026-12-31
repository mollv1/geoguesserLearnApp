"""Erzeugt content/regions/XX.json aus Natural Earth (gemeinfrei). Nur nötig, wenn ein neues Land dazukommt.

pip install pyshp shapely
curl -O https://naturalearth.s3.amazonaws.com/10m_cultural/ne_10m_admin_1_states_provinces.zip   # entpacken
python3 scripts/region-shapes.py ORDNER_MIT_SHP content/regions [LÄNDERCODES]

Ohne Codes entstehen alle Länder neu. Die zweite Gruppe (MORE) gibt es seit 0.15.0, nur für Lage und Städte.
"""
import collections, json, os, re, sys
import shapefile
from shapely import coverage_simplify
from shapely.geometry import MultiPolygon, Polygon, box, shape
from shapely.ops import unary_union

SRC, OUT = sys.argv[1], sys.argv[2]
LANDS = "IN US CA AU JP MX AR BR RU ID TR ZA FR DE IT ES TH CL NZ MY KR".split()
MORE = "AE AL AT BD BE BG BO BT BW CH CO CR CZ DK DO EC EE FI GB GE GR GT HR HU IE IL IS JO KG KH LA LK LS LT LV MN NG NL NO OM PA PE PH PL PT PY RO RW SE SI SK SN SZ TN TW UA UY".split()
if len(sys.argv) > 3: LANDS = sys.argv[3:]
else: LANDS += MORE
# In diesen Ländern sind Provinzen zu klein zum Antippen, darum grössere Einheiten.
GROUPED = {"IT", "ES", "GB", "HU", "PH", "LV", "SI"}
# Hauptgebiet: Weit entfernte Inseln und Überseegebiete fehlen auf der Regionenkarte.
WINDOW = {"FR": (-6, 41, 10, 52), "NZ": (165, -48, 179, -34), "AU": (112, -44, 154, -10), "CL": (-76.5, -56.5, -66, -17), "ES": (-19, 27, 5, 44), "US": (-180, 18, -66, 72), "ZA": (16, -35, 33, -22), "EC": (-82, -6, -75, 2), "CR": (-87, 7.5, -82, 12), "NL": (3, 50, 8, 54), "PT": (-10, 36, -6, 43), "CO": (-80, -5, -66, 13)}
SKIP = {"RU-CR", "RU-SEV", "US-DC", "NO-21", "GR-69"}
NAMES = {"IT": {"Valle d'Aosta": "Aostatal", "Piemonte": "Piemont", "Lombardia": "Lombardei", "Trentino-Alto Adige": "Trentino-Südtirol", "Veneto": "Venetien", "Friuli-Venezia Giulia": "Friaul-Julisch Venetien", "Liguria": "Ligurien", "Toscana": "Toskana", "Umbria": "Umbrien", "Marche": "Marken", "Lazio": "Latium", "Abruzzo": "Abruzzen", "Campania": "Kampanien", "Puglia": "Apulien", "Apulia": "Apulien", "Calabria": "Kalabrien", "Sicily": "Sizilien", "Sicilia": "Sizilien", "Sardegna": "Sardinien"},
         "ES": {"Foral de Navarra": "Navarra", "País Vasco": "Baskenland", "Aragón": "Aragonien", "Cataluña": "Katalonien", "Andalucía": "Andalusien", "Galicia": "Galicien", "Castilla y León": "Kastilien-León", "Castilla-La Mancha": "Kastilien-La Mancha", "Valenciana": "Valencia", "Canary Is.": "Kanaren", "Islas Baleares": "Balearen"},
         "HU": {"Central Hungary": "Mittelungarn", "Central Transdanubia": "Mitteltransdanubien", "Great Southern Plain": "Südliche Grosse Tiefebene", "Northern Great Plain": "Nördliche Grosse Tiefebene", "Northern Hungary": "Nordungarn", "Southern Transdanubia": "Südtransdanubien", "Western Transdanubia": "Westtransdanubien"},
         "GB": {"East": "Ostengland", "Greater London": "London", "North East": "Nordostengland", "North West": "Nordwestengland", "South East": "Südostengland", "South West": "Südwestengland", "Yorkshire and the Humber": "Yorkshire und Humber"},
         "LV": {"Riga": "Region Riga"}, "SI": {"Spodnjeposavska": "Posavska"},
         "PH": {"Autonomous Region in Muslim Mindanao": "Bangsamoro", "Dinagat Islands": "Caraga", "National Capital Region": "Metro Manila"}}
# Neuere Verwaltungsgrenzen und falsche oder doppelte Codes der Quelle.
MERGE = {"NO-04": "NO-34", "NO-05": "NO-34", "NO-09": "NO-42", "NO-10": "NO-42", "NO-12": "NO-46", "NO-14": "NO-46", "NO-16": "NO-50", "NO-17": "NO-50",
         "BW-GA": "BW-SE", "BW-LO": "BW-SE", "BW-FR": "BW-NE", "BW-SP": "BW-CE", "BW-ST": "BW-CE", "BW-JW": "BW-SO", "IS-0": "IS-1", "DK-85": "DK-84"}  # DK: Region Østdanmark seit 1.1.2027
GERMAN = {"DK-84": "Ostdänemark", "NO-34": "Innlandet", "NO-42": "Agder", "NO-46": "Vestland", "NO-50": "Trøndelag", "UA-43": "Krim", "UA-30": "Stadt Kiew", "UA-32": "Gebiet Kiew", 
          "BG-22": "Stadt Sofia", "BG-23": "Gebiet Sofia", "HR-21": "Stadt Zagreb", "HR-01": "Umland Zagreb", "HR-11": "Požega-Slawonien", "CO-CUN": "Cundinamarca", "CO-DC": "Bogotá", "TN-11": "Tunis (mit Ariana)", "BT-31": "Sarpang", "LA-VT": "Vientiane (Hauptstadt)", "LA-VI": "Vientiane (Provinz)", "PE-LMA": "Lima (Hauptstadt)", "UA-40": "Sewastopol", "DO-07": "Elías Piña", "CZ-US": "Aussig (Ústí)", "CZ-LI": "Reichenberg (Liberec)", "CZ-KA": "Karlsbad (Karlovy Vary)", "CZ-PL": "Pilsen", "CZ-KR": "Königgrätz (Hradec Králové)", "CZ-OL": "Olmütz (Olomouc)", "CZ-PA": "Pardubice", "CZ-MO": "Mährisch-Schlesien", "CZ-ZL": "Zlín", "CZ-VY": "Vysočina", "CZ-ST": "Mittelböhmen", "DK-83": "Süddänemark", "DK-82": "Mitteljütland", "DK-81": "Nordjütland", "DK-85": "Seeland", "DK-84": "Hauptstadtregion", "DO-01": "Distrito Nacional",
          "IE-D": "Dublin", "IE-G": "Galway", "IE-CO": "Cork", "IE-LK": "Limerick", "IE-WD": "Waterford", "IL-HA": "Haifa", "IL-JM": "Jerusalem", "IL-TA": "Tel Aviv", "JO-AT": "Tafila", "JO-BA": "Balqa", "JO-AJ": "Adschlun", "KG-Y": "Yssykköl",  "LT-AL": "Alytus", "LK-21": "Kandy", "NG-FC": "Hauptstadtgebiet Abuja", "OM-BA": "Nord-Batina", "OM-SH": "Süd-Scharqiyya", "OM-SS": "Nord-Scharqiyya", "OM-BJ": "Süd-Batina", "OM-DA": "Dachiliyya", "OM-WU": "Wusta", "OM-ZA": "Zahira", "PL-WP": "Grosspolen", "PY-2": "San Pedro", "SK-ZI": "Žilina", "SK-PV": "Prešov", "SK-KI": "Košice", "SK-BL": "Bratislava", "SK-TA": "Trnava", "SK-TC": "Trenčín", "SK-BC": "Banská Bystrica", "SK-NI": "Nitra",
          "TW-HSQ": "Landkreis Hsinchu", "TW-HSZ": "Stadt Hsinchu", "TW-CYQ": "Landkreis Chiayi", "TW-CYI": "Stadt Chiayi", "PE-LIM": "Lima (Region)", "KH-3": "Kampong Cham (mit Tboung Khmum)", "BD-C": "Dhaka (mit Mymensingh)", "PA-8": "Panamá (mit Panamá Oeste)", "BW-CE": "Central", "BW-NE": "North-East", "BW-SE": "South-East", "BW-SO": "Southern", "NG-NA": "Nasarawa", "PE-APU": "Apurímac", "HR-08": "Primorje-Gorski kotar", "TW-ILA": "Yilan", "IS-1": "Hauptstadtregion", "BE-BRU": "Brüssel"}
PREFIX = re.compile(r"^(Kanton|Qark|Gespanschaft|Kreis|Woiwodschaft|Gouvernement|Bezirk|Gebiet|Landkreis|Präfektur|de[lr]) (?!(Kiew|Sofia|Hsinchu|Chiayi)$)")
SUFFIX = re.compile(r"(-Aimag|s? län)$")
# So steht der Name auf Schildern, wo er vom deutschen abweicht.
SIGN = {"PL": "name_pl", "GR": "name_el", "UA": "name_uk", "IL": "name_he", "TW": "name_zht", "BD": "name_bn", "PT": "name_pt", "CZ": "name", "DK": "name"}
SIGNS = {"DK-84": "Østdanmark", "CH-GE": "Genève", "CH-VD": "Vaud", "CH-NE": "Neuchâtel", "CH-VS": "Valais", "CH-FR": "Fribourg", "CH-TI": "Ticino", "BE-VWV": "West-Vlaanderen", "BE-VOV": "Oost-Vlaanderen", "BE-WHT": "Hainaut", "BE-WLX": "Luxembourg", "BE-WLG": "Liège", "BE-VBR": "Vlaams-Brabant", "BE-WBR": "Brabant wallon", "BE-BRU": "Bruxelles / Brussel", "DK-85": "Sjælland", "FI-10": "Lappi", "FI-14": "Pohjois-Pohjanmaa", "FI-13": "Pohjois-Karjala", "FI-02": "Etelä-Karjala", "FI-12": "Pohjanmaa", "FI-07": "Keski-Pohjanmaa", "FI-15": "Pohjois-Savo", "FI-04": "Etelä-Savo", "FI-08": "Keski-Suomi", "FI-03": "Etelä-Pohjanmaa", "UA-43": "Крим", "UA-32": "Київська область", "GR-E": "Περιφέρεια Θεσσαλίας", "GR-M": "Περιφέρεια Κρήτης", "CZ-PR": "Praha", "CZ-VY": "Kraj Vysočina", "GB-Schottland": "Scotland", "GB-Nordirland": "Northern Ireland", "GB-Ostengland": "East of England", "GB-Nordostengland": "North East England", "GB-Nordwestengland": "North West England", "GB-Südostengland": "South East England", "GB-Südwestengland": "South West England", "GB-Yorkshire und Humber": "Yorkshire and the Humber"}
def german(code, d):
    x = GERMAN.get(code) or SUFFIX.sub("", PREFIX.sub("", d["name_de"] or d["name"])).replace("ß", "ss")
    return x[0].upper() + x[1:]

reader = shapefile.Reader(next(os.path.join(SRC, f) for f in os.listdir(SRC) if f.endswith(".shp")), encoding="utf-8")
lands = collections.defaultdict(lambda: collections.defaultdict(list)); names = {}; signs = {}
for item in reader.iterShapeRecords():
    d = item.record.as_dict(); cc, code = d["iso_a2"], d["iso_3166_2"]
    new = cc in MORE or code in ("UA-43", "UA-40")
    if code in ("UA-43", "UA-40"): cc = "UA"  # Krim: völkerrechtlich Ukraine
    if code == "HR-12" and "Slavonija" in str(d["name_de"]) + str(d["gn_name"]) or "Slawonien" in str(d["name_de"]): code = "HR-11"
    code = {"RU-MOS": "RU-MOW", "RU-MOW": "RU-MOS"}.get(code, code)  # in der Quelle vertauscht
    # Eigene Einheiten, die in der Quelle den Code des Umlands tragen.
    code = {"COL-1399": "CO-DC", "LAO-3283": "LA-VT", "PER-587": "PE-LMA"}.get(d["adm1_code"], code)
    if cc not in LANDS or code in SKIP or "~" in code: continue
    geo = shape(item.shape.__geo_interface__).buffer(0)
    if cc in WINDOW: geo = geo.intersection(box(*WINDOW[cc]))
    if geo.is_empty: continue
    code = MERGE.get(code, code)
    if cc == "GB":
        name = {"Scotland": "Schottland", "Wales": "Wales", "Northern Ireland": "Nordirland"}.get(d["geonunit"]) or NAMES[cc].get(d["region"], d["region"]); code = f"GB-{name}"
    elif cc == "PH":
        base = re.sub(r" \(.*", "", d["region"]); name = "Negros" if re.search("Negros|Bacolod|Siquijor|Dumaguete", d["name"]) else "Zamboanga Peninsula" if d["name"] == "Sulu" else NAMES[cc].get(base, base); code = f"PH-{name}"
    elif cc in GROUPED:
        name = NAMES[cc].get(d["region"], d["region"]); code = f"{cc}-{name}"
    else: name = german(code, d) if new else d["name_de"] or d["name"]
    sign = SIGNS.get(code) or (d[SIGN[cc]] if cc in SIGN and code not in MERGE.values() else None)
    if sign: sign = re.sub(" (বিভাগ|জেলা)$", "", sign).replace("województwo ", "").replace("台中", "臺中") + (" kraj" if cc == "CZ" and sign.endswith("ký") else "")
    if new and sign and sign != name: signs[code] = sign
    lands[cc][code].append(geo); names[code] = name

os.makedirs(OUT, exist_ok=True)
for cc, regions in lands.items():
    codes = sorted(regions); shapes = [unary_union(regions[c]) for c in codes]
    x0, y0, x1, y1 = unary_union(shapes).bounds; tol = max(y1 - y0, min(x1 - x0, 60)) / 700
    digits = 3 if tol < 0.02 else 2; simple = [sorted(g.geoms if isinstance(g, MultiPolygon) else [g], key=lambda p: -p.area) for g in coverage_simplify(shapes, tol)]
    mains = [p[0].representative_point() for p in simple]
    def ring(r, clockwise):
        pts = []
        for x, y in r.coords:
            q = [round(x, digits), round(y, digits)]
            if not pts or q != pts[-1]: pts.append(q)
        return pts[::1 if r.is_ccw != clockwise else -1]
    # Löcher bleiben, wenn darin ein anderes Gebiet liegt (Appenzell in St. Gallen), sonst deckt das äussere es zu.
    hole = lambda r: Polygon(r).area > tol * tol * 12 or any(Polygon(r).contains(m) for m in mains)
    rows = []
    for code, parts in zip(codes, simple):
        parts = [p for i, p in enumerate(parts) if i == 0 or p.area > tol * tol * 12][:40]
        polys = [[ring(p.exterior, True)] + [ring(r, False) for r in p.interiors if hole(r)] for p in parts]
        rows.append({"code": code, "name": names[code], **({"sign": signs[code]} if code in signs else {}), "polys": [[r for r in p if len(r) > 3] for p in polys]})
    path = f"{OUT}/{cc}.json"
    json.dump(rows, open(path, "w"), ensure_ascii=False, separators=(",", ":"))
    print(cc, len(rows), os.path.getsize(path) // 1024, "KB", ", ".join(f"{r['code']}={r['name']}" for r in rows) if len(rows) < 60 else "")
