"""Stellt content/cities.json zusammen: Städte mit ihrer Region.

Quellen: Städte von GeoNames (CC BY 4.0) aus dem npm-Paket all-the-cities, als JSON-Liste
[id, name, land, featureCode, adminCode, einwohner, lon, lat]. Deutsche Namen und Landesschrift
aus Natural Earth, 10m populated places (gemeinfrei). Umrisse aus content/regions.
Braucht pyshp und shapely.

Aufruf: python3 scripts/cities.py cities.json ORDNER_MIT_PLACES content/regions content/cities.json
"""
import collections, glob, json, math, os, re, sys, unicodedata
import shapefile
from shapely.geometry import Point, shape
from shapely.strtree import STRtree

CITIES, PLACES, REGIONS, OUT = sys.argv[1:]
plain = lambda s: re.sub(r"[^a-z0-9]+", " ", unicodedata.normalize("NFKD", s.replace("ß", "ss").replace("ł", "l").replace("ø", "o").replace("đ", "d")).encode("ascii", "ignore").decode().lower()).strip()
SCRIPT = {"JP": "NAME_JA", "KR": "NAME_KO", "RU": "NAME_RU", "UA": "NAME_UK", "GR": "NAME_EL", "TW": "NAME_ZHT", "IL": "NAME_HE", "BD": "NAME_BN"}
# Hier schreibt GeoNames Umschriften mit Sonderzeichen, die auf keinem Schild stehen.
SIMPLE = set("AE BD BG BT GE GR IL IN JO JP KG KH KR LA LK MN OM RU TH TW UA".split())
LOCAL = {"DE": "NAME_DE", "IT": "NAME_IT", "PL": "NAME_PL", "SE": "NAME_SV", "HU": "NAME_HU", "PT": "NAME_PT", "FR": "NAME_FR", "NL": "NAME_NL", "TR": "NAME_TR"}
# GeoNames führt den falschen oder veralteten Namen, oder der Ort ist keine Stadt für diese Frage.
# Neuere Provinzen, die der Umriss noch zum alten Gebiet zählt (GeoNames-Code).
NEWER = {"ID:42"}
DROP = {"PE:Chosica", "TN:La Mohammedia", "ID:Sorong", "US:East Providence", "US:Los Ranchos de Albuquerque", "IN:North Guwāhāti", "LK:Sri Jayewardenepura Kotte", "NZ:Pukekohe East", "ID:Kebon Gunung", "ID:Ambuten", "PT:Fuzeta", "PT:Monsanto", "PH:Cambanugoy", "PH:Panalanoy", "JO:Rukban", "CA:Laurentides", "TW:Zhongxing New Village", "SN:Tiébo", "PT:Gavião", "PT:Golegã", "TN:La Sebala du Mornag", "MX:Santiago de la Peña", "MX:Escuintla", "MX:Mazatán", "TN:Douane", "TN:Oued Lill"}
# Zu viele Länderkürzel hätten sonst schwache oder veraltete deutsche Namen.
NO_GERMAN = {"RO", "PH", "NO", "DO", "AR", "BD", "US", "CR", "IN", "ID", "TH", "JP", "KR", "MY", "NZ", "MX", "BO", "PY", "CO"}
# Deutsche Namen, wo die Quellen keinen oder einen unüblichen haben.
GERMAN = {"RO:Bucharest": "Bukarest", "MX:Mexico City": "Mexiko-Stadt", "PH:Manila": "", "CH:Fribourg": "Freiburg", "CH:Sankt Gallen": "", "TR:Ordu": "", "BR:Salvador": "", "CZ:Pilsen": "Pilsen", "PA:Panamá": "Panama-Stadt", "BE:Brussels": "Brüssel", "IT:Rome": "Rom"}
# In diesen Ländern sind viele Orte klein oder ihre Einwohnerzahl ist unsicher.
CAP = {"TH": 90}
RENAME = {"KR:Tonghae": "Donghae", "KR:Tangjin": "Dangjin", "KR:Kimje": "Gimje", "KR:Koesan": "Goesan", "KR:Kurye": "Gurye", "KR:Puan": "Buan", "KR:Yŏnmu": "Yeonmu", "KR:Kwangyang": "Gwangyang", "KR:Hongch’ŏn": "Hongcheon", "TH:Mueang Nonthaburi": "Nonthaburi", "ID:City of Balikpapan": "Balikpapan", "IE:Droichead Nua": "Newbridge", "AU:Kwinana": "Kwinana", "CR:Quesada": "Ciudad Quesada", "JO:Karak City": "Karak", "AE:Ras Al Khaimah City": "Ras Al Khaimah", "AE:Ajman City": "Ajman", "AE:Al Ain City": "Al Ain", "AE:Al Fujairah City": "Fujairah", "AE:Umm Al Quwain City": "Umm Al Quwain", "KH:Krong Kep": "Kep", "ID:Jambi City": "Jambi", "MX:Mexico City": "Ciudad de México", "MX:León de los Aldama": "León", "MX:Victoria de Durango": "Durango", "MX:Poza Rica de Hidalgo": "Poza Rica", "MX:Santiago de Querétaro": "Querétaro", "GT:Guatemala City": "Ciudad de Guatemala", "PA:Panamá": "Ciudad de Panamá", "RO:Bucharest": "București", "TW:Jiayi Shi": "Chiayi", "TW:Taoyuan City": "Taoyuan", "TW:Chang-hua": "Changhua", "KR:Jeju City": "Jeju", "CZ:Pilsen": "Plzeň", "CH:Sankt Gallen": "St. Gallen", "AT:Vienna": "Wien", "BE:Brussels": "Bruxelles / Brussel", "US:New York City": "New York", "PT:Lisbon": "Lisboa",
          "CZ:Prague": "Praha", "DK:Copenhagen": "København", "DK:Århus": "Aarhus", "CH:Sitten": "Sion", 
          "IN:Kolkata": "Kolkata", "IN:Cochin": "Kochi", "IN:Allahābād": "Prayagraj", "IN:Mysore": "Mysuru", "IN:Mangalore": "Mangaluru", "IN:Dehra Dūn": "Dehradun", "IN:Bhubaneshwar": "Bhubaneswar", "MX:Toluca de Lerdo": "Toluca", "MX:Acapulco de Juárez": "Acapulco", "MX:Xalapa de Enríquez": "Xalapa", "MX:Zamora de Hidalgo": "Zamora", "MX:Heroica Guaymas": "Guaymas", "MX:Heroica Guaymas de Zaragoza": "Guaymas", "MX:Iguala de la Independencia": "Iguala",
          "MX:Heroica Matamoros": "Matamoros", "MX:Pachuca de Soto": "Pachuca", "MX:Chilpancingo de los Bravos": "Chilpancingo", "MX:Hidalgo del Parral": "Parral", "MN:Murun-kuren": "Mörön", "KR:Kwangmyŏng": "Gwangmyeong", "KR:Kimhae": "Gimhae", "KR:Chinju": "Jinju", "IL:Modi‘in Makkabbim Re‘ut": "Modi'in", "IL:Petaẖ Tiqwa": "Petah Tikva", "IL:Rishon LeẔiyyon": "Rishon LeZion", "CO:Girardot City": "Girardot", "OM:Sufālat Samā’il": "Samail",
          "NG:Ebute Ikorodu": "Ikorodu", "IE:An Muileann gCearr": "Mullingar", "IE:Cill Airne": "Killarney", "AL:Librazhd-Qendër": "Librazhd", "LT:Vilkaviskis": "Vilkaviškis", "LT:Kupiskis": "Kupiškis", "MX:Juárez": "Ciudad Juárez", "MX:Tuxtla": "Tuxtla Gutiérrez", "TN:Al Marsá": "La Marsa", "TN:Ar Rudayyif": "Redeyef", "ES:Cadiz": "Cádiz"}
