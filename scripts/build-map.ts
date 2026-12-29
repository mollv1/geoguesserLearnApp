/** Baut aus Natural Earth (world-atlas, 50m) die Kartendatei der App. */
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { feature } from "topojson-client";
import { ROWS } from "../content/countries";

const require = createRequire(import.meta.url);
const topo = require("world-atlas/countries-50m.json");
const world: { cca2: string; ccn3: string }[] = require("world-countries");
const iso = new Map(world.map((w) => [w.ccn3, w.cca2]));
const known = new Set(ROWS.map((r) => r[0]));
type Poly = number[][][];
const shapes = new Map<string, Poly[]>();
const add = (code: string, p: Poly) => shapes.set(code, [...(shapes.get(code) ?? []), p]);

/** Überseegebiete, die Natural Earth zum Mutterland zählt. */
const split = (code: string, [x, y]: number[]): string => {
  if (code === "FR") {
    if (x > -10 && x < 12 && y > 40) return "FR";
    if (x > 55 && x < 56.5 && y < -20) return "RE";
    if (x > -61.5 && x < -60.5 && y > 14 && y < 15.2) return "MQ";
    return "_other";
  }
  if (code === "NO" && y > 74) return "SJ";
  if (code === "NL" && x < -50) return "_other";
  return code;
};
const features = (feature(topo, topo.objects.countries) as unknown as { features: { id?: string; properties: { name: string }; geometry: { type: string; coordinates: Poly | Poly[] } }[] }).features;
for (const f of features) {
  const code = f.properties.name === "Kosovo" ? "XK" : f.properties.name === "N. Cyprus" ? "CY" : f.properties.name === "Somaliland" ? "_other" : (f.id && iso.get(f.id)) || "_other";
  if (code === "AQ") continue;
  const polys = (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates) as Poly[];
  for (const p of polys) { const c = split(code, p[0][0]); add(known.has(c) ? c : "_other", p); }
}
const round = (p: Poly) => p.map((ring) => ring.map(([x, y]) => [Math.round(x * 100) / 100, Math.round(y * 100) / 100]));
const out = Object.fromEntries([...shapes].map(([k, v]) => [k, v.map(round)]));
writeFileSync("src/generated/map.json", JSON.stringify(out));
console.log(`Karte: ${shapes.size - 1} Länder mit Fläche. Nur als Punkt: ${[...known].filter((k) => !shapes.has(k)).join(", ")}`);
