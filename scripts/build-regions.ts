/** Prüft die Merkmale der Regionen und schreibt Karten und Texte nach src/generated. */
import { createHash } from "node:crypto";
import { RETIRED_REGIONS } from "../content/selection";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { extname } from "node:path";
import { REGION_DRAWINGS as OWN } from "../content/draw-region";
import { WORLD_DRAWINGS } from "../content/draw-world";
import { REGION_SHORT, REGION_SIGNS } from "../content/region-signs";
import { REGION_CLUES, REGION_NAMES, REGION_VIEW } from "../content/regions";
import type { RegionPhoto } from "../content/region-clue";
import { cityClue, holdsIn, regionQuestion, type City, type Region } from "../src/engine/regions";

const OUT = "src/generated";
const REGION_DRAWINGS: Record<string, string> = { ...OWN, ...WORLD_DRAWINGS };
type Shape = { code: string; name: string; /** Name auf Schildern. */ sign?: string; polys: [number, number][][][] };
rmSync(`${OUT}/regions`, { recursive: true, force: true });
mkdirSync(`${OUT}/regions`, { recursive: true });
const errors: string[] = [], ids = new Set<string>();
const area = (ring: [number, number][]) => Math.abs(ring.reduce((n, [x, y], i) => { const [a, b] = ring[(i + 1) % ring.length]; return n + x * b - a * y; }, 0)) / 2;
const clean = (name: string) => name.replace(/^Département /, "").replace(/^Präfektur /, "").replace(/^Provinz /, "").replace(/^Región (de(l| la)? )?/, "");
const countries: { code: string; view?: number[]; regions: Region[] }[] = [];