# Hier stammen die Einwohnerzahlen von GeoNames meist aus Volkszählungen. Anderswo zählt eine Zahl ohne zweite Quelle nur halb.
CENSUS = set("US CA DE FR IT ES NL BE AT PL PT DK SE NO FI CZ SK HU SI HR IE GB JP KR AU NZ BR AR CL MX CO PE EC UY CR RO BG LT LV EE IL TR RU UA ZA GR".split())
MOST = 100
# Stadtteile und fehlerhafte Einträge, die GeoNames als eigene Stadt führt. Nur für die Ergänzung bis MOST.
PARTS = {cc: set(names.split("|")) for cc, names in {
    "AE": "Khalifah A City|Reef Al Fujairah City|Bani Yas City|Zayed City|Al Shamkhah City|Musaffah", "AL": "Patos Fshat", "AT": "Straßgang|Viktring", "AU": "Turramurra|Caulfield South|Happy Valley|Hornsby|Balwyn North|Burwood|St Albans|Frankston East|Fawkner|Clarkson|Maylands|Prospect|Narangba|Capalaba|Goonellabah|Coomera|Adelaide Hills",
    "BE": "Deurne", "BR": "Jaboatão dos Guararapes", "CA": "North York|Scarborough|Etobicoke|Nepean|East York|Kanata|Ladner|West End|Norfolk County", "CL": "La Pintana|Lo Prado|Chicureo Abajo", "CO": "Payandé|Belalcázar", "CR": "San Francisco|San Vicente|San Miguel|San Rafael|San Felipe|San Diego|San Antonio|San Juan|San Pablo|Concepción|Mercedes|San Marcos|Corredor|Daniel Flores", "EC": "Tutamandahostel|Boca Suno|Eloy Alfaro|Velasco Ibarra|Sucre|Junín",
    "ES": "Chamartín|Ciudad Lineal", "GB": "Romford|Southall|Islington|Archway|Croydon|Dagenham|Wembley|Beckenham|High Peak|Fylde", "GE": "Stantsiya Novyy Afon|Lentekhi|Gudauri", "HR": "Sesvete|Stenjevec|Brezovica|Višnjevac", "HU": "Parádsasvár", "DK": "Løkken|Trørød|Fløng",
    "IE": "Knocklyon|Jobstown|Castleknock|Dundrum|Ballymun|Tallaght|Sandyford|Finglas|Blanchardstown|Clondalkin|Crumlin|Ballyboden|Ballyfermot|Kilquade|Cherryville", "IN": "Najafgarh|Narela", "IT": "Mestre|Acilia-Castel Fusano-Ostia Antica|Lido di Ostia|Fuorigrotta|Pianura", "JO": "Judita|Ayy", "JP": "Yono|Nishinomiya-hama|Kakogawachō-honmachi|Minamirinkan|Ageoshimo", "KR": "Neietsu|Kinzan|Gaigeturi|Jenzan|Taesal-li|Naesŏ|Changsu|Eisen|Santyoku|Nangen|Kyosai|Pubal|Naeso|Ungsang|Cheongsong gun|Koch'ang|Yangp'yŏng|Chinch'ŏn|Kosong|Kunwi|Masan|Hwado|Wabu|Sinhyeon|Yeonil|Hayang|Heunghae|Munsan|Sinan",
    "LA": "Ban Houakhoua", "LK": "Welisara", "MX": "Iztapalapa|Gustavo Adolfo Madero|Coyoacán|Tlalpan|Azcapotzalco|Xochimilco|Iztacalco|Miguel Hidalgo|Benito Juarez|Tláhuac|Magdalena Contreras|Delegación Cuajimalpa de Morelos|Álvaro Obregón|Venustiano Carranza|Cuauhtémoc|Buenavista|Ojo de Agua", "MY": "Kampung Baru Subang|Kampung Sungai Ara|Kampong Baharu Balakong|Putra Heights|Kampung Bukit Baharu|Kampong Pangkal Kalong|Klebang Besar|Kampung Ayer Keroh|Kampung Pasir Gudang Baru|Permatang Kuching|Batu Berendam|Bakri",
    "NO": "Indre Arna", "NZ": "Māngere|Mangere|Takanini|Pakuranga|Khandallah|Papatowai|Manukau City|Papakura", "OM": "Oman Smart Future City", "PA": "Curundú|Pedregal|Ancón|Alcalde Díaz|Chilibre|Villa Unida|San Vicente|Puerto Escondido", "PE": "Tambopata|Chaupimarca|Yanacancha|La Breita|Santa Ana|San Pedro|La Unión|La Peca|Picsi", "PH": "Malingao|Mansilingan|Mantampay|Libertad|Guyong|Bulaon|Pulong Santa Cruz|NIA Valencia|Muricay|San Juan",
    "PL": "Ursus|Mokotów|Praga Południe|Ursynów|Bielany|Targówek|Bemowo|Białołęka|Białołeka|Fordon|Wawer|Żoliborz|Ochota|Śródmieście|Wola", "PT": "Olivais|Alvalade|Sequeira|Canidelo|Parede|Laranjeiro|Camarate|Bougado|Azeitão|Condeixa-a-Nova|Cabeceiras de Basto|Arcos de Valdevez|Monção", "RW": "Nzega", "SE": "Västra Frölunda|Tullinge|Billdal|Björlanda", "SN": "Mermoz Boabab|Thiès Nones",
    "TH": "Ban Mai|Ban Lam Luk Ka", "TN": "Banbalah|Erriadh", "TR": "Bağcılar|Üsküdar|Bahçelievler|Umraniye|Karabağlar|Muratpaşa|Sultangazi|Maltepe|Ataşehir|Şişli|Zeytinburnu|Sultanbeyli|Merkezefendi|Sancaktepe|Esenyurt|Arnavutköy|Başakşehir|Büyükçekmece|Beylikdüzü|Esenler|Çankaya|Bornova|Karşıyaka|Kartal|Pendik|Küçükçekmece",
    "US": "Jamaica|Flushing|Jamaica Plain|Brooklyn|Queens|Manhattan|The Bronx|Staten Island|Ironville|Meads|Sunrise Manor|Paradise|Spring Valley|Enterprise", "ZA": "Kraaifontein|Edenvale",
}.items()}
# Was schon in der App war, bleibt, damit der Lernstand stimmt.
OLD = {cc: {c["id"] for c in cities} for cc, cities in json.load(open("content/cities.json")).items()}
# Gemeinden mit amtlichen Zahlen, die grössten zuerst: [GeoNames-Nummer, Name]. Ersetzt für diese Länder die Rangfolge nach GeoNames.
RANKED = json.load(open("content/city-ranks.json"))
reader = shapefile.Reader(glob.glob(os.path.join(PLACES, "*.shp"))[0], encoding="utf-8")
extra = {}
for rec in reader.iterRecords():
    d = rec.as_dict()
    if d.get("GEONAMESID", 0) and d["GEONAMESID"] > 0: extra[int(d["GEONAMESID"])] = d
