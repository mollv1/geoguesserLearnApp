/** Prüft die Merkmale der Regionen und schreibt Karten und Texte nach src/generated. */
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { REGION_CLUES, REGION_NAMES, REGION_VIEW } from "../content/regions";
import { regionQuestion, type Region } from "../src/engine/regions";

const OUT = "src/generated";
type Shape = { code: string; name: string; polys: [number, number][][][] };
rmSync(`${OUT}/regions`, { recursive: true, force: true });
mkdirSync(`${OUT}/regions`, { recursive: true });
const errors: string[] = [], ids = new Set<string>();
const area = (ring: [number, number][]) => Math.abs(ring.reduce((n, [x, y], i) => { const [a, b] = ring[(i + 1) % ring.length]; return n + x * b - a * y; }, 0)) / 2;
const clean = (name: string) => name.replace(/^Präfektur /, "").replace(/^Provinz /, "").replace(/^Región (de(l| la)? )?/, "");
const countries: { code: string; view?: number[]; regions: Region[] }[] = [];

for (const file of readdirSync("content/regions").sort()) {
  const code = file.slice(0, 2), shapes = JSON.parse(readFileSync(`content/regions/${file}`, "utf8")) as Shape[];
  const regions = shapes.map((s): Region => {
    const ring = s.polys.map((p) => p[0]).sort((a, b) => area(b) - area(a))[0], xs = ring.map((p) => p[0]), ys = ring.map((p) => p[1]);
    return { code: s.code, name: REGION_NAMES[s.code] ?? clean(s.name), center: [+((Math.min(...xs) + Math.max(...xs)) / 2).toFixed(2), +((Math.min(...ys) + Math.max(...ys)) / 2).toFixed(2)] };
  });
  const names = regions.map((r) => r.name);
  for (const n of names) if (names.indexOf(n) !== names.lastIndexOf(n)) errors.push(`${code}: Name ${n} doppelt`);
  countries.push({ code, view: REGION_VIEW[code], regions });
  writeFileSync(`${OUT}/regions/${code}.json`, JSON.stringify(Object.fromEntries(shapes.map((s) => [s.code, s.polys]))));
}
for (const c of REGION_CLUES) {
  const e = (m: string) => errors.push(`${c.id}: ${m}`), home = countries.find((x) => x.code === c.country);
  if (ids.has(c.id)) e("ID doppelt"); ids.add(c.id);
  if (!home) { e("Karte fehlt"); continue; }
  if (!c.regions.length) e("keine Region");
  for (const x of [...c.regions, ...c.alsoIn]) if (!home.regions.some((r) => r.code === x)) e(`unbekannte Region ${x}`);
  if (!c.sources.length || c.sources.some((s) => !s.startsWith("https://"))) e("Quelle fehlt");
  if (!c.title || !c.explanation || !c.text) e("Text fehlt");
  if (/ß/.test(c.title + c.explanation)) e("ß im Text");
  if (home.regions.every((r) => c.regions.includes(r.code) || c.alsoIn.includes(r.code))) e("gilt überall");
}
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
for (const h of countries) {
  const own = REGION_CLUES.filter((c) => c.country === h.code);
  if (!own.length) throw new Error(`${h.code}: keine Merkmale`);
  for (const c of own) if (!(["region", "clue"] as const).some((t) => regionQuestion(t, c, own, h.regions, 1, Math.random))) console.warn(`${c.id}: nur als Kartenfrage möglich`);
}
writeFileSync(`${OUT}/regions.json`, JSON.stringify({ countries, clues: REGION_CLUES }));
console.log(`${REGION_CLUES.length} Merkmale für Regionen in ${countries.length} Ländern`);
