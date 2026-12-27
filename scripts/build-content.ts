/**
 * Erzeugt aus content/ die Dateien, die die App lädt:
 * - src/generated/index.json: alle Merkmale ohne Erklärtexte (für die Fragenauswahl)
 * - src/generated/countries/XX.json: die vollständigen Merkmale eines Landes (bei Bedarf geladen)
 * - public/media: Bilder mit neutralen Dateinamen, die die Lösung nicht verraten
 */
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { CHECKED_AT, COVERAGE_SOURCE, CURRENCIES, CURRENCY_ALSO, ROWS } from "../content/countries";
import type { Clue, Country, Media } from "../content/types";
import { VISUAL } from "../content/visual";

const require = createRequire(import.meta.url);
const world: { cca2: string; cca3: string; latlng: [number, number]; borders: string[] }[] = require("world-countries");
const flagDir = require.resolve("flag-icons/package.json").replace("package.json", "flags/4x3/");
const OUT = "src/generated", MEDIA = "public/media";
for (const d of [OUT, MEDIA]) { rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true }); }
mkdirSync(`${OUT}/countries`);

const saveSvg = (key: string, content: string): string => {
  const name = `m${createHash("sha256").update(`metamap:${key}`).digest("hex").slice(0, 10)}.svg`;
  if (existsSync(`${MEDIA}/${name}`)) throw new Error(`Dateiname doppelt: ${key}`);
  writeFileSync(`${MEDIA}/${name}`, content);
  return `media/${name}`;
};
const own = (key: string, content: string): Media => ({ src: saveSvg(key, content), kind: "svg", author: "MetaMap", license: "Eigene Zeichnung", source: "https://github.com/mollv1/geoguesserlearnapp" });

type Photo = { file: string; clue: string; country: string; author: string; license: string; licenseUrl?: string; source: string };
const PHOTOS: Photo[] = JSON.parse(readFileSync("content/photos.json", "utf8"));
/** Fotos aus content/photos, auch mit neutralem Namen. */
const photosOf = (clue: string): Media[] => PHOTOS.filter((p) => p.clue === clue).map(({ file, clue: _c, ...p }) => {
  const name = `m${createHash("sha256").update(`metamap:foto:${file}`).digest("hex").slice(0, 10)}.webp`;
  copyFileSync(`content/photos/${file}`, `${MEDIA}/${name}`);
  return { src: `media/${name}`, kind: "photo", ...p };
});

const byIso3 = new Map(world.map((x) => [x.cca3, x.cca2]));
const known = new Set(ROWS.map((r) => r[0]));
const countries: Country[] = ROWS.map(([code, name, continent, coverage]) => {
  const w = world.find((x) => x.cca2 === code);
  if (!w) throw new Error(`Land ${code} fehlt in world-countries`);
  return { code, name, continent, coverage, center: [w.latlng[1], w.latlng[0]], neighbours: w.borders.map((b) => byIso3.get(b) ?? "").filter((b) => known.has(b)) };
});

const base = { scope: "country" as const, checkedAt: CHECKED_AT };
const clues: Clue[] = VISUAL.map(({ svg, ...v }) => ({ ...base, ...v, media: [...(svg ? [own(v.id, svg)] : []), ...photosOf(v.id)] }));
for (const p of PHOTOS) if (!clues.some((c) => c.id === p.clue)) throw new Error(`Foto ${p.file}: Merkmal ${p.clue} fehlt`);

const group = (value: (r: (typeof ROWS)[number]) => string) => {
  const m = new Map<string, string[]>();
  for (const r of ROWS) { const v = value(r); if (v) m.set(v, [...(m.get(v) ?? []), r[0]]); }
  return m;
};
const DATA = "https://github.com/mledoze/countries";
const names = (codes: string[]) => codes.map((c) => ROWS.find((r) => r[0] === c)![1]).join(", ");

for (const [tld, codes] of group((r) => r[4]))
  clues.push({ ...base, id: `tld:${tld}`, category: "tld", countries: codes, alsoIn: tld === ".no" ? ["SJ"] : [], title: tld, text: tld, explanation: `Die Internet-Endung ${tld} gehört zu ${names(codes)}. Achte auf Werbung, Lieferwagen und Ladenschilder.`, difficulty: 2, usefulness: 3, media: [], sources: ["https://en.wikipedia.org/wiki/Country_code_top-level_domain", DATA], confidence: "high" });

