"""Stellt content/cities.json zusammen: Städte mit ihrer Region.

Quellen: Städte von GeoNames (CC BY 4.0) aus dem npm-Paket all-the-cities, als JSON-Liste
[id, name, land, featureCode, adminCode, einwohner, lon, lat]. Deutsche Namen und Landesschrift
aus Natural Earth, 10m populated places (gemeinfrei). Umrisse aus content/regions.
Braucht pyshp und shapely.

Aufruf: python3 scripts/cities.py cities.json ORDNER_MIT_PLACES ORDNER_MIT_ADMIN1 content/regions content/cities.json
"""
import collections, difflib, glob, json, math, os, re, sys, unicodedata
import shapefile
from shapely.geometry import Point, shape
from shapely.strtree import STRtree

CITIES, PLACES, ADMIN, REGIONS, OUT = sys.argv[1:]
plain = lambda s: re.sub(r"[^a-z0-9]+", " ", unicodedata.normalize("NFKD", s.replace("ß", "ss").replace("ł", "l").replace("ø", "o").replace("đ", "d")).encode("ascii", "ignore").decode().lower()).strip()
SCRIPT = {"JP": "NAME_JA", "KR": "NAME_KO", "RU": "NAME_RU", "UA": "NAME_UK", "GR": "NAME_EL", "TW": "NAME_ZHT", "IL": "NAME_HE", "BD": "NAME_BN"}
# Hier schreibt GeoNames Umschriften mit Sonderzeichen, die auf keinem Schild stehen.
SIMPLE = set("AE BD BG BT EG GE GR IL IN JO JP KG KH KR LA LK MN OM RU TH TW UA".split())
LOCAL = {"DE": "NAME_DE", "IT": "NAME_IT", "PL": "NAME_PL", "SE": "NAME_SV", "HU": "NAME_HU", "PT": "NAME_PT", "FR": "NAME_FR", "NL": "NAME_NL", "TR": "NAME_TR"}
# GeoNames führt den falschen oder veralteten Namen, oder der Ort ist keine Stadt für diese Frage.
DROP = {"CZ:Prague", "US:East Providence", "US:Los Ranchos de Albuquerque", "IN:North Guwahati", "NZ:Pukekohe East", "ID:Kebon Gunung", "ID:Ambuten", "PT:Fuzeta", "PT:Monsanto", "PH:Cambanugoy", "PH:Panalanoy", "JO:Rukban", "CA:Laurentides", "TW:Zhongxing New Village", "SN:Tiébo", "PT:Gavião", "PT:Golegã", "TN:La Sebala du Mornag", "MX:Santiago de la Peña", "MX:Escuintla", "MX:Mazatán", "TN:Douane", "TN:Oued Lill"}
# Zu viele Länderkürzel hätten sonst schwache oder veraltete deutsche Namen.
NO_GERMAN = {"RO", "PH", "NO", "DO", "AR", "BD", "US", "CR", "IN", "ID", "TH", "JP", "KR", "MY", "NZ", "MX", "BO", "PY", "CO"}
# In diesen Ländern sind viele Orte klein oder ihre Einwohnerzahl ist unsicher.
CAP = {"TH": 40, "TR": 70, "RO": 50, "NG": 50}
RENAME = {"DK:Copenhagen": "København", "DK:Århus": "Aarhus", "CH:Sitten": "Sion", "EG:Ţandā": "Tanta", "EG:Kawm Umbū": "Kom Ombo", "EG:Isnā": "Esna", "EG:Jirjā": "Girga", "EG:Shibīn al Kawm": "Shibin El Kom", "EG:Al Khārijah": "El Kharga", "EG:Al ‘Alamayn": "El Alamein", "EG:Ḩalwān": "Helwan", "EG:Kousa": "Qus",
          "IN:Kolkata": "Kolkata", "IN:Cochin": "Kochi", "IN:Allahabad": "Prayagraj", "IN:Mysore": "Mysuru", "IN:Mangalore": "Mangaluru", "IN:Dehra Dūn": "Dehradun", "IN:Bhubaneshwar": "Bhubaneswar", "MX:Toluca de Lerdo": "Toluca", "MX:Acapulco de Juárez": "Acapulco", "MX:Xalapa de Enríquez": "Xalapa", "MX:Zamora de Hidalgo": "Zamora", "MX:Heroica Guaymas": "Guaymas", "MX:Heroica Guaymas de Zaragoza": "Guaymas", "MX:Iguala de la Independencia": "Iguala",
          "MX:Heroica Matamoros": "Matamoros", "MX:Pachuca de Soto": "Pachuca", "MX:Chilpancingo de los Bravos": "Chilpancingo", "MX:Hidalgo del Parral": "Parral", "MN:Murun-kuren": "Mörön", "KR:Kwangmyŏng": "Gwangmyeong", "KR:Kimhae": "Gimhae", "KR:Chinju": "Jinju", "IL:Modi‘in Makkabbim Re‘ut": "Modi'in", "IL:Petaẖ Tiqwa": "Petah Tikva", "IL:Rishon LeẔiyyon": "Rishon LeZion", "CO:Girardot City": "Girardot", "OM:Sufālat Samā’il": "Samail",
          "NG:Ebute Ikorodu": "Ikorodu", "IE:An Muileann gCearr": "Mullingar", "IE:Cill Airne": "Killarney", "AL:Librazhd-Qendër": "Librazhd", "LT:Vilkaviskis": "Vilkaviškis", "LT:Kupiskis": "Kupiškis", "MX:Juárez": "Ciudad Juárez", "MX:Tuxtla": "Tuxtla Gutiérrez", "TN:Al Marsá": "La Marsa", "TN:Ar Rudayyif": "Redeyef", "ES:Cadiz": "Cádiz"}
