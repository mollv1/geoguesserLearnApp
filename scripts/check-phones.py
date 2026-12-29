"""Vergleicht content/regions-phone.ts mit den Ortsdaten von libphonenumber.
Aufruf: pip install --target /tmp/pn phonenumbers && python3 scripts/check-phones.py /tmp/pn
Gezeigt werden Orte, deren Region beim Merkmal weder als Antwort noch unter alsoIn steht."""
import collections, json, re, sys, unicodedata

sys.path.insert(0, sys.argv[1])
from phonenumbers.geodata import GEOCODE_DATA as GEO

CC = dict(AE=971, AL=355, AT=43, BD=880, BE=32, BG=359, BO=591, BT=975, BW=267, CH=41, CO=57, CZ=420, EC=593, FI=358, GB=44, GE=995, GR=30, HR=385, HU=36, IE=353, IL=972, JO=962, KG=996, KH=855, LA=856, LK=94, LT=370, LV=371, NL=31, NO=47, OM=968, PA=507, PE=51, PH=63, PL=48, PT=351, PY=595, RO=40, SE=46, SI=386, SK=421, SZ=268, TN=216, TW=886, UA=380, UY=598)
KEEP_ZERO = {"CZ", "NO", "OM", "PA", "PL", "PT", "GR", "UY", "TN", "BO", "BW", "LV", "HU", "CO", "SZ"}  # Hier gibt es keine Null am Anfang.
plain = lambda s: re.sub(r"[^a-z]", "", unicodedata.normalize("NFKD", s.lower().replace("ł", "l").replace("ø", "o").replace("đ", "d").replace("ı", "i")).encode("ascii", "ignore").decode())
cities = json.load(open("content/cities.json", encoding="utf8"))
clues = [c for c in json.load(open("src/generated/regions.json", encoding="utf8"))["clues"] if c["category"] == "phone" and c["country"] in CC]
bad = seen = 0
for c in clues:
    land, code = c["country"], re.sub(r"[^\d]", "", c["text"].split("x")[0])
    if land == "LT": code = code[1:]
    elif land not in KEEP_ZERO: code = code.lstrip("0")
    where = collections.defaultdict(set)
    for x in cities.get(land, []):
        for n in (x["name"], x.get("de", "")):
            if n: where[plain(n)].update([x["region"], *x.get("also", [])])
    miss = set(); hits = 0
    for k, v in GEO.items():
        if not k.startswith(str(CC[land]) + code) or "en" not in v: continue
        for part in re.split(r"[/,]", v["en"]):
            regions = where.get(plain(part))
            if not regions: continue
            hits += 1
            if not regions & set(c["regions"] + c["alsoIn"]): miss.add((part.strip(), *sorted(regions)))
    seen += hits
    if miss: bad += 1; print(c["id"], c["text"], sorted(miss))
    if not hits: print(c["id"], c["text"], "kein Ort zum Vergleichen")
print(f"{len(clues)} Vorwahlen, {seen} Orte verglichen, {bad} mit Abweichung")