for (const file of readdirSync("content/regions").sort()) {
  const code = file.slice(0, 2), shapes = JSON.parse(readFileSync(`content/regions/${file}`, "utf8")) as Shape[];
  // Nachbarn haben mindestens zwei gemeinsame Grenzpunkte.
  const border = shapes.map((s) => new Set(s.polys.flat(2).map(String)));
  const near = (i: number) => shapes.flatMap((s, j) => (i !== j && [...border[i]].filter((x) => border[j].has(x)).length > 1 ? [s.code] : []));
  const regions = shapes.map((s, i): Region => {
    const ring = s.polys.map((p) => p[0]).sort((a, b) => area(b) - area(a))[0], xs = ring.map((p) => p[0]), ys = ring.map((p) => p[1]);
    const name = REGION_NAMES[s.code] ?? clean(s.name), sign = REGION_SIGNS[s.code] ?? s.sign;
    return { code: s.code, name, ...(sign && sign !== name && { sign }), ...(REGION_SHORT[code] && { short: s.code.slice(3) }), near: near(i), center: [+((Math.min(...xs) + Math.max(...xs)) / 2).toFixed(2), +((Math.min(...ys) + Math.max(...ys)) / 2).toFixed(2)] };
  });
  const names = regions.map((r) => r.name), signs = regions.map((r) => r.sign ?? r.name);
  for (const n of signs) if (signs.indexOf(n) !== signs.lastIndexOf(n)) errors.push(`${code}: Beschriftung ${n} doppelt`);
  if (["JP", "KR", "RU", "TH"].includes(code)) for (const r of regions) if (!r.sign) errors.push(`${r.code}: Landesschrift fehlt`);
  for (const n of names) if (names.indexOf(n) !== names.lastIndexOf(n)) errors.push(`${code}: Name ${n} doppelt`);
  countries.push({ code, view: REGION_VIEW[code], regions });
  writeFileSync(`${OUT}/regions/${code}.json`, JSON.stringify(Object.fromEntries(shapes.map((s) => [s.code, s.polys]))));
}
/** Städte aus scripts/cities.py. */
const cities = JSON.parse(readFileSync("content/cities.json", "utf8")) as Record<string, City[]>;
for (const [code, list] of Object.entries(cities)) {
  const home = countries.find((c) => c.code === code);
  for (const c of list) {
    const e = (m: string) => errors.push(`Stadt ${c.name} (${code} ${c.id}): ${m}`), id = cityClue(code, c).id;
    if (ids.has(id)) e("doppelt"); ids.add(id);
    for (const x of [c.region, ...(c.also ?? [])]) if (!home?.regions.some((r) => r.code === x)) e(`unbekannte Region ${x}`);
    if (c.also?.includes(c.region)) e("Region doppelt");
    if (/ß/.test(c.de ?? "")) e("ß im Namen");
  }
}
writeFileSync(`${OUT}/cities.json`, JSON.stringify(cities));
/** Fotos mit neutralem Dateinamen, damit er nichts verrät. */
type Source = Omit<RegionPhoto, "src" | "kind"> & { file: string; clue: string };
const PHOTOS = JSON.parse(readFileSync("content/region-photos.json", "utf8")) as Source[];
const clues = REGION_CLUES.map((c) => {
  const photos = PHOTOS.filter((p) => p.clue === c.id).map(({ file, clue: _c, ...p }): RegionPhoto => {
    const name = `m${createHash("sha256").update(`metamap:region:${file}`).digest("hex").slice(0, 10)}${extname(file)}`;
    if (!existsSync(`content/region-photos/${file}`)) errors.push(`${c.id}: Foto ${file} fehlt`);
    else copyFileSync(`content/region-photos/${file}`, `public/media/${name}`);
    if (!holdsIn(c, p.region)) errors.push(`${c.id}: Foto aus ${p.region} passt nicht`);
    if (!p.author || !p.license || !p.source.startsWith("https://")) errors.push(`${c.id}: Bildnachweis fehlt`);
    if (p.shows?.endsWith(".")) errors.push(`${c.id}: «shows» ohne Punkt am Schluss, die App setzt ihn`);
    return { ...p, src: `media/${name}`, kind: "photo" };
  });
  const svg = REGION_DRAWINGS[c.id.slice("region:".length)], name = `m${createHash("sha256").update(`metamap:drawing:${c.id}`).digest("hex").slice(0, 10)}.svg`;
  if (svg) writeFileSync(`public/media/${name}`, svg);
  return { ...c, ...(photos.length && { photos }), ...(svg && { drawing: `media/${name}` }) };
});
for (const x of Object.keys(REGION_SIGNS)) if (!countries.some((c) => c.regions.some((r) => r.code === x))) errors.push(`Beschriftung für unbekannte Region ${x}`);
for (const p of PHOTOS) if (!REGION_CLUES.some((c) => c.id === p.clue)) errors.push(`Foto ${p.file}: Merkmal ${p.clue} fehlt`);
for (const id of Object.keys(REGION_DRAWINGS)) if (!REGION_CLUES.some((c) => c.id === `region:${id}`)) errors.push(`Zeichnung ${id}: Merkmal fehlt`);
for (const c of clues) {
  const e = (m: string) => errors.push(`${c.id}: ${m}`), home = countries.find((x) => x.code === c.country);
  if (ids.has(c.id)) e("ID doppelt"); if (RETIRED_REGIONS.has(c.id)) e("ID ist stillgelegt"); ids.add(c.id);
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
  const own = clues.filter((c) => c.country === h.code);
  for (const c of own) if (!regionQuestion(c, h.regions, 1, Math.random).options.length) console.warn(`${c.id}: nur mit der ganzen Karte möglich`);
}
const sources = JSON.parse(readFileSync(`${OUT}/sources.json`, "utf8")) as string[];
writeFileSync(`${OUT}/sources.json`, JSON.stringify([...new Set([...sources, ...clues.flatMap((c) => c.sources)])].sort()));
writeFileSync(`${OUT}/regions.json`, JSON.stringify({ countries, clues }));
console.log(`${REGION_CLUES.length} Merkmale für Regionen, ${countries.length} Länder, ${Object.values(cities).flat().length} Städte, ${PHOTOS.length} Fotos, ${Object.keys(REGION_DRAWINGS).length} Zeichnungen`);
