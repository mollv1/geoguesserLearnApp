import type { Media } from "./types";

/** Bauform der Merkmale, die ein Land in Regionen aufteilen. */
export type RegionCategory = "pole" | "script" | "landscape" | "object" | "road" | "phone" | "place" | "city";
/** Foto aus der Region, aus content/region-photos.json. */
export type RegionPhoto = Media & { region: string };
export type RegionClue = {
  id: string; country: string; category: RegionCategory; title: string;
  /** Grosser Text, zum Beispiel eine Vorwahl oder ein Schriftbeispiel. */
  text?: string;
  regions: string[]; alsoIn: string[]; explanation: string; mnemonic?: string; sources: string[]; confidence: "high" | "medium";
  /** Nur Städte: Länge und Breite. */
  at?: [number, number];
  /** Setzt scripts/build-regions.ts ein. */
  photos?: RegionPhoto[];
  /** Eigene Zeichnung aus content/draw-region.ts, wo es kein gutes Foto gibt. */
  drawing?: string;
};
export type More = { text?: string; also?: string; memo?: string; src: string[]; conf?: "high" | "medium" };

export const wp = (p: string) => `https://en.wikipedia.org/wiki/${p}`;
/** Codes mit Leerzeichen stehen in den Listen mit Unterstrich. */
const list = (s = "") => s.split(/\s+/).filter(Boolean).map((x) => x.replaceAll("_", " "));
export const r = (country: string, category: RegionCategory, id: string, title: string, regions: string, explanation: string, m: More): RegionClue => {
  const own = list(regions);
  return { id: `region:${country}:${category}:${id}`, country, category, title, text: m.text, regions: own.map((x) => `${country}-${x}`), alsoIn: list(m.also).filter((x) => !own.includes(x)).map((x) => `${country}-${x}`), explanation, mnemonic: m.memo, sources: m.src, confidence: m.conf ?? "medium" };
};