def simple(cc, name):
    if cc == "RO": return name.replace("ş", "ș").replace("ţ", "ț").replace("Ş", "Ș").replace("Ţ", "Ț")
    if cc == "KR": name = re.sub("-(si|gun|eup)$", "", name)
    if cc == "JP": name = re.sub("-shi$", "", name)
    return re.sub("[’‘`]", "", "".join(c for c in unicodedata.normalize("NFKD", name) if not unicodedata.combining(c))) if cc in SIMPLE else name
everything = collections.defaultdict(list)
for row in json.load(open(CITIES)): everything[row[2]].append(row)
everything["UA"] += [r for r in everything["RU"] if r[4] in ("11", "20") and r[7] < 46.3 and 32 < r[6] < 36.7]

result = {}; DROPPED = []
for file in sorted(glob.glob(os.path.join(REGIONS, "*.json"))):
    cc = os.path.basename(file)[:2]; regions = json.load(open(file))
    geos = [shape({"type": "MultiPolygon", "coordinates": r["polys"]}).buffer(0) for r in regions]
    tree = STRtree(geos)
    def locate(x, y):
        p = Point(x, y); hit = [int(i) for i in tree.query(p) if geos[i].contains(p)]
        if hit: return hit[0], geos[hit[0]].boundary.distance(p)
        i = int(tree.nearest(p)); return (i, 0) if geos[i].distance(p) < 0.12 else (None, 0)
    rows = []; near = {}; ranked = {id for id, _ in RANKED.get(cc, [])}
    for gid, name, _, feature, admin, pop, x, y in everything[cc]:
        if feature in ("PPLX", "PPLH", "PPLQ", "PPLW", "STLMT") and gid not in ranked or f"{cc}:{name}" in DROP or (cc == "US" and admin == "DC") or f"{cc}:{admin}" in NEWER: continue
        e = extra.get(gid)  # einzelne Nummern in Natural Earth gehören zu einer anderen Stadt
        if e and math.hypot(e["LONGITUDE"] - x, e["LATITUDE"] - y) < 0.3: near[gid] = e
        i, inside = locate(x, y)
        if i is not None: rows.append({"id": gid, "name": name, "f": feature, "admin": admin, "pop": pop, "raw": pop, "x": x, "y": y, "r": i, "in": inside, "p": Point(x, y), "known": gid in near or feature in ("PPLC", "PPLA", "PPLA2")})
        if i is not None: rows[-1]["rank"] = pop if gid not in near else max(min(pop, 3 * near[gid]["POP_MAX"]), near[gid]["POP_MIN"] if pop * 5 < near[gid]["POP_MIN"] else 0)
        if i is not None and not rows[-1]["known"] and cc not in CENSUS: rows[-1]["rank"] = pop // 2
        if i is None: continue
        if gid in near: rows[-1]["pop"] = max(near[gid]["POP_MAX"], min(pop, 3 * near[gid]["POP_MAX"]))
        elif not rows[-1]["known"]: rows[-1]["pop"] = pop // 2
    votes = collections.defaultdict(collections.Counter)
    for r in rows: votes[r["admin"]][r["r"]] += 1
    home = {a: c.most_common(1)[0][0] for a, c in votes.items() if c.most_common(1)[0][1] / sum(c.values()) > 0.8}
    # Zwei Quellen müssen übereinstimmen: Umriss und Verwaltungscode von GeoNames. Ohne klaren Code zählt nur, wer nicht nahe an der Grenze liegt oder wie die Region heisst.
    sure = []
    for r in rows:
        if r["admin"] not in home:
            if r["in"] > 0.04 or r["f"] == "PPLC" and r["in"] > 0 or len(plain(r["name"])) > 3 and plain(r["name"]) in plain(regions[r["r"]]["name"]): sure.append(r)
        # An Küsten und Flüssen ist der Umriss zu grob. Dann gilt der Code, sofern seine Region gleich daneben liegt.
        elif r["r"] != home[r["admin"]] and r["in"] > 0.03: DROPPED.append((cc, r["name"], regions[r["r"]]["name"], regions[home[r["admin"]]]["name"], r["pop"]))
        elif geos[home[r["admin"]]].distance(r["p"]) < 0.12: r["r"] = home[r["admin"]]; sure.append(r)
    same = collections.defaultdict(set); spots = collections.Counter()
    for r in rows: same[plain(r["name"])].add(home.get(r["admin"], r["r"])); spots[plain(r["name"])] += 1
    # Hauptstädte und kreisfreie Städte (Taipeh, Stadt Chiayi) gehen dem Vorort daneben vor.
    sure.sort(key=lambda r: (not (cc == "TW" and r["f"] == "PPLC" or "stadt " + r["name"].lower() == regions[r["r"]]["name"].lower()), -r["pop"]))
    xs = [b for g in geos for b in (g.bounds[0], g.bounds[2])]; ys = [b for g in geos for b in (g.bounds[1], g.bounds[3])]
    gap = min(0.5, max(0.06, math.hypot(max(ys) - min(ys), min(60, max(xs) - min(xs))) / 60))
    def far(a, others, d): return all(math.hypot((a["x"] - b["x"]) * math.cos(math.radians(a["y"])), a["y"] - b["y"]) > d for b in others)
    chosen, big = [], []
    def usable(r):
        n = plain(r["name"])
        if len(n) < 3 or len(same[n]) > 4 and r["pop"] < 400000: return False
        return True
    target = CAP.get(cc, min(100, max(20, 2 * len(regions))))
    good = []
    for r in sure:
        if far(r, big, gap * 0.6): 
            if usable(r): good.append(r)
            big.append(r)
        if len(big) > 3000: break
    first = {}
    for r in good:
        if r["pop"] >= 5000 and r["known"]: first.setdefault(r["r"], r)
    chosen = list(first.values())[:target]
    for least, trust, limit in ((15000, False, target), (4000, False, 20), (1000, True, 20)):
        for r in good:
            if len(chosen) >= limit: break
            if r not in chosen and r["pop"] >= least and (r["known"] or not trust and r["pop"] >= (12000 if cc in ("TN", "SN", "TW") else 25000) and cc not in ("PH", "BD", "AE")) and far(r, chosen, gap): chosen.append(r)
    # Dazu die grössten Städte bis MOST, auch Vororte. Was nur ein Ortsteil neben einer grösseren Stadt ist, fällt weg.
    chosen += [r for r in rows if r["id"] in OLD.get(cc, ()) and r not in chosen]
    picked = {r["id"] for r in chosen}
    if cc in RANKED:
        place = {id: i for i, (id, _) in enumerate(RANKED[cc])}; names = dict(RANKED[cc])
        for r in rows:
            if r["id"] in place:
                r["rank"] = 10**9 - place[r["id"]]; r["name"] = names[r["id"]]
                if r["admin"] in home: r["r"] = home[r["admin"]]
                if r["id"] not in picked: chosen.append(r)
    else:
        def clear(r):
            n = plain(r["name"]); return len(n) >= 3 and len({home.get(x["admin"], x["r"]) for x in rows if x["raw"] * 5 >= r["raw"] and plain(x["name"]) == n}) <= 4 and not re.search(r"\d|\(|/", r["name"])
        top, seen = [], list(chosen)
        for r in sorted(sure, key=lambda r: -r["rank"]):
            if len(top) >= MOST or r["rank"] < 5000: break
            if r["id"] in picked: top.append(r)
            elif r["name"] not in PARTS.get(cc, ()) and far(r, seen, 0.03) and clear(r): top.append(r); seen.append(r); chosen.append(r)
    out = []
    for r in sorted(chosen, key=lambda r: -r["rank"]):
        e = near.get(r["id"], {}); name = simple(cc, RENAME.get(f"{cc}:{r['name']}") or (e.get(LOCAL[cc]) if cc in LOCAL else None) or r["name"]); key = f"{cc}:{r['name']}"; de = GERMAN.get(key, "" if cc in NO_GERMAN else (e.get("NAME_DE") or "").replace("ß", "ss")); native = re.sub("(市|特別市|특별자치시|특별시|광역시|시| জেলা)$", "", e.get(SCRIPT.get(cc, ""), "") or "")
        also = sorted(same[plain(r["name"])] - {r["r"]})
        out.append({"id": r["id"], "name": name, **({"de": de} if de and plain(de) != plain(name) else {}), **({"sign": native} if native and native != name else {}), "region": regions[r["r"]]["code"], **({"also": [regions[i]["code"] for i in also]} if also else {}), "at": [round(r["x"], 3), round(r["y"], 3)]})
    if len(out) < 5: print(cc, "zu wenige Städte"); continue
    result[cc] = out
    print(cc, len(regions), len(out), len({c["region"] for c in out}), ", ".join(c["name"] + (f"={c['de']}" if "de" in c else "") + (f"/{c['sign']}" if "sign" in c and os.environ.get("S") else "") for c in out))
json.dump(result, open(OUT, "w"), ensure_ascii=False, separators=(",", ":"))
open(OUT, "a").write("\n")
print("Quellen uneinig:", [d for d in DROPPED if d[4] > 40000])
print(sum(map(len, result.values())), "Städte")