reader = shapefile.Reader(glob.glob(os.path.join(PLACES, "*.shp"))[0], encoding="utf-8")
extra = {}
for rec in reader.iterRecords():
    d = rec.as_dict()
    if d.get("GEONAMESID", 0) and d["GEONAMESID"] > 0: extra[int(d["GEONAMESID"])] = d
aliases = collections.defaultdict(set)
for rec in shapefile.Reader(glob.glob(os.path.join(ADMIN, "*.shp"))[0], encoding="utf-8").iterRecords():
    d = rec.as_dict()
    for k in ("name", "name_en", "name_local", "gn_name", "woe_name"):
        if d.get(k): aliases[d["iso_3166_2"]].add(re.sub(r"^(al|ad|ash|as|at|el|muhafazat|changwat|tinh) | (province|city|governorate|region|oblast|district)$", "", plain(d[k])))
def simple(cc, name):
    if cc == "RO": return name.replace("ş", "ș").replace("ţ", "ț").replace("Ş", "Ș").replace("Ţ", "Ț")
    if cc == "KR": name = re.sub("-(si|gun|eup)$", "", name)
    if cc == "JP": name = re.sub("-shi$", "", name)
    return re.sub("[’‘`]", "", "".join(c for c in unicodedata.normalize("NFKD", name) if not unicodedata.combining(c))) if cc in SIMPLE else name
everything = collections.defaultdict(list)
for row in json.load(open(CITIES)): everything[row[2]].append(row)
everything["UA"] += [r for r in everything["RU"] if r[4] in ("11", "20") and r[7] < 46.3 and 32 < r[6] < 36.7]