const phones = group((r) => r[5]);
for (const [code, codes] of phones) {
  // Längere Vorwahlen mit gleichem Anfang (z. B. +1 und +1 787) sind nie eine falsche Antwort.
  const also = [...phones].filter(([other]) => other !== code && (other.startsWith(`${code} `) || code.startsWith(`${other} `))).flatMap(([, c]) => c);
  clues.push({ ...base, id: `phone-code:${code.replace(/\s/g, "-")}`, category: "phone-code", countries: codes, alsoIn: also, title: code, text: code, explanation: `${code} ist die Vorwahl von ${names(codes)}.`, difficulty: 3, usefulness: 3, media: [], sources: ["https://en.wikipedia.org/wiki/List_of_telephone_country_codes", DATA], confidence: "high" });
}
for (const [cur, codes] of group((r) => r[6])) {
  const [name, sign] = CURRENCIES[cur] ?? [];
  if (!name || !sign) throw new Error(`Währung ${cur} ohne Namen`);
  clues.push({ ...base, id: `currency:${cur}`, category: "currency", countries: codes, alsoIn: (CURRENCY_ALSO[cur] ?? []).filter((c) => !codes.includes(c)), title: name, text: sign, explanation: codes.length > 6 ? `${name}: gilt in vielen Ländern und hilft vor allem beim Ausschliessen.` : `${name} (${cur}): Währung in ${names(codes)}.`, difficulty: codes.length > 6 ? 4 : 3, usefulness: codes.length > 6 ? 1 : 2, media: [], sources: ["https://en.wikipedia.org/wiki/List_of_circulating_currencies", DATA], confidence: "high" });
}
for (const [side, codes] of group((r) => r[7])) {
  const left = side === "L";
  clues.push({ ...base, id: `side:${left ? "left" : "right"}`, category: "side", countries: codes, alsoIn: [], title: left ? "Linksverkehr" : "Rechtsverkehr", text: left ? "Linksverkehr" : "Rechtsverkehr", explanation: left ? "Hier fährt man links. Prüfe es an geparkten Autos, Schildern und der Fahrspur der Kamera." : "Hier fährt man rechts.", difficulty: 2, usefulness: left ? 3 : 1, media: [], sources: ["https://en.wikipedia.org/wiki/Left-_and_right-hand_traffic"], confidence: "high" });
}
// Gebiete mit der Flagge des Mutterlands: Die Flagge gilt für alle.
const SAME_FLAG: Record<string, string[]> = { FR: ["RE", "MQ", "PM"], NO: ["SJ"] };
for (const [code, name] of ROWS) {
  if (Object.values(SAME_FLAG).flat().includes(code)) continue;
  const all = [code, ...(SAME_FLAG[code] ?? [])];
  clues.push({ ...base, id: `flag:${code}`, category: "flag", countries: all, alsoIn: [], title: "Flagge", explanation: `Die Flagge von ${name}.`, difficulty: 1, usefulness: 2,
    media: [{ src: saveSvg(`flag:${code}`, readFileSync(`${flagDir}${code.toLowerCase()}.svg`, "utf8").replace(/\sid="flag-icons-[^"]*"/, "")), kind: "svg", author: "flag-icons, Panayiotis Lipiridis", license: "MIT", source: "https://github.com/lipis/flag-icons" }],
    sources: ["https://github.com/lipis/flag-icons"], confidence: "high" });
}

const { version } = JSON.parse(readFileSync("package.json", "utf8"));
writeFileSync(`${OUT}/index.json`, JSON.stringify({ version, coverageSource: COVERAGE_SOURCE, checkedAt: CHECKED_AT, countries, clues: clues.map(({ explanation: _e, mnemonic: _m, sources: _s, ...rest }) => rest) }));
for (const c of countries) writeFileSync(`${OUT}/countries/${c.code}.json`, JSON.stringify(clues.filter((k) => k.countries.includes(c.code)), null, 1));

writeFileSync(`${OUT}/sources.json`, JSON.stringify([...new Set(clues.flatMap((c) => c.sources))].sort()));

/* COVERAGE.md nachführen */
const CATS = [...new Set(clues.map((c) => c.category))];
const rows = countries.map((c) => {
  const own = clues.filter((k) => k.countries.includes(c.code));
  const visual = own.filter((k) => !["tld", "phone-code", "currency", "side", "flag"].includes(k.category));
  return `| ${c.name} | ${c.coverage === "full" ? "voll" : "teilweise"} | ${own.length} | ${visual.length} | ${own.reduce((n, k) => n + k.media.length, 0)} | ${visual.map((k) => k.title.replace(/\|/g, "/")).join("; ") || "–"} |`;
});
writeFileSync("COVERAGE.md", `# COVERAGE

Automatisch erzeugt mit \`npm run content\`. Stand der Prüfung: ${CHECKED_AT}. Abdeckung laut [Wikipedia](${COVERAGE_SOURCE}).

- ${countries.length} Länder und Gebiete, ${clues.length} Merkmale in ${CATS.length} Kategorien
- «Grund» umfasst Flagge, Vorwahl, Internet-Endung, Währung und Fahrseite. Die Spalte «Strasse» zählt alles andere.
- Regionale Merkmale folgen ab Phase 2.

| Land | Street View | Merkmale | Strasse | Bilder | Strassenmerkmale |
|---|---|---|---|---|---|
${rows.join("\n")}
`);
console.log(`${countries.length} Länder, ${clues.length} Merkmale, ohne Strassenmerkmal: ${countries.filter((c) => !clues.some((k) => k.countries.includes(c.code) && !["tld", "phone-code", "currency", "side", "flag"].includes(k.category))).map((c) => c.name).join(", ")}`);
