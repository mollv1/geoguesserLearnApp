"""Grössere Seen für die Karten, aus Natural Earth (gemeinfrei). Schreibt content/lakes.json: eine Liste von Seen, je [äusserer Ring, Inseln …].

curl -O https://naturalearth.s3.amazonaws.com/10m_physical/ne_10m_lakes.zip          # beide entpacken
curl -O https://naturalearth.s3.amazonaws.com/10m_physical/ne_10m_lakes_europe.zip
python3 scripts/lakes.py ORDNER content/lakes.json
"""
import json, math, os, sys
import shapefile
from shapely.geometry import shape
from shapely.strtree import STRtree

SRC, OUT = sys.argv[1], sys.argv[2]
MIN = 20  # km²: Walensee und Murtensee sind gerade noch dabei

def km2(g): return g.area * 111.3 ** 2 * math.cos(math.radians(g.centroid.y))
def read(name):
    for it in shapefile.Reader(os.path.join(SRC, name + ".shp"), encoding="utf-8").iterShapeRecords():
        d = it.record.as_dict(); g = shape(it.shape.__geo_interface__).buffer(0)
        for p in getattr(g, "geoms", [g]):
            if not p.is_empty and km2(p) >= MIN: yield d["name"] or "", p

lakes = list(read("ne_10m_lakes")); tree = STRtree([g for _, g in lakes])
for name, g in read("ne_10m_lakes_europe"):
    if not any(lakes[i][1].intersection(g).area > g.area * 0.3 for i in tree.query(g)): lakes.append((name, g))
out = []
for name, g in sorted(lakes, key=lambda x: -x[1].area):
    s = g.simplify(min(0.02, math.sqrt(g.area) / 60)); 
    if s.geom_type != "Polygon" or s.is_empty: s = g
    def ring(r, clockwise):
        pts = [[round(x, 3), round(y, 3)] for x, y in r.coords]
        return pts if r.is_ccw != clockwise else pts[::-1]
    out.append([ring(s.exterior, True)] + [ring(r, False) for r in s.interiors if abs(r.length) > 0.15])
json.dump(out, open(OUT, "w"), separators=(",", ":")); open(OUT, "a").write("\n")
print(len(out), "Seen", os.path.getsize(OUT) // 1024, "KB")