result = {}
for file in sorted(glob.glob(os.path.join(REGIONS, "*.json"))):
    cc = os.path.basename(file)[:2]; regions = json.load(open(file))
    geos = [shape({"type": "MultiPolygon", "coordinates": r["polys"]}).buffer(0) for r in regions]
    tree = STRtree(geos)
    names = [plain(r["name"]) + "|" + plain(r.get("sign", "")) + "|" + plain(re.sub(r"\(.*", "", r["name"])) for r in regions]
    def locate(x, y):
        p = Point(x, y); hit = [int(i) for i in tree.query(p) if geos[i].contains(p)]
        if hit: return hit[0], geos[hit[0]].boundary.distance(p)
        i = int(tree.nearest(p)); return (i, 0) if geos[i].distance(p) < 0.12 else (None, 0)
    rows = []; near = {}
    for gid, name, _, feature, admin, pop, x, y in everything[cc]:
        if feature in ("PPLX", "PPLH", "PPLQ", "PPLW", "STLMT") or f"{cc}:{name}" in DROP: continue
        e = extra.get(gid)  # einzelne Nummern in Natural Earth gehören zu einer anderen Stadt
        if e and math.hypot(e["LONGITUDE"] - x, e["LATITUDE"] - y) < 0.3: near[gid] = e
        i, inside = locate(x, y)
        if i is not None: rows.append({"id": gid, "name": name, "f": feature, "admin": admin, "pop": pop, "x": x, "y": y, "r": i, "in": inside, "known": gid in near or feature in ("PPLC", "PPLA", "PPLA2")})
        if gid in near: rows[-1]["pop"] = max(near[gid]["POP_MAX"], min(pop, 3 * near[gid]["POP_MAX"]))
        elif not rows[-1]["known"]: rows[-1]["pop"] = pop // 2
    votes = collections.defaultdict(collections.Counter)
    for r in rows: votes[r["admin"]][r["r"]] += 1
    home = {a: c.most_common(1)[0][0] for a, c in votes.items() if c.most_common(1)[0][1] / sum(c.values()) > 0.8}
    # Zwei Quellen müssen übereinstimmen: Umriss und Verwaltungscode von GeoNames. Ohne klaren Code zählt nur, wer nicht nahe an der Grenze liegt.
    sure = [r for r in rows if (home[r["admin"]] == r["r"] if r["admin"] in home else r["in"] > 0.04)]
    same = collections.defaultdict(set); spots = collections.Counter()
    for r in rows: same[plain(r["name"])].add(home.get(r["admin"], r["r"])); spots[plain(r["name"])] += 1
    sure.sort(key=lambda r: -r["pop"])
    xs = [b for g in geos for b in (g.bounds[0], g.bounds[2])]; ys = [b for g in geos for b in (g.bounds[1], g.bounds[3])]
    gap = min(0.5, max(0.06, math.hypot(max(ys) - min(ys), min(60, max(xs) - min(xs))) / 60))
    def far(a, others, d): return all(math.hypot((a["x"] - b["x"]) * math.cos(math.radians(a["y"])), a["y"] - b["y"]) > d for b in others)
    chosen, big = [], []
    def usable(r):
        e = near.get(r["id"], {}); de = plain(e.get("NAME_DE") or ""); n = plain(r["name"]); short = re.sub(r" city$", "", n); 
        if len(n) < 3 or len(same[n]) > 4: return False
        for w in {n, short, de} - {""}:
            for g in names:
                if any(w == part or (len(w) > 3 and re.search(rf"\b{w}\b", part)) or (len(part) > 3 and re.search(rf"\b{part}\b", w)) for part in g.split("|") if part): return False
        own = aliases[regions[r["r"]]["code"]] | set(names[r["r"]].split("|"))
        bare = re.sub(r"^(al|ad|ash|as|at|el) ", "", short)
        return not any(g and (bare == g or difflib.SequenceMatcher(None, bare, g).ratio() > 0.78) for g in own)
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
            if r not in chosen and r["pop"] >= least and (r["known"] or not trust and r["pop"] >= (12000 if cc in ("TN", "SN", "TW") else 25000) and cc not in ("PH", "BD", "LK", "AE")) and far(r, chosen, gap): chosen.append(r)
    out = []
    for r in sorted(chosen, key=lambda r: -r["pop"]):
        e = near.get(r["id"], {}); name = simple(cc, RENAME.get(f"{cc}:{r['name']}") or (e.get(LOCAL[cc]) if cc in LOCAL else None) or r["name"]); de = (e.get("NAME_DE") or "").replace("ß", "ss"); native = re.sub("(市|시| জেলা)$", "", e.get(SCRIPT.get(cc, ""), "") or "")
        also = sorted(same[plain(r["name"])] - {r["r"]})
        out.append({"id": r["id"], "name": name, **({"de": de} if de and plain(de) != plain(name) and cc not in NO_GERMAN else {}), **({"sign": native} if native and native != name else {}), "region": regions[r["r"]]["code"], **({"also": [regions[i]["code"] for i in also]} if also else {}), "at": [round(r["x"], 3), round(r["y"], 3)]})
    if len(out) < 8: print(cc, "zu wenige Städte"); continue
    result[cc] = out
    print(cc, len(regions), len(out), len({c["region"] for c in out}), ", ".join(c["name"] + (f"={c['de']}" if "de" in c else "") + (f"/{c['sign']}" if "sign" in c and os.environ.get("S") else "") for c in out))
json.dump(result, open(OUT, "w"), ensure_ascii=False, separators=(",", ":"))
open(OUT, "a").write("\n")
print(sum(map(len, result.values())), "Städte")
